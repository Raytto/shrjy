import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext, Script } from 'node:vm';
import { sourceReader } from '../tools/sources.mjs';
import { residences } from '../hosting/online/life.mjs';

// The shipped THREE build validates attribute layouts and index bounds. Shader
// compilation and actual text rendering are exercised separately in WebView2.
const file=f=>new URL('../'+f,import.meta.url);
const {read}=sourceReader(file('src/'));
const env={AbortController,console};
runInNewContext(readFileSync(file('vendor/three.min.js'),'utf8')+';this.pkg=T',env);
const T=env.pkg,scene=new T.Scene();
const labels=[];
const document={createElement(){return {getContext(){return {
  translate(){},save(){},restore(){},scale(){},fillText(text){labels.push(text)},
  measureText(s){return {width:45*s.length}}
}}}}};
const CDData=new Script(read('cddata.js')+';CDData').runInNewContext({Blob,Response,atob,DecompressionStream,TextDecoder});
await CDData.load();
const places=new Script(read('cdplaces.js')+';CDPlaces').runInNewContext({
 T,CDData,scene,document,uniforms:{},sampleShadow:'',windowClock:'',terrainSolid:{},V:(...a)=>new T.Vector3(...a)
});
places.init();

test('landmark batches, reservations and coordinates are stable',()=>{
  const n=scene.children.length;
  places.init();assert.equal(n,scene.children.length);
  assert.ok(places.marks.length>=10);
  assert.equal(new Set(places.marks.map(p=>p.id)).size,places.marks.length);
  assert.ok(labels.includes('四川科技馆'));
  const atlas=scene.children[0].material.uniforms.lettering.value.image;
  assert.ok(atlas.width<=4096&&atlas.height<=4096,'lettering atlas overflow');
  const cols=1+(atlas.width-1024)/256;
  assert.ok(labels.length<=cols*(atlas.height/64)&&labels.length<=730,'unmapped sign');
  assert.match(places.marks.find(p=>p.id===1645).name,/柏影公园/);
  assert.ok(!labels.some(s=>/烈士|纪念馆|永垂不朽|政府|机关|政务|消防|公安|警察|领馆/.test(s)));
  for(const m of scene.children){
    const g=m.geometry;
    assert.ok(Number.isFinite(g.boundingSphere.radius)&&g.boundingSphere.radius>0);
    assert.equal(g.attributes.ink.count,g.attributes.position.count);
    assert.equal(g.attributes.uv.count,g.attributes.position.count);
    assert.equal(g.index.count%3,0);
    assert.ok(g.index.array.every(i=>i<g.attributes.position.count));
  }
  for(const d of places.marks){
    assert.ok(d.shot.every(Number.isFinite));
    assert.ok(Math.hypot(d.shot[3]-d.x,d.shot[4]-d.z)<160,d.name);
    assert.ok(places.reserve(d.a,d.b,0));
    assert.equal(places.blocked(d.a,d.feet,d.b,.55,1.84,.25),false,d.name);
    places.update(d.a,d.b,d.feet);assert.ok(places.stats().visible>0);
  }
  // The new Yuanda tower is visible from the old software park probe.
  places.update(-12140,192,1);assert.equal(places.stats().visible,0)
});

