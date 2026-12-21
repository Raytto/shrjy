// A sparse snapshot records volume and landing coordinates but no bodies.
// An arriving player should still see the road's broken slabs. Draw these
// only after the original local pieces have left the simulation, and retire
// them when the same material is incorporated into the walkable heap.
function createRemnants(rand,noise,floorRevision){
 const sites=new Set(),near=[];
 const q={x:0,y:0,z:0,pose:M(),q:new T.Quaternion(),u:1,v:1};
 const center=V();
 let stamp=0,count=0,represented=0,suppressed=0;
 function clear(j){sites.delete(j);j.resting=null}
 function reset(){sites.clear();near.length=count=represented=suppressed=0}
 function keep(j){sites.add(j);j.resting=null}
 function material(j){
   if(j.k[0]==='p')return 'pavement';
   if(j.k[0]==='w')return 'wood';
   if(j.k[0]==='g')return 'soil';
   return j.fragmentMaterial||'stone'
 }
 // Reuse the four irregular closed cuts of an original slab. Their actual
 // volume, rather than the bounding box, determines each cut's width.
 function pieces(j){
   const slices=SourceCut.courses(2,2,true),rows=j.small,style=material(j);
   const n=min(24,max(1,ceil(j.load/.237),min(12,rows.length))),vol=j.load/n;
   const cloud=[];
   let a=0,total=rows[0].w;
   for(let i=0;i<n;i++){
     const target=(i+.5)*vol;
     while(total<target&&a<rows.length-1)total+=rows[++a].w;
     const r=rows[a],x=round(r.x*1000),z=round(r.z*1000),base=noise(x,z),key=base+37*i;
     const part=slices[(base+i)&3],h=min(.29,Math.cbrt(vol)*(.36+.17*rand(key+1)));
     const area=vol/(part.vol*h),w=sqrt(area)*(.84+.39*rand(key+2)),d=area/w;
     const phase=rand(base)*TAU+i*2.39996;
     const radial=n===1?0:.754*sqrt(max(0,r.w+target-total)/h);
     const u=x*.001+radial*sin(phase),v=z*.001+radial*cos(phase);
     const turn=rand(key+7)*TAU,bright=rand(key+3)>.54;
     const wood=style==='wood';
     const c=wood?bright?0xbe8454:0x875237:style==='soil'?bright?0x9d8368:0x826a56:
       style==='pavement'?bright?0x6f7075:0x525452:style==='glass'?bright?0x99b5b8:0x688392:
       bright?0x9e958f:0x736c67;
     const pose=trs(M(),0,0,0,w,h,d,turn);
     center.copy(part.center).applyMatrix4(pose);
     pose.setPosition(u-center.x,0,v-center.z);
     cloud.push({part,pose,u,v,h,r,vol,c,id:wood?51:style==='soil'?48:-9,tone:.82+.2*rand(key+4)})
   }
   return j.resting={cloud,next:0}
 }
 function draw(){
   count=represented=suppressed=0;
   if(!sites.size)return;
   const eye=camera.position,limit=min(340,floor(budget.debris*.12));
   near.length=0;stamp++;
   for(const j of sites){
     const d=(j.x-eye.x)**2+(j.z-eye.z)**2;
     if(d>125*125){j.resting=null;continue}
     j.eyeDist=d;near.push(j)
   }
   if(!near.length)return;
   for(const b of rubble){
     if(b.workSite?.small&&b.rigid&&b.life>.02)b.workSite.fresh=stamp
   }
   near.sort((a,b)=>a.eyeDist-b.eyeDist);
   const bedRevision=floorRevision();
   for(const j of near){
     if(j.fresh===stamp){suppressed++;continue}
     if(!j.load||!j.small?.length||j.mass)continue;
     if(limit-count<24)break;
     const p=j.resting||pieces(j),refresh=clock>=p.next||p.floor!==bedRevision;
     for(const v of p.cloud){
       if(clock<v.r.at||(v.u-eye.x)**2+(v.v-eye.z)**2>96*96)continue;
       if(refresh||v.y==null){
         const y=floorAt(v.u,v.r.deck+.08,v.v,.13);
         if(!Number.isFinite(y))continue;
         v.y=y;v.pose.elements[13]=y+v.h*.5
       }
       q.pose=v.pose;q.part=v.part;q.id=v.id;q.col=v.c;q.ao=v.tone;
       SourceCut.draw(q,1);count++;represented+=v.vol
     }
     if(refresh){p.next=clock+.71;p.floor=bedRevision}
   }
   near.length=0
 }
 return {draw,keep,clear,reset,stats:()=>({sites:sites.size,count,represented,suppressed})}
}
