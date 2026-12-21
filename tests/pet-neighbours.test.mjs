// Real street formation, prompts, articulated pet rigs and carrier shell.
// Flat, dry ground, transport, audio sink and camera are fixtures.
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {Script,runInNewContext} from 'node:vm';
const root=new URL('../',import.meta.url);
const read=name=>readFileSync(new URL(name,root),'utf8');
const part=name=>read('src/gameplay/city-life/'+name+'.js');
const play=name=>read('src/gameplay/street-play/'+name+'.js');
const T=runInNewContext(read('vendor/three.min.js')+';T',{AbortController,console});
const artists=read('src/actors.js'),city=read('src/citylife.js'),stage=part('stage'),talk=part('speech');
const source=new Script([
 read('src/core.js').split('const StreetStart=')[0],
 artists.slice(artists.indexOf('const localFrame='),artists.indexOf('const genders=')),
 city.slice(city.indexOf('function unit('),city.indexOf('let lastMonster')),
 part('neighbours'),part('locals-lines'),part('locals-city-lines'),part('locals'),
 talk.slice(talk.indexOf('function exchange('),talk.indexOf('function reaction(')),
 stage.slice(0,stage.indexOf('function occupiedTiles(')),
 stage.slice(stage.indexOf('function walkGroup('),stage.indexOf('const pan=')),
 stage.slice(stage.indexOf('function use(p)')),
 part('pets-art').replace('if(action.patUntil>sim)(action.crown??=V())','if(action.patUntil>sim)(action.qaEyes??=V()).set(0,H,D+.013).applyMatrix4(head);if(action.patUntil>sim)(action.crown??=V())'),
 part('pets').replace('return {reset,draw,lead,','return {anchors,yards,reset,draw,lead,'),
 'const StreetPlay=(()=>{',play('encounters'),play('park'),play('pets'),
 'return {tick,draw,pose,down,up,site,active,reset,cancel,held,offer:()=>current?.offer}})();',
 '({S:StreetPets,pet:PetCircle.play,api:StreetPlay,walkGroup,sceneAt,near,use,M,trs,V})'
].join('\n'),{filename:'pets-runtime.js'});
const off=()=>false,on=()=>true;
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function setup(){
 const solids=[],domes=[],materials=[],arms=[],speech=[],tones=[],sent=[];
 const batch={add(m,c){
   assert(m.elements.every(Number.isFinite));solids.push([c,...m.elements])
 }};
 class Batch{
   constructor(geom,cap,dynamic,cast,mirror,mat){materials.push({geom,cap,dynamic,cast,mirror,mat})}
   add(m,c){assert(m.elements.every(Number.isFinite));domes.push([c,...m.elements])}
 }
 const parameter=()=>{
   const path=[];
   return {path,setValueAtTime(v,t){path.push([v,t])},exponentialRampToValueAtTime(v,t){path.push([v,t])}}
 };
 const ac={state:'running',currentTime:2,
   createPeriodicWave:(_real,imag)=>Array.from(imag),
   createOscillator(){
     return {frequency:parameter(),setPeriodicWave(wave){this.vowel=wave},connect(filter){this.filter=filter},start(t){this.startAt=t},
       stop(t){this.stopAt=t;tones.push(this)}}
   },
   createGain:()=>({gain:parameter(),connect:off}),
   createBiquadFilter:()=>({Q:{},frequency:parameter(),connect(g){this.output=g}})
 };
 const player={x:0,y:0,z:0,a:0},camera={position:{...player}};
 const groups=[],clock={now:0};
 const g={T,sim:0,player,groups,camera,ac,master:{},Batch,vehicle:null,dyn:batch,loose:batch,frag:batch,
   guard:{},wheel:batch,paused:false,hudPause:false,modeCam:0,cursorPanel:false,mutedUI:false,viewer:false,director:false,
   Online:{active:true,connected:true,send:m=>sent.push(m)},OrbTeam:{held:off},CampusCS:{active:off},
   RiverSport:{active:off},Subway:{active:off},Takeover:{active:off},isPlacing:off,
   BasinRain:{mode:()=>1},uniforms:{shower:{value:{x:0,z:0}}},overWater:off,blip:gap,hiss:off,sfx:off,
   playSoundNow:()=>!g.muted,GuixiGarden:{P:(x,z)=>[x,z]},budget:{tier:2},cells:new Map(),
   sector:(i,j)=>i*16384+j,span:22,gate:'',race:false,shootout:false,busyScene:null,FixedBenches:{active:[]},
   polar:Array.from({length:8},(_,i)=>[Math.sin(i*Math.PI/4),Math.cos(i*Math.PI/4)]),
   MarketMoves:{clock:()=>clock.now,slot:q=>({online:true,spice:q.key,kind:'stroll'}),open:off},
   spotDistance:(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2,stationClear:on,
   People:{of:()=>1,detail:()=>0,art:{arm(style,F,s,a,b,c){
     assert([a,b,c].every(v=>v.toArray().every(Number.isFinite)));arms.push(s)
   }}},currentAt:()=>({h:0}),floorAt:()=>0,obAt:off,baseAt:()=>null,
   alive:on,directSun:on,inGameTime:()=>12,seatsInSun:on,occupiedPatch:off,english:()=>!!g.en,
   speak(n,pair,k,priority){speech.push({actor:n.id,line:pair[g.en?1:0],k,priority});return true},
   reaction:off,able:on,voice:null,MetroMap:{stops:[]},guixi:off,isBright:on,
   bestLine:()=>['今天出来走两圈。','Out for a walk.']};
 const {S,M,trs,pet,api,walkGroup,sceneAt,near,use}=source.runInNewContext(g);
 g.CityLife={pet,near,encounter:(n,line)=>g.speak(n,line,'pet',2)};
 function advance(s,hz=60,visit){
   const n=Math.ceil(s*hz),dt=s/n;
   for(let i=0;i<n;i++){
     clock.now+=dt;g.sim+=dt;ac.currentTime+=dt;
     for(const o of groups)walkGroup(o);
     S.tick(dt,player);if(g.play)api.tick(dt);visit?.()
   }
 }
 function activate(i){
   const a=S.anchors[i+4];
   Object.assign(player,{x:a.x+8.2,z:a.z+5.9});
   Object.assign(camera.position,{x:a.x,z:a.z});
   assert(S.place(player,'sun'),'anchor '+i);advance(.14);
   assert.equal(groups[0].key,a.key);
   return groups[0]
 }
 function approach(n,d=1.34){
   Object.assign(player,{x:n.x+Math.sin(n.a)*d,z:n.z+Math.cos(n.a)*d,a:-n.a});
   Object.assign(camera.position,player);
   S.tick(.001,player)
 }
 function draw(n,chat=false){
   solids.length=domes.length=arms.length=0;
   const f=trs(M(),n.x,n.y+.84,n.z,1,1,1,n.a);
   const used=S.lead(n,f,chat);
   if(used)assert.deepEqual(arms.slice().sort(),[-1,1]);
   return {count:solids.length,clear:domes.length,used,model:solids.slice()}
 }
 return {S,g,clock,groups,sceneAt,near,use,advance,activate,approach,draw,tones,speech,materials,ac,sent,api,solids}
}
for(const hz of [24,60,120])test('Six real groups stay on their checked patch, run back to heel and meet · '+hz,()=>{
 const modes=new Set(),coats=new Set(),cats=new Set(),rear=new Set();
 for(let i=0;i<6;i++){
   const {activate,advance}=setup(),o=activate(i);
   assert(o.petGroup&&o.walk&&o.people.length>=2&&o.people.length<=3);
   rear.add(o.people.at(-1).hound.id);
   if(i===0)assert(o.people.every(n=>n.hound.mode==='dog'));
   const seen=new Set();
   advance(17.2,hz,()=>{
     for(const n of o.people){
       const h=n.hound;
       modes.add(h.mode);coats.add(h.id);
       assert(gap(n,o)<o.r-.58);assert(gap(h,o)<o.r-.31);
       if(h.carried){assert.equal(gap(h,n),0);continue}
       if(h.cat)cats.add(h.id);
       const d=gap(n,h);assert(d>.425&&d<1.65,'lead '+d);
       if(h.speed>2.12)seen.add('sprint');if(h.returning)seen.add('returning');
       if(h.sit&&h.paw>.33)seen.add('paw');if(h.sniff>.8)seen.add('sniff');if(h.shake>.62)seen.add('shake');
       for(const p of o.people)if(n!==p)assert(gap(n,p)>1.45)
     }
   });
   assert.equal(seen.size,5,[i,...seen].join(' '))
 }
 assert.deepEqual([...modes].sort(),['cat','catPack','dog','dogPack','hug']);
 assert.equal(coats.size,8);assert.equal(cats.size,3);
 assert.equal(rear.size,6);assert.equal([...rear].filter(id=>id<4).length,4)
});
test('Carriers have one shared transparent rounded pane. Fur, paw and gaze animate at close range',()=>{
 for(const i of [1,2,3,4]){
   const {activate,advance,draw,g,materials,S}=setup(),o=activate(i),n=o.people[1],h=n.hound;
   const close=draw(n);assert(close.used===2&&close.count>24&&close.count<112);
   advance(.42);const talking=draw(n,true);assert.notDeepEqual(close.model,talking.model);
   if(h.mode.endsWith('Pack')){
     assert.equal(close.clear,1);assert.equal(materials.length,1);
     const {mat,geom,cap,dynamic,cast,mirror}=materials[0];
     assert(dynamic&&!cast&&!mirror&&cap<=16&&mat.transparent&&mat.depthTest&&!mat.depthWrite);
     assert(mat.opacity>.1&&mat.opacity<.3);assert.equal(geom.type,'SphereGeometry');
     geom.computeBoundingBox();assert(geom.boundingBox.max.z<.0001&&geom.boundingBox.min.z<-.49)
   }else assert.equal(materials.length,0);
   const blobs=[];S.shadows((...a)=>blobs.push(a));
   assert.equal(blobs.length,o.people.filter(p=>!p.hound.carried).length);
   g.camera.position.x=n.x+23;const medium=draw(n);
   assert(medium.count<close.count&&medium.clear===0);
   g.camera.position.x=n.x+44;assert.equal(draw(n).count,0)
 }
});
test('Chat focuses the approached pet owner, speaks in both languages, releases after a capture or removal',()=>{
 for(let i=0;i<6;i++){
   const {activate,advance,approach,g,near,use,speech,S}=setup(),o=activate(i);
   const ids=new Set(o.people.map(n=>n.id));assert.equal(ids.size,o.people.length);
   for(const n of o.people){
     for(const en of [false,true]){
       advance(.81);g.en=en;approach(n);
       assert.equal(o.petSpeaker,n);assert.equal(near(),o.stop);use(o.stop);
       const q=speech.at(-1);assert.equal(q.actor,n.id);assert.equal(q.k,'pet');
       assert.equal(/[\u4e00-\u9fff]/.test(q.line),!en);assert.equal(/[\u4e00-\u9fff]/.test(o.stop.title),!en);
       const count=speech.length;use(o.stop);assert.equal(speech.length,count)
     }
     const mode=n.hound.mode;
     n.captured=true;advance(.04);assert(!n.hound&&o.petSpeaker!==n);
     n.captured=false;advance(.055);assert.equal(n.hound.mode,mode);
     n.streetDown=true;advance(.04);assert(!n.hound);n.streetDown=false;advance(.04)
   }
   o.gone=1;advance(.04);assert(!o.petSpeaker&&!near()&&o.people.every(n=>!n.hound));
   o.gone=0;advance(.04);S.reset();assert(o.people.every(n=>!n.hound))
 }
});
test('Meow uses a fading voiced contour and a global audio cooldown. Gates, distance and mute silence it',()=>{
 for(const i of [1,2,3]){
   const {activate,advance,approach,tones,g,ac,S}=setup(),o=activate(i),n=o.people[1];
   advance(4);assert.equal(tones.length,0);approach(n);S.chat(n,2);advance(.62);
   assert.equal(tones.length,1);
   const voice=tones[0],freq=voice.frequency.path.map(([f])=>f);
   assert(voice.vowel[2]>.16&&voice.vowel[2]<.4&&voice.vowel[3]<voice.vowel[2]);
   assert(voice.stopAt-voice.startAt<.7&&freq[0]<freq[2]&&freq[2]>freq.at(-1));
   const env=voice.filter.output.gain.path.map(([v])=>v);
   assert(env[1]>.015&&env[1]<.11&&env.at(-1)<=.0001);
   for(let j=0;j<5;j++){S.chat(n,2);advance(.56)}assert.equal(tones.length,1);
   const due=()=>{approach(n);n.hound.callAt=g.sim;advance(.36)};
   g.muted=true;advance(4);due();assert.equal(tones.length,1);
   g.muted=false;g.gate='phone';due();assert.equal(tones.length,1);
   g.gate='';ac.state='suspended';due();assert.equal(tones.length,1);
   ac.state='running';due();assert.equal(tones.length,2)
 }
});
test('Carrier owners keep both their dog or cat lines and the regular stroll exchange',()=>{
 for(const i of [2,4]){
   const {S,activate,speech}=setup(),n=activate(i).people[1];
   assert(S.chat(n,2));assert.equal(S.chat(n,2),false);assert(S.chat(n,2));
   assert.notEqual(speech[0].line,speech[1].line);assert.equal(speech.length,2)
 }
});

test('Strollers finish their own chat without disabling nearby pets, companions or another walker',()=>{
 const modes=new Set();
 for(const en of [false,true])for(const i of [0,1,2,3,4]){
   const {g,activate,advance,approach,near,use,speech,api}=setup();
   g.en=en;g.play=true;g.player.p=-.3;
   const o=activate(i),owner=o.people[1],mode=owner.hound.mode;
   modes.add(mode);
   const call=n=>{advance(.694);approach(n);assert.equal(near(),o.stop);use(o.stop)};
   for(let j=0;j<3;j++)call(owner);
   assert.deepEqual(speech.map(s=>s.k),['pet',mode.endsWith('Pack')?'stroll':'pet','farewell']);
   assert.equal(speech[2].actor,owner.id);
   assert.equal(/[\u4e00-\u9fff]/.test(speech[2].line),!en);
   advance(.81);approach(owner);assert.equal(near(),null);use(o.stop);assert.equal(speech.length,3);
   call(o.people[0]);assert.equal(speech.length,4);assert.equal(speech[3].actor,o.people[0].id);
   const disc=o.disc;assert(disc);
   Object.assign(g.player,{x:disc.x,z:disc.z+.92,a:0});
   advance(.056);assert(api.active('f'));
   assert(api.down('f'));advance(.55);assert(api.up('f'));assert.equal(api.site('pet').disc,disc)
 }
 assert.deepEqual([...modes].sort(),['cat','catPack','dog','dogPack','hug'])
});
function outing(i=0,hz=60){
 const state=setup(),{g,activate,advance,S,api,draw}=state;
 g.play=true;
 const p=g.player;p.p=-.54;
 const o=activate(i),q=api.site('pet');
 function go(x,z,a=0){Object.assign(p,{x,z,a});advance(.05,hz)}
 function hold(k,t=.06,source='keys'){
   assert(api.down(k,source),'no '+k+' '+JSON.stringify(api.offer()));
   advance(t,hz);assert(api.up(k,source));advance(.058,hz)
 }
 const pickup=()=>{
   go(o.disc.x,o.disc.z+.86);assert.equal(q.pick,o);
   hold('f',.52,23);assert.equal(q.disc,o.disc)
 };
 function frame(){
   for(const n of o.people)if(n.hound)draw(n);
   S.draw();api.draw()
 }
 return {...state,p,o,q,go,hold,pickup,frame}
}
for(const hz of [24,60,120])test('One disc follows the throw, retrieval, moving player and a second throw · '+hz,()=>{
 const {p,q,o,advance,api,hold,pickup,frame,sent}=outing(0,hz);
 const first=o.disc;pickup();assert(api.active('e'));frame();assert(api.pose());
 assert(api.down('f',56));advance(.61,hz);assert(!api.up('f','keys'));api.cancel(56);advance(.048,hz);
 assert(!q.flying&&q.disc===first&&!q.throws);
 for(const i of [1,2]){
   hold('f',i===1?.09:.92,i===1?'pad':'keys');
   assert(q.flying&&q.chase?.phase==='out'&&q.chase.h.fetch===q.chase);
   const dog=q.chase.h,range=gap(q.flying.end,p);
   assert(i===1?range<4.24:range>5.99);assert(api.pose());
   const states=new Set();let apex=0,mouth=0;
   advance(4.08,hz,()=>{
     if(q.flying)apex=Math.max(apex,q.disc.y);
     if(q.chase)states.add(q.chase.phase);
     if(q.chase?.phase==='back'&&mouth<6){
       frame();assert(gap(q.disc,q.chase.mouth)<.001);mouth++;
       if(mouth===4)p.x+=.47
     }
   });
   assert(apex>1.15);assert(mouth===6);assert(states.has('out')&&states.has('back')&&states.has('wait'));
   assert.equal(q.returns,i);assert.equal(q.throws,i);assert.equal(q.disc,first);frame();
   assert.equal(o.disc,first);assert(gap(dog,p)<1.3);
   assert(!q.flying&&api.active('f')&&api.active('e'))
 }
 hold('e');assert(!q.disc&&!q.flying&&o.disc===first);advance(3.4,hz);
 assert(!q.chase&&o.people.every(n=>!n.hound.fetch));assert.deepEqual(sent,[])
});
test('Walkers, cradled cats and both carriers accept pats at the head',()=>{
 for(const i of [0,1,2,3,4]){
   const {g,o,q,api,go,frame,hold,advance,speech}=outing(i);
   const n=o.people[1],h=n.hound;
   if(h.carried){
     const dir=h.mode==='hug'?1:-1;
     go(h.headX+dir*.79*Math.sin(n.a),h.headZ+dir*.79*Math.cos(n.a),dir>0?-n.a:Math.PI-n.a);
     assert(q.pets.some(v=>v.h===h));assert(!h.fetch)
   }else go(h.x,h.z+.73);
   assert.equal(q.pet,h);assert.match(api.offer().f[1],h.cat?/cat/:/dog/);
   hold('f');assert(q.pat===h&&q.touching>0&&h.patUntil>g.sim&&api.pose());
   frame();assert(h.crown?.y>.28);assert.equal(speech.at(-1)?.k,'pet');
   if(h.carried){
     assert(h.crown.y>n.y+.95);assert(Math.hypot(h.crown.x-h.headX,h.crown.z-h.headZ)<.27)
   }
   advance(1.01);assert(!q.pat);
   if(h.cat)assert(g.ac.currentTime>2)
 }
});
test('Walk up, turn sideways, pat and back out. A fence cancels even a held key',()=>{
 const {g,S,api,advance}=setup();g.play=true;
 const h={x:0,y:0,z:0,X:0,Z:0,A:0,a:0,id:4,key:42,t:0,cat:true,callAt:99};
 S.yards.push(h);
 function stand(d,angle=0){
   Object.assign(g.player,{x:h.X,z:h.Z+d,p:-.4,a:angle});
   api.tick(.016)
 }
 const q=()=>api.site('pet');
 stand(2.7);assert(!q().invite&&!q().pet);
 stand(2.4);assert(q().invite===h&&!q().pet);
 stand(1.85);assert(q().pet===h&&!q().invite);
 stand(1,Math.PI/2);assert.equal(q().pet,h);
 stand(.83);assert(api.down('f'));
 const ob=g.obAt;g.obAt=()=>true;
 stand(.84);assert(!q().pet&&!q().invite);
 api.up('f');assert(!q().pat);
 g.obAt=ob;stand(.84);
 assert(api.down('f'));assert(api.up('f'));assert(q().pat===h);
 g.gate='phone';advance(.1);assert(!api.active()&&!q().pat)
});
test('Off-leash cats keep their own patch and never chase a disc',()=>{
 const {g,S,api,advance,tones}=setup();g.play=true;
 const cat={x:0,z:0,y:0,X:.62,Z:.46,id:4,key:336,a:0,A:0,t:0,cat:true,callAt:99};
 S.yards.push(cat);Object.assign(g.player,{x:.62,z:1.48,p:-.44});
 advance(.06);const q=api.site('pet');assert.equal(q.pet,cat);assert.equal(q.pick,cat);
 assert(api.down('f'));advance(.07);assert(api.up('f'));advance(.28);
 assert.equal(q.pat,cat);assert.equal(tones.length,1);S.draw();api.draw();
 assert(api.down('f'));advance(.57);assert(api.up('f'));advance(.44);
 assert.equal(q.disc,cat.disc);assert(api.down('f'));advance(.06);assert(api.up('f'));advance(1.26);
 assert(!q.disc&&!q.chase&&!q.returns&&!cat.fetch&&cat.disc.z<-1.62);
 const d=cat.disc;Object.assign(g.player,{x:d.x,z:d.z+.73});advance(.064);assert.equal(q.pick,cat)
});
test('Obstructions, water, stops, owner capture, lost room and walking away release every hold',()=>{
 for(const why of ['wall','water','stop','capture','offline','away','map','reset']){
   const {o,q,p,g,hold,pickup,advance,api}=outing(0);
   pickup();const orig=g.obAt;
   if(why==='wall')g.obAt=(x,y,z)=>z<p.z-.31;
   if(why==='water')g.overWater=(x,z)=>z<p.z-.31;
   hold('f',.23);
   if(['wall','water'].includes(why)){
     assert(q.disc&&!q.throws&&!q.flying);g.obAt=orig;g.overWater=off;hold('e');continue
   }
   assert(q.chase);const c=q.chase;
   if(why==='stop')hold('e');
   if(why==='capture')c.n.captured=true;
   if(why==='offline')g.Online.connected=false;
   if(why==='away')p.x+=47;
   if(why==='map')g.gate='phone';
   if(why==='reset')api.reset();
   advance(1.58);assert(!q.disc&&!q.flying,why);advance(4.13);
   assert(!c.h.fetch&&!q.chase&&!q.lock,why);assert(o.disc)
 }
});

test('The swing starts where the disc was held. First person draws the glove and third person uses the real arm',()=>{
 for(const mode of [0,1]){
   const {g,q,api,advance,pickup,frame,solids}=outing();
   g.modeCam=mode;g.camera.aspect=.52;pickup();advance(.57);
   assert(api.down('f'));advance(.84);frame();
   assert.equal(solids.some(([c])=>c===0x1b2f41),!mode);
   const held={...q.disc};assert(api.up('f'));advance(.001);frame();
   assert(q.flying);assert(gap(held,q.flying)<.003&&Math.abs(held.y-q.flying.y)<.003);
   assert(api.pose());advance(.083);frame();
   assert(gap(held,q.disc)>.12);advance(.41);frame();
   assert(!api.pose()&&!solids.some(([c])=>c===0x1b2f41));assert(q.throws===1)
 }
});
test('A missing dog drops the disc where it was carrying it even without an intervening render',()=>{
 const {q,o,hold,pickup,advance}=outing(0);
 pickup();hold('f',.71);
 for(let j=0;j<166&&q.chase.phase!=='back';j++)advance(1/60);
 assert.equal(q.chase.phase,'back');advance(.24);
 const at={x:q.chase.x,z:q.chase.z};
 assert(gap(at,q.disc)>.46);
 q.chase.n.captured=true;advance(.041);
 assert(!q.chase&&!q.disc&&gap(o.disc,at)<.006)
});
test('A player cannot lose the disc across a fence or beyond the playable patch',()=>{
 for(const why of ['edge','wall']){
   const {g,q,p,o,hold,go,pickup}=outing(0);
   pickup();
   if(why==='edge')go(o.x,o.z-11.87);
   else g.obAt=(x,y,z)=>z<p.z-.162;
   hold('f',.34);assert(!q.flying&&q.disc);
   hold('e');assert(!q.disc&&gap(o.disc,p)<.108)
 }
});
test('A second walker carrying a pet stays the speaker, including in an ordinary stroll',()=>{
 const {g,groups,S,advance,sceneAt,approach,near,use,speech}=setup();
 const a={x:0,z:0,y:0,a:0,lawn:true,r:4.57};
 let count=0;
 for(let k=10;k<328&&count<4;k++){
   const o=sceneAt({...a,key:k},'sun');
   if(!o.walk||o.people.length<2)continue;
   const n=o.people.at(-1);n.variant=2;groups.length=0;groups.push(o);advance(.061);
   if(!n.hound?.mode.endsWith('Pack'))continue;
   approach(n);assert.equal(o.petSpeaker,n);assert(near()===o.stop);
   assert.notEqual(n.variant,2);use(o.stop);assert.equal(speech.at(-1).actor,n.id);
   assert.equal(S.chat(n,2),false);count++
 }
 assert.equal(count,4)
});

test('Two visitors agree on the room-clock meetup. Their own throws and reconnects do not move each other’s pets',()=>{
 const a=outing(0,60),b=outing(0,60);
 const step=(s,fa=60,fb=60)=>{a.advance(s,fa);b.advance(s,fb)};
 const scene=o=>o.people.map(n=>[n.id,n.x,n.z,n.a,n.hound.id]);
 const sync=()=>{
   const left=scene(a.o),right=scene(b.o);assert.equal(left.length,right.length);
   for(let i=0;i<left.length;i++)for(let j=0;j<left[i].length;j++)
     assert(Math.abs(left[i][j]-right[i][j])<1e-7)
 };
 sync();step(4.1,24,120);sync();
 const d=b.o.disc,at={x:d.x,z:d.z};
 a.pickup();b.advance(.628);sync();
 assert(a.api.down('f'));step(.32);assert(a.api.up('f'));step(.39,120,24);sync();
 assert(a.q.chase&&a.q.disc&&!b.q.disc&&!b.q.chase);
 assert(b.o.people.every(n=>!n.hound.fetch));assert.equal(gap(at,d),0);
 a.g.Online.connected=false;step(.32);assert(!a.q.disc&&!a.api.pose());
 a.g.Online.connected=true;step(4.71,24,60);sync();
 assert(!a.q.chase&&a.o.people.every(n=>!n.hound.fetch));
 assert.equal(gap(at,d),0);assert.deepEqual(a.sent,[]);assert.deepEqual(b.sent,[])
});

test('A narrow barrier blocks both the prompt and a held pickup or pat released from behind it',()=>{
 for(const action of ['pat','disc']){
   const {g,p,q,o,api,advance,go}=outing();
   const h=o.people[0].hound,target=action==='disc'?o.disc:h;
   go(target.x,target.z+.77);
   assert(action==='pat'?q.pet===h:q.pick===o);
   assert(api.down('f'));advance(action==='pat'?.041:.57);
   g.obAt=(x,y,z,r)=>Math.abs(z-(p.z-.24))<r+.01;
   assert(api.up('f'));advance(.041);
   assert(!q.disc&&!q.pat&&!q.pick&&q.pet!==h)
 }
});
test('A late obstacle or a deliberate stop leaves the flying disc at its last safe point',()=>{
 for(const stop of [false,true]){
   const {g,p,q,o,hold,pickup,advance,api}=outing();
   pickup();hold('f',.66);advance(.33);
   const at={x:q.disc.x,z:q.disc.z};
   assert(gap(at,p)>1.23&&q.flying);
   if(stop){
     assert(api.down('e'));assert(api.up('e'));assert(gap(at,o.disc)<.0001)
   }else{
     const fence=at.z-.352;
     g.obAt=(x,y,z,r)=>Math.abs(z-fence)<r+.01;
     advance(.38);assert(o.disc.z>fence&&gap(at,o.disc)<.36)
   }
   assert(!q.disc&&!q.flying&&q.returns===0);
   g.obAt=off;advance(5.8);assert(!q.chase)
 }
});
test('A dog stopped by a new fence does not warp through it or hand the disc through it',()=>{
 const {g,p,q,hold,pickup,advance}=outing();
 pickup();hold('f',.84);
 for(let i=0;i<178&&q.chase.phase!=='back';i++)advance(1/60);
 const c=q.chase,h=c.h;
 assert.equal(c.phase,'back');
 const fence=c.z+.77;
 assert(p.z-fence>2);
 g.obAt=(x,y,z,r)=>Math.abs(z-fence)<r+.01;
 advance(1.62,60,()=>assert(h.z<fence));
 assert(q.returns===0&&!q.disc&&q.chase?.phase==='home'&&h.fetch===c);
 const previous={x:h.x,z:h.z};g.obAt=off;
 advance(5.38,60,()=>{
   assert(gap(h,previous)<.234,'return speed capped before rejoining the leash');
   previous.x=h.x;previous.z=h.z
 });
 assert(!q.chase&&!h.fetch)
});

for(const hz of [24,60,120])test('The next cat gets its own first look above the thumb bar. Manual aim wins · '+hz,()=>{
 const {g,p,q,o,go,hold,advance,draw,api}=outing(1,hz);
 const frame=(n)=>{
   const h=n.hound;
   p.p=-.812;
   go(h.x+.98*Math.sin(h.a),h.z+.98*Math.cos(h.a),-h.a);
   assert.equal(q.pet,h);hold('f',.052);advance(.232,hz);
   draw(n);
   return h
 };
 frame(o.people[0]);advance(.953,hz);
 const n=o.people[1],h=frame(n);
 assert(p.p<-1.051,'new cat re-centred after dog '+p.p);
 for(const [w,height,bar] of [[852,393,244],[1152,648,451]]){
   const eye=new T.PerspectiveCamera(64,w/height,.05,2100);
   eye.position.set(p.x,p.y+1.727,p.z);eye.rotation.set(p.p,-p.a,0,'YXZ');eye.updateMatrixWorld();
   const a=h.qaEyes.clone().project(eye);
   const x=.5*w*(1+a.x),y=.5*height*(1-a.y);
   assert(a.z<1&&x>7&&x<w-7&&y>42&&y<bar-8,'eye position '+[x,y,bar])
 }
 p.p=-.46;advance(.061,hz);
 if(q.pet===h&&api.active('f'))hold('f',.048);
 advance(.4,hz);assert.equal(p.p,-.46)
});
