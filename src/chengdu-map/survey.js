 // Routing-only copies of the hand-built decks. They use the surveyed
 // edge heights and exact clipped end vertices. Nothing is drawn twice.
 const surveyed=[],slipJoins=[],bridgesByCell=new Map();
 function* buildSurvey(){
   const northEnd=s=>s.r.name==='科华南路'&&max(s.y,s.y+s.dy)>4.5;
   const ringEnd=s=>s.r.kind==='motorway'&&!s.r.link&&s.r.name==='四环路南段';
   function match(p,entry,ring,co,si){
     let best=15.5,where=null;
     for(const s of axes){
       if(!(ring?ringEnd(s):northEnd(s))||co*s.co+si*s.si<.69)continue;
       const pt=entry?s.b:s.a;
       // The two upper tips are oblique to the chart edge. Match the
       // actual deck vertex so routing does not stop over the water.
       if(ring?min(abs(pt[0]-west),abs(pt[0]-east))>.02:!pt.tip&&abs(pt[1]-north)>.02)continue;
       const d=hypot(p[0]-pt[0],p[1]-pt[1]);if(d<best){where=pt;best=d}
     }
     return where||p
   }
   function lanes(road,dir){
     const ramp=road.kind==='ramp',ring=road.id==='ring',offset=ramp?0:ring?8.65:6.45;
     const name=ring?'四环路南段':ramp?'濯锦立交':'科华南路 · 蝴蝶桥';
     const r={id:road.id,name,kind:ring?'motorway':'trunk',link:ramp,oneway:!ramp,
       width:ramp?road.width:road.width*.46,survey:true,lanes:ramp?1:3};
     const pts=(dir===1?road.pts:[...road.pts].reverse()).map((p,i,l)=>{
       const a=l[max(i-1,0)],b=l[min(i+1,l.length-1)],dx=b[0]-a[0],dz=b[1]-a[1],d=hypot(dx,dz)||1;
       const c=[p[0]-dz/d*offset,p[1]+dx/d*offset,p[2]];
       return !ramp&&(ring&&(i===0||i===l.length-1)||!ring&&p[1]<north+3)?
         match(c,i===0,ring,dx/d,dz/d):c
     });
     function join(p){
       if(p[2]<1.2)return p;
       let nearest=17,hit=null;
       for(const s of surveyed)if(!s.r.link){
         const d=hypot(s.a[0]-p[0],s.a[1]-p[1],(s.a[2]-p[2])*6);
         if(d<nearest){hit=s.a;nearest=d}
       }
       if(hit)slipJoins.push([p,hit,r])
     }
     if(ramp){join(pts[0]);join(pts.at(-1))}
     let previous=null;
     for(let i=1;i<pts.length;i++){
       const a=pts[i-1],b=pts[i],dx=b[0]-a[0],dz=b[1]-a[1],d=hypot(dx,dz);
       if(d<.1)continue;
       const cuts=ceil(d/13);
       let start=a;
       for(let j=1;j<=cuts;j++){
          const end=j===cuts?b:[mix(a[0],b[0],j/cuts),mix(a[1],b[1],j/cuts),mix(a[2],b[2],j/cuts)];
          const s={a:start,b:end,x:(start[0]+end[0])*.5,z:(start[1]+end[1])*.5,
            r,y:start[2],dy:end[2]-start[2],len:d/cuts,co:dx/d,si:dz/d,half:r.width*.5,
            inside:true,k:ring?0:1,prev:previous,next:null};
          if(previous)previous.next=s;
          surveyed.push(s);previous=s;start=end;
          for(let u=floor((s.x-29)/step);u<=floor((s.x+29)/step);u++)
           for(let v=floor((s.z-29)/step);v<=floor((s.z+29)/step);v++){
             const key=id(u,v);let q=bridgesByCell.get(key);
             if(!q)bridgesByCell.set(key,q=[]);q.push(s)
           }
       }
     }
   }
   for(const r of RoadReal.bridges)if(r.id==='kehua'||r.id==='ring'){lanes(r,1);yield;lanes(r,-1);yield}
   for(const r of RoadReal.bridges)if(/^ring[NSEW]+$/.test(r.id))lanes(r,1)
 }
 function surveyedRoad(x,z,y){
   if(!(y>.86))return null;
   const q=bridgesByCell.get(cell(x,z));if(!q)return null;
   let best=null,score=1e4;
   for(const s of q){
     const v=height(s,x,z);
     if(abs(v-y)>1.44)continue;
     const d=dist(s,x,z),metric=d+(y-v)**2*5;
     if(d>(s.half+1.4)**2||metric>=score)continue;
     const f=clamp(along(s,x,z)/s.len);
     best={s,x:mix(s.a[0],s.b[0],f),z:mix(s.a[1],s.b[1],f),y:v,d:sqrt(d)};
     score=metric
   }
   return best
 }
