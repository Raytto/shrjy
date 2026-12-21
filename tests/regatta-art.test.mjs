// Exercise the actual prompts, arrows, pair of timing poles and checkerboard.
// A data-only batch sink keeps these assertions runnable without WebGL.
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {regattaTracks} from '../hosting/online/regatta-tracks.mjs';
import {regattaRules} from '../hosting/online/regatta-rules.mjs';
import {regattaPreflight} from './regatta-geometry.mjs';

const source=readFileSync(new URL('../src/gameplay/regatta-art.js',import.meta.url),'utf8');
const {abs,min,max,round,cos,sin,atan2,hypot,PI,floor,ceil}=Math;
const clamp=(x,l=0,h=1)=>max(l,min(h,x));
function build(){
 const labels=[],pieces=[],trail=[],spots=[],navy=0x103245;
 const point=([x,y,z,a,s,w])=>({x,y,z,a,s,w});
 const courses=regattaTracks();
 for(const q of courses){
   q.gates=q.stations.map(point);
   q.at=s=>point(q.line[clamp(round((q.line.length-1)*s/q.length),0,q.line.length-1)]);
   const [x,y,z,r]=q.zones[0];q.origin={x,y,z,r,a:q.booth}
 }
 const finite=(...row)=>{for(const n of row)assert.ok(Number.isFinite(n),String(n))};
 const g={fillRect(){},fillText(s){labels.push(s)}};
 const mock={
   abs,min,max,round,cos,sin,atan2,hypot,PI,floor,ceil,TAU:PI*2,clamp,
   sim:20,touchUI:false,padActive:false,vehicle:null,player:null,
   window:{parkLanguage:{en:false}},document:{createElement:()=>({getContext:()=>g})},
   T:{CanvasTexture:class{},MeshBasicMaterial:class{},BufferAttribute:class{},
      BufferGeometry:class{setAttribute(){}setIndex(){}dispose(){}}},
   dyn:{},wheel:{},drops:{add(){}},M:()=>({}),m1:{},Batch:class{add(){}},
   personMesh(){},regattaRules,
   trs:(m,...a)=>{finite(...a);m.pose=a;return m},
   model:(frame,x,y,z,w,h,d,c)=>{finite(x,y,z,w,h,d,c);pieces.push({pose:frame.pose,x,y,z,w,h,d,c})},
   blip:(a,b)=>hypot(a.x-b.x,a.z-b.z),ang:(a,b)=>atan2(sin(b-a),cos(b-a)),
   InteractFX:{spot:(...v)=>spots.push(v)},
   rallyArrow:(...v)=>{finite(...v);trail.push(v)}
 };
 const art=runInNewContext(source+'; RegattaArt',mock);
 return {courses,art,mock,labels,pieces,trail,spots,navy}
}

test('three connected launches, 75 real timing planes and twelve full pilot passages',()=>{
 const result=regattaPreflight();
 assert.equal(result.reduce((n,row)=>n+row.gates,0),75);
 assert.equal(result.flatMap(row=>row.aiFinishMs).length,12)
});

test('the three counters quote room fees, switch input prompts and never move the land anchor',()=>{
 const {courses,art,mock,labels,spots}=build();
 for(const q of courses){
   mock.player={...q.origin};labels.length=0;
   art.draw(courses,null);
   assert.ok(labels.includes(q.name)&&labels.includes('走近后按提示报名'));
   assert.ok(!labels.some(s=>s.includes('E 报名')));
   assert.ok(labels.some(s=>s.includes('20')&&s.includes('100')&&s.includes('¥120')));
   assert.ok(labels.some(s=>s.includes('¥500 / ¥300 / ¥100')));
   assert.deepEqual(spots.at(-1).slice(0,3),q.zones[0].slice(0,3));
   const count=labels.length;
   art.draw(courses,null);assert.equal(labels.length,count);
   mock.touchUI=true;mock.window.parkLanguage.en=true;
   art.draw(courses,null);assert.ok(labels.includes('Tap Interact to register'));
   mock.touchUI=false;mock.window.parkLanguage.en=false
 }
});

test('water gates draw at their exact half widths, keep a return cue and mark a real finish',()=>{
 const {courses,art,mock,pieces,trail,navy}=build();
 for(const q of courses){
   for(const [next,g] of q.gates.entries()){
     const s=g.s-23,car={...q.at(s),sp:20},me={next,s};
     const r={course:q,me,car,finished:false};
     pieces.length=trail.length=0;
     art.draw(courses,r);
     const poles=pieces.filter(v=>v.h===3.09&&v.w===.226);
     assert.deepEqual(poles.map(v=>v.x),[-g.w,g.w]);
     assert.ok(poles.every(({pose})=>pose[0]===g.x&&pose[2]===g.z&&pose[6]===-g.a));
     assert.ok(trail.length>1);
     const marker=art.nav(r);
     assert.ok(marker.distance>=17&&marker.distance<=26);
     assert.equal(pieces.filter(p=>p.c===navy&&p.d===.075).length,next===q.gates.length-1?32:0);
     const near=pieces.find(p=>p.c===navy&&p.d===.137);
     pieces.length=0;
     const distant={...q.at(Math.max(0,g.s-73)),sp:20};
     art.draw(courses,{...r,car:distant});
     assert.ok(pieces.find(p=>p.c===navy&&p.d===.137).w>near.w);
     if(next===q.gates.length-1)assert.equal(marker.cue,'⚑ 冲线');
     me.offRoute=true;
     assert.match(art.nav(r).cue,/回航道/);
     car.x=g.x+sin(g.a)*3;car.z=g.z-cos(g.a)*3;
     assert.ok(art.nav(r).warning);assert.match(art.nav(r).cue,/补门/);
     mock.window.parkLanguage.en=true;assert.equal(art.nav(r).cue,'↶ Retry');
     mock.window.parkLanguage.en=false;
     trail.length=0;art.draw(courses,r);assert.equal(trail.length,4);
     r.online=true;me.marker=next;me.awaitingGate=next;me.awaitingUntil=mock.sim+.35;
     assert.equal(art.nav(r).cue,'核对中');
     assert.equal(me.next,next);
     me.awaitingUntil=mock.sim;
     assert.match(art.nav(r).cue,/补门/);
     me.awaitingUntil=mock.sim+.35;me.awaitingGate--;
     assert.match(art.nav(r).cue,/补门/)
   }
 }
});
