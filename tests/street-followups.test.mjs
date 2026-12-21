// Run the actual StreetPlay bundle, its input ownership, per-frame updates
// and model transforms. Furniture, weather, sockets and actors are fixtures.
// Real WebView2 input and visual checks live in street-followups.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script,runInNewContext} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';
import kickRoom from '../hosting/online/street-kick.mjs';

const root=new URL('../src/',import.meta.url);
const text=f=>readFileSync(new URL(f,root),'utf8');
const T=runInNewContext(text('../vendor/three.min.js')+'\n;T',{AbortController,URL,Blob,console:{warn(){}}});
const street=new Script([
 text('core.js').split('const StreetStart=')[0],
 text('gameplay/city-life/sugar-sketch.js'),
 text('gameplay/city-life/resident-reactions.js'),
 text('gameplay/kick-motion.js'),
 'let kicks;',text('gameplay/street-kick.js'),
 sourceReader(root).read('streetPlay.js'),
 'const leisure=(()=>{',text('gameplay/leisure/body.js'),'return {body,limbs}})();',
 '({api:StreetPlay,kick:kicks,response:StreetResponse,leisure,dragon:fn=>SugarSketch.draw(0,1,fn)})'
].join('\n'),{filename:'streetPlay.js'});
const no=()=>false;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function scene(hz=60,online=false,rot=0){
 const voices=[],sounds=[],cycles=[],sent=[];
 const office={x:1020,z:825,rot,active:5,step:4.125};
 const co=Math.cos(rot),si=Math.sin(rot);
 const pair=(b,u,v)=>[b.x+u*co+v*si,b.z+v*co-u*si];
 office.all=[[-8.875,18.429,8.877],[-12.916,8.073,8.804],[-17.333,-3.197,.219],[-10.12,24.67,8.962]]
   .map(([u,v,y])=>{const [x,z]=pair(office,u,v);return {x,z,y}});
 const lift={b:office,shaft:2,level:3,o:{}};
 const table=(kind,x,z,dish)=>{
   const o={kind,x,z,y:0,a:0,dish,stop:{o:{},kind:'bench'},vendor:dish!=null};
   o.people=[[-1,-.7,.45],[.02,-.92,-.25],[1.16,-.68,-.46]].map(([u,v,a])=>
     ({x:x+u,y:0,z:z+v,a,u,v,courtSit:true,gathering:o}));
   return o
 };
 const cafe=table('river',1200,220),sugar=table('sugar',1300,220);
 const sticks=table('food',1400,220,0),rice=table('food',1500,220,2);
 const bike=[0,1].map(i=>({kind:'bike',x:-846+i*2.1,y:.05,z:-2684,a:0,o:{}}));
 const benches=[{kind:'bench',x:-86.99,z:84.8},{kind:'bench',x:-372.2,z:9.6}];
 const tree={type:'tree',x:-651.192,z:-4498.963,h:5};
 const wash={kind:'wash',x:-860,z:3290};
 const rear={c:{x:wash.x,y:0,z:wash.z,a:0,style:3,def:{d:4.56},sp:0},data:{}};
 const p={x:0,y:0,z:0,a:0,p:-.48,stool:null,ground:true};
 let models=0;
 const g={T,sim:0,guard:{},player:p,modeCam:0,vehicle:null,viewer:false,director:false,portal:null,
   race:false,paused:false,gate:'',hudPause:false,mutedUI:false,touchUI:false,cursorPanel:false,window:{parkLanguage:{en:false}},
   Online:{active:online,connected:true,send:m=>sent.push(m)},OrbTeam:{held:no},CampusCS:{active:no},
   RiverSport:{active:no},Subway:{active:no},Takeover:{active:no},isPlacing:no,
   BasinRain:{mode:()=>1},uniforms:{shower:{value:{x:0,z:0}},solar:{value:{y:.82}}},
   sunlight:new T.Vector3(-.6,.8,0),scanRay:()=>({d:100}),blip:dist,overWater:no,obAt:no,
   liveStop:o=>!!o&&!o.dead&&!o.o?.dead,nearestStop:()=>benches[1],parkStops:benches,guiStops:bike,
   parkEstate:{courtProps:{block:office}},worldPair:pair,parkLifts:[lift],parkLiftNear:()=>lift,
   floorAt:(x,y,z)=>Math.abs(x-office.x)<50?8.25:0,
   standUp(){p.stool=null},sitDown(o){p.stool={p:o,yaw:p.a,back:[]}},
   ChengduStalls:{inspect:()=>[sticks,rice]},
   CityLife:{playGroups:()=>[cafe,sugar],playBusy:no,encounter(n,line){voices.push(line);return true}},
   MotorNet:{sites:[wash],parkedHatch:who=>dist(who,rear.c)<5?rear:null},
   Tyres:{bodyY:c=>c.y},
   GaragePlus:{rearPane:()=>[[[-.62,.95,2.15],[.62,.95,2.15]],[[-.6,1.56,1.94],[.6,1.56,1.94]]]},
   region(x,z,r,fn){if(dist({x,z},tree)<r)fn(tree)},
   sfx(k){sounds.push(k)},hiss:no,tone:no,loose:{},wheel:{},dyn:{},frag:{},
   model(m,...args){
     assert(m.elements.every(Number.isFinite));
     assert(args.slice(0,7).every(Number.isFinite),'finite prop coordinates and colour: '+args.slice(0,7));
     models++
   },
   personMesh:no,buildCar:(x,z,a,color,style)=>({x,z,a,color,style,y:0,def:{r:.266}}),
   drawCycle(c){cycles.push({seat:c.motorPeople[0]?.id,style:c.style,box:c.foodBox,brake:c.brake,x:c.x,z:c.z})}
 };
 const {api,kick,response,leisure,dragon}=street.runInNewContext(g);g.CityLife.dragon=dragon;
 const advance=(time,before)=>{
   const n=Math.max(1,Math.ceil(hz*time)),dt=time/n;
   for(let j=0;j<n;j++){g.sim+=dt;before?.(dt,j);api.tick(dt)}
 };
 advance(.04);
 const move=(x,y,z,a=0,pitch=-.48)=>{
   Object.assign(p,{x,y,z,a,p:pitch,stool:null});advance(.17)
 };
 const go=(id,dx=0,dz=1.33,pitch=-.48)=>{
   const q=api.site(id);assert(q,id+' missing');
   const target={badge:cafe,bottleTune:cafe,sugar,rice,sticks,tail:{x:wash.x,y:0,z:wash.z+2.01}}[id]||q;
   move(target.x+dx,target.y,target.z+dz,Math.atan2(-dx,dz),pitch);
   if(['badge','bottleTune','sugar','rice','sticks'].includes(id))advance(.2); // vendor scan every .263 s
   if(!['tin','tail'].includes(id))assert.equal(api.inspect().selected?.id,id);
   return q
 };
 const hold=(k,t=.035,source='keys')=>{
   assert(api.down(k,source),'missing '+k+' at '+api.inspect().selected?.id);
   advance(t);assert(api.up(k,source),'lost '+k+' at '+api.inspect().selected?.id);advance(.073)
 };
 const draw=()=>{const n=models;api.draw();assert(models>n||cycles.length,'empty prop batch')};
 const dry=()=>{g.uniforms.shower.value.x=0;advance(.19)};
 const rain=()=>{g.uniforms.shower.value.x=.25;advance(.34)};
 function seatTea(){
   // city-life/stage.js puts the fourth river seat on the right. The
   // shorter courtyard table has its guest on the south edge instead.
   const u=cafe.parkTea?0:1.47,v=cafe.parkTea?1.12:.41,c=Math.cos(cafe.a),s=Math.sin(cafe.a);
   Object.assign(p,{x:cafe.x+u*c+v*s,y:cafe.y+.018,z:cafe.z-u*s+v*c});
   p.stool={p:cafe.stop,yaw:Math.PI-cafe.a-(cafe.parkTea?Math.PI:-1.33),back:[]};
   advance(.21);assert.equal(api.inspect().selected?.id,'badge')
 }
 return {api,g,p,go,move,advance,hold,draw,dry,rain,cafe,rear,tree,bike,seatTea,voices,sounds,cycles,sent,office,kick,response,leisure}
}

