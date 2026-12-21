// Run the packaged WebGL game against a road in southern Chengdu, a
// riverside garden and a BRT station. Never contacts production services.
import {build,unpack,pack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdirSync,mkdtempSync,writeFileSync,statSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import assert from 'node:assert/strict';

function inspect(){
 capturing=true;soundOn=false;
 const q=CDRoads,props=()=>[...q.tiles.values()].flatMap(t=>t.mesh?.cityProps||[]);
 const jump=(x,z)=>{for(let i=0;i<60;i++){q.update(x,z,2);if(!q.stats().queued)break}};
 const check=(value,message)=>{if(!value)throw Error(message)};
 const dt=1/60;
 let tree,look;
 function view(frames=0){
   for(let i=0;i<frames;i++){sim+=dt;now+=dt;runDebris(dt);runEffects(dt)}
   const old=director;director=look;
   try{
     syncUI();shaking=0;camera.fov=look.fov;display(dt);
     check(renderer.getContext().getError()===0,'GL error')
   }finally{director=old}
 }
 const stamp=o=>o.indices.array.slice(o.first,o.first+o.length);
 function ready(){
   beginGame(false,0,true);closeSheet(false);leaveLook(false);setHour(13,true);BasinRain.choose(1);
   const edge=parts.filter(o=>!o.dead&&o.treeTop&&abs(o.x+165.82)<.1&&o.z>150&&o.z<228);
   check(edge.length>=4&&edge.every(t=>t.h>9&&t.treeTop.y-t.treeTop.h*.5>4),'D4 canopy clearance');
   check(edge.every(t=>t.draw.some(r=>r.t===48&&r.m.elements[5]>1)),'Missing whitewashed trunks');
   check(edge.every(t=>!GlobalTrack.reserved(t.x,t.z,t.w,t.d,t.y)),'Race track obstruction');
   const shade=parts.filter(o=>!o.dead&&o.treeTop&&abs(o.x+182.06)<.1&&o.z>150&&o.z<228);
   check(shade.length>edge.length&&shade.some(t=>t.treeTop.w>9),'D4 west shade');
   jump(-3211.8,-6622.55);
   tree=CityProps.find('v-268.-553',6295071);
   check(tree?.type==='tree','Missing South Ring Road sample');
   const {x,y,z}=tree;
   check(obAt(x,.04,z)===tree,'Missing trunk contact');
   const side=q.nearest(x,z,0,30),a=atan2(z-side.z,x-side.x);
   look={cam:V(x-11*cos(a),2.8,z-11*sin(a)),tar:V(x,y+.76,z),fov:54};
   Object.assign(player,{x:look.cam.x,y:1.15,z:look.cam.z,a:atan2(cos(a),-sin(a)),p:0,fly:true,ground:false});
   simulate(dt);RubbleNet.join();
   view();return [x,y,z]
 }
 function cut(){
   const {x,y,z,over}=tree;
   check(scanRay(V(x+over.w,over.y,z),V(-1,0,0),over.w,false).o===tree,'Crown has no collision');
   const hit=scanRay(look.cam,V(x,y,z).sub(look.cam).normalize(),17,false);
   check(hit.o===tree&&smallHit(hit.o,hit.p)===1,'Ray did not fell a tree');
   check(tree.dead&&obAt(x,.04,z)!==tree&&RubbleNet.propBroken(tree.k,tree.uid),'Ghost tree');
   check(stamp(tree).every(v=>v===tree.original[0]),'Old trunk still visible');
   view(21);
   const splinters=rubble.filter(b=>blip(b,tree)<14).map(b=>b.kind);
   for(const k of ['log','stump','crown'])check(splinters.includes(k),'Missing '+k);
   const crown=tree.draw[1];
   check(crown.B.cityHull&&crown.B.g.attributes.position.count===tree.length-over.offset,'Missing faceted source crown');
   const total=SourceCut.volume(crown),pieces=rubble.filter(b=>b.kind==='crown'&&b.workSite?.k===tree.k);
   const volume=pieces.reduce((v,b)=>v+b.part.vol*abs(b.source.determinant()),0);
   check(total>1&&abs(total-volume)<total*.0001,'Crown volume '+[total,volume]);
   return splinters
 }
 function settle(){view(134);return tree.dead}
 function reload(){
   const {k,uid,x,z}=tree,before=tree.original;
   const tile=[...q.tiles.values()].find(t=>t.mesh?.cityProps?.includes(tree));
   jump(tile.x+834,tile.z);
   const mid=CityProps.find(k,uid);
   check(mid?.dead&&mid!==tree&&mid.over.shape===tree.over.shape+3&&mid.h===tree.h,'Mid LOD changed tree');
   jump(15736,-12600);
   check(!CityProps.find(k,uid)&&!tree.indices&&!mid.indices,'Retired tile leaked its mesh');
   jump(x,z);
   const next=CityProps.find(k,uid);
   check(next!==tree&&next.dead,'Reload resurrected damaged tree');
   RubbleNet.receive({t:'rubble.done',k,s:1});
   check(!next.dead&&obAt(x,.04,z)===next,'Repair failed to rebind trunk');
   check(!rubble.some(b=>b.workSite?.k===k),'Old fragments after repair');
   check(stamp(next).every((v,i)=>before[i]===v),'Restored buffer differs');
   RubbleNet.reset();tree=next;view();return true
 }
 function drive(){
   const {x,z}=tree,side=q.nearest(x,z,0,30);
   const a=atan2(x-side.x,side.z-z),startX=x-sin(a)*7,startZ=z+cos(a)*7;
   const c=vehicle=addCar(startX,startZ,a,0x277baa,0,false,false);
   let steps=0;
   try{
     c.y=terrainDeck(startX,startZ);c.grounded=true;c.sp=26;Tyres.reset(c);
     for(const w of c.wheels)w.omega=c.sp/c.def.r;
     pad.y=-1;
     while(!tree.dead&&steps++<20)stepRoadCar(c,dt,true,0);
     check(tree.dead&&c.hull<c.hullMax,'Vehicle collision failed '+[steps,c.x,c.z,c.sp,c.hull]);
     look={cam:V(x+9*cos(a)-sin(a)*3,3.6,z+9*sin(a)+cos(a)*3),tar:V(x,2.47,z),fov:58};
     for(let i=0;i<14;i++)stepRoadCar(c,dt,true,0);
     view(25);
     return [steps,round(c.sp*3.6),round(c.hullMax-c.hull)]
   }finally{
     pad.y=0;cars.splice(cars.indexOf(c),1);vehicle=null;RubbleNet.reset()
   }
 }
 function replay(){
   RubbleNet.join();
   const count={},checks=[],saved=grid.size;
   let serial=0;
   function verify(o){
      const kind=o.roadPiece,n=count[kind]||0;
      if(n>=8||o.dead)return;
      const before=stamp(o),{x,y,z,k,uid}=o;
      const packet={t:'rubble.break',k,s:++serial,v:1,x,z,life:60,left:59,pause:0,d:[uid]};
      const epoch=CityProps.lampEpoch;
      if(n%2)RubbleNet.receive(packet);
      else check(smallHit(o,V(x,y,z))===1,'No hit on '+kind);
      check(o.dead&&RubbleNet.propBroken(k,uid)&&stamp(o).every(v=>v===before[0]),'Still active '+kind);
      const broken=stats.broken;
      RubbleNet.receive(packet);RubbleNet.receive(packet);
      check(stats.broken===broken,'Replayed damage '+kind);
      RubbleNet.receive({...packet,t:'rubble.done'});
      check(!o.dead&&!RubbleNet.propBroken(k,uid),'Not repaired '+kind);
      check(stamp(o).every((v,i)=>v===before[i]),'Repair changed geometry '+kind);
      if(kind==='lamp')check(CityProps.lampEpoch===epoch+2,'Stale light');
      count[kind]=n+1
   }
   const stop=q.brtStops.find(b=>!b.pts[4].upper);
   for(const [x,z] of [[-3211.8,-6622.55],[-738,-6280],[stop.x,stop.z],[3331,-11320],[-915.56,-5034.65],[-3211.8,-6622.55]]){
     jump(x,z);
     const live=props(),seen=new Set();
     for(const o of live){
       const key=o.k+'#'+o.uid;
       check(!seen.has(key)&&CityProps.find(o.k,o.uid)===o,'Duplicate ID '+key);
       seen.add(key);verify(o)
     }
     for(const scan of grid.values())for(const o of scan)if(o.cityProp)check(o.indices,'Stale obstacle after unloading');
     checks.push([live.length,grid.size-saved])
   }
   for(const kind of ['tree','hedge','lamp','sign','pillar','signal','stop'])check(count[kind]>0,'Missing '+kind);
   // A far-side event arrives while the render tile is absent.
   const {k,uid,x,z}=tree;
   jump(15736,-12600);
   const packet={t:'rubble.break',k,s:++serial,v:1,x,z,life:60,left:59,pause:0,d:[uid],initial:true};
   RubbleNet.receive(packet);
   jump(x,z);
   const restored=CityProps.find(k,uid);
   check(restored?.dead,'Dropped unstreamed event');
   RubbleNet.receive({...packet,t:'rubble.done'});
   check(!restored.dead,'Stale damage after repair');
   RubbleNet.reset();return {count,checks}
 }
 window.cityPropQA={ready,cut,settle,reload,drive,replay}
}
const root=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'kart');
mkdirSync(root,{recursive:true});
const dir=mkdtempSync(join(root,'city-props-'));
const file=join(dir,'game.html'),steps=[];
const host=resolve(process.argv[2]||join(root,'..','host','previewHost.exe'));
const actions=['ready','cut','settle','reload','drive','replay'];
for(const [i,key] of actions.entries()){
 steps.push('cityPropQA.'+key+'()');
 if(i<5)steps.push(':wait 120',':grab '+join(dir,key+'.png'))
}
const end=/\n\}\)\(\);<\/script>/;
writeFileSync(file,pack(unpack(build()).replace(end,s=>'\n('+inspect.toString()+')();'+s)));
writeFileSync(join(dir,'steps.txt'),steps.join('\n')+'\n');
console.log('CITY PROPS',dir);
const r=spawnSync(host,[file,join(dir,'steps.txt'),'1320','742',join(dir,'profile')],{encoding:'utf8',windowsHide:true,timeout:185000});
const log=(r.stdout||'')+(r.stderr||'');
writeFileSync(join(dir,'result.log'),log);
await rm(join(dir,'profile'),{recursive:true,force:true,maxRetries:8,retryDelay:300});
await rm(file,{force:true});
assert.equal(r.status,0,r.error?.message||log.slice(-640));
const rows=log.trim().split(/\r?\n/);
assert.equal(rows.pop(),'Check [[],0]');
assert.equal(rows.length,actions.length+1);
for(const s of rows)assert(!/ERROR|Exception/.test(s),s);
for(const key of actions.slice(0,5))assert(statSync(join(dir,key+'.png')).size>8000);
const states=rows.map(t=>JSON.parse(t));
assert(states[0][1]&&states[3]===true&&states[4]===true&&states[6].count.tree);
console.log('PASS City props',states.slice(5));
