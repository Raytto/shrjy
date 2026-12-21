// Offline, private WebView2 fixture. Only staging points, weather and the
// opening health/wallet are injected. Interactions follow the public controls.
import {build,unpack,pack,version} from '../build.mjs';
import {writeFileSync,mkdirSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
function scene(){
 const stations=[[-737,-13164],[-1352,-11703],[1830,61],[-3780,-1352],[-1538,5720],[2830,8247],[-165,191],[-971,-990]];
 let cart,fail=[],sample={},route=0;
 const check=(ok,why)=>{if(!ok)fail.push(why)};
 const key=(code,down)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 const tap=code=>{key(code,true);key(code,false)};
 const tick=t=>{now+=t;stepGame(t,false);closestActors();syncUI();display(1/30)};
 function position(o,d,p=-.097){
   const x=o.x+o.s*d,z=o.z+o.c*d;
   clearButtons();
   Object.assign(player,{x,z,y:floorAt(x,.34,z,.22),a:-o.a,p,swim:false,fly:false,ground:true,vx:0,vy:0,vz:0});
   modeCam=0
 }
 function moveTo(kind,region){
   const [x,z]=stations[region];
   const list=ChengduStalls.nearby({x,z},1100).filter(o=>(kind===-1?o.dish!==255:o.dish===kind)&&(region<6||o.legacy));
   const used=[];
   for(const o of list.slice(0,13)){
     // All of the path, including the initial shoulder and the final
     // viewing position, has to be accessible on foot.
     if([2.08,3.08,4.08].some(k=>{const X=o.x+o.s*k,Z=o.z+o.c*k;return obAt(X,.11,Z,.37,1.71)||overWater(X,Z)}))continue;
     position(o,4.21);tick(.026);tick(.29);tick(1.04);
     const selected=ChengduStalls.inspect().find(v=>v.id===o.id);
     if(!selected){used.push([o.id,'no']);continue}
     cart=selected;
     sample={region,dish:o.dish,id:o.id,site:[o.x,o.z,o.a],attempts:used.length,candidates:list.length,active:ChengduStalls.inspect().length};
     return true
   }
   check(false,'no usable dish '+kind+' in '+region+' of '+list.length+' '+JSON.stringify(used.slice(0,4)));
   cart=null;return false
 }
 function shot(stage){
   const near=nearestStop(),ui=$('streetAction'),r=ui.getBoundingClientRect();
   const flags=guard&&{hp:guard.hp,energy:guard.energy,coins:Mahjong.money(guard),mood:guard.mood};
   const current=ChengduStalls.inspect();
   const parked=cars.filter(c=>c.sidePark&&!c.dead&&abs(c.y)<3&&blip(c,player)<155);
   for(const o of current){
     check(ChengduStalls.blocked(o.x,o.z,4.5),'curb reservation');
     check(!parked.some(c=>blip(o,c)<o.r+c.def.d*.48),'car crossing');
     check(!CDRoads.onRoad(o.x,o.z)&&!ranStep(o.x,o.z)&&!overWater(o.x,o.z),'unsafe area')
   }
   check(renderer.getContext().getError()===0,'WebGL');
   return {stage,W,H,...sample,...flags,active:current.length,parked:parked.length,near:near?.laneSite,verb:stationLabel(),hint:stationPrompt(),
     stock:cart?.stop?stationCD(cart.stop):null,voice:CityLife.inspect().voice?.text,
     press:[round(r.left),round(r.top),round(r.width),round(r.height)],offer:ui.hidden?'':ui.innerText,
     quote:player.stool?.line,pose:player.stool?.mode,toast:$('onToasts')?.innerText,
     location:[player.x,player.y,player.z,player.a],marks:current.map(o=>[o.id,o.x,o.z,o.dish]),fail}
 }
 function run(stage,k=0,area=0,touch=false,en=false){
   fail=[];
   try{
     switch(stage){
     case 'init':
       capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);
       Object.assign(guard,{touring:true,nextIn:null,hp:31,teaChips:165});
       setHour(14,true);BasinRain.choose(1);
       return {stage,fail,ready:true};
     case 'survey':{
       const list=ChengduStalls.nearby({x:-500,z:-1540},4070).filter(o=>o.legacy);
       const accepted=list.filter(o=>ChengduStalls.surveySite(o)!=null);
       const close=accepted.slice().sort((a,b)=>hypot(a.x+165,a.z-191)-hypot(b.x+165,b.z-191));
       const food=accepted.filter(o=>o.dish!==255).length;
       check(food>=20&&accepted.length-food>=10,'old neighbourhood coverage');
       check(!accepted.some(o=>o.x> -242&&o.x< -27&&o.z>104&&o.z<328),'entry reserve');
       return {stage,fail,fixtures:list.length,food,benches:accepted.length-food,near:close.slice(0,16).map(o=>[o.id,o.x,o.z,o.dish])}
     }
     case 'arrive':
       clearButtons();touchUI=touchPinned=touch;mouseMode=!touch;freeCursor=false;window.parkLanguage.set(en);
       if(moveTo(k,area))tick(.49);
       break;
     case 'walk':
       if(!cart)throw Error('no cart');
       touchUI=touchPinned=false;mouseMode=true;
       key('KeyW',true);tick(1.082);key('KeyW',false);tick(.205);
       check(blip(player,cart)<2.82&&blip(player,cart)>1.55,'did not walk to stall '+blip(player,cart));
       check(nearestStop()===cart.stop,'nearby interaction lost');
       break;
     case 'touch':
       clearButtons();touchUI=touchPinned=true;mouseMode=false;window.parkLanguage.set(en);
       position(cart,cart.vendor?2.25:1.79,cart.vendor?-.12:-.39);tick(.31);tick(.04);
       check(nearestStop()===cart.stop,'touch action lost');
       if(!cart.vendor)break;
       for(const id of ['mobTalk','streetAction',...($('aimTouch')?.offsetWidth?['aimTouch']:[])]){
         const b=$(id),r=b.getBoundingClientRect();
         check(r.width&&r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&
           b.contains(document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5)),id+' not reachable via '+document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5)?.id+' '+JSON.stringify([r.x,r.y,r.width,r.height]))
       }
       break;
     case 'cancel':{
       const start=[guard.hp,guard.energy,Mahjong.money(guard)];
       if(touchUI)$('streetAction').click();else tap('KeyE');
       tick(.71);const quote=player.stool?.line;
       check(quote&&player.stool?.p===cart.stop,'no meal');
       if(touchUI)$('mobTalk').click();else tap('KeyE');
       tick(.19);
       check(!player.stool&&[guard.hp,guard.energy,Mahjong.money(guard)].join()===start.join(),'cancel changed balance');
       sample.firstReply=quote;break
     }
     case 'bite':
       sample.before=[guard.hp,guard.energy,Mahjong.money(guard)];
       if(touchUI)$('mobTalk').click();else tap('KeyE');
       tick(1.12);
       check(player.stool?.p===cart.stop&&player.stool.line&&player.stool.line!==sample.firstReply,'reply or pose');
       check(!cart.stop.o.dead&&!$('leisureCard').hidden,'card unavailable');
       check([guard.hp,guard.energy,Mahjong.money(guard)].join()===sample.before.join(),'early charge');
       break;
     case 'paid':{
       tick(1.48);
       const [hp,n,money]=sample.before,p=cart.stop;
       check(!player.stool&&stationCD(p)>0,'no cooldown');
       check(guard.hp===min(guard.maxHP,hp+p.hp)&&guard.energy===n+p.energy&&Mahjong.money(guard)===money-p.price,'incorrect settlement');
       if(touchUI)$('mobTalk').click();else tap('KeyE');tick(.16);
       check(!player.stool&&Mahjong.money(guard)===money-p.price&&guard.energy===n+p.energy,'paid twice');
       break
     }
     case 'sit':
       if(touchUI)$('mobTalk').click();else tap('KeyE');tick(2.23);
       check(player.stool?.mode==='bench'&&player.stool?.p===cart.stop,'cannot sit');
       break;
     case 'stand':
       if(touchUI)$('mobTalk').click();else tap('KeyE');tick(.35);
       check(!player.stool&&!obAt(player.x,player.y+.02,player.z,.235,1.59),'cannot stand');
       break;
     case 'night':
       setHour(2,true);tick(.53);
       check(!ChengduStalls.inspect().some(o=>o.vendor),'late closing');
       break;
     case 'day':
       setHour(14,true);tick(4.18);
       check(ChengduStalls.inspect().some(o=>o.vendor),'no reopening');
       break;
     default:throw Error('stage '+stage)
     }
     return shot(stage)
   }catch(e){return{stage,...sample,fail:[String(e),String(e.stack).slice(0,380)]}}
 }
 window.stallQA=run
}
const [host='tools/film/previewHost.exe',scope='full']=process.argv.slice(2);
const root=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'stalls');mkdirSync(root,{recursive:true});
const dir=mkdtempSync(join(root,'street-'));
const source=build(),hash=createHash('sha256').update(source).digest('hex');
const script=scope==='survey'?unpack(source).replace('return {tick,draw,shadows,reset,near,find,blocked,','return {surveySite:usable,tick,draw,shadows,reset,near,find,blocked,'):unpack(source),end='\n})();</script>';
assert.equal(script.split(end).length,2);
writeFileSync(join(dir,'game.html'),pack(script.replace(end,()=> '\n('+scene+')();'+end)));
let n=0;
const steps=[];
function step(name,grab,...args){
 steps.push('stallQA('+[name,...args].map(v=>JSON.stringify(v)).join(',')+')');n++;
 if(grab)steps.push(':wait 110',':grab '+grab+'.png')
}
step('init');
if(scope==='survey'){
 step('survey');step('arrive','park-cart',-1,6);step('walk','park-near');step('bite','park-eat');step('paid','park-paid');
 steps.push(':wait 3200');
 step('arrive','park-seat',255,6);step('touch','park-sit');step('sit','park-rest');step('stand');
 step('arrive','north',-1,7);step('walk','north-near');
}else if(scope==='menu'){
 for(let i=0;i<12;i++){
   step('arrive',null,i,i%6);step('walk','walk-'+i);
   step('bite','tray-'+i);step('paid',i===11?'tea-paid':null);
   if(i<11)steps.push(':wait 3260')
 }
}else if(scope==='sweep'){
 for(let i=0;i<12;i++)step('arrive','dish-'+i,i,i%6);
 step('arrive','bench',255,2);step('touch','bench-near');step('sit','resting');step('stand');
}else{
 step('arrive','start',0,0);step('walk','counter');step('cancel');step('bite','bite');step('paid','paid');
 steps.push(':wait 3150');step('night','closed');step('day','open');
 step('arrive','noodles',1,2);step('walk','noodles-near');
 steps.push(':viewport 844 390');step('touch','landscape',0,0,true,false);step('cancel');step('bite','landscape-eat');step('paid','landscape-paid');
 steps.push(':wait 3150');step('arrive','bread',3,4,true,true);
 steps.push(':viewport 360 780');step('touch','portrait',0,0,true,true);step('bite','portrait-eat');step('paid','portrait-paid');
 steps.push(':wait 3150');step('arrive','bench',255,2,true,false);step('touch','bench-near');step('sit','resting');step('stand');
}
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
console.log(dir,version(),hash);
const start=Date.now(),p=spawnSync(resolve(host),['game.html','steps.txt','1440','810','profile'],
  {cwd:dir,encoding:'utf8',timeout:190000,windowsHide:true,maxBuffer:1024*1024*8});
const log=p.stdout+'\n'+p.stderr;
writeFileSync(join(dir,'host.log'),log);assert.ifError(p.error);
const rows=log.split(/\r?\n/).filter(s=>s.startsWith('{')&&s.includes('"stage":')).map(s=>JSON.parse(s));
const failures=rows.filter(r=>r.fail.length);
writeFileSync(join(dir,'report.json'),JSON.stringify({version:version(),hash,ms:Date.now()-start,rows},null,2));
for(const r of rows)console.log(r.stage,r.W,r.dish,r.id,r.active,r.near,r.hp,r.energy,r.coins,r.fail);
assert.equal(p.status,0,log.slice(-560));assert.equal(rows.length,n,log.slice(-560));
assert(log.includes('Check [[],0]'));assert.equal(failures.length,0);
console.log('PASS',rows.length,'checks',Date.now()-start,'ms');
