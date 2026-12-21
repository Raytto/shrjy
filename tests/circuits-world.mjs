// Private WebView2 build. Game meshes, district arrivals, floor, obstacles,
// visuals and LOD are production. The fixed camera only lives in the test.
import {build,pack,unpack} from '../build.mjs';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
function inspect(){
 capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);
 guard.touring=true;guard.nextIn=1020;guard.learn=false;setHour(13,true);BasinRain.choose(1);
 const result=[],park=p=>p.x>=-245&&p.x<=-130&&p.z>=270&&p.z<=415,
   oldGP=p=>p.x>=-1177&&p.x<=-63&&p.z>=1620&&p.z<=2886;
 // Only the new independent club returns to the river. Keep checking
 // for stale eastern grid objects and the former GP site in full.
 const oldRails=parts.filter(p=>oldGP(p)&&(p.raceRail||['gp','kart','legou','paddock'].includes(p.via))||
   park(p)&&(p.via==='gp'||p.via==='kart'||p.raceRail&&p.via!=='legou'&&p.via!=='paddock'));
 const oldCars=cars.filter(c=>c.circuitPit&&(oldGP(c)||park(c)&&c.circuitPit!=='legou'));
 const oldPins=districts.filter(d=>['kart','gp','legou'].includes(d.venue)&&(oldGP(d)||park(d)&&d.venue!=='legou'));
 window.auditCircuit=()=>{
   for(const q of Circuits.venues){
     const bad=[],missing=[],solids=[],counts={};
     let samples=0,off=0;
     for(let s=0;s<q.length;s+=1.53){
       const p=q.at(s);
       for(const side of [-1,0,1]){
         const d=(q.width-.85)*side,x=p.x+d*cos(p.a),z=p.z+d*sin(p.a);
         const floor=floorAt(x,p.y+.15,z,.1),wheel=contactY(x,z,p.y);
         const o=obAt(x,p.y+.16,z,.31,1.91,.048);
         const diff=max(abs(floor-p.y),abs(wheel-p.y));
         samples++;off=max(off,diff);
         if(diff>.18||!Number.isFinite(diff))bad.push([s,side,p.y,floor,wheel]);
         if(o&&!o.dead&&!o.deck){
           solids.push([s,side,x,z,o.type,o.via,o.x,o.y,o.z]);
           counts[o.type]=(counts[o.type]||0)+1
         }
         const f=Circuits.surface(x,p.y,z);
         if(!f)missing.push([s,side])
       }
     }
     result.push({key:q.key,length:q.length,cars:cars.filter(c=>c.circuitPit===q.key).length,
       rails:parts.filter(o=>o.raceRail&&o.via===q.key).length,samples,off,
       bad:bad.length,holes:missing.length,solids:solids.length,counts,
       sample:[bad.slice(0,3),missing.slice(0,3),solids.slice(0,5)]})
   }
   const q=Circuits.legou,access=[],[x]=q.entry;
   for(let z=q.shore;z<=345;z+=.5)for(const side of [-3,0,3]){
     const X=x+side,y=deckBrowser(X,z,1),floor=floorAt(X,y+.15,z,.1),wheel=contactY(X,z,y);
     const o=obAt(X,y+.16,z,.31,1.91,.048);
     if(!(y>0&&abs(y-wheel)<=.18&&abs(y-floor)<=.18)||o&&!o.dead&&!o.deck||Circuits.near({x:X,y,z})!==q)
       access.push([X,z,y,floor,wheel,o?.type])
   }
   const parkAssets=[parts.filter(p=>park(p)&&p.raceRail&&p.via==='legou').length,
     cars.filter(c=>park(c)&&c.circuitPit==='legou').length,districts.filter(d=>park(d)&&d.venue==='legou').length];
   return {result,old:[oldRails.length,oldCars.length,oldPins.length],parkAssets,access:access.slice(0,6)}
 };
 window.previewCircuit=name=>{
   mutedUI=false;syncUI();
   const q=Circuits[name];
   previewDistrict(q.pin);
   for(let i=0;i<5;i++)display(.045);
   return {preview:name,valid:viewer?.index===q.pin&&gate==='photo'&&$('postName').innerText===q.name,
     invite:$('cupInvite').getClientRects().length,camera:viewer?.pos,gl:renderer.getContext().getError()}
 };
 window.showCircuit=(name,preset)=>{
   const q=Circuits[name],big=q===Circuits.gp;
   if(!preset){
     warpDistrict(q.pin);
     for(let i=0;i<14;i++){simulate(1/60);display(1/60)}
   }
   const shots=big?[
     [9,6.4,-30,-3,3.6,16,47],[22,27,96,-10,4,-40,49],[-254,699,-7,-18,0,35,63]
   ]:q===Circuits.legou?[
     [-17,3.1,-4.3,8,1.6,1,49],[-10,10,-26,-10,1.6,3,52],[-67,55,-62,5,2,24,55]
   ]:[
     [4.3,3.1,-17,-1,1.6,8,49],[22,14,53,0,1.6,-8,44],[112,224,-214,-115,0,-15,43]
   ];
   const [x,y,z,X,Y,Z,fov]=shots[preset];
   const original=viewCamera;
   mutedUI=true;syncUI();
   viewCamera=()=>{
     camera.position.set(q.ox+x,q.level+y,q.oz+z);camera.lookAt(q.ox+X,q.level+Y,q.oz+Z);
     camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld()
   };
   try{for(let n=0;n<4;n++)display(.06)}finally{viewCamera=original}
   return {name,preset,arrival:[player.x,player.y,player.z],near:Circuits.near()?.key,gl:renderer.getContext().getError()}
 }
}
const root=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'circuits-scene-'));
const html=unpack(build()).replace('\n})();</script>',()=>'\n('+inspect+')();\n})();</script>');
const page=join(root,'game.html'),script=join(root,'steps.txt');
const steps=['window.auditCircuit()'],venues=['kart','gp','legou'],presets=3;
for(const id of venues)for(let i=0;i<presets;i++)steps.push('window.showCircuit("'+id+'",'+i+')',':wait 100',':grab '+id+'-'+i+'.png');
for(const id of venues)steps.push('window.previewCircuit("'+id+'")',':wait 130',':grab '+id+'-preview.png');
writeFileSync(page,pack(html));writeFileSync(script,steps.join('\n'));
const p=spawnSync(resolve(process.argv[2]),['game.html','steps.txt','1366','768','profile'],{cwd:root,encoding:'utf8',windowsHide:true,timeout:110000});
if(p.error)throw p.error;
writeFileSync(join(root,'report.txt'),p.stdout+'\n'+p.stderr);
console.log(root,p.status,p.stdout);
assert.equal(p.status,0);
const lines=p.stdout.trim().split(/\r?\n/);
assert.equal(lines.at(-1),'Check [[],0]');
const [audit,...shots]=lines.filter(s=>s.startsWith('{')).map(s=>JSON.parse(s));
assert.deepEqual(audit.old,[0,0,0]);
assert.deepEqual(audit.result.map(p=>p.key),venues);
assert.deepEqual(audit.parkAssets,[audit.result.find(p=>p.key==='legou').rails,5,1]);
assert.deepEqual(audit.access,[]);
const previews=shots.splice(presets*venues.length);
assert.deepEqual(previews.map(p=>p.preview),venues);
for(const p of previews)assert.ok(p.valid&&!p.gl&&!p.invite);
assert.equal(shots.length,presets*venues.length);
for(const v of shots)assert.ok(v.gl===0&&v.near===v.name);
for(const row of audit.result){
 assert.equal(row.samples,3*Math.ceil(row.length/1.53));
 assert.ok(row.samples>(row.key==='legou'?650:2400)&&row.rails>250&&row.cars===(row.key==='gp'?19:5));
 assert.equal(row.bad+row.holes+row.solids,0)
}
