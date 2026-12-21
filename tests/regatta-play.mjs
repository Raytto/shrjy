// node tests/regatta-play.mjs [--check] [--mobile] [--html=game.html --sha256=...]
// Isolated production offline build, keyboard events only on the water.
import {build,pack,unpack} from '../build.mjs';
import {regattaSurvey} from './regatta-geometry.mjs';
import {helm,notes} from './regatta-pilot.mjs';
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {parseArgs} from 'node:util';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {Script} from 'node:vm';
import assert from 'node:assert/strict';

function voyage(){
 let q,chart,pilot,cash,previous;
 const drawBoat=()=>{
   closestActors();viewCamera(1/30);syncUI();display(1/30);display(1/30)
 };
 const command=name=>click(document.querySelector('[data-wakecup="'+name+'"]'),name);
 function boot(mobile){
   checks=0;startTestPage();beginGame(false,0,true);closeSheet(false);leaveLook(false);setHour(14,true);
   guard.touring=true;guard.learn=false;guard.nextIn=1800;guard.teaChips=550;
   if(mobile){touchUI=touchPinned=true;mouseMode=freeCursor=false}
   drawBoat();
   return {mode:'boot',count:Regatta.courses.length,funds:Online.solo.cash}
 }
 function atlas(i){
   const q=Regatta.courses[i];
   openAtlas(q.pin);
   expect(gate==='map'&&atlasChoice===q.pin&&AtlasPlaces.get(q.pin)?.kind==='race','water venue missing '+i);
   expect($('placeTitle').textContent===q.name&&$('siteHint').textContent.includes('120'),'incorrect water venue '+i);
   expect($('mapRaceSignup').hidden&&!$('travelBtn').disabled,'remote racing reservation '+i);
   return {mode:'atlas',id:q.id,pin:q.pin}
 }
 function arrive(i){
   const q=Regatta.courses[i];
   click($('travelBtn'));
   drawBoat();
   expect(!gate&&Regatta.near()===q&&!player.swim&&!$('cupInvite').hidden,'unreachable kiosk '+i);
   return {mode:'arrival',id:q.id,position:[player.x,player.z]}
 }
 function bank(i){
   q=Regatta.courses[i];
   expect(q&&districts[q.pin].venue===q.id,'missing seat '+i);
   if(!i)expect(Regatta.near()===q,'wrong start');
   else{
     expect(previous&&blip(player,previous)<.2,'did not return to last bank');
     player.a=atan2(q.origin.x-player.x,player.z-q.origin.z);
     for(let j=0;j<96&&!Regatta.near();j++){
       pad.y=-1;simulate(1/60)
     }
     pad.y=0
   }
   drawBoat();
   expect(Regatta.near()===q&&!$('cupInvite').hidden,'missing invitation '+[i,q.pin,player.x,player.z,vehicle?.name]);
   cash=Online.solo.cash;
   return {mode:'bank',id:q.id,gates:q.gates.length,here:[player.x,player.y,player.z],cash,pin:q.pin}
 }
 function open(){
   if(q===Regatta.courses[0])tap('KeyE');else click($('cupInvite'));
   expect(gate==='cup'&&$('sheet').innerText.includes('120'),'missing race invoice');
   command('leave');expect(!race&&Online.solo.cash===cash,'decline was billed');
   click($('cupInvite'));
   return {mode:'offer',body:$('sheet').innerText.slice(0,280)}
 }
 function launch(){
   command('start');drawBoat();
   expect(race?.course===q&&race.car===vehicle&&vehicle.jinjiang==='speed'&&race.riders.length===5,'start');
   expect(new Set(race.riders.map(p=>p.car.color)).size===5,'boat colours');
   expect(race.place===3&&race.me.rank===3,'wrong staggered start order');
   expect(race.riders.slice(1).every(p=>p.pilot.finish>(q.length-18)/24.1*1000),'invalid boat pace');
   expect(Online.solo.cash===cash-120,'incorrect debit');
   chart=notes(q);pilot=helm(chart,(k,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',
     {code:'Key'+k,key:k.toLowerCase(),bubbles:true,cancelable:true})));
   return {mode:'grid',name:race.row.name,boats:race.riders.length,cash:Online.solo.cash}
 }
 function touch(){
   touchUI=touchPinned=true;mouseMode=freeCursor=false;drawBoat();
   const event=(id,name,pointerId,f=0)=>{
     const e=$(id),b=e.getBoundingClientRect();
     const x=b.left+b.width*(.5+f),y=b.top+b.height*.5;
     expect(b.width>0&&b.height>0&&e.contains(document.elementFromPoint(x,y)),id+' touch target');
     e.dispatchEvent(new PointerEvent('pointer'+name,{pointerType:'touch',pointerId,clientX:x,clientY:y,
       button:0,buttons:name==='up'?0:1,bubbles:true,cancelable:true}))
   };
   event('stick','down',31);event('stick','move',31,.24);event('cupGas','down',32);
   expect(pad.x>.42&&pressed.has('gas'),'wheel and throttle');
   event('cupBrake','down',33);
   expect(pressed.has('reverse')&&!pressed.has('gas'),'brake priority');
   event('cupBrake','up',33);event('cupGas','up',32);event('stick','up',31);
   expect(!pad.x&&!pressed.has('gas')&&!pressed.has('reverse'),'controls release');
   return {mode:'touch',wheel:RoadTouch.wheel}
 }
 function sail(fraction){
   const r=race,c=r.car,target=q.length*fraction;
   let steps=0,old=-1,stuck=0;
   while(!r.finished&&r.me.s<target&&steps++<15000){
     if(!(steps%3)){
       const u=88+(c.x-chart.ox)*chart.k,v=72+(c.z-chart.oz)*chart.k;
       pilot.read('translate('+u.toFixed(2)+' '+v.toFixed(2)+')rotate('+(c.a*180/PI).toFixed(1)+')',speedKmh(abs(c.sp)),r.me.marker)
     }
     simulate(1/60);
     if(old===r.me.marker)stuck++;else {old=r.me.marker;stuck=0}
     if(stuck>900||paused&&!r.finished)break
   }
   drawBoat();
   pilot.release();
   return {mode:'sail',stage:q.id,fraction,at:[c.x,c.y,c.z,c.a],clock:r.time,n:r.me.marker,
     finish:r.me.finish,rank:r.place,cash:Online.solo.cash,prize:r.me.gain,off:r.me.offRoute,paused,
     steps,done:r.finished,blocked:RigRide.read(c)?.blocked,controls:pilot.state}
 }
 function ashore(){
   const r=race;
   expect(r.finished&&r.me.finish!=null&&r.me.marker===q.gates.length,'missed finish '+[q.id,r.me.marker,r.car.x,r.car.z]);
   const value=cash-120+([500,300,100][r.place-1]||0);
   expect(Online.solo.cash===value,'incorrect prize');
   for(let i=0;i<15;i++)simulate(1/60);
   expect(Online.solo.cash===value,'duplicate prize');
   command('leave');drawBoat();
   previous={x:q.exit[0],z:q.exit[2]};
   expect(!race&&!vehicle&&!player.swim&&blip(previous,player)<.1,'missed landing');
   return {mode:'ashore',id:q.id,cash:value,rank:r.place,time:r.time,gates:r.me.marker,checks,shore:[player.x,player.z]}
 }
 const fns={boot,atlas,arrive,bank,open,launch,touch,sail,ashore,geometry:regattaSurvey};
 return function run(op,arg){
   try{
     if(op==='boot')return boot(arg);
     let result;
     mockLock(()=>{
       if(!gate&&!touchUI&&!padActive)playMouse(true);
       result=fns[op](arg)
     });
     return result
   }catch(e){return {mode:'error',op,message:e.message,trace:e.stack?.slice(0,520)}}
 }
}
const {values:{html:source,sha256:expected,mobile=false,check=false}}=parseArgs({options:{
 html:{type:'string'},sha256:{type:'string'},mobile:{type:'boolean'},check:{type:'boolean'}
}});
const bytes=source===undefined?build():readFileSync(source);
const sha256=createHash('sha256').update(bytes).digest('hex');
if(expected!==undefined)assert.equal(sha256,expected.toLowerCase(),'Game HTML SHA-256 mismatch');
const base=process.env.CWW_JOB_RUNTIME||tmpdir(),dir=mkdtempSync(join(base,'regatta-play-'));
const page=join(dir,'stage.html'),actions=join(dir,'actions.txt');
const prefix=readFileSync(new URL('./scenarios.js',import.meta.url),'utf8').split('/* @include scenarios/')[0].split('window.runRegression = (() => {')[1];
const hook='\n(()=>{'+prefix+'\n'+[regattaSurvey,notes,helm,voyage].map(f=>f.toString()).join('\n')+'\nwindow.regattaPlay=voyage()})();';
// Expose the existing berth planner in the isolated fixture only. Neither
// the supplied file nor the normal game is rewritten by the inspection.
const raw=unpack(bytes.toString('utf8')),marker='return {tick,board,moor,input,clear,peerKind,';
assert.equal(raw.split(marker).length,2,'Expected one river berth planner');
const html=raw.replace(marker,'return {qa:{berths,make,active,plan},tick,board,moor,input,clear,peerKind,')
 .replace('\n})();</script>',s=>hook+s);
