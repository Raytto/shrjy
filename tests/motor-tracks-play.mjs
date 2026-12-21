// Two live clients, temporary loopback only. The test seeds a wallet and
// places both players on a clear stretch of road. UI and network code are
// unchanged. No substitute garage records or fabricated steering packets.
import {rideSteps} from './side-parking-online.mjs';
import {inspectedRoom} from './homes-hosted.mjs';
import {byStyle} from '../hosting/online/motor-market.mjs';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
function inspect(){
 function read(tag='probe'){
   const all=cars.filter(c=>!c.dead&&c.style===11&&c.motorOwner);
   const c=all[0],t=c?.trackTravel;
   return {tag,count:all.length,online:Online.active,peers:Online.peers.size,gate,
     x:c?.x,y:c?.y,z:c?.z,a:c?.a,left:t?.[0]||0,right:t?.[1]||0,sp:c?.sp,
     mine:!!c&&c.motorOwner===Online.me?.id,car:c?.motorId,player:[player.x,player.y,player.z,player.a],
     cash:Online.me?.cash,own:vehicle?.style===11,hp:c?.hull,fuel:c?.motorEnergy,
     dash:$('tripMode')?.textContent,gl:renderer.getContext().getError(),faults:window.faults}
 }
 window.trackRoom={read,start(){followBack=true;BasinRain.choose(1);setHour(14,true);return read('start')}}
}
await inspectedRoom(import.meta.url,inspect);
export default async function({srv,work,auth,streetPhone,launch,wait,snap,until,key,at,click,faults,exit}){
 const ctx=srv.r.ctx,{motor}=ctx.modules,enter=motor.join,actions=motor.handle,tick=motor.tick;
 const spec=byStyle.get(11),orders=[],journey=[],joins=[],input=[];
 let driver;
 motor.join=p=>{
    const owner=p.name==='街坊1';
    if(owner&&!p.data.motor?.garage?.[11])ctx.earn(p,spec.price+spec.delivery,'本机履带验证');
    enter(p);
    p.nextSpawn=ctx.clock()+100000;
    assert(ctx.teleport(p,owner?-906.78:-899.38,.037,-3051,owner?0:-1.04));
    if(owner){driver=p;joins.push([p.id,p.cash,p.data.motor?.garage?.[11]])}
 };
 motor.handle=(p,m)=>{
    const b=p.cash,r=actions(p,m);
    if(m.t==='motor.deliver'||m.t==='motor.buy')orders.push([m.t,m.style,b-p.cash]);
    if(!['motor.wear','motor.clearance'].includes(m.t))input.push([m.t,m.id,m.x,m.z,p.ride]);
    return r
 };
 motor.tick=(dt,t)=>{
    tick(dt,t);if(driver?.ride)journey.push([t,driver.x,driver.z,driver.a])
 };
 const q='trackRoom.',probe=q+'read()',read=t=>q+'read("'+t+'")',up=k=>key(k).replace('keydown','keyup');
 const login=n=>[...auth(n).filter(s=>!s.startsWith(':grab ')),q+'start()',until(probe+'.peers>0')];
 const press=k=>[key(k),up(k)];
 const garage=[...press('P'),until(at('[data-app="garage"]')),click('[data-app="garage"]')];
 const inspectBtn='[data-mn="inspect"][data-ref="11"]',art=at('svg[data-art="vehicle-11"]');
 const order=phase=>[until(at(inspectBtn)),click(inspectBtn),until(art),wait(360),snap('tracks-'+phase),
   at('#onContent')+'.innerText.slice(0,330)',click('[data-mn="order"]'),wait(750),
   'document.querySelector(".mn-issue")?.innerText||"ordered"',read(phase),
   at('.quickCursor [data-go="resume"]')+'?.click()||true',wait(250),
   at('.quickCursor [data-go="unlocked"]')+'?.click()||true',wait(120),until(probe+'.count===1&&'+probe+'.gate===""')];
 const script=[...login(1),...garage,click('[data-mn="shop"]'),click('[data-mn="pick"][data-ref="3"]'),...order('buy'),
   wait(700),read('delivered'),...rideSteps(until,'驾驶'),wait(640),read('seat'),until(probe+'.own'),read('before'),
   key('D'),wait(2140),read('turn'),snap('tracks-turn'),up('D'),wait(850),read('paused'),wait(2500),read('checkpoint'),
   key('W'),wait(1550),up('W'),wait(200),read('go'),key('S'),wait(460),up('S'),wait(580),read('brake'),
   ...rideSteps(until,'下车'),wait(820),read('left'),faults,...exit,wait(500),
   click('#joinOnline'),until(at('#onGo')),click('#onGo'),...streetPhone(),wait(550),
   ...garage,wait(350),snap('tracks-garage'),...order('redelivery'),wait(550),read('back'),faults,...exit];
 const witness=[...login(2),until(probe+'.count===1'),read('peer-before'),until(probe+'.left>.5&&'+probe+'.right<-.5'),
   read('peer-turn'),snap('tracks-peer'),wait(2700),read('peer-rotated'),wait(4300),read('peer-driving'),faults,...exit];
 let rows=[];
 try{
   const logs=await Promise.all([launch('track-pilot',script,1350,820),launch('track-peer',witness,910,468)]);
   rows=logs.flatMap(log=>log.trim().split(/\r?\n/).filter(line=>line.startsWith('{')).map(JSON.parse));
   const at=name=>rows.find(v=>v.tag===name),pose=at('before'),turned=at('turn'),peer=at('peer-turn');
   assert(rows.every(r=>!r.gl&&!r.faults?.length));
   assert.deepEqual(orders,[['motor.buy',11,18000000],['motor.deliver',11,150]]);
   assert.equal(joins[0][0],joins[1][0]);assert(joins[1][2].hp>0&&joins[1][2].fuel>0);
   assert(at('seat').own&&pose.mine&&at('back').mine);assert.equal(at('back').count,1);
   assert(turned.a-pose.a>1&&Math.hypot(turned.x-pose.x,turned.z-pose.z)<.08);
   assert(turned.left>1&&turned.right< -1);
   assert(!peer.mine&&peer.left>.5&&peer.right<-.5&&peer.car===turned.car);
   assert(Math.hypot(at('go').x-pose.x,at('go').z-pose.z)>.85);
   assert(journey.some(r=>Math.abs(r[3])>.5));
   console.log('PASS live purchase, differential drive, peer pose, account rejoin and paid redelivery')
 }finally{
   writeFileSync(join(work,'track-results.json'),JSON.stringify({orders,joins,rows,input,journey}));
   console.log('Garage orders',JSON.stringify(orders),JSON.stringify(joins),JSON.stringify(input));
 }
}
