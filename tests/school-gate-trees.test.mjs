import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';

// Only build the school sites. Use the shipped batching, prop registry,
// contact cells and protection rules, without creating a WebGL renderer.
const root=new URL('../',import.meta.url),{read}=sourceReader(new URL('src/',root));
const T=runInNewContext(readFileSync(new URL('vendor/three.min.js',root),'utf8')+';T',{AbortController,console});
const CDData=runInNewContext(read('cddata.js')+';CDData',{Blob,Response,atob,DecompressionStream,TextDecoder});
const document={createElement:()=>({getContext:()=>({
  translate(){},save(){},restore(){},scale(){},fillText(){},measureText(t){return {width:t.length*45}}
})})};
const map=read('cdplaces.js'),start=map.indexOf('for(const create of [centralSquare'),end=map.indexOf('sealSite();scratch.length=0;',start);
assert(start>0&&end>start);
const core=read('core.js');
const {P,CityProps,V,S}=runInNewContext([
  core.slice(core.indexOf('const $='),core.indexOf('const StreetStart=')),
  'let shadowDirty=false,reflectDirty=false;const mapPart=()=>{},RubbleNet={propBroken:()=>false};',
  readFileSync(new URL('src/chengdu-map/props.js',root),'utf8'),read('schoolSafety.js'),
  map.slice(0,start)+'yield* Avenue.schools.sections();'+map.slice(end),
  ';({P:CDPlaces,CityProps,V,S:SchoolSafety})'
].join('\n'),{T,CDData,scene:new T.Scene(),document,uniforms:{},sampleShadow:'',windowClock:'',terrainSolid:{},inGameTime:()=>12});
P.init();
const site=P.sites.find(s=>s.avenue===69),mesh=site.base,props=mesh.cityProps;
const point=(x,z,y=0)=>V(site.x+site.c*x-site.t*z,y,site.z+site.t*x+site.c*z);
const local=p=>V((p.x-site.x)*site.c+(p.z-site.z)*site.t,p.y,(p.z-site.z)*site.c-(p.x-site.x)*site.t);
const trees=[CityProps.find('v-140.-1019',6304030),CityProps.find('v-139.-1019',6301540)];
const span=o=>o.indices.array.slice(o.first,o.first+o.length);
const vertices=o=>Array.from(span(o),i=>local(V().fromBufferAttribute(mesh.geometry.attributes.position,i)));
const locations=[35.19,47.41];

test('both old gate trees have independent, reversible spans and school protection',()=>{
  const stone=CityProps.find('v-138.-1021',174085865),inside=CityProps.find('v-138.-1021',6299736);
  assert.equal(stone.type,'pillar');
  assert.equal(inside.type,'tree');
  assert(local(inside).distanceTo(V(41.83,inside.y,70.59))<.001);
  const inner=span(inside),inscription=span(stone);
  for(const i of [0,1]){
    const o=trees[i],other=trees[1-i],before=span(o),neighbour=span(other);
    assert(o&&o.roadPiece==='tree'&&o.solid&&props.includes(o));
    assert(local(o).distanceTo(V(locations[i],o.y,97.29))<.001);
    assert.equal(o.w,1.02);
    assert(Math.abs(o.h-2.48264)<.0001);
    assert(S.inside(o.x,o.z)&&S.protectedTarget(o)&&S.protectedTarget(o.k+'#'+o.uid));
    assert(S.active());
    CityProps.hide(o);
    assert(!S.tick()&&o.dead&&!other.dead);
    assert.equal(new Set(span(o)).size,1);
    assert.deepEqual(span(other),neighbour);
    assert.deepEqual(span(stone),inscription);
    assert.deepEqual(span(inside),inner);
    CityProps.hide(o,false);
    assert.deepEqual(span(o),before);
    assert(!S.active());
    S.advanceDay();assert(S.active())
  }
  const outside=props.filter(o=>o.type==='tree'&&!S.inside(o.x,o.z));
  assert(outside.length&&outside.every(o=>!S.protectedTarget(o)))
});

