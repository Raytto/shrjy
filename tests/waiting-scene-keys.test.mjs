import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';

// Render the actual countdown, shoreline choices, station labels and scene
// buttons. Stand in only for the venue, game state and opening the full phone.
const root=new URL('../src/',import.meta.url),src=sourceReader(root);
const program=new Script([
  src.read('local.js'),
  readFileSync(new URL('gameplay/stone-game.js',root),'utf8'),
  src.read('sceneKeys.js'),
  src.read('activityNet.js').replace('const ActivityNet=(()=>{',
    'const ActivityNet=(()=>{ open=k=>calls.push(k+":"+mine().id);'),
  'nearestStop=()=>site; useStation=p=>calls.push(p.kind); Angling.stones=Skipping;',
  '({SceneKeys,ActivityNet,stationPrompt})'
].join('\n'));

function page(site=null){
 const nodes={},calls=[],sent=[],none=()=>false;
 function node(){
   const elements={};
   return {children:[],hidden:false,style:{removeProperty(){}},dataset:{},classList:{toggle(){}},events:{},
     setAttribute(){},addEventListener(event,fn){this.events[event]=fn},
     append(...kids){this.children.push(...kids);for(const kid of kids)if(kid.id)nodes[kid.id]=kid},
     querySelector(q){return elements[q]??=node()},replaceChildren(){this.children=[]}}
 }
 const c={frame:0,vehicle:null,nearCar:null,guard:{time:9},player:{},neighbor:null,buddy:null,
   Online:{active:true,connected:true,me:{hp:1,id:'a',cash:300},send(m){sent.push(m);return true}},
   gate:'',hudPause:false,mutedUI:false,shootout:null,paused:false,viewer:false,director:false,
   Subway:{active:none,near:none},Takeover:{active:none},RiverSport:{active:none,near:none},
   CampusCS:{active:none,sceneKeys:none},StreetPlay:{active:none,nativeAction:none,sceneKeys:none},
   Saturday:{sceneKeys:none},MotorNet:{sceneKeys:none},BottleFlip:{sceneKeys:none},StreetKick:{near:none},
   Angling:{near:none},GrandPrix:{near:none},RouteCup:{near:none},touchUI:false,padActive:false,race:false,
   boardingTarget:none,boardingVerb:none,nearPitchBall:none,activeCourt:none,Tennis:{near:none},
   Leisure:{verb:p=>p.verb},ChengduHomes:{prompt:none},closestActors(){},bootSound(){},
   cursorPanel:false,locked:false,requesting:false,denied:false,W:1280,H:800,
   document:{addEventListener(){},createElement:node,body:node()},window:{parkLanguage:{en:false}},
   $:id=>nodes[id],UI:{write(n,t){n.textContent=t}},ItemPrice:{line(){}},
   max:Math.max,min:Math.min,ceil:Math.ceil,round:Math.round,performance,site,calls};
 nodes.battle=node();
 const {SceneKeys:keys,ActivityNet:activity,stationPrompt}=program.runInNewContext(c);
 function room(id='room-a',kind='race',extras={}){
   const r={id,kind,name:'Club',members:[{id:'a',ready:true}],track:'river',fee:10,cap:5,
     scheduled:kind==='race',left:15000,...extras};
   activity.receive({t:'activity.rooms',rooms:id?[r]:[]})
 }
 function paint(){
   c.frame++;c.Angling.stones.offer(c.site);
   const hint=stationPrompt();keys.paint();return hint
 }
 function press(letter){
   const e={code:'Key'+letter,preventDefault(){}};
   return keys.key(e)||activity.key(e)
 }
 const waiting=()=>nodes.nearbyActions?.children.find(b=>b.dataset.action==='waiting');
 return {c,nodes,calls,sent,keys,activity,room,paint,press,waiting}
}
const bench={kind:'bench',id:12,title:'公园长椅',x:0,z:3,verb:'坐下'};
const food={kind:'food',id:13,title:'小吃',x:0,z:3,price:5,hp:3,verb:'购买'};
const river={kind:'fish',id:14,title:'河岸',x:0,z:3,verb:'钓鱼'};

