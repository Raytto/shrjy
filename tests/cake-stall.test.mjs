import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cakeStall} from '../hosting/online/cake-stall.mjs';
import life from '../hosting/online/life.mjs';

function run(){
 const p={x:-169.21,y:.09,z:213.09,cash:41},s={},revenues=[];
 let t=500,enough=true;
 const cook=cakeStall({earn:(target,n,why)=>{
   if(enough){target.cash+=n;revenues.push([n,why])}
   return enough
 }});
 const send=(cmd,delay=0,props={},free=true)=>{
   const v=cook.view(s);t+=delay;
   return cook.handle(p,s,{cmd,flavour:v?.flavour,id:v?.id,...props},t,
     (_,action,text,{cake})=>({action,text,...cake}),free)
 };
 return {s,p,revenues,send,set full(v){enough=!v}}
}
function order(r){
 const steps=[['pour',3400,'pour'],['fill',3080,'fill'],['fold',708,'fold'],['give',1950,'paid']];
 for(const [c,dt,want] of steps)assert.equal(r.send(c,dt).step,want)
}
test('six different flavours, 24 visitors and a single ¥5 posting per handoff',()=>{
 const r=run(),tastes=[],guests=[];
 for(let i=0;i<72;i++){
   const v=r.send(i?'next':'start',1950);
   assert.equal(v.step,'queue');
   assert.notEqual(tastes.at(-1),v.flavour);assert.notEqual(guests.at(-1),v.guest);
   tastes.push(v.flavour);guests.push(v.guest);
   order(r);
   assert.equal(r.p.cash,41+(i+1)*5);
   assert.equal(r.send('give',2000).action,'error');
   assert.equal(r.revenues.length,i+1)
 }
 for(const [arr,n] of [[tastes,6],[guests,24]]){
   for(let i=0;i<arr.length;i+=n)assert.equal(new Set(arr.slice(i,i+n)).size,n)
 }
 assert.deepEqual(r.revenues[0],[5,'摆摊 · 蛋烘糕'])
});
test('wrong filling, timing, tongs and handing over are separate gates; retry is free',()=>{
 const r=run(),v=r.send('start');
 assert.equal(r.send('give').action,'error');
 assert.equal(r.send('pour').action,'error');
 assert.equal(r.send('pour',3500,{flavour:(v.flavour+1)%6}).action,'error');
 assert.equal(r.send('pour').step,'pour');
 assert.equal(r.send('fill',280).step,'retry');
 assert.equal(r.send('pour').step,'pour');
 assert.equal(r.send('fill',8000).step,'retry');
 assert.equal(r.send('redo',500).action,'cake');
 assert.equal(r.send('redo',250).step,'retry');
 assert.equal(r.revenues.length,0);
 assert.equal(r.send('pour').step,'pour');
 assert.equal(r.send('fill',2900,{flavour:10}).action,'error');
 assert.equal(r.send('give').action,'error');
 assert.equal(r.send('fill').step,'fill');
 assert.equal(r.send('fold').action,'error');
 assert.equal(r.send('fold',783).step,'fold');
 assert.equal(r.send('give').action,'error');
 r.full=true;assert.equal(r.send('give',1750).action,'error');
 assert.equal(r.p.cash,41);r.full=false;
 assert.equal(r.send('give').step,'paid');
 assert.equal(r.p.cash,46);
 const q=r.send('next');
 assert.notEqual(v.id,q.id);
 assert.equal(r.send('pour',3600,{id:v.id}).action,'error');
 assert.equal(r.send('close').id,undefined);
 assert.equal(r.send('give',3000).action,'error');assert.equal(r.p.cash,46)
});
test('abandon, move away, begin a call or take a vehicle before handoff',()=>{
 for(const reason of ['away','closed','expired','other','vehicle','call']){
   const r=run();
   r.send('start');r.send('pour',3600);r.send('fill',3330);r.send('fold',700);
   if(reason==='away')r.p.z-=3.5;
   if(reason==='closed')r.send('close');
   if(reason==='call')r.s.call={};
   const out=r.send('give',reason==='expired'?240000:2110,reason==='other'?{id:'wrong'}:{},reason!=='vehicle');
   assert.equal(out.action,'error');assert.equal(r.p.cash,41);assert.equal(r.revenues.length,0)
 }
});
test('life state recovery gets the previous receipt after a lost response; no replay or crossover',()=>{
 const sent=[],posted=[];let t=200;
 const service=life({send:(_,m)=>sent.push(m),modules:{},clock:()=>t,save(){},
    earn:(p,n,why)=>{posted.push([p.name,n,why]);return true}});
 const user=name=>({name,data:{},x:17,y:0,z:3,started:true,hp:55});
 const a=user('one'),b=user('two');
 service.join(a);let current=sent.at(-1);
 service.join(b);const other=sent.at(-1);
 function req(cmd,ms=0){
   t+=ms;
   const msg={t:'life.cake',key:current.key,id:current.cake?.id,flavour:current.cake?.flavour,cmd};
   service.handle(a,msg);current=sent.at(-1);
   assert.equal(current.action,'cake');return msg
 }
 req('start');req('pour',4410);req('fill',3000);req('fold',650);
 const final=req('give',1820);
 service.handle(a,{t:'life.sync'});
 assert.equal(sent.at(-1).cake.step,'paid');
 service.handle(a,final);assert.equal(sent.at(-1).action,'error');
 service.handle(b,{...final,key:other.key});assert.equal(sent.at(-1).action,'error');
 service.disconnect(a);service.join(a);
 service.handle(a,{...final,key:sent.at(-1).key});assert.equal(sent.at(-1).action,'error');
 assert.deepEqual(posted,[['one',5,'摆摊 · 蛋烘糕']])
});
