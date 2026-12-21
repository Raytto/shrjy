// Run against the real game and its shipped renderer. For every wing, shoot
// a reachable piece of the visible facade, measure the volume of the panels
// at first contact and compare it to the mass and the final height field.
import {build,pack,unpack} from '../build.mjs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdtempSync,writeFileSync,mkdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import parcels from '../hosting/online/rubble-avenue.mjs';
const keys=Object.keys(parcels);
assert(keys.includes('a2101')&&keys.includes('a3304')&&keys.includes('a3501')&&keys.includes('a4301')&&keys.includes('a4901'));
const files=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'rubble');
mkdirSync(files,{recursive:true});
const dir=mkdtempSync(join(files,'avenue-damage-'));
console.log(dir);
function exercise(){
  capturing=true;soundOn=false;
  const rn=RubbleNet;
  function check(q,text){if(!q)throw Error(text)}
  function point(b){
    for(const lift of [.5,.09,.94])for(const s of b.skins){
      const gt=V(s.x+s.ux*s.w*.5+lift*(s.stepX||0),s.y+.5*s.dy+lift*.5*(s.h0+s.h1),s.z+s.uz*s.w*.5+lift*(s.stepZ||0));
      const dir=V(-s.nx,0,-s.nz);
      for(const step of [2,4,8,14]){
        const src=gt.clone().addScaledVector(dir,-step),q=CDPlaces.ray(src,dir,step+4);
        if(q?.o.parcel===b)return {src,q,dir,step}
      }
    }
  }
  function hash(tile){
    const b=tile.lots[0];
    let self=17,other=29;
    for(const [mesh,s] of [[tile.mesh,b],[tile.close,b.near]]){
      if(!mesh)continue;
      const p=mesh.geometry.attributes.position.array,v=new Uint32Array(p.buffer,p.byteOffset,p.length);
      for(let i=0;i<v.length;i++){
        if(i>=s.begin&&i<s.end)self=Math.imul(self^v[i],16777619)>>>0;
        else other=Math.imul(other^v[i],16777619)>>>0
      }
    }
    return {self,other}
  }
  function measure(mesh){
    const v=mesh.geometry.attributes.position.array;
    let total=0,low=1,high=0;
    const sub=(a,b)=>V(v[a]-v[b],v[a+1]-v[b+1],v[a+2]-v[b+2]);
    for(let n=0;n<v.length;n+=24){
      const a=sub(n+3,n),b=sub(n+6,n),c=sub(n+9,n),frag=sub(n+12,n);
      total+=abs((a.cross(b).dot(frag)+b.cross(c).dot(frag))*.5);
      const thickness=frag.length();low=min(low,thickness);high=max(high,thickness)
    }
    return {total,low,high,count:v.length/24}
  }
  function tick(dt){sim+=dt;rn.tick(dt)}
  window.testWing=(key,low)=>{
    const t=CDPlaces.frontages.get(key),b=t.lots[0],before=hash(t),tier=budget.tier;
    const frame=point(b);
    check(frame,key+' has no reachable outer face');
    const {src,dir,step,q}=frame;
    camera.position.copy(src);
    const can=()=>CDPlaces.ray(src,dir,step+4)?.o?.parcel===b;
    rn.reset();tick(.002);
    if(low)budget.tier=1;
    check(smallHit(q.o,q.p,1),key+' small hit');
    const afterLight=CDPlaces.ray(src,dir,step+4);
    check(!b.down&&b.ruptures?.length===1,key+' first impact must only make a local cut');
    check(!afterLight||afterLight.o.parcel!==b||afterLight.d>q.d+.05,
      key+' first impact did not let a second ray through '+[q.d,afterLight?.d]);
    while(!b.down)check(rn.lotHit(b,q.p,8),key+' damage');
    tick(.0002);
    const flying=rn.stats(),shell=t.mesh.children.at(-1);
    check(shell&&flying.lots.sheets&&!can(),key+' no separate panels '+JSON.stringify(flying.lots));
    const v=measure(shell);
    check(v.high<.196&&v.low>.190,key+' thickness '+JSON.stringify(v));
    tick(.3);tick(6);tick(.2);
    const end=rn.stats(),target=b.area*.193,during=hash(t);
    check(!can()&&during.self!==before.self&&during.other===before.other,key+' touched another building');
    check(!end.waiting&&!end.lots.sheets&&!end.lots.animationBytes&&!t.mesh.children.length,key+' panel leak');
    const p=end.peak;
    check(p&&abs(rn.surface(p[0],p[2],p[1],-2)-p[1])<.002,key+' contact field');
    rn.reset();budget.tier=tier;
    const cleared=rn.stats(),after=hash(t);
    check(can()&&!b.ruptures&&Math.abs(CDPlaces.ray(src,dir,step+4).d-q.d)<.0002&&!cleared.volume&&!cleared.cells&&!cleared.lots.bytes&&
      before.self===after.self&&before.other===after.other,key+' reset');
    return {key,low,v,target,height:end.height,saved:end.sourceVolume,volume:end.volume,gl:renderer.getContext().getError()}
  };
  window.initTour=()=>{
    beginGame(false,0,true);closeSheet(false);leaveLook(false);BasinRain.choose(1);mutedUI=true;syncUI();
    return CDPlaces.frontages.size
  };
  window.showStory=(n)=>{
    const b=CDPlaces.frontages.get('a2101').lots[0];
    if(n===0){
      rn.reset();tick(.02);
      CDRoads.update(b.x,b.z,4);
      setHour(17,true);
      Object.assign(player,{x:b.x-53,y:6,z:b.z-23,fly:true,ground:false})
    }
    if(n===1){
      const q=scanRay(V(b.x-32,19.76,b.z),V(1,0,0),28,false);
      check(q?.o.parcel===b,'real ray missed facade');
      for(let i=0;i<ceil(b.limit/8);i++)strain(q.p,6.42,12.24,false);
      check(b.down,'blast missed facade');tick(.045)
    }
    if(n>1)for(let i=0;i<[0,0,33,38,87][n];i++){
      tick(.028);runDebris(.028);runEffects(.028)
    }
    const close=n>=4;
    director={cam:V(b.x-(close?37:104),close?5.5:19,b.z-(close?17:70)),tar:V(b.x,close?4:45,b.z),fov:66,cinema:true};
    try{display(1/60)}finally{director=null}
    const s=rn.stats();
    return {frame:n,sheets:s.lots.sheets,faces:s.faces,volume:s.volume,gl:renderer.getContext().getError()}
  }
}
const html=unpack(build()).replace('\n})();</script>',()=>'\n('+exercise+')();\n})();</script>');
const page=join(dir,'tour.html'),steps=join(dir,'steps.txt'),sequence=['initTour()'];
writeFileSync(page,pack(html));
for(const k of keys)for(const low of [false,true])sequence.push('testWing('+JSON.stringify(k)+','+low+')');
for(let i=0;i<5;i++)sequence.push('showStory('+i+')',':grab '+join(dir,'frame'+i+'.png'));
writeFileSync(steps,sequence.join('\n'));
const run=spawnSync(process.argv[2],[page,steps,'1088','612',join(dir,'profile')],{encoding:'utf8',windowsHide:true,timeout:320000,maxBuffer:3000000});
if(run.error)throw run.error;
writeFileSync(join(dir,'log.txt'),run.stdout+'\n'+run.stderr);
assert.equal(run.status,0,run.stderr+' '+run.stdout.slice(-550));
const raw=run.stdout.trim().split(/\r?\n/);
assert.equal(raw.at(-1),'Check [[],0]');
const data=raw.slice(1,-1).map(JSON.parse);
const count=data.shift(),story=data.splice(-5);
assert.equal(count,keys.length);
assert.equal(data.length,2*keys.length);
assert.ok(story[0].volume===0&&story[1].sheets>30&&story[2].sheets>30&&story[4].volume>1200&&story[4].faces&&!story[4].sheets);
const errors=[0,0,0],sum=[0,0,0,0];
for(const row of data){
  const values=[row.v.total,row.saved,row.volume];
  assert.ok(row.gl===0&&row.height>.15&&row.v.count>6,JSON.stringify(row));
  for(let i=0;i<3;i++){
    const e=Math.abs(values[i]/row.target-1);
    errors[i]=Math.max(errors[i],e);
    assert.ok(e<.002,JSON.stringify(row));
    if(!row.low)sum[i]+=values[i]
  }
  if(!row.low)sum[3]+=row.target
}
console.log('PASS all landmark wings, 2 detail settings, conserved volume, collision, adjacency and free reset',JSON.stringify({count,sum,errors,story}));