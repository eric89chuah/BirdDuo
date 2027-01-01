const assert=require('node:assert/strict');
const {handle,step,rooms}=require('./server');
const [,a]=handle({action:'create'});
const [,b]=handle({action:'join',code:a.code});
const room=rooms.get(a.code),p=room.players.get(a.id),friend=room.players.get(b.id);
handle({action:'start',code:a.code,id:a.id});step(room,3.1);
assert.equal(p.lives,3);assert.equal(friend.lives,3);
assert.equal(room.pipes[1].x-room.pipes[0].x,480);
friend.x=450;friend.y=350;
for(let remaining=2;remaining>=0;remaining--){
  const pipe=room.pipes[0];pipe.x=125;pipe.center=350;
  p.x=125;p.y=100;step(room,1/60);
  assert.equal(p.lives,remaining);
  assert.equal(friend.lives,3,'Lives are individual');
  if(remaining===0){assert.equal(p.alive,false);assert.equal(room.winner,friend.id);break;}
  assert(p.alive&&p.shield>0,'A life loss respawns with protection');
  assert.equal(p.y,350);
  p.x=125;p.y=100;step(room,1/60);
  assert.equal(p.lives,remaining,'Protection prevents repeated damage');
  p.shield=0;step(room,1/60);
  assert.equal(p.lives,remaining,'The same pipe cannot take another life');
  p.y=350;pipe.x=0;step(room,1/60);
  assert.equal(p.score,0,'A hit pipe does not award a point');
  for(let i=0;i<80;i++)step(room,1/60);
}
handle({action:'reset',code:a.code,id:a.id});
assert.equal(p.lives,3);assert.equal(p.shield,0);assert.equal(p.alive,true);
rooms.delete(room.code);
console.log('Three lives, respawn protection, scoring and replay checks passed.');
