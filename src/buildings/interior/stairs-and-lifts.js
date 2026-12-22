 // Test a stair's walking corridor against the actual street grid. Tree
 // trunks and adjoining wings can belong to a different building entirely.
 function stairObstruction(doc,x,z,vertical,level){
   const b=doc.b,[X,Z]=worldPair(b,x,z);
   const hx=vertical?1.33:3.54,hz=vertical?3.54:1.33;
   let penalty=0;
   region(X,Z,4.4,o=>{
      if(!o.solid||o.interior||o.type==='pave'||o.deck||o.y+o.h*.5<=level.y+.14)return;
   if(o.type==='floor'){
    if(o.b===b){
     const top=o.y+o.h*.5,k=rank(doc,top);
     if(abs(top-doc.floors[k].y)<.26||top>b.H-1.2)return
    }
   }else if(o.y-o.h*.5>=level.y+level.h+1.73)return;
      const [u,v]=project(b,o.x,o.z);
      const C=o.ow?o.oc:1,S=o.ow?o.os:0,w=(o.ow||o.w)*.5,d=(o.od||o.d)*.5;
      const a=b.co*C+b.si*S,f=b.co*S-b.si*C;
      const du=u-x,dv=v-z;
      if(abs(du)>hx+abs(a)*w+abs(f)*d||abs(dv)>hz+abs(f)*w+abs(a)*d||
         abs(du*a-dv*f)>w+abs(a)*hx+abs(f)*hz||abs(du*f+dv*a)>d+abs(f)*hx+abs(a)*hz)return;
      penalty++
   });
   return penalty
 }
 function makeSteps(doc){
   if(doc.prepared)return;doc.prepared=true;
   const {b,floors,nx,nz,dx,dz}=doc;
   if(b.kind==='campusWing'){
     // The lintel is inset by half a facade module on even-length wings.
     const lintel=b.all.find(o=>o.type==='wall'&&o.h<1&&o.y>3&&o.y<3.75);
     doc.portal=lintel?project(b,lintel.x,lintel.z)[0]:0;
     for(const s of floors[1].real||[])if(!s.o.dead)wingLights(b,s.o,s.x,s.z,s.w,s.d)
   }
   if(doc.manual||floors.length<3||min(dx,dz)<4||max(dx,dz)<6.3)return;
   const vertical=dx<dz,candidates=[];
   const targets=doc.center?[[.47,0],[-.47,0],[0,.47],[0,-.47]]:doc.wings?[[.035,.015]]:[[.19,-.22]];
   for(const [fx,fz] of targets){
     candidates.length=0;
     for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
       const [x,z]=at(doc,i,j);
       if(doc.center&&hypot(x-fx*doc.w,z-fz*doc.d)>40)continue;
       // A retained landing wins ties, never the clearance checks below.
       const preferred=i===b.stairPreference?.i&&j===b.stairPreference.j;
       candidates.push({i,j,x,z,d:preferred?-1:hypot(x-fx*doc.w,z-fz*doc.d)})
     }
     candidates.sort((a,b)=>a.d-b.d);
     let best,merit=0,bad=Infinity;
     for(const p of candidates){
       const {x,z}=p;
       const first=0;
       if(!inside(doc,floors[first],x,z))continue;
       let v=vertical,W=v?3.82:6.13,D=v?6.13:3.82;
       const blocked=conflicts(doc,x,z,W+.54,D+.54,floors[first].y,b.H);
       let penalty=blocked?Infinity:stairObstruction(doc,x,z,v,floors[first]);
       if(penalty&&min(dx,dz)>=6.41&&!conflicts(doc,x,z,D+.54,W+.54,floors[first].y,b.H)){
         const alternate=stairObstruction(doc,x,z,!v,floors[first]);
         if(alternate<penalty){v=!v;penalty=alternate;[W,D]=[D,W]}
       }
       if(!Number.isFinite(penalty))continue;
       let good=first;
       for(let n=first;n<floors.length-1;n++){
         if(!inside(doc,floors[n],x,z))break;
         good++;
       }
       if(good>merit||good===merit&&penalty<bad){
         merit=good;bad=penalty;best={...p,W,D,vertical:v,first,end:good}
       }
       if(good===floors.length-1&&!penalty)break;
     }
     if(merit>1){best.cab=cabSpace(doc,best);doc.stairs.push(best)}
   }
 }
  // A procedural lift shares its stair bay, outside the slab opening. Only
 // visible stops own geometry. Resolve a remote landing when it is chosen.
 const cabs=new Set();
 function cabSpace(doc,s){
  const {b,dx,dz}=doc,side=(s.vertical?dx:dz)*.5;
  if(side<3.08||b.kind==='campusTower'||b.kind==='spawn')return;
  const reach=min(3.39,side-.33);
  const pos=(u,r)=>s.vertical?[s.x+r,s.z-u]:[s.x+u,s.z+r];
  let best,score=Infinity;
  const offsets=b.stairPreference?.u===.66?[.66,-.85,-1.77,1.77]:[-.85,.66,-1.77,1.77];
  for(const face of [-1,1])for(const u of offsets){
   const v=reach*face,[x,z]=pos(u,v),[X,Z]=worldPair(b,x,z);
   const [px,pz]=pos(u,v-face*min(1.23,(reach-1.81)*.6));
   const [WX,WZ]=worldPair(b,px,pz);
   const [ox,oz]=pos(u,v-face*.43),[OX,OZ]=worldPair(b,ox,oz);
   let penalty=0;
   for(let n=s.first;n<s.end;n++){
    const a=doc.floors[n];
    if(a.real&&a.y>0){
     if(!covering(a.real,x,z,.05))penalty+=6;
     if(!covering(a.real,px,pz,.05))penalty+=14
    }
   }
   region(OX,OZ,2.65,o=>{
    if(o.interior||o.type==='pave'||o.deck||o.y+o.h*.5<=doc.floors[s.first].y+.15||o.y-o.h*.5>=b.H-.5)return;
    if(o.type==='floor'){
     const top=o.y+o.h*.5,k=rank(doc,top);
     if(abs(top-doc.floors[k].y)<.15||k>=s.end)return
    }
    const [ux,uz]=project(b,o.x,o.z),C=o.ow?o.oc:1,S=o.ow?o.os:0;
    const h=abs(b.co*C+b.si*S),k=abs(b.co*S-b.si*C);
    const w=(h*(o.ow||o.w)+k*(o.od||o.d))*.5,d=(h*(o.od||o.d)+k*(o.ow||o.w))*.5;
    if(abs(ux-px)<w+.4&&abs(uz-pz)<d+.4)penalty+=30;
    if(o.type==='tree'&&abs(o.x-OX)<2.31&&abs(o.z-OZ)<2.31)penalty+=75;
    if(abs(ux-ox)<w+(s.vertical?.68:1.2)&&abs(uz-oz)<d+(s.vertical?1.2:.68))penalty++
   });
   if(score>penalty)best={x,z,X,Z,px:WX,pz:WZ,face,v,u,pos,angle:(s.vertical?HPI:0)+(face<0?0:PI)},score=penalty;
   if(!penalty)return best
  }
  return best
 }
 function cab(c,s){
  const {b}=c.doc,{x,z,X,Z,px,pz,angle,face,u,v,pos}=s.cab,y=c.a.y,H=min(2.87,c.a.h-.31);
  c.uid=80;
  const o=part(c,'lift',x,y+H*.5,z,2.34,H,.27,0x203443,5,true,angle);
  if(!o)return;
  const pane=(a,h,d,w,t,D,col,id=5,detail=0)=>{
   const [x,z]=pos(u-a*face,v-d*face);
   box(o,x,h+y,z,w,t,D,col,id,angle,0,detail)
  };
  const h=min(2.12,H-.227);
  // Wall returns, lit lintel, and a shallow shaft behind the sliding panels.
  const depth=min(.82,(s.vertical?c.doc.dx:c.doc.dz)*.5-abs(v)-.02);
  part(c,'lift',x-sin(angle)*(depth*.5+.061),y+(c.a.h-.27)*.5,z-cos(angle)*(depth*.5+.061),2.34,c.a.h-.27,depth,0x4c5d66,48,true,angle);
  pane(0,(H+c.a.h-.22)*.5,0,2.34,max(.04,c.a.h-H-.22),.275,0x445560,48);
  for(const k of [-1,1])pane(k*1.094,H*.5,.145,.133,H,.044,0xd2ad72,5);
  for(const k of [-1,1]){
   pane(k*.381,h/2,.146,.743,h,.056,k<0?0xa9b8c4:0x95a8b3);
   pane(k*.82,h/2,.153,.086,h,.084,0xd2ddd7);
   pane(k*.6,h*.69,.183,.153,.04,.02,0xf8e2ad,7,1)
  }
  pane(0,h+.036,.174,1.724,.073,.084,0xcbdde1);
  pane(0,h+.146,.162,.49,.095,.068,0x83ffd2,7);
  if(H>2.65)pane(0,H-.204,.166,1.1,.316,.072,0xffffff,570);
  pane(.965,1.24,.165,.19,.444,.085,0x59687a);
  pane(.965,1.272,.215,.082,.085,.021,0xffcc6c,7);
  pane(0,.022,.191,1.71,.044,.196,0xeee8cf);
  const [tx,tz]=pos(u,v-.157*face),[ax,az]=worldPair(b,tx,tz);
  c.cab={b,o,kind:'lift',x:ax,z:az,y:y+1.29,px,pz,py:y,a:atan2(px-X,Z-pz),
   shaft:s,level:c.n+1,title:b.name,reach:2.43,label:c.n?'':'大堂',generated:true};
  cabs.add(c.cab)
 }
 function stops(p){
  const {b,shaft:s}=p,doc=b.framePlan,list=[];
  for(let n=s.first;n<s.end;n++){
   const key=(n*doc.nz+s.j)*doc.nx+s.i;
   const q=live.get(doc.id*1048576+key)?.cab;
   list.push(q||{b,shaft:s,level:n+1,generated:true,deferred:true,
    locked:!doc||doc.failed.has(key)||doc.removed.get(key)?.has(80)||doc.floors[n].l>=b.active})
  }
  return list
 }
 function resolveStop(q){
  if(!q?.generated)return q;
  const s=q.shaft;
  return occupy(q.b.framePlan,q.level-1,s.i,s.j,true)?.cab
 }

 // Instanced geometry is drawn only for resident bays. Destruction uses the same
 // collision grid, transformations, and debris solver as a hand-built landmark.
 function host(c,kind,x,y,z,w,h,d,tint,solid=true,rot=0){
   const b=c.doc.b,A=b.rot+rot,C=cos(A),S=sin(A),[X,Z]=worldPair(b,x,z);
   const id=c.uid++,gone=c.lost?.has(id);
   if(gone)return null;
   if(!c.n&&c.doc.office&&c.a.real&&furnitureType(kind)){
     const deck=covering(c.a.real,x,z)?.o;
     if(!deck||deck.dead||deck.falling)return null
   }
   // A cell can be visited for the first time after a remote hit. Recheck
   // the actual slab below each prop, including children of cut stair slabs.
   if(c.n&&furnitureType(kind)&&(c.lost||c.base?.dead||c.base?.falling||c.doc.removed.size)){
      let supported=false;
      region(X,Z,.15,o=>{
         if(!supported&&o.type==='floor'&&o.b===b&&o.solid&&abs(o.y+o.h*.5-c.a.y)<.53&&restsOn({x:X,z:Z},o))supported=true
      });
      if(!supported)return null
   }
   const obj={b,type:kind,x:X,y,z:Z,w:abs(C)*w+abs(S)*d,h,d:abs(C)*d+abs(S)*w,color:tint,l:c.a.l,
      solid,dead:false,falling:false,test:-1,draw:[],interior:c,uid:id,ow:w,od:d,oc:C,os:S};
   if(solid&&furnitureType(kind))Scenery.furniture(obj);
   b.all.push(obj);c.objects.push(obj);
   const left=floor((X-obj.w*.5)/4),right=floor((X+obj.w*.5)/4),near=floor((Z-obj.d*.5)/4),far=floor((Z+obj.d*.5)/4);
   for(let i=left;i<=right;i++)for(let j=near;j<=far;j++){
     const key=cellID(i,j);if(!grid.has(key))grid.set(key,[]);
     grid.get(key).push(obj);c.keys.add(key)
   }
   return obj
 }
