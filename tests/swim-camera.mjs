// Injected into a temporary offline build. No player account or save is used.
// Only starting positions, weather and input devices are selected by the fixture.
import {build,unpack,pack,version} from '../build.mjs';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
function waterStage(){
 let home,holdY,boat,openSide=1,failed=[];
 const round3=n=>Math.round(n*1000)/1000;
 const key=(code,down)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 const tap=code=>{key(code,true);key(code,false)};
 const check=(ok,why)=>{if(!ok)failed.push(why)};
 const tick=dt=>{now+=dt;stepGame(dt,false);closestActors();syncUI();display(1/30)};
 function point(id,type,pid=6,dx=0,dy=0){
   const b=$(id),r=b.getBoundingClientRect();
   const x=r.left+r.width*(.5+dx),y=r.top+r.height*(.5+dy);
   if(type==='down')check(r.width>0&&b.contains(document.elementFromPoint(x,y)),id+' unreachable');
   b.dispatchEvent(new PointerEvent(type==='lost'?'lostpointercapture':'pointer'+type,
     {bubbles:true,cancelable:true,pointerType:'touch',pointerId:pid,clientX:x,clientY:y,button:0,buttons:type==='up'?0:1}))
 }
 function control(code,id,down){
   if(!touchUI)key(code,down);
   else point(id,down?'down':'up',id==='stick'?8:7,0,id==='stick'&&down?-.35:0)
 }
 function setCam(n){if(modeCam!==n){if(touchUI)$('camToggle').click();else tap('KeyX')}}
 function turn(){
   const a=player.a;
   if(touchUI){
     for(const [type,offset] of [['down',0],['move',45],['up',45]])
       canvas.dispatchEvent(new PointerEvent('pointer'+type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:9,clientX:W*.44+offset,clientY:H*.55+offset*.33}))
   }else{key('ArrowRight',true);tick(.24);key('ArrowRight',false)}
   check(abs(ang(a,player.a))>.025,'cannot turn under water')
 }
 function pitch(angle){
   const delta=player.p-angle;
   if(touchUI){
     const pieces=ceil(abs(delta)/(.00465*H*.47))||1;
     for(let i=0;i<pieces;i++){
       const step=delta/(.00465*pieces);
       for(const [type,f] of [['down',-.5],['move',.5],['up',.5]])canvas.dispatchEvent(
         new PointerEvent('pointer'+type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:9,clientX:W*.51,clientY:H*.48+f*step}))
     }
     tick(.06)
   }else{
     const k=delta>0?'ArrowDown':'ArrowUp';
     key(k,true);tick(abs(delta)/(.0028*344));key(k,false)
   }
   check(abs(player.p-angle)<.09,'could not pitch '+player.p+' wanted '+angle)
 }
 function place(x,z,a,p=-.104){
   const h=currentAt(x,z).h;
   Object.assign(player,{x,z,y:h-.79,a,p,swim:true,swimPhase:0,swimPose:1,swimDrive:0,fly:false,ground:false,depth:null,stool:null,vx:0,vy:0,vz:0});
   home={x,z,h};tick(.41)
 }
 function approachBoat(){
   JinjiangBoats.tick(1);
   const near=parkedRigs.filter(o=>o.jinjiang).sort((a,b)=>blip(a,player)-blip(b,player));
   for(const c of near){
     const side=[1,-1].find(q=>[2.8,4.5,6.6,8.4,9.6].every(d=>overWater(c.x+q*d*cos(c.a),c.z+q*d*sin(c.a))));
     if(!side)continue;
     boat=c;openSide=side;
     place(c.x+side*9.6*cos(c.a),c.z+side*9.6*sin(c.a),c.a-side*HPI);
     return true
   }
   check(false,'no Jinjiang berth with safe water approach');
   return false
 }
 function rect(id){
   const b=$(id),r=b.getBoundingClientRect();
   return {id,txt:b.textContent.trim(),x:round(r.x),y:round(r.y),w:round(r.width),h:round(r.height),
     hit:b.contains(document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5))}
 }
 function shot(stage){
   const {x,y,z,swim,swimDrive,swimPhase,depth,vy,speed,fly}=player;
   const h=currentAt(x,z).h,head=h-y-1.015,eye=camera.position;
   const immersed=diveState.immersed,t=tide.value.x,gl=renderer.getContext().getError();
   const controls=['leap','descend','mobBoard','stick','mobTalk','fireTouch'].map(rect);
   const prompt=rect('promptBar'),d=round3(hypot(x-home.x,z-home.z));
   const surge=$('surge').textContent;
   const english=window.parkLanguage.en;
   if(swim&&head>.2){
     check(!surge,'duplicate depth indicator');
     check(prompt.txt.includes(head.toFixed(1)+' m'),'depth prompt not at swimmer '+prompt.txt);
     check(diveState.fish.length>0&&diveState.bubbles.length>0,'empty underwater scene')
   }
   if(swim&&!vehicle){
     check(controls[0].txt===(english?'Rise':'上浮')&&controls[1].txt===(english?'Dive':'下潜'),'wrong swim buttons');
     if(english)check(!/[\u3400-\u9fff]/.test(prompt.txt),'mixed-language prompt '+prompt.txt)
   }
   if(stage==='approach')check(prompt.txt.includes(english?'Board':'上艇'),'boarding prompt lost '+prompt.txt);
   if(vehicle?.jinjiang){
     check(controls[0].txt===(english?'Brake':'刹停')&&$('descend').hidden,'swim controls survived boarding');
     check(!$('mobile').classList.contains('swimming')&&!$('battle').classList.contains('swimming'),'lingering swimming class on vessel')
   }
   if(!vehicle&&stage!=='shore'){
     check(swim&&!fly,'swim interrupted');
     check(touchUI?controls.slice(0,4).every(b=>b.hit):true,'blocked touch target');
     check(Number.isFinite(camera.fov+eye.x+eye.y+eye.z+swimDrive+swimPhase),'invalid pose');
     check(y>=floorAt(x,y,z)-.045,'crossed the bed')
   }
   check(gl===0,'WebGL '+gl);
   const row={stage,W,H,touchUI,modeCam,p:player.p,surge,swim,fly,boat:vehicle?.jinjiang||null,d,depth,head,vy,speed,swimDrive,swimPhase,
     immersed,t,eye:eye.toArray(),x,y,z,h,controls,prompt,fish:diveState.fish.length,bubbles:diveState.bubbles.length,
     hands:hard.count,gl,failed};
   return JSON.parse(JSON.stringify(row,(k,v)=>typeof v==='number'?round3(v):v))
 }
 function run(stage,touch=false,en=false){
   failed=[];
   try{
    switch(stage){
     case 'init':
       capturing=true;soundOn=false;
       beginGame(false,0,true);closeSheet(false);leaveLook(false);
       guard.touring=true;guard.nextIn=null;setHour(13,true);BasinRain.choose(1);
       return {stage,W,H,ready:true};
     case 'surface':
       clearButtons();touchUI=touchPinned=touch;mouseMode=!touch;freeCursor=false;
       window.parkLanguage.set(en);setCam(0);place(-89,349,PI*.5);
       control('KeyW','stick',true);tick(.88);
       check(!diveState.immersed&&camera.position.y>home.h,'surface lens');
       check(hypot(player.x-home.x,player.z-home.z)>1.6,'no forward motion');
       break;
     case 'dive':
       control('KeyC','descend',true);tick(.47);
       check(isDown('KeyC')&&diveState.immersed&&tide.value.x>.55,'dive did not immerse');
       break;
     case 'hover':
       control('KeyC','descend',false);
       control('KeyW','stick',false);
       tick(.51);holdY=player.y;turn();tick(.66);
       check(abs(player.y-holdY)<.044&&!isDown('KeyC')&&diveState.immersed,'hover drift');
       break;
     case 'ceiling':
       pitch(1.11);
       check(modeCam===0&&diveState.immersed,'looking up broke immersion');
       break;
     case 'crawl':
       pitch(-.16);setCam(1);control('KeyW','stick',true);tick(.85);
       check(modeCam===1&&diveState.immersed&&player.swimDrive>.87,'third person stayed dry');
       break;
     case 'bed-view':
       pitch(-.79);
       check(modeCam===1&&diveState.immersed&&camera.position.y<home.h-.32,'third lens crossed surface');
       break;
     case 'bottom':
       pitch(-.12);control('KeyC','descend',true);tick(1.56);
       if(touchUI)point('descend','lost',7);else key('KeyC',false);
       control('KeyW','stick',false);tick(.37);
       check(!isDown('KeyC')&&diveState.immersed,'lost dive control after cancel');
       break;
     case 'rise':
       control('Space','leap',true);tick(2.46);
       control('Space','leap',false);tick(.4);
       check(!isDown('Space')&&player.depth==null&&!diveState.immersed,'failed to rise');
       break;
     case 'surface-crawl':
       control('KeyW','stick',true);tick(1.02);control('KeyW','stick',false);
       check(!diveState.immersed&&modeCam===1,'dry follow camera');
       break;
     case 'shore':{
       setCam(0);place(-119,300,0,-.088);control('KeyW','stick',true);
       let peak=0,handoff=null;
       for(let i=0;i<178;i++){
         if(i===63)control('Space','leap',true);
         const y=camera.position.y,wet=player.swim;
         now+=1/60;stepGame(1/60,false);viewCamera(1/60);
         const rise=abs(camera.position.y-y);peak=max(peak,rise);
         if(wet&&!player.swim)handoff=rise
       }
       control('Space','leap',false);control('KeyW','stick',false);tick(.46);
       check(!player.swim&&!player.fly&&player.ground&&!overWater(player.x,player.z),'did not climb onto dry land');
       check(handoff!=null&&handoff<.28,'camera snapped on standing '+handoff);
       check($('descend').hidden&&!$('mobile').classList.contains('swimming'),'swimming control survived exit');
       return {...shot(stage),peak, handoff}
     }
     case 'pad-control':{
       return withPad({draw:()=>display(1/60),expect:check},({packet,btn})=>{
         packet();btn(0);packet();guard.touring=true;guard.nextIn=null;
         check(padActive&&!gate,'no active standard controller');
         if(followBack)btn(11);
         place(-89,349,PI*.5);
         packet([1],[0,-1],33,true);syncUI();display(1/30);
         const dive=tide.value.x,legend=$('promptBar').textContent;
         check(isDown('KeyC')&&diveState.immersed&&dive>.6&&!guard.reload,'B did not dive');
         check(legend.includes('X')&&legend.includes('B')&&!legend.includes('R3'),'wrong swim controls '+legend);
         packet([],[],37,true);btn(11);packet([],[],12,true);display(1/30);
         check(modeCam===1&&diveState.immersed,'right stick did not change camera');
         packet([2],[],94,true);packet([],[],24,true);syncUI();display(1/30);
         check(!diveState.immersed&&player.depth==null&&!player.fly,'X did not surface');
         if(!approachBoat())return shot(stage);
         packet([],[0,-1],70,true);packet([],[],22,true);closestActors();syncUI();display(1/30);
         check(nearCar===boat&&player.swim,'pad approach missed vessel');
         packet([1],[],20,true);packet([],[],17,true);closestActors();syncUI();display(1/30);
         const deepMessage=$('promptBar').textContent;
         check(deepMessage.includes(window.parkLanguage.en?'Surface to board':'先浮到水面再登船'),'no deep board hint '+deepMessage);
         btn(3);check(!vehicle&&player.swim&&!gate,'Y boarded too far underwater');
         packet([2],[],68,true);packet([],[],16,true);closestActors();syncUI();display(1/30);
         const upperMessage=$('promptBar').textContent;
         check(nearCar===boat&&upperMessage.includes('Y'),'no gamepad boarding key '+upperMessage);
         btn(3);packet([],[],6,true);syncUI();display(1/30);
         check(vehicle===boat&&!player.swim&&player.depth==null,'Y failed to board at the surface');
         const atBoat=shot(stage),guide=atBoat.prompt.txt,info=$('onToasts').lastElementChild?.textContent||'';
         const label=window.parkLanguage.en?'[Y] Disembark':'[Y] 下船';
         check(guide.includes(label)&&guide.includes('RT / LT'),'wrong boat guide '+guide);
         if(info.includes('RT / LT'))check(info.includes(label),'wrong boat toast '+info);
         const angle=boat.a;
         packet([7],[.48*openSide,0],21,true);const ahead=boat.sp,steer=ang(angle,boat.a);
         packet([0],[],45,true);const braked=boat.sp;
         packet([6],[],24,true);const reverse=boat.sp;
         check(ahead>.12&&abs(steer)>.001&&abs(braked)<ahead*.25&&reverse<-.1,'RT LS A LT '+[ahead,steer,braked,reverse]);
         packet([0],[],31,true);packet();btn(3);packet([],[],9,true);
         check(!vehicle,'Y failed to disembark');
         return {...atBoat,dive,legend,deepMessage,upperMessage,info,ahead,steer,braked,reverse,failed}
       })
     }
     case 'approach':
       setCam(0);
       if(!approachBoat())break;
       control('KeyW','stick',true);tick(1.18);control('KeyW','stick',false);tick(.38);
       check(nearCar===boat&&player.swim,'boat not selected');
       break;
     case 'board':
       if(touchUI)$('mobBoard').click();
       else{
         closestActors();syncUI();display(1/30);
         const letter=typeof SceneKeys==='undefined'?'F':SceneKeys.label('ride','F');
         check(/^[EFRTG]$/.test(letter),'boarding key unavailable');
         if(letter)tap('Key'+letter)
       }
       tick(.28);
       check(vehicle?.jinjiang&&!player.swim&&player.depth==null,'boarding rejected');
       check($('camToggle').textContent.includes(window.parkLanguage.en?'Chase':'跟船'),'wrong chase label');
       break;
     case 'boat-follow':
       setCam(0);tick(.16);
       check(vehicle?.jinjiang&&modeCam===0&&$('camToggle').textContent.includes(window.parkLanguage.en?'Onboard':'船上'),'wrong onboard label');
       break;
     default:throw Error('unknown scene '+stage)
    }
    return shot(stage)
   }catch(e){return {stage,W,H,failed:[String(e),String(e.stack).slice(0,460)]}}
 }
 window.swimQA=run
}
const [host='tools/film/previewHost.exe',scope='all']=process.argv.slice(2);
const root=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'swim');mkdirSync(root,{recursive:true});
const dir=mkdtempSync(join(root,'swim-'));
const stock=build(),hash=createHash('sha256').update(stock).digest('hex');
const script=unpack(stock),end='\n})();</script>';
assert.equal(script.split(end).length,2);
const padHarness=readFileSync(new URL('./gamepad.js',import.meta.url),'utf8').split('function checkGamepad(')[0];
writeFileSync(join(dir,'game.html'),pack(script.replace(end,()=> '\n'+padHarness+'\n('+waterStage+')();'+end)));
const sizes=[[1366,768,false,false],[844,390,true,false],[360,780,true,false],[740,360,true,true],[320,524,true,false]];
const series=scope==='all'?sizes:scope==='en'?[[1280,720,false,true]]:[sizes[Number(scope)]];
assert(series.every(Boolean),'Expected "all", "en" or 0-4');
let n=0;
const steps=['swimQA("init")'];
for(const [w,h,touch,en] of series){
 if(n)steps.push(':viewport '+w+' '+h);
 for(const stage of ['surface','dive','hover','ceiling','crawl','bed-view','bottom','rise','surface-crawl']){
   steps.push('swimQA('+JSON.stringify(stage)+','+touch+','+en+')');n++;
   if(stage==='surface'||stage==='crawl')steps.push(':until !document.getElementById("onToasts")?.childElementCount');
   if(!touch||w!==320||stage==='dive')steps.push(':wait 90',':grab '+w+'-'+stage+'.png')
 }
}
for(const stage of ['shore','approach','board','boat-follow']){
 steps.push('swimQA("'+stage+'")',':until !document.getElementById("onToasts")?.childElementCount',':wait 90',':grab '+stage+'.png');n++
}
steps.push('swimQA("pad-control")');n++;
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
console.log(dir,version(),hash);
const start=Date.now();
const p=spawnSync(resolve(host),['game.html','steps.txt',...series[0].slice(0,2).map(String),'profile'],
  {cwd:dir,encoding:'utf8',timeout:360000,windowsHide:true,maxBuffer:1024*1024*8});
const log=p.stdout+'\n'+p.stderr;
writeFileSync(join(dir,'host.log'),log);assert.ifError(p.error);
const rows=log.split(/\r?\n/).filter(s=>s.startsWith('{')&&s.includes('"stage":')).map(s=>JSON.parse(s));
const observations=rows.filter(s=>s.stage!=='init');
const failures=observations.filter(r=>r.failed.length);
writeFileSync(join(dir,'report.json'),JSON.stringify({version:version(),hash,ms:Date.now()-start,observations},null,2));
console.table(observations.map(({stage,W,modeCam,d,t,head,immersed,hands,gl,failed})=>({stage,W,modeCam,d,t,head,immersed,hands,gl,errors:failed.length})));
if(failures.length)console.log(failures.slice(0,10).map(r=>[r.stage,r.W,r.failed]));
assert.equal(p.status,0,log.slice(-560));assert.equal(observations.length,n,log.slice(-560));
assert(log.includes('Check [[],0]'));assert.equal(failures.length,0);
console.log('PASS',observations.length,'swimming snapshots',Date.now()-start,'ms');
