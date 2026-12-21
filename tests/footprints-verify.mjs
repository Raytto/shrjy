// CPU checks on the data shipped with the game; no source downloads needed.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {onlineRoads,report} from './chengdu-fixture.mjs';
import {survey,tiles,models} from '../tools/chengdu/footprints_extract.mjs';
import lookup from '../hosting/online/rubble-footprints.mjs';

const stats={tiles:0,total:0,polygons:0,courts:0,triangles:0,vertices:0,levels:[0,0,0,0],
  model:{},origin:[0,0,0],maxHeight:0,crossTile:0,probes:0,damage:0};
const ids=new Set(),choices=[],sampled=new Set();
const moved=new Map();
const V=(x,y,z)=>({x,y,z,
  clone(){return V(this.x,this.y,this.z)},
  multiplyScalar(f){this.x*=f;this.y*=f;this.z*=f;return this},
  addScaledVector(v,f){this.x+=v.x*f;this.y+=v.y*f;this.z+=v.z*f;return this}
});
const sign=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function pick(kind,b,loop=b.outline()[0]){
  if(sampled.has(kind))return;
  for(let k=0;k<loop.length;k++){
    const a=loop[k],q=loop[(k+1)%loop.length];
    const dx=q[0]-a[0],dz=q[1]-a[1],length=Math.hypot(dx,dz);
    if(length<1)continue;
    const nx=dz/length,nz=-dx/length,x=(q[0]+a[0])/2,z=(q[1]+a[1])/2;
    if(b.distance(x-.3*nx,z-.3*nz)>0||b.distance(x+.55*nx,z+.55*nz)<.49)continue;
    if(kind.startsWith('seam')&&Math.floor((x-.3*nx)/448)===Math.floor(b.x/448)&&
       Math.floor((z-.3*nz)/448)===Math.floor(b.z/448))continue;
    const item={kind,key:b.key,x,z,nx,nz,cx:b.x,cz:b.z,h:b.h};
    choices.push(item);sampled.add(kind);return
  }
}
for(const row of tiles){
  const [i,j,,near,n]=row;
  if(!n)continue;
  stats.tiles++;
  let count=0;
  survey.decode(row,b=>{
    count++;stats.total++;stats.levels[b.source]++;
    assert(b.origin>=0&&b.origin<=2);
    stats.origin[b.origin]++;
    if(b.origin){
      assert(b.model&&b.source===3);
      pick('supplement-'+b.origin,b);
      if(b.rings&&b.wallCount>8)pick('complex-'+b.origin,b)
    }
    if(b.model){
      const name=models[b.model-1];
      assert(name&&b.source>1);
      stats.model[name]=(stats.model[name]||0)+1
    }
    stats.maxHeight=Math.max(stats.maxHeight,b.h);
    assert(!ids.has(b.key),b.key);ids.add(b.key);
    assert(b.h>=2&&b.h<=600&&b.levels>0&&b.w>0&&b.d>0,b.key);
    assert.equal(Math.floor(b.x/448),i);assert.equal(Math.floor(b.z/448),j);
    const current=lookup(b.key),source=Array.from(survey.anchor(b));
    if(current&&(current[0]!==source[0]||current[1]!==source[1]))moved.set(b.key,source);
    else assert.deepEqual(current,source,b.key);
    if(b.h>160)pick('skyscraper',b);
    pick('style-'+b.variant,b);
    if(b.rings){
      stats.polygons++;
      pick('concave',b);
      if(b.rings.length>1){stats.courts++;pick('court',b,b.rings[1])}
      let area=0,roof=0,edges=0;
      for(const q of b.rings){
        for(let k=0;k<q.length;k++){
          const a=q[k],p=q[(k+1)%q.length];
          assert(a[0]!==p[0]||a[1]!==p[1],b.key);
          area+=a[0]*p[1]-a[1]*p[0];
          edges++;stats.vertices++
        }
      }
      assert.equal(b.wallCount,edges);
      survey.roof(b,(a,c,d)=>{
        const v=sign(a,c,d);
        assert(v<0,b.key);roof-=v;stats.triangles++;
        assert.equal(b.distance((a[0]+c[0]+d[0])/3,(a[1]+c[1]+d[1])/3),0,b.key)
      });
      assert.equal(roof,area,b.key)
    }else{
      stats.triangles+=2;stats.vertices+=4;
      pick('rotated',b)
    }
    if(b.outline()[0].some(([x,z])=>Math.floor(x/448)!==i||Math.floor(z/448)!==j)){
      stats.crossTile++;
      pick('seam-'+(b.rings?'rings':'rectangle'),b)
    }
  });
  assert.equal(count,n)
}
assert(stats.total>200000&&stats.polygons>36000&&stats.courts>200);
assert(stats.levels[0]>400&&stats.levels[1]>3000&&stats.maxHeight>160);
assert(sampled.has('court')&&sampled.has('seam-rings')&&sampled.has('seam-rectangle'));
for(const invalid of ['l-33.-407','a1','l-0.0.00','l0.-01.0z','l999.999.xx','l1.0.OO',{},undefined]){
  assert.equal(lookup(invalid),null)
}

