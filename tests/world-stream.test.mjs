import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=name=>readFileSync(new URL('../src/'+name,import.meta.url),'utf8');

function town(){
 let n=0,clock=0;
 const id=(i,j)=>i*2048+j,tiles=new Map(),committed=[],retired=[],damage=new Set();
 function add(i,j){
   const t={i,j,x:i*448+224,z:j*448+224,key:id(i,j),lines:Array.from({length:38},()=>({})),
     level:0,built:false,lots:[],mesh:null};
   tiles.set(t.key,t);return t
 }
 const hit=add(0,0),north=add(0,-1),west=add(-1,0),side=add(-1,-1);
 // All four far jobs must still be pending when the four near ones commit.
 for(const i of [2,3,4,5,33])add(i,0);
 function lots(t){
   if(t.built)return;
   t.built=true;
   t.lots=Array.from({length:48},(_,i)=>({i,begin:i,end:i+1,walkWall:i+3}))
 }
 const grid={min:Math.min,max:Math.max,ceil:Math.ceil,floor:Math.floor,abs:Math.abs,hypot:Math.hypot,
   tileSpan:448,id,tiles,blocks:new Set(),ready:true,shadowDirty:false,budget:{tier:4},isTouch:false,
   performance:{now:()=>++clock},signalClock:{},cityPhase:()=>0,
   ShopTrim:{retire(){},update(){}},WalkUps:{retire(){},update(){}},Vista:{invalidate(){},update(){}},
   earth:{refresh(){}},lightsDirty:false,
   Batch:class{
     finish(){return {n:++n,geometry:{dispose(){}}}}
   },
   lots,ensureOwners(){},freeLots(){},road(){},groundWalk(){},tianfuStreet(){},gardensAt(){},station(){},
   forest(g,{lots}){for(const b of lots){b.begin+=100;b.end+=200;b.walkWall+=400}},
   *trees(){yield;yield},
   apertures(){},scene:{add(){},remove(){}},
   CityProps:{mount(){},retire(m){retired.push(m.n)}},
   RubbleNet:{stream(t){committed.push(t.key);t.mesh.damaged=damage.has(t.key)}}};
 const r=vm.runInNewContext(source('chengdu-map/stream.js')+
    '\n;({plan,pump,update,contactDue,pending:()=>queue.length,priority:()=>priority})',grid);
 return {r,hit,north,west,side,tiles,id,committed,retired,damage,clock:()=>clock}
}

test('contacts at a tile corner precede scenery; a short budget leaves work queued',()=>{
 const {r,hit,north,west,side,committed,clock}=town();
 assert.equal(r.plan(4,3,1),4);
 assert(r.contactDue(4,3));assert(!r.contactDue(900,-26));
 r.pump(clock()+2,true);
 assert.equal(committed.length,0);assert.equal(r.priority(),4);
 for(let i=0;i<90&&r.priority();i++)r.pump(clock()+3,true);
 assert.equal(r.priority(),0);assert.equal(r.pending(),4);
 assert(!r.contactDue(4,3));
 assert.deepEqual(committed,[hit.key,north.key,west.key,side.key]);
 r.pump(Infinity);
 assert.equal(r.pending(),0);assert.equal(committed.length,8)
});

test('a streamed replacement cannot leak its wall ranges or omit a late damage packet',()=>{
 const {r,hit,retired,damage,clock}=town();
 r.update(1120,224,0);r.pump(Infinity);
 assert.equal(hit.level,2);
 const original=hit.mesh,ranges=hit.lots.map(o=>[o.begin,o.end,o.walkWall]);
 r.plan(224,224,0);
 for(let i=0;i<9;i++){
   r.pump(clock()+2,true);
   assert.equal(hit.mesh,original);assert(!retired.includes(original.n));
   assert.deepEqual(hit.lots.map(o=>[o.begin,o.end,o.walkWall]),ranges)
 }
 damage.add(hit.key);
 r.pump(Infinity,true);assert.equal(hit.level,3);
 assert.notEqual(hit.mesh,original);assert.equal(hit.mesh.damaged,true);
 assert.equal(retired.filter(x=>x===original.n).length,1);
 assert.deepEqual(hit.lots.map(o=>[o.begin,o.end,o.walkWall]),ranges.map(([x,y,w])=>[x+100,y+200,w+400]))
});

