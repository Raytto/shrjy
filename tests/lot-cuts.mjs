// Exercise real courtyard geometry, render uploads, shell casts and repair.
import {build,pack,unpack} from '../build.mjs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

function exercise(){
  capturing=true;soundOn=false;
  const rn=RubbleNet;
  let site,b,t,stamp,origin,dir,q,viewTarget;
  const pt=(u,v,y)=>V(site.x+site.c*u-site.t*v,y,site.z+site.c*v+site.t*u);
  const ray=()=>CDPlaces.ray(origin,dir,12);
  function hash(){
    let n=17;
    for(const m of [t.mesh,t.close])if(m){
      const a=m.geometry.attributes.position.array,w=new Uint32Array(a.buffer,a.byteOffset,a.length);
      for(const v of w)n=Math.imul(n^v,16777619)>>>0
    }
    return n
  }
  function sync(){
    const c=player;
    CDRoads.update(c.x,c.z,c.y);
    CDPlaces.update(c.x,c.z,c.y);
    rn.tick(.016);display(.016);display(.016)
  }
  function frame(id,ms){
    sync();
    const hits=ray();
    return {id,ms,key:b.key,angle:dir.toArray(),pos:q?.p.toArray(),distance:hits?.d,next:hits?.o?.parcel?.key,
      near:CDPlaces.blocked(q.p.x,.14,q.p.z,.27,1.6,.39),stamp:hash(),same:hash()===stamp,
      neighbors:[t.mesh,t.close].filter(Boolean).map(m=>m.children.map(i=>[i.name,i.geometry.index.count])),
      cuts:b.ruptures,revision:b.cutRev,down:!!b.down,
      sheets:rn.stats().lots,parts:rubble.filter(h=>h.rigid&&h.workSite).length,
      errors:renderer.getContext().getError()}
  }
  window.cutBegin=()=>{
    beginGame(false,0,true);closeSheet(false);leaveLook(false);BasinRain.choose(1);setHour(13,true);
    mutedUI=true;syncUI();
    const style=document.createElement('style');style.textContent='body>*:not(#world){visibility:hidden!important}';document.head.append(style);
    site=CDPlaces.sites.find(s=>s.avenue===69);
    t=CDPlaces.frontages.get('a6902');b=t.lots[0];rn.reset();
    origin=pt(-10.31,-16.71,1.67);dir=pt(-10.31,-21,1.67).sub(origin).normalize();
    q=ray();if(!q||q.o.parcel!==b)throw Error('Missing wing '+q?.o?.parcel?.key);
    Object.assign(player,{x:origin.x,y:.162,z:origin.z,a:0,fly:false,ground:true,vx:0,vy:0,vz:0});
    viewTarget=q.p.clone();director={cam:pt(-9.32,-16.43,1.74),tar:viewTarget,fov:64,cinema:true};
    let k=0;do{CDRoads.update(player.x,player.z,player.y)}while(CDRoads.stats().queued&&++k<260);
    sync();stamp=hash();
    return frame('before',0)
  };
  window.cutProbe=(name,kind)=>{
    const t0=performance.now();
    if(name==='reset'||name==='strong')rn.reset();
    if(kind===1)smallHit(q.o,q.p,1);
    else if(kind)rn.lotHit(b,q.p,kind);
    if(name==='fall'){
      for(let j=0;j<7&&!b.down;j++)rn.lotHit(b,q.p,10);
      sim+=.1;rn.tick(.1);sim+=6;rn.tick(6);sim+=.1;rn.tick(.1)
    }
    const ms=performance.now()-t0;
    for(let i=0;i<(kind?36:150);i++){
      const dt=1/60;sim+=dt;rn.tick(dt);runDebris(dt);runEffects(dt)
    }
    return frame(name,ms)
  }
}
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'apertures-'));
console.log(dir);
const html=unpack(build()).replace('\n})();</script>',()=>'\n('+exercise+')();\n})();</script>');
const page=join(dir,'cut.html'),steps=join(dir,'steps.txt');
writeFileSync(page,pack(html));
const actions=['cutBegin()',':grab '+join(dir,'before.png')];
for(const [name,kind] of [['light',1],['strong',8],['fall',0],['reset',0]])actions.push('cutProbe("'+name+'",'+kind+')',':grab '+join(dir,name+'.png'));
writeFileSync(steps,actions.join('\n'));
const run=spawnSync(process.argv[2],[page,steps,'1240','718',join(dir,'profile')],{encoding:'utf8',windowsHide:true,timeout:110000,maxBuffer:3000000});
if(run.error)throw run.error;
writeFileSync(join(dir,'log.txt'),run.stdout+'\n'+run.stderr);
assert.equal(run.status,0,run.stderr+' '+run.stdout.slice(-700));
const raw=run.stdout.trim().split(/\r?\n/);
assert.equal(raw.at(-1),'Check [[],0]');
const data=raw.filter(s=>s.startsWith('{')).map(JSON.parse);
const [before,light,strong,fall,reset]=data;
assert.equal(data.length,5);assert(data.every(q=>q.errors===0));
assert.equal(before.near,true);assert(before.same);
for(const q of [light,strong]){
  assert(q.sheets.openSurfaces>0&&q.sheets.cutTriangles>0);
  assert(q.cuts.length===1&&!q.down);
  assert((q.distance||12)>before.distance+.5);
  assert(q.parts>0&&!q.same)
}
assert(light.near&&!strong.near);
assert(!fall.near&&fall.down&&fall.sheets.openSurfaces===0&&!fall.same);
assert.equal(reset.distance,before.distance);
assert(reset.same&&reset.sheets.openSurfaces===0&&reset.near&&!reset.down);
console.log('PASS cut size, real source fragments, firing through glass, player clearance, collapse and exact restoration',data.map(q=>[q.ms,q.distance,q.sheets.openSurfaces,q.parts]));
