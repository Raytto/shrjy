// WebView2-only fixture. The private copy observes the real GPU-bound instance
// matrices. No steering input, physics, camera, shader or model is replaced.
import {build,pack,unpack} from '../build.mjs';
import {validate} from './cockpit-direction-check.mjs';
import {createHash} from 'node:crypto';
import {mkdirSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

function stage(){
 let current=null, device, finger=null, start, dir, index, cab=null, batches=[], axles=[], origin, pedal=null;
 // The wheel axle is its local X axis. Resolve that axis in body space
 // before the mesh is mirrored: positive Z is a right steer. Wheel spin,
 // camera position, chassis heading, grade and roll do not enter this test.
 window.observeAxle=(car,kind,base,assembly,end)=>{
   if(car!==current)return;
   const m=M().copy(base).invert().multiply(assembly);
   const a=V(1,0,0).transformDirection(m);
   axles.push({kind,front:end<0,angle:sci(atan2(a.z,a.x))})
 };
 const gl=renderer.getContext();let travel=1;
 const sci=x=>x==null?null:+x.toFixed(5);
 const key=(code,down)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 const tap=code=>{key(code,true);key(code,false)};
 const need=(v,m)=>{if(!v)throw Error(m)};
 function init(kind){
   capturing=true;soundOn=false;
   beginGame(false,0,true);closeSheet(false);leaveLook(false);
   guard.touring=true;guard.nextIn=null;guard.trial=19;setHour(14,true);BasinRain.choose(1);
   device=kind==='peer'?'touch':kind.split('-')[0];travel=kind.endsWith('-reverse')?-1:1;
   touchUI=touchPinned=device==='touch';mouseMode=!touchUI;
   if(followBack)tap('KeyX');
   syncUI();stepGame(.081);
   const road=RoadReal.roads.find(q=>q.id==='bank-d');
   need(road,'software park south road');
   const [u,v]=road.pts;
   origin={x:mix(u[0],v[0],.41),z:mix(u[1],v[1],.41),a:atan2(v[0]-u[0],u[1]-v[1])};
   return {road:road.name,origin,device,W,H,styles:drivingProfiles.map(r=>r?.name||null)}
 }
 function point(kind,x,y){
   const {el,cx,cy}=finger;
   el.dispatchEvent(new PointerEvent(kind,{pointerId:43,pointerType:'touch',button:0,buttons:kind==='pointerup'?0:1,
     isPrimary:true,bubbles:true,cancelable:true,clientX:cx+x,clientY:cy+y}));
 }
 function accelerate(down){
   const el=pedal||$(travel>0?'roadGas':'roadBrake'),b=el.getBoundingClientRect(),x=b.left+b.width*.5,y=b.top+b.height*.5;
   if(down)need(b.width>0&&b.height>0,'missing accelerator/brake pedal');
   el.dispatchEvent(new PointerEvent(down?'pointerdown':'pointerup',{pointerId:44,pointerType:'touch',button:0,
      buttons:down?1:0,bubbles:true,cancelable:true,clientX:x,clientY:y}));
   pedal=down?el:null
 }
 function release(){
   if(pedal)accelerate(false);
   if(finger){point('pointerup',0,0);finger=null}
   for(const k of ['KeyA','KeyD','KeyW','KeyS'])if(pressed.has(k))key(k,false);
   need(abs(inputX())<1e-5,'steering did not release')
 }
 function clear(){
   release();
   if(current){
     vehicle=null;const at=cars.indexOf(current);
     if(at!==-1)cars.splice(at,1);
     if(current.motorId)MotorNet.receive({t:'motor.seat',ride:null});
     current=null
   }
   if(followBack)tap('KeyX');
 }
 function stand(style){
   let {x,z,a}=origin;
   if(style>=17&&style<=19){
     const i=style-16;
     if(i===1){x=0;z=seaStart+430;a=PI}
     const y=i===1?currentAt(x,z).h:127;
     current=vehicle={type:'rig',support:i,rig:true,x,y,z,a,sp:0,turn:0,roll:0,pitch:0,vx:0,vy:0,vz:0,slip:0,door:0,bot:false,drive:0,step:0,trip:0,shot:1.3,dmg:0,light:0,locked:0,hull:90,hullMax:90};
     RigRide.mount(current,true);
     driveCam=player.a=a;player.p=i===1?-.136:-.214;lookFree=1.6;restorePerspective(current);
   }else{
     const c=addCar(x,z,a,drivingProfiles[style].color??0x1797ec,style,false,false);
     current=c;c.motorEnergy=74;
     Object.assign(player,{x:x-1,y:c.y,z,a,p:-.214,ground:true,fly:false,swim:false,vy:0,vx:0,vz:0,speed:0,stool:null});
     enterRoadVehicle(c,false,true,false);c.door=0;
   }
   syncUI();stepGame(.16);
   need(vehicle===current&&modeCam===1,'could not enter style '+style);
   drive()
 }
 function drive(){
   if(device==='touch'){
     const el=$('stick'),r=el.getBoundingClientRect();
     need(r.width>0,'touch steering is not visible');
     finger={el,cx:r.left+r.width*.5,cy:r.top+r.height*.5};
     point('pointerdown',0,0);point('pointermove',0,-r.width*.236);
     if(typeof RoadTouch!=='undefined'&&RoadTouch.wheel){
       need(inputY()===0,'vertical thumb movement leaked into throttle');
       accelerate(true);need(inputY()*travel>.9,'pedal failed')
     }
   }else key(travel>0?'KeyW':'KeyS',true);
   stepGame(travel>0?.48:.87);
   start={x:current.x,z:current.z,a:current.a};
 }
 // Frames are sampled after the scene render. The top stripe is either one
 // cap, the two segments of a kart rim, or two inserts on a flat racing yoke.
 window.observeCabPiece=(eye,bin,i,part,b,x,y,z,w,h,d,tint,edge,spin,deck,helm)=>{
   if(part==='rest')return;
   cab={eye,spin};
   const marker=part==='deck'&&(z===21&&h===25&&d===23&&tint===edge||z===17&&w===45&&h===12&&d===8)
     ||part==='controls'&&(z===18&&w===9&&h===19&&d===3||z===16&&w===13&&h===12&&d===6);
   const hand=part==='arm'&&(w===59&&h===102&&d===44||w===72&&h===78&&d===52);
   const bar=part==='controls'&&z===1&&w===16&&h===49&&d===49;
   const stick=part==='controls'&&z===21&&w===74&&h===43&&d===41;
   if(!marker&&!hand&&!bar&&!stick)return;
   // The passenger sees a tilted wheel at an oblique angle. Its projected
   // straight-ahead stripe need not lie vertically over the hub.
   const neutral=marker&&part==='controls'?V(x,y,z).applyMatrix4(helm):null;
   batches.push({bin,i,key:marker?'mark':hand?'hand':bar?'bar':'stick',hub:V(0,0,z).applyMatrix4(b),neutral,inverse:deck.clone().invert()})
 };
 function rendered(){
   if(!cab)return null;
   const {eye,spin}=cab;
   const positions={mark:[],hand:[],bar:[],stick:[]};
   const project=q=>{
     const p=q.clone().project(eye),x=.5*W*(1+p.x),y=.5*H*(1-p.y);
     return [sci(x),sci(y),sci(q.z)]
   };
   const local={mark:[],hand:[],bar:[],stick:[]},m=M(),hub=V(),top=V(),neutral=V();
   for(const item of batches){
     const {bin,i,key}=item;
     need(i<bin.count,'instance missing from final draw');
     bin.getMatrixAt(i,m);m.premultiply(bin.matrixWorld);
     const p=V().setFromMatrixPosition(m);
     positions[key].push(project(p));
     local[key].push(p.clone().applyMatrix4(item.inverse).toArray().map(sci));
     if(key==='mark'){hub.add(item.hub);top.add(p);neutral.add(item.neutral||item.hub)}
   }
   const {mark,hand,bar,stick}=positions;
   const pixel=([x,y])=>{
     if(x<0||x>=W||y<0||y>=H)return null;
     const u=floor(x*gl.drawingBufferWidth/W),v=gl.drawingBufferHeight-1-floor(y*gl.drawingBufferHeight/H);
     const c=new Uint8Array(4);gl.readPixels(u,v,1,1,gl.RGBA,gl.UNSIGNED_BYTE,c);return [...c.slice(0,3)]
   };
   const h=mark.length?project(hub.multiplyScalar(1/mark.length)):null;
   const t=mark.length?project(top.multiplyScalar(1/mark.length)):null;
   const n=mark.length?project(neutral.multiplyScalar(1/mark.length)):null;
   const spread=(v,i)=>v.length===2?sci(v[1][i]-v[0][i]):null;
   return {spin:sci(spin),hub:h,top:t,dx:t?sci(t[0]-h[0]):null,dy:t?sci(t[1]-h[1]):null,
     neutral:n,markShift:n?sci(t[0]-n[0]):null,handDY:spread(hand,1),barDZ:spread(bar,2),barDY:spread(bar,1),stickDY:spread(stick,1),
     gripDZ:spread(local.hand,2),gripDY:spread(local.hand,1),local,
     markRGB:mark.map(pixel),...positions}
 }
 function capture(phase,seconds){
   batches=[];cab=null;axles=[];stepGame(seconds);
   const c=current,r=c.rig?RigRide.read(c):null;
   need(c===vehicle,'lost driver');
   const front=c.wheels?.filter(w=>w.front).map(w=>sci(w.turn))||[];
   const wheel=rendered(),rim=finger?.el.querySelector('.hub path:last-child');
   const padRect=finger&&(pedal?rim:finger.el.firstElementChild)?.getBoundingClientRect();
   const result={style:index,name:c.rig?['快艇','直升机','飞机'][c.support-1]:carNames[index],phase,dir,inside:!!modeCam,
     x:sci(c.x),z:sci(c.z),speed:sci(c.sp),input:sci(inputX()),throttle:sci(inputY()),pedal:!!pedal,
     steer:sci(c.steer),turn:sci(c.turn),roll:sci(c.roll),
     yaw:sci(ang(start.a,c.a)),yawRate:sci(r?.turn??c.spinSteer),front,
     knob:padRect?sci(padRect.left+padRect.width*.5-finger.cx):null,where:placeName(c),
     wheel,axles,travel,rear:c.wheels?.filter(w=>!w.front).map(w=>sci(w.turn))||[],
     seat:c.motorSeat??0,remote:!!c.motorRemote,padShown:!!$('stick').getBoundingClientRect().width,
     phaseRoll:sci(c.tyrePhase),gl:gl.getError()};
   return result
 }
 function aim(style,right){
   clear();index=style;dir=right;stand(style);
   if(finger)point('pointermove',88*dir,-6);
   else key(dir<0?'KeyA':'KeyD',true);
   need(dir*inputX()>.6,'button did not steer: '+inputX());
   return capture('turn',.285)
 }
 function chase(){
   tap('KeyX');need(!modeCam,'chase toggle did not fire');
   return capture('chase',.051)
 }
 function inside(){
   tap('KeyX');need(modeCam,'cab toggle did not fire');
   return capture('again',.051)
 }
 function idle(){
   release();return capture('release',.672)
 }
 // Offline packet replay. The existing receive()/peerMove() paths decide
 // the active seat, create its driver and populate the real local wheels.
 // No production session is started and no packets leave the preview.
 let peerId=7700;
 const guest=101,distant=201;
 function peer(style,side,gear,stream){
   clear();index=style;dir=side;travel=gear;
   const {catalog,fleet,smooth}=window.cabPeer;
   const {x,z,a}=origin,y=contactY(x,z,0),id=++peerId;
   const data={x,y,z,a,id,style,color:0x237d9a,hp:100,fuel:74,speed:0,people:[distant,guest,null,null]};
   Object.defineProperty(Online,'me',{value:{id:guest,hp:100},configurable:true});
   catalog.set(style,{style,power:'gas'});
   Object.assign(player,{x:x-1,y,z,a,p:-.214,ground:true,fly:false,swim:false,vy:0,vx:0,vz:0,speed:0,stool:null});
   MotorNet.receive({t:'motor.car',car:data});
   MotorNet.receive({t:'motor.seat',ride:{id,seat:1}});
   const c=current=MotorNet.carFor(id),s=fleet.get(id);
   need(c&&c===vehicle&&c.motorRemote&&c.motorSeat===1,'failed to join passenger seat');
   c.door=0;syncUI();stepGame(.15);
   need(modeCam===1&&c.motorPeople[1]===player&&c.motorPeople[0]!==player,'passenger and driver were swapped');
   start={x:c.x,z:c.z,a:c.a};
   const driver={id:distant,ride:{id,seat:0}};
   for(let n=1;n<=8;n++){
     const h=ang(0,a+dir*([9,11].includes(style)?1:gear)*n*.072);
     const u=data.x+gear*.35*sin(h),v=data.z-gear*.35*cos(h);
     if(stream==='frame')MotorNet.receive({t:'motor.frame',list:[[id,u,y,v,h,3.5,74,100,0,n]]});
     else need(MotorNet.peerMove(driver,n,u,y,v,h,3.5,.012*dir),'peer sample rejected');
     s.shownAt=s.at-100; // replay the 100 ms interval in the sample trace
     smooth(s,.1,s.at);
     stepGame(.1,false)
   }
   // Capture at the last received steering sample before a stop.
   return {...capture('passenger',.06),stream}
 }
 function takeWheel(){
   const {fleet,smooth}=window.cabPeer;
   const c=current,id=c.motorId,s=fleet.get(id),d=s.data;
   // Send a stopped vehicle and seat reassignment through both original
   // handlers. The same car and wheels must now accept the driver's input.
   MotorNet.receive({t:'motor.frame',list:[[id,d.x,d.y,d.z,d.a,0,74,100,0,20,0]]});
   for(let n=0;n<15;n++)smooth(s,.08,s.at+260+80*n);
   MotorNet.receive({t:'motor.car',car:{...d,people:[guest,distant,null,null]}});
   MotorNet.receive({t:'motor.seat',ride:{id,seat:0}});
   need(vehicle===c&&!c.motorRemote&&c.motorSeat===0&&c.motorPeople[0]===player,'driver did not regain control');
   dir=-dir;travel=1;
   syncUI();stepGame(.16);
   drive();
   point('pointermove',88*dir,0);
   return capture('takeover',.32)
 }
 function passengerAgain(){
   release();
   const c=current,id=c.motorId,s=window.cabPeer.fleet.get(id);
   MotorNet.receive({t:'motor.car',car:{...s.data,x:c.x,z:c.z,a:c.a,y:c.y,people:[distant,guest,null,null]}});
   MotorNet.receive({t:'motor.seat',ride:{id,seat:1}});
   need(c===vehicle&&c.motorRemote&&c.motorSeat===1&&c.motorPeople[1]===player,'back to passenger failed');
   syncUI();
   for(let n=0;n<16;n++)window.cabPeer.smooth(s,.08,s.at+80*n);
   return capture('yield',.58)
 }
 window.cabTest={init,aim,chase,inside,idle,clear,peer,takeWheel,passengerAgain};
}

const [exe='tools/film/previewHost.exe',mode='touch',ids='23',w='932',h='430',file='current',save='key']=process.argv.slice(2);
const styles=ids==='all'?Array.from({length:34},(_,k)=>k):ids.split(',').map(Number);
const dirRoot=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'cockpit-direction');
mkdirSync(dirRoot,{recursive:true});
const dir=mkdtempSync(join(dirRoot,'drive-'));
const stock=file==='current'?build():readFileSync(resolve(file),'utf8');
const digest=createHash('sha256').update(stock).digest('hex');
const start=unpack(stock),end='\n})();</script>',where='bin.detail.setX(i,l)';
assert.equal(start.split(where).length,2);
assert.ok(start.includes(end));
let game=start;
if(mode==='peer'){
 const anchor='function smooth(s,dt,at){';
 assert.equal(game.split(anchor).length,2);
 game=game.replace(anchor,()=> 'window.cabPeer={catalog,fleet,smooth};'+anchor)
}
for(const [after,args] of [
 ['C.elements[13]+=off-(c.heave||0)+.01*loose*(1+.74*sin(spin));',"'saloon',m,C,end"],
 ['C.elements[13]+=(c.susp?.[i]||0)-(c.heave||0);',"'open',O,C,end"],
 ['fit(O,C,s*p.track*.5+lean*.067,p.r,z,1,1,1,steer+lean*(.078+.098*sin(spin)*v),0,-lean*(.127+.085*cos(spin)*v));',"'heavy',O,C,z"],
 ['aux.multiplyMatrices(root,trs(tmp,sx,r,z,1,1,1,turn,spin));',"'legacy',root,aux,k"],
 ['bar.multiplyMatrices(root,trs(aux,0,0,e?scootPivot:bikePivot,1,1,1,turn));',"'cycle',root,bar,-1"],
 ['fork.multiplyMatrices(root,trs(local,sin(s.steer)*.448,0,.448*(cos(s.steer)-1),1,1,1,s.steer));',"'motor',root,fork,-1"]
]){
 assert.equal(game.split(after).length,2,after);
 game=game.replace(after,()=>after+'window.observeAxle?.(c,'+args+');');
}
const observed=game.replace(where,()=>where+";window.observeCabPiece?.(eye,bin,i,b===deck?'deck':b===controls?'controls':b===arm?'arm':'rest',b,x,y,z,w,h,d,c,edge,spin,deck,helm)")
  .replace(end,()=>'\n('+stage.toString()+')();'+end);
