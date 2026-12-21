// Reproduce the same geometry and camera before, during and after contact.
// This page is a local test only. It neither records a movie nor changes saves.
import { build, pack, unpack } from '../build.mjs';
import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import { mkdtempSync,writeFileSync,statSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join,resolve } from 'node:path';

function inspect(){
 capturing=true;soundOn=false;
 const views=[
  [-149.9,2.57,182.53,-144.24,2.16,184.36,46],
  [-165.6,2.36,-45.3,-154,1.72,-48.8,44],
  [-177,11.87,173,-141,9,170,53]
 ];
 let view,kind,windows,peakStack;
 const sources=new Map(),volumes=new Map(),dt=1/60;
 // Integrate the original closed member, independently of SourceCut.volume
 // and the number of flying pieces that fit in the current graphics budget.
 window.contactSource=(job,row)=>{
   const g=row.B.g||cube;
   if(!volumes.has(g)){
     const p=g.attributes.position,index=g.index,a=V(),b=V(),c=V();
     const at=(v,i)=>v.fromBufferAttribute(p,index?index.getX(i):i);
     let total=0;
     for(let i=0;i<(index?index.count:p.count);i+=3)
       total+=at(a,i).dot(at(b,i+1).cross(at(c,i+2)))/6;
     volumes.set(g,abs(total))
   }
   const volume=volumes.get(g)*abs(row.m.determinant());
   if(volume>=.061)sources.set(job,(sources.get(job)||0)+volume)
 };
 function setup(i){
   beginGame(false,0,true);closeSheet(false);leaveLook(false);setHour(13,true);BasinRain.choose(1);
   kind=i;peakStack=0;sources.clear();
   if(i===1){
     // The survey point predates the shop's inset into D2. Follow the
     // actual two panes, and keep the second shot between them.
     windows=Storefronts.panes.filter(p=>p.o.b.brand===590&&p.o.b.hostBlock?.name==='软件园 D2').sort((a,b)=>b.z-a.z);
     if(windows.length!==2)throw Error('Missing D2 shop glazing')
   }
   const [x,y,z,a,b,c,fov]=views[i];
   view={cam:V(x,y,z),tar:V(a,b,c),fov};
   Object.assign(player,{x,y:y-1.65,z,a:atan2(a-x,z-c),p:0,fly:true,ground:false});
   paint();seed=731
 }
 function paint(){
   // Freeze the test camera. The normal lens transition and impact shake
   // would otherwise move static faces in or out of frame between samples.
   const old=director,shake=shaking;
   director=view;camera.fov=view.fov;shaking=0;
   try{display(dt)}finally{director=old;shaking=shake}
 }
 function hit(i){
   if(kind===0){
     if(i===0){
       const a=scanRay(V(-147.61,2.93,183.748),V(1,0,0),4,false);
       smallHit(a.o,a.p)
     }else strain(V(-144.27,2.96,184.312),1.77,7.4)
   }else if(kind===1){
     const [a,b]=windows,[y,r]=[[1.58,2.47],[2.28,2.84],[2,3.72]][i];
     strain(V(mix(a.x,b.x,i/2),y,mix(a.z,b.z,i/2)),r,7.4)
   }else strain(V(-148+i*3.07,9+i*2,169.8+i*2.84),6.45,12.3,false);
 }
 function advance(n){
   for(let j=0;j<n;j++){
     sim+=dt;Interior.flush();updateFalls(dt);Streetscape.tick(dt);runDebris(dt);runEffects(dt);RubbleNet.tick(dt);
     // The compacted bed absorbs stacked shards first. Check the contact
     // while both bodies still exist and the upper one is actually seated.
     let stack=0;
     for(const b of rubble)if(b.rigid&&b.rest&&b.life>=1&&b.on?.rest&&b.on.life>=1&&abs(b.y-b.extent-b.seat)<.001)stack++;
     peakStack=max(peakStack,stack)
   }
   paint()
 }
 function bed(){
   const {sourceVolume,volume,height,faces,blocks,waiting}=RubbleNet.stats();
   const mesh=window.contactMesh,p=mesh.geometry.attributes.position,m=M(),a=V(),b=V(),c=V(),center=V();
   let original=0,integral=0,visible=0,error=0,measuredHeight=0;
   for(const [job,v] of sources)if(job.mass)original+=v;
   for(let i=0;i<mesh.count;i++){
     mesh.getMatrixAt(i,m);
     a.fromBufferAttribute(p,0).applyMatrix4(m);
     b.fromBufferAttribute(p,1).applyMatrix4(m);
     c.fromBufferAttribute(p,2).applyMatrix4(m);
     center.copy(a).add(b).add(c).multiplyScalar(1/3);
     const deck=window.contactDecks[i],h=center.y-deck;
     const area=abs((b.x-a.x)*(c.z-a.z)-(c.x-a.x)*(b.z-a.z))/2;
     // The skirt extends 4 cm below each supporting floor; it is part
     // of the volume. Compare exposed faces to collision at their centres.
     integral+=area*(h+.04);
     measuredHeight=max(measuredHeight,max(a.y,b.y,c.y)-deck+.04);
     if(h<=.002)continue;
     error=max(error,abs(center.y-RubbleNet.surface(center.x,center.z,center.y,deck)));
     center.project(camera);
     if(mesh.visible&&mesh.material.visible&&area>0&&max(abs(center.x),abs(center.y),abs(center.z))<1)visible++
   }
   return {original,sourceVolume,volume,integral,height,measuredHeight,faces,blocks,waiting,visible,error}
 }
 let poses;
 function state(i,n){
   if(i>=0)hit(i);
   advance(n);
   const live=rubble.filter(b=>b.rigid);
   let drift=0,point=0;
   if(n===540)poses=new Map();
   if(n===540||n===60)for(const b of live){
     const m=SourceCut.transform(b,1,M()),ys=b.part.corners.map(v=>v.clone().applyMatrix4(m).y),low=min(...ys);
     if(max(...ys)-low>.122&&ys.filter(y=>y<low+.0002).length<3)point++;
     if(n===540)poses.set(b,m.elements);
     else if(!poses.has(b))throw Error('Rigid body replaced after settling');
     else drift=max(drift,...m.elements.map((x,k)=>abs(x-poses.get(b)[k])))
   }
   return {scene:kind,t:n,pieces:live.length,moving:live.filter(b=>!b.rest).length,peakStack,drift,point,
     pile:bed(),brokenPanes:kind===1?windows.filter(p=>p.o.dead).length:undefined,
     capped:live.filter(b=>b.part.caps).length,glass:live.filter(b=>b.film).length,gl:renderer.getContext().getError()}
 }
 const frames=[];
 function frame(t){
   const i=frames.length,start=performance.now();
   if(i===25||i===52||i===79)hit((i-25)/27);
   Online.tick(dt);simulate(dt);const split=performance.now();
   paint();
   frames.push([t,split-start,performance.now()-start,rubble.length,renderer.info.render.calls]);
   if(i<119)requestAnimationFrame(frame)
 }
 function start(){setup(1);frames.length=0;requestAnimationFrame(frame);return true}
 function statsNow(){
   const times=rows=>{
     const n=rows.length,series=rows.map((p,i)=>i?p[0]-rows[i-1][0]:0).slice(1);
     function summary(data){
       const order=data.sort((a,b)=>a-b);
       return [.5,.95,1].map(x=>Math.round(order[max(0,ceil(x*data.length)-1)]*10)/10)
     }
     return {n,raf:summary(series),simulation:summary(rows.map(r=>r[1])),cpu:summary(rows.map(r=>r[2])),
       maxParts:max(...rows.map(r=>r[3])),calls:max(...rows.map(r=>r[4]))}
   };
   return {tier:budget.tier,frames:frames.length,clean:times(frames.slice(5,25)),damage:times(frames.slice(25)),gl:renderer.getContext().getError()}
 }
 window.scenes={setup,state,start,statsNow}
}
const root=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'contact-'));
// Read-only probes in the local test page. Keep the final game's source,
// meshes and timing untouched. Fail explicitly when an observation point moves.
let entry=unpack(build());
function observe(marker,code){
 assert.ok(entry.includes(marker),'Missing contact probe: '+marker);
 entry=entry.replace(marker,()=>marker+code)
}
observe('function drop(j,b,member,x,y,z,id,mode,late){','window.contactSource(j,member);');
observe('gravel=new Batch(face,19000,true,true,false);','window.contactMesh=gravel.mesh;window.contactDecks=[];');
observe('const deck=flight?mix(q.deck,flight.to,flight.drop):q.deck;','window.contactDeck=deck;');
observe('gravel.add(m1,c,t,1,1,k)',';window.contactDecks[gravel.mesh.count-1]=window.contactDeck;');
const ix=entry.lastIndexOf('})();</script>');
assert(ix>0);
writeFileSync(join(root,'test.html'),pack(entry.slice(0,ix)+'\n('+inspect.toString()+')();\n'+entry.slice(ix)));
const commands=[];
for(let i=0;i<3;i++){
 commands.push('scenes.setup('+i+')');
 for(const [label,index,n] of [['before',-1,0],['break',0,8],['spread',1,18],['rest',-1,540]]){
   commands.push('scenes.state('+index+','+n+')',':grab '+i+'-'+label+'.png')
 }
 commands.push('scenes.state(-1,60)')
}
commands.push('scenes.start()',':wait 13000','scenes.statsNow()');
writeFileSync(join(root,'steps.txt'),commands.join('\n'));
console.log('Contact proof',root);
try{
 const r=spawnSync(resolve(process.argv[2]),['test.html','steps.txt','1280','720','profile'],{cwd:root,encoding:'utf8',timeout:205000,windowsHide:true});
 writeFileSync(join(root,'proof.log'),(r.stdout||'')+(r.stderr||''));
 assert.equal(r.status,0,r.error?.message||r.stderr||r.stdout.slice(-500));
 const lines=r.stdout.trim().split(/\r?\n/);
 assert.equal(lines.pop(),'Check [[],0]');
 const rows=lines.map(t=>JSON.parse(t));
 assert(rows.shift()[1]);
 const stats=rows.pop(),states=rows.filter(r=>typeof r==='object'&&r!==null);
 assert.equal(states.length,15);
 for(const [i,a] of states.entries()){
   const stage=i%5,p=a.pile,why=JSON.stringify(a);
   assert.equal(a.scene,Math.floor(i/5),why);
   assert.equal(a.t,[0,8,18,540,60][stage],why);
   assert.equal(a.gl,0,why);
   if(stage<4)assert(statSync(join(root,a.scene+'-'+['before','break','spread','rest'][stage]+'.png')).size>5000);
   if(stage===0)assert(a.pieces===0&&p.faces===0&&p.volume===0,why);
   if(stage===1||stage===2){
     assert(a.moving&&a.capped,why);
     if(a.scene===1)assert(a.glass&&a.brokenPanes===stage,why);
     if(stage===2)assert(a.capped>states[i-1].capped,why)
   }
   if(stage>=3){
     assert(a.pieces&&a.capped&&a.moving===0&&a.peakStack>0&&a.point===0,why);
     assert(Object.values(p).every(Number.isFinite),why);
     assert(p.waiting===0&&p.faces>0&&p.blocks>0&&p.visible>=p.faces/4&&p.height>.17,why);
     assert(p.original>=7.8&&Math.abs(p.original-p.sourceVolume)<.001&&Math.abs(p.volume-p.sourceVolume)<.001,why);
     assert(Math.abs(p.integral/p.original-1)<.01&&Math.abs(p.height-p.measuredHeight)<.001&&p.error<.001,why);
     if(stage===4){
       assert.equal(a.pieces,states[i-1].pieces,why);
       assert(Number.isFinite(a.drift)&&a.drift<.00001,why);
       assert.deepEqual(p,states[i-1].pile,why)
     }
   }
 }
 assert.equal(stats.gl,0);
 assert.equal(stats.frames,120,JSON.stringify(stats));
 assert(stats.damage.maxParts>0,JSON.stringify(stats));
 console.log('PASS',JSON.stringify({stats,settled:states.filter((r,i)=>i%5===3)}))
}finally{await rm(join(root,'profile'),{recursive:true,force:true,maxRetries:12,retryDelay:148})}
