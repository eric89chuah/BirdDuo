// Bird Duo shared-room service. Node.js 18+, no dependencies.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { randomInt, randomUUID } = require('node:crypto');
const { createStreams } = require('./live_stream');
const rooms = new Map();
const AVATARS = {
  goldfinch:'#ffc857', bluejay:'#65aaff', robin:'#fa8066',
  owl:'#ad91ed', parakeet:'#65d992', kingfisher:'#42c8cf',
  toothless:'#46516a', charizard:'#ed8435', naruto:'#ed8435',
  luffy:'#d84d42', goku:'#f39132', pikachu:'#ffda53'
};
const DEFAULT_AVATARS = ['goldfinch','bluejay','robin','owl'];
const SPEED = 165, MOVE_SPEED = 270, FLOOR = 708, X = 125, R = 17;
const DASH_SPEED = 920, DASH_DURATION = 0.14, DASH_COOLDOWN = 1.5;
const PIPE_SPACING = 480, PIPE_GAP = 230, START_PIPE = 650;
const START_LIVES = 3, RESPAWN_SHIELD = 1.25, BODY_RADIUS = 26, MIN_X = 26, MAX_X = 454;
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
const spawnY = slot => 243 + slot * 58;
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function code() {
  let s;
  do { s = Array.from({length: 5}, () => alphabet[randomInt(alphabet.length)]).join(''); } while (rooms.has(s));
  return s;
}
function player(name, slot, requestedAvatar) {
  const avatar = Object.hasOwn(AVATARS, requestedAvatar) ? requestedAvatar : DEFAULT_AVATARS[slot];
  return {id: randomUUID(), name: String(name || 'Pilot').trim().slice(0, 16) || 'Pilot',
    slot, avatar, color: AVATARS[avatar], x: X, y: spawnY(slot), vx: 0, v: 0, hit: 0,
    inputX: 0, inputY: 0, inputAt: 0, knockX: 0, knockY: 0,
    dashSeq: 0, dashTime: 0, dashCooldown: 0, dashX: 0, dashY: 0, dashAccepted: false,
    lives: START_LIVES, shield: 0, alive: true, score: 0, seq: 0, seen: Date.now()};
}
function makePipe(x, first = false) {
  return {x, center: first ? 350 : 255 + Math.random() * 210, passedBy: new Set(), hitBy: new Set()};
}
function reset(room) {
  room.phase = 'lobby'; room.pipes = []; room.distance = 0; room.winner = ''; room.countdown = 0;
  room.contacts = new Set();
  for (const p of room.players.values()) {
    p.x = X; p.y = spawnY(p.slot); p.vx = 0; p.v = 0; p.hit = 0; p.alive = true; p.score = 0; p.seq = 0;
    p.inputX = p.inputY = p.inputAt = p.knockX = p.knockY = 0;
    p.dashSeq = p.dashTime = p.dashCooldown = p.dashX = p.dashY = 0;
    p.dashAccepted = false;
    p.lives = START_LIVES; p.shield = 0;
  }
}
function finish(room) {
  room.phase = 'finished';
  const alive = [...room.players.values()].filter(p => p.alive);
  room.winner = alive.length === 1 ? alive[0].id : '';
}
function intersects(px, y, x, top, height) {
  const nx = clamp(px, x, x + 76), ny = clamp(y, top, top + height);
  return (px - nx) ** 2 + (y - ny) ** 2 < R * R;
}
function loseLife(p, pipe) {
  pipe.hitBy.add(p.id);
  p.lives--; p.hit++;
  if (p.lives <= 0) { p.alive = false; return; }
  // Return to the opening with enough space to steer again.
  p.x = clamp(pipe.x - 45, MIN_X, X); p.y = pipe.center;
  p.vx = p.v = p.knockX = p.knockY = p.dashTime = 0;
  p.shield = RESPAWN_SHIELD;
}
// Equal-mass contact resolution. A small horizontal component keeps a vertical
// collision from leaving both pilots on the same line after the impact.
function resolvePlayers(room) {
  const players = [...room.players.values()].filter(p => p.alive);
  const contacts = new Set(), resolved = new Set();
  for (let pass = 0; pass < 16; pass++) {
    for (let i = 0; i < players.length; i++) for (let j = i + 1; j < players.length; j++) {
      const a = players[i], b = players[j], key = [a.slot, b.slot].sort().join(':');
      const dx = b.x - a.x, dy = b.y - a.y, distance = Math.hypot(dx, dy);
      if (distance >= BODY_RADIUS * 2) {
        // Keep a resting pair in contact until it has genuinely separated.
        if (distance <= BODY_RADIUS * 2 + 2 && room.contacts.has(key)) contacts.add(key);
        continue;
      }
      contacts.add(key);
      let nx = distance > 0.001 ? dx / distance : (b.slot > a.slot ? 1 : -1);
      let ny = distance > 0.001 ? dy / distance : 0;
      if (Math.abs(nx) < 0.45) nx = (dx ? Math.sign(dx) : (b.slot > a.slot ? 1 : -1)) * 0.45;
      const length = Math.hypot(nx, ny); nx /= length; ny /= length;
      const correction = (BODY_RADIUS * 2 - distance + 0.8) / 2;
      a.x = clamp(a.x - nx * correction, MIN_X, MAX_X); a.y -= ny * correction;
      b.x = clamp(b.x + nx * correction, MIN_X, MAX_X); b.y += ny * correction;
      if (!resolved.has(key)) {
        resolved.add(key);
        const relative = (b.vx - a.vx) * nx + (b.v - a.v) * ny;
        const impulse = Math.max(0, -1.55 * relative / 2, room.contacts.has(key) ? 0 : 115);
        a.vx = clamp(a.vx - nx * impulse, -1200, 1200); b.vx = clamp(b.vx + nx * impulse, -1200, 1200);
        a.v = clamp(a.v - ny * impulse, -1200, 1200); b.v = clamp(b.v + ny * impulse, -1200, 1200);
        if (!room.contacts.has(key)) { a.hit++; b.hit++; }
      }
    }
  }
  room.contacts = contacts;
}
function step(room, dt) {
  if (room.phase === 'countdown') {
    room.countdown -= dt;
    if (room.countdown <= 0) { room.phase = 'running'; room.pipes = [makePipe(START_PIPE, true), makePipe(START_PIPE + PIPE_SPACING)]; }
    return;
  }
  if (room.phase !== 'running') return;
  room.distance += SPEED * dt;
  for (const pipe of room.pipes) pipe.x -= SPEED * dt;
  for (const p of room.players.values()) {
    if (!p.alive) continue;
    p.shield = Math.max(0, p.shield - dt);
    if (Date.now() - p.inputAt > 1200) p.inputX = p.inputY = 0;
    const decay = Math.exp(-5 * dt);
    p.knockX *= decay; p.knockY *= decay;
    const portion = dt > 0 ? Math.min(1, p.dashTime / dt) : 0;
    p.baseX = p.dashX * DASH_SPEED * portion + p.inputX * MOVE_SPEED * (1 - portion);
    p.baseY = p.dashY * DASH_SPEED * portion + p.inputY * MOVE_SPEED * (1 - portion);
    p.vx = p.baseX + p.knockX; p.v = p.baseY + p.knockY;
    p.x = clamp(p.x + p.vx * dt, MIN_X, MAX_X); p.y = clamp(p.y + p.v * dt, R, FLOOR - R);
  }
  resolvePlayers(room);
  for (const p of room.players.values()) {
    if (!p.alive) continue;
    p.x = clamp(p.x, MIN_X, MAX_X); p.y = clamp(p.y, R, FLOOR - R);
    p.knockX = clamp(p.vx - p.baseX, -320, 320);
    p.knockY = clamp(p.v - p.baseY, -320, 320);
    p.dashTime = Math.max(0, p.dashTime - dt);
    p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    if (p.dashTime < 1e-9) p.dashTime = 0;
    if (p.dashCooldown < 1e-9) p.dashCooldown = 0;
    for (const pipe of room.pipes) {
      if (p.shield > 0 || pipe.hitBy.has(p.id)) continue;
      const top = pipe.center - PIPE_GAP / 2, bottom = pipe.center + PIPE_GAP / 2;
      if (intersects(p.x, p.y, pipe.x - 4, 0, top) || intersects(p.x, p.y, pipe.x - 4, bottom, FLOOR - bottom)) {
        loseLife(p, pipe); break;
      }
    }
  }
  for (const pipe of room.pipes) {
    for (const p of room.players.values()) if (p.alive && !pipe.passedBy.has(p.id) && pipe.x + 68 < p.x - R) {
      pipe.passedBy.add(p.id); if (!pipe.hitBy.has(p.id)) p.score++;
    }
  }
  if (room.pipes.at(-1).x < 252) room.pipes.push(makePipe(room.pipes.at(-1).x + PIPE_SPACING));
  room.pipes = room.pipes.filter(p => p.x > -80);
  if ([...room.players.values()].filter(p => p.alive).length <= 1) finish(room);
}
function snapshot(room, p) {
  return {code: room.code, id: p.id, host: room.host === p.id, phase: room.phase, serverTime: Date.now(),
    countdown: Math.max(0, room.countdown), distance: room.distance, winner: room.winner,
    pipes: room.pipes.map(({x, center}) => ({x, center})),
    players: [...room.players.values()].map(({id, name, slot, avatar, color, x, y, vx, v, knockX, knockY, hit, alive, score, seq,
      dashSeq, dashTime, dashCooldown, dashAccepted, dashX, dashY, lives, shield}) =>
      ({id, name, slot, avatar, color, x, y, vx, v, knockX, knockY, hit, alive, score, seq, dashSeq, dashTime, dashCooldown, dashAccepted, dashX, dashY, lives, shield}))};
}
function remove(room, id) {
  room.players.delete(id);
  if (!room.players.size) { rooms.delete(room.code); return; }
  if (room.host === id) room.host = room.players.keys().next().value;
  if ((room.phase === 'running' || room.phase === 'countdown') && room.players.size < 2) finish(room);
}
function handle(b, lightweight = false) {
  if (b.action === 'ping') return [200, {pong: true, serverTime: Date.now()}];
  if (b.action === 'create') {
    const room = {code: code(), players: new Map()};
    const p = player(b.name, 0, b.avatar);
    room.players.set(p.id, p); room.host = p.id; reset(room); rooms.set(room.code, room);
    return [200, snapshot(room, p)];
  }
  const room = rooms.get(String(b.code || '').toUpperCase());
  if (!room) return [404, {error: 'Room not found.'}];
  if (b.action === 'join') {
    if (room.phase !== 'lobby') return [409, {error: 'Wait for the next lobby.'}];
    if (room.players.size >= 4) return [409, {error: 'Room is full.'}];
    const used = [...room.players.values()].map(p => p.slot);
    const slot = DEFAULT_AVATARS.findIndex((_, i) => !used.includes(i)), p = player(b.name, slot, b.avatar);
    room.players.set(p.id, p); return [200, snapshot(room, p)];
  }
  const p = room.players.get(b.id);
  if (!p) return [404, {error: 'Session expired.'}];
  p.seen = Date.now();
  if (b.action === 'leave') { remove(room, p.id); return [200, {left: true}]; }
  if (b.action === 'start' && room.host === p.id && room.phase === 'lobby' && room.players.size >= 2) {
    reset(room); room.phase = 'countdown'; room.countdown = 3;
  }
  if (b.action === 'reset' && room.host === p.id && room.phase === 'finished') reset(room);
  if (b.action === 'input' && room.phase === 'running' && p.alive && Number.isSafeInteger(b.seq) && b.seq > p.seq) {
    let x = Number.isFinite(b.x) ? clamp(b.x, -1, 1) : 0;
    let y = Number.isFinite(b.y) ? clamp(b.y, -1, 1) : 0;
    const length = Math.hypot(x, y);
    if (length > 1) { x /= length; y /= length; }
    p.seq = b.seq; p.inputX = x; p.inputY = y; p.inputAt = Date.now();
    if (Number.isSafeInteger(b.dashSeq) && b.dashSeq > p.dashSeq) {
      p.dashSeq = b.dashSeq;
      p.dashAccepted = false;
      const dx = b.dashX, dy = b.dashY;
      const magnitude = Number.isFinite(dx) && Number.isFinite(dy) ? Math.hypot(dx, dy) : 0;
      if (p.dashCooldown <= 0 && magnitude >= 0.15) {
        p.dashX = dx / magnitude; p.dashY = dy / magnitude;
        p.dashTime = DASH_DURATION; p.dashCooldown = DASH_COOLDOWN;
        p.dashAccepted = true;
      }
    }
  }
  if (lightweight && b.action === 'input') return [200, {ok: true, seq: p.seq, serverTime: Date.now()}];
  return [200, snapshot(room, p)];
}
function createServer() {
  const streams = createStreams(rooms, snapshot);
  const server = http.createServer((req, res) => {
    if (req.method === 'GET' && req.url.split('?')[0] === '/events') {
      streams.open(req, res); return;
    }
    if (req.method === 'GET' && (req.url === '/' || req.url === '/preview.html')) {
      fs.readFile(path.join(__dirname, 'preview.html'), (err, data) => {
        if (err) { res.writeHead(500); return res.end('Preview unavailable'); }
        res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}); res.end(data);
      }); return;
    }
    res.setHeader('Content-Type', 'application/json');
    if (req.method !== 'POST' || req.url !== '/api') { res.writeHead(404); return res.end('{}'); }
    let body = '';
    req.on('data', c => { body += c; if (body.length > 2048) req.destroy(); });
    req.on('end', () => {
      try {
        const b = JSON.parse(body);
        if (!b || typeof b !== 'object') throw new Error();
        const [status, data] = handle(b, true);
        res.writeHead(status); res.end(JSON.stringify(data));
      } catch { res.writeHead(400); res.end(JSON.stringify({error: 'Invalid request.'})); }
    });
  });
  server.publishRooms = streams.publish;
  return server;
}
function run() {
  const server = createServer();
  let previous = performance.now();
  let accumulator = 0, broadcast = 0;
  setInterval(() => {
    const now = performance.now(), elapsed = Math.min(0.1, (now - previous) / 1000); previous = now;
    accumulator += elapsed; broadcast += elapsed;
    while (accumulator >= 1 / 60) {
      for (const room of rooms.values()) {
        for (const p of [...room.players.values()]) if (Date.now() - p.seen > 20000) remove(room, p.id);
        step(room, 1 / 60);
      }
      accumulator -= 1 / 60;
    }
    if (broadcast >= 0.05) { broadcast %= 0.05; server.publishRooms(); }
  }, 8);
  server.listen(Number(process.env.PORT || 8080), '0.0.0.0', () => console.log('Bird Duo room server ready.'));
}
if (require.main === module) run();
module.exports = {createServer, handle, step, rooms};
