// Standalone previewHost exercise of the local game. Renders a real
// WebView2 surface. No remote assets, account changes or production room.
import {build,pack,unpack} from '../build.mjs';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

function probe(){
  capturing=true;soundOn=false;
  const P=CDPlaces,R=CDRoads,c=Math.cos(.505),s=Math.sin(.505),issues=[];
  const at=(u,v,y=.046)=>V(400+u*c-v*s,y,-12500+u*s+v*c);
  const uv=({x,y,z})=>[c*(x-400)+s*(z+12500),c*(z+12500)-s*(x-400),y].map(x=>+x.toFixed(3));
  const ensure=(v,t)=>{if(!v)issues.push(t)};
  const descriptor=id=>P.marks.find(d=>d.id===id);
  const clean=document.createElement('style');
  document.head.appendChild(clean);
  const hide=v=>clean.textContent=v?'body>*:not(#world){visibility:hidden!important}':'';
  function warm(p){
    shadowDirty=reflectDirty=true;let n=0;
    do{R.update(p.x,p.z,p.y)}while(R.stats().queued&&++n<196);
    P.update(p.x,p.z,p.y)
  }
  function info(tag,extra={}){
    const gl=renderer.getContext().getError(),r=renderer.info.render;
    ensure(gl===0,tag+' GL '+gl);
    return {tag,at:uv(player),view:[W,H],gl,tier:budget.tier,triangles:r.triangles,draws:r.calls,...extra}
  }
  let origin;
  function start(){
    let cur=null;
    const lock=a=>{cur=a;document.dispatchEvent(new Event('pointerlockchange'))};
    Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>cur});
    document.exitPointerLock=()=>lock(null);canvas.requestPointerLock=()=>lock(canvas);
    beginGame(false,0,true);closeSheet(false);leaveLook(false);
    guard.touring=true;guard.nextIn=null;guard.learn=false;
    modeCam=0;mouseMode=false;touchUI=true;mutedUI=true;
    BasinRain.choose(1);setHour(13,true);syncUI();adjustBudget(3,'chunxi',true);
    origin={x:player.x,y:player.y,z:player.z};
    return 'ready'
  }
  function place(p,q){
    Object.assign(player,{x:p.x,y:p.y,z:p.z,a:atan2(q.x-p.x,p.z-q.z),p:-.052,
      ground:true,swim:false,fly:false,vx:0,vy:0,vz:0,speed:0});
    warm(p);viewCamera(.04);display(.016)
  }
  function view(tag,u,v,y,x,z,h,fov=56,hour=14){
    hide(true);setHour(hour,true);BasinRain.choose(1);
    const cam=at(u,v,y),tar=at(x,z,h);
    place(at(u,v),tar);
    director={cam,tar,fov,cinema:true};
    try{warm(cam);display(.016);display(.016);return info(tag,{camera:[u,v,y,x,z,h,fov,hour]})}
    finally{director=null}
  }
  function search(id,word){
    hide(false);
    const d=descriptor(id);
    openAtlas();$('mapSearch').click();
    const f=$('roadName');f.value=word;f.dispatchEvent(new Event('input',{bubbles:true}));
    const buttons=Array.from($('roadMatches').querySelectorAll('button'));
    const n=buttons.findIndex(b=>b.querySelector('span')?.textContent===d.name);
    ensure(n===0,'ranking '+word+' '+n+' '+buttons[0]?.textContent);
    if(n>=0)buttons[n].click();
    const here=RouteLine.path(player,d),line=RouteLine.path(origin,d),end=line.pts.at(-1);
    // The actual map draws a dashed walking leg from the last street
    // point to the pin. Check its complete walkable length at foot level.
    const delta=end?hypot(end.x-d.a,end.z-d.b):Infinity,bad=[];
    if(end){
      warm({x:d.a,y:d.feet,z:d.b});
      let h=end.y??0;
      const n=Math.max(1,Math.ceil(delta/.427));
      for(let j=0;j<=n;j++){
        const x=mix(end.x,d.a,j/n),z=mix(end.z,d.b,j/n),H=floorAt(x,h+.28,z,.24);
        if(!Number.isFinite(H)||abs(H-h)>.52||obAt(x,H+.055,z,.37,1.78,.29)||H<.05&&overWater(x,z)&&!CDRoads.inTube(x,H,z)){
          bad.push(uv({x,y:H,z}));break
        }
        h=H
      }
    }
    ensure($('placeTitle').textContent===d.name,'selected '+word);
    ensure(line.pts.length>1&&delta<=350&&!bad.length,'route '+word+' '+delta+' '+bad);
    return info('route-'+id,{word,title:$('placeTitle').textContent,n,dist:line.dist,count:line.pts.length,delta,end:end&&uv({...end,y:end.y??0}),localDist:here.dist,bad})
  }
  function travel(id){
    const d=descriptor(id);
    $('pinBtn').click();ensure(pin===id,'pin '+id);openAtlas();
    ensure($('placeTitle').textContent===d.name,'target '+id);
    $('travelBtn').click();
    warm(player);display(.016);display(.016);
    const delta=hypot(player.x-d.a,player.z-d.b);
    ensure(delta<.1&&!gate&&!paused&&!obAt(player.x,player.y,player.z,.41,1.77,.31),'landing '+id+' '+delta);
    return info('arrival-'+id,{delta})
  }
  function walk(name,points,minY=0){
    const key=down=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code:'KeyW',bubbles:true,cancelable:true}));
    const route=[];let top=0;
    hide(true);place(at(...points[0]),at(...points[1]));
    for(const [u,v] of points.slice(1)){
      const p=at(u,v),dx=p.x-player.x,dz=p.z-player.z;
      player.a=atan2(dx,-dz);key(true);
      for(let i=round(hypot(dx,dz)/.03);i>0;i--){simulate(1/60);top=max(top,player.y)}
      key(false);for(let i=0;i<12;i++)simulate(1/60);
      route.push(uv(player));
      if(hypot(player.x-p.x,player.z-p.z)>.79){
        ensure(false,name+' blocked '+[u,v]+' '+uv(player));break
      }
    }
    ensure(top>=minY,name+' top '+top);
    display(.016);return info(name,{route,top})
  }
  function land(id,u,v,y){
    const o=at(u,v,y),d=V(0,-1,0);
    warm(o);
    const q=scanRay(o,d,y+1,false),p=q?.o?.parcel;
    ensure(p?.key===id,'ray '+id+' '+p?.key);
    if(!p)return info('miss-'+id);
    const h=q.p.y;
    place(at(u,v,h+2.5),at(u,v-1,h+2));
    player.ground=false;
    for(let i=0;i<96;i++)simulate(1/60);
    const delta=player.y-h;
    ensure(player.ground&&abs(delta)<.125,'stand '+id+' '+[h,player.y]);
    ensure(obAt(player.x,h-.59,player.z,.19,1.8,.26)&&!obAt(player.x,h+.04,player.z,.19,1.8,.26),'floor '+id);
    return info('roof-'+id,{h,delta,ground:player.ground})
  }
  function damage(id,u,v,y){
    const o=at(u,v,y),d=V(0,-1,0),rn=RubbleNet;
    hide(true);place(at(u-4,v+6),at(u,v));warm(o);
    const tick=dt=>{sim+=dt;rn.tick(dt)};
    rn.reset();
    const scan=()=>scanRay(o,d,y+1,false),hit=scan(),p=hit?.o?.parcel;
    const intact=()=>scan()?.o?.parcel===p;
    ensure(p?.key===id,'shot '+id+' '+p?.key);
    if(p?.key!==id)return info('miss-'+id);
    // A hollow canopy or a cafe table may be perforated long before the
    // building fails. Continue on genuine hits of the same parcel only.
    let shots=0,index=0,origin=o,opening=0;
    // A shot from just over a parasol is below the terrace roof. Use that
    // low shot for the opening, then approach the same building from above.
    const terrace=y<6&&y<p.h,roofY=terrace?p.h+1:y;
    const [cx,cz]=terrace?uv({x:p.x,y:p.h,z:p.z}):[u,v];
    while(shots<p.limit&&!p.down&&index<360){
      const q=scanRay(origin,d,origin.y+1,false);
      if(q?.o?.parcel!==p||p.ruptures?.some(c=>max(abs(q.p.x-c.x),abs(q.p.y-c.y),abs(q.p.z-c.z))<c.r+.02)){
        const radius=sqrt(++index)*.81,theta=index*2.39996;
        origin=at(cx+cos(theta)*radius,cz+sin(theta)*radius,roofY);
        continue
      }
      if(!smallHit(q.o,q.p,1))break;
      shots++;
      if(shots===1){
        const next=scan();opening=p.ruptures?.length||0;
        ensure(!p.down&&opening===1&&(!next?.o||next.d>hit.d+.1),'local cut '+id);
        if(terrace)origin=at(cx,cz,roofY)
      }
    }
    tick(.001);
    ensure(!intact()&&p.down&&shots===p.limit,'debris '+id+' '+shots);
    ensure(P.sites.find(s=>s.plots?.some(t=>t.lots[0]===p)).plots.every(t=>t.lots[0]===p||!t.lots[0].down),'neighbour '+id);
    tick(.29);tick(6);rn.reset();tick(.001);
    ensure(intact()&&!p.down&&!p.ruptures?.length&&abs(scan().d-hit.d)<.02,'repair '+id);
    return info('repaired-'+id,{shots,opening,limit:p.limit})
  }
  function lantern(){
    const o=at(-301.7,-214,2.9),d=V(-c,0,-s),rn=RubbleNet;
    place(at(-301.7,-214),at(-303.7,-214));
    rn.join();
    try{
      const scan=()=>scanRay(o,d,3.4,false),q=scan(),post=q?.o;
      ensure(post?.roadPiece==='lamp','missing street lamp');
      if(!post?.cityProp)return info('lamp-missing');
      const {k,uid,first,length}=post;
      const read=()=>post.indices.array.slice(first,first+length);
      const saved=read(),epoch=CityProps.lampEpoch;
      ensure(smallHit(post,q.p)===1,'lamp hit');
      ensure(post.dead&&rn.propBroken(k,uid)&&scan()?.o!==post,'lamp contact');
      ensure(read().every(x=>x===saved[0]),'lamp arms left floating');
      rn.receive({t:'rubble.done',k});
      ensure(!post.dead&&scan()?.o===post&&read().every((x,i)=>x===saved[i]),'lamp repair');
      ensure(CityProps.lampEpoch===epoch+2,'stale night lighting');
      return info('repaired-lantern',{length})
    }finally{rn.reset()}
  }
  function mobile(id){
    const m=descriptor(id),p=at(...uv({x:m.a,y:m.feet,z:m.b}));
    hide(false);touchUI=true;adjustBudget(1,'street phone test',true);
    setHour(13,true);place(p,V(m.x,2,m.z));
    player.p=m.pitch;viewCamera(.04);display(.016);
    return info('phone-'+id)
  }
  function timing(id){
    const deltas=[],submit=[];
    let prev=0;
    window.chunxiTest.done=false;
    function frame(){
      const t=performance.now();if(prev)deltas.push(t-prev);prev=t;
      simulate(.016);display(.016);submit.push(performance.now()-t);
      if(deltas.length<97)return requestAnimationFrame(frame);
      function stat(arr){
        const a=arr.slice(-90).sort((x,y)=>x-y);
        return {count:a.length,p50:a[44],p95:a[84],max:a[89],over50:a.filter(x=>x>50).length}
      }
      window.chunxiTest.data=info('timing-'+id,{raf:stat(deltas),cpu:stat(submit)});
      window.chunxiTest.done=true
    }
    requestAnimationFrame(frame)
  }
  window.chunxiTest={start,view,search,travel,walk,land,damage,lantern,mobile,timing,issues}
}
const host=resolve(process.argv[2]||process.env.SHRJY_QA_HOST.replace(/qaHost\.exe$/i,'previewHost.exe'));
const base=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'chunxi');
mkdirSync(base,{recursive:true});
const task=process.argv[3]||'views',dir=mkdtempSync(join(base,task+'-'));
console.log(dir);
const html=unpack(build()),end=html.lastIndexOf('})();</script>');
assert(end>0);
const steps=['chunxiTest.start()'];
function action(name,...args){steps.push('chunxiTest.'+name+'(...'+JSON.stringify(args)+')')}
function capture(tag,...args){action('view',tag,...args);steps.push(':grab '+tag+'.png')}
const places=[[1674,'春熙路'],[1675,'王府井'],[1676,'茂业'],[1677,'群光广场'],[1678,'香槟广场'],[1679,'银石广场'],[1680,'太古里大屏'],[1681,'大慈寺'],[1627,'IFS'],[1628,'太古里'],[1716,'时代广场'],[1717,'商业场'],[1718,'晶融汇']];
if(task==='views'){
  capture('west',-303,-306,39,-230,-392,32,56);
  capture('sphere',-278,-311,12,-246,-392,39,54,22.34);
  capture('northgate',-298,-307,5,-293,-265,11,55);
  capture('clock',-296,-259,1.81,-307,-241,7,58);
  capture('chunxi',-286,53,5,-282,20,4,56);
  capture('grand',-289,72,7,-252,124,24,59);
  capture('ifs',-38,-54,43,43,-133,33,55);
  capture('ifs-towers',-184,86,216,98,-149,114,57);
  capture('screen',237,47,1.72,213.3,71.2,17.53,52);
  capture('temple',328,-92,2.3,331,-111,5,59);
  capture('lanes',238,36,53,330,-52,4,59);
  capture('tk-night',333,-64,2.2,331,-103,6.4,56,22.15);
  capture('lanes-night',244,26,2.7,315,-23,8,61,21.81);
  capture('silver',-5,70,5,35,104,14,54);
  capture('champagne',-3,141,8,57,165,24,59);
  capture('atrium',235,112,7,259,146,15,49);
  capture('indoor',-247,-387,1.7,-228,-397,6,66)
}else if(task==='streets'){
  capture('bridge',-270,-309,7.82,-237,-386,34.47,59,13.53);
  capture('silver-globe',-294,-320,44,-247,-386,42,52,16.15);
  capture('zongfu-night',-278,-311,12,-246,-392,39,54,21.2);
  capture('lamp-walk',-297,-226,1.75,-301,-181,6.48,61,20.57);
  capture('arcade',-302,-198,1.72,-313,-205,3.36,69,16.36);
  capture('counter',-315,-201,1.74,-306,-204,1.96,69,18.86);
  capture('cp-day',-7,139,4.82,53,166,24,58,13.52);
  capture('cp-night',-4,147,3.21,53,169,23.5,59,21.37);
  capture('cp-steps',22,177,1.73,42,169,9.13,66,13.16);
  capture('cp-gallery',37.6,172.4,7.05,39,159,6.83,63,21.14);
  capture('teahouse',279,-109,1.71,272,-127,3.95,62,16.32);
  capture('temple-lane',279,-108,7.5,275,-152,5.42,59,19.44);
  capture('corner',237,47,1.72,213.3,71.2,17.53,57,16.41);
  capture('corner-night',238,46,1.72,213.3,71.2,15.31,54,21.5)
}else if(task==='map'){
  for(const [id,name] of places){
    action('search',id,name);steps.push(':wait 285');
    steps.push(':grab '+id+'-card.png');
    action('travel',id);steps.push(':grab '+id+'-walk.png')
  }
}else if(task==='walk'){
  action('walk','clock-street',[[-298,-294],[-297,-228],[-298,-184]]);
  action('walk','daci-temple',[[331,-93],[331,-125],[331,-161],[331,-198]]);
  action('walk','tai-koo-li',[[316,-58],[316,-51],[316,-41]]);
  action('walk','xili-north',[[275.22,-187],[275.22,-173]]);
  action('walk','xili-south',[[275.22,-125],[275.22,-112]]);
  action('walk','mall-entrance',[[-233,-359],[-233,-372],[-233,-380]]);
  action('walk','wangfujing-stairs',[[-185,-392],[-220.7,-392],[-220.7,-396.39],[-245.3,-396.39],
    [-245.3,-392],[-245.3,-396.39],[-220.7,-396.39],[-220.7,-392],[-185,-392]],5.15);
  action('walk','ifs-entrance',[[13,-161],[47,-161],[63,-161]]);
  action('walk','champagne-steps',[[23,174],[38,174],[38,158],[38,174],[23,174]],5.21);
  action('walk','champagne-left',[[23,172.26],[38,172.26],[23,172.26]],5.21);
  action('walk','boutique-west',[[-302,-204],[-312.6,-204],[-312.6,-200.3],[-316,-200.3],[-312.6,-200.3],[-312.6,-204],[-302,-204]]);
  action('walk','boutique-east',[[-293,-204],[-283.4,-204],[-283.4,-207.7],[-280,-207.7],[-283.4,-207.7],[-283.4,-204],[-293,-204]]);
  action('lantern');
  for(const args of [['a7601',-259,-380,76],['a2701',85,-269,267],['a2801',251,-71,28],['a8201',331,-109,22],['a8101',154,83,120],
    ['a7901',39,172,17],['a13501',-320,-204,29],['a2818',354.18,-72.328,5],['a2821',305.08,-72.054,5],
    ['a2825',273.38,-118.232,5],['a2826',273.88,-179.864,5]]){
    action('land',...args);action('damage',...args)
  }
}else if(task==='phone'){
  steps.push(':viewport 844 390');
  for(const id of [1675,1627,1680,1628]){
    action('mobile',id);steps.push(':grab '+id+'-phone.png');
    action('timing',id);steps.push(':until chunxiTest.done','chunxiTest.data')
  }
}else throw Error('views | streets | map | walk | phone');
steps.push('({issues:chunxiTest.issues})');
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
writeFileSync(join(dir,'test.html'),pack(html.slice(0,end)+'('+probe+')();\n'+html.slice(end)));
const p=spawnSync(host,['test.html','steps.txt','1366','768','profile'],{cwd:dir,encoding:'utf8',windowsHide:true,timeout:135000,maxBuffer:5000000});
const raw=(p.stdout||'')+'\n'+(p.stderr||'');
writeFileSync(join(dir,'host.log'),raw);
assert.equal(p.status,0,p.error?.message||raw.slice(-480));
const lines=raw.trim().split(/\r?\n/),data=lines.filter(v=>v.startsWith('{')).map(JSON.parse);
writeFileSync(join(dir,'report.json'),JSON.stringify(data,null,1));
const errors=lines.filter(s=>s.includes('ERROR'));
assert.equal(errors.length,0,errors.slice(0,3).map(s=>s.slice(0,255)).join('\n'));
assert.equal(lines.at(-1),'Check [[],0]');
assert.deepEqual(data.at(-1).issues,[]);
if(task==='phone')for(const row of data.filter(x=>x.raf)){
  assert.deepEqual(row.view,[844,390]);assert.equal(row.raf.count,90);
  console.log(row.tag,row.raf,row.cpu)
}
console.log('PASS',task,data.length-1,'WebView2');
