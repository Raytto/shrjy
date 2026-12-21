import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';

const read=p=>readFileSync(new URL('../src/'+p,import.meta.url),'utf8');
const street=new Script(read('ui/hud/street.js')+'\n;StreetHud');
const menu=new Script(read('ui/pause-menu.js')+'\n;pauseHelp');
const scene=new Script(sourceReader(new URL('../src/',import.meta.url)).read('sceneKeys.js')+'\n;SceneKeys');
const battle=read('ui/hud/battle.js');
const hints=new Script('(function(g,calm=true,kit=false,sea=false,flying=false){\n'+
  battle.slice(battle.indexOf(' const shortcut=StreetHud.shortcut;'),battle.indexOf(' let prompt=promptText(g,line)'))+
  '\nreturn line})');
const language=read('uiLanguage.js').replace(/\/\* @include (ui\/language\/[\w-]+\.js) \*\//g,(_,file)=>
  file.endsWith('/display.js')?'const canvas=0,write=0,refresh=0,original=0;':read(file));
const ui=new Script(language+'\n;UI').runInNewContext({window:{parkLanguage:{en:true}}});
function world(withKeys=true){
 const called=[],price=[],nodes={},classes=new Set();
 const $=id=>nodes[id]??={hidden:true,dataset:{},style:{},offsetWidth:140,offsetHeight:38,
   classList:{contains:k=>classes.has(k),toggle:(k,on)=>on?classes.add(k):classes.delete(k)},
   getBoundingClientRect:()=>({width:0,height:0})};
 const cab={x:4,y:0,z:5,verb:'坐车'};
 const stall={x:0,y:0,z:4,kind:'food',title:'春饼',price:15,laneSite:true};
 const inactive=()=>false,keys={main:'F',ride:'E'};
 const c={
   $,put:(id,t)=>{$(id).textContent=t},W:1000,H:600,guard:{},player:{y:0,p:0},
   gate:'',race:null,viewer:null,director:null,vehicle:null,mutedUI:false,touchUI:false,padActive:false,
   freeCursor:false,nearCar:cab,neighbor:null,buddy:null,stop:stall,Online:{active:true},
   window:{parkLanguage:{en:false}},isPlacing:inactive,Subway:{active:inactive,near:inactive},
   Takeover:{active:inactive},RiverSport:{near:inactive},StreetPlay:{active:inactive},
   Tennis:{near:inactive},StreetKick:{near:inactive},Saturday:{usesE:inactive},
   Angling:{stones:{offer:inactive}},CityLife:{watching:inactive},stationCD:()=>0,
   ChengduStalls:{offer:p=>p.title+' ¥'+p.price},Leisure:{verb:()=> '购买'},
   nearestStop:()=>c.stop,boardingTarget:()=>c.nearCar,boardingVerb:p=>p?.verb||'',
   ItemPrice:{stall:(...args)=>price.push(args)},projected:(x,y,z)=>({x:500+x*50,y:300,in:z>0}),
   clamp:(n,a,b)=>Math.min(b,Math.max(a,n)),...Object.fromEntries(['min','max','round','floor','hypot'].map(k=>[k,Math[k]])),
   rideKey:()=>called.push('old vehicle'),streetKey:()=>called.push('old street'),playMouse:()=>called.push('lock')
 };
 if(withKeys)c.SceneKeys={enabled:()=>!c.touchUI&&!c.padActive,
   label:(id,fallback)=>c.SceneKeys.enabled()?keys[id]:fallback,
   invoke:id=>{called.push(id);return true}};
 const hud=street.runInNewContext(c),node=$('streetAction'),button=$('streetButton');
 return {c,keys,hud,node,button,called,price,classes,draw:()=>hud.action(c.guard),stall,cab}
}

test('a projected shop keeps the exact price object and action when F or G is assigned',()=>{
 const {c,keys,node,button,draw,price,classes,called,stall}=world();
 for(const letter of ['F','R','T','G']){
   keys.main=letter;
   assert.equal(draw(),true);assert.equal(node.hidden,false);
   assert.equal(node.dataset.key,letter);assert.equal(button.textContent,letter);
   assert.equal(node.dataset.action,'main');assert.equal(classes.has('cityOffer'),true);
   const [id,verb,target,g]=price.at(-1);
   assert.equal(id,'streetVerb');assert.equal(verb,'购买 · 春饼 ¥15');
   assert.equal(target,stall);assert.equal(g,c.guard);
   node.onclick();assert.equal(called.pop(),'main')
 }
});

