// WebView2 exercise using the actual street, avatar movement, rendered
// geometry, sight rays and local damage path. Only the temporary page
// exposes the layout and camera controls used to gather the evidence.
import {build,unpack,pack} from '../build.mjs';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';

function test(){
  const R=CDRoads,{A,OldShops}=R.homeQA;
  let p,b,tile,recipe,frames=0,wall=0,oldY=0,peakStep=0,placed=false;
  const times=[],entered=[];
  const ensure=(ok,text)=>{if(!ok)throw Error(text)};
  const at=(u,d,y=0)=>V(...A.point(p,u,y,d));
  const to=(u,d)=>atan2(p.ux*u-p.uz*d,-p.uz*u-p.ux*d);
  const uv=()=>[A.U(p,player.x,player.z),A.D(p,player.x,player.z),player.y];
  const input=(code,down)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
  const index=()=>JSON.stringify(A.level(p,1).boxes);
  const marked=label=>tile.mesh?.children.some(m=>m.name.startsWith(label+' '+p.key));
  const loaded=()=>({entrance:marked('单元门'),solid:marked('住宅'),detail:marked('住宅陈设'),grilles:marked('防盗网')});
  function start(enabled){
    capturing=true;soundOn=!!enabled;
    let cursor=null;
    const lock=a=>{cursor=a;document.dispatchEvent(new Event('pointerlockchange'))};
    Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>cursor});
    document.exitPointerLock=()=>lock(null);canvas.requestPointerLock=()=>lock(canvas);
    beginGame(false,0,true);closeSheet(false);leaveLook(false);
    guard.touring=true;guard.nextIn=null;guard.learn=false;
    modeCam=0;mouseMode=false;touchUI=true;mutedUI=false;
    BasinRain.choose(1);setHour(13,true);syncUI();adjustBudget(3,'house test',true);
    return 'ready'
  }
  function hold(n=1){
    for(let i=0;i<n;i++){
      R.update(player.x,player.z,player.y+1.65);times.push(R.walkUps.stats().lastMs)
    }
  }
  function position(o,a){
    Object.assign(player,{x:o.x,y:o.y,z:o.z,a,p:-.138,vx:0,vy:0,vz:0,ground:true,fly:false,swim:false,speed:0});
    oldY=player.y;shadowDirty=reflectDirty=true;viewCamera(.06)
  }
  function init(key,low=false,studio=false){
    adjustBudget(low?1:3,'house test',true);modeCam=0;
    const [x,z]=R.footprintCenter(key);R.update(x,z,0);
    tile=R.tiles.get(R.id(floor(x/R.tileSpan),floor(z/R.tileSpan)));
    b=tile.lots.find(q=>q.key===key);
    p=A.plan(b);ensure(p,'no entrance '+key);
    ensure((studio?p.studio:p.count>=3)&&p.sides.includes(1),'wrong test plot '+key);
    recipe=studio?null:index();const shop=OldShops.plan(b);
    position(at(0,-2.22),to(0,1));
    for(let n=0;n<144;n++){
      R.update(player.x,player.z,1.69);if(!R.stats().queued)break
    }
    hold(26);CDPlaces.update(player.x,player.z,1.69);
    display(.016);
    ensure(!gate&&!paused&&loaded().solid&&loaded().entrance,'street not ready '+[key,gate,paused]);
    ensure(!obAt(player.x,0,player.z,.319,1.72,.39),'outside obstructed '+key);
    placed=true;
    return {tag:'entry',key,seed:p.seed,location:[p.x,p.z],h:p.h,floors:p.count,compact:p.compact,
      shop:shop?.id||'none',sides:p.sides,visible:loaded(),tier:budget.tier}
  }
  function simFrame(render=false){
    simulate(1/60);frames++;
    if(!player.swim&&!player.fly){
      peakStep=max(peakStep,abs(player.y-oldY));oldY=player.y
    }
    if(render)display(1/60);else if(frames%5===0)hold()
  }
  function walk(u,d,title){
    const target=at(u,d);let n=0;
    const distance=()=>hypot(player.x-target.x,player.z-target.z);
    const begin=distance();
    if(begin<.077)return;
    input('KeyW',true);
    try{
      while(distance()>.117&&n++<ceil(begin*42)+60){
        player.a=atan2(target.x-player.x,player.z-target.z);simFrame()
      }
    }finally{input('KeyW',false)}
    for(let i=0;i<18;i++)simFrame();
    ensure(distance()<.112,p.key+' '+title+' stalled '+uv()+' to '+[u,d,distance()]);
    ensure(!paused&&!gate,'returned to menu');wall+=begin
  }
  function summary(tag){
    const gl=renderer.getContext().getError(),v=R.walkUps.stats();
    ensure(!gl,'GL '+gl);
    const room=R.walkUps.room(player)?.tag||'street';
    return {tag,id:p.key,size:[W,H],at:uv().map(v=>+v.toFixed(3)),room,
      resident:v.floors,furnished:v.furnished,grilles:v.cages,triangles:v.triangles,
      calls:renderer.info.render.calls,mb:+(v.bytes/1048576).toFixed(3),gl}
  }
  function look(tag,u,d,y,U,D,Y,angle=68){
    hold(6);
    director={cam:at(u,d,y),tar:at(U,D,Y),fov:angle,cinema:true};
    try{display(.016);display(.016);return summary(tag)}finally{director=null}
  }
  function street(){return look('street',-2.67,-5.44,1.64,0,0,2.81)}
  function side(){return look('side',-6.85,-1.75,2.211,-3.08,-.092,p.h*1.512,69)}
  function studio(){
    walk(0,1.12,'studio');ensure(R.walkUps.room(player)?.tag.includes('客厅'),'studio entrance');
    const room=A.level(p,0).flats[0],aisle=room.split-.463;
    walk(0,aisle,'studio corridor');
    for(const i of [room.bed,1-room.bed]){
      const x=room.doors[i]-p.half;
      const threshold=room.rear&&i===room.bed?room.rear:room.split;
      walk(x,aisle,'studio door');walk(x,threshold+.432,'studio room');
      ensure(R.walkUps.room(player)?.tag.includes(i===room.bed?'卧室':'卫生间'),'studio room');
      walk(x,aisle,'studio out')
    }
    walk(0,aisle,'studio lobby');walk(0,-1.92,'studio street');
    return look('studio',0,.284,1.59,0,2.342,.977,89)
  }
  let trace,inputTiming;
  function roll(rebuild){
    window.readySeries=false;trace=[];
    modeCam=0;position(at(0,-2.22),to(0,1));display(1/60);
    let last=0,i=0,moving=false;
    function frame(stamp){
      try{
        if(i===6){
          // Evict just the near meshes in this block, as a tile LOD
          // change would do. The next frame must rebuild the doorway.
          if(rebuild)R.walkUps.retire(tile);
          // Time the first input separately from simulation and GPU draw.
          // The real keyboard handler may initialise audio synchronously.
          const original=bootSound,before=!!ac,context=window.AudioContext;
          let elapsed=0,contextMs=0;
          if(context)window.AudioContext=new Proxy(context,{construct(target,args){
            const start=performance.now();
            try{return Reflect.construct(target,args)}finally{contextMs=performance.now()-start}
          }});
          bootSound=(...args)=>{
            const start=performance.now();
            try{return original(...args)}finally{elapsed+=performance.now()-start}
          };
          const t=performance.now();
          try{input('KeyW',true)}finally{
            bootSound=original;if(context)window.AudioContext=context;
            inputTiming={before,after:!!ac,soundOn,inputMs:+(performance.now()-t).toFixed(3),
              audioMs:+elapsed.toFixed(3),contextMs:+contextMs.toFixed(3)}
          }
          moving=true
        }
        if(moving&&uv()[1]>.811){input('KeyW',false);moving=false}
        const begin=performance.now();simFrame(true);
        const ms=performance.now()-begin,s=R.walkUps.stats();
        if(i>=6)trace.push([stamp-last,ms,s.lastMs,uv()[1],s.built]);
        last=stamp;
        if(++i<122)requestAnimationFrame(frame);
        else{input('KeyW',false);window.readySeries=true}
      }catch(e){input('KeyW',false);window.readySeries=String(e)}
    }
    requestAnimationFrame(frame);return 'sampling'
  }
  function timing(rebuild){
    ensure(window.readySeries===true,window.readySeries);
    ensure(trace.length===116&&uv()[1]>.78&&uv()[1]<1.34,'timed entrance '+uv());
    const stats=a=>{a.sort((l,r)=>l-r);return [.5,.95,.99,1].map(x=>+a[min(a.length-1,floor(x*a.length))].toFixed(3))};
    const series=trace.map(q=>q.map(n=>+n.toFixed(3)));
    const crossing=trace.filter(q=>abs(q[3])<.61);
    position(at(0,-2.22),to(0,1));
    return {tag:'door-frame-times',key:p.key,rebuild,series,inputTiming,raf:stats(trace.map(q=>q[0])),
      crossing:stats(crossing.map(q=>q[0])),cpu:stats(trace.map(q=>q[1])),mesh:stats(trace.map(q=>q[2])),
      over:[33.4,50,100].map(n=>trace.filter(q=>q[0]>n).length)}
  }
  function firstPerson(tag,u,d,pitch=-.138){
    player.a=to(u,d);player.p=pitch;modeCam=0;display(.016);display(.016);
    return summary(tag)
  }
  function incoming(){
    walk(0,1.184,'entrance');walk(-.747,1.184,'before stairs');
    entered.push('lobby');return firstPerson('lobby',0,1,.094)
  }
  function ascend(){
    const e=p.turn+(p.short?.438:p.micro?.483:.624);
    walk(-.747,e,'first flight');
    ensure(abs(player.y-p.h*.5)<.04,'half landing '+uv());
    walk(.747,e,'turn');
    walk(.747,1.18,'second flight');
    ensure(abs(player.y-p.h)<.04,'first walk-up '+uv());
    entered.push('stairs');modeCam=1;player.a=to(1,0);player.p=-.149;
    display(.016);display(.016);
    return summary('upper')
  }
  function flat(){
    const room=A.level(p,1).flats.find(q=>q.side===1);
    walk(p.half+room.w*.43,1.15,'living room');
    ensure(R.walkUps.room(player)?.tag.includes('客厅'),'wrong living room');
    entered.push('living');modeCam=0;hold(8);
    return firstPerson('living',1,.27,-.21)
  }
  function living(){
    const room=A.level(p,1).flats.find(q=>q.side===1);
    return look('living-wide',p.half+.63,.545,p.h+1.62,p.half+room.w*.76,room.split*.67,p.h+.94,82)
  }
  function tv(){
    const room=A.level(p,1).flats.find(q=>q.side===1);
    return look('tv',p.half+room.w-1.32,1.102,p.h+1.54,p.half+.141,room.split*.69,p.h+.982,76)
  }
  function visit(bed){
    const f=A.level(p,1).flats.find(q=>q.side===1),aisle=f.split-.468;
    const i=bed?f.bed:1-f.bed,x=p.half+f.doors[i];
    if(bed)walk(p.half+f.w*.43,aisle,'corridor');
    walk(x,aisle,'door approach');
    walk(x,f.split+.443,bed?'bedroom':'bathroom');
    const label=bed?'卧室':'卫生间';
    ensure(R.walkUps.room(player)?.tag.includes(label),label+' label '+uv());
    entered.push(label);
    return firstPerson(bed?'bed':'bath',0,1,bed?-.424:-.566)
  }
  function back(){
    const f=A.level(p,1).flats.find(q=>q.side===1);
    walk(uv()[0],f.split-.468,'out of room')
  }
  function jumpTest(){
    const f=A.level(p,1).flats.find(q=>q.side===1);
    walk(p.half+f.w*.43,f.split-.468,'return corridor');
    walk(p.half+f.w*.43,1.187,'return lounge');
    input('Space',true);simFrame();input('Space',false);
    let y=player.y;
    for(let i=0;i<96;i++){simFrame();y=max(y,player.y)}
    ensure(y>p.h+.37&&y+1.7<2*p.h&&abs(player.y-p.h)<.035,'jump/clipping '+[y,p.h,player.y]);
    return {tag:'jump',y,top:2*p.h,feet:player.y}
  }
  function out(){
    const e=p.turn+(p.short?.438:p.micro?.483:.624);
    walk(.748,1.145,'cross threshold');walk(.748,e,'descend');
    walk(-.748,e,'landing return');walk(-.748,1.136,'downstairs');
    walk(0,1.136,'lobby');walk(0,-2.31,'outside');
    ensure(abs(player.y)<.08&&uv()[1]<-1.91,'cannot exit '+uv());
    entered.push('street');
    return firstPerson('exit',0,1,.086)
  }
  function leave(){
    position(at(0,-68),to(0,1));hold(3);
    ensure(loaded().solid,'resident floor evicted immediately');
    display(.016);return {tag:'delay',state:loaded()}
  }
  function rejoin(){
    hold(4);
    ensure(!loaded().solid&&!loaded().entrance&&!loaded().grilles,'orphan '+JSON.stringify(loaded()));
    position(at(.729,1.1,p.h),to(1,0));
    const before=performance.now();
    const height=floorAt(player.x,player.y,player.z);
    const pass=!obAt(player.x,p.h,player.z,.319,1.7,.39);
    const ms=performance.now()-before;
    hold(1);
    ensure(abs(height-p.h)<.045&&pass&&loaded().solid,'landing collision was late '+[height,p.h,pass]);
    hold(11);display(.016);
    ensure(index()===recipe&&loaded().detail,'recipe changed after re-entry');
    return {tag:'reload',at:uv(),ms,state:loaded()}
  }
  function wreck(){
    ensure(!Online.active&&!RubbleNet.active,'network not isolated');
    const point=at(p.door+.16,.021,1.34);
    const y=player.y;
    for(let i=0;i<300&&!b.down;i++)RubbleNet.lotHit(b,point,10);
    ensure(b.down,'collapse did not trigger');
    for(let j=0;j<36;j++){
      RubbleNet.tick(.17);
      for(let i=0;i<10;i++)simFrame()
    }
    hold(7);display(.016);
    const v=loaded();
    ensure(!Object.values(v).some(Boolean),'lingering interior');
    ensure(player.y<y-.69,'avatar held up by a deleted apartment '+[y,player.y]);
    ensure(R.lotFloor(player.x,p.h,player.z,.31)<p.h-.3,'ghost floor');
    const data=tile.mesh.geometry.attributes.position.array;
    for(let i=b.begin+1;i<b.end;i+=3)ensure(data[i]<-.21,'floating wall');
    return {tag:'collapse',before:y,after:player.y,state:v}
  }
  function repair(){
    RubbleNet.reset();position(at(0,-1.81),to(0,1));hold(24);display(.016);
    ensure(!b.down&&loaded().solid&&index()===recipe,'restore after repair');
    return {tag:'repair',state:loaded()}
  }
  function result(){
    const stats=a=>{a.sort((l,r)=>l-r);return [a.length,...[.5,.95,.99,1].map(x=>+a[min(a.length-1,floor(x*a.length))].toFixed(3))]};
    return {tag:'summary',simFrames:frames,entered,walked:+wall.toFixed(3),meshCpuMs:stats(times),peakStep}
  }
  window.walkTest={start,init,street,side,studio,roll,timing,incoming,ascend,flat,living,tv,visit,back,jumpTest,out,leave,rejoin,wreck,repair,result}
}
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'homes-live-'));
const host=resolve(process.env.SHRJY_QA_HOST||process.argv[2]).replace(/qaHost\.exe$/i,'previewHost.exe');
const body=unpack(build()).replace('return {init,nearLots,segments,','return {homeQA:{A:WalkUpPlan,OldShops},init,nearLots,segments,');
const n=body.lastIndexOf('})();</script>');
assert(n>0&&body.includes('homeQA:{A:WalkUpPlan'));
const steps=['walkTest.start('+process.argv.includes('--sound')+')'];
function call(s,shot){steps.push('walkTest.'+s);if(shot)steps.push(':grab '+shot+'.png')}
const probe=process.argv.includes('--quick'),shallow=process.argv.includes('--shallow'),micro=shallow||process.argv.includes('--micro');
for(const [k,small] of micro?[[shallow?'l83.-107.3p':'l-94.-124.00',true]]:[['l-46.-265.1c',false],['l-11.-214.71',true]]){
  if(small)steps.push(':viewport 844 390');
  const tag=small?'compact-':'';
  call('init('+JSON.stringify(k)+','+small+')',tag+'entry');call('street()',tag+'street');
  if(!small)call('side()',tag+'side');
  for(const rebuild of [false,true]){
    call('roll('+rebuild+')');steps.push(':until window.readySeries');call('timing('+rebuild+')')
  }
  call('incoming()',tag+'lobby');call('ascend()',tag+'upper');call('flat()',tag+'living');
  call('living()',tag+'living-wide');call('tv()',tag+'tv');
  call('visit(true)',tag+'bed');call('back()');call('visit(false)',tag+'bath');call('back()');
  call('jumpTest()');call('out()',tag+'exit');
  if(probe)break;
  if(!small){
    call('leave()');steps.push(':wait 6250');call('rejoin()','teleport');
    call('wreck()','collapse');call('repair()','repaired')
  }
}
if(!probe&&!micro){call('init("l375.-36.2o",true,true)');call('studio()','studio')}
if(micro){
  call('init("l-97.-87.0i",true,true)');call('studio()','small');
  call('init("l-94.-144.5b",true,true)');call('studio()','alley')
}
call('result()');
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
writeFileSync(join(dir,'walk.html'),pack(body.slice(0,n)+'('+test+')();\n'+body.slice(n)));
console.log(dir);
const r=spawnSync(host,['walk.html','steps.txt','1280','720','profile'],{cwd:dir,encoding:'utf8',windowsHide:true,timeout:180000,maxBuffer:3000000});
writeFileSync(join(dir,'host.log'),r.stdout+'\n'+r.stderr);
if(r.error)throw r.error;
const lines=r.stdout.trim().split(/\r?\n/);
const errors=lines.filter(s=>s.includes('ERROR'));
for(const s of errors.slice(0,4))console.log(s.slice(0,380));
const stats=lines.filter(l=>l.startsWith('{')).map(JSON.parse);
writeFileSync(join(dir,'evidence.json'),JSON.stringify(stats,null,1));
assert.equal(r.status,0,lines.at(-1));
assert.equal(errors.length,0);
assert.equal(lines.at(-1),'Check [[],0]');
assert.equal(stats.filter(s=>s.tag==='exit').length,probe||micro?1:2);
if(micro)assert.equal(stats.filter(s=>s.tag==='studio').length,2);
for(const {series,...row} of stats.filter(s=>s.tag==='door-frame-times'))console.log(row);
assert(stats.filter(s=>s.tag==='jump').every(s=>s.y+1.7<s.top));
assert(stats.every(s=>!s.gl));console.log(stats.at(-1));
console.log('PASS',stats.length,'observations');
