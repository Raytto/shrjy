// Use the game client's actual interpolation and prediction code. Replay a
// deterministic, jittery link at 60 Hz without a GPU or a production account.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const session=readFileSync(new URL('../src/online/session.js',import.meta.url),'utf8');
const code=session.slice(0,session.indexOf(' function drawOthers()'));
function view(){
 let clock=0;
 const api=runInNewContext(`(()=>{
  const {min,max,hypot,atan2,abs,exp,sin,cos}=Math;
  const clamp=(x,a,b)=>max(a,min(x,b));
  let offset=0,offsetReady=false,lastFrame=0,tracking='',gate='';
  const me={slot:0},p={slot:1,x:0,y:0,z:0,p:0,a:3.1,step:0,frames:[],speed:0};
  const peers=new Map([['other',p]]),bySlot=new Map([[1,p]]);
  const player={x:0,z:0},vehicle=null,connected=true;
  function phonePulse(){} // Isolated timing replay without menu DOM.
  ${code}
  return {p,frames,smooth,player,me,peers,bySlot,peerData,correction:v=>priorWarp=v};
 })()`,{performance:{now:()=>clock},document:{hidden:false}});
 return {...api,time:t=>clock=t,receive:(at,x,angle=-3.1,warp=0,seat=0,task=0)=>api.frames({at:100000+at,list:[[1,x,0,0,angle,100,seat,task,warp,1009]]})}
}
test('predicts across jitter, eases out of a 400 ms outage and cannot run on forever',()=>{
 const v=view(),step=1000/60,samples=[],x=t=>Math.min(t,4000)*.006;
 const gaps=[0,19,4,41,10,1,28,5];
 const arrivals=Array.from({length:48},(_,i)=>[100*i+50+gaps[i%gaps.length],100*i]).filter(([,s])=>s<2200||s>=2600);
 for(let i=0;i<350;i++){
   const at=step*i;v.time(at);
   while(arrivals.length&&arrivals[0][0]<=at){
     const [,s]=arrivals.shift();
     v.receive(s,x(s),s>850?-3.1:3.1)
   }
   v.smooth(step/1000);samples.push(v.p.x);assert.ok(Math.abs(v.p.a-3.1)<.15);
 }
 const speeds=samples.slice(1).map((n,i)=>(n-samples[i])*60);
 assert.ok(Math.max(...speeds)<23);
 assert.ok(Math.min(...speeds)>-.2);
 assert.ok(Math.abs(v.p.x-x(4000))<.01);
 assert.ok(samples[146]>12.8&&samples[146]<13.25);
 assert.ok(Math.max(...samples)<24.7);
 console.log('6 m/s | largest 60 Hz correction in metres',+(Math.max(...speeds)/60).toFixed(3),'| final error',Math.abs(v.p.x-24).toFixed(4))
});
test('intentional trip resets interpolation, updated driver/seat flags apply immediately',()=>{
 const v=view();v.time(10);v.receive(0,0);
 v.time(110);v.receive(100,1);
 v.time(210);v.receive(200,12340,1,1,['c5',1,4]);
 v.smooth(.016);
 assert.equal(v.p.x,12340);assert.equal(v.p.ride.id,'c5');assert.equal(v.p.ride.seat,1);assert.equal(v.p.speed,0);
 v.time(310);v.receive(300,12341,1,1,0,'mahjong');assert.equal(v.p.ride,null);assert.equal(v.p.activity,'mahjong')
});
test('small corrections apply to the player progressively, unrelated activities clear them',()=>{
 const v=view();
 v.correction({x:2,z:-.3});
 v.smooth(.016);
 assert.ok(v.player.x>0&&v.player.x<1);
 for(let i=0;i<40;i++)v.smooth(.016);
 assert.ok(Math.abs(2-v.player.x)<.04);
 const before=v.player.x;
 v.correction({x:1,z:1});v.me.ride={seat:0};v.smooth(.016);v.me.ride=null;v.smooth(.016);
 assert.equal(v.player.x,before)
});

test('30 slots interpolate independently and slot 29 ignores an older room echo after a direct update',()=>{
 const v=view();
 for(let slot=2;slot<30;slot++){
   const p={...v.p,slot,x:slot,frames:[]};
   v.peers.set('peer-'+slot,p);v.bySlot.set(slot,p)
 }
 for(let step=0;step<90;step++){
   const time=10+step*100;
   v.time(time);
   const list=Array.from({length:30},(_,i)=>[i,i+step*.1,0,0,3.1,100,0,0,0,1009,step+1]);
   v.frames({at:100000+time,list});
   for(let i=0;i<6;i++){v.time(time+100*i/6);v.smooth(1/60)}
 }
 assert.equal(v.peers.size,29);
 for(const [slot,p] of v.bySlot){
   assert.ok(Math.abs(p.x-(slot+8.9))<.18);
   assert.ok(p.frames.length<=10)
 }
 const p=v.bySlot.get(29);
 v.time(9010);
 v.peerData(29,[1,91,38,0,0,3.1,0,0,0,0]);
 assert.equal(p.lastN,91);
 v.time(9020);
 v.frames({at:109020,list:[[29,37.9,0,0,3.1,100,0,0,0,0,90]]});
 assert.equal(p.frames.at(-1).x,38);
 assert.equal(v.bySlot.get(28).lastN,90)
});

