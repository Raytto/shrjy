// Pure scene/dialogue checks. The companion city-reactions.mjs drives the
// actual game in WebView2, including the keyboard, camera, CSS and animations.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Script,runInNewContext } from 'node:vm';
import { readFileSync } from 'node:fs';
import { sourceReader } from '../tools/sources.mjs';

const url=path=>new URL('../'+path,import.meta.url);
const read=path=>readFileSync(url(path),'utf8');
const T=runInNewContext(read('vendor/three.min.js')+';T',{AbortController,console});
const core=read('src/core.js').split('const StreetStart=')[0];
const markers=read('src/ui/hud/world-markers.js').split('function worldText(')[0];
const city=sourceReader(url('src/')).read('citylife.js');
const entry='return {tick,draw,reset,cheer,';
assert.ok(city.includes(entry),'CityLife interface changed');
const game=new Script([core,markers,city.replace(entry,'return {script,bestLine,conversation,monsterTopic,getSeed:()=>seed,tick,draw,reset,cheer,'),'CityLife'].join('\n'));
const citizen=(x=0,y=0,z=-5)=>({x,y,z,id:1,type:'citizen',a:0});
function fixture(W=1280,H=720){
 const elements={speech:{hidden:true}};
 const document={
   getElementById:id=>elements[id],body:{append(e){elements[e.id]=e},classList:{remove(){},toggle(){}}},
   createElement:()=>({offsetWidth:168,offsetHeight:38,dataset:{},style:{},append(){},setAttribute(){},querySelector(){return {}},
     addEventListener(type,fn){this['on'+type]=fn},classList:{remove(){},toggle(){}}})
 };
 const player={x:0,y:0,z:0},camera=new T.PerspectiveCamera(65,W/H,.05,800);
 function look(x,y,z){camera.lookAt(x,y,z);camera.updateMatrixWorld(true)}
 camera.position.set(0,1.68,0);look(0,1.68,-1);
 const env={T,W,H,player,camera,document,window:{parkLanguage:{en:false}},
   guard:{},sim:30,now:30,gate:'',paused:false,viewer:null,director:null,vehicle:null,
   crowd:[],monsters:[],Online:{},FieldNet:{units:[]},GuixiGarden:{P:(...a)=>a},
   ChengduStalls:{reset(){},tick(){},blocked:()=>false,lowerHands:()=>false},
   Subway:{active:()=>false},mutedUI:false,scanRay:()=>({d:Infinity}),race:null,shootout:null,aiming:false,
   talkEnd:0,playing:()=>false,inGameTime:()=>12,MetroMap:{stops:[]}};
 const api=game.runInNewContext(env);
 api.reset();
 return {env,api,look,elements,el:elements.streetVoice,voice:()=>api.inspect().voice}
}
test('each exchange has complete Chinese and English lines',()=>{
 const {api}=fixture(),banks=api.script;
 for(const name of ['bottle','fish','kill','table','dragonDown','dragon','web','moth','glob','pup','ram','shell','seer','king','monster']){
   assert.ok(banks[name].length>=3,name+' needs multiple reactions')
 }
 for(const [name,entries] of Object.entries(banks)){
   const seen=new Set();
   for(const row of entries){
     assert.ok(row.length===2||row.length===4,name);
     assert.ok(!seen.has(row[0]),name+' repeated '+row[0]);seen.add(row[0]);
     for(let i=0;i<row.length;i+=2){
       const [zh,en]=row.slice(i);
       assert.ok(zh.trim()&&en.trim(),name);
       assert.match(zh,/[\p{Script=Han}]|NB/u);assert.match(en,/[A-Za-z]/);
       assert.doesNotMatch(en,/\p{Script=Han}/u)
     }
   }
 }
 assert.ok(banks.dragon.some(([line])=>line.includes('煤气不行了，火再旺点嘛，正好有点冷。')));
 for(const name of ['fish','bottle','kill'])assert.ok(banks[name].some(([line])=>line==='卧槽，牛逼！'))
});
function trafficFixture(metro=true,bank=0){
 const f=fixture(),{env,api}=f;
 const p={x:0,z:bank,y:0,a:0,sp:9,grounded:true};
 const make=x=>{
   const d=Object.assign(citizen(x,0,bank-9),{seated:true});
   return {x,y:0,z:d.z,a:0,sp:10,grounded:true,driver:d,def:{h:1.5},bot:true,hull:85,hullMax:85,
     ...metro?{metroLane:{s:{}}}:{autoFlow:{l:{}}}}
 };
 const c=make(5),other=make(-6);
 const owns=b=>b.bot;
 Object.assign(env,{cars:[p,c],vehicle:p,AutoFlow:{owns},CDRoads:{traffic:{owns}},budget:{carRange:165}});
 env.camera.position.z=bank;f.look(0,1.68,bank-1);
 const step=(t=16)=>{env.now=env.sim+=t;api.conversation(p);api.paint()};
 step(0);assert.equal(f.voice(),null);
 return {...f,step,c,p,other}
}
test('a passing remark stays with the real driver through lane handover, not vehicle recycling',()=>{
 for(const metro of [false,true]){
   const {api,env,c,p,el,voice,step,look}=trafficFixture(metro,-2610);
   step(9);assert.equal(voice(),null);
   step(7);assert.equal(voice()?.cab,c);assert.equal(voice().n,c.driver);
   assert.equal(voice().k,'cabMall');assert.equal(el.dataset.tone,'ride');
   assert.equal(el.hidden,false);assert.equal(voice().edge,'');
   c.autoFlow=metro?{l:{}}:null;c.metroLane=metro?null:{s:{}};
   look(-6,1.8,p.z);step(.65);assert.equal(el.hidden,false);assert.ok(voice().edge);
   look(3,1.8,p.z-8);step(.54);assert.equal(voice().edge,'');
   const n=c.driver;
   c.driver={...n};api.paint();assert.equal(el.hidden,true);
   c.driver=n;env.cars.pop();api.paint();assert.equal(el.hidden,true)
 }
});
test('driver remarks preserve quiet, do not invent occupants and do not cross bridge decks',()=>{
 for(const patch of [{bot:false},{grounded:false},{driver:null},{dead:true},{hull:41},{tagged:true},{cupDone:true},
   {x:32},{x:17},{y:4},{sp:21},{a:Math.PI},{streetMirror:true},{z:11}]){
   const {c,step,voice}=trafficFixture();
   Object.assign(c,patch);step();assert.equal(voice(),null,JSON.stringify(patch))
 }
 const {env,c,step,voice,other}=trafficFixture();
 c.driver.pooled=true;step();assert.equal(voice(),null);
 c.driver.pooled=false;env.scanRay=()=>({d:1});step();assert.equal(voice(),null);
 env.scanRay=()=>({d:Infinity});step();assert.equal(voice()?.cab,c);
 env.cars.push(other);step(8);assert.equal(voice().cab,c);
 step(14);assert.equal(voice().cab,other)
});
test('street speakers and action feedback have priority over the passing lane',()=>{
 const {env,api,p,c,step,voice}=trafficFixture(false);
 const n=citizen(1,0,-4);env.crowd=[n];step();
 assert.equal(voice()?.n,n);assert.equal(voice().cab,null);
 env.crowd=[];step(7);assert.equal(voice().n,n);
 step(11);assert.equal(voice().cab,c);
 env.crowd=[n];assert.ok(api.cheer('kill',p));assert.equal(voice().n,n);
 assert.equal(voice().priority,4)
});
test('elevated and underground drivers can reply but no ground props are needed',()=>{
 for(const y of [8,-9]){
   const {p,c,step,voice}=trafficFixture();p.y=c.y=c.driver.y=y;step();
   assert.equal(voice()?.k,y>0?'cabBridge':'cabTunnel')
 }
});
test('line selection exhausts unused variants, shares cooldowns and preserves the map seed',()=>{
 const {env,api}=fixture(),initial=api.getSeed();
 function pick(name){env.sim+=3;return api.bestLine(name)[0]}
 for(const [name,entries] of Object.entries(api.script)){
   api.reset();
   assert.equal(new Set(entries.map(()=>pick(name))).size,entries.length,name)
 }
 api.reset();
 const shared='卧槽，牛逼！';
 assert.ok(api.script.bottle.some(()=>pick('bottle')===shared));
 assert.notEqual(pick('fish'),shared);assert.notEqual(pick('kill'),shared);
 assert.equal(api.getSeed(),initial)
});
test('cheers require a nearby, reachable actor and suppress repeated kills',()=>{
 const {env:e,api:c,voice}=fixture(),p=e.player;
 assert.equal(c.cheer('fish',p),false);
 for(const n of [citizen(24),citizen(0,4),{...citizen(),seated:true},{...citizen(),gathering:{gone:true}},{...citizen(),dead:true}]){
   e.crowd=[n];assert.equal(c.cheer('fish',p),false)
 }
 const side=citizen(-7,0,1),front=citizen();
 e.crowd=[side,front];
 e.scanRay=()=>({d:.8});assert.equal(c.cheer('bottle',p),false);
 e.scanRay=()=>({d:Infinity});assert.equal(c.cheer('kill',{x:0,z:-60}),false);
 assert.ok(c.cheer('kill',p,'web'));assert.equal(voice().n,front);
 e.sim+=2.5;assert.equal(c.cheer('kill',p,'web'),false);
 e.sim+=.3;assert.ok(c.cheer('kill',p,'dragon'));assert.equal(voice().k,'dragonDown');
 e.window.parkLanguage.en=true;
 assert.ok(c.cheer('fish',p,'table'));assert.equal(voice().k,'table');
 assert.ok(c.script.table.some(row=>row[1]===voice().text));
 assert.equal(c.inspect().cheers,3);
 c.reset();assert.equal(voice(),null);assert.equal(c.inspect().cheers,0)
});
test('threat priority, spawn grace and suppression include local and network monsters',()=>{
 const {env:e,api:c,voice}=fixture(),p=e.player;
 const web={x:5,y:0,z:-3,hp:29,spawn:.4,kind:'web'},dragon={x:62,z:-35,y:19,hp:300,dragon:true};
 e.crowd=[citizen()];e.monsters=[web];assert.equal(c.monsterTopic(p),null);
 web.spawn=.3;assert.equal(c.monsterTopic(p),'web');
 e.FieldNet.units=[dragon];assert.equal(c.monsterTopic(p),'web');
 e.Online.active=true;assert.equal(c.monsterTopic(p),'dragon');
 e.aiming=true;c.conversation(p);assert.equal(voice(),null);e.aiming=false;
 c.conversation(p);assert.equal(voice().k,'dragon');assert.equal(voice().priority,3);
 const first=voice();e.sim+=6.4;c.conversation(p);assert.equal(voice(),first);
 e.sim+=1;c.conversation(p);assert.equal(voice().k,'dragon');assert.notEqual(voice().text,first.text);
 dragon.dead=true;assert.equal(c.monsterTopic(p),'web');
 web.captured=true;assert.equal(c.monsterTopic(p),null)
});
test('the same actor has correct edge direction and a stable anchor after a turn',()=>{
 for(const [w,h] of [[1920,1080],[740,360],[360,780]]){
   const {api,env,el,look,voice}=fixture(w,h);
   const n=citizen(-4,0,5);env.crowd=[n];assert.ok(api.cheer('fish',env.player));
   const first=voice();
   const settle=()=>{
     for(let i=0;i<12;i++){env.sim+=1/60;api.paint()}
     assert.equal(el.hidden,false);assert.equal(voice(),first);
     assert.equal(first.n,n);assert.ok(first.x>=el.offsetWidth*.5&&first.x<=w-el.offsetWidth*.5);
     assert.ok(first.y>=el.offsetHeight*.5&&first.y<=h-el.offsetHeight*.5);
     return el.dataset.edge
   };
   assert.equal(settle(),'left');
   n.x=.02;assert.equal(settle(),'left','no flip-flop directly behind');
   n.x=4;assert.equal(settle(),'right');
   look(n.x,1.68,n.z);assert.equal(settle(),'');
   assert.ok(Math.abs(first.x-w*.5)<4);
   look(n.x,-10,n.z);assert.equal(settle(),'top');
   look(n.x,12,n.z);assert.equal(settle(),'bottom');
   env.gate='map';api.paint();assert.equal(el.hidden,true);
   env.gate='';env.sim=first.end+.01;api.paint();assert.equal(el.hidden,true)
 }
});
test('angling keeps sound without resuming the world and respects mute and HUD pause',()=>{
 const state={soundOn:true,paused:true,hudPause:false,gate:'angling',liveOverlay:()=>false};
 const audible=new Script(read('src/sound.js')+';playSoundNow').runInNewContext(state);
 assert.equal(audible(),true);
 state.soundOn=false;assert.equal(audible(),false);
 state.soundOn=true;state.hudPause=true;assert.equal(audible(),false);
 state.hudPause=false;state.gate='map';assert.equal(audible(),false);
 state.gate='bottle';state.liveOverlay=()=>true;assert.equal(audible(),true);
 state.soundOn=false;assert.equal(audible(),false);
 assert.equal(state.paused,true)
});
test('the fishing balloon clears the measured catch card in both phone orientations',()=>{
 // Award card rectangles from the real 740 × 360 and 360 × 780 WebView runs.
 for(const [w,h,left,top,right,bottom] of [[740,360,52,120,243,247],[360,780,83.24,124.47,276.76,247]]){
   for(const sign of [-1,1]){
     const {api,env,el,elements,voice}=fixture(w,h);
     Object.assign(el,{offsetWidth:192,offsetHeight:43});
     elements.fishResult={hidden:false,getBoundingClientRect:()=>({left,top,right,bottom})};
     env.gate='angling';env.crowd=[citizen(sign*3,0,6)];
     assert.ok(api.cheer('fish',env.player));api.paint();assert.equal(el.hidden,false);
     const {x,y,width,height,edge}=voice();
     assert.equal(edge,sign<0?'left':'right');
     assert.ok(x+width/2<=left||x-width/2>=right||y+height/2<=top||y-height/2>=bottom)
   }
 }
});
test('a pickup toast appearing on top of a moving driver never covers the current line',()=>{
 for(const [width,height] of [[1600,900],[740,360],[360,780]]){
   const {env,api,el,voice,elements,step}=trafficFixture();
   env.W=width;env.H=height;
   step(20);assert.ok(voice()?.cab);assert.equal(el.hidden,false);
   const {x,y}=voice(),l=Math.max(0,x-110),t=y-25;
   const tip={offsetWidth:192};
   elements.onToasts={childElementCount:1,lastElementChild:tip,children:[tip],
     getBoundingClientRect:()=>({width:220,height:50,left:l,right:l+220,top:t,bottom:t+50})};
   api.paint();
   const v=voice();assert.equal(el.hidden,false);
   assert.ok(v.y+v.height/2<=t||v.y-v.height/2>=t+50||v.x+v.width/2<=l+14||v.x-v.width/2>=l+206);
   elements.onToasts.childElementCount=0;elements.onToasts.children=[];step(.6);
   assert.ok(Math.abs(v.y-y)<1)
 }
});
test('standing citizens animate both arms briefly and return to idle',()=>{
 const {api,env}=fixture(),hands=[],n=citizen();
 env.People={of:()=>({}),detail:()=>1,art:{arm:(skin,base,q,shoulder,elbow,wrist)=>hands.push([q,wrist.x])}};
 env.crowd=[n];assert.ok(api.cheer('bottle',env.player));
 const gesture=()=>api.gesture(n,new T.Matrix4(),new T.Matrix4(),{});
 env.sim+=.45;
 for(let j=0;j<60;j++){
   assert.equal(gesture(),2);
   const [l,r]=hands.slice(-2);assert.equal(l[0],-1);assert.equal(r[0],1);
   assert.ok(Math.abs(l[1]+r[1])<1e-6);env.sim+=1/60
 }
 const reach=hands.filter(([q])=>q===1).map(([,x])=>x);
 assert.ok(Math.min(...reach)<.059&&Math.max(...reach)>.28);
 env.sim+=4;assert.equal(gesture(),0);assert.equal(hands.length,120)
});
