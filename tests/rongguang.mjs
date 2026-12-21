import {Script} from 'node:vm';
import {createHash} from 'node:crypto';
import {build,pack,unpack} from '../build.mjs';
import {writeFileSync,mkdirSync,mkdtempSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
function inGame(){
 capturing=true;soundOn=false;
 beginGame(false,0,true);closeSheet(false);leaveLook(false);resumeUnlocked();
 guard.touring=true;guard.nextIn=1800;guard.learn=false;guard.slot=4;guard.orbMode=false;tool=3;
 paused=hudPause=mutedUI=false;syncUI();adjustBudget(3,'private minivan and delivery test',true);
 setHour(13.27,true);BasinRain.choose(1);display(.01);
 const key=(code,on)=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 const tap=k=>{key(k,true);key(k,false)};
 const leaveVan=()=>{
   closestActors();syncUI();display(.016);
   const letter=typeof SceneKeys==='undefined'?'F':SceneKeys.label('ride','F');
   if(!/^[EFRTG]$/.test(letter))throw Error('Missing van dismount key');
   tap('Key'+letter);stepGame(.02,false)
 };
 const r=n=>Math.round(n*1000)/1000;
 const stage=(x,z,y)=>{
   for(let i=0;i<90;i++){
     CDRoads.update(x,z,y+2);if(!CDRoads.stats().queued)break
   }
   CDPlaces.update(x,z,y+2)
 };
 let local=null;
 const faults=[];
 function init(){
   stage(-168.08,185.43,0);
   const def=drivingProfiles[35];
   return {id:35,title:carNames[35],w:def.w,h:def.h,d:def.d,mass:def.kg,drive:def.layout,gear:def.gears,
      open:def.open,top:r(def.top*3.6),canvas:[canvas.width,canvas.height],tier:budget.tier}
 }
 function verify(o,name){
   const before=moving.map(b=>b.mesh.count);
   carMesh(o);
   let tris=0,bad=0,parts=0,glow=0;
   const allocated=[];
   moving.forEach((b,j)=>{
     const start=before[j]||0,count=b.mesh.count-start;
     tris+=count*(b.g.index?.count??b.g.attributes.position.count)/3;
     for(let i=start;i<b.mesh.count;i++){
       const m=M();b.mesh.getMatrixAt(i,m);
       if(!m.elements.every(Number.isFinite)||Math.abs(m.determinant())<1e-11)bad++;
       if(b.a.getX(i)===7)glow++
     }
     if(b.mesh.count>b.cap||count&&start&&b.mesh.count===b.cap&&b.cap>1)allocated.push(j);
     parts+=count;b.mesh.count=start;
   });
   const shader=renderer.info.programs.filter(p=>p.diagnostics&&!p.diagnostics.runnable).length;
   const gl=renderer.getContext().getError();
   if(!parts&&modeCam!==1||bad||shader||gl||allocated.length)faults.push({name,parts,bad,shader,gl,allocated});
   return {name,k:o.style,pos:[o.x,o.y,o.z,o.a].map(r),eye:camera.position.toArray().map(r),
    mode:modeCam,moving:vehicle===o,box:o.foodBox??false,trip:r(o.trip||0),speed:r(o.sp||0),rpm:r(o.dynamics?.rpm||0),gear:o.dynamics?.gear,
    hull:r(o.hull),support:o.support,
    tris,parts,bad,shader,gl,glow,allocated,dark:r(uniforms.cycle.value.z),hud:!mutedUI,place:placeName(o)}
 }
 function hold(frames,...keys){
   keys.forEach(k=>key(k,true));
   for(let i=0;i<frames;i++)stepGame(1/60,i%3===2||i===frames-1);
   keys.forEach(k=>key(k,false));
 }
 function cycle(name,offset=0,d=2.15,box=true,h=14,driver=false,style=16,brake=0){
   vehicle=null;
   if(local&&cars.includes(local))cars.splice(cars.indexOf(local),1);
   const x=style===35?-172.8:-168.08,z=style===35?176:185.43,a=HPI;
   const target=style===16?.576:0;
   const tx=x-sin(a)*target,tz=z+cos(a)*target,theta=a+offset;
   const px=tx-d*sin(theta),pz=tz+d*cos(theta);
   Object.assign(player,{x:px,y:floorAt(px,.55,pz,.28),z:pz,a:theta,p:-atan2(style===35?.745:.635,d),
       vx:0,vy:0,vz:0,swim:false,fly:false,ground:true,stool:null});
   stage(x,z,0);
   modeCam=0;
   const c=local=addCar(x,z,a,drivingProfiles[style].color,style,false,false);
   c.foodBox=box;c.brake=brake;
   if(driver)c.driver=style===16?{jobStyle:2,courier:true,palette:0xffd400,pants:0x202934,seated:true,x,y:c.y,z}:
      {characterId:1,variant:3,seated:true,x,y:c.y,z};
   setHour(h,true);shadowDirty=reflectDirty=true;
   closestActors();syncUI();display(.45);display(.04);
   return verify(c,name)
 }
 function call(name,english=false){
   if(window.parkLanguage.en!==english)window.parkLanguage.set(english);
   if(local&&!local.support&&local.style===35&&vehicle===local){leaveVan()}
   else if(local?.support===-1&&cars.includes(local))cars.splice(cars.indexOf(local),1);
   local=null;
   const x=-170.2,z=184.4;
   Object.assign(player,{x,y:terrainDeck(x,z,.8),z,a:0,p:-.17,stool:null,swim:false,fly:false,vx:0,vy:0,vz:0});
   closestActors();syncUI();display(.015);tap('KeyG');
   const b=document.querySelector('#sheet [data-go="ride5"]');
   if(!b||gate!=='fleet')throw Error('van call button missing '+gate);
   b.scrollIntoView({block:'nearest'});
   return {name,enabled:!b.disabled,gate,count:document.querySelectorAll('#sheet .ride').length}
 }
 function launch(name,keyboard=false){
   const b=document.querySelector('#sheet [data-go="ride5"]'),box=b.getBoundingClientRect();
   const hit=b.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)),label=b.innerText;
   if(!hit||b.disabled)throw Error('blocked summon '+label);
   const prior=dispatchedVans.get(guard),n=guard.trips[0];
   if(keyboard)tap('Digit6');else b.click();
   if(vehicle?.style!==35||vehicle.support!==0||guard.trips[0]!==n+1||vehicle!==dispatchedVans.get(guard)||prior&&cars.includes(prior))throw Error('unexpected summon '+gate);
   local=vehicle;
   modeCam=0;driveCam=vehicle.a;lookFree=8;player.p=-.216;
   for(let i=0;i<40;i++)stepGame(1/60,i%10===0);
   syncUI();display(.32);display(.01);
   return {...verify(local,name),keyboard,hit,label,recalled:!!prior,hullName:$('hullName').innerText}
 }
 function drive(name,frames,cam=0,a=0,...keys){
   if(!vehicle||vehicle!==local)throw Error('driver not seated');
   modeCam=cam;driveCam=local.a+a;lookFree=20;player.p=cam?-.045:-.264;
   hold(frames,...keys);syncUI();display(.23);display(.025);
   return verify(local,name)
 }
 function dismount(name){
   if(local!==vehicle)throw Error('not driving');
   leaveVan();syncUI();display(.17);
   return {name,foot:!vehicle,alive:cars.includes(local),gap:r(blip(player,local)),dead:local.dead}
 }
 function pad(){
   // Keep the wheel contact points on a level patch. The regular solver,
   // controller input and gear stack run at three different frame rates.
   const rows=[];
   for(const fps of [30,60,120]){
     const c=buildCar(-170.2,184.4,0,drivingProfiles[35].color,35),dt=1/fps;
     Tyres.reset(c);
     const drive=gas=>drivePhysics(c,dt,0,{steer:0,gas});
     const gears=new Set(),traction=c.wheels.map(w=>w.power);
     let hundred=0,top=0,stop=0,reverse=0;
     for(let n=1;n<=fps*90;n++){
       drive(1);gears.add(c.dynamics.gear);
       top=max(top,c.sp*3.6);
       if(!hundred&&c.sp*3.6>=100)hundred=n*dt
     }
     c.sp=100/3.6;Tyres.reset(c);
     for(let n=0;n<fps*12&&c.sp>.11;n++){drive(-1);stop+=c.sp*dt}
     for(let n=0;n<fps*3;n++){drive(-1);reverse=min(reverse,c.sp*3.6)}
     c.sp=0;c.motorEnergy=0;Tyres.reset(c);
     for(let n=0;n<fps*2;n++)drive(1);
     rows.push({fps,gears:[...gears],traction,top:r(top),hundred:r(hundred),stop:r(stop),reverse:r(reverse),empty:r(c.sp),
       ground:c.wheels.map(w=>w.kind),finite:c.wheels.every(w=>Number.isFinite(w.omega))})
   }
   return {name:'pad',rows}
 }
 function curb(name,tail=false,ignition=false){
   if(!ignition)cycle(name,tail?.17:3.054,4.38,false,22.73,false,35);
   if(!local||local.style!==35)throw Error('curb vehicle absent');
   local.sidePark=true;
   if(ignition)local.lastTaken=sim-1;
   closestActors();syncUI();display(.45);display(.04);
   const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
   const img=new Uint8Array(w*h*4);
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,img);
   let glowPixels=0;
   if(ignition){
      for(let i=0;i<img.length;i+=4)
        if(img[i]+img[i+1]+img[i+2]>curb.dark[i]+curb.dark[i+1]+curb.dark[i+2]+60)glowPixels++;
   }else curb.dark=img;
   return {...verify(local,name),glowPixels}
 }
 function four(name){
   cycle(name,2.478,4.58,false,13,false,35);
   local.motorPeople=[1,2,3,4].map(characterId=>({characterId,variant:3,seated:true,outfit:{},x:local.x,y:local.y,z:local.z}));
   display(.1);return verify(local,name)
 }
 window.vanTest={init,cycle,pad,curb,four,call,launch,drive,dismount,report:()=>({faults,errors:window.faults,gl:renderer.getContext().getError()})}
}
const rt=process.env.CWW_JOB_RUNTIME||tmpdir(),base=join(rt,'rongguang');
const [host=join(rt,'host','sizerHost.exe'),mode='full']=process.argv.slice(2);
mkdirSync(base,{recursive:true});
const dir=mkdtempSync(join(base,'qa-'));
console.log(dir);
const initial=build();let body=unpack(initial);
const info={offlineBytes:Buffer.byteLength(initial),sha:createHash('sha256').update(initial).digest('hex'),stamp:new Date().toISOString()};
writeFileSync(join(dir,'build.json'),JSON.stringify(info));console.log(info);
const i=body.lastIndexOf('})();</script>');if(i<0)throw Error('not packed');
const rendered=body.slice(0,i)+'\n('+inGame.toString()+')();\n'+body.slice(i);
new Script(rendered.slice(rendered.lastIndexOf('<script>')+8,rendered.lastIndexOf('</script>')));
writeFileSync(join(dir,'world.html'),pack(rendered));
const steps=['vanTest.init()'];
function shot(method,name,...params){steps.push('vanTest.'+method+'('+[name,...params].map(v=>JSON.stringify(v)).join(',')+')',':wait '+(method==='drive'?321:200),':grab '+name+'.png')}
if(mode!=='van'){
 shot('cycle','courier-standard',.642,1.96,false);
 shot('cycle','courier-side',1.411,2.203,true);
 shot('cycle','courier-back',0,1.45,true);
 shot('cycle','courier-customer',.76,2.486,true,14,true);
 shot('cycle','courier-night',-.86,2.216,true,22.42,true);
 shot('cycle','courier-brake',.114,1.87,true,22.42,true,16,1);
}
if(mode!=='box'){
 for(const [name,a,d,h]of [
  ['front',Math.PI,4.4,14],['oblique',2.43,4.76,14],['back',.63,4.92,14],['side',1.57,5.16,14],
  ['night',-2.47,4.93,22.42],['brake',-.56,4.87,22.42]])
    shot('cycle','van-'+name,a,d,false,h,true,35,name==='brake'?1:0);
 steps.push('vanTest.pad()');
 shot('curb','park-front');
 shot('curb','start-front',false,true);
 shot('curb','park-tail',true);
 shot('curb','start-tail',true,true);
 shot('four','van-four-seats');
 shot('call','fleet-zh');
 steps.push(':wait 315');
 shot('launch','van-summoned');
 shot('drive','van-moving',115,0,.182,'KeyW');
 shot('drive','van-cabin',20,1,0,'KeyW');
 shot('drive','van-stopped',90,0,0,'KeyS');
 shot('dismount','van-left');
 steps.push(':viewport 867 585');
 shot('call','fleet-en',true);
 steps.push(':wait 356');
 shot('launch','van-recalled',true);
 shot('drive','van-compact',41,0,.374,'KeyW','KeyD');
}
steps.push('vanTest.report()');
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
if(mode==='build')process.exit(0);
const p=spawnSync(resolve(host),['world.html','steps.txt','1600','900','profile'],{cwd:dir,encoding:'utf8',windowsHide:true,maxBuffer:10e6,timeout:192000});
writeFileSync(join(dir,'report.log'),p.stdout+'\n'+p.stderr);
console.log(p.status,p.error?.message||'',p.stdout?.slice(0,440),p.stderr?.slice(0,300));
const rows=p.stdout.trim().split(/\r?\n/);
for(const r of rows)if(r.includes('ERROR'))console.log(r.slice(0,275));
const actual=rows.filter(l=>l.startsWith('{')).map(l=>JSON.parse(l));
console.log('measurements',actual.filter(x=>x.parts).length,'planned captures',steps.filter(l=>l.startsWith(':grab ')).length,actual.at(-1));
writeFileSync(join(dir,'measurements.json'),JSON.stringify(actual,null,2));
assert.equal(p.status,0);
assert.equal(actual.length,steps.filter(x=>x.startsWith('vanTest')).length);
const by=name=>actual.find(d=>d.name===name),report=actual.at(-1);
assert.equal(actual[0].drive,'RWD');assert.equal(actual[0].gear,5);assert.equal(actual[0].top,155);
assert.equal(actual[0].open,false);assert.equal(report.gl,0);assert.deepEqual(report.faults,[]);
assert.ok(!report.errors?.length);
if(mode!=='van'){
 assert.ok(by('courier-night').glow>by('courier-customer').glow);
 assert.ok(by('courier-back').parts>by('courier-standard').parts);
}
if(mode!=='box'){
 assert.match(by('van-summoned').label,/蓉光/);assert.match(by('van-recalled').label,/Rongguang/);
 assert.ok(by('van-recalled').recalled);
 assert.ok(by('van-moving').trip>3&&by('van-moving').speed>3);
 assert.equal(by('van-cabin').mode,1);assert.ok(by('van-left').foot&&by('van-left').alive);
 assert.ok(by('van-compact').speed>0);
 assert.match(by('van-summoned').hullName,/蓉光/);assert.match(by('van-recalled').hullName,/Van|Rongguang/);
 assert.ok(by('start-front').glowPixels>100&&by('start-tail').glowPixels>100);
 assert.ok(by('van-four-seats').parts>by('van-oblique').parts+32);
 for(const row of by('pad').rows){
    assert.deepEqual(row.gears,[1,2,3,4,5]);assert.deepEqual(row.traction,[0,0,.5,.5]);
    assert.ok(row.finite&&row.top>150&&row.top<157,row.top);
    assert.ok(row.hundred>7&&row.hundred<17&&row.stop>30&&row.stop<52&&row.reverse< -5);
    assert.ok(Math.abs(row.empty)<.05)
 }
 console.log('Physics',by('pad').rows[1]);
}
