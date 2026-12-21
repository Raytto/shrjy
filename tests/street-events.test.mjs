// Deterministic replays of optional city scenes. Exercise the same public
// API used by Saturday, with movement, camera and wheel data as fixtures.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Script} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';
const reader=sourceReader(new URL('../src/',import.meta.url));
const events=new Script(reader.read('streetEvents.js')+';StreetEvents');
const carriage=new Script(sourceReader(new URL('../src/city/metro/',import.meta.url)).read('seat-guess.js')+';SeatGuess');
const math={...Object.fromEntries(['abs','max','min','round','ceil','floor','hypot','PI','atan2','sin','cos'].map(k=>[k,Math[k]])),
  TAU:Math.PI*2,HPI:Math.PI/2,ang:(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),
  mix:(a,b,t)=>a+(b-a)*t,clamp:(a,lo=0,hi=1)=>Math.max(lo,Math.min(hi,a))};
function setup(en=false){
 const player={x:0,y:0,z:0};
 let returns=0;
 const g={...math,player,sim:0,M:()=>null,vehicle:null,guard:{hp:100},Online:{active:false},Subway:{active:()=>false},parkLanguage:{en},
   race:false,gate:'',mutedUI:false,director:null,viewer:null,shootout:null,paused:false,tone(){},isDown:()=>false,
   W:800,H:400,projected:()=>({x:380,y:170,in:true}),camera:{position:{}},V:()=>({sub(){return this},length:()=>5,normalize(){return this}}),
   scanRay:()=>({d:5}),overWater:()=>true,floorAt:()=>0,obAt:()=>false,cars:[],
   sitDown(p){player.stool={p}},standUp(){player.stool=null},
   Saturday:{borrowLocal(){g.vehicle={...player,style:35,sp:0};return true},releaseLocal(){g.vehicle=null;returns++}},
   greet(){api.horn()}};
 const api=events.runInNewContext(g);
 function step(dt=.05,move={}){
   Object.assign(g.vehicle||player,move);g.sim+=dt;api.tick(dt);return api.inspect()
 }
 function start(id,where={}){
   const site=api.sites.find(q=>q.id===id);
   Object.assign(player,{x:site.x,z:site.z},where);
   step();
   assert.ok(api.near(),id+' should offer entry');assert.ok(api.use());
   assert.equal(api.active(),id);return g.vehicle||player
 }
 return {g,player,api,start,step,returns:()=>returns}
}
test('eight sites; paid orders, doors, respawn and scene exit keep their inputs and cars',()=>{
 const q=setup(),{api,g,player,start,step}=q;
 assert.equal(new Set(api.sites.map(p=>p.id)).size,8);
 g.nearestStop=()=>true;Object.assign(player,{x:-41,z:54.2});assert.equal(api.near(),'');
 g.nearestStop=()=>false;g.gate='map';assert.equal(api.use(),false);
 g.gate='';start('nine');assert.equal(g.vehicle.style,35);
 step(.17,{x:199});assert.equal(api.active(),'');assert.equal(q.returns(),1);api.reset();assert.equal(q.returns(),1);
 g.Online.active=true;g.Online.connected=true;assert.equal(api.near(),'');
 g.Online.active=false;start('ink');g.guard.hp=0;step();assert.equal(q.returns(),2);
 g.guard.hp=100;const c=g.vehicle={...api.sites.find(s=>s.id==='hornBand'),style:4,y:0};
 assert.ok(api.use());api.reset();assert.equal(g.vehicle,c);assert.equal(q.returns(),2)
});
test('dragon needs two horns, a sign, an unobstructed frame and time or viewpoint for variants',()=>{
 for(const [dt,z,out] of [[1,54.36,'proof'],[6,54.36,'punched'],[6,53.26,'tail']]){
   const {g,api,start,step}=setup();start('visitorDragon',{x:-45.6,z});
   g.scanRay=()=>({d:1});step(.1);api.use();assert.equal(api.inspect().result,'');
   g.scanRay=()=>({d:5});step(dt);api.use();assert.equal(api.inspect().result,out);
   assert.equal(api.near(),'');step(7);assert.equal(api.active(),'')
 }
});
test('local fare needs a settled car at nine, not just a drive-through',()=>{
 for(const [time,out] of [[5,'early'],[8.61,'onTime'],[12,'late']]){
   const {start,step}=setup();start('nine');step(time,{z:114,sp:9});
   if(out!=='late')assert.equal(step(.26,{sp:0}).result,'');
   assert.equal(step(.1,{sp:0}).result,out)
 }
});
test('rhythm ignores duplicate taps and replays only after the fourth honk and reverse',()=>{
 const {api,start,step}=setup(true);start('hornBand');
 api.use();api.use();assert.equal(api.inspect().beat,1);
 step(.91);assert.equal(api.inspect().beat,0);
 api.use();step(.6);api.use();step(.6);api.use();step(1.2);api.use();
 assert.equal(api.inspect().beat,4);assert.equal(step(.3,{sp:-1}).result,'');
 assert.equal(step(.4).result,'rewind');assert.match(api.message(),/Rewound/)
});
test('buyer follows real path through an open wall, around it or spills on a jump',()=>{
 for(const [x,action,y,out] of [[-20,true,0,'door'],[-29,false,0,'around'],[-20,false,1.7,'leap'],[-20,false,0,null]]){
   const {api,start,step}=setup();start('flat');
   step(1,{x,z:1122});step(1,{z:1117,y});if(action)api.use();step(1,{z:1115,y});
   step(1,{z:1105,y:0});const q=step(1,{x:-20,z:1101});
   if(!out){assert.ok(q.blocked);assert.ok(!q.replay);continue}
   assert.ok(q.replay);assert.ok(q.length>30);assert.equal(step(12).result,out)
 }
});
test('lunch requires following the correct cab, and only south seating creates a temporary stool',()=>{
 for(const mode of ['invite','seat','skip']){
   const {api,player,start,step}=setup();start('foodTrail');step(4.45);
   for(let j=0;j<12;j++)step(1,{x:-2937-3.31*j,z:mode==='skip'?-14455:-14471});
   step(.3,{x:-2977,z:mode==='invite'?-14473:-14470.7});
   if(mode==='skip'){assert.ok(!api.inspect().arrived);assert.equal(step(15).result,'miss');continue}
   assert.ok(api.inspect().arrived);api.use();assert.equal(api.inspect().result,mode);assert.equal(!!player.stool,mode==='seat');
   if(player.stool)assert.equal(player.stool.next,Infinity);
   step(11);assert.ok(!player.stool);assert.equal(api.active(),'')
 }
});
test('ink starts on genuine handbrake slip only, then scores two physical arcs and expires',()=>{
 for(const [dir,out] of [[1,'black'],[-1,'eight'],[0,'miss']]){
   const {api,start,step}=setup();const car=start('ink');
   const w={ground:1,front:false,X:4675,Z:-14194,x:-.7};car.sp=4;car.a=0;car.wheels=[w];car.dynamics={hand:true};
   assert.equal(step(.1).marks[0],0);w.mark=true;step();w.mark=car.dynamics.hand=false;
   if(!dir){assert.equal(step(61).result,out);continue}
   let t=0;const d=Math.PI/48;
   while(api.inspect().lap===1&&t<8){t+=d;w.X=4675+5*Math.sin(t);w.Z=-14194+5*(1-Math.cos(t));step(.08,{a:t})}
   assert.equal(api.inspect().lap,2);
   const x=w.X,z=w.Z;
   for(let i=1;i<=113;i++){
     const a=t+dir*i*d;
     w.X=x+dir*5*(Math.sin(a)-Math.sin(t));w.Z=z+dir*5*(Math.cos(t)-Math.cos(a));
     step(.08,{a})
   }
   assert.equal(api.inspect().result,out)
 }
});
test('three eastbound gates, a real wave, paddle count, and no reward from a parked boat',()=>{
 for(const mode of ['zero','finish','miss']){
   const {api,g,start,step}=setup();const c=g.vehicle={x:-64,y:-.86,z:393.21,a:1.402,jinjiang:'kayak',stroke:0,paddle:0,sp:0};
   start('wake');
   if(mode==='miss'){assert.equal(step(45).result,mode);continue}
   if(mode==='finish')step(.12,{stroke:1,paddle:1});
   for(let i=0;i<180;i++)step(.1,{x:c.x+.373,z:c.z-.061,paddle:0});
   assert.equal(api.inspect().gate,3);assert.equal(api.inspect().result,mode);assert.ok(api.inspect().surf>0)
 }
});
test('one-line subway guessing never takes a board, alight or skip input',()=>{
 for(const [offset,match] of [[-.54,/接起/],[0,/收到/],[.54,/起身/],[2,null]]){
   const s=carriage.runInNewContext({...math,doorAt:()=>-16,dwell:6,mid:12,span:20,soft:math.clamp});
   const m={ride:{dir:1,q:2},local:-16,i:2,x:6.4,elapsed:1,y:1.66,actors:[]};s.step(m,.1,false);
   m.local=m.seatGame.mid+offset;m.ride.q=10;s.step(m,.2,false);assert.ok(s.hint(m));
   m.i=3;m.ride.q=18.7;s.step(m,.1,false);
   if(match)assert.match(s.hint(m),match);
   else{m.local=m.seatGame.mid+.54;s.step(m,.1,false);assert.equal(m.seatGame.chosen,-2)}
   m.elapsed=3;m.ride.q=.6;s.step(m,.2,false);
   if(offset===.54){assert.ok(m.y<1.4);m.ride.q=3;s.step(m,.2,false);assert.match(s.hint(m),/上一站/)}
   s.step(m,.2,true);assert.ok(!m.seatGame.sitting);m.ride=null;s.step(m,.1,false);assert.ok(!m.seatGame)
 }
});
