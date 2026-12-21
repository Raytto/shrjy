// Deterministic rules + room ownership. Real hosted clients run through
// saturday-street.mjs and saturday-towers.mjs with tests/online-game.mjs.
import assert from 'node:assert/strict';
import test from 'node:test';
import {saturdayRules} from '../hosting/online/saturday-rules.mjs';
import saturday from '../hosting/online/saturday.mjs';
const R=saturdayRules();
const player=(id,p=R.steps,style=-1)=>({id,...p,style,roll:0});
function scene(pos=R.steps,style=-1){
 const s=R.initial(),a=player('first',pos,style),b=player('second',pos);
 const users=new Map([[a.id,a],[b.id,b]]);
 const run=(n=1,ms=50)=>{for(let i=0;i<n;i++)R.tick(s,ms/1000,users)};
 const act=(name,who=a,duration=0)=>assert.ok(R.action(s,who,name,duration),name+' from '+JSON.stringify(R.choices(s,who)));
 const aim=(p,q)=>{p.a=Math.atan2(q.x-p.x,p.z-q.z);return .3+(R.gap(p,q)-4)*1.12/14};
 return {s,a,b,run,act,aim}
}
test('pan stays opt-in, can be set down, rolled, thrown to lunch, a van, a teammate or a river',()=>{
 for(const [pos,mode] of [[R.lunch,'meal'],[R.van,'van'],[R.landing,'fish'],[R.offset(R.steps,8,1),'rolling']]){
  const {a,s,run,act,aim}=scene();
  act('pick');act('throw',a,.21);assert.equal(s.pot.mode,'floor');
  act('pick');
  if(mode==='fish')Object.assign(a,R.angler);
  act('throw',a,aim(a,pos));run(4);
  assert.equal(s.pot.mode,'flying');assert(s.pot.lift>2);
  run(10);assert.equal(s.pot.mode,mode);
  if(mode==='rolling'||mode==='fish'){
   run(90);assert.equal(s.pot.mode,'floor');
   if(mode==='fish')assert(s.mouseUntil>s.time&&R.near(s.pot,R.angler,3))
  }
  if(mode==='van'){
   Object.assign(a,R.van);act('van');a.style=35;Object.assign(a,R.offset(R.ramps[0],0,3));a.y=-1;run(1);
   assert.equal(s.pot.mode,'floor');assert(!s.pot.holder)
  }
 }
 const {a,b,s,run,act,aim}=scene();
 act('pick');Object.assign(b,R.offset(a,9,1));b.style=35;
 act('throw',a,aim(a,b));run(14);assert(!s.pot.holder);
 run(22);Object.assign(a,R.steps);s.pot={...R.steps,mode:'floor',since:s.time,holder:null};
 act('join',b);act('pick');act('throw',a,aim(a,b));run(14);
 assert.equal(s.pot.holder,b.id);R.leave(s,b.id);assert.equal(s.pot.mode,'floor')
});
test('visitor dragon, two serving windows, and the rider shift stay fixed during play',()=>{
 const {s,a,run,act,aim}=scene();
 act('pick');Object.assign(a,R.offset(R.dragon,0,-10));
 act('throw',a,aim(a,R.dragon));run(19);
 assert.equal(s.pot.mode,'dragon');run(47);
 assert(s.pot.roar&&s.line.includes('不同意见'));run(105);
 assert.equal(s.pot.mode,'floor');
 Object.assign(a,R.station,{style:15,hour:20.4});act('bell');
 assert.deepEqual(s.catering,{bread:false,noodles:true});
 assert.equal(R.member(s,a.id).shift,'home');
 Object.assign(a,R.noodles,{hour:9});act('stall');
 assert.equal(R.member(s,a.id).stall,1);assert(s.line.includes('肥肠粉'));
 Object.assign(a,R.snack);act('stall');
 assert.equal(R.member(s,a.id).stall,0);assert(s.line.includes('夜宵摊'));
 Object.assign(a,R.station);act('return');assert.equal(R.count(s,a.id),0)
});
test('standing still with the pan brings the meeting, then the minutes close it',()=>{
 const {s,run,act}=scene();
 act('pick');run(120);
 assert.equal(s.pot.mode,'meeting');act('minutes');
 assert.equal(s.pot.mode,'floor');assert(s.line.includes('结案'))
});
test('D5 to D3 interception, custody, folding on the metro and rescue after overturn',()=>{
 const {s,a,b,run,act,aim}=scene();
 act('pick');Object.assign(a,R.offset(s.truck,6.7,0));act('throw',a,aim(a,s.truck));run(14);
 assert.equal(s.truck.reason,'复盘');
 Object.assign(b,R.offset(s.truck,2,-2.4));act('join',b);act('take',b);
 assert(!R.action(s,a,'take'));assert.equal(s.paper.holder,b.id);
 Object.assign(a,R.offset(b,3,0));act('put',b);act('pickup');
 a.style=35;run(4);assert.equal(s.chase.length,2);
 a.roll=1.22;run();assert.equal(s.paper.mode,'loose');assert(!s.chase.length);
 a.roll=0;a.style=-1;act('pickup');a.transit=true;run();
 assert(s.paper.fold);assert.deepEqual(R.choices(s,a),[]);
 a.transit=false;Object.assign(a,R.box);run();
 assert(s.paper.fold);act('install');assert(R.options(s,1).includes('放假'))
});
test('3rd Street riders split, return or stop the truck for a picture',()=>{
 const {s,a,b,run,act}=scene(R.station);
 act('bike');a.style=15;act('bike',b);b.style=15;
 act('bell');assert.equal(R.count(s,a.id),3);assert(!R.action(s,a,'bell'));
 act('bell',b);assert.deepEqual([R.count(s,a.id),R.count(s,b.id)],[2,1]);
 run(11);act('bell');assert.equal(R.count(s,a.id),5);
 run(11);act('bell');assert.equal(s.truck.reason,'合影');
 Object.assign(a,R.steps);run(12);act('bell');assert.equal(R.count(s,a.id),1);
 act('dismiss');assert.equal(R.count(s,a.id),0);
 assert.equal(R.count(s,b.id),1)
});
test('aligned claw takes the calendar, a hasty attempt catches Monday',()=>{
 const {s,a,run,act}=scene();
 Object.assign(a,R.offset(s.truck,3,0));a.style=35;
 act('join');act('claw');assert(R.member(s,a.id).monday);assert.equal(s.paper.mode,'truck');
 run(24);act('claw');assert.equal(s.paper.holder,a.id);
 run(225);assert(s.paper.stamp);
 Object.assign(a,R.snack);act('scrape');assert(!s.paper.stamp);
 run(255);assert(s.paper.stamp);
 Object.assign(a,R.box);assert(!R.action(s,a,'install'));act('scrape');act('install');
 assert.equal(s.paper.mode,'installed')
});
test('no clock shortcut on a miss, red truck reaches each named stop',()=>{
 const {s,run,act}=scene();act('pick');
 let dist=0,seen=new Set();
 for(let i=0;i<17000&&s.truck.i<R.last;i++){
  const q=R.at(s.truck);run();
  const d=R.gap(q,s.truck);assert(d<.85);
  dist+=d;if(s.truck.wait>0)seen.add(s.truck.i)
 }
 assert.equal(s.truck.reason,'卸货');
 assert.deepEqual([...seen],R.stops.map(x=>x.i));assert(dist>4800&&dist<6200);
 assert(Number.isFinite(s.time));assert(!JSON.stringify(s).includes('NaN'))
});
test('only four-wheel road vehicles lock, two clients can win, reverse clears one side',()=>{
 const {s,a,b,run,act}=scene(R.tower);
 act('join');act('join',b);
 assert(!R.options(s,1).includes('放假'));
 for(const style of [-1,15,16,17,18,19,20,21,34])
  assert(!R.inside(player('bike',R.frames[0],style),R.frames[0]));
 const truck=player('bus',R.frames[0],8);
 truck.z+=4.1;assert(!R.inside(truck,R.frames[0]));
 truck.style=23;assert(R.inside(truck,R.frames[0]));
 truck.passenger=true;assert(!R.inside(truck,R.frames[0]));
 Object.assign(a,R.frames[0]);Object.assign(b,R.frames[1]);a.style=b.style=35;
 run(8);assert.deepEqual(s.locks,['','']);run(11);
 assert(s.locks.every(Boolean)&&!s.result.includes('放假'));
 a.z-=4;run();a.z-=2;run();assert(s.locks[0]);
 b.z+=4;run();b.z+=1;run();
 assert(s.locks[0]&&!s.locks[1]&&!s.result);
 Object.assign(b,R.frames[1]);
 s.paper={mode:'carried',holder:b.id,stamp:false};
 act('install',b);s.time=5.4;run(19);
 assert.equal(s.result,'全员放假');
 act('he',a);for(let i=0;i<48;i++){a.z-=1.4;run()}
 assert(R.member(s,a.id).home)
});
test('one driver keeps the first word while going forward to the second pad',()=>{
 const {s,a,run,act}=scene(R.tower,35);
 act('join');Object.assign(a,R.frames[0]);run(21);
 const word=s.locks[0];assert(word);
 a.z-=4;run();a.z-=2;run();assert.equal(s.locks[0],word);
 Object.assign(a,R.frames[1]);run(21);
 assert(s.result);assert.equal(s.locks[0],word)
});
test('authoritative room prevents remote looting, timer spoofing and duplicate loans on reconnect',()=>{
 let t=0;
 const a=player('A'),b=player('B',R.offset(R.initial().truck,3,-2)),z=player('Z',R.tower);
 const people=[a,b,z],loans=new Set(),notices=[],packets=[];
 for(const p of people)Object.assign(p,{started:1,hp:80,cash:55,inbox:[]});
 const ctx={players:new Map(people.map(p=>[p.id,p])),clock:()=>t,notice:(_,line)=>notices.push(line),
  send(p,v){const data=typeof v==='string'?JSON.parse(v):v;p.inbox.push(data);packets.push(JSON.stringify(data).length)},
  modules:{motor:{weekendRide(p,style){if(loans.has(p))return false;loans.add(p);p.ride={seat:0,style};return true},
   weekendDrop(p){loans.delete(p);p.ride=null}}}};
 const app=saturday(ctx),step=n=>{for(let i=0;i<n;i++){t+=50;app.tick(.05)}};
 const send=(p,op,type='action')=>{step(2);app.handle(p,{t:'saturday.'+type,a:op,duration:9,cash:2000})};
 const last=p=>p.inbox.filter(u=>u.scene).at(-1)?.scene;
 send(a,'pick');send(z,'pick');assert.equal(last(a).pot.holder,a.id);
 send(a,'throw');assert.equal(last(a).pot.mode,'floor');
 send(a,'pick');Object.assign(a,R.offset(R.initial().truck,6.7,0));send(b,'join');a.a=-Math.PI/2;send(a,null,'hold');step(13);
 send(a,'throw');step(18);
 assert.equal(last(a).truck.reason,'复盘');
 send(b,'take');assert.equal(last(a).paper.holder,b.id);assert.deepEqual(last(a),last(b));
 send(b,'van');assert(loans.has(b));
 app.disconnect(b);assert(!loans.has(b));assert.equal(last(a).paper.mode,'loose');
 app.resume(b);assert.equal(b.inbox.at(-1).t,'saturday.clear');
 assert(!R.member(last(a),b.id));assert(notices.length);
 assert(Math.max(...packets)<5000);
 app.leave(a);assert.equal(a.inbox.at(-1).t,'saturday.clear');
 assert(people.every(p=>p.cash===55))
});
