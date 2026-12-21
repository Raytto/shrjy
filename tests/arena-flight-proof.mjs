// node tests/arena-flight-proof.mjs <previewHost.exe> [width] [height]
// Run the real geometry, camera and controls with a deterministic room clock.
import {strict as assert} from 'node:assert';
import {mkdirSync,mkdtempSync,readFileSync,writeFileSync,statSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {makeFlight,botSites,overPark} from '../hosting/online/arena-flight.mjs';
import {build,pack,unpack} from '../build.mjs';
import {sourceReader} from '../tools/sources.mjs';

function simulateAir(api,plan,css,sites,touch){
 capturing=true;soundOn=false;
 const Arena={active:true,state:{phase:'playing',alive:30,total:30,dead:false}};
 const Online={connected:true,serverNow:plan.route.start,me:{slot:0},bySlot:new Map(),send(m){log.push(m);return true}};
 const log=[],style=document.createElement('style');
 style.textContent=css;document.head.appendChild(style);
 /* LOAD_FLIGHT */
 const keep=viewCamera,orig=api.draw;
 viewCamera=t=>{keep(t);ArenaFlight.camera(t)};
 api.draw=()=>{orig();ArenaFlight.draw()};
 drawHand=()=>{};
 function paint(){
   display(1/60);
   return {gl:renderer.getContext().getError(),x:player.x,y:player.y,z:player.z,a:player.a,
      air:ArenaFlight.airborne,stage:$('pfTitle')?.innerText,button:$('pfJump')?.innerText,
      guide:$('pfDistance')?.innerText,opening:ArenaFlight.choosing}
 }
 const event=m=>ArenaFlight.receive({t:'arena.flight.'+m.type,...m});
 function tick(ms){
   for(let t=0;t<ms;t+=20){
     const s=min(20,ms-t);Online.serverNow+=s;sim+=s/1000;now+=s/1000;
     ArenaFlight.tick(s/1000)
   }
   return log.at(-1)
 }
 function survey(){
   let worst=8,count=0;
   const invalid=[];
   for(const point of sites){
      const {x,z}=point;
      CDRoads.update(x,z,5);CDPlaces.update(x,z,5);
      if(abs(floorAt(x,.13,z))>.12||floorAt(x,320,z,.52)>.25||overWater(x,z)||obAt(x,.075,z,.85,2.71,0))invalid.push(point);
      let exits=0;
      for(let i=0;i<8;i++){
        const p={x,y:.08,z},dx=.29*sin(i*PI/4),dz=-.29*cos(i*PI/4);
        for(let j=0;j<14;j++){
          cross(p,dx,dz);p.y=floorAt(p.x,p.y,p.z);
          if(abs(p.y)>.16||overWater(p.x,p.z))break;
          if(j===13&&hypot(p.x-x,p.z-z)>3.92)exits++
        }
      }
      worst=min(worst,exits);count+=exits
   }
   return {worst,count,invalid}
 }
 const start=()=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);BasinRain.choose(1);setHour(16,true);
   touchUI=touch;touchPinned=touch;mouseMode=!touch;syncUI();
   document.body.classList.add('onStreet');
   const result=survey();
   ArenaFlight.init();
   event({type:'sync',route:plan.route,zone:plan.zones[0],crew:[{slot:0,jump:null,open:0}],self:null});
   tick(4400);return {...paint(),result}
 };
 function chart(){
   $('pfMap').click();
   return paint()
 }
 function mark(){
   const m=$('pfMap'),b=m.getBoundingClientRect();
   m.dispatchEvent(new MouseEvent('click',{clientX:b.left+b.width*.62,clientY:b.top+b.height*.743,bubbles:true}));
   tick(160);
   return paint()
 }
 function jump(){
   $('pfJump').click();
   const request=log.at(-1),t=Online.serverNow;
   event({type:'jump',slot:0,jump:t,open:t+5650,...plan.launch});
   ArenaFlight.key({code:'KeyW'});
   tick(2200);return {...paint(),request}
 }
 function open(){
   ArenaFlight.key({code:'Space'});
   const request=log.at(-1);
   tick(3200);return {...paint(),request}
 }
 function ground(){
   let landed;
   for(let i=0;i<370;i++){
     const m=tick(100);
     if(m?.op==='land'){landed=m;break}
   }
   event({type:'land',slot:0});
   tick(140);return {...paint(),landed,clear:!obAt(player.x,player.y,player.z,.31,1.74,0)}
 }
 function outside(){
   const z=plan.zones.at(-2);
   Online.serverNow=z.end;event({type:'zone',zone:z});
   Arena.state.alive=4;
   setHour(13,true);
   Object.assign(player,{x:z.to.x+29,z:z.to.z,y:floorAt(z.to.x+29,.36,z.to.z),a:-PI/2,p:-.023});
   tick(130);
   return {...paint(),warning:$('pfWarning').textContent,alive:$('pfAlive').textContent}
 }
 function close(){
   ArenaFlight.clear();
   const cleanup=!ArenaFlight.airborne&&!document.body.classList.contains('parkFlight')&&$('parkFlight').hidden;
   return {cleanup,meshes:scene.children.filter(o=>o.layers.mask===128).length,errors:window.faults}
 }
 window.flightTest={start,chart,mark,jump,open,ground,outside,close}
}
const [, ,exe,w='1280',h='720']=process.argv;
const base=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'flight');
mkdirSync(base,{recursive:true});
const dir=mkdtempSync(join(base,'proof-'));
console.log('flight proof',dir);
const source=process.env.SHRJY_FLIGHT_BASE?readFileSync(process.env.SHRJY_FLIGHT_BASE,'utf8'):unpack(build());
const tail='\n})();</script>';
assert.ok(source.includes(tail));
const client=sourceReader(new URL('../src/',import.meta.url)).read('arenaFlight.js');
const css=readFileSync(new URL('../src/arena/flight.css',import.meta.url),'utf8');
const {route,zones}=makeFlight('saffron',1950000000000);
const plan={route,zones,launch:overPark(route,route.start+4560)};
const insert='\n('+simulateAir.toString().replace('/* LOAD_FLIGHT */',()=>client)+')(Online,'+JSON.stringify(plan)+','+JSON.stringify(css)+','+JSON.stringify(botSites)+','+(+w<960)+');\n';
const scenes=['start','chart','mark','jump','open','ground','outside','close'];
const steps=scenes.flatMap(n=>['flightTest.'+n+'()',...n==='close'?[]:[':wait 230',':grab '+n+'.png']]);
writeFileSync(join(dir,'page.html'),pack(source.replace(tail,()=>insert+tail)));
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
const run=spawnSync(resolve(exe),['page.html','steps.txt',w,h,'profile'],{cwd:dir,encoding:'utf8',timeout:170000,windowsHide:true});
try{
 writeFileSync(join(dir,'report.txt'),run.stdout+'\n'+run.stderr);
 console.log(run.stdout.slice(-2600));
 assert.equal(run.status,0,run.error?.message||run.stderr);
 const lines=run.stdout.trim().split(/\r?\n/);
 assert.equal(lines.pop(),'Check [[],0]');
 const [header,...records]=lines.map(line=>JSON.parse(line));
 assert.ok(header[1]);
 const [start,chart,mark,jump,open,ground,outside,close]=records;
 assert.equal(records.length,scenes.length);
 for(const [i,record] of records.slice(0,-1).entries()){
   assert.equal(record?.gl,0,scenes[i]);
   assert.ok(statSync(join(dir,scenes[i]+'.png')).size>12000)
 }
 assert.ok(start.air);assert.ok(start.result.worst>=3);assert.deepEqual(start.result.invalid,[]);
 assert.ok(chart.opening);assert.ok(!mark.opening&&mark.guide.includes('标记'));
 assert.equal(jump.request.op,'jump');assert.equal(open.request.op,'open');
 assert.ok(open.y<jump.y&&jump.y<start.y);
 assert.equal(ground.landed.op,'land');assert.ok(!ground.air&&ground.clear);
 assert.match(outside.warning,/圈外/);assert.equal(outside.alive,'4');
 assert.deepEqual(close,{cleanup:true,meshes:0,errors:[]});
 console.log('PASS',w,h)
}finally{
 await rm(join(dir,'profile'),{recursive:true,force:true,maxRetries:8,retryDelay:120})
}
