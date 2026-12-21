// Full active footprint address audit, real exterior rays and room checks.
// No world mesh materialisation. The two graphics tests exercise live casts.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {onlineRoads,report} from './chengdu-fixture.mjs';
import center from '../hosting/online/rubble-footprints.mjs';
import create from '../hosting/online/rubble.mjs';
import {focus,zoneKey} from '../hosting/online/zone.mjs';
import {coverage} from './homes-coverage.mjs';
const R=await onlineRoads(src=>`
function V(x,y,z){return {x,y,z,clone(){return V(this.x,this.y,this.z)},
  multiplyScalar(a){this.x*=a;this.y*=a;this.z*=a;return this},
  addScaledVector(o,a){this.x+=o.x*a;this.y+=o.y*a;this.z+=o.z*a;return this}}}
`+src.replace('qa:{fine,cell,','qa:{CDPlaces,A:WalkUpPlan,CDTerrain,OldShops,Survey,lotRay,ensureLots,V,fine,cell,')
   );
const {A,CDTerrain,OldShops,Survey,lotRay,ensureLots,V}=R.qa;

const out={count:0,wide:0,max:0,stores:0,relocated:0,hit:0,noPlain:0,noLease:0,seams:0,examples:[],distant:0};
const wanted=new Set(['l-50.-396.44','l-50.-395.02','l-50.-400.1a','l-42.-549.4y']);
const omissions=coverage(R);
const fullCuts=process.argv.includes('--cuts');
// The old-shop-index.json captured before the map extension is runtime
// evidence, not a distributed input. Keep its sorted door-ID digest here
// so a replacement shop cannot make up for a missing original in CI.
// Restored footprint tables and one newly open base-table shop were
// not part of that original 7,594. Moved stores still are.
const newLots=new Set(['l615.32.5q']),originalDoors=[];
for(const t of R.tiles.values())for(const source of t.footprints?.sources||[])
 if(source.codes)Survey.decode(source,b=>newLots.add(b.key));
