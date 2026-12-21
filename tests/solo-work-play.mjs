// Packed local WebView2. Seed a wallet and place the player at the real
// pickup/delivery sites to isolate job controls and settlement from route QA.
import {build,pack,unpack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {writeFileSync,mkdtempSync} from 'node:fs';
import assert from 'node:assert/strict';
const touch=process.argv.includes('touch'),mode=process.argv[2]||'all';
const out=mkdtempSync(join(process.env.CWW_JOB_RUNTIME,'local-work-'));
function setup(touch){
 let u;
 const w=()=>window.testShift();
 const at=s=>document.querySelector(s);
 const go=({x,y=.08,z,a=0})=>{
   if(player.stool)standUp(true);
   Object.assign(player,{x,y,z,a,p:-.15,ground:true,swim:false,fly:false,vx:0,vz:0,vy:0});
   closestActors();syncUI();return [x,z]
 };
 const start=()=>{
   leaveLook(false);resumeUnlocked();soundOn=false;guard.touring=true;guard.learn=false;guard.nextIn=1800;
   paused=hudPause=mutedUI=false;setHour(13.25,true);BasinRain.choose(1);
   if(touch){touchUI=touchPinned=true;mouseMode=false}
   guard.teaChips=500;u=Online.solo;
   return go({x:-169.6,z:191.8})
 };
 function stop(){
   const t=u.workTarget||w()?.job?.from;
   if(!t)throw Error('no job');
   if(w().kind!=='driver')return go(t);
   const p=t.aboard?w().job.to:w().job.from;
   if(!vehicle){
      go(p);const v=addCar(p.x,p.z,p.a,0x529cc9,0,false,false);
      enterRoadVehicle(v,false,true,false)
   }
   Object.assign(vehicle,{x:p.x,y:p.y,z:p.z,a:p.a,sp:0,slip:0,vx:0,vy:0,vz:0,turn:0,spin:0});
   Tyres.reset(vehicle,true);return go(p)
 }
 function dismount(){
   if(!vehicle)throw Error('expected to be in the car');
   if(touch)tap(at('#mobBoard')?.offsetWidth?'#mobBoard':'#interact');
   else{
      const action=SceneKeys.label('ride');
      if(!/^[EFRTG]$/.test(action))throw Error('No available dismount key');
      key(action)
   }
   if(vehicle)throw Error('Failed to leave the car')
 }
 function street(){
   if(vehicle)dismount();
   for(const [x,z] of [[-169.6,191.8],[-178,200],[-298,274],[-164,184],[-170,149],[-127,260]]){
     go({x,z});
     if(CityLife.stallSite(player))return [x,z]
   }
   throw Error('no stall')
 }
 function fire(){
   const n=w().enemies[0];wound(n,n.top*40,'direct',true);return [n.dead,n.hp]
 }
 function visit(){
   const h=w().hunt;
   for(const yaw of [Math.PI/2,0,-Math.PI/2,Math.PI]){
     const p=MapLanding.mark(h.x-48*sin(yaw),h.z+48*cos(yaw))?.d;
     if(p&&!p.blocked&&!p.swim)return go({x:p.a,z:p.b,y:p.feet+.04,a:yaw})
   }
   throw Error('no bounty landing')
 }
 function split(){
   guard.buff=40;
   const n=w().enemies[0];
   wound(n,3200);
   return [n.phase,monsters.filter(o=>o.kind==='moth'&&!o.dead).length]
 }
 function key(x){for(const k of ['down','up'])document.body.dispatchEvent(new KeyboardEvent('key'+k,{code:'Key'+x,bubbles:true,cancelable:true}))}
 function snap(name){
   const card=$('streetTask').getBoundingClientRect(),buff=$('rarity').getBoundingClientRect();
   return {name,gate,cash:u.cash,account:!!Online.me,active:Online.active,same:u===Online.solo,book:u.book,
    buff:$('rarity').textContent,buffClear:buff.right<=card.left||buff.left>=card.right||buff.top>=card.bottom||buff.bottom<=card.top,
    warning:!$('warning').hidden&&$('warningName').textContent,toasts:getComputedStyle($('onToasts')).visibility,
    phase:guard.phase,campaign:!!guard.boss||!$('boss').hidden,adds:monsters.filter(n=>!n.dead&&n.kind==='moth').length,sheet:$('sheet').innerText?.slice(-120),seat:!!player.stool,vehicle:vehicle?.style,
    riding:!!vehicle?.motorPeople?.[1],dialog:Online.page,step:u.deliveryStep,dash:$('streetTask').innerText,code:w()?.kind,
    bike:MotorNet.riderInfo().owned,x:player.x,y:player.y,z:player.z,faults:window.faults}
 }
 function tap(s){
   const e=s==='taste'?[...document.querySelectorAll('[data-flavour]')].find(b=>b.textContent.includes(at('#cakeOrder').textContent)):at(s);
   if(!e||e.disabled)throw Error('missing '+s);
   const r=e.getBoundingClientRect(),x=r.left+r.width*.5,y=r.top+r.height*.5,h=document.elementFromPoint(x,y);
   if(!e.contains(h))throw Error('blocked '+s+' by '+(h?.id||h?.className));
   if(touch)for(const k of ['down','up'])e.dispatchEvent(new PointerEvent('pointer'+k,{pointerType:'touch',pointerId:13,isPrimary:true,buttons:k==='down'?1:0,clientX:x,clientY:y,bubbles:true,cancelable:true}));
   e.click();return {action:s}
 }
 return {start,go,street,dismount,at,key,w,stop,snap,tap,fire,visit,split}
}
const html=join(out,'game.html'),script=join(out,'actions.txt');
const src=unpack(build()).replace('function soloWork(id){','window.testShift=()=>workShift;\nfunction soloWork(id){')
  .replace(/\n\}\)\(\);<\/script>/,m=>'\nwindow.qa=('+setup+')('+touch+');'+m);
