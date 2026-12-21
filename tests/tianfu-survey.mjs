// CPU audit of the additional landmarks and streaming strips. Uses the
// game decoder, metre coordinates, destructible shells, road index, and
// geometry batches. The WebView2 pass separately checks live metro stops,
// streamed infill, physics, sightlines, HUD and the clickable atlas.
import {onlineRoads} from './chengdu-fixture.mjs';
import {sourceReader} from '../tools/sources.mjs';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const dir=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'avenue');
mkdirSync(dir,{recursive:true});
const {read}=sourceReader(new URL('../src/',import.meta.url));
const CDData=Function(read('cddata.js')+';return CDData')();
const T=Function('AbortController',readFileSync(new URL('../vendor/three.min.js',import.meta.url),'utf8')+';return T')(AbortController);
const canvas={getContext:()=>({translate(){},save(){},restore(){},scale(){},fillText(){},measureText:s=>({width:45*s.length})})};
const src=read('cdplaces.js');
const lettering=[];
function setup(before){
 const fn=Function('CDData','T','document','scene','sampleShadow','windowClock','uniforms','auditSigns',
   (before?src.replace('yield* tianfuSpine();',''):src.replace('function sign(text,x,y,z,w,h,c,ang=0){',
     'function sign(text,x,y,z,w,h,c,ang=0){auditSigns.push([model.name,text]);'))+';return CDPlaces');
 const places=fn(CDData,T,{createElement:()=>canvas},new T.Scene(),'','',{},lettering);
 places.init();
 return places
}
const places=setup(false),old=setup(true),modern=places.marks.filter(m=>m.id>=1650&&m.id<=1667);
assert.equal(modern.length,18);
const neutral=/机关|公安|消防|交警|武警|警务|政务|政府|市政|派出所|警察|党政|党委|人民法院|检察院|市局|公安局|省厅|党校|应急管理|办事处|\b(?:police|fire (?:station|brigade|department)|government|municipal|public safety|party committee|procuratorate|courthouse)\b/i;
const plaza=modern.find(m=>m.id===1658);
assert.equal(plaza.name,'华阳站西 · 檐廊广场');
assert.equal(plaza.short,'檐廊广场');
const facades=lettering.filter(([name])=>modern.some(m=>m.name===name));
assert.ok(facades.some(([,text])=>text==='湾悦城'));
assert.deepEqual(facades.filter(([name])=>name===plaza.name),[]);
assert.doesNotMatch(JSON.stringify([modern,facades]),neutral);
assert.equal(places.sites.length,old.sites.length+19);
for(const original of old.sites){
 const after=places.sites.find(p=>p.name===original.name);
 assert.ok(after,original.name);
 for(const field of ['x','z','w','d','rx','rz','angle','near','far'])assert.equal(after[field],original[field],original.name+' '+field);
 for(const field of ['base','detail'])assert.deepEqual(
   after[field]?.geometry.attributes.position.array,original[field]?.geometry.attributes.position.array,original.name+' '+field);
 const shape=p=>p.hit.map(({x,z,w,d,c,t,base,top,round})=>[x,z,w,d,c,t,base,top,round]);
 assert.deepEqual(shape(after),shape(original),original.name);
}
for(const m of old.marks)assert.deepEqual(places.marks.find(q=>q.id===m.id),m);
const oldUnits=[...old.frontages.keys()];
assert.ok(oldUnits.every(k=>places.frontages.has(k)));
const R=await onlineRoads(s=>s
  .replace('function grove(g,x,z,r,h,i,detail){','function grove(g,x,z,r,h,i,detail,oldShape=false){')
  .replace('const shoulderRing=h>r||tianfuRange','const shoulderRing=h>r||!oldShape&&tianfuRange')
  .replace('if(h<=r)g.quad(a,b,foot(b),foot(a),shadow,-20);',
    'if(h<=r&&!oldShape)g.quad(a,b,foot(b),foot(a),shadow,-20);')
  .replace('qa:{fine,',
    'qa:{CDPlaces,grove,tianfuSurvey,tianfuWalkArea,tianfuStreet,tianfuRange,tianfuX,tianfuCross,tianfuYard,chengduSouthTrack,chengduSouthPlatforms,pavement,intersectRoad,fine,'));
