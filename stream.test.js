const assert = require('node:assert/strict');
const {createServer, handle, step, rooms} = require('./server');
async function main() {
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  const abort = new AbortController();
  async function post(action, extra = {}) {
    const r = await fetch(base + '/api', {method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({action, ...extra})});
    return r.json();
  }
  try {
    const a = await post('create', {name: 'Pilot A'});
    const b = await post('join', {code: a.code, name: 'Pilot B'});
    const response = await fetch(base + '/events?' + new URLSearchParams({code: a.code, id: a.id}), {signal: abort.signal});
    assert.match(response.headers.get('content-type'), /text\/event-stream/);
    const reader = response.body.getReader(), decoder = new TextDecoder();
    let buffer = '';
    async function next() {
      while (!buffer.includes('\n\n')) {
        const chunk = await reader.read();
        assert(!chunk.done, 'Stream ended early');
        buffer += decoder.decode(chunk.value, {stream: true});
      }
      const end = buffer.indexOf('\n\n'), event = buffer.slice(0, end);
      buffer = buffer.slice(end + 2);
      return JSON.parse(event.slice(6));
    }
    assert.equal((await next()).players.length, 2);
    await post('start', {code: a.code, id: a.id});
    const room = rooms.get(a.code);
    step(room, 3.1);
    const ack = await post('input', {code: a.code, id: a.id, seq: 1, x: 1, y: 0});
    assert.equal(ack.seq, 1);
    assert.equal(ack.ok, true);
    assert(Number.isFinite(ack.serverTime));
    assert.equal(ack.players, undefined, 'Input acknowledgements stay small');
    server.publishRooms();
    const update = await next();
    assert.equal(update.phase, 'running');
    assert.equal(update.players.find(p => p.id === a.id).seq, 1);
    assert.equal(update.id, a.id);
    assert.notEqual(a.id, b.id);
    console.log('Live stream, shared state and input acknowledgment checks passed.');
  } finally {
    abort.abort();
    server.closeAllConnections?.();
    server.close();
  }
}
main().catch(e => {console.error(e); process.exitCode = 1;});