test('changing destination abandons only staged geometry; it cannot overwrite the new area',()=>{
 const {r,hit,id,clock,committed}=town();
 r.plan(224,224,0);r.pump(clock()+8,true);
 assert.equal(hit.mesh,null);
 assert.equal(r.plan(33*448+224,224,0),1);
 r.pump(Infinity);assert.deepEqual(committed,[id(33,0)]);
 r.plan(224,224,0);r.pump(Infinity,true);
 assert.equal(hit.level,3);assert.equal(hit.lots[0].begin,100);
 assert.equal(committed.filter(s=>s===hit.key).length,1)
});

test('ridge fallback matches transferable arrays including normals and forest ranges',()=>{
 const ridge=vm.runInNewContext(source('city/mountain/ridge-data.js')+'\nridgeData');
 const dimensions={horizonWest:-17200,horizonEast:37800,horizonTop:-30500,north:-4880,seaStart:18880};
 const r=ridge(dimensions),expected=[[41784,81004,34691],[41784,81004,13730],[58695,115456,0]];
 for(let i=0;i<3;i++){
   const g=r.collect(i);let n=0,q;
   do{q=g.next();n++}while(!q.done);
   assert(n>=100);
   const o=q.value,[points,faces,trees]=expected[i];
   assert.equal(o.position.length,points*3);assert.equal(o.index.length,faces*3);
   assert.equal(o.normal.length,points*3);
   for(let j=0;j<o.normal.length;j+=126){
     const len=Math.hypot(...o.normal.subarray(j,j+3));
     assert(Number.isFinite(len)&&Math.abs(len-1)<1e-5)
   }
   if(trees){
     assert.equal(o.trees.length,30*trees);assert.equal(o.fronds.length,40*trees);
     assert.equal(o.firstTree.at(-1),trees);assert.equal(o.branches.length,24*trees)
     // A contiguous drawRange relies on the geometry being sorted by world Z.
     // Geometry is stored in float32, but the binning uses the original doubles.
     const {trees:xyz,firstTree:rows,branches}=o;
     for(let j=1;j<trees;j++)assert(xyz[30*j+2]>=xyz[30*(j-1)+2]);
     for(let j=1;j<rows.length;j++){
       assert(rows[j]>=rows[j-1]);
       if(rows[j]===rows[j-1])continue;
       const bottom=dimensions.horizonTop+j-1;
       assert(xyz[rows[j-1]*30+2]>=bottom&&xyz[(rows[j]-1)*30+2]<=bottom+1)
     }
     for(let j=0;j<trees;j+=67){
       const a=j*10;
       assert.deepEqual(Array.from(branches.slice(j*24,j*24+24)),
          [a,a+4,a+1,a+1,a+4,a+2,a+2,a+4,a+3,a+3,a+4,a,
           a+5,a+9,a+6,a+6,a+9,a+7,a+7,a+9,a+8,a+8,a+9,a+5])
     }
   }
   const transferred=structuredClone(o,{transfer:Object.values(o).map(a=>a.buffer)});
   assert.equal(transferred.position.length,points*3);assert.equal(o.position.byteLength,0)
 }
});

