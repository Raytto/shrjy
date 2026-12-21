// node tests/mobile-sight-layout.mjs <sizerHost.exe>
// Only the WebView2 QA copy sees this script. Check real button bounds,
// multi-pointer ownership, the shoulder camera and transition to a driver.
import {build,unpack,pack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';

function thumbStage(){
 capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);
 guard.touring=true;guard.nextIn=null;guard.slot=tool=0;
 touchUI=touchPinned=true;mouseMode=false;mutedUI=false;$('mobileTip').hidden=false;
 clearButtons();setHour(13,true);BasinRain.choose(1);followBack=false;modeCam=0;
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const control=$('aimTouch'),reticle=$('cross');
 const r=n=>Math.round(1000*n)/1000;
 function settle(n=1){
   for(let i=0;i<n;i++)stepGame(1/60,false);
   syncUI();viewCamera(.18);display(.03)
 }
 function reset(){
   cancelInput();
   Object.assign(player,{x:-172.1,y:0,z:191,a:0,p:-.056,ground:true,fly:false,swim:false,
     vx:0,vy:0,vz:0,stool:null});
   settle(6)
 }
 function finger(id,type,n,dx=0,dy=0){
   const b=$(id),rect=b.getBoundingClientRect(),x=rect.x+rect.width/2,y=rect.y+rect.height/2;
   if(type==='pointerdown')check(rect.width>0&&b.contains(document.elementFromPoint(x,y)),'blocked '+id);
   b.dispatchEvent(new PointerEvent(type,{pointerType:'touch',pointerId:n,isPrimary:n===31,clientX:x+dx,clientY:y+dy,bubbles:true,cancelable:true}))
 }
 const left=(type,dx,dy)=>finger('aimTouch',type,31,dx,dy);
 const tap=()=>{left('pointerdown');left('pointerup')};
 const state=()=>({held:control.getAttribute('aria-pressed')==='true',sight:!reticle.hidden,
   aim:aiming,fov:r(camera.fov),yaw:r(player.a),pitch:r(player.p),shots:guard.shots,fire:handFire});
 function exercise(){
   reset();
   const rest=state();check(!rest.aim&&!rest.sight,'initial aim');
   tap();settle(12);
   const on=state();
   check(on.held&&on.aim&&on.sight&&!on.fire&&on.shots===rest.shots&&on.fov<rest.fov-5,'tap shoulder '+JSON.stringify(on));
   tap();settle(14);const off=state();check(!off.aim&&!off.sight&&off.fov>on.fov+5,'release');
   left('pointerdown');left('pointermove',2,2);left('pointerup',2,2);settle();
   check(aiming&&abs(player.a-rest.yaw)<.003,'tap jitter');
   left('pointerdown');left('pointermove',103,-32);settle();
   const turned=state();
   check(turned.aim&&turned.held&&turned.yaw>rest.yaw+.13&&turned.pitch>rest.pitch+.04,'drag');
   // A stray pointer must not move the sight or cause a second toggle.
   finger('aimTouch','pointermove',91,-80,30);finger('aimTouch','pointerup',91);
   check(state().yaw===turned.yaw&&aiming,'foreign release');
   left('pointerup',103,-32);settle();
   check(!aiming&&!state().sight&&guard.shots===rest.shots,'drag release');
   left('pointerdown');left('pointercancel');check(!aiming&&!state().sight,'cancel');
   left('pointerdown');left('lostpointercapture');check(!aiming&&!state().sight,'capture loss');
   left('pointerdown');left('pointermove',47,0);
   finger('stick','pointerdown',41,0,-66);settle(8);
   const run=stick.classList.contains('sprinting')&&pressed.has('turbo')&&stickID===41&&pad.y<-.94;
   finger('leap','pointerdown',42);settle(3);
   const jump=player.vy>0||player.y>.1;
   check(run&&jump&&aiming&&handFire===false,'movement collision '+JSON.stringify([run,jump,pad.y,player.vy]));
   finger('leap','pointerup',42);finger('stick','pointerup',41,0,-66);
   check(stickID===null&&Math.hypot(pad.x,pad.y)<.01&&aiming&&!pressed.has('Space'),'movement release');
   left('pointermove',71,-17);
   check(viewChanged,'pending change of heading');
   cool=0;finger('fireTouch','pointerdown',52);const firing=state();
   check(!viewChanged,'same-frame shot uses new view');
   check(firing.fire&&firing.held&&firing.shots===rest.shots+1,'paired trigger');
   left('pointerup',71,-17);const fireOnly=state();
   check(!fireOnly.held&&fireOnly.aim&&fireOnly.fire,'trigger survives left up');
   finger('fireTouch','pointerup',52);const aid=state();
   check(!aid.aim&&!aid.fire&&aid.sight,'three-second visual aid');
   reset();tap();settle();const ready=state();
   check(ready.held,'aim before boarding');
   const car=addCar(-172.1,191,0,0xdedfd8,35,false,false);
   board(car);settle(2);
   const seated={style:vehicle?.style,wheel:RoadTouch.wheel,visible:control.offsetWidth>0,...state()};
   check(seated.style===35&&seated.wheel&&!seated.visible&&!seated.held&&!seated.aim,'wheel takeover');
   finger('roadGas','pointerdown',43);settle(6);
   check(pressed.has('gas')&&!aiming,'pedal');
   finger('roadGas','pointerup',43);board();settle(1);
   check(!vehicle&&!control.hidden&&!leftSight.held()&&!aiming,'dismount');
   const slot=cars.indexOf(car);if(slot!==-1)cars.splice(slot,1);
   reset();left('pointerdown');left('pointermove',34,19);cancelInput();left('pointerup',34,19);
   check(!aiming&&!leftSight.held()&&reticle.hidden,'cancelInput');
   tap();beltPick(5,true);settle();
   check(guard.slot===5&&control.hidden&&!aiming,'building tool '+JSON.stringify([guard.slot,tool,control.hidden,state()]));
   beltPick(1,true);settle();
   check(guard.slot===1&&tool===2&&control.hidden&&!aiming,'block tool');
   beltPick(0,true);settle();
   return {kind:'exercise',rest,on,off,turned,run,jump,firing,fireOnly,aid,seated}
 }
 function stage(en,on){
   if(window.parkLanguage.en!==en)window.parkLanguage.set(en);
   if(leftSight.held()!==on)tap();
   settle(6);
   return true
 }
 function report(){
   const box=control.getBoundingClientRect(),stickBox=stick.getBoundingClientRect();
   const blocks=[],occluded=[],edge=3;
   const ids=['stick','fireTouch','leap','descend','mobBoard','mobTalk','roadGas','roadBrake','heroTray','armory',
     'belt','orbSlots','packToggle','wearOpen','onMobile','streetAction','promptBar','centerTip','menu','switchGuide','waveBadge','mini','switchHint'];
   const rect=b=>[b.x,b.y,b.width,b.height].map(Math.round);
   for(const id of ids){
     const q=$(id);if(!q||q.hidden||!q.offsetWidth||!q.offsetHeight||getComputedStyle(q).visibility==='hidden'||getComputedStyle(q).opacity==='0')continue;
     const b=q.getBoundingClientRect();
     if(min(box.right,b.right)>max(box.left,b.left)&&min(box.bottom,b.bottom)>max(box.top,b.top))blocks.push([id,rect(b)])
   }
   for(const [x,y] of [[.5,.5],[.12,.5],[.88,.5],[.5,.12],[.5,.88]]){
     const node=document.elementFromPoint(box.x+box.width*x,box.y+box.height*y);
     if(!control.contains(node))occluded.push([x,y,node?.id||node?.tagName||'none'])
   }
   const label=control.lastElementChild.getBoundingClientRect();
   const clearance=Math.hypot(box.x+box.width/2-W/2,box.y+box.height/2-H/2)-box.width/2;
   const clipped=clearance<18||box.width<44||box.height<44||box.x<0||box.right>innerWidth||box.bottom>innerHeight||
     box.top<0||label.left<box.left+edge||label.right>box.right-edge||label.bottom>box.bottom;
   const hits=['stick','leap','fireTouch'].filter(id=>{
     const q=$(id),b=q.getBoundingClientRect();
     return !q.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
   });
   return {kind:'screen',size:[innerWidth,innerHeight],en:window.parkLanguage.en,text:control.innerText,
     ...state(),clearance:r(clearance),aimBox:rect(box),stickBox:rect(stickBox),occluded,hits,blocks,clipped,gl:renderer.getContext().getError()}
 }
 function overlay(id){
   // Place a test speaker just behind the camera, level with the reticle.
   // On a tall phone a wrapped side bubble can span the screen centre.
   const el=$(id),n={type:'citizen'};
   (el.firstElementChild||el).textContent='老板儿，冒菜已经送到楼下了，哪个过来拿一下？';
   const pos=(u,v)=>{
     const pt=V(u,0,v).applyMatrix4(camera.matrixWorld);
     Object.assign(n,{x:pt.x,y:pt.y-2.045,z:pt.z});
     $(id==='speech'?'streetVoice':'speech').hidden=true;
     check(CityLife.anchor(el,n),'speaker projection');
     el.style.opacity='1';
     const box=el.getBoundingClientRect(),aim=control.getBoundingClientRect();
     const hit=(a,b,c,d)=>box.right>a&&box.left<c&&box.bottom>b&&box.top<d;
     return {edge:el.dataset.edge,box:[box.left,box.top,box.width,box.height].map(Math.round),
       sight:!reticle.hidden,center:hit(W*.5-16,H*.5-16,W*.5+16,H*.5+16),
       button:hit(aim.left,aim.top,aim.right,aim.bottom)}
   };
   clearButtons();settle();const before=pos(-3,5);
   tap();settle(10);
   const left=pos(-3,5),right=pos(3,5),head=pos(0,-5);
   const shots=guard.shots;
   guard.clip=guard.gear.cap;guard.reload=0;cool=0;
   finger('fireTouch','pointerdown',52);finger('fireTouch','pointerup',52);tap();settle(3);
   check(guard.shots===shots+1,'one trigger per projection');
   const aid=pos(-3,5);
   return {kind:'overlay',id,size:[innerWidth,innerHeight],before,left,right,head,aid}
 }
 window.thumb={exercise,stage,report,overlay}
}