test('the live router and HUD agree on the exact shop, home, station, court, vehicle and neighbor',()=>{
 const {c,draw,node,button,price,called,stall,cab}=world(false);
 const none=()=>false;
 Object.assign(c,{frame:0,paused:false,hudPause:false,shootout:null,bootSound(){},
   CampusCS:{active:none,sceneKeys:none},RouteCup:{near:none},GrandPrix:{near:none},
   MotorNet:{sceneKeys:none},BottleFlip:{sceneKeys:none},nearPitchBall:none,activeCourt:none,
   ChengduHomes:{prompt:()=>c.home||'',interact:()=>called.push('home')},
   MetroMap:{stops:[{exits:[{x:0,z:4}]}]},useStation:p=>called.push(p.title),
   aidNow:none,blip:()=>2,NeighTalk:{nickname:()=> 'Sam'},relief:()=>called.push('talk')
 });
 c.Online.active=false;c.Angling.stones.sceneKeys=none;c.RiverSport.active=none;
 c.StreetPlay.sceneKeys=none;c.StreetPlay.nativeAction=none;
 c.Saturday.sceneKeys=add=>add('sat-0',12,none,1,null,'活动');
 c.SceneKeys=scene.runInNewContext(c);
 function step(){c.frame++;draw();c.SceneKeys.painted()}
 step();assert.equal(node.dataset.action,'main');assert.equal(button.textContent,'F');
 c.stop={...stall};node.onclick();assert.deepEqual(called,['春饼']);
 c.home='E 进屋';step();
 assert.equal(node.dataset.action,'ride');assert.equal(button.textContent,'R');
 c.nearCar=null;step();assert.equal(node.hidden,true);
 c.home='';step();assert.equal(node.dataset.action,'main');
 c.home='E 进屋';node.onclick();assert.deepEqual(called,['春饼']);
 c.home='';c.Subway.near=()=>({i:0,j:0,name:'高新'});step();
 assert.equal(price.at(-1)[1],'进站 · 高新');
 const tennis={id:1};
 c.Subway.near=none;c.Tennis.near=()=>tennis;step();assert.equal(price.at(-1)[1],'打网球');
 c.Tennis.near=none;c.stop=null;c.neighbor={x:1,y:0,z:4};step();
 assert.equal(price.at(-1)[1],'邀请同行 · Sam');node.onclick();
 assert.deepEqual(called,['春饼','talk']);
 c.nearCar=cab;c.neighbor=null;step();
 assert.equal(node.dataset.action,'ride');assert.equal(button.textContent,'F');
 c.Saturday.sceneKeys=none;step();assert.equal(button.textContent,'E')
});

test('ride projection shares its letter with the curb even when play, soccer and Saturday are nearby',()=>{
 const {c,keys,node,button,draw,price,classes,called}=world();
 draw();c.stop=null;c.Saturday.usesE=c.StreetKick.near=c.StreetPlay.active=()=>true;
 for(const letter of ['E','F','R','T','G']){
   keys.ride=letter;
   assert.equal(draw(),true);assert.equal(node.hidden,false);
   assert.equal(node.dataset.action,'ride');assert.equal(node.dataset.key,letter);
   assert.equal(button.textContent,letter);assert.equal(classes.has('cityOffer'),false);
   assert.equal(price.at(-1)[1],'坐车');assert.equal(price.at(-1)[2],false);
   node.onclick();assert.equal(called.pop(),'ride')
 }
});

