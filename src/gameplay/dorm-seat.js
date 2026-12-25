const dormPlans=new WeakMap();
function dormSeat(o,extend=0,occupied,settled=false){
 if(o.z> -22700||o.z< -24400||o.x< -15100||o.x> -12300||typeof CDPlaces==='undefined')return;
 const site=CDPlaces.sites.find(s=>s.avenue===83);
 if(!site)return;
 let wings=dormPlans.get(site);
 if(!wings){
   const all=CDPlaces.extras.find(t=>t.dormitories)?.dormitories;
   if(!all?.length)return;
   wings=all.map(t=>{
     const x=site.x+site.c*t.x-site.t*t.z,z=site.z+site.t*t.x+site.c*t.z,a=site.angle+t.a;
     return {x,z,a,t,d:[x,z,cos(a),sin(a),t.count,t.width,t.back,t.rise,t.rows]}
   });
   dormPlans.set(site,wings)
 }
 let result,score=-Infinity;
 for(const {x:X,z:Z,t,a,d} of wings){
   if(abs(X-o.x)>t.w*.5+12||abs(Z-o.z)>t.w*.5+12)continue;
   const lot=t.owner.parcel;
   if(!lot||lot.down)continue;
   dormBeds(d,o,settled,(room,i,x,z,base,side,gap)=>{
     const aim=settled?1:((x-o.x)*sin(o.a)-(z-o.z)*cos(o.a))/max(.01,gap);
     const weight=aim*1.63-gap;
     if(gap>2.03+extend||aim<.13||weight<=score)return;
     const id=[lot.key,room,i,'bed'].join('/');
     if(occupied?.(id))return;
     const p={kind:'flatSeat',fixture:'bed',o:lot,id,x,z,y:base+2.006,base,offset:2.006,
       face:(side>0?PI:0)-a,group:{},bunkLift:1.373,
       get title(){return t.title+' · '+room},
       get verb(){return text('上床休息','Rest in bunk')}};
     if(!bunkIntact(p))return;
     result=p;score=weight
   })
 }
 return result
}
function bunkIntact({x,y,z,o}){
 return !o.down&&!o.ruptures?.some(h=>abs(x-h.x)<=h.r&&abs(y-h.y)<=h.r&&abs(z-h.z)<=h.r)
}
