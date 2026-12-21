// Exercise the actual collision, vehicle and rendering loops with the same coordinates as the online room.
import sites from '../hosting/online/motor-stops.mjs';
import {waypoints} from '../hosting/online/workshop-bays.mjs';
import {build,pack,unpack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {mkdtempSync,writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const rt=process.env.CWW_JOB_RUNTIME,base=join(rt,'workshop-front');
mkdirSync(base,{recursive:true});
const dir=mkdtempSync(join(base,'drive-'));
function probe(stations){
 capturing=true;soundOn=false;
 let car=null,selected=null;
 function boot(){
   leaveLook(false);resumeUnlocked();guard.touring=true;guard.learn=false;guard.nextIn=1800;
   paused=hudPause=mutedUI=false;setHour(13.2,true);BasinRain.choose(1);adjustBudget(3,'workshop',true);
   WorkshopFront.configure(stations);
   return {range:budget.carRange,active:CDRoads.active}
 }


 function draw(){
   if(selected)WorkshopFront.draw(selected,player)
 }
 function load(s){
   if(car){car.dead=true;vehicle=null;car=null}
   selected=s;const f=s.front;
   for(let i=0;i<60;i++){CDRoads.update(f.x,f.z,1.7);if(!CDRoads.stats().queued)break}
   CDPlaces.update(f.x,f.z,1.7)
 }
 function view(s,d){
   const f=s.front,h=f.depth*.5+d;
   Object.assign(player,{x:f.x-sin(f.a)*h,y:0,z:f.z+cos(f.a)*h,a:f.a,p:.068,swim:false,ground:true,fly:false,vx:0,vy:0,vz:0});
   modeCam=0
 }
 function inspect(id,d){
   const s=stations.find(q=>q.id===id);load(s);view(s,d);
   for(let i=0;i<168;i++)WorkshopFront.step(1/54,player,null);
   syncUI();display(.016);
   return {id,name:s.name,d,open:WorkshopFront.opening(s),gl:renderer.getContext().getError()}
 }
 function drive(id){
   const s=stations.find(q=>q.id===id),f=s.front;load(s);view(s,4.1);
   for(let i=0;i<35;i++)WorkshopFront.step(1/60,player,null);
   const c=car=addCar(player.x,player.z,f.a,0x1a91ce,0,false,false);
   c.y=0;c.sp=6.7;enterRoadVehicle(c,true,true,false);
   const h=c.hull;let dt=1/60,d0=hypot(c.x-f.x,c.z-f.z),d=d0;
   syncUI();display(.016);
   for(let i=0;i<156;i++){
     WorkshopFront.step(dt,c,c);stepRoadCar(c,dt,true,0);
     d=hypot(c.x-f.x,c.z-f.z);
     if(d<.36)break
   }
   const speed=c.sp;c.sp=c.slip=0;
   for(let i=0;i<32;i++)WorkshopFront.step(dt,c,c);
   const entered=WorkshopFront.arrived(c)?.id,repeat=WorkshopFront.arrived(c)?.id;
   view(s,8.6);vehicle=null;syncUI();display(.016);
   return {id,name:s.name,d0,d,entered,repeat,speed,damage:h-c.hull,x:c.x,z:c.z,open:WorkshopFront.opening(s),gl:renderer.getContext().getError()}
 }
 function survey(){
   WorkshopFront.configure([]);
   const result=[],nearby=[];
   for(const s of stations){
      load(s);view(s,7);
      if(s.id===0)region(s.front.x,s.front.z,8,o=>{if(o.type==='hedge'||o.type==='shrub'||o.type==='tree')nearby.push([o.type,o.x,o.z,o.w,o.d,o.ow,o.od,o.h])});
      const f=s.front,b=[],a=[],probe=(x,z,r)=>{
        const q=obAt(x,0,z,r,1.69,.21);
        if(!q)return '';
        return [q.type,q.tag,q.kind,q.cityProp,q.roadFace,q===terrainSolid?'terrain':null,q.x?.toFixed(2),q.z?.toFixed(2)].filter(Boolean).join('/')||'unknown'
      };
      for(const p of s.wp)for(const t of [-1.16,0,1.16]){
        const obj=probe(p.x+sin(p.a)*t,p.z-cos(p.a)*t,1.04);
        if(obj&&!a.includes(obj))a.push(obj)
      }
      for(let x=-3.65;x<3.72;x+=.86)for(let z=-f.depth*.5+.48;z<f.depth*.5;z+=.81){
         const obj=probe(f.x+x*cos(f.a)-z*sin(f.a),f.z+x*sin(f.a)+z*cos(f.a),.45);
         if(obj&&!b.includes(obj))b.push(obj)
      }
      if(a.length||b.length){
         const choices=[];
         for(const dir of [1,-1])for(let i=0;i<=30;i+=.5){
           const o=i*dir,X=sin(s.a)*o,Z=-cos(s.a)*o;
           let fail=false;
           for(let x=-4.12;x<4.20&&!fail;x+=.69)for(let z=-f.depth*.5;z<f.depth*.5;z+=.76){
             if(probe(f.x+x*cos(f.a)-z*sin(f.a)+X,f.z+x*sin(f.a)+z*cos(f.a)+Z,.61)){fail=true;break}
           }
           if(!fail)for(const p of s.wp)for(const t of [-1.26,0,1.26]){
             if(probe(p.x+sin(p.a)*t+X,p.z-cos(p.a)*t+Z,1.155)){fail=true;break}
           }
           if(!fail){choices.push(o);break}
         }
         result.push({id:s.id,a,b,choices})
      }
   }
   WorkshopFront.configure(stations);
   return {survey:result,nearby}
 }
 function retired(){
   const s=stations.find(q=>q.id===0);
   load(s);const a=3.142+PI*.5,q={x:-181.51,y:0,z:166.8,a,depth:8.42};
   view({front:q},10.6);
   if(!Number.isFinite(player.x+player.z))throw Error('D4 camera position');
   let reserved=0,hits=0;
   for(let x=-186;x< -173;x+=.5)for(let z=161;z<172;z+=.5){
     if(WorkshopFront.reserve(x,z))reserved++;
     if(WorkshopFront.hit(x,0,z,.4,1.75,.37))hits++
   }
   syncUI();display(.016);
   return {id:'retired D4',reserved,hits}
 }
 return {boot,draw,inspect,drive,survey,retired}
}
const stations=sites.filter(s=>s.front).map(s=>({...s,wp:waypoints(s)}));
const html=unpack(build()).replace('SideParking.draw();','SideParking.draw();window.frontProbe?.draw();').replace(/\n\}\)\(\);<\/script>/,m=>'\nwindow.frontProbe=('+probe.toString()+')('+JSON.stringify(stations)+');'+m);
const file=join(dir,'game.html'),steps=join(dir,'steps.txt'),sequence=['frontProbe.boot()','frontProbe.survey()'];
for(const [name,cmd] of [
  ['closed','inspect(17,14.3)'],['open','inspect(17,8.8)'],['south','drive(17)'],
  ['bank','inspect(0,13.4)'],['campus','drive(0)'],['wash','drive('+stations.find(s=>s.kind==='wash').id+')'],
  ['retired','retired()']
])sequence.push('frontProbe.'+cmd,':wait 110',':grab '+join(dir,name+'.png'));
writeFileSync(file,pack(html));writeFileSync(steps,sequence.join('\n')+'\n');console.log(dir);
const result=spawnSync(process.env.SHRJY_ROAD_HOST||join(rt,'host','previewHost.exe'),[file,steps,'1320','750',join(dir,'profile')],
 {encoding:'utf8',windowsHide:true,cwd:dir,timeout:56000,maxBuffer:15000000});
writeFileSync(join(dir,'run.log'),result.stdout+'\n'+result.stderr);
const [init,...rows]=result.stdout.trim().split(/\r?\n/).filter(l=>l.startsWith('{')).map(l=>JSON.parse(l));
writeFileSync(join(dir,'result.json'),JSON.stringify(rows,null,2));
assert.equal(result.status,0,result.stderr.slice(-200));assert.match(result.stdout,/Check \[\[\],0\]/);

assert.ok(init.active);
console.log(JSON.stringify(rows).slice(0,2100));
assert.equal(rows.length,8);
assert.equal(rows[1].open,0);assert.equal(rows[2].open,1);
assert.equal(rows[4].id,0);
assert.deepEqual(rows[7],{id:'retired D4',reserved:0,hits:0});
for(const q of [rows[3],rows[5],rows[6]]){
 assert(q.gl===0&&q.entered===q.id&&q.repeat===undefined&&q.d<1&&q.damage===0,JSON.stringify(q))
}
assert.equal(rows[0].survey.filter(s=>s.a.length).length,0);
console.log('PASS: shops, wash, garage collision, all approach lanes');