const root=process.env.CWW_JOB_RUNTIME||tmpdir();
const out=join(root,'mobile-sight');mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(out,'layout-'));
const host=resolve(process.argv[2]||join(root,'host/sizerHost.exe'));
const html=unpack(build()),end=html.lastIndexOf('})();</script>');assert.ok(end>0);
writeFileSync(join(dir,'world.html'),pack(html.slice(0,end)+'\n('+thumbStage.toString()+')();\n'+html.slice(end)));
const sizes=[[867,585],[740,360],[390,844],[568,320],[667,375],[844,390],[932,430],[1024,768],[768,1024],
 [320,568],[360,780],[412,915],[540,720],[600,800],[1280,720],[1300,878],[393,852],[640,360],[896,414],[320,520],[480,800],[540,360],[600,380],[534,340],[480,320],[500,470],[540,510],[320,480],[360,520],[360,480],[414,620]];
const steps=['thumb.exercise()'];
if(process.argv[3]==='input')sizes.splice(1);
for(const en of [false,true])for(const [i,[w,h]] of sizes.entries()){
 const on=((i%2)===0)!==en;
 steps.push(':viewport '+w+' '+h,'thumb.stage('+en+','+on+')',':wait 155','thumb.report()',':grab '+(en?'en':'zh')+'-'+w+'x'+h+'.png')
}
const screens=[[393,852],[320,520],[534,340],[867,585],[1280,720]];
for(const [w,h] of screens)for(const id of ['speech','streetVoice'])steps.push(':viewport '+w+' '+h,'thumb.stage(false,false)',':wait 158',
 'thumb.overlay("'+id+'")',':wait 117',':grab '+id+'-'+w+'x'+h+'.png');
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));console.log(dir);
const r=spawnSync(host,['world.html','steps.txt','867','585','profile'],{cwd:dir,windowsHide:true,encoding:'utf8',maxBuffer:6e6,timeout:266000});
const log=r.stdout+'\n'+r.stderr;writeFileSync(join(dir,'report.log'),log);
const records=r.stdout.split(/\r?\n/).filter(s=>s.startsWith('{')).map(s=>JSON.parse(s));
const errors=log.split(/\r?\n/).filter(s=>s.includes('ERROR')||s.includes('Error:')||s.includes('failed'));
const layouts=records.filter(r=>r.kind==='screen');
const bad=layouts.filter(q=>q.clipped||q.occluded.length||q.hits.length||q.blocks.length||q.gl||q.sight!==q.aim||q.aim!==q.held||
 q.text!==(q.en?(q.held?'Aiming':'Aim'):(q.held?'瞄准中':'瞄准')));