test('all show flats share their entrance, lift and walkable top deck',()=>{
  const homes=places.homes;
  assert.equal(homes.arrival('unknown'),null);
  assert.equal(homes.lift('unknown'),null);
  assert.equal(homes.config.length,8);
  assert.equal(new Set(homes.config.map(h=>h.id)).size,8);
  for(const h of homes.config){
    const state=homes.status(h.id);
    assert.ok(state.available,h.id);
    const upper=homes.lift(h.id),lower=homes.lift(h.id,false);
    const server=residences.find(r=>r.id===h.id);
    assert.equal(server.name,h.name);
    assert.equal(server.floor,h.floors);
    const xyz=q=>[q.x,q.y,q.z,q.yaw];
    assert.deepEqual(xyz(state.home),server.home);
    assert.deepEqual(xyz(upper),server.up);
    assert.deepEqual(xyz(lower),server.down);
    assert.equal(upper.x,lower.x);assert.equal(upper.z,lower.z);
    assert.ok(Math.abs(upper.y-lower.y-(h.floors-1)*h.rise)<.0001);
    for(const p of [state.entry,state.home,upper,lower]){
      assert.equal(places.blocked(p.x,p.y,p.z,.32,1.78,.39),false,h.id);
      assert.ok(Math.abs(places.floor(p.x,p.y,p.z)-p.y+.046)<.002,h.id)
    }
    // Walk through the entrance, around both flights on every storey,
    // back from the stairs via the lift, onto the terrace and into the
    // bedroom. Return in reverse without a teleport or a jump.
    const path=[[5.5,10.5],[5.5,4.2],[3.5,3.8],[5.59,3.8],[5.59,.45]];
    for(let j=1;j<h.floors;j++)path.push([5.59,-5],[7.79,-5],[7.79,.45],[5.59,.45]);
    path.pop();
    path.push([7.79,3.8],[3.5,3.8]);
    if(h.id==='xiangnian'){
      path.push([2.76,4.255],[1.49,4.255],[-1.305,4.55],[-1.305,.88],[-1.26,-1.25],[-1.26,-2.9])
    }else if(h.id==='yintai'){
      for(const [x,z] of [[1236,302],[1236,494],[1038,514],[1038,700],[1038,995],[1070,1136],[1070,1483],[993,1589],[1034,1823],[1035,1952],[978,2112]]){
        path.push([1.94-(z-384)/86,(x-910)/86])
      }
    }else path.push([0,3.8],[-1.65,3.25],[-1.65,6.53],[-6.22,6.53],[-6.22,.45],
      [-6.22,3.35],[-1.65,3.35],[-.46,2],[-.46,-1.25],[0,-1.25],[0,-4.33],[-2.49,-4.33]);
    let y=lower.y;
    for(const reverse of [false,true]){
      if(reverse)path.reverse();
      for(let j=1;j<path.length;j++){
        const [a,b]=path[j-1],[u,v]=path[j],n=Math.ceil(Math.hypot(u-a,v-b)/.156);
        for(let q=1;q<=n;q++){
          const U=a+(u-a)*q/n,V=b+(v-b)*q/n;
          const x=h.x+h.c*U-h.s*V,z=h.z+h.s*U+h.c*V;
          assert.equal(places.blocked(x,y,z,.319,1.72,.39),false,h.id+' segment '+j+' at '+[U,V,y]+' back='+reverse);
          const floor=places.floor(x,y,z,.29);
          assert.ok(Math.abs(floor+.046-y)<.39,h.id+' segment '+j);
          y=floor+.046
        }
      }
      assert.ok(Math.abs(y-(reverse?lower:upper).y)<.002)
    }
  }
});

test('both supplied floor plans have connected rooms, physical walls and intact landings',()=>{
  for(const h of places.homes.config.filter(h=>['xiangnian','yintai'].includes(h.id))){
    const beam=places.frontages.get(h.key).lots[0];
    const obstacles=beam.bounds.filter(o=>o.base<h.y+1.719&&o.top>h.y+.43);
    const floors=beam.bounds.filter(o=>Math.abs(o.top-h.y)<.02);
    const inBox=({x,z,w,d,t,c},u,v,r)=>{
      const a=u-x,b=v-z;
      return Math.max(0,Math.abs(a*c+b*t)-w)**2+Math.max(0,Math.abs(b*c-a*t)-d)**2<r*r
    };
    const walk=(u,v)=>floors.some(o=>inBox(o,u,v,.1))&&!obstacles.some(o=>inBox(o,u,v,.319));
    // Seed the flood at the actual elevator. Quantise only in the test,
    // checking the unmodified oriented collider for every possible step.
    const queue=[[35,38]],checked=new Set(['35,38']);
    for(let i=0;i<queue.length;i++){
      const [a,b]=queue[i];
      for(const [u,v] of [[a-1,b],[a+1,b],[a,b+1],[a,b-1]]){
        const key=u+','+v;
        if(checked.has(key))continue;
        checked.add(key);if(walk(u/10,v/10))queue.push([u,v])
      }
    }
    const samples=h.id==='yintai'?
       [['北卧',734,837],['北卫',823,672],['厨房',1032,783],['生活阳台',1097,512],
        ['储物',1234,662],['客卫',1235,857],['过道',870,1000],['北书房',626,1070],
        ['主卫',595,1401],['主卧',676,1741],['南书房',638,2096],['餐厅',1069,1309],['观景厅',982,2156]]:
       [['入户',.58,2.04],['卫生间',1.05,4.02],['厨房',3.46,3.97],['睡眠区',6.437,1.767],['东窗',8.02,2.505]];
    for(const [room,x,z] of samples){
      const [u,v]=h.id==='yintai'?[1.94-(z-384)/86,(x-910)/86]:[z-3.33,3.83-x];
      const distance=queue.reduce((r,[a,b])=>Math.min(r,Math.hypot(a/10-u,b/10-v)),Infinity);
      assert.ok(distance<.53,h.id+' '+room+' inaccessible '+distance);
    }
    assert.ok(!walk(...(h.id==='yintai'?[1.94-(1332-384)/86,(727-910)/86]:[4-3.33,3.83-2.47])));
    beam.down=true;assert.equal(places.homes.status(h.id).available,false);
    beam.down=false;assert.equal(places.homes.status(h.id).available,true)
  }
});

