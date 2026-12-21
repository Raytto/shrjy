// Focused, controlled AI fixture for each end of the detailed avenue.
// The long continuous player drive lives in tianfu-traffic.mjs.
// Optional "281" reads the locally archived release script by digest.
import {build,pack,unpack} from '../build.mjs';
import {readFileSync,writeFileSync,mkdtempSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const mode=process.argv[2]||'current';
assert.ok(['current','281','before'].includes(mode));
const root=resolve(process.env.CWW_JOB_RUNTIME||tmpdir(),'avenue');
mkdirSync(root,{recursive:true});
const dir=mkdtempSync(join(root,'seams-'+mode+'-'));
const hash=s=>createHash('sha256').update(s).digest('hex');
const shell=unpack(build()),a=shell.lastIndexOf('<script>')+8,b=shell.lastIndexOf('</script>');
let code=shell.slice(a,b);
if(mode==='281'){
  const old=readFileSync(resolve(root,'../baseline/city-8b9dcfc2eebe353c.js'),'utf8');
  assert.equal(hash(old),'8b9dcfc2eebe353cb9d37b94d0306efa834a6f2d7fc7de146d84c195dcf858e7');
  // Same offline transform as city-compare. Keep the release's road,
  // physics and vehicle code, exclude hosted login and release checks.
  const add=['update-notice.js','archive.js','online/motion.mjs','peer-wire.js','mesh.js','album.js','bridge.js'].map(f=>
    readFileSync(new URL('../hosting/'+f,import.meta.url),'utf8').replace(/^export function motionCodec/m,'function motionCodec')).join('\n');
  code=old.replace('await window.siegePaint();\n'+add+'\n','await window.siegePaint();')
   .replace('if(parkUpdate.frame())return; if(!capturing)Controller.poll(t);','if(!capturing)Controller.poll(t);')
   .replace("parkUpdate.ready();window.parkPresence=()=>!parkUpdate.open()&&!!guard&&(!gate&&!paused&&!freeCursor&&!director||Subway.active()||gate==='club');",'');
  assert.ok(!code.includes('parkUpdate.frame()')&&!code.includes('const parkUpdate='))
}
const digest=hash(code);
const probe=()=>{
 capturing=true;soundOn=false;
 const R=CDRoads,T=R.traffic,A=AutoFlow,dt=1/60,fmt=x=>round(x*1000)/1000;
 const {at,get,nearest,move,groundHazard,focus}=A.qa;
 const fmtCar=c=>[fmt(c.x),fmt(c.y),fmt(c.z),fmt(c.sp),c.autoFlow?.l.netIndex??c.metroLane?.s.netIndex,
   c.autoFlow?.kind??(c.metroLane&&fmt(c.metroLane.s.len-c.metroLane.u))];
 function prep(edge){
   if(!guard||gate){beginGame(false,0,true);closeSheet(false);leaveLook(false)}
   if(!guard||gate)throw Error('simulation not started');
   guard.touring=true;guard.nextIn=null;guard.learn=false;setHour(13,false);BasinRain.choose(1);
   const x=RoadReal.avenueX(edge);
   Object.assign(player,{x:x+62,y:0,z:edge,a:0,fly:false,swim:false,ground:true});
   for(let k=0;k<60;k++){R.update(x,edge,2);if(!R.stats().queued)break}
   CDPlaces.update(x,edge,2);focus();
   const bearings=[];
   for(const side of [-1,1]){
     const l=get('avenue',side,2);
     bearings.push({net:l.netIndex,from:l.p[0],to:l.p.at(-1),end:l.end,len:l.len})
   }
   return {mode:'ready',edge,bearings}
 }
 function place(edge,dir,i,inside,distance){
   const z=edge-dir*distance,l=get('avenue',dir,i);
   const road=R.axes.find(s=>s.r.name.startsWith('天府大道')&&s.r.lanes===4&&!s.r.link&&
     s.si*dir>.91&&s.r.oneway&&z>=min(s.a[1],s.b[1])&&z<=max(s.a[1],s.b[1]));
   const side=(i+.5)/4;
   let x,y,angle,u;
   if(inside){
     const p=nearest(l,RoadReal.avenueX(z)-dir*l.road.tracks[i],z);
     x=p.x;y=p.y;u=p.s;angle=atan2(p.dx,-p.dz)
   }else{
     if(!road)throw Error('route missing at '+z);
     u=(z-road.a[1])/road.si;
     [x,y]=T.qa.laneAt(road,u,side);angle=atan2(road.co,-road.si)
   }
   const c=addCar(x,z,angle,0x50728f,0,true,true);
   Object.assign(c,{y,sp:9,grounded:true});
   if(!(inside?A.restore(c,l.netIndex,u,-1,.85):T.restore(c,road.netIndex,u,side,9)))throw Error('could not adopt');
   return c
 }
 function advance(c){
   if(c.autoFlow){move(c,dt);A.qa.leave?.(c)}
   else T.qa.advance(c,dt)
 }
 function removeTestCar(c){
   A.untrack(c);T.untrack(c);
   const parked=cars.indexOf(c);
   if(parked>=0)cars.splice(parked,1);
   const index=crowd.indexOf(c.driver);
   if(index>=0)crowd.splice(index,1)
 }
 function test(edge,dir,i,amount=3){
   const inside=(edge===north)===(dir<0);
   const fleet=Array.from({length:amount},(_,n)=>place(edge,dir,i,inside,18+n*13.5));
   const passengers=fleet.map(c=>c.driver),start=fleet.map(fmtCar);
   let largest=0,least=100,brake=0,swaps=0,loss=0,error=null;
   const changes=[];
   for(let tick=0;tick<60*23;tick++){
     sim+=dt;now+=dt;Junctions.tick(dt);
     for(const c of fleet){
       const x=c.x,z=c.z,v=c.sp,inner=!!c.autoFlow;
       advance(c);
       if(!!c.autoFlow!==inner){swaps++;changes.push([tick,fmt(c.x),fmt(c.z),fmt(c.sp)])}
       const step=hypot(c.x-x,c.z-z);
       largest=max(largest,step);
       brake=max(brake,(v-c.sp)/dt);
       if(!Number.isFinite(step+c.sp)||c.dead||!c.grounded||!cars.includes(c)||c.autoFlow&&c.metroLane||
         !c.autoFlow&&!c.metroLane||c.driver!==passengers[fleet.indexOf(c)])error='lost car or driver';
       loss=max(loss,c.hullMax-c.hull);
     }
     for(let j=1;j<fleet.length;j++)least=min(least,dir*(fleet[j-1].z-fleet[j].z)-fleet[j].def.d);
     if(error||fleet.every(c=>(c.z-edge)*dir>41))break
   }
   const result={mode:'seam',edge,dir,i,inside,start,finish:fleet.map(fmtCar),changes,swaps,loss,
     passed:fleet.filter(c=>(c.z-edge)*dir>41).length,largest:fmt(largest),least:fmt(least),brake:fmt(brake),error};
   for(const c of fleet)removeTestCar(c);
   return result
 }
 // A deliberate two-and-a-half metre hole in the receiving lane. Keep
 // real braking, crossing and vehicle logic live; restore only the floor
 // probe when checking that the same car can depart after a repair.
 function missingRoad(edge,dir){
   const inside=(edge===north)===(dir<0),c=place(edge,dir,2,inside,54);
   const driver=c.driver,oldY=contactY;
   let slack=200,braking=0,largest=0,stop;
   function tick(){
     const v=c.sp,x=c.x,z=c.z;
     sim+=dt;now+=dt;Junctions.tick(dt);advance(c);
     braking=max(braking,(v-c.sp)/dt);
     largest=max(largest,hypot(c.x-x,c.z-z))
   }
   try{
     contactY=(x,z,y,...p)=>{
       const d=(z-edge)*dir;
       return oldY(x,z,y,...p)-(d>1&&d<8&&abs(x-RoadReal.avenueX(z))<19?2.5:0)
     };
     for(let j=0;j<60*16;j++){
       tick();slack=min(slack,(edge-c.z)*dir-c.def.d*.5)
     }
     stop=fmtCar(c)
   }finally{contactY=oldY}
   for(let j=0;j<60*15&&(c.z-edge)*dir<26;j++)tick();
   const out={mode:'brake',edge,dir,inside,stop,finish:fmtCar(c),pass:(c.z-edge)*dir>=26,
     braking:fmt(braking),slack:fmt(slack),largest:fmt(largest),same:driver===c.driver&&cars.includes(c),
     loss:fmt(c.hullMax-c.hull),grounded:c.grounded};
   removeTestCar(c);return out
 }
 function guardEdges(edge){
   const dir=edge===north?-1:1,l=get('avenue',dir,1),s=get('avenue',dir,4);
   const pos=lane=>({...at(lane,lane.len-.68),l:lane}),c={def:drivingProfiles[0]};
   const main=pos(l),other=pos(s),outside={...main,x:main.x+63},wrong={...main,x:main.x+3.55};
   const oldY=contactY;
   const clear=groundHazard(main,c),service=groundHazard(other,c),off=groundHazard(outside,c);
   let broken;
   try{contactY=(x,z,y,...p)=>oldY(x,z,y,...p)-2.5;broken=groundHazard(main,c)}
   finally{contactY=oldY}
   return {mode:'edge',edge,clear:!!clear,service:!!service,off:!!off,mismatch:!!groundHazard(wrong,c),
     broken:!!broken,reason:typeof broken==='string'?broken:null}
 }
 window.tfSeams={prep,test,guardEdges,missingRoad}
};
code=code.replace('return {reset,tick,owns,tour,restore,untrack,','return {qa:{next,advance,laneAt},reset,tick,owns,tour,restore,untrack,')
 .replace('return {reset,tick,owns,bump,report,visible,draw,restore,untrack,',
   'return {qa:{at,get,nearest,move,groundHazard,leave:typeof leaveAvenue==="function"?leaveAvenue:null,focus:()=>focus=player},reset,tick,owns,bump,report,visible,draw,restore,untrack,');
assert.ok(code.includes('qa:{at,get,nearest')&&code.includes('qa:{next,advance'));
const end=code.lastIndexOf('})();');
assert.ok(end>10000);
const html=shell.slice(0,a)+code.slice(0,end)+'\n('+probe.toString()+')();\n'+code.slice(end)+shell.slice(b);
const plan=[];
for(const edge of [-4880,1880]){
  plan.push('tfSeams.prep('+edge+')','tfSeams.guardEdges('+edge+')');
  for(const d of [1,-1])for(let i=0;i<4;i++)plan.push('tfSeams.test('+[edge,d,i]+')')
  if(mode==='current')for(const d of [1,-1])plan.push('tfSeams.missingRoad('+[edge,d]+')')
}
const page=join(dir,'seams.html'),steps=join(dir,'steps.txt');
writeFileSync(page,pack(html));writeFileSync(steps,plan.join('\n')+'\n');
const host=resolve(process.env.SHRJY_ROAD_HOST||join(root,'../host/previewHost.exe'));
console.log(dir,digest.slice(0,16));
const p=spawnSync(host,[page,steps,'1152','648',join(dir,'profile')],{cwd:dir,encoding:'utf8',windowsHide:true,timeout:150000});
writeFileSync(join(dir,'output.log'),(p.stdout||'')+(p.stderr||''));
if(p.error)throw p.error;
assert.equal(p.status,0,p.stderr);
const lines=p.stdout.trim().split(/\r?\n/);
assert.equal(lines.at(-1),'Check [[],0]');
const error=lines.find(s=>s.includes('ERROR '));assert.ok(!error,error?.slice(0,520));
const rows=lines.filter(r=>r.startsWith('{')).map(r=>JSON.parse(r));
writeFileSync(join(dir,'results.json'),JSON.stringify({digest,rows},null,2));
const trips=rows.filter(r=>r.mode==='seam'),edges=rows.filter(r=>r.mode==='edge');
assert.equal(trips.length,16);assert.equal(edges.length,2);
console.log('passed per lane',trips.map(t=>t.passed).join(','),'guards',edges);
if(mode!=='current'){
  assert.ok(trips.filter(t=>!t.inside).every(t=>!t.passed));console.log('reproduced terminal queue')
}else{
  for(const q of trips){
    assert.ok(q.passed===3&&q.swaps===3&&q.largest<.47&&q.least>.45&&q.loss===0&&!q.error,JSON.stringify(q))
  }
  for(const e of edges)assert.ok(!e.clear&&e.service&&e.off&&e.mismatch&&e.broken&&e.reason==='gap');
  const stops=rows.filter(r=>r.mode==='brake');
  assert.equal(stops.length,4);
  for(const q of stops){
    assert.ok(q.stop[3]===0&&q.slack>.15&&q.loss===0&&q.pass&&q.same&&q.grounded&&q.largest<.47,JSON.stringify(q))
  }
  console.log('PASS 48 handoffs, edge controls and 4 broken-road stops',stops.map(q=>q.slack))
}
