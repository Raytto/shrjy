// WebView2 input integration. All hooks are appended only to this test page.
// Gamepad snapshots and transport are local, no messages leave the fixture.
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {build,pack,unpack} from '../build.mjs';
import {gearCatalog,createKit,makeItem,addItem} from '../hosting/online/arena-kit.mjs';
import {makeFlight,overPark} from '../hosting/online/arena-flight.mjs';
import {shirts,hats,starters,tiers,publicRating,dress,rank} from '../hosting/online/arena-rating.mjs';

function probe(data){
 capturing=true;soundOn=false;
 const {route,launch,zone,bag,catalog}=data;
 const traffic=[],steps=[];
 const check=(good,label)=>{if(!good)throw new Error(label+' · gate '+gate+' · '+JSON.stringify(traffic.slice(-2)));steps.push(label)};
 const key=(code,type='keydown')=>canvas.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true,cancelable:true}));
 const press=code=>{key(code);key(code,'keyup')};
 const gp={index:0,connected:true,mapping:'standard',buttons:Array.from({length:17},()=>({pressed:false,value:0})),axes:[0,0,0,0]};
 Object.defineProperty(document,'hasFocus',{configurable:true,value:()=>true});
 Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[gp]});
 function frame(...held){
   gp.buttons.forEach((b,i)=>{b.pressed=held.includes(i);b.value=Number(b.pressed)});
   Controller.poll(.016)
 }
 const btn=i=>{frame(i);frame()};
 function once(op,index){
   const last=traffic.at(-1);
   check(traffic.length===1&&(last.action||last.op)===op&&(index==null||last.index===index),op+' once');
   traffic.length=0
 }
 const report=()=>({checks:steps.length,gate,errors:window.faults});
 const onScreen=node=>{
   const b=node.getBoundingClientRect(),aim=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);
   return !!aim&&node.contains(aim)
 };
 function locker(){
   beginGame(false,0,true);guard.awaitStart=false;closeSheet(true);
   Online.testArena(null);Online.hosted=true;
   Arena.profile({name:'天府测试员',avatar:2,history:data.history},
     m=>traffic.push(structuredClone(m)),()=>traffic.push('exit'),()=>traffic.push('forget'));
   frame();frame(10);frame();
   check(document.activeElement===$('arStart')&&onScreen($('arStart')),'focus start');
   const seek=selector=>{
     for(let n=0;n<35;n++){
       if(document.activeElement?.matches(selector))break;
       btn(5)
     }
     const b=document.activeElement;
     check(b?.matches(selector)&&onScreen(b),'pad can reach '+selector);
     btn(0);return b
   };
   const look={};
   for(const part of ['shirt','hat','weapon']){
     const chosen=seek('[data-part="'+part+'"][aria-pressed="false"]');
     check(chosen.getAttribute('aria-pressed')==='true',part+' applied');look[part]=chosen.dataset.look
   }
   check(!$('arLocker').querySelector('input[type=checkbox]'),'matchmaking is automatic without a peer prompt');
   check($('arModel').querySelector('svg')&&$('arLocker').scrollWidth<=$('arLocker').clientWidth+1,'locker fits viewport');
   check($('arLocker').getBoundingClientRect().top>=0&&$('arLocker').getBoundingClientRect().bottom<=innerHeight+1,'locker not cut off');
   data.chosen=look;
   return report()
 }
 function history(){
   btn(3);
   check($('arHistory')&&document.activeElement===$('arBack'),'Y opens history');
   check($('arHistory').scrollWidth<=$('arHistory').clientWidth+1,'history fits viewport');
   btn(5);
   const m=traffic.shift();
   check(m?.t==='arena.history'&&m.page===1,'RB next page');
   Arena.receive({t:'arena.history',history:{...data.history,page:1}});
   btn(4);
   const prev=traffic.shift();
   check(prev?.t==='arena.history'&&prev.page===0,'LB previous page');
   return report()
 }
 function match(){
   btn(1);check(!!$('arLocker'),'B returns to locker');
   for(const [part,val] of Object.entries(data.chosen))check(document.querySelector('[data-part="'+part+'"][aria-pressed="true"]')?.dataset.look===val,part+' survives history');
   btn(9);btn(9);
   const m=traffic.shift();
   check(m?.t==='arena.match'&&!traffic.length,'Menu matches once');
   check(Object.keys(data.chosen).every(k=>data.chosen[k]===m.outfit[k]),'match sends chosen outfit');
   return report()
 }
 function setup(){
   guard.awaitStart=false;closeSheet(true);
   leaveLook(false);touchUI=true;mouseMode=false;hudPause=false;syncUI();
   Online.testArena({id:1,name:'试飞',avatar:2,hp:100,slot:0,shirt:'#47ac78',hat:'sport'});
   Online.hosted=true;Online.send=m=>{traffic.push(m);return true};
   document.body.classList.add('onStreet');
   Object.assign(guard,{touring:true,firstAid:0,trial:0,nextIn:null});
   window.parkOnline??={};Arena.join();
   press('Space');press('Space');
   check(!player.fly,'double tap cannot leave rooftop');
   check(!gate,'rooftop starts active');
   for(const code of ['KeyT','KeyY','KeyB','KeyN','KeyQ','KeyV','KeyE','KeyF','KeyR','KeyZ','KeyG','KeyU','KeyP','KeyM','Digit0','Digit2','F2','F4']){press(code);check(!gate,'lobby '+code)}
   $('driveNow').click();$('learn').click();$('mobBoard').click();$('mobTalk').click();
   check(!gate&&!traffic.length&&!race&&!vehicle&&!player.fly,'lobby blocks old commands');
   press('KeyH');check(gate==='pause','open pause');
   $('sheet').querySelector('[data-go="page-controls"]').click();
   check($('sheet').textContent.includes('背包')&&!$('sheet').textContent.includes('车库'),'mode help');
   press('KeyG');press('KeyU');press('KeyI');press('F2');
   check(gate==='pause'&&!traffic.length&&!race,'pause is isolated');
   press('Escape');press('Escape');check(!gate,'back to lobby');
   touchUI=innerWidth<880;mouseMode=!touchUI;syncUI();Arena.tick(.01);display(.016);
   check($('orbSlots')&&$('orbSlots').children.length===3&&!$('orbSlots').getClientRects().length,'old companion tray hidden on roof');
   check(!$('mobBoard').getClientRects().length&&!$('atlasQuick').getClientRects().length,'no old ride or atlas on roof');
   const roof=$('arRoof').getBoundingClientRect();
   for(const id of ['helpGuard','waveBadge','clock','camToggle','nextWave']){
     const b=$(id).getBoundingClientRect();
     check(!b.width||roof.right<=b.left||roof.left>=b.right||roof.top>=b.bottom||roof.bottom<=b.top,'roof clear of '+id)
   }
   return report()
 }
 function air(){
   Arena.receive({t:'arena.state',phase:'playing',air:true,alive:30,total:30});
   Arena.receive({t:'arena.flight.sync',route,zone,crew:[{slot:0,jump:null,open:0}],self:null});
   frame();btn(2);once('jump');
   Arena.receive({t:'arena.flight.jump',slot:0,jump:Online.serverNow,open:Online.serverNow+5100,...launch});
   ArenaFlight.tick(.016);ArenaFlight.camera(.016);ArenaFlight.draw();
   check(ArenaFlight.jetHidden()&&ArenaFlight.airborne,'clear jump');
   if(traffic[0]?.op==='drift')once('drift');
   btn(2);once('open');
   btn(8);check(ArenaFlight.choosing,'View opens chart');
   btn(8);check(!ArenaFlight.choosing,'View closes chart');
   Arena.receive({t:'arena.flight.land',slot:0});
   Object.assign(player,{...courtStart,fly:false,swim:false,ground:true});
   Arena.receive({t:'arena.state',phase:'playing',air:false,alive:30,total:30});
   Arena.receive({t:'arena.kit',kit:bag,catalog,hp:100});
   check(Arena.live&&!$('akBelt').hidden,'landed belt');
   return report()
 }
 function controller(){
   frame();btn(1);once('reload');
   btn(4);once('select',0);
   btn(5);once('select',0);
   btn(12);once('drop',1);
   btn(8);btn(4);btn(5);btn(12);
   check(ArenaFlight.choosing&&!traffic.length,'map blocks equipment inputs');
   btn(1);check(!ArenaFlight.choosing,'B dismisses map');
   frame(4);for(let i=0;i<16;i++)frame(4);frame();once('select',0);
   btn(13);check(ArenaKit.opened,'down opens pack');
   btn(2);once('reload');
   btn(3);once('drop',1);
   btn(1);check(!gate&&!ArenaKit.opened,'B closes pack');
   btn(9);check(gate==='pause','Menu pauses');
   btn(1);check(!gate,'B resumes');
   frame();btn(13);
   check(ArenaKit.opened&&document.activeElement?.dataset.akSlot==='1','pad starts at active weapon');
   btn(14);check(document.activeElement?.dataset.akSlot==='0','left moves in kit');
   btn(2);once('select',0);
   return report()
 }
 function offline(){
   Online.testLink(false);ArenaKit.tick(.03);frame();
   check(ArenaKit.opened&&$('akWindow').classList.contains('akOffline')&&$('akState').textContent==='重连中','disconnected view');
   btn(2);btn(3);check(!traffic.length,'no pad traffic offline');
   check($('akWindow').querySelector('.akInner').inert&&onScreen($('akClose')),'close reachable offline');
   return report()
 }
 function recover(){
   btn(1);check(!gate,'offline escape');
   btn(13);check(ArenaKit.opened,'can inspect offline');
   Online.testLink(true);ArenaKit.tick(.03);
   check(!$('akWindow').querySelector('.akInner').inert&&$('akHint').textContent.includes('已重新连接'),'connection restored');
   btn(1);check(!gate,'reconnected close');
   const empty=structuredClone(bag);
   empty.slots[1].loaded=0;
   const notes=[],notice=Online.notice;
   Online.notice=t=>notes.push(t);
   Arena.receive({t:'arena.kit',kit:empty,hp:100});
   cool=0;
   Online.testLink(true); // Match a fresh heartbeat before testing the dry-fire prompt.
   btn(7);
   check(!traffic.length&&notes.some(t=>t.includes('B 换弹')),'empty pad fire prompts reload');
   empty.slots[2]=null;
   Arena.receive({t:'arena.kit',kit:empty,hp:100});
   btn(1);check(!traffic.length&&notes.at(-1).includes('7.62')&&$('akAmmo').innerText.includes('7.62'),'missing caliber reported without shot');
   Online.notice=notice;
   Arena.receive({t:'arena.kit',kit:bag,hp:100});
   return report()
 }
 function seat(){
   const p=[...streetSeats.values()].flat().find(s=>s.kind==='bench'&&liveStop(s));
   check(!!p,'park bench');
   Object.assign(player,{x:p.px,z:p.pz,y:p.py??.04,a:atan2(p.x-p.px,p.pz-p.z),fly:false,swim:false,p:-.16});
   sitDown(p);ArenaKit.tick(.02);
   check(player.stool?.mode==='bench'&&$('akAmmo').innerText.includes('起身'),'seated hint');
   const n=guard.clip;
   btn(7);check(!traffic.length&&guard.clip===n,'cannot fire at rest');
   btn(15);check(!player.stool,'D-pad right stands');
   sitDown(p);ArenaKit.tick(.02);
   $('akAmmo').click();check(!player.stool&&!traffic.length,'touch stands without reloading');
   sitDown(p);press('KeyE');check(!player.stool,'E stands');
   ArenaKit.tick(.02);
   return report()
 }
 function desktop(){
   press('Digit1');once('select',0);
   press('KeyR');once('reload');
   press('KeyG');once('drop',1);
   press('Digit0');check(ArenaKit.opened,'zero opens');
   press('Tab');check(!gate,'tab closes');
   canvas.dispatchEvent(new WheelEvent('wheel',{bubbles:true,deltaY:120,cancelable:true}));once('select',0);
   $('atlasQuick').click();check(ArenaFlight.choosing,'minimap opens chart');
   press('KeyM');check(!ArenaFlight.choosing,'M closes chart');
   for(const code of ['KeyT','KeyB','KeyV','KeyN','KeyZ','KeyY','KeyQ','KeyJ','KeyP','KeyU','F2','F4']){press(code);check(!gate,'desktop '+code)}
   check(!gate&&!player.fly&&!race&&!traffic.length,'cannot open street actions on foot');
   return report()
 }
 function mobile(){
   touchUI=true;mouseMode=false;
   $('akBagKey').click();check(ArenaKit.opened,'tap pack');
   $('akClose').click();check(!gate,'tap close');
   $('akAmmo').click();once('reload');
   for(const id of ['mobility','summon','learn','push','swapBuild','nextWave','equipment','driveNow','dam','town'])$(id).click();
   check(!vehicle&&!gate&&!traffic.length&&!race,'legacy buttons do nothing');
   const orig=ArenaLoot.key,events=[];
   ArenaLoot.key=e=>{events.push(e.code);return true};
   $('mobTalk').click();$('mobBoard').click();
   ArenaLoot.key=orig;
   check(events.join() ==='KeyE,KeyF','touch pick and lift routed once');
   syncUI();ArenaFlight.tick(.02);ArenaKit.tick(.02);display(.016);
   check(onScreen($('akBagKey'))&&onScreen($('akAmmo')),'touch bag and weapon unobstructed');
   const bar=$('parkFlight').querySelector('.pfBar').getBoundingClientRect();
   for(const id of ['camToggle','helpGuard']){
     const b=$(id).getBoundingClientRect();
     check(!b.width||b.left>bar.right,'match status clear of '+id)
   }
   return report()
 }
 function feedback(){
   Online.testLink(true);frame();touchUI=true;mouseMode=false;
   Object.assign(player,{...courtStart,fly:false,swim:false,ground:true,a:0,p:-.15});
   Arena.receive({t:'arena.loot',op:'reset',v:44,props:[],gone:[]});
   const rows=[1,2,3].map(i=>[i,player.x,player.y,player.z-.3*i,'rapid',1,1,6,-1]);
   Arena.receive({t:'arena.loot',op:'supply',v:44,rows});
   ArenaLoot.tick();display(.016);
   const cue=$('alCue'),rect=cue.getBoundingClientRect(),buttons=[...cue.querySelectorAll('button')];
   check(rect.width&&buttons.length>=2,'two pickup actions');
   Arena.receive({t:'arena.out',slot:4,killer:'AI',name:'对手'});
   const feed=$('onToasts').lastElementChild.getBoundingClientRect();
   check(feed.bottom<rect.top||feed.right<rect.left,'notice clear of loot');
   $('pfMap').click();
   check(ArenaFlight.choosing&&!cue.getClientRects().length,'pickup layer gone');
   buttons.forEach(b=>b.click());
   check(!gate&&!traffic.length,'no take or bag');
   const map=$('pfMap'),b=map.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;
   check(document.elementFromPoint(x,y)===map,'map receives taps');
   map.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:x,clientY:y}));
   check(!ArenaFlight.choosing&&cue.getClientRects().length,'map marked and loot back');
   $('akBagKey').click();
   for(const id of ['rapid','heavy'])Arena.receive({t:'arena.loot',op:'got',v:44,id,qty:1});
   check($('akHint').textContent.includes('2 次')&&!$('onToasts').getClientRects().length,'grouped in bag');
   $('akClose').click();
   const full=structuredClone(bag);full.slots[1].loaded=catalog[full.slots[1].id].mag;
   Arena.receive({t:'arena.kit',kit:full,hp:100});
   check(['弹匣','备弹','已装满'].every(s=>$('akAmmo').textContent.includes(s)),'explicit ammo');
   const tree=parts.find(o=>o.type==='tree'&&o.draw.some(r=>r.t===52)&&!o.dead&&!o.falling&&abs(o.x+464)<185&&abs(o.z+502)<180);
   check(!!tree,'B courtyard foliage');
   const leaf=tree.draw.find(r=>r.t===52),m=leaf.m.elements;
   const read=()=>{const mat=M();leaf.B.mesh.getMatrixAt(leaf.k,mat);return mat.elements[15]};
   modeCam=1;
   Object.assign(player,{x:m[12],y:m[13]-1.4,z:m[14]-3});
   camera.position.set(m[12],m[13],m[14]);
   clearCanopy();const hidden=M();leaf.B.mesh.getMatrixAt(leaf.k,hidden);
   check(hidden.elements.slice(0,12).every(v=>!v)&&!tree.dead,'occluding leaves culled');
   modeCam=0;clearCanopy();check(read()===1,'restore leaves');
   for(const selected of [null,1]){
     const set=structuredClone(bag);set.selected=selected;
     Arena.receive({t:'arena.kit',kit:set,hp:100});
     Object.assign(player,{...courtStart,fly:false,swim:false,a:0,p:-.08});
     modeCam=0;viewCamera(.016);modeCam=1;viewCamera(.016);
     const hip=V(player.x,player.y+.97,player.z).project(camera);
     check(abs(hip.x)<.72&&Number.isFinite(hip.y),'return to follow view '+selected);
     const ray=followSpace;
     try{
       // Feed a short wall clearance to the actual shoulder/aim code.
       followSpace=()=>1.31;viewCamera(.016);
       const close=V(player.x,player.y+1.4,player.z).project(camera);
       check(abs(close.x)<.81&&Number.isFinite(close.y)&&abs(camera.position.z-player.z)<1.1,'wall tuck '+selected)
     }finally{followSpace=ray}
   }
   Arena.receive({t:'arena.kit',kit:bag,hp:100});
   Online.testLink(true);return report()
 }
 function cleanup(){
   $('akBagKey').click();Online.testLink(false);ArenaKit.tick(.03);
   check(ArenaKit.opened,'end session with stale sheet open');
   Arena.reset();
   check(!document.body.classList.contains('akLive')&&$('akBelt').hidden&&!gate&&!$('akGhost'),'HUD cleanup');
   return report()
 }
 window.testKitInput={locker,history,match,setup,air,controller,offline,recover,seat,desktop,mobile,feedback,cleanup};
}
const bag=createKit();
for(const id of ['rapid','heavy','med','bag'])assert.ok(addItem(bag,makeItem(id)));
bag.selected=1;bag.slots[1].loaded=7;
const {route,zones}=makeFlight('kit-input',Date.now());
const history=publicRating({score:985,...rank(985),tiers,shirts,hats,starters,outfit:dress(),wins:8,played:23,total:23,page:0,
 rows:Array.from({length:10},(_,i)=>({at:Date.now()-i*1800000,place:i+1,total:30,points:i+5,seconds:634,kills:3,monsters:4,reason:'前半名次',cause:'被击倒'}))});
