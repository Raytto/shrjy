// Instrument a local WebView2 build only. Use the real input event path,
// stepRoadCar, road materials, sky/rain, suspension, dashboard and renderer.
// Optional third argument points to the immediately preceding physics copies.
import {build,pack,unpack} from '../build.mjs';
import {join} from 'node:path';
import {mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'brake-drive-'));
const file=join(dir,'game.html'), steps=join(dir,'commands.txt');
const origin=process.argv[3];
function study(){
 capturing=true;soundOn=false;
 let init=false;
 const dt=1/60,key=(code,on)=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 const val=a=>round(a*1000)/1000;
 window.brakeRun=(mode,rain,kph,x=-906.78,z=-3060)=>{
   if(!init){
     beginGame(false,0,true);closeSheet(false);leaveLook(false);
     init=true;
   }
   mutedUI=false;
   window.brakeLens=null;
   if(vehicle){cars.splice(cars.indexOf(vehicle),1);vehicle=null}
   roadTreads.length=0;
   const style=carNames.indexOf('星幕 · 长轴');
   if(style!==25)throw Error('Wrong style '+style);
   const c=vehicle=addCar(x,z,0,0x201f32,style,false,false);
   Object.assign(c,{y:contactY(x,z,0),sp:kph/3.6,slip:0,grounded:true});
   Tyres.reset(c);
   const pro=mode==='lock'?2:0;
   while(Tyres.mode!==pro)Tyres.cycle();
   const code=mode==='hand'?'Space':'KeyS';
   CDRoads.update(x,z,4);
   for(let k=0;k<200&&CDRoads.stats().queued;k++)CDRoads.update(x,z,4);
   BasinRain.choose(rain?2:1);setHour(14,true);
   camera.position.set(x,3.2,z);BasinRain.update();
   const wet=rainPower();
   syncUI();drawHUD();
   const hint=$('tripMode').textContent;
   let lock=false,absOn=false,sec=0;
   const types={};
   key(code,true);
   if(!pressed.has(code))throw Error('Key ignored '+code+' '+gate);
   try{
     for(let i=0;i<900&&vehicleSpeed(c)>.065;i++){
       sim+=dt;now+=dt;sec+=dt;
       stepRoadCar(c,dt,true,0);
       absOn||=c.dynamics.abs;lock||=c.dynamics.lock;
       for(const w of c.wheels){
         const s=w.material||w.kind;
         types[s]=(types[s]||0)+1
       }
     }
   }finally{key(code,false)}
   Object.assign(player,{x:c.x,y:c.y,z:c.z,ground:true,fly:false});
   const gap=hypot(c.x-x,c.z-z);
   window.brakeLens={x,z:z-gap*.5,d:gap};
   syncUI();display(dt);display(dt);
   const info={mode,rain,kph,x,z,types,wet,sec:val(sec),gap:val(gap),end:val(vehicleSpeed(c)),hull:c.hull,max:c.hullMax,
     absOn,lock,marks:roadTreads.length,drawn:typeof treadBatch==='undefined'?null:treadBatch?.mesh.count||0,
     depth:roadTreads.length?val(min(...roadTreads.map(q=>q.y))):0,
     ink:val(roadTreads.reduce((n,q)=>n+(q.opacity??1)*q.d*q.w,0)),gl:renderer.getContext().getError(),hint,style};
   return info
 };
 window.brakeCamera=()=>{
    window.brakeLens=null;
    for(let i=0;i<7;i++)display(.05);
    return [rainPower(),$('tripMode').textContent]
 };
 window.brakeCruise=()=>{
    const c=vehicle;
    c.sp=60/3.6;c.brake=0;Tyres.reset(c);
    window.brakeLens=null;
    for(let i=0;i<7;i++)display(.05);
    const tag=$('tripMode'),box=tag.getBoundingClientRect(),pace=$('tripVelocity').getBoundingClientRect();
    return {cruise:tag.textContent,visible:box.width>0&&box.height>0&&box.left>pace.right};
 };
 // Let the unmodified production loop perform one stop at wall-clock
 // speed. This catches dropped-frame time caps and real HUD/input gating.
 window.brakeLive=()=>{
    const c=vehicle,x=-906.78,z=-3060;
    // The preview host has no OS pointer lock. Use the game's supported
    // compatible camera mode, otherwise the HUD releases the keyboard.
    modeCam=0;mouseMode=true;hudPause=false;guard.compatibleLook=true;
    if(!restoreCompatibleLook())throw Error('Compatible controls unavailable');
    window.brakeLens=null;
    roadTreads.length=0;
    Object.assign(c,{x,z,y:0,a:0,sp:100/3.6,slip:0,brake:0,grounded:true});
    Object.assign(player,{x,z,y:0,ground:true,fly:false});
    while(Tyres.mode!==0)Tyres.cycle();
    Tyres.reset(c);BasinRain.choose(1);setHour(14,true);
    CDRoads.update(x,z,4);
    for(let k=0;k<200&&CDRoads.stats().queued;k++)CDRoads.update(x,z,4);
    display(dt);display(dt);
    let wall=performance.now(),first=wall,clock=sim,times=[],absOn=false,lock=false;
    const finish=err=>{
      capturing=true;key('KeyS',false);
      times.sort((a,b)=>a-b);
      window.liveBrakeResult={live:true,err,frames:times.length,wall:val((wall-first)/1000),game:val(sim-clock),
         gap:val(hypot(c.x-x,c.z-z)),speed:val(vehicleSpeed(c)),lock,absOn,hull:c.hull,
         p95:val(times[floor(times.length*.95)]),max:val(times.at(-1)),gl:renderer.getContext().getError()}
    };
    function watch(){
       const next=performance.now();times.push(next-wall);wall=next;
       absOn||=c.dynamics.abs;lock||=c.dynamics.lock;
       if(vehicleSpeed(c)<.07)finish('');
       else if(wall-first>12000)finish('timeout '+[gate,paused,hudPause,pressed.has('KeyS')]);
       else requestAnimationFrame(watch)
    }
    key('KeyS',true);capturing=false;
    requestAnimationFrame(watch);return true
 }
}
let body=unpack(build()).replaceAll('\r','');
if(origin){
 for(const [name,begin,end] of [
    ['dynamics','function surface(c,w,rain,depth,si,co)','function drivePhysics('],
    ['roadkit','const treadColors=','function nearCarBody(']
 ]){
    const s=readFileSync(join(origin,name+'.js'),'utf8').replaceAll('\r','');
    const a=body.indexOf(begin),b=body.indexOf(end,a),p=s.indexOf(begin),q=s.indexOf(end,p);
    assert(a>0&&b>a&&p>0&&q>p,name);
    body=body.slice(0,a)+s.slice(p,q)+body.slice(b)
 }
 body=body.replace('W 加速　S / ↓ 脚刹，停稳倒车　空格 手刹','W / ↑ 加速　S 倒车　空格 手刹')
}
body=body.replace('viewCamera(t);if(Online.arena)',()=>`viewCamera(t);if(window.brakeLens){
 const {x,z,d}=window.brakeLens;
 camera.position.set(x+max(5.6,d*.4),max(7.2,d*.65),z+d*.09);
 camera.lookAt(x,.15,z);camera.fov=52;camera.updateProjectionMatrix();camera.updateMatrixWorld()
}if(Online.arena)`)
  .replace('\n})();</script>',()=> '\n('+study+')();\n})();</script>');