test('the actual curb panel and the projected taxi show one ride letter in Chinese and English',()=>{
 const {c,cab,keys,node,button,draw}=world();
 c.stop=null;c.Online.active=false;
 Object.assign(cab,{driver:{seated:true},style:1,hull:10,vy:0});
 let panel,now=0;
 Object.assign(c,{paused:false,hudPause:false,pending:false,abs:Math.abs,blip:()=>3,takeoverReady:()=>true,
   performance:{now:()=>now},document:{head:{append(){}},body:{append(el){panel=el}},
     createElement:()=>({dataset:{},setAttribute(){},addEventListener(){}})}});
 const curb=new Script(read('online/motor-curb.js')+'\n;Curb').runInNewContext(c);
 curb.init();
 const get=c.$;
 c.$=id=>id==='streetRide'?panel:get(id);
 panel.getBoundingClientRect=()=>({top:290,bottom:342,left:540,right:750,width:210});
 for(const en of [false,true])for(const [ride,rob] of [['E','F'],['F','R'],['R','T'],['T','G']]){
   c.window.parkLanguage.en=en;keys.ride=ride;keys.rob=rob;now+=150;
   curb.tick(.15);draw();
   assert.equal(panel.hidden,false);assert.equal(node.hidden,false);
   assert.equal(node.dataset.action,'ride');assert.equal(button.textContent,ride);
   assert.match(node.style.transform,/translate\(700px,279px\)/);
   assert.ok(panel.innerHTML.includes('data-curb="ride">'+button.textContent+' · '+(en?'Ride':'坐车')));
   assert.ok(panel.innerHTML.includes('data-curb="rob">'+rob+' · '+(en?'Take over':'抢车')));
   assert.doesNotMatch(panel.innerHTML,/Shift/)
 }
});

test('a taxi changing seats, another cab or a new price must not inherit the previous click',()=>{
 const {c,node,cab,draw,called,stall}=world();
 draw();stall.price++;node.onclick();assert.deepEqual(called,[]);
 c.stop=null;draw();cab.verb='抢车';node.onclick();assert.deepEqual(called,[]);
 c.nearCar={...cab};node.onclick();assert.deepEqual(called,[]);
 node.onclick();assert.deepEqual(called,['ride'])
});

test('a lost slot or changed action cannot trigger the old physical key on click',()=>{
 const {c,keys,node,draw,called}=world();
 draw();keys.main='';keys.ride='F';
 node.onclick();assert.deepEqual(called,[]);
 draw();assert.equal(node.dataset.action,'ride');
 c.freeCursor=true;c.SceneKeys.invoke=()=>false;
 node.onclick();assert.deepEqual(called,[]);
 keys.ride='';draw();assert.equal(node.hidden,true);
 keys.main='E';draw();c.gate='phone';node.onclick();assert.deepEqual(called,[]);
 draw();assert.equal(node.hidden,true)
});

test('court and metro entrances remain main actions even with reassigned letters',()=>{
 const {c,keys,node,button,draw,price}=world();
 c.Tennis.near=()=>true;keys.main='G';
 draw();assert.equal(node.dataset.action,'main');assert.equal(button.textContent,'G');
 assert.equal(price.at(-1)[1],'打网球');
 c.Subway.near=()=>({i:0,j:0,name:'天府三街'});c.MetroMap={stops:[{exits:[{x:0,z:4}]}]};
 keys.main='T';draw();assert.equal(button.textContent,'T');assert.equal(price.at(-1)[1],'进站 · 天府三街')
});

test('the projection stays in view and is removed for an off-screen or unavailable target',()=>{
 const {c,node,cab,draw}=world();
 c.stop=null;node.offsetWidth=312;cab.x=-9;draw();
 assert.match(node.style.transform,/translate\(163px,300px\)/);
 cab.z=-1;draw();assert.equal(node.hidden,true);
 cab.z=1;cab.verb='';draw();assert.equal(node.hidden,true);
 cab.verb='驾驶';cab.x=9;draw();assert.match(node.style.transform,/translate\(837px,300px\)/);
 c.player.stool={};draw();assert.equal(node.hidden,true)
});

