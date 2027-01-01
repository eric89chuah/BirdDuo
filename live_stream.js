// Server-sent snapshots keep room updates flowing without repeated HTTP polling.
function createStreams(rooms, snapshot) {
  const clients = new Set();
  function send(client, room, player) {
    if (client.res.destroyed || client.res.writableEnded) { clients.delete(client); return; }
    if (client.res.writableLength > 65536) { client.res.end(); clients.delete(client); return; }
    if (client.res.writableNeedDrain) return;
    const state = snapshot(room, player);
    const json = JSON.stringify(state).replace(/[\u007f-\uffff]/g,
      c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
    const now = Date.now();
    const signature = room.phase === 'running' || room.phase === 'countdown' ? json : JSON.stringify({...state, serverTime: 0});
    if (signature === client.lastPayload && now - client.lastSent < 3000) return;
    client.lastPayload = signature;
    client.lastSent = now;
    client.res.write('data: ' + json + '\n\n');
  }
  function open(req, res) {
    const url = new URL(req.url, 'http://localhost');
    const code = String(url.searchParams.get('code') || '').toUpperCase();
    const id = url.searchParams.get('id');
    const room = rooms.get(code), player = room && room.players.get(id);
    if (!player) { res.writeHead(404); res.end('Room not found'); return; }
    res.writeHead(200, {'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform', 'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no'});
    res.flushHeaders();
    const client = {code, id, res, lastPayload: '', lastSent: 0};
    clients.add(client);
    res.on('close', () => clients.delete(client));
    res.on('error', () => clients.delete(client));
    player.seen = Date.now();
    res.socket?.setNoDelay(true);
    send(client, room, player);
  }
  function publish() {
    for (const client of clients) {
      const room = rooms.get(client.code), player = room && room.players.get(client.id);
      if (!player) { client.res.end(); clients.delete(client); continue; }
      player.seen = Date.now();
      send(client, room, player);
    }
  }
  return {open, publish};
}
module.exports = {createStreams};
