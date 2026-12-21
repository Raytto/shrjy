// Isolated, packed offline WebView2 game. The only setup actions place
// the player alongside a legitimate street car and fund the test wallet.
// Input, quote, driver, stop, installation, garage check and billing stay live.
import {rideSteps} from './side-parking-online.mjs';
import {build,pack,unpack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {writeFileSync,readFileSync,mkdtempSync} from 'node:fs';
import assert from 'node:assert/strict';
import sites from '../hosting/online/motor-stops.mjs';
import {byStyle,skipFee,fare} from '../hosting/online/motor-market.mjs';
import {partsFor} from '../hosting/online/motor-tuning.mjs';
import {approach,bay} from '../hosting/online/workshop-bays.mjs';
const rt=process.env.CWW_JOB_RUNTIME,review=process.argv.indexOf('--review');
const folder=review<0?'':process.argv[review+1];
if(review>=0)assert.match(folder,/^solo-car-[A-Za-z0-9]{6}$/);
const out=folder?join(rt,folder):mkdtempSync(join(rt,'solo-car-'));
const touch=process.argv.includes('touch'),skip=!process.argv.includes('drive');
const style=Number(process.argv[2]||2),spec=byStyle.get(style),site=sites[process.argv.includes('bank')?0:17],dest=bay(site);
function exercise(style,start,touch,dest){
 let original,startCash,client,samples=0,passenger=0,driver=0,seat=0;
 const read=s=>document.querySelector(s);
 const key=code=>{for(const phase of ['down','up'])document.body.dispatchEvent(new KeyboardEvent('key'+phase,{code,bubbles:true,cancelable:true}))};
 function gateCheck(){return {gate,paused,hudPause,cash:Online.solo?.cash,active:Online.active,doc:document.body.className}}
 function startCar(){
   leaveLook(false);resumeUnlocked();soundOn=false;
   guard.touring=true;guard.learn=false;guard.nextIn=1800;
   paused=hudPause=mutedUI=false;setHour(13.25,true);BasinRain.choose(1);
   if(touch){touchUI=touchPinned=true;mouseMode=false}
   const x=start.x-sin(start.a)*49,z=start.z+cos(start.a)*49;
   Object.assign(player,{x:x-cos(start.a)*1.8,z:z-sin(start.a)*1.8,y:start.y+.037,
     a:start.a,p:-.152,ground:true,swim:false,fly:false,vx:0,vz:0,vy:0});
   original=addCar(x,z,start.a,0xd35532,style,false,false);
   original.y=start.y;original.motorEnergy=83;original.hull=original.hullMax*.95;
   client=Online.solo;guard.teaChips=8500;startCash=client.cash;
   followBack=true;restorePerspective();syncUI();closestActors();
   const watch=()=>{
     samples++;
     if(vehicle===original&&vehicle.motorRemote&&vehicle.motorSeat===1){
       passenger++;
       if(vehicle.motorPeople?.[0]?.paidCab)driver++;
       seat=vehicle.motorPeople?.length
     }
     requestAnimationFrame(watch)
   };watch();
   return {name:'begin',...gateCheck(),original:[x,start.y,z],startCash,style}
 }
 function tap(selector){
   const e=read(selector),r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,h=document.elementFromPoint(x,y);
   if(!e.contains(h)||e.disabled)throw Error('Blocked '+selector+' by '+h?.id);
   if(touch)for(const phase of ['down','up'])e.dispatchEvent(new PointerEvent('pointer'+phase,{
     pointerType:'touch',pointerId:17,isPrimary:true,buttons:phase==='down'?1:0,
     clientX:x,clientY:y,bubbles:true,cancelable:true
   }));
   e.click();return {action:selector,hit:[x,y,r.width,r.height]}
 }
 function state(name){
   const c=vehicle||original;
   return {name,...gateCheck(),samples,passenger,driver,seat,x:c.x,y:c.y,z:c.z,owner:vehicle===original,
     same:client===Online.solo,book:client.book,style:c.style,mods:c.mods||{},fuel:c.motorEnergy,
     color:c.color,originals:cars.filter(o=>o===original).length,
     neighbours:cars.filter(o=>!o.dead&&blip(o,dest)<8).map(o=>[o===original,o.style,o.x,o.y,o.z,o.a,o.motorId,o.bot,o.streetId]),
     circuit:MotorNet.raceGarage([style]),label:$('mn-dash')?.innerText,approach:$('mn-dash')?.dataset.approach,
     prompt:($('onContent')?.innerText||'').slice(0,450),bay:$('bayMessage')?.innerText||'',faults:window.faults}
 }
 return {startCar,key,state,tap,gateCheck}
}
const raw=folder?'':unpack(build()).replace(/\n\}\)\(\);<\/script>/,m=>'\nwindow.mobility=('+exercise.toString()+')('+style+','+
   JSON.stringify(approach(site))+','+touch+','+JSON.stringify(dest)+');'+m);
