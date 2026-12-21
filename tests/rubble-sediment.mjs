// Local packaged game. Cases use real shovel, impact and collapse paths.
// node tests/rubble-sediment.mjs <previewHost.exe>
import {build,pack,unpack} from '../build.mjs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdtempSync,writeFileSync,mkdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const files=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'rubble');
mkdirSync(files,{recursive:true});
const dir=mkdtempSync(join(files,'sediment-'));
function exercise(){
 capturing=true;soundOn=false;
 let view,sample;
 function paint(){
   director=view;
   try{display(1/60)}finally{director=null}
 }
 function see(x,y,z,u,v,w,angle=62){
   Object.assign(player,{x,y:y-1.65,z,a:atan2(u-x,z-w),p:0,fly:true,ground:false});
   view={cam:V(x,y,z),tar:V(u,v,w),fov:angle};
   paint()
 }
 function advance(n){
   const dt=1/60;
   for(let i=0;i<n;i++){
     sim+=dt;Interior.flush();updateFalls(dt);runDebris(dt);runEffects(dt);Streetscape.tick(dt);RubbleNet.tick(dt)
   }
   paint()
 }
 // Independent closed-mesh integral. Do not use part.vol or the heap's
 // bookkeeping to judge source geometry or the final triangle surface.
 const volumes=new Map();
 function integral(g){
   if(volumes.has(g))return volumes.get(g);
   const p=g.attributes.position,k=g.index,a=V(),b=V(),c=V();
   let vol=0;
   const at=(v,i)=>v.fromBufferAttribute(p,k?k.getX(i):i);
   for(let i=0;i<(k?k.count:p.count);i+=3)
     vol+=at(a,i).dot(at(b,i+1).cross(at(c,i+2)))/6;
   volumes.set(g,abs(vol));return abs(vol)
 }
 function meshVolume(r){return integral(r.B.g||cube)*abs(r.m.determinant())}
 function measure(bodies,first=false){
   let count=0,rest=0,point=0,grass=0,open=0,highest=0,loose=0,poseError=0,tetra=0,hover=0;
   for(const b of bodies){
     if(!b.rigid||!b.part?.corners||b.life<1)continue;
     count++;if(b.rest)rest++;
     const m=SourceCut.transform(b,1,M()),shape=b.part,vol=integral(shape.g)*abs(m.determinant());
     if(!(vol>0)||shape.corners.length<4)open++;
     if(shape.corners.length===4)tetra++;
     if(first)poseError=max(poseError,...m.elements.map((x,k)=>abs(x-b.source.elements[k])));
     if(b.col===0x71904a)grass++;
     loose+=vol;
     const ys=shape.corners.map(v=>v.clone().applyMatrix4(m).y);
     const low=min(...ys),h=max(...ys)-low;
     highest=max(highest,h);
     if(b.rest&&b.kind!=='stump'&&h>.122&&ys.filter(y=>y<low+.0002).length<3)point++;
     if(b.rest&&b.earth){
       const g=groundAt(b.x,b.z,b.y+.43),support=RubbleNet.surface(b.x,b.z,b.y,g);
       hover=max(hover,low-max(support,b.on?.rest&&b.on.life>=1?b.seat:-1e3))
     }
   }
   return {count,rest,point,grass,tetra,open,highest,loose,poseError,hover}
 }
 function bed(){
   const m=window.gravelMeter.mesh,a=m.instanceMatrix.array;
   let exposed=0,integral=0,steep=0;
   for(let i=0;i<m.count;i++){
     const j=i*16,area=abs(a[j]*a[j+10]-a[j+8]*a[j+2])*.5;
     const mean=a[j+13]-window.beds[i]+(a[j+1]+a[j+9])/3;
     exposed+=area*max(0,mean);integral+=area*(mean+.04);
     steep=max(steep,hypot(a[j+1],a[j+9])/abs(a[j]))
   }
   const {sourceVolume,volume,height,cells}=RubbleNet.stats();
   return {faces:m.count,exposed,integral,steep,sourceVolume,volume,height,cells}
 }
 window.sample=(kind,tier)=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);BasinRain.choose(1);
   adjustBudget(tier,'test',true);setHour(13,true);seed=731;
   sample={kind,tier};
   let solids=[];
   if(kind==='ground'){
     see(-575,4.2,-44,-574,.3,-59);
     strain(V(-574,.08,-59),7.6,12.34)
   }else if(kind==='tree'){
     const x0=avenueX(0);
     const o=parts.filter(o=>o.type==='tree'&&o.solid&&!o.dead&&!o.b&&o.h>4.3&&o.draw[0]?.t===51&&o.draw.some(r=>r.t===52))
       .sort((a,b)=>hypot(a.x-x0,a.z)-hypot(b.x-x0,b.z))[0];
     see(o.x-6,3.4,o.z+10,o.x,1.8,o.z);solids=o.draw;
     explodePiece(o,V(o.x-.6,1.2,o.z-1),5.4)
   }else if(kind==='wall'){
     const o=houses[4].all.find(o=>!o.dead&&!o.interior&&o.type==='wall'&&o.w>2.4&&o.h>2);
     see(o.x-3,o.y+1.5,o.z+9,o.x,o.y,o.z);solids=o.draw.slice(0,32);
     explodePiece(o,V(o.x,o.y,o.z),5.8)
   }else if(kind==='slope'){
     const roads=Longquan.route(),bend=roads[floor(roads.length*.37)],at=V(bend.x,Longquan.ground(bend.x,bend.z),bend.z);
     see(at.x-2,at.y+4,at.z+9,at.x,at.y,at.z);
     cutStone(at,3.6)
   }else if(kind==='one'||kind==='blocks'){
     see(-574,2.62,-50,-574,.6,-59);
     const n=kind==='one'?1:30,[,t,c]=blockSet[0];
     for(let i=0;i<n;i++){
       const o=piece(null,'block',-576+i%5,.5+floor(i/10),-59+floor(i/5)%2,.997,.997,.997,c,t);
       blocks.push(o);solids.push(...o.draw);
       makeBlock({o,p:V(o.x,o.y,o.z)},true)
     }
   }else if(kind==='tower'){
     const b=houses[4],l=0,v=V(sin(-2.36),0,cos(-2.36)),pivot=V(b.x+v.x*b.w*.32,.14,b.z+v.z*b.d*.32);
     see(b.x-b.w*.89,12.41,b.z-b.d*1.95,b.x,3,b.z,56);
     const a={b,l,v,pivot,axis:V(v.z,0,-v.x),t:0,speed:1,secondary:false,landed:false,list:[]};
     for(const o of b.all)if(!o.dead&&!o.falling&&!o.interior&&o.l>=l){
       o.init=V(o.x,o.y,o.z);o.falling=true;a.list.push(o);
       if(o.draw[0]&&o.solid&&!o.streetTag&&meshVolume(o.draw[0])>=.061)solids.push(o.draw[0])
     }
     buckle(a,pivot);b.fall=a;b.active=l;cascades.push(a)
   }
   sample.source=solids.reduce((s,r)=>s+meshVolume(r),0);
   sample.start=measure(rubble,true);
   advance(kind==='tower'?870:495);
   sample.end=measure(rubble);sample.pile=bed();sample.gl=renderer.getContext().getError();
   return sample
 };
 window.nightShot=()=>{setHour(23,true);paint();return renderer.getContext().getError()}
}
const capture='gravel=new Batch(face,19000,true,true,false);';
let game=unpack(build());
assert.ok(game.includes(capture));
game=game.replace(capture,capture+'window.gravelMeter=gravel;window.beds=[];')
 .replace('const deck=flight?mix(q.deck,flight.to,flight.drop):q.deck;',"$&window.deckHere=deck;")
 .replace('gravel.add(m1,c,t,1,1,k)',"window.beds[gravel.mesh.count]=window.deckHere;$&")
 .replace('\n})();</script>',()=>'\n('+exercise+')();\n})();</script>');
