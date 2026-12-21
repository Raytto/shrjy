// One real WebView2 talking to a fresh loopback street and SQLite account.
// Only the starter ammunition, OTP and trigger pulls are controlled.
import {inspectedRoom} from './homes-hosted.mjs';
import {join} from 'node:path';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import hospitals from '../hosting/online/hospitals.mjs';
function inspect(){
 const k='a7508';
 function status(tag){
   const h=ChengduHomes.status('royal'),b=CDPlaces.frontages.get(k).lots[0];
   return {tag,y:player.y,x:player.x,z:player.z,down:!!b.down,reachable:h.available,
     hp:Online.me.hp,guide:ChengduHomes.touring(),gl:renderer.getContext().getError()}
 }
 let n=0;
 function shots(){
   const b=CDPlaces.frontages.get(k).lots[0];
   if(b.down||n++>=6)return;
   const origin=V(player.x,player.y+1.36,player.z);
   const target=CDPlaces.ray(origin,V(0,0,-1),18);
   if(target?.o.parcel!==b)throw Error('room wall missing');
   if(FieldNet.fire('shell',target.p))RubbleNet.lotHit(b,target.p,1);
   setTimeout(shots,1080)
 }
 window.estateTest={status,shots}
}
await inspectedRoom(import.meta.url,inspect);
export default async function({srv,work,auth,launch,wait,snap,until,click,key,at,exit}){
 const ctx=srv.r.ctx,{field,life}=ctx.modules;
 const joinField=field.join,hit=field.estateFall,collapse=life.collapse;
 const audit={shots:0,contacts:0,warps:0,visits:0,samples:[]};
 let subject;
 field.join=p=>{
   joinField(p);p.nextSpawn=ctx.clock()+120000;p.data.field.ammo.shell=8;
   subject=p
 };
 const handle=field.handle;
 field.handle=(p,m)=>{
   const ammo=p.data.field.ammo.shell,r=handle(p,m);
   if(m.t==='field.shot'&&p.data.field.ammo.shell===ammo-1)audit.shots++;
   return r
 };
 life.collapse=(k,b)=>{
   audit.contacts++;audit.onDeck=[subject.x,subject.y,subject.z];
   return collapse(k,b)
 };
 field.estateFall=(p,drop,t)=>{
   audit.warps++;audit.drop=drop;audit.before=[p.x,p.y,p.z];hit(p,drop,t);audit.after=[p.x,p.y,p.z];audit.hp=p.hp
 };
 const sample=setInterval(()=>{if(subject)audit.samples.push([subject.y,subject.hp])},180);
 try{
   const log=await launch('housefall',[
     ...auth(1),wait(680),key('P'),until(at('#onContent')),click('[data-app=homes]'),click('[data-estate=market]'),
     click('[data-estate=tour][data-house=royal]'),until(at('#estateGuide')),wait(850),
     'estateTest.status("tour")',snap('royal-intact'),'estateTest.shots()||true',
     wait(4500),'estateTest.status("fall")',snap('royal-falling'),
     wait(5570),'estateTest.status("clinic")',snap('royal-recovery'),...exit
   ]);
   const rows=log.trim().split(/\r?\n/).filter(s=>s.startsWith('{')).map(JSON.parse).filter(v=>v.tag);
   audit.rows=rows;
   assert(rows[0]?.guide&&rows[0]?.reachable&&rows[0]?.y>80);
   assert.equal(audit.contacts,1);assert.equal(audit.warps,1);
   assert(audit.drop>70&&audit.hp===80);
   assert(hospitals.some(h=>Math.hypot(h.x-audit.after[0],h.z-audit.after[2])<.01));
   assert(rows[2]?.down&&!rows[2]?.reachable&&!rows[2]?.guide&&rows[2]?.y<1);
   assert.equal(ctx.players.size,0);
   console.log('PASS estate fall',audit.shots,audit.drop,audit.after)
 }finally{
   clearInterval(sample);writeFileSync(join(work,'estate-fall.json'),JSON.stringify(audit))
 }
}