const html=join(out,'drive.html'),script=join(out,'actions.txt');
const steps=['mobility.startCar()',':wait 840'],quote=s=>JSON.stringify(s),wait=n=>steps.push(':wait '+n);
const read=s=>'document.querySelector('+quote(s)+')';
const on=s=>steps.push(':until !!'+read(s)+'?.offsetWidth');
const key=k=>steps.push('mobility.key("Key'+k+'")');
const tap=(s,delay=240)=>{
 on(s);steps.push(read(s)+'.scrollIntoView({block:"nearest",inline:"nearest"})');wait(120);
 steps.push('mobility.tap('+quote(s)+')');wait(delay)
};
function snap(name){
 steps.push('mobility.state('+quote(name)+')',':grab '+join(out,name+'.png'))
}
const mn=name=>'[data-mn="'+name+'"]';
const bayBtn=name=>'[data-bay="'+name+'"]';
function home(){
 if(touch)tap('#onMobile');else key('P');
 wait(210);steps.push('mobility.state("desktop")');
 tap('[data-app="garage"]')
}
function board(verb){
 if(touch)tap('#mobBoard',730);else {steps.push(...rideSteps(s=>':until '+s,verb));wait(790)}
}
snap('street');board(style===15?'骑车':'驾驶');snap('wheel');home();snap('current');
tap(mn('valetPlan'));snap('price');tap(mn('valet'),850);snap('meeting');
const btn='#mn-dash '+mn('skip');on(btn);wait(930);snap('driving');
if(skip){tap(btn);snap('skip');tap(mn('pay'))}
wait(skip?520:7900);on('#bayRoom');snap('destination');
tap(bayBtn('pick-4'));snap('paint');tap(bayBtn('pay'));snap('fitted');
tap(bayBtn('exit'),550);board('下车');home();tap(mn('garage'));snap('garage');
console.log(out);
function run(){
 if(folder)return readFileSync(join(out,'run.log'),'utf8');
 writeFileSync(html,pack(raw));writeFileSync(script,steps.join('\n'));
 const host=process.env.SHRJY_QA_HOST.replace(/qaHost\.exe$/i,'previewHost.exe');
 const p=spawnSync(host,[html,script,touch?'840':'1152',touch?'390':'686',join(out,'profile')],
   {windowsHide:true,encoding:'utf8',cwd:out,timeout:95000,maxBuffer:4000000});
 writeFileSync(join(out,'run.log'),p.stdout+'\n'+p.stderr);
 assert.equal(p.status,0,p.stdout.slice(-890)+' '+p.stderr.slice(-270));
 return p.stdout
}
const stdout=run();
// WebView2 serializes keys in lexical order on some host versions.
const rows=stdout.split(/\r?\n/).filter(s=>s.startsWith('{')).map(s=>JSON.parse(s)).filter(o=>typeof o.name==='string');
const q=Object.fromEntries(rows.map(o=>[o.name,o]));
writeFileSync(join(out,'result.json'),JSON.stringify(q,null,2));
console.log(rows.map(o=>[o.name,o.gate,o.cash,o.label,o.bay]).slice(-9));
assert(stdout.includes('Check [[],0]'),stdout.slice(-420));
assert.equal(q.begin.style,style);assert.equal(q.begin.active,false);
assert.equal(!!q.skip,skip);
assert.match(q.price.prompt,/途中跳过另付\s*¥\s*100(?!\d)/);
assert.match(q.driving.label,/跳过行驶过程\s*\+\s*¥\s*100(?!\d)/);
if(skip)assert.match(q.skip.prompt,/额外支付\s*¥\s*100(?!\d)/);
assert.equal(stdout.includes('"action":"#mobBoard"'),touch);
assert(rows.every(r=>!r.active&&r.same!==false&&!r.faults?.length));
assert(q.wheel.owner);assert.match(q.current.prompt,/导航改装店/);assert.match(q.current.prompt,/代驾到改装店/);
assert.equal(q.meeting.approach,'bike');
assert.equal(q.meeting.cash,q.begin.cash);
assert(q.driving.passenger>0&&q.driving.driver===q.driving.passenger);
assert.equal(q.driving.seat,spec.seats===1?1:2);
assert.equal(q.destination.gate,'workshop');
assert(Math.hypot(q.destination.x-dest.x,q.destination.z-dest.z)<.7);
assert(q.fitted.owner);assert.equal(q.fitted.mods.paint,4);assert.match(q.fitted.bay,/已装临时车.*下线/);
assert.match(q.destination.bay,/临时车.*下线/);assert.match(q.garage.prompt,/车库还没有车/);
assert(!q.garage.owner);assert.equal(q.garage.originals,1);
assert.deepEqual(q.garage.circuit,[]);assert.equal(q.garage.color,q.fitted.color);
const distance=Number(q.price.prompt.match(/沿路\s*([\d.]+)\s*m/)[1]),fee=fare(0,distance);
assert.deepEqual(q.garage.book.map(a=>-a[1]).reverse(),[fee,...skip?[skipFee]:[],partsFor(style,true).paint[4]]);
console.log('PASS offline temporary car',JSON.stringify({touch,skip,style,seat:q.driving.seat,book:q.garage.book,shots:rows.length,
   cash:q.garage.cash,passengerFrames:q.destination.passenger,driverFrames:q.destination.driver,garage:q.garage.circuit}))
