// Rebuild the rendered road network independently of the timing assets.
// node tests/activity-assets.mjs && node --test tests/ring-sprint.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {onlineRoads} from './chengdu-fixture.mjs';
import tracks from '../hosting/online/race-tracks.mjs';
import {pilot,raceLimits,cross} from '../hosting/online/activity-pace.mjs';
import {clubs} from '../hosting/online/activity-race.mjs';
const R=await onlineRoads();
const {fine,cell,along,across}=R.qa;
const ring=s=>s.r.name==='二环高架路'&&s.r.oneway&&!s.r.link&&s.k===1;
const pair=['ringse','ringsw'].map(id=>tracks[id]);
const quarter=R.segments.filter(ring).reduce((d,s)=>d+s.len,0)/8;
const source=path=>readFileSync(new URL('../src/'+path,import.meta.url),'utf8');

test('walking or driving through the shared pin never registers the first direction automatically',()=>{
 const src=source('online/activity-signup.js');
 const code=src.slice(src.indexOf('const inside='),src.indexOf('function matchAction('));
 assert.match(code,/function approach\(r\)/);
 const visit=Function('clubs','player','vehicle',`
   const {abs,min,hypot}=Math,Online={connected:true,me:{hp:100,cash:500}},guard={},document={};
   const gate=false,paused=false,hudPause=false,unavailable=()=>false,roomAt=()=>null;
   const firstCar=()=>({rental:100}),entry=20,ops=[],send=(op,m)=>ops.push([op,m.track]);
   let nextApproach=0,venueHeld='';
   ${code}
   approach(null);return ops;`);
 const spot=q=>{const [x,y,z]=q.zones[0];return {x,y,z,speed:1.25,sp:2,motorId:1}};
 const p=spot(pair[0]);
 assert.deepEqual(visit(clubs,p,null),[]);
 assert.deepEqual(visit([...clubs].reverse(),p,p),[]);
 assert.deepEqual(visit(clubs,spot(tracks.park),null),[['create','park']])
});

test('a racing client shares ambient traffic, never a parked car or pedestrian',()=>{
 const race={online:true,course:{ring:true}},packets=[];
 const zone=Function('race','Online',`
   const {abs,floor,max}=Math;
   ${source('zoneNet.js')}
   return ZoneNet;`)(race,{me:{slot:1},connected:true,send:m=>packets.push(m)});
 const [x,y,z,a]=pair[0].grid[0],key=zone.key(x,z);
 zone.receive({t:'zone.map',list:[[key,3,1,-1,[1]]],head:10});
 const car=['cRoad',x,y,z,a,2,123,100,20,14,1,0,0,0,0,0,0,1,90935,35,.4,14,0];
 const parked=['cPark',x,y,z,a],person=['nAlice',x,y,z,a];
 assert.equal(zone.owns(x,z),false);
 assert.equal(zone.owns(x,z,true),true);
 assert.ok(!zone.put(parked)&&!zone.put(person));
 assert.ok(zone.put(car)&&zone.local(car[0]));
 zone.flush();
 assert.deepEqual(packets.flatMap(m=>m.d).map(m=>m[2]),[car]);
 assert.ok(zone.end(car[0]));
 race.online=false;
 assert.ok(zone.owns(x,z)&&zone.put(parked)&&zone.put(person))
});

test('only traffic overlapping the standing grid is recycled',()=>{
 const q=pair[0],[x,y,z]=q.grid[2],course={ring:true,origin:{x,y,z}};
 const cars=[5,52,155].map(d=>({x:x+d,y,z,driver:{seated:true},metroLane:{}}));
 cars.push({...cars[0],y:y-8.6},{...cars[0],motorId:15},{...cars[0],cupBot:true});
 const retired=[];
 const ward=Function('cars','retired',`
   const crowd=[],vehicle=null,abs=Math.abs,blip=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
   const RaceWard={local:()=>({inside:()=>true})},CDRoads={traffic:{clearGrid:c=>retired.push(c)}};
   ${source('raceProtection.js')}
   return RaceProtection;`)(cars,retired);
 ward.start({course,cup:true});
 assert.deepEqual(retired,[cars[0]])
});

test('Ring pilots change lanes around slower vehicles, respecting occupied lanes and deck height',()=>{
 const sprint=Function(`const {abs,max,min,sqrt,sin,cos}=Math;
   ${source('gameplay/ring-sprint.js')}
   return RingSprint;`)();
 const r={time:1,course:{at:s=>({x:0,y:8.6,z:-s,a:0})}};
 const car=(x,d=0,h=8.6)=>({x,z:-d,y:h,sp:14,def:{w:1.86,d:4.5},a:0});
 const run=cars=>{
   const p={s:0,lane:1.65,car:{...car(3.33),sp:35}};
   sprint.pass(r,p,cars);
   return [p.ringLane,p.ringCap]
 };
 assert.deepEqual(run([car(3.33,25,0)]),[3.33,44]);
 assert.deepEqual(run([car(3.33,38)]),[0,44]);
 const [lane,speed]=run([car(3.33,38),car(0,4),car(-3.33,8)]);
 assert.equal(lane,3.33);assert.ok(speed<30&&speed>14)
});

