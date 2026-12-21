// SHRJY_FIXTURE=tests/feedback-online.mjs node tests/online-game.mjs custom
// Two hosted clients, one loopback room. Seed a real vest at spawn and
// observe the actual server receipt and canvas calls without injecting hits.
import assert from 'node:assert/strict';
export default async function({srv,auth,launch,wait,snap,until,at,key,exit}){
 const {players,ctx}=srv.r,receipts=[];
 let ready=false;
 const start=setInterval(()=>{
   const [a,b]=['街坊1','街坊2'].map(name=>[...players.values()].find(p=>p.name===name));
   if(!a?.started||!b?.started||ready)return;
   ready=true;
   ctx.teleport(b,a.x+Math.sin(a.a)*8,a.y,a.z-Math.cos(a.a)*8,a.a-Math.PI);
   a.nextSpawn=b.nextSpawn=ctx.clock()+80000;
   a.invuln=b.invuln=0;b.data.field.armor=30;
   const send=a.ws.send.bind(a.ws);
   a.ws.send=(payload,...args)=>{
     if(typeof payload==='string'&&payload.includes('"field.hit"')){
       const m=JSON.parse(payload);
       if(m.t==='field.hit'&&m.id===b.id)receipts.push([m.impactId,m.hpLoss,m.armorLoss,m.amount])
     }
     return send(payload,...args)
   }
 },50);
 const arm=`(()=>{
   const d=document.getElementById('marks').getContext('2d'),render=d.fillText;
   window.paint=[];
   d.fillText=function(s,x,y,...args){
     if(/^(生命|护甲) −/.test(s)&&!paint.some(o=>o[0]===s))paint.push([s,Math.round(x),Math.round(y)]);
     return render.call(this,s,x,y,...args)
   };
   return window.tip instanceof Function
 })()`.replaceAll('\n','');
 const person=side=>until(at('#onNames>.streetName[data-side='+side+']:not([hidden])'));
 const hit=text=>until('paint.some(o=>o[0]==="'+text+'")');
 const shot=[key('K'),key('K').replace('keydown','keyup')];
 const script=[
   // Let the genuine login and mouse-capture notices animate away before
   // sampling floating damage, without removing or hiding any HUD element.
   ...auth(1),person('peer'),arm,wait(1250),until('!document.querySelector("#onToasts>div")'),...shot,hit('护甲 −16'),snap('armor'),
   wait(420),...shot,hit('护甲 −14'),hit('生命 −2'),snap('both'),
   wait(420),...shot,hit('生命 −16'),snap('hp'),'paint',
   until('paint.length===4&&paint[1][2]===paint[2][2]&&paint[1][1]<paint[2][1]'),
   wait(1600),...exit
 ];
 try{
   await Promise.all([
     launch('shooter',script,1200,720),
     launch('target',[...auth(2),person('hostile'),wait(11900),...exit],960,600)
   ]);
   assert.deepEqual(receipts,[[1,0,16,16],[2,2,14,16],[3,16,0,16]]);
   assert.equal(players.size,0)
 }finally{
   clearInterval(start);console.log('Shooter receipts',JSON.stringify(receipts))
 }
}
