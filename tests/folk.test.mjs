import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script,runInNewContext} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';
import {characterFields} from '../hosting/online/character.mjs';
import {streetImpacts} from '../hosting/online/street-impacts.mjs';

const root=new URL('../',import.meta.url);
const read=file=>readFileSync(new URL(file,root),'utf8');
const core=read('src/core.js').split('const StreetStart=')[0];
const T=runInNewContext(read('vendor/three.min.js')+';T',{console,AbortController});
const world=['catalog','model','world'].map(name=>read('src/people/'+name+'.js')).join('\n')
 .replace('/*@character-fields*/{}','catalog');
const city=sourceReader(new URL('src/',root)).read('citylife.js')
 .replace('return {expo,park,booked,','return {lines,assemble,pitches,terraces,expo,park,booked,')
 .replace('return {tick,draw,reset,cheer,',
    'return {StreetCast,People,ChengduDress,NeighTalk,DistrictTalk,script,readSeed:()=>seed,speak,sceneAt,walkGroup,furnishings,freeTiles,candidate,baseAt,reserve,setWeather:k=>season=k,tick,draw,reset,cheer,');
const code=new Script([core,world,city,'CityLife'].join('\n'));
function setup(){
 const el={speech:{hidden:true},onToasts:{childElementCount:0}},meshes=[];
 const document={body:{append(e){el[e.id]=e},classList:{remove(){},toggle(){}}},getElementById:id=>el[id],
   createElement:()=>({dataset:{},style:{},append(){},setAttribute(){},querySelector(){return {}},
     addEventListener(){},classList:{remove(){},toggle(){}}})};
 class Batch{
   constructor(geo,cap){this.mesh={count:0};this.cap=cap}
   add(m,c){assert(Number.isInteger(c)&&m.elements.every(Number.isFinite));meshes.push([c,...m.elements]);this.mesh.count++}
 }
 const g={T,W:1280,H:720,document,window:{parkLanguage:{en:false}},sim:14,now:14,guard:{},
   player:{x:90,y:.035,z:-1765,a:Math.PI/2},camera:{position:{x:90,y:1.63,z:-1765}},
   budget:{tier:4},catalog:characterFields,OutfitTone:{},Batch,gate:'',paused:false,viewer:null,director:null,vehicle:null,
   crowd:[],monsters:[],Online:{peers:new Map()},FieldNet:{units:[]},ChengduStalls:{reset(){}},
   cars:[],obAt:()=>null,floorAt:()=>0,stationClear:()=>true,sunlight:{y:1},ranStep:()=>0,
   overWater:()=>false,CDRoads:{onRoad:()=>false},Angling:{pondLevel:()=>0},StreetTrikes:{vendor:()=>null},
   Subway:{active:()=>false},mutedUI:false,scanRay:()=>({d:Infinity}),race:null,shootout:null,aiming:false,
   talkEnd:0,playing:()=>false,inGameTime:()=>12,MetroMap:{stops:[]},BottleFlip:{holding:()=>false,sites(){}},BasinRain:{mode:()=>1},
   GuixiGarden:{P:(...a)=>a},uniforms:{solar:{value:{y:1}},shower:{value:{x:0,z:0}}}};
 const api=code.runInNewContext(g);api.reset();
 const cast=api.StreetCast;
 const team=()=>cast.assemble({...cast.pitches[0],y:.03},'cosplay',cast.pitches[0].cast);
 return {g,api,cast,team,meshes}
}
test('the exhibition cast uses four original silhouettes, complete limbs and fewer parts in the distance',()=>{
 const {g,api,team,meshes}=setup(),set=team();
 set.poseUntil=40;
 const seed=api.readSeed(),kits=new Set(),forms=new Set();
 for(const actor of set.people){
   const s=api.People.of(actor);kits.add(s.coat);
   assert.equal(s.bag,0);
   const draw=(lod,t)=>{
     g.sim=t;meshes.length=0;
     const f=new T.Matrix4(),head=new T.Matrix4().makeTranslation(0,.695,0);
     const face={lod};api.ChengduDress.wear(actor,f,head,face);
     const n=api.ChengduDress.pose(actor,f,head,lod);
     if(lod<2)assert.equal(n,2);
     return meshes.slice()
   };
   const close=draw(0,14),far=draw(2,14);
   assert(close.length>24&&close.length<117,actor.streetLook);
   assert(far.length>=8&&far.length<close.length*.7,actor.streetLook);
   forms.add(JSON.stringify(far.map(row=>row.slice(13,16))));
   assert.deepEqual(draw(0,14),close,'deterministic at same clock and frame');
   actor.down=1;assert.equal(api.ChengduDress.pose(actor,new T.Matrix4(),new T.Matrix4(),0),0)
 }
 assert.deepEqual([kits.size,forms.size],[4,4]);assert.equal(seed,api.readSeed())
});
test('a reused wardrobe or departing actor cannot leak costume accessories into an ordinary commuter',()=>{
 const {api,team}=setup();
 const n=team().people[1],first=api.People.of(n);
 delete n.streetLook;delete n.gathering;
 n.walkId='n5';n.styleId=undefined;n.work=true;n.role=1;
 const regular=api.People.of(n);assert.notEqual(regular,first);assert.notEqual(regular.coat,first.coat);
 Object.assign(n,team().people[1]);
 const again=api.People.of(n);
 assert.equal(again.coat,first.coat);assert.equal(again.hair,first.hair)
});
test('personality, conventional elder address and props match, without advancing the city RNG',()=>{
 const {g,api,cast,meshes}=setup(),seed=api.readSeed();
 const roles=new Set();
 for(const kind of ['grocery','fitness','outing']){
   const o=cast.assemble({x:1,y:.02,z:2,a:0,key:71},kind);
   for(const n of o.people){
     roles.add(api.NeighTalk.role(n));
     const skin=api.People.of(n);
     if(n.folk==='uncle'||n.folk==='aunt')assert(skin.elder);
     meshes.length=0;api.ChengduDress.wear(n,new T.Matrix4(),new T.Matrix4(),{lod:0});
     assert.equal(api.ChengduDress.pose(n,new T.Matrix4(),new T.Matrix4(),0),2);
     assert(meshes.length>=17&&meshes.length<102,n.streetLook)
   }
 }
 assert.equal(roles.size,3);assert.equal(api.readSeed(),seed);
 for(const [when,weather] of [[23,'night'],[8,'rain']]){
   g.inGameTime=()=>when;assert(!cast.occasional({x:0,z:0,r:3.1,key:61,park:true},weather))
 }
});
test('the same convention team reacts differently to time, station, weather, rides, delivery and a direct photo request',()=>{
 const examples=new Set();
 for(const [id,h,sky,mode,manual,expected] of [
   [0,9,'sun','',false,'expoAM'],[0,13,'sun','',false,'expoMid'],[0,16,'sun','',false,'expoPM'],
   [0,19,'sun','',false,'expoEve'],[6,11,'sun','',false,'arrive'],[0,10,'rain','',false,'rain'],
   [0,10,'snow','',false,'snow'],[0,10,'sun','drive',false,'road'],[0,10,'sun','job',false,'courier'],
   [0,10,'sun','',true,'bamboo']]){
   const {g,api,cast,team}=setup(),o=team();o.site=id;
   g.inGameTime=()=>h;api.setWeather(sky);
   if(sky==='snow')g.uniforms.shower.value={x:1,z:1};
   if(mode==='drive')g.vehicle={x:88,y:.04,z:-1765};
   if(mode==='job'){g.Online.active=true;g.FieldNet.streetOrder='collect'}
   assert(cast.chat(o.people[0],manual),expected);
   const {text}=api.inspect().voice;
   assert(cast.lines[expected].some(q=>q[0]===text),expected+' '+text);examples.add(text);
   if(manual)assert(o.poseUntil>g.sim);
   g.sim+=1;g.guard.alarmTime=2;assert(!cast.chat(o.people[1],true))
 }
 assert.equal(examples.size,10);
 const {g,api,cast,team}=setup(),o=team();
 g.window.parkLanguage.en=true;assert(cast.chat(o.people[0],true));
 assert.match(api.inspect().voice.text,/[a-z]/i);assert.doesNotMatch(api.inspect().voice.text,/\p{Script=Han}/u);
 const witness=o.people[1];g.sim+=10;
 assert(api.speak(witness,['留意警报','Watch out'],'alarm',4));
 assert(!cast.chat(o.people[0],true));assert.equal(api.inspect().voice.priority,4)
});
test('all cast lines and replies have English, short Chinese and no duplicated opening',()=>{
 const {cast}=setup(),seen=new Set();
 for(const rows of Object.values(cast.lines))for(const pair of rows){
   assert(pair.length===2||pair.length===4);assert(!seen.has(pair[0]));seen.add(pair[0]);
   for(let i=0;i<pair.length;i+=2){
     assert.match(pair[i],/\p{Script=Han}/u);assert.match(pair[i+1],/[a-z]/i);assert.doesNotMatch(pair[i+1],/\p{Script=Han}/u);
     assert(pair[i].length<=26&&pair[i+1].length<=76,pair[i])
   }
 }
 assert(seen.size>=34)
});
test('all surveyed pitch sectors and actor offsets pass room bounds, while a false address is rejected',()=>{
 const {g,cast}=setup(),p={started:1,hp:80,x:0,y:.02,z:0,ride:{id:1,seat:0}},sent=[];
 const service=streetImpacts({players:new Map([[1,p]]),send:(peer,row)=>sent.push(row)},()=>true);
 for(const q of cast.pitches){
   const o=cast.assemble({...q,y:.03},q.kind,q.cast);
   p.x=o.x;p.z=o.z;
   const n=sent.length;
   for(const actor of o.people){
     g.sim+=2;cast.walk(o);
     const row=[2,o.key,o.kind,p.x,p.z,actor.index+1,11,-6,actor.x-p.x,actor.z-p.z];
     service.handle(p,{row},g.sim*1000)
   }
   assert.equal(sent.length-n,o.people.length,q.site)
 }
 p.x=5000;p.z=0;const size=sent.length;
 service.handle(p,{row:[2,227*16384,'cosplay',5000,0,1,11,-6,0,0]},g.sim*1000+3000);
 assert.equal(sent.length,size)
});
test('walkId survives pool hand-offs, each speaker closes after 2 or 3 replies, later calls never draw new lines',()=>{
 for(const en of [false,true]){
   const {api,g}=setup(),replies=[],closed=new Set();
   g.window.parkLanguage.en=en;g.Online.active=true;
   g.say=(n,text)=>replies.push({id:n.walkId,text,closing:api.inspect().residents.closing});
   const sameMesh={type:'citizen',id:771,courier:true,role:6,name:'阿飞',x:91,y:0,z:-1765};
   for(let i=0;i<10;i++){
     const id='rider'+i;
     // Reuse one old mesh for a new walker. Substitute different meshes for
     // later turns with the original walker ID, including the cooldown.
     sameMesh.walkId=id;
     assert(api.canGreet(sameMesh));assert(api.hello(sameMesh));
     const copy={...sameMesh,id:400+i};
     assert(!api.canGreet(copy));assert(!api.hello(copy));
     g.sim+=5;assert(api.hello(copy));g.sim+=5;
     if(!api.finishedChat(sameMesh)){assert(api.hello(sameMesh));g.sim+=5}
     const lines=replies.filter(r=>r.id===id);
     closed.add(lines.length);
     assert.deepEqual(lines.map(l=>l.closing),lines.length===2?[false,true]:[false,false,true]);
     assert(lines.every(l=>en?/^[^\p{Script=Han}]+$/u.test(l.text):/\p{Script=Han}/u.test(l.text)));
     assert.equal(new Set(lines.map(l=>l.text)).size,lines.length);
     g.sim+=101;
     const before=api.inspect().residents.count;
     assert(api.finishedChat(copy));assert(!api.canGreet(copy));assert(!api.hello(copy));
     const restored={...copy,id:1100+i,walkId:null,orbStandin:true,orbKey:'crowd:'+id};
     assert(api.finishedChat(restored));assert(!api.canGreet(restored));assert(!api.hello(restored));
     assert.equal(api.DistrictTalk.approach(copy),null);
     assert.equal(api.inspect().residents.count,before)
   }
   assert.deepEqual(closed,new Set([2,3]));
   // One more fresh body cannot reopen a spent walkId. Active events are
   // still allowed to use the character, and a new game clears the visits.
   const old={...sameMesh,walkId:'rider0',id:77};
   assert(!api.hello(old));assert(api.DistrictTalk.reaction(old,'bang'));
   api.reset();assert(api.canGreet(old));
   for(const k of ['down','panic','rescuedDown','streetTask','captured','pooled','seated','guest']){
     old[k]=1;assert(!api.canGreet(old));assert(!api.hello(old));old[k]=0
   }
   assert.equal(api.inspect().residents.count,0);
   assert(api.speak(old,['已送到','Delivered'],'recipient',2));
   assert(!api.canGreet(old));assert(!api.hello(old));assert.equal(api.inspect().voice.k,'recipient')
 }
});
test('photo walkers have independent conversation ends while posing remains repeatable',()=>{
 const {cast,g,team,api}=setup();
 const o=cast.assemble({...cast.pitches[3],y:.03},'outing');
 const [a,b]=o.people;
 while(!api.finishedChat(a)){
   assert(cast.chat(a,true));assert(!cast.invites(a));g.sim+=8
 }
 assert(!cast.invites(a));assert(!cast.chat(a,true));assert(cast.invites(b));
 const again=cast.assemble({...cast.pitches[3],y:.03},'outing');
 assert(!cast.invites(again.people[0]));assert(cast.invites(again.people[1]));
 const model=team().people[0];
 for(let i=0;i<4;i++){assert(cast.chat(model,true));g.sim+=10}
 assert(!api.finishedChat(model))
});
test('each Heming table and the exercise square have their own valid room sector',()=>{
 const {cast}=setup(),p={started:1,hp:80,x:0,y:.02,z:0,ride:{id:1,seat:0}},sent=[];
 const service=streetImpacts({players:new Map([[1,p]]),send:(peer,row)=>sent.push(row)},()=>true);
 assert.equal(new Set(cast.terraces.map(q=>q.key)).size,4);
 let t=100000;
 for(const q of cast.terraces){
   p.x=q.x;p.z=q.z;
   const row=[2,q.key,q.parkTea?'tea':'fitness',p.x,p.z,q.parkTea?10:1,12,3,0,1];
   service.handle(p,{row},t);t+=1200
 }
 assert.equal(sent.length,4)
});
test('walking visitors make space and recover when you back up, without evading a fast car by teleporting',()=>{
 const {g,cast,team}=setup();
 const o=team(),n=o.people[0];
 const step=frames=>{for(let t=0;t<frames;t++){g.sim+=.04;cast.walk(o)}};
 step(30);assert.equal(n.evade,0);
 g.player.x=n.x;g.player.z=n.z;step(15);assert(Math.abs(n.evade)>.17);
 g.player.x-=20;step(50);assert(Math.abs(n.evade)<.01);
 g.vehicle={x:n.x,y:n.y,z:n.z,sp:2.1};step(20);assert(Math.abs(n.evade)>.5);
 g.vehicle.sp=14;step(50);assert(Math.abs(n.evade)<.01)
});
test('the D4 west gate excludes temporary stalls and debris across all spatial bins for 48 m',()=>{
 const {g,api}=setup();
 Object.assign(g,{parkStops:[],guiStops:[],districts:[],parkDestinations:[],Daylife:{food:[]},
   CDPlaces:{marks:[]},streetSeats:new Map()});
 for(let j=0;j<24;j++){
   const x=Math.sin(j*Math.PI/12),z=Math.cos(j*Math.PI/12);
   assert(api.curbReserved(-165+47.99*x,191+47.99*z,0,true));
   assert(api.curbReserved(-165+49.4*x,191+49.4*z,1.5,true));
 }
 assert(!api.curbReserved(-215,191,1,true))
});
test('orb release retains each cosplayer, hides originals across streaming and survives JSON',()=>{
 const {g,api,team}=setup(),s=api.npcs,live=api.inspect().groups;
 for(let i=0;i<4;i++){
   const a=team();live.length=0;live.push(a);a.impactSet={};s.bind(a);
   const n=a.people[i],d=s.capture(n);assert(d?.street&&d.n===n&&a.people[i]!==n&&a.people[i].captured);
   const {n:ignored,...desc}=d,copy=JSON.parse(JSON.stringify(desc)),same=s.hydrate(copy);
   assert.equal(same.n.streetLook,n.streetLook);assert.equal(same.n.palette,n.palette);
   assert(!s.hydrate({...copy,look:copy.look.slice(1)}));assert(!s.hydrate({...copy,key:'street:0:3:cosplay:0'}));
   const reborn=team();reborn.impactSet={};live[0]=reborn;s.bind(reborn);assert(reborn.people[i].captured);
   const back=s.release(same,g.player.x+1,0,g.player.z-1);
   assert(back&&!back.captured&&!back.partner&&back.streetKey===n.streetKey);
   g.sim+=.3;s.tick(.3,g.player);assert(back.backLine);
   const active=[];s.each(a=>active.push(a));assert.equal(active.length,4);
   assert(!s.owns(reborn.people[i])&&s.owns(back));
   if(i===0){
     back.down=1;back.streetDown={};back.x+=176;s.tick(.1,g.player);
     assert(!reborn.people[i].captured&&back.dead)
   }else{assert(s.restore(copy));assert(!reborn.people[i].captured)}
 }
});
test('the open stall and the player at a mahjong table retain their original actor during a portrait release',()=>{
 for(const [kind,jobStyle] of [['laneCart',3],['tea',0]]){
   const {g,api,team}=setup(),s=api.npcs,group=team(),n=group.people[0];
   Object.assign(group,{kind,id:35511785,tiles:kind==='tea',vendor:kind==='laneCart',impactSet:{}});
   n.jobStyle=jobStyle;
   api.inspect().groups.push(group);s.bind(group);
   const d=s.capture(n);assert(d?.echo&&d.n===n&&group.people[0]===n&&!n.captured);
   const copy=s.release(d,g.player.x+1,0,g.player.z-1);
   assert(copy&&copy!==n&&!copy.gathering&&!copy.captured&&!n.captured);
   assert(s.restore(d)&&copy.dead&&!n.captured)
 }
});
test('kick cooldown, seated visitors, vendor duty, quiet couriers and simultaneous cheers',()=>{
 const {g,api,team}=setup(),s=api.npcs,n=team().people[0];
 for(const rest of [{courtSit:true},{captured:true},{streetDown:{}},{onTrike:true},{gathering:{vendor:true}},
    {gathering:{entry:{}}},{gathering:{pack:{}}}])assert(!s.canKick({...n,...rest}));
 Object.assign(n,{courier:true,wait:2,carry:2,phoneAt:0});
 assert(s.react(n,'ball',g.player));assert(n.streetKickUntil>g.sim);
 assert(!s.react(n,'can',g.player));assert.equal(api.inspect().voice,null);
 g.sim+=.8;assert(s.react(n,'can',g.player));assert.equal(api.inspect().voice,null);
 for(let i=0;i<3;i++)assert(s.react({...n,courtSit:true},'cap',g.player));
 assert(!s.react({...n,courtSit:true},'cap',g.player));
 g.sim+=4.16;assert(!s.react(n,'cap',g.player));
 g.sim+=.02;assert(s.react(n,'cap',g.player));
 assert(!s.react(n,'cap',g.player));
 g.sim+=.34;
 assert(s.react({...n},'cap',g.player));assert(s.react({...n},'cap',g.player));
 assert(!s.react({...n},'cap',g.player))
});
test('ambient dialogue keeps its finite 1.5x reading window across both languages and does not extend on every paint',()=>{
 const {g,api,team}=setup(),n=team().people[0];
 for(const en of [false,true])for(const size of [1,18,145]){
   g.window.parkLanguage.en=en;
   const pair=['哈'.repeat(size),'A'.repeat(size)];
   assert(api.encounter(n,pair));
   const a=api.inspect().voice,span=Math.max(2.22,Math.min(4.18,1.82+size*(en?.031:.074)));
   assert.equal(a.text,pair[+en]);assert(Math.abs(a.end-a.at-span*1.5)<1e-7);
   const end=a.end;g.sim=end;
   for(let i=0;i<70;i++)assert.equal(api.inspect().voice.end,end);
   assert(a.end<=g.sim)
 }
});
test('a three-person table asks for its last player, while a full table never asks for a seat',()=>{
 const {script}=setup().api;
 assert(script.tiles.some(pair=>pair[0].includes('三缺一')));
 assert(script.fullTiles.some(pair=>pair[0].includes('四个人')));
 for(const row of script.tiles)assert.doesNotMatch(row.join(' '),/四个人|人齐咯|\ball four\b|\bfull table\b/i);
 for(const row of script.fullTiles)assert.doesNotMatch(row.join(' '),/三缺一|这个位置你来坐|还差一个|\bone more player\b|\btake this seat\b/i);
 for(const row of [...script.tiles,...script.fullTiles]){
   assert([2,4].includes(row.length));
   for(let i=0;i<row.length;i+=2){assert.match(row[i],/\p{Script=Han}/u);assert.match(row[i+1],/[a-z]/i)}
 }
});
test('legacy greeting stays readable after its task deadline, but replacement or an explicit stop wins',()=>{
 const el={hidden:true};
 const g={now:10,guard:{},director:null,paused:false,player:{},vehicle:null,blip:()=>2,
   $:()=>el,put:(_,s)=>el.text=s,CityLife:{anchor:e=>{e.hidden=false;return true}}};
 const src=read('src/polish.js'),s=src.slice(src.indexOf('function say('),src.indexOf('const fires=[]'));
 const api=runInNewContext(s+';({say,actorSpeech,clock:()=>talkEnd,cancel:()=>talkEnd=now})',g);
 api.say({},'first',2);assert.equal(api.clock(),12);
 g.now=12.99;api.actorSpeech();assert(!el.hidden&&el.text==='first');
 g.now=13;api.actorSpeech();assert(el.hidden);
 api.say({},'second',4);g.now=17.31;api.actorSpeech();assert(!el.hidden);
 api.say({},'third',2.1);api.actorSpeech();assert.equal(el.text,'third');
 api.cancel();api.actorSpeech();assert(el.hidden)
});
const site=key=>({x:2600,z:2800,key,y:0,a:0,r:3.65,park:true,lawn:true});
function findEvent(api,k,full=false){
 for(let id=1;id<400;id++){
   const q=api.sceneAt(k==='cake'?{...site(id),park:false,lawn:false}:site(id),'sun');
   if(q.kind===k&&(k!=='tea'||q.tiles&&q.full===full))return q
 }
 throw Error('no '+k)
}
test('re-entry and online clocks reconstruct the same deployed or moving scene at different local tick ages',()=>{
 const a=setup(),b=setup();
 const first=findEvent(a.api,'tent'),id=first.key;
 a.g.sim+=2.87;a.api.walkGroup(first);
 const second=a.api.sceneAt(site(id),'sun');
 assert.equal(second.kind,'tent');assert.equal(second.entry.t,first.entry.t);
 assert.equal(second.entry.x,first.entry.x);assert.equal(second.entry.z,first.entry.z);
 a.g.sim+=8;a.api.walkGroup(first);assert(!first.entry);assert(!a.api.sceneAt(site(id),'sun').entry);
 a.g.Online.active=b.g.Online.active=true;a.g.Online.serverNow=b.g.Online.serverNow=2000000;
 a.g.sim=90;b.g.sim=12;let assemblies=0;
 for(let id=1;id<160;id++){
   const x=a.api.sceneAt(site(id),'sun'),y=b.api.sceneAt(site(id),'sun');
   assert.equal(x.kind,y.kind);assert.equal(x.full,y.full);assert.equal(x.marketUntil,y.marketUntil);
   assert.equal(x.entry?.t,y.entry?.t);assert.equal(x.pack?.t,y.pack?.t);
   if(x.entry||x.pack)assemblies++
 }
 assert(assemblies>3)
});
test('public lawns use a common clock for a moving chat target and keep every step in its impact sector',()=>{
 const a=setup(),b=setup();
 const base=1797774137000;
 for(const [q,t] of [[a,91],[b,728.31]]){
   q.g.sim=t;q.g.Online.active=true;q.g.Online.serverNow=base;
   q.g.inGameTime=()=>21.84
 }
 const seed=a.api.readSeed(),kinds=new Set();
 let single=0,pair=0;
 for(let id=1;id<=82;id++){
   const at={...site(id),r:id%2?3.65:2.64,a:id*.113};
   a.g.Online.serverNow=b.g.Online.serverNow=base;
   const x=a.api.sceneAt(at,'night'),y=b.api.sceneAt(at,'night');
   assert.equal(x.kind,y.kind);kinds.add(x.tiles?'mahjong':x.kind);
   assert(!x.sun);
   if(!x.walk)continue;
   if(x.people.length===1)single++;else pair++;
   let lo=Infinity,hi=-Infinity;
   for(let i=0;i<142;i++){
     a.g.Online.serverNow=b.g.Online.serverNow=base+100*i;
     a.api.walkGroup(x);b.api.walkGroup(y);
     assert.equal(x.stop.x,x.people[0].x);assert.equal(x.stop.o.z,x.people[0].z);
     const p=x.people[0];lo=Math.min(lo,p.x,p.z-200);hi=Math.max(hi,p.x,p.z-200);
     for(const n of x.people){
       const m=y.people[n.index];
       assert.equal(n.x,m.x);assert.equal(n.z,m.z);assert.equal(n.a,m.a);assert.equal(n.step,m.step);
       assert(n.speed>.2&&n.speed<1.4);
       assert(Math.hypot(n.x-x.x,n.z-x.z)+.31<x.r)
     }
   }
   assert(hi-lo>2)
 }
 assert(single&&pair&&['cake','sugar','tea','mahjong','stroll'].every(k=>kinds.has(k)));
 assert.equal(a.api.readSeed(),seed)
});
test('night vendors stop in the small hours or heavy rain, and four other gardens keep fixed board spaces',()=>{
 const {g,api}=setup(),seed=api.readSeed();
 const sites=api.matchLawns();
 assert.equal(sites.length,4);assert.equal(new Set(sites.map(p=>p.x+','+p.z)).size,4);
 g.inGameTime=()=>2.35;
 for(let i=0;i<18;i++)assert.equal(api.sceneAt(site(i),'night').kind,'late');
 g.inGameTime=()=>21.84;g.BasinRain.mode=()=>2;
 for(let i=0;i<18;i++)assert.equal(api.sceneAt(site(i),'night').kind,'late');
 api.reset();
 assert.equal(api.matchLawns(),sites);assert.equal(api.readSeed(),seed)
});
test('a lawn can pass a landmark envelope but never water, walls, slopes, park paths, road or station checks',()=>{
 const {g,api}=setup();
 Object.assign(g,{west:-555,east:1399,north:-2420,coast:1670,streetSeats:new Map(),
   CDTerrain:{inBounds:(x,z,r)=>x+r<=37800,plain:()=>true},RaceProtection:{inside:()=>false},
   MetroMap:{reserved:()=>false},ChengduStalls:{blocked:()=>false},
   CDRoads:{onRoad:()=>false,streetSpace:()=>true,gardenAt:()=>false,nearest:()=>null},
   CDPlaces:{reserve:()=>false,distance:()=>-65.72,parkLawn:()=>true},
   SouthLakes:{near:()=>false},RoadReal:{clearLane:()=>true},currentAt:()=>({h:0})});
 const x=-1624.18,z=-12680.72,r=3.65,pt={x,z,key:-1212993},base=()=>api.baseAt(x,z,r);
 assert.equal(base(),.018);
 for(const [obj,name,bad] of [[g.CDPlaces,'parkLawn',false],[g,'overWater',true],[g,'obAt',true],
   [g,'scanRay',{o:{}}],[g,'currentAt',{h:.7}],[g.CDRoads,'onRoad',true],[g.CDRoads,'streetSpace',false],
   [g.SouthLakes,'near',true],[g.MetroMap,'reserved',true],[g.CDTerrain,'plain',false],[g.RaceProtection,'inside',true]]){
   const old=obj[name];obj[name]=()=>bad;assert.equal(base(),null,name);obj[name]=old
 }
 g.floorAt=X=>X>x+1.2 ? .45 : 0;assert.equal(base(),null);g.floorAt=()=>0;
 const viewer={x:x+18,z};
 g.Online.active=true;
 const first=api.candidate(pt,viewer);assert(first.lawn&&first.parkLawn&&first.x===x&&first.z===z);
 assert(api.candidate(pt,pt).waiting);
 g.cars.push({x:x-2,z,y:0});assert(api.candidate(pt,viewer).waiting);g.cars.length=0;
 const other=api.candidate(pt,{x:x-21,z:z+3});assert.equal(other.x,x);assert.equal(other.z,z);
 g.CDPlaces={reserve:()=>false,distance:()=>Infinity};
 assert.equal(api.baseAt(29088,-602,r),.018);assert.equal(api.baseAt(37794,-602,r),null);
 api.reserve(x,z,4.6);assert.equal(base(),null)
});
test('simultaneous speech and higher priority alarms never force layout during the simulation tick',()=>{
 const {g,api,team}=setup(),el=g.document.getElementById('streetVoice');
 const [a,b]=team().people;
 let measures=0;
 for(const key of ['offsetWidth','offsetHeight'])
   Object.defineProperty(el,key,{get(){measures++;return 200}});
 assert(api.speak(a,['散步去','Walk'],'stroll',1));
 assert(api.speak(b,['留意警报','Alarm'],'alarm',4));
 assert(!api.speak(a,['等等我','Wait'],'stroll',1));
 assert.equal(api.inspect().voice.text,'留意警报');assert.equal(measures,0)
});
test('public garden hedges meet the soil beyond Tianfu Avenue without changing damage addresses or the tree canopy',()=>{
 const tags=[],g={index:[],feet:[],quad(...v){this.index.length+=6;if(v[5]===-20&&v[2][1]<.02)this.feet.push(v[2])},
   triangle(){this.index.length+=3}};
 const grove=runInNewContext(read('src/chengdu-map/gardens.js')+';grove',{
   sin:Math.sin,cos:Math.cos,abs:Math.abs,TAU:2*Math.PI,tianfuRange:()=>false,
   CityProps:{tag:(...a)=>tags.push(a),crown:(...a)=>a}});
 grove(g,3281,-11396,2,2,3,false);
 assert.equal(g.feet.length,5);
 assert.equal(tags[0][2],'hedge');assert.equal(tags[0][3],3281);
 assert.equal(tags[0][4],2-2*.59);assert.equal(tags[0][5],-11396);
 assert.equal(tags[0][6],3.5);assert.equal(tags[0][7],3.02);
 const start=g.index.length;
 grove(g,3290,-11396,3,6,1,true);
 assert.equal(tags[1][1],start);assert.equal(tags[1][2],'tree');assert.equal(tags[1][4],0);
 assert.equal(tags[1][9].at(-1),12);assert.equal(g.feet.length,5)
});
test('one free arm, trike parking, reversed loading, empty and full tables retain distinct seats and actors',()=>{
 const {g,api}=setup(),seed=api.readSeed();
 for(const [k,full] of [['tent'],['mat'],['tea',false],['tea',true],['cake']]){
   api.market.reset();
   const o=findEvent(api,k,full);api.inspect().groups.push(o);
   Object.assign(g.player,{x:o.x,z:o.z+2.43,y:0,a:0});
   assert(o.entry&&o.entry.span>3);assert(!api.near());assert.equal(o.entry.trike,k==='cake');
   if(k!=='cake'){
     const q=o.entry,n=q.lead;
     const side=(n.x-q.x)*Math.cos(q.a)-(n.z-q.z)*Math.sin(q.a);assert(Math.abs(side+.217)<.001);
     const arms=[],old=api.People.art.arm;api.People.art.arm=(...args)=>arms.push(args);
     const m=new T.Matrix4().makeRotationY(n.a);m.setPosition(n.x,.84,n.z);
     assert.equal(api.market.pose(n,m),2);api.People.art.arm=old;
     const grip=arms[0][5].applyMatrix4(m);
     assert(Math.abs(grip.y-.804)<.001);assert(arms[1][5].z>-.2)
   }
   g.sim+=10;api.walkGroup(o);assert(!o.entry);
   if(k==='tea'){
     assert.equal(o.people.length,full?4:3);assert(o.people.every(n=>n.courtSit));assert.equal(!!api.near(),!full);
     assert.equal(o.stop.kind,'streetAct');assert.equal(o.stop.verb,'加入牌局');
     if(!full){
       g.Online.active=true;g.Online.peers.set(1,{...o.stop,hp:30,y:0,pose:8272});assert(!api.near());
       g.Online.active=false;g.Online.peers.clear();o.people[0].captured=true;assert(!api.near());o.people[0].captured=false
     }
   }
   api.market.close(o);assert(o.pack&&o.stop.o.dead);assert(!api.near());
   g.sim+=7.33;api.walkGroup(o);assert(o.pack.walk>0&&o.pack.load===1);
   g.sim+=3;api.walkGroup(o);assert(o.pack.complete);api.inspect().groups.length=0
 }
 assert.equal(api.readSeed(),seed)
});
test('A carrier keeps the next greeting through an interruption and remembers the farewell on return',()=>{
 const {api,g}=setup();
 function walker(){
   const o=api.sceneAt({...site(14011),petWalk:true,outing:2},'sun');
   const n=o.people[1];o.petSpeaker=n;n.hound={mode:'catPack',carried:true,cat:true};
   api.inspect().groups.push(o);
   Object.assign(g.player,{x:o.stop.x,y:o.y,z:o.stop.z+1.19,a:0});
   return {n,o}
 }
 const {n,o}=walker();
 const answer=()=>{
   g.sim+=.63;
   assert.equal(api.near(),o.stop);api.use(o.stop);
   const v=api.inspect().voice;assert.equal(v.n,n);
   return v.k
 };
 assert.equal(answer(),'pet');
 assert(api.speak(n,['临时停一下。','One moment.'],'alarm',4));
 g.sim+=.63;assert.equal(api.near(),null);api.use(o.stop);assert.equal(api.inspect().voice.k,'alarm');
 g.sim+=7;
 assert.equal(answer(),'stroll');
 assert.equal(answer(),'farewell');
 assert(api.finishedChat(n));assert.equal(api.near(),null);
 const before=api.inspect().utterances;
 g.sim+=12;api.use(o.stop);assert.equal(api.inspect().utterances,before);
 api.inspect().groups.length=0;
 const again=walker();
 assert(api.finishedChat(again.n));assert.equal(api.near(),null);
 assert(!api.finishedChat(again.o.people[0]))
});

test('A strolling neighbour and a zoo guide say goodbye after two or three replies',()=>{
 const {api,g}=setup(),counts=new Set();
 for(const [k,zoo] of [[14011,true],[14012,true],[14013,false],[14014,false]]){
   const o=api.sceneAt({...site(k),...(zoo?{solo:true,petGuide:1,x:2827,z:-18727}:{petWalk:true})},'sun');
   assert(zoo?o.petGuide!=null:o.walk);
   const n=o.people[0];api.inspect().groups.push(o);
   Object.assign(g.player,{x:o.stop.x,y:o.y,z:o.stop.z+1.19,a:0});
   let count=0;
   while(count<4&&api.near()===o.stop){
     api.use(o.stop);g.sim+=6;
     const v=api.inspect().voice;assert.equal(v.n,n);count++
   }
   assert.equal(api.inspect().voice.k,'farewell');assert(api.finishedChat(n));
   assert(count===2||count===3);counts.add(count);
   api.inspect().groups.length=0
 }
 assert.equal(counts.size,2)
});
