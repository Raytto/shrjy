// Full local build with a test-only observation API. This does not ship.
import {build,pack,unpack} from '../build.mjs';
import {createHash} from 'node:crypto';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {bubbleProbe,addBubbleCases} from './folk-bubbles.mjs';
function lawns(){
 const check=(v,m)=>{if(!v)throw Error(m)};
 function init(){
   capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);resumeUnlocked();
   Object.assign(guard,{touring:true,nextIn:null,hp:80,teaChips:165,learn:false});
   BasinRain.choose(1);setHour(13,true);clearButtons();modeCam=0;
   if(W<=920){touchPinned=touchUI=true;mouseMode=false;syncUI();budget.tier=1}
   return {step:'init',size:[W,H],touchUI,tier:budget.tier}
 }
 function jump(x,z,h,a=0){
   if(W<=920)budget.tier=1;
   setHour(h,true);CityLife.reset();
   Object.assign(player,{x,y:floorAt(x,.37,z,.24),z,a,p:-.06,swim:false,fly:false,vx:0,vy:0,vz:0,speed:0,ground:true});
   clearButtons();viewCamera(.016);display(.016);
   for(let i=0;i<10;i++){CDRoads.update(x,z,2);if(!CDRoads.stats().queued)break}
   CDPlaces.update(x,z,3);
 }
 function grid(){
   const result=[];
   for(const [i,[X,Z,w,d]] of CDRoads._garden.entries()){
     const pts=[];
     for(let k=0;k<42&&pts.length<3;k++){
       const r=.68*Math.sqrt((k+.4)/42),a=k*2.4+i;
       const x=Math.round(X+w*r*cos(a)),z=Math.round(Z+d*r*sin(a));
       const y=CityLife._base(x,z,4.65,true);
       if(y==null||!CDRoads.gardenAt(x,z))continue;
       pts.push([x,z,y])
     }
     result.push([i,pts])
   }
   return {step:'grid',result}
 }
 function visit(id,X,Z,h=12.8,a=0){
   jump(X,Z,h,a);
   const times=[],slow=[],list=()=>CityLife.inspect().groups.filter(g=>!g.gone&&!g.pack);
   const cap=budget.tier<=1?6:budget.tier<4?9:12;
   const walk=new Set();
   for(let i=0;i<164;i++){
     if(i===31)for(const g of list())for(const n of g.people)n.at=[n.x,n.z];
     if(window.spotProfile)window.spotProfile=[];
     const start=performance.now();sim+=.1;now+=.1;CityLife.tick(.1);times.push(performance.now()-start);
     if(window.spotProfile&&times.at(-1)>1.7)slow.push([i,times.at(-1),window.spotProfile.slice(-15)]);
     if(i>31)for(const g of list())if(!g.entry)for(const n of g.people){
       if(g.walk&&n.at&&Math.hypot(n.x-n.at[0],n.z-n.at[1])>2)walk.add(n)
     }
   }
   GameTips.reset();viewCamera(.03);display(.016);
   const gl=renderer.getContext().getError();
   const round1=v=>Math.round(v*10)/10;
   const scenes=list().map(g=>[g.tiles?'mahjong':g.kind,round1(g.x),round1(g.z),g.people.length,+!!g.lawn,
       +!!g.impactSet,round1(hypot(X-g.x,Z-g.z)),g.key,+(!!g.entry),+(!!g.solo)]);
   const hits=scenes.filter(q=>q[6]<49),folk=hits.reduce((s,q)=>s+q[3],0);
   const close=hits.filter(q=>q[6]<32);
   const nearest=CDRoads.nearest(X,Z,0,96);
   const detail={x:X,z:Z,h,lonlat:CDData.lonlat(X,Z),street:CDRoads.where?.(X,Z),near:nearest?.d,
     foot:floorAt(X,.37,Z,.2),park:CDPlaces.parkLawn?.(X,Z,1),road:CDRoads.onRoad(X,Z),
     lawn:CDRoads.gardenAt(X,Z),water:overWater(X,Z),reserve:CDPlaces.reserve(X,Z,2),gap:CDPlaces.distance(X,Z)};
   const steady=times.slice(35).sort((a,b)=>a-b),warm99=steady[Math.floor(steady.length*.99)];
   times.sort((a,b)=>a-b);
   const timings=[times[155],times[162],times[163],times.reduce((a,b)=>a+b,0)/times.length].map(n=>round(n*100)/100);
   const safe=g=>!CDRoads.onRoad(g.x,g.z)&&!overWater(g.x,g.z)&&!obAt(g.x,g.y+.09,g.z,.44,2,.14);
   const unsafe=list().filter(g=>!safe(g)||g.people.some(n=>!safe(n))).map(g=>[g.x,g.z,g.kind]);
   const minGap=(list,p)=>list.reduce((d,g)=>min(d,hypot(g.x-p.x,g.z-p.z)-(g.r||0)),1e4);
   const props=CityLife.inspect(),gap=minGap([...list(),...props.benches,...props.drinks],{x:X,z:Z});
   return {step:id,gl,detail,warm99,cap,slow,info:[scenes.length,hits.length,close.length,folk,walk.size,...timings],scenes,unsafe,
      gap,booths:ChengduStalls.inspect().filter(o=>hypot(o.x-X,o.z-Z)<48).length}
 }
 function checkDates(){
   const result=[];
   for(const {x,z,a,y} of CityLife.matchLawns()){
     const s=sin(a),c=cos(a);
     jump(x+7*s,z+7*c,11.1,atan2(-s,c));
     for(let i=0;i<20;i++){sim+=.2;CityLife.tick(.2)}
     const view=CityLife.inspect();
     const spots=[...view.groups,...view.drinks,...view.benches];
     let free=0;
     for(const off of [-1.6,0,1.6])for(const d of [1,2,3]){
       const X=x+d*s+off*c,Z=z+d*c-off*s;
       if(!overWater(X,Z)&&!CDRoads.onRoad(X,Z)&&!obAt(X,y+.14,Z,.43,1.78,.13)&&abs(floorAt(X,.37,Z,.2)-y)<.14)free++
     }
     const gap=spots.reduce((r,g)=>min(r,hypot(x-g.x,z-g.z)-(g.r||0)),1e4);
     result.push([x,z,free,gap,!!CDRoads.gardenAt(x,z),!!obAt(x,.16,z,.46,2,.08)])
   }
   return {step:'dates',result}
 }
 function peers(){
   // Two retained camera positions using one room time. No connection,
   // payment, avatar or production world state is sent by this test.
   const original=['active','serverNow'].map(k=>Object.getOwnPropertyDescriptor(Online,k));
   const stamp=1797774137000,ret=[];
   function sample(x,z,h){
     jump(x,z,h);
     try{
       Object.defineProperties(Online,{active:{value:true,configurable:true},serverNow:{value:stamp,configurable:true}});
       for(let i=0;i<19;i++){sim+=.2;CityLife._visit(player)}
       return CityLife.inspect().groups.filter(g=>!g.gone&&g.lawn&&!g.solo).map(g=>{
         CityLife._walk(g);
         return [g.key,g.kind,g.x,g.z,!!g.tiles,!!g.full,g.people.map(n=>[n.id,...(g.walk?[n.x,n.z,n.a]:[])])]
       })
     }finally{Object.defineProperties(Online,{active:original[0],serverNow:original[1]})}
   }
   for(const [x,z,h] of [[-1624.18,-12680.72,21.84],[-1624.18,-12680.72,13.3],[-2319,4435,14.1],[29088,-602,14.6]]){
     const l=sample(x-5,z-2,h),r=sample(x+5,z+2,h);
     const same=l.filter(a=>r.some(b=>a[0]===b[0])),bad=same.filter(a=>!r.some(b=>JSON.stringify(a)===JSON.stringify(b)));
     ret.push([x,h,l.length,r.length,same.length,bad])
   }
   return {step:'peers',result:ret}
 }
 function impact(){
   const data=CityLife.inspect(),o=data.groups.find(g=>g.walk&&!g.gone);
   check(o,'walking site not streamed');
   const n=o.people[0],p=o.stop;
   Object.assign(player,{x:n.x,z:n.z+1.24,y:n.y,a:0});
   const canTalk=CityLife.near()===p;
   const c={x:n.x,y:n.y,z:n.z+3,a:0,sp:22,slip:0,def:{w:1.78,d:4.41,h:1.6,kg:1240}};
   StreetImpacts.people(c,n.x,n.z-.85,0,.175,true);
   const vy=n.streetDown?.vy,near=CityLife.near()===p;
   const shelter=data.groups.find(g=>g.impactSet?.boxes.length&&!g.entry&&(g.vendor||g.tiles));
   check(shelter,'vendor not streamed');
   const b=StreetImpacts.propAt(shelter.x,shelter.y+.18,shelter.z,.25,1.27);
   const shatter=!!b&&StreetImpacts.breakProp(b,V(b.x,b.y,b.z),16,11,c);
   for(let j=0;j<16;j++){StreetImpacts.tick(1/60);runDebris(1/60)}
   const rise=n.streetDown?.y-n.y;
   const pieces=rubble.filter(e=>e.streetFixture===shelter.key);
   // Subsequent teleports deliberately skip all global physics. Expire
   // these test fragments only, otherwise the previous canopy is frozen
   // in mid-air next time this site is used by a different day and hour.
   for(const b of pieces)b.life=0;
   runDebris(.001);
   return {step:'impact',canTalk,vy,rise,pieces:pieces.length,near,shatter,cleared:!CityLife.inspect().groups.includes(shelter)}
 }
 function see(kind){
   const o=CityLife.inspect().groups.find(q=>!q.gone&&!q.entry&&(kind==='stall'?q.vendor:kind==='mahjong'?q.tiles:q.kind===kind));
   if(!o)return {step:'see-'+kind,empty:true};
   for(const d of [6.8,5.9,5])for(const da of [.38,-.34,.84,-.75,0,1.4,-1.4,2.15,2.96]){
     const a=o.a+da,x=o.x+d*sin(a),z=o.z+d*cos(a);
     if(overWater(x,z)||obAt(x,.09,z,.52,1.95,.12)||abs(floorAt(x,.3,z,.2))>.16)continue;
     const eye=V(x,1.55,z),to=V(o.x,1,o.z).sub(eye);
     if(scanRay(eye,to.normalize(),d,false).d<d-.4)continue;
     Object.assign(player,{x,y:o.y,z,a:atan2(-sin(a),cos(a)),p:-.152});
     // Give the on-screen speaker marker time to follow a camera cut.
     for(let i=0;i<12;i++){sim+=1/60;now+=1/60;CityLife.tick(1/60)}
     viewCamera(.03);display(.016);
     return {step:'see-'+kind,x,z,d,key:o.key,gl:renderer.getContext().getError()}
   }
   return {step:'see-'+kind,empty:true}
 }
 function shrub(){
   const {x,z,a}=CityLife.matchLawns()[0];
   jump(x+6.79*sin(a),z+6.79*cos(a),13,atan2(-sin(a),cos(a)));
   player.p=-.08;
   viewCamera(.03);display(.016);
   return {step:'shrub',x,z,gl:renderer.getContext().getError()}
 }
 const frameData={frames:[],draw:[],update:[],hud:[],work:[]},spoken=new Set();
 function play(){
   jump(-1624.18,-12680.72,21.84,2.48);
   const original={};
   for(const k of ['tick','draw','paint']){
     original[k]=CityLife[k];
     const log=frameData[{tick:'update',draw:'draw',paint:'hud'}[k]];
     CityLife[k]=function(...args){
       const start=performance.now(),result=original[k](...args);log.push(performance.now()-start);
       return result
     }
   }
   let prior;
   const step=at=>{
     if(prior)frameData.frames.push(at-prior);
     prior=at;
     const t=performance.now();
     simulate(1/60);display(1/60);
     frameData.work.push(performance.now()-t);
     const voice=document.getElementById('streetVoice');
     if(!voice.hidden&&voice.textContent)spoken.add(voice.textContent);
     if(frameData.work.length<150)requestAnimationFrame(step);
     else Object.assign(CityLife,original)
   };
   requestAnimationFrame(step);
   return {step:'play',tier:budget.tier}
 }
 function timing(){
   const costs={};
   for(const k in frameData){
     const a=frameData[k].slice(8).sort((x,y)=>x-y);
     costs[k]=[a[floor(a.length*.5)],a[floor(a.length*.95)],a.at(-1)].map(v=>round(v*100)/100)
   }
   const frameCount=frameData.work.length;
   return {step:'timing',frameCount,costs,spoken:spoken.size,gl:renderer.getContext().getError()}
 }
 function done(){return {step:'end',ok:true,points:CityLife.matchLawns()}}
 return {init,grid,visit,checkDates,peers,impact,see,shrub,play,timing,done}
}
const [host='tools/film/previewHost.exe',selection='all',w='1280',h='720']=process.argv.slice(2);
const root=process.env.CWW_JOB_RUNTIME||tmpdir();mkdirSync(root,{recursive:true});
const dir=mkdtempSync(join(root,'lawns-')),end='\n})();</script>',source=unpack(build());
function instrument(src){
 if(selection==='voices')return src.replace('return {tick,draw,reset,cheer,near,use,market:',
   'return {_market:MarketTalk,_visibility:visibleFrom,_topicLine:(n,k)=>speak(n,bestLine(k,true),k,1),tick,draw,reset,cheer,near,use,market:');
 if(selection!=='profile')return src;
 const a=src.indexOf('const CityLife=(()=>{'),b=src.indexOf('anglers:RiverUncle,stoneFans:StoneWatch,',a);
 assert(a>0&&b>a);
 const names=/\bfunction (refreshStreet|visit|candidate|baseAt|sceneAt|survey|conversation|step|install|tick|update|walkGroup|open|directSun|seatsInSun|exclusions|eligible|scan|announce|sky|speak|route|plan)\(/g;
 let i=0;
 const wrapped=src.slice(a,b).replace(names,(_,name)=>{
   const f='_orig_'+name+(++i);
   return 'function '+name+'(...args){const t=performance.now();try{return '+f+'(...args)}finally{const d=performance.now()-t;if(d>.7)window.spotProfile.push(["'+name+'-'+i+'",Math.round(d*10)/10])}} function '+f+'('
 });
 return src.slice(0,a)+'window.spotProfile=[];'+wrapped+src.slice(b)
}
const page=instrument(source)
 .replace('anglers:RiverUncle,stoneFans:StoneWatch,','_base:baseAt,_visit:visit,_walk:walkGroup,anglers:RiverUncle,stoneFans:StoneWatch,')
 .replace('return {init,nearLots,segments,','return {_garden:gardens,init,nearLots,segments,')
 .replace(end,()=>';window.lawns=('+lawns.toString()+')();'+
   (selection==='voices'?';window.bb=('+bubbleProbe.toString()+')(window.lawns);':'')+end)
 .replace('<head>',()=>'<head><script>window.addEventListener("unhandledrejection",e=>window.bootFault=e.reason?.stack)</script>');
assert(page.includes('_garden:gardens,')&&page.includes('_base:baseAt,'));
const hash=createHash('sha256').update(source).digest('hex'),steps=['window.bootFault||lawns.init()'];
const run=(expr,name)=>{steps.push('lawns.'+expr);if(name)steps.push(':wait 85',':grab '+name+'.png')};
if(selection==='before')run('grid()');
if(selection==='voices')addBubbleCases(steps);
const spots=[
 ['junping',-1624.18,-12680.72,21.84,2.48],['day',-1624.18,-12680.72,13.3,2.48],
 ['d4',-165,191,13.1],['west',-3497,-16355,11.3],['south',-2319,4435,14.1],
 ['suburb',-114,11007,14.6],['east',3301,-11310,13.8],['airport',4621,-1258,10.4],
 ['north',763,-19740,11.1],['open',-13541,-7084,15.2],['farEast',29088,-602,14.6],
 ['plain',18571,-4280,14.9],['lake',-1641,-12740,21.5],['dark',-1624.18,-12680.72,2.35],
 ['homes',-1015,-11055,12.4]
];
for(const args of spots)if(selection==='all'||selection==='profile'||selection==='before'||selection.split(',').includes(args[0])){
 run('visit('+JSON.stringify(args).slice(1,-1)+')',selection==='profile'?null:args[0]);
 if(selection==='all'&&(args[0]==='junping'||args[0]==='day'))
   for(const k of args[0]==='junping'?['stall','stroll']:['sun','mahjong'])
     run('see('+JSON.stringify(k)+')',args[0]+'-'+k);
 if(selection==='all'&&args[0]==='south')run('see("tent")','tent');
 if(args[0]==='junping'&&selection==='all')run('impact()')
}
if(selection==='all'||selection==='probe'){run('checkDates()');run('peers()');run('shrub()','shrub')}
if(selection==='all'||selection==='timing'){run('play()');steps.push(':wait 9000');run('timing()','continuous')}
run('done()');
writeFileSync(join(dir,'game.html'),pack(page));writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
console.log(dir,hash);
const p=spawnSync(resolve(host),['game.html','steps.txt',w,h,'profile'],{cwd:dir,windowsHide:true,timeout:210000,maxBuffer:8e6,encoding:'utf8'});
const text=(p.stdout||'')+'\n'+(p.stderr||'');writeFileSync(join(dir,'host.log'),text);assert.ifError(p.error);
const rows=text.split(/\r?\n/).filter(v=>v.startsWith('{')&&v.includes('"step":')).map(v=>JSON.parse(v));
writeFileSync(join(dir,'report.json'),JSON.stringify({hash,rows},null,2));
for(const r of rows)console.log(r.step,r.info||'',r.gl??'');
for(const e of text.split(/\r?\n/).filter(v=>v.includes('ERROR')).slice(0,5))console.log(e.slice(0,240));
assert.equal(p.status,0,text.slice(-340));assert(text.includes('Check [[],0]'));
assert(!text.includes('ERROR renderer'),'WebView2 renderer fault');
assert.equal(rows.length,steps.filter(s=>!s.startsWith(':')).length);
assert(rows.at(-1).ok&&rows.every(q=>!q.gl));
if(selection==='voices'){
 const get=k=>rows.find(q=>q.step==='bubble-'+k);
 const auto=get('ambient');
 assert(auto.speakers>=2&&auto.quiet>12&&auto.visible>12&&auto.lines.some(q=>q[1]));
 for(const k of ['stroll','sun','tiles','fullTiles']){
   const q=get(k);assert(q&&q.through&&q.text.trim());
   assert(Math.abs(q.span-q.normal*1.5)<1e-5);assert(get('expired-'+k).hidden)
 }
 assert(!get('tiles').full&&get('tiles').people===3);
 assert.doesNotMatch(get('tiles').text,/四个人|人齐咯|全桌凑齐/);
 assert(get('fullTiles').full&&get('fullTiles').people===4);
 assert.doesNotMatch(get('fullTiles').text,/三缺一|这个位置你来坐|还差一个/);
 assert(get('chat').ended&&get('chat').log.length<4);
 assert.equal(get('cap-gone').labels.length,0);
 assert(get('cap-held').labels.length>=2)
}
if(selection==='all'){
 const get=k=>rows.find(q=>q.step===k);
 const seen=rows.filter(q=>q.scenes);
 const day=get('day'),night=get('junping'),d4=get('d4'),hit=get('impact');
 assert.equal(seen.length,spots.length);
 for(const q of seen){
   assert(!q.unsafe.length,q.step+' unsafe '+JSON.stringify(q.unsafe));
   assert(q.scenes.length<=q.cap&&q.scenes.every(p=>p[5]===1),q.step+' occupancy or contacts');
   assert(q.warm99>=0&&q.info.every(Number.isFinite));
 }
 assert(day.detail.park&&night.detail.park&&night.info[1]>=3&&day.info[1]>=3);
 assert(day.info[4]>0&&night.info[4]>0);
 assert(!night.scenes.some(v=>['sun','tent','mat','work'].includes(v[0])));
 assert(get('farEast').info[1]>0&&get('dark').info[1]<night.info[1]);
 assert(d4.gap>=48&&d4.booths===0);
 const types=new Set(seen.flatMap(x=>x.scenes.filter(v=>v[4]).map(v=>v[0])));
 for(const k of ['stroll','tent','sun','mahjong','tea','cake'])assert(types.has(k),k);
 assert(hit.canTalk&&hit.vy>2&&hit.rise>.27&&!hit.near&&hit.shatter&&hit.cleared&&hit.pieces>0);
 assert(get('dates').result.every(q=>q[2]===9&&q[3]>=4.6&&q[4]&&q[5]));
 assert.equal(get('dates').result.length,4);
 assert(get('peers').result.every(q=>q[4]>0&&!q[5].length));
 assert(!rows.some(r=>r.empty));
 assert.equal(get('timing').frameCount,150);
 assert(Object.values(get('timing').costs).every(v=>v.every(Number.isFinite)));
}
console.log('PASS',rows.length)
