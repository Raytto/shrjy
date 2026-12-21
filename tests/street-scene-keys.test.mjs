// The page owns the physical bindings. These tests exercise the two
// collectors, their own HUDs and the keyup/focus boundary without a GPU.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {saturdayRules} from '../hosting/online/saturday-rules.mjs';
import {sourceReader} from '../tools/sources.mjs';

const root=new URL('../src/',import.meta.url),R=saturdayRules();
const raw=file=>readFileSync(new URL(file,root),'utf8');
const play=raw('streetPlay.js')
 .replace('/* @include gameplay/street-play/encounters.js */',raw('gameplay/street-play/encounters.js'))
 .replace('return {reset,tick','return {register,reset,tick');
const saturday=sourceReader(root).read('saturday.js');
const router=sourceReader(root).read('sceneKeys.js');
const off=()=>false;
class Node {
 constructor(){
  this.hidden=false;this.children=[];this.dataset={};this.classList={toggle:off};this.textContent=''
 }
 set innerHTML(html){
  this.children=[new Node(),new Node()];
  if(!html.includes('data-sat'))return;
  const row=new Node();this.append(row);
  for(const i of ['0','1','2','leave']){
   const b=new Node();b.dataset.sat=i;row.append(b)
  }
 }
 get firstElementChild(){return this.children[0]}
 get lastElementChild(){return this.children.at(-1)}
 append(b){this.children.push(b)}
 appendChild(b){this.append(b)}
 setAttribute(){}
 addEventListener(type,fn){this['on'+type]=fn}
}
const press={code:'KeyE',repeat:false,preventDefault(){},stopPropagation(){}};
function setup({online=false,legacy=false,where=R.steps,routed=false}={}){
 const messages=[],battle=new Node(),events={},parkLanguage={en:false},keys=new Map();
 const page={
  M:off,window:{parkLanguage},parkLanguage,saturdayRules,document:{head:new Node(),body:new Node(),createElement:()=>new Node()},
  $:()=>battle,guard:{},player:{...where},vehicle:null,viewer:false,director:false,race:false,gate:'',sim:0,
  hudPause:false,paused:false,shootout:false,padActive:false,touchUI:false,mutedUI:false,cursorPanel:false,
  Subway:{active:off,near:off},RiverSport:{active:off,near:off},Takeover:{active:off},CampusCS:{active:off},
  OrbTeam:{held:off},StreetKick:{near:off},ParkBits:{rain:off},Tennis:{near:off},isPlacing:off,
  nearestStop:off,boardingTarget:off,aidNow:off,neighbor:null,buddy:null,nearCar:null,inGameTime:()=>13,
  performance:{now:()=>1000+page.sim*1000},addEventListener:(type,fn)=>{events[type]=fn},
  Online:{active:online,connected:online,me:{id:'guest',hp:100},userInput:off,send:m=>!!messages.push(m)},
  abs:Math.abs,max:Math.max,sin:Math.sin,cos:Math.cos,round:Math.round,ceil:Math.ceil,PI:Math.PI,atan2:Math.atan2
 };
 if(routed)Object.assign(page,{
  frame:0,locked:false,requesting:false,denied:false,closestActors:off,mouseDetached:off,bootSound:off,
  RouteCup:{near:off},GrandPrix:{near:off},MotorNet:{sceneKeys:off},CampusCS:{active:off,sceneKeys:off},
  Angling:{stones:{sceneKeys:off}},BottleFlip:{sceneKeys:off},ChengduHomes:{prompt:off},CityLife:{near:off},
  ActivityNet:{nearAction:off},nearPitchBall:off,activeCourt:off,boardingVerb:off,stationLabel:()=> '起身'
 });
 else if(!legacy)page.SceneKeys={
  enabled:()=>!page.padActive&&!page.touchUI,
  label:(id,fallback)=>page.SceneKeys.enabled()?keys.get(id)||'':fallback
 };
 const [street,sat,route]=runInNewContext(play+'\n'+saturday+'\n'+(routed?router:'')+
  '\n;[StreetPlay,Saturday,typeof SceneKeys==="undefined"?null:SceneKeys]',page);
 const collect=(...providers)=>{
  const rows=[];
  for(const api of providers)api.sceneKeys((id,rank,invoke,identity,release,label)=>{
   rows.push({id,rank,invoke,identity,release,label})
  },{guard:page.guard,vehicle:page.vehicle});
  rows.sort((a,b)=>a.rank-b.rank);keys.clear();
  rows.slice(0,5).forEach((r,i)=>keys.set(r.id,'EFRTG'[i]));
  return rows
 };
 const buttons=()=>battle.lastElementChild.lastElementChild.children;
 const satButtons=page.document.body.firstElementChild.lastElementChild.children;
 return {street,sat,collect,keys,buttons,satButtons,page,messages,events,route}
}