test('spatial candidate search keeps every surveyed street and former courtyard reservation',()=>{
 const code=source('eastbank.js'),env={...Object.fromEntries(['cos','sin','floor','abs','hypot'].map(k=>[k,Math[k]])),
   parcels:[],west:-2120,east:1080,north:-4880,coast:1880,ranStep:()=>false};
 const search=vm.runInNewContext(code.slice(code.indexOf('function boxesClear'),code.indexOf('// A small house'))+
    '\n;({test:plotSearch,clear:boxesClear,roads:a=>streetLots=a})',env);
 let state=75462;
 const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
 function footprint(){
   const rot=(random()-.5)*Math.PI;
   return {x:random()*3100-2070,z:random()*6600-4850,w:10+random()*100,d:10+random()*62,rot,co:Math.cos(rot),si:Math.sin(rot)}
 }
 const roads=Array.from({length:270},()=>{const b=footprint();return {...b,R:Math.hypot(b.w,b.d)*.56+3}});
 search.roads(roads);
 const {parcels}=env;
 for(let pass=0;pass<2;pass++){
   parcels.length=0;
   for(let i=0;i<900;i++){
     const b=footprint();
     if(i%5===0)b.yard={prior:footprint()};
     parcels.push(b);
     const p=footprint(),margin=4.01,R=Math.hypot(p.w,p.d)*.5+margin;
     const expected=!roads.some(q=>Math.abs(q.x-p.x)<=R+q.R&&Math.abs(q.z-p.z)<=R+q.R&&!search.clear(p,q,margin))&&
       !parcels.some(t=>{const q=t.yard?.prior||t;return Math.abs(q.x-p.x)<R+q.w+q.d&&Math.abs(q.z-p.z)<R+q.w+q.d&&!search.clear(p,q,margin)});
     assert.equal(search.test(p,R,margin),expected,'plot '+pass+' / '+i)
   }
 }
});

function scene(){
 let time=500,needs=3;
 const out=[],obj=()=>({style:{},setAttribute(k,v){this[k]=v}});
 const node={...obj(),firstChild:{children:[obj(),{...obj(),firstChild:obj()}]}};
 const env={window:{},document:{hidden:false,body:{appendChild(){}},createElement:()=>node},performance:{now:()=>time},
   ...Object.fromEntries(['abs','max','min','round'].map(k=>[k,Math[k]])),
   gate:'',paused:false,guard:{},director:null,viewer:null,capturing:false,
   seed:123,vehicle:null,player:{x:2,z:3,y:4},budget:{tier:4},StreetStart:{ready:true},
   CDTerrain:{inBounds:()=>true},Subway:{active:()=>false},
   CDRoads:{priority:0,queued:3,contactDue:()=>false,plan(){return needs},pump(end){
      assert(time<end);if(!needs)return 0;
      time+=4;env.seed++;out.push('tile');return --needs
   }},
   GaragePlus:{pump(){out.push('body')}},Horizon:{needed:()=>0,pump(){out.push('sky')}},
   Peak:{},Longquan:{},renderer:{info:{render:{triangles:1337},memory:{geometries:99}},setRenderTarget(){}},
   populateView(){time+=7;out.push('prepare')},shadowPass(){time+=5;out.push('shade')},reflectionPass(){out.push('reflect')},
   cameraPass(){out.push('camera')},drawInterface(){out.push('ui')}};
 const q=vm.runInNewContext(source('ui/world-stream.js')+'\nWorldStream',env);
 return {q,env,out,node,stamp:()=>time-40,time:n=>time=n}
}
test('slow input cannot starve a landing; progress follows committed work and the first draw',()=>{
 const {q,env,out,node,stamp}=scene();
 assert(q.travel(env.player));
 const progress=()=>node.firstChild.children[1]['aria-valuenow'];
 assert.equal(progress(),0);
 for(let n=1;n<=6;n++){
   assert.equal(q.waiting(stamp()),true);assert.equal(env.seed,123);
   assert.equal(progress(),n);assert.equal(node.hidden,false)
 }
 assert.equal(q.waiting(stamp()),false);assert.equal(node.hidden,true);assert(!q.moving);
 assert.deepEqual(out,['tile','tile','tile','prepare','shade','reflect','camera','ui'])
});
test('expensive or hidden frames do no optional work; imminent contacts still get a short slice',()=>{
 const {q,env,out,stamp,time}=scene();
 q.spare(stamp(),66);assert.equal(out.length,0);
 env.CDRoads.priority=1;q.spare(stamp(),66);assert.deepEqual(out,['tile']);assert.equal(env.seed,123);
 env.document.hidden=true;q.spare(stamp(),16);assert.deepEqual(out,['tile']);
 env.document.hidden=false;env.CDRoads.priority=0;env.CDRoads.queued=0;time(600);
 q.spare(599,16);assert.deepEqual(out,['tile','body','sky'])
});

