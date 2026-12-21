// Exercise the built game's own navigation, E interaction, input handlers,
// character rig and renderer in an isolated WebView profile.
import {build,pack,unpack} from '../build.mjs';
import {strict as assert} from 'node:assert';
import {mkdirSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';

function testGym(){
 capturing=true;soundOn=false;
 let site,station,n=0,joy,phase;
 const balance=()=>[Mahjong.money(guard),Online.solo?.cash??null,guard.teaChips??null];
 const key=(code,down,repeat=false)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{bubbles:true,cancelable:true,repeat,code}));
 const hit=code=>{key(code,true);key(code,false)};
 const frames=count=>{for(let i=0;i<count;i++)simulate(1/60)};
 const local=()=>{
   const x=player.x-site.x,z=player.z-site.z;
   return [x*site.c+z*site.s,z*site.c-x*site.s,player.y].map(k=>+k.toFixed(3))
 };
 function prepare(){
   let cur=null;
   const lock=a=>{cur=a;document.dispatchEvent(new Event('pointerlockchange'))};
   Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>cur});
   document.exitPointerLock=()=>lock(null);canvas.requestPointerLock=()=>lock(canvas);
   beginGame(false,0,true);closeSheet(false);leaveLook(false);
   guard.touring=true;guard.nextIn=null;guard.learn=false;guard.tipLeft=0;
   followBack=true;restorePerspective(null);mouseMode=false;touchPinned=touchUI=false;
   BasinRain.choose(1);budget.resolution=1;adjustBudget(6,'mall drills',true);
   setHour(12.75,true);AtlasPlaces.sync();syncUI();
   const pins=AtlasPlaces.all.filter(p=>['gym','dance'].includes(p.kind));
   return {tag:'init',pins:pins.map(p=>[p.d.name,p.d.id,p.kind,AtlasPlaces.live(p)]),
     city:CityGym.sites().map(v=>[v.zone,v.name,v.key,v.live(),v.stations.length]),
     version:$('gameVersion').textContent,gl:renderer.getContext().getError()}
 }
 function paint(tag){
   syncUI();
   for(let j=0;j<4;j++)display(.021);
   const q=Leisure.current();
   return {tag,local:local(),eye:camera.position.toArray(),ground:player.ground,gate,paused,hudPause,freeCursor,modeCam,handFire,aiming,
     station:nearestStop()?.machine,here:q?.p.machine,detail:$('leisureValue').textContent,title:$('leisureName').textContent,
     shown:!$('leisureCard').hidden,held:q?.keys.size,done:q?.done,speed:q?.speed,stroke:q?.stroke,force:q?.force,age:q?.age,
     hint:q&&Leisure.hint(q),touch:touchUI,pad:padActive,action:$('fireTouch').dataset.fit,
     host:!!CityGym.speaker(),talk:$('speech').hidden?'':$('speech').textContent,
     blocked:!!obAt(player.x,player.y,player.z,.308,1.76,.294),wallet:balance(),fitness:guard.fitness,
     orbit:q?.orbit,gl:renderer.getContext().getError(),draws:renderer.info.render.calls}
 }
 function atlas(english){
   guard.tripCD=0;window.parkLanguage.set(english);
   openAtlas(1850);
   const click=selector=>document.querySelector(selector)?.click();
   const visible=()=>Array.from(document.querySelectorAll('#siteRows [data-site]:not([hidden])'),
     b=>Number(b.dataset.site)).filter(id=>id>=1850&&id<=1862).sort();
   click('#atlasTabs [data-filter="5"]');
   const play=visible();
   click('#mapKinds [data-kind="dance"]');
   const dance=visible();
   click('#mapKinds [data-kind="gym"]');
   const gym=visible();
   click('#siteRows [data-site="1850"]');
   return {tag:english?'map-en':'map-cn',play,dance,gym,title:$('placeTitle').textContent,
     hint:$('siteHint').textContent,canTravel:!$('travelBtn').disabled,
     buttons:Array.from(document.querySelectorAll('#mapKinds [data-kind="gym"],#mapKinds [data-kind="dance"]'),b=>b.textContent),
     gl:renderer.getContext().getError()}
 }
 function arrive(i){
   guard.tripCD=0;site=CityGym.sites()[i];director=null;mutedUI=false;
   if(gate==='map')$('travelBtn').click();else warpDistrict(1850+i);
   let tries=0;
   do{CDRoads.update(player.x,player.z,player.y);tries++}while(CDRoads.stats().queued&&tries<150);
   CDPlaces.update(player.x,player.z,player.y);walkingView.reset();frames(4);
   for(let j=0;j<16;j++)viewCamera(.05);
   return paint('entrance-'+i)
 }
 function walk(){
   const legs=[];
   function move(u,v){
     const [x,z]=site.point(u,v);
     player.a=Math.atan2(x-player.x,player.z-z);
     const limit=Math.ceil(Math.hypot(x-player.x,z-player.z)/.017)+60;
     key('KeyW',true);
     let f=0;
     while(Math.hypot(x-player.x,z-player.z)>.13&&f++<limit)frames(1);
     key('KeyW',false);frames(10);
     legs.push({x:u,z:v,f,to:local(),dist:Math.hypot(x-player.x,z-player.z)})
   }
   move(0,-2.19);move(-3.439,-2.19);
   player.a=site.angle;player.p=-.155;frames(4);walkingView.reset();
   for(let j=0;j<15;j++)viewCamera(.04);
   return Object.assign(paint('walk'),{legs})
 }
 function pad(id=-1){
   if(!joy){
     joy={connected:true,index:0,mapping:'standard',axes:[0,0,0,0],
       buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
     Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[joy]});
     Object.defineProperty(document,'hasFocus',{configurable:true,value:()=>true});
     Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});
     Controller.poll(1/60)
   }
   joy.buttons.forEach((b,i)=>{b.pressed=id===i;b.value=Number(b.pressed)});
   Controller.poll(1/60)
 }
 function interact(source){
   if(source==='touch')$('mobTalk').click();
   else if(source==='controller'){pad();pad(15);pad()}
   else hit('KeyE')
 }
 function tap(source,cancel=false){
   if(source==='mouse'){
     for(const t of ['mousedown','mouseup'])canvas.dispatchEvent(new MouseEvent(t,{button:0,buttons:t==='mousedown'?1:0,clientX:W/2,clientY:H/2,cancelable:true,bubbles:true}))
   }else if(source==='touch'){
     const pointerId=++n;
     for(const t of ['pointerdown',cancel?'pointercancel':'pointerup'])$('fireTouch').dispatchEvent(
       new PointerEvent(t,{pointerType:'touch',pointerId,isPrimary:true,bubbles:true,cancelable:true,button:0}))
   }else if(source==='controller'){pad(7);pad()}
   else hit('Space')
 }
 function start(machine,source){
   if(player.stool)standUp(true);
   touchUI=touchPinned=source==='touch';mouseMode=false;
   if(source==='touch'){
     window.parkLanguage.set(true);
     // Standard controller disconnect opens the ordinary pause menu.
     if(gate==='pause'){
       const resume=document.querySelector('#sheet.pause #playNow[data-go="resume"]');
       if(!resume||!resume.getClientRects().length)throw Error('Missing visible Resume button');
       resume.click()
     }
   }
   station=site.stations.find(p=>p.machine===machine);
   if(machine!=='run'){
     const [x,z]=site.point(station.u,station.v+1.973);
     Object.assign(player,{x,z,y:site.ground+.02,vx:0,vy:0,vz:0,a:site.angle,p:-.18,speed:0,ground:true});
     walkingView.reset();frames(4)
   }
   if(source==='mouse')playMouse(true);
   syncUI();display(.03);
   const found=nearestStop(),before=local(),wallet=balance(),fitness=guard.fitness||0;
   const scene={machine,source,found:found?.machine,kind:found?.kind,fitness,before,wallet};
   phase=scene;
   interact(source);frames(2);display(.03);
   if(player.stool?.p!==station)return Object.assign(paint(machine),{entry:scene});
   if(machine==='run'){
     key('Space',true);
     for(let j=0;j<6;j++){frames(6);key('Space',true,true)}
     key('Space',false);
     scene.hold=player.stool?.speed
   }
   if(source==='touch'){tap(source,true);frames(12)}
   let rounds=machine==='run'?9:machine==='squat'?7:4;
   for(let j=0;j<rounds&&player.stool?.p===station;j++){
     tap(source);frames(11)
   }
   return Object.assign(paint(machine),{entry:scene})
 }
 function finish(){
   let q=Leisure.current(),i=0;
   const {source,machine}=phase;
   while(q&&q.p===station&&!q.done&&i++<54){
     tap(source);frames(12);q=Leisure.current()
   }
   const result={machine,source,taps:i,done:q?.done,paid:q?.paid,health:(guard.fitness||0)-phase.fitness,
     cashSame:balance().every((v,i)=>v===phase.wallet[i]),count:q?.keys.size};
   if(player.stool)interact(source);
   frames(3);
   result.distance=Math.hypot(...local().slice(0,2).map((x,i)=>x-phase.before[i]));
   const out=Object.assign(paint('exit-'+machine),{result});
   if(source==='mouse'){leaveLook(false);mouseMode=false}
   if(source==='controller'){
     delete navigator.getGamepads;delete document.hasFocus;delete document.hidden;
     Controller.poll(1/60)
   }
   return out
 }
 function collapse(){
   window.parkLanguage.set(false);touchPinned=touchUI=false;
   const p=site.stations[0],b=CDPlaces.frontages.get(site.key).lots[0];
   const [x,z]=site.point(p.u,p.v+1.845),before=b.falling;
   Object.assign(player,{x,z,a:p.a,y:site.ground+.02,speed:0,ground:true});
   hit('KeyE');const seated=player.stool?.p===p;
   let live,enabled,inside,quit;
   try{
     b.falling=true;
     live=site.live();enabled=AtlasPlaces.live(AtlasPlaces.get(1850));
     inside=!!CityGym.speaker();resting(0,0,1/60);quit=!player.stool
   }finally{b.falling=before}
   const restored=site.live()&&AtlasPlaces.live(AtlasPlaces.get(1850))&&CityGym.near()===p;
   return {tag:'damage',seated,live,enabled,inside,quit,restored,gl:renderer.getContext().getError()}
 }
 window.gymQA={prepare,exitAtlas,atlas,arrive,walk,start,finish,collapse}
}