const page=join(dir,'sediment.html'),steps=join(dir,'steps.txt'),cases=[];
writeFileSync(page,pack(game));
for(const tier of [3,0])for(const kind of ['ground','slope','tree','one','blocks','wall','tower'])cases.push({tier,kind});
const cmds=cases.flatMap(({tier,kind})=>{
 const q=['sample("'+kind+'",'+tier+')',':grab '+join(dir,kind+tier+'.png')];
 if(kind==='ground')q.push('nightShot()',':grab '+join(dir,'night'+tier+'.png'));
 return q
});
writeFileSync(steps,cmds.join('\n'));
console.log(dir);
const proc=spawnSync(process.argv[2],[page,steps,'1280','720',join(dir,'profile')],{encoding:'utf8',windowsHide:true,timeout:360000});
if(proc.error)throw proc.error;
writeFileSync(join(dir,'log.txt'),proc.stdout+'\n'+proc.stderr);
assert.equal(proc.status,0,proc.stderr);
const raw=proc.stdout.trim().split(/\r?\n/);
assert.equal(raw.at(-1),'Check [[],0]');
const out=raw.slice(1,-1).map(JSON.parse).filter(s=>s!==0);
writeFileSync(join(dir,'results.json'),JSON.stringify(out,null,2));
assert.equal(out.length,cases.length);
for(const s of out){
 const {kind,tier,start,end,pile,source}=s,fail=kind+tier+' '+JSON.stringify(s);
 assert.equal(s.gl,0,fail);
 assert.ok(!start.open&&!end.open&&!end.point&&start.poseError<.00001,fail);
 if(kind==='ground'){
   assert.ok(start.count>=80&&!start.tetra&&!start.grass&&end.highest<1.8&&end.hover<.19,fail);
   assert.ok(Math.abs(pile.volume-start.loose)<.01,fail)
 }
 if(kind==='slope')assert.ok(start.count>0&&start.highest<1.96&&!end.point,fail);
 if(kind==='tree'||kind==='one'||kind==='wall'||kind==='blocks'){
   assert.ok(source>0&&Math.abs(start.loose/source-1)<.001,fail);
   if(kind==='tree'||kind==='one'||kind==='wall')assert.ok(!pile.faces&&end.count===start.count,fail)
 }
 if(kind==='blocks'||kind==='ground'||kind==='tower'){
   const ref=kind==='tower'?source:start.loose;
   assert.ok(pile.faces>0&&pile.height>.17,fail);
   assert.ok(Math.abs(pile.volume-pile.sourceVolume)<.001,fail);
   assert.ok(Math.abs(pile.integral/ref-1)<.08,fail)
 }
}
console.log('PASS',out.length,'low/high contact & volume cases',dir);
