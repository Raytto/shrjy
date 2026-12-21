// Impact dust only. All solid fragments are allocated by SourceCut.
const Shatter=(()=>{
 function dust(o,falling,quiet){
   const {x,y,z,type}=o;
   if(quiet)return;
   const eye=director?camera.position:vehicle||player||camera.position;
   if((eye.x-x)**2+(eye.z-z)**2>(budget.liveDistance+30)**2&&!vortices.length)return;
   const large=breakCount>=53||falling;
   const mass=type==='wall'||type==='floor'||type==='pave'||type==='bridge'||type==='span'||type==='bearing'||type==='core'||type==='girder';
   if(rnd()<(falling?.081:large?mass?.244:.11:.69)){
     const r=falling?4.55:mass?3.61:2.1;
     smoke(x,max(.37,y),z,rr(-1.77,1.77),rr(.78,2.38),rr(-1.7,1.7),r,rr(.942,2.37),pick([0xe6d7bd,0xcac0b2,0xab9f91]),falling?.305:.277);
   }
 }
 function shower(p,r,n){
   if(r<2||n<8||p.y<-.56||overWater(p.x,p.z)||p.x<west)return;
   const eye=camera.position,dx=eye.x-p.x,dz=eye.z-p.z,d=hypot(dx,dz);
   if(d>budget.minorDistance+17||d<.01||p.y>125)return;
   const prev=seed;seed=(seed^Math.imul(stats.broken+44281,1528123))>>>0;
   const amount=min(1,n/38),up=atan2(dx,dz),scale=min(1,35/(d+1));
   const qty=clamp(floor(275*budget.amount*scale*amount),16,530);
   const lift=max(.15,p.y-r*.29),fx=dx/d,fz=dz/d;
   for(let i=0;i<min(13,qty*.09);i++){
      const a=up+rr(-1.61,1.61),s=rr(3.1,10.2);
      smoke(p.x+fx*1.6+rr(-2,2),max(.73,lift-.3),p.z+fz*1.6+rr(-2,2),sin(a)*s,rr(.43,1.6),cos(a)*s,rr(4.15,8.25),rr(1.54,2.84),pick([0xb9ad9b,0x988d80,0x665e58]),rr(.29,.48),8)
   }
   seed=prev
 }
 return {dust,shower}
})();