assert(src.includes('window.qa='));
const a=['qa.start()',':wait 890'],quote=JSON.stringify,cmd=s=>a.push(s),wait=n=>cmd(':wait '+n),until=s=>cmd(':until '+s);
const at=s=>'qa.at('+quote(s)+')';
function snap(id){cmd('qa.snap('+quote(id)+')');cmd(':grab '+join(out,id+'.png'))}
function tap(s,t=160){
 if(s!=='taste'){until('!!'+at(s)+'?.offsetWidth&&!'+at(s)+'.disabled');cmd(at(s)+'.scrollIntoView({block:"center",inline:"center"})');wait(76)}
 cmd('qa.tap('+quote(s)+')');if(t)wait(t)
}
const app=s=>'[data-app="'+s+'"]';
function home(){if(touch)tap('#onMobile',375);else{cmd('qa.key("P")');wait(370)}}
function open(id,photo=false){
 home();tap(app('work'),255);if(photo)snap('folder');tap(app(id),230)
}
const beat=()=>{tap('#receiptDone',390)};
const action=s=>tap('[data-cake="'+s+'"]',110);
const pc=(s,i=0)=>tap('[data-pc="'+s+'"][data-i="'+i+'"]:not(:disabled)',200);
snap('begin');
if(['all','delivery'].includes(mode)){
 open('jobs',true);snap('jobs');tap('[data-field="job-0"]',573);snap('first');cmd('qa.stop()');wait(5050);snap('parcel');beat();
 open('takeout');snap('offers');tap('[data-field="job-15"]',210);snap('gift');cmd('qa.stop()');wait(660);snap('meal');cmd('qa.stop()');wait(5260);snap('food');beat();
 open('jobs');tap('[data-field="job-0"]',379);open('jobs');tap('[data-field="cancel"]',254);snap('cancel');tap('#onHang',480)
}
if(['all','driver'].includes(mode)){
 cmd('qa.go({x:-169.6,z:191.8})');wait(450);open('driver');snap('offersDriver');tap('[data-mn="accept"]',575);snap('pickup');
 cmd('qa.stop()');wait(1240);snap('ride');cmd('qa.stop()');wait(1250);snap('arrive');beat();cmd('qa.dismount()');wait(570)
}
if(['all','boss'].includes(mode)){
 open('boss');snap('hunts');tap('[data-hunt="0"]',500);cmd('qa.go({x:44,z:278,a:Math.PI/2})');wait(1760);snap('creature');cmd('qa.fire()');wait(740);snap('boss');beat()
}
if(mode==='boss-list'){
 const challenge=i=>{
   open('boss');tap('[data-hunt="'+i+'"]',240);cmd('qa.visit()');
   until('qa.w().enemies?.[0]?.spawn<.21');wait(260)
 };
 challenge(4);cmd('qa.split()');wait(260);snap('reinforcements');
 open('boss');tap('[data-hunt="cancel"]');snap('dismissed');tap('#onHang',460);
 for(let i=0;i<6;i++){
   challenge(i);snap('camp'+i);cmd('qa.fire()');wait(520);snap('pay'+i);beat()
 }
}
if(['all','sales'].includes(mode)){
 open('sell');snap('sales');tap('#lifeDialNext',1450);tap('#lifeHang');snap('suspended');tap('#lifeDialNext',4100);snap('call');wait(7330);snap('sold');tap('#onHang',450)
}
if(['all','cake'].includes(mode)){
 cmd('qa.street()');wait(330);open('cake');tap('#cakeStart',330);snap('stall');action('start');action('order');tap('taste');action('pour');
 until('!!'+at('#cakeGauge[data-zone="1"]'));action('fill');action('fold');action('give');wait(1450);snap('cake');action('close');wait(950)
}
if(['all','dev'].includes(mode)){
 cmd('qa.go({x:-169.6,z:191.8})');wait(440);open('dev');snap('commute');tap('#workRide',850);snap('desk');
 pc('order');wait(5100);pc('inbox');pc('side',1);pc('agent');pc('order');wait(5800);pc('order');wait(5850);
 pc('wage');snap('shift');pc('leave');wait(520)
}
// The compact phone collapses the large balance card into the status bar.
home();tap(touch?'#onQuickCash':app('wallet'));snap('wallet');
writeFileSync(html,pack(src));writeFileSync(script,a.join('\n'));console.log(out);
// The URL-only QA host rejects local files. Keep the offline build in the file host.
const fileHost=process.env.SHRJY_HOST||process.env.SHRJY_QA_HOST?.replace(/qaHost\.exe$/i,'previewHost.exe');
assert(fileHost,'Set SHRJY_HOST to the offline preview host');
const proc=spawnSync(fileHost,[html,script,touch?'840':'1152',touch?'390':'686',join(out,'profile')],
  {windowsHide:true,encoding:'utf8',cwd:out,timeout:145000,maxBuffer:4000000});
