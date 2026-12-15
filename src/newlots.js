// A D4 reservation has three measured footprints: the courtyard/garage,
// the double approach, and the smaller descending access lane.
const NewLots=(()=>{
 const pads=[[0,0,32.53,36.52],[-37.048,0,4.551,20.823],[-40.037,-27.45,7.671,3.704]];
 function overlaps(b,x,z,hx=0,hz=0){
   const X=x-b.x,Z=z-b.z,u=X*b.co-Z*b.si,v=Z*b.co+X*b.si,C=abs(b.co),S=abs(b.si),
     U=C*hx+S*hz,V=S*hx+C*hz;
   return abs(u)<32.53+U&&abs(v)<36.52+V||
      abs(u+37.048)<4.551+U&&abs(v)<20.823+V||
      abs(u+40.037)<7.671+U&&abs(v+27.45)<3.704+V
 }
 function reserve(a){
   const {x,z,theta}=a,co=a.co=cos(theta),si=a.si=sin(theta);a.y=0;
   if(overlaps(a,player.x,player.z,.57,.57)&&player.y<23.7){
     a.err='退到轮廓外放置';return a
   }
   for(const [mx,mz,W,D] of pads){
     const nw=ceil(2*W/7.2),nd=ceil(2*D/7.2);
     for(let i=0;i<=nw;i++)for(let j=0;j<=nd;j++){
       const u=mx+W*(2*i/nw-1),v=mz+D*(2*j/nd-1),X=x+u*co+v*si,Z=z-u*si+v*co;
       if(X<west+.02||X>=east-.02||Z<north+.02||Z>=coast-.02||overWater(X,Z)||inReservoir(X,Z)||
         (!D4Access.inside(X,Z)&&abs(foundationHeight(X,Z))>.235)){
         a.err='整块楼基和西侧入口需在平地上';return a
       }
     }
   }
   for(const c of cascades)if(overlaps(a,c.b.x,c.b.z,c.b.w*.5,c.b.d*.5)){a.err='等楼体落稳再施工';return a}
   const clear=a.remove=[],whole=a.whole=new Set(),hit=a.hit=new Set();
   region(x,z,49,o=>{
     if(o.dead||o.type==='pave'||o.deck&&o.top<=.19||o.y+o.h*.5< -depthPad||!overlaps(a,o.x,o.z,o.w*.5,o.d*.5))return;
     if(o.b&&o.b.all){
       hit.add(o.b);
       if(o.b.placed||o.b.parking||overlaps(a,o.b.x,o.b.z))whole.add(o.b)
     }
     clear.push(o)
   });
   if(D4Access.lots.filter(b=>b.active&&!whole.has(b)).length>=D4Access.limit){a.err='请先拆除一座 D4 再建';return a}
   return a
 }
 const depthPad=4.6;
 function vacate(a){
   // Use the same transform for the ghost and for removal. Cut only the
   // encroaching bays of adjacent buildings whose centres are off the lot.
   for(const b of a.hit){
     if(a.whole.has(b)){
       b.active=0;
       for(const o of b.all)if(!o.dead)setHidden(o)
     }else if(b.framePlan){
       (b.framePlan.cuts??=[]).push({x:a.x,z:a.z,co:a.co,si:a.si})
     }
   }
   for(const o of a.remove)if(!o.dead)setHidden(o);
   // A car still parked in a removed basement belongs to that building.
   // Keep any car the player is driving, or has taken out into the city.
   for(let i=cars.length-1;i>=0;i--){
     const c=cars[i],b=c.homeGarage;
     if(!b||!a.whole.has(b))continue;
     c.homeGarage=null;
     if(c!==vehicle&&!c.driver&&!c.passenger&&c.lastTaken==null&&c.y<-.5&&overlaps(b,c.x,c.z)){
       c.dead=true;cars.splice(i,1)
     }
   }
   for(const list of [cars,parkedRigs,crowd,monsters])for(const c of list){
     if(c.dead||c===vehicle||c.y>23.6)continue;
     const r=c.def?.d/2|| (c.rig?3.41:.49);
     if(!overlaps(a,c.x,c.z,r,r))continue;
     const X=c.x-a.x,Z=c.z-a.z,u=X*a.co-Z*a.si,v=Z*a.co+X*a.si;
     const target=u< -12?-50.4:37.9;
     for(let i=0;i<35;i++){
       const q=clamp(v,-34,34)+(i%2?1:-1)*ceil(i/2)*(r+.77);
       const [x,z]=worldPair(a,target,q);
       if(x<west||x>east||z<north||z>coast||overWater(x,z))continue;
       const y=terrainDeck(x,z);
       if(obAt(x,y+.04,z,r,2,.39)||cars.some(w=>w!==c&&!w.dead&&hypot(w.x-x,w.z-z)<r+2))continue;
       c.x=x;c.z=z;c.y=y;c.vy=0;c.seated=false;break
     }
   }
   if(a.whole.size)freeParkSpace();
   D4Access.sync()
 }
 function ready(){
   const ref=D4Access.lots.find(b=>b.active)||houses[2],counts=[0,0,0];
   for(const o of ref.all)for(const r of o.draw)counts[r.B===stat?0:r.B===pillars?1:2]++;
   // Rotation by a quarter-turn keeps every assembly axis-aligned.
   return roomForBuild(max(counts[0]+1600,34400))&&roomForBuild(max(counts[1]+120,1800),pillars)&&roomForBuild(max(counts[2]+160,1600),greens)
 }
 function create(a){
   // Complete the capacity and terrain checks before touching an old lot.
   if(!ready()){toast('本区建筑过多 · 拆除旧楼可继续建造');return false}
   vacate(a);
   const lo=stat.mesh.count,first=parts.length;
   const b=parkEstate.createD4({x:a.x,z:a.z,a:a.theta});
   b.placed=true;b.raised=sim;playerSites.push(b);indoorList.push(b);
   D4Access.populate(b);
   if(typeof noticeBuild==='function')noticeBuild(first,lo);
   stats.placed++;shadowDirty=reflectDirty=bedDirty=true;return true
 }
 function ghost(bar){
   for(const [u,v,w,d] of pads)for(const s of [-1,1]){
     bar(u+w*s,.161,v,.182,.147,d*2);bar(u,.162,v+s*d,w*2,.153,.187)
   }
   for(let i=1;i<=5;i++){
     const h=i*4.125;
     for(const s of [-1,1]){
       bar(0,h,s*36.35,64.8,.13,.17);
       bar(10.37,h,s*15.12,44.1,.13,.17);
       bar(32.392,h,s*25.76,.16,.13,21.29);
       if(i===1)for(const x of [-32.35,32.35])bar(x,10.34,s*36.32,.166,20.655,.175)
     }
     bar(-32.37,h,0,.18,.13,72.76);
     bar(-11.57,h,0,.18,.13,30.51)
   }
   for(let j=0;j<3;j++){
     for(let s of [-1,1])bar(-45.71+j*2.05,.322,-27.45+s*.74,2.297,.16,.316)
     bar(-39.41+j*2.42,.906+j*.255,0,.76,.21,5.22)
   }
 }
 return {reserve,create,ghost,overlaps}
})();