const data={route,launch:overPark(route,route.start+3400),zone:zones[0],catalog:gearCatalog,bag,history};
const page=unpack(build()),tail='\n})();</script>';
const hook='return {init,tick,draw,hosted,send,';
assert.ok(page.includes(hook)&&page.includes(tail));
// launch.js has its own hosted constant. Change only Online in this QA copy.
const client='const hosted=!!window.parkOnline,peers=';
assert.equal(page.split(client).length,2);
const html=page.replace('return {init,tick,draw,clear,receive,key,camera:eye,','return {jetHidden:()=>!jet?.visible,init,tick,draw,clear,receive,key,camera:eye,').replace(client,client.replace('const ','let '))
 .replace(hook,'return {testLink(v){connected=v;socket=v?{readyState:1,bufferedAmount:0,close(){}}:null;lastFrame=performance.now()},testArena(user){inArena=hosted=connected=true;me=user;offset=Date.now()-performance.now();addEventListener("keydown",captureKey,true)},init,tick,draw,hosted,send,')
 .replace(tail,()=>'\n('+probe.toString()+')('+JSON.stringify(data)+');'+tail);
const dir=mkdtempSync(join(tmpdir(),'match-input-'));console.log(dir);
const stages=['locker','history','match','setup','air','controller','offline','recover','seat','desktop','mobile','feedback','cleanup'];
writeFileSync(join(dir,'test.html'),pack(html));
writeFileSync(join(dir,'cases.txt'),stages.flatMap(stage=>['testKitInput.'+stage+'()',...(['locker','history','setup','controller','offline','mobile'].includes(stage)?[':grab '+stage+'.png']:[])]).join('\n')+'\n');
const host=spawnSync(resolve(process.argv[2]),['test.html','cases.txt',process.argv[3]||'1152',process.argv[4]||'648','profile'],{cwd:dir,encoding:'utf8',timeout:135000,windowsHide:true});
writeFileSync(join(dir,'output.log'),(host.stdout||'')+'\n'+(host.stderr||''));
assert.equal(host.status,0,host.error?.message||host.stderr);
const lines=host.stdout.trim().split(/\r?\n/);
console.log(lines.slice(1).map(s=>s.slice(0,200)).join('\n'));
assert.equal(lines.pop(),'Check [[],0]');
assert.equal(lines.length,stages.length+1);
for(const [i,s] of lines.slice(1).entries()){
 const r=JSON.parse(s);
 assert.ok(r?.checks>0,stages[i]);assert.deepEqual(r.errors,[]);
 if(i===stages.length-1)assert.ok(r.checks>=100)
}
console.log('PASS arena controls');
await rm(join(dir,'profile'),{recursive:true,force:true,maxRetries:3});
