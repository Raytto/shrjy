// Reproducible, local WebView2 checks. Inject a harness only into the test
// copy. All cameras use the game, lighting, dynamic HUD and normal shaders.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {build,pack,unpack} from '../build.mjs';

function inGame(){
  capturing=true;soundOn=false;
  const R=CDRoads,gl=renderer.getContext();
  const number=v=>round(v*1000)/1000;
  const fence=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
  function drain(x,z,y){
    let n=0;
    while(R.stats().queued&&n++<250)R.update(x,z,y);
    return n
  }
  function sample(type,label){
    const s=R.stats(),r=renderer.info.render,o=vehicle||player;
    return {type,label,place:[o.x,o.y,o.z,o.a].map(number),view:[camera.position.x,camera.position.y,camera.position.z].map(number),
      tier:budget.tier,hud:!mutedUI,queued:s.queued,triangles:r.triangles,calls:r.calls,
      streamed:s.buildings,megabytes:number(s.bytes/1048576),gl:gl.getError(),
      bad:renderer.info.programs.filter(p=>p.diagnostics?.runnable===false).length}
  }
  window.bldStart=(fists=true)=>{
    beginGame(false,0,true);closeSheet(false);leaveLook(false);
    guard.touring=true;guard.nextIn=null;guard.learn=false;
    tool=3;guard.slot=4;guard.orbMode=!fists;syncUI();
    adjustBudget(3,'footprint rendering test',true);
    setHour(13,true);BasinRain.choose(1);display(.02);fence();
    const ext=gl.getExtension('WEBGL_debug_renderer_info');
    return {type:'setup',tier:budget.tier,gl:gl.getError(),canvas:[canvas.width,canvas.height],
      gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'',survey:[...R.tiles.values()].filter(t=>t.footprints).length}
  };
  window.bldSpot=(label,x,z,a,p=.18,h=13)=>{
    const start=performance.now();
    pressed.clear();vehicle=null;modeCam=0;
    setHour(h,true);BasinRain.choose(1);
    Object.assign(player,{x,z,a,p,y:floorAt(x,.4,z,.28),vx:0,vy:0,vz:0,swim:false,fly:false,ground:true,stool:null});
    shadowDirty=reflectDirty=true;
    display(.02);fence();
    const cold=performance.now()-start,n=drain(x,z,player.y);
    const load=performance.now()-start-cold;
    for(let i=0;i<7;i++)stepGame(.07,i>=4);
    fence();
    return {...sample('view',label),cold:number(cold),load:number(load),n,inside:R.blocked(x,player.y,z,.27,1.62,.21)}
  };
  window.bldFrontage=(label,x,z,a,p,h,key,X,Z,H)=>{
    const view=window.bldSpot(label,x,z,a,p,h);
    const target=V(X,H*.39,Z),ndc=target.clone().project(camera),direction=target.clone().sub(camera.position);
    const limit=direction.length()+5,hit=R.ray(camera.position,direction.normalize(),limit);
    const parcel=hit?.o?.parcel;
    return {...view,type:'frontage',key,ndc:[ndc.x,ndc.y].map(number),hit:parcel?.key||null,
      origin:parcel?.origin||0,wallCount:parcel?.wallCount||0,facade:parcel?.style,height:parcel?.h}
  };
  window.bldMap=(credit=false,remote=false)=>{
    if(!atlasView)openAtlas();
    const X=remote?-2016:player.x,Z=remote?2912:player.z;
    const tile=R.tiles.get(R.id(floor(X/448),floor(Z/448)));
    const before=tile.built===true;
    atlasView.center(X,Z,1.73);
    const details=document.querySelector('.cdCredit');
    if(credit&&!details.open)details.querySelector('summary').click();
    const required=['Overture','ODbL','8174931','CMAB','27992417','CNBH','7923866','CBMF','18595960','3D-gloBFP','11397014'];
    return {type:'map',gate,remote,before,after:tile.built===true,buildings:tile.footprints?.[4],scale:atlasView.view.s,
      credit:required.every(k=>details.textContent.includes(k)),open:details.open,gl:gl.getError()}
  };
  const segmentList=rid=>R.segments.filter(s=>s.k>=0&&s.r.id===rid);
  // Sample actual registered trunks, not just map seed coordinates. The
  // curb check uses a 1.5 m wide disk at the same station as the tree.
  function checkShade(){
    let seen=0,hit=0,clear=0,other=0;
    let gap=1e5;
    const blocked=[];
    for(const t of R.tiles.values()){
      if(!t.shade||!t.mesh?.cityProps||t.level!==3)continue;
      const shade=atob(t.shade),keys=new Set();
      for(let j=0;j<shade.length;j+=3)keys.add(shade.charCodeAt(j)+256*shade.charCodeAt(j+1)+65536*shade.charCodeAt(j+2));
      for(const o of t.mesh.cityProps){
        if(o.type!=='tree'||o.dead||o.w>.28||hypot(o.x-player.x,o.z-player.z)>180)continue;
        if(!keys.has((o.x-t.i*448)*8*3584+(o.z-t.j*448)*8))continue;
        seen++;
        const wall=obAt(o.x,.05,o.z,.07,1.65,.15);
        if(wall===o)hit++;
        const edge=R.nearest(o.x,o.z,0,10,s=>s.k===5&&s.r.name&&!s.r.link&&s.y===0&&s.dy===0);
        if(!edge||!edge.s.laneWalk){other++;continue}
        const band=edge.d-edge.s.half-o.w*Math.SQRT1_2;
        gap=min(gap,band);
        const f=(edge.s.half+.78)/edge.d,x=edge.x+(o.x-edge.x)*f,z=edge.z+(o.z-edge.z)*f;
        const obstruction=obAt(x,.05,z,.75,1.68,.16);
        if(!obstruction)clear++;
        else if(blocked.length<4)blocked.push([x,z,obstruction.type,obstruction.x,obstruction.z])
      }
    }
    return {seen,hit,clear,other,blocked,gap:gap===1e5?null:number(gap)}
  }
  // Stay on the right of a two-way road, or in the left lane of a
  // divided one-way road. Steering still follows the surveyed polyline.
  const drivePath=rid=>segmentList(rid).map(s=>{
    const offset=(s.r.oneway?-1:1)*s.half*.5;
    return {...s,a:[s.a[0]-s.si*offset,s.a[1]+s.co*offset]}
  });
  const baysTest=new Map();
  window.bldRacks=(label,x,z,a,p,h)=>{
    const report=window.bldSpot(label,x,z,a,p,h);
    let before=0,after=0,cells=0,prior=0,planned=0;
    const missing=[];
    const u=floor(x/128),v=floor(z/128);
    for(let i=u-2;i<=u+2;i++)for(let j=v-2;j<=v+2;j++){
      const b=SharedBikes.site(i,j),old=SharedBikes.site(i,j,true);
      if(!b&&!old)continue;
      cells++;
      const viable=q=>q&&q.rows.every(r=>SharedBikes.clear(r,true));
      const from=viable(old),to=viable(b);
      if(old)prior++;
      if(b)planned++;
      if(from)before++;
      if(to)after++;
      if(from&&!to)missing.push([i,j])
    }
    return {...report,type:'racks',before,after,cells,prior,planned,missing}
  };
  window.bldBikes=()=>{
    const samples=[],slots=new Set(),regions={},placement=[],hits=[],affected=new Map();
    // Compare planned racks across two complete builds. Each placement uses
    // the actual centre, angle, colour, ownership cell and slot ordinal.
    for(const t of R.tiles.values())if(t.footprints)R.bldSurvey.decode(t.footprints,b=>{
      if(!b.origin)return;
      const r=hypot(b.w,b.d)+2.2;
      for(let x=floor((b.x-r)/128);x<=floor((b.x+r)/128);x++)
       for(let z=floor((b.z-r)/128);z<=floor((b.z+r)/128);z++){
         const k=x*2048+z;
         if(!affected.has(k))affected.set(k,[]);
         affected.get(k).push(b)
       }
    });
    let close=0,clearance=Infinity;
    let checked=0,racks=0,minimum=Infinity,unchanged=0,prior=0,total=0;
    const eligible=s=>s.k>=2&&s.k<=6&&!s.inside&&!s.r.link&&!s.taper&&s.half<14&&
      !s.dy&&!s.y&&s.len>8&&s.r.kind!=='pedestrian';
    for(let i=floor(CDTerrain.left/128);i<=floor(CDTerrain.right/128);i++)
      for(let j=floor(CDTerrain.top/128);j<=floor(CDTerrain.bottom/128);j++){
        const x=i*128+64,z=j*128+64;
        const b=SharedBikes.site(i,j),old=SharedBikes.site(i,j,true);
        if(old)prior++;
        if(b)total++;
        if(!b&&!old)continue;
        const p=R.nearest(x,z,0,49,eligible),s=p.s;
        const margin=SharedBikes.margin(p);
        const name=margin===1.53?'other':s.laneWalk?'alley':hypot(x+931,z+12910)<6200?'central':'outer';
        const stats=regions[name]??={before:0,after:0};
        if(old)stats.before++;
        if(b)stats.after++;
        if(margin===1.53){
          if(JSON.stringify(b)!==JSON.stringify(old))throw Error('Changed legacy rack');
          unchanged++
        }else checked++;
        if(!b)continue;
        if(margin>1.53)racks++;
        for(let k=0;k<b.rows.length;k++){
          const q=b.rows[k],id='cb.'+i.toString(36)+'.'+j.toString(36)+'.'+k;
          if(q.id!==id||floor(q.x/128)!==i||floor(q.z/128)!==j||slots.has(q.id))throw Error(q.id);
          slots.add(q.id);
          placement.push(i,j,k,q.x,q.z,q.a,q.color);
          for(const roof of affected.get(i*2048+j)||[]){
            let gap=Infinity;
            for(const d of [-.63,0,.63]){
              gap=min(gap,roof.distance(q.x+d*sin(q.a),q.z-d*cos(q.a))-.405)
            }
            if(gap<1.5)close++;
            if(gap<=0)hits.push([q.id,roof.key,number(gap)]);
            clearance=min(clearance,gap)
          }
          if(margin===1.53)continue;
          if(!R.streetSpace(q.x,q.z,2))throw Error('Road edge '+q.id);
          const ca=cos(q.a),sa=sin(q.a);
          const gap=abs((q.z-s.a[1])*s.co-(q.x-s.a[0])*s.si)-s.half;
          const wide=abs(sa*s.co-ca*s.si),long=abs(ca*s.co+sa*s.si);
          const net=gap-(cycleSpec.w*.5+.287)*wide-(cycleSpec.d*.5+.277)*long;
          minimum=min(minimum,net);
          if(net<1.5)throw Error('Narrow at '+q.id+' '+net)
        }
        if(s.r.id===7989||i===7&&j===-95){
          samples.push([s.r.id,b.rows[0].id,number(b.x),number(b.z),margin]);
          baysTest.set(s.r.id,{b,s,margin})
        }
      }
    // A private millimetre-resolution copy lets later offline roof passes
    // apply the same clearance without simulating a different bike planner.
    const labels=new Int32Array(slots.size*3);
    for(let i=0,k=0;i<placement.length;i+=7){
      labels[k++]=round(placement[i+3]*1000);
      labels[k++]=round(placement[i+4]*1000);
      labels[k++]=round(placement[i+5]*1e6)
    }
    const bytes=new Uint8Array(labels.buffer),parts=[];
    for(let i=0;i<bytes.length;i+=12000)parts.push(String.fromCharCode(...bytes.subarray(i,i+12000)));
    window.bldTrace=null;
    crypto.subtle.digest('SHA-256',new Float64Array(placement)).then(data=>{
      const digest=[...new Uint8Array(data)].map(n=>n.toString(16).padStart(2,'0')).join('');
      window.bldTrace={type:'plans',digest,slots:slots.size,coordinates:btoa(parts.join('')),gl:gl.getError()}
    }).catch(e=>{window.bldTrace={error:e.message}});
    return {type:'bikes',checked,racks,unchanged,prior,total,slots:slots.size,minimum:number(minimum),regions,samples,
      affected:affected.size,close,clearance:clearance===Infinity?null:number(clearance),hits,gl:gl.getError()}
  };
  window.bldBay=rid=>{
    const pair=baysTest.get(rid);
    if(!pair)throw Error('Missing rack '+rid);
    const {b,s,margin}=pair,side=Math.sign((b.z-s.a[1])*s.co-(b.x-s.a[0])*s.si);
    const off=rid===17479?1.5:.78;
    const x=b.x-7*s.co+side*s.si*(margin-off),z=b.z-7*s.si-side*s.co*(margin-off);
    window.bldSpot('rack',x,z,atan2(s.co,-s.si),.036);
    let count=0,drift=0;
    pressed.add('KeyW');
    try{
      for(let u=0;u<527;u++){
        stepGame(1/60,u%12===0);
        const d=abs((player.z-z)*s.co-(player.x-x)*s.si);
        drift=max(drift,d);
        count=max(count,cars.filter(c=>!c.dead&&b.rows.some(o=>c.originRack===o.id)).length)
      }
    }finally{pressed.delete('KeyW')}
    stepGame(.08,true);fence();
    return {...sample('bay',s.r.name),route:b.rows[0].id,count,drift:number(drift),walked:number(hypot(player.x-x,player.z-z))}
  };
  window.bldWalk=rid=>{
    const route=segmentList(rid),s=route.reduce((a,b)=>a.len>b.len?a:b);
    const a=atan2(s.co,-s.si),x=s.a[0]+s.co*s.len*.35,z=s.a[1]+s.si*s.len*.35;
    window.bldSpot('walk start',x,z,a,.048);
    const lanes=[s.half+.8,-s.half-.8,s.half+1.3,-s.half-1.3];
    const path=lanes.map(off=>{
      let clear=0;
      for(let d=0;d<=22;d+=.35){
        const u=x+s.co*d-s.si*off,v=z+s.si*d+s.co*off;
        if(obAt(u,.04,v,.345,1.7,.22)||R.water(u,v))break;
        clear=d
      }
      return {off,clear}
    }).sort((a,b)=>b.clear-a.clear)[0];
    const X=x-s.si*path.off,Z=z+s.co*path.off;
    window.bldSpot(s.r.name,X,Z,a,.06);
    let wet=0,dy=0;
    pressed.add('KeyW');
    try{
      for(let n=0;n<600;n++){
        stepGame(1/60,n%12===11);
        if(player.swim)wet++;
        dy=max(dy,abs(player.y))
      }
    }finally{pressed.delete('KeyW')}
    stepGame(.08,true);fence();
    return {...sample('walk',s.r.name),walked:number(hypot(player.x-X,player.z-Z)),wet,dy:number(dy),edge:number(path.clear),grove:checkShade()}
  };
  // Pull the same tyre controller used by chengdu-drive.mjs. It starts
  // from a route station, then only sets steering and throttle commands.
  /* verified solver */
  window.bldRide=(rid,speed,distance)=>{
    const route=drivePath(rid),s=route[0];
    const x=s.a[0]+s.co*4,z=s.a[1]+s.si*4;
    window.bldSpot('drive start',x,z,atan2(s.co,-s.si),-.094);
    // The synchronous long-distance surface check advances only our car.
    // Retire the active traffic pool here so it cannot freeze on the lane.
    // The real-time cruise below keeps the full AI simulation and traffic.
    R.traffic.reset();
    modeCam=1;
    const result=driveLeg(route,speed,4,distance+4);
    return {...sample('ride',s.r.name),...result}
  };
  // Use a frame-by-frame version of the same driver. It supplies inputs to
  // the normal traffic step while all other actors, the HUD and the full
  // city streaming loop advance every time the display requests a frame.
  window.bldCruise=(rid,speed,distance)=>{
    const route=drivePath(rid),s=route[0],times=[],cost=[];
    window.bldTrace=null;window.bldThrottle=null;
    const x=s.a[0]+s.co*4,z=s.a[1]+s.si*4;
    window.bldSpot('cruise start',x,z,atan2(s.co,-s.si),-.075);
    modeCam=1;
    const drive=frameLeg(route,speed,4,distance+4);
    let prev=0,queuePeak=0,streamed=R.stats().served;
    function frame(stamp){
      try{
        const start=performance.now(),next=drive.next(),elapsed=performance.now()-start;
        if(next.done){
          times.sort((a,b)=>a-b);cost.sort((a,b)=>a-b);
          const p95=a=>number(a[floor(a.length*.95)]||0);
          window.bldThrottle=null;
          window.bldTrace={...next.value,type:'cruise',hz:number(times.length*1000/times.reduce((a,b)=>a+b,0)),
            p95:p95(times),cpu:p95(cost),frames:times.length,long:times.filter(t=>t>=33).length,
            queuePeak,rebuilt:R.stats().served-streamed};
          return
        }
        if(prev){times.push(stamp-prev);cost.push(elapsed)}
        queuePeak=max(queuePeak,R.stats().queued);
        prev=stamp;requestAnimationFrame(frame)
      }catch(e){window.bldTrace={error:e.stack}}
    }
    requestAnimationFrame(frame);return null
  };
  window.bldTime=(frames=120)=>{
    const times=[],cost=[],draw=[],triangles=[];
    window.bldTrace=null;
    const a=player.a;
    let then=0,warm=10;
    function distribution(arr){
      const sorted=arr.slice().sort((x,y)=>x-y);
      return [.5,.95,.99].map(p=>number(sorted[floor((sorted.length-1)*p)]))
    }
    function frame(stamp){
      try{
        const t=performance.now();
        player.a=a+.19*sin((cost.length-warm)*.028);
        stepGame(1/60,true);
        if(warm>0){warm--;then=stamp;return requestAnimationFrame(frame)}
        times.push(stamp-then);then=stamp;
        cost.push(performance.now()-t);
        draw.push(renderer.info.render.calls);triangles.push(renderer.info.render.triangles);
        if(cost.length<frames)return requestAnimationFrame(frame);
        fence();
        window.bldTrace={...sample('time','sweep'),frames,interval:distribution(times),cpu:distribution(cost),
          hz:number(frames*1000/times.reduce((a,b)=>a+b,0)),calls:distribution(draw),triangles:distribution(triangles),
          long:times.filter(t=>t>=33).length};
      }catch(e){window.bldTrace={error:e.stack}}
    }
    requestAnimationFrame(frame);return null
  }
}

