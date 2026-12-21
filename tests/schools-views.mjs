// Pass a previewHost executable or set SHRJY_QA_HOST to the matching qaHost.
// Runs the actual local game, its UI events and controller. No remote room.
import {build,pack,unpack} from '../build.mjs';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

function schoolProbe(){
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
    BasinRain.choose(1);setHour(13,true);syncUI();adjustBudget(3,'school',true);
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
    const line=RouteLine.path(player,d),end=line.pts.at(-1);
    check(line.pts.length>1,'route '+word);
    return report('route-'+id,{query:word,title:$('placeTitle').textContent,dist:line.dist,count:line.pts.length,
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
  function gateWalk(id){
    const peak=forward('KeyW',631);
    const [x,z]=local();
    check(id===1647?z<81&&peak>.95:z> -22,'portal '+id+' '+[x,z,peak]);
    const arrival=local();
    forward('KeyS',664);
    const out=local();
    check(id===1647?out[1]>96:out[1]<-32,'egress '+id+' '+out);
    return report('walk-'+id,{arrival,peak})
  }
  function longWalk(tag,x,z,X,Z,steps){
    place(point(x,z),point(X,Z));
    const peak=forward('KeyW',steps),[u,v]=local();
    const dist=hypot(u-x,v-z);
    check(dist>hypot(X-x,Z-z)-.5,tag+' '+dist);
    return report(tag,{dist,peak})
  }
  function landing(id,u,v){
    const origin=point(u,v,38),dir=V(0,-1,0);
    warm(origin);
    const q=scanRay(origin,dir,42,false);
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
  function followRoof(tag){
    canvasOnly(true);
    modeCam=1;player.p=-.32;
    for(let i=0;i<12;i++){simulate(1/60);display(.016)}
    check(player.ground&&player.y>7,tag+' footing');
    modeCam=0;
    return report(tag)
  }
  function damage(tag,from,to,id){
    const rn=RubbleNet;
    const tick=dt=>{sim+=dt;rn.tick(dt)};
    setHour(13,true);
    rn.reset();
    const a=point(...from),b=point(...to),dir=b.clone().sub(a).normalize();
    warm(a);
    const scan=()=>scanRay(a,dir,b.distanceTo(a)+.39,false);
    const hit=scan(),o=hit?.o,part=o?.parcel;
    const ok=id.startsWith('a')?part?.key===id:o?.cityProp&&o.roadPiece===id;
    check(ok,tag+' initial hit '+[o?.type,part?.key,o?.roadPiece,hit?.d]);
    if(!ok)return report(tag);
    let shots=0;
    const address=part?.key||o.k+'#'+o.uid;
    const intact=()=>part?scan().o?.parcel===part:scan().o===o;
    if(site.avenue===69){
      check(SchoolSafety.active()&&SchoolSafety.protectedTarget(o),tag+' protected address');
      check(!smallHit(o,hit.p,1)&&intact()&&!rn.stats().sites,tag+' noon hit blocked')
    }
    setHour(15,true);
    check(!SchoolSafety.active(),tag+' event closed');
    while(shots<(part?.limit||1)&&intact()){
      const q=scan();
      if(!smallHit(q.o,q.p,1))break;
      shots++
    }
    tick(.001);
    check(!intact()&&(part?part.down:o.dead&&rn.propBroken(o.k,o.uid)),tag+' destruction '+shots);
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
    check(intact()&&(part?!part.down:!o.dead&&!rn.propBroken(o.k,o.uid)),tag+' repair');
    return report(tag,{address,shots})
  }
  function follow(tag,path){
    // Only change heading at the bends. Walk the real controller starting
    // from the map arrival, including stairs, intermediate landings and exits.
    const points=[];
    let peak=player.y;
    for(const [x,z] of path){
      const q=point(x,z),dx=q.x-player.x,dz=q.z-player.z;
      player.a=atan2(dx,-dz);
      peak=max(peak,forward('KeyW',Math.round(hypot(dx,dz)/.03)));
      const [u,v,y]=local();
      points.push([u,v,y]);
      if(hypot(u-x,v-z)>.8){check(false,tag+' blocked '+[u,v,y,x,z]);break}
    }
    const threshold={'skywalk-west-south':5.85,'rainbow-river':2.44,'library-desk':.15,
      'gallery-north':14.67,'gallery-south':14.67,'gate-east':.975,'gate-west':.975,
      'door-class-return':14.67};
    check(peak>threshold[tag]&&player.y<.3,tag+' grade '+[peak,player.y]);
    return report(tag,{points,peak})
  }
  function schoolTour(){
    const initial=local();
    check(initial[1]>96,'start on Wenmiao Front St');
    const route=[[41.3,79.3],[33,79],[37,7.2],[3,4.6],[-5.1,10.7],[-5.69,16.49],[-13.1,16.49]];
    for(let k=0;k<4;k++)route.push([-13.1,14.09],[-20.24,14.09],[-20.24,12.05],[-13.1,12.05],[-13.1,16.49]);
    // Cross the fifth-floor link gallery and use both open doors in a6902.
    route.push([-29.59,16.49],[-29.59,-17.34],[-15.781,-17.34],[-15.781,-22.735],
      [-7.929,-22.735],[-7.929,-17.34],[4.1,-17.34]);
    for(let k=0;k<4;k++)route.push([4.1,-12.885],[11.24,-12.885],[11.24,-14.925],[4.1,-14.925],[4.1,-17.34]);
    route.push([-3,-17.34],[-3,-29.5]);
    const walk=follow('door-class-return',route);
    check(walk.points.length===route.length,'all bends');
    for(let j=26;j<=34;j++)check(walk.points[j]?.[2]>14.67,'fifth floor '+j);
    for(let k=0;k<4;k++)for(const j of [11+k*5,38+k*5]){
      const y=.14+3.65*(j<34?k+1:3-k);
      check(abs(walk.points[j]?.[2]-y)<.06,'landing '+j+' '+walk.points[j]?.[2]);
    }
    return {...walk,initial}
  }
  function climb(){
    const labels=[];
    for(const b of [-1,1]){
      const x=41.3+4.18*b;
      place(point(x,97.64),point(x,91.72));
      labels.push(follow(b===1?'gate-east':'gate-west',[[x,91.72],[41.3,91.72],[41.3,89.1],[41.3,91.72],[x,91.72],[x,97.64]]));
      const path=[],p=(u,v)=>path.push([b===1?-3+u:-6-u,b===1?-15.965+v:15.13-v]);
      p(7.1,-1.37);
      for(let k=0;k<4;k++){
        p(7.1,1.04);p(14.24,1.04);p(14.24,3.08);p(7.1,3.08);p(7.1,-1.37);
        if(k===3){p(-18,-1.37);p(7.1,-1.37)}
      }
      place(point(...path[0]),point(...path[1]));
      labels.push(follow(b===1?'gallery-north':'gallery-south',path.slice(1).concat(path.slice(0,-1).reverse())))
    }
    return report('courtyard-traversal',{paths:labels})
  }
  function links(){
    const links=P.wen.walkLinks(),blocked=[];
    let samples=0;
    for(const row of links)for(let i=1;i<row.length;i++){
      const [x,z]=row[i-1],[X,Z]=row[i],n=Math.ceil(hypot(X-x,Z-z)/.16);
      for(let k=0;k<=n;k++){
        const u=x+(X-x)*k/n,v=z+(Z-z)*k/n;
        samples++;
        if(obAt(u,.046,v,.32,1.72,.37)){
          blocked.push([links.indexOf(row),i,+(u-site.x).toFixed(2),+(v-site.z).toFixed(2)]);
          break
        }
      }
    }
    check(!blocked.length,'skywalk connectors '+JSON.stringify(blocked));
    return report('skywalk-connectors',{samples,blocked})
  }
  function westBank(){
    place(point(-14.91,-39),point(-14.91,36.65));
    const peak=forward('KeyW',2523),arrival=local();
    check(peak>2.5&&arrival[1]>36&&arrival[2]>.46&&arrival[2]<.91,'west river bank '+arrival);
    forward('KeyS',2526);
    check(local()[1]<-38&&player.y<.13,'return from west river bank '+local());
    return report('west-bank',{peak,arrival})
  }
  function shop(id){
    const [x,z]=R.footprintCenter(id);
    warm({x,z,y:.046});
    const t=R.tiles.get(R.id(floor(x/R.tileSpan),floor(z/R.tileSpan)));
    const p=R.schoolTest.OldShops.plan(t.lots.find(b=>b.key===id));
    const at=d=>V(...R.schoolTest.OldShops.point(p,0,.046,d));
    const depth=()=>((player.z-p.z)*p.ux-(player.x-p.x)*p.uz);
    check(!!p?.open,'closed '+id);
    for(let i=-10;i<9;i++){
      const q=at(i*.18);
      check(!obAt(q.x,.046,q.z,.32,1.72,.35),'shop blocked '+[id,i])
    }
    place(at(-1.3),at(0));forward('KeyW',96);
    const inside=depth();forward('KeyS',93);
    const outside=depth();check(inside>.85&&outside<-.4,'shop '+[id,inside,outside]);
    return report('shop-'+id,{inside,outside})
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
    setHour(13,true);place(point(...(id===1647?[60,13.7]:[-38,1.5])),point(...(id===1647?[31,6]:[-71,-24])));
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
    schoolLab.done=false;schoolLab.samples=null;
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
      schoolLab.samples=report('timing-'+id,{raf:stat(deltas),cpu:stat(submit)});
      schoolLab.done=true
    }
    requestAnimationFrame(frame)
  }
  function cheer(){
    adjustBudget(1,'school cheer',true);touchUI=true;
    setHour(12+40/60,false);
    place(point(-5.48,5.99),point(-3.68,-16.11,8.39));
    player.p=.32;display(.016);
    const batches=scene.children.filter(m=>m.isInstancedMesh&&m.name.startsWith('成都 · 石室 · '));
    const n=batches.reduce((n,m)=>n+m.count,0);
    check(n===2886&&batches.length===6,'crowd '+[n,batches.length]);
    return report('cheer',{n,batches:batches.map(m=>[m.name,m.count])})
  }
  function outside(){
    canvasOnly(false);touchUI=true;mutedUI=false;syncUI();
    place(point(60,13.7),point(-3,0));
    player.p=.135;
    const active=()=>scene.children.some(m=>m.isInstancedMesh&&m.name==='成都 · 石室 · 吼楼'&&m.count);
    const testAt=hour=>{
      setHour(hour-.07/15,false);display(.016);
      const a=[inGameTime(),active()];
      for(let i=0;i<9;i++)simulate(1/60);
      display(.016);display(.016);
      return [...a,inGameTime(),active()]
    };
    const open=testAt(11.5),close=testAt(14);
    check(!open[1]&&open[3]&&close[1]&&!close[3]&&!$('schoolChant'),'clock bounds '+[open,close]);
    setHour(18,true);display(.016);check(!active(),'no evening repeat');
    setHour(12+40/60,true);display(.016);display(.016);
    const bubble=$('schoolChant'),rect=bubble?.getBoundingClientRect();
    check(bubble&&!bubble.hidden&&rect.width&&rect.x>0&&rect.right<W&&rect.y>=0&&
      /高考加油|金榜题名/.test(bubble.textContent),'outside caption');
    return report('school-outside',{open,close,line:bubble?.textContent})
  }
  function voices(){
    // Real mixer and isolated output. Move from the court through a door
    // mid-shout, then try the gate, classroom, track, mute and closing bell.
    schoolLab.done=false;schoolLab.samples=null;
    const old={ac,master,noiseBuffer,soundOn},p=point(-3,4),where={x:player.x,y:player.y,z:player.z};
    const update=(t,u=-3,v=4,y=.14)=>{
      Object.assign(player,point(u,v,y));
      setHour(11.5+t/15,true);P.update(p.x,p.z,2)
    };
    const rate=24000;
    update(-1);
    const ctx=ac=new OfflineAudioContext(1,rate*6,rate);
    master=ctx.createGain();master.gain.value=.27;master.connect(ctx.destination);
    noiseBuffer=ctx.createBuffer(1,rate,rate);
    const signal=noiseBuffer.getChannelData(0);
    for(let i=0;i<signal.length;i++)signal[i]=sin(i*i*.75);
    soundOn=true;
    for(const [at,t,u,v,y,on=true] of [[.483,.503],[.966,.986],[1.449,1.469],
      [1.62,1.469,41.3,98.28],[2.5,2.52,41.3,98.28],[2.99,3.01,-12,-22,14.74],
      [3.49,3.51,60,13.7],[4,4.02,0,0,.14,false],[4.55,35.02],[5.2,37.5]]){
      ctx.suspend(at).then(()=>{soundOn=on;update(t,u,v,y);ctx.resume()})
    }
    update(.02);
    check(!$('schoolChant')||$('schoolChant').hidden,'no outdoor balloon in court');
    ctx.startRendering().then(o=>{
      const signal=o.getChannelData(0),rms=[];
      for(const t of [.03,.515,1.0,1.48,1.72,2.53,3.02,3.55,4.07,4.59,5.27]){
        const begin=Math.floor(rate*t);let energy=0;
        for(let i=0;i<rate*.12;i++)energy+=signal[begin+i]**2;
        rms.push(Math.sqrt(energy/(rate*.12)))
      }
      check(rms.every((v,i)=>[0,1,2,3,6,9].includes(i)?v>.0007&&v<.31:v===0),'cheer levels '+rms);
      schoolLab.samples=report('voices',{rate,rms})
    }).catch(e=>checks.push(e.message)).finally(()=>{
      update(-1);Object.assign(player,where);
      ({ac,master,noiseBuffer,soundOn}=old);schoolLab.done=true
    });
  }
  window.schoolLab={start,search,travel,gateWalk,longWalk,landing,followRoof,damage,follow,schoolTour,climb,links,westBank,view,shop,mobile,timing,cheer,outside,voices,checks};
}
const host=resolve(process.argv[2]||process.env.SHRJY_QA_HOST.replace(/qaHost\.exe$/i,'previewHost.exe'));
const base=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'campus');
mkdirSync(base,{recursive:true});
const dir=mkdtempSync(join(base,'walk-'));
console.log(dir);
const html=unpack(build()).replace('return {init,nearLots,segments,','return {schoolTest:{OldShops},init,nearLots,segments,');
const end=html.lastIndexOf('})();</script>');
assert(end>0&&html.includes('schoolTest:{OldShops'));
const steps=['schoolLab.start()'];
function action(name,...args){steps.push('schoolLab.'+name+'(...'+JSON.stringify(args)+')')}
const snap=name=>steps.push(':grab '+name+'.png');
function view(name,...q){action('view',name,...q);snap(name)}
function visit(id,word){
  action('search',id,word);steps.push(':wait 340');snap(id+'-route');
  action('travel',id);snap(id+'-arrival');
  if(id===1646||id===1647)action('gateWalk',id)
}
visit(1647,'文翁校区');
action('schoolTour');
view('wenmiao-classroom',-7.929,-22.735,16.38,-17.6,-22.73,16.13,73);
view('wenmiao-landing',-16.09,-17.34,16.4,-8.56,-16.37,16.16,74);
view('wenmiao-west',-29.51,-17.19,16.4,-29.58,9.68,14.22,60);
view('wenmiao-cheer',-5.12,4.6,5.56,-3.11,-15.71,9.02,65,12.72);
view('wenmiao-students',-3.71,-11.24,12.46,-.12,-16.41,12.24,52,12.57);
view('wenmiao-pages',-3.19,-10.67,11.37,-4.15,15.77,8.97,64,12.79);
view('wenmiao-paper-ground',-1.79,2.13,1.72,-1.88,-4.05,.74,59,13.79);
view('wenmiao-paper-court',-6.11,-6.88,15.94,-3.71,10.32,6.12,69,13.77);
const short=process.argv.includes('--wenmiao');
if(!short){
view('wenmiao-court-stair',-22.73,10.66,11.31,-.37,-11.02,9.48,65);
view('wenmiao-court-trees',-5.71,14.67,10.61,-3.71,-13.46,9.79,67);
view('wenmiao-corridor',-2.97,16.16,16.31,11.61,11.72,16.13,76);
view('wenmiao-shuttle',-76.47,-66.68,1.83,-44.41,-71.74,6.48,65);
view('wenmiao-shuttle-side',-68.33,-87.1,1.96,-59.01,-61.36,5.21,59);
view('wenmiao-shuttle-court',-58.51,-84.48,14.01,-57.49,-55.18,1.06,59);
view('wenmiao-terrace',92.48,15.89,2.01,30.39,5.42,11.89,44);
view('wenmiao-gradient',41.3,100.44,1.86,41.3,88.81,4.48,56);
view('wenmiao-eaves',49.4,101.38,1.58,41,91.41,5.34,74);
view('wenmiao-overhang',58.52,-3.38,16.73,27.77,-12.94,19.41,42);
action('climb');
view('wenmiao-gate',41.3,104.76,2.01,41.3,88.84,4.51,56);
view('wenmiao-front',32.5,105.29,4.39,41.2,88.55,4.25,56);
view('wenmiao-plaque',41.3,104.5,5.06,41.3,89.08,5.43,41);
view('wenmiao-address',13.44,104.58,1.94,24.3,95.84,2.25,58);
view('wenmiao-street',73.8,105.25,2.04,42,97.5,4.25,57);
view('wenmiao-east',138.2,101.1,3.17,122.63,-14.9,7.92,58);
view('wenmiao-portal',39.9,94.11,2.32,41.2,89.44,4.12,68);
view('wenmiao-towers',72.98,15.37,2.62,26.26,7.55,10.64,54);
view('wenmiao-quad',-18.6,5.14,1.73,19.57,-8.64,7.08,57);
view('wenmiao-inscription',41.92,79.72,1.71,41.21,73.25,1.86,52);
view('wenmiao-axis',41.3,88.01,2.52,41.3,73.05,1.93,53);
view('wenmiao-fountain',15.23,78.68,2.87,1.7,76.34,2.97,47);
view('wenmiao-portico',7.37,69.51,1.93,-13.43,76.12,4.19,55);
view('wenmiao-aerial',138.8,137.63,104,18.6,11.2,4.64,57);
view('wenmiao-roof',123.6,123.03,61,88.41,61.54,15.11,54);
view('wenmiao-track',70.5,-12.96,94,72.5,13.7,0,67);
view('wenmiao-gym',49.51,-23.24,1.71,86.37,-64.6,6.21,47);
view('wenmiao-flag',64.37,7.23,3.7,33.1,5.19,12.07,47,17);
view('wenmiao-hall-gate',-117.06,-136.22,1.89,-119.43,-87.65,6.17,55);
view('wenmiao-hall',-117.84,-121.51,3.18,-119.62,-87.15,5.94,48);
view('wenmiao-hall-entry',-118.69,-104.93,2.32,-119.19,-94.52,4.17,61);
view('wenmiao-hall-top',-93.1,-114.15,20.16,-119.1,-87.33,6.31,57);
action('longWalk','lecture-stairs',-117.12,-136.51,-119.19,-93.35,1450);
action('landing','a6901',42.02,91.29);
action('followRoof','gate-foothold');snap('wenmiao-gate-stand');
action('landing','a6905',31.83,-16.44);
action('landing','a6902',5.14,-21.58);
action('landing','a6919',87.10,-77.1);
action('landing','a6914',-118.21,-93.17);
action('followRoof','hall-foothold');snap('wenmiao-hall-stand');
action('damage','roof-fire',[-118.21,-93.17,19],[-118.21,-93.17,9],'a6914');
action('damage','gate-fire',[42.02,91.29,14],[42.02,91.29,7],'a6901');
action('damage','portal-tree',[34.66,100.05,1.66],[35.19,97.29,1.66],'tree');
action('damage','shuttle-net',[-57.98,-71.84,1.36],[-57.98,-66.44,1.36],'sign');
action('damage','shuttle-barrier',[-57.22,-77.64,.37],[-57.22,-74.72,.37],'pillar');
action('damage','wall-fire',[19.31,101.13,1.58],[19.31,95.19,1.58],'a6948');
action('damage','north-gate-fire',[-110.68,-133.57,2.62],[-110.68,-130.19,2.62],'pillar');
action('damage','north-office-fire',[-105.26,-132.38,1.51],[-105.26,-126.23,1.51],'pillar');
action('damage','flag-fire',[46.11,4.92,11.97],[40.57,4.92,11.97],'sign');
action('damage','basket-fire',[86.19,33.32,3.46],[86.19,26.82,3.46],'sign');
action('damage','net-fire',[57.93,31.72,1.96],[57.93,26.46,1.96],'sign');
action('damage','stone-fire',[41.3,78.26,1.35],[41.3,73.05,1.35],'pillar');
action('damage','bronze-fire',[5.2,76.34,3.26],[1.66,76.34,3.26],'pillar');
action('damage','yifu-fire',[-8.33,75.34,6.42],[-13.23,75.34,6.42],'pillar');
action('longWalk','through-gallery',37,6.2,4,4.6,1124);
action('longWalk','south-hall',-5.69,28.26,-5.65,9.9,642);
action('longWalk','north-hall',-2.71,-13.4,-2.71,-29.2,540);
action('shop','l-54.-384.1z');action('shop','l-54.-391.4f');
visit(1646,'蜀华路');
view('shuhua-gate',-11.1,-40.8,1.81,-15.13,-28.4,3.1,63);
view('shuhua-square',-32.05,1.33,1.78,-66.1,-14.63,7.79,56);
view('shuhua-arcade',-73.21,-18.77,1.65,-55.43,-17.97,2.33,62);
view('shuhua-history',-13.56,5.92,1.84,-17.34,17.86,2.53,55);
view('shuhua-court',81.53,-5.11,2.31,14,-5.87,5.18,53);
view('shuhua-aerial',-63.48,-131.79,92,-1.35,3.2,5.13,64);
action('damage','pergola-fire',[.26,10.94,6.7],[.26,10.94,2.8],'sign');
action('damage','board-fire',[54.4,9.7,3.6],[54.4,14.67,3.6],'sign');
visit(1649,'成都市图书馆');
action('follow','library-desk',[[-26.1,0],[-8.31,0],[-36.81,0]]);
view('library-front',-63.3,7.78,2.19,-14.4,-.53,13.92,49);
view('library-stone',-44.07,-1.93,1.73,-34.46,-10.24,2.31,54);
view('library-hall',-17.77,.17,1.79,-8.41,2.18,1.68,64);
view('library-reading',-17.51,1.13,1.82,-12.43,6.41,1.28,63);
view('library-crossing',-39.17,-6.04,2.43,-66.4,-117.4,28.45,57);
visit(1669,'图书馆天桥');
action('links');
action('follow','skywalk-west-south',[[-18.2,-6.5],[-8.3,-6.6],[-3.1,-3.4],[15.1,7.9],[7.7,21.6],[1.73,31.35]]);
view('skywalk',-21.4,44.77,2.31,30.32,-.7,11.73,55);
view('skywalk-mall',-18.12,2.51,3.6,81.7,-12.3,46.82,66);
view('skywalk-deck',-8.9,-6.5,6.72,6.21,2.19,7.16,52);
view('red-tower',5.31,60.04,2.1,-51.38,23.54,38.85,67);
view('skywalk-aerial',-21.92,76.8,86.9,8.01,12.67,6,61);
visit(1668,'彩虹桥');
action('follow','rainbow-river',[[14.97,-22],[14.97,-39.5],[14.97,39.5]]);
action('westBank');
view('rainbow-west',-14.98,38.9,2.29,-14.67,21.43,4.16,54);
view('rainbow-river',45.2,46.21,13.5,0,0,5.31,53);
view('rainbow-road',5.9,-45.97,3.12,1.64,3.3,5.58,49);
view('rainbow-footway',15.24,21.71,4.01,9.3,1.45,5.82,57);
view('rainbow-night',-44.54,-32.66,8.51,0,0,4.2,52,20);
}
steps.push(':viewport 844 390');
const phones=short?[1647]:[1646,1647];
for(const id of phones){
  action('mobile',id);snap(id+'-phone');
  action('timing',id);steps.push(':until schoolLab.done','schoolLab.samples')
}
action('cheer');snap('wenmiao-cheer-phone');
action('timing','cheer');steps.push(':until schoolLab.done','schoolLab.samples');
action('outside');snap('wenmiao-cheer-outside');
action('voices');steps.push(':until schoolLab.done','schoolLab.samples');
steps.push('({checks:schoolLab.checks})');
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
writeFileSync(join(dir,'test.html'),pack(html.slice(0,end)+'('+schoolProbe+')();\n'+html.slice(end)));
const p=spawnSync(host,['test.html','steps.txt','1440','810','profile'],{cwd:dir,encoding:'utf8',windowsHide:true,timeout:210000,maxBuffer:5000000});
const raw=(p.stdout||'')+'\n'+(p.stderr||'');
writeFileSync(join(dir,'host.log'),raw);
assert.equal(p.status,0,p.error?.message||raw.slice(-480));
const lines=raw.trim().split(/\r?\n/);
const data=lines.filter(s=>s.startsWith('{')).map(JSON.parse);
writeFileSync(join(dir,'report.json'),JSON.stringify(data,null,1));
const errors=lines.filter(s=>s.includes('ERROR'));
assert.equal(errors.length,0,errors.slice(0,3).map(s=>s.slice(0,310)).join('\n'));
assert.equal(lines.at(-1),'Check [[],0]');
assert.deepEqual(data.at(-1).checks,[]);
for(const id of [...phones,'cheer']){
  const row=data.find(x=>x.tag==='timing-'+id);
  assert.deepEqual(row.view,[844,390]);assert.equal(row.raf.count,90);
  console.log(row.tag,row.raf,row.cpu)
}
console.log('PASS',data.length-1,'operations',short?'Wenmiao':'both schools, preserved shops','WebView2');
