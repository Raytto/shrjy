// Clothing stalls use the nearby lane survey but have their own footprint,
// hit registry and checkout. They never take the place of an existing cart.
const ClothesMarket=(()=>{
 const fixed=clothesSites(0),sites=new Map(),area=4,radius=1.98;
 const d2=(p,q)=>(p.x-q.x)**2+(p.z-q.z)**2;
 let revision=0,next=0,recheck=0,planX=Infinity,planZ=Infinity,chat=0;
 const waiting=(id,part=0)=>typeof StreetImpacts!=='undefined'&&StreetImpacts.waits(area,id,part);
 function stop({id,x,z,a,stand=2.64},py=.019){
   const s=sin(a),c=cos(a);
   return {id,x:x+s*.53,z:z+c*.53,y:py+1.29,a,py,px:x+s*stand,pz:z+c*stand,reach:2.6,
     kind:'clothes',generated:true,openAir:true,o:{x,y:py+.54,z,h:1.08},
     get title(){return window.parkLanguage.en?(id?'Clothes stall':'Shishi uniforms'):(id?'路边衣摊':'四中校服衣摊')}}
 }
 const gateStop=stop(fixed);
 const school=()=>sites.get(0)?.stop||gateStop;
 function open(id){
   const o=sites.get(id);
   return (o?!o.host.streetDown&&!o.host.captured:id===0)&&!waiting(id)&&!waiting(id,1)
 }
 function inspect(){return Array.from(sites.values()).filter(o=>open(o.id)).map(o=>o.stop)}
 function near(x,z,r=0){
   const limit=(r+radius+.5)**2;
   if((x-fixed.x)**2+(z-fixed.z)**2<limit)return true;
   for(const o of sites.values())if((x-o.x)**2+(z-o.z)**2<limit)return true;
   return false
 }
 function blocked(x,y,z,r,h){
   return !!sites.size&&StreetImpacts.propAt(x,y,z,r,h)?.streetSet.area===area
 }
 function lowerHands(){
   for(const o of sites.values()){
     if(abs(o.y-player.y)>.65||d2(o,player)>4.48**2||!open(o.id))continue;
     const dx=o.x-player.x,dz=o.z-player.z,dot=dx*sin(player.a)-dz*cos(player.a);
     if(dx*o.s+dz*o.c<0&&dot>0&&dot*dot>(dx*dx+dz*dz)*.65)return true
   }
   return false
 }
 function closest(extend=0){
   if(!sites.size||Online.arena||!player||vehicle||player.stool||player.swim||player.fly)return null;
   let candidate=null,best=-Infinity;
   for(const o of sites.values()){
     const p=o.stop,dx=p.x-player.x,dz=p.z-player.z,d=hypot(dx,dz);
     if(d>=p.reach+extend||abs(player.y-o.y)>1.5||dx*o.s+dz*o.c>.26||!open(o.id))continue;
     const facing=(dx*sin(player.a)-dz*cos(player.a))/max(.18,d),score=facing*2.3-d;
     if(facing<(d<.67?-.18:.38)||score<=best||!stationClear(p))continue;
     best=score;candidate=p
   }
   return candidate
 }
 /* @include gameplay/clothes/placement.js */
 /* @include gameplay/clothes/art.js */
 return {tick,draw,shadows,reset,near,blocked,closest,lowerHands,inspect,school,open,get revision(){return revision}}
})();