const js=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
assert(js.includes('window.regattaPlay=voyage()'));new Script(js);
const calls=['window.regattaPlay("boot",'+mobile+')','window.regattaPlay("geometry")'];
const task=(id,stage,arg,grab=true)=>{
 calls.push('window.regattaPlay("'+stage+'"'+(arg==null?'':','+arg)+')');
 if(grab)calls.push(':grab '+join(dir,id+'-'+stage+(arg??'')+'.png'))
};
for(const i of [2,1,0]){task(i,'atlas',i,!i);task(i,'arrive',i,!!i)}
for(let i=0;i<3;i++){
 task(i,'bank',i);task(i,'open');task(i,'launch');
 if(i===2)task(i,'touch');
 for(const f of [.085,.42,.82,.98,1.1])task(i,'sail',f);
 task(i,'ashore')
}
writeFileSync(actions,calls.join('\n')+'\n');writeFileSync(page,pack(html));console.log(dir);
console.log('Game HTML SHA-256',sha256);
if(!check){
 const host=process.env.SHRJY_ROAD_HOST||join(base,'host','previewHost.exe');
 const p=spawnSync(host,[page,actions,...(mobile?['844','390']:['1366','768']),join(dir,'profile')],
   {encoding:'utf8',windowsHide:true,timeout:155000,maxBuffer:6*1024*1024});
 writeFileSync(join(dir,'output.log'),p.stdout+'\n'+p.stderr);
 if(p.error)throw p.error;
 const rows=p.stdout.trim().split(/\r?\n/).filter(l=>l.startsWith('{')).map(l=>JSON.parse(l));
 const shape=rows.find(r=>r.tracks);
 if(shape)shape.sha256=sha256;
 writeFileSync(join(dir,'result.json'),JSON.stringify(rows,null,2));
 const fault=rows.find(i=>i.mode==='error');
 assert.equal(p.status,0,p.stdout.slice(-400));assert(!fault,JSON.stringify(fault));
 const result=rows.filter(i=>i.mode==='ashore');
 assert.equal(result.length,3);assert(shape.ok,JSON.stringify(shape));
 console.log(JSON.stringify({result,shape}))
}
