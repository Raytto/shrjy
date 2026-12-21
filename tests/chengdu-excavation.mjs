// Exercise the shipped shaders, ray traversal, rigid debris, suspension
// and a second terrain load after a distant camera jump. Local WebView only.
import {build,pack,unpack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,writeFileSync,statSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const root=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'city-earth');
mkdirSync(root,{recursive:true});
const dir=mkdtempSync(join(root,'render-'));
console.log('CITY CHECK',dir);
function inspect(){
  capturing=true;soundOn=false;
  let target,view,sceneID,radius,lower,errors=[];
  const error=console.error;
  console.error=(...s)=>{errors.push(s.map(String).join(' ').slice(-830));error(...s)};
  const dt=1/60;
  const draw=()=>{
    const old=director;director=view;camera.fov=view.fov;shaking=0;
    try{display(dt)}finally{director=old}
  };
  function position(i){
    beginGame(false,0,true);closeSheet(false);leaveLook(false);setHour(13,true);BasinRain.choose(1);
    sceneID=i;
    let [x,z,y,size]=[
      [-5629.3,-8295.3,0,6.7],
      [-5808.8,-8446.75,6.35,5.6],
      [-5821,-8372,0,5.6],
      [-4340.65,-8412.75,-6.625,2.75],
      // Kehua South Road, in the enclosed bore below the river.
      [180.25,-4947.7,-7.6,5.35]
    ][i];
    CDRoads.update(x,z,y);
    if(i===2){
      for(let j=0;j<170;j++){
        const a=j*2.4,d=Math.sqrt(j)*3.6,u=x+Math.cos(a)*d,v=z+Math.sin(a)*d;
        if(CDRoads.onRoad(u,v,0)||CDRoads.water(u,v)||CDRoads.blocked(u,0,v,7,2,.3))continue;
        x=u;z=v;break
      }
    }
    target=V(x,y,z);radius=size;
    const [a,b,c,fov]=i>=3?[0,3.75,6,51]:[7.1,7.7,8.2,49];
    view={cam:V(x+a,y+b,z+c),tar:target,fov};
    Object.assign(player,{x:x+a,y:y+b-1.65,z:z+c,a:atan2(-a,c),p:0,fly:true,ground:false});
    draw();seed=731;return state(0)
  }
  function state(stage){
    const {x,y,z}=target;
    const aim=()=>scanRay(V(x,y+(sceneID===3?2.2:1.6),z),V(0,-1,0),18,false);
    let n=0;
    if(stage===1)n=strain(target,radius,11,false);
    if(stage===3){
      CDRoads.update(1530,-14112,12);
      lower=CDRoads.earth.stats().drawn;
      CDRoads.update(x,z,y);
    }
    for(let j=0;j<(stage===1?12:stage===2?288:0);j++){
      sim+=dt;now+=dt;runDebris(dt);runEffects(dt);RubbleNet.tick(dt)
    }
    draw();
    const ray=aim();
    const {sourceVolume,volume,waiting,height,faces,blocks}=RubbleNet.stats();
    return {sceneID,stage,n,x,z,y,wheel:contactY(x,z,y,true),foot:floorAt(x,y,z,.28),
      ground:groundAt(x,z,y+.4),ray:ray?.p?.y,deck:bridgeTop(x,z,y+.3),pieces:rubble.length,
      sourceVolume,volume,waiting,height,faces,blocks,lower,earth:CDRoads.earth.stats(),
      gl:renderer.getContext().getError(),errors}
  }
  window.cityExcavation={position,state}
}
const source=unpack(build()),i=source.lastIndexOf('})();</script>');
assert(i>0);
writeFileSync(join(dir,'city.html'),pack(source.slice(0,i)+'\n('+inspect.toString()+')();\n'+source.slice(i)));
const steps=[];
for(let i=0;i<5;i++){
  steps.push('cityExcavation.position('+i+')',':grab '+i+'-before.png');
  for(let j=1;j<=3;j++)steps.push('cityExcavation.state('+j+')',':grab '+i+'-'+j+'.png');
}
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
const host=resolve(process.argv[2]||join(process.env.CWW_JOB_RUNTIME,'host','previewHost.exe'));
const r=spawnSync(host,['city.html','steps.txt','1180','664','profile'],{cwd:dir,windowsHide:true,timeout:165000,encoding:'utf8'});
const log=(r.stdout||'')+(r.stderr||'');
writeFileSync(join(dir,'result.log'),log);
assert.equal(r.status,0,r.error?.message||log.slice(-450));
const rows=log.trim().split(/\r?\n/);
assert.equal(rows.pop(),'Check [[],0]');
const states=rows.map(a=>JSON.parse(a));
assert(states.shift()[1]);
assert.equal(states.length,20);
for(const s of states){
  assert(s&&typeof s==='object',String(s));
  const tag=s.sceneID+'-'+(s.stage||'before'),why=JSON.stringify(s);
  assert(statSync(join(dir,tag+'.png')).size>5000);
  assert.equal(s.gl,0,why);assert.deepEqual(s.errors,[],why);
  if(!s.stage){assert.equal(s.earth.columns,0,why);continue}
  assert(s.earth.drawn&&s.earth.columns,why);
  if(s.stage===1){
    assert(s.n>0&&s.pieces>1,why);
    assert(s.ray<s.y-.6&&s.foot<s.y-.6&&s.wheel<s.y-.6,why);
    if(s.sceneID===4)assert(s.wheel<s.y-1.5&&Math.abs(s.foot-s.wheel)<.08,why);
  }else{
    assert.equal(s.waiting,0,why);
    assert(s.faces>0&&s.sourceVolume>7.8,why);
    assert(Math.abs(s.volume-s.sourceVolume)<.002,why)
  }
  if(s.stage===3)assert.equal(s.lower,0,why);
}
console.log('PASS',states.filter(s=>s.stage===1).map(s=>[s.sceneID,s.n,s.earth.drawn,s.ray,s.wheel]));