test('optional decor yields on a 25ms frame and ramps up only while the renderer has room',()=>{
 const {q,env,time}=scene(),slack=[];
 let now=200;
 env.CDRoads.queued=0;env.CDRoads.detail=end=>slack.push(end-now);
 function paint(raw,cpu=5){now+=raw;time(now);q.spare(now-cpu,raw)}
 for(let i=0;i<14;i++)paint(16.7);
 assert(slack[0]>.7&&slack[0]<1&&slack[12]>2.5);
 const before=slack.length;
 paint(25);paint(16.7,14);paint(23,12.94);
 assert.equal(slack.length,before,'a missed deadline must not drain the old-city queue');
 paint(16.7);assert(slack.at(-1)<1);
 env.navigator={scheduling:{isInputPending:()=>true}};
 for(let i=0;i<12;i++)paint(33);
 assert.equal(slack.length,before+1);
 env.navigator.scheduling.isInputPending=()=>false;
 for(let i=0;i<12;i++)paint(33);
 assert.equal(slack.length,before+2,'a steady 30 Hz panel can still make limited progress');
 assert(slack.at(-1)<.7)
});
test('a 40 Hz display with CPU headroom eventually draws old-city details',()=>{
 const {q,env,time}=scene(),slots=[];
 let now=400;
 env.CDRoads.queued=0;
 env.CDRoads.detail=end=>slots.push(end-now);
 function paint(cpu=5){now+=25;time(now);q.spare(now-cpu,25)}
 for(let i=0;i<11;i++)paint();
 assert.equal(slots.length,0,'no work for a short burst of missed frames');
 paint(12);
 for(let i=0;i<11;i++)paint();
 assert.equal(slots.length,0,'CPU pressure resets the streak');
 paint();
 assert.equal(slots.length,1);
 assert(slots[0]>0&&slots[0]<.7,'only a short batch between display ticks');
 env.navigator={scheduling:{isInputPending:()=>true}};
 for(let i=0;i<24;i++)paint();
 assert.equal(slots.length,1,'prioritize input over decor')
});
test('the destination stays masked until the last local Longquan tile is committed',()=>{
 const {q,env,out,stamp,node}=scene();
 let remaining=5;
 env.Longquan.arrival=(x,z,end)=>{
   assert.equal(x,2);assert.equal(z,3);
   if(end&&remaining){remaining--;out.push('ridge')}
   return remaining
 };
 assert(q.travel(env.player));assert.equal(remaining,5);
 for(let i=0;i<20&&q.waiting(stamp());i++)assert(!node.hidden);
 assert.equal(remaining,0);
 assert.equal(out.filter(t=>t==='ridge').length,5);
 assert(out.indexOf('prepare')>out.lastIndexOf('ridge'));
 assert(node.hidden)
});
test('shop decorations commit one at a time and stale jobs cannot attach after replacement',()=>{
 const raw=source('chengdu-map/shop-trim.js');
 const piece=raw.slice(raw.indexOf('   function drop(b,mesh)'),raw.indexOf('   return {draw,update,retire'));
 const added=[],building=[{x:1,z:0},{x:2,z:0},{x:3,z:0}],mesh={add(m){added.push(m)}},t={level:3,mesh};
 const env={nearby:new Map(),lastX:Infinity,lastY:Infinity,lastZ:Infinity,version:-1,served:1,small:false,next:0,
   isTouch:false,budget:{tier:3},performance:{now:()=>7},Batch:class{finish(){return {}}},draw(){},
   LotRupture:{register(){}},OldHomes:{select:()=>true},OldShops:{plan:b=>({id:b.x,faces:[{mx:b.x,mz:0,ux:1,uz:0,length:1}]})},
   tiles:new Map([[0,t]]),tileSpan:448,id:()=>0,nearLots(x,z,r,fn){for(const b of building)fn(b)},
   min:Math.min,max:Math.max,floor:Math.floor,abs:Math.abs,hypot:Math.hypot};
 const q=vm.runInNewContext(piece+';({update,retire,pump})',env);
 q.update(0,0,1,true);assert.equal(added.length,0);
 q.pump(7);assert.equal(added.length,0);
 q.pump(8);assert.equal(added.length,1);
 q.retire(t);t.mesh={add(){throw Error('mounted on the wrong mesh')}};
 q.pump(8,12);assert.equal(added.length,1);
 t.mesh=mesh;env.served++;q.update(0,0,1,false);assert.equal(added.length,3)
});

