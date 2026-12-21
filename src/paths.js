// Local route field through the changing streets. Updated after breaks or a change of block.
// Local route field through the changing streets. Updated after breaks or a change of block.

const cols=83,rows=83,navN=cols*rows,walkable=new Uint8Array(navN),distanceMap=new Int16Array(navN),waveQ=new Int16Array(navN);
let routeTimer=0,routeSeen=-1,routeHome=-1,navX=-41,navZ=-41;
const navIndex=(x,z)=>clamp(round(x/2)-navX,0,cols-1)+cols*clamp(round(z/2)-navZ,0,rows-1);
function rebuildRoutes(t,c){
 routeTimer-=t;if(routeTimer>0)return;
 routeTimer=.43;
 const ox=round(c.x/32)*16-41,oz=round(c.z/32)*16-41;
 if(ox!==navX||oz!==navZ){navX=ox;navZ=oz;routeSeen=-2}
 let start=navIndex(c.x,c.z),version=stats.broken+stats.placed;
 if(start===routeHome&&version===routeSeen)return;
 if(version!==routeSeen){
  walkable.fill(1);
  region(c.x,c.z,100,o=>{
   if(o.dead||o.falling||o.deck||abs(o.x-c.x)>98+o.w*.5||abs(o.z-c.z)>98+o.d*.5||o.type==='pave'||!o.solid||o.y+o.h*.5<.5||o.y-o.h*.5>2.3)return;
   let left=max(0,ceil((o.x-o.w/2-.55)/2)-navX),right=min(cols-1,floor((o.x+o.w/2+.55)/2)-navX);
   let a=max(0,ceil((o.z-o.d/2-.55)/2)-navZ),b=min(rows-1,floor((o.z+o.d/2+.55)/2)-navZ);
   for(let z=a;z<=b;z++)for(let i=left;i<=right;i++)walkable[i+z*cols]=0
  })
 }
 routeHome=start;routeSeen=version;
 let ptr=0,end=0;distanceMap.fill(30666);distanceMap[start]=0;waveQ[end++]=start;
 while(ptr<end){
  const n=waveQ[ptr++],v=distanceMap[n]+1;
  if(n>cols-1&&walkable[n-cols]&&distanceMap[n-cols]>v){distanceMap[n-cols]=v;waveQ[end++]=n-cols}
  if(n<navN-cols&&walkable[n+cols]&&distanceMap[n+cols]>v){distanceMap[n+cols]=v;waveQ[end++]=n+cols}
  if(n%cols>0&&walkable[n-1]&&distanceMap[n-1]>v){distanceMap[n-1]=v;waveQ[end++]=n-1}
  if(n%cols!==cols-1&&walkable[n+1]&&distanceMap[n+1]>v){distanceMap[n+1]=v;waveQ[end++]=n+1}
 }
}
function pathHeading(n,c,heading){
 // The footfalls clear the giants' path. A heading snapped to the street
 // grid may leave a large creature standing across, rather than facing, its target.
 if(n.giant||n.kind==='king'||n.flying||n.z>=coast||n.d<4.6)return heading;
 let best=Infinity,target=heading;
 const k=navIndex(n.x,n.z),r=min(.84,n.radius*.57);
 if(!n.stick&&n.d<12){
  let pass=true;for(let j=1.4;j<min(n.d,9);j+=1.81)if(obAt(n.x+sin(heading)*j,n.y,n.z+cos(heading)*j,r,1.55)){pass=false;break}
  if(pass)return heading
 }
 for(let row=-1;row<2;row++)for(let col=-1;col<2;col++){
   if(!(col||row))continue;
   let j=k+row*cols+col;if(j<0||j>=navN||distanceMap[j]>30000||!walkable[j])continue;
   let x=(j%cols+navX)*2,z=(floor(j/cols)+navZ)*2,dx=x-n.x,dz=z-n.z;
   if(abs(dx)>4)continue;
   const cost=distanceMap[j]+hypot(dx,dz)*.415+.065*hypot(x-c.x,z-c.z);
   if(cost<best){best=cost;target=atan2(dx,dz)}
 }
 return target
}