test('one ground-level registration south of the shared flyover, two separate grids',()=>{
 const [east,west]=pair;
 assert.deepEqual(east.zones,west.zones);
 assert.equal(east.zones.length,1);
 const [x,y,z,r]=east.zones[0];
 assert.ok(y===0&&Math.abs(x+810)<12&&z> -8760&&z< -8719&&r<16);
 for(const [u,v,w] of [[0,0,1.1],[0,6,.47],[3.4,1.4,.49],[-2.05,6,1.14],[-2.05,8,1.1],[-2.05,4,1.1]]){
   assert.equal(R.ground(x+u,z+v,1),0);
   assert.equal(R.deck(x+u,z+v,1),null);
   assert.ok(R.deck(x+u,z+v,35)>10);
   assert.equal(R.blocked(x+u,.05,z+v,w,1.9,.42),false);
   assert.equal(R.onRoad(x+u,z+v,0),false,'registration in moving traffic')
 }
 assert.ok(east.grid.every(row=>row[0]>x&&Math.sin(row[3])>.98));
 assert.ok(west.grid.every(row=>row[0]<x&&Math.sin(row[3])<-.98));
 assert.ok(east.line.at(-1)[0]>3700&&west.line.at(-1)[0]<-5000)
});

for(const q of pair){
 test(q.id+' follows the forward elevated carriageway over a quarter of the ring',()=>{
   assert.equal(q.route,true);
   assert.equal(q.grid.length,5);
   assert.ok(Math.abs(q.length-q.grid[2][4]-quarter)<.3);
   assert.ok(q.stations.length>=67);
   const club=clubs.find(c=>c.id===q.id);
   assert.equal(club.cap,5);
   assert.deepEqual(club.zones,q.zones);
   assert.deepEqual(club.limits,raceLimits(q));
   assert.equal(club.limits.length,1);
   let last=q.grid[2][4];
   for(const row of q.stations){
     const [x,y,z,a,s]=row;
     assert.ok(s>last&&s-last<=106);
     const p=(f,h=0,d=0)=>({x:x+f*Math.sin(a)+d*Math.cos(a),y:y+h,z:z-f*Math.cos(a)+d*Math.sin(a)});
     assert.ok(cross(p(-1),p(1),row,q));
     assert.ok(!cross(p(1),p(-1),row,q),'reversed');
     assert.ok(!cross(p(-1,5),p(1,5),row,q),'wrong deck');
     assert.ok(!cross(p(-1,0,q.w+1),p(1,0,q.w+1),row,q),'outside');
     last=s
   }
   assert.equal(last,q.length);
   for(let i=0;i<q.line.length;i++){
     const [x,y,z,a]=q.line[i],sn=Math.sin(a),co=Math.cos(a);
     if(i){
       const prev=q.line[i-1];
       assert.ok(Math.hypot(x-prev[0],z-prev[2])<2.01&&Math.abs(y-prev[1])<.17)
     }
     const ways=fine.get(cell(x,z)).ways;
     assert.ok(ways.some(s=>{
       if(!ring(s)||s.co*sn-s.si*co<.95)return false;
       const u=along(s,x,z);
       return u>-.12&&u<s.len+.12&&Math.abs(across(s,x,z))<.14&&Math.abs(y-s.y-s.dy*u/s.len)<.12
     }),q.id+' off the ring '+i);
     for(const d of [-3.8,-1.65,0,1.65,3.8]){
       const u=x+d*co,v=z+d*sn;
       const h=R.support(u,v,y,1.34,true);
       assert.ok(h!==null&&Math.abs(h-y)<.1,'support '+[q.id,i,d]);
       assert.equal(R.blocked(u,h+.06,v,.96,1.64,.52),false,'collision '+[q.id,i,d])
     }
   }
 });
 test(q.id+' server pilots pass the real gates in order before the deadline',()=>{
   const room={id:'16a2f285',laps:1,members:[{style:2}]};
   const limit=raceLimits(q)[0];
   for(let i=1;i<q.grid.length;i++){
     const bot=pilot(q,room,i);
     assert.ok(bot.finish<limit);
     let p=bot.sample(0),n=0;
     for(let ms=100;ms<bot.finish;ms+=100){
       const a=bot.sample(ms);
       assert.ok(a.s>=p.s&&Number.isFinite(a.x+a.y+a.z+a.speed));
       if(n<q.stations.length&&cross(p,a,q.stations[n],q))n++;
       p=a
     }
     // The authoritative pilot stops on the last timing plane.
     assert.ok(n>=q.stations.length-1);
     const a=bot.sample(bot.finish);
     assert.ok(q.length-a.s<.02&&a.speed===0)
   }
 });
}
