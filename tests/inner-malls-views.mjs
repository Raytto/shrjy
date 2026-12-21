// Isolated WebView2 at desktop and simulated touch dimensions. The only
// instrumentation is in this local packed page. Keep the stock camera
// for travel snapshots and use a director camera for architecture views.
import {build,pack,unpack} from '../build.mjs';
import {join} from 'node:path';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME,'malls-'));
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
   syncUI();adjustBudget(W<910?1:3,'mall view test',true);
   return ['start',W,H,!!touchUI,P.sites.filter(s=>s.retail).map(s=>s.name)]
 };
 window.warpStudy=(id,query)=>{
   const d=AtlasPlaces.site(id);
   if(!d)return ['missing',id];
   const path=RouteLine.path({x:-165,z:191,y:.046,a:0,sp:0},d);
   if(guard)guard.tripCD=0;
   GameTips.reset();
   mutedUI=false;
   if(query){
     openAtlas();$('mapSearch').click();
     const field=$('roadName');field.value=query;field.dispatchEvent(new Event('input',{bubbles:true}));
     const hit=$('roadMatches').querySelector('button');
     if(hit?.querySelector('span')?.textContent!==d.name)throw Error('search '+query+' '+hit?.textContent);
     hit.click();
     if($('placeTitle').textContent!==d.name)throw Error('selection '+query);
     $('travelBtn').click()
   }else warpDistrict(id);
   leaveLook(false);closeSheet(false);
   const {x,z,y}=player,draws=drain(x,z,y);
   GameTips.reset();display(.016);display(.016);
   const blocked=!!obAt(x,y,z,.39,1.79,.37);
   const last=path.pts.at(-1),gap=last?hypot(x-last.x,z-last.z):Infinity;
   let first=null,h=last?.y||0;
   if(last){
     const n=max(1,ceil(gap/.65));
     for(let j=0;j<=n;j++){
       const X=mix(last.x,x,j/n),Z=mix(last.z,z,j/n),Y=floorAt(X,h+.28,Z,.24);
       if(!Number.isFinite(Y)||abs(Y-h)>.52||obAt(X,Y+.055,Z,.37,1.78,.29)||
         Y<.05&&overWater(X,Z)&&!R.inTube(X,Y,Z)){first=[round(X),round(Z),j];break}
       h=Y
     }
   }
   return ['travel',id,d.name,+(hypot(x-d.a,z-d.b)).toFixed(2),+y.toFixed(3),blocked,!!overWater(x,z),draws,path.pts.length,round(path.dist),round(gap),first]
 };

 window.facade=(id,inside)=>{
   const d=AtlasPlaces.site(id),s=P.sites.find(t=>t.avenue===id-1600);
   let [x,z,y,u,v,h,fov]=d.shot;
   // Face the stairs from the occupied floor, using the measured hall's
   // long axis rather than assuming the centre line is a major street.
   if(inside){
     const {x:X,z:Z,w:W,d:D}=s.retail[0],A=W>D?PI/2:0;
     const tx=(p,q)=>world(s,X+cos(A)*p-sin(A)*q,Z+sin(A)*p+cos(A)*q);
     const a=min(W,D)*.5,b=max(W,D)*.5;
     [x,z]=tx(min(5,a*.19),-min(b-4.7,max(11,b*.235)));
     [u,v]=tx(-min(5,a*.17),min(4,b*.14));
     y=1.88;h=5.4;fov=72
   }
   Object.assign(player,{x,z,y:y-1.68,a:atan2(u-x,z-v),fly:true,ground:false,vx:0,vy:0,vz:0});
   mutedUI=true;syncUI();GameTips.reset();
   const n=drain(x,z,y);
   director={cam:V(x,y,z),tar:V(u,h,v),fov,cinema:true};
   try{display(1/60);display(1/60)}finally{director=null}
   return ['view',id,n,s.base.visible,s.detail.visible,renderer.info.render.triangles,inside]
 };
 window.walkStudy=id=>{
   const d=AtlasPlaces.site(id),delta=hypot(d.x-d.a,d.z-d.b),errors=[];
   let y=.046,last=true;
   for(let i=0;i<=126;i++){
     const u=mix(d.a,d.x,i*.1/delta),v=mix(d.b,d.z,i*.1/delta);
     const h=floorAt(u,y+.071,v,.29);
     const hit=obAt(u,y+.044,v,.32,1.74,.39),pool=!!overWater(u,v);
     const ok=Number.isFinite(h)&&abs(h-y)<.52&&!hit&&!pool;
     if(!ok&&last)errors.push([i,u,v,y,h,!!hit,pool]);
     y=Number.isFinite(h)?h:y;last=ok
   }
   return ['walk',id,errors.slice(0,5)]
 };
 // 1729 and 1736 have opposite main doors along the short hall axis.
 // Start at the real teleport and use gameplay input for every metre.
 // Only yaw and the simulation clock are steered by the test.
 window.tryStairs=id=>{
   const site=P.sites.find(t=>t.avenue===id-1600);
   const {x,z,w,d}=site.retail[0];
   const U=min(8.2,max(3.25,d*.116)),V=min(w*.5-4.1,max(6.6,5.12*1.42,w*.119));
   const lane=-U+min(3.52,U*.813)*.5+.343,q=id===1729?-1:1;
   const route=[[q*(d*.5+8.3),0],[q*(U+3.6),0],[q*(U+3.6),-V-2.35],[lane,-V-2.35],[lane,V+2.35]];
   const key=(code,down)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
   let steps=0,peak=0;
   const walk=([u,v])=>{
     const [a,b]=world(site,x-v,z+u),dist=()=>hypot(a-player.x,b-player.z);
     const frames=ceil(dist()*42)+100;
     key('ShiftLeft',true);key('KeyW',true);
     try{
       for(let j=0;j<frames&&dist()>.16;j++){
         player.a=atan2(a-player.x,player.z-b);simulate(1/60);steps++;peak=max(peak,player.y)
       }
     }finally{key('KeyW',false);key('ShiftLeft',false)}
     for(let i=0;i<12;i++)simulate(1/60);
     if(dist()>.88)throw Error('walk '+[id,u,v,peak,player.x,player.z,dist(),gate,paused])
   };
   for(const p of route.slice(1))walk(p);
   const balcony=player.y;
   for(const p of route.slice(0,-1).reverse())walk(p);
   display(.016);
   return ['stairs',id,steps,peak,balcony,player.y]
 };
}
const body=unpack(build()).replaceAll('\r','').replace('\n})();</script>',()=> '\n('+study+')();\n})();</script>');
writeFileSync(file,pack(body));
const touch=process.argv.includes('--touch'),lines=['studyStart()'];
const snap=id=>lines.push(':wait 95',':grab '+join(dir,id+'.png'));
const sites=[1720,1721,1722,1723,1724,1725,1726,1727,1728,1729,1736,1737,1614,1621,1625,1626];
const aliases=['金牛凯德','盛和一路99号','万象城C馆','金牛万达','锦江万达','上城天街','成华SM','富力天汇',
  '建设路印象城','三千集','仁和光华','伊藤双楠','凯德·天府','来福士广场','仁恒置地广场','天府红'];