for(const hz of [24,60,120]){
 test('C7 carries the exact dry leaf, one transfer, native bench and keyboard intact · '+hz,()=>{
   const {api,g,p,go,advance,hold,draw,sent}=scene(hz,true);
   const q=go('drain');assert(!q.sea);assert.equal(q.pocket,null);
   hold('e');advance(.21);assert.equal(q.steps,1);
   hold('f');assert.equal(q.pocket,1);draw();
   hold('f');assert.equal(q.pocket,null);
   hold('f');advance(.72);
   const b=go('stalk',-1.04,.23);assert(api.inspect().offer.nativeE);
   assert.equal(api.inspect().offer.f[1],'Try your leaf');hold('f');
   assert.equal(b.leaf,1);assert.equal(q.pocket,null);
   hold('e',.77,'pad');assert.equal(b.defends,1);draw();
   hold('e',1.57,11);assert(b.offered);hold('e');assert.equal(b.leaf,1);
   hold('f',.86);assert(!b.playing);
   p.z+=13;advance(.23);assert(!api.active());
   go('drain');hold('f');assert.equal(q.pocket,1);
   api.reset();advance(.12);assert.equal(q.pocket,null);assert.deepEqual(sent,[]);
   assert(g.Online.connected)
 });
 test('C7 short, successful and overpowered pushes are distinct. Cancellation leaves the boat alone · '+hz,()=>{
   const {g,go,hold,draw,advance,api,voices,rain,dry}=scene(hz);
   const q=go('drain');rain();dry();
   for(let i=0;i<3;i++){hold('e');advance(.19)}
   advance(3.18);assert(q.stranded);hold('f');advance(2.53);
   assert(q.dam&&q.caught&&q.bay>.55);draw();
   hold('f',.049);advance(1.21);assert.equal(q.route,1);
   assert.equal(q.crossings,0);assert.match(voices.at(-1)[0],/没到/);
   const touch=43;assert(api.down('f',touch));advance(.573);assert(q.steering);
   assert(!api.up('f','keys'));api.cancel(touch);assert(!q.steering);
   assert.equal(q.route,1);assert.equal(q.crossings,0);
   hold('f',.614,44);advance(1.24);assert.equal(q.route,2);assert.equal(q.crossings,1);draw();
   hold('f',1.019,'pad');advance(1.24);assert.equal(q.route,3);assert.match(voices.at(-1)[0],/浅滩/);
   hold('f',.585);advance(1.24);assert.equal(q.crossings,2);
   assert(api.down('f',44));advance(.4);g.gate='map';advance(.1);
   assert(!q.steering);assert(!api.active());assert.equal(q.crossings,2)
 });
 test('D3 second pass rings the phone. Third pass brakes, rolls back to the new foot and leaves once · '+hz,()=>{
   const {g,go,p,draw,advance,cycles,sounds,sent,api}=scene(hz,true);
   const q=go('tin',-3.54,0),n=q.person;
   const can=fill=>({x:n.x-.44,y:.064,z:n.z,vx:4,vy:0,vz:0,fill});
   draw();assert.equal(cycles.at(-1).style,16);assert(cycles.at(-1).box);
   assert(!n.playCatch(can(2),p));assert(!n.playCatch({...can(0),flat:true},p));
   const first=can(0);assert(n.playCatch(first,p)&&first.vx<0);advance(1.42);
   const next=can(0);assert(n.playCatch(next,p));advance(next.passWait);next.resumePass();
   assert(next.vx<0);advance(2.2);draw();assert(q.paged&&q.side>.95);
   assert.equal(sounds.filter(x=>x==='chime').length,1);
   const last=can(0);assert(n.playCatch(last,p));draw();
   assert.equal(cycles.at(-1).seat,n.id);assert(cycles.at(-1).brake);assert.equal(last.vx,0);
   p.z+=.61;advance(last.passWait-.14);draw();assert(!q.riding);
   assert(!n.playCatch(can(0),p));advance(.14);last.resumePass();
   assert(last.vx<0&&last.vz>0);assert.equal(q.count,3);assert.equal(q.lastPass,true);
   assert(n.playLeaving&&n.streetKickUntil>g.sim);advance(2.5);draw();
   assert(q.riding&&cycles.at(-1).seat===n.id);assert(q.trip>0);
   const stamp=q.leaveAt,old=q.trip;advance(1.9);assert(q.trip>old);
   go('stalk',-1,.23);advance(14);go('tin');assert(q.departed&&q.person===n);
   assert.equal(q.leaveAt,stamp);assert(!api.inspect().selected);assert.deepEqual(sent,[])
 });
 test('Guixi light and shade demonstration, walking away and asking for cover · '+hz,()=>{
   const {g,p,go,advance,hold,draw,api}=scene(hz);
   const q=go('ink',0,2.07);assert(q.direct&&!q.shade);
   const phases=new Set();let protectedTime=0;
   advance(8.73,dt=>{phases.add(q.demo);if(q.shade)protectedTime+=dt});
   assert(phases.has(1)&&phases.has(2)&&phases.has(3),[...phases].join(','));
   assert(protectedTime>.44&&protectedTime<1.42,'shade seconds '+protectedTime);
   assert(q.ink<.035&&!q.shade);draw();
   hold('e',.88);advance(.43);assert(q.ink>.77);
   p.x=q.x+g.sunlight.x*1.57;p.z=q.z;advance(3.35);assert(q.shade);
   p.x=q.x;p.z=q.z+2.07;advance(.14);hold('f');advance(2.05);assert(q.relay>0&&q.shade);
   q.helper.streetDown=true;advance(.15);assert(!api.active('f')&&!q.shade);
   hold('e',2.16);assert(q.bleed>.43);draw();
   advance(8.7);p.z+=3;advance(.57);assert(q.sweep>0)
 })
}