const game=await onlineRoads(src=>String.raw`
 const V=${V.toString()};
 class Path2D{
    constructor(){this.total=0;this.rings=0}
    moveTo(){this.total++}
    lineTo(){this.total++}
    closePath(){this.rings++}
 }
`+src.replace('qa:{fine,cell,','qa:{Survey,OldHomes,OldShops,WalkUpPlan,lots,freeLots,ensureLots,forest,blocks,lotRay,footprintCenter,traceLot,fine,cell,'));
const {qa}=game;
const tileAt=(x,z)=>game.tiles.get(game.id(Math.floor(x/448),Math.floor(z/448)));
// Compare the server's 16 moved anchors against the actual client tile.
// Their source rows and damage keys remain stable in the survey archive.
assert.equal(moved.size,16);
for(const tile of game.tiles.values())if(tile.footprints?.moved){
  qa.Survey.decode(tile.footprints,b=>{
    const source=moved.get(b.key),anchor=qa.Survey.anchor(b);
    assert.ok(source&&b.relocated,b.key);
    assert.deepEqual(source,qa.Survey.anchor({...b,...b.relocated}),b.key);
    assert.equal(tileAt(b.x,b.z),tile);
    assert.deepEqual(lookup(b.key),anchor,b.key);
    assert.deepEqual(qa.footprintCenter(b.key),anchor,b.key);
    moved.delete(b.key)
  })
}
assert.equal(moved.size,0,'unresolved relocated survey anchor');

const load=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const T=Function(load('vendor/three.min.js')+'\nreturn T')();
const damage=Function('T','CDRoads',String.raw`
 const {floor,ceil,round,min,max,hypot,sin,cos,sqrt,abs,atan2,PI}=Math,TAU=2*PI,HPI=PI/2;
 const clamp=(x,l=0,h=1)=>max(l,min(h,x));
 const sceneDamage={lotLimit:18},camera={position:{}},budget={tier:3,liveDistance:160};
 let shadowDirty=false,reflectDirty=false,clock=3;
 ${load('src/online/rubble-shear.js')}
 ${load('src/online/rubble-lots.js').replace('return {hit,blast,','return {plot,encode,point,deposits,reshape,hit,blast,')}
 return {Lots,Shear,camera}
`)(T,game);
function checkDamage(owner,b,g,only){
  const {Lots,Shear,camera}=damage;
  const j={k:b.key,lot:{chips:0}};
  [j.ix,j.iz]=b.key.slice(1).split('.').map(Number);
  assert.equal(Lots.plot(j,owner),b);
  assert.equal(Lots.plot({...j,k:'l'+j.ix+'.'+j.iz},owner),undefined,
    'a legacy 32 m address must not resolve to a new building');
  const [p,q]=b.outline()[0];
  const wall=Lots.encode(b,{x:(p[0]+q[0])/2,y:b.h*.62,z:(p[1]+q[1])/2});
  const roof=Lots.encode(b,{x:p[0],y:b.h,z:p[1]});
  assert(wall>=0&&wall<4096&&roof>=4096&&roof<5120);
  const hit=Lots.point(b,wall);
  assert(b.distance(hit.x,hit.z)<.05&&hit.side===1);
  assert.equal(Lots.point(b,roof).side,4);
  const loads=Lots.deposits(j,b).flat();
  assert(loads.length>0&&loads.length<=360);
  assert(Math.abs(loads.reduce((sum,row)=>sum+row[2],0)-b.area*Shear.thickness)<1e-6);
  for(const [x,z] of loads){
    assert(!game.onRoad(x,z,0));
    assert(b.distance(x,z)<1e-6)
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(g.xyz),3));
  geometry.setAttribute('profile',new T.BufferAttribute(new Float32Array(g.attr),4));
  const pos=geometry.attributes.position.array,saved=pos.slice();
  const tile={mesh:new T.Mesh(geometry)},state={};
  camera.position.x=b.x;camera.position.z=b.z;
  assert(Shear.update(state,tile,b,.2));
  const sheets=Shear.stats().sheets;
  assert(sheets>=b.wallCount&&sheets<=1280);
  Lots.reshape(geometry,b,b,.2,true);
  assert.equal(pos[b.begin+1],Math.fround(-.29));
  assert.deepEqual(pos.subarray(0,b.begin),saved.subarray(0,b.begin));
  assert.deepEqual(pos.subarray(b.end),saved.subarray(b.end));
  Lots.reshape(geometry,b,b,0,false);
  assert.deepEqual(pos,saved);
  Shear.release(state);
  assert.equal(Shear.stats().sheets,0);
  geometry.dispose();tile.mesh.material.dispose();
  stats.damage++
}

