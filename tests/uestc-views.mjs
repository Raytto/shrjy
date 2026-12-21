// Pass a previewHost executable or set SHRJY_QA_HOST to the matching qaHost.
// Runs the actual local game, its UI events and controller. No remote room.
import {build,pack,unpack} from '../build.mjs';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

function uestcProbe(){
  capturing=true;soundOn=false;
  const R=CDRoads,P=CDPlaces,checks=[];
  let site;
  const check=(ok,label)=>{if(!ok)checks.push(label)};
  const key=(code,down=true)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
  const point=(u,v,h=.046)=>V(site.x+site.c*u-site.t*v,h,site.z+site.c*v+site.t*u);
  const local=()=>[site.c*(player.x-site.x)+site.t*(player.z-site.z),site.c*(player.z-site.z)-site.t*(player.x-site.x),player.y].map(x=>+x.toFixed(3));
  function warm(q){
    shadowDirty=reflectDirty=true;let passes=0;
    do{R.update(q.x,q.z,q.y);passes++}while(R.stats().queued&&passes<180);
    P.update(q.x,q.z,q.y);
  }
  function place(a,b){
    Object.assign(player,{x:a.x,z:a.z,y:a.y,a:atan2(b.x-a.x,a.z-b.z),p:-.052,ground:true,swim:false,fly:false,vx:0,vy:0,vz:0,speed:0});
    warm(a);viewCamera(.04);display(.016)
  }
  function report(tag,other={}){
    const gl=renderer.getContext().getError(),render=renderer.info.render;
    check(gl===0,tag+' GL '+gl);
    return {tag,view:[W,H],tier:budget.tier,at:local(),gl,triangles:render.triangles,draws:render.calls,...other}
  }
  function start(){
    let cur=null;
    const lock=a=>{cur=a;document.dispatchEvent(new Event('pointerlockchange'))};
    Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>cur});
    document.exitPointerLock=()=>lock(null);canvas.requestPointerLock=()=>lock(canvas);
    beginGame(false,0,true);closeSheet(false);leaveLook(false);
    guard.touring=true;guard.nextIn=null;guard.learn=false;
    modeCam=0;mouseMode=false;touchUI=true;mutedUI=true;
    BasinRain.choose(1);setHour(13,true);syncUI();adjustBudget(W<900?1:3,'UESTC test',true);
    return 'ready'
  }
  function search(id,word){
    canvasOnly(false);
    const d=P.marks.find(d=>d.id===id);
    site=P.sites.find(s=>s.name===d.name);
    openAtlas();$('mapSearch').click();
    const field=$('roadName');field.value=word;field.dispatchEvent(new Event('input',{bubbles:true}));
    const button=$('roadMatches').querySelector('button');
    check(button?.querySelector('span')?.textContent===d.name,'search '+word);
    button?.click();
    check($('placeTitle').textContent===d.name,'selection '+word);
    const line=RouteLine.path({x:-165,z:191,a:0,y:.046,sp:0},d),end=line.pts.at(-1);
    check(line.pts.length>4&&line.pts.some(p=>p.road?.id>=53000),'route '+word);
    return report('route-'+id,{query:word,title:$('placeTitle').textContent,dist:line.dist,count:line.pts.length,walk:line.pts.some(p=>p.road?.id>=53000),
      last:end?hypot(end.x-d.a,end.z-d.b):null})
  }
  function travel(id){
    const d=P.marks.find(d=>d.id===id);
    $('pinBtn').click();
    check(pin===id,'mark '+id);
    openAtlas();
    check($('placeTitle').textContent===d.name,'pin '+id);
    $('travelBtn').click();
    check(hypot(player.x-d.a,player.z-d.b)<.1,'travel '+id);
    check(!gate&&!paused&&!obAt(player.x,player.y,player.z,.45,1.79,.25),'landing '+id);
    warm(player);display(.016);display(.016);
    return report('arrive-'+id)
  }
  function forward(code,n){
    key(code);
    let high=-Infinity;
    for(let i=0;i<n;i++){simulate(1/60);high=max(high,player.y)}
    key(code,false);for(let i=0;i<12;i++)simulate(1/60);
    display(.016);
    return +high.toFixed(2)
  }
  function landing(id,u,v){
    const origin=point(u,v,73),dir=V(0,-1,0);
    warm(origin);
    const q=scanRay(origin,dir,82,false);
    const tag='roof-'+id;
    check(q?.o?.parcel?.key===id,tag+' ray '+[q?.o?.parcel?.key,q?.o?.type]);
    if(q?.o?.parcel?.key!==id)return report(tag);
    const y=q.p.y;
    place(point(u,v,y+2.26),point(u,v-1,y+1));
    player.ground=false;
    for(let i=0;i<96;i++)simulate(1/60);
    const delta=player.y-y;
    check(player.ground&&abs(delta)<.13,tag+' landing '+[y,player.y]);
    check(obAt(player.x,y-.6,player.z,.2,1.79,.26),tag+' blocking');
    check(!obAt(player.x,player.y+.02,player.z,.2,1.79,.26),tag+' standing');
    return report(tag,{y,delta,ground:player.ground})
  }
  function damage(tag,from,to,id){
    const rn=RubbleNet;
    const tick=dt=>{sim+=dt;rn.tick(dt)};
    rn.reset();
    const a=point(...from),b=point(...to),dir=b.clone().sub(a).normalize();
    warm(a);
    const scan=()=>scanRay(a,dir,b.distanceTo(a)+.39,false);
    const hit=scan(),o=hit?.o,part=o?.parcel;
    const ok=id.startsWith('a')?part?.key===id:o?.cityProp&&o.roadPiece===id;
    check(ok,tag+' initial hit '+[o?.type,part?.key,o?.roadPiece,hit?.d]);
    if(!ok)return report(tag);
    let shots=0,partial=null;
    const address=part?.key||o.k+'#'+o.uid;
    const intact=()=>part?scan()?.o?.parcel===part:scan()?.o===o;
    // Once a ray enters the first cut, the same aim can be clear through
    // the wall. Retarget an actual neighbouring face of this parcel only.
    function target(){
      if(!part)return scan();
      for(const y of [0,.86,-.86,1.76,-1.76,2.69])for(let j=0;j<49;j++){
        const lateral=(j%2?-1:1)*ceil(j/2)*.91;
        const aim=V(b.x+dir.z*lateral,b.y+y,b.z-dir.x*lateral);
        const q=scanRay(a,aim.clone().sub(a).normalize(),aim.distanceTo(a)+.39,false);
        if(q?.o?.parcel!==part)continue;
        if(!part.ruptures?.some(c=>max(abs(q.p.x-c.x),abs(q.p.y-c.y),abs(q.p.z-c.z))<c.r+.025))return q
      }
    }
    while(shots<(part?.limit||1)&&!part?.down){
      const q=target();if(!q)break;
      if(!smallHit(q.o,q.p,1))break;
      shots++;
      if(part&&shots===1){
        const next=scan();
        partial={before:hit.d,after:next?.d??null,holes:part.ruptures?.length||0,layers:rn.stats().lots.openSurfaces};
        check(!part.down&&partial.holes===1&&partial.layers>0&&
          (!next?.o||next.d>hit.d+.12),tag+' opening '+JSON.stringify(partial))
      }
    }
    tick(.001);
    check(!intact()&&(part?part.down&&shots===part.limit:o.dead&&rn.propBroken(o.k,o.uid)),tag+' destruction '+shots);
    if(part){
      check(site.plots.every(t=>t.lots[0]===part||!t.lots[0].down),tag+' neighbour');
      tick(.29);tick(6)
    }else{
      const i=o.indices.array;
      for(let k=o.first;k<o.first+o.length;k++)if(i[k]!==i[o.first]){
        check(false,tag+' partial hide');break
      }
    }
    rn.reset();tick(.001);
    check(intact()&&(part?!part.down&&!part.ruptures?.length&&abs(scan().d-hit.d)<.02:
      !o.dead&&!rn.propBroken(o.k,o.uid)),tag+' repair');
    return report(tag,{address,shots,partial})
  }
  const clean=document.createElement('style');
  document.head.appendChild(clean);
  function canvasOnly(on){clean.textContent=on?'body>*:not(#world){visibility:hidden!important}':''}
  function view(tag,x,z,y,X,Z,Y,fov=60,hour=13){
    canvasOnly(true);
    setHour(hour,true);BasinRain.choose(1);mutedUI=true;
    const cam=point(x,z,y),tar=point(X,Z,Y);
    director={cam,tar,fov,cinema:true};
    try{
      warm(cam);display(.016);display(.016);
      return report(tag,{camera:[x,z,y,X,Z,Y,fov]})
    }finally{director=null}
  }
  function mobile(id){
    canvasOnly(false);
    const d=P.marks.find(d=>d.id===id);
    site=P.sites.find(s=>s.name===d.name);
    modeCam=0;touchUI=true;adjustBudget(1,'mobile school test',true);
    setHour(13,true);place(point(...(id===1682?[-18,157]:[1.63,94])),point(...(id===1682?[-2,43]:[.3,32])));
    display(.016);
    const bytes=m=>m.geometry.index.array.byteLength+
      Object.values(m.geometry.attributes).reduce((a,b)=>a+b.array.byteLength,0);
    const triangles=m=>m.geometry.index.count/3;
    const active=()=>[site.base.visible,site.detail.visible];
    const near=active();
    P.update(site.x+site.near+2,site.z);const medium=active();
    P.update(site.x+site.far+2,site.z);const far=active();
    P.update(player.x,player.z,player.y);
    check(near[0]&&near[1]&&medium[0]&&!medium[1]&&!far[0]&&!far[1],'lod '+id);
    return report('phone-'+id,{near,medium,far,base:triangles(site.base),detail:triangles(site.detail),
      mb:+((bytes(site.base)+bytes(site.detail))/1048576).toFixed(2)})
  }
  function timing(id){
    const start=performance.now(),deltas=[],submit=[];
    lab.done=false;lab.samples=null;
    let t0=start;
    function frame(){
      const t=performance.now();
      if(t0!==start)deltas.push(t-t0);
      t0=t;
      simulate(.016);display(.016);submit.push(performance.now()-t);
      if(deltas.length<97)return requestAnimationFrame(frame);
      function stat(values){
        const a=values.slice(-90).sort((x,y)=>x-y),q=p=>+a[floor(p*89)].toFixed(2);
        return {count:a.length,p50:q(.5),p95:q(.95),p99:q(.99),max:q(1),over50:a.filter(x=>x>50).length}
      }
      lab.samples=report('timing-'+id,{raf:stat(deltas),cpu:stat(submit)});
      lab.done=true
    }
    requestAnimationFrame(frame)
  }
  function traverse(tag,path){
    const points=[];
    for(const [x,z] of path){
      const q=point(x,z),dx=q.x-player.x,dz=q.z-player.z;
      player.a=atan2(dx,-dz);
      forward('KeyW',Math.round(hypot(dx,dz)/.03));
      const [u,v,y]=local();
      points.push([u,v,y]);
      if(hypot(u-x,v-z)>.8){check(false,tag+' blocked '+[u,v,y,x,z]);break}
    }
    return report(tag,{points})
  }
  function stairWalk(tag,a,b,expected){
    place(point(...a),point(...b));
    const climbed=traverse(tag,[b]);
    check(abs(climbed.at[2]-expected)<.19,tag+' height '+climbed.at[2]);
    const down=traverse(tag+'-return',[a]);
    check(abs(down.at[2])<.18,tag+' descent '+down.at[2]);
    return report(tag,{top:climbed.at,down:down.at})
  }
  function testPaths(){
    const lines=P.extras.flatMap(a=>a.walkLinks?.()||[]).filter(L=>hypot(site.x-L[0][0],site.z-L[0][1])<1500);
    let meters=0,water=0,n=0;
    const bad=[];
    for(const line of lines){
      let prev=true,left=-Infinity,top=-Infinity;
      for(let j=1;j<line.length;j++){
        const [x,z]=line[j-1],[X,Z]=line[j],d=hypot(x-X,z-Z),m=ceil(d/.425);
        meters+=d;
        for(let i=0;i<=m;i++){
          const u=mix(x,X,i/m),v=mix(z,Z,i/m);
          if(hypot(u-left,v-top)>135){warm(V(u,.06,v));left=u;top=v}
          const h=floorAt(u,.18,v,.31),wet=!!overWater(u,v);
          const obstruction=obAt(u,.12,v,.31,1.77,.38);
          const ok=Number.isFinite(h)&&abs(h)<.495&&!wet&&!obstruction;
          if(wet)water++;
          if(!ok&&prev)bad.push([+((u-site.x)*site.c+(v-site.z)*site.t).toFixed(2),
             +((v-site.z)*site.c-(u-site.x)*site.t).toFixed(2),h,wet,!!obstruction]);
          prev=ok;n++
        }
      }
    }
    check(lines.length>=8&&bad.length===0,'walk paths '+bad.length+' '+JSON.stringify(bad.slice(0,14)));
    return report('paths-'+site.avenue,{meters,water,n,bad})
  }
  window.lab={start,search,travel,view,mobile,timing,damage,landing,traverse,stairWalk,testPaths,checks};
}
const mobile=process.argv.includes('--mobile'),physics=process.argv.includes('--physics'),shahe=process.argv.includes('--shahe');
const id=shahe?1683:1682,word=shahe?'电子科技大学沙河校区':'电子科技大学清水河校区';
const host=resolve(process.env.SHRJY_QA_HOST.replace(/qaHost\.exe$/i,'previewHost.exe'));
const base=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'uestc');
mkdirSync(base,{recursive:true});
const dir=mkdtempSync(join(base,(shahe?'shahe-':'qingshui-')+(mobile?'mobile-':physics?'walk-':'views-')));
console.log(dir);
const html=unpack(build()),end=html.lastIndexOf('})();</script>');
assert(end>0);
const steps=['lab.start()'];
function action(name,...args){steps.push('lab.'+name+'(...'+JSON.stringify(args)+')')}
const snap=name=>steps.push(':wait 85',':grab '+name+'.png');
function view(name,...q){action('view',name,...q);snap(name)}
action('search',id,word);steps.push(':wait 260');snap(id+'-route');
action('travel',id);snap(id+'-arrival');
if(mobile){
  action('mobile',id);snap('phone-'+id);
  action('timing',id);steps.push(':until lab.done','lab.samples')
}else if(physics){
  if(shahe){
    action('traverse','shahe-court',[[-8,105],[-8,92],[0,59.32],[0,41.33],[0,39.2],[0,35.22]]);
    action('stairWalk','shahe-library-stairs',[-169,-1.58],[-174.17,-1.58],.91);
    action('landing','a8401',.5,22);action('landing','a8405',-181,0);
    action('damage','shahe-stone',[1.73,114,1.49],[1.73,106,1.49],'a8404');
    action('damage','shahe-hall',[12.31,80,18],[12.31,31,18],'a8401')
  }else{
    action('traverse','qing-gate',[[-7,344],[-7,323],[-6.21,306]]);
    action('stairWalk','qingshui-stairs',[-1.5,81],[-1.5,59.17],4.12);
    action('stairWalk','library-stairs',[-77,-389.46],[-93,-389.46],4.16);
    action('landing','a8301',-1.5,31);action('landing','a8308',-143,-387);
    action('damage','qing-hall',[13.5,81,19],[13.5,43,19],'a8301');
    action('damage','qing-library',[-65,-389,22],[-99,-389,22],'a8308')
  }
  action('testPaths')
}else if(shahe){
  view('shahe-stone',1.82,121.2,3.22,.45,50.71,8.31,36);
  view('shahe-main',-19,85,5,.44,33,10.7,48);
  view('shahe-library',-136,1.77,3.38,-181,0,7.1,45);
  view('shahe-ginkgo',-132.1,30.8,2,-131,-19,3.18,61,15);
  view('shahe-aerial',114,209,199,-26,-72,0,57);
  view('shahe-west',-13,-103,125,-169,-306,3,58)
}else{
  view('qingshui-gate',-2.16,381,4,-.2,329,5.12,54);
  view('qingshui-main',-12,147,6,-1.7,48,18.51,39);
  view('qingshui-front',-15.21,102,4.22,-1.5,54,12.1,61,15.5);
  view('qingshui-back',-65,-78,5.1,0,0,10.86,56);
  view('qingshui-ginkgo',96.93,-141,2.7,97,-313,4.62,61,15);
  view('qingshui-library',41,-390,66,-133,-389,9,46);
  view('qingshui-aerial',-52,422,315,3,-96,0,55);
  view('qingshui-sports',581,353,224,385,105,0,51)
}
steps.push('({checks:lab.checks})');
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
writeFileSync(join(dir,'test.html'),pack(html.slice(0,end)+'('+uestcProbe+')();\n'+html.slice(end)));
const p=spawnSync(host,['test.html','steps.txt',mobile?'852':'1360',mobile?'393':'765','profile'],{cwd:dir,encoding:'utf8',windowsHide:true,timeout:180000,maxBuffer:5000000});
const raw=(p.stdout||'')+'\n'+(p.stderr||'');
writeFileSync(join(dir,'host.log'),raw);
assert.equal(p.status,0,p.error?.message||raw.slice(-480));
const logs=raw.trim().split(/\r?\n/);
const data=logs.filter(s=>s.startsWith('{')).map(JSON.parse);
writeFileSync(join(dir,'report.json'),JSON.stringify(data,null,1));
console.log(JSON.stringify(data.filter(v=>!v.camera)));
const errors=logs.filter(s=>s.includes('ERROR'));
assert.equal(errors.length,0,errors.slice(0,3).map(s=>s.slice(0,310)).join('\n'));
assert.equal(logs.at(-1),'Check [[],0]');
assert.deepEqual(data.at(-1).checks,[]);
assert(data.some(x=>x.tag==='arrive-'+id));
if(mobile)assert.equal(data.find(x=>x.tag==='timing-'+id)?.raf?.count,90);
if(physics)assert(data.some(x=>x.tag.startsWith('paths-')&&x.n>500&&x.bad.length===0));
console.log('PASS',id,mobile?'touch':physics?'physics':'director');
