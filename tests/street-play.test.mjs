// Logic checks without a renderer. tests/street-play.mjs drives the built
// page and tests/street-play-online.mjs drives the isolated live room.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=f=>readFileSync(new URL('../src/gameplay/'+f+'.js',import.meta.url),'utf8');
const motion=runInNewContext(source('kick-motion')+';KickMotion');
const body=['encounters','park','drain','stone-stack','return-can'].map(f=>source('street-play/'+f)).join('\n');

function stand(hz=60){
 const off=()=>false,voices=[];
 const world={
   M:off,V:off,dyn:0,guard:{},player:{x:0,y:0,z:0,a:0,p:-.5},vehicle:null,viewer:false,director:false,
   race:false,paused:false,gate:'',hudPause:false,mutedUI:false,cursorPanel:false,modeCam:0,sim:0,window:{parkLanguage:{}},
   Online:{active:false,connected:false},OrbTeam:{held:off},CampusCS:{active:off},RiverSport:{active:off},
   isPlacing:off,Takeover:{active:off},Subway:{active:off},BasinRain:{mode:()=>1},uniforms:{shower:{value:{x:0,z:0}}},
   liveStop:o=>!!o&&!o.dead,parkStops:[{kind:'bench',x:-87.2,z:84.8}],
   CityLife:{encounter:(_,line)=>voices.push(line[0])},sfx:off,
   HPI:Math.PI/2,PI:Math.PI,cos:Math.cos,sin:Math.sin,hypot:Math.hypot,atan2:Math.atan2,
   abs:Math.abs,max:Math.max,min:Math.min,blip:(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),
   ang:(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),clamp:(x,l=0,r=1)=>Math.max(l,Math.min(r,x)),
   damp:(a,b,k,t)=>a+(b-a)*(1-Math.exp(-k*t)),mix:(a,b,f)=>a+(b-a)*f
 };
 const api=runInNewContext(body+';({register,onReady,tick,site,down,up,held,active,tap,reset,cancel,reserved,forPeople})',world);
 const advance=t=>{
   for(let i=0,n=Math.ceil(t*hz);i<n;i++){world.sim+=t/n;api.tick(t/n)}
 };
 const go=id=>{
   const q=api.site(id);
   Object.assign(world.player,{x:q.x,y:q.y||0,z:q.z+1.23,a:0});
   advance(.059);return q
 };
 const hold=(key,t)=>{
   assert.equal(api.down(key,'keys'),true);
   advance(t);assert.equal(api.up(key,'keys'),true);
   advance(.05)
 };
 return {api,go,advance,hold,world,voices}
}

test('hold belongs to its input device, cancels once on leaving, never triggers another station',()=>{
 const {api,go,advance,world}=stand();
 const releases=[];
 const make=(id,x)=>({id,x,z:0,reserve:1,near:()=>({e:'aim'}),act(){},release:(q,k,p,t)=>releases.push([q.id,k,t])});
 api.register(make('first',0));api.onReady(()=>api.register(make('later',8)));
 const q=go('first');
 assert(api.active('e')&&api.reserved(0,0,.4));assert(!api.active('f'));
 assert(api.down('e',7));advance(.31);
 assert(!api.up('e',11));assert(Math.abs(api.held(q,'e')-.31)<1e-6);
 go('later');assert(!api.up('e',7));assert.deepEqual(releases,[['first','e',-1]]);
 assert(api.down('e','pad'));world.gate='map';advance(.11);
 assert.deepEqual(releases[1],['later','e',-1]);assert(!api.active());
 world.gate='';world.OrbTeam.held=()=>true;advance(.11);assert(!api.active());
 world.OrbTeam.held=()=>false;world.Online.active=true;advance(.11);assert(!api.active());
 world.Online.connected=true;advance(.11);assert(api.active());
 api.reset();assert.equal(api.site('later'),undefined);assert(!api.reserved(8,0,.1));
 go('first');assert(api.site('later'));assert(api.reserved(8,0,.1))
});

