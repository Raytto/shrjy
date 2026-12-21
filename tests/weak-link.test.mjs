// Deterministic link trace. The same interpolation functions run in the game.
// WebSocket delays are in order. The RTC route may drop and reorder packets.
import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
function view(){
 const session=readFileSync(process.env.SHRJY_QA_PREVIOUS||new URL('../src/online/session.js',import.meta.url),'utf8');
 const code=session.slice(0,session.indexOf(' function drawOthers()'));
 let now=0;
 const game=runInNewContext(`(()=>{
   const {min,max,hypot,atan2,abs,exp,sin,cos,round,sqrt}=Math;
   const clamp=(x,a,b)=>max(a,min(x,b));
   let offset=0,offsetReady=false,lastFrame=0,tracking='',gate='';
   const me={slot:0},p={slot:1,x:0,y:0,z:0,a:0,p:0,step:0,frames:[],speed:0};
   const peers=new Map([['p',p]]),bySlot=new Map([[1,p]]);
   const player={x:0,z:0},vehicle=null,connected=true;
   function phonePulse(){}
   ${code}
   return {p,frames,smooth,peerData};
 })()`,{performance:{now:()=>now},document:{hidden:false}});
 return {...game,time:n=>now=n}
}
const metre=v=>Math.round(v*1000)/1000;
function replay({name,base,spread,loss,stall,hybrid,fps=60}){
 const v=view(),events=[];
 let seed=937;
 const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const point=t=>{
   const u=Math.min(15,Math.max(0,t)*.001);
   return [u<=7?u*7.5:52.5-(u-7)*7.5,Math.sin(u*2)*1.2,u>7?-Math.PI/2:Math.PI/2]
 };
 let last=0,rtc=0,ws=0,discard=0;
 for(let s=0;s<=17000;s+=100){
   const [x,z,a]=point(s),n=1+s/100,blackout=s>=3500&&s<3500+stall;
   const rtcOn=hybrid&&s<10200&&!(s>=6600&&s<=7500);
   if(rtcOn&&s>0&&!blackout&&rand()>=loss){
     const arrival=s+base*.45+spread*rand()+(rand()<.14?155:0);
     events.push([arrival,()=>v.peerData(1,[1,n,x,0,z,a,0,0,0,0])]);rtc++
   }
   const send=!blackout&&(!rtcOn||!(s%1000)||rand()<.23);
   if(!send&&blackout){discard++;continue}
   const arrival=last=Math.max(last+.04,s+base+spread*rand()+(rand()<.06?125:0));
   events.push([arrival,()=>v.frames({at:100000+s,list:send?[[1,x,0,z,a,100,0,0,0,0,n]]:[]})]);ws++
 }
 events.sort((a,b)=>a[0]-b[0]);
 const steps=[],errors=[];
 let prev=[0,0],stopped=0,maxPause=0,settled=null;
 for(let i=0;i<=18*fps;i++){
   const time=i*1000/fps;
   v.time(time);
   while(events.length&&events[0][0]<=time)events.shift()[1]();
   v.smooth(1/fps);
   const dist=Math.hypot(v.p.x-prev[0],v.p.z-prev[1]);
   const [x,z]=point(time);
   if(time>800&&time<14900){
     steps.push(dist);
     errors.push(Math.hypot(v.p.x-x,v.p.z-z));
     if(dist<.001)stopped+=1000/fps;else stopped=0;
     maxPause=Math.max(stopped,maxPause)
   }
   const since=time-3500-stall;
   if(since>0&&settled===null&&Math.hypot(v.p.x-x,v.p.z-z)<3.5)settled=since;
   prev=[v.p.x,v.p.z];
   assert.ok(Number.isFinite(dist)&&v.p.frames.length<=10)
 }
 const quant=(a,q)=>metre(a.sort((a,b)=>a-b)[Math.floor((a.length-1)*q)]);
 const final=point(15000);
 return {name,fps,ws,rtc,discard,stepMax:metre(Math.max(...steps)),step99:quant(steps,.99),error50:quant(errors,.5),error90:quant(errors,.9),
   maxPause:Math.round(maxPause),catchup:Math.ceil(settled??9999),stopError:metre(Math.hypot(final[0]-v.p.x,final[1]-v.p.z))}
}
for(const config of [
 {name:'healthy',base:28,spread:7,loss:0,stall:0,hybrid:false},
 {name:'jitter',base:90,spread:130,loss:.22,stall:500,hybrid:true},
 {name:'relay',base:120,spread:150,loss:.32,stall:800,hybrid:false},
 {name:'silence',base:90,spread:80,loss:.25,stall:2400,hybrid:true},
 {name:'background',base:110,spread:90,loss:.3,stall:2500,hybrid:true,fps:30}
])test('client movement under '+config.name,()=>{
 const m=replay(config);
 console.log('WALK',JSON.stringify(m));
 assert.ok(m.stepMax<=42/m.fps+.01,'single step '+m.stepMax);
 assert.ok(m.stopError<.03);
 assert.ok(m.error50<(config.name==='healthy'?1.95:3.5));
 assert.ok(m.catchup<1550)
});
test('a stale WSS echo cannot rewind a newer RTC position; a real teleport still wins',()=>{
 const v=view(),f=(at,n,x,hp=100,shift=0)=>v.frames({at:100000+at,list:[[1,x,0,0,0,hp,0,0,shift,0,n]]});
 v.time(10);f(0,5,1);
 v.time(110);v.peerData(1,[1,6,2,0,0,0,0,0,0,0]);
 v.time(490);f(100,5,1,80);
 assert.equal(v.p.hp,80);assert.equal(v.p.lastN,6);assert.equal(v.p.frames.at(-1).x,2);
 v.time(510);f(500,6,7200,80,1);v.smooth(.016);
 assert.equal(v.p.x,7200)
});

test('first position and buffered teleport never glide across districts from a stale roster',()=>{
 const v=view();
 const update=(t,x,z,warp)=>{v.time(t);v.frames({at:t,list:[[1,x,.12,z,0,80,0,0,warp,0,t]]})};
 update(100,1477,-2995,3);update(1110,1477,-2995,3);
 v.smooth(1/60);
 assert.equal(v.p.x,1477);assert.equal(v.p.z,-2995);
 update(1360,-163,190,4);update(2370,-163,190,4);
 v.smooth(1/60);
 assert.equal(v.p.x,-163);assert.equal(v.p.z,190)
});
