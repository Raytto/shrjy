// Run the actual gun and delayed projectile paths on a landmark facade.
// The extra score trace and simulated connection exist in the test page only.
import {build,pack,unpack} from '../build.mjs';
import create from '../hosting/online/rubble.mjs';
import wings from '../hosting/online/rubble-avenue.mjs';
import {sceneDamage} from '../hosting/online/scene-damage.mjs';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'scene-damage-'));
const page=join(dir,'scene.html'),steps=join(dir,'steps.txt'),profile=join(dir,'profile');
const k='a2101',[x,z,limit]=wings[k];
function frames(gun,arena){
  let now=210000;
  const list=[],p={id:'qa',hp:80,x,z,firedGun:gun};
  const room=create({clock:()=>now,players:new Map([[p.id,p]]),modules:arena?{arena:{}}:{},
    send(){},broadcast(m){list.push(m)}});
  for(let i=0;i<Math.ceil(limit/sceneDamage.lotPower[gun]);i++){
    p.firedAt=now+=1250;
    room.handle(p,{t:'rubble.lot',k,x,z,hit:1048575});
  }
  return list
}
function exercise(){
 capturing=true;soundOn=false;
 const rn=RubbleNet;
 const set=(o,k,v)=>Object.defineProperty(o,k,{configurable:true,value:v});
 const b=CDPlaces.frontages.get('a2101').lots[0];
 const muzzle=V(b.x-32,19.76,b.z),target=V(b.x,19.76,b.z);
 const impacts=[],blast=rn.lotBlast,direct=rn.lotHit;
 rn.lotBlast=(p,r,f,s)=>{impacts.push([r,f,s?.gear.k]);return blast(p,r,f,s)};
 rn.lotHit=(o,p,f,s)=>{impacts.push(['direct',f,s?.gear.k]);return direct(o,p,f,s)};
 window.observed=[];
 window.initScene=()=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);BasinRain.choose(1);
   guard.touring=true;guard.nextIn=null;guard.learn=false;guard.orbMode=false;
   paused=false;director=null;gate='';mutedUI=true;
   CDRoads.update(b.x,b.z,4);
   Object.assign(player,{x:b.x-32,y:18,z:b.z,ground:false,fly:true});
   return {limit:b.limit,guns:Object.keys(arsenal),target:scanRay(muzzle,V(1,0,0),28,false)?.o?.parcel===b}
 };
 window.shotProbe=(k,rush)=>{
   rn.reset();window.observed=[];impacts.length=0;
   const heavy=k==='nova',gun=heavy?'pulse':k,g=guard;
   g.rushMode=rush;g.power=rush?2:1;g.unlocked[gun]=rush?arsenal[gun].hi:arsenal[gun].lo;
   g.shots=4;g.novaTime=0;g.trial=20;
   equip(gun);if(heavy)beltPick(2,true);
   cool=0;g.reload=0;
   camera.position.copy(muzzle);camera.lookAt(target);camera.updateMatrixWorld();
   const combat=heavy?novaPower(g):g.gear.hit;
   useAt(W/2,H/2);
   // Switching weapons before the delayed hit must not reassign the shot.
   if(heavy||podShots.length||vortices.length)equip('pulse');
   for(let i=0;i<38;i++){
     flyEffects(.04);battleEffects(.04);updateVortex(.04)
   }
   return {k,rush,combat,shots:g.shots-4,score:window.observed.slice(),impacts:impacts.slice(),
     pending:podShots.length+vortices.length+flying.length,gl:renderer.getContext().getError()}
 };
 window.replayShots=(arena,rows)=>{
   const before=Object.getOwnPropertyDescriptors(Online);
   try{
     set(Online,'arena',arena);set(Online,'me',{id:'qa',hp:80});
     rn.join();window.observed=[];
     const falls=[];
     for(const row of rows){rn.receive(row);falls.push(!!b.down)}
     return [falls,window.observed.slice(),renderer.getContext().getError()]
   }finally{rn.reset();Object.defineProperties(Online,before)}
 };
 window.streetBed=()=>{
   const before=Object.getOwnPropertyDescriptors(Online),states=Object.getOwnPropertyDescriptors(Arena);
   const result=[];
   try{
     for(const [mode,x] of [['solo',-573],['street',-571],['live',-569]]){
       const z=-59;
       set(Online,'arena',mode==='live');set(Arena,'live',true);
       if(mode==='solo')rn.reset();else rn.join();
       const row=[],pos=()=>Peak.ray(V(x,4,z),V(0,-1,0),11).y;
       const drill=()=>cutStone(V(x,pos(),z),.81,3.04,true,true);
       row.push(drill(),smallHit(pavementAt(x,z),V(x,.05,z),.54,streetShot('pulse')),pos());
       for(let i=0;i<4;i++){
         const h=scanRay(V(x,1.5,z),V(0,-1,0),11,false);
         row.push(h.o?.terrain?smallHit(h.o,h.p,.81,streetShot('pulse')):null,pos())
       }
       result.push(row)
     }
     return result
   }finally{rn.reset();Object.defineProperties(Online,before);Object.defineProperties(Arena,states)}
 };
 window.roundCheck=()=>{
   const before=Object.getOwnPropertyDescriptors(Online),states=Object.getOwnPropertyDescriptors(Arena);
   const pos=V(0,321,0);
   try{
     const statesOut=[];
     for(const mode of ['waiting','live','street','solo']){
       const match=mode==='live'||mode==='waiting';
       set(Online,'arena',match);set(Arena,'live',mode==='live');
       if(mode==='solo')rn.reset();else rn.join();
       const x=statesOut.length*15,p=pos.clone().add(V(x,0,0));
       const make=(dx,dz)=>piece(null,'block',p.x+dx,p.y,p.z+dz,.93,.93,.93,0xabcdef,51);
       const parts=[make(0,0),make(1.9,0),make(2.7,0),make(0,5)];
       smallHit(parts[3],V(p.x,p.y,p.z+5),.54,streetShot('pulse'));
       weaponStrain(p,1.6,4,streetShot('fan'));
       statesOut.push(parts.map(o=>!!o.dead))
     }
     return statesOut
   }finally{rn.reset();Object.defineProperties(Online,before);Object.defineProperties(Arena,states)}
 };
}
const point='v.score=score;v.hits.push({mark,amount});';
const html=unpack(build()).replace(point,'window.observed?.push([j.k,score]);'+point)
 .replace('\n})();</script>',()=>'\n('+exercise+')();\n})();</script>');