test('D3 no third pass, no invitation after deadline and no scooter spawned into an obstruction',()=>{
 const {api,g,p,go,advance,cycles,draw}=scene();
 const q=go('tin'),n=q.person;g.obAt=()=>true;draw();assert.equal(cycles.length,0);
 const kick=()=>{const b={x:n.x-.32,y:.064,z:n.z,fill:0};assert(n.playCatch(b,p));return b};
 kick();advance(1.36);const b=kick();advance(b.passWait);b.resumePass();
 advance(1.35);assert(q.paged>0);advance(14.38);assert(q.leaveAt&&!q.lastPass);
 assert(!n.playCatch({fill:0},p));advance(13);assert(q.departed&&n.playAway);
 api.reset();advance(.19);assert(!q.paged&&!q.departed&&q.count===0)
});

for(const hz of [24,60,120]){
 test('D4 caster chair can sign once, cancel, push back and still stand up · '+hz,()=>{
   const {go,hold,draw,advance,api,p,sent}=scene(hz,true);
   const q=go('chair',-1.64,0);hold('f');assert(q.ride===p.stool);
   hold('f',5.38);advance(1.64);
   assert(q.dir<0&&q.pos>20&&q.signUntil>0&&q.speed===0);
   assert(dist(q.scribe,q)<1.22);assert.match(api.inspect().offer.f[1],/sign/);draw();
   assert(api.down('f',91));advance(.63);draw();assert(q.signing);
   api.cancel(91);assert(!q.signed&&!q.signing);assert.equal(q.speed,0);
   hold('f',.773,'pad');assert(q.signed);draw();
   assert.equal(api.inspect().offer.f[0],'蹬一下');assert.equal(q.speed,0);
   hold('f',.038);assert(q.speed>1);advance(.4);hold('e');assert(!q.ride&&!p.stool);
   assert(!q.signed&&!q.signing);advance(2.2);assert(dist(q.scribe,{x:q.clerkX,z:q.clerkZ})<.05);
   assert.deepEqual(sent,[])
 });
 test('D4 short push while offered a clipboard moves immediately and does not sign · '+hz,()=>{
   const {go,hold,advance,api}=scene(hz);
   const q=go('chair',-1.64,0);hold('f');hold('f',5.27);advance(1.75);
   assert.match(api.inspect().offer.f[0],/签到/);
   hold('f',.12);assert(!q.signed&&q.speed>1.5&&q.dir<0)
 });
 test('tea guests collect the same badges, demonstrate the lid and never take a seat · '+hz,()=>{
   const {api,go,hold,cafe,move,p,advance,sent,draw,seatTea}=scene(hz,true);
   const q=go('badge',.48,1.94);
   hold('f');assert(q.tag);draw();
   move(cafe.x+.39,0,cafe.z+5.7);advance(2.91);assert(q.borrowed===3);
   go('badge',.48,1.94);assert(!p.stool);draw();hold('f');advance(.486);
   assert.equal(q.borrowed,2);assert.equal(typeof cafe.people[1].playArms,'function');
   draw();advance(.83);assert.equal(q.borrowed,0);assert(!cafe.people[1].playArms);
   seatTea();hold('f',.52);assert(q.lesson>0&&q.cups===3&&q.lid===0);draw();
   hold('f');assert(q.scrape>0&&q.lid===1);draw();hold('f');assert.equal(q.lid,2);
   hold('f',.427);assert(q.leaf>0&&q.sipping>0&&q.cups===2);draw();
   assert(api.hands());advance(2);assert(!api.hands()&&!q.helping);
   hold('f');hold('f');hold('f',.45);advance(.83);hold('f',.45);
   assert.equal(q.cups,0);advance(2.49);assert(q.refill>0);draw();
   advance(1.04);assert.equal(q.cups,3);hold('e');assert(!p.stool&&!q.ride);
   assert.deepEqual(sent,[]);assert(!cafe.tiles&&!cafe.full)
 })
}

