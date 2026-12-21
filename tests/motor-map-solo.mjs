// Standalone WebView2 smoke test. The initial position, tank and purse
// are fixtures. Route choice, fares, driver handover and UI are live.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {build,pack,unpack} from '../build.mjs';

function probe(){
 const q=s=>document.querySelector(s);
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const dash=id=>q('#mn-dash [data-mn="'+id+'"]');
 const curb=id=>q('#streetRide [data-curb="'+id+'"]');
 let startCash,car,price,kind;
 const remote={
   sea:{x:-15000,z:20150},
   pass:{x:23138,z:76},
   edge:{x:37000,z:-29400}
 };
 // The capture host suspends the animation loop, including the solo
 // phone clock. Advance both that clock and the motion solver.
 function advance(sec){
   for(let n=0;n<Math.round(sec*30);n++){Online.tick(1/30);stepGame(1/30,false)}
   display(.016)
 }
 function start(){
   capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);
   guard.touring=true;guard.nextIn=null;guard.learn=false;guard.teaChips=4500;
   modeCam=0;touchUI=touchPinned=true;mouseMode=false;syncUI();advance(.6);
   return {balance:Online.solo.cash}
 }
 function go(id){
   kind=id;
   if(vehicle)board();
   Object.assign(player,{x:-98,z:233,y:.044,a:Math.PI,p:-.16,ground:true,swim:false,stool:null,vx:0,vy:0,vz:0,fly:false});
   advance(.55);
   if(kind!=='foot'&&!remote[kind]){
     car=addCar(player.x,player.z,player.a,0x2877bf,2,false,false);
     car.y=.04;car.motorEnergy=kind==='range'?.03:95;
     enterRoadVehicle(car,false,true,false);advance(.15)
   }
   startCash=Online.solo.cash;
   AtlasPlaces.sync();
   if(kind==='foot'){
     check(openMarkedSite(AtlasPlaces.get(1675),true),'advertised map')
   }else{
     openAtlas();$('mapPick').click();
     const p=remote[kind]||AtlasPlaces.get(kind==='range'?1627:1678);
     atlasView.center(p.x,p.z,2.1);
     const canvas=$('atlasCanvas'),box=canvas.getBoundingClientRect();
     for(const type of ['pointerdown','pointerup'])canvas.dispatchEvent(new PointerEvent(type,{
       pointerId:7,clientX:box.left+box.width/2,clientY:box.top+box.height/2,
       pointerType:'touch',isPrimary:true,button:0,bubbles:true,cancelable:true
     }));
     check(AtlasPlaces.get(atlasChoice)?.d.custom,'tap did not select a custom point')
   }
   const dst=AtlasPlaces.get(atlasChoice)?.d;
   return {kind,selected:atlasChoice,pos:[player.x,player.z],tap:[dst?.tapX,dst?.tapZ],wallet:startCash}
 }
 function order(){
   const b=$('atlasFare'),label=b?.innerText;
   check(!b.hidden&&b.dataset.state==='ready','fare '+label);
   check(b.dataset.ride===(kind==='valet'?'valet':'taxi'),'type '+label);
   if(kind==='range')check(label.includes('续航不足'),'missing fallback '+label);
   if(kind==='sea'||kind==='edge')check(label.includes('最近可达路段 · 距目标'),'missing drop-off '+label);
   check(label.includes('跳过另付 ¥100'),'skip amount '+label);
   price=+b.querySelector('[data-cost]').dataset.cost;
   check(price>10&&startCash===Online.solo.cash,'price before booking '+price);
   const r=b.getBoundingClientRect();
   check(b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)),'button covered');
   b.click();b.click();
   return {kind,label,price}
 }
 function move(){
   check(!gate,'map not dismissed '+gate+' '+$('atlasFare')?.innerText);
   if(kind==='valet'){
     advance(1.3);
     check(vehicle===car&&Online.solo.cash===startCash,'charged before handover');
     advance(3.8);
     check(vehicle===car&&car.motorSeat===1,'handover')
   }else{
     advance(1.1);
     check(vehicle&&vehicle!==car&&vehicle.motorSeat===2,'taxi rear seat')
   }
   check(startCash-Online.solo.cash===price,'fare mismatch');
   return {stage:'moving',wallet:Online.solo.cash,seat:vehicle.motorSeat}
 }
 function confirm(){
   advance(.1);
   const b=kind==='valet'?dash('skip'):curb('skip');
   check(b&&b.innerText.includes('100'),'skip missing '+b?.innerText);
   b.click();return 'confirm'
 }
 function pay(){
   const b=kind==='valet'?q('#onContent [data-mn="pay"]'):curb('pay');
   check(b&&!b.disabled,'confirmation missing '+gate);
   b.click();return 'confirmed'
 }
 function done(){
   advance(.54);
   const cash=Online.solo.cash;
   check(cash===startCash-price-100,'final cash '+cash);
   check(kind==='valet'?vehicle===car&&!vehicle.motorRemote:!vehicle,'vehicle return');
   check(gate!=='workshop'&&(remote[kind]?!player.swim:player.z< -11000),'arrival '+gate+' '+player.z);
   if(kind==='pass')check(player.y>280&&Math.abs(player.x-23138)<80,'wrong mountain '+player.x+' '+player.y);
   if(kind==='sea')check(player.z<seaStart&&player.z>9000,'unsafe stop '+player.z);
   if(kind==='edge')check(player.x>11000&&player.z< -10000,'far stop '+player.x+' '+player.z);
   if(kind==='range')check(cars.includes(car)&&car.z>100,'stranded car moved');
   return {kind,paid:startCash-cash,pin,book:Online.solo.book.slice(0,2),gl:renderer.getContext().getError(),x:player.x,z:player.z}
 }
 window.mapTrip={start,go,order,move,confirm,pay,done}
}
const host=resolve(process.argv[2]||process.env.SHRJY_QA_HOST),out=mkdtempSync(join(process.env.CWW_JOB_RUNTIME,'map-ride-'));
const html=unpack(build()),pos=html.lastIndexOf('})();</script>');
assert(pos>0);
writeFileSync(join(out,'game.html'),pack(html.slice(0,pos)+'('+probe+')();\n'+html.slice(pos)));
const steps=['mapTrip.start()'];
const modes=process.argv.slice(3);
for(const k of modes.length?modes:['foot','valet','range'])steps.push(
 'mapTrip.go("'+k+'")',':wait 1050','document.querySelector("#atlasFare")?.innerText',':grab '+k+'-fare.png',
 'mapTrip.order()',':wait 250','mapTrip.move()',':wait 230','mapTrip.confirm()',':wait 180',':grab '+k+'-confirm.png','mapTrip.pay()',':wait 300','mapTrip.done()'
);
writeFileSync(join(out,'steps.txt'),steps.join('\n'));
console.log(out);
const r=spawnSync(host,['game.html','steps.txt','844','390','profile'],{cwd:out,encoding:'utf8',windowsHide:true,timeout:115000});
const log=r.stdout+'\n'+r.stderr;
writeFileSync(join(out,'run.log'),log);
console.log(log);
assert.ifError(r.error);assert.equal(r.status,0);
assert(!log.includes('ERROR')&&log.includes('Check [[],0]'));
assert.equal(log.split('"gl":0').length-1,modes.length||3);