const {CDPlaces,tianfuSurvey,tianfuStreet,tianfuRange,tianfuX,tianfuCross,pavement,intersectRoad,
 signalStreet,signals,fine,cell,road,Batch,nearCurve,axialStops,bearing,
 tianfuYard,chengduSouthTrack,chengduSouthPlatforms}=R.qa;
CDPlaces.reserve=places.reserve;
const round=v=>Math.round(v*100)/100,{abs}=Math,issue=[];
for(const m of modern){
 assert.ok(!places.blocked(m.a,m.feet,m.b,.86,2.16,.31),m.name+' blocked');
 assert.ok(!R.water(m.a,m.b)&&!R.onRoad(m.a,m.b),m.name+' wet/paved');
 assert.ok(places.reserve(m.a,m.b),m.name+' absent from reservation');
 assert.equal(places.marks.filter(p=>p.id===m.id).length,1);
}
let profile=0,service=0,corrected=0,bridge=0,unchanged=0;
const stops=[];
// Low shrubs now touch the ground citywide. The additional shoulder ring
// belongs only along the avenue. Tree canopies and prop IDs are unchanged.
let shrubs=0,outerShrubs=0,untouched=0;
for(const z of [-12900,-10010,-6295,-4880,0,1880,4751,8650,11040,15611,16056,17390]){
 for(const dx of [-320,-258,-96,88,247,262,500]){
   const x=tianfuX(z)+dx;
   for(const [r,h] of [[2,2],[2.7,2.7],[4.1,6.42]]){
     const oldBatch=new Batch(),current=new Batch();
     R.qa.grove(oldBatch,x,z,r,h,3,true,true);
     R.qa.grove(current,x,z,r,h,3,true);
     const address=g=>g.props.map(o=>[o.k,o.uid,o.x,o.y,o.z,o.type,o.solid,o.w,o.h]);
     assert.deepEqual(address(current),address(oldBatch));
     if(h<=r){
       assert.ok(current.xyz.filter((v,n)=>n%3===1&&v<=.02).length>=10,JSON.stringify({x,z,dx,r,h}));
       assert.ok(oldBatch.xyz.filter((v,n)=>n%3===1).every(y=>y>.65));
       const onAxis=tianfuRange(z-r)&&tianfuRange(z+r)&&Math.abs(dx)+r<=260;
       assert.equal(current.index.length-oldBatch.index.length,onAxis?45:15);
       if(onAxis)shrubs++;else outerShrubs++;
     }else{
       assert.deepEqual(current.xyz,oldBatch.xyz);
       assert.deepEqual(current.attr,oldBatch.attr);
       assert.deepEqual(current.index,oldBatch.index);
       untouched++
     }
   }
 }
}
const gantries=[];
const plates=R.segments.filter(s=>s.sign&&s.z>=-12760&&s.z<=16056&&abs(s.x-tianfuX(s.z))<=260)
  .map(s=>[s.sign.title,s.sign.chip,s.sign.turn]);