test('an interrupted tea lesson restores its own arm only, including a replaced animation',()=>{
 const {api,go,hold,cafe,seatTea,advance}=scene();
 const q=go('badge',.48,1.91);seatTea();hold('f');hold('f');hold('f',.426);
 const n=cafe.people[1];assert(q.helping&&n.playArms);
 const other=()=>true;n.playArms=other;
 cafe.stop.o.dead=true;advance(.19);
 assert.equal(n.playArms,other);assert(!q.helping);assert(!api.active());
 api.reset();assert.equal(n.playArms,other)
});

test('printer, paper glider, handwritten arrow and C7 paper boat keep one copy',()=>{
 const {api,go,advance,hold,rain,draw}=scene();
 const tray=go('draft',-1.67,0);hold('f');assert(tray.taken);
 const q=go('plane',-1.77,0);hold('f');advance(.62);assert.equal(q.stage,'ready');
 hold('e');advance(2.27);assert.equal(q.stage,'catch');assert(q.marked);draw();
 advance(3.31);assert(q.marked&&q.stage==='ready');
 hold('f');hold('e');advance(3.45);assert(q.finalCopy&&q.travel>14);draw();
 rain();const d=go('drain');hold('f');assert(d.revised&&!q.finalCopy&&d.sea);
 assert(!api.inspect().offer.f[0].includes('折船'));draw()
});