test('one logical F can use E, survive a new offer and release only once',()=>{
 const {street,collect,buttons,page}=setup(),calls=[],offer={f:['扔飞盘','Throw disc']};
 const q=street.register({id:'disc',...page.player,near:()=>offer,
  act:(_,k)=>calls.push('down '+k),release:(_,k,p,t)=>calls.push([k,t])});
 street.tick(.01);
 const [first]=collect(street),[same]=collect(street);
 assert.equal(first.id,'play-f');assert.equal(first.rank,11);assert.equal(first.identity,same.identity);
 assert.equal(first.label,'扔飞盘');assert.equal(street.nativeAction(),'');
 street.paint();assert.equal(buttons()[1].firstElementChild.textContent,'E');
 assert.equal(street.key(press),false);assert.deepEqual(calls,[]);
 assert.equal(first.invoke({...press,repeat:true}),false);assert.ok(first.invoke(press));
 offer.e=['搭话','Chat'];street.tick(.55);
 assert.deepEqual(collect(street).map(r=>r.rank),[10,11]);
 street.paint();assert.equal(buttons()[1].firstElementChild.textContent,'F');
 assert.equal(street.up('f'),false);same.release(press);assert.equal(street.held(q,'f'),.55);
 first.release(press);first.release(press);
 assert.deepEqual(calls,['down f',['f',.55]]);
 const next=collect(street)[1];next.invoke(press);first.release(null);assert.equal(street.held(q,'f'),0);
 next.release(null);next.release(press);assert.deepEqual(calls.at(-1),['f',-1]);assert.equal(calls.length,4);
 page.player.x+=12;street.tick(.1);assert.equal(next.invoke(press),false);assert.deepEqual(collect(street),[])
});

test('native action leaves the first slot to main and HUDs respect language and input device',()=>{
 const {street,collect,buttons,page,keys}=setup();
 const offer={nativeE:['搭话','Chat'],f:['摸摸','Pet']};
 street.register({id:'pet',...page.player,near:()=>offer,act:off});street.tick(.01);
 assert.equal(street.nativeAction(),'搭话');assert.deepEqual(collect(street).map(r=>r.id),['play-f']);
 page.parkLanguage.en=true;
 assert.equal(street.nativeAction(),'Chat');assert.equal(collect(street)[0].label,'Pet');
 keys.set('main','E');keys.set('play-f','F');street.paint();
 const names=()=>buttons().map(b=>b.firstElementChild.textContent+' '+b.lastElementChild.textContent);
 assert.deepEqual(names(),['E Chat','F Pet']);
 keys.delete('play-f');street.paint();assert.ok(buttons()[1].firstElementChild.hidden);assert.ok(!buttons()[1].hidden);
 page.padActive=true;street.paint();assert.deepEqual(names(),['→ Chat','Y Pet']);
 page.padActive=false;page.touchUI=true;street.paint();assert.deepEqual(names(),['E Chat','F Pet']);
 page.paused=true;assert.equal(street.nativeAction(),'');assert.deepEqual(collect(street),[])
});