writeFileSync(join(out,'run.log'),proc.stdout+'\n'+proc.stderr);
const rows=proc.stdout.split(/\r?\n/).filter(s=>s.startsWith('{')).map(s=>JSON.parse(s)).filter(o=>o.name);
const q=Object.fromEntries(rows.map(r=>[r.name,r]));writeFileSync(join(out,'result.json'),JSON.stringify(q,null,2));
console.log(rows.map(r=>[r.name,r.gate,r.cash,r.code]));
assert.equal(proc.status,0,proc.stdout.slice(-520)+' '+proc.stderr.slice(-161));
assert(proc.stdout.includes('Check [[],'));assert(rows.every(r=>r.same&&!r.account&&!r.active&&!r.faults?.length));
let cash=500;
if(['all','delivery'].includes(mode)){
 assert.equal(q.parcel.cash,cash+=180);assert.equal(q.food.cash,cash+=45);assert(q.gift.bike);
 assert.equal(q.cancel.cash,cash);assert(!q.cancel.code)
}
if(['all','driver'].includes(mode)){
 assert(q.ride.riding);assert.equal(q.arrive.cash,cash+=155);assert.equal(q.arrive.gate,'receipt')
}
if(['all','boss'].includes(mode)){assert.equal(q.boss.cash,cash+=180);assert.equal(q.boss.gate,'receipt')}
if(mode==='boss-list'){
 assert.equal(q.reinforcements.adds,2);assert.equal(q.dismissed.adds,0);assert.equal(q.dismissed.cash,cash);
 assert(q.reinforcements.buff&&q.reinforcements.buffClear);
 if(touch){assert.match(q.reinforcements.warning,/蜕甲/);assert.equal(q.reinforcements.toasts,'hidden')}
 for(const [i,amount] of [180,300,450,600,850,1000].entries()){
   const camp=q['camp'+i];assert(!camp.campaign);assert.match(camp.dash,/\d+\s*\/\s*\d+/);
   const r=q['pay'+i];assert.equal(r.cash,cash+=amount);assert.equal(r.gate,'receipt');assert.equal(r.phase,q.begin.phase)
 }
}
if(['all','sales'].includes(mode)){assert.equal(q.suspended.cash,cash);assert.equal(q.sold.cash,cash+=5)}
if(['all','cake'].includes(mode)){assert.equal(q.cake.cash,cash+=5);assert.equal(q.cake.gate,'cake')}
if(['all','dev'].includes(mode)){assert(q.desk.seat);assert.equal(q.desk.cash,cash-=10);assert.equal(q.shift.cash,cash+=100)}
assert.equal(q.wallet.cash,cash);assert.equal(q.wallet.dialog,'我的钱包');
console.log('PASS',mode,touch,cash,q.wallet.book)
