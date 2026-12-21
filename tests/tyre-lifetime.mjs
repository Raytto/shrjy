// A second check alongside motorsport.js. Exercise two actual handbrake
// stops, then watch the tread batch in real time with both surfaces in view.
// The fixture and diagnostic counters are only added to the temporary HTML.
import {build,pack,unpack} from '../build.mjs';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

function fixture(){
 capturing=true;soundOn=false;
 const dt=1/60,precision=x=>round(x*1000)/1000;
 window.runTreads=()=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);
   BasinRain.choose(1);setHour(14,true);mutedUI=true;syncUI();
   roadTreads.length=0;
   const pair=[-903.55,-894.22].map((x,i)=>{
     const c=addCar(x,-3060,0,i?0xe15029:0x157fac,24,false,false);
     c.y=0;c.sp=18;Tyres.reset(c);return c
   });
   while(Tyres.mode!==0)Tyres.cycle();
   pressed.add('Space');
   try{
     for(let i=0;i<45;i++){
       sim+=dt;now+=dt;
       for(const c of pair){vehicle=c;stepRoadCar(c,dt,true,0)}
     }
   }finally{pressed.delete('Space');vehicle=null}
   const x=-898.89,z=-3063;
   Object.assign(player,{x,y:0,z:z+14,fly:false,ground:true});
   director={cam:V(x,8.8,z+7.9),tar:V(x,0,z-1.15),fov:54,cinema:true};
   CDRoads.update(x,z,4);
   for(let k=0;k<192&&CDRoads.stats().queued;k++)CDRoads.update(x,z,4);
   if(CDRoads.stats().queued)throw Error('street tiles did not settle');
   const first=roadTreads[0].life-60,last=roadTreads.at(-1).life-60;
   const stats=[];
   const count=color=>roadTreads.reduce((n,o)=>n+(o.color===color),0);
   function sample(){
     const data={age:precision(sim-first),last:precision(sim-last),
        road:count(0x22232a),lawn:count(0xba9158),stored:roadTreads.length,
        drawn:window.drawnTreads,gl:renderer.getContext().getError()};
     stats.push(data)
   }
   display(dt);sample();
   const start=performance.now();
   let prev=start;
   const times=[10,20,30,40,50,59,60,61];
   function tick(){
     try{
       const mark=performance.now();
       const step=clamp((mark-prev)/1000,.00001,.0833);prev=mark;
       sim+=step;now+=step;display(step);
       window.treadAge=sim-first;
       if(window.treadAge>=times[0]){sample();times.shift()}
       if(times.length)requestAnimationFrame(tick);
       else window.treadReport={stats,elapsed:precision((mark-start)*.001)}
     }catch(e){window.treadReport={error:e.stack}}
   }
   requestAnimationFrame(tick);
   return [stats[0],pair.map(c=>[c.x,c.y,c.z,c.hull].map(precision))]
 }
}
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'tyre-live-'));
const file=join(dir,'game.html'),steps=join(dir,'run.txt');
const source=unpack(build())
 .replace(/\bdrawTreads\(\);/,()=>'{const n=treadBatch?.mesh.count||0;drawTreads();window.drawnTreads=(treadBatch?.mesh.count||0)-n}')
 .replace('\n})();</script>',()=> '\n('+fixture+')();\n})();</script>');
assert(source.includes('window.drawnTreads=(treadBatch'));
const lines=['runTreads()'];
for(const n of [1,12,24,36,48,59,61]){
 lines.push(':until window.treadReport||window.treadAge>='+n);
 if(n===1||n===59||n===61)lines.push(':grab '+join(dir,'tread-'+n+'.png'));
}
lines.push('window.treadReport');
writeFileSync(file,pack(source));writeFileSync(steps,lines.join('\n'));
console.log(dir);
const session=spawnSync(process.argv[2],[file,steps,'1152','648',join(dir,'profile')],{encoding:'utf8',windowsHide:true,timeout:176000});
writeFileSync(join(dir,'out.txt'),session.stdout+'\n'+session.stderr);
if(session.error)throw session.error;
const parts=session.stdout.trim().split(/\r?\n/);
assert.equal(session.status,0,session.stderr.slice(-450));assert.equal(parts.at(-1),'Check [[],0]');
const result=JSON.parse(parts.at(-2));
assert.ok(!result.error,result.error);
const {stats,elapsed}=result;
console.log(stats);
assert.equal(stats.length,9);
for(const row of stats){
 assert.equal(row.gl,0);
 if(row.age<60){
   assert.ok(row.road>4&&row.lawn>4&&row.drawn===row.stored);
   assert.equal(row.stored,stats[0].stored);
 }
 if(row.last>=60)assert.equal(row.stored+row.drawn,0);
}
assert.ok(elapsed>60&&stats.at(-1).last>=60);
console.log('PASS',elapsed,'seconds. Real-time road and lawn tread retention, draw and expiry.');
