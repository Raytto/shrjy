// Test the assembled game against the real solid guards and race recovery
// surfaces, including the separate six solo trials. Offscreen WebView2 only.
import {build,pack,unpack} from '../build.mjs';
import {writeFileSync,mkdtempSync,mkdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
function inspect(){
 capturing=true;soundOn=false;
 function raceTrial(index,pace){
   runRace(index);
   const row=race.row,c=vehicle,f=c.def,guide=row.guide,mark=row.mark,L=row.length,w=RaceWard.rally(row,terrainDeck);
   const dt=1/60,coord=n=>Math.round(n*100)/100;
   if(!RaceProtection.inside(c))throw Error('Race ward did not start for '+row.id);
   const spot=()=>[c.x,c.y,c.z,c.sp].map(coord);
   const bars=[],bad=[],bumps=[],miss=[],airline=[],jumps=FlightPark.report().jumps,start=spot();
   const seq=guide.map(([x,z],i)=>{
      if(!i)return null;
      const dx=x-guide[i-1][0],dz=z-guide[i-1][1],l=hypot(dx,dz)||1;
      return {x:guide[i-1][0],z:guide[i-1][1],co:dx/l,si:dz/l,l}
   });
   function at(d){
     let l=0,r=mark.length-1;
     while(l+1<r){const m=(l+r)>>1;if(mark[m]<=d)l=m;else r=m}
     const s=seq[l+1],k=clamp(d-mark[l],0,s.l);
     return {x:s.x+k*s.co,z:s.z+k*s.si}
   }
   let n=1,d=0,peak=0,lateral=0,wet=0,early=0,air=0,ticks=0,trapped=0,waterline=0,top=-Infinity,lift=0,land=0;
   const cap=new Float32Array(ceil(L)+1),steep=row.id==='descent';
   // A downhill hairpin requires an earlier lift than flat race tarmac.
   const brake=steep?5.3:7.15,grip=steep?4.9:7.34;
   for(let i=cap.length-1;i>=0;i--){
     const v=8,a=at(i-v),b=at(i),p=at(i+v);
     const turn=abs(ang(atan2(b.x-a.x,a.z-b.z),atan2(p.x-b.x,b.z-p.z)));
     cap[i]=min(pace,i+1<cap.length?sqrt(cap[i+1]**2+2*brake):pace,
       i<v||i>L-v?pace:max(5.3,sqrt(grip*v/max(.001,turn))))
   }
   for(;ticks<24000&&race;ticks++){
     let best=Infinity,next=n;
     for(let i=max(1,n-6);i<=min(n+11,seq.length-1);i++){
       const s=seq[i],dx=c.x-s.x,dz=c.z-s.z,u=clamp(s.co*dx+s.si*dz,0,s.l);
       const value=(dx-s.co*u)**2+(dz-s.si*u)**2;
       if(value<best){best=value;d=mark[i-1]+u;next=i}
     }
     n=next;
     const drift=sqrt(best),v=abs(c.sp);
     peak=max(peak,v);lateral=max(lateral,drift);
     if((!w.inside(c.x,c.y+.04,c.z)||!w.inside(c.x,c.y+1.84,c.z))&&miss.length<6)miss.push([n,...spot(),drift]);
     if(carWater(c)){
       wet++;
       if(!row.jump||c.z<seaStart)early++;
       if(c.grounded)waterline=c.y
     }
     if(!c.grounded){
       if(!air)lift=c.z;
       air++;top=max(top,c.y)
     }else if(air&&!land)land=c.z;
     if(c.locked>0&&bumps.length<3)bumps.push([race.index,n,...spot()]);
     if(v<.9&&ticks>180)trapped++;else trapped=0;
     if(trapped>95||drift>9||c.hull<c.hullMax-.05||race.k>row.steps[race.index]+7){
       bad.push([race.index,n,...spot(),race.k,row.steps[race.index],c.hull,c.locked,drift]);break
     }
     const look=clamp(3.35+v*.45,4.4,32),p=at(d+look),a=atan2(p.x-c.x,c.z-p.z)-c.a;
     const rate=clamp(2.082-.031*v,.91,2.096)*f.steer;
     const lock=min(.624,atan2(rate*f.axle,max(5.9,v))+.043*clamp(v/13),
       atan2(f.axle*f.mu*10.3*(1+f.aero*(v/60)**2),max(5,v*v))+.101);
     const target=cap[min(cap.length-1,ceil(d+1))];
     pad.x=clamp(2.46*f.axle*sin(a)/(look*lock),-1,1);
     pad.y=-clamp(.128+(target-v)*.3,-1,1);
     if(row.jump&&c.z>row.jump.z-35&&c.x< -477&&c.x> -489&&cos(c.a)<-.91)pad.y=-1;
     const before=race.index;
     // The final 2.8 m of the ramp can pass between two 8-tick samples.
     // Compare both ground solvers on every step up to the actual lip.
     if(row.jump&&c.x< -476&&c.x> -490&&c.z>row.jump.z-40)
       airline.push([ticks,...spot(),+c.grounded,+carWater(c),coord(contactY(c.x,c.z,c.y)),coord(FlightPark.top(c.x,c.z,c.y+1.34))]);
     now+=dt;sim+=dt;
     stepRoadCar(c,dt,true,0);circuit(dt);
     if(!race||race.index!==before)bars.push([before,n,...spot()])
   }
   const out={id:row.id,start,ticks,L:round(L),d:round(d),time:coord(ticks*dt),gates:bars.length,expected:row.points.length,
     finish:!race&&raceResult?.row===row,medal:raceResult?.medal,peak:round(peak*3.6),lateral:coord(lateral),air,wet,early,waterline:coord(waterline),
     top:air?coord(top):0,lift:coord(lift),land:coord(land),jumps:FlightPark.report().jumps-jumps,hull:coord(c.hullMax-c.hull),bad,bumps,miss,bars,airline};
   pad.x=pad.y=0;
   // Let the actual finish coast-down complete before starting a second
   // race at the same summit. Never freeze the incoming car in a gate.
   if(race)endRace(false);
   else for(let i=0;i<60;i++){
     now+=dt;sim+=dt;
     stepRoadCar(c,dt,true,0);circuit(dt)
   }
   if(RaceProtection.active())throw Error('Race ward stayed active after '+row.id);
   out.parked=spot();
   return out
 }

 window.wardQA=()=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);
   const local={};
   for(const q of [...Circuits.venues,GlobalTrack,...RouteCup.courses])
     local[q.key||q.id||'global']=RaceWard.local(q);
   const rails={},missed=[],solo=[];
   for(const o of parts){
     if(!o.raceRail||o.dead)continue;
     // Access ramps belong to the pits. The Xiling scenery also has
     // raceRail on its pole fences, but only the Global circuit has
     // untagged guardrail anchors.
     const id=o.via==='longquan'?'up':o.via==='kart'||o.via==='legou'||o.via==='gp'?o.via:o.type==='guardrail'&&o.via!=='paddock'?'global':null;
     if(!id)continue;
     rails[id]=(rails[id]||0)+1;
     for(const key of id==='up'?['up','down']:[id]){
       const w=local[key];
       if(!w.inside(o.x,o.y,o.z))missed.push([key,o.x,o.y,o.z]);
     }
   }
   for(const row of rallyRoutes){
     const w=RaceWard.rally(row,terrainDeck);
     const [x,z]=row.start,y=terrainDeck(x,z);
     const bad=row.points.filter(([x,z,,h])=>!w.inside(x,h+.5,z));
     solo.push([row.id,w.boxes.length,w.inside(x,y,z),bad.length]);
   }
   guard.touring=true;guard.nextIn=1020;guard.learn=false;
   // Use the game's normal race sweep. Do not remove parked cars or
   // bystanders in this fixture. The traffic scheduler is not advanced.
   const drives=rallyRoutes.map((_,i)=>raceTrial(i,80));
   return {ids:Object.keys(local),rails,solo,bad:missed.length,sample:missed.slice(0,8),drives}
 }
}
const root=resolve(process.env.CWW_JOB_RUNTIME||tmpdir(),'ward');
mkdirSync(root,{recursive:true});
const work=mkdtempSync(join(root,'scene-'));
const html=unpack(build());
assert(html.includes('const RaceWard='));
const source=html.replace(/\n\}\)\(\);<\/script>/,s=>'\n('+inspect.toString()+')();'+s);
const file=join(work,'game.html'),script=join(work,'check.txt');
writeFileSync(file,pack(source));writeFileSync(script,'window.wardQA()\n');
const host=resolve(process.argv[2]||join(root,'..','host','previewHost.exe'));
const run=spawnSync(host,[file,script,'1152','648',join(work,'profile')],
 {encoding:'utf8',windowsHide:true,timeout:150000});
