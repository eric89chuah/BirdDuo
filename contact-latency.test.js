// Deterministic browser/server simulation with clock skew, variable delay and a slow uplink.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {handle,step,rooms}=require('./server');
const html=fs.readFileSync(__dirname+'/preview.html','utf8');
let script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
script=script.replace(/\}\)\(\);\s*$/, 'window.debug=()=>({net,remotePosition,serverNow,applyRoom});})();');
const realNow=Date.now,base=realNow();
let time=0,queue=[],frame,stream,flight=0,maxFlight=0,lastDelivery=0,requestNo=0,friendId='',friendSeq=0;
Date.now=()=>base+time;
const schedule=(at,fn)=>queue.push({at,fn});
const elements={},events={},canvasEvents={};
const ctx=new Proxy({}, {get(o,k){if(k==='createLinearGradient')return ()=>({addColorStop(){}});
  return o[k]||(()=>{});},set(o,k,v){o[k]=v;return true;}});
const canvas={getContext:()=>ctx,addEventListener:(k,f)=>canvasEvents[k]=f,
  getBoundingClientRect:()=>({left:0,top:0,width:480,height:800}),setPointerCapture(){}};
function make(){return {children:[],value:'',open:false,listeners:{},setAttribute(){},append(...v){this.children.push(...v);},
  replaceChildren(){this.children=[];},addEventListener(k,f){this.listeners[k]=f;},showModal(){this.open=true;},
  close(){this.open=false;this.listeners.close?.();}};}
function el(id){return elements[id] ||= Object.assign(make(),{value:id==='pilot'?'Pilot':''});}
const document={getElementById:id=>id==='game'?canvas:el(id),createElement:make,addEventListener:(k,f)=>events[k]=f};
class Image{constructor(){this.complete=true;this.naturalWidth=88;}}
class EventSource{constructor(){stream=this;}close(){}emit(s){this.onmessage({data:JSON.stringify(s)});}}
const fetch=async(_,req)=>{
  const b=JSON.parse(req.body),n=++requestNo,isInput=b.action==='input';
  if(isInput){flight++;maxFlight=Math.max(maxFlight,flight);}
  return new Promise(resolve=>schedule(time+75+(n*37%55),()=>{
    const [status,data]=handle(b,true);
    schedule(time+80+(n*19%45),()=>{if(isInput)flight--;resolve({ok:status===200,json:async()=>data});});
  }));
};
const window={};
const sandbox={window,document,Image,EventSource,fetch,URLSearchParams,Date,Math,console,
  performance:{timeOrigin:base+5000,now:()=>time},location:{protocol:'https:'},
  localStorage:{getItem:()=>null,setItem(){}},requestAnimationFrame:f=>frame=f,setInterval:()=>1,clearInterval(){}};
const flush=()=>new Promise(resolve=>setImmediate(resolve));
let room=null,nextBroadcast=0,firstPred=null,firstAuth=null;
async function advance(ms){
  const end=time+ms;
  while(time<end){
    time=Math.min(end,time+1000/60);
    queue.sort((a,b)=>a.at-b.at);
    while(queue.length&&queue[0].at<=time){queue.shift().fn();queue.sort((a,b)=>a.at-b.at);}
    await flush();
    if(room){
      if(friendId&&Math.floor(time/100)>friendSeq){
        friendSeq=Math.floor(time/100);
        handle({action:'input',code:room.code,id:friendId,seq:friendSeq,x:0,y:Math.sin(time/240)*0.35});
      }
      step(room,1/60);
      if(time>=nextBroadcast&&stream){
        const state=handle({action:'sync',code:room.code,id:room.host})[1];
        const delivery=Math.max(lastDelivery+1,time+65+(Math.floor(time)*17%90));
        lastDelivery=delivery;schedule(delivery,()=>stream.emit(state));nextBroadcast=time+50;
      }
    }
    frame(time);await flush(); if(window.debug){const n=window.debug().net; if(n?.contacts?.size && firstPred===null)firstPred=time; if(room && room.players.get(room.host).hit && firstAuth===null)firstAuth=time;}
  }
}
async function main(){
  try{
    vm.runInNewContext(script,sandbox);
    el('multi').onclick();const creating=el('createRoom').onclick();await advance(400);await creating;
    room=[...rooms.values()][0];
    const [,friend]=handle({action:'join',code:room.code,name:'Friend'});
    handle({action:'start',code:room.code,id:room.host});step(room,3.1);
    const host=room.players.get(room.host),other=room.players.get(friend.id);
    host.x=125;host.y=350;other.x=225;other.y=350;
    await advance(400);
    events.keydown({code:'ArrowRight',preventDefault(){}});
    await advance(800);
    assert(firstPred!==null && firstAuth!==null,'Both client and server detect the collision');
    assert(firstPred<firstAuth,'Local contact responds before the delayed server: '+firstPred+' / '+firstAuth);
    assert(host.hit>0 && other.hit>0,'Server transfers the collision to both players');
    assert(Math.abs(other.knockX)>0,'Other player receives horizontal knockback');
    events.keyup({code:'ArrowRight'});await advance(850);
    const n=window.debug().net;
    const error=Math.hypot(n.x-host.x,n.y-host.y);
    assert(error<55,'Prediction settles after contact: '+error);
    console.log('Delayed collision passed. Local response '+(firstAuth-firstPred).toFixed(0)+'ms before server, settled error '+error.toFixed(1)+'.');
  }finally{Date.now=realNow;rooms.clear();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});