test('pick and throw use real Saturday choices after two street actions, without mutating on collection',()=>{
 const {street,sat,page,satButtons,collect}=setup();
 street.register({id:'test',...page.player,near:()=>({e:'握住',f:'松开'}),act:off});
 street.tick(.01);
 const before=JSON.stringify(sat.inspect()),rows=collect(street,sat),pick=rows[2];
 assert.deepEqual(rows.map(r=>[r.id,r.rank]),[['play-e',10],['play-f',11],['sat-0',12]]);
 assert.equal(pick.label,'捡锅');assert.equal(pick.release,null);assert.equal(sat.key(press),false);
 assert.equal(JSON.stringify(sat.inspect()),before);
 sat.paint();assert.equal(satButtons[0].textContent,'R 捡锅');
 page.parkLanguage.en=true;sat.paint();assert.equal(satButtons[0].textContent,'R Pick up pan');
 page.padActive=true;sat.paint();assert.equal(satButtons[0].textContent,'LB+X Pick up pan');
 page.padActive=false;page.touchUI=true;sat.paint();assert.equal(satButtons[0].textContent,'Pick up pan');
 page.touchUI=false;assert.ok(pick.invoke(press));assert.equal(sat.inspect().scene.pot.holder,'local');
 assert.equal(pick.invoke(press),false);
 const [toss,loan]=collect(sat);
 assert.equal(toss.rank,12);assert.equal(loan.rank,13);assert.equal(toss.label,'Tap to drop, hold to aim');
 assert.ok(toss.invoke(press));page.sim+=.75;toss.release(press);
 assert.equal(sat.inspect().scene.pot.mode,'flying')
});

test('stable online Saturday hold cancels on blur and sends only one action on release',()=>{
 const {sat,page,collect,messages,events}=setup({online:true}),s=R.initial();
 assert.ok(R.action(s,{...R.steps,style:-1,id:'guest'},'pick'));
 const sync=()=>sat.receive({t:'saturday.state',scene:structuredClone(s)});
 sync();const [first]=collect(sat);sync();const [next]=collect(sat);
 assert.equal(first.identity,next.identity);assert.equal(messages.length,0);
 assert.ok(first.invoke(press));events.keyup(press);assert.equal(sat.inspect().held,'throw');
 first.release(null);events.blur();first.release(press);assert.equal(sat.inspect().held,undefined);
 assert.ok(next.invoke(press));first.release(null);sync();page.sim+=.44;
 next.release(press);next.release(press);events.keyup(press);
 assert.deepEqual(messages.map(m=>m.t),['saturday.hold','saturday.cancel','saturday.hold','saturday.action']);
 assert.equal(messages.at(-1).a,'throw')
});

test('long-range Saturday invitations follow real local actions',()=>{
 const {page,sat,collect}=setup({where:R.tower});
 assert.equal(collect(sat)[0].rank,90);
 Object.assign(page.player,R.station);assert.equal(collect(sat)[0].rank,90);
 page.StreetEvents={near:()=> '帮忙收摊',active:off};
 assert.deepEqual(collect(sat).map(r=>[r.rank,r.label]),[[12,'帮忙收摊'],[91,'借单车领骑']]);
 page.gate='menu';assert.deepEqual(collect(sat),[])
});

test('standalone fixtures still accept legacy keys without SceneKeys',()=>{
 const {page,street,sat,buttons,satButtons}=setup({legacy:true});
 let hits=0;
 street.register({id:'old',...page.player,near:()=>({f:'试试'}),act:()=>{hits++}});
 street.tick(.01);street.paint();assert.equal(buttons()[1].firstElementChild.textContent,'F');
 assert.ok(street.key({...press,code:'KeyF'}));assert.equal(hits,1);assert.ok(street.up('f'));
 sat.paint();assert.equal(satButtons[0].textContent,'E 捡锅');
 assert.ok(sat.key(press));assert.equal(sat.inspect().scene.pot.holder,'local')
});

