// Loose drinks have a separate, small sampling budget. A busy patio can
// fill the entire pedestrian budget without taking the street bottles too.
const CurbDrinks=(()=>{
 const tried=new Map(),queue=[];
 const span=18,reach=53;
 let ox=Infinity,oz=Infinity;
 function reset(){queue.length=0;tried.clear();ox=oz=Infinity}
 function plan(p){
   ox=p.x;oz=p.z;queue.length=0;
   for(const [key,c] of tried)if(c.until<sim||spotDistance(p,c)>98**2)tried.delete(key);
   for(let i=floor((p.x-reach)/span);i<=floor((p.x+reach)/span);i++)
    for(let j=floor((p.z-reach)/span);j<=floor((p.z+reach)/span);j++){
      const key=sector(i,j);
      if(tried.has(key))continue;
      const x=(i+.23+unit(key+672)*.54)*span,z=(j+.23+unit(key+318)*.54)*span;
      const d=(x-p.x)**2+(z-p.z)**2;
      if(d<reach**2)queue.push({x,z,key,d})
    }
   queue.sort((a,b)=>a.d-b.d)
 }
 function add(c,p){
   const {key,x,z}=c,id='curb-side-'+key;
   if(drinks.some(d=>d.id===id))return false;
   const road=CDRoads.nearest(x,z,0,21);
   const points=[];
   if(road?.s.k>0&&!road.s.r.link&&abs(road.y)<.23){
     const {co,si,half}=road.s,sign=(x-road.x)*si-(z-road.z)*co<0?-1:1;
     for(const side of [sign,-sign])for(const r of [2.49,4.78]){
       const w=(half+r+unit(key+84)*.46)*side;
       const X=road.x+w*si,Z=road.z-w*co;
       if((X-x)**2+(Z-z)**2<14**2)points.push([X,Z,true])
     }
   }
   // A walkable fallback for paths that aren't part of the road graph.
   points.push([x,z,false]);
   for(const [X,Z,curb] of points){
     const q={x:X,z:Z},d=spotDistance(q,p);
     if(d<4.25**2||d>reach**2||drinks.some(o=>spotDistance(o,q)<12**2)||
       groups.some(o=>o.bottle&&spotDistance(o.bottle,q)<9**2)||curbReserved(X,Z,1.28))continue;
     const y=baseAt(X,Z,.72);if(y==null)continue;
     if(curb){
       const eye=V(X,y+.29,Z),toward=V(road.x-X,.84,road.z-Z);
       const span=toward.length();
       if(scanRay(eye,toward.normalize(),span,false).d<span-.23)continue
     }else if(road&&road.d>road.s.half+14&&!CDRoads.gardenAt(X,Z)&&!guixi(X,Z))continue;
     drinks.push({...q,y,id,key:id,kind:bottleKind(key+233),loose:true,curb});
     return true
   }
   return false
 }
 function visit(p){
   if(vehicle||gate||abs(p.y)>1.4||drinks.length>=14)return false;
   if((p.x-ox)**2+(p.z-oz)**2>8**2)plan(p);
   let left=2;
   while(left--&&queue.length){
     const c=queue.shift();tried.set(c.key,{...c,until:sim+16});
     if(add(c,p))return true
   }
   return false
 }
 return {visit,reset}
})();