for(const hz of [24,60,120]){
 test('C7 two independent water levels and a single paper boat at '+hz+' Hz',()=>{
   const {api,go,advance,world,voices}=stand(hz);
   const plane=api.register({id:'plane',finalCopy:true,x:145,z:-90});
   const q=go('drain');assert(!q.sea);assert(api.tap('f'));assert(!plane.finalCopy&&q.revised);
   world.uniforms.shower.value.x=.36;advance(.45);world.uniforms.shower.value.x=0;advance(.4);
   assert(q.sea&&q.revised);for(let i=0;i<3;i++){assert(api.tap('e'));advance(.293)}
   assert(q.flow>.38&&q.turn>.6);advance(3.1);
   assert(q.depth===0&&q.stranded&&q.bay<.004);
   assert.deepEqual(voices,['我的海喃？']);
   assert(api.tap('f'));advance(2.42);
   assert(q.depth===0&&q.bay>.52&&q.push>0&&!q.stranded);
   assert.deepEqual(voices,['我的海喃？','换你开。']);
   api.tap('e');advance(1.35);assert(!q.dam);
   world.sim+=300;world.player.z+=8;advance(.12);
   assert(!q.sea);let visitors=0;api.forPeople(()=>visitors++);assert.equal(visitors,0)
 });
 test('empty can rolls, partial can slows and an off-centre toe changes side at '+hz+' Hz',()=>{
   const shot=(fill,speed,side)=>{
     const b={x:0,y:.064,z:0,age:0,ball:false,fill};
     motion.nudge(b,Math.PI/2,speed,side);
     const street={floor:()=>0,blocked:()=>false};
     for(let i=0;i<15*hz&&!b.rest;i++)motion.step(b,1/hz,street);
     assert(b.rest);assert.equal(b.fill,fill);return b
   };
   const slow=shot(0,1,0),fast=shot(0,4,0),half=shot(2,4,0);
   assert(fast.x>3.4&&fast.x>slow.x*2&&half.x<slow.x*.5);
   assert(shot(0,3,-.91).z<-.4&&shot(0,3,.91).z>.4)
 })
}

test('only an explicit first-person action can ease the pitch, and manual look takes over immediately',()=>{
 const {api,go,world:g,advance}=stand();
 g.player.p=.08;
 go('drain');advance(.75);assert.equal(g.player.p,.08);
 assert(api.tap('e'));advance(.085);assert(g.player.p<.08&&g.player.p>-.65);
 g.player.p=.02;g.player.a+=.08;advance(.51);assert.equal(g.player.p,.02);
 api.tap('e');advance(.51);assert.equal(g.player.p,.02);
 go('stack');go('drain');g.modeCam=1;
 api.tap('e');advance(.83);assert.equal(g.player.p,.02);
 go('stack');go('drain');g.modeCam=0;
 api.tap('e');advance(.33);assert(Math.abs(g.player.p+.65)<.0001)
});

test('banking leaves before the road drains saves the boat without a second stranding',()=>{
 const {api,world,go,advance,voices}=stand();world.uniforms.shower.value.x=.22;
 const q=go('drain');world.uniforms.shower.value.x=0;
 for(let i=0;i<3;i++){api.tap('e');advance(.29)}
 assert(q.bay>.55);api.tap('f');advance(4);
 assert.equal(q.depth,0);assert(!q.stranded&&q.bay>.8);
 assert.deepEqual(voices,['换你开。'])
});

test('D3 order keeps its deadline off camera, bag moves only for a repeated empty can and no new rider appears',()=>{
 const {world:g,go,advance,api}=stand();
 const q=go('tin'),n=q.person;
 const fixture=fill=>({x:n.x-.55,y:.064,z:n.z,vx:0,vz:0,fill});
 assert(!n.playCatch(fixture(2),g.player));assert(!q.count);
 const b=fixture(0);assert(n.playCatch(b,g.player));assert(b.vx<0&&!b.passWait);
 const c=fixture(0);assert(n.playCatch(c,g.player));
 assert(c.passWait>.4&&c.vx===0);g.player.z=n.z+.39;advance(.41);c.resumePass();
 assert(c.vz>0&&q.side>.9);
 const d=fixture(0);assert(n.playCatch(d,g.player));advance(.43);d.resumePass();
 assert(n.playLeaving&&q.count===3);
 go('stack');advance(13.8);go('tin');
 assert(q.departed&&n.playAway&&q.person===n);
 const present=[];api.forPeople(m=>present.push(m));assert(!present.includes(n))
});

test('round stone offered after six, pickup while turning, repeated falls remain bounded',()=>{
 const {api,go,advance,hold}=stand();
 const q=go('stack');
 for(let n=0;n<12;n++){
   for(let i=1;i<6;i++){
     api.tap('e');advance(.08);api.tap('f');advance(.085);hold('e',.83);
     assert.equal(q.stack.length,i+1)
   }
   assert(q.roundAt>0);advance(3);
   assert.equal(q.stack.length,7);assert(q.stack.at(-1).round);
   api.tap('e');advance(.95);assert.equal(q.stack.length,1);assert.equal(q.fallen.length,6);
   assert.equal(new Set(q.fallen.map(o=>o.i)).size,6)
 }
});
