// Shared tenant masks, fixed-step exercise, real HUD inputs and user exits.
import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';
import {mallVenues} from './mall-venues.mjs';
const file=f=>new URL('../'+f,import.meta.url);
const {read}=sourceReader(file('src/'));
const context={AbortController,console};
runInNewContext(readFileSync(file('vendor/three.min.js'),'utf8')+';this.pkg=T',context);
const T=context.pkg,V=(...a)=>new T.Vector3(...a);
const CDData=runInNewContext(read('cddata.js')+';CDData',{Blob,Response,atob,DecompressionStream,TextDecoder});
const document={createElement:()=>({getContext:()=>({
 translate(){},save(){},restore(){},scale(){},fillText(){},measureText:t=>({width:t.length*45})
})})};
const window={parkLanguage:{en:false}};
const player={x:0,y:0,z:0,a:0},Online={arena:false};
const env={T,CDData,scene:new T.Scene(),document,uniforms:{},sampleShadow:'',windowClock:'',
 terrainSolid:{},V,window,player,Online,guard:{},vehicle:false,gate:'',race:false,shootout:false,
 tone(){},model(){},wheel:{},TAU:Math.PI*2,HPI:Math.PI/2,stationClear:()=>true};
const {CityGym:G,CDPlaces:P}=runInNewContext(mallVenues(read)+read('cdplaces.js')+';({CityGym,CDPlaces})',env);
P.init();
const sites=Array.from(G.sites()),pins=[];
G.mount((id,kind,name,short,x,z,a,b,hint,live,ground)=>{
 const d={id,kind,name,short,x,z,a,b,hint,live,ground};pins.push(d);return d
});
function track(site,u,v,aim=site.angle){
 const [x,z]=site.point(u,v);Object.assign(player,{x,y:site.ground,z,a:aim})
}
function free(s,u,v,r=.306,y=1.73){
 const t=P.sites.find(t=>t.avenue===s.zone);
 const [a,b]=s.point(u,v),x=(a-t.x)*t.c+(b-t.z)*t.t,z=(b-t.z)*t.c-(a-t.x)*t.t;
 return !t.hit.some(q=>{
   if(q.top<=s.ground+.3||q.base>=s.ground+y)return false;
   const dx=x-q.x,dz=z-q.z;
   return Math.abs(dx*q.c+dz*q.t)<q.w+r&&Math.abs(dz*q.c-dx*q.t)<q.d+r
 })
}
test('four named first-floor gyms retain their parcels and 28 usable stations',()=>{
 assert.deepEqual(sites.map(s=>s.zone),[120,121,122,137]);
 assert.deepEqual(pins.map(p=>p.id),[1850,1851,1852,1853]);
 for(const [i,s] of sites.entries()){
   const pin=pins[i],lot=P.frontages.get(s.key).lots[0];
   assert.equal(pin.kind,'gym');assert.equal(pin.live(),true);assert.equal(pin.cityLandmark,true);
   assert.equal(s.key,'a'+(s.zone*100+1));assert.ok(pin.name.includes(s.name)&&pin.name.includes('健身房'));
   window.parkLanguage.en=true;assert.match(pin.name,/Pulse Gym/);assert.match(pin.hint,/Ground floor/);
   assert(pin.aliases.includes('健身房'));window.parkLanguage.en=false;
   assert.equal(s.stations.length,7);assert.deepEqual([...new Set(s.stations.map(p=>p.machine))],['run','curl','press','squat']);
   for(let v=4;v>-12;v-=.25)assert.ok(free(s,0,v,.7),s.zone+' corridor '+v);
   assert.ok(free(s,-2.904,.771),'host');
   for(const p of s.stations){
     const u=p.u,v=p.v+1.886;
     assert.ok(free(s,u,v),s.zone+' approach '+p.machine);
     track(s,u,v);assert.equal(G.near(),p);assert.equal(p.o.dead,false);
     player.a+=Math.PI;assert.equal(G.near(),null);
     player.a-=Math.PI;player.y+=5.12;assert.equal(G.near(5),null)
   }
   track(s,-3.439,-2.2);
   for(const field of ['down','falling']){
     const before=lot[field];lot[field]=true;
     assert.equal(G.near(),null);assert.equal(pin.live(),false);assert.equal(s.stations[0].o.dead,true);
     lot[field]=before;assert.equal(pin.live(),true);assert.equal(G.near(),s.stations[0])
   }
 }
 console.log('venues',sites.map(s=>[s.name,s.key,s.width.toFixed(2),s.stations.length]))
});
for(const k of ['run','curl','press','squat']){
 test(k+' respects a single pulse, rapid taps, gravity, complete sets and idle rest',()=>{
   const samples=[];
   for(const fps of [30,60,120]){
     const q={age:0,p:{machine:k},speed:0,stroke:0,phase:0,force:0,lastTap:-1,down:false,done:0,effort:0};
     const advance=(n,rapid=false)=>{
       for(let i=0;i<n;i++){
         if(rapid&&i%(fps/5)===0)G.tap(q);
         q.age+=1/fps;G.step(q,1/fps,x=>x.done++);
         const state=G.status(q),pose=G.pose(q);
         assert.ok(state.ratio>=0&&state.ratio<=1&&q.speed>=0&&q.speed<=19);
         for(const s of [-1,1]){
           const hand=V(),foot=V(),hip=V(),shoulder=V(.343*s,pose.h+.34,pose.z);
           const out=G.limbs(q,s,null,hip,shoulder,foot,hand);
           for(const v of [hand,foot,hip,shoulder,out.knee,out.elbow])if(v)assert(v.toArray().every(Number.isFinite))
         }
       }
     };
     G.tap(q);G.tap(q);assert.equal(k==='run'?q.speed:q.force,k==='run'?2.75:.41);
     advance(4*fps);assert.equal(q.done,0);assert.equal(q.speed,0);assert.equal(q.stroke,0);
     advance(13*fps,true);assert(q.done>0);
     advance(6*fps);assert.equal(q.stroke,0);assert.equal(q.speed,0);
     const completed=q.done;advance(8*fps);assert.equal(q.done,completed);
     samples.push(q.done)
   }
   assert(Math.max(...samples)-Math.min(...samples)<=1)
 })
}
test('exercise slot owns repeated keys, mixed devices, releases and pause',()=>{
 const file=fileName=>readFileSync(new URL('../src/'+fileName,import.meta.url),'utf8');
 const q={age:1,p:{gym:true,machine:'run'},mode:'gym',speed:0,lastTap:-1,keys:new Set()};
 const controls={CityGym:G,current:()=>q,gate:'',paused:false,hudPause:false,freeCursor:false,touchUI:false,
   leaveLook(show){controls.freeCursor=show}};
 const input=runInNewContext(file('gameplay/leisure/activities.js')+';({press,release})',controls);
 input.press('space',true);assert.equal(q.speed,2.75);
 for(let i=0;i<8;i++){q.age+=.12;input.press('space',true)}
 input.press('finger3',true);input.press('pad',true);
 assert.equal(q.speed,2.75);assert.equal(q.keys.size,3);
 input.press('space',false);input.press('pad',false);
 input.press('mouse',true);assert.equal(q.speed,2.75);
 input.release();assert.equal(q.keys.size,0);
 for(const key of ['gate','paused','hudPause','freeCursor']){
   controls[key]=true;input.press('space',true);assert.equal(q.keys.size,0);
   controls[key]=false
 }
 input.press('mouse',true);assert.equal(q.speed,5.5);
 input.press('mouse',false);assert.equal(q.keys.size,0);
 q.age+=.2;controls.touchUI=controls.freeCursor=true;controls.gate='pause';
 input.press('finger4',true);assert.equal(q.keys.size,0);
 controls.gate='';input.press('mouse',true);assert.equal(q.keys.size,0);
 input.press('finger4',true);assert.equal(q.speed,8.25);assert.equal(controls.freeCursor,false);
 input.press('finger4',false);assert.equal(q.keys.size,0)
});
