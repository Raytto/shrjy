// Native WebView2 keyboard regression. Position once at each approach,
// then reach the top and leave it using the game's W/S event handler.
// Run with previewHost.exe. --low emulates touch layout at tier 1.
import {build,pack,unpack} from '../build.mjs';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
function exercise(){
  capturing=true;soundOn=false;
  const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){return {error:e.message,trace:e.stack?.slice(0,190)}}};
  let s,checks=[];
  const num=x=>Math.round(x*1000)/1000;
  function at(x,z,y=0){return V(s.x+x*s.c-z*s.t,y,s.z+x*s.t+z*s.c)}
  function loc(){
    const x=player.x-s.x,z=player.z-s.z;
    return [num(x*s.c+z*s.t),num(z*s.c-x*s.t),num(player.y)]
  }
  const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,key:code.slice(-1).toLowerCase(),bubbles:true,cancelable:true}));
  function view([x,z,h,X,Z,H,fov]){
    GameTips.reset();
    director={cam:at(x,z,h),tar:at(X,Z,H),fov,cinema:true};
    try{display(.016);display(.016)}finally{director=null}
    const err=renderer.getContext().getError();
    if(err)checks.push('gl '+err)
  }
  window.shuStart=safe(low=>{
    beginGame(false,0,true);closeSheet(false);leaveLook(false);BasinRain.choose(1);
    touchUI=low;mouseMode=false;modeCam=0;mutedUI=true;
    guard.tripCD=0;guard.touring=true;guard.nextIn=null;guard.learn=false;
    syncUI();adjustBudget(low?1:3,'Shuhua QA',true);setHour(13.47,true);
    s=CDPlaces.sites.find(q=>q.avenue===68);
    const q=at(89,16.25);
    Object.assign(player,{x:q.x,z:q.z,y:0,ground:true,fly:false,swim:false});
    let n=0;
    do{CDRoads.update(q.x,q.z,1);n++}while(CDRoads.stats().queued&&n<240);
    CDPlaces.update(q.x,q.z,1);shadowDirty=reflectDirty=true;
    const props=new Set(s.hit.map(a=>a.accessory).filter(Boolean));
    if([...props].some(p=>CityProps.find(p.k,p.uid)!==p))checks.push('prop address');
    return {stage:'start',low,tier:budget.tier,touchUI,viewport:[innerWidth,innerHeight],props:props.size,plots:s.plots.length}
  });
  const tests=[
    ['high',84,15.79,88.02,2.18,84.02,[83.08,17.41,4.14,87.22,15.79,1.89,61]],
    ['parallel-1',83.9,19.85,88.04,1.31,83.93,[91.04,16.47,3.54,87.48,20.32,1.43,63]],
    ['parallel-2',83.9,20.61,88.04,1.31,83.93,[89.9,16.24,2.68,87.77,20.28,1.34,61]],
    ['ladder',89.67,16.21,93.31,2.2,97.09,[94.76,21.71,4.48,93.31,16.3,1.83,59]]
  ];
  function press(name,to,z,phase){
    const code=loc()[0]<to?'KeyW':'KeyS',side=code==='KeyW'?1:-1;
    const from=loc();let n=0,peak=player.y,dz=0,step=0,stalled=0;
    key(code,true);
    if(!pressed.has(code))checks.push(name+' '+code+' ignored');
    try{
      for(;n<440&&side*(to-loc()[0])>.019;n++){
        const h=player.y,p=loc()[0];
        controlHero(1/60);
        peak=max(peak,player.y);dz=max(dz,abs(loc()[1]-z));step=max(step,abs(player.y-h));
        if(abs(p-loc()[0])<.0011)stalled++;else stalled=0;
        if(stalled>26)break
      }
    }finally{key(code,false)}
    for(let i=0;i<24;i++)controlHero(1/60);
    const end=loc();
    if(abs(end[0]-to)>.24||dz>.16||player.fly||player.swim||!player.ground||!n)checks.push(name+' '+phase+' '+end);
    return {stage:phase,name,from,end,code,n,peak:num(peak),step:num(step),dz:num(dz),ground:player.ground}
  }
  window.shuWalk=safe(()=>{
    // Begin at the exact destination returned by the map. Follow the W key
    // all the way across the school before reaching the first rung.
    const mark=CDPlaces.marks.find(q=>q.id===1646);
    Object.assign(player,{x:mark.a,z:mark.b,y:mark.feet,a:mark.yaw,p:.07,ground:true,fly:false,swim:false,vx:0,vy:0,vz:0,speed:0,step:0});
    pressed.clear();const start=loc(),turns=[];
    let n=0,dist=0;
    for(const [x,z] of [[-9.06,1.34],[-8,5],[12,9.24],[83.84,9.24],[83.84,15.79],[88.02,15.79]]){
      const [u,v]=loc(),d=Math.hypot(x-u,z-v);
      player.a=s.angle+Math.atan2(x-u,v-z);
      key('KeyW',true);
      try{
        const steps=Math.ceil(d/.021)+64;
        for(let k=0;k<steps;k++){
          const [X,Z]=loc();
          if((x-X)*(x-u)+(z-Z)*(z-v)<d*.129)break;
          controlHero(1/60);n++
        }
      }finally{key('KeyW',false)}
      for(let k=0;k<24;k++)controlHero(1/60);
      const [X,Z]=loc();
      dist+=Math.hypot(X-u,Z-v);turns.push(loc());
      if(Math.hypot(x-X,z-Z)>.18||!player.ground||player.fly||player.swim){
        checks.push('approach '+[x,z]+' '+loc());break
      }
    }
    if(player.y!==2.18)checks.push('approach missed bar');
    return {stage:'walk',n,dist:num(dist),start,turns}
  });
  window.shuUp=safe(i=>{
    const [name,x,z,top,h,,photo]=tests[i],q=at(x,z,.04);
    Object.assign(player,{x:q.x,z:q.z,a:s.angle+Math.PI/2,p:.084,y:.04,ground:true,fly:false,swim:false,vx:0,vy:0,vz:0,step:0,speed:0});
    pressed.clear();
    const result=press(name,top,z,'up');
    if(abs(player.y-h)>.03||result.step>.39)checks.push(name+' height '+player.y);
    modeCam=1;try{view(photo)}finally{modeCam=0}
    return result
  });
  window.shuDown=safe(i=>{
    const [name,,z,,,end]=tests[i];
    const result=press(name,end,z,'down');
    if(player.y>.17)checks.push(name+' exit '+player.y);
    return result
  });
  window.shuView=safe((args,hour)=>{
    const q=at(args[0],args[1],args[2]);Object.assign(player,{x:q.x,z:q.z,y:q.y-1.64,fly:true,ground:false});
    CDPlaces.update(q.x,q.z,q.y);setHour(hour,true);view(args);
    return {stage:'image',calls:renderer.info.render.calls,tri:renderer.info.render.triangles}
  });
  // Drive a second crossing with one game step per native animation frame,
  // the ordinary follow camera, actor rendering and third-person collision.
  window.shuFollow=safe(()=>{
    const q=at(89.67,16.21,.04);
    Object.assign(player,{x:q.x,z:q.z,a:s.angle+Math.PI/2,p:-.26,y:.04,ground:true,fly:false,swim:false,vx:0,vy:0,vz:0,step:0,speed:0});
    modeCam=1;setHour(13.6,true);window.shuResult=null;
    let prev=0,n=0,peak=0,tris=0,released=0;
    const ms=[],cpu=[],summary=values=>{
      const a=values.slice().sort((a,b)=>a-b);
      return [num(a[a.length>>1]),num(a[Math.floor(a.length*.95)]),num(a.at(-1)),a.filter(t=>t>33.4).length]
    };
    pressed.clear();key('KeyW',true);
    function animate(){
      try{
        const t=performance.now();
        controlHero(1/60);display(1/60);
        if(n>11){ms.push(t-prev);cpu.push(performance.now()-t)}
        prev=t;n++;peak=max(player.y,peak);tris=max(tris,renderer.info.render.triangles);
        if(!released&&loc()[0]>=97.02){key('KeyW',false);released=n}
        if(n<320&&(!released||n-released<24))return requestAnimationFrame(animate);
        if(!released)key('KeyW',false);
        if(!released||n>=320||!player.ground||player.y>.001||peak!==2.2)checks.push('follow '+loc()+' '+peak);
        window.shuResult={stage:'follow',peak,end:loc(),frames:ms.length,cpu:summary(cpu),interval:summary(ms),tris}
      }catch(e){
        key('KeyW',false);
        window.shuResult={error:e.message,trace:e.stack?.slice(0,200)}
      }
    }
    requestAnimationFrame(animate);return 'running'
  });
  window.shuEnd=()=>({stage:'end',checks})
}
const root=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'shu-yard-')),low=process.argv.includes('--low');
console.log(root);
const code=unpack(build()).replace('\n})();</script>',()=> '\n('+exercise.toString()+')();\n})();</script>');
const page=join(root,'game.html'),script=join(root,'calls.txt');
writeFileSync(page,pack(code));
const cmds=['shuStart('+low+')','shuWalk()'],grab=n=>cmds.push(':wait 96',':grab '+join(root,n+'.png'));
for(let j=0;j<4;j++){
  cmds.push('shuUp('+j+')');grab('climb-'+j);cmds.push('shuDown('+j+')')
}
for(const [name,at,hour] of [
  ['corner',[81.02,18.85,5.28,89.63,17.6,.68,65],14.5],
  ['bars',[96.74,21.7,3.5,90.23,16.9,1.32,69],13],
  ['mural',[89.92,6.27,2.47,97.81,12.12,1.91,58],13.05],
  ['table',[14,8.66,1.61,21.42,12.7,1.25,59],12.5],
  ['pond',[-28.87,-4.13,2.77,-18.21,-7.7,1.7,61],13],
  ['gate',[-11.1,-43.2,2.04,-15.13,-28.4,2.92,64],12.7],
  ['track',[96.32,9.52,19,52,-9,2,66],13],
  ['basketball',[27.1,-16,2.9,37,-7.42,1.59,66],13.2],
  ['stage',[50.52,1.17,2.3,52.43,14.61,2.85,68],16.9],
  ['willow',[-31.2,3.96,3.86,-21.6,-8.31,3.91,61],13.7],
  ['courtyard',[-42.3,-13.3,3.24,-13,-3,3.12,66],14.9],
  ['vines',[-11.5,1.84,2.37,1.59,10,1.89,61],15.9]
]){
  cmds.push('shuView('+JSON.stringify(at)+','+hour+')');grab(name)
}
cmds.push('shuFollow()',':until !!window.shuResult','window.shuResult','shuEnd()');writeFileSync(script,cmds.join('\n')+'\n');
const host=process.argv[2]||process.env.SHRJY_QA_HOST?.replace(/qaHost\.exe$/i,'previewHost.exe');
const args=[page,script,...(low?['844','390']:['1280','720']),join(root,'profile')];
const p=spawnSync(host,args,{encoding:'utf8',windowsHide:true,timeout:180000});
if(p.error)throw p.error;
writeFileSync(join(root,'report.txt'),p.stdout+'\n'+p.stderr);
const lines=p.stdout.trim().split(/\r?\n/),rows=lines.filter(s=>s.startsWith('{')).map(s=>JSON.parse(s));
for(const q of rows)if(q.stage!=='image')console.log(JSON.stringify(q));
assert.equal(p.status,0,p.stderr.slice(-300));assert.equal(lines.at(-1),'Check [[],0]');
assert.ok(rows.every(q=>!q.error));
assert.equal(rows.filter(q=>q.stage==='walk'&&q.dist>120).length,1);
assert.equal(rows.filter(q=>q.stage==='up'||q.stage==='down').length,8);
assert.equal(rows.filter(q=>q.stage==='follow'&&q.frames>200).length,1);
assert.deepEqual(rows.at(-1).checks,[]);