const root=process.env.CWW_JOB_RUNTIME||tmpdir(),base=join(root,'gym');
const host=resolve(process.argv[2]&&!process.argv[2].startsWith('--')?process.argv[2]:join(root,'host','previewHost.exe'));
mkdirSync(base,{recursive:true});
const dir=mkdtempSync(join(base,'play-'));console.log(dir);
const frozen=process.argv.find(f=>f.startsWith('--html='))?.slice(7);
const html=frozen?readFileSync(resolve(frozen),'utf8'):build();
const sha=createHash('sha256').update(html).digest('hex');
const raw=unpack(html),end=raw.lastIndexOf('})();</script>');
assert(end>0);
const subject=raw.slice(0,end)+'('+testGym+')();\n'+raw.slice(end);
new Function([...subject.matchAll(/<script>([\s\S]*?)<\/script>/gi)].at(-1)[1]);
writeFileSync(join(dir,'test.html'),pack(subject));
const run=(fn,...args)=>steps.push('gymQA.'+fn+'(...'+JSON.stringify(args)+')');
const shot=tag=>steps.push(':wait 150',':grab '+tag+'.png');
const steps=[];run('prepare');
for(const i of [1,2,3])run('arrive',i);
run('atlas',true);steps.push(':wait 125','gymQA.exitAtlas(false)');run('atlas',false);shot('map');run('arrive',0);
shot('entrance');steps.push(':wait 2110');run('walk');shot('inside');
const actions=[['run','keyboard'],['curl','mouse'],['press','controller'],['squat','touch']];
for(const [machine,source] of actions){
 if(source==='touch')steps.push(':viewport 844 390',':wait 220');
 run('start',machine,source);shot(machine);run('finish')
}
run('collapse');
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
console.log('Source',sha);
if(process.argv.includes('--dry'))process.exit(0);
const p=spawnSync(host,['test.html','steps.txt','1440','810','profile'],
 {cwd:dir,encoding:'utf8',windowsHide:true,timeout:133000,maxBuffer:4000000});