test('the occupied upstairs landing is opaque before opening and decor waits for spare time',()=>{
 const raw=source('chengdu-map/homes-detail.js'),calls=[];
 const b={},tile={mesh:{},level:3},r={b,tile,slots:new Map(),stamp:5,entry:null,p:{key:'sample'},
   occupied:true,wanted:[2,3],insideStamp:4,cages:null};
 const env={liveHomes:new Map([[b,r]]),jobs:[{r,b,d:-3}],nextScan:1000,lastSweep:1,lastVersion:1,served:1,
   lastX:0,lastZ:0,lastY:6,small:false,built:0,lastMs:0,abs:Math.abs,budget:{tier:3},isTouch:false,
   performance:{now:()=>6},LotRupture:{refresh(){}},A:{level:()=>({})},
   mountFloor(r,k,stamp){calls.push(k);r.slots.set(k,{stamp})},
   opening(){calls.push('open')},furniture(){calls.push('furnish')},
   Batch:class{},put:()=>({})};
 const q=vm.runInNewContext(raw.slice(raw.indexOf('   function advance(job'),raw.indexOf('   function stats()'))+
   ';({update,pump})',env);
 q.update(0,0,6,true);assert.deepEqual(calls,[0,2,'open']);
 q.update(0,0,6,true);assert.deepEqual(calls,[0,2,'open',3]);
 q.pump(6);assert.equal(calls.length,4);
 q.pump(9);assert.equal(calls.at(-1),'furnish');assert.equal(calls.length,5)
});
test('driver high-water mark points at the preceding frame and ignores pauses/backgrounding',()=>{
 const {q,env}=scene();
 env.vehicle={x:42,z:-701,sp:90};
 q.sample(10,12);env.vehicle.x=91;env.CDRoads.queued=7;
 q.sample(311,4);const p=env.budget.drivingPeak;
 assert.equal(p.x,42);assert.equal(p.at,10);assert.equal(p.queue,3);assert.equal(p.cpu,12);
 assert.equal(p.gap,301);assert.equal(p.kph,324);
 q.pause();q.sample(6000,8);assert.equal(env.budget.drivingPeak,p);
 q.reset();assert.equal(env.budget.drivingPeak,null)
});
test('the drive meter reports only the preceding CPU phases and keeps the worst sample immutable',()=>{
 const {q,env,time}=scene();env.vehicle={x:1,z:2,sp:70};
 for(const [i,t] of [12,19,33].entries()){time(t);q.mark(i)}
 q.sample(10,26);
 for(const [i,t] of [98,105,106].entries()){time(t);q.mark(i)}
 q.sample(98,9);
 const p=env.budget.drivingPeak;
 assert.deepEqual([...p.costs],[2,7,14,3]);
 assert.equal(p.heap,null);
 q.sample(139,3);
 assert.equal(env.budget.drivingPeak,p);assert.deepEqual([...p.costs],[2,7,14,3]);
 env.performance.memory={usedJSHeapSize:198*1048576};q.sample(267,4);
 assert.equal(env.budget.drivingPeak.costs,null,'stale markers cannot be reused');
 assert.equal(env.budget.drivingPeak.heap,198)
});
test('a low-end view allocates work to the approaching skyline even without an idle frame',()=>{
 const {q,env,out,stamp}=scene();
 env.Horizon.needed=(x,z,range)=>range>10600?1:0;
 q.spare(stamp(),54);
 assert.deepEqual(out,['sky']);assert.equal(env.seed,123)
});
test('a passenger corrected while travelling cannot resume a stale first frame',()=>{
 const {q,env,node,stamp}=scene();
 const targets=[];
 const plan=env.CDRoads.plan;
 env.CDRoads.plan=(x,z,y)=>{targets.push([x,z]);return plan(x,z,y)};
 assert(q.travel(env.player));assert(q.waiting(stamp()));
 env.player.x+=42;
 assert(q.waiting(stamp()));
 assert.deepEqual(targets,[[2,3],[44,3]]);
 env.guard.awaitStart=true;
 assert(!q.waiting(stamp()));assert.equal(node.hidden,true)
});
test('link a nearby skyline once, yield for KHR completion and recover from a silent driver',()=>{
 const raw=source('horizon.js');
 const pick=(a,b)=>raw.slice(raw.indexOf(a),raw.indexOf(b));
 let now=0,warms=0,complete=false;
 const p={program:true,isReady:()=>complete};
 const env={performance:{now:()=>now},horizonWest:-17200,horizonEast:37800,horizonTop:-30500,
   renderer:{properties:{get:()=>({currentProgram:p})}},warmWorld(){warms++},
   coastLink:{ready:true},fringe:{},cays:null,seaStart:18880,prepareCays(){env.cays??={}},
   mountain:{},westGrove:{mesh:{}},westDepth:{},eastern:{},eastGrove:{mesh:{}},eastDepth:{},
   northern:{},northDepth:{},jobs:[{ready:true},{ready:true},{ready:true}]};
 const q=vm.runInNewContext(pick('const close=(side,x,z)','function stop()')+
   pick('function link(i){','function pump(end,x,z)')+';({link,needed})',env);
 assert.equal(q.needed(-16000,0),1);assert.equal(q.needed(0,0),0);
 q.link(0);now=33;q.link(0);
 assert.equal(warms,1);assert.equal(q.needed(-16000,0),1);
 complete=true;q.link(0);assert.equal(q.needed(-16000,0),0);
 complete=false;q.link(1);assert.equal(q.needed(35000,0),1);
 now=2000;q.link(1);assert.equal(q.needed(35000,0),0);
 assert.equal(q.needed(0,16900),0);assert.equal(q.needed(0,16900,10900),1);
 assert.equal(q.needed(0,17920,8420),1);q.link(3);assert(env.cays);
 assert.equal(q.needed(0,18700),1);
 complete=true;q.link(3);assert.equal(q.needed(0,18700),0);
 delete env.renderer.properties;q.link(2);assert.equal(q.needed(0,-28900),0);
 assert.equal(warms,4)
});
test('warm the selected ridge material once, before its geometry completes',()=>{
 const raw=source('horizon.js'),pick=(a,b)=>raw.slice(raw.indexOf(a),raw.indexOf(b));
 const jobs=[{},{},{}],log=[];
 const env={performance:{now:()=>0},horizonWest:-17200,horizonEast:37800,horizonTop:-30500,seaStart:18880,
   uniforms:{},vs:'v',fs:'west',easternFS:'east',T:{ShaderMaterial:class{constructor(o){Object.assign(this,o)}}},
   jobs,working:-1,canRun:false,fringe:null,warmWorld(m){log.push(m)},step(i){log.push(i)}};
 const q=vm.runInNewContext(pick('const close=(side,x,z)','function stop()')+
   pick('function layer(side){','function attach(side,data)')+
   pick('function pump(end,x,z)','function ensure(x,z)')+';({pump,layer})',env);
 q.pump(1,0,0);assert.equal(log.length,0);
 q.pump(1,-15000,0);q.pump(1,-15000,0);
 assert.equal(log[0],q.layer(0));assert.equal(log[0].fragmentShader,'west');assert.deepEqual(log.slice(1),[0,0]);
 q.pump(1,35000,0);assert.equal(log[3],q.layer(1));assert.equal(log[3].fragmentShader,'east');assert.equal(log[4],1)
});
test('the first frame waits for the last shader and never advances from an elapsed-time guess',()=>{
 const {q,env,stamp,node,out}=scene();
 let linked=false;
 env.Horizon.needed=()=>linked?0:1;
 assert(q.travel(env.player));
 for(let i=0;i<10;i++)assert(q.waiting(stamp()));
 assert.equal(node.firstChild.children[1]['aria-valuenow'],3);
 assert(!out.includes('camera'));
 linked=true;
 for(let i=0;i<6&&q.moving;i++)q.waiting(stamp());
 assert.deepEqual(out.slice(-5),['prepare','shade','reflect','camera','ui']);
 assert.equal(node.hidden,true)
});