test('last bubble offer, gap in weekdays, saving Saturday, holding the lift for the next person',()=>{
 const {api,go,hold,advance,draw}=scene();
 const bubble=go('bubble',-.07,1.47);hold('e',.624);assert(bubble.left>1&&bubble.left<27);
 hold('f');advance(.46);assert.equal(bubble.left,1);hold('f');advance(1.21);
 assert.equal(bubble.left,0);assert(bubble.given);draw();
 const week=go('week',2.381,0);hold('f');hold('e');advance(1.4);assert.equal(week.fallen,2);
 hold('f');hold('e');advance(1.81);assert(week.saturday&&week.fallen===5);draw();
 hold('e');hold('f');hold('e');advance(1.84);assert(week.turn&&week.fallen===5);
 const lift=go('holdLift',0,-1.69);assert(!api.active('e'));hold('f',2.14);
 assert(lift.friend&&lift.open===1);draw();assert(!api.active('e'))
});

test('real tea and snack rules for sticks, three strikes, dragon whiskers, bottle tuning and exiting',()=>{
 const {api,go,hold,advance,p,draw,cafe}=scene();
 const s=go('sticks');assert(!api.active('e'));hold('f');advance(.38);
 hold('e');advance(.54);assert.equal(s.count,1);hold('e');assert(s.unsteady>0);
 hold('f');hold('f');hold('e',.395);advance(.55);assert.equal(s.out[2],2);draw();
 for(const i of [5,4,3,1,0]){
   for(let j=0;s.pick!==i&&j<10;j++)hold('f');hold('e');advance(.47)
 }
 assert.equal(s.count,7);hold('e');assert.equal(s.total,9);hold('f',.856);assert(!s.active);
 const r=go('rice');hold('f');advance(2.34);assert.equal(r.balls,2);
 hold('e',.59);advance(1.45);assert.equal(r.balls,3);draw();
 hold('e');advance(1.27);assert(r.miss===1&&!r.spoon);
 hold('e');advance(1.29);assert(r.spoon);hold('e');assert(r.chime>0);hold('f',.86);
 const d=go('sugar');hold('f');assert(d.strokes.length>41);
 for(let i=0;i<4;i++)hold('f');advance(.55);hold('e');advance(.4);
 assert.equal(d.whiskers,1);draw();hold('f');advance(.2);hold('e');advance(.4);
 assert(!d.whiskers&&d.crumbs.length);hold('f',.88);assert(!d.active);
 const q=go('bottleTune',-.44,2.11,-.334);hold('f');hold('e');assert.equal(q.notes,0);
 p.p=.476;hold('e',.397);assert.equal(q.notes,0);p.p=-.334;hold('e',.39);
 const first=q.pitch;advance(.72);assert(q.answers===1&&first>300);draw();
 hold('f');advance(.74);hold('f');advance(.74);hold('e',.39);advance(.71);
 assert(q.pitch<first&&q.answers===2&&q.changes===1);
 hold('f',.851);assert(!q.active&&!cafe.people[2].playArms)
});

test('wind pulls a kite, the seventh can snag, removing its actual tree frees it',()=>{
 const {api,go,hold,advance,p,tree,draw}=scene();
 const q=go('kite',.61,1.21);hold('e');advance(.48,dt=>p.x+=dt*3.68);
 assert(q.flight);p.a=-Math.PI*.5;advance(.11);hold('f',3.21);advance(1.74);
 assert(q.high&&q.k.y>8);draw();assert.equal(q.tree,tree);
 // Seed just the aircraft pose at the real hazard. Collision and release
 // happen in StreetPlay on the next frame, not in the helper.
 q.k.x=tree.x-q.x;q.k.z=tree.z-q.z;q.k.y=2.66;advance(.04);
 assert(q.stuck);tree.dead=true;advance(.18);assert(!q.stuck);draw();
 p.x+=25;advance(.08);assert(!q.playing&&!api.active())
});

