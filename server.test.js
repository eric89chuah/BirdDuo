const assert = require('node:assert/strict');
const { createServer, handle, step, rooms } = require('./server');
async function main() {
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  async function post(action, data = {}) {
    const r = await fetch(base + '/api', {method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({action, ...data})});
    return {status: r.status, data: await r.json()};
  }
  try {
    assert.equal((await fetch(base)).status, 200);
    const a = (await post('create', {name: 'A'})).data;
    const b = (await post('join', {code: a.code, name: 'B'})).data;
    assert.equal(b.players.length, 2);
    const room = rooms.get(a.code);
    await post('start', {code: a.code, id: a.id});
    assert.equal(room.phase, 'countdown');
    step(room, 3.1);
    assert.equal(room.phase, 'running');
    await post('input', {code: a.code, id: a.id, seq: 1, x: 1, y: -1});
    assert(Math.abs(room.players.get(a.id).inputX - Math.SQRT1_2) < 0.001);
    step(room, 0.02);
    assert(room.players.get(a.id).y < room.players.get(b.id).y);
    room.pipes[0].x = 35;
    step(room, 0.02);
    assert.equal(room.players.get(a.id).score, 1);
    room.pipes[0].x = 125;
    room.players.get(a.id).y = 350;
    room.players.get(b.id).x = 125;
    room.players.get(b.id).y = 100;
    room.players.get(b.id).lives = 1;
    step(room, 0.02);
    assert.equal(room.phase, 'finished');
    assert.equal(room.winner, a.id);
    await post('reset', {code: a.code, id: a.id});
    assert.equal(room.phase, 'lobby');
    await post('leave', {code: a.code, id: a.id});
    assert.equal(room.host, b.id);
    await post('leave', {code: b.code, id: b.id});
    assert(!rooms.has(a.code));
    console.log('Multiplayer room, flight, scoring, winner and replay checks passed.');
  } finally { server.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