function lobby(en=false){
 const nodes=new Map(),listeners=new Set();
 const $=id=>{
   if(!nodes.has(id))nodes.set(id,{isConnected:true,dataset:{},setAttribute(k,v){this[k]=v},firstElementChild:{style:{}}});
   return nodes.get(id)
 };
 const env={window:{parkOnline:{},parkLanguage:{en}},$,accountMenu(){},
   addEventListener:k=>listeners.add(k),removeEventListener:k=>listeners.delete(k)};
 const ui=vm.runInNewContext(source('ui/launch.js')+'\n;api',env);
 return {ui,$,listeners}
}
test('a welcome picks the spawn but does not complete a build, and a fresh guard cannot inherit it',async()=>{
 const {ui,$,listeners}=lobby();
 ui.begin();ui.onNetwork(1);
 const first=ui.built;
 let visits=0;
 first.then(()=>visits++);
 ui.checkpoint(2);ui.onNetwork(2,{x:182,z:-37,y:10,a:2.1});
 assert.equal(ui.spawn.z,-37);
 assert.equal($('onNetwork').textContent,'已收到角色与位置');
 assert.equal($('onStage').textContent,'定位地标');
 ui.cityPass(94.7);ui.checkpoint(3);
 assert.equal($('onCount').textContent,'9 / 17');
 assert.match($('onStage').textContent,/龙泉山/);
 for(const phase of [10,11,12,13,14,15,16]){
   ui.checkpoint(phase);await Promise.resolve();
   assert.equal(visits,0);assert(!ui.ready&&ui.loading);
   assert.equal($('onCityBar')['aria-valuenow'],phase);
   assert.equal($('onCityBar').firstElementChild.style.transform,'scaleX('+(phase/17)+')')
 }
 ui.builtCity();await first;
 assert.equal(visits,1);assert(ui.ready&&!ui.loading);assert.equal(listeners.size,0);
 assert.equal($('onStage').textContent,'街区已就绪');
 ui.rebuild();assert.notEqual(first,ui.built);
 const next=ui.built;next.then(()=>visits++);
 assert(!ui.ready&&ui.loading);assert.equal(ui.spawn,null);
 assert.equal($('onCount').textContent,'5 / 17');
 ui.onNetwork(2,{x:2,y:0,z:NaN,a:3});
 await Promise.resolve();assert.equal(ui.spawn,null);assert.equal(visits,1);
 ui.builtCity();await next;
 assert.equal(visits,2);assert.equal(listeners.size,0)
});
test('a finished city still shows the current network wait on a replacement login sheet',()=>{
 const {ui,$}=lobby(true);
 ui.begin();ui.onNetwork(1);$('onProgress').isConnected=false;
 ui.checkpoint(13);ui.builtCity();
 assert.match(ui.entryProgress(),/aria-valuemax="17"/);
 $('onProgress').isConnected=true;ui.report();
 assert.equal($('onStage').textContent,'Street ready');
 assert.equal($('onCount').textContent,'17 / 17');
 assert.equal($('onNetwork').textContent,'Waiting for player data');
 ui.onNetwork(3,{x:0,y:0,z:0,a:0});
 assert.equal($('onNetwork').textContent,'Street connected')
});