test('touch, gamepad and standalone fixtures preserve their icons and original click handlers',()=>{
 for(const mode of ['touch','pad','standalone']){
   const {c,node,button,draw,called}=world(mode!=='standalone');
   c.touchUI=mode==='touch';c.padActive=mode==='pad';
   draw();assert.equal(node.dataset.key,'E');assert.equal(button.hidden,c.touchUI);
   assert.equal(button.textContent,c.padActive?'→':'E');
   node.onclick();assert.deepEqual(called,['old street']);
   c.stop=null;draw();assert.equal(node.dataset.key,'F');assert.equal(button.textContent,c.padActive?'Y':'F');
   node.onclick();assert.deepEqual(called,['old street','old vehicle']);
   c.StreetPlay.active=()=>true;draw();assert.equal(node.hidden,true)
 }
});

test('battle HUD keeps landing, exit, boarding and rescue hints synchronized with the assigned action',()=>{
 const {c,hud,keys}=world();
 Object.assign(c,{StreetHud:hud,modeCam:0,NeighTalk:{nickname:()=> 'Sam'}});
 c.Online.active=false;
 const line=hints.runInNewContext(c);
 for(const letter of ['E','F','R','T','G']){
   keys.ride=letter;keys.main=letter;
   c.vehicle={rig:true,support:3};assert.ok(line({}).endsWith(letter+' 降落'));
   c.vehicle={rig:true,support:2};assert.ok(ui.text(line({})).endsWith(letter+' Land'));
   c.vehicle={};assert.match(ui.text(line({})),new RegExp(letter+' (?:Leave|to exit)$'));
   c.vehicle=null;c.window.parkLanguage.en=true;
   const driving=ui.text(line({touring:true}));
   assert.ok(driving.includes(letter+' Get in'));assert.doesNotMatch(driving,/[\u3400-\u9fff]/);
   c.neighbor={rescuedDown:1};assert.equal(ui.text(line({stage:10},false)),letter+' Rescue Sam')
 }
 keys.ride='';assert.doesNotMatch(line({done:0}),/上车|undefined/);
 c.vehicle={};assert.doesNotMatch(line({}),/离开|undefined/);
 c.padActive=true;assert.ok(line({}).endsWith('F 离开'));
 c.padActive=false;c.touchUI=true;assert.equal(line({}),'')
});

test('keyboard help explicitly orders contextual keys for online and solo and leaves touch and pad alone',()=>{
 for(const active of [true,false])for(const mode of ['keyboard','touch','pad']){
   const help=menu.runInNewContext({Online:{active},touchUI:mode==='touch',padActive:mode==='pad',
     PadHud:{guide:[['手柄',['Y','上下车']]]}})();
   if(mode==='keyboard'){
     assert.match(help,/E F R T G/);
     assert.doesNotMatch(help,/F \/ E|F \/ G|Shift \+ [EF]</);
     const label=help.match(/<b>E F R T G<\/b><span>([^<]+)<\/span>/)[1];
     assert.match(ui.text(label),/press E/i);
     assert.doesNotMatch(ui.text(label),/[\u3400-\u9fff]/)
   }else assert.doesNotMatch(help,/E F R T G/)
 }
});

test('English action prompts retain every assigned letter, including reassigned ride, theft and boat keys',()=>{
 for(const key of 'EFRTG'){
   for(const [cn,en] of [['坐车','Ride'],['抢车','Take over'],['下车','Get out'],['上车','Get in'],
     ['驾驶','Drive'],['下船','Get off'],['登机','Board'],['骑乘','Mount'],['下车送达','Exit to drop off'],
     ['洗车','Wash car'],['查看活动','View event'],['踢足球','Kick ball'],['打水漂','Skip stones']]){
     assert.equal(ui.text(key+' '+cn),key+' '+en)
   }
   assert.equal(ui.text(key+' 邀请 Sam 同行'),key+' Invite Sam along');
   assert.equal(ui.text('走入站口或按 '+key+'　1 号线 · 天府三街'),'Walk in or press '+key+'  Line 1 · 天府三街');
   assert.equal(ui.text('走入蓝色站口，或按 '+key+' 进站'),'Walk through the blue entrance or press '+key)
 }
});

