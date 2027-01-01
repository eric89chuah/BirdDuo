const assert = require('node:assert/strict');
const {handle, step, rooms} = require('./server');
const [,host] = handle({action:'create'});
handle({action:'join',code:host.code});
const room=rooms.get(host.code),p=room.players.get(host.id);
const other=[...room.players.values()][1];
handle({action:'start',code:host.code,id:host.id});step(room,3.1);
let seq=0;
function input(x,y,n=++seq){return handle({action:'input',code:host.code,id:host.id,seq:n,x,y});}
for(let i=0;i<8;i++){
  p.x=125;p.y=300;p.knockX=p.knockY=0;other.x=125;other.y=550;
  const x=Math.cos(i*Math.PI/4),y=Math.sin(i*Math.PI/4);
  input(x,y);step(room,0.1);
  assert(Math.abs(p.x-(125+x*27))<0.001);
  assert(Math.abs(p.y-(300+y*27))<0.001);
}
p.x=125;p.y=300;p.knockX=p.knockY=0;
input(10,10);step(room,0.1);
assert(Math.abs(Math.hypot(p.x-125,p.y-300)-27)<0.001,'Diagonal speed is capped');
const oldSeq=p.seq;input(-1,0,oldSeq-1);
assert(p.inputX>0,'Older packets cannot override newer input');
input(0,0);const x=p.x,y=p.y;step(room,0.1);
assert.equal(p.x,x);assert.equal(p.y,y,'Release stops movement');
input(1,0);p.inputAt=Date.now()-2000;step(room,0.1);
assert.equal(p.x,x,'Disconnected controls expire');
p.x=453;p.y=300;input(1,0);step(room,0.1);assert.equal(p.x,454);
rooms.delete(room.code);
console.log('Eight directions, speed limit, release, stale input and bounds checks passed.');
