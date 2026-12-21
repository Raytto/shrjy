// Verify the HUD-only pilot against the real speedboat control function on
// a flat, still water surface. The WebView run covers currents and terrain.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {regattaTracks} from '../hosting/online/regatta-tracks.mjs';
import {regattaRules} from '../hosting/online/regatta-rules.mjs';
import {racePace} from '../hosting/online/activity-pace.mjs';
import {helm,notes} from './regatta-pilot.mjs';
const craft=readFileSync(new URL('../src/gameplay/jinjiang-boats.js',import.meta.url),'utf8');
const boats=Function(`
 let player={a:0},driveCam=0;
 const currentAt=()=>({h:-.9});
 const {sin,cos,abs,max,min,hypot,atan2,PI}=Math;
 const clamp=(v,a=0,b=1)=>max(a,min(v,b)),damp=(v,w,r,t)=>v+(w-v)*(1-Math.exp(-r*t));
 ${craft}
 return JinjiangBoats
`)();
const water=regattaRules();
test('the kiosk needs a pedestrian and the countdown respects the actual grid',()=>{
 const code=readFileSync(new URL('../src/gameplay/regatta.js',import.meta.url),'utf8');
 const local=Function('regattaTracks','regattaRules','racePace',`
   const {atan2,sin,cos,abs,hypot}=Math,districts=[];
   const invU=x=>x,invV=z=>z,blip=(a,b)=>hypot(a.x-b.x,a.z-b.z);
   const guard={},player={},Online={solo:true};
   let race=null,vehicle=null;
   ${code}
   Regatta.park();Regatta.park();
   return {Regatta,districts,player,Online,guard,ride(v){vehicle=v}}
 `)(regattaTracks,regattaRules,racePace);
 const {Regatta:client,districts,player,Online,guard}=local;
 assert.equal(districts.length,3);
 for(const q of client.courses){
   const d=districts[q.pin];
   Object.assign(player,{x:d.a,y:q.origin.y,z:d.b,fly:false,swim:false});
   assert.equal(client.near(),q);
   local.ride({});assert(!client.near());local.ride(null);
   player.swim=true;assert(!client.near());player.swim=false;
   Online.arena=true;assert(!client.near());Online.arena=false;
   guard.awaitStart=true;assert(!client.near());guard.awaitStart=false;
   assert.equal(client.near(),q);
   const riders=q.grid.map((v,i)=>({bib:i+1,s:v[4],finish:null}));
   const r={riders,me:riders[0]};
   client.standings(r);
   assert.deepEqual(riders.map(v=>v.rank),[3,1,2,4,5]);
   assert.equal(r.place,3);
   r.me.s=q.length-10;client.standings(r);assert.equal(r.place,1);
   riders[1].finish=75;client.standings(r);assert.equal(r.place,2)
 }
});
test('grid colours stay distinct across heats, without retaining an active boat',()=>{
 const [q]=regattaTracks();
 const fleet=()=>q.grid.map(([x,,z,a],i)=>boats.raceBoat(x,z,a,i));
 const first=fleet(),second=fleet();
 for(const property of ['color','keel']){
   const kit=first.map(v=>v[property]);
   assert.equal(new Set(kit).size,5);
   assert.deepEqual(kit,second.map(v=>v[property]))
 }
 for(const [i,c] of first.entries()){
   assert.notEqual(c,second[i]);
   assert(c.regatta&&c.jinjiang==='speed'&&c.def.r===1&&!c.motorId&&!c.shore);
   assert.equal(c.axle,c.def.axle)
 }
});
for(const q of regattaTracks())test(q.id+' – left and right turns through all water gates at variable HUD refresh rates',()=>{
 for(const hz of [10,20,30,60])for(const slot of q.grid.keys()){
   const book=notes(q),[x,y,z,a]=q.grid[slot];
   const c={x,y,z,a,sp:0,speed:0,jinjiang:'speed'},steering={turn:0,slide:0};
   const keys=new Set(),drive=helm(book,(key,on)=>on?keys.add(key):keys.delete(key));
   const steps=Math.ceil(48/hz),dt=1/(steps*hz);
   let next=0,left=0,right=0;
   for(let frame=0;frame<hz*150&&next<q.stations.length;frame++){
     const u=(88+(c.x-book.ox)*book.k).toFixed(2),v=(72+(c.z-book.oz)*book.k).toFixed(2);
     const angle=(c.a*180/Math.PI).toFixed(1);
     if(frame%Math.max(1,Math.round(hz/25))===0)
       drive.read('translate('+u+' '+v+')rotate('+angle+')',Math.round(c.sp*3.6),next);
     const old={...c},turn=Number(keys.has('D'))-Number(keys.has('A'));
     assert(keys.has('W'));if(turn<0)left++;if(turn>0)right++;
     for(let i=0;i<steps;i++){
       boats.input(c,steering,dt,1,turn,false,true);
       c.x+=(Math.sin(c.a)*c.sp+Math.cos(c.a)*steering.slide)*dt;
       c.z+=(-Math.cos(c.a)*c.sp+Math.sin(c.a)*steering.slide)*dt;
       c.speed=c.sp
     }
     assert(water.segment(q,old,c,next));
     const g=q.stations[next];
     if(water.cross(old,c,g))next++;
     else assert(water.ahead(c,g)<1,'missed '+q.id+' '+next+' at '+hz+' Hz')
   }
   drive.release();assert.equal(keys.size,0);
   assert(left>10&&right>10);assert.equal(next,q.stations.length)
 }
});