test('all four Tianfu Square approaches descend to the open court and return',()=>{
  const square=places.marks.find(m=>m.id===1600);
  const c=Math.cos(-.025),s=Math.sin(-.025);
  for(let d=0;d<4;d++)for(const dir of [-1,1]){
    const a=d*Math.PI/2;
    let y=.175,peak=y;
    for(let i=0;i<=194;i++){
      const r=dir>0?12.55+i*.093:30.592-i*.093;
      const u=45.6+r*Math.cos(a),v=r*Math.sin(a);
      const x=square.x+u*c-v*s,z=square.z+v*c+u*s;
      assert.equal(places.blocked(x,y,z,.319,1.71,.39),false);
      const level=places.floor(x,y,z,.29);
      assert.ok(Math.abs(y-.046-level)<.39);
      y=level+.046;peak=Math.max(peak,y)
    }
    assert.ok(peak-y>2.8&&Math.abs(y-.175)<.01)
  }
});

test('both stairways over Anshun remain clear without loaded scenery',()=>{
  const site=places.marks.find(d=>d.id===1605),a=.3078;
  for(const u of [-6.17,6.17])for(const dir of [-1,1]){
    let y=.046,peak=0;
    for(let i=0;i<990;i++){
      const v=dir*(i*.1-49.5),x=site.x+u*Math.cos(a)-v*Math.sin(a),z=site.z+v*Math.cos(a)+u*Math.sin(a);
      assert.equal(places.blocked(x,y,z,.32,1.74,.39),false);
      const top=places.floor(x,y,z,.29);
      assert.ok(Number.isFinite(top)&&top>0&&Math.abs(top+.046-y)<.39);
      peak=Math.max(peak,top);y=top+.046
    }
    assert.equal(peak,6.2)
  }
});

test('tower ray returns the first face, a unit normal and respects range',()=>{
  const d=places.marks.find(m=>m.id===1603),a=new T.Vector3(d.x,200,d.z+123),v=new T.Vector3(0,0,-1);
  assert.equal(places.ray(a,v,70),null);
  const h=places.ray(a,v,155);
  assert.ok(h&&h.d>88&&h.d<96);
  assert.ok(Math.abs(h.n.length()-1)<.0001&&h.n.z>.98);
  const roof=places.ray(new T.Vector3(d.x,511,d.z),new T.Vector3(0,-1,0),200);
  assert.equal(roof.n.y,1);
  assert.equal(places.ray(new T.Vector3(0,2,0),v,500),null)
});

test('no solid landmark blocks a motor-road centre line',()=>{
  const collisions=[];
  for(const w of CDData.roads){
    if(w.kind==='pedestrian'||w.kind==='footway'||w.kind==='cycleway')continue;
    for(let i=1;i<w.pts.length;i++){
      const [x,z,h]=w.pts[i-1],[X,Z,H]=w.pts[i],r=Math.hypot(X-x,Z-z);
      if(places.distance(x,z)>r+10)continue;
      const n=Math.ceil(r/1.5);
      for(let j=0;j<n;j++){
        const t=j/n;
        if(places.blocked(x+(X-x)*t,h+(H-h)*t+.08,z+(Z-z)*t,Math.min(1.05,w.width*.5),3.4,.32)){
          collisions.push([w.id,w.kind,w.name]);break
        }
      }
    }
  }
  assert.deepEqual(collisions,[])
});

test('the cypress garden reaches the raised forecourt from both sides',()=>{
  const p=places.marks.find(d=>d.id===1645);
  for(const x of [p.a-2,p.a+2])for(const dir of [1,-1]){
    let y=dir===1?.046:2.136;
    for(let j=0;j<=2100;j++){
      const z=p.b-(dir===1?j:2100-j)*.1;
      assert.equal(places.blocked(x,y,z,.31,1.74,.39),false);
      const h=Math.max(0,places.floor(x,y,z,.31));
      assert.ok(Math.abs(y-.046-h)<.27);
      y=h+.046
    }
    assert.ok(Math.abs(y-(dir===1?2.136:.046))<.01)
  }
});

test('southern sites and the cypress garden leave full road and bus clearance',()=>{
  const conflicts=[];
  for(const w of CDData.roads){
    if(['pedestrian','footway','cycleway'].includes(w.kind))continue;
    for(let j=1;j<w.pts.length;j++){
      const [x,z,h]=w.pts[j-1],[X,Z,H]=w.pts[j],d=Math.hypot(X-x,Z-z);
      if(Math.max(z,Z)<3530&&(Math.max(x,X)<3700||Math.min(x,X)>4750||
        Math.max(z,Z)<-1520||Math.min(z,Z)>-920))continue;
      if(places.distance(x,z)>d+42)continue;
      const n=Math.max(1,Math.ceil(d/1.1));
      for(let i=0;i<=n;i++){
        const f=i/n;
        if(places.blocked(x+f*(X-x),h+f*(H-h)+.08,z+f*(Z-z),Math.max(1.05,w.width*.5-.23),4.36,.29)){
          conflicts.push([w.id,w.name,x,z]);break
        }
      }
    }
  }
  assert.deepEqual(conflicts,[])
});
