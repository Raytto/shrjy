// Isolated, offline WebView2 exercise. All access to the sampler stays
// in the disposable copy. No map, game or account data gets written.
import {build,pack,unpack} from '../build.mjs';
import {mkdtempSync,mkdirSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

function exercise(){
  capturing=true;soundOn=false;
  const R=CDRoads,{OldHomes,seedLots,Survey,streetSides}=R.qaHome;
  const faces=new WeakMap(),draw=OldHomes.draw;
  OldHomes.draw=(g,b,...args)=>{
    const n=g.index.length;
    draw(g,b,...args);
    faces.set(b,(g.index.length-n)/3)
  };
  let seeded=null;
  window.homeStart=()=>{
    beginGame(false,0,true);closeSheet(false);leaveLook(false);
    BasinRain.choose(1);mutedUI=true;syncUI();adjustBudget(3,'street view test',true);
    const start=performance.now(),built=()=>[...R.tiles.values()].filter(t=>t.built).length;
    const before=built();
    let lots=0,eligible=0,selected=0;
    for(const t of R.tiles.values())if(t.replaced!==1)seedLots(t,b=>{
      lots++;
      const s=OldHomes.select(b);
      if(!b.office&&b.h<24&&OldHomes.levelsOf(b)>=2&&OldHomes.levelsOf(b)<=7)eligible++;
      if(!s)return;
      selected++;
      if(b.h>14&&((s>>>17)%5)<2&&(!seeded||hypot(b.x,b.z)<hypot(seeded.x,seeded.z))){
        const faces=streetSides(Survey.outline.call(b)[0]);
        if(faces[0]?.gap>5&&faces[0].gap<12)seeded=b
      }
    });
    return {lots,eligible,selected,before,after:built(),seeded:seeded&&[seeded.x,seeded.z],ms:round(performance.now()-start)}
  };
  window.homeView=(id,tag,d,u,eye,target,fov,hour,aim)=>{
    let b=seeded;
    if(id){
      const [x,z]=R.footprintCenter(id);
      const t=R.tiles.get(R.id(floor(x/R.tileSpan),floor(z/R.tileSpan)));
      Survey.decode(t.footprints,o=>{if(o.key===id)b=o});
      if(b?.key!==id)throw Error('Missing plot '+id)
    }
    const f=streetSides(Survey.outline.call(b)[0])[0];
    const {mx,mz,ux,uz,length}=f,s=OldHomes.select(b),n=round(length/3.35);
    const guard=((s>>>3)%n+1+(s>>>9)%max(1,n-1))%n;
    const dst=aim?(guard+.5)*length/n-length*.5:0;
    const x=mx+ux*(dst+u)+uz*d,z=mz+uz*(dst+u)-ux*d,X=mx+ux*dst,Z=mz+uz*dst;
    Object.assign(player,{x,z,y:eye-1.64,a:atan2(X-x,z-Z),fly:true,ground:false,vx:0,vy:0,vz:0});
    setHour(hour,true);
    let drain=0;
    do{R.update(x,z,eye);drain++}while(R.stats().queued&&drain<145);
    CDPlaces.update(x,z,eye);
    director={cam:V(x,eye,z),tar:V(X,target,Z),fov,cinema:true};
    try{display(1/60);display(1/60)}finally{director=null}
    const st=R.stats(),q=[...R.tiles.values()].find(t=>t.level===3&&t.lots.some(o=>o.x===b.x&&o.z===b.z));
    const obj=q?.lots.find(o=>o.x===b.x&&o.z===b.z);
    const pos=q?.mesh?.geometry.attributes.position.array;
    let nodes=0;
    for(let j=obj?.begin;j<obj?.end;j+=3)if(Number.isFinite(pos[j]))nodes++;
    let extra=0;
    for(const t of R.tiles.values())if(t.level===3)for(const o of t.lots)extra+=faces.get(o)||0;
    return {tag,id,selected:s,eye:[x,eye,z],tar:[X,target,Z],nodes,near:st.near,queued:st.queued,mb:round(st.bytes/1048576*100)/100,
      size:[innerWidth,innerHeight],extra,streamed:st.triangles,
      tris:renderer.info.render.triangles,calls:renderer.info.render.calls,gl:renderer.getContext().getError()}
  }
}
const base=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'old-homes');
mkdirSync(base,{recursive:true});
const dir=mkdtempSync(join(base,'view-')),host=resolve(process.env.SHRJY_QA_HOST||process.argv[2]);
console.log(dir);
const html=unpack(build()).replace('return {init,nearLots,segments,','return {qaHome:{OldHomes,seedLots,Survey,streetSides},init,nearLots,segments,');
const end=html.lastIndexOf('})();</script>');
assert(end>0&&html.includes('qaHome:{OldHomes'));
const a='l-31.-298.31',b='l-66.-305.2r',c='l-77.-313.1t';
const views=[
 [a,'garden',5.4,-2.6,1.69,4.96,55,13,1],
 [a,'road',15,-8,1.72,8.6,62,13,0],
 [a,'dusk',15,-8,1.72,8.6,62,19.58,0],
 [b,'brick',7.9,3,1.72,5.82,52,13,1],
 [b,'flowers',4.3,1.9,1.72,4.24,49,13,1],
 [b,'block',20.1,-4.4,2.2,8.5,54,13,0],
 [b,'lanterns',20.1,-4.4,2.2,8.5,54,21,0],
 [b,'far',64,18,19,11.2,43,13,0],
 [c,'grille',4.7,1.62,2.1,4.63,51,13,1],
 [c,'court',16.4,-4,1.72,8.52,64,13,0],
 [c,'light',16.4,-4,1.72,8.52,64,21,0],
 [null,'seed',8.5,-4,1.71,6,62,13,1],
 [null,'seed-wide',17,4,1.72,7.82,60,13,0],
 [b,'phone',5.8,1.92,1.72,4.74,55,14,1]
];
const steps=['homeStart()',...views.flatMap(q=>[...(q[1]==='phone'?[':viewport 844 390']:[]),
  'homeView(...'+JSON.stringify(q)+')',':grab '+q[1]+'.png'])];
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
writeFileSync(join(dir,'test.html'),pack(html.slice(0,end)+'('+exercise+')();\n'+html.slice(end)));
const r=spawnSync(host,['test.html','steps.txt',process.argv[3]||'1280',process.argv[4]||'720','profile'],{
  cwd:dir,encoding:'utf8',windowsHide:true,timeout:200000,maxBuffer:4000000});
writeFileSync(join(dir,'host.log'),r.stdout+'\n'+r.stderr);
if(r.error)throw r.error;
assert.equal(r.status,0,(r.stdout+' '+r.stderr).slice(-700));
const lines=r.stdout.trim().split(/\r?\n/);
assert.equal(lines.at(-1),'Check [[],0]');
const [counts,...images]=lines.filter(s=>s.startsWith('{')).map(JSON.parse);
console.log(counts);
assert(counts.eligible>50&&counts.before===counts.after&&counts.seeded);
assert(Math.abs(counts.selected/counts.eligible-.5)<.03);
assert.equal(images.length,views.length);
for(const im of images)assert(im.gl===0&&im.queued===0&&im.selected&&im.nodes>60&&im.mb<128&&im.extra>0&&im.extra<im.streamed,JSON.stringify(im));
assert.deepEqual(images.at(-1).size,[844,390]);
console.log('PASS',images.length,'views, peak street mesh MiB',Math.max(...images.map(i=>i.mb)));