test('annulus pruning preserves directed traffic choices and the next random offset',()=>{
 const text=source('chengdu-map/traffic.js'),blocks=source('chengdu-map/blocks.js');
 const snippet=blocks.slice(blocks.indexOf(' function cityRand('),blocks.indexOf('// Protect both'))+
   text.slice(text.indexOf('   const through='),text.indexOf('   const laneCount='))+
   text.slice(text.indexOf('   function outsideSupply('),text.indexOf('   function advance('));
 const id=(i,j)=>i*4096+j,tiles=new Map(),roads=[];
 let serial=173;
 const rand=()=>((serial=(Math.imul(serial,1664525)+1013904223)>>>0)/4294967296);
 function road(x,z,len,angle,oneway,k){
   const co=Math.cos(angle),si=Math.sin(angle),pt=f=>[x+f*len*co,z+f*len*si,0];
   const s={x,z,len,a:pt(-.5),b:pt(.5),co,si,netIndex:roads.length,k,
     y:0,dy:0,half:4,r:{oneway,link:k===4,lanes:2,name:'A'}};
   roads.push(s);
   const key=id(Math.floor(x/448),Math.floor(z/448));
   if(!tiles.has(key))tiles.set(key,{lines:[]});
   tiles.get(key).lines.push(s)
 }
 road(0,0,1892,.5,false,1);
 for(let i=0;i<1280;i++)road(rand()*1700-850,rand()*1700-850,10+rand()*172,rand()*6.28,i%3===1,i%7);
 function trace(ref){
   let count=0;
   const rows=[],env={rows,id,tiles,tileSpan:448,local:[],Online:{active:false},
     abs:Math.abs,floor:Math.floor,min:Math.min,clamp:(x,a,b)=>Math.min(b,Math.max(a,x)),
     hypot(...a){count++;return Math.hypot(...a)},
     fine:new Map([[0,{ways:roads.slice(0,5)}]]),cell:()=>0,TrafficLead:{sector:(p,x,z)=>x-p.x}};
   const scan=vm.runInNewContext(snippet+(ref?'\noutsideSupply=()=>false;':'')+
     '\nconst dice=cityRand(3477);function create(s,u){rows.push([s.netIndex,u,dice()]);return false}'+
     '\n;({supply,dice,outsideSupply})',env);
   for(let i=0;i<12;i++){
     const p={x:i*17-60,y:i%2*3,z:30-i*12,dx:1,dz:0,spawn:271};
     env.Online.active=i%3===0;
     scan.supply(p,i%4===1,176,19,i%4===2?p:null)
   }
   const p={x:0,z:0},s={x:111,z:0,len:22};
   assert(!scan.outsideSupply(s,p,42,100));
   assert(!scan.outsideSupply({...s,x:31},p,42,100));
   return {rows:structuredClone(rows),count,end:scan.dice()}
 }
 const a=trace(true),b=trace(false);
 assert(a.rows.length>60&&a.rows.some(([k])=>k<0));
 assert.equal(b.end,a.end);
 assert.deepEqual(b.rows,a.rows);
 assert(b.count<a.count*.4)
});