test('six stones, seventh from a bystander, a surprise wet saddle and a surviving rear-window smile',()=>{
 const {api,go,hold,advance,draw,rear,rain,dry}=scene();
 const q=go('stack',0,1.4);
 for(let j=1;j<6;j++){hold('e');hold('f');hold('e',.83)}
 advance(3.1);assert(q.stack.length===7&&q.stack.at(-1).round);draw();
 rain();dry();const a=go('saddle0',0,1.16);hold('f',.077);advance(1.181);
 assert(a.cleared&&a.twin.look>0&&a.twin.wet>.88);draw();
 go('saddle1',0,1.23);hold('f',.94);assert.equal(a.twin.wet,0);assert(!api.active('e'));
 const back=go('tail');advance(.24);assert(back.car===rear.c);hold('f');advance(.74);
 hold('e');advance(.55);assert.equal(back.mouth,1);hold('f');advance(1.35);
 assert.equal(back.mouth,0);hold('e',.59);advance(.711);rain();advance(4.62);
 assert.equal(back.mouth,2);draw();
 rear.data.wash={at:48};advance(.51);assert(!back.eyes&&!back.mouth)
});

test('D4 walks around the last desk, then retraces the aisle without crossing the desktop',()=>{
 for(const rot of [0,-.241,Math.PI/2]){
   const {g,go,advance,hold,office,api}=scene(60,true,rot);
   const co=Math.cos(rot),si=Math.sin(rot);
   // Dimensions from d4office.js and software-park/d4-offices.js. Pointing
   // straight at the far end cuts through the last workstation's corner.
   g.obAt=(x,y,z,r)=>{
     const u=(x-office.x)*co-(z-office.z)*si,v=(x-office.x)*si+(z-office.z)*co;
     const dx=Math.max(0,Math.abs(u-(-8.875+4.836*5))-1.481*.5);
     const dz=Math.max(0,Math.abs(v-18.429)-5.823*.5);
     return dx*dx+dz*dz<r*r||v+r>22.576-.071
   };
   const q=go('chair',-1.64*co,1.64*si);
   hold('f');hold('f',5.27);advance(1.79);
   assert.equal(q.dir,-1);assert.match(api.inspect().offer.f[1],/sign/);
   hold('f',.69);assert(q.signed);hold('e');
   advance(2.5);assert(dist(q.scribe,{x:q.clerkX,z:q.clerkZ})<.036)
 }
});

test('C7 cancelled swaps and holding to leave keep the winning stem. Only taps swap',()=>{
 const {api,go,hold,advance}=scene();
 const d=go('drain');hold('e');hold('f');assert.equal(d.pocket,1);
 const q=go('stalk',-1.11,.25);hold('f');hold('e',.76);assert.equal(q.defends,1);
 assert(api.down('f',71));advance(.43);api.cancel(71);
 assert(q.playing&&q.leaf===1&&q.defends===1);
 hold('f',.89);assert(!q.playing&&q.leaf===1&&q.defends===1);
 hold('f');assert(q.playing&&q.leaf===1);
 hold('f');assert.equal(q.leaf,2);assert.equal(q.defends,0)
});

test('D3 never moves a courier through walls if the kerb is blocked',()=>{
 const {api,g,go,p,advance,draw,cycles}=scene();
 const q=go('tin'),n=q.person;g.obAt=()=>true;draw();
 const start={x:n.x,z:n.z};
 for(let i=0;i<3;i++){
   const b={x:n.x-.36,y:.064,z:n.z,fill:0};assert(n.playCatch(b,p));
   if(b.passWait){advance(b.passWait);b.resumePass()}
   advance(1.6);api.draw()
 }
 advance(5.32);assert(!q.departed&&!q.riding);assert.equal(cycles.length,0);
 assert.equal(dist(start,n),0);assert(!n.playArms);advance(6.8);assert(q.departed)
});

