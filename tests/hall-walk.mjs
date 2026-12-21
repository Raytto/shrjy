// node tests/hall-walk.mjs [previewHost.exe] [--quick] [--html=offline.html]
import {build,pack,unpack} from '../build.mjs';
import {mkdirSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

function discoTest(){
  capturing=true;soundOn=false;
  function init(){
    let cur=null;
    const lock=a=>{cur=a;document.dispatchEvent(new Event('pointerlockchange'))};
    Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>cur});
    document.exitPointerLock=()=>lock(null);canvas.requestPointerLock=()=>lock(canvas);
    beginGame(false,0,true);closeSheet(false);leaveLook(false);
    guard.awaitStart=false;guard.touring=true;guard.nextIn=null;guard.learn=false;guard.tipLeft=0;
    followBack=true;restorePerspective(null);mouseMode=false;touchUI=false;
    BasinRain.choose(1);budget.resolution=1;adjustBudget(6,'mall',true);
    setHour(19.75,true);beltPick(0,true);syncUI();AtlasPlaces.sync();
    if(window.AudioContext&&!ac&&typeof AudioContext.prototype.setSinkId==='function'){
      initGameSound(new AudioContext({sinkId:{type:'none'}}));soundOn=true;bootSound()
    }
    return {tag:'init',rooms:[...DanceHall.inspect().rooms.values()].map(r=>[r.zone,r.name,r.d,r.w,r.live()]),
      list:AtlasPlaces.all.filter(p=>p.kind==='dance').map(p=>p.d.name)}
  }
  const current=()=>[...DanceHall.inspect().rooms.values()].find(r=>r.index===index);
  const key=(code,down=true)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
  let index=0;
  function photo(tag){
    const r=current();
    for(let i=0;i<7;i++)viewCamera(.061);
    syncUI();display(.025);display(.027);
    const q=StreetPlay.site('dance-'+r.zone),h=DanceHall.inspect(),p=AtlasPlaces.get(1860+index);
    const dx=player.x-r.x,dz=player.z-r.z;
    return {tag,index,welcomed:!!document.querySelector("#eveningPartner:not([hidden])"),x:dx*cos(r.angle)+dz*sin(r.angle),z:dz*cos(r.angle)-dx*sin(r.angle),
      y:player.y,ground:player.ground,blocked:!!obAt(player.x,player.y+.011,player.z,.285,1.69,.275),
      live:AtlasPlaces.live(p),selected:StreetPlay.inspect().selected?.id,cast:q?.cast?.length||0,
      dancing:!!h.dancing,beat:q?.beat,spin:q?.spin?.start,lights:h.spots,people:People.count(),sound:ac?.state,pulses:q?.band?.pulses,
      eye:camera.position.toArray(),size:[canvas.width,canvas.height],view:[W,H],gl:renderer.getContext().getError()}
  }
  function visit(i){
    index=i;
    const r=current();guard.tripCD=0;warpDistrict(1860+i);
    for(let i=0;i<55;i++){CDRoads.update(player.x,player.z,player.y);if(!CDRoads.stats().queued)break}
    CDPlaces.update(player.x,player.z,player.y);walkingView.reset();
    for(let i=0;i<10;i++)simulate(1/60);
    return photo('door')
  }
  function walk(){
    key('KeyW');
    for(let i=0;i<139;i++)simulate(1/60);
    key('KeyW',false);
    for(let i=0;i<14;i++)simulate(1/60);
    player.p=.024;return photo('enter')
  }
  function turn(){
    for(const [id,base] of [['play-e','E'],['play-f','F']]){
      // Joining changes the available moves. Show the new offer before spinning.
      syncUI();display(1/60);
      const letter=typeof SceneKeys==='undefined'?base:SceneKeys.label(id,base);
      if(!/^[EFRTG]$/.test(letter))throw Error('Missing dance action '+id);
      const code='Key'+letter;
      key(code);key(code,false);simulate(1/60)
    }
    return photo('join')
  }
  function floor(){
    player.a=current().angle-.25;player.p=-.052;
    simulate(1/60);return photo('twirl')
  }
  function leave(){
    key('KeyS');for(let i=0;i<33;i++)simulate(1/60);
    key('KeyS',false);simulate(1/60);
    const released=!DanceHall.inspect().dancing;
    const r=current(),[x,z]=r.point(r.w+2,-r.d*.5);
    Object.assign(player,{x,z});StreetPlay.tick(1/60);
    return {...photo('wall'),released}
  }
  window.disco={init,visit,walk,turn,floor,leave}
}
const rt=process.env.CWW_JOB_RUNTIME||tmpdir(),base=join(rt,'hall');
const host=resolve(process.argv[2]||join(rt,'host','previewHost.exe'));
mkdirSync(base,{recursive:true});const dir=mkdtempSync(join(base,'view-'));console.log(dir);
const quick=process.argv.includes('--quick'),source=process.argv.find(s=>s.startsWith('--html='))?.slice(7);
const raw=unpack(source?readFileSync(resolve(source),'utf8'):build()),end=raw.lastIndexOf('})();</script>');
assert(end>0);
const steps=['disco.init()',':wait 120'];
for(let i=0;i<1;i++){
  steps.push('disco.visit('+i+')','disco.walk()');
  if(!quick||!i)steps.push(':wait 180',':grab room'+i+'.png');
  steps.push('disco.turn()',':wait 628','disco.floor()');
  if(!quick||!i)steps.push(':wait 180',':grab spin'+i+'.png');
  steps.push('disco.leave()')
}
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
writeFileSync(join(dir,'test.html'),pack(raw.slice(0,end)+'('+discoTest+')();\n'+raw.slice(end)));
const p=spawnSync(host,['test.html','steps.txt',quick?'912':'1600',quick?'513':'900','profile'],
  {cwd:dir,encoding:'utf8',windowsHide:true,timeout:150000,maxBuffer:5e6});
const out=(p.stdout||'')+'\n'+(p.stderr||'');
writeFileSync(join(dir,'host.log'),out);
assert.equal(p.status,0,p.error?.message||out.slice(-640));
const lines=out.trim().split(/\r?\n/),data=lines.filter(s=>s.startsWith('{')).map(JSON.parse);
writeFileSync(join(dir,'report.json'),JSON.stringify(data,null,1));
assert.equal(lines.at(-1),'Check [[],0]');
assert.deepEqual(lines.filter(s=>s.includes('ERROR')).slice(0,2),[]);
assert.deepEqual(data[0].rooms.map(r=>r[0]),[123]);assert.deepEqual(data[0].list,['晚风舞厅']);
assert.equal(data.length,6);
for(const p of data.slice(1)){
  const label=p.index+' '+p.tag;
  assert.equal(p.gl,0,label);assert(p.live,label);assert.deepEqual(p.size,p.view);
  assert.equal(p.welcomed,p.tag==='enter',label+' partner dialogue');
  if(p.tag==='wall'){assert(p.released,label);assert.equal(p.lights,0,label);continue}
  assert(!p.blocked&&p.ground,label);assert.equal(p.cast,17,label);assert.equal(p.lights,29,label);
  if(p.tag==='door'){assert(Math.abs(p.z-1.15)<.09,label);continue}
  assert(p.z<-1.25,label+' inside');
  assert.equal(p.selected,'dance-123',label);
  if(p.tag!=='enter'){assert(p.dancing,label);assert(p.spin>=0,label)}
  if(p.tag==='twirl'&&p.sound==='running')assert(p.pulses>=2,label+' audible');
  console.log(label,p.z,p.beat,p.sound,p.pulses,p.people)
}