test('actual Chinese approach tips become English without hard-coding an unreached action key',()=>{
 const tips=new Set();
 for(const file of ['panels.js','local.js','design.js','motion.js','inventory.js','pack.js','fleet.js','firefriend.js',
   'orbteam.js','grandprix.js','circuits.js','chengdu-map/traffic.js','gameplay/items/vehicles-and-loot.js',
   'gameplay/jinjiang-boats.js','danceHall.js','routecup.js','angling.js','atlas.js','subway.js','tennis.js','ui/atlas/places.js']){
   for(const m of read(file).matchAll(/(['"])([^'"<>\r\n]*(?:按提示|请先下车，再使用工具)[^'"<>\r\n]*)\1/g))tips.add(m[2].trim())
 }
 assert.ok(tips.has('按 G 再按 5 召唤烬羽 · 靠近后按提示骑乘'));
 assert.ok(tips.has('已下车 · 靠近后按提示上车'));
 assert.ok(tips.has('已停在屋顶 · 靠近后按提示再登机'));
 assert.ok(tips.has('步行或驾车靠近起点，按提示选择赛车'));
 for(const cn of tips){
   const en=ui.text(cn);
   assert.match(en,/[a-z]/i,cn);
   assert.doesNotMatch(en.replace('欧洲中心',''),/[\u3400-\u9fff]|press hint|\bF\b|Shift\s*\+/i,cn)
 }
 assert.match(ui.text('靠近行人后按提示打招呼'),/use the key shown to say hello/);
 assert.match(ui.text('按提示下车送达'),/drop off your passenger/);
 assert.match(ui.text('北圆台朝西 · 面向欧洲中心，按提示钓鱼'),/欧洲中心.*fish/);
 assert.equal(ui.text('乐狗卡丁车场'),'Legou Karting Circuit');
 assert.equal(ui.text('乐狗卡丁车'),'Legou Kart');
 assert.match(ui.text('乐狗卡丁车 · 园区车友会'),/^Legou Kart Club/)
});

test('registered map addresses retain the Chinese sign but race senders use the English club name',()=>{
 const parkLanguage={en:false};
 const source=sourceReader(new URL('../src/',import.meta.url)).read('uiLanguage.js');
 const live=new Script(source+'\n;UI').runInNewContext({window:{parkLanguage,addEventListener(){}},MutationObserver:class{}});
 const circuits=[['乐狗卡丁车场','Legou Karting Circuit'],['十陵 · 超音速卡丁车场','Shiling Supersonic Karts']];
 live.locations(circuits.map(([name])=>({name})),[],[]);
 for(const [name,english] of circuits){
   for(const selector of ['.ios-thread strong','.ios-letter #iosLink strong','.onPhone>header>strong']){
     const text={nodeType:3,data:name,parentElement:{matches:list=>list.split(',').includes(selector),closest:()=>null}};
     parkLanguage.en=true;live.refresh(text);assert.equal(text.data,english);assert.equal(live.text(name),name);
     parkLanguage.en=false;live.refresh(text);assert.equal(text.data,name)
   }
   let title=name;
   const host={nodeType:1,matches:s=>s.split(',').includes('.onPhone'),closest:()=>null,hasAttributes:()=>true,hasAttribute:k=>k==='aria-label',
     getAttribute:k=>k==='aria-label'?title:null,setAttribute:(k,v)=>{if(k==='aria-label')title=v}};
   parkLanguage.en=true;live.refresh(host);assert.equal(title,english);
   parkLanguage.en=false;live.refresh(host);assert.equal(title,name)
 }
});

test('the delivered race and court invitations translate the actual templates and give no fixed future key',()=>{
 const source=read('online/mail-schedule.js').split('const cityMail=')[0];
 const letters=new Script(source+'\n;letters').runInNewContext({letters:[],apps:new Proxy({},{get:(_,id)=>[id]})});
 for(const [id,meaning] of [['legou',/Seven karts, three laps/],['rush',/five-driver race/],['court',/backhand/]]){
   const letter=letters.find(m=>m.id===id);assert.ok(letter,id);
   const body=ui.text(letter.body);
   assert.match(body,meaning);assert.doesNotMatch(body,/[\u3400-\u9fff]|\bpress [EFRTG]\b/i);
   assert.doesNotMatch(ui.text(letter.sender),/[\u3400-\u9fff]/)
 }
});
