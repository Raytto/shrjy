// Local, packaged game. Check the actual atlas, pedestrian entries,
// road-level approaches and night lighting with the WebView2 test host.
import {build,pack,unpack} from '../build.mjs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdtempSync,writeFileSync,mkdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const files=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'rubble');
mkdirSync(files,{recursive:true});
const dir=mkdtempSync(join(files,'avenue-'));
console.log(dir);
function exercise(){
 capturing=true;soundOn=false;
 const spots=CDPlaces.marks.filter(m=>m.avenue);
 window.startTour=()=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);BasinRain.choose(1);mutedUI=true;syncUI();
   return {...CDPlaces.stats(),id:spots.map(p=>p.id)}
 };
 function look(x,z,y,X,Z,Y,fov,time){
   CDRoads.update(x,z,4);CDPlaces.update(x,z,y);
   Object.assign(player,{x,y:y-1.64,z,a:atan2(X-x,z-Z),fly:true,ground:false});
   setHour(time,true);
   director={cam:V(x,y,z),tar:V(X,Y,Z),fov,cinema:true};
   try{display(1/60)}finally{director=null}
   let draw=CDPlaces.stats(),gl=renderer.getContext().getError();
   return {gl,shown:draw.visible,faces:draw.triangles,draw:renderer.info.render.calls,tri:renderer.info.render.triangles}
 }
 window.stopover=(n,time)=>{
   const spot=spots[n-10],{a:x,b:z,feet:y,yaw,shot,id}=spot;
   CDRoads.update(x,z,4);
   const walkable=!obAt(x,y,z,.66,2.12)&&abs(floorAt(x,y,z)-y)<.16;
   const outside=!CDRoads.onRoad(x,z)&&!CDRoads.water(x,z)&&CDTerrain.plain(x,z);
   const path=[];
   for(let i=0;i<12;i++){
      const k=(i+1)*TAU/12,p={x,y,z};
      for(let j=0;j<30;j++){
        cross(p,.21*cos(k),.21*sin(k));p.y=floorAt(p.x,p.y,p.z)
      }
      path.push(round(100*hypot(p.x-x,p.z-z))/100)
   }
   const sx=shot[0],sz=shot[1],sy=shot[2],q=V(shot[3]-sx,shot[5]-sy,shot[4]-sz),len=q.length();
   const frame=look(...shot,time);
   const hit=scanRay(V(sx,sy,sz),q.normalize(),len+40,false);
   const middle=hit?.o?.landmark?'site':hit?.o?.parcel?'parcel':hit?.o?.type||null;
   return {id,title:spot.name,time,walkable,outside,path:path.filter(p=>p>6).length,middle,front:round(100*hit?.d/len),...frame}
 };
 window.driveBy=(z,time)=>{
   const near=CDRoads.nearest(-780,z,0,254,s=>!s.r.link&&!s.r.tunnel&&/^(天府大道|人民南路)/.test(s.r.name));
   const s=near.s||near.seg||near.segment;
   if(!s)throw Error('no central axis at '+z+': '+Object.keys(near));
   const u=clamp((z-s.a[1])/(s.b[1]-s.a[1]),0,1);
   const X=mix(s.a[0],s.b[0],u),Z=mix(s.a[1],s.b[1],u),Y=s.y+s.dy*u+2.6;
   const k=s.si<0?1:-1;
   const view=look(X,Z,Y,X+65*k*s.co,Z+65*k*s.si,Y+11.1,68,time),skyline=[];
   const origin=V(X,Y,Z);
   for(const m of spots){
     if(m.z>Z+82||m.z<Z-525||abs(m.x-X)>390)continue;
     let visible=0;
     for(const h of [.57,1,1.55]){
       const dir=V(m.x-X,h*m.h-Y,m.z-Z),len=dir.length();dir.normalize();
       const hit=scanRay(origin,dir,len+38,false);
       if(hit?.o.landmark&&(hit.o.parcel?.key.startsWith('a'+(m.id-1600))||
          hypot(hit.p.x-m.x,hit.p.z-m.z)<75))visible++
     }
     if(visible)skyline.push(m.id)
   }
   return {x:X,z:Z,y:Y,through:!CDPlaces.blocked(X,Y-2.45,Z,1.6,3,.3),skyline,...view}
 };
 window.mapTour=()=>{
   mutedUI=false;syncUI();openAtlas(1621);
   const node=$('atlasTabs').querySelector('[data-filter="2"]');node.click();
   const ids=[...$('siteRows').children].filter(b=>!b.hidden).map(e=>+e.dataset.site);
   const results=[];
   for(const m of spots){
      const btn=$('siteRows').querySelector('[data-site="'+m.id+'"]');
      btn?.click();
      if(!btn||!ids.includes(m.id)||atlasChoice!==m.id||$('placeTitle').textContent!==m.name)results.push(m.id)
   }
   $('siteRows').querySelector('[data-site="1621"]').click();
   return {count:ids.length,title:$('placeTitle').textContent,results}
 }
}
const html=unpack(build()).replace('\n})();</script>',()=>'\n('+exercise+')();\n})();</script>');
const page=join(dir,'avenue.html'),steps=join(dir,'steps.txt');
const grab=name=>':grab '+join(dir,name+'.png');
writeFileSync(page,pack(html));
const sequence=['startTour()'];
for(let i=10;i<29;i++){
  sequence.push('stopover('+i+',13)',grab('day-'+i));
  if([10,11,14,15,20,21,22,23,24,25,26,27,28].includes(i))sequence.push('stopover('+i+',22)',grab('night-'+i))
}
for(const z of [-4891,-5155,-5398,-6720,-7025,-8088,-9702,-11823,-12533]){
  sequence.push('driveBy('+z+',13)',grab('north'+z));
  if([-4891,-9702,-12533].includes(z))sequence.push('driveBy('+z+',22)',grab('late'+z))
}
sequence.push('mapTour()',grab('atlas'));
writeFileSync(steps,sequence.join('\n'));
const proc=spawnSync(process.argv[2],[page,steps,'1088','612',join(dir,'profile')],{encoding:'utf8',windowsHide:true,timeout:194000,maxBuffer:3000000});
if(proc.error)throw proc.error;
writeFileSync(join(dir,'log.txt'),proc.stdout+'\n'+proc.stderr);
assert.equal(proc.status,0,proc.stderr+' '+proc.stdout.slice(-500));
const raw=proc.stdout.trim().split(/\r?\n/);
assert.equal(raw.at(-1),'Check [[],0]');
const out=raw.slice(1,-1).map(JSON.parse);
const stats=out.shift(),map=out.pop();
const spots=out.filter(m=>m.id),road=out.filter(m=>!m.id);
assert.deepEqual(stats.id,Array.from({length:19},(_,i)=>1610+i));
assert.ok(stats.frontages>40);
assert.equal(map.title,'成都来福士广场');assert.deepEqual(map.results,[]);
assert.ok(spots.length>=31&&road.length>=10);
for(const s of spots)assert.ok(s.walkable&&s.outside&&s.path>=3&&s.shown>=2&&s.gl===0,JSON.stringify(s));
for(const s of road)assert.ok(s.through&&s.shown&&s.gl===0,JSON.stringify(s));
const targets=[[-4891,1610],[-5398,1612],[-6720,1615],[-8088,1617],[-9702,1620],[-9702,1621],[-11823,1623],[-11823,1624],[-12533,1626]];
for(const [z,id] of targets){
  const samples=road.filter(q=>Math.abs(q.z-z)<1);
  assert.ok(samples.length&&samples.every(q=>q.skyline.includes(id)),'obstructed '+id+' near '+z)
}
console.log('PASS day/night, walkable arrivals, clickable map, central driving axis',stats.frontages,'frontages',spots.length,'views,',road.length,'road views');