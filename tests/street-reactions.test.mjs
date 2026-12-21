// Run alongside city-reactions.test.mjs. Exercise the production CityLife
// closure while replacing only the camera, actors, weather and DOM.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Script,runInNewContext} from 'node:vm';
import {readFileSync} from 'node:fs';
import {sourceReader} from '../tools/sources.mjs';
const url=path=>new URL('../'+path,import.meta.url);
const read=path=>readFileSync(url(path),'utf8');
const T=runInNewContext(read('vendor/three.min.js')+';T',{AbortController,console});
const core=read('src/core.js').split('const StreetStart=')[0];
const city=sourceReader(url('src/')).read('citylife.js');
const markers=read('src/ui/hud/world-markers.js').split('function worldText(')[0];
const code=new Script([core,markers,city.replace('return {tick,draw,reset,cheer,',
  'return {NeighTalk,StreetTalk,DistrictTalk,BottleWitness,residentSpeech,conversation,walkGroup,script,tick,draw,reset,cheer,'),'CityLife'].join('\n'));
function setup(en=false){
 const el={speech:{hidden:true},onToasts:{childElementCount:0}};
 const document={body:{append(e){el[e.id]=e},classList:{remove(){},toggle(){}}},getElementById:id=>el[id],
   createElement:()=>({dataset:{},style:{},append(){},setAttribute(){},querySelector(){return {}},
     addEventListener(type,fn){this['on'+type]=fn},classList:{remove(){},toggle(){}}})};
 const player={x:0,y:0,z:0},camera=new T.PerspectiveCamera(65,16/9,.05,800);
 camera.position.set(0,1.68,0);camera.lookAt(0,1.68,-10);camera.updateMatrixWorld(true);
 const g={T,W:1280,H:720,player,camera,document,window:{parkLanguage:{en}},sim:10,now:10,guard:{},
   gate:'',paused:false,viewer:null,director:null,vehicle:null,crowd:[],monsters:[],
   Online:{},FieldNet:{units:[]},ChengduStalls:{reset(){}},Subway:{active:()=>false},mutedUI:false,
   scanRay:()=>({d:Infinity}),race:null,shootout:null,aiming:false,talkEnd:0,playing:()=>false,
   inGameTime:()=>12,MetroMap:{stops:[]},BottleFlip:{holding:()=>false},BasinRain:{mode:()=>1},
   GuixiGarden:{P:(...a)=>a},Angling:{tables:[]},sunlight:{y:1},uniforms:{solar:{value:{y:1}},shower:{value:{x:0,z:0}}}};
 const api=code.runInNewContext(g);api.reset();
 const actor=(x=0,z=-6,y=0)=>({x,y,z,id:1,a:0,type:'citizen',u:0,v:0,index:0,rest:0});
 function scene(kind,tile=false){
   const n=actor(),o={x:0,y:0,z:-6,kind,people:[n],tiles:tile,start:0,stop:{o:{}},c:1,s:0,a:0};
   n.gathering=o;api.inspect().groups.push(o);return o
 }
 const step=t=>{g.sim+=t;g.now+=t;api.StreetTalk.update(g.vehicle||player)};
 const sky=k=>{g.uniforms.shower.value.x=k==='rain'?1:0;api.StreetTalk.sky(k,player,false)};
 return {g,api,el,actor,scene,step,sky,voice:()=>api.inspect().voice}
}
test('a real resident leaves no cheering or gesture behind between shore, bottle and pebble rounds',()=>{
 const {api,g,actor,voice,el}=setup(),n=actor(0,-4),pos={x:0,y:0,z:-1};
 g.crowd.push(n);
 for(const [mode,other] of [['bottle','angling'],['angling','bottle'],['angling','angling'],['pebble','bottle']]){
   g.gate=mode;
   if(mode==='pebble'){
     assert.equal(api.pebbleFan(pos,true),true);
     assert.equal(voice(),null)
   }else{
     assert.equal(api.cheer(mode==='bottle'?'bottle':'fish',pos),true);
     api.paint();assert.equal(el.streetVoice.hidden,false);assert.equal(voice().n,n);
     if(mode!==other){
       g.gate=other;api.paint();assert.equal(el.streetVoice.hidden,true);g.gate=mode
     }
   }
   if(mode==='bottle')api.endBottle();else api.endCheers(mode);
   g.sim+=.35;g.gate=other;api.paint();
   assert.equal(voice(),null);assert.equal(el.streetVoice.hidden,true);
   assert.equal(api.gesture(n),0)
 }
 g.gate='angling';
 api.stoneFans.ready({X:0,Z:-1},()=>null);
 assert.equal(api.stoneFans.person(),n);
 assert.equal(api.stoneFans.cheer(),true);
 assert.equal(voice().k,'skip');
 api.stoneFans.clear();
 assert.equal(voice(),null);assert.equal(api.stoneFans.person(),null);
 g.gate='';g.sim+=3;
 assert.equal(api.cheer('kill',pos),true);
 api.endBottle();api.endCheers('pebble');
 assert.equal(voice().k,'kill','cleanup must not silence the street')
});
test('bottle spectator enters safely, cheers once, then leaves without touching the crowd',()=>{
 const {api,g,actor,voice}=setup(),q={x:0,z:-1,co:1,si:0,base:0},pos={x:0,z:-1,y:0};
 Object.assign(g,{gate:'bottle',cars:[],ranStep:()=>0,CDRoads:{onRoad:()=>false},
   obAt:()=>false,overWater:()=>false,Angling:{pondLevel:()=>0},currentAt:()=>({h:0}),floorAt:()=>0});
 const real=actor(0,-4);g.crowd.push(real);
 assert.equal(api.watchBottle(pos,q,false),undefined);
 assert.equal(api.cheer('bottle',pos),true);
 assert.equal(voice().n,real);assert.equal(api.inspect().witness,null);
 g.crowd=[actor(0,-4,2.8),actor(0,-12),{...actor(0,-3),lie:true}];g.sim+=3;
 assert.equal(api.cheer('bottle',pos),false,'upstairs, out of range or lying down');
 g.crowd=[];
 g.obAt=()=>true;assert.equal(api.bottleRoom(q),false);
 g.obAt=()=>false;g.overWater=()=>true;g.bridgeTop=()=>-5;
 assert.equal(api.bottleRoom(q),false);
 g.overWater=()=>false;g.cars=[{x:0,y:0,z:-2},{x:0,y:0,z:-6.4}];
 assert.equal(api.bottleRoom(q),false);
 g.cars=[];assert.equal(api.bottleRoom(q),true);
 const fan=api.watchBottle(pos,q,false),arrival=fan.x;
 assert.equal(voice()?.n,fan);assert.equal(voice().text,'NB！');assert.deepEqual(g.crowd,[]);
 g.sim+=1;api.BottleWitness.update();
 assert.ok(Math.abs(fan.x-arrival)>.32&&fan.speed===0);
 assert.equal(api.watchBottle(pos,q,true),fan);assert.equal(api.inspect().utterances,2);
 g.sim+=6.4;api.BottleWitness.update();assert.ok(fan.speed>0);
 g.sim+=1;api.BottleWitness.update();
 assert.ok(fan.dead);assert.equal(api.inspect().witness,null);assert.equal(voice(),null);
 const next=api.watchBottle(pos,q,true);assert.notEqual(next,fan);
 api.endBottle();assert.equal(api.watchBottle(pos,q,true),undefined);assert.equal(voice(),null);
 api.reset();assert.ok(api.watchBottle(pos,q,true));
 g.gate='';api.BottleWitness.update();assert.equal(voice(),null);
});