assert(body.includes('camera.position.set(x+max(5.6'));
assert(body.includes('window.brakeRun='));
writeFileSync(file,pack(body));
const lines=[];
const snap=id=>lines.push(':wait 125',':grab '+join(dir,id+'.png'));
for(const [mode,rain,speed,x] of [['abs',0,100,-906.78],['lock',0,100,-906.78],['hand',0,60,-906.78],['abs',1,100,-906.78],['lock',1,100,-906.78],['lock',1,40,-894.22]]){
 lines.push('brakeRun('+JSON.stringify(mode)+','+rain+','+speed+','+x+')');
 const id=(x<-900?'paved':'grass')+'-'+mode+'-'+(rain?'wet':'dry');
 snap(id);
 if(mode==='lock'&&rain&&x<-900){
    lines.push('brakeCamera()');snap(id+'-cab');
    if(!origin){lines.push('brakeCruise()');snap('cruise-hint')}
 }
}
if(!origin){
 lines.push('brakeRun("lock",0,100,565.6,2645)');snap('zizhou-lock');
 lines.push('brakeLive()',':until window.liveBrakeResult','window.liveBrakeResult');snap('live-stop')
}
writeFileSync(steps,lines.join('\n'));
console.log(dir,origin?'before':'after');
const p=spawnSync(process.argv[2],[file,steps,'1500','844',join(dir,'profile')],{encoding:'utf8',windowsHide:true,timeout:125000});
writeFileSync(join(dir,'raw.log'),p.stdout+'\n'+p.stderr);
if(p.error)throw p.error;
const out=p.stdout.trim().split(/\r?\n/);
console.log(out.map(s=>s.slice(0,278)).join('\n'));
assert.equal(p.status,0,p.stderr.slice(-450));
assert.equal(out.at(-1),'Check [[],0]');
const data=out.filter(s=>s.startsWith('{')&&s.includes('"mode"')).map(s=>JSON.parse(s));
if(!origin){
 const cue=JSON.parse(out.find(s=>s.startsWith('{')&&s.includes('"cruise"')));
 assert(cue.visible&&cue.cruise.includes('脚刹'),JSON.stringify(cue));
 const stop=JSON.parse(out.find(s=>s.startsWith('{')&&s.includes('"live":true')));
 assert(!stop.err&&stop.absOn&&!stop.lock&&stop.gl===0&&stop.hull===145&&stop.speed===0&&
   stop.gap>36.2&&stop.gap<38&&stop.game>2.6&&stop.game<3.2,JSON.stringify(stop))
}
assert.equal(data.length,origin?6:7);
for(const m of data){
 assert.equal(m.style,25);assert.equal(m.max,145);
 assert.equal(m.gl,0);assert.equal(m.end,0);assert.equal(m.hull,m.max);
 assert.equal(m.wet,m.rain);assert.equal(m.lock,m.mode!=='abs');assert.equal(m.absOn,m.mode==='abs');
 assert(m.gap>7&&m.gap<67&&m.sec>.9,JSON.stringify(m));
 if(!origin){
   assert.equal(m.drawn,m.marks);assert(m.hint.includes('脚刹'));
   assert.deepEqual(Object.keys(m.types),[m.x===-894.22?'grass':'asphalt']);
   if(m.x>0)assert(m.depth>.056&&m.depth<.1,'Zizhou pavement covered the tyre marks');
   if(m.mode==='abs')assert(m.ink<1);
 }
}
console.log('PASS',data.length,'simulated keys and full WebView2 car stops');
