// node tests/motor-routes.mjs (same local host as the standalone smoke test).
// SHRJY_PREVIEW_HOST can select an existing build outside the default folder.
// Set MOTOR_ALL=1 to run every pair of service locations in both directions.
// Exercise the real game road planner and authoritative fare validation offline.
// Only the temporary packed build contains this instrumentation.
import {build,pack,unpack} from '../build.mjs';
import motor from '../hosting/online/motor.mjs';
import {mkdirSync,mkdtempSync,writeFileSync,readFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

function probe(start,all){
 capturing=true;soundOn=false;
 window.motorProbe=()=>{
   closeSheet(false);hudPause=false;paused=false;guard.awaitStart=false;guard.touring=true;
   let request=null;
   Object.defineProperties(Online,{
    me:{value:{id:'demo',cash:480000,hp:100,ride:null,activity:null}},
    active:{value:true},connected:{value:true}
   });
   Online.notice=()=>{};Online.send=m=>{request=m;return true};
   MotorNet.join();MotorNet.receive(start);AtlasPlaces.sync();
   const result=[],sites=MotorNet.sites;
   const legacy=[],legacyCache=new Set();
   // Sample the exact server corner trajectory as well as the client
   // quotation polyline. Check the outermost point and both tangencies.
   /* include: cab motion */
   const bends={count:0,peak:0,miss:0,blocked:0,high:0,bad:[]},seen=new Set();
   function turns(route,full=false){
     if(!route||route.length<3)return;
     const path=[];
     for(const [x,y,z] of route){
       const last=path.at(-1);
       if(last){
         const d=hypot(x-last.x,z-last.z);
         if(d<.35)continue;
         last.a=atan2(x-last.x,last.z-z);last.d=d
       }
       path.push({x,y,z})
     }
     if(path.length<3)return;
     path.at(-1).a=path.at(-2).a;
     prepareBends(path);
     for(let i=1;i<path.length-1;i++){
       const p=path[i];
       if(!p.bend||!full&&CDTerrain.plain(p.x,p.z))continue;
       const key=[p.x,p.y,p.z,p.a,p.bend.delta,p.bend.span].join();
       if(seen.has(key))continue;
       seen.add(key);
       for(const u of [-.93,-.48,0,.48,.93]){
         const step=u<0?i-1:i,a=path[step],b=path[step+1];
         const into=(u<0?a.d:0)+p.bend.span*u,t=into/a.d;
         const x=mix(a.x,b.x,t),y=mix(a.y,b.y,t),z=mix(a.z,b.z,t);
         const pose={x,y,z};turnPose(pose,{path,step,into},p.a,.05);
         const X=pose.x,Z=pose.z;
         const h=CDRoads.support(X,Z,y,.79)??terrainDeck(X,Z,y+.65);
         const ob=obAt(X,y+.06,Z,.91,1.74,.58);
         const off=CDTerrain.plain(X,Z)&&!CDRoads.onRoad(X,Z,y);
         const air=abs(y-h)>.5;
         bends.count++;
         bends.peak=max(bends.peak,hypot(x-X,z-Z));
         if(ob)bends.blocked++;
         if(off)bends.miss++;
         if(air)bends.high++;
         if((off||ob||air)&&bends.bad.length<12)bends.bad.push([X,y,Z,h,ob?.type,off])
       }
     }
   }
   function insidePark(route,source,destination){
     turns(route)
     for(let i=1;route&&i<route.length;i++){
       const [x,y,z]=route[i-1],[X,Y,Z]=route[i];
       if(max(z,Z)<north-5||min(z,Z)>coast+4||max(x,X)<west-4||min(x,X)>east+5)continue;
       const key=route[i-1].join(',')+' '+route[i].join(',');
       if(legacyCache.has(key))continue;
       legacyCache.add(key);
       const n=ceil(hypot(X-x,Z-z)/2.2),fail={};
       let pos=null;
       for(let j=0;j<n;j++){
         const u=mix(x,X,(j+.5)/n),v=mix(z,Z,(j+.5)/n),H=mix(y,Y,(j+.5)/n);
         if(CDTerrain.plain(u,v))continue;
         const h=CDRoads.support(u,v,H,.79)??terrainDeck(u,v,H+.65);
         const hit=obAt(u,H+.06,v,.91,1.74,.58);
         if(hit||abs(h-H)>.48){
           const tag=hit?.type||'grade';
           fail[tag]=(fail[tag]||0)+1;
           if(!pos)pos=[u,H,v,h,tag]
         }
       }
       legacy.push({a:route[i-1],b:route[i],n,fail,pos,source,destination})
     }
   }
   const origins=all?sites.map(o=>o.id):[0,3,7,9,12,16,17,22,41,48];
   for(const dst of sites){
     const pin={name:dst.name,a:dst.x,b:dst.z,motor:dst.id};
     for(const idx of origins){
       const src=sites[idx];
       if(Math.hypot(src.x-dst.x,src.z-dst.z)<25)continue;
       Object.assign(player,{x:src.x,y:.03,z:src.z,a:src.a,vx:0,vy:0,vz:0,swim:false,ground:true});
       request=null;MotorNet.destination(pin);
       result.push([src.id,dst.id,request?.route||null]);
       insidePark(request?.route,src.id,dst.id);
       MotorNet.receive(start)
     }
   }
   const city=[];
   // Full game map, route planner and taxi order. Every sample follows
   // the actual compressed polyline sent to the authoritative service.
   function travel(from,d,focus=false){
     const [x,z,y,a]=from;
     Object.assign(player,{x,y,z,a,vx:0,vy:0,vz:0,swim:false,ground:true});
     request=null;MotorNet.destination(d);
     const route=request?.route,probes={n:0,off:0,steep:0,blocked:0,center:0,double:0,lane:0,air:0};
     const bad=[];
     for(let i=1;route&&i<route.length;i++){
       const [X,Y,Z]=route[i-1],[u,v,w]=route[i];
       const len=hypot(X-u,Z-w),n=ceil(len/2.15);
       for(let j=0;j<n;j++){
         const f=(j+.5)/n,x=mix(X,u,f),z=mix(Z,w,f),y=mix(Y,v,f);
         const on=CDRoads.onRoad(x,z,y),contact=CDRoads.support(x,z,y,1.18)??terrainDeck(x,z,y+.8);
         const b=obAt(x,y+.064,z,.91,1.74,.58);
         const high=abs(contact-y)>.5;
         probes.n++;
         if(!on&&CDTerrain.plain(x,z))probes.off++;
         if(high)probes.air++;
         if(b)probes.blocked++;
         if(abs(v-Y)>.4+len*.15)probes.steep++;
         if((b||high)&&bad.length<6)bad.push([i,x,y,z,contact,b?.type||null]);
         if(focus&&i>=2&&len>5){
           const lane=CDRoads.nearest(x,z,y,10,s=>s.r.kind!=='pedestrian'&&!s.r.oneway&&s.r.lanes>=2);
           if(lane&&abs(lane.y-y)<.6&&lane.d<lane.s.half){
             probes.double++;
             const right=((x-lane.x)*(Z-w)+(z-lane.z)*(u-X))/len;
             if(abs(right)<.65)probes.center++;
             if(right>1.05)probes.lane++
           }
         }
       }
     }
     turns(route,true);
     const end=route?.at(-1);
     city.push({from,title:d.short,id:d.id,goal:[d.a,d.feet,d.b],route,probes,bad,last:end,
        walk:end?hypot(d.a-end[0],d.b-end[2]):-1,layer:end?abs((d.feet||0)-end[1]):-1});
     MotorNet.receive(start)
   }
   const run=[-703.22,-4950.25,.03,-.03];
   for(const d of [...CDPlaces.marks,...CDRoads.marks])travel(run,d);
   // Both directions cross the oblique boundary of Butterfly Bridge.
   const tips=CDRoads.surveyed.filter(s=>s.r.id==='kehua'&&(s.a.tip||s.b.tip));
   if(tips.length!==2)throw Error('Missing Butterfly Bridge navigation joint');
   for(const tip of tips){
     const inward=!!tip.a.tip;
     const line=inward?tip.next.next.next.next:tip.prev.prev.prev.prev;
     const road=CDRoads.segments.find(s=>s.r.id===(inward?15107:14867)&&s.a[1]<=-4929&&s.b[1]>=-4944&&s.y>7.85);
     const [p,q]=inward?[road,line]:[line,road];
     travel([p.x,p.z,p.y+p.dy/2+.04,atan2(p.co,-p.si)],
       {a:q.x,b:q.z,feet:q.y+q.dy/2,drivable:true,yaw:atan2(q.co,-q.si),name:'蝴蝶桥',short:'蝴蝶桥'})
   }
   for(const [from,to] of [
     [[-744,-7154.65,.05,1.55],1615],[[-734.7,-6112.6,10.05,-.025],1700],
     [[364.72,-12460.29,-7.55,.552],1708],[[-735,-6124.6,10.21,-.025],1627]
   ])travel(from,AtlasPlaces.site(to),true);
   for(const [x,z] of [[-1407.7,-12943.6],[-741.19,-6342.8],[-806,-8785]]){
     const p=MapLanding.mark(x,z),rows=MapLanding.levels(p);
     for(let i=0;i<rows.length;i++){
       const d=MapLanding.chooseLevel(p,i)?.d;
       if(!d)continue;
       const other=rows[i===0?1:0];travel(run,d);
       if(other)travel([other.x,other.z,other.y+.05,other.a],d)
     }
   }
   Object.assign(player,{x:run[0],z:run[1],y:run[2],a:run[3]});
   // Losing the race to claim street traffic must not render two vehicles.
   const c=addCar(player.x+2.5,player.z,0,0x334455,0,false,false);
   const car={id:777,style:c.style,people:['other',null,null,null],cab:null,owner:null,
    hp:100,fuel:60,x:c.x,z:c.z,a:0,y:c.y,color:c.color};
   request=null;MotorNet.claim(c,false);
   const claim=request?.t;
   MotorNet.receive({t:'motor.car',car});
   MotorNet.receive({t:'motor.error',text:'claimed'});
   MotorNet.ride(c);
   return {result,city,legacy,bends,claim,count:cars.filter(a=>a.motorId===777&&!a.dead).length,id:c.motorId,seat:request?.t}
 }
}
const root=resolve(process.env.CWW_JOB_RUNTIME,'motor');
mkdirSync(root,{recursive:true});
const work=mkdtempSync(join(root,'routes-'));
const p={id:'demo',data:{},cash:480000,hp:100,ride:null,activity:null};
let msg=null,now=0;
const server=motor({clock:()=>now,players:new Map([[p.id,p]]),send(_p,m){msg=m}});
server.join(p);
const start=msg;
assert.equal(start.t,'motor.start');
const code=readFileSync(new URL('../hosting/online/motor.mjs',import.meta.url),'utf8');
const motion=code.slice(code.indexOf('function prepareBends'),code.indexOf('export default function create'));
assert(motion.includes('function turnPose'));
const injected='\n('+probe.toString().replace('/* include: cab motion */',motion)+')('+JSON.stringify(start)+','+Boolean(process.env.MOTOR_ALL)+');\n';
const page=unpack(build()).replace(/\n\}\)\(\);<\/script>/,suffix=>injected+suffix);
assert(page.includes('window.motorProbe'));
const file=join(work,'game.html'),script=join(work,'tests.txt');
writeFileSync(file,pack(page));writeFileSync(script,'window.motorProbe()\n');
const host=process.env.SHRJY_PREVIEW_HOST||resolve(root,'../host/previewHost.exe');
const result=spawnSync(resolve(host),[file,script,'1152','648',join(work,'profile')],
 {encoding:'utf8',windowsHide:true,timeout:180000,maxBuffer:48*1024*1024});
