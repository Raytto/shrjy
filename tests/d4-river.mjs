// Photograph the west entry and the north bank using the actual game renderer.
// Also exercise collisions, destruction and the interaction points in world metres.
import { build, pack, unpack } from '../build.mjs';
import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

function fieldCheck(){
 capturing=true;modeCam=0;soundOn=false;
 beginGame(false,0,true);closeSheet(false);leaveLook(false);setHour(14,true);skyTime.weather=0;
 for(const id of ['hud','battle','marks','grain','atlasQuick','mapTarget'])if($(id))$(id).hidden=true;
 const d4=houses.find(b=>b.name==='软件园 D4'),X=d4.x,Z=d4.z;
 const locations={
   gym:[X-0.8,1.58,Z-23.41,X-9.38,1.81,Z-23.4,72],
   hall:[X-16.97,1.58,Z-23.61,X-8.46,1.58,Z-23.41,73],
   ramp:[X-35.09,1.65,Z-20.8,X-34.56,2.38,Z+2,63],
   entry:[X-43.18,2.15,Z-8,X-29.5,2.52,Z+1,67],
   across:[X-55,3.14,Z,X-29,4.3,Z,62],
   inside:[X-35.1,2.33,Z-3.3,X-23.5,1.55,Z+1.24,72],
   bank:[-186,16,257,-161,0,291,67],
   river:[-185.4,1.63,301.45,-168.99,1.48,303.6,66],
   east:[-126.64,1.68,284.2,-137.03,1.4,293,64],
   rice:[-125.77,1.58,284.63,-123.69,1.39,289.63,58],
   row:[-146,2.1,284,-124,1.15,290,56],
   cart:[-164.24,1.57,296.48,-162.92,1.39,301.12,54]
 };
 function snap(key,hour){
   setHour(hour,true);
   const [x,y,z,tx,ty,tz,fov]=locations[key],pY=floorAt(x,1,z,.2);
   Interior.prime({x,y:pY+.2,z},7);
   Object.assign(player,{x,y:pY,z,a:atan2(tx-x,z-tz),p:0,fly:false,swim:false,ground:true,stool:null});
   camera.position.set(x,y,z);camera.lookAt(tx,ty,tz);camera.fov=fov;
   camera.updateProjectionMatrix();camera.updateMatrixWorld();
   sim+=.34;shadowDirty=reflectDirty=true;
   for(let i=0;i<3;i++){
     daylight();for(const g of moving)g.mesh.count=0;
     drawGarden();renderTown();shadowsUnder();lampHalos();parkRealDraw(.016);Interior.draw();render()
   }
   return {key,hour,pY}
 }
 function paths(){
   // Check the covered band across the entire span of both ramps.
   // The four load-bearing piers remain collidable; a filled-in front
   // wall, end wall or furniture must not close any of the five spans.
   const obstacles=[],piers=new Set();
   for(let v=-19.75;v<=19.75;v+=.25){
     for(let x=-32.4;x<=-28.6;x+=.2){
       const part=obAt(X+x,1.05,Z+v,.18,1.26,.18);
       if(!part)continue;
       if(part.type==='core'&&Math.min(abs(abs(v)-5.2),abs(abs(v)-15.6))<.8)piers.add(part);
       else obstacles.push([x,v,part.type]);
       break
     }
   }
   const carts=Daylife.food.filter(p=>p.menu!=null).map(p=>{
     const {o,a}=p,si=sin(a),co=cos(a),y=floorAt(p.px,.34,p.pz,.32);
     const hits=[];
     for(let step=-4;step<=4;step++){
       for(const v of [-1.06,1.48,2.25,3.19]){
         const x=o.x+co*step*.33+si*v,z=o.z-si*step*.33+co*v,obj=obAt(x,.112,z,.324,1.75,.4);
         if(obj&&obj!==o)hits.push([step,v,obj.type,obj.x,obj.z])
       }
     }
     Object.assign(player,{x:p.px,y,z:p.pz,a:-a,p:-.05});
     const q=nearestStop();
     const call=p.host&&localLine(p.host,player),other=p.host&&localLine(p.host,player);
     return [p.title,o.x,o.z,liveStop(p),q===p,q?.title,y,hits.length,hits[0],!!call&&!!other&&call!==other&&localLine(p.host,player)===call]
   });
   return {X,Z,piers:piers.size,obstacles,carts}
 }
 window.riverTest={snap,paths};
}
const host=resolve(process.argv[2]||'tools/film/previewHost.exe');
assert(existsSync(host));
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'river-'));
const page=unpack(build()),ix=page.lastIndexOf('})();</script>');
assert(ix>0);
writeFileSync(join(dir,'test.html'),pack(page.slice(0,ix)+'\n('+fieldCheck.toString()+')();\n'+page.slice(ix)));
const views=(process.argv[3]||'entry,ramp,across,inside,hall,river,row,cart,rice,east@19.8').split(',');
const steps=['riverTest.paths()'];
for(const label of views){
 const [k,h]=label.split('@');
 steps.push('riverTest.snap("'+k+'",'+(h||14)+')',':grab '+label+'.png')
}
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
console.log('D4 river proof',dir);
try{
 const r=spawnSync(host,['test.html','steps.txt',process.argv[4]||'960',process.argv[5]||'540','profile'],{cwd:dir,encoding:'utf8',timeout:160000,windowsHide:true});
 writeFileSync(join(dir,'proof.log'),(r.stdout||'')+(r.stderr||''));
 assert.equal(r.status,0,r.error?.message||r.stderr||r.stdout.slice(-820));
 const lines=r.stdout.trim().split(/\r?\n/);
 assert.equal(lines.pop(),'Check [[],0]');
 const rows=lines.map(s=>JSON.parse(s));
 assert(rows.shift()[1]);
 const results=rows.shift();
 writeFileSync(join(dir,'paths.json'),JSON.stringify(results));
 assert.deepEqual(results.obstacles,[], 'The covered entrance should extend beyond the ends of both ramps');
 assert.equal(results.piers,4);
 assert.equal(results.carts.length,10);
 assert.equal(new Set(results.carts.map(([,x,z])=>x+','+z)).size,10);
 assert.equal(new Set(results.carts.map(([title])=>title)).size,5);
 for(const [name,x,z,live,matched,target,h,conflicts,obstacle,greets] of results.carts){
   assert(live&&matched&&Math.abs(h)<.1&&!conflicts&&greets,JSON.stringify({name,x,z,matched,target,h,conflicts,obstacle,greets}))
 }
 assert.deepEqual(rows.map(o=>o.key),views.map(v=>v.split('@')[0]));
 console.log('Rendered',views.length,'views. D4',results.X,results.Z,results.piers,'piers;',results.carts.length,'interactive stalls with clear paths');
}finally{await rm(join(dir,'profile'),{recursive:true,force:true,maxRetries:5})}