writeFileSync(join(dir,'checks.json'),JSON.stringify({records,bad,errors},null,2));
console.log('layout',layouts.length,'bad',bad.length,'errors',errors.slice(0,3));
for(const q of bad.slice(0,10))console.log(q.size,q.text,q.aimBox,q.hits,q.blocks,q.clipped);
console.log(records.find(q=>q.kind==='exercise'));
assert.equal(r.status,0,r.error?.message||r.stderr);
assert.equal(errors.length,0);
assert.equal(records[0]?.kind,'exercise');
assert.equal(layouts.length,sizes.length*2);
for(const [i,q] of layouts.entries())assert.deepEqual(q.size,sizes[i%sizes.length]);
assert.equal(bad.length,0);
assert.match(log,/Check \[\[\],0\]/);
const overlays=records.filter(q=>q.kind==='overlay');
assert.equal(overlays.length,screens.length*2);
assert.ok(overlays[0].before.center,'must reproduce a wide offscreen bubble');
for(const q of overlays){
 assert.deepEqual([q.left.edge,q.right.edge,q.head.edge,q.aid.edge],['left','right','','left']);
 for(const b of [q.left,q.right,q.head,q.aid])assert.ok(b.sight&&!b.center&&!b.button,JSON.stringify(q))
}
console.log('PASS',layouts.length,'mobile sight layouts and',overlays.length,'caption projections');
