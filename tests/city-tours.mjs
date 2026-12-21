// Walk via real W/A/S/D handlers and use the same wheel controls as the
// avenue driving fixture. Only each starting point, weather and camera are set.
// The simulator runs at 60 Hz. The sparse render samples are not FPS figures.
import {build,pack,unpack} from '../build.mjs';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const root=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'density');
mkdirSync(root,{recursive:true});
const dir=mkdtempSync(join(root,'walk-'));
const [host='tools/film/previewHost.exe',kind='all',source]=process.argv.slice(2);
const stock=source?readFileSync(source,'utf8'):unpack(build());
const route=readFileSync(new URL('tianfu-route.js',import.meta.url),'utf8')
  .replace('return {boot,drive,','return {enter,steer,unseat,flush,boot,drive,');
assert.ok(route.includes('return {enter,steer,unseat,flush,boot,drive,'));
const launch=()=>{
  const key=(code,down=true)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
  const pos=p=>[p.x,p.y,p.z].map(v=>Math.round(v*100)/100);
  const r=v=>Math.round(v*100)/100;
  let active=null;
  window.tours={
   init(){
     beginGame(false,0,true);closeSheet(false);leaveLook(false);
     mouseMode=false;guard.touring=true;guard.learn=false;guard.nextIn=null;
     soundOn=false;BasinRain.choose(1);modeCam=0;setHour(13,true);
     adjustBudget(3,'street audit',true);syncUI();
     return {size:[W,H],gate,free:guard.free,phase:guard.phase}
   },
   start([name,x,z,a,steps,h=13,weather=1]){
     tf.unseat();standUp(true);
     BasinRain.choose(weather);setHour(h,true);clearButtons();
     if(x==='car'){
       tf.enter(z,a,h,2,12.2);
     }else{
       tf.flush(x,z,2);
       Object.assign(player,{x,z,y:floorAt(x,.38,z,.23),a,p:-.104,vx:0,vy:0,vz:0,speed:0,ground:true,fly:false,swim:false,stool:null});
       viewCamera(.01)
     }
     display(.017);
     const who=vehicle||player;
     active={name,origin:pos(who),start:sim,steps,h,dir:a,metres:0,shots:[],voices:[],groups:new Map(),
       chunks:[],traffic:{cruise:0,signal:0,cross:0,lead:0},freeze:0,water:0,health:guard.hp,hull:vehicle?.hull??0,peak:0,passes:CityLife.inspect().passes};
     if(!vehicle)key('KeyW');
     return {start:name,position:pos(who),mode:vehicle?'drive':'walk'}
   },
   step(n){
     const q=active;
     let last=vehicle||player,px=last.x,pz=last.z;
     let moving=0,talk=0,near=0,seen=0;
     for(let i=0;i<n;i++){
       // Simulate twelve adjacent controller ticks, refresh eye and HUD at
       // each sample. Weather, streaming and all the NPCs continue running.
       for(let j=0;j<12;j++){
         if(vehicle)q.traffic[tf.cruise(vehicle,q.dir,51).reason]++;
         simulate(1/60)
       }
       const who=vehicle||player;
       const dist=hypot(who.x-px,who.z-pz);
       px=who.x;pz=who.z;q.metres+=dist;moving+=dist;
       if(dist<.08)q.freeze++;
       if(who.swim||vehicle&&carWater(vehicle))q.water++;
       if(i%4===0||i===n-1)display(.2);
       else{viewCamera(.2);daylight();CityLife.paint()}
       const info=CityLife.inspect(),v=info.voice,bubble=$('streetVoice');
       const t=r(sim-q.start);
       q.peak=max(q.peak,info.groups.length);
       if(v&&v.end>sim&&!bubble.hidden&&+bubble.style.opacity>.05){
         talk++;
         if(q.mark!==v){
           q.voices.push({t,at:pos(who),text:v.text,k:v.k,edge:bubble.dataset.edge,actor:v.n.id});
           q.mark=v
         }
       }
       let close=0,visible=0;
       for(const g of info.groups){
         if(g.gone||!g.people.length)continue;
         const d=blip(g,who);if(d>(vehicle?36:21.5))continue;
         close++;
         const inView=projected(g.x,g.y+1,g.z).in;
         let record=q.groups.get(g.key);
         if(!record){record={k:g.kind,at:pos(g),d:r(d),time:t,inView};q.groups.set(g.key,record)}
         record.d=min(record.d,r(d));
         if(inView){visible++;record.inView=true}
       }
       if(visible)seen++;
       if(close)near++;
     }
     const result={t:r(sim-q.start),at:pos(vehicle||player),m:r(moving),talk,near,seen,n};
     q.chunks.push(result);return result
   },
   done(){
     key('KeyW',false);pad.x=pad.y=0;
     const q=active,groups=Array.from(q.groups.values());
     const sum=k=>q.chunks.reduce((s,r)=>s+r[k],0);
     return {result:q.name,start:q.origin,end:pos(vehicle||player),seconds:r(sim-q.start),metres:r(q.metres),
        gate,paused,vehicle:!!vehicle,health:[q.health,guard.hp],loss:r(q.hull-(vehicle?.hull??0)),water:q.water,
        peak:q.peak,traffic:Object.fromEntries(Object.entries(q.traffic).map(([k,v])=>[k,r(v/60)])),
        stall:r(q.freeze*.2),presence:r(sum('near')/sum('n')),inView:r(sum('seen')/sum('n')),
        speaking:r(sum('talk')/sum('n')),encounters:groups.length,visible:groups.filter(g=>g.inView).length,
        lines:q.voices.length,unique:new Set(q.voices.map(v=>v.text)).size,groups,voices:q.voices,
        checks:CityLife.inspect().passes-q.passes,chunks:q.chunks,gl:renderer.getContext().getError()}
   }
  }
};
const walks=[
 ['park',-531,-2589,1.588,155],
 ['riverside',-169,298,1.37,135],
 ['offices',-161.33,192,Math.PI,130],
 ['yulin',-1130.2,-9528.9,-1.5945,150],
 ['alley',-2103.3,-14002.8,2.0747,140],
 ['dongmen',960.7,-12072.6,.4946,135],
 // Keep the quiet section along the protected plaza and a second pass
 // outside its hand-built boardwalk. Both are part of the result.
 ['lakeside',-112,15620,0,120],
 ['shore',168,15913,3.059,130],
 ['wet',-532,-2588,1.59,105,14,2],
 ['evening',-2103.3,-14002.8,2.0747,105,22]
];
const drives=[
 ['renmin','car',-12247,1,175],
 ['huayang','car',3500,1,170],
 ['luhu','car',8683,-1,180]
];
const all=[...walks,...drives];
const list=kind==='all'?all:kind==='walk'?walks:kind==='drive'?drives:all.filter(a=>kind.split(',').includes(a[0]));
assert(list.length);
const file=join(dir,'game.html'),steps=join(dir,'steps.txt');
const end='\n})();</script>';
const page=stock.replace(end,()=>'\n'+route+'\n('+launch.toString()+')();'+end);
assert(page!==stock);
writeFileSync(file,pack(page));
const sequence=['tours.init()'];
for(const r of list){
  sequence.push('tours.start('+JSON.stringify(r)+')');
  for(let i=0;i<r[4];i+=30){
    sequence.push('tours.step('+Math.min(30,r[4]-i)+')');
    if(i===30||r[4]-i<=30)sequence.push(':wait 80',':grab '+r[0]+'-'+i+'.png')
  }
  sequence.push('tours.done()')
}
writeFileSync(steps,sequence.join('\n')+'\n');
console.log(dir,'source',createHash('sha256').update(stock).digest('hex').slice(0,16));
const p=spawnSync(resolve(host),[file,steps,'1152','648',join(dir,'profile')],{cwd:dir,windowsHide:true,encoding:'utf8',maxBuffer:8e6,timeout:540000});
writeFileSync(join(dir,'report.log'),(p.stdout||'')+(p.stderr||''));
if(p.error)throw p.error;
assert.equal(p.status,0,p.stderr);
const rows=p.stdout.trim().split(/\r?\n/);
assert(!rows.some(line=>line.startsWith('ERROR')),rows.find(line=>line.startsWith('ERROR')));
assert.equal(rows.pop(),'Check [[],0]');
const title=JSON.parse(rows.shift());assert(title[1]&&!title[4].length);
const runs=rows.map(line=>JSON.parse(line)).filter(r=>r?.result);
writeFileSync(join(dir,'summary.json'),JSON.stringify(runs,null,1));
for(const r of runs)console.log(r.result,r.seconds,'s',r.metres,'m, still',r.stall,'s, groups',r.encounters,
   'visible',r.visible,'lines',r.lines,'unique',r.unique,'coverage',r.presence,'talk',r.speaking,'damage',r.loss);
assert.equal(runs.length,list.length);
for(const r of runs){
  assert(!r.gate&&!r.paused&&!r.gl,r.result);
  assert.equal(r.vehicle,drives.some(a=>a[0]===r.result));
  assert.ok(Math.abs(r.seconds-list.find(row=>row[0]===r.result)[4]*.2)<.04,r.result);
  assert.ok(r.peak<=12,r.result);
  if(r.vehicle){
    const sum=Object.values(r.traffic).reduce((a,b)=>a+b,0);
    assert.ok(Math.abs(sum-r.seconds)<.04,r.result+' missing driving inputs')
  }
}
console.log('PASS',runs.length,'live segments, 60 Hz simulation, 5 Hz encounter samples');