const steps=['cabTest.init('+JSON.stringify(mode)+')'];
if(mode==='peer'){
 for(const id of styles)for(const dir of [-1,1])for(const gear of [1,-1]){
   const key=id+(dir===1?'-right':'-left')+(gear<0?'-reverse':'-forward');
   const stream=dir===gear?'frame':'direct';
   for(const [code,suffix] of [['peer('+id+','+dir+','+gear+',"'+stream+'")','passenger'],['chase()','chase'],['inside()','again'],['takeWheel()','driver'],['passengerAgain()','yield']]){
     steps.push('cabTest.'+code);
     if(save==='all'||save==='key'&&['passenger','chase','driver'].includes(suffix))steps.push(':wait 100',':grab '+key+'-'+suffix+'.png')
   }
 }
}else for(const id of styles)for(const dir of mode==='touch-right'?[1,-1]:[-1,1]){
 const key=id+(dir===1?'-right':'-left');
 const shot=(code,suffix,always)=>{
   steps.push('cabTest.'+code);
   if(save==='all'||save==='key'&&always)steps.push(':wait 100',':grab '+key+suffix+'.png')
 };
 shot('aim('+id+','+dir+')','',true);
 shot('chase()','-chase',id===23||id===0);
 shot('inside()','-again',false);
 shot('idle()','-release',false);
}
steps.push('cabTest.clear()');
writeFileSync(join(dir,'game.html'),pack(observed));
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
writeFileSync(join(dir,'run.json'),JSON.stringify({digest,w,h,mode,styles,save},null,2));
console.log(dir);
const result=spawnSync(resolve(exe),['game.html','steps.txt',w,h,'profile'],{cwd:dir,windowsHide:true,timeout:390000,encoding:'utf8',maxBuffer:12*1024*1024});
const log=(result.stdout||'')+'\n'+(result.stderr||'');
writeFileSync(join(dir,'host.log'),log);
assert.ifError(result.error);
const lines=log.trim().split(/\r?\n/);
const rows=lines.filter(x=>x.startsWith('{')&&x.includes('"phase"')).map(x=>JSON.parse(x));
writeFileSync(join(dir,'views.json'),JSON.stringify(rows,null,2));
if(result.status||log.includes('ERROR')||rows.length!==styles.length*(mode==='peer'?20:8)){
 console.log(lines.slice(-10).map(x=>x.slice(0,600)));
 throw Error('Preview failed or missed a frame')
}
assert.ok(log.includes('Check [[],0]'));
for(const r of rows.filter(r=>['turn','passenger','takeover'].includes(r.phase))){
 const q=r.wheel;
 console.log(r.style,r.name,r.dir>0?'R':'L',r.where,'steer',r.steer,'front',r.front,'yaw',r.yaw,'mark',q?.dx,'hands',q?.handDY,'bars',q?.barDZ,'sticks',q?.stickDY,'pad',r.knob)
}
// "baseline" is an explicit diagnostic mode for reproducing failures on an old copy.
if(process.argv[9]!=='baseline')validate(rows,mode);
else for(const r of rows)assert.equal(r.gl,0);
console.log('captured',rows.length,'frames',digest)
