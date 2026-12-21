// SHRJY_REAL_WAIT=1 SHRJY_FIXTURE=tests/bumper-online.mjs
// node tests/online-game.mjs custom [quick]
// Two real WebView2 game clients; inject the initial mark only. A driver
// steers towards the other using keyboard events and received seat poses.
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {bumperRules} from '../hosting/online/bumper-rules.mjs';

function observe(){
 const raw=WebSocket.prototype.send,keys=new Set();
 const s=window.rideStatus={bumper:true,seat:-1,peak:0,received:0,sent:0,throttle:0,minGap:100,hit:0,peakPoints:0,steer:0};
 const key=(k,hold)=>{
   if(keys.has(k)===hold)return;
   if(hold)keys.add(k);else keys.delete(k);
   document.body.dispatchEvent(new KeyboardEvent(hold?'keydown':'keyup',{code:'Key'+k,key:k.toLowerCase(),bubbles:true,cancelable:true}))
 };
 window.ridePrompt=action=>{
   const verb=action==='main'?/玩碰碰车|Ride bumper cars/:/下车|退场|Get out|Exit/;
   const selectors=['#streetAction:not([hidden])[data-action="'+action+'"]','#nearbyActions:not([hidden]) [data-action="'+action+'"]'];
   for(const node of document.querySelectorAll(selectors.join(','))){
     const letter=node.querySelector('kbd')?.innerText.trim();
     if(node.offsetHeight&&verb.test(node.innerText)&&/^[EFRTG]$/.test(letter))return letter
   }
   const line=document.querySelector('#promptBar')?.innerText||'';
   return verb.test(line)&&line.match(/(?:^|\s|·)([EFRTG])\s+(?:玩碰碰车|Ride bumper cars|下车|退场|Get out|Exit)/)?.[1]||''
 };
 window.tapRide=action=>{
   const k=window.ridePrompt(action);
   if(!k)throw Error('Missing bumper prompt for '+action);
   s[action+'Key']=k;key(k,true);key(k,false);return k
 };
 WebSocket.prototype.send=function(v,...args){
   if(!s.installed){
     s.installed=true;
     this.addEventListener('message',e=>{
       if(typeof e.data!=='string'||e.data[0]!=='{')return;
       const m=JSON.parse(e.data);
       if(m.t==='bumper.deny')s.error=m.text;
       if(m.t==='bumper.done'){
         s.done=m;s.duration=Date.now()-s.first;
         for(const k of keys)key(k,false)
       }
       if(m.t!=='bumper.state'||s.done)return;
       if(m.seat!=null){s.first=Date.now();s.seat=m.seat;s.seconds=m.cars[m.seat][8]}
       if(s.seat<0)return;
       s.received++;
       const c=m.cars[s.seat],b=m.cars.find((n,i)=>n[0]&&i!==s.seat);
       s.peak=Math.max(s.peak,m.cars.filter(n=>n[0]).length);
       s.hit=Math.max(s.hit,c[9]);s.peakPoints=Math.max(s.peakPoints,c[7]);
       s.at=[c[2],c[3]];s.extent=s.extent||[0,0];
       s.extent[0]=Math.max(s.extent[0],Math.abs(c[2]));s.extent[1]=Math.max(s.extent[1],Math.abs(c[3]));
       if(!b){key('W',s.peak>1);key('D',s.peak>1&&c[8]%4===1);key('A',false);return}
       const x=b[2]-c[2],z=b[3]-c[3],h=Math.atan2(x,-z)-c[4]/1000,angle=Math.atan2(Math.sin(h),Math.cos(h));
       s.minGap=Math.min(s.minGap,Math.hypot(x,z)/100);
       key('D',angle>.178);key('A',angle<-.178);key('W',Math.abs(angle)<1.087)
     })
   }
   if(typeof v==='string'&&v[0]==='{'){
     const q=JSON.parse(v);
     if(q.t==='bumper.move'){s.sent++;if(q.y>0)s.throttle++;if(q.x)s.steer++}
     if(q.t==='pos')s.gate=[q.x,q.y,q.z]
   }
   return raw.call(this,v,...args)
 };
 return true
}

export default async function run({srv,work,auth,launch,wait,snap,until,at,faults,exit}){
 const quick=process.argv[3]==='quick',r=bumperRules();
 const {ctx}=srv.r,{motor}=ctx.modules;
 const begin=motor.join,log={enter:[],wallet:[]};
 motor.join=p=>{
   begin(p);p.nextSpawn=ctx.clock()+175000;
   assert(ctx.teleport(p,r.X,.07,r.gate,0,true));
   log.enter.push([p.id,p.name,p.cash,p.x,p.z])
 };
 for(const type of ['earn','pay']){
   const old=ctx[type];
   ctx[type]=(p,n,reason)=>{
     const ok=old(p,n,reason);
     if(reason?.includes('碰碰车'))log.wallet.push([p.name,type,n,ok,p.cash,reason]);
     return ok
   }
 }
 const both=until(at('#roundLabel')+'.textContent.includes("2 人在线")');
 const install='('+observe.toString().replace(/\r?\n/g,' ')+')()';
 const script=i=>[install,...auth(i),both,wait(i===1?480:2000),until('!!ridePrompt("main")'),snap('gate-'+i),'tapRide("main")',
   wait(620),'rideStatus',until('rideStatus.seat>=0||rideStatus.error'),wait(2550),snap('ride-'+i),'rideStatus',
   wait(6100),snap('chase-'+i),
   ...(quick||i===2?[until('!!ridePrompt("ride")'),'tapRide("ride")']:[wait(51000)]),
   until('rideStatus.done||rideStatus.error'),wait(520),'rideStatus',snap('exit-'+i),faults,...exit];
 try{
   const results=await Promise.all([launch('first',script(1),1260,720),launch('second',script(2),1066,640)]);
   const clients=log.clients=results.map(text=>text.split(/\r?\n/).filter(s=>s.startsWith('{')&&s.includes('"bumper":true')).map(s=>JSON.parse(s)).at(-1));
   assert.equal(log.wallet.filter(r=>r[1]==='pay'&&r[2]===5&&r[3]).length,2);
   assert.notEqual(clients[0].seat,clients[1].seat);
   for(const c of clients){
     assert.ok(c.peak===2&&c.seconds===60&&c.received>25&&c.sent>25);
     assert.ok(c.throttle>0&&c.steer>0&&c.hit>0&&c.minGap<2.35);
     assert.ok(c.extent[0]<=1461&&c.extent[1]<=961&&c.done);
     assert.ok(Math.hypot(c.gate[0]-r.X,c.gate[2]-r.gate)<.8);
   }
   assert.equal(clients[1].done.end,false);assert.equal(clients[1].done.gain,0);
   if(!quick){
     const a=clients[0];
     assert.ok(a.done.end&&Math.abs(a.duration-60000)<1750);
     assert.equal(a.done.gain,Math.min(4,Math.floor(a.done.score/4)));
     assert.equal(a.done.gain,log.wallet.filter(r=>r[1]==='earn').reduce((n,r)=>n+r[2],0));
   }
 }finally{writeFileSync(join(work,'bumper.json'),JSON.stringify(log,null,2))}
}
