// Pass a previewHost executable or set SHRJY_QA_HOST to the matching qaHost.
// Runs the actual local game, its UI events and controller. No remote room.
import {build,pack,unpack} from '../build.mjs';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

function zooProbe(){
  capturing=true;soundOn=false;
  const R=CDRoads,P=CDPlaces,checks=[];
  let site;
  const point=(x,z,y=.046)=>V(x,y,z);
  const local=()=>[player.x,player.z,player.y].map(x=>+x.toFixed(3));
  const dump=()=>CityLife.test, list=()=>CityLife.playGroups();
  const run=(s=1.2)=>{for(let i=0;i<round(60*s);i++)simulate(1/60);display(.016)};
  const check=(ok,label)=>{if(!ok)checks.push(label)};
  const key=(code,down=true)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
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
    key('Digit1');key('Digit1',false);
    BasinRain.choose(1);setHour(13,true);syncUI();adjustBudget(3,'zoo',true);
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
    warm(player);run(.94);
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
  const clean=document.createElement('style');
  document.head.appendChild(clean);
  function canvasOnly(on){clean.textContent=on?'body>*:not(#world){visibility:hidden!important}':''}
  function view(tag,x,z,y,X,Z,Y,fov=60,hour=13){
    canvasOnly(true);
    setHour(hour,true);BasinRain.choose(1);mutedUI=true;
    const cam=point(x,z,y),tar=point(X,Z,Y);
    director={cam,tar,fov,cinema:true};
    try{
      warm(cam);display(.016);window.zshow=[];display(.016);
      return report(tag,{camera:[x,z,y,X,Z,Y,fov],species:[...new Set(window.zshow)]})
    }finally{director=null}
  }
  function mobile(id){
    canvasOnly(false);
    const d=P.marks.find(d=>d.id===id);
    site=P.sites.find(s=>s.name===d.name);
    modeCam=0;touchUI=true;adjustBudget(1,'mobile zoo test',true);
    setHour(13,true);
    const a=point(d.a,d.b),b=point(site.x,site.z);
    if(id===1731){a.x=2838.2;a.z=-18723.44}
    if(id===1732){a.x=3058;a.z=-18586.5;b.x=3058;b.z=-18573}
    place(a,b);run(.54);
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
    zooLab.done=false;zooLab.samples=null;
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
      zooLab.samples=report('timing-'+id,{raf:stat(deltas),cpu:stat(submit)});
      zooLab.done=true
    }
    requestAnimationFrame(frame)
  }
  function approach(id){
    canvasOnly(true);
    const p=P.marks.find(d=>d.id===id);
    const goal={
      1730:[2785,-18789,376],1731:[2835,-18721,155],
      1732:[3066,-18588,346],1733:[2710,-18503,149]
    }[id];
    const [x,z,steps]=goal,a=point(p.a,p.b),b=point(x,z);
    place(a,b);forward('KeyW',steps);
    const delta=hypot(player.x-a.x,player.z-a.z);
    const actors=list().filter(o=>o.petGuide!=null).map(o=>[o.petGuide,o.x,o.z]);
    if(id===1733){
      const watcher=actors.find(a=>a[0]===3);
      check(watcher?.[2]<-18526&&P.blocked(2705,.066,-18522,.37,1.74,.31),'dry observation post')
      const hit=P.ray(V(2705,.61,-18525),V(0,0,1),6);
      check(hit?.o?.cityProp&&hit.o.draw.length>0,'shore impact proxy')
    }
    check(delta>3,'walk '+id+' '+delta);
    check(actors.some(q=>q[0]===id-1730),'guide '+id);
    return report('walk-'+id,{actors,delta})
  }
  function talk(id){
    const q=list().find(o=>o.petGuide===id-1730);
    if(!q||q.gone)return {tag:'missing-'+id};
    canvasOnly(false);mutedUI=false;
    place(point(q.x+1.85*q.s,q.z+1.85*q.c,q.y),q);
    run(.15);
    const p=CityLife.near();
    check(p===q.stop,'guide cue '+id);
    if(p===q.stop){key('KeyE');simulate(.016);key('KeyE',false);display(.016)}
    const v=CityLife.inspect().voice;
    check(v?.k==='zoo','guide interaction '+id+' '+v?.k);
    return report('talk-'+id,{line:v?.text,topic:v?.k,title:p?.title})
  }
  function animals(id){
    const p=P.marks.find(d=>d.id===id);
    const c=point(p.a,p.b);
    place(c,point(site.x,site.z));
    const species=()=>{
      window.zshow=[];display(.016);
      const ids=window.zshow;window.zshow=null;return ids
    };
    const first=species();
    const keys=id===1731?['a13101']:id===1732?['a13201','a13202']:['a13301'];
    const b=keys.map(key=>P.frontages.get(key).lots[0]),history=b.map(o=>o.down);
    for(const o of b)o.down=true;
    const empty=species();
    b.forEach((o,i)=>o.down=history[i]);
    const again=species();
    check(JSON.stringify(first)===JSON.stringify(again)&&empty.every(i=>i<8),
      'exhibit removal '+id+' '+first+' '+empty+' '+again);
    const wanted=id===1731?[8,8,8]:id===1732?[9,10,11]:[12,12,12,12,12,12];
    check(JSON.stringify(first.filter(v=>v>=8))===JSON.stringify(wanted),'species '+id+' '+first);
    return report('animals-'+id,{first,empty,again})
  }
  function pets(tag,i){
    canvasOnly(true);setHour(12,true);BasinRain.choose(1);mutedUI=true;
    const q=dump().anchors[i+4],a=point(q.x+7.23,q.z+6.2),b=point(q.x,q.z);
    place(a,b);run(2.23);
    const g=list().find(o=>o.petWalk&&o.key===q.key),n=g?.people.at(-1);
    const facts={x:q.x,z:q.z,occupied:!!obAt(q.x,.062,q.z,q.r,2.09,.095),
      wet:currentAt(q.x,q.z).h,ground:floorAt(q.x,.34,q.z,.16),
      crowded:list().map(o=>[o.kind,o.key,o.x,o.z])};
    check(n?.hound,'missing walker '+tag);
    if(!n?.hound)return report(tag,{missing:true,...facts});
    // See motion even when a visit starts with the three-second meetup.
    const k=n.hound,X=k.x,Z=k.z,collisions=[],steps=369;
    let low=9,high=0,travelled=0,peak=0;
    for(let i=0;i<steps;i++){
      const x=k.x,z=k.z;
      simulate(1/60);if(!n.hound)break;
      travelled+=hypot(k.x-x,k.z-z);
      peak=max(peak,hypot(k.x-X,k.z-Z));
      const d=hypot(k.x-n.x,k.z-n.z);low=min(d,low);high=max(high,d);
      if(obAt(k.x,k.up+.059,k.z,.284,.61,.122)||currentAt(k.x,k.z).h>k.up+.17)collisions.push(i)
    }
    check(k===n.hound&&high<1.65&&low>.43,'lead '+tag+' '+[high,low]);
    check(!collisions.length,'dog collision '+tag+' '+collisions.length);
    const moved=hypot(k.x-X,k.z-Z);
    // An arc may turn back and finish almost where it started. Check the
    // entire trace and its farthest excursion, not just the final chord.
    check(travelled>1.3&&peak>.48,'motion '+tag+' '+[travelled,peak]);
    const target=point((k.x+n.x)/2,(k.z+n.z)/2,.82);
    const a1=n.a+.235;
    place(point(target.x+sin(a1)*3.73,target.z+cos(a1)*3.73),target);
    player.p=-.217;viewCamera(.016);
    window.zleads=[];display(.016);const leads=window.zleads;window.zleads=null;
    check(leads.length&&leads.every(v=>v>.38&&v<2.11),'visible leash '+tag);
    return report(tag,{moved,travelled,peak,low,high,leads,breed:k.id,collisions:collisions.length,...facts})
  }
  function walkChat(tag){
    const o=list().find(g=>g.petWalk);
    check(o,'missing dog owner '+tag);
    if(!o)return {tag,missing:true};
    const n=o.people[0],dog=n.hound;
    check(dog,'missing owner dog '+tag);
    if(!dog)return {tag,missing:true};
    canvasOnly(false);mutedUI=false;
    place(point(n.x+1.95*sin(n.a),n.z+1.95*cos(n.a),n.y),n);
    const cue=CityLife.near();
    check(cue===o.stop,'interact '+tag);
    key('KeyE');simulate(.016);key('KeyE',false);display(.016);
    const v=CityLife.inspect().voice;
    check(v?.k==='pet','dog speech '+tag+' '+v?.k);
    run(.34);player.p=-.396;viewCamera(.016);
    window.zleads=[];display(.016);
    check(window.zleads.length,'dog vanishes on greeting '+tag);window.zleads=null;
    const was=n.captured;n.captured=true;
    dump().tick(.016,player);const hidden=!n.hound;
    n.captured=was;dump().tick(.016,player);
    check(hidden&&n.hound?.id===dog.id,'owner leaves '+tag);
    return report(tag,{line:v?.text,topic:v?.k,title:cue?.title,hidden})
  }
  function free(tag,x,z){
    canvasOnly(true);setHour(15,true);mutedUI=true;
    place(point(x,z),point(x+6,z));run(4.4);
    const all=dump().yards.slice();
    const want=[6,5,3,4,0,7][Number(tag.at(-1))];
    const cats=all.filter(o=>o.id>3),one=all.find(o=>o.id===want)||cats[0]||all[0];
    if(!one)return report(tag,{missing:true});
    const ids=all.map(o=>o.id);
    const X=one.X,Z=one.Z;
    place(point(one.x+.54,one.z+.17),one);run(.53);
    const flee=hypot(one.X-X,one.Z-Z);
    const target=point(one.X,one.Z,.34);
    place(point(target.x+sin(one.A)*2.1,target.z+cos(one.A)*2.1),target);
    player.p=-.55;viewCamera(.016);display(.016);
    return report(tag,{ids,flee,show:one.id})
  }
  function portrait(tag,id){
    window.zpose=[];display(.016);const pose=window.zpose.find(o=>o[0]===id);
    window.zpose=null;check(pose,'portrait '+tag);
    if(!pose)return;
    const [,x,z,a]=pose,b=a+(id===9?.47:-.57);
    return view(tag,x+4.24*sin(b),z+4.24*cos(b),1.73,x,z,1.01,31)
  }
  function dialogue(){
    const el=$('speech'),style=getComputedStyle(el),size=v=>parseFloat(style[v])||0;
    let longest=0,checked=0;el.hidden=false;
    for(const line of dump().lines.flat(2)){
      el.textContent=line;
      const rows=round((el.getBoundingClientRect().height-size('paddingTop')-size('paddingBottom')-
         size('borderTopWidth')-size('borderBottomWidth'))/size('lineHeight'));
      check(rows>0&&rows<=4&&el.scrollWidth<=el.clientWidth+1,'pet speech '+line);
      checked++;longest=max(longest,rows)
    }
    el.hidden=true;return {tag:'pet-dialogue',checked,longest,viewport:[innerWidth,innerHeight]}
  }
  window.zooLab={start,search,travel,approach,talk,animals,view,pets,walkChat,free,mobile,timing,portrait,dialogue,checks}
}
const host=resolve(process.argv[2]||process.env.SHRJY_QA_HOST.replace(/qaHost\.exe$/i,'previewHost.exe'));
const base=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'campus');
mkdirSync(base,{recursive:true});
const dir=mkdtempSync(join(base,'walk-'));
console.log(dir);
const html=unpack(build())
  .replace('return {tick,draw,reset,cheer,near,use,','return {test:StreetPets,tick,draw,reset,cheer,near,use,')
  .replace('return {reset,draw,lead,shadows,place,label,chat,tick}', 'return {lines,anchors,yards,reset,draw,lead,shadows,place,label,chat,tick}')
  .replace('const [fur,accent,K]=coats[id]', 'window.zpose?.push([id,x,z,a]);window.zshow?.push(id);const [fur,accent,K]=coats[id]')
  .replace('function flamingo(x,y,z,a,t){','function flamingo(x,y,z,a,t){window.zshow?.push(12);')
  .replace('function line(a,b,c=0xbf463a){','function line(a,b,c=0xbf463a){window.zleads?.push(a.distanceTo(b));');