// Two real clients and the room service in memory. Only world geometry,
// origin item discovery, clock, transport and random aim jitter are faked.
function courierClient(id,hz){
 const {g,p,api,kick,response,go,draw}=scene(hz,true);
 const q=go('tin',-3.54,0,-.54);
 Object.assign(p,{id,hp:80,started:true,speed:0});
 const math=Object.create(Math);math.random=()=>.5;
 Object.assign(g,{game:null,crowd:[],fieldPlay:[],Math:math,performance:{now:()=>g.sim*1000},
   CDPlaces:{marks:[]},CDRoads:{nearest:()=>({d:0,s:{half:8}})},StreetImpacts:{propAt:no},
   boardingTarget:no,boardingVerb:no,stationClear:()=>true,
   FlipSites:{street:()=>true,aimed:no,nearby:()=>[],originals:()=>q.tins.map(t=>({...t,type:'can',loose:true,y:.064,base:0}))}
 });
 g.Online.me=p;
 g.CityLife.npcs={each:api.forPeople,canKick:response.canKick,react:response.react};
 draw();
 return {g,p,q,kick,api,draw}
}
for(const hz of [24,60,120])test('D3 room sees all three physical passes of one can through the bench · '+hz,()=>{
 const owner=courierClient(1,hz),spectator=courierClient(2,hz);
 const clients=[owner,spectator],starts=[],rejected=[],frames=[];
 const {p,kick,q}=owner,can=q.tins[0],b=()=>kick.states.get(can.id);
 spectator.p.z+=3;
 const room=kickRoom({players:new Map(clients.map(c=>[c.p.id,c.p])),clock:()=>owner.g.sim*1000,send(peer,msg){
   if(peer.id===2&&msg.t==='kick.start')starts.push([msg.id,msg.rev,msg.owner]);
   if(peer.id===2&&msg.t==='kick.state')frames.push(msg.body.slice());
   if(['kick.correct','kick.clear'].includes(msg.t))rejected.push(msg.t);
   clients[peer.id-1].kick.receive(structuredClone(msg))
 }});
 for(const {g,p} of clients)g.Online.send=msg=>{room.handle(p,structuredClone(msg));return true};
 function wait(t,until=no){
   const dt=1/hz;
   for(let i=0;i<Math.ceil(t*hz);i++){
     for(const c of clients){c.g.sim+=dt;c.kick.tick(dt);c.api.tick(dt)}
     room.tick();if(until())return true
   }
   return false
 }
 wait(.45);
 for(let i=1;i<=3;i++){
   const v=b()||can;
   p.x=v.x-.773;p.z=v.z;p.a=Math.atan2(q.person.x-v.x,v.z-q.person.z);
   wait(.31);assert.equal(kick.near()?.id,can.id);assert(kick.kick());
   assert(wait(1.85,()=>q.count===i),'pass '+i+' missed the waiting rider');
   if(i>1){
     assert(b().passWait>0);p.z+=i===2?.297:-.44;
     if(i===3){assert(q.riding&&q.catching&&q.paged);owner.draw()}
     assert(wait(1,()=>b().vx<0));assert.equal(Math.sign(b().vz),i===2?1:-1)
   }
   assert(wait(7,()=>b().rest),'can did not come to rest');
   const other=spectator.kick.states.get(can.id);
   assert(other.rest&&other.rev===b().rev);assert(dist(other,b())<.003);
   assert(dist(b(),p)<.62,'return missed the new target by '+dist(b(),p));
   assert(!b().flat&&b().fill===0);
   if(i===2)assert(q.paged)
 }
 assert.deepEqual(starts,[1,2,3].map(i=>[can.id,i,1]));
 assert.deepEqual(rejected,[]);assert(frames.length>22);
 assert(q.lastPass&&!q.departed);wait(13);
 assert(q.departed&&!q.riding&&kick.states.has(can.id));
 assert.equal(spectator.kick.states.get(can.id).rev,3)
});

test('Guixi uses the city sky from morning to sunset. The passenger crosses, backs up and releases',()=>{
 const weather=text('weather.js');
 const sky=new Script([text('core.js').split('const StreetStart=')[0],
   weather.slice(weather.indexOf('function solarHour('),weather.indexOf('function skyPart(')),
   weather.slice(weather.indexOf('function daylight()'),weather.indexOf(' sunHand.position.set'))+'}',
   'daylight()'].join('\n'));
 for(let hour=7;hour<=19;hour+=.25){
   const {g,go,advance,hold}=scene(60);
   const uniforms={solar:{value:new T.Vector3()},cycle:{value:new T.Vector4()},dialTime:{}};
   const sun=g.sunlight;
   sky.runInNewContext({T,sunlight:sun,uniforms,BasinRain:{update:no},skyTime:{},inGameTime:()=>hour});
   g.uniforms.solar=uniforms.solar;
   const r=Math.hypot(sun.x,sun.z);
   const q=go('ink',-sun.x*2.07/r,-sun.z*2.07/r);
   assert(q.direct,'no sun at '+hour);
   const phases=new Set();let protectedFor=0;
   advance(8.73,dt=>{phases.add(q.demo);if(q.shade)protectedFor+=dt});
   assert(phases.has(2)&&phases.has(3),'no two-step retreat at '+hour+' shade '+protectedFor);
   assert(protectedFor>.39&&protectedFor<1.83,'shade '+protectedFor+' at '+hour);
   assert(q.ink<.035&&!q.shade,'ink '+q.ink+' at '+hour);
   hold('e',.86);hold('f');advance(2.17);assert(q.shade&&q.relay>0,'manual handoff at '+hour);
   hold('f');advance(1.7);assert(!q.relay&&!q.shade)
 }
});

