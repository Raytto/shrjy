 // Align to real deck elevations, including tower podiums and mezzanines.
 function design(b,id){
   if(!kinds.has(b.kind)||b.H<3||min(b.w,b.d)<4.2||!b.step||b.all.length<3)return;
   const center=b.kind==='gallery'&&b.w>300,manual=b.kind==='royal'||b.kind==='campusCourt',
       open=['atrium','amphi','expo','expoTea','mall','parkGX'].includes(b.kind);
   const groups=new Map(),seat=[],original=[];
   let highest=0;
   for(const o of b.all){
     if(o.type==='lintel'||o.type==='wall'||o.type==='trim'||o.type==='wallInner'||o.type==='core')fitSolid(o);
     if(o.type==='floor'){
       const r=dims(o,b);if(!r)continue;
       const centre=originalElements(o.draw[0]);
       if(abs(sin(r.a*2))<.015&&abs(o.x-centre[12])+abs(o.z-centre[14])<.03){
         o.oc=cos(b.rot+r.a);o.os=sin(b.rot+r.a);o.ow=r.w;o.od=r.d
       }
       // The ribbed cover sits a little above the supporting C-block roof.
       // It shares the parent's life and disappears with the breached tile.
       if(b.kind==='campusWing'&&o.y>b.H-1&&o.draw.length>1){
         const m=originalElements(o.draw[1]);
         if(abs(m[1])+abs(m[9])<.02&&abs(m[5])<.52&&m[13]>r.y){
            o.cover={x:m[12],z:m[14],w:hypot(m[0],m[2]),d:hypot(m[8],m[10]),top:m[13]+abs(m[5])*.5}
         }
       }
       const h=round(r.y*2)*.5;
       if(h<-.25||h>b.H+1.5)continue;
       if(!groups.has(h))groups.set(h,{sum:0,height:r.y,tiles:[]});
       const row=groups.get(h);
       row.sum+=r.w*r.d;row.tiles.push(r);
     }else if(o.type==='core'&&o.h>=2.28){
       original.push(o)
     }else if(o.type==='wall'&&o.h>2.29)highest=max(highest,o.y+o.h*.5);
     if(o.type==='wallInner'||o.type==='step'||o.type==='bench')seat.push(o)
   }
   if(!highest&&open&&b.H<6)return;
   if(/江滩公园 · (创意树屋|树梢观景台)/.test(b.name))return;
   let roofs=[...groups.values()].filter(r=>r.sum>=min(195,b.w*b.d*.19)).sort((a,b)=>a.height-b.height);
   if(b.kind==='expoHotel')roofs=roofs.filter((q,i)=>!roofs[i+1]||roofs[i+1].height-q.height>2.68||q.sum>roofs[i+1].sum*.8);
  const slopes=b.kind==='splitArc'?[...groups.values()].flatMap(r=>r.tiles.filter(t=>t.y>33)):null;
  if(slopes)roofs=roofs.filter(q=>q.height<33);
  const base=roofs.find(q=>abs(q.height)<.38);
   const storyH=manual?b.step:b.kind==='expoGarden'?b.step/4:clamp(b.H/(b.storeys||round(b.H/(b.kind==='suburb'?3.45:4.06))),3.14,4.68);
   let top=center?98.8:manual?b.step*b.levels:b.H;
   if(!center&&!manual&&roofs.length&&highest>5&&highest<b.H-3.5)top=max(highest,min(top,roofs.at(-1).height));
   if(slopes?.length)top=max(...slopes.map(t=>t.y));
  const floors=[{y:base?.height||0,real:base?.tiles}];
   function reach(y,real){
     const p=floors.at(-1),h=y-p.y;
     if(h<2.68)return;
     const count=manual?1:open&&b.H<12?1:max(1,round(h/(open?5.35:storyH)));
     for(let k=1;k<=count;k++)floors.push({y:p.y+k*h/count,real:k===count?real:null})
   }
   for(let q of roofs)if(!center&&q.height<=top+.85&&q.height>2.66){
     if(b.kind==='expoGarden'&&q.sum<b.w*b.d*.64)continue;
     if(q.height-floors.at(-1).y<2.68)continue;
     reach(q.height,q.tiles)
   }
   reach(top,null);
   if(floors.length<2)reach(b.H,null);
   if(floors.length<2)return;
   // The two tapering CCEC wings project far outside the central tower footprint.
   const wings=b.kind==='arch',u0=wings?34.5:0,v0=wings?44.5:0;
   const w=b.w-.94+u0*2,d=b.d-.94+v0*2,step=center?10.85:manual?9.5:9.15;
   const nx=max(1,round(w/step)),nz=max(1,round(d/step)),dx=w/nx,dz=d/nz;
   const r=ceil(hypot(w*.5+u0,d*.5+v0))+7;
   const doc={b,id,u0,v0,wings,slopes,w,d,nx,nz,dx,dz,r,center,manual,open,floors,stairs:[],original,
      items:seat,failed:new Set(),cut:new Set(),byFloor:[],removed:new Map(),fresh:[],drop:new Set(),vacancies:new Set(),lastHit:-100};
   let below=null;
   for(let n=0;n<floors.length-1;n++){
     const a=floors[n],q=floors[n+1];a.i=n;a.h=q.y-a.y;
     a.l=clamp(floor((a.y+.43*a.h)/b.step),0,b.levels-1);
     const nearest=a.real?.length?a.real:(floors.slice(n+1).find(t=>t.real)?.real||below);
     a.mask=!center&&!wings&&b.kind!=='expoGarden'&&freeform.has(b.kind)&&nearest?.length?nearest:null;
     if(a.real)below=a.real;
     doc.byFloor.push({cut:new Set(),x:0,z:0,native:0,weight:0,crack:0});
   }
   for(const o of original){
      const n=rank(doc,o.y);doc.byFloor[n].native++;
   }
   doc.jointed=b.kind==='campusCourt'&&doc.byFloor.every(q=>q.native>=8);
   if(doc.jointed){
     for(const q of doc.byFloor)q.anchors=[];
     for(const o of original)doc.byFloor[rank(doc,o.y)].anchors.push({o,x:o.x,z:o.z})
   }
   doc.office=isOffice(b);
  Suites.assign(doc);
   b.framePlan=doc;plans.push(doc);
   for(let i=floor((b.x-r)/stride);i<=floor((b.x+r)/stride);i++)
   for(let j=floor((b.z-r)/stride);j<=floor((b.z+r)/stride);j++){
     const key=tileKey(i,j);if(!byZone.has(key))byZone.set(key,[]);byZone.get(key).push(doc)
   }
   return doc
 }
 function rank(doc,y){
   const rows=doc.floors;
   let a=0,b=rows.length-1;
   while(a+1<b){const k=(a+b)>>1;if(rows[k].y<=y+.065)a=k;else b=k}
   return a
 }
 function reset(){for(const _ of resetSteps()){}}
 function* resetSteps(){
   plans.length=0;cabs.clear();byZone.clear();live.clear();fresh.clear();tick=0;cost=0;sweep=0;
   lastX=lastY=lastZ=-1e6;
   for(let i=0;i<houses.length;i++){design(houses[i],i);if((i&31)===31)yield}
 }
 function at(doc,i,j){return [doc.u0+(i+.5)*doc.dx-doc.w*.5,doc.v0+(j+.5)*doc.dz-doc.d*.5]}
 function inside(doc,a,x,z){
   // Respect the surveyed shell and any existing hand-built concourse
   // when loading a bay, including when choosing the location of stairs.
   if(doc.b.allowBay&&!doc.b.allowBay(a.y,x,z,doc.dx,doc.dz))return false;
   if(doc.center){
     // The glass roof spans a deliberately open water garden and central court.
     const R=max(abs(x)-doc.w*.5,abs(z)-doc.d*.5);
     return R>-(a.y>43?27:38)&&!(a.y<11&&min(abs(z),abs(x))<15.2)
   }
   if(doc.wings){
     const h=a.y+a.h*.75,W=18.94;
     const E=W+69.64*pow(clamp(1-h/142.8),2.114),S=W+90.48*pow(clamp(1-h/150.51),2.114);
     const central=abs(x)<W&&abs(z)<W;
     if(central)return true;
     if(a.y<8.3&&x>W&&x<44.4)return false;
     return (x>W&&abs(z)<W&&x+doc.dx*.47<E)||(z>W&&abs(x)<W&&z+doc.dz*.47<S)
   }
   if(doc.b.kind==='amphi')return hypot(x/doc.w,z/doc.d)>.34&&hypot(x/doc.w,z/doc.d)<.453;
   if(doc.slopes?.length&&a.y>24){
    const t=covering(doc.slopes,x,z,.81);
    if(!t||a.y+2.58>t.y)return false
   }
   if(a.mask){
     if(!covering(a.mask,x,z,.4))return false;
     const u=doc.dx*.425,v=doc.dz*.425;
     let valid=0;
     for(let k of [-u,u])for(let m of [-v,v])if(covering(a.mask,x+k,z+m,.24))valid++;
     return valid>=3
   }
   return true
 }
 function conflicts(doc,x,z,w,d,y,H){
   for(const o of [doc.original,doc.items])for(const obj of o){
     if(obj.dead||obj.falling||obj.y+obj.h*.5<=y+.08||obj.y-obj.h*.5>=y+H)continue;
     const [u,k]=project(doc.b,obj.x,obj.z);
     if(abs(x-u)<(obj.w+w)*.5&&abs(z-k)<(obj.d+d)*.5)return true
   }
   return false
 }
