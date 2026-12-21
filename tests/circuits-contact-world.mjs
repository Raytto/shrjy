// Real WebView2 game build. Only the grid selection and deliberate crash
// setup are injected. Every measured frame goes through simulate().
import {build,pack,unpack} from '../build.mjs';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
function inspect(){
 capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);
 guard.touring=true;guard.nextIn=1020;guard.learn=false;setHour(13,true);BasinRain.choose(1);
 const dt=1/60;
 window.auditRace=id=>{
   GrandPrix.quit(false);
   const q=Circuits.venues.find(q=>q.key===id),up=RouteCup.courses.find(q=>q.id===id);
   if(q)GrandPrix.qaStart(id==='kart'?23:22,q);
   else{
     if(vehicle)handBackRace();
     if(!up.mountain)GrandPrix.perspective(GrandPrix.getCar(2));
     RouteCup.qaStart(up)
   }
   const r=race,c=r.car,p=r.riders[0],b=p.car;
   for(const a of r.riders)if(a!==p&&!a.me){a.finish=0;a.car.cupDone=true}
   for(let i=0;i<183;i++)simulate(dt);
   const base={x:c.x,y:c.y,z:c.z,a:c.a,s:r.me.s,d:r.me.d,progress:r.me.progress};
   const s=sin(c.a),f=cos(c.a),at=d=>({x:base.x+s*d,y:base.y,z:base.z-f*d,a:base.a});
   const vmax=id==='kart'?15:25;
   function launch(){
     Object.assign(c,at(0),{sp:vmax,vx:0,vz:0,spin:0,slip:0,locked:0});Tyres.reset(c);
     p.finish=0;b.cupDone=true;GrandPrix.syncHero(r)
   }
   const result={id,style:c.style,started:r.started};
   launch();
   const n=civilian(base.x,base.z);
   Object.assign(n,at(c.def.d*.5+.47),{wait:8});
   for(let i=0;i<4;i++)simulate(dt);
   result.foot=[n.down,n.vy,n.y-base.y];
   crowd.splice(crowd.indexOf(n),1);
   launch();
   const car=addCar(base.x,base.z,c.a,0xc75521,0,false,false);
   Object.assign(car,at((c.def.d+car.def.d)*.5+.26));
   let best=0,maxStep=0;
   for(let i=0;i<9;i++){
     const x=c.x,z=c.z;
     simulate(dt);best=max(best,hypot(car.vx,car.vz,car.sp));maxStep=max(maxStep,hypot(x-c.x,z-c.z))
   }
   result.traffic=[vmax,c.sp,best,maxStep];cars.splice(cars.indexOf(car),1);
   launch();
   const gap=(c.def.d+b.def.d)*.5+.22;
   Object.assign(p,{finish:null,progress:base.progress+gap,d:base.d,lat:0,speed:0});
   Object.assign(b,at(gap),{sp:0,vx:0,vz:0,slip:0,spin:0,cupDone:false});Tyres.reset(b);
   let slow=vmax,pushed=0,step=0,light=0;
   for(let i=0;i<9;i++){
     const x=c.x,z=c.z;simulate(dt);
     slow=min(slow,c.sp);pushed=max(pushed,hypot(b.vx,b.vz,b.sp,p.speed||0));
     step=max(step,hypot(x-c.x,z-c.z));light=max(light,c.locked);
   }
   result.rival=[vmax,slow,pushed,step,light];
   for(let i=0;i<3;i++)display(.035);
   result.fwd=(b.x-c.x)*s-(b.z-c.z)*f;
   if(q){
     launch();
     const pt=q.at(base.progress),edge=q.width+q.run;
     Object.assign(c,{x:pt.x,y:pt.y+.015,z:pt.z,a:pt.a+HPI,sp:19,slip:0,spin:0,roll:0});
     Tyres.reset(c);GrandPrix.syncHero(r);
     let extent=0,low=19;
     for(let j=0;j<59;j++){
       simulate(dt);
       extent=max(extent,(c.x-pt.x)*cos(pt.a)+(c.z-pt.z)*sin(pt.a));
       low=min(low,c.sp)
     }
     result.rail=[edge,extent,low]
   }
   result.gl=renderer.getContext().getError();return result
 }
}
const root=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'circuits-contact-'));
const html=unpack(build()).replace('return {hud,menu,near,key,park,tick,reset,quit','return {qaStart:start,hud,menu,near,key,park,tick,reset,quit')
.replace('return {index,park,near,menu,key,tick,recover,draw','return {qaStart:start,index,park,near,menu,key,tick,recover,draw')
.replace('\n})();</script>',()=>'\n('+inspect+')();\n})();</script>');
const ids=['kart','gp','up','park'];
const steps=ids.flatMap(id=>['window.auditRace("'+id+'")',':wait 100',':grab '+id+'-contact.png']);
writeFileSync(join(root,'game.html'),pack(html));writeFileSync(join(root,'steps.txt'),steps.join('\n'));
const p=spawnSync(resolve(process.argv[2]),['game.html','steps.txt','1366','768','profile'],{cwd:root,encoding:'utf8',windowsHide:true,timeout:82000});
if(p.error)throw p.error;
writeFileSync(join(root,'report.txt'),p.stdout+'\n'+p.stderr);
console.log(root,p.status,p.stdout);
assert.equal(p.status,0);
const lines=p.stdout.trim().split(/\r?\n/);
assert.equal(lines.at(-1),'Check [[],0]');
const rows=lines.filter(s=>s.startsWith('{')).map(s=>JSON.parse(s));
assert.deepEqual(rows.map(r=>r.id),ids);
for(const v of rows){
 assert.ok(v.started&&!v.gl&&v.fwd>0);
 if(v.rail)assert.ok(v.rail[1]<v.rail[0]&&v.rail[1]>v.rail[0]-4&&v.rail[2]<6,'rail '+v.id);
 assert.ok(v.foot[0]>.5&&v.foot[1]>1);
 assert.ok(v.traffic[1]<v.traffic[0]*.83&&v.traffic[2]>.4&&v.traffic[3]<.59);
 assert.ok(v.rival[1]<v.rival[0]*.87&&v.rival[2]>1&&v.rival[3]<.59&&v.rival[4]>.05)
}