test('entry and travel resume with one local tick, preserving later slow frames',()=>{
 const {q,env,stamp}=scene();
 assert.equal(q.stepTime(.08),1/60);
 assert.equal(q.stepTime(.08),.08);
 assert(q.travel(env.player));
 for(let i=0;i<12&&q.moving;i++)q.waiting(stamp());
 assert(!q.moving);
 assert.equal(q.stepTime(.0667),1/60);
 assert.equal(q.stepTime(.0667),.0667);
 assert(!q.travel(env.player));
 assert.equal(q.stepTime(.04),.04);
 q.reset();
 assert.equal(q.stepTime(.008),.008);
 assert.equal(q.stepTime(.05),.05);
 const code=source('run.js');
 assert(code.includes('stepGame(WorldStream.stepTime(t),true,clamp(raw*.001,0,.5),true)'));
 assert(code.includes('Online.tick(t)')&&code.includes('Controller.poll(t)'))
});

test('a mounted home floor carries physical furniture even without an idle callback',()=>{
 const raw=source('chengdu-map/homes-detail.js'),events=[];
 const env={A:{level:(_,k)=>({k})},Batch:class{},
   floorMesh(g,p,f){events.push(['floor',f.k]);g.floor=true},
   fixtures(g,p,f){assert(g.floor);events.push(['solids',f.k]);g.solid=true},
   put(r,g){assert(g.solid);events.push(['mount']);return g}
 };
 const mount=vm.runInNewContext(raw.slice(raw.indexOf('   function mountFloor('),raw.indexOf('   let jobs='))+';mountFloor',env);
 const room={slots:new Map(),p:{key:'a'}};
 const a=mount(room,3,34),b=mount(room,3,65);
 assert.equal(a,b);assert.equal(b.stamp,65);assert.equal(b.detail,null);
 assert.deepEqual(events,[['floor',3],['solids',3],['mount']])
});
