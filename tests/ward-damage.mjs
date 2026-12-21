// Drive the assembled game via its regular race menus. Destructive probes
// and camera placement live only inside the temporary WebView2 fixture.
import {build,pack,unpack} from '../build.mjs';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
function exercise(){
 capturing=true;soundOn=false;
 const draw=()=>display(1/60);
 const dt=1/60;
 let count=0;
 const check=(ok,msg)=>{if(!ok)throw Error(msg);count++};
 const tap=code=>{
   for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true,cancelable:true}))
 };
 const action=(id,base)=>{
   closestActors();syncUI();draw();
   const letter=typeof SceneKeys==='undefined'?base:SceneKeys.label(id,base);
   if(!/^[EFRTG]$/.test(letter))throw Error('Missing race action '+id);
   tap('Key'+letter)
 };
 const ready=()=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);BasinRain.choose(1);
   guard.touring=true;guard.nextIn=1020;guard.learn=false;setHour(13,true)
 };
 function quit(id,q){
   const c=vehicle,src=c&&[c.x,c.y,c.z];
   check(race&&c&&RaceProtection.active()&&RaceProtection.banned(false),id+' missing starter '+gate);
   check(q.inside(c.x,c.y,c.z,1.03),id+' start outside '+src);
   const shots=guard.shots,clip=guard.clip;
   cool=0;tap('KeyK');useAt(W/2,H/2);fireGuard(W/2,H/2);
   check(guard.shots===shots&&guard.clip===clip,id+' could fire');
   endRace();
   check(!race&&vehicle===c&&!RaceProtection.active()&&!RaceProtection.banned(false),id+' still racing after exit');
   check(!q.inside(c.x,c.y,c.z,.5),id+' inside after exit');
   const floor=floorAt(c.x,c.y+.12,c.z),wet=overWater(c.x,c.z)&&c.y<currentAt(c.x,c.z).h+.28;
   check(Number.isFinite(floor)&&abs(c.y-floor)<.45&&!wet,id+' unsafe floor '+[c.x,c.y,c.z,floor,wet]);
   check(!obAt(c.x,c.y+.07,c.z,.87,1.4,.22),id+' obstacle '+[c.x,c.y,c.z]);
   check(hypot(c.x-player.x,c.z-player.z)<.12&&c.sp===0&&!c.ptrail,id+' position sync');
   const d=hypot(c.x-src[0],c.z-src[2]);check(d>1,id+' did not move');
   for(let j=0;j<15;j++)simulate(dt);
   check(!q.inside(c.x,c.y,c.z,.4)&&!carWater(c)&&!c.dead&&abs(c.y-floor)<.68,id+' unstable exit '+[c.x,c.y,c.z]);
   return [id,...[d,c.x,c.y,c.z].map(z=>round(100*z)/100)]
 }
 window.exitTrials=()=>{
   ready();const rows=[];
   for(let i=0;i<rallyRoutes.length;i++){
     runRace(i);const r=rallyRoutes[i];
     rows.push(quit(r.id,RaceWard.rally(r,terrainDeck)))
   }
   return {rows,count}
 };
 window.exitCircuit=()=>{
   const rows=[];
   for(const q of [...Circuits.venues,GlobalTrack,...RouteCup.courses]){
     const street=!!q.gates,id=q.key||q.id||'global';
     ready();warpDistrict(q===GlobalTrack?GrandPrix.pinId:q.pin??districts.find(k=>k.short.includes(q.name)).id);
     for(let j=0;j<11;j++)simulate(dt);
     if(street||q===GlobalTrack){action('ride','F');for(let j=0;j<9;j++)simulate(dt)}
     action('race','E');check(gate==='cup',id+' opening '+gate);
     if(q.ring)$('sheet').querySelector('[data-stage="'+id+'"]').click();
     const el=$('sheet').querySelector(street?'[data-stage="start"]':'[data-cup="start"]');
     check(el&&!el.disabled,id+' start button');
     el.click();draw();rows.push(quit(id,RaceWard.local(q)))
   }
   return {rows,count}
 };
 window.wardDamage=()=>{
   ready();warpDistrict(Circuits.kart.pin);draw();
   const q=RaceWard.local(Circuits.kart),test=V(Circuits.kart.ox,Circuits.kart.level,Circuits.kart.oz+14);
   const decks=parts.filter(o=>o.deck&&!o.dead&&o.via==='kart'&&q.inside(o.x,o.y,o.z));
   const rails=parts.filter(o=>o.raceRail&&!o.dead&&q.inside(o.x,o.y,o.z));
   const nearest=a=>a.sort((l,r)=>test.distanceToSquared(l)-test.distanceToSquared(r))[0];
   const deck=nearest(decks),rail=nearest(rails);
   check(deck&&rail&&decks.length>20&&rails.length>30,'missing surfaces '+[decks.length,rails.length]);
   const p=V(deck.x,deck.top+.04,deck.z),o=V(deck.x,deck.top+10.47,deck.z),dir=V(0,-1,0);
   const direct=()=>gameCast(o,dir,14,6.3,.2,false);
   const open=direct();
   check(open.wall.o===deck||open.wall.o?.deck,'uncovered ray failed '+JSON.stringify([p,open.wall.o?.type,open.wall.d]));
   const bystander=crowd.find(c=>!c.seated&&!c.walkId);
   check(!!bystander,'missing pedestrian');
   Object.assign(bystander,{x:test.x,y:test.y,z:test.z});
   const countBroken=()=>[...decks,...rails].filter(o=>o.dead).length;
   // Already-launched round and pedestrians precede race activation.
   podShots.push({start:o.clone(),p:o.clone(),end:p,time:.04,life:.04,h:0,c:0x30f3ea,dmg:180,r:6});
   RaceProtection.sync({tracks:['kart'],clear:'kart'});
   check(!RaceProtection.inside(bystander,.35),'failed bystander relocation');
   check(RaceProtection.inside(rail)&&RaceProtection.part(deck),'unprotected real geometry');
   const guardHit=direct();
   check(guardHit.wall.shield&&guardHit.wall.d<open.wall.d-3&&guardHit.wall.n.y>.99,'no overhead shield');
   const before=podShots.length;
   battleEffects(.06);
   check(podShots.length===before-1&&!countBroken(),'in-flight shell');
   for(let j=0;j<18;j++){
     const spot=V(test.x+2*(j%4),test.y+1,test.z);
     detonate(spot,6,15,true);blastAt(spot,420,6,0xffae21,'shell');singularity(spot,{r:7,dmg:80})
   }
   check(!countBroken()&&!vortices.length,'splash breach');
   check(strain(p,4,11,true)===0&&smallHit(rail,p,2)===0,'damage issued');
   explodePiece(deck,p,12,false,true);explodePiece(rail,p,12,false,true);
   check(!deck.dead&&!rail.dead&&!countBroken(),'direct destruction');
   const panels=()=>scene.children.filter(m=>m.isMesh&&m.material?.uniforms?.age&&m.material.transparent&&m.material.depthWrite===false);
   RaceProtection.draw();draw();
   const pool=panels().length;check(pool>0&&pool<=12,'shield pool '+pool);
   RaceProtection.sync({tracks:[]});RaceProtection.draw();
   check(!RaceProtection.active()&&!panels().some(m=>m.visible),'late shield after settlement');
   const post=direct();
   check(post.wall.o===open.wall.o&&abs(post.wall.d-open.wall.d)<.01,'late shadow');
   detonate(p,5.51,14.8,true);
   const destroyed=countBroken();
   check(deck.dead&&destroyed>0,'same deck survived settlement '+destroyed);
   return {count,deck:decks.length,rail:rails.length,protected:0,after:destroyed,depth:open.wall.d,
      intercept:guardHit.wall.d,pool,gl:renderer.getContext().getError()}
 };
 window.wardCall=k=>{try{return window[k]()}catch(e){return {failure:String(e),stack:e.stack?.slice(0,410)}}}
}
const root=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'ward-damage-'));
const html=unpack(build()).replace('\n})();</script>',()=>'\n('+exercise+')();\n})();</script>');
const page=join(root,'game.html'),script=join(root,'calls.txt'),steps=['exitTrials','exitCircuit','wardDamage'];
writeFileSync(page,pack(html));
writeFileSync(script,steps.map(k=>'wardCall("'+k+'")').join('\n')+'\n');
const p=spawnSync(process.argv[2],[page,script,'1152','648',join(root,'profile')],{encoding:'utf8',windowsHide:true,timeout:200000});
if(p.error)throw p.error;
writeFileSync(join(root,'report.txt'),p.stdout+'\n'+p.stderr);
console.log(root,p.status,p.stdout.slice(-1730));
assert.equal(p.status,0);
const lines=p.stdout.trim().split(/\r?\n/);
assert.equal(lines.at(-1),'Check [[],0]');
const results=lines.slice(1,-1).map(s=>JSON.parse(s));assert.equal(results.length,3);
for(const row of results)assert.ok(row&&!row.failure,JSON.stringify(row));
assert.equal(results[0].rows.length,6);assert.equal(results[1].rows.length,9);
assert.equal(results[2].gl,0);assert(results[2].after>results[2].protected);
console.log('PASS',results[2].count,'checks');