const end=html.lastIndexOf('})();</script>');
assert(end>0&&html.includes('test:StreetPets')&&html.includes('anchors,yards')&&html.includes('zleads?.push'));
const steps=['zooLab.start()'];
function action(name,...args){steps.push('zooLab.'+name+'(...'+JSON.stringify(args)+')')}
const snap=name=>steps.push(':grab '+name+'.png');
function view(name,...q){action('view',name,...q);snap(name)}
function visit(id,word){
  action('search',id,word);steps.push(':wait 340');snap(id+'-route');
  action('travel',id);snap(id+'-arrival');
  action('approach',id);snap(id+'-walk');action('talk',id);snap(id+'-guide');
  if(id!==1730)action('animals',id)
}
visit(1730,'成都动物园');
view('zoo-gate',2797,-18832,3.34,2778,-18795,6.53,54);
view('zoo-ram',2777,-18811,4.93,2772,-18790,11.01,56);
visit(1731,'熊猫馆');
view('zoo-pandas',2832,-18729.7,5.81,2841,-18707.1,1.83,58);
view('zoo-bamboo',2839.7,-18722.55,2.13,2838.56,-18713.34,.93,23);
visit(1732,'狮虎苑');
action('portrait','lion-face',9);snap('lion-face');
action('portrait','tiger-face',11);snap('tiger-face');
view('zoo-lions',3059,-18587.4,2.99,3057,-18574.94,1.29,36);
view('zoo-tiger',3001.6,-18623.3,2.43,3002.7,-18612.7,1.12,36);
visit(1733,'水禽湖');
view('zoo-lake',2704,-18525,7.26,2690,-18508,1.28,47);
view('zoo-birds',2690.8,-18517.6,2.24,2690,-18507,.831,36);
view('zoo-aerial',2745,-19007,297,2916,-18581,3,58);
for(let i=0;i<6;i++){
  action('pets','walk-pet-'+i,i);snap('walk-pet-'+i);
  if(i===0||i===3){action('walkChat','chat-'+i);snap('pet-chat-'+i)}
}
for(const [i,x,z] of [[0,-1624,-12869],[1,-1812,-12901],[2,-574,-1820],[3,-151,-44],[4,-114,63],[5,-315,-1851]]){
  action('free','free-'+i,x,z);snap('pet-free-'+i)
}
steps.push(':viewport 844 390');
const phones=[1731,1732];
for(const id of phones){
  action('mobile',id);snap(id+'-phone');
  action('timing',id);steps.push(':until zooLab.done','zooLab.samples')
}
steps.push(':viewport 568 320',':wait 250','zooLab.dialogue()','({checks:zooLab.checks})');
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
writeFileSync(join(dir,'test.html'),pack(html.slice(0,end)+'('+zooProbe+')();\n'+html.slice(end)));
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
const free=data.filter(o=>o.ids&&o.tag.startsWith('free-'));
assert(free.length>=4&&free.some(o=>o.show>3&&o.flee>.16));
assert.equal(new Set(free.flatMap(q=>q.ids)).size,8);
const walks=data.filter(o=>o.tag?.startsWith('walk-pet-'));
assert.equal(walks.length,6);
assert.deepEqual([...new Set(walks.map(o=>o.breed).filter(i=>i<4))].sort(),[0,1,2,3]);
assert.equal(new Set(walks.map(o=>o.breed).filter(i=>i>=4)).size,2);
const bubbles=data.find(o=>o.tag==='pet-dialogue');
assert(bubbles.checked===54&&bubbles.longest<=4);
for(const id of phones){
  const row=data.find(x=>x.tag==='timing-'+id);
  assert.deepEqual(row.view,[844,390]);assert.equal(row.raf.count,90);
  console.log(row.tag,row.raf,row.cpu)
}
console.log('PASS',data.length-1,'operations, zoo and street pets in WebView2');
