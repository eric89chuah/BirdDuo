const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {handle, rooms} = require('./server');
const html = fs.readFileSync(path.join(__dirname, 'preview.html'), 'utf8');
const match = html.match(/const avatarCatalog = (.*);/);
assert(match, 'Browser avatar catalog is missing');
const catalog = JSON.parse(match[1]);
assert.equal(catalog.length, 12);
for (const avatar of catalog) {
  assert.match(avatar.svg, /^<svg\b/);
  const asset = path.join(__dirname, 'avatars', avatar.id + '.svg');
  if (fs.existsSync(asset)) assert.equal(fs.readFileSync(asset, 'utf8'), avatar.svg);
  const [status, created] = handle({action:'create', name:'Pilot', avatar:avatar.id});
  assert.equal(status, 200);
  assert.equal(created.players[0].avatar, avatar.id);
  const [, joined] = handle({action:'join', code:created.code, name:'Friend', avatar:avatar.id});
  assert.equal(joined.players[1].avatar, avatar.id);
  assert.equal(joined.players[1].color, avatar.color);
  rooms.delete(created.code);
}
const [, fallback] = handle({action:'create', name:'Pilot', avatar:'unknown'});
assert.equal(fallback.players[0].avatar, 'goldfinch');
rooms.delete(fallback.code);
console.log('All 12 avatar artwork and room selection checks passed.');
