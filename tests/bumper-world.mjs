// WebView2, local built city. All driving uses the simulation's real inputs.
// The test exposes the deterministic parking lookup and the ride state.
import {build,pack,unpack} from '../build.mjs';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
function exercise(){
 capturing=true;soundOn=false;
 const draw=()=>{for(let i=0;i<5;i++)display(.017)};
 const run=(n=1)=>{for(let i=0;i<n;i++)simulate(1/60)};
 const trigger=k=>dispatchEvent(new KeyboardEvent('keydown',{code:k,cancelable:true}));
 const lift=k=>dispatchEvent(new KeyboardEvent('keyup',{code:k}));
 const tap=k=>{trigger(k);lift(k)};
 const pos=()=>[player.x,player.y,player.z];
 const state=()=>BumperPark.sample();
 const hud=$('streetAction');
 window.rideCheck=q=>{
   try{
     if(!q){
       beginGame(false,0,true);closeSheet(false);leaveLook(false);setHour(13,true);
       guard.touring=true;guard.nextIn=1020;guard.learn=false;BasinRain.choose(1);
       touchPinned=touchUI=mouseMode=false;modeCam=0;guard.tripCD=0;
       warpDistrict(1672);run(8);draw();
       return {q,where:pos(),offer:nearestStop()?.kind,label:stationPrompt(),hud:hud.textContent,gate,
         name:AtlasPlaces.site(1672)?.name,cash:Online.solo?.cash,ok:!obAt(player.x,player.y,player.z,.35,1.73,.28)}
     }
     if(q===1){
       const key=!hud.hidden&&hud.dataset.action==='main'?hud.dataset.key:SceneKeys.label('main');
       if(!/^[EFRTG]$/.test(key))throw Error('Missing bumper admission key');
       tap('Key'+key);trigger('KeyW');run(81);lift('KeyW');draw();
       const s=state();
       return {q,car:vehicle?.style,active:vehicle?.bumperRide,where:pos(),actors:s.cars.length,gas:s.cars[0].vz,hit:s.cars[0].hit,cash:Online.solo?.cash,street:cars.includes(vehicle),gate}
     }
     if(q===2){
       let hits=0,maxX=0,maxZ=0;
       for(let i=0;i<3530&&vehicle?.bumperRide;i++){
         pressed.add('KeyW');if(i%179<38)pressed.add('KeyD');else pressed.delete('KeyD');
         run();
         if(vehicle){
           const s=state();hits=max(hits,s.cars[0].hit);maxX=max(maxX,abs(vehicle.x+1880));maxZ=max(maxZ,abs(vehicle.z+12824))
         }
       }
       draw();return {q,where:pos(),free:!vehicle,hits,maxX,maxZ,cash:Online.solo?.cash,book:Online.solo?.book,notice}
     }
     if(q===3){
       // The preceding minute runs in a fraction of a second in this fixture.
       GameTips.reset();touchPinned=touchUI=true;syncUI();draw();const word=hud.textContent;hud.click();run(2);
       const ev=(node,key,n,x,y)=>$(node).dispatchEvent(new PointerEvent(key,{pointerId:n,clientX:x,clientY:y,cancelable:true,bubbles:true}));
       ev('roadGas','pointerdown',2,80,175);run(46);ev('roadGas','pointerup',2,80,175);
       draw();return {q,where:pos(),word,pedal:RoadTouch.wheel,seat:vehicle?.style,cash:Online.solo?.cash}
     }
     if(q===4){
       $('mobBoard').dispatchEvent(new PointerEvent('pointerdown',{pointerId:3,cancelable:true,bubbles:true}));
       $('mobBoard').click();run(2);draw();
       return {q,free:!vehicle,where:pos(),cash:Online.solo?.cash,notice}
     }
     if(q===5){
       GameTips.reset();touchPinned=touchUI=false;if(gate)closeSheet(false);if(vehicle?.bumperRide)rideKey();
       let count=0,rare=0,c;
       outer:for(let i=-38;i<=38;i++)for(let j=-32;j<=32;j++){
         for(const b of SideParking.sample(i,j)){
           count++;
           if(b.style!==38)continue;
           rare++;
           Object.assign(player,{x:b.X+13,y:.1,z:b.Z,a:0,ground:true,fly:false});
           for(let k=0;k<5;k++){CDRoads.update(player.x,player.z,2);SideParking.tick(.3)}
           c=cars.find(v=>v.sidePark&&v.style===38&&v.originBay===b.id);
           if(c)break outer
         }
       }
       if(!c)return {q,count,rare};
       Object.assign(player,{x:c.x+1.3,y:c.y+.1,z:c.z,a:c.a,ground:true,fly:false,swim:false});
       closestActors();board(c);rideReady();const old=[c.x,c.z];
       followBack=true;restorePerspective(c);trigger('KeyW');run(83);lift('KeyW');draw();
       return {q,count,rare,type:vehicle?.style,name:c.def.name,origin:c.originBay,drive:hypot(c.x-old[0],c.z-old[1]),where:[c.x,c.y,c.z],gl:renderer.getContext().getError()}
     }
     if(q===6){
       if(vehicle)board();draw();
       return {q,free:!vehicle,ok:!obAt(player.x,player.y,player.z,.28,1.62,.23)}
     }
   }catch(e){return {q,error:e.message,at:e.stack?.slice(0,310)}}
 }
}
const root=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'bumper-world-'));
const html=unpack(build())
 .replace('return {build,drawCar,near,join,','return {sample:()=>s,build,drawCar,near,join,')
 .replace(/(const SideParking=[\s\S]*?return \{)reset,tick,draw\}/,'$1sample:layout,reset,tick,draw}')
 .replace('\n})();</script>',()=>'\n('+exercise+')();\n})();</script>');
const steps=[0,1,2,3,4,5,6].flatMap(i=>['window.rideCheck('+i+')',':wait 85',':grab '+i+'.png']);
writeFileSync(join(root,'game.html'),pack(html));writeFileSync(join(root,'steps.txt'),steps.join('\n'));
const p=spawnSync(resolve(process.argv[2]),['game.html','steps.txt',process.argv[3]||'1366',process.argv[4]||'768','profile'],{cwd:root,encoding:'utf8',windowsHide:true,timeout:87000});
if(p.error)throw p.error;
writeFileSync(join(root,'report.txt'),p.stdout+'\n'+p.stderr);
console.log(root,p.status,p.stdout);
assert.equal(p.status,0);
const lines=p.stdout.trim().split(/\r?\n/);
assert.equal(lines.at(-1),'Check [[],0]');
const [at,inCar,out,mobile,release,road,last]=lines.filter(s=>s.startsWith('{')).map(s=>JSON.parse(s));
assert.equal(at.offer,'bumper');assert.ok(at.ok&&at.name.includes('碰碰车'));
assert.ok(inCar.active&&inCar.car===38&&!inCar.street&&inCar.actors===8&&inCar.cash===at.cash-5&&inCar.where[2]<-12819&&inCar.hit>0);
assert.ok(out.free&&out.hits&&out.maxX<14.62&&out.maxZ<9.62&&out.cash>=inCar.cash&&out.cash<=inCar.cash+4);
assert.ok(mobile.pedal&&mobile.seat===38&&mobile.cash===out.cash-5&&mobile.where[2]<-12819);
assert.ok(release.free&&release.cash===mobile.cash);
assert.ok(road.type===38&&road.drive>1&&!road.gl&&road.origin.startsWith('cp.'));
assert.ok(last.free&&last.ok)
