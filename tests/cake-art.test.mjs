// Replay the actual Three.js camera and model expressions with a counting
// draw sink. No GPU, save files, account, shared game loop or weather needed.
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {characterFields} from '../hosting/online/character.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const T=Function(read('vendor/three.min.js')+';return T')();
const core=read('src/core.js').split('const StreetStart')[0];
const people=['catalog','model','world'].map(p=>read('src/people/'+p+'.js')).join('\n').replace('/*@character-fields*/{}','catalog');
const model=read('src/actors.js').match(/function model\([\s\S]*?\r?\n\}/)[0];
const art=read('src/gameplay/cake-art.js');
const load=Function('T','catalog',[
 core,
 `const stack=[],record=[],partFrame=M(),player={},guard={},OutfitTone={};
 let W=1600,H=900,viewChanged=true,budget={tier:3};
 const camera=new T.PerspectiveCamera(60,W/H,.065,3250);
 class Batch{
   constructor(g,cap){this.g=g;this.cap=cap;this.n=0;stack.push(this)}
   add(m,c){
     if(++this.n>this.cap||!m.elements.every(Number.isFinite)||!Number.isFinite(c))
        throw Error('invalid instance / batch overflow '+this.n+'/'+this.cap);
     record.push([stack.indexOf(this),c,...m.elements])
   }
 }
 const cube=new T.BoxGeometry(),dyn=new Batch(cube,1000),loose=new Batch(null,512);`,
 people,model,art,
 `return (phase,progress=.5,heat=.636,filling=0,look=3,w=1600,h=900,a=0,x0=0,y0=0,z0=0,path={})=>{
    W=w;H=h;camera.aspect=W/H;
    const s={phase,progress,t:progress,heat,filling,look,anim:4.26,site:{x:x0,y:y0,z:z0,a},cakeLens:path.lens};
    for(const b of stack)b.n=0;record.length=0;
    const seed0=seed;
    if(!CakeArt.eye(s,1/60))throw Error('No camera');
    path.lens=s.cakeLens;
    CakeArt.draw(s);
    if(seed!==seed0)throw Error('Art consumed gameplay RNG');
    const screen=(x,y,z)=>{
       const pt=V(x0+cos(a)*x+sin(a)*z,y0+y,z0+cos(a)*z-sin(a)*x).project(camera);
       return [(pt.x+1)/2,(1-pt.y)/2];
    };
    return {record:record.slice(),counts:stack.map(b=>b.n),screen,
      pan:screen(-.036,1.12,.079),head:screen(0,1.536,-1.03)}
 }`
].join('\n'));
const draw=load(T,characterFields);
const phases='pack setup wait walk greet order ready pour bake fill turn fold serve give paid leave burn close'.split(' ');
test('cake geometry is finite and the actor never consumes the gameplay RNG',()=>{
 for(const stage of phases)for(const p of [0,.16,.39,.54,.79,.98,1]){
   const d=draw(stage,p);
   assert.ok(d.record.length>65&&d.record.length<1320,stage+' '+d.counts);
   assert.ok(d.counts[6]<=216,stage+' circles')
 }
});
test('24 guest looks and six distinct recipes, repeatable across frames',()=>{
 const styles=new Set(),recipes=new Set();
 for(let i=0;i<24;i++)styles.add(JSON.stringify(draw('greet',.5,.57,0,i).record.filter(r=>r[0]>=2&&r[0]<6).map(r=>r[1])));
 for(let i=0;i<6;i++)recipes.add(JSON.stringify(draw('serve',.5,.57,i).record.map(r=>r[1])));
 assert.equal(styles.size,24);assert.equal(recipes.size,6);
 assert.deepEqual(draw('serve').record,draw('serve').record);
 assert.notDeepEqual(draw('bake',.5,.12).record,draw('bake',.5,.61).record);
 assert.notDeepEqual(draw('bake',.5,.61).record,draw('burn').record)
});
test('customer approaches, takes the packet, turns and leaves',()=>{
 const headZ=(phase,p)=>draw(phase,p).record.filter(r=>r[0]>=2&&r[0]<6&&r[15]>1.25);
 const mid=points=>points.reduce((d,p)=>d+p[16],0)/points.length;
 assert.ok(mid(headZ('walk',0))< -3.3&&mid(headZ('walk',1))> -1.28);
 assert.ok(mid(headZ('leave',1))< -3.3);
 const cake=(phase,p)=>draw(phase,p).record.find(r=>r[0]===8);
 assert.ok(cake('give',0)[16]>.05&&cake('give',.92)[16]< -.35);
 assert.ok(cake('leave',1)[16]< -3.6)
});
test('the packet stays in cart space throughout an off-origin handoff',()=>{
 const sites=[[0,-101.72,.018,232.41],[1.136,-1353.81,1.927,-12082.04],[-2.352,1213.44,-.624,15211.94]];
 for(const [a,x,y,z] of sites){
   const cake=(phase,k)=>{
     const parts=draw(phase,k,.636,2,14,1600,900,a,x,y,z).record.filter(r=>r[0]===8);
     assert.equal(parts.length,2);
     const [X,Y,Z]=parts[0].slice(14,17),dx=X-x,dz=Z-z;
     return new T.Vector3(dx*Math.cos(a)-dz*Math.sin(a),Y-y,dx*Math.sin(a)+dz*Math.cos(a))
   };
   let last=cake('serve',1);
   for(let i=0;i<=64;i++){
     const p=cake('give',i/64);
     assert.ok(Math.abs(p.x)<.08&&p.y>1.085&&p.y<1.419&&p.z<.105&&p.z>-.619,p.toArray().join(','));
     assert.ok(last.distanceTo(p)<.038,'jumped '+last.distanceTo(p));
     last=p
   }
   assert.ok(last.distanceTo(cake('paid',0))<.00001,'packet jumps on payment')
 }
});
test('desktop, narrow and portrait framing preserve the cooking area and order space',()=>{
 for(const [w,h] of [[1600,900],[740,360],[867,585],[390,844],[360,844]])for(const a of [0,1.056]){
   for(const stage of ['greet','order','ready','pour','bake','fill','turn','fold','serve']){
     const r=draw(stage,.55,.64,3,4,w,h,a);
     const [x,y]=r.pan;
     assert.ok(x>.22&&x<.78&&y>.19&&y<.762,[stage,w,h,x,y].join(' '));
     if(stage==='order'||stage==='greet'){
       assert.ok(r.head[1]>.13&&r.head[1]<.52,'head '+r.head)
     }else{
       const front=r.screen(-.036,1.11,.245),back=r.screen(-.036,1.11,-.088);
       assert.ok(front[1]<.807&&back[1]>.158,'food '+[stage,w,h,front[1],back[1]])
     }
   }
 }
});
test('the moving camera tracks the cake from the pan to the actual hands',()=>{
 for(const [w,h] of [[1600,900],[740,360],[390,844],[360,844]]){
   const path={};
   const project=(phase,ratio)=>{
     const row=draw(phase,ratio,.636,3,2,w,h,0,-438,.018,345,path);
     const p=row.record.find(r=>r[0]===8);
     return row.screen(p[14]+438,p[15]-.018+.038,p[16]-345+.065)
   };
   let last=project('serve',1);
   for(let k=0;k<=65;k++){
     const next=k===65?project('paid',0):project('give',k/64);
     const [x,y]=next;
     assert.ok(x>.22&&x<.78&&y>.147&&y<.77,'packet went offscreen '+[w,h,k,x,y]);
     assert.ok(Math.hypot(x-last[0],y-last[1])<.05,'view jump '+[w,h,k,x,y]);
     last=next
   }
 }
});