function armEnds(p,hero,side,pose){
 const m=new T.Matrix4().makeRotationY(hero?Math.PI-p.stool.yaw:p.a);
 m.setPosition(p.x,p.y+(p.stool||p.courtSit?.588:.84),p.z);
 let result;
 const art={arm(style,frame,s,shoulder,elbow,palm){
   assert.equal(s,side);
   assert([shoulder,elbow,palm].every(v=>v.toArray().every(Number.isFinite)));
   result={hand:palm.clone().applyMatrix4(frame),span:shoulder.distanceTo(palm)}
 }};
 const accepted=pose(side,m,art,{},0);
 assert.equal(!!accepted,!!result);
 return result
}
test('Tea demonstrations, badge collection and taking a sip use reachable hands on both tables',()=>{
 for(const parkTea of [false,true])for(const a of [0,1.11,Math.PI,-2.8]){
   const {api,cafe,go,p,move,hold,draw,seatTea,advance}=scene();
   const c=Math.cos(a),s=Math.sin(a);
   Object.assign(cafe,{a,parkTea,kind:parkTea?'tea':'river',x:parkTea?-1624:1200});
   const n=cafe.people[1];
   const u=parkTea?.08:.02,v=parkTea?-1.01:-.92;
   Object.assign(n,{u,v,x:cafe.x+u*c+v*s,z:cafe.z+v*c-u*s,a:a+(parkTea?.044:-.25)});
   const approach=()=>go('badge',.48*c+1.94*s,1.94*c-.48*s);
   const q=approach();hold('f');move(cafe.x+6,0,cafe.z);advance(3.14);approach();
   hold('f');advance(.54);assert.equal(q.borrowed,2);draw();
   const reach=armEnds(n,false,-1,n.playArms);assert(reach?.span<.89);
   advance(.92);seatTea();hold('f',.45);advance(.48);assert(q.lesson>0);draw();
   assert(armEnds(n,false,-1,n.playArms)?.span<.89);
   assert(!armEnds(n,false,1,n.playArms));
   hold('f');hold('f',.47);advance(.268);
   const lifted=armEnds(p,true,1,api.pose());assert(lifted?.span<.89);
   assert(lifted.hand.y>1.13&&dist(lifted.hand,p)<.34);draw();
   advance(2);assert(!api.pose()&&!q.helping&&!n.playArms)
 }
});

function seatedArms({g,p,leisure}){
 const q=p.stool;
 Object.assign(q,{x:p.x,z:p.z,base:p.y,mode:'bench',age:2.34,phase:0,stroke:0,speed:0,face:Math.PI-q.yaw});
 const legs=[],arms=[],custom=[];
 const art={leg(style,frame,side){legs.push(side)},
   arm(style,frame,side,A,B,C){
     assert([A,B,C].every(v=>v.toArray().every(Number.isFinite)));
     arms.push(side);
     if(frame===pose.matrix){custom.push(side);assert(A.distanceTo(C)<.91,'arm out of reach')}
   }};
 Object.assign(g,{People:{art},BModel:{frame:f=>f},baseMat:new T.Matrix4(),localFrame:new T.Matrix4(),
   smooth:t=>Math.min(1,Math.max(0,t))});
 const pose=leisure.body(p,q);
 for(const i of [-1,1])leisure.limbs(p,i,pose,{});
 assert.deepEqual(legs,[-1,1]);assert.deepEqual(arms,[-1,1]);
 return custom
}
test('Leisure keeps normal feet and free hands for the bench, object grips and hotpot',()=>{
 const s=scene(),{api,go,hold,advance,p,seatTea}=s;
 const q=go('chair',-1.64,0);hold('f');assert.deepEqual(seatedArms(s),[]);
 hold('f',5.28);advance(1.63);assert(api.down('f'));advance(.61);assert(q.signing);
 assert.deepEqual(seatedArms(s),[1]);api.up('f');advance(.2);assert.deepEqual(seatedArms(s),[]);hold('e');
 go('badge',.48,1.91);hold('f');hold('f');seatTea();hold('f');hold('f',.45);advance(.27);
 assert.deepEqual(seatedArms(s),[1]);
 const original=p.stool.p.kind;p.stool.p.kind='hotpot';assert.deepEqual(seatedArms(s),[]);
 p.stool.p.kind=original;advance(1);assert.deepEqual(seatedArms(s),[]);hold('e');
 const leaf=go('stalk',-.5,.34);p.stool={p:leaf.bench,yaw:1.17,back:[]};advance(.27);
 assert.deepEqual(seatedArms(s),[]);hold('f');assert.deepEqual(seatedArms(s),[-1,1]);
 hold('f',.95);assert.deepEqual(seatedArms(s),[])
});

test('Sitting directly without a badge respects the very first hold, tap or cancellation',()=>{
 for(const input of ['hold','tap','cancel']){
   const {api,go,hold,advance,seatTea}=scene();
   const q=go('badge',.48,1.91);seatTea();assert.equal(q.lid,0);
   if(input==='cancel'){
     assert(api.down('f',57));advance(.63);api.cancel(57);advance(.17)
   }else hold('f',input==='hold'?.57:.057);
   assert.equal(q.lid,input==='tap'?1:0);assert.equal(q.lesson>0,input==='hold');
   assert(!q.tag&&q.ride&&q.cups===3)
 }
});