if(result.error)throw result.error;
assert.equal(result.status,0,result.stderr.slice(0,300));
const lines=result.stdout.trim().split(/\r?\n/);
assert(lines.at(-1).startsWith('Check [[],'),lines.at(-1).slice(0,200));
const data=JSON.parse(lines.find(s=>s.startsWith('{')&&s.includes('"result"'))||'null');
assert(data,result.stdout.slice(0,250));
const {result:rows,city,legacy,bends,...race}=data;
writeFileSync(join(work,'legacy.json'),JSON.stringify(legacy));
const classes={};
for(const l of legacy)for(const [key,n] of Object.entries(l.fail))classes[key]=(classes[key]||0)+n;
console.log('Park',{legs:legacy.length,probes:legacy.reduce((s,r)=>s+r.n,0),barriers:legacy.filter(r=>r.pos).length,classes});
const sums={trips:city.length,approved:0,missing:0,badHeight:0};
for(const trial of city){
 const [x,z,y,a]=trial.from;
 Object.assign(p,{x,y,z,a});
 now+=510;msg=null;
 if(trial.route){
   server.handle(p,{t:'motor.plan',route:trial.route,name:trial.title});
   trial.approved=msg?.t==='motor.fares';
   if(trial.approved)sums.approved++;
   else trial.error=msg?.text
 }else sums.missing++;
 if(trial.layer>1.45)sums.badHeight++;
 for(const [k,v] of Object.entries(trial.probes))sums[k]=(sums[k]||0)+v
}
writeFileSync(join(work,'city.json'),JSON.stringify(city));
console.log('Bends',bends);console.log('City',sums);
assert(bends.count>1000&&bends.peak<.73);
assert.equal(bends.blocked+bends.miss+bends.high,0);
assert.equal(sums.approved,sums.trips);
assert(sums.trips>=59);
for(const key of ['missing','badHeight','air','blocked','steep','off'])assert.equal(sums[key],0,key);
assert.deepEqual(legacy.filter(r=>r.pos).slice(0,3),[]);
const station=city.find(d=>d.id===1615&&d.probes.double>20);
assert(station&&station.probes.lane>40&&!station.probes.center,'Cab should stay right of the double yellow line');
assert.deepEqual(race,{claim:'motor.claim',count:1,id:777,seat:'motor.board'});
let maxBytes=0,maxRoad=0,maxDirect=0,lowest=Infinity,highest=0,maxEta=0;
const failures=[];
for(const [i,j,route] of rows){
 const a=start.sites[i],b=start.sites[j];
 Object.assign(p,{x:a.x,y:.03,z:a.z});
 const request={t:'motor.plan',route,name:b.name};
 now+=510;msg=null;server.handle(p,request);
 if(msg?.t!=='motor.fares'){failures.push([i,j,msg?.text]);continue}
 maxBytes=Math.max(maxBytes,Buffer.byteLength(JSON.stringify(request)));
 maxRoad=Math.max(maxRoad,msg.distance);
 maxDirect=Math.max(maxDirect,Math.round(Math.hypot(a.x-b.x,a.z-b.z)));
 maxEta=Math.max(maxEta,msg.eta);
 lowest=Math.min(lowest,msg.fares[0]);highest=Math.max(highest,msg.fares[0]);
 assert(msg.fares[0]<msg.fares[1]&&msg.fares[1]<msg.fares[2])
}
writeFileSync(join(work,'failures.json'),JSON.stringify(failures));
console.log({work,sites:start.sites.length,trips:rows.length,failures:failures.length,maxBytes,maxRoad,maxDirect,maxEta,lowest,highest,race});
assert.deepEqual(failures.slice(0,6),[]);
assert(rows.length>=(process.env.MOTOR_ALL?2350:470)&&maxBytes<32768&&maxDirect>25000&&lowest>0);
