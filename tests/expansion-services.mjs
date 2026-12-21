// Offline WebView2 using the same source, tile streamer, movement and tyre
// code as the game. Set the first argument to the local previewHost.exe.
import {build,pack,unpack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {mkdtempSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

function fixture(){
  capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);
  BasinRain.choose(1);guard.touring=true;guard.learn=false;guard.nextIn=3600;mutedUI=true;
  const {clinics,bays}=AvenueServices,doors=MetroMap.bindings.filter(q=>q.south);
  const local=(q,u,v)=>({x:q.x+q.co*u-q.si*v,z:q.z+q.si*u+q.co*v});
  const n=x=>round(x*100)/100;
  const dt=1/60;
  function place(x,z,a=0){
    Object.assign(player,{x,z,y:.06,a,fly:false,swim:false,ground:true,vx:0,vy:0,vz:0});
    CDRoads.update(x,z,3);CDPlaces.update(x,z,3);
    for(let i=0;i<3;i++)CDRoads.update(x,z,3)
  }
  function walk(x,z){
    let len=0;
    const total=hypot(player.x-x,player.z-z);
    pressed.add('KeyW');
    try{
      for(let k=0;k<ceil((total+8)*35)&&!Subway.active();k++){
        const dx=x-player.x,dz=z-player.z;
        if(hypot(dx,dz)<.12)break;
        player.a=atan2(dx,-dz);controlHero(dt);
        if(player.swim||abs(player.y)>.36)throw Error('walk surface '+[player.x,player.y,player.z]);
        len+=hypot(dx-x+player.x,dz-z+player.z)
      }
    }finally{pressed.delete('KeyW')}
    return n(len)
  }
  window.checkWalks=()=>{
    const bad=[];let distance=0;
    for(const q of doors){
      const p=q.path,e=MetroMap.stops[q.i].exits[q.j];
      if(!p){bad.push([q.i,q.code,'street']);continue}
      place(p.x+p.dx,p.z+p.dz);
      if(!CDRoads.onRoad(player.x,player.z,0))bad.push([q.i,q.code,'start off road']);
      distance+=walk(p.x,p.z);
      distance+=walk(e.x+sin(e.a)*2.2,e.z-cos(e.a)*2.2);
      if(!Subway.active())bad.push([q.i,q.code,'entry',n(player.x),n(player.z)]);
      else{
        Subway.exit();
        const near=Subway.near();
        if(near?.i!==q.i||near.j!==q.j)bad.push([q.i,q.code,'return',near])
      }
    }
    for(const q of clinics){
      const p=local(q,0,-q.gap-1);
      place(p.x,p.z);
      if(!CDRoads.onRoad(player.x,player.z,0))bad.push([q.id,'clinic off road']);
      distance+=walk(q.x,q.z);
      if(hypot(player.x-q.x,player.z-q.z)>.18)bad.push([q.id,'clinic approach',n(player.x),n(player.z)])
    }
    return {doors:doors.length,clinics:clinics.length,distance:n(distance),bad}
  };
  window.checkMap=()=>{
    AtlasPlaces.sync();
    const ids=[...districts.filter(d=>d.metro>=6).map(d=>d.id),...clinics.map(q=>89000+q.id),...bays.map(q=>q.pin)];
    const bad=[],routes=[];
    const c={x:-531,y:.06,z:1998,a:PI};
    for(const id of ids){
      const d=AtlasPlaces.get(id)?.d;
      if(!d){bad.push([id,'missing']);continue}
      const line=RouteLine.path(c,d),last=line?.pts.at(-1);
      const gap=last?hypot(last.x-d.a,last.z-d.b):Infinity;
      const row=[id,d.short,line?.pts.length,n(line?.dist),n(gap),last?.road?.name];
      routes.push(row);
      if(!last||!Number.isFinite(line.dist)||gap>115||line.pts.length<2)bad.push(row)
    }
    return {bad,routes}
  };
  window.checkIcon=kind=>{
    const query=kind==='metro'?districts.find(d=>d.metro===16)?.id:
      kind==='hospital'?89012:bays.find(q=>q.kind===kind).pin;
    const bad=[];
    place(-531,1998,PI);openAtlas();
    const button=kind==='metro'?$('atlasTabs').querySelector('[data-filter="6"]'):
      $('mapKinds').querySelector('[data-kind="'+kind+'"]');
    if(!button||button.disabled)throw Error('missing filter '+kind);
    button.click();
    const row=$('siteRows').querySelector('[data-site="'+query+'"]');
    if(!row||row.hidden)throw Error('missing service row '+kind);
    row.click();atlasView.draw();
    const point=AtlasPlaces.get(query),d=point.d;
    if($('placeTitle').textContent!==d.name||!atlasView.marks.some(m=>m.p===point))bad.push([kind,'atlas']);
    $('pinBtn').click();
    if(pin!==query)bad.push([kind,'pin']);
    const canvas=document.createElement('canvas');canvas.width=canvas.height=350;
    const g=canvas.getContext('2d');g.translate(175,175);
    const radar=AtlasMarks.mini(g,d.a,d.b,0,1.3);
    if(!radar?.some(m=>m.p===point&&m.selected))bad.push([kind,'radar']);
    openAtlas(query);$('travelBtn').click();
    if(gate||player.swim||hypot(player.x-d.a,player.z-d.b)>2||obAt(player.x,player.y,player.z,.31,1.68))
      bad.push([kind,'arrival',gate,n(player.x),n(player.z)]);
    return {kind,id:query,bad}
  };
  // Start in the adjacent street facing the forecourt. Come to a real
  // stop in the central lane, accelerate and turn out through the far end.
  window.checkDrive=i=>{
    const q=bays[i],fuel=q.kind==='fuel',side=fuel?17.9:9.8,r=fuel?10.3:6.4;
    place(q.x,q.z,q.a);
    const near=CDRoads.nearest(q.x,q.z,0,68,s=>s.k>0&&abs(s.y)+abs(s.dy)<.24&&s.r.kind!=='pedestrian');
    if(!near)return {name:q.name,fail:'curb'};
    const curb=near.d,points=[];
    const push=(u,v)=>points.push(local(q,u,v));
    push(-curb,side);
    for(let j=0;j<=16;j++)push(-r+r*sin(j*HPI/16),side-r+r*cos(j*HPI/16));
    push(0,0);
    for(let j=0;j<=16;j++)push(-r+r*cos(j*HPI/16),r-side-r*sin(j*HPI/16));
    push(-curb,-side);
    const legs=[];let length=0;
    for(let j=1;j<points.length;j++){
      const a=points[j-1],b=points[j],dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz);
      legs.push({a,b,x:dx/d,z:dz/d,from:length,d});length+=d
    }
    const at=d=>{
      const s=legs.find(s=>s.from+s.d>=d)||legs.at(-1),u=clamp(d-s.from,0,s.d);
      return {x:s.a.x+s.x*u,z:s.a.z+s.z*u}
    };
    const initial=points[0],heading=q.a+HPI;
    const c=vehicle=addCar(initial.x,initial.z,heading,0x2177b2,fuel?0:28,false,false);
    c.y=.056;c.sp=0;Tyres.reset(c);driveCam=c.a;
    let frames=0,park=0,miss=0,reach=Infinity,stop=Infinity,travel=0,fail='';
    const started=CDRoads.onRoad(c.x,c.z,0);
    try{
      for(;frames<2500;frames++){
        let best=Infinity,progress=0;
        for(const s of legs){
          const dx=c.x-s.a.x,dz=c.z-s.a.z,u=clamp(dx*s.x+dz*s.z,0,s.d);
          const d=hypot(dx-u*s.x,dz-u*s.z);
          if(d<best){best=d;progress=s.from+u}
        }
        miss=max(miss,best);reach=min(reach,hypot(c.x-q.x,c.z-q.z));
        if(progress>length-.58&&CDRoads.onRoad(c.x,c.z,0))break;
        if(c.hull<c.hullMax-.01||carWater(c)||c.locked>0||abs(c.y)>.38||best>4.3){
          fail='collision or off course';break
        }
        const left=length/2-progress,brake=park<18&&left<2.35;
        if(brake&&abs(c.sp)<.48){park++;stop=min(stop,hypot(c.x-q.x,c.z-q.z))}
        const speed=brake?0:fuel?4.45:3.65,look=fuel?4.7:3.5;
        const lead=at(progress+look),delta=atan2(lead.x-c.x,c.z-lead.z)-c.a;
        const steer=clamp(2.61*c.def.axle*sin(delta)/(.63*look),-1,1);
        const gas=brake?(c.sp>.42?-.6:0):clamp(.087+(speed-c.sp)*.64,-.7,1);
        const oldX=c.x,oldZ=c.z;
        sim+=dt;now+=dt;stepRoadCar(c,dt,true,0,{steer,gas});
        travel+=hypot(c.x-oldX,c.z-oldZ)
      }
      const end=CDRoads.onRoad(c.x,c.z,0);
      if(!started||!end||frames>=2500||stop>3.5||park!==18)fail||='drive-through';
      return {id:q.id,name:q.name,frames,started,end,park,miss:n(miss),stop:n(stop),reach:n(reach),travel:n(travel),fail,
        pose:[n(c.x),n(c.z),n(c.a),n(c.sp),n(c.hull),n(c.y)]}
    }finally{
      c.dead=true;vehicle=null;const j=cars.indexOf(c);if(j>=0)cars.splice(j,1)
    }
  };
  window.checkDamage=()=>{
    const bad=[];let visited=0;
    function hit(o,name,r){
      if(!o||o.dead){bad.push([name,'missing']);return}
      place(o.x,o.z);
      const n=strain(V(o.x,o.y,o.z),r,10,true,true);
      if(!n||!o.dead)bad.push([name,'intact',n]);
      visited++
    }
    for(const q of clinics){
      const b=houses.find(b=>b.kind==='clinic'&&b.name===q.name+' · 门诊');
      hit(b?.all.find(o=>o.type==='wall'&&o.l===0),q.name,.76);
      if(HospitalNet.blocked(q.x,.06,q.z,.36,1.76,.31))bad.push([q.name,'landing'])
    }
    for(const q of bays){
      const b=houses.find(b=>b.kind==='fuel'&&hypot(b.x-q.x,b.z-q.z)<.1);
      hit(b?.all.find(o=>o.type==='wall'),q.name,1.12)
    }
    const q=doors[0];
    hit(q.b.all.find(o=>o.type==='wall'),q.code,8.4);
    if(MetroMap.live(q.i,q.j)||!MetroMap.live(q.i,q.j+1))bad.push([q.i,'alternate'])
    return {bad,visited}
  };
  window.streetView=(type,i,k=1)=>{
    const h=type==='hospital',q=h?clinics[i]:type==='bay'?bays[i]:doors[i];
    const x=q.x??q.x0,z=q.z??q.z0;
    place(x,z);setHour(15,true);
    const at=(u,y,v)=>{const p=local(q,u,v);return V(p.x,y,p.z)};
    if(type==='metro'){
      const p=worldPair(q.b,3,20);
      director={cam:V(p[0],3.3,p[1]),tar:V(x,2.1,z),fov:50}
    }else director={cam:h?at(31*k,15*k,-43*k):at(-31*k,12*k,22*k),tar:h?at(0,8*k,19*k):at(0,2.2,0),fov:53};
    try{
      display(dt);display(dt);
      return {type,i,size:stat.size,loss:stat.loss,truncated:stat.truncated,error:renderer.getContext().getError()}
    }finally{director=null}
  }
}
const temp=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'services-'));
const source=unpack(build())
 .replace('return {stops,nearest,build,live,walkIn,','return {bindings,stops,nearest,build,live,walkIn,')
 .replace('\n})();</script>',()=>'\n('+fixture+')();\n})();</script>');