if(run.error)throw run.error;
const log=run.stdout+'\n'+run.stderr;
writeFileSync(join(work,'results.log'),log);
console.log(work);
assert.equal(run.status,0,log.slice(-480));
const rows=run.stdout.trim().split(/\r?\n/).filter(Boolean);
assert.equal(rows.at(-1),'Check [[],0]');
const q=JSON.parse(rows.at(-2));
const {drives,...checks}=q;
console.log(checks);
assert.equal(q.ids.length,9);assert(q.ids.includes('ringse')&&q.ids.includes('ringsw'));assert.equal(q.bad,0);
for(const id of ['gp','kart','legou','up','global'])assert(q.rails[id]>100,id);
assert.equal(q.solo.length,6);
for(const [id,n,ok,bad] of q.solo)assert(n&&ok&&!bad,id);
assert.equal(drives.length,6);
for(const {bars,airline,...t} of drives){
 console.log(t.id,t.time+' s',t.gates+'/'+t.expected,'peak',t.peak,'km/h','offset',t.lateral,'m','damage',t.hull);
 assert(t.finish&&t.gates===t.expected&&bars.length===t.gates,JSON.stringify(t));
 assert(!t.hull&&!t.early&&!t.bad.length&&!t.bumps.length&&!t.miss.length,JSON.stringify(t));
 if(t.id!=='coast'){assert.equal(t.wet,0);continue}
 const ramp=airline.filter(a=>a[8]>0),launch=ramp.at(-1);
 assert(ramp.length>=32&&launch[8]>4&&ramp.every((a,i)=>a[5]&&Math.abs(a[7]-a[8])<.03&&
   (!i||a[0]===ramp[i-1][0]+1)));
 assert.equal(airline.find(a=>a[0]===launch[0]+1)?.[5],0,'missing transition from ramp to air');
 assert(t.medal===2&&t.start[2]>18000&&t.jumps===1&&t.air>=40&&t.land>18880&&t.wet>10);
 assert(t.top>=5&&t.top<6.6&&Math.abs(t.waterline+1.2)<.2);
 console.log('Blue jump',t.lift,t.land,t.air,'frames','apex',t.top,'m','water',t.waterline,'m')
}