for(const site of [bench,food,river])test('a pending race leaves '+site.kind+' under the physical key shown at the venue',()=>{
 const {room,paint,press,calls,keys,waiting,nodes}=page(site);
 room();const text=paint();
 assert.ok(text.startsWith('E '+site.verb),text);
 assert.equal(keys.projects('stop',site),true);
 if(site===food)assert.match(text,/¥5.*生命 \+3/);
 if(site===river){
   assert.match(nodes.shoreChoices.innerHTML,/钓鱼<kbd>E<\/kbd>/);
   assert.match(nodes.shoreChoices.innerHTML,/打水漂<kbd>F<\/kbd>/)
 }
 const waitKey=site===river?'R':'F';
 assert.equal(waiting().children[0].textContent,waitKey);
 assert.equal(waiting().children[1].textContent,'查看活动');
 assert.ok(press('E'));assert.deepEqual(calls,[site.kind]);
 assert.ok(press(waitKey));assert.deepEqual(calls,[site.kind,'race:room-a'])
});

test('checking the queue is visible and reachable on E when it is the only nearby action',()=>{
 const {room,paint,press,calls,waiting,nodes}=page();
 room();paint();
 assert.equal(nodes.nearbyActions.hidden,false);
 assert.equal(waiting().children[0].textContent,'E');
 assert.ok(press('E'));assert.deepEqual(calls,['race:room-a']);
 nodes.nearbyActions.events.click({stopPropagation(){},target:{closest:()=>waiting()}});
 assert.deepEqual(calls,['race:room-a','race:room-a'])
});
test('a metro entrance and a Saturday invitation keep their keys ahead of the room shortcut',()=>{
 const {c,room,paint,press,calls,keys,waiting}=page();
 c.Subway.near=()=>({i:0,j:2,name:'高新站 A口'});
 c.Subway.enter=()=>calls.push('metro');
 c.Saturday.sceneKeys=add=>add('sat-0',90,()=>calls.push('saturday'),'tower',null,'参加双塔开奖');
 room();assert.match(paint(),/走入站口或按 E/);
 assert.equal(keys.label('sat-0'),'F');
 assert.equal(waiting().children[0].textContent,'R');
 assert.ok(press('E'));assert.ok(press('F'));assert.ok(press('R'));
 assert.deepEqual(calls,['metro','saturday','race:room-a'])
});
test('without a real room id a stale activity descriptor cannot create a waiting button',()=>{
 const {activity,paint,keys,calls,press}=page(bench);
 activity.nearAction=()=>({open:'race'});
 paint();assert.equal(keys.label('waiting'),'');
 assert.ok(press('E'));assert.deepEqual(calls,['bench'])
});
test('removing the room cannot hand a stale E press or click to a bench before the HUD redraw',()=>{
 const {c,room,paint,keys,press,calls,nodes}=page();
 room();paint();c.site=bench;room(null);
 assert.ok(press('E'));assert.equal(keys.invoke('waiting'),false);assert.deepEqual(calls,[]);
 paint();assert.equal(nodes.nearbyActions.hidden,true);
 assert.ok(press('E'));assert.deepEqual(calls,['bench'])
});
test('a previous waiting button cannot cross rooms of the same kind or an id reused for another activity',()=>{
 for(const [id,kind] of [['room-b','race'],['room-a','mahjong']]){
   const {room,paint,press,keys,calls}=page();
   room();paint();room(id,kind);
   assert.equal(keys.invoke('waiting'),false);
   assert.ok(press('E'));assert.deepEqual(calls,[]);
   paint();assert.ok(press('E'));assert.deepEqual(calls,[kind+':'+id])
 }
});
test('a fourth nearby action masks only the countdown T hint, not the extension button or gamepad control',()=>{
 const {c,room,paint,press,waiting,nodes,calls,sent}=page(river);
 c.StreetKick.near=()=>({id:1,ball:true});
 room();paint();
 const extend=nodes.heatCountdown.querySelector('[data-heatextend]'),key=extend.querySelector('kbd');
 assert.equal(waiting().children[0].textContent,'T');assert.equal(key.hidden,true);
 assert.ok(press('T'));assert.deepEqual(calls,['race:room-a']);assert.equal(sent.length,0);
 assert.ok(!extend.disabled&&!extend.hidden);extend.onclick();
 assert.equal(sent[0].t,'activity.extend');assert.equal(sent[0].room,'room-a');
 c.StreetKick.near=()=>null;paint();assert.equal(key.hidden,false);assert.equal(key.textContent,'T');
 assert.ok(press('T'));assert.equal(sent[1].t,'activity.extend');
 c.touchUI=true;paint();assert.equal(key.hidden,true);
 c.touchUI=false;c.padActive=true;paint();assert.equal(key.hidden,false);assert.equal(key.textContent,'↑');
 c.padActive=false;room('room-a','race',{extended:true});paint();assert.equal(key.hidden,true);assert.ok(extend.disabled)
});