test('stone seating rims block at grade, support a landing, and leave both stair approaches and the ramp open',()=>{
  for(const x of locations){
    const p=point(x,98.35);
    assert(!S.inside(p.x,p.z));
    const bed=site.hit.find(b=>b.x===x&&b.z===97.15);
    assert(bed&&S.protectedTarget(bed)&&!bed.accessory&&!bed.parcel);
    for(const side of [-1,1]){
      const q=point(x+side*1.27,97.15,.055);
      assert(P.blocked(q.x,q.y,q.z,.21,1.72,.39));
      assert(Math.abs(P.floor(q.x,.61,q.z,.16)-.54)<.001);
      assert(!P.blocked(q.x,.55,q.z,.16,1.72,.39));
      const hit=P.ray(point(x+side*1.27,98.27,.34),V(site.t,0,-site.c),.54);
      // Static stone is returned as a generic landmark by the ray API.
      assert(hit?.o.landmark&&Math.abs(hit.d-.12)<.001)
    }
  }
  for(const side of [-1,0,1]){
    let y=.046;
    for(let j=0;j<=60;j++){
      const p=point(41.3+side*4.18,97.64-j*.1,y);
      const floor=Math.max(0,P.floor(p.x,p.y,p.z,.29));
      assert(!P.blocked(p.x,p.y,p.z,.34,1.8,.37));
      assert(Math.abs(y-floor)<.39);
      y=floor+.046
    }
    assert(y>1)
  }
});

// The broad-phase proxy for foliage is intentionally conservative. Test the
// double-sided, indexed triangles that a camera actually sees.
function occluded(list,from,to){
  const a=V(...from),ray=V(...to).sub(a),u=V(),v=V(),n=V(),q=V();
  for(let j=0;j<list.length;j+=3){
    const p=list[j];
    u.subVectors(list[j+1],p);v.subVectors(list[j+2],p);
    n.crossVectors(ray,v);
    const det=u.dot(n);
    if(Math.abs(det)<1e-9)continue;
    q.subVectors(a,p);
    const s=q.dot(n)/det;
    if(s<0||s>1)continue;
    n.crossVectors(q,u);
    const t=ray.dot(n)/det;
    if(t<0||s+t>1)continue;
    const d=v.dot(n)/det;
    if(d>0&&d<1)return true
  }
  return false
}

test('layered evergreen crowns clear motorists, the plaque, visitor, and seven gate camera targets',()=>{
  const views=[
    [[41.3,1.86,100.44],[41.3,4.48,88.81]],[[49.4,1.58,101.38],[41,5.34,91.41]],
    [[41.3,2.01,104.76],[41.3,4.51,88.84]],[[32.5,4.39,105.29],[41.2,4.25,88.55]],
    [[41.3,5.06,104.5],[41.3,5.43,89.08]],[[73.8,2.04,105.25],[42,4.25,97.5]],
    [[39.9,2.32,94.11],[41.2,4.12,89.44]]
  ];
  for(const o of trees){
    const list=vertices(o),ink=mesh.geometry.attributes.ink,ix=span(o);
    assert(list.length/3<1250);
    assert(list.every(p=>Number.isFinite(p.x+p.y+p.z)&&(p.z<98.35||p.y>4.1)));
    const leaf=list.filter((_,i)=>ink.getW(ix[i])===10);
    const x=leaf.map(p=>p.x),y=leaf.map(p=>p.y);
    assert(Math.max(...x)-Math.min(...x)>6.8);
    assert(Math.min(...y)>2&&Math.min(...y)<2.85&&Math.max(...y)>5.5&&Math.max(...y)<6.6);
    for(const [a,b] of views)assert(!occluded(list,a,b),'camera '+a.join(','));
    for(const a of [[41.3,1.72,98.28],[41.3,2.01,104.76],[41.3,1.72,110.79]]){
      for(const u of [39.36,41.3,43.24])for(const h of [4.8,5.58,6.3])
        assert(!occluded(list,a,[u,h,89.76]),'plaque');
      for(const h of [1.12,1.72,2.21])assert(!occluded(list,a,[38.1,h,92.52]),'visitor')
    }
  }
});