const views={
  yulin:[-1151.12,-9529.38,-1.9145,.16],
  fangcao:[-1937.94,-9300.36,-.9194,.135],
  xiaotong:[-2103.78,-14001.95,1.7547,.16],
  hongxing:[577.45,-12799.09,.3629,.235,21],
  jincheng:[-4492.36,-4393.13,1.6125,.183],
  huayang:[-1956.8,3210.64,-.6418,.21],
  mianzhou:[-2118.57,9581.16,3.4228,.196],
  lake:[20.97,15982.35,2.5365,.191]
};
const addedViews=[
  ['tianfu',-480.775,5099.669,-1.2173,.1431,13,'l-16.158.12',-511.251,5088.423,16.1],
  ['huayang',-521.313,3475.137,-1.5957,.1109,16,'l-18.108.4h',-547.218,3475.782,11.5],
  ['nanhu',-2273.53,5912.348,1.5933,.0673,13,'l-69.184.0h',-2189.125,5914.25,18.7],
  ['yihang',-4609.126,6454.779,-1.7152,.1847,15,'l-146.201.6u',-4656.015,6461.598,26.8],
  ['beizhan',-549.248,-16878.972,-1.5641,.0795,13,'l-20.-528.56',-630.448,-16879.515,20.7],
  ['tianjia',800.401,-16395.369,-1.7422,.1332,14,'l23.-513.2t',761.98,-16388.719,17.5],
  ['yihuan',-1414.559,-10225.261,2.3343,.1349,13,'l-44.-319.6m',-1384.25,-10196.25,18.7],
  ['huaxing',391.167,-13088.691,-1.9666,.1413,13,'l10.-409.1l',350.965,-13071.892,20]
];
const cbmfViews=[
  ['tianfu-east',-477.359,3094.194,1.5446,.1501,13,'l-14.96.66',-431.75,3093,21.8],
  ['tianfu-west',-521.814,3454.987,-1.0587,.1694,16,'l-18.107.37',-546.25,3441.25,16.4],
  ['mianzhou',-1802.705,8106.878,2.804,.2073,13,'l-56.255.1q',-1782.985,8163.048,36.2],
  ['yunlong',-3633.698,8606.55,.8513,.1444,14,'l-113.268.0a',-3605.25,8581.625,18.2],
  ['xiamen',-118.745,13102.719,.1788,.0323,13,'l-4.407.0u',-107.157,13038.587,9.5],
  ['mingdu',-433.695,-5263.703,-1.5646,.1587,12,'l-16.-165.3j',-500.445,-5264.119,31.5],
  ['shaqiao',3937.914,-13430.793,1.2551,.1112,16,'l124.-421.0f',3973.75,-13442.5,14.9],
  ['dongcheng',-1432.85,-13974.077,.9092,.1365,13,'l-44.-438.54',-1393.197,-14004.953,21.8],
  ['shaocheng',-1742.903,-13077.967,-2.3357,.1357,13,'l-56.-408.0q',-1766.599,-13055.222,15.6]
];
const frontage=views=>views.flatMap(v=>['bldFrontage(...'+JSON.stringify(v)+')',':grab '+v[0]+'.png']);
const scenarios={
  supplement:()=>frontage(addedViews),
  cbmf:()=>frontage(cbmfViews),
  shots:()=>Object.entries(views).flatMap(([key,params])=>['bldSpot('+JSON.stringify(key)+','+params+')',':grab '+key+'.png']),
  map:()=>['bldSpot("Yulin",'+views.yulin+')','bldMap()',':grab map.png','bldMap(false,true)',':grab huayang.png','bldMap(true)',':grab credit.png'],
  racks:()=>Object.entries({...views,tianxian:[960.7,-12072.6,.4946],middle:[-217,-12940,1.9],niuwang:[1145,-12055,.55],
    renmin:[-860,-10280,2.7],northern:[-1531,-15742,.82],east:[3139,-11643,.98],west:[-4644,-12133,1.87]})
    .map(([key,params])=>'bldRacks('+JSON.stringify(key)+','+params+')'),
  bikes:()=>['bldBikes()',':until window.bldTrace','window.bldTrace','bldBay(7989)',':grab bike.png','bldBay(17479)',':grab tianxian.png'],
  walk:()=>[5283,7989,14913,40858,41211].flatMap(id=>['bldWalk('+id+')',':grab walking-'+id+'.png']),
  drive:()=>[[5283,9,273],[7989,9,120],[14913,13,1021],[40858,13,761],[41211,11,721]]
    .flatMap(params=>['bldRide('+params+')',':grab car-'+params[0]+'.png']),
  cruise:()=>[[5283,10,82],[7989,10,85],[14913,14,124],[41211,13,112]]
    .flatMap(p=>['bldCruise('+p+')',':until window.bldTrace','window.bldTrace',':grab cruise-'+p[0]+'.png']),
  performance:()=>['yulin','hongxing','mianzhou','lake','xiaotong'].flatMap(k=>[
    'bldSpot('+JSON.stringify(k)+','+views[k]+')','bldTime()',':until window.bldTrace','window.bldTrace'])
};
// The control disables registration in an isolated copy of the same build.
// This selects the pre-existing seeded lots while holding all other content,
// shader compilation and parsing of the package constant.
scenarios.control=scenarios.performance;
scenarios.prior=scenarios.supplement;
scenarios.beforeCbmf=scenarios.cbmf;
const mode=process.argv[2]||'shots';
const w=process.argv[3]||'1600',h=process.argv[4]||'900';
const root=process.env.CWW_JOB_RUNTIME||tmpdir();
const host=resolve(process.env.SHRJY_ROAD_HOST||join(root,'host','previewHost.exe'));
const output=join(root,'footprints');
mkdirSync(output,{recursive:true});
const dir=mkdtempSync(join(output,mode+'-'));
console.log(dir);
const raw=process.argv[5]?readFileSync(process.argv[5],'utf8'):build();
const digest=createHash('sha256').update(raw).digest('hex');
let script=unpack(raw);
if(mode==='control'){
  assert(script.includes('function prepareFootprints(){'));
  script=script.replace('function prepareFootprints(){','function prepareFootprints(){return;')
}
if(mode==='bikes'||mode==='racks'){
  assert(script.includes('return {init,nearLots,segments,'));
  script=script.replace('return {init,nearLots,segments,','return {bldSurvey:Survey,init,nearLots,segments,');
  assert(script.includes('const SharedBikes=(()=>'));
  const i=script.indexOf('const SharedBikes=(()=>');
  script=script.slice(0,i)+script.slice(i)
    .replace('function site(i,j){','function site(i,j,prior=false){')
    .replace('if(plans.has(key))','if(!prior&&plans.has(key))')
    .replace('verge=margin(p)','verge=prior?1.53:margin(p)')
    .replace('plans.set(key,rack)','if(!prior)plans.set(key,rack)')
    .replace('function clear(q){','function clear(q,staticOnly=false){')
    .replace('return !cars.some(c=>!c.dead','return staticOnly||!cars.some(c=>!c.dead')
    .replace('return {tick,reset}','return {tick,reset,site,margin,clear}')
}
if(mode==='cruise'){
  assert(script.includes('stepRoadCar(c,t,hero,dist2)'));
  script=script.replace('stepRoadCar(c,t,hero,dist2)','stepRoadCar(c,t,hero,dist2,hero?window.bldThrottle:null)')
}
const start=script.lastIndexOf('})();</script>');
assert(start>0);
const controller=readFileSync(new URL('scenarios/chengdu-roads.js',import.meta.url),'utf8');
const solver=controller.slice(controller.indexOf('function driveLeg('),controller.indexOf('function loops('))
  .replace('sim+=dt;now+=dt;stepRoadCar(c,dt,true,0,{steer,gas})',
    'sim+=dt;now+=dt;stepRoadCar(c,dt,true,0,{steer,gas});if(steps%24===0)R.update(c.x,c.z,c.y);if(steps%147===0){driveCam=c.a;display(dt)}')
  .replace('return {meters,road:',
    'driveCam=c.a;R.update(c.x,c.z,c.y);drain(c.x,c.z,c.y);display(dt);fence();return {...sample("ride",route[0].r.name),meters,road:');
