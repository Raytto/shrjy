// SHRJY_FIXTURE=tests/feedback/arena-duel.mjs node tests/online-game.mjs custom
// Keep the complete two-player arena flow. Give the defender protection at
// landing, then compare the server-confirmed hits against the attacker's HUD.
import assert from 'node:assert/strict';
import duel from '../arena-duel.mjs';
import {makeItem} from '../../hosting/online/arena-kit.mjs';

function observe(){
 const d=document.getElementById('marks').getContext('2d'),draw=d.fillText;
 const sent=WebSocket.prototype.send;
 window.hudDamage={hits:[],texts:[]};
 const a=window.hudDamage;
 d.fillText=function(s,x,y,...rest){
   if(/^(生命|护甲|头盔) −/.test(s)&&!a.texts.some(v=>v[0]===s))a.texts.push([s,Math.round(x),Math.round(y)]);
   return draw.call(this,s,x,y,...rest)
 };
 const seen=new WeakSet();
 WebSocket.prototype.send=function(s,...rest){
   if(!seen.has(this)){
     seen.add(this);
     this.addEventListener('message',e=>{
       if(typeof e.data!=='string'||!e.data.includes('"field.hit"'))return;
       const m=JSON.parse(e.data);
       if(m.t==='field.hit')a.hits.push([m.impactId,m.hpLoss,m.armorLoss,!!m.helmet,!!m.down])
     })
   }
   return sent.call(this,s,...rest)
 };
 return true
}
export default async function feedback(host){
 let armed=false,report;
 const timer=setInterval(()=>{
   const r=[...host.srv.arena.rooms][0];
   if(!r||armed||r.ctx.modules.arena.stats.phase!=='playing')return;
   const b=[...r.players.values()].find(p=>!p.bot&&p.name.endsWith('2'));
   if(!b||b.arenaPlane)return;
   b.kit.gear.vest=makeItem('vest',2);b.kit.gear.helmet=makeItem('helmet',2);armed=true
 },60);
 const launch=async(name,script,w,h)=>{
   if(name==='a'){
     script.unshift('('+observe.toString().replace(/\r?\n/g,' ')+')()');
     const ix=script.findIndex(s=>s.includes('new MouseEvent'));
     assert(ix>0);script.splice(ix+2,0,host.snap('actual-hit'));
     script.push('window.hudDamage')
   }
   const log=await host.launch(name,script,w,h);
   if(name==='a')report=JSON.parse(log.split(/\r?\n/).find(s=>s.startsWith('{')&&s.includes('"hits"')&&s.includes('"texts"')));
   return log
 };
 try{
   await duel({...host,launch});
   assert(armed&&report);
   const {hits,texts}=report;
   assert(hits.length>=4&&hits.at(-1)[4]);
   assert.equal(hits.reduce((sum,row)=>sum+row[1],0),100);
   assert.equal(new Set(hits.map(q=>q[0])).size,hits.length);
   const [,hp,armor,head]=hits[0];assert(hp>0&&armor>0);
   const a=texts.find(q=>q[0]==='生命 −'+hp),b=texts.find(q=>q[0]===(head?'头盔 −':'护甲 −')+armor);
   assert(a&&b&&a[1]<b[1]&&a[2]===b[2],JSON.stringify(report))
 }finally{
   clearInterval(timer);console.log('Arena feedback',JSON.stringify({armed,report}))
 }
}
