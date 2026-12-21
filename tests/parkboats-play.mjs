// Disposable local two-player room. Only the starting locations are
// seeded. Both players use the displayed boarding key and W, actual WebSockets and WebView2.
import {promptSteps} from './motor-prompt.mjs';
import {rideSteps} from './side-parking-online.mjs';
import {inspectedRoom} from './homes-hosted.mjs';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
function inspect(){
 // A pair of disposable WebView2 user profiles may otherwise warm both
 // high-resolution shadow atlases on the shared GPU at the same instant.
 adjustBudget(1,'双端回环验收',true);
 function read(tag='probe'){
   const all=[...parkedRigs,vehicle].filter(c=>c?.parkId),c=all.find(c=>c.parkId===1);
   return {tag,fleet:all.length,gate,peers:Online.peers.size,me:Online.me?.id,
      x:c?.x,z:c?.z,y:c?.y,a:c?.a,sp:c?.sp,seat:vehicle?.parkSeat,own:vehicle?.parkId||0,
      crew:c?.crew?.length||0,ids:c?.crew,pulls:c?.pulls,remote:c?.motorPeople?.filter(Boolean).length,
      rowing:c?.arms?.map(o=>o?.phase),hp:c?.hull,near:nearCar?.parkId,player:[player.x,player.y,player.z],
      gl:renderer.getContext().getError(),faults:window.faults}
 }
 window.parkRoom={read,start(){
   followBack=true;setHour(14,true);BasinRain.choose(1);adjustBudget(1,'双端回环验收',true);
   return read('start')
 }}
}
await inspectedRoom(import.meta.url,inspect);
export default async function({srv,work,auth,launch,wait,snap,until,key,faults,exit}){
 const ctx=srv.r.ctx,{motor,field}=ctx.modules,enter=motor.join,actions=field.handle;
 const inputs=[];
 let ready;
 const warm=new Promise(resolve=>{ready=resolve});
 motor.join=p=>{
   enter(p);p.nextSpawn=ctx.clock()+100000;
   assert(ctx.teleport(p,-1660,.17,p.name==='街坊1'?-12765.2:-12766.7,1.57))
   if(p.name==='街坊1')ready()
 };
 field.handle=(p,m)=>{
   if(m.t==='field.parkBoat')inputs.push([p.name,m.op,m.id,m.pull,p.x,p.z,p.stance]);
   return actions(p,m)
 };
 const q='parkRoom.',probe=q+'read()',read=t=>q+'read("'+t+'")',up=k=>key(k).replace('keydown','keyup');
 const login=n=>[...auth(n).filter(s=>!s.startsWith(':grab ')),q+'start()',...(n===1?[wait(7250)]:[]),
   until(probe+'.peers>0&&'+probe+'.fleet===9'),read('ready'+n)];
 const seat=promptSteps(until,'#shoreBoat',waitFor=>rideSteps(waitFor,'上艇'));
 const leave=rideSteps(until,'下船');
 const driver=[...login(1),...seat,wait(600),read('board1'),until(probe+'.crew===2'),wait(430),read('double'),
   key('W'),wait(2200),read('stroke'),snap('park-two'),up('W'),wait(400),read('glide'),
   ...leave,wait(720),read('shore'),until(probe+'.crew===0'),read('empty'),faults,...exit];
 const guest=[...login(2),until(probe+'.crew===1'),wait(250),read('before'),...seat,wait(620),read('board2'),
   until(probe+'.crew===2'),key('W'),wait(1830),read('passenger'),snap('park-guest'),up('W'),
   until(probe+'.seat===0'),read('helm'),key('W'),wait(1300),up('W'),read('go'),
   ...leave,wait(550),read('left'),faults,...exit];
 let rows=[];
 try{
   const pilot=launch('boat-pilot',driver,888,506);
   await Promise.race([warm,pilot]);
   const out=await Promise.all([pilot,launch('boat-guest',guest,780,424)]);
   rows=out.flatMap(log=>log.trim().split(/\r?\n/).filter(line=>line.startsWith('{')).map(JSON.parse));
   const item=name=>rows.find(v=>v.tag===name),a=item('double'),b=item('passenger'),g=item('go');
   assert(rows.every(r=>!r.gl&&!r.faults?.length));
   assert(a.own===1&&a.seat===0&&b.own===1&&b.seat===1);
   assert.deepEqual(a.ids,b.ids);assert.equal(a.crew,2);
   assert(b.x>a.x+.28&&item('glide').x>a.x+.9);
   assert(item('stroke').remote===1&&b.remote===1);
   assert(item('stroke').rowing[0]>0&&b.rowing[1]>0);
   assert(g.own===1&&g.seat===0&&g.crew===1&&g.x>item('helm').x+.22);
   assert(item('shore').own===0&&item('left').own===0&&item('empty').crew===0);
   console.log('PASS two people, one hull, two paddles, relay and exit')
 }finally{
   writeFileSync(join(work,'boat-results.json'),JSON.stringify({inputs,rows}));
   console.log('Inputs',inputs.length,'samples',inputs.slice(0,4))
 }
}
