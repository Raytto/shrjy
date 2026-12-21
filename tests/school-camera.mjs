// Shared capture harness. Only the temporary page receives the camera
// instructions. The game draws its own character, scene, HUD and effects.
import {build,pack,unpack} from '../build.mjs';
import {createHash} from 'node:crypto';
import {mkdirSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

function campusFixture(walk){
  capturing=true;soundOn=false;
  function prepare(){
    let cur=null;
    const lock=a=>{cur=a;document.dispatchEvent(new Event('pointerlockchange'))};
    Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>cur});
    document.exitPointerLock=()=>lock(null);canvas.requestPointerLock=()=>lock(canvas);
    beginGame(false,0,true);closeSheet(false);leaveLook(false);
    if(!guard.rushMode)toggleRampage(true);
    guard.touring=true;guard.nextIn=null;guard.learn=false;guard.tipLeft=0;
    followBack=true;restorePerspective(null);mouseMode=false;touchUI=false;
    BasinRain.choose(1);budget.resolution=1;adjustBudget(6,'campus photo',true);
    beltPick(4,true,false,'fist');syncUI();return 'ready'
  }
  function street(){
    // Scene simulation supplies all actors. Projection tests do not claim
    // that a building or another walker cannot hide an actor from view.
    function screen(o,h){
      const p=V(o.x,o.y+h,o.z).project(camera);
      return p.z>0&&p.z<1&&abs(p.x)<1&&abs(p.y)<1
    }
    const nearby=o=>blip(o,player)<150;
    const walkers=crowd.filter(n=>!n.seated&&!n.pooled&&n.extra&&nearby(n)&&
      CDRoads.nearest(n.x,n.z,0,7)?.s.r.name==='文庙前街');
    const vehicles=cars.filter(c=>nearby(c)&&c.metroLane?.s.r.name==='文庙前街');
    return {sim,capacity:budget.bonus,active:locals.near,
      walkers:walkers.map(n=>({id:n.id,x:n.x,y:n.y,z:n.z,speed:n.speed,inView:screen(n,1)})),
      vehicles:vehicles.map(c=>({id:c.metroLane.serial,x:c.x,z:c.z,speed:c.sp,inView:screen(c,.6),
        reverse:!!c.metroLane.s.original}))}
  }
  function shoot(id,tag,from,to,hour,zoom=false,seconds=0){
    const s=CDPlaces.sites.find(d=>d.avenue===id);
    const point=([u,v,h])=>V(s.x+s.c*u-s.t*v,h,s.z+s.c*v+s.t*u);
    const a=point(from),b=point(to);
    mutedUI=false;director=null;
    setHour(hour,true);
    Object.assign(player,{x:a.x,z:a.z,y:a.y,a:atan2(b.x-a.x,a.z-b.z),
      p:atan2(b.y-a.y-1.73,hypot(b.x-a.x,b.z-a.z)),ground:true,swim:false,fly:false,vx:0,vy:0,vz:0,speed:0});
    shadowDirty=reflectDirty=true;
    let passes=0;
    do{CDRoads.update(a.x,a.z,a.y);passes++}while(CDRoads.stats().queued&&passes<180);
    CDPlaces.update(a.x,a.z,a.y);
    walkingView.reset();simulate(1/60);setAim(!!zoom);
    for(let i=0;i<18;i++)viewCamera(.05);
    syncUI();
    for(let i=0;i<4;i++)display(.03);
    if(seconds){
      for(let i=0;i<seconds*30;i++)simulate(1/30);
      display(.016);display(.016)
    }
    const batches=scene.children.filter(m=>m.isInstancedMesh&&m.name.startsWith('成都 · 石室 · '));
    const label=$('schoolChant'),head=V(player.x,player.y+1.73,player.z);
    const arm=camera.position.distanceToSquared(head),p=head.project(camera);
    return {tag,id,from,to,hour,fov:camera.fov,world:[player.x,player.y,player.z],eye:camera.position.toArray(),
      exposed:arm>4.24&&p.z>0&&p.z<1&&abs(p.x)<1&&abs(p.y)<1,
      place:$('streetPlace').textContent,geo:$('streetGeo').textContent,blocked:!!obAt(player.x,player.y,player.z,.31,1.73,.29),
      thirdPerson:modeCam===1&&!director,grounded:!!player.ground,fists:guard.slot===4&&!guard.orbMode,
      aim:aiming,version:$('gameVersion').textContent,
      visible:[s.base.visible,s.detail.visible],view:[W,H],size:[canvas.width,canvas.height],
      batches:batches.map(m=>[m.name,m.count]),caption:label&&!label.hidden?label.textContent:'',
      street:seconds?street():null,gl:renderer.getContext().getError(),draws:renderer.info.render.calls}
  }
  window.campusPhoto={prepare,shoot,walk}
}