assert.doesNotMatch(JSON.stringify([axialStops,plates]),neutral);
for(const s of R.axes){
 if(!s.sign?.axis||s.z< -12760||s.z>16056)continue;
 const target=axialStops.find(q=>q[1]===s.sign.title);
 assert.ok(target&&s.sign.chip===bearing(s.co,s.si)&&(target[0]-s.z)*s.si>145);
 gantries.push([s.r.id,round(s.z),s.sign.chip,s.sign.title,target[0]])
}
assert.ok(gantries.some(g=>g[2]==='北'&&g[3]==='兴隆湖'));
assert.ok(gantries.some(g=>g[2]==='南'&&g[3]==='兴隆湖'));
assert.ok(plates.length>=gantries.length);
for(const s of R.segments){
 const r=s.r;
 if(tianfuCross(s)){
   assert.ok(!s.y&&!s.dy&&!s.r.link&&s.k===1&&s.r.name==='天府大道南段'&&
     Math.abs(s.x-tianfuX(s.z))<80&&s.z>1800&&s.z<5550&&
     Math.min(s.a[1],s.b[1])<5350&&Math.max(s.a[1],s.b[1])>1880);
 }else{
   const before=s.k>=2&&s.k<=3&&!s.r.link&&s.r.lanes>=2&&s.half>3.6&&s.len>15&&
     !s.inside&&!s.y&&!s.dy&&Math.max(abs(s.co),abs(s.si))>.85;
   assert.equal(signalStreet(s),before);
 }
 if(s.k<0||r.link||!r.oneway)continue;
 if(r.id===15908||r.id===17000){assert.equal(r.lanes,4);corrected++}
 if(tianfuCross(s)&&signalStreet(s)){
   assert.ok(s.y===0&&s.dy===0);
   for(const l of signals(s))stops.push([r.id,round(s.a[1]+s.si*l.u),round(s.a[1]+s.si*l.stop)])
 }
 if(r.id>=40000&&/^天府大道(?:南[一二]?段|辅道)$/.test(r.name)){
   const local=r.name.endsWith('辅道'),tuned=r.pts.every(p=>p[1]>=3240&&p[1]<=16060);
   if(tuned){
     if(local)service++;else profile++;
     assert.equal(s.half,local?3.5:8);
   }else{
     unchanged++;
     assert.equal(s.half,local?3.95:7.6);
   }
 }
 if(r.id!==15676&&r.id!==15681)continue;
 // Both outer shoulders, every metre, plus rolling clearance. Include
 // the raised cable anchors on either side of the original bridge.
 for(let u=0;u<s.len;u++){
   const z=s.a[1]+s.si*u;
   if(z< -7447||z> -7200)continue;
   const x=s.a[0]+s.co*u,y=s.y+s.dy*u/s.len;
   for(const d of [-6.49,-2,2,6.49]){
     assert.ok(!places.blocked(x-s.si*d,y,z+s.co*d,1.17,4.62,.32),'bridge '+[x,z,d]);
     bridge++
   }
 }
}
assert.ok(profile>500&&service>400&&corrected===27&&bridge>1850&&unchanged>0);
assert.equal(stops.length,12);
const yard={tracks:chengduSouthTrack.length,platforms:chengduSouthPlatforms.length,near:0,mid:0,checks:0};
assert.equal(yard.platforms,5);assert.equal(yard.tracks,16);
for(const i of [-3,-2]){
 const t=R.tiles.get(R.id(i,-17)),a=new Batch(),b=new Batch();
 assert.ok(t);
 tianfuYard(a,t,3);tianfuYard(b,t,2);
 yard.near+=a.index.length/3;yard.mid+=b.index.length/3;
 assert.ok(a.index.length>b.index.length&&a.xyz.every(Number.isFinite)&&a.attr.every(Number.isFinite));
 for(let n=0;n<a.xyz.length;n+=3){
   const x=a.xyz[n],y=a.xyz[n+1],z=a.xyz[n+2];
   assert.ok(y>=0&&y<8.01&&x>=-1221&&x<=-475&&z>=-7360&&z<=-7224);
   if(y>.04&&x> -807&&x< -747)throw Error('mast or track over pier');
   // Actual asphalt, free ground and walkable station entrance.
   if(R.onRoad(x,z,0)||R.water(x,z)||places.blocked(x,0,z,.09,2.1,.31))
     throw Error('railway conflict at '+[x,y,z]);
   yard.checks++
 }
}
const detailStats=[],placed=[],keys=new Set(),ids=props=>props.map(o=>o.k+'#'+o.uid),walks=[];
let hedge=0,trees=0,near=0,mid=0,flowers=0,green=0,painted=0,sides=0;
for(let j=-29;j<=35;j++){
 const list=tianfuSurvey(j);
 for(const p of list){
   assert.ok(R.tiles.has(R.id(Math.floor(p.x/448),j)),JSON.stringify(p));
   assert.ok(tianfuRange(p.z));
   if(p.walk){
     walks.push(p.z);
     assert.equal(list.filter(o=>o.z===p.z).length,1);
     assert.equal(p.lanes.length,4);
     const {tianfuWalkArea:clear}=R.qa;
     for(const lane of p.lanes){
       assert.ok(lane.r-lane.l>=6.9&&lane.h===0);
       for(const x of [lane.l-.5,lane.r+.5]){
         for(const v of [-3,0,3])assert.ok(clear(x,p.z+v));
         for(const v of [-8,-3.5,3.5,8])assert.ok(!clear(x,p.z+v))
       }
     }
     assert.ok(!clear(p.x+82,p.z)&&!clear(p.x-82,p.z));
   }
   if(p.i===1){if(p.line)painted+=8;else green+=8}
   else if(p.i<3)sides+=8;
   if(p.i>2||p.line)continue;
   // Check the entire planted footprint against the actual mitered
   // pavement polygons, including the grade change at the end of a ramp.
   const {x,z,dx,a,b}=p;
   const slab=[[x-dx-a,.056,z-4,0,0],[x+dx-b,.056,z+4,0,1],
     [x+dx+b,.056,z+4,1,1],[x-dx+a,.056,z-4,1,0]];
   for(const s of fine.get(cell(x,z)).ways){
     if(Math.min(s.y,s.y+s.dy)>.2||Math.max(s.y,s.y+s.dy)<-.3)continue;
     for(const face of pavement(s)){
       const overlap=intersectRoad(slab,face,s.dy,null,.25);
       if(!overlap)continue;
       const area=abs(overlap.reduce((n,v,k)=>{
         const w=overlap[(k+1)%overlap.length];
         return n+v[0]*w[2]-v[2]*w[0]
       },0))*.5;
       if(area>.002)issue.push(['island',s.r.id,x,z,area])
     }
   }
 }
}
for(const t of R.tiles.values()){
 if(t.z< -13000||t.z>16300||abs(t.x-tianfuX(t.z))>293&&!(t.j===-17&&t.i===-3)||t.z> -4650&&t.z<1650)continue;
 const g=new Batch(),m=new Batch();
 for(const s of t.lines)if(/^(?:天府大道|人民南路)/.test(s.r.name))road(g,s,3);
 const fixtures=(g.props||[]).slice();
 flowers+=fixtures.filter(p=>p.roadPiece==='lamp'&&p.length>90).length;
 const start=performance.now(),first=fixtures.length,base=g.index.length;
 tianfuStreet(g,t,3);
 const elapsed=performance.now()-start;
 tianfuStreet(m,t,2);
 const added=(g.props||[]).slice(first);
 assert.deepEqual(ids(added),ids(m.props||[]),'LOD pop '+[t.i,t.j]);
 assert.ok(g.xyz.every(Number.isFinite)&&g.attr.every(Number.isFinite)&&m.xyz.every(Number.isFinite));
 const tris=(g.index.length-base)/3;
 near+=tris;mid+=m.index.length/3;
 detailStats.push([t.i,t.j,tris,added.length,round(elapsed)]);
 for(const o of added){
   const k=o.k+'#'+o.uid,x=o.x,z=o.z;
   assert.ok(!R.qa.tianfuWalkArea(x,z),'blocked station refuge '+[x,z]);
   if(keys.has(k))issue.push(['duplicate',x,z]);keys.add(k);
   const q=fine.get(cell(x,z));
   if(o.type==='hedge'){
     assert.equal(o.solid,false);hedge++
   }else{
     assert.equal(o.type,'tree');trees++;
     if(q.ways.some(s=>nearCurve(s,x,z,2.1))||R.water(x,z)||places.reserve(x,z,2.6))issue.push(['tree',x,z]);
     if(fixtures.some(p=>abs(p.x-x)<.85&&abs(p.z-z)<.85))issue.push(['fixture',x,z])
   }
   placed.push([round(x),round(z),o.type,k])
 }
}
assert.deepEqual(walks,[2524,4004,5076]);
const summary={originalSites:old.sites.length,originalUnits:oldUnits.length,addedMarks:modern.length,
 walkways:walks.length,facadeTexts:facades.length,checkedPlates:plates.length,
 newUnits:places.frontages.size-oldUnits.length,profile,service,corrected,unchanged,bridge,signals:stops.length,
 centralMetres:green,sideMetres:sides,paintedMetres:painted,hedge,trees,flowers,
 triangles:{near,mid},tiles:detailStats.length,issues:issue.length,yard,shrubs,outerShrubs,untouched,
 gantries:{north:gantries.filter(g=>g[2]==='北').length,south:gantries.filter(g=>g[2]==='南').length}};
writeFileSync(join(dir,'survey.json'),JSON.stringify({summary,detailStats,placed,issue,stops,gantries,plates,facades,walks}));
console.log(summary);
assert.deepEqual(issue.slice(0,8),[]);
assert.ok(hedge>2600&&trees>3000&&flowers>500&&green>9200&&sides>17000&&mid<near);