test('address the actual listener, including after changing the appearance or recycling a walker',()=>{
 const {g,api,actor}=setup(),a=api.NeighTalk;
 const vendor={...actor(),jobStyle:3,gathering:{vendor:true}},rider={...actor(),courier:true,role:6};
 const pair=['你帮我看一哈嘛。','Have a look, please.','来了。','On my way.'];
 g.People={of:n=>n};g.player.sex=0;
 assert.match(a.toPlayer('来嘛，尝一块。',vendor),/帅哥/);
 g.player.sex=1;
 assert.match(a.toPlayer('走拢了再喊。',rider),/美女/);
 assert.equal(a.toPlayer('各位莫慌。',rider),'各位莫慌。');
 for(const [x,name] of [[{folk:'uncle'},'大爷'],[{folk:'aunt'},'嬢嬢'],[{folk:'sis'},'大姐'],[{sex:1},'美女'],[{sex:0},'帅哥']]){
   const line=a.exchange(pair,rider,x);
   assert.ok(line[0].includes(name),line[0]);
   assert.equal(line[1],pair[1]);assert.equal(line[2],pair[2])
 }
 assert.equal(pair[0],'你帮我看一哈嘛。');
 assert.equal(a.exchange(pair,rider,null),pair);
 assert.equal(a.exchange(['天气不错。','Lovely.'],rider,vendor)[0],'天气不错。');
 const pooled={...actor(),extra:true,walkId:'w6',role:8};
 for(let i=0;i<30;i++){
   pooled.walkId='w'+i;assert.equal(a.role(pooled),a.role({...pooled}))
 }
 g.window.parkLanguage.en=true;
 assert.equal(a.exchange(pair,rider,vendor),pair);
 assert.equal(a.toPlayer('An order!',vendor),'An order!')
});
test('stalls, street and sun cohorts have stable appearances, never replacing the special cast',()=>{
 const {g,api,actor}=setup(),a=api.NeighTalk;
 const market=new Map(),walk=new Set();
 for(let i=0;i<60;i++){
   const n={...actor(),vendor:{mealId:i}},r=a.role(n);
   market.set(r,(market.get(r)||0)+1);
   const v={...actor(),extra:true,role:8,walkId:'peer'+i};
   walk.add(a.role(v));assert.equal(a.role({...v,work:true}),'');assert.equal(a.role({...v,courier:true}),'');
   assert.equal(a.role({...v,partner:{id:'coder'}}),'');assert.equal(a.role({...v,streetPeer:true}),'');
   const sun={...actor(),gathering:{kind:'sun'},index:0,id:i};
   assert.equal(a.role(sun),'uncle');
   for(const kind of ['aunt','sis','uncle']){
     const s={};a.style(s,n,kind);
     assert.equal(s.sex,kind==='uncle'?0:1);assert.equal(s.elder,kind!=='sis');
     assert.equal(a.shade(kind,i),a.shade(kind,i))
   }
 }
 assert.equal(market.get('aunt'),30);assert.equal(walk.size,4);
 g.People={of:n=>n};g.player.sex=1;
 for(const folk of ['uncle','sis','aunt']){
   const pedestrian={...actor(),role:8,folk};
   api.DistrictTalk.reset();let text;g.say=(_,s)=>{text=s};
   api.hello(pedestrian);assert.equal(api.inspect().residents.job,folk);
   assert.match(text,/美女/)
 }
});
test('a cab greets its passenger once, stops on exit and switches banks with driver and weather',()=>{
 const {g,api,actor,voice}=setup();
 g.People={of:n=>n};g.player.sex=0;g.cars=[];
 for(const [folk,h,rain,k] of [['uncle',11,0,'taxiUncle'],['sis',11,0,'taxiSis'],['',11,0,'taxiBoard'],['uncle',21,0,'taxiLate'],['sis',21,1,'taxiWet']]){
   g.inGameTime=()=>h;g.uniforms.shower.value.x=rain;
   // Real drivers have a style id, no walker registry entry. Also cover an unnumbered speaker.
   const n={jobStyle:10,styleId:folk?31:undefined,folk,paidCab:true,seated:true};
   const c=g.vehicle={x:0,y:0,z:0,a:0,motorSeat:1,def:{h:1.5},motorPeople:[n,g.player]};
   g.cars.push(c);api.taxiHello(c);
   const msg=voice();assert.equal(msg?.n,n);assert.equal(msg.k,k);assert.match(msg.text,/帅哥/);
   api.taxiHello(c);assert.equal(voice(),msg);g.vehicle=null;api.paint();assert.equal(g.document.getElementById('streetVoice').hidden,true)
 }
});
test('only citizens who heard a shot can speak and a burst produces one reaction',()=>{
 const {g,api,actor,step,voice}=setup();
 g.crowd=[actor(0,-28),actor(0,-4,5)];api.shot(g.player);
 assert.equal(api.inspect().events.witnesses,0);
 g.crowd.push(actor());step(1.5);assert.equal(voice(),null);
 g.scanRay=()=>({d:1});api.shot(g.player);assert.equal(api.inspect().events.witnesses,0);step(1);
 g.scanRay=()=>({d:Infinity});api.shot(g.player);step(.2);api.shot(g.player);step(.2);api.shot(g.player);
 assert.equal(api.inspect().events.burst,3);step(.5);assert.equal(voice(),null);
 step(.7);assert.equal(voice()?.k,'burst');assert.equal(voice().n,g.crowd.at(-1));
 for(let i=0;i<9;i++){api.shot(g.player);step(.34)}
 assert.equal(api.inspect().utterances,1);
 step(12);api.shot(g.player);step(1);assert.equal(voice().k,'bang')
});
test('loud shots have a longer range and primary alarms expire before stale reactions',()=>{
 const {g,api,actor,step,voice}=setup(true);
 g.crowd=[actor(0,-28)];api.shot(g.player,true);assert.equal(api.inspect().events.witnesses,1);
 g.guard.alarmTime=6;step(1);assert.equal(voice(),null);step(3);g.guard.alarmTime=0;step(1);assert.equal(voice(),null);
 api.shot(g.player,true);step(1);assert.equal(voice().k,'bang');assert.doesNotMatch(voice().text,/\p{Script=Han}/u);
 api.reset();api.shot(g.player,true);g.crowd[0].captured=true;step(1);assert.equal(voice(),null)
});
test('rain onset reacts at the right outdoor scene, then packs up only once',()=>{
 for(const [kind,tiles,topic] of [['tea',true,'rainTiles'],['tent',false,'rainCamp'],['cake',false,'rainSnack']]){
   const {api,scene,sky,step,voice}=setup();
   const o=scene(kind,tiles);sky('sun');assert.equal(voice(),null);
   sky('rain');assert.equal(voice()?.k,topic);assert.equal(o.urgent,true);assert.equal(voice().departure,true);
   o.gone=10;step(.9);api.walkGroup(o);assert.ok(o.people[0].speed>0);step(3);sky('rain');assert.equal(api.inspect().utterances,1)
 }
 const {scene,sky,voice}=setup();scene('tent');sky('rain');assert.equal(voice(),null)
});
test('sunlight is checked at the actual seat and a real character shades their face',()=>{
 const {api,g,scene,sky,voice,step}=setup();sky('rain');sky('sun');const o=scene('sun');
 assert.equal(api.StreetTalk.wantsSun({nearStreet:true,x:4,z:-10}),true);
 g.scanRay=()=>({d:10});step(2.2);assert.equal(voice(),null);
 g.scanRay=()=>({d:Infinity});step(1);assert.equal(voice()?.k,'warmBack');assert.equal(voice().n,o.people[0]);
 let arms=0;g.People={of:()=>({}),detail:()=>0,art:{arm:()=>arms++}};step(.42);
 assert.equal(api.gesture(voice().n,new T.Matrix4(),new T.Matrix4(),{}),2);assert.equal(arms,2)
});
test('equipment tips and primary actions win, with no false claim after a quick switch',()=>{
 for(const id of ['orb','fists']){
   const {g,api,el,actor,step,voice}=setup();
   g.crowd=[actor()];g.guard.slot=4;g.guard.orbMode=id==='orb';
   api.shot(g.player);api.signal(id);el.onToasts.childElementCount=1;step(2);assert.equal(voice(),null);
   el.onToasts.childElementCount=0;step(1.7);assert.equal(voice()?.k,id);
   api.reset();api.signal(id);g.guard.slot=0;step(1);assert.equal(voice(),null)
 }
});
test('the player table, a boat, dragon rides and real success notifications stay local',()=>{
 for(const [id,k] of [['wage','wage'],['metro','metroExit'],['table','openTable'],['boat','shore'],['wyrm','skyRide']]){
   const {g,api,actor,step,voice}=setup();g.crowd=[actor()];
   if(id==='table')g.Angling.tables.push({...actor(),placedAt:g.sim,mahjong:true});
   else if(id==='boat'||id==='wyrm')g.vehicle={...g.player,support:id==='boat'?1:3,wyrm:id==='wyrm'};
   else api.signal(id);
   step(.2);assert.equal(voice()?.k,k);step(2);assert.equal(api.inspect().utterances,1);
   api.reset();assert.equal(api.inspect().events.pending,undefined)
 }
});
test('takeout customer opens with the requested line once, rotates lines and respects replays',()=>{
 for(const en of [false,true]){
   const {g,api,step,voice}=setup(en);
   const receipt=i=>({id:'meal'+i,kind:'takeout',title:'蛋烘糕'});
   const before={...g.guard},seen=new Set();
   assert.equal(api.dinerLine({id:'a',kind:'courier'}),'');
   for(let i=0;i<12;i++){
     g.uniforms.shower.value.x=i%3===2?1:0;
     const row=receipt(i);api.delivered([row.title,0,1,2,i%3,0,0,12,0,'店']);
     const text=api.dinerLine(row);
     if(!i)assert.equal(text,en?'How did you even find me?':'你咋找到的喃？');
     if(en)assert.doesNotMatch(text,/\p{Script=Han}/u);
     assert.equal(api.dinerLine({...row}),text);
     assert(!seen.has(text));seen.add(text)
   }
   assert.deepEqual(g.guard,before);
   api.dinerArrive({id:'other',kind:'takeout'});step(.3);assert.equal(voice(),null);
   api.delivered([receipt(11).title,0,1,2,0,300,200,12,0,'店']);api.dinerArrive(receipt(11));
   step(.3);assert.equal(voice(),null)
 }
});
test('actual takeout receipt presents a diner, then preserves the original one-shot receipt ack',()=>{
 const {api,g}=setup(),actions=[],card={focus(){}};
 const acked=[];let html='';
 const env={...g,CityLife:api,me:{hp:80},connected:true,inArena:false,window:g.window,
   send:q=>acked.push([q.t,q.id]),$:id=>id==='receiptDone'?card:id==='receiptPaid'?{getBoundingClientRect:()=>({})}:{hidden:true},
   openSheet:(gate,markup)=>{env.gate=gate;html=markup},resumeGame:()=>{env.gate='';actions.push('resume')},
   esc:String,money:String,abs:Math.abs,sfx:()=>{},StreetHud:{clock:String},document:{hidden:false}};
 const receipts=runInNewContext(read('src/online/receipts.js')+';receipts',env);
 const meal=Object.freeze({kind:'takeout',title:'冰粉',id:'t1',elapsed:123,amount:135});
 receipts.push(meal);receipts.push(meal);receipts.tick();
 assert.match(html,/收餐人「你咋找到的喃？」/u);assert.match(html,/\+135/);
 card.onclick();card.onclick();receipts.tick();assert.deepEqual(acked,[['received','t1']]);assert.deepEqual(actions,['resume']);
 receipts.push({...meal,id:'c1',kind:'courier'});receipts.tick();assert.doesNotMatch(html,/收餐人/u)
});
test('topics follow the witness instead of a randomly chosen bystander',()=>{
 for(const [kind,tiles,k] of [['river',false,'bangFish'],['tea',true,'bangTiles'],['work',false,'bangDesk'],['tent',false,'bangCamp'],['cake',false,'bangCake'],['parcel',false,'bangBox']]){
   const {g,api,scene,step,voice}=setup();scene(kind,tiles);api.shot(g.player);step(1);assert.equal(voice()?.k,k)
 }
});
test('every resident row is a complete, unique bilingual line with bounded conditions',()=>{
 const {api}=setup();
 const all=new Set(),jobs=new Set(),regions=new Set();
 for(const [job,rule,...pairs] of api.residentSpeech){
   jobs.add(job);
   if(rule.at)regions.add(rule.at);
   assert.ok(Object.keys(rule).every(k=>['at','name','incident','sky','when','task','mode'].includes(k)));
   for(const [cn,en] of pairs){
     assert.ok(!all.has(cn),cn);all.add(cn);
     assert.match(cn,/[\p{Script=Han}]/u);assert.match(en,/[a-z]/i);assert.doesNotMatch(en,/[\p{Script=Han}]/u);
     assert.ok(cn.length<=26&&en.length<=76,cn)
   }
 }
 assert.ok(all.size>=250&&jobs.size>=19&&regions.size>=13)
});
test('ordinary NPCs resolve the public job and respect both actual time and local geography',()=>{
 const {g,api,actor}=setup();
 g.bossAtWork=n=>n.boss;
 const roles=['dev','plan','art','qa','admin','pm','rider','coffee','office'];
 g.uniforms.solar.value.y=.06;
 const talk=api.DistrictTalk;
 for(const [i,job] of roles.entries()){
   const n={...actor(),work:i!==8,role:i};
   talk.reset();assert.ok(talk.approach(n));assert.equal(talk.inspect().job,job);
   g.inGameTime=()=>23;
   talk.reset();assert.ok(talk.approach(n));assert.equal(talk.inspect().tags.when,'night');
   g.uniforms.shower.value.x=.9;
   talk.reset();assert.ok(talk.approach(n));assert.equal(talk.inspect().tags.sky,'rain');
   g.uniforms.shower.value.x=0;g.inGameTime=()=>12
 }
 const boss={...actor(),work:true,role:5,boss:true};talk.reset();talk.approach(boss);assert.equal(talk.inspect().job,'boss');
 const extra=['dev','office','rider','vendor','tourist','sport','passenger','worker','student','medic','driver','clerk'];
 for(const [jobStyle,job] of extra.entries()){
   const n={...actor(),jobStyle};
   talk.reset();talk.approach(n);assert.equal(talk.inspect().job,job)
 }
 g.MetroMap.stops.push({x:1511,z:-2519});
 const centers={
   metro:[1511,-2519],park:[-128,157],south:[-773,-7224],finance:[-953,-4552],river:[-64,397],old:[-2905,-14481],
   garden:[500,630],town:[-1600,-6000],alley:[-2110,-14000],yulin:[-1350,-9500],east:[4593,-14174],lake:[0,15500],
   square:[-665,-12812],huaxi:[-700,-10866],chunxi:[393,-12558]
 };
 for(const [at,[x,z]] of Object.entries(centers)){
   const n={...actor(x,z),role:6};talk.reset();talk.approach(n);
   assert.equal(talk.inspect().tags.at,at)
 }
});
test('night rider at pickup, shelter in rain, delivery and parcel each use actual stage fields',()=>{
 const src=read('src/online/encounters.js');
 const order=runInNewContext('let routes=[],bag={};const Online={active:true};const idAt=i=>Number.isInteger(i)&&routes[i];const obj={'+
   src.slice(src.indexOf('get streetOrder(){'),src.indexOf('get lastFall(){'))+'};'+
   '(food,started)=>{routes=[[0,0,0,0,0,0,0,0,0,food]];bag={job:{id:0,started}};return obj.streetOrder}');
 for(const en of [false,true]){
   const {g,api,actor}=setup(en),n={...actor(),courier:true,role:6,name:'小叶',walkId:'live-actor'};
   g.Online.active=true;g.inGameTime=()=>23;g.FieldNet.streetOrder=order('小面',0);
   const heard=[];g.say=(who,line)=>{assert.equal(who,n);heard.push(line)};
   api.hello(n);api.hello(n);api.hello({...n,walkId:'other'});
   assert.equal(heard.length,1);assert.match(heard[0],en?/night pickup/i:/夜宵/);
   // One pooled body, a different real walker at each stage. The same
   // resident now deliberately ends a greeting after two or three turns.
   g.sim+=5;n.walkId='rain-rider';g.uniforms.shower.value.x=1;api.hello(n);
   assert.match(heard[1],en?/rainy/i:/屋檐/);assert.equal(api.inspect().residents.tags.mode,'hello');
   g.sim+=5;n.walkId='driver';g.uniforms.shower.value.x=0;g.FieldNet.streetOrder=order('小面',12);api.hello(n);
   assert.equal(api.inspect().residents.tags.task,'deliver');assert.match(heard[2],en?/bell|tower/i:/夜宵|送到/);
   g.sim+=5;n.walkId='parcel-rider';g.FieldNet.streetOrder=order(null,0);api.hello(n);assert.equal(api.inspect().residents.tags.task,'collect');
   g.sim+=5;n.walkId='delivery-rider';g.FieldNet.streetOrder=order(null,1);api.hello(n);assert.equal(api.inspect().residents.tags.task,'drop');
   assert.equal(new Set(heard).size,5);
   g.sim+=5;g.gate='phone';api.hello(n);assert.equal(heard.length,5);
   g.gate='';g.scanRay=()=>({d:0});api.hello(n);assert.equal(heard.length,5)
 }
});
test('the same rider can hear gunfire, greet directly and let a paid order receipt take priority',()=>{
 const {api,g,actor,voice,step}=setup(),n={...actor(),role:6,courier:true,name:'小叶'};
 const heard=[];g.say=(_,line)=>heard.push(line);g.crowd=[n];api.shot(g.player);step(1.13);
 assert.equal(api.inspect().residents.tags.incident,'gun');assert.equal(voice()?.n,n);assert.match(voice().text,/奶茶|汤自己/);
 api.hello(n);assert.equal(heard.length,1);assert.equal(voice(),null);
 g.sim+=6;api.cheer('kill',g.player);api.hello(n);assert.equal(heard.length,1);
 assert.equal(voice().priority,4);g.sim+=6;api.hello(n);assert.equal(heard.length,2);
 api.reset();const first=api.dinerLine({id:'1',kind:'takeout',title:'午饭'});
 assert.equal(first,'你咋找到的喃？')
});
