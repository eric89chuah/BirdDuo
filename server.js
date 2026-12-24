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
const SPEED = 165, GRAVITY = 1050, FLAP = -345, FLOOR = 708, X = 125, R = 17;
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function code() {
  let s;
  do { s = Array.from({length: 5}, () => alphabet[randomInt(alphabet.length)]).join(''); } while (rooms.has(s));
  return s;
}
function player(name, slot, requestedAvatar) {
  const avatar = Object.hasOwn(AVATARS, requestedAvatar) ? requestedAvatar : DEFAULT_AVATARS[slot];
  return {id: randomUUID(), name: String(name || 'Pilot').trim().slice(0, 16) || 'Pilot',
    slot, avatar, color: AVATARS[avatar], y: 330, v: 0, alive: true, score: 0, seq: 0, seen: Date.now()};
}
function makePipe(x, first = false) {
  return {x, center: first ? 350 : 255 + Math.random() * 210, passed: false};
}
function reset(room) {
  room.phase = 'lobby'; room.pipes = []; room.distance = 0; room.winner = ''; room.countdown = 0;
  for (const p of room.players.values()) { p.y = 330; p.v = 0; p.alive = true; p.score = 0; p.seq = 0; }
}
function finish(room) {
  room.phase = 'finished';
  const alive = [...room.players.values()].filter(p => p.alive);
  room.winner = alive.length === 1 ? alive[0].id : '';
}
function intersects(y, x, top, height) {
  const nx = Math.max(x, Math.min(x + 76, X)), ny = Math.max(top, Math.min(top + height, y));
  return (X - nx) ** 2 + (y - ny) ** 2 < R * R;
}
function step(room, dt) {
  if (room.phase === 'countdown') {
    room.countdown -= dt;
    if (room.countdown <= 0) { room.phase = 'running'; room.pipes = [makePipe(480, true), makePipe(738)]; }
    return;
  }
  if (room.phase !== 'running') return;
  room.distance += SPEED * dt;
  for (const pipe of room.pipes) pipe.x -= SPEED * dt;
  for (const p of room.players.values()) {
    if (!p.alive) continue;
    p.v = Math.min(520, p.v + GRAVITY * dt); p.y += p.v * dt;
    if (p.y < R || p.y + R >= FLOOR) { p.alive = false; continue; }
    for (const pipe of room.pipes) {
      const top = pipe.center - 95, bottom = pipe.center + 95;
      if (intersects(p.y, pipe.x - 4, 0, top) || intersects(p.y, pipe.x - 4, bottom, FLOOR - bottom)) {
        p.alive = false; break;
      }
    }
  }
  for (const pipe of room.pipes) {
    if (!pipe.passed && pipe.x + 68 < X - R) {
      pipe.passed = true;
      for (const p of room.players.values()) if (p.alive) p.score++;
    }
  }
  if (room.pipes.at(-1).x < 252) room.pipes.push(makePipe(room.pipes.at(-1).x + 258));
  room.pipes = room.pipes.filter(p => p.x > -80);
  if ([...room.players.values()].filter(p => p.alive).length <= 1) finish(room);
}
function snapshot(room, p) {
  return {code: room.code, id: p.id, host: room.host === p.id, phase: room.phase,
    countdown: Math.max(0, room.countdown), distance: room.distance, winner: room.winner,
    pipes: room.pipes.map(({x, center}) => ({x, center})),
    players: [...room.players.values()].map(({id, name, slot, avatar, color, y, v, alive, score, seq}) =>
      ({id, name, slot, avatar, color, y, v, alive, score, seq}))};
}
function remove(room, id) {
  room.players.delete(id);
  if (!room.players.size) { rooms.delete(room.code); return; }
  if (room.host === id) room.host = room.players.keys().next().value;
  if ((room.phase === 'running' || room.phase === 'countdown') && room.players.size < 2) finish(room);
}
function handle(b) {
  if (b.action === 'ping') return [200, {pong: true}];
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
  if (room.phase === 'running' && p.alive && Number.isSafeInteger(b.seq) && b.seq > p.seq) {
    p.seq = b.seq; p.v = FLAP;
  }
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
        const [status, data] = handle(b); res.writeHead(status); res.end(JSON.stringify(data));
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