test('central route uses the native speaker even next to another stall, and a moving speaker remains the same target',()=>{
 const {street,route,page,buttons}=setup({routed:true,where:{x:0,y:0,z:0,a:0}});
 const actions=[],speaker={},patch={petSpeaker:speaker},pet={};
 patch.stop={kind:'streetAct',streetScene:patch,x:0,z:0};
 page.nearestStop=()=>({kind:'food'});page.CityLife.near=()=>patch.stop;
 page.useStation=stop=>actions.push(stop);page.streetKey=()=>actions.push('touch');
 const q=street.register({id:'pet',...page.player,patch,pet,near:()=>({nativeE:'搭话',f:'摸摸狗'}),
  act:()=>actions.push(q.pet),release:(_,k,p,t)=>actions.push(t)});
 street.tick(.01);street.paint();route.painted();
 const b=buttons()[0];
 assert.equal(street.nativeStop(),patch.stop);assert.equal(b.firstElementChild.textContent,'E');
 assert.equal(buttons()[1].firstElementChild.textContent,'F');
 patch.stop.x+=.11;
 assert.equal(route.key({...press,ctrlKey:true}),false);
 b.onpointerdown({...press,button:0,ctrlKey:true});assert.equal(actions.length,0);
 b.onpointerdown({...press,button:0});b.onclick({...press,detail:1,pointerType:'mouse'});
 assert.deepEqual(actions,[patch.stop]);
 b.onclick({...press,detail:0});assert.deepEqual(actions,[patch.stop,patch.stop]);
 const f={...press,code:'KeyF'};
 q.pet={};assert.ok(route.key(f));assert.equal(actions.length,2,'a new dog needs a new painted prompt');
 route.painted();assert.ok(route.key(f));assert.equal(actions.at(-1),q.pet);
 street.tick(.4);assert.ok(route.up(f));assert.equal(actions.at(-1),.4);assert.equal(route.up(f),false);
 page.touchUI=true;b.onpointerdown({...press,button:0});assert.equal(actions.at(-1),'touch')
});

test('a seated leaf tug retains both activity actions and only offers stand when the tug is idle',()=>{
 const {street,route,page}=setup({routed:true,where:{x:0,y:0,z:0,a:0}});
 const bench={kind:'bench'},calls=[];
 page.player.stool={p:bench,mode:'bench'};page.standUp=()=>calls.push('stand');
 let busy=false;
 street.register({id:'stalk',...page.player,ride:page.player.stool,bench,
  near:()=>busy?{e:'轻拉',f:'换梗'}:{nativeE:'起身',f:'扯老根'},
  act:(_,k)=>{calls.push(k);busy=true},release:(_,k,p,t)=>calls.push(t)});
 street.tick(.01);route.painted();
 assert.equal(street.nativeStop(),bench);assert.equal(route.label('main'),'E');assert.equal(route.label('play-f'),'F');
 const f={...press,code:'KeyF'};
 assert.ok(route.key(f));street.tick(.03);route.up(f);route.invalidate();route.painted();
 assert.equal(route.label('play-e'),'E');assert.equal(route.label('play-f'),'F');assert.equal(route.label('main'),'');
 assert.ok(route.key(press));street.tick(.58);route.cancel();route.up(press);
 assert.deepEqual(calls,['f',.03,'e',-1]);
 page.player.stool=null;page.player.x+=40;street.tick(.1);route.invalidate();route.painted();
 assert.equal(route.key(press),false);assert.equal(street.nativeStop(),null)
});

test('a wet bike keeps borrow, wipe and the distant Saturday invitation on three distinct keys',()=>{
 const {street,sat,route,page,satButtons}=setup({routed:true,online:true,where:R.tower});
 const stop={kind:'bike',...page.player},calls=[];
 page.nearestStop=()=>stop;page.useStation=p=>calls.push(p);
 page.ActivityNet.nearAction=()=>({open:'other'});
 street.register({id:'saddle1',...page.player,stop,near:()=>({nativeE:'借车',f:'刮坐垫'}),
  act:(_,k)=>calls.push(k),release:(_,k,p,t)=>calls.push(t)});
 street.tick(.01);street.paint();sat.paint();route.painted();
 assert.equal(street.nativeStop(),stop);
 assert.deepEqual(['main','play-f','sat-0'].map(k=>route.label(k)),['E','F','R']);
 assert.equal(satButtons[0].textContent,'R 参加双塔开奖');
 const f={...press,code:'KeyF'};
 for(const other of [{ctrlKey:true},{altKey:true},{metaKey:true},{isComposing:true},{target:{tagName:'INPUT'}}]){
  const event={...f,...other};
  assert.equal(route.key(event),false);assert.equal(street.key(event),false);assert.equal(sat.key(event),false)
 }
 assert.deepEqual(calls,[]);
 assert.ok(route.key(press));assert.ok(route.key(f));assert.ok(route.key({...f,repeat:true}));
 street.tick(.62);route.up(f);route.up(f);
 assert.deepEqual(calls,[stop,'f',.62])
});
