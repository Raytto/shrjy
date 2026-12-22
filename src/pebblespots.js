// A small deterministic patch around the player. These props have no map,
// physics or inventory ID. A rubble round is just a flat, temporary site.
const PebbleSpots=(()=>{
 const span=17,distance=25,radius=2.22,colors=[0xa29c91,0xc8bda6,0x766e67,0xb4a38c,0xbec7c2,0x8b929c,0xd2cdb8,0x937f72];
 const en=()=>window.parkLanguage.en;
 const cells=new Map(),visible=[];
 let owner,ci,cj,cache=null,said=0;
 function noise(k){
   k=Math.imul(k^k>>>16,0x7feb352d);
   k=Math.imul(k^k>>>15,0x846ca68b);
   return ((k^k>>>16)>>>0)/4294967296
 }
 function reset(){
   cells.clear();visible.length=0;owner=ci=cj=cache=null;said=0
 }
 function dry(x,z,y){
   return !overWater(x,z)&&Angling.pondLevel(x,z)<=y+.06&&currentAt(x,z).h<y+.06
 }
 function flat(x,z,y,r=.29){
   if(!dry(x,z,y)||abs(floorAt(x,y,z,.14)-y)>.028||obAt(x,y+.026,z,r,1.86,.052))return false;
   for(let i=0;i<4;i++){
     const X=x+(i<2?(i?1:-1)*r:0),Z=z+(i>1?(i===2?1:-1)*r:0);
     if(abs(floorAt(X,y,Z,.11)-y)>.025)return false
   }
   return true
 }
 // Preserve the original painted-pixel test at 2 m resolution. Read each
 // band already copied by uploadDistrict and keep just one bit per pixel.
 // A drive across cells will never wait for GPU-to-canvas readback.
 let lawnBits;
 function terrain(g,y,h,sourceRow=0){
   const w=roadTexture.width;
   if(!y)lawnBits=new Uint8Array(ceil(w*roadTexture.height/8));
   const data=g.getImageData(0,sourceRow,w,h).data;
   for(let j=y*w,k=0;k<data.length;k+=4,j++)
     if(data[k+1]>data[k]+10&&data[k+1]>data[k+2]+19)lawnBits[j>>3]|=1<<(j&7)
 }
 function* bake(){
   // Offscreen uploads can be unavailable on a small WebGL target.
   const g=roadTexture.getContext('2d'),h=roadTexture.height;
   for(let y=0;y<h;y+=128){terrain(g,y,min(128,h-y),y);yield}
 }
 function grass(x,z){
   if(x<west||x>=east||z<north||z>=coast)return true;
   if(!lawnBits)return false;
   const j=floor((x-west)*.5)+roadTexture.width*floor((z-north)*.5);
   return !!(lawnBits[j>>3]&1<<(j&7))
 }
 function lawn(i,j,key){
   for(let n=0;n<3;n++){
     const k=key*31+n*5;
     const x=(i+.16+.68*noise(k))*span,z=(j+.16+.68*noise(k+1))*span;
     // Existing lawn reservations include the whole footprint, park paths,
     // curated entrances, courtyards, streets, water, gardens and buildings.
     const f=CityLife.curbFloor(x,z,1.13);
     if(f==null||!grass(x,z))continue;
     if(z>=1880&&z<2212&&x>=-2046&&x<=-1590&&CDRoads.wheelSurface(x,z,0)==='stone')continue;
     const y=f-.018;
     if(!flat(x,z,y,.41)||abs(groundAt(x,z,.31)-y)>.024)continue;
     const count=5+floor(noise(k+2)*4),rocks=[];
     for(let t=0;t<count;t++){
       const a=t*2.4+k,r=.104*sqrt(t+.13),s=.093+noise(k+31*t+8)*.058;
       rocks.push({u:r*sin(a),v:r*cos(a),s,c:colors[floor(noise(k+31*t+9)*8)]})
     }
     return {key,x,y,z,rocks}
   }
   return null
 }
 function around(){
   if(owner!==guard){reset();owner=guard}
   const i=floor(player.x/span),j=floor(player.z/span);
   if(i===ci&&j===cj)return visible;
   ci=i;cj=j;visible.length=0;
   const kept=new Set();
   for(let u=i-2;u<=i+2;u++)for(let v=j-2;v<=j+2;v++){
     const key=u*8192+v;
     kept.add(key);
     if(!cells.has(key))cells.set(key,lawn(u,v,key));
     const p=cells.get(key);if(p)visible.push(p)
   }
   for(const key of cells.keys())if(!kept.has(key))cells.delete(key);
   return visible
 }
 function enabled(){
   return guard&&!guard.awaitStart&&!guard.ended&&!Online.arena&&!race&&!viewer&&!director&&
     !shootout&&!Subway.active()&&!Takeover.active()&&
     (Online.active?Online.connected&&Online.me?.hp>0&&!Online.me.activity&&!Online.me.ride:civilianStreet())
 }
 function available(){
   return enabled()&&!gate&&!paused&&!hudPause&&!isPlacing(guard)&&!player.stool&&!player.fly&&!player.swim&&
     !vehicle&&player.ground&&!aidNow()&&abs(player.y)<.26&&player.p<.32&&
     (player.p<-.23||!nearCar&&!neighbor&&!buddy)
 }
 function site(x,y,z,a,rubble){
   const px=x-.74*sin(a),pz=z+.74*cos(a);
   if(abs(y-player.y)>.075||!flat(px,pz,y,.32)||!flat(x,z,y,.37))return null;
   const p={kind:'pebble',x,y,z,a,rubble,px,py:y,pz,reach:radius,
     title:rubble?(en()?'Fallen masonry':'倒楼碎石'):(en()?'Grass pebbles':'草地石堆')};
   return stationClear(p)?p:null
 }
 // Only resting building chunks and settled, building-backed heap faces
 // qualify. A tree, broken road, airborne slab or distant roof is not a site.
 function debris(x,z,y,u,v){
   function clear(X,Y,Z){
     const eye=V(x,y+1.46,z),d=V(X,Y+.18,Z).sub(eye),r=d.length();
     return scanRay(eye,d.normalize(),r,false,true).d>=r-.16
   }
   if(RubbleNet.any){
     for(let d=.96;d<=3.7;d+=.37)for(const q of [0,-.19,.19]){
       const X=x+d*(u+v*q),Z=z+d*(v-u*q),h=RubbleNet.surface(X,Z,y,y,true);
       if(h>y+.052&&h<y+3.3&&clear(X,h,Z))return true
     }
   }
   for(const b of rubble){
     if(!b.rigid||!b.rest||!b.indoor||b.material!=='stone'||b.life<=0||abs(b.y-y)>1.6)continue;
     const a=b.x-x,c=b.z-z,d=a*u+c*v;
     if(d<.74||d>3.8||abs(a*v-c*u)>.38*d+.095)continue;
     if(clear(b.x,b.y,b.z))return true
   }
   return false
 }
 function find(){
   const {x,y,z,a}=player,u=sin(a),v=-cos(a);
   if((RubbleNet.any||rubble.length)&&debris(x,z,y,u,v)&&flat(x,z,y,.34)){
     const p=site(x+.74*u,y,z+.74*v,a,true);
     if(p)return p
   }
   for(const p of around()){
     const dx=p.x-x,dz=p.z-z,d=hypot(dx,dz);
     if(d>radius+4.55||d<.19||(dx*u+dz*v)<d*.55||CityLife.curbReserved(p.x,p.z,.68))continue;
     const candidate=site(p.x,p.y,p.z,atan2(dx,-dz),false);
     if(candidate)return candidate
   }
   return null
 }
 function near(extra=0,force=false){
   if(!available())return null;
   const {x,y,z,a}=player;
   if(force||!cache||guard!==cache.g||sim<cache.at||sim-cache.at>.088||abs(x-cache.x)+abs(z-cache.z)+abs(y-cache.y)>.13||abs(a-cache.a)>.07){
     cache={x,y,z,a,g:guard,at:sim,p:find()}
   }
   const p=cache.p;
   return p&&hypot(x-p.x,z-p.z)<=p.reach+extra?p:null
 }
 const lines={
   start:[['手心头留点空，等它落下来。','Leave room in your palm for the catch.'],['抛低点哈，我们耍石子，又不摘星星。','A little lower. We’re catching stones, not stars.']],
   good:[['好快的手！火锅头最后片毛肚是你的。','Quick hands! The last slice of tripe is yours.'],['稳当！石子都认得回家的路。','Nice! Those stones know the way home.']],
   miss:[['莫慌，石子跑不出成都。','Easy. It won’t get far.'],['下把拢起点，莫让它们各走各的。','Keep them together next time.']],
   finish:[['八颗齐了！比约齐一桌麻将还难。','All eight! Harder than rounding up a mahjong table.'],['安逸！教我耍一盘嘛。','Lovely! Show me how it’s done.']]
 };
 function react(event,p){
   if(!lines[event]||!p||!CityLife.pebbleFan(p,event==='good'||event==='finish'))return '';
   return lines[event][said++%lines[event].length][en()?1:0]
 }
 function open(prev){
   if(typeof PebbleGame==='undefined')return false;
   const p=near(0,true);
   if(!p||p.rubble!==prev.rubble||hypot(p.x-prev.x,p.z-prev.z)>.42)return false;
   p.cheer=react('start',p);cache=null;
   return PebbleGame.open(p)
 }
 function draw(){
   if(!enabled()||abs(player.y)>6||gate==='pebble'||gate==='home')return;
   for(const p of around()){
     const dx=p.x-camera.position.x,dz=p.z-camera.position.z,d2=dx*dx+dz*dz;
     if(d2>distance*distance||abs(p.y-camera.position.y)>16||loose.mesh.count>loose.cap-10)continue;
     if(!dry(p.x,p.z,p.y)||abs(floorAt(p.x,p.y,p.z,.24)-p.y)>.03)continue;
     if(d2>9*9){
       loose.add(trs(m1,p.x,p.y+.023,p.z,.34,.079,.21,p.key),0xa49e8b);
       loose.add(trs(m1,p.x+.16,p.y+.011,p.z+.13,.16,.061,.13,p.key+.8),0x848487);
       continue
     }
     if(CityLife.curbReserved(p.x,p.z,.68))continue;
     for(const [i,r] of p.rocks.entries()){
       const h=r.s*.63;
       loose.add(trs(m1,p.x+r.u,p.y+h*.44,p.z+r.v,r.s,h,r.s*.86,p.key+i,.13*i,.13),r.c)
     }
     if(!gate&&!paused&&!mutedUI&&blip(p,player)<5.25){
       const t=near();
       InteractFX.spot(p.x,p.y+.012,p.z,player.a,.336,t?.x===p.x,clamp((5.25-blip(p,player))/2),true)
     }
   }
 }
 return {draw,near,open,reset,react,around,bake,terrain,grass}
})();
