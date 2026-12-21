// Two real Online clients in an isolated test room. The test accounts,
// position barriers and read-only probes exist only in this local package.
import {inspectedRoom} from './homes-hosted.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';

function inspect(){
 const latest=new Map();
 const pose=(id,x,z,t,speed,sit)=>{
   if(id<8)return;
   const key=id===8?8+sit*.1:id;
   latest.set(key,{id:key,x,z,phase:t-(id===8&&speed?.8:0),now:Online.serverNow*.001})
 };
 function state(tag){
   const group=CityLife.playGroups().find(o=>o.petWalk&&o.x===-1624&&o.z===-12869&&!o.gone);
   const owner=group?.people[0],d=owner?.hound;
   const now=Online.serverNow*.001;
   const pets=[...latest.values()].filter(q=>abs(q.now-now)<.38);
   return {tag,zooTest:1,connected:Online.connected,others:Online.peers.size,
     here:[player.x,player.y,player.z],now,hour:Online.hour,pets,season:CityLife.inspect().season,
     dog:d?{id:d.id,x:d.x,z:d.z,lead:blip(owner,d),key:group.key,style:owner.styleId,
       position:[owner.x,owner.z],angle:owner.a}:null}
 }
 window.zooLink={pose,state,travel(i){Online.send({t:'field.qaZooVisit',i});return true},
   arrived(x,z){return Online.active&&hypot(player.x-x,player.z-z)<1.8}
 }
}
await inspectedRoom(import.meta.url,inspect,body=>{
 const marker='const fine=d<(id>=8?35:17)**2;';
 assert(body.includes(marker));
 return body.replace(marker,marker+'window.zooLink?.pose(id,x,z,t,speed,sit);')
});
export default async function check({srv,origin,work,auth,launch,until,wait,snap,exit}){
 assert.equal(new URL(origin).hostname,'127.0.0.1');
 const {ctx}=srv.r,{field}=ctx.modules,handle=field.handle;
 const spots=[[2838,-18724,Math.PI],[3059,-18587,Math.PI],[-1624,-12862.5,0],[2785,-18809,Math.PI]];
 const at=spots.map(()=>new Set()),stages=[];
 field.handle=(p,m)=>{
   if(m.t!=='field.qaZooVisit')return handle(p,m);
   if(!Number.isInteger(m.i)||m.i<0||m.i>=spots.length)return false;
   const i=m.i,arrived=at[i];
   if(arrived.has(p))return true;
   arrived.add(p);
   if(arrived.size===2){
     let b=-1;
     const [x,z,a]=spots[i];
     for(const q of arrived){assert(ctx.teleport(q,x+.98*b,.03,z,a,true));b=-b}
     stages.push(i)
   }
   return true
 };
 const page=i=>{
   const script=auth(i).filter(s=>!s.startsWith(':grab '));
   for(const [j,[x,z]] of spots.entries()){
     script.push('zooLink.travel('+j+')',until('zooLink.arrived('+x+','+z+')'));
     if(j<3)script.push(wait(1320),'zooLink.state("'+j+'a")',wait(540),
       'zooLink.state("'+j+'b")',snap('zoo-'+j+'-player-'+i))
   }
   return launch('zoo-online-'+i,[...script,...exit],i===1?1152:844,i===1?648:390)
 };
 const clients=await Promise.all([page(1),page(2)]);
 const records=clients.map(text=>text.trim().split(/\r?\n/).filter(s=>s.startsWith('{')&&s.includes('"zooTest":1')).map(JSON.parse));
 writeFileSync(join(work,'zoo-trace.json'),JSON.stringify({stages,records},null,1));
 assert.deepEqual(stages,[0,1,2,3]);
 for(const rows of records){
   assert.equal(rows.length,6);
   for(const row of rows){
     assert(row.connected&&row.others===1,JSON.stringify(row));
     if(row.tag[0]==='2'){
       assert(row.dog?.id===0&&row.dog.lead>.4&&row.dog.lead<1.65,JSON.stringify(row));
       continue
     }
     const panda=row.tag[0]==='0';
     const expected=panda?[8,8.1,8.2]:[9,10,11];
     assert.deepEqual(row.pets.map(p=>p.id).sort((a,b)=>a-b),expected);
     const body=row.pets.find(q=>q.id===(panda?8:9));
     const theta=body.phase*(panda?.442:.281);
     const x=(panda?2848.8:3059.4)+(panda?1.661:3.21)*Math.cos(theta);
     const z=(panda?-18711.08:-18575.84)+(panda?1.514:2.27)*Math.sin(theta);
     assert(Math.hypot(x-body.x,z-body.z)<.001&&Math.abs(body.now-body.phase)<.15)
   }
   for(const i of [0,2]){
     const p=rows[i].pets.find(o=>o.id===(i?9:8)),q=rows[i+1].pets.find(o=>o.id===p.id);
     assert(Math.hypot(p.x-q.x,p.z-q.z)>.06)
   }
 }
 for(const i of [4,5]){
   const [a,b]=records.map(rows=>rows[i]);
   assert.equal(a.dog.key,b.dog.key);assert.equal(a.dog.style,b.dog.style);
   const offset=Math.hypot(a.dog.x-b.dog.x,a.dog.z-b.dog.z);
   assert(offset<.62+Math.abs(a.now-b.now)*3.15,[offset,a.now-b.now])
 }
 assert.equal(srv.r.players.size,0);
 console.log('PASS two authenticated loopback clients, synchronized exhibit motion and dog walker',stages)
}
