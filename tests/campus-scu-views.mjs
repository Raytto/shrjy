// Isolated WebView2 at desktop and simulated touch dimensions. The only
// instrumentation is in this local packed page. Keep the stock camera
// for travel snapshots and use a director camera for architecture views.
import {build,pack,unpack} from '../build.mjs';
import {join} from 'node:path';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME,'scu-'));
const file=join(dir,'world.html'),steps=join(dir,'steps.txt');
function study(){
 capturing=true;soundOn=false;
 const P=CDPlaces,R=CDRoads;
 const world=(s,x,z)=>[s.x+s.c*x-s.t*z,s.z+s.c*z+s.t*x];
 const drain=(x,z,y)=>{
   let n=0;
   do{R.update(x,z,y);n++}while(R.stats().queued&&n<150);
   P.update(x,z,y);return n
 };
 window.studyStart=()=>{
   let active=null;
   const lock=q=>{active=q;document.dispatchEvent(new Event('pointerlockchange'))};
   Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>active});
   document.exitPointerLock=()=>lock(null);canvas.requestPointerLock=()=>lock(canvas);
   beginGame(false,0,true);closeSheet(false);leaveLook(false);
   guard.touring=true;guard.nextIn=null;guard.learn=false;
   BasinRain.choose(1);setHour(14,true);
   if(W<910){touchPinned=touchUI=true;mouseMode=false}
   syncUI();adjustBudget(W<910?1:3,'campus view test',true);
   return ['start',W,H,!!touchUI,P.sites.filter(s=>s.avenue>=85&&s.avenue<=87).map(s=>s.name)]
 };
 window.warpStudy=(id,word)=>{
   const d=AtlasPlaces.site(id);
   if(!d)return ['missing',id];
   const path=RouteLine.path({x:-165,z:191,y:.046,a:0,sp:0},d);
   if(guard)guard.tripCD=0;
   GameTips.reset();
   mutedUI=false;
   if(word){
     openAtlas();$('mapSearch').click();
     const field=$('roadName');field.value=word;field.dispatchEvent(new Event('input',{bubbles:true}));
     const hit=$('roadMatches').querySelector('button');
     if(hit?.querySelector('span')?.textContent!==d.name)throw Error('search '+word+' '+hit?.textContent);
     hit.click();
     if($('placeTitle').textContent!==d.name)throw Error('selection '+word);
     $('travelBtn').click()
   }else warpDistrict(id);
   leaveLook(false);closeSheet(false);
   const {x,z,y}=player,draws=drain(x,z,y);
   display(.016);display(.016);
   const blocked=!!obAt(x,y,z,.39,1.79,.37);
   return ['travel',id,d.name,+(hypot(x-d.a,z-d.b)).toFixed(2),+y.toFixed(3),blocked,!!overWater(x,z),draws,path.pts.length,round(path.dist)]
 };
 window.viewStudy=(id,name,frame)=>{
   const s=P.sites.find(t=>t.avenue===id&&(['bridge','river'].includes(name)?t.bridge:!t.bridge));
   const [cx,cz,cy,tx,tz,ty,fov]=frame;
   const [x,z]=world(s,cx,cz),[u,v]=world(s,tx,tz);
   Object.assign(player,{x,z,y:cy-1.68,a:atan2(u-x,z-v),fly:true,ground:false,vx:0,vy:0,vz:0});
   mutedUI=true;syncUI();GameTips.reset();
   const n=drain(x,z,cy);
   director={cam:V(x,cy,z),tar:V(u,ty,v),fov,cinema:true};
   try{display(1/60);display(1/60)}finally{director=null}
   return ['view',name,n,s.base.visible,s.detail.visible,renderer.info.render.triangles]
 };
 window.walkStudy=(zone,bridge,x,Z,X,z)=>{
   const s=P.sites.find(t=>t.avenue===zone&&!!t.bridge===bridge);
   const n=ceil(hypot(X-x,z-Z)/.147),errors=[];
   let y=.046,wet=0,last=true;
   for(let i=0;i<=n;i++){
     const [u,v]=world(s,mix(x,X,i/n),mix(Z,z,i/n));
     if(i===0||i%860===0)drain(u,v,y);
     const h=floorAt(u,y+.071,v,.29);
     const hit=obAt(u,y+.044,v,.32,1.74,.39),pool=!!overWater(u,v);
     if(pool)wet++;
     const ok=Number.isFinite(h)&&abs(h-y)<.52&&!hit&&(!pool||h>.55);
     if(!ok&&last)errors.push([i,round(u*10)*.1,round(v*10)*.1,y,h,!!hit,pool]);
     y=Number.isFinite(h)?h:y;last=ok
   }
   return ['walk',zone,bridge,n,wet,errors.slice(0,5)]
 };
 window.tryCampus=zone=>{
   const site=P.sites.find(t=>t.avenue===zone&&!t.bridge);
   const waypoints=zone===85?[[2.1,-52.8],[0,-36],[0,-17.6]]:zone===86?[[16.2,16.1],[0,10],[0,-21]]:[[0,70],[0,31.47]];
   const key=(code,down)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
   let total=0,peak=0;
   const march=([u,v])=>{
     const [x,z]=world(site,u,v),dist=()=>hypot(player.x-x,player.z-z);
     const frames=ceil(dist()*43)+100;
     key('ShiftLeft',true);key('KeyW',true);
     try{
       for(let j=0;j<frames&&dist()>.16;j++){
         player.a=atan2(x-player.x,player.z-z);simulate(1/60);total++;peak=max(peak,player.y)
       }
     }finally{key('KeyW',false);key('ShiftLeft',false)}
     for(let i=0;i<12;i++)simulate(1/60);
     if(dist()>.89){
       const near=[];
       for(let i=0;i<16;i++){
         const a=player.x+.48*cos(i*PI/8),b=player.z+.48*sin(i*PI/8),h=player.y;
         const o=obAt(a,h,b),r=R.blocked(a,h,b,.32,1.72,.39,true);
         if(o)near.push([i,o.type,!!P.blocked(a,h,b,.32,1.72,.39),r?.type,r&&Object.keys(r).slice(0,9),r?.x,r?.z])
       }
       const carsNear=cars.filter(c=>!c.dead&&hypot(c.x-player.x,c.z-player.z)<7).map(c=>[c.x,c.z,c.sp,c.def?.name]);
       throw Error('march '+[zone,u,v,peak,player.x,player.z,player.y,dist(),gate,paused,player.down,player.speed,stun]+JSON.stringify([near,carsNear]))
     }
   };
   for(const p of waypoints.slice(1))march(p);
   const end=player.y;
   // If a live car blocks the return crossing use the adjoining west path.
   // No traffic removal, movement override or warp during this walk.
   let diversion=null;
   for(const p of waypoints.slice(0,-1).reverse()){
     try{march(p)}catch(e){
       const c=cars.find(c=>!c.dead&&hypot(c.x-player.x,c.z-player.z)<c.def.d*.5+1.1);
       if(zone!==85||p!==waypoints[0]||!c)throw e;
       diversion=[c.def?.name,c.x,c.z,c.sp];
       for(const q of [[0,-36],[-6.4,-36],[-6.4,-52.8],p])march(q)
     }
   }
   display(.016);
   return ['keys',zone,total,peak,end,player.y,diversion]
 };
}
const body=unpack(build()).replaceAll('\r','').replace('\n})();</script>',()=> '\n('+study+')();\n})();</script>');
writeFileSync(file,pack(body));
const touch=process.argv.includes('--touch'),lines=['studyStart()'];
const snap=id=>lines.push(':wait 95',':grab '+join(dir,id+'.png'));
const views=[
 [85,'mingde',[28,-107,14,0,0,13.7,49]],
 [85,'gate',[-1,-241,3.82,-8.9,-211,6.4,52]],
 [86,'clock',[11.68,47,8.73,0,0,15.76,54]],
 [86,'west',[-91,111,85,-27,-64,1,66]],
 [86,'hede',[-116,-120,5.19,-145.5,-149,10.73,51]],
 [87,'library',[14,98,5.2,0,16,11,52]],
 [87,'bridge',[-92,-3.3,5.59,23,.7,3.81,56]],
 [87,'river',[-130,-93,41,-117,0,2.1,65]]
];
for(const zone of [85,86,87]){
 const id=1599+zone;
 const words={1684:'川大望江',1685:'川大华西',1686:'川大江安',1622:'华西坝钟楼'};
 const travel=id=>lines.push('warpStudy('+id+','+JSON.stringify(process.argv.includes('--atlas')?words[id]:null)+')');
 if(zone===86)travel(1622);
 travel(id);snap('arrival-'+id);
 if(zone===85&&process.argv.includes('--keys'))lines.push('walkStudy(85,false,2.1,-52.8,0,-36)');
 if(process.argv.includes('--keys'))lines.push('tryCampus('+zone+')');
 if(touch)continue;
 for(const v of views.filter(v=>v[0]===zone)){
   lines.push('viewStudy(...'+JSON.stringify(v)+')');snap(v[1])
 }
 if(zone===85)lines.push('walkStudy(85,false,-8.9,-221,-6.4,-34)','walkStudy(85,false,0,-36,0,-17)');
 if(zone===86)lines.push('walkStudy(86,false,0,17,0,-31)');
 if(zone===87)lines.push('walkStudy(87,false,0,70,0,33)','walkStudy(87,true,-196,-7,216,-7)','walkStudy(87,true,-196,7,216,7)')
}
writeFileSync(steps,lines.join('\n'));console.log(dir);
const p=spawnSync(process.argv[2],[file,steps,touch?'852':'1280',touch?'393':'740',join(dir,'profile')],{encoding:'utf8',windowsHide:true,timeout:120000});
writeFileSync(join(dir,'raw.log'),p.stdout+'\n'+p.stderr);
console.log(p.status,p.stdout.slice(-2000),p.stderr.slice(-300));
assert.equal(p.status,0);
const data=p.stdout.split(/\r?\n/).filter(line=>line.startsWith('[')).map(JSON.parse);
const travels=data.filter(row=>row[0]==='travel');
assert.equal(travels.length,4);
for(const v of travels){assert.equal(v[3],0);assert.equal(v[5],false);assert.equal(v[6],false);assert.ok(v[8]>4)}
if(process.argv.includes('--keys')){
 assert.ok(data.some(v=>v[0]==='walk'&&v[1]===85&&v[3]===116&&!v[5].length));
 const moves=data.filter(row=>row[0]==='keys');
 assert.equal(moves.length,3);
 for(const row of moves)assert.ok(row[2]>300&&Math.abs(row[4]-({85:5.44,86:0,87:1.08})[row[1]])<.13&&row[5]<.15,JSON.stringify(row))
}
if(!touch){
 const walks=data.filter(row=>row[0]==='walk'),frames=data.filter(row=>row[0]==='view');
 assert.equal(frames.length,8);assert.equal(walks.length,process.argv.includes('--keys')?7:6);
 assert.ok(frames.every(v=>v[3]&&v[4]));assert.ok(walks.every(v=>!v[5].length&&(!v[2]||v[4]>100)))
}
console.log('SCU PASS',dir)