const out=(p.stdout||'')+'\n'+(p.stderr||'');
writeFileSync(join(dir,'host.log'),out);
const lines=out.trim().split(/\r?\n/),data=lines.filter(x=>x.startsWith('{')).map(JSON.parse);
writeFileSync(join(dir,'report.json'),JSON.stringify({sha,frozen:!!frozen,data},null,1));
for(const f of data)console.log(f.tag,f.here||'',f.detail||'',f.result||f.legs||f.talk||'');
assert.equal(p.status,0,p.error?.message||out.slice(-640));
assert.equal(lines.at(-1),'Check [[],0]');
assert.deepEqual(lines.filter(x=>x.includes('ERROR')).slice(0,3),[]);
const by=Object.fromEntries(data.map(f=>[f.tag,f]));
assert.deepEqual(data.map(f=>f.gl),Array(data.length).fill(0));
assert.equal(by.init.city.length,4);
assert.deepEqual(by.init.pins.map(p=>p[1]),[1850,1851,1852,1853,1860]);
assert(by.init.pins.every(p=>p[3]));
for(const tag of ['map-cn','map-en']){
 const f=by[tag];
 assert.deepEqual(f.gym,[1850,1851,1852,1853]);assert.deepEqual(f.dance,[1860]);
 assert.deepEqual(f.play,[...f.gym,...f.dance]);assert(f.canTravel)
}
assert.match(by['map-cn'].title,/跃动健身房/);assert.match(by['map-en'].title,/Pulse Gym/);
for(let i=0;i<4;i++){
 const frame=by['entrance-'+i],p=frame.local;
 assert(Math.hypot(p[0],p[1]-3.1)<.15&&p[2]<.3,JSON.stringify(frame));
 assert(!frame.blocked);assert(frame.host);assert.equal(frame.talk,'游泳健身了解一下')
}
assert(by.walk.legs.every(q=>q.dist<.36));assert.equal(by.walk.station,'run');
for(const [m,s] of actions){
 const frame=by[m],last=by['exit-'+m],end=last.result;
 assert.equal(frame.entry.found,m);assert.equal(frame.here,m);
 assert(frame.shown);assert.equal(frame.held,0);assert(!frame.handFire&&!frame.aiming);
 assert(Number.isFinite(frame.entry.wallet[0]));
 assert.equal(end.source,s);assert(end.done===1&&end.health===1&&end.cashSame&&end.paid===0);
 assert(end.distance<.33&&!last.shown&&!last.here);assert.equal(end.count,0);
 assert(readFileSync(join(dir,m+'.png')).length>12000)
}
assert(by.run.entry.hold<2.75&&by.run.speed>10);
assert(by.press.pad&&by.press.hint.includes('RT'));
assert(by.squat.touch&&by.squat.action==='Lift');
assert(!by.squat.freeCursor&&!by.squat.paused&&!by.squat.gate,'touch remained in cursor mode');
assert(Math.abs(by.squat.orbit.a)<.5,'squat camera behind an upright');
assert.deepEqual(by.damage,{tag:'damage',seated:true,live:false,enabled:false,inside:false,quit:true,restored:true,gl:0});
console.log('PASS four gyms, lobby walk, controls, complete sets, exit and disable/restore.');