function spawnLocation(kind,c=vehicle||player){
 const face=vehicle?driveCam:player.a;
 const giant=kind==='king',flying=kind==='moth'||kind==='seer';
 for(let i=0;i<30;i++){
   let a=face+((i>=11||guard.wave>3&&rnd()<.5)?rr(-PI,PI):rr(-1.13,1.13));
   const dist=giant?rr(28,38):guard.wave<3?rr(10.8,19.2):rr(15,28);
   let x=c.x+sin(a)*dist,z=c.z-cos(a)*dist;
   if(z<CDTerrain.top+3||z>CDTerrain.bottom-3||x<CDTerrain.left+3||x>CDTerrain.right-3)continue;
   if(!giant&&(obAt(x,terrainDeck(x,z)+.16,z,.57,2)||monsters.some(n=>!n.dead&&hypot(n.x-x,n.z-z)<1.92)))continue;
   if(!giant&&!flying&&z<coast&&distanceMap[navIndex(x,z)]>30000&&i<21)continue;
   return [x,z];
 }
 return c.z>=coast?[clamp(c.x+13,CDTerrain.left+3,CDTerrain.right-3),clamp(c.z+8,coast+5,CDTerrain.bottom-6)]:clearSpot(c.x+sig()*14,c.z+sig()*10)
}
function spawnMob(k,x,z,scale=1,small=false,dragon=false){
 const g=guard,d=fauna[k],elite=scale>1.15;
 if(x==null)[x,z]=spawnLocation(k);
 const c=vehicle||player,w=k==='king'?1:(1+max(0,g.wave-2)*.135);
 const hp=ceil(d[1]*g.setting.tough*w*(small?.61:elite?1.91:1)*(1+g.loop*.31));
 const giant=!dragon&&GiantArt.profile(k,scale);
 const high=giant?giant.air||0:k==='moth'?2.43:k==='seer'?3.12:0;
 const n={id:++g.id,kind:k,x,y:terrainDeck(x,z)+high,z,a:atan2(c.x-x,c.z-z),walk:0,
   speed:d[2]*g.setting.pace*rr(.93,1.09)*(1+.043*max(0,g.wave-2)),size:scale,height:d[3]*scale,radius:d[4]*scale,
   hp,top:hp,phase:1,air:high,flying:!!high,hurt:0,wind:0,windTotal:1,spawn:small?.32:.794,small,elite,
   act:'',timer:rr(.74,1.41),kx:0,kz:0,stick:0,away:0,turn:0,think:0,smash:0,age:0,frozen:0,rammed:0,dead:false,far:0,atk:0,wedged:0,salt:0
 };
 if(giant){
   n.giant=giant;n.radius=giant.radius;n.height=giant.height;n.speed=giant.pace*g.setting.pace;
 }
 monsters.push(n);
 if(!dragon&&(k==='king'||k==='shell'&&!giant)){
  const r=k==='king'?9.8:2.79;
  g.enemyBreak+=monsterStrike(V(x,n.y+r*.49,z),r,12);ring(V(x,n.y+1,z),r*2.6,0xff8740,.73)
 }
 if(k==='king'&&!dragon){g.boss=n;g.alarm='渊冠 · 沉钟';g.alarmDetail='击中发光的核心可造成双倍伤害';g.alarmTime=2.86;shaking=.17;sfx('fall')}
 return n
}
// One contact at a time, regardless of frame rate. Contacts follow the
// animated tarsi or hooves. The heavy bell also presses down the central
// lane, so a low roof cannot pass through its body between two strides.
function giantFootfall(n,moving){
 if(n.smash>0||!moving||n.flying||n.z>coast+4)return;
 const king=n.kind==='king',pose=GiantArt.pose(n),pads=pose.pads;
 const last=n.steps||(n.steps=[]),k=n.contact||0;
 const press=king&&k%3===1;
 let foot=null;
 if(press){
   foot=GiantArt.toWorld(n,V(k%2?-.047*n.height:.047*n.height,0,.231*n.height))
 }else{
   for(let i=0;i<pose.feet;i++){
     const j=(i+(n.nextPad||0))%pose.feet;
     if(pads[j].y>n.height*.038)continue;
     const p=GiantArt.toWorld(n,pads[j]);
     if(last[j]&&blip(p,last[j])<n.giant.stride*.195)continue;
     n.nextPad=(j+1)%pose.feet;
     last[j]=foot=p;break
   }
 }
 if(!foot){n.smash=.071;return}
 n.smash=king?.209:.291;n.contact=k+1;
 const r=king?press?9.77:8.45:clamp(n.height*.193,1.82,4.61);
 const ground=terrainDeck(foot.x,foot.z);
 foot.y=ground+r*.389;
 if(overWater(foot.x,foot.z)){
   if(king)smoke(foot.x,ground+.49,foot.z,0,2.56,0,8.4,.93,0xc0eeff,.57);
   return
 }
 // The shared creature impact respects terrain, street decks and cavities.
 const broken=monsterStrike(foot,r,king?15:7.72);
 guard.enemyBreak+=broken;
 if(!king&&!broken)return;
 const force=king?1:.392;
 const distance=blip(foot,vehicle||player);
 if(distance<126){
   shaking=max(shaking,force*(broken?.103:.041)*(1-distance/137));
   if(broken||k%4===0)sfx('impact',.27*force)
 }
 const count=broken?6:2;
 for(let i=0;i<count;i++){
   const a=i*TAU/count+k*.877,dx=sin(a),dz=cos(a);
   smoke(foot.x+dx*r*.66,ground+.893,foot.z+dz*r*.66,dx*3.18,1.913,dz*3.18,
     r*(broken?1.396:.721),broken?1.61:1.14,0xcac1b1,broken?.47:.22,8)
 }
}
function nibble(n,r=2.16){
 if(n.smash>0)return;
 const p=V(n.x+sin(n.a)*n.radius,max(.91,n.y+.91),n.z+cos(n.a)*n.radius);
 guard.enemyBreak+=monsterStrike(p,r,5.8);n.smash=n.kind==='king'?.51:1.42
}