assert(solver.includes('stepRoadCar(c,dt')&&solver.includes('drain(c.x'));
const driver=solver.replace('function driveLeg(','function* frameLeg(')
  .replace(/sim\+=dt;now\+=dt;stepRoadCar\(c,dt[^\r\n]+/,'window.bldThrottle={steer,gas};stepGame(dt);yield steps');
assert(driver.includes('yield steps'));
const harness='('+inGame.toString().replace('/* verified solver */',()=>solver+'\n'+driver)+')();';
const file=join(dir,'test.html'),steps=join(dir,'steps.txt');
writeFileSync(file,pack(script.slice(0,start)+harness+'\n'+script.slice(start)));
const carryOrb=mode==='performance'||mode==='control';
writeFileSync(steps,['bldStart('+!carryOrb+')',...scenarios[mode]()].join('\n'));
const proc=spawnSync(host,['test.html','steps.txt',w,h,'profile'],{encoding:'utf8',cwd:dir,windowsHide:true,timeout:240000,maxBuffer:8e6});
writeFileSync(join(dir,'host.log'),proc.stdout+'\n'+proc.stderr);
if(proc.error)throw proc.error;
const lines=proc.stdout.trim().split(/\r?\n/);
assert.equal(proc.status,0,proc.stderr);
assert.equal(lines.at(-1),'Check [[],0]',lines.at(-1));
const rows=lines.slice(1,-1).map(l=>JSON.parse(l)).filter(Boolean);
assert(!rows.some(row=>typeof row==='string'&&row.startsWith('ERROR')),JSON.stringify(rows.filter(row=>typeof row==='string')));
for(const item of rows)if(item.type==='plans'&&item.coordinates){
  const data=Buffer.from(item.coordinates,'base64');
  assert.equal(data.length,item.slots*12);
  writeFileSync(join(dir,'bike-slots.bin'),data);
  delete item.coordinates
}
writeFileSync(join(dir,'report.json'),JSON.stringify({digest,mode,w,h,rows},null,2));
assert(rows.length>1);
for(const row of rows){
  assert(!row.error,row.error);
  assert.equal(row.gl,0,JSON.stringify(row));
  assert(!row.bad&&!row.queued,JSON.stringify(row));
  if(row.type==='setup'){
    assert(mode==='control'?row.survey===0:row.survey>4000);
    console.log(row.gpu,row.canvas,row.tier,row.survey)
  }
  if(row.type==='frontage'){
    console.log(row.label,row.key,row.ndc,row.hit,row.origin,row.height);
    assert(!row.inside&&row.hud&&!row.bad,JSON.stringify(row));
    assert(row.ndc.every(q=>Math.abs(q)<.75),JSON.stringify(row));
    if(mode==='cbmf')assert(row.hit===row.key&&row.origin===2,JSON.stringify(row));
    else if(mode==='supplement')assert(row.hit===row.key&&row.origin===1,JSON.stringify(row));
    else assert(row.hit!==row.key,JSON.stringify(row))
  }
  if(row.type==='view'){
    assert(!row.inside,row.label);
    console.log(row.label,row.streamed,row.megabytes,row.triangles,row.calls,row.cold,row.load)
  }
  if(row.type==='racks')console.log(row.label,'site',row.prior,row.planned,'viable',row.before,row.after);
  if(row.type==='plans'){
    assert(/^[a-f0-9]{64}$/.test(row.digest));
    console.log('SHA-256 of all bicycle slots',row.digest)
  }
  if(row.type==='bikes'){
    console.log(row);
    assert(row.minimum>=1.5&&row.slots>100&&row.total>row.prior*.95);
    assert.equal(row.hits.length,0,'A new parcel blocks an existing bicycle slot')
    assert(row.regions.central.after>row.regions.central.before*.95)
  }
  if(row.type==='bay'){
    console.log(row.route,row.count,row.walked,row.drift);
    assert(row.count>=4&&row.drift<.15&&row.walked>14)
  }
  if(row.type==='walk'){
    console.log(row.label,row.walked,row.dy,row.wet,row.grove);
    assert(row.grove.seen===row.grove.hit&&(row.grove.gap===null||row.grove.gap>=1.5),JSON.stringify(row));
    assert(row.walked>16&&row.wet===0&&row.dy<.31&&row.grove.blocked.length===0,JSON.stringify(row))
  }
  if(row.type==='cruise')console.log('cockpit',row.hz,row.p95,row.cpu,row.frames,row.long,row.queuePeak,row.rebuilt);
  if(row.type==='ride'||row.type==='cruise'){
    console.log(row.road,row.len,row.goal,row.grade,row.lateral,row.oops);
    assert(!row.oops&&row.len>=row.goal-1&&row.wet===0&&row.grade<.48,JSON.stringify(row))
  }
  if(row.type==='map'){
    assert(row.gate==='map'&&row.scale>1&&row.credit);
    if(row.remote)assert(!row.before&&!row.after&&row.buildings>200)
  }
  if(row.type==='time')console.log('Hz',row.hz,'interval',row.interval,'cpu',row.cpu,'long',row.long)
}