assert(html.includes('window.observed?.push'));
const guns=Object.keys(sceneDamage.lotPower),seq=['initScene()'];
for(const g of [...guns,'nova'])for(const rush of [false,true])seq.push('shotProbe("'+g+'",'+rush+')');
for(const g of guns)for(const arena of [false,true])seq.push('replayShots('+arena+','+JSON.stringify(frames(g,arena))+')');
seq.push('roundCheck()','streetBed()');
writeFileSync(page,pack(html));writeFileSync(steps,seq.join('\n'));
console.log(dir);
try{
 const r=spawnSync(process.argv[2],[page,steps,'1088','612',profile],{encoding:'utf8',windowsHide:true,timeout:170000,maxBuffer:4000000});
 if(r.error)throw r.error;
 writeFileSync(join(dir,'test.log'),r.stdout+'\n'+r.stderr);
 assert.equal(r.status,0,r.stderr+r.stdout.slice(-590));
 const raw=r.stdout.trim().split(/\r?\n/);
 assert.equal(raw.at(-1),'Check [[],0]');
 const data=raw.slice(1,-1).map(JSON.parse);
 const init=data.shift();
 assert.deepEqual(init.guns.sort(),[...guns].sort());assert.equal(init.limit,limit);assert(init.target);
 const seen={};
 for(const gun of [...guns,'nova']){
   const pair=data.splice(0,2),power=sceneDamage.lotPower[gun==='nova'?'shell':gun];
   for(const q of pair){
     assert.equal(q.k,gun);assert.equal(q.shots,1,JSON.stringify(q));assert.equal(q.gl,0);
     assert.deepEqual(q.score,[[k,power]],JSON.stringify(q));assert.equal(q.pending,0)
   }
   assert.deepEqual(pair[0].impacts,pair[1].impacts,gun+' XP or rush changed structural damage');
   assert(pair[1].combat>pair[0].combat,gun+' lost combat upgrade');
   seen[gun]=pair[0].impacts
 }
 assert.deepEqual(seen.nova,seen.shell);
 for(const gun of guns){
   const power=sceneDamage.lotPower[gun],n=Math.ceil(limit/power);
   const both=data.splice(0,2);
   assert.deepEqual(both[0],both[1],gun);
   assert.deepEqual(both[0],[Array.from({length:n},(_,i)=>i===n-1),
     Array.from({length:n},(_,i)=>[k,Math.min(limit,(i+1)*power)]),0],gun)
 }
 assert.deepEqual(data.shift(),[[false,false,false,false],...Array(3).fill([true,true,false,true])]);
 const layers=data.shift();
 for(const row of layers){
   assert.deepEqual(row.filter((v,i)=>i<2||i%2),[0,1,1,1,1,0],JSON.stringify(layers));
   assert(row[2]<-1&&row[4]===-2&&row[6]===-3&&row[8]===-4&&row[10]===-4,JSON.stringify(layers))
 }
 assert.deepEqual(layers[0],layers[1]);assert.deepEqual(layers[1],layers[2]);
 assert.equal(data.length,0);
 console.log('PASS 24 solo shots, 22 room replays, round admission, direct hit and blast edge. Shell',seen.shell)
}finally{await rm(profile,{recursive:true,force:true,maxRetries:8,retryDelay:220})}