out.cut=0;
for(const t of R.tiles.values())if(t.footprints)Survey.decode(t.footprints,b=>{
 const k=b.key,c=center(k),a=Survey.anchor(b);
 out.count++;
 assert(k.length<=13&&/^l-?\d{1,3}\.-?\d{1,3}\.[a-z\d]{2}$/.test(k),k);
 assert(c&&a[0]===c[0]&&a[1]===c[1]&&a[2]===c[2],k);
 if(Math.floor(a[0]/448)!==t.i||Math.floor(a[1]/448)!==t.j)out.seams++;
 if(a[2]>60)out.wide++;
 out.max=Math.max(out.max,a[2]);
 const open=b.variant<=3&&A.home(b)&&!!OldShops.plan(b)?.open;
 if(open){
   out.stores++;if(b.relocated)out.relocated++;
   if(!newLots.has(k))originalDoors.push(OldShops.plan(b).id)
 }
 let ok=false,remote=false,unleased=false,off=false;
 const q=b.outline()[0];
 for(let i=0;i<q.length;i++){
   const [x,z]=q[i],[x1,z1]=q[(i+1)%q.length];
   const dx=x1-x,dz=z1-z,len=Math.hypot(dx,dz);
   if(!len)continue;
   const nx=dz/len,nz=-dx/len,X=(x1+x)*.5,Z=(z1+z)*.5;
   if(!CDTerrain.plain(X,Z))off=true;
   if(!ok){
     const at=V(X+nx*.4,b.h-.012,Z+nz*.4),dir=V(-nx,0,-nz);
     const wall=lotRay(b,at,dir,1.2);
     ok=wall?.o?.parcel===b&&Math.abs(wall.d-.4)<.002;
     if(ok){
       if(fullCuts||out.count%197===0||wanted.has(k)){
         b.ruptures=[{x:wall.p.x,y:wall.p.y,z:wall.p.z,r:.11}];b.cutRev=1;
         // The original 40 cm probe may be inside an opposite wing in a
         // tight light well. Trace from the opening itself so an intact
         // rear-facing wall between that probe and the hole stays solid.
         const next=lotRay(b,wall.p.clone().addScaledVector(dir,-.075),dir,1.2);
         assert(!next||next.d>=.184,k+' ray blocked by removed wall');
         b.ruptures=undefined;b.cutRev=2;
         const repaired=lotRay(b,at,dir,1.2);
         assert.equal(repaired?.d,wall.d,k+' repair changed intersection');
         out.cut++;A.release(A.plan(b))
       }
       b.down=true;assert.equal(lotRay(b,at,dir,1.2),null,k);b.down=false
     }
   }
   if(a[2]>60&&!unleased){
     const eye={x:X+nx*219,z:Z+nz*219,meshCity:true};
     if(Math.hypot(eye.x-a[0],eye.z-a[1])>280){
       remote=true;
       if(!focus(eye).has(zoneKey(a[0],a[1])))unleased=true
     }
   }
 }
 if(off)out.noPlain++;
 if(ok)out.hit++;
 if(remote)out.distant++;
 if(unleased)out.noLease++;
 if(wanted.has(k)||!ok&&out.examples.length<15)out.examples.push({k,a,open,ok,h:b.h});
});
out.originalDoors=originalDoors.length;
out.doorDigest=createHash('sha256').update(originalDoors.sort().join('|')).digest('hex');
assert.equal(out.originalDoors,7594);
assert.equal(out.doorDigest,'def1f5f06837b21b18222f327a3c32ef2c5a2f57a62fd2830ae28c2a39decb3a');
out.archived=0;
for(const key of omissions){
 const saved=R.footprintCenter(key);
 assert(saved,key);
 assert.deepEqual(saved,center(key),key);
 out.archived++
}
const k='l-42.-549.4y',[x,z]=center(k);
const p={id:'shot',x:-1500.60634,y:0,z:-17795.5486,hp:100,firedGun:'pulse',zones:1,meshCity:true};
ensureLots(p.x,p.z);ensureLots(x,z);
const a=105.5867609*Math.PI/180;
const o=V(p.x,2.1,p.z),dir=V(Math.sin(a),0,-Math.cos(a));
assert(!R.ray(o,dir,25));
const wall=R.ray(o,dir,220);
assert.equal(wall.o?.parcel?.key,k);
assert(Math.abs(wall.d-26)<.005);
out.actual={range:wall.d,center:Math.hypot(p.x-x,p.z-z),k};
for(const mode of ['legacy','zone','unleased']){
 const zoned=mode==='zone';
 let at=wall.p;
 if(mode==='unleased'){
   p.x=-1015.36;p.z=-17240.337;
   ensureLots(p.x,p.z);
   const az=-73.624066*Math.PI/180;
   const far=R.ray(V(p.x,2.1,p.z),V(Math.sin(az),0,-Math.cos(az)),220);
   assert.equal(far?.o?.parcel?.key,k);
   assert(!focus(p).has(zoneKey(x,z)));
   out.remote={range:far.d,center:Math.hypot(p.x-x,p.z-z)};
   at=far.p
 }
 let now=100000;
 const modules=zoned?{zone:{authority:()=>({owner:p,epoch:7,key:zoneKey(x,z)})}}:mode==='unleased'?{zone:{authority:()=>null}}:{};
 const ctx={modules,players:new Map([[p.id,p]]),clock:()=>now,send(){},broadcast(){}};
 const room=create(ctx);
 const m={t:'rubble.lot',k,x,z,hit:1652,...zoned?{e:7}:{}};
 const fire=()=>{now+=700;p.firedAt=now;p.firedPoint={x:at.x,z:at.z,shot:now};p.absorbed=false};
 const test=(expected,changes={})=>{room.handle(p,{...m,...changes});assert.equal(room.stats().pieces,expected,JSON.stringify(changes))};
 fire();p.firedPoint=null;test(0,{edge:true,proof:{edge:true}});
 fire();p.firedPoint.shot--;test(0);
 fire();p.absorbed=true;test(0);
 fire();p.firedPoint.x-=160;test(0);
 fire();p.firedPoint.z+=263;test(0);
 fire();now+=2500;test(0);
 fire();test(0,{x:x+1});test(0,{k:'l-42.-549.zz'});test(0,{hit:5120});
 if(mode!=='legacy')test(0,{e:6});
 if(mode==='unleased'){p.hidden=true;test(0);p.hidden=false}
 fire();test(1);test(1);
 fire();p.firedGun='shell';test(2);p.firedGun='pulse';
}
// Corner tie, seam of the legacy terrain, and an unloaded proxy. Execute
// the actual blast and address encoder; only the grid and transport are fake.
{
 const source=readFileSync(new URL('../src/online/rubble-lots.js',import.meta.url),'utf8');
 const shape={x:0,z:0,w:5,d:8,h:10,co:1,si:0};
 const left={...shape,key:'l0.0'},right={...shape,key:'l1.0',x:10};
 const sent=[],live=[left,right];
 const blast=Function('live','sent',`
 const {abs,min,max,hypot,floor,round}=Math,clamp=(v,a,b)=>max(a,min(b,v)),round20=n=>round(n*20)/20;
 const network=true,sceneDamage={lotLimit:18},CDTerrain={plain:()=>false},
   CDRoads={active:true,nearLots:(x,z,r,fn)=>live.filter(b=>!b.down).forEach(fn)},
   CDPlaces={frontages:new Map()},Shared={send:(_,m)=>sent.push(m)},RaceProtection={absorb:()=>false};
 ${source}
 return Lots.blast`)(live,sent);
 const shot={parcel:right},impact=V(5,2,1);
 assert.equal(blast(impact,3,2,shot),1);
 assert.equal(sent[0].k,right.key);
 assert.equal(blast(impact,3,2,shot),0);
 assert.equal(sent.length,1);
 live.length=0;
 assert.equal(blast(impact,3,2,{parcel:right}),0);
 assert.equal(sent.length,1)
}
report('homes-damage',out);
console.log(JSON.stringify(out));
assert.equal(out.count,out.hit);assert.equal(out.seams,0);
if(fullCuts)assert.equal(out.cut,out.count);
assert(out.count+out.archived>=250900&&out.stores>=7594&&out.relocated===16);
assert(out.actual.center>300&&out.actual.range<30);
assert(out.examples.find(b=>b.k==='l-50.-400.1a')?.open);
