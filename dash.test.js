const assert = require('node:assert/strict');
const {handle,step,rooms} = require('./server');
const [,host]=handle({action:'create'});
handle({action:'join',code:host.code});
const room=rooms.get(host.code),p=room.players.get(host.id),other=[...room.players.values()][1];
handle({action:'start',code:host.code,id:host.id});step(room,3.1);
other.x=400;other.y=550;p.x=125;p.y=350;
let seq=0;
function input(dashSeq,dashX,dashY,x=0,y=0){
  return handle({action:'input',code:host.code,id:host.id,seq:++seq,dashSeq,dashX,dashY,x,y})[1];
}
let state=input(1,1,0);
assert.equal(state.players[0].dashAccepted,true);
assert.equal(p.dashCooldown,1.5);
for(let i=0;i<14;i++)step(room,0.01);
assert(Math.abs(p.x-253.8)<0.01,'Dash travels the short fixed distance');
assert.equal(p.dashTime,0);
const cooldown=p.dashCooldown;
input(1,0,1);assert.equal(p.dashCooldown,cooldown,'Duplicate requests cannot repeat a dash');
state=input(2,0,-1);assert.equal(state.players[0].dashAccepted,false);
p.dashCooldown=0;input(2,0,-1);assert.equal(p.dashTime,0,'Rejected requests cannot activate later');
input(3,1,1);assert.equal(p.dashAccepted,true);
assert(Math.abs(Math.hypot(p.dashX,p.dashY)-1)<1e-9,'Diagonal dash is normalized');
// A dash still collides with pipes.
p.x=120;p.y=100;p.lives=1;room.pipes[0].x=150;room.pipes[0].center=350;
for(let i=0;i<8&&p.alive;i++)step(room,1/60);
assert.equal(p.alive,false);
rooms.delete(room.code);
console.log('Dash distance, direction, cooldown, replay protection and pipe collisions passed.');
