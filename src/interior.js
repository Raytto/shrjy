// Interior decks are independent of the coarse facade bands used at skyline scale.
// A plan persists for every occupiable building. Only nearby bays use collision
// cells and render instances. A broken member stays broken after a page leaves.
const Interior=(()=>{
 const kinds=new Set(('house block outer suburb profile royal campusCourt campusWing campusTower campusTowerC spawn parkRing expoGarden expoHotel expoPark expoTea expo northBlock parkGX compound splitArc gallery diamond twin arch sctv mall pod atrium amphi').split(' '));
 const freeform=new Set(['campusCourt','campusWing','profile','diamond','compound','twin','splitArc','arch','sctv','expoGarden','northBlock','royal']);
 function isOffice(b){
   if(['campusWing','campusTowerC','campusTower','spawn','compound','twin','sctv','diamond','splitArc','pod'].includes(b.kind))return true;
   if(!['block','profile','northBlock','outer','house'].includes(b.kind)||b.H<8||
      /车库|停车|公寓|住宅|小区|酒店|饭店|购物|商场|商业|商铺|商店|街区|剧场|学校|小学|运动|场馆|展厅|演艺|花园|大堂|水榭|店街|餐厅/.test(b.name))return false;
   return /软件园 [ABEG]|办公|写字楼|大厦|金融|科技|研发|创新|科研|信息技术|通讯|国际中心|时代中心|希顿国际|抖音集团|商务楼|商务中心|孵化园|设计空间|创意园|东方希望中心|新希望国际|芯云中心/.test(b.name)
 }
 const kit={box,host,project,covering};
 const plans=[],live=new Map(),byZone=new Map(),fresh=new Set();
 const v=V(),out=new Batch(cube,34000,true,true,false);
 const record={mesh:{setMatrixAt(k,m){k.copy(m)}},dirty:false};
 const maxCells=2500, stride=64, tileKey=(i,j)=>i*8192+j;
 let tick=0,lastX=-1e6,lastY=-1e6,lastZ=-1e6,sweep=0,cost=0;
 function project(b,x,z){const u=x-b.x,w=z-b.z;return [u*b.co-w*b.si,w*b.co+u*b.si]}
 // Box collisions use the drawn yaw. An enclosing world-aligned wall can
 // otherwise block several metres of open space in a rotated stairwell.
 function fitSolid(o){
   if(o.ow||!o.solid)return;
   const m=o.draw[0]?.m.elements;
   if(!m||abs(m[1])+abs(m[4])+abs(m[6])+abs(m[9])>.02||
      abs(o.x-m[12])+abs(o.z-m[14])>.03||abs(o.h-abs(m[5]))>.05||
      abs(o.w-abs(m[0])-abs(m[8]))+abs(o.d-abs(m[2])-abs(m[10]))>.055)return;
   const w=hypot(m[0],m[2]),d=hypot(m[8],m[10]);
   if(w<.015||d<.015)return;
   o.oc=m[0]/w;o.os=-m[2]/w;o.ow=w;o.od=d
 }
 function dims(o,b){
   const m=o.draw[0]?.m.elements;
   if(!m||abs(m[1])+abs(m[4])+abs(m[6])+abs(m[9])>.02)return null;
   const [x,z]=project(b,m[12],m[14]),w=hypot(m[0],m[2]),d=hypot(m[8],m[10]),a=atan2(-m[2],m[0])-b.rot;
   if(w<1.55||d<1.55||o.h>1.28)return null;
   return {o,x,z,w,d,c:cos(a),s:sin(a),a,y:o.y+o.h*.5}
 }
 function within(r,x,z,eps=0){
   const u=x-r.x,w=z-r.z;
   return abs(r.c*u-r.s*w)<=r.w*.5+eps&&abs(r.s*u+r.c*w)<=r.d*.5+eps
 }
 function covering(rows,x,z,slack=.14){
   if(rows)for(const r of rows)if(within(r,x,z,slack))return r;
   return null
 }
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
       if(abs(sin(r.a*2))<.015&&abs(o.x-o.draw[0].m.elements[12])+abs(o.z-o.draw[0].m.elements[14])<.03){
         o.oc=cos(b.rot+r.a);o.os=sin(b.rot+r.a);o.ow=r.w;o.od=r.d
       }
       // The ribbed cover sits a little above the supporting C-block roof.
       // It shares the parent's life and disappears with the breached tile.
       if(b.kind==='campusWing'&&o.y>b.H-1&&o.draw.length>1){
         const m=o.draw[1].m.elements;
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
 function reset(){
   plans.length=0;cabs.clear();byZone.clear();live.clear();fresh.clear();tick=0;cost=0;sweep=0;
   lastX=lastY=lastZ=-1e6;
   for(let i=0;i<houses.length;i++)design(houses[i],i)
 }
 function at(doc,i,j){return [doc.u0+(i+.5)*doc.dx-doc.w*.5,doc.v0+(j+.5)*doc.dz-doc.d*.5]}
 function inside(doc,a,x,z){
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
       candidates.push({i,j,x,z,d:hypot(x-fx*doc.w,z-fz*doc.d)})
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
  for(const face of [-1,1])for(const u of [-.85,.66,-1.77,1.77]){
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
   b.all.push(obj);c.objects.push(obj);
   const left=floor((X-obj.w*.5)/4),right=floor((X+obj.w*.5)/4),near=floor((Z-obj.d*.5)/4),far=floor((Z+obj.d*.5)/4);
   for(let i=left;i<=right;i++)for(let j=near;j<=far;j++){
     const key=cellID(i,j);if(!grid.has(key))grid.set(key,[]);
     grid.get(key).push(obj);c.keys.add(key)
   }
   return obj
 }
 function box(o,u,y,w,W,H,D,tint,tex=0,ry=0,rz=0,detail=0){
   if(!o)return;
   const b=o.b,[x,z]=worldPair(b,u,w),m=trs(M(),x,y,z,W,H,D,b.rot+ry,0,rz);
   o.draw.push({B:record,k:m.clone(),m,c:tint,t:tex,detail});
   cost++
 }
 function part(c,kind,x,y,z,w,h,d,tint,t=0,solid=true,rot=0){
   const obj=host(c,kind,x,y,z,w,h,d,tint,solid,rot);box(obj,x,y,z,w,h,d,tint,t,rot);return obj
 }
 function paint(c,base,lift){
    const idx=(Math.imul(c.doc.id+5,227)+19*c.i+37*c.j+c.n*13+lift)>>>0;
    return base[idx%base.length]
 }
 function slab(c,x0,z0,x1,z1){
   const w=x1-x0,d=z1-z0;
   if(w<.14||d<.14)return;
   const x=(x0+x1)*.5,z=(z0+z1)*.5,y=c.a.y;
   const t=part(c,'floor',x,y-.129,z,w+.005,.258,d+.005,paint(c,c.doc.store?[0xe8e1d4,0xe4dccf]:[0xb9bfbe,0xb2b5b1,0xadb6bc],2),48);
   if(!t)return;
   const edge=0x747e82;
   box(t,x,y-.304,z+d*.5-.18,w,.145,.28,edge,48);
   if(d>2.9)box(t,x+w*.5-.16,y-.317,z,.3,.162,d,0x818a8f,48);
   if(w>3.5&&d>3.5||c.doc.office&&w>2.95&&d>2.95){
     box(t,x,y-.314,z,1.79,.089,.45,0x4d575e,5);
     box(t,x,y-.366,z,1.66,.034,.365,0xffeed0,7)
   }
 }
 function splitRect(x0,z0,x1,z1,x,z,w,d,fn){
   const L=max(x0,x-w*.5),R=min(x1,x+w*.5),A=max(z0,z-d*.5),B=min(z1,z+d*.5);
   if(L>=R||A>=B){fn(x0,z0,x1,z1);return false}
   fn(x0,z0,L,z1);fn(R,z0,x1,z1);fn(L,z0,R,A);fn(L,B,R,z1);return true
 }

 // Cut a real opening through plain legacy slabs at the stairwell only. The
 // children remain ordinary game parts when this page goes out of range.
 function openFlight(c,s){
  const {doc,a}=c,b=doc.b;
  if(!a.real||!a.i||doc.cut.has(c.key)||stat.mesh.count>stat.cap-17000)return;
  doc.cut.add(c.key);
  for(const t of a.real){
   if(t.o.dead||t.o.falling||t.o.draw[0].B!==stat)continue;
   // Keep the slab in its own coordinate frame. Diagonal slabs in a curved
   // building need a stepped opening, not a cut through their full AABB.
   if(t.o.draw.length>1&&!t.o.draw.slice(1).every(q=>{
    const m=q.m.elements;
    return abs(m[5])<.24&&abs(m[13]-t.o.y)<.41
   }))continue;
   const u=(s.x-t.x)*t.c-(s.z-t.z)*t.s,v=(s.z-t.z)*t.c+(s.x-t.x)*t.s;
   const W=abs(t.c)*s.W+abs(t.s)*s.D,D=abs(t.s)*s.W+abs(t.c)*s.D;
   if(abs(u)>=(t.w+W)*.5||abs(v)>=(t.d+D)*.5)continue;
   const pool=[],add=(l,h,r,f)=>{if(r-l>.05&&f-h>.05)pool.push([l,h,r,f])};
   if(abs(sin(t.a*2))<.013){
    splitRect(-t.w*.5,-t.d*.5,t.w*.5,t.d*.5,u,v,W,D,add)
   }else{
    const l=-t.w*.5,r=t.w*.5,h=max(-t.d*.5,v-D*.5),f=min(t.d*.5,v+D*.5);
    add(l,-t.d*.5,r,h);add(l,f,r,t.d*.5);
    const N=ceil((f-h)/.42);
    for(let i=0;i<N;i++){
     const y=mix(h,f,i/N),z=mix(h,f,(i+1)/N),q=(y+z)*.5-v,k=(z-y)*.5;
     const R=(s.W*.5+abs(t.s)*k)/abs(t.c),S=(s.D*.5+abs(t.c)*k)/abs(t.s);
     const g=u-q*t.s/t.c,m=u+q*t.c/t.s;
     add(l,y,min(r,max(g-R,m-S)),z);
     add(max(l,min(g+R,m+S)),y,r,z)
    }
   }
   const o=t.o;setHidden(o);
   for(const [l,h,r,f] of pool){
    const dx=(l+r)*.5,dz=(h+f)*.5,X=t.x+t.c*dx+t.s*dz,Z=t.z-t.s*dx+t.c*dz;
    const [x,z]=worldPair(b,X,Z);
    const p=piece(b,'floor',x,o.y,z,r-l,o.h,f-h,o.color,o.draw[0].t,o.l,b.rot+t.a);
    p.oc=cos(b.rot+t.a);p.os=sin(b.rot+t.a);p.ow=r-l;p.od=f-h;
    if(b.kind==='campusWing'&&a.i===1)wingLights(b,p,X,Z,r-l,f-h)
   }
  }
 }
 function steps(c,s,roof){
   const {doc,a,n,x,z}=c,rotate=s.vertical?HPI:0,
     pos=(u,r)=>s.vertical?[x+r,z-u]:[x+u,z+r],N=ceil(a.h/.515),rise=a.h/(2*N),run=4.06/N;
   const stair=(u,r,y,w,h,d,col)=>{
     const [X,Z]=pos(u,r);
     return part(c,'step',X,y,Z,w,h,d,col,48,true,rotate)
   };
   const pad=stair(2.28,0,a.y+a.h*.5-.088,1.51,.176,3.81,0x929ba2);
   const [X,Z]=pos(2.88,0);
   box(pad,X,a.y+a.h*.5+.5,Z,.093,.986,3.64,0x54616a,5,rotate);
   for(let k=0;k<2;k++){
     const sign=k?-1:1,offset=k?.926:-.926;
     for(let j=1;j<=N;j++){
        const u=sign*((j-.5)*run-2.03)-.493,y=a.y+rise*(j+k*N);
        const q=stair(u,offset,y-rise*.5,run+.014,rise,1.767,0xb2b8b9);
        const [u0,v0]=pos(u-sign*(run*.5-.047),offset);
        box(q,u0,y+.009,v0,.066,.02,1.76,j%N?0x747980:0xffba41,5,rotate,0,1);
        if(j%4===1||j===N){
          const [a0,b0]=pos(u,-sign*1.79);
          box(q,a0,y+.451,b0,.054,.916,.056,0x455465,5,rotate);
        }
     }
     const [u,v]=pos(-.491,-sign*1.79);
     box(pad,u,a.y+a.h*(k?.75:.25)+.956,v,hypot(4.06,a.h*.5),.095,.089,0xf0b34a,5,rotate,sign*atan2(a.h*.5,4.06));
   }
   if(roof||n>0){
     const landing=stair(-2.804,0,a.y-.093,.567,.186,3.82,0xbfc1b9);
     const [u,v]=pos(-2.88,0);box(landing,u,a.y+.006,v,.142,.019,3.72,0xffb341,5,rotate)
   }
 }
 function column(c,X,Z){
    const {a,doc}=c,y=a.y,h=a.h,steel=a.h>4.5?.649:.568;
    const stem=part(c,'bearing',X,y+h*.484,Z,steel,h*.968,steel,0xb7bdbe,48);
    const band=paint(c,[0xe4903d,0x158c91,0xc05442,0x2c729e],0);
    box(stem,X,y+.18,Z,steel+.194,.36,steel+.194,0x5a646c,48);
    box(stem,X,y+h-.353,Z,steel+.29,.302,steel+.29,0x929a99,48);
    box(stem,X,y+1.153,Z,steel+.023,.215,steel+.023,band,4,0,0,1);
    box(stem,X,y+1.344,Z,steel+.027,.054,steel+.027,0xf1eacb,4,0,0,1);
 }
 function officeSeat(c,x,z,side,accent,small){
   const y=c.a.y,dark=0x253949;
   const o=host(c,'chair',x,y+.559,z,.645,1.118,.647,dark);
   box(o,x,y+.482,z,.646,.138,.596,small?accent:dark,4);
   box(o,x,y+.824,z+.254*side,.639,.592,.126,accent,4);
   box(o,x,y+.236,z,.113,.384,.117,0x909fa6,5);
   box(o,x,y+.063,z,.565,.115,.473,dark,5,0,0,1);
   if(!small)box(o,x,y+1.034,z+.254*side,.653,.093,.157,dark,4,0,0,1)
 }
 function desk(c,x,z,side,style){
   const y=c.a.y,wood=paint(c,[0xebd6b3,0xe8bd87,0xf0dfc5,0xe0e3df],1);
   const ink=0x203646,steel=0x4e5966,cloth=paint(c,[0x209592,0x3e789a,0x588c61,0xd1833f],5);
   const tint=style%3===1?0xffc85a:0x79e2dd;
   const o=host(c,'desk',x,y+.727,z,1.79,1.454,.85,wood);
   box(o,x,y+.76,z,1.79,.099,.847,wood,51);
   box(o,x-.637,y+.36,z,.372,.72,.698,0x9cabb2,5);
   box(o,x+.76,y+.36,z,.087,.72,.711,steel,5);
   // Matching acoustic panels and tops connect a pair visually. Each station
   // still has its own support and takes its display and keyboard down with it.
   box(o,x,y+1.027,z-.386*side,1.787,.475,.068,cloth,4);
   box(o,x+.073,y+1.188,z-.124*side,.934,.533,.1,ink,5);
   box(o,x+.073,y+.912,z-.124*side,.122,.209,.09,steel,5);
   if(c.doc.office){
     const face=side>0?0:PI;
     box(o,x+.073,y+1.188,z-.066*side,.855,.462,.018,0xffffff,[190,190,202,190,203][style%5],face);
     box(o,x+.11*side,y+.815,z+.212*side,1.02,.012,.333,ink,4,0,0,1);
     box(o,x+.47*side,y+.85,z+.23*side,.097,.062,.147,0xe3e9df,4,0,0,2);
     if(style%3===1){
       box(o,x+.689,y+1.161,z-.078*side,.266,.557,.079,ink,5,-side*.25,0,1);
       box(o,x+.677,y+1.164,z-.031*side,.237,.511,.018,0xffffff,190,face-side*.25,0,1);
       box(o,x+.687,y+.871,z-.078*side,.065,.125,.076,steel,5,0,0,1)
     }
   }else{
     box(o,x+.073,y+1.188,z-.066*side,.845,.446,.018,style%4===1?0x315879:0x14294a,4);
     box(o,x-.075*side,y+1.267,z-.052*side,.307,.044,.014,tint,7,0,0,1);
     box(o,x+.047*side,y+1.149,z-.052*side,.477,.047,.014,0xd4f8ff,7,0,0,1)
   }
   box(o,x+.064,y+.837,z+.209*side,.551,.055,.208,steel,4,0,0,1);
   if(c.doc.office&&style%5===1){
     box(o,x-.633,y+.906,z-.04*side,.211,.192,.213,0xe3ece1,4,0,0,1);
     for(let k of [-1,1])box(o,x-.637+k*.047,y+1.051,z-.04*side,.102,.239,.137,k<0?0x3b985d:0x85be49,4,0,-k*.641,2)
   }else if(c.doc.office&&style%5===2){
     for(let i=0;i<3;i++)box(o,x-.649,y+.839+.056*i,z-.097*side,.284,.054,.407,[cloth,0xf9eed7,0xf0b45e][i],4,.128*i,0,1)
   }else{
     box(o,x-.617,y+.921,z+.145*side,.163,.223,.157,style%3?tint:0xfbf4d7,4,0,0,1);
     if(c.doc.office)box(o,x-.617,y+1.034,z+.145*side,.121,.008,.115,0x573e2e,4,0,0,2)
   }
   officeSeat(c,x+.064,z+.958*side,side,cloth,false)
 }
 function shelf(c,x,z,side){
   const y=c.a.y;
   const q=part(c,'cabinet',x,y+.862,z,1.176,1.723,.466,0x788b91,5);
   for(let k of [-1,1]){
     box(q,x+.289*k,y+.86,z+.244*side,.55,1.635,.037,0xdadfdb,4);
     box(q,x+.11*k,y+.84,z+.282*side,.048,.311,.049,0x4b6571,5,0,0,1);
     box(q,x+.29*k,y+1.486,z+.274*side,.22,.064,.017,0x32727c,4,0,0,1)
   }
   box(q,x,y+1.786,z,1.218,.13,.505,0xa5adad,5)
 }
 function planter(c,x,z){
   const y=c.a.y,pot=paint(c,[0xe8dbbc,0xb66546,0xebeee8],5);
   const o=host(c,'cabinet',x,y+.683,z,.548,1.366,.548,pot);
   box(o,x,y+.262,z,.466,.524,.466,pot,4);
   box(o,x,y+.498,z,.529,.114,.529,pot,4,0,0,1);
   box(o,x,y+.548,z,.407,.066,.407,0x544133,4,0,0,1);
   box(o,x,y+.999,z,.224,.932,.229,0x498446,4);
   for(let s of [-1,1]){
      box(o,x+.183*s,y+.902,z,.208,.743,.24,s>0?0x77b94c:0x31895b,4,0,-s*.45);
      box(o,x,y+.799,z+.195*s,.175,.635,.226,s>0?0x5da245:0x85bb4c,4,HPI,s*.61)
   }
 }
 function waterCooler(c,x,z,side){
   const y=c.a.y,o=host(c,'cabinet',x,y+.777,z,.533,1.554,.502,0xc9e4ef);
   box(o,x,y+.564,z,.521,1.128,.493,0xe0eeee,4);
   box(o,x,y+.788,z+.248*side,.41,.372,.06,0x375065,5);
   box(o,x,y+.594,z+.279*side,.442,.061,.128,0xa2bbc3,5,0,0,1);
   box(o,x,y+1.134,z,.539,.092,.51,0x5887a9,5);
   box(o,x,y+1.368,z,.383,.38,.378,0x47b8ea,4);
   box(o,x,y+1.48,z,.399,.048,.396,0xa8e5ed,4,0,0,1);
   for(let k of [-1,1])box(o,x+k*.103,y+.937,z+.297*side,.094,.109,.067,k===1?0xf06a43:0x51c5f2,4,0,0,1)
 }
 // Independent floor-standing partitions. The continuous lower panel and the
 // stripe across the clear view line mark the full extent of the collider.
 function screen(c,x,z,len,accent){
   const y=c.a.y,ink=0x253c48;
   const q=host(c,'cabinet',x,y+1.286,z,.118,2.572,len,ink);
   for(let k of [-1,0,1])box(q,x,y+1.286,z+(len-.07)*.5*k,.094,2.572,.072,ink,5);
   box(q,x,y+.353,z,.093,.702,len,0xb2c6c5,4);
   box(q,x,y+.717,z,.109,.059,len,ink,5);
   box(q,x,y+1.296,z,.054,.159,len,0xddeae0,4);
   box(q,x,y+1.415,z,.055,.059,len,accent,4);
   box(q,x,y+2.516,z,.117,.112,len,ink,5)
 }
 function purifier(c,x,z,side){
   const y=c.a.y,ink=0x29444f;
   const q=host(c,'cabinet',x,y+.461,z,.543,.922,.462,0xe6ece7);
   box(q,x,y+.459,z,.543,.828,.462,0xf3f4eb,4);
   box(q,x,y+.043,z,.492,.086,.411,ink,5);
   box(q,x,y+.889,z,.459,.061,.357,ink,5);
   for(let k=-2;k<=2;k++)box(q,x,y+.924,z+k*.062,.428,.022,.024,0xacbbc0,5,0,0,1);
   box(q,x,y+.676,z+.234*side,.239,.121,.015,ink,4);
   box(q,x,y+.682,z+.247*side,.163,.025,.014,0x67f6bd,7);
   for(let k=0;k<4;k++)box(q,x,y+.144+k*.062,z+.232*side,.409,.027,.011,0x7a9199,4,0,0,1)
 }
 function meeting(c,x,z,side,room=false){
   const y=c.a.y,wood=0xeac693,dark=0x254051;
   const accent=paint(c,[0x308781,0x3d7896,0xce7140],3);
   const o=host(c,'desk',x,y+.407,z,2.914,.814,1.108,wood);
   box(o,x,y+.756,z,2.913,.115,1.108,wood,51);
   for(let u of [-1,1])box(o,x+u*1.038,y+.357,z,.123,.714,.881,dark,5);
   box(o,x-.739,y+.833,z-.265*side,.517,.043,.318,dark,5);
   box(o,x-.739,y+.986,z-.414*side,.517,.322,.036,dark,5);
   box(o,x-.739,y+.989,z-.391*side,.461,.257,.014,0x63bbda,7,0,0,1);
   box(o,x+.768,y+.83,z+.257*side,.351,.03,.429,0xf5f4e9,4,.21,0,1);
   box(o,x+.5,y+.921,z-.216*side,.156,.214,.155,0xf1af33,4,0,0,1);
   for(let u of [-1,1])for(let v of [-1,1])officeSeat(c,x+u*.778,z+v*.953,v,accent,true);
   if(room){
     const back=z-side*2.024;
     const q=host(c,'cabinet',x,y+1.286,back,4.588,2.572,.168,dark);
     box(q,x,y+1.286,back,4.588,2.572,.158,0x916044,51);
     box(q,x,y+1.511,back+.108*side,2.998,1.744,.094,dark,5);
     box(q,x,y+1.512,back+.167*side,2.892,1.646,.026,0xffffff,202,side>0?0:PI);
     box(q,x,y+.558,back+.196*side,3.158,.089,.256,0xe5c194,51,0,0,1);
     box(q,x,y+2.507,back+.083*side,4.557,.052,.049,0xffd892,7);
     box(q,x,y+1.413,back-.086*side,4.578,.192,.035,accent,4);
     for(let s of [-1,1])screen(c,x+2.235*s,z-.199*side,3.49,accent);
     return
   }
   // A freestanding chart uses a single destructible cabinet, including its feet.
   const back=z-2.069*side;
   const q=host(c,'cabinet',x,y+1.018,back,2.166,2.036,.435,dark);
   box(q,x,y+1.445,back,2.166,1.18,.087,dark,5);
   box(q,x,y+1.445,back+.049*side,2.016,1.033,.021,0xeff4e9,4);
   for(let u of [-1,1]){
     box(q,x+.825*u,y+.455,back,.063,.903,.064,dark,5);
     box(q,x+.825*u,y+.048,back,.132,.095,.433,dark,5,0,0,1)
   }
   box(q,x-.411*side,y+1.787,back+.067*side,.833,.073,.02,0x247594,4,0,0,1);
   for(let k=0;k<4;k++){
     const h=[.192,.381,.271,.557][k];
     box(q,x+(k-1.5)*.387*side,y+1.077+h*.5,back+.067*side,.272,h,.021,k===3?0xf69c38:0x239b9c,4,0,0,1)
   }
 }
 function lounge(c,x,z,side){
   const y=c.a.y,cloth=paint(c,[0xd26443,0xd69b34,0x258c89],2),base=0x324653;
   const back=z-.858*side;
   const sofa=host(c,'chair',x,y+.512,back,2.62,1.024,.944,cloth);
   box(sofa,x,y+.146,back,2.46,.291,.811,base,4);
   box(sofa,x,y+.407,back+.115*side,2.287,.272,.704,cloth,4);
   for(let k of [-1,1]){
     box(sofa,x+.563*k,y+.725,back-.312*side,1.105,.594,.311,cloth,4);
     box(sofa,x+1.207*k,y+.463,back,.206,.612,.921,cloth,4);
     box(sofa,x+.869*k,y+.731,back-.006*side,.39,.367,.201,k>0?0xffe3a6:0x4b747b,4,0,k*.109,1)
   }
   const u=x-.259,v=z+.555*side;
   const coffee=host(c,'desk',u,y+.263,v,1.461,.526,.721,0xe9c296);
   box(coffee,u,y+.477,v,1.461,.097,.721,0xe9c296,51);
   for(let k of [-1,1])box(coffee,u+.49*k,y+.218,v,.103,.435,.582,base,5);
   box(coffee,u-.227,y+.564,v,.468,.079,.324,0x2b778b,4,.209,0,1);
   box(coffee,u-.203,y+.623,v,.374,.051,.297,0xffedd6,4,-.136,0,1);
   box(coffee,u+.445,y+.633,v,.153,.215,.158,0xd78242,4,0,0,1);
   const X=x+1.274,Z=z+.977*side;
   const seat=host(c,'chair',X,y+.48,Z,.89,.96,.879,0x397d86);
   box(seat,X,y+.161,Z,.74,.322,.71,base,4);
   box(seat,X,y+.424,Z,.884,.273,.863,0x397d86,4);
   box(seat,X+.337,y+.702,Z,.204,.512,.864,0x397d86,4);
   planter(c,x-1.836,z-.705*side);
   waterCooler(c,x+1.836,z-.778*side,side)
 }
 // C wings have an actual soffit but use the pavement as their floor. The
 // open spans under the bridges have no soffit, and stay clear. Attach the
 // lamps directly to each roof tile so the fracture solver takes them too.
 function wingLights(b,o,x,z,w,d){
   if(w<2.6||d<2.4||stat.mesh.count>stat.cap-17000||o.draw.some(t=>t.t===7))return;
   const len=min(w>8?3.157:2.534,w-.51);
   for(let u of (w>8?[-.243,.243]:[0]))for(let v of (d>10?[-.228,.228]:[0])){
     const y=o.y-o.h*.5;
     band(b,o,x+u*w,y-.039,z+v*d,len,.079,.311,0x3d5161,5);
     band(b,o,x+u*w,y-.092,z+v*d,len-.118,.045,.225,0xd6f4ff,7)
   }
 }
 // Keep a through aisle on both axes. Each bay also leaves an outer passage
 // to the next, even on the short edge of a narrow or rotated building.
 function officeBay(c){
   const {doc,a,x,z,i,j}=c,{b,dx,dz,nx,nz}=doc;
   const upper=c.n>0,wing=b.kind==='campusWing',lobby=!upper&&(b.kind==='campusTower'||b.kind==='spawn');
   if(min(dx,dz)<5.8||a.h<2.93||wing&&!a.mask)return;
   // D5–D7 keep their reception, gates, lift, benches and staffed islands.
   if(lobby&&(i<2||i>3))return;
   const key=doc.id*17+i*5+j*3+c.n*7,side=j*2<nz?1:-1,sx=i*2<nx?-1:1;
   // C10–C12 have a recessed facade, set back from the column line.
   const recess=b.kind==='campusTowerC';
   const u=upper?x:abs(x)<.1?sx*3.51:lobby?x+sx*.89:recess?clamp(x,-11.86,11.86):x;
   const v=upper?z:abs(z)<.1?-side*3.51:recess?clamp(z,-11.86,11.86):z;
   if(!upper&&(abs(u)<3.05||abs(v)<2.95)||abs(u-x)>dx*.5-2.43||abs(v-z)>dz*.5-2.38)return;
   const obs=[],deck=a.real||a.mask;
   region(c.X,c.Z,5.9,o=>{
     if(!o.solid||o.type==='pave'||o.y+o.h*.5<=a.y+.083||o.y-o.h*.5>=a.y+2.62)return;
     const [X,Z]=project(b,o.x,o.z),C=o.ow?o.oc:1,S=o.ow?o.os:0;
     const h=abs(b.co*C+b.si*S),k=abs(b.co*S-b.si*C),w=o.ow||o.w,d=o.od||o.d;
     obs.push({x:X,z:Z,w:(h*w+k*d)*.5,d:(h*d+k*w)*.5})
   });
   const clear=(X,Z,w,d)=>{
     const r=w*.5,t=d*.5;
     if(abs(X-x)+r>dx*.5-.72||abs(Z-z)+t>dz*.5-.72||
        !upper&&(abs(X)-r<(lobby?2.92:1.17)||abs(Z)-t<(lobby?2.14:1.24)))return false;
     if(!upper&&wing&&abs(X-doc.portal)<r+2.06)return false;
     for(const p of obs)if(abs(X-p.x)<r+p.w+.17&&abs(Z-p.z)<t+p.d+.17)return false;
     if(deck)for(let s of [-1,1])for(let k of [-1,1])if(!covering(deck,X+r*s,Z+t*k,.025))return false;
     return true
   };
   const accent=paint(c,[0x257473,0x457194,0xc66f43,0x508566],5);
   const layout=lobby?(i===2&&j===1?0:4):key%9;
   let X=u,W=3.64;
   c.uid=180;
   const table=v+(abs(v)>3.83?.364:0)*side;
   const room=layout<2&&clear(u,table,4.63,4.26);
   if(room){
     meeting(c,u,table,side,true);W=4.63
   }else if(layout===2&&b.kind!=='profile'&&clear(u,v,4.49,3.174)){
     lounge(c,u,v,side);return
   }else{
     const seats=key%3===0&&clear(u,v,5.48,3.53)?3:2;
     if(seats===3)W=5.48;
     if(!clear(u,v,W,3.53)){
       // A return wall or shaft can still leave room for a two-person desk.
       if(clear(u+sx*.911,v,1.867,3.53))X=u+sx*.911;
       else if(clear(u-sx*.911,v,1.867,3.53))X=u-sx*.911;
       else return;
       W=1.867
     }
     const N=W<2?1:seats;
     for(let k=0;k<N;k++)for(let s of [-1,1]){
       desk(c,X+(k-(N-1)*.5)*1.804,v+s*.433,s,key+2*k+(s>0?1:0))
     }
     const end=X+sx*(W*.5+.33);
     if(key%3!==0&&clear(end,v,.161,3.51))screen(c,end,v,3.486,accent)
   }
   // A low-pile mat delineates the work area without adding a movement step.
   c.uid=210;
   const mat=host(c,'cabinet',X,a.y+.012,v,W,.024,3.52,0x466474,false);
   box(mat,X,a.y+.012,v,W,.024,3.52,paint(c,[0x547278,0x526978,0x736959],2),4);
   box(mat,X,a.y+.027,v+1.668*side,W-.104,.009,.062,accent,4,0,0,1);
   c.uid=215;
   const q=X-sx*(W*.5+.563),k=v-side*2.413;
   if(clear(q,v,.733,.774)){
     if(key%4===0)planter(c,q,v);
     else if(key%4===1)waterCooler(c,q,v,side);
     else purifier(c,q,v,side)
   }else if(!room&&clear(X,k,.771,.681)){
     if(key%3===0)planter(c,X,k);
     else purifier(c,X,k,-side)
   }
 }
 function furnishCell(c){
   const {doc,a,x,z,n,i,j}=c;
   if(c.furnished||c.stair)return;c.furnished=true;
   if(c.failed)return;
   const {b,dx,dz}=doc;
   if(doc.store||doc.home)return Suites.decor(c,kit);
  if(doc.office&&(!doc.manual||n&&c.base)&&(!doc.wings||a.y>12.5))return officeBay(c);
   if(c.keepOpen)return;
   // Original club, shopfronts, lifts, stairs and landmark lobbies have priority.
   if(b.name==='软件园 D4'||(b.kind==='campusCourt'||b.kind==='campusTower'||b.kind==='spawn')&&n===0||
      doc.center&&n<2||doc.open&&n===0||b.kind==='arch'&&a.y<8||
      b.kind==='royal'||b.kind==='atrium'||doc.manual&&n&&!c.base||
      doc.wings&&abs(x)<18.94&&abs(z)<18.94&&a.y<12.5)return;
   const key=Math.abs((doc.id*103+i*29+j*13+n*5)|0);
   const space=dx>=6.3&&dz>=5.16;
   const side=dx<7.95||dz<7.3?(j*2<doc.nz-1?-1:1):((doc.id+j+n)%2?1:-1);
   // A return wall, walkway or neighbouring wing may belong to another
   // building. Query it once, before any of this bay's props join the grid.
   let obstacles;
   region(c.X,c.Z,3.365,o=>{
      if(!o.solid||o.interior&&o.b===b||o.type==='pave'||o.y+o.h*.5<=a.y+.08||o.y-o.h*.5>=a.y+2.11)return;
      (obstacles??=[]).push(o)
   });
   const clear=(u,v,w,d)=>{
      if(conflicts(doc,u,v,w,d,a.y,2.11))return false;
      if(obstacles){
        const [X,Z]=worldPair(b,u,v);
        for(const o of obstacles){
           const [du,dv]=o.ow?planGap(o,X,Z):[max(0,abs(o.x-X)-o.w*.5),max(0,abs(o.z-Z)-o.d*.5)];
           if(du*du+dv*dv<(w*w+d*d)*.25)return false
        }
      }
      if(n&&c.base&&a.real)for(const k of [-1,1])for(const m of [-1,1]){
         if(!covering(a.real,u+k*w*.46,v+m*d*.46,.024))return false
      }
      return true
   };
   // Leave a continuous outer aisle. Larger arrangements require one clear
   // footprint. Their centres sit off the seams of the four breakable tiles.
   const layout=(doc.id*5+i*3+j*7+n*5)%13;
   if(dx>=7&&dz>=7.16&&a.h>=2.98){
     if(layout<2){
       if(clear(x+.183,z-.187*side,3.256,3.747)){
         c.uid=140;meeting(c,x+.183,z+.314*side,side)
       }
       return
     }
     if(layout===4||layout===11){
       if(clear(x+.088,z+.171*side,4.419,3.025)){
         c.uid=150;lounge(c,x+.088,z+.108*side,side)
       }
       return
     }
   }
   let ok=0;
   for(let m of (space?[-1,1]:[0])){
      const u=x+m*.905,v=z-side*min(1.142,dz*.18);
      c.uid=100+(m+1)*5;
      if(dx>=3.9&&dz>=3.8&&clear(u,v+.422*side,1.82,1.88)){
        desk(c,u,v,side,key+m+1);ok++
      }
   }
   if(space&&(key%5||!ok)){
      const wide=dx>=8.07,sign=i*2<doc.nx-1?1:-1;
      const u=x+sign*(wide?2.382:1.484),v=z+side*(wide ? .494 : 1.051);
      c.uid=125;
      if(clear(u,v,1.292,.942)){
         const type=key%7;
         if(type<2)shelf(c,u,v,side);
         else if(type===4||type===6)waterCooler(c,u,v,side);
         else planter(c,u,v)
      }
   }
   if(!ok&&dx>=3.9&&dz>=3.8&&clear(x,z,1.88,1.922)){
      c.uid=132;desk(c,x,z-.431,1,key)
   }
 }
 function occupy(doc,n,i,j,rich){
   const {b,nx,nz,dx,dz,floors}=doc,a=floors[n];
   if(!a||!a.h||a.l>=b.active||i<0||j<0||i>=nx||j>=nz)return;
   const key=(n*nz+j)*nx+i;
   if(doc.failed.has(key)||doc.vacancies.has(key))return;
   const id=doc.id*1048576+key,old=live.get(id);
   if(old){old.age=tick;if(rich)furnishCell(old);return old}
   const [x,z]=at(doc,i,j);
   if(doc.cuts){
     const [X,Z]=worldPair(b,x,z);
     if(doc.cuts.some(c=>NewLots.overlaps(c,X,Z,(dx*abs(b.co)+dz*abs(b.si))/2,(dx*abs(b.si)+dz*abs(b.co))/2))){
       doc.vacancies.add(key);return
     }
   }
   if(!inside(doc,a,x,z)){doc.vacancies.add(key);return}
   makeSteps(doc);
   const c={doc,i,j,n,a,x,z,id,key,age:tick,keys:new Set(),objects:[],uid:0,lost:doc.removed.get(key),furnished:false};
   const s=doc.stairs.find(v=>v.i===i&&v.j===j&&n>=v.first&&n<v.end);c.stair=s;
   const [X,Z]=worldPair(b,x,z);c.X=X;c.Z=Z;
   live.set(id,c);
   const l=x-dx*.5,h=z-dz*.5,r=l+dx,f=h+dz;
   const original=covering(a.real,x,z);
   c.base=original?.o;
   const atrium=doc.wings&&!s&&abs(x)<18.94&&abs(z)<18.94&&a.y<12.5;
   if(n&&!original&&!doc.manual&&!atrium){
     if(s&&n>s.first)splitRect(l,h,r,f,x,z,s.W,s.D,(...v)=>slab(c,...v));
     else{
       const mid=dx>6.5&&dz>6.5;
       if(mid)for(let u of [l,x])for(let v of [h,z])slab(c,u,v,u+dx*.5,v+dz*.5);
       else slab(c,l,h,r,f)
     }
   }
   if(!n&&b.kind==='campusWing'&&!a.real)c.keepOpen=true;
   if(s){
     if(n>s.first)openFlight(c,s);
     if(n+1<s.end)steps(c,s,false);
     else part(c,'step',x-(s.vertical?0:2.806),a.y-.09,z+(s.vertical?2.806:0),.56,.18,3.822,0xc2c5c6,48,true,s.vertical?HPI:0);
   }
   if(s?.cab)cab(c,s);
  const U=x+(i*2<nx-1?-1:1)*dx*(doc.store||doc.home||n&&doc.office?.418:.289),
        T=z+(j*2<nz-1?-1:1)*dz*(doc.store||doc.home||n&&doc.office?.398:.293);
   if(!s?.cab&&!doc.manual&&!c.keepOpen&&!atrium&&!(n===0&&['campusTower','spawn','arch','campusTowerC'].includes(b.kind))){
     let place=true;
     if(s){if(s.vertical?abs(U-x)<2.23:abs(T-z)<2.23)place=false}
     if(place&&(!a.mask||covering(a.mask,U,T,.026))&&!conflicts(doc,U,T,1.007,1.007,a.y,a.h-.38))column(c,U,T)
   }
   if(rich)furnishCell(c);
   return c
 }

 function pages(doc,p,r,Y,impact=false){
   const {b,floors,nx,nz,w,d,dx,dz}=doc;
   if(!b.active||b.fall||p.y>b.H+Y||p.y<-Y)return;
   const [x,z]=project(b,p.x,p.z);
   if(abs(x-doc.u0)>w*.5+r||abs(z-doc.v0)>d*.5+r)return;
   const first=max(0,floor((x-doc.u0-r+w*.5)/dx)),last=min(nx-1,floor((x-doc.u0+r+w*.5)/dx)),
     start=max(0,floor((z-doc.v0-r+d*.5)/dz)),end=min(nz-1,floor((z-doc.v0+r+d*.5)/dz));
   const bottom=rank(doc,p.y-Y),lid=rank(doc,p.y+Y);
   for(let j=start;j<=end;j++)for(let i=first;i<=last;i++){
     const [u,v]=at(doc,i,j),s=(u-x)**2+(v-z)**2;
     if(s>(r+max(dx,dz)*.64)**2)continue;
     for(let n=bottom;n<=lid;n++){
       if(!impact&&(live.size>=maxCells||cost>41000)&&s>14*14)continue;
       const h=floors[n].y;
       occupy(doc,n,i,j,s<(impact?min(35,r):23)**2&&abs(p.y-h)<(impact?Y:11))
     }
   }
 }
 function visit(p,r,Y,impact=false){
    const seen=new Set();
    for(let x=floor((p.x-r)/stride);x<=floor((p.x+r)/stride);x++)
    for(let z=floor((p.z-r)/stride);z<=floor((p.z+r)/stride);z++){
      const set=byZone.get(tileKey(x,z));if(!set)continue;
      for(const d of set)if(!seen.has(d)){seen.add(d);pages(d,p,r,Y,impact)}
    }
 }
 function prime(p,r){
   if(r===0){
     // Physics can run several ticks between draws, especially on mobile.
     // A teleport or a dive must have a floor before the next frame.
     if(abs(p.x-p.floorX)+abs(p.z-p.floorZ)<1.8&&abs(p.y-p.floorY)<1.25)return;
     p.floorX=p.x;p.floorY=p.y;p.floorZ=p.z;
     if(p.y> -3)visit(p,6.1,5.2);
     return
   }
   if(p.y< -2.5-r)return;
   visit(p,min(42,r+16),min(34,r+12),true)
 }
 function prune(eye){
   const release=new Set(),bs=new Set(),keys=new Set(),pressure=cost>49000||live.size>maxCells;
   for(const [k,c] of live){
      const far=(eye.x-c.X)**2+(eye.z-c.Z)**2+.8*(eye.y-c.a.y)**2;
      if(!c.failed&&(far<(pressure?30:58)**2||tick-c.age<(pressure?2:125)))continue;
      if(c.objects.some(o=>o.falling&&!o.dead))continue;
      for(const o of c.objects){release.add(o);cost-=o.draw.length}
      for(const g of c.keys)keys.add(g);
      if(c.cab)cabs.delete(c.cab);
   bs.add(c.doc.b);live.delete(k);
   }
   const purge=list=>{
      let h=0;for(let i=0;i<list.length;i++)if(!release.has(list[i]))list[h++]=list[i];
      list.length=h
   };
   for(const b of bs)purge(b.all);
   for(const k of keys){const a=grid.get(k);if(!a)continue;purge(a);if(!a.length)grid.delete(k)}
 }
 function draw(){
   tick++;
   const p=camera.position;
   if(++sweep>=40||cost>55000){sweep=0;prune(p)}
   if(abs(p.x-lastX)+abs(p.z-lastZ)>3.8||abs(p.y-lastY)>2.09||tick%31===2){
     lastX=p.x;lastY=p.y;lastZ=p.z;visit(p,23,12);
     if(player&&!vehicle&&hypot(player.x-p.x,player.z-p.z)>5)visit(player,13,7)
   }
   camera.getWorldDirection(v);
   for(const c of live.values()){
     const dx=c.X-p.x,dz=c.Z-p.z,dy=c.a.y-p.y,dist=dx*dx+dz*dz+dy*dy;
     const moving=c.doc.b.fall||c.failed;
     if(!moving&&(dist>218*218||dx*v.x+dz*v.z+dy*v.y<-15))continue;
     const limit=dist<16*16?3:dist<33*33?2:dist<79*79?1:0;
     for(const o of c.objects){
       if(o.dead)continue;
       for(const r of o.draw){
         if(r.detail>=limit&&r.detail>0)continue;
         if(out.mesh.count>=out.cap)return;
         out.add(r.k,r.c,r.t)
       }
     }
   }
 }
 function lost(o,falling,center){
   const c=o.interior,b=o.b,doc=b?.framePlan;
   if(!doc)return;
   if(c){
     if(!c.lost){c.lost=new Set();doc.removed.set(c.key,c.lost)}
     c.lost.add(o.uid);
   }
   if(falling)return;
   if(c&&o.type==='floor'){
     // Knock out furniture whose actual feet were on this broken tile.
     for(const a of c.objects)if(furniture(a)&&!a.dead&&!a.falling&&restsOn(a,o))doc.drop.add(a);
     fresh.add(doc)
   }
   if(o.type==='floor'&&!c){
     for(const q of live.values())if(q.doc===doc&&abs(q.a.y-o.y)<.8){
       for(const a of q.objects)if(furniture(a)&&!a.dead&&!a.falling&&restsOn(a,o))doc.drop.add(a)
     }
     if(doc.drop.size)fresh.add(doc)
   }
   if(o.type!=='bearing'&&o.type!=='core')return;
   if(!b.last)Skyline.damage(b);b.last=V(o.x,o.y,o.z);
   const n=c?c.n:rank(doc,clamp(center?.y??o.y,o.y-o.h*.5+.07,o.y+o.h*.5-.07)),a=doc.floors[n],state=doc.byFloor[n];
   const f=c?1:clamp(sqrt(o.w*o.d)*1.28,1.24,2.4);
   state.weight+=f;state.x+=o.x*f;state.z+=o.z*f;
   const [x,z]=project(b,o.x,o.z);
   const i=c?c.i:clamp(floor((x-doc.u0+doc.w*.5)/doc.dx),0,doc.nx-1);
   const j=c?c.j:clamp(floor((z-doc.v0+doc.d*.5)/doc.dz),0,doc.nz-1);
   state.cut.add(i+j*doc.nx);
   const info={n,i,j,o,x:o.x,z:o.z,h:a.y,weight:f};
   doc.fresh.push(info);fresh.add(doc);
 }
 const furnitureType=type=>type==='desk'||type==='chair'||type==='cabinet';
 const furniture=o=>furnitureType(o.type);
 function restsOn(a,o){
   const x=a.x-o.x,z=a.z-o.z;
   return o.ow?abs(x*o.oc-z*o.os)<=o.ow*.5+.02&&abs(x*o.os+z*o.oc)<=o.od*.5+.02:
     abs(x)<o.w*.5+.08&&abs(z)<o.d*.5+.08
 }
 // One missing column peels a bay. On adjacent losses the remaining support
 // polygon becomes eccentric. A complete section then rotates toward the loss.
 function check(b,p,secondary){
   const d=b.framePlan;if(!d)return null;
   let result=null;
   for(const f of d.fresh){
     const a=d.floors[f.n],q=d.byFloor[f.n];
     const count=d.manual?max(3,q.native):max(2,min(d.nx*d.nz,q.native+round(d.nx*d.nz*.92)));
     const L=clamp(f.o.l,0,b.active-1);
     const xx=q.x/q.weight,zz=q.z/q.weight;
     const lever=clamp(hypot((xx-b.x)/max(6,b.w),(zz-b.z)/max(6,b.d))*2,.08,1);
     const lostArea=b.counts[L]?clamp(1-b.left[L]/b.counts[L]):0;
     const weight=q.weight*(.93+.24*lever)+min(2.2,(b.hit[L]||0)*1.17+lostArea*4);
     const threshold=d.center?22:clamp(count*.33,1.5,d.manual?7.3:7.7);
     if((weight>=threshold||q.cut.size>=count*.475)&&!secondary&&
        (!result||result.l>L))result={l:L,x:xx,z:zz,base:max(0,a.y),torn:q.cut.size}
   }
   if(result){
     // Support evidence stays on its own level. Do not sever intact lower floors.
     d.fresh.length=0;d.drop.clear();fresh.delete(d);
     return result
   }
   for(let l=0;l<b.active;l++){
     if(!b.counts[l])continue;
     const remain=b.left[l]/b.counts[l],shock=b.hit[l]||0;
     const native=d.fresh.filter(f=>f.o.l===l);
     const fractured=native.length>0||d.byFloor.some((q,n)=>q.weight&&d.floors[n].l===l);
     if(remain>.649&&shock<.881)continue;
     if(!fractured&&remain>.379&&(remain>.74||shock<1.87)&&!secondary)continue;
     if(fractured&&remain>.8&&shock<1.03&&!secondary)continue;
     d.fresh.length=0;d.drop.clear();fresh.delete(d);
     return {l,x:p.x,z:p.z,base:l*b.step}
   }
   return false
 }
 // Small failures use independent gravity events. They never lower b.active
 // or award a whole-building collapse. The lower storeys remain traversable.
 function release(doc){
   const b=doc.b;
   fresh.delete(doc);
   if(b.fall||!b.active){doc.drop.clear();doc.fresh.length=0;return}
   const grouped=new Map(),used=new Set();
   for(const f of doc.fresh){
     if(used.has(f.i+f.j*doc.nx)||used.size>=9)continue;
     used.add(f.i+f.j*doc.nx);
     const n=f.n,y=f.h,k=doc.floors[n].h;
     const peak=min(doc.floors.length-2,n+(f.weight>=1.2?3:2));
     const top=doc.floors[peak].y+doc.floors[peak].h-.1;
     const radius=clamp(min(doc.dx,doc.dz)*.63,3.4,6.3);
     const pile=grouped.get(n)||{from:y,x:f.x,z:f.z,pieces:new Set(),index:n};
     grouped.set(n,pile);
     for(let m=n+1;m<=peak;m++){
        const c=occupy(doc,m,f.i,f.j,true);
        if(!c||c.failed)continue;
        c.failed=true;doc.failed.add(c.key);
        for(const t of c.objects)if(!t.dead&&!t.falling)pile.pieces.add(t)
     }
     for(const o of b.all){
       if(o.dead||o.falling||o.interior||o.type==='core'||o.y<y+k*.59||o.y>top+.32)continue;
       if((o.x-f.x)**2+(o.z-f.z)**2>radius**2||max(o.w,o.d)>17.1)continue;
       if(['floor','trim','wallInner','bench','step'].includes(o.type))pile.pieces.add(o)
     }
   }
   doc.fresh.length=0;
   for(const obj of doc.drop){
     const n=obj.interior.n,a=doc.floors[max(0,n-1)],pile=grouped.get(n-1)||{from:a.y,x:obj.x,z:obj.z,pieces:new Set(),index:max(0,n-1)};
     pile.pieces.add(obj);grouped.set(n-1,pile)
   }
   doc.drop.clear();
   for(const g of grouped.values()){
     const list=[...g.pieces].filter(o=>!o.dead&&!o.falling);if(!list.length)continue;
     const p=V(g.x,g.from,g.z),dir=V(g.x-b.x,0,g.z-b.z).normalize();
     const mode={b,l:doc.floors[g.index].l,pivot:p,v:dir,axis:V(dir.z,0,-dir.x),t:0,speed:1,
        local:true,secondary:true,base:g.from,list,landed:false};
     for(const o of list){o.falling=true;o.init=V(o.x,o.y,o.z)}
     buckle(mode,p);mode.duration=3.2;
     cascades.push(mode);
     if(list.length>3&&camera.position.distanceTo(p)<95){
        if(sim-doc.lastHit>.51){
          sfx('crash',.54);doc.lastHit=sim;shaking=max(shaking,.077);
          if(guard)floatLabel({x:p.x,y:p.y+2.35,z:p.z},'承重柱断裂  ·  楼板塌落','#ffd393',1.12,true)
        }
        smoke(p.x,p.y+2,p.z,0,2.4,0,4.75,1.18,0xc8bdac,.35)
     }
   }
 }
 function flush(b){
   if(b){if(fresh.has(b.framePlan))release(b.framePlan);return}
   if(fresh.size)for(const d of fresh)release(d)
 }
 function onFall(b,cut){
   const doc=b.framePlan;if(!doc)return;
   // Always show the section at the breach, even from a distant aircraft.
   // Complete small towers; on big complexes page the exposed wings first.
   const {nx,nz,floors}=doc;
   const [x,z]=project(b,cut.x,cut.z);
   const area=nx*nz*max(1,floors.length-rank(doc,cut.base));
   const maxR=area<700?Infinity:doc.center?26:34;
   for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
     const [u,w]=at(doc,i,j);if((u-x)**2+(w-z)**2>maxR*maxR)continue;
     for(let n=rank(doc,cut.base);n<floors.length-1;n++){
       if(cost>47000||live.size>maxCells)return;
       occupy(doc,n,i,j,abs(floors[n].y-cut.base)<13&&hypot(x-u,w-z)<23)
     }
   }
 }
 function stats(){
   const kinds={},liveTypes={};
   for(const d of plans)kinds[d.b.kind]=(kinds[d.b.kind]||0)+1;
   for(const c of live.values())for(const a of c.objects)if(!a.dead)liveTypes[a.type]=(liveTypes[a.type]||0)+1;
   return {buildings:plans.length,levels:plans.reduce((n,d)=>n+d.floors.length-1,0),kinds,
      resident:live.size,liveTypes,cost,drawn:out.mesh.count}
 }
 return {reset,draw,prime,lost,check,flush,onFall,stats,cabs,stops,resolveStop}
})();