const page=join(temp,'trial.html'),steps=join(temp,'steps.txt');
const shots=[['hospital',0,1],['hospital',1,1.65],['hospital',1,.51],['hospital',2,1.8],
 ['hospital',3,2],['hospital',4,1.9],['bay',0],['bay',1],['bay',7],['metro',11],['metro',14],['metro',27],['metro',38],['metro',40],['metro',45]];
writeFileSync(page,pack(source));
const number=12;
writeFileSync(steps,['checkWalks()','checkMap()',...Array.from({length:number},(_,i)=>'checkDrive('+i+')'),
 ...['metro','hospital','fuel','charge'].map(kind=>'checkIcon("'+kind+'")'),
 ...shots.flatMap(([type,i,k=1])=>['streetView("'+type+'",'+i+','+k+')',':grab '+join(temp,type+'-'+i+'-'+k+'.png')]),'checkDamage()'].join('\n'));
const res=spawnSync(process.argv[2],[page,steps,'1096','656',join(temp,'profile')],{encoding:'utf8',timeout:280000,windowsHide:true});
writeFileSync(join(temp,'log.txt'),res.stdout+'\n'+res.stderr);
console.log(temp);
if(res.error)throw res.error;
assert.equal(res.status,0,res.stderr);
const lines=res.stdout.trim().split(/\r?\n/);
assert.equal(lines.pop(),'Check [[],0]');
const [start,walks,map,...data]=lines.map(JSON.parse);
assert(start[1]);
for(const result of [walks,map,...data])assert.equal(typeof result,'object',String(result));
const trials=data.splice(0,number),icons=data.splice(0,4),damage=data.pop();
const failures=[...walks.bad,...map.bad,...icons.flatMap(q=>q.bad),...damage.bad,...trials.filter(r=>r.fail)];
assert.equal(damage.visited,18);
assert.equal(walks.doors,48);assert.equal(walks.clinics,5);assert.equal(map.routes.length,29);
assert.deepEqual(failures,[]);
assert.equal(data.length,shots.length);
for(const row of data)assert.equal(row.error+row.loss+row.truncated,0);
console.log('PASS',walks.doors,'station street walks,',walks.clinics,'clinic approaches,',map.routes.length,'routes,',
 trials.length,'car visits,',Math.round(trials.reduce((n,q)=>n+q.travel,0)),'metres,',icons.length,'map and radar checks,',data.length,'views,',damage.visited,'destruction checks');