const filled=[];
const draw={save(){},restore(){},setLineDash(){},stroke(){},fill(path){filled.push(path)}};
const away=choices.find(q=>q.kind==='court');
const prior=qa.blocks.size;
game.drawMap(draw,away.x,away.z,1.05,510,280);
assert(filled.length>0&&filled.some(path=>path.rings&&path.total>path.rings*3));
assert.equal(qa.blocks.size,prior,'remote map must not pin meshes');
for(const s of choices){
  // A collision query can precede any display frame or terrain stream.
  const {key,nx,nz,h}=s,x=s.x-.3*nx,z=s.z-.3*nz;
  const outerX=s.x+.55*nx,outerZ=s.z+.55*nz;
  assert.deepEqual(qa.footprintCenter(key),lookup(key));
  const blocked=game.blocked(x,0,z,.013,1.6,.14);
  const owner=tileAt(s.cx,s.cz),tile=tileAt(x,z);
  const b=owner.lots.find(q=>q.key===key);
  assert(b&&owner.built,key);
  if(s.kind.startsWith('seam'))assert.notEqual(owner,tile);
  const only={lots:[b]};
  // The room generator may put an entrance at this wall's midpoint.
  // Demand the full solid footprint for reservations, then check the
  // actual walking cylinder against the independently generated doorway.
  assert(game.lotHit(only,x,0,z,.013,1.6,.14,true),key);
  const open=(X,Z,r)=>qa.OldShops.clear(b,X,0,Z,r,1.6)||qa.WalkUpPlan.clear(b,X,0,Z,r,1.6,.14);
  assert.equal(blocked,!open(x,z,.013),key);
  const q=qa.fine.get(qa.cell(x,z));
  assert(q.lots.includes(b));
  assert(game.lotHit(only,x,h-.17,z,.013,1.6,0));
  assert(!game.lotHit(only,x,h,z,.11,1.6,.1));
  assert(!game.lotHit(only,outerX,0,outerZ,.18,1.6,.1));
  assert(game.lotHit(only,outerX,0,outerZ,.62,1.6,.1,true));
  assert.equal(game.lotHit(only,outerX,0,outerZ,.62,1.6,.1),!open(outerX,outerZ,.62),key);
  assert.equal(game.lotFloor(x,h+.18,z,.01),h,key);
  const ray=qa.lotRay(b,V(outerX,h*.5,outerZ),V(-nx,0,-nz),2);
  assert(ray&&Math.abs(ray.d-.55)<.000001&&ray.n.x*nx+ray.n.z*nz>.9999,key);
  const down=qa.lotRay(b,V(x,h+1,z),V(0,-1,0),2);
  assert(down&&down.d===1&&down.n.y===1,key);
  assert.equal(qa.lotRay(b,V(outerX,h+1,outerZ),V(0,-1,0),2),null);
  const g=new qa.Batch();
  qa.forest(g,owner,3);
  assert(g.xyz.every(Number.isFinite)&&g.attr.every(Number.isFinite));
  assert(b.begin<b.end&&b.end<=g.xyz.length);
  const style=b.look-(qa.OldHomes.select(b)?20:0);
  assert([style,style-10].includes(Math.round(g.attr[b.begin/3*4+3])));
  assert.equal(g.attr[b.begin/3*4+9],b.levels);
  assert(g.index.every(v=>v>=0&&v*3<g.xyz.length));
  checkDamage(owner,b,g);
  b.down=true;
  assert(!game.lotHit(only,x,0,z,.13,1.6,0));
  assert(game.lotHit(only,x,0,z,.13,1.6,0,true));
  assert.equal(qa.lotRay(b,V(outerX,h*.5,outerZ),V(-nx,0,-nz),2),null);
  b.down=false;
  qa.freeLots(owner);
  assert(!q.lots.includes(b));
  qa.ensureLots(x,z);
  assert.notEqual(owner.lots.find(v=>v.key===key),b);
  assert.equal(q.lots.filter(v=>v.key===key).length,1);
  stats.probes++;
}
for(const t of qa.blocks)qa.freeLots(t);
assert.equal(qa.blocks.size,0);
for(const q of qa.fine.values())assert.equal(q.lots.length,0);
console.log(JSON.stringify(stats));
report('footprints-geometry',{stats,choices})
