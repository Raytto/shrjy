// Shared-bike geometry and campus bounds for Southwest Minzu University.
const SwunMobility=(()=>{
 const {cos,sin,PI}=Math,deg=PI/180;
 const origin={x:-10075,z:-2565,a:-.218};
 const axes={main:[origin.x,origin.z,origin.a],gate:[origin.x,origin.z,origin.a]};
 const c=cos(origin.a),s=sin(origin.a);
 const world=(u,v)=>[origin.x+u*c-v*s,origin.z+v*c+u*s];
 const local=(x,z)=>{
   const dx=x-origin.x,dz=z-origin.z;
   return [dx*c+dz*s,-dx*s+dz*c];
 };
 const near=(p,margin=0)=>{
   if(!p)return false;
   const [u,v]=local(p.x,p.z),m=Math.max(0,margin);
   return u>=-600-m&&u<=575+m&&v>=-535-m&&v<=335+m;
 };
 // One bay per contract point. The final two columns are rotation and count.
 const docks=[
   [1,'main',238.5,286.5,0,5,'南门内广场'],
   [2,'main',208,6,0,5,'北馆东前场'],
   [3,'main',185,-158,0,4,'春晖广场西口'],
   [4,'main',-388,214,0,5,'体育馆口'],
   [5,'main',84,-74,0,4,'北区和立方生活广场'],
   [6,'main',358.5,66.7,180,5,'新星剧场口'],
   [7,'main',-196,68,90,4,'南宿舍银杏口']
 ];
 let stations;
 function bikes(bay){
   return stations??=docks.map(([id,key,u,v,angle,count])=>{
     const [x,z]=world(u,v);
     return bay('cb.sw'+id,x,z,origin.a+angle*deg,count,(id*5+3)%11)
   });
 }
 return {axes,near,docks,bikes,origin,world,local}
})();