const requested=process.argv.slice(3).map(Number).filter(id=>sites.includes(id));
const selected=requested.length?requested:sites;
for(const id of selected){
 const query=process.argv.includes('--atlas')?aliases[sites.indexOf(id)]:null;
 lines.push('warpStudy('+id+','+JSON.stringify(query)+')');snap('arrival-'+id);
 if(id>1700)lines.push('walkStudy('+id+')');
 if(process.argv.includes('--keys')&&(id===1729||id===1736))lines.push('tryStairs('+id+')');
 if(touch)continue;
 lines.push('facade('+id+',false)');snap('front-'+id);
 if(id>1700){lines.push('facade('+id+',true)');snap('inside-'+id)}
}
writeFileSync(steps,lines.join('\n'));console.log(dir);
const p=spawnSync(process.argv[2],[file,steps,touch?'852':'1120',touch?'393':'640',join(dir,'profile')],{encoding:'utf8',windowsHide:true,timeout:175000});
writeFileSync(join(dir,'raw.log'),p.stdout+'\n'+p.stderr);
console.log(p.status,p.stdout.slice(-3500),p.stderr.slice(-300));
assert.equal(p.status,0);
const data=p.stdout.split(/\r?\n/).filter(line=>line.startsWith('[')).map(JSON.parse);
const travels=data.filter(row=>row[0]==='travel');
assert.equal(travels.length,selected.length);
for(const v of travels){
 assert.equal(v[3],0,'arrival '+v[1]);assert.equal(v[5],false);assert.equal(v[6],false);assert.ok(v[8]>4)
}
const walks=data.filter(row=>row[0]==='walk'),frames=data.filter(row=>row[0]==='view');
assert.equal(walks.length,selected.filter(id=>id>1700).length);
for(const w of walks)assert.deepEqual(w[2],[],'gate '+w[1]);
if(process.argv.includes('--keys')){
 const stairs=data.filter(row=>row[0]==='stairs');
 assert.ok(stairs.length>0);
 for(const q of stairs)assert.ok(q[2]>200&&q[3]>5&&Math.abs(q[4]-5.12)<.13&&q[5]<.15,JSON.stringify(q))
}
if(!touch){
 assert.equal(frames.length,selected.length+walks.length);
 assert.ok(frames.every(v=>v[3]&&v[4]))
}
console.log('Inner malls PASS',dir)