const sha=data=>createHash('sha256').update(data).digest('hex');
export function captureCampus(folder,id,shots,walk=null){
  const args=process.argv.slice(2);
  const value=key=>args.find(x=>x.startsWith('--'+key+'='))?.slice(key.length+3);
  const root=process.env.CWW_JOB_RUNTIME||tmpdir(),base=join(root,folder);
  const host=resolve(args.find(x=>!x.startsWith('--'))||process.env.SHRJY_QA_HOST||join(root,'host','previewHost.exe'));
  const frozen=value('html'),expected=value('sha256');
  const html=frozen?readFileSync(resolve(frozen),'utf8'):build(),digest=sha(html);
  if(expected)assert.equal(digest,expected.toLowerCase(),'frozen game SHA256');
  const raw=unpack(html),end=raw.lastIndexOf('})();</script>');
  const version=raw.match(/id="gameVersion"[^>]*>V(\d+\.\d+\.\d+)</)?.[1];
  assert(version,'in-game version');assert(end>0,'missing game script');
  const view=args.includes('--contact')?[1440,810]:args.includes('--1440p')?[2560,1440]:[1920,1080];
  assert(shots.length,'empty shot selection');
  const names=shots.map(x=>x[0]);
  assert.equal(new Set(names).size,names.length,'duplicate frame id');
  const steps=['campusPhoto.prepare()'];
  for(const shot of shots){
    steps.push('campusPhoto.shoot(...'+JSON.stringify([id,...shot])+')',':wait 220',':grab '+shot[0]+'.png')
  }
  if(walk)steps.push('campusPhoto.walk()');
  mkdirSync(base,{recursive:true});
  const dir=mkdtempSync(join(base,'frame-'));
  console.log(dir);
  writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
  const instrumentation='('+campusFixture+')('+walk+');\n';
  writeFileSync(join(dir,'test.html'),pack(raw.slice(0,end)+instrumentation+raw.slice(end)));
  const p=spawnSync(host,['test.html','steps.txt',...view.map(String),'profile'],
    {cwd:dir,encoding:'utf8',windowsHide:true,timeout:180000,maxBuffer:5000000});
  const out=(p.stdout||'')+'\n'+(p.stderr||'');
  writeFileSync(join(dir,'host.log'),out);
  if(frozen)assert.equal(sha(readFileSync(resolve(frozen))),digest,'source changed during run');
  assert.equal(p.status,0,p.error?.message||out.slice(-640));
  const lines=out.trim().split(/\r?\n/);
  assert.equal(lines.at(-1),'Check [[],0]');
  assert.deepEqual(lines.filter(s=>s.includes('ERROR')).slice(0,2),[]);
  const data=lines.filter(s=>s.startsWith('{')).map(JSON.parse);
  const frames=data.filter(x=>x.tag!=='walk');
  assert.deepEqual(frames.map(x=>x.tag),names);
  for(const row of frames){
    const photo=readFileSync(join(dir,row.tag+'.png'));
    assert.equal(photo.subarray(0,8).toString('hex'),'89504e470d0a1a0a',row.tag+' PNG');
    assert.deepEqual(row.visible,[true,true],row.tag+' geometry');
    assert.equal(row.gl,0,row.tag+' GL');
    assert.equal(row.version,'V'+version,row.tag+' HUD version');
    assert.deepEqual(row.view,view,row.tag+' gameplay viewport');
    assert.deepEqual(row.size,view,row.tag+' native resolution');
    assert.deepEqual([photo.readUInt32BE(16),photo.readUInt32BE(20)],view,row.tag+' PNG dimensions');
    assert(row.thirdPerson&&row.exposed&&!row.blocked&&row.grounded&&row.fists,row.tag+' walking avatar with free hands');
    row.sha256=sha(photo);
    console.log(row.tag,row.geo,row.view.join('x'),row.sha256.slice(0,12))
  }
  writeFileSync(join(dir,'report.json'),JSON.stringify({version,sha256:digest,frozen:!!frozen,view,data},null,1));
  return {frames,walkResult:data.find(x=>x.tag==='walk')}
}
