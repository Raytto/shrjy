// WebView2, real street streaming, traffic, limited parking and untouched
// cars. Position the walker at each survey point; no fixture creates bays.
import {build,pack,unpack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {mkdtempSync,writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const rt=process.env.CWW_JOB_RUNTIME,base=join(rt,'avenue');
mkdirSync(base,{recursive:true});
const dir=mkdtempSync(join(base,'kerb-'));
function probe(){
 capturing=true;soundOn=false;
 function boot(){
   leaveLook(false);resumeUnlocked();guard.touring=true;guard.learn=false;guard.nextIn=1800;
   paused=hudPause=mutedUI=false;setHour(13.2,true);BasinRain.choose(1);adjustBudget(3,'parking survey',true);
   return {range:budget.carRange,active:CDRoads.active}
 }
 function site(name,x,z,X,Z){
   Object.assign(player,{x,z,a:atan2(X-x,z-Z),y:.015,p:-.113,swim:false,ground:true,fly:false,vx:0,vy:0,vz:0});
   for(let i=0;i<70;i++){CDRoads.update(x,z,2);if(!CDRoads.stats().queued)break}
   CDPlaces.update(x,z,2);
   const times=[];
   for(let i=0;i<114;i++){
     const start=performance.now();stepGame(1/60,false);times.push(performance.now()-start)
   }
   syncUI();display(.016);
   const park=[],bad=[];
   for(const c of cars){
     if(!c.sidePark||c.dead||c.lastTaken!=null||c.hull<c.hullMax||c.trip>.08||c.driver||c.passenger)continue;
     const id=c.originBay,d=hypot(c.x-x,c.z-z),co=cos(c.a),si=sin(c.a);
     if(d>265)bad.push([id,'not retired',d]);
     const gate=MetroMap.nearest(c);
     if(gate.d<4.1)bad.push([id,'entrance',gate.d]);
     // The painted pocket is shorter than the swept nose of a car
     // leaving the kerb. Test the actual parked pose, including jitter.
     for(const [ahead,left] of [[4.1,.2],[5.4,.66],[6.4,1.57]]){
       const X=c.x+si*ahead-co*left,Z=c.z-co*ahead-si*left;
       if(obAt(X,.02,Z,1.01,1.91,.13))bad.push([id,'departure',X,Z])
     }
     for(const u of [-.5,0,.5])for(const v of [-.5,0,.5]){
       const X=c.x+co*c.def.w*u+si*c.def.d*v,Z=c.z+si*c.def.w*u-co*c.def.d*v;
       if(CDRoads.onRoad(X,Z,0)||overWater(X,Z)||abs(groundAt(X,Z,.47))>.12)bad.push([id,'surface',X,Z])
     }
     for(const r of park)if(r.id===id||hypot(c.x-r.x,c.z-r.z)<5.2)bad.push([id,'overlap',r.id]);
     park.push({id,x:c.x,z:c.z,a:c.a,style:c.style})
   }
   return {name,park,bad,mean:times.reduce((a,b)=>a+b,0)/times.length,maxStep:Math.max(...times),gl:renderer.getContext().getError()}
 }
 return {boot,site}
}
const html=unpack(build()).replace(/\n\}\)\(\);<\/script>/,m=>'\nwindow.curbProbe=('+probe.toString()+')();'+m);
const file=join(dir,'game.html'),steps=join(dir,'steps.txt'),sequence=['curbProbe.boot()'];
for(const row of [['yulin',-1151.12,-9529.38,-1198.20,-9512.53],['xiaotong',-2103.78,-14001.95,-2054.62,-13992.81],['hongxing',577.45,-12799.09,595.2,-12845.83],['huayang',-1310,3057,-1340,3090],['nanzhan',-860,-6130,-870,-6200],['campus',-245,200,-245,225],['shuangliu',-8459,341,-8432,393]])
 sequence.push('curbProbe.site('+JSON.stringify(row).slice(1,-1)+')',':wait 110',':grab '+join(dir,row[0]+'.png'));
writeFileSync(file,pack(html));writeFileSync(steps,sequence.join('\n')+'\n');console.log(dir);
const result=spawnSync(process.env.SHRJY_ROAD_HOST||join(rt,'host','previewHost.exe'),[file,steps,'1320','750',join(dir,'profile')],
 {encoding:'utf8',windowsHide:true,cwd:dir,timeout:145000,maxBuffer:15000000});
writeFileSync(join(dir,'run.log'),result.stdout+'\n'+result.stderr);
const [init,...rows]=result.stdout.trim().split(/\r?\n/).filter(l=>l.startsWith('{')).map(l=>JSON.parse(l));
writeFileSync(join(dir,'result.json'),JSON.stringify(rows,null,2));
assert.equal(result.status,0,result.stderr.slice(-200));assert.match(result.stdout,/Check \[\[\],0\]/);
assert.ok(init.active);assert.equal(rows.length,7);
for(const q of rows){
 console.log(q.name,q.park.length,'cars',q.mean.toFixed(3),'ms/step',q.bad.slice(0,2));
 assert.equal(q.gl,0);assert.deepEqual(q.bad,[]);
 if(['yulin','xiaotong'].includes(q.name))assert(q.park.length>=5);
 if(q.name==='campus')assert.equal(q.park.length,0)
}
const cars=rows.flatMap(q=>q.park);
// Yulin East regression. The first layout put an EV 4 m before a tree.
// Keep the trunk and use another position in the same block instead.
assert(!cars.some(c=>Math.hypot(c.x+1046.02,c.z+9528.99)<2.5),'blocked exit facing the Yulin tree');
assert(cars.some(c=>c.style===35));console.log('PASS',cars.length,'sampled kerb cars',new Set(cars.map(c=>c.style)).size,'styles')
