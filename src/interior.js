// Interior decks are independent of the coarse facade bands used at skyline scale.
// A plan persists for every occupiable building. Only nearby bays use collision
// cells and render instances. A broken member stays broken after a page leaves.
const Interior=(()=>{
 const kinds=new Set(('house block outer suburb profile royal campusCourt campusWing campusTower campusTowerC spawn parkRing expoGarden expoHotel expoPark expoTea expo northBlock parkGX compound splitArc gallery diamond twin arch sctv mall pod atrium amphi').split(' '));
 const freeform=new Set(['campusCourt','campusWing','profile','diamond','compound','twin','splitArc','arch','sctv','expoGarden','northBlock','royal']);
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
     if(o.type==='wall'||o.type==='trim'||o.type==='wallInner'||o.type==='core')fitSolid(o);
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
   const base=roofs.find(q=>abs(q.height)<.38);
   const storyH=manual?b.step:b.kind==='expoGarden'?b.step/4:clamp(b.H/(b.storeys||round(b.H/(b.kind==='suburb'?3.45:4.06))),3.14,4.68);
   let top=center?98.8:manual?b.step*b.levels:b.H;
   if(!center&&!manual&&roofs.length&&highest>5&&highest<b.H-3.5)top=max(highest,min(top,roofs.at(-1).height));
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
   const doc={b,id,u0,v0,wings,w,d,nx,nz,dx,dz,r,center,manual,open,floors,stairs:[],original,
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
   plans.length=0;byZone.clear();live.clear();fresh.clear();tick=0;cost=0;sweep=0;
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
      if(!o.solid||o.interior||o.type==='pave'||o.type==='floor'||o.deck||
         o.y+o.h*.5<=level.y+.14||o.y-o.h*.5>=level.y+level.h+1.73)return;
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
       const first=doc.wings?rank(doc,16.75):0;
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
     if(merit>1)doc.stairs.push(best)
   }
 }
 // Instanced geometry is drawn only for resident bays. Destruction uses the same
 // collision grid, transformations, and debris solver as a hand-built landmark.
 function host(c,kind,x,y,z,w,h,d,tint,solid=true,rot=0){
   const b=c.doc.b,A=b.rot+rot,C=cos(A),S=sin(A),[X,Z]=worldPair(b,x,z);
   const id=c.uid++,gone=c.lost?.has(id);
   if(gone)return null;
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
   const t=part(c,'floor',x,y-.129,z,w+.005,.258,d+.005,paint(c,[0xb9bfbe,0xb2b5b1,0xadb6bc],2),48);
   if(!t)return;
   const edge=0x747e82;
   box(t,x,y-.304,z+d*.5-.18,w,.145,.28,edge,48);
   if(d>2.9)box(t,x+w*.5-.16,y-.317,z,.3,.162,d,0x818a8f,48);
   if(w>3.5&&d>3.5){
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
     if(t.o.dead||t.o.falling||abs(sin(t.a*2))>.013||t.o.draw[0].B!==stat)continue;
      // A second paint layer or a ceiling panel can be trimmed with its slab.
      if(t.o.draw.length>1&&!t.o.draw.slice(1).every(q=>{
         const m=q.m.elements;
         return abs(m[1])+abs(m[9])<.01&&abs(m[5])<.24&&abs(m[13]-t.o.y)<.4
      }))continue;
     const w=abs(t.c)>.7?t.w:t.d,d=abs(t.c)>.7?t.d:t.w;
     const x0=t.x-w*.5,z0=t.z-d*.5,x1=x0+w,z1=z0+d;
     const pool=[];
     if(!splitRect(x0,z0,x1,z1,s.x,s.z,s.W,s.D,(l,h,r,f)=>{
       if(r-l>.05&&f-h>.05)pool.push([l,h,r,f])
     }))continue;
     const o=t.o;setHidden(o);
     for(const [l,h,r,f] of pool){
       const [u,v]=worldPair(b,(l+r)*.5,(h+f)*.5);
       const p=piece(b,'floor',u,o.y,v,r-l,o.h,f-h,o.color,o.draw[0].t,o.l,b.rot);
       p.oc=b.co;p.os=b.si;p.ow=r-l;p.od=f-h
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
 function desk(c,x,z,side,style){
   const y=c.a.y,wood=paint(c,[0xe3d1ac,0xd0a273,0xe8dac0,0xc9d6d3],style);
   const dark=0x24343c,metal=0x4e5966,mint=paint(c,[0x58c6d6,0xf1b347,0xa6c768,0x789fde],style);
   const o=host(c,'desk',x,y+.634,z,1.78,1.268,.814,wood);
   box(o,x,y+.76,z,1.79,.099,.847,wood,51);
   box(o,x-.647,y+.364,z,.375,.711,.695,0x8b989e,5);
   box(o,x+.756,y+.352,z,.079,.706,.712,metal,5);
   box(o,x+.086,y+1.188,z-.152*side,.911,.536,.101,dark,5);
   box(o,x+.085,y+.925,z-.154*side,.127,.253,.093,metal,5,0,0,1);
   box(o,x+.085,y+1.19,z-.098*side,.824,.439,.014,style%4===1?0x334d66:0x162d4e,4);
   for(let i=0;i<3;i++)box(o,x-.11+.057*i,y+1.298-i*.082,z-.087*side,.248+i*.092,.038,.009,i===1?0xe0fcff:mint,7,0,0,1);
   box(o,x+.059,y+.833,z+.195*side,.551,.056,.213,metal,4,0,0,1);
   box(o,x+.56,y+.844,z+.196*side,.116,.069,.157,metal,5,0,0,1);
   box(o,x-.618,y+.921,z+.143*side,.161,.223,.156,style%3?mint:0xf2f1d8,4,0,0,1);
   const X=x+.076,Z=z+.958*side;
   const chair=host(c,'chair',X,y+.56,Z,.638,1.118,.66,dark);
   box(chair,X,y+.489,Z,.666,.141,.599,0x253445,4);
   box(chair,X,y+.827,Z+.252*side,.644,.632,.121,0x324a54,4);
   box(chair,X,y+.257,Z,.125,.448,.118,0x72858a,5);
   box(chair,X,y+.093,Z,.652,.102,.143,metal,5,0,0,1);
   box(chair,X,y+.093,Z,.144,.104,.631,metal,5,0,0,1);
   box(chair,X,y+1.058,Z+.252*side,.655,.077,.136,mint,4,0,0,1);
 }
 function shelf(c,x,z){
   const y=c.a.y;
   const q=part(c,'cabinet',x,y+.862,z,1.176,1.723,.466,0x788b91,5);
   for(let k of [-1,1]){
     box(q,x+.289*k,y+.86,z+.244,.55,1.635,.037,0xdadfdb,4);
     box(q,x+.11*k,y+.84,z+.282,.048,.311,.049,0x4b6571,5,0,0,1);
     box(q,x+.29*k,y+1.486,z+.274,.22,.064,.017,0x32727c,4,0,0,1)
   }
   box(q,x,y+1.786,z,1.218,.13,.505,0xa5adad,5)
 }
 function furnishCell(c){
   const {doc,a,x,z,n,i,j}=c;
   if(c.furnished||c.stair||c.keepOpen)return;c.furnished=true;
   if(c.failed)return;
   const {b,dx,dz}=doc;
   // Original club, shopfronts, lifts, stairs and landmark lobbies have priority.
   if((b.kind==='campusCourt'||b.kind==='campusTower'||b.kind==='spawn')&&n===0||
      doc.center&&n<2||doc.open&&n===0||b.kind==='arch'&&a.y<8||
      b.kind==='royal'||b.kind==='atrium')return;
   const key=Math.abs((doc.id*103+i*29+j*13+n*5)|0);
   const space=dx>=6.3&&dz>=5.16;
   const clear=(u,v,w,d)=>!conflicts(doc,u,v,w,d,a.y,2.11);
   const width=min(1.26,dx*.185);
   const side=(key%2?1:-1);
   c.uid=100;
   let ok=0;
   for(let m of (space?[-1,1]:[0])){
      const u=x+m*width,v=z-side*min(1.497,dz*.166);
      c.uid=100+(m+1)*5;
      if(dx>=3.9&&dz>=3.8&&clear(u,v+.4*side,2.04,2.11)){
        desk(c,u,v,side,key+(m+1));ok++
      }
   }
   if(space&&(key%3!==0||!ok)){
      const u=x+dx*.249,v=z+side*dz*.325;
      c.uid=125;
      if(clear(u,v,1.42,.796))shelf(c,u,v)
   }
   if(!ok&&clear(x,z,1.59,2.021)){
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
   if(!inside(doc,a,x,z)){doc.vacancies.add(key);return}
   makeSteps(doc);
   const c={doc,i,j,n,a,x,z,id,key,age:tick,keys:new Set(),objects:[],uid:0,lost:doc.removed.get(key),furnished:false};
   const s=doc.stairs.find(v=>v.i===i&&v.j===j&&n>=v.first&&n<v.end);c.stair=s;
   const [X,Z]=worldPair(b,x,z);c.X=X;c.Z=Z;
   live.set(id,c);
   const l=x-dx*.5,h=z-dz*.5,r=l+dx,f=h+dz;
   const original=covering(a.real,x,z);
   c.base=original?.o;
   const atrium=doc.wings&&abs(x)<18.94&&abs(z)<18.94&&a.y<12.5;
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
   const U=x+(i*2<nx-1?-1:1)*dx*.289,T=z+(j*2<nz-1?-1:1)*dz*.293;
   if(!doc.manual&&!c.keepOpen&&!atrium&&!(n===0&&['campusTower','spawn','arch','campusTowerC'].includes(b.kind))){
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
     const limit=dist<33*33?2:dist<79*79?1:0;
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
 return {reset,draw,prime,lost,check,flush,onFall,stats}
})();

