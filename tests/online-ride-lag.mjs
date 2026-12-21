// SHRJY_FIXTURE=tests/online-ride-lag.mjs node tests/online-game.mjs custom
// Two local WebView2 renderers, normal input, a real loopback WebSocket
// room and simulated SMS. Only this test build carries the frame recorder.
import {rideSteps} from './side-parking-online.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {build,unpack} from '../build.mjs';
import {hosted} from '../build-hosted.mjs';

function monitor(){
 const q=window.rideQA={start:0,render:[],direct:0,echo:0,pressed:false};
 const peer=MotorNet.peerMove,receive=MotorNet.receive;
 let last=0;
 MotorNet.peerMove=(p,n,...args)=>{
   const ok=peer(p,n,...args);
   if(ok){last=n;q.direct++}
   return ok
 };
 MotorNet.receive=m=>{
   if(m.t==='motor.frame')for(const row of m.list)if(last&&row[9]<=last)q.echo++;
   return receive(m)
 };
 const throttle=on=>{
   if(q.pressed===on)return;
   q.pressed=on;
   document.body.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code:'KeyW',key:'w',bubbles:true,cancelable:true}))
 };
 q.step=()=>{
   const c=vehicle,t=Date.now();
   if(!c?.motorId||!Online.me?.ride)return;
   if(!q.start&&c.motorPeople?.[1])q.start=t;
   if(!q.start)return;
   const age=t-q.start;
   if(c.motorSeat===0){
     if(age>=13500||!Online.connected||c.sp>17)throttle(false);
     else if(age>450&&c.sp<15)throttle(true);
     const brake=age>=13500&&Online.connected&&c.sp>.65;
     if(brake!==!!q.braking){
       q.braking=brake;
       document.body.dispatchEvent(new KeyboardEvent(brake?'keydown':'keyup',{code:'KeyS',key:'s',bubbles:true,cancelable:true}))
     }
   }
   q.render.push([t,c.x,c.y,c.z,c.sp,c.motorSeat,+Online.connected,q.direct,q.echo,Math.hypot(c.x-player.x,c.z-player.z)])
 }
}
function observeBuild(srv){
 const step='if(!capturing)Online.tick(t);',tail='window.siegeBoot(100,';
 const src=unpack(build());
 assert.ok(src.includes(step)&&src.includes(tail));
 const test=hosted(src.replace(step,step+'window.rideQA?.step();').replace(tail,()=>'('+monitor.toString()+')();\n'+tail));
 const original=srv.http.listeners('request')[0];
 srv.http.removeListener('request',original);
 srv.http.on('request',(req,res)=>{
   const url=req.url.split('?')[0];
   if(url!=='/'&&url!=='/'+test.file)return original(req,res);
   res.setHeader('X-Park-Build',test.fingerprint);
   res.setHeader('Content-Type',url==='/'?'text/html; charset=UTF-8':'text/javascript');
   res.end(url==='/'?test.index.replace('__VISIT_PROOF__',''):test.asset)
 })
}
const diff=(a,b)=>Math.hypot(a[1]-b[1],a[2]-b[2],a[3]-b[3]);
function stats(samples){
 const a=samples.slice().sort((x,y)=>x-y),q=k=>+a[Math.floor((a.length-1)*k)]?.toFixed(3);
 return {n:a.length,p50:q(.5),p95:q(.95),max:q(1)}
}
function measure(driver,rider,from,to){
 const error=[],step=[],back=[],jump=[],ratio=[];
 let j=0;
 for(let i=1;i<rider.length;i++){
   const a=rider[i-1],b=rider[i],dt=(b[0]-a[0])/1000;
   if(b[0]<from||b[0]>=to||dt<=0)continue;
   while(j+1<driver.length&&driver[j+1][0]<=b[0])j++;
   const d=driver[j],next=driver[j+1];
   if(!next||d[0]>b[0])continue;
   const k=(b[0]-d[0])/(next[0]-d[0]),p=d.map((v,n)=>v+(next[n]-v)*k);
   error.push(diff(b,p));step.push(diff(a,b));ratio.push(diff(a,b)/dt);
   const vx=next[1]-d[1],vz=next[3]-d[3],len=Math.hypot(vx,vz);
   if(len>.03)back.push(Math.max(0,-((b[1]-a[1])*vx+(b[3]-a[3])*vz)/len));
   if(diff(a,b)>Math.max(.9,(Math.abs(p[4])+12)*dt))jump.push([b[0]-from,diff(a,b),dt])
 }
 return {error:stats(error),step:stats(step),speed:stats(ratio),back:stats(back),outliers:jump.length}
}
export default async function({srv,work,auth,launch,wait,until,at,click,key,exit,faults,snap}){
 observeBuild(srv);
 const {r}=srv,{ctx,players}=r,svc=ctx.modules.motor,zone=ctx.modules.zone;
 const joinPlayer=svc.join,handle=svc.handle,tick=svc.tick,accept=r.socket;
 const data={actions:[],wire:[],seats:[],drops:[],resumed:[]},timers=new Set();
 let began=0,packet=0,available=false;
 const driver='街坊6',rider='街坊7';
 // Hold back the rider's RTC grant during the first jitter segment. The
 // normal mesh must negotiate automatically once the local room restores it.
 const admit=zone.join;
 zone.join=p=>{if(!available&&p.name===rider)p.mesh=false;admit(p)};
 const x=-734.7,z=-6112.6,y=10.05,a=-.025;
 svc.join=p=>{
   joinPlayer(p);p.nextSpawn=Date.now()+120000;
   if(p.name===driver)ctx.earn(p,260000,'本机购车验收');
   ctx.teleport(p,x,y,z,a)
 };
 svc.handle=(p,m)=>{
   if(m.t==='motor.buy')Object.assign(m,{x,y,z,a});
   const out=handle(p,m);
   if(m.t==='motor.buy')for(const q of players.values()){
     const side=q===p?-1.9:1.9;
     ctx.teleport(q,x+Math.cos(a)*side,y,z+Math.sin(a)*side,a-Math.sign(side)*Math.PI/2)
   }
   data.actions.push([Date.now(),p.name,m.t,p.ride?.seat??-1,p.cash,p.data.motor.garage[28]?.fuel]);
   return out
 };
 r.socket=w=>{
   accept(w);
   const send=w.send.bind(w);let due=0;
   w.send=(raw,...args)=>{
     const now=Date.now(),age=now-began;
     if(typeof raw==='string'&&raw.startsWith('{"t":"welcome"')&&JSON.parse(raw).rejoin)
       data.resumed.push([now,w.player.name,w.player.ride?.seat]);
     if(!began||age>=14500||w.player?.name!==rider||typeof raw!=='string'||!raw.startsWith('{"t":"motor.frame"'))
       return send(raw,...args);
     // Delay only replaceable transforms. Preserve the order of this stream.
     const lag=age>2500&&age<2700?440:age>4000&&age<8500?265:[35,155,70,210,65,125][packet++%6];
     due=Math.max(due+1,now+lag);
     data.wire.push([now,due-now,JSON.parse(raw).list[0][9]]);
     const timer=setTimeout(()=>{timers.delete(timer);if(w.readyState===1)send(raw,...args)},due-now);
     timers.add(timer)
   }
 };
 svc.tick=(dt,t)=>{
   tick(dt,t);
   const all=[...players.values()],d=all.find(p=>p.name===driver),b=all.find(p=>p.name===rider);
   if(!d?.ride||!b?.ride)return;
   if(!began)began=t;
   data.seats.push([t,d.x,d.y,d.z,d.ride.id,d.ride.seat,b.ride.id,b.ride.seat,Math.hypot(d.x-b.x,d.y-b.y,d.z-b.z)]);
   const age=t-began;
   if(!available&&age>=3900){
     available=true;zone.handle(b,{t:'zone.mesh',on:true})
   }
   const cut=data.drops.length===0&&age>8600?b:data.drops.length===1&&age>11400?d:null;
   if(cut?.ws){data.drops.push([t,cut.name]);cut.ws.terminate()}
 };
 const press=k=>[key(k),'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Key'+k+'",key:"'+k.toLowerCase()+'",bubbles:true,cancelable:true}))'];
 const hud=at('#mn-dash')+'.innerText',both=until('window.rideQA.start>0');
 const finish=(ms,name)=>[both,wait(ms),snap(name), '({rideLag:rideQA.render})',...rideSteps(until,'下车'),wait(700),faults,...exit];
 const pilot=[...auth(6),until('/2\\s*人在线/.test(document.querySelector("#roundLabel").textContent)'),...press('P'),until(at('#onContent')),
   click('[data-app="garage"]'),click('[data-mn="shop"]'),click('[data-mn="inspect"][data-ref="28"]'),click('[data-mn="order"]'),
   wait(800),...rideSteps(until,'驾驶'),...finish(17500,'driver-end')];
 const guest=[...auth(7),until(hud+'.includes("同乘")'),...rideSteps(until,'坐车'),...finish(15800,'passenger-end')];
 try{
   const logs=await Promise.all([launch('pilot',pilot,1000,610),launch('guest',guest,960,585)]);
   [data.driver,data.rider]=logs.map(log=>JSON.parse(log.split(/\r?\n/).find(s=>s.startsWith('{"rideLag"'))).rideLag);
   const {driver:d,rider:b,seats}=data;
   const report={};
   for(const [name,from,to] of [['jitter',900,3900],['mixed',4500,8500],['rejoin',8600,13200],['settled',15200,15700]])
     report[name]=measure(d,b,began+from,began+to);
   Object.assign(report,{distance:+diff(d[0],d.at(-1)).toFixed(2),fast:b.at(-1)[7],echo:b.at(-1)[8],
     exits:data.actions.filter(v=>v[2]==='motor.exit'),resumes:data.resumed,seatGap:stats(seats.map(s=>s[8]))});
   console.log('RIDE',JSON.stringify(report));data.report=report;
   assert.ok(seats.length>100&&report.distance>20&&data.wire.length>25);
   assert.ok(seats.every(s=>s[4]===s[6]&&s[5]===0&&s[7]===1&&s[8]<.01));
   assert.deepEqual(data.resumed.map(v=>v.slice(1)),[[rider,1],[driver,0]]);
   assert.deepEqual(report.exits.map(v=>[v[1],v[3],v[4]]),[[rider,-1,50],[driver,-1,40150]]);
   assert.ok(report.exits[1][5]<100&&report.exits[1][5]>90);
   assert.ok(report.fast>0&&report.echo>0,'expected direct peer samples and delayed room echoes');
   assert.ok(b.every(v=>v[0]>=began+3900||v[7]===0),'the first segment must use the server');
   assert.ok(b.some(v=>v[0]<data.drops[0][0]&&v[7]>0&&v[8]>0),'automatic direct delivery before the outage');
   assert.ok(report.settled.error.max<1,'the passenger should settle near the stopped car');
   for(const phase of [report.jitter,report.mixed,report.rejoin]){
     assert.ok(phase.step.n>20&&phase.step.p95<1&&phase.back.max<.55&&phase.outliers<=1)
   }
   assert.equal(players.size,0)
 }finally{
   for(const id of timers)clearTimeout(id);
   writeFileSync(join(work,'ride-lag.json'),JSON.stringify(data))
 }
}
