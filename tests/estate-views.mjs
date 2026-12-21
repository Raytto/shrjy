// Real street WebView2 and in-world controls. Only this temporary HTML
// exposes its camera and the existing offline rubble damage function.
import {build,unpack,pack} from '../build.mjs';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
function test(){
 const H=ChengduHomes;
 const key=(code,d)=>dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 const click=s=>{const el=document.querySelector(s);if(!el||el.disabled)throw Error('unavailable '+s);el.click()};
 function start(){
   capturing=true;soundOn=false;
   let cursor=null;
   const lock=a=>{cursor=a;document.dispatchEvent(new Event('pointerlockchange'))};
   Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>cursor});
   document.exitPointerLock=()=>lock(null);canvas.requestPointerLock=()=>lock(canvas);
   beginGame(false,0,true);closeSheet(false);leaveLook(false);
   guard.touring=true;guard.nextIn=null;guard.learn=false;
   modeCam=0;mouseMode=false;touchUI=true;mutedUI=false;
   BasinRain.choose(1);setHour(13,true);syncUI();adjustBudget(3,'show flats',true);
   return 'ready'
 }
 function move(q){
   Object.assign(player,{x:q.x,y:q.y,z:q.z,a:q.yaw,p:-.121,vx:0,vy:0,vz:0,speed:0,ground:true,swim:false,fly:false,depth:null});
   shadowDirty=reflectDirty=true;CDRoads.update(q.x,q.z,q.y);
   closestActors();viewCamera(.091);syncUI()
 }
 function here(id,tag){
   const a=H.status(id),f=player;
   return {tag,id,x:f.x,y:f.y,z:f.z,hp:guard.hp,down:!a.available,body:!!obAt(f.x,f.y+.01,f.z,.29,1.71),
     deck:floorAt(f.x,f.y,f.z,.27),gate,guide:H.touring(),caption:$('estateGuide')?.innerText,gl:renderer.getContext().getError()}
 }
 function tour(id){
   H.endTour();move(H.arrival(id));H.tour(id);
   for(let j=0;j<6;j++)simulate(1/60);
   display(.017);return here(id,'tour')
 }
 function visit(){
   const h=H.status('xiangnian'),f=player,n=H.qaGuide();
   const go=(x,z)=>{
     // Plan-space metres. Simulate the exact same W input used on the street.
     const u=h.x+x-3.83,v=h.z+z-3.33;
     key('KeyW',true);
     try{
       for(let j=0;j<150&&hypot(u-f.x,v-f.z)>.112;j++){
         f.a=atan2(u-f.x,f.z-v);simulate(1/60)
       }
     }finally{key('KeyW',false)}
     for(let j=0;j<17;j++)simulate(1/60)
   };
   const line=()=>{for(let i=0;i<100;i++)simulate(1/60);return $('estateGuide').innerText};
   const start=n.step;
   go(6.87,2.054);const bed=line();
   go(3.47,2.104);go(3.47,3.882);const kitchen=line();
   f.a=atan2(n.x-f.x,f.z-n.z);f.p=-.15;display(.017);
   return {...here(h.id,'follow'),bed,kitchen,distance:hypot(f.x-n.x,f.z-n.z),steps:n.step-start}
 }
 function doorway(id){
   H.endTour();const h=H.status(id);move(h.entry);
   for(let j=0;j<5;j++)simulate(1/60);
   display(.017);return here(id,'outside')
 }
 function walk(id){
   const h=H.status(id),f=player;
   // Stay centred through the recessed street door before turning left.
   for(const q of [{x:h.x+5.5*h.c-4*h.s,z:h.z+5.5*h.s+4*h.c},H.lift(id,false)]){
   key('KeyW',true);
   try{
     for(let j=0;j<230;j++){
       const r=hypot(q.x-f.x,q.z-f.z);if(r<.14)break;
       f.a=atan2(q.x-f.x,f.z-q.z);simulate(1/60)
     }
   }finally{key('KeyW',false)}
   for(let j=0;j<12;j++)simulate(1/60);
   }
   const r=here(id,'in');
   if(!H.prompt().includes('电梯'))return {...r,miss:H.prompt()};
   H.interact();click('[data-elev="1"]');
   const upper=here(id,'up');H.interact();click('[data-elev="0"]');
   return {...here(id,'back'),upper,approach:r}
 }
 function impact(id,hp){
   H.endTour();move(H.arrival(id));guard.hp=hp;guard.ward=0;
   for(let j=0;j<8;j++)simulate(1/60);
   const h=H.status(id),o=CDPlaces.frontages.get(h.key).lots[0],q=o.skins[0],p=V(q.x,q.y+1.47,q.z);
   for(let j=0;j<12&&!o.down;j++)RubbleNet.lotHit(o,p,10);
   for(let j=0;j<66&&!guard.ended;j++){
     RubbleNet.tick(.167);for(let k=0;k<10&&!guard.ended;k++)simulate(1/60)
   }
   if(guard.ended&&!gate)simulate(1/60);
   display(.017);return {...here(id,'fall'),ward:guard.estateWard?.name,ended:guard.ended}
 }
 function clinic(){
   const loc=guard.estateWard;
   click('[data-go="revive"]');display(.017);
   return {...here('royal','clinical'),clinic:loc.name,metres:hypot(loc.x-player.x,loc.z-player.z)}
 }
 function solo(){
   const before=Online.solo.cash;
   Online.home();click('[data-app="homes"]');click('[data-estate="market"]');
   click('[data-estate="view"][data-house="parkc"]');click('#estatePay');
   const paid=Online.solo.cash;
   click('[data-estate="home"][data-house="parkc"]');
   display(.017);return {...here('parkc','solo'),before,paid}
 }
 function map(){
   const places=H.config.map(({id})=>{
     const p=H.status(id).entry,q=MapLanding.mark(p.x,p.z);
     return [id,q&&!q.d.blocked?hypot(p.x-q.d.a,p.z-q.d.b):-1]
   });
   Online.home();click('[data-app="homes"]');click('[data-nearby="parkc"]');
   const at=AtlasPlaces.get(pin)?.d;
   return {tag:'map',gate,places,pin:at?.name,blocked:at?.blocked,gl:renderer.getContext().getError()}
 }
 function leave(){click('#atlasClose');leaveLook(false);return 'street'}
 window.estateView={start,doorway,walk,tour,visit,impact,clinic,solo,map,leave}
}
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'estate-live-'));
const host=resolve(process.env.SHRJY_QA_HOST||process.argv[2]).replace(/qaHost\.exe$/i,'previewHost.exe');
const body=unpack(build()).replace('tour,touring,endTour,renderGuide}', 'tour,touring,endTour,renderGuide,qaGuide:()=>guided?.actor}');
const n=body.lastIndexOf('})();</script>');assert(n>0);
const steps=['estateView.start()'];
function call(s,image){steps.push('estateView.'+s);if(image)steps.push(':grab '+image+'.png')}
const ids=['parkc','xidun','royal','xiangnian','yintai','fuqin','luhu','yuanda'];
for(const id of ids){
 call('doorway("'+id+'")','entry-'+id);call('walk("'+id+'")');
 call('tour("'+id+'")','tour-'+id)
}
// Eight scripted round trips run faster than the street notification timer.
// Let the lifts' messages expire without hiding any part of the live HUD.
steps.push(':wait 3670',':viewport 844 390');call('tour("xiangnian")','loft-phone');
call('visit()','loft-kitchen');
call('tour("yintai")','large-phone');
if(process.argv.includes('--solo')){
 call('solo()','local-purchase');call('map()','local-map');call('leave()')
}
call('impact("fuqin",100)','hurt');call('impact("royal",62)','lost');call('clinic()','rescue');
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
writeFileSync(join(dir,'walk.html'),pack(body.slice(0,n)+'('+test+')();\n'+body.slice(n)));
console.log(dir);
const r=spawnSync(host,['walk.html','steps.txt','1280','720','profile'],{cwd:dir,encoding:'utf8',windowsHide:true,timeout:128000,maxBuffer:3000000});
writeFileSync(join(dir,'host.log'),r.stdout+'\n'+r.stderr);
if(r.error)throw r.error;
const lines=r.stdout.trim().split(/\r?\n/),errors=lines.filter(l=>l.includes('ERROR'));
const rows=lines.filter(l=>l.startsWith('{')).map(JSON.parse);
writeFileSync(join(dir,'result.json'),JSON.stringify(rows,null,1));
for(const e of errors.slice(0,4))console.log(e.slice(0,330));
for(const v of rows.filter(v=>v.body||v.miss!==undefined||['fall','clinical','solo'].includes(v.tag)))console.log(JSON.stringify(v).slice(0,255));
assert.equal(r.status,0,lines.at(-1));assert.equal(errors.length,0);assert.equal(lines.at(-1),'Check [[],0]');
for(const id of ids){
 const v=rows.find(v=>v.id===id&&v.tag==='back'),t=rows.find(v=>v.id===id&&v.tag==='tour');
 assert(v&&t&&v.upper.y>16&&v.y<.45&&t.guide&&!t.body&&!v.body&&!v.upper.body,id);
 assert(Math.abs(v.upper.y-t.y)<.15,id)
}
assert(rows.every(v=>!v.gl));
const guide=rows.find(v=>v.tag==='follow');
assert(guide&&guide.steps>1&&guide.distance<2.24&&guide.bed.includes('卧室')&&guide.kitchen.includes('厨房'),JSON.stringify(guide));
assert(rows.some(v=>v.tag==='fall'&&v.id==='fuqin'&&v.hp<100&&v.hp>0&&v.down));
assert(rows.some(v=>v.tag==='fall'&&v.id==='royal'&&v.ward&&v.hp===0&&v.down));
assert(rows.some(v=>v.tag==='clinical'&&v.metres<1.4&&v.hp>0));
if(process.argv.includes('--solo')){
 assert(rows.some(v=>v.tag==='solo'&&v.before-v.paid===58800&&v.y>25));
 const m=rows.find(v=>v.tag==='map');
 assert(m&&m.gate==='map'&&m.pin?.includes('园区公寓')&&!m.blocked&&m.places.every(([,d])=>d>=0&&d<6),JSON.stringify(m))
}
console.log('PASS',rows.length,'street observations')
