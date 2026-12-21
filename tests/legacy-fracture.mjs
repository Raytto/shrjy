// Real packed client, isolated WebView2. Local shots and injected remote
// damage packets use the same cell addresses as a joining visitor.
// node tests/legacy-fracture.mjs <previewHost.exe> [--server] [--views] [--drive]
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {build,pack,unpack} from '../build.mjs';
import buildings from '../hosting/online/rubble-map.mjs';
import addresses from '../hosting/online/hospitals.mjs';

import stops from '../hosting/online/motor-stops.mjs';

function probe(addresses,stops){
 capturing=true;soundOn=false;
 const H=HospitalNet,R=RubbleNet,errors=[];
 const check=(ok,msg)=>{if(!ok)errors.push(msg)};
 const table=()=>houses.map(b=>[
    round(b.x),round(b.z),Math.ceil(hypot(b.w,b.d)*.5)+12,b.levels,
    b.all.filter(o=>!o.interior&&!o.openingParent).length,
    b.framePlan?b.framePlan.nx*b.framePlan.nz*b.framePlan.floors.length:0,
    round(b.w*10)/10,round(b.d*10)/10,round((b.co??1)*100)/100,round((b.si||0)*100)/100,round(b.H)
 ]);
 const wards=()=>houses.filter(b=>b.ward);
 function radarHas(b){
   const g=document.createElement('canvas').getContext('2d'),translate=g.translate.bind(g);
   let count=0;
   g.translate=(x,z)=>{if(x===b.x&&z===b.z)count++;translate(x,z)};
   drawCityRadar(g,b.x,b.z,64);
   stats.radar++;
   return count>0
 }
 const offline=()=>{
   check(H.sites.length===0&&H.local.length===5,'legacy offline list');
   for(const b of wards()){
     const live=b.ward>10;
     check(radarHas(b)===live,'offline radar '+b.ward);
     check(!!b.active===live&&b.all.every(o=>o.dead!==live),'ward visibility '+b.ward);
     const ray=scanRay(V(b.x,15,b.z),V(0,-1,0),4,false);
     check((ray?.o?.b===b)===live,'offline roof '+b.ward);
     check((obAt(b.x,13.55,b.z,.25,.51,0)?.b===b)===live,'offline ghost '+b.ward)
   }
 };
 const stats={rooms:0,radar:0,exits:0,rounds:0,rigid:0,legacy:0};
 const ready=()=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);
   BasinRain.choose(1);setHour(13,true);adjustBudget(3,'legacy',true);
   H.reset();offline();R.join();H.set(addresses);
   check(wards().length===addresses.length&&H.sites.length===addresses.length,'registration');
   Object.assign(stats,{stat:[stat.size,stat.cap,stat.loss],parts:parts.length});
   return table()
 };
 const fresh=(x,y,z)=>Object.assign(player,{x,y,z,fly:true});
 function strike(o,p,tag,probe,splittable,exact=false){
   const b=o.b,all=b.all.filter(a=>!a.interior&&!a.openingParent),key='b'+houses.indexOf(b);
   const index=all.indexOf(o),n=b.all.length,original=SourceCut.volume(o.draw[0]),fr=rubble.length;
   const ids=()=>Array.from({length:65},(_,k)=>65*index+k).filter(i=>R.propBroken(key,i));
   const alive=()=>!o.dead&&!o.falling&&(!probe||probe());
   check(index>=0&&alive(),tag+' base');
   if(!smallHit(o,p,.8,{})){errors.push(tag+' hit skipped');return}
   const damage=ids(),kept=b.all.slice(n).filter(a=>a.partial&&!a.dead);
   const chunks=rubble.slice(fr).filter(v=>v.rigid);
   check(damage.length===1,tag+' local address '+damage);
   if(splittable)check(damage[0]%65>0&&kept.length>0,tag+' whole '+damage);
   if(exact){
     const v=kept.reduce((v,k)=>v+SourceCut.volume(k.draw[0]),0);
     const s=chunks.reduce((v,k)=>v+k.part.vol*abs(k.source.determinant()),0);
     check(abs(v+s-original)<.00001&&chunks.length>1&&chunks.every(k=>k.hull.length>=12&&k.part.caps>0),tag+' volume '+[original,v,s]);
     stats.rigid+=chunks.length
   }
   const missing=()=>o.dead&&(!probe||!probe());
   check(missing(),tag+' hole');
   const done=()=>R.receive({t:'rubble.done',k:key,s:1});
   done();
   check(alive()&&b.all.filter(k=>!k.interior&&!k.openingParent).length===all.length,tag+' local repair');
   const size=()=>stat.size-(stat.returned?.length||0),rest=size();
   for(const initial of [true,false]){
     const m={t:'rubble.break',k:key,x:b.x,z:b.z,s:1,v:1,left:120,pause:0,life:180,d:damage,initial};
     R.receive(m);R.receive(m);
     check(missing()&&ids().length===1,tag+' visitor '+initial);
     done();check(alive()&&size()===rest,tag+' repair '+initial+' '+(size()-rest));stats.rounds++
   }
 }
 function collapse(b,checkLane){
   const k='b'+houses.indexOf(b);
   const event={t:'rubble.break',k,x:b.x,z:b.z,s:2,v:1,left:120,pause:0,life:180,initial:true,
     f:[0,b.rot+(b.ward?PI:0),1,0]};
   R.receive(event);
   check(!b.active&&b.all.every(o=>o.dead||o.falling),'collapse '+k);
   check(radarHas(b),'collapsed service footprint lost '+k);
   checkLane();
   R.receive({t:'rubble.done',k,s:2});
   check(b.active===b.levels&&b.all.every(o=>!o.dead&&!o.falling),'rebuild '+k);
   stats.collapses=(stats.collapses||0)+1
 }
 function ward(i){
   const s=H.sites[i],b=s.ward;
   if(!b){errors.push('ward not found '+i);return}
   const pt=(u,v,h)=>V(s.x+s.co*u-s.si*v,h,s.z+s.si*u+s.co*v);
   const tag='ward '+s.id;
   fresh(s.x,.06,s.z);
   const entry=()=>{
     for(const u of [-1.2,0,1.2])for(let v=0;v>=-s.gap;v-=.35){
       const p=pt(u,v,.08);stats.exits++;
       check(!obAt(p.x,p.y,p.z,.34,1.78)&&abs(floorAt(p.x,p.y,p.z)-p.y)<.16,tag+' blocked '+u+','+v)
     }
   };
   entry();
   const door=scanRay(pt(0,0,1.65),V(-s.si,0,s.co),9,false);
   check(door?.o.landmark&&door.d>4&&door.d<5.5&&smallHit(door.o,door.p)===0&&!door.o.dead,tag+' emergency door');
   const p=pt(1.46,11.85,15),down=V(0,-1,0),roof=()=>scanRay(p,down,2.1,false);
   const roofHere=()=>roof()?.o?.b===b&&abs(floorAt(p.x,14,p.z,.15)-13.82)<.012;
   const hit=roof();if(!hit||hit.o.b!==b){errors.push(tag+' missing roof');return}
   strike(hit.o,hit.p,tag+' roof',roofHere,true);
   const front=()=>scanRay(pt(-2,0,6.53),V(-s.si,0,s.co),9,false);
   const w=front();
   if(w?.o.b===b)strike(w.o,w.p,tag+' glass',()=>front()?.o?.b===b,false);
   else errors.push(tag+' missing glass');
   H.set(addresses);entry();
   collapse(b,()=>{
     entry();
     const p=scanRay(pt(0,0,1.65),V(-s.si,0,s.co),9,false);
     check(p?.o.landmark&&p.d>4&&p.d<5.5&&!roofHere(),tag+' lost lobby')
   });stats.rooms++;
   return {id:s.id,member:b.all.length}
 }
 function shops(){
   const W=WorkshopFront,fronts=stops.filter(q=>q.front);
   W.configure(stops);
   const units=houses.filter(b=>b.kind==='workshop');
   stats.shops=units.length;
   check(units.length===fronts.length,'workshop count');
   for(const s of fronts){
     const f=s.front,b=units.find(b=>b.shopBay===s.id),r=f.depth*.5;
     if(!b||!b.active){errors.push('no bay '+s.id);continue}
     const c=cos(f.a),si=sin(f.a),tag='shop '+s.id;
     const at=(u,v,h)=>V(f.x+u*c-v*si,h,f.z+u*si+v*c);
     const dir=V(si,0,-c),eye=at(0,r+1.19,1.86),centre=at(.29,.45,1.71);
     fresh(eye.x,0,eye.z);
     const door=()=>scanRay(eye,dir,2,false).o;
     const protectedPanel=door();
     check(protectedPanel?.worldShop&&smallHit(protectedPanel,eye)===0,tag+' shutter');
     const back=()=>scanRay(centre,dir,r+1,false);
     const rear=back();
     if(rear.o?.b===b)strike(rear.o,rear.p,tag+' rear',()=>back().o?.b===b,true);
     else errors.push(tag+' missing rear '+rear.o?.type);
     const face=()=>scanRay(at(0,r*.38,1.17),V(c,0,si),5,false);
     const side=face();
     if(side.o?.b===b)strike(side.o,side.p,tag+' stripe',()=>face().o?.b===b,true);
     else errors.push(tag+' missing side '+side.o?.type);
     const roof=()=>scanRay(at(.38,.65,5.7),V(0,-1,0),1.5,false);
     const top=roof();
     if(top.o?.b===b)strike(top.o,top.p,tag+' deck',()=>roof().o?.b===b,true);
     else errors.push(tag+' missing roof '+top.o?.type);
     const car=at(0,0,0);
     W.step(.62,car,car);
     check(!door()&&W.inside(s,car)&&W.opening(s)>.997,tag+' open');
     check(!obAt(car.x,0,car.z,.74,1.8),tag+' obstructed');
     collapse(b,()=>{
       const lane=at(0,0,.08);
       check(!obAt(lane.x,0,lane.z,.74,1.8)&&floorAt(lane.x,.08,lane.z)<.15&&W.inside(s,car),tag+' blocked after damage')
     })
   }
   W.configure([]);
   check(units.every(b=>!b.active&&b.all.every(o=>o.dead)), 'dormant workshop');
   for(const b of units)check(!radarHas(b),'extra workshop on radar '+b.shopBay);
   return {shops:units.length}
 }
 function sections(){
   const target=houses.slice(0,1908).filter(b=>b.kind==='clinic').flatMap(b=>b.all)
     .find(o=>!o.dead&&o.type==='wall'&&o.l===1&&o.draw.length>2&&o.w>12&&o.d>12);
   if(target){
     const o=target,b=o.b,m=o.draw[0].m.elements,w=hypot(m[0],m[2]),d=hypot(m[8],m[10]);
     const dir=V(m[8]/d,0,m[10]/d),eye=V(o.x+m[0]*.281,o.y+.18,o.z+m[2]*.281).addScaledVector(dir,-d*.5-1.5);
     const ray=()=>scanRay(eye,dir,2.1,false,true,t=>t.b!==b);
     const q=ray();
     fresh(eye.x,eye.y,eye.z);
     if(q.o===o)strike(o,q.p,'solid section '+b.name,()=>ray().o?.b===b,true);
     else errors.push('section base '+q.o?.type);
     stats.volume=[w,o.h,d]
   }else errors.push('no solid bay');
   const glass=houses[0].all.find(o=>o.type==='wall'&&o.draw.length>1&&o.draw[0].film&&!o.dead);
   if(glass){
     const g=glass.draw[0],list=[...glass.draw];
     fresh(glass.x,glass.y,glass.z+1);
     strike(glass,V().setFromMatrixPosition(g.m),'grouped glazing',()=>g.film.o===glass,true);
     check(list.every((r,i)=>glass.draw[i]===r&&(!r.film||r.film.o===glass)),'glass handles');
     stats.frame=list.length
   }else errors.push('no glass');
   return {glass:stats.frame,volume:stats.volume}
 }
 function old(){
   const local=houses.slice(0,1908),refs=local.flatMap(b=>b.all.filter(o=>o.landmark));
   const owners=new Set(refs.map(o=>o.b));stats.landmarks=refs.length;stats.owners=owners.size;
   for(const b of owners){
     const target=refs.find(o=>o.b===b&&o.type==='floor')||refs.find(o=>o.b===b);
     fresh(target.x,target.y,target.z);
     strike(target,V(target.x,target.y,target.z),b.name,null,false);stats.legacy++
   }
   for(const [k,kind,side] of [[2,'wall',false],[2,'floor',false],[1794,'wall',true]]){
     const b=local[k],target=b.all.find(o=>{
       if(o.dead||!o.solid||o.interior||o.type!==kind||o.draw.length!==1||o.draw[0].B!==stat)return false;
       const m=o.draw[0].m.elements;
       const u=hypot(m[0],m[2]),v=hypot(m[8],m[10]);
       return side?u<1&&v>4:kind==='wall'?v<1&&u>4&&o.h>2.5:u>2&&v>5
     });
     if(!target){errors.push('no target '+k+' '+kind);continue}
     fresh(target.x,target.y,target.z);
     strike(target,V(target.x,target.y,target.z),b.name+' '+kind,null,true,true)
   }
   return {count:stats.legacy}
 }
 let preview;
 function photo(stage){
   if(!preview){
     const b=houses.find(t=>t.kind==='clinic');
     const o=b.all.find(t=>t.type==='wall'&&t.l===1);
     const m=o.draw[0].m.elements,dir=V(m[8],0,m[10]).normalize(),along=V(m[0],0,m[2]).normalize();
     const tar=V(o.x,o.y+.24,o.z).addScaledVector(dir,-hypot(m[8],m[10])*.5).addScaledVector(along,hypot(m[0],m[2])*.28);
     const cam=tar.clone().addScaledVector(dir,-9.4).addScaledVector(along,3.5).add(V(0,1.32,0));
     const q=scanRay(tar.clone().addScaledVector(dir,-1.8),dir,2.2,false,true,k=>k.b!==b);
     check(q.o===o,'photo ray');
     preview={b,o,cam,tar,q,key:'b'+houses.indexOf(b)};
     fresh(cam.x,cam.y-.8,cam.z);
     let n=0;
     do{CDRoads.update(cam.x,cam.z,cam.y)}while(CDRoads.stats().queued&&++n<195);
     CDPlaces.update(cam.x,cam.z,cam.y);
     const clean=document.createElement('style');
     document.head.appendChild(clean);
     clean.textContent='body>*:not(#world){visibility:hidden!important}';
     setHour(11.25,true)
   }
   const {b,o,cam,tar,q,key}=preview;
   if(stage==='cut')check(smallHit(q.o,q.p,.81,{})===1,'photo opening');
   if(stage==='repaired')R.receive({t:'rubble.done',k:key,s:1});
   if(stage==='cut'||stage==='settled'){
     for(let i=0;i<(stage==='cut'?13:241);i++){
       sim+=1/60;runDebris(1/60);runEffects(1/60)
     }
   }
   const old=director;
   director={cam,tar,fov:54,cinema:true};
   try{display(.016);display(.016)}finally{director=old}
   const gl=renderer.getContext().getError();
   check(gl===0&&o.dead===(stage==='cut'||stage==='settled'),'photo state '+stage);
   return {stage,gl,key,name:b.name,at:[tar.x,tar.y,tar.z]}
 }
 // Offline stock bus against a real garage side. Let the driving probes
 // choose the contact without injecting either a blast or a part ID.
 function drive(){
   R.reset();H.reset();offline();WorkshopFront.configure(stops);
   const w=stops.find(q=>q.id===0),f=w.front,b=houses.find(b=>b.shopBay===w.id);
   const model=8,d=drivingProfiles[model],co=cos(f.a),si=sin(f.a);
   const at=u=>({x:f.x+co*u,z:f.z+si*u});
   let steps=0;
   do{CDRoads.update(f.x,f.z,1.7)}while(CDRoads.stats().queued&&++steps<192);
   CDPlaces.update(f.x,f.z,1.7);
   const actors=cars.filter(q=>!q.dead);
   for(const q of actors)q.dead=true;
   try{
     for(const side of [1,-1]){
       const pt=at(side*4.164),origin=at(side*(4.164+d.d*.5+.48));
       const wall=b.all.find(o=>hypot(o.x-pt.x,o.z-pt.z)<.1&&o.type==='wall');
       if(!wall||wall.dead||wall.draw.length!==2)continue;
       let blocked=false;
       for(let s=.9;s<d.d;s+=.67){
         const p=at(side*(4.164+s));
         if(obAt(p.x,0,p.z,.64,d.h*.9,.41)){blocked=true;break}
       }
       if(blocked)continue;
       const n=b.all.length,dt=1/60;
       const c=vehicle=addCar(origin.x,origin.z,atan2(-side*co,side*si),0x4997dd,model,false,false);
       try{
         driveCam=c.a;c.sp=19;c.y=0;Tyres.reset(c);
         Object.assign(player,{x:c.x,y:0,z:c.z});
         const hp=c.hull;
         let ticks=0;
         for(;ticks<25&&!c.locked&&!wall.dead;ticks++){
           sim+=dt;now+=dt;WorkshopFront.step(dt,c,c);stepRoadCar(c,dt,true,0)
         }
         const cut=b.all.slice(n).filter(o=>o.partial),broken=cut.filter(o=>o.dead);
         const kept=cut.filter(o=>!o.dead&&o.draw.some(r=>r.panelBand));
         stats.bus={id:w.id,model,side,ticks,damage:hp-c.hull,cells:cut.length,hole:broken.length,stripes:kept.length};
         check(wall.dead&&hp>c.hull&&broken.length===1&&kept.length>=2&&b.active===1,
           'vehicle missed or stripped the whole trim '+JSON.stringify(stats.bus));
         return stats.bus
       }finally{cars.splice(cars.indexOf(c),1);vehicle=null}
     }
     errors.push('no garage side approach');return {}
   }finally{for(const q of actors)q.dead=false}
 }
 function end(){
   R.reset();H.reset();offline();
   return {stats,errors}
 }
 window.legacyProbe={ready,ward,old,sections,shops,photo,drive,end}
}
const root=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'legacy');
mkdirSync(root,{recursive:true});
const folder=mkdtempSync(join(root,'ward-'));
console.log(folder);
const html=unpack(build()),cut=html.lastIndexOf('})();</script>');
assert(cut>0);
writeFileSync(join(folder,'index.html'),pack(html.slice(0,cut)+'('+probe+')('+JSON.stringify(addresses)+','+JSON.stringify(stops)+');\n'+html.slice(cut)));
const shots=process.argv.includes('--views')?['before','cut','settled','repaired'].flatMap(s=>["legacyProbe.photo('"+s+"')",':grab '+s+'.png']):[];
writeFileSync(join(folder,'steps.txt'),['legacyProbe.ready()',...addresses.map((_,i)=>'legacyProbe.ward('+i+')'),'legacyProbe.old()','legacyProbe.sections()','legacyProbe.shops()',...shots,...(process.argv.includes('--drive')?['legacyProbe.drive()']:[]),'legacyProbe.end()'].join('\n'));
const proc=spawnSync(process.argv[2],['index.html','steps.txt','1152','648','profile'],{cwd:folder,encoding:'utf8',windowsHide:true,timeout:130000,maxBuffer:8e6});
const raw=(proc.stdout||'')+'\n'+(proc.stderr||'');
writeFileSync(join(folder,'host.log'),raw);
assert.equal(proc.status,0,proc.error?.message||raw.slice(-340));
const rows=raw.trim().split(/\r?\n/);
assert.equal(rows.at(-1),'Check [[],0]');
assert(!rows.some(s=>s.startsWith('ERROR')),rows.filter(s=>s.startsWith('ERROR')).slice(0,3).map(s=>s.slice(0,150)).join('\n'));
const [table,...data]=rows.slice(1,-1).map(JSON.parse);
writeFileSync(join(folder,'report.json'),JSON.stringify({table,data}));
const prefix=createHash('sha256').update(JSON.stringify(table.slice(0,1908))).digest('hex');
console.log('prefix',table.length,prefix);
assert.equal(prefix,'62d2c16602cfe1eb47c411782950a399eb77d97b3581ee2afe847e434b539d12');
assert.equal(table.length,1908+addresses.length+stops.filter(s=>s.front).length+5); // Five ground-floor hotpot rooms.
if(process.argv.includes('--server'))assert.deepEqual(table,buildings);
const {errors,stats}=data.at(-1);
console.log(stats);
assert.deepEqual(errors.slice(0,20),[]);
assert(stats.rooms===addresses.length&&stats.legacy>=10&&stats.rounds>=264&&stats.collapses===44&&stats.rigid>6&&stats.stat[2]===0);
console.log('PASS local capture, directional walls, source volumes, current and joining visitor packets, repair');
