// 西岭。2m × 1m × 2m cells, 30m patches. Intact columns only need a height.
// Removed intervals expose new sides, roofs and floors without allocating a dense 3D array.
const Peak=(()=>{
 const offX=west+360,offZ=gz(42,1247)+24+191.2;
 const minX=worldLeft,minZ=north,maxX=east,maxZ=coast,floorY=-14,unit=2,NX=(maxX-minX)/unit,NZ=(maxZ-minZ)/unit;
 const seam=west,mx=(seam-minX)/unit,N=NX*NZ,sz=15,nx=ceil(NX/sz),nz=ceil(NZ/sz),sector=unit*sz,span=nx*nz;
 const x0=i=>minX+i*unit,z0=j=>minZ+j*unit,ix=x=>floor((x-minX)/unit),iz=z=>floor((z-minZ)/unit);
 const inWorld=(x,z)=>x>=minX&&x<maxX&&z>=minZ&&z<maxZ;
 const idx=(i,j)=>i<0||i>=NX||j<0||j>=NZ?-1:i+j*NX;
 const chunkID=(i,j)=>floor(i/sz)+floor(j/sz)*nx;
 const shores=new Uint8Array(span),top=new Float32Array(N),cap=new Uint8Array(N),bandMap=new Uint8Array(N),ramp=[],cuts=new Map(),supports=new Map();
 const road=[],entryPose={x:offX-372,y:0,z:offZ-191.2,a:-PI/2},summit={x:offX-540,y:76,z:offZ-351,a:1.14},start={x:offX-379,z:offZ-180,y:0,a:-PI/2};
 const ROAD=1,LOT=2,ROOF=3,LOW=4,FLOOR=5,EARTH=6,GRAVEL=7,CROWN=8,BAY=9;
 const lookouts=[{name:'锦城弯',index:186},{name:'雪松坪',index:298}];
 function prepareStops(){
   for(const b of lookouts){
     const i=b.index,r=road[i],a=road[i-1],c=road[i+1],dx=c[0]-a[0],dz=c[1]-a[1],l=hypot(dx,dz);
     b.u=r[0];b.v=r[1];b.tx=dx/l;b.tz=dz/l;b.nx=-b.tz;b.nz=b.tx;
     b.y=round(r[2]*4)*.25;b.yaw=atan2(-b.tz,b.tx);b.a=atan2(b.nx,-b.nz);
     b.x=b.u+b.nx*17.83;b.z=b.v+b.nz*17.83;b.p=i===186?-.071:.264;
     if(i===298)b.a=-.214
   }
 }
 function bayAt(x,z){
   for(const b of lookouts){
     if(abs(x-b.x)>19||abs(z-b.z)>19)continue;
     const a=x-b.u,c=z-b.v,u=a*b.tx+c*b.tz,v=a*b.nx+c*b.nz;
     if(v>3.31&&v<21.32&&abs(u)<9.61-max(0,v-17.9)*.567)return b
   }
   return null
 }
 function vistaGap(x,z,h){
   const forward=x-offX+522;
   if(forward>=0&&forward<34&&h>66&&abs(z-offZ+346+.235*forward)<7+1.22*forward)return true;
   for(const b of lookouts){
     const u=(x-b.u)*b.tx+(z-b.v)*b.tz,v=(x-b.u)*b.nx+(z-b.v)*b.nz;
     if(v>6&&v<24&&abs(u)<12.51||v>=19&&v<46&&abs(u)<min(23,6+.677*(v-19))&&h>b.y-8)return true;
     if(b.index===298){
       const side=(x-b.x)*cos(b.a)+(z-b.z)*sin(b.a);
       const reach=(x-b.x)*sin(b.a)-(z-b.z)*cos(b.a);
       if(reach>0&&reach<105&&abs(side)<min(30,4+reach*.438)&&h+7>b.y+.124*reach)return true
     }
   }
   return false
 }

 let offsets,distances,length=0,initial=false,removed=0,highest=0,stock=0,generations=0,props=0;
 const sstep=(a,b,x)=>{const q=clamp((x-a)/(b-a));return q*q*(3-2*q)};
 function hsh(x,z){
  let r=Math.imul(x|0,0x1f862b23)^Math.imul(z|0,0x521f1abd);
  r=Math.imul(r^(r>>>16),0x7feb352d);r=Math.imul(r^(r>>>15),0x846ca68b);
  return ((r^(r>>>16))>>>0)/4294967296
 }
 function hill(x,z,s){
  const u=x/s,v=z/s,i=floor(u),j=floor(v),p=sstep(0,1,u-i),q=sstep(0,1,v-j);
  return mix(mix(hsh(i,j),hsh(i+1,j),p),mix(hsh(i,j+1),hsh(i+1,j+1),p),q)-.5
 }
 function terrain(x,z){
  x-=offX;z-=offZ;
   const d=-360-x,k=sstep(10,102,d)*sstep(0,96,80-z)*sstep(-584,-528,z);
  const bump=(a,b,w,h)=>exp(-(((x-a)/w)**2+((z-b)/h)**2));
  // Only the summit belt needs these eight Gaussian peaks and four octaves.
  let y=0;
  if(k>0){
    const high=12+81*bump(-613,-421,84,79)+58*bump(-510,-484,54,68)
      +50*bump(-584,-332,84,75)+69*bump(-622,-152,73,97)+49*bump(-513,-66,56,72)
      +30*bump(-455,-351,42,44)+18*bump(-473,-232,65,65)+33*bump(-529,-245,43,72);
    y=k*(high+hill(x,z,66)*22+hill(x,z,27)*12+hill(x,z,11)*5+hill(x,z,5)*1.55);
  }
  if(z>60)y+=.8*sstep(60,79,z)*(1-sstep(107,137,z));
  if(z>80&&z<259){
    const roll=sstep(12,84,d)*sstep(80,133,z)*(1-sstep(211,258,z));
    const groves=3.68+16*bump(-519,148,60,51)+24*bump(-615,189,66,49)+11*bump(-454,202,42,34)
      +hill(x,z,38)*7.5+hill(x,z,15)*2.5+hill(x,z,6);
    y+=roll*max(.76,groves)
  }
  const border=sstep(0,212,maxZ-offZ-z)*(.55+.45*sstep(0,137,z+offZ-minZ));
  // A folded spur runs north behind the two overlooks. The approach is
  // sheltered by a saddle, and the high ridge is broken up by deep gullies.
  const lo=hill(x+221,z-93,173),mid=hill(x-67,z+66,87),seam=hill(x+764,z+48,38);
  const zz=z+87*lo+27*mid+11*seam;
  const tooth=1-abs(2*hill(x+233,zz*.92,112));
  const fold=1-abs(2*hill(.78*x+zz*.43+17*lo,zz*.81-x*.32,48));
  const shoulder=21+22*lo+18*mid+16*seam;
  const base=sstep(18,281,d)*(shoulder+12*tooth+7*fold);
  const notch=.51+.49*sstep(45,427,abs(zz+253));
  const spine=403+38*sin(zz*.0098)+24*cos(zz*.014)+68*lo;
  const face=1-sstep(0,166,abs(d-spine)+(d>spine?31:7)*abs(mid));
  const ridge=notch*(87+56*sin(zz*.0077+.1)+41*cos(zz*.0153)+21*mid+27*lo);
  const highland=sstep(87,397,d)*(38+24*tooth+18*fold+32*seam+11*hill(x,z,16));
  const tower=124-1.03*abs(d-253+.171*(z+419))-1.42*abs(z+419+22*seam);
  const stair=142-.75*abs(d-345-.21*(z+313))-1.16*abs(z+313-12*mid);
  const pyramid=168-1.06*abs(d-416+.27*(z+135))-1.33*abs(z+131+28*mid);
  const highRib=sstep(276,394,d);
  const flare=hill(x+.19*zz,z-.107*x,23);
  const boulder=153-.97*abs(d-399+.449*(z+96))-1.203*abs(z+99+14*seam);
  const spur=151-.858*abs(d-447-.304*(z+191))-1.041*abs(z+193+13*mid);
  const peaks=max(tower,stair,pyramid,boulder,spur)+8*fold+9*seam+highRib*(15*flare+11*(fold-.45));
  const back=highland+face*max(14,ridge*.83)+highRib*(10*flare+6*(fold-.5));
  const variation=4.5*hill(x,zz,12)+2.3*hill(x,z,5);
  const apron=max(base,back,peaks)*sstep(14,90,d);
  return clamp(max(y,border*(apron+variation*sstep(25,146,d))),0,back>195?min(222,195+.414*(back-195)):222)
 }
 function layout(){
  // S-bends are separated vertically and horizontally. The last 21m form a level arrival.
  const axis=[[-360,-191.2],[-386,-191.2],[-405,-189],[-425,-178],[-449,-150],[-476,-134],[-504,-136],[-521,-157],
   [-513,-186],[-488,-207],[-451,-228],[-428,-252],[-428,-280],[-452,-299],[-488,-302],[-519,-288],[-550,-263],
   [-580,-251],[-607,-269],[-608,-302],[-590,-328],[-564,-346],[-540,-351]].map(([x,z])=>[offX+x,offZ+z]);
  const walk=[],samples=[];
  let near={x:axis[0][0],z:axis[0][1],s:0};
  walk.push(near);
  for(let m=1;m<axis.length;m++){
   let A=axis[max(0,m-2)],B=axis[m-1],C=axis[m],D=axis[min(axis.length-1,m+1)];
   const it=ceil(hypot(C[0]-B[0],C[1]-B[1])*1.34);
   for(let j=1;j<=it;j++){
    const u=j/it,u2=u*u,u3=u*u2;
    const at=k=>.5*(2*B[k]+(C[k]-A[k])*u+(2*A[k]-5*B[k]+4*C[k]-D[k])*u2+(3*B[k]-A[k]-3*C[k]+D[k])*u3);
    let x=at(0),z=at(1),s=near.s+hypot(x-near.x,z-near.z);
    walk.push(near={x,z,s})
   }
  }
  length=near.s;
  const runs=ceil(length/1.85);
  let m=1;
  for(let j=0;j<=runs;j++){
    const s=length*j/runs;
    while(m<walk.length-1&&walk[m].s<s)m++;
    const a=walk[m-1],b=walk[m],u=clamp((s-a.s)/(b.s-a.s||1)),x=mix(a.x,b.x,u),z=mix(a.z,b.z,u);
    samples.push({x,z,s});road.push([x,z,grade(s)])
  }
  return samples
 }
 function grade(s){
  const ease=27,flat=36,finish=25,L=length-flat-finish;
  s=clamp(s-flat,0,L);
  const v=(s<ease?.5*s*s/ease:s>L-ease?L-ease-.5*(L-s)*(L-s)/ease:s-ease*.5)/(L-ease);
  return summit.y*(v+sin(v*TAU*2)*.0075)
 }
 function establish(){
  if(initial)return;
  const nodes=layout(),row=mx+1,nv=(NZ+1)*row;
  prepareStops();
  const radius=46,dr=new Float32Array(nv).fill(1e5),off=new Float32Array(nv),arc=new Float32Array(nv),yy=new Float32Array(nv);
  for(let k=1;k<nodes.length;k++){
    const A=nodes[k-1],B=nodes[k],dx=B.x-A.x,dz=B.z-A.z,inv=1/(dx*dx+dz*dz);
    const l=max(0,ix(min(A.x,B.x)-radius)),r=min(mx,ix(max(A.x,B.x)+radius));
    for(let j=max(0,iz(min(A.z,B.z)-radius)),e=min(NZ,iz(max(A.z,B.z)+radius));j<=e;j++){
      for(let i=l;i<=r;i++){
        const id=i+row*j,x=x0(i)-A.x,z=z0(j)-A.z,p=clamp((x*dx+z*dz)*inv),dist=(x-p*dx)**2+(z-p*dz)**2;
        if(dist<dr[id]){
          dr[id]=dist;off[id]=(z*dx-x*dz<0?-1:1)*sqrt(dist);arc[id]=A.s+(B.s-A.s)*p
        }
      }
    }
  }
  for(let j=0;j<=NZ;j++)for(let i=0;i<=mx;i++)yy[i+j*row]=grade(arc[i+j*row]);
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){
    const k=i+j*NX,x=x0(i)+1,z=z0(j)+1;
    let h=-1.11,kind=EARTH,minimum=h;
    if(i>=mx&&typeof riverBed==='function'){
      h=minimum=riverBed(x,z);
      if(h< -1.3){kind=10;shores[chunkID(i,j)]=1}
      if(EastCourt.inside(x,z)){h=minimum=-4.676;kind=EARTH;shores[chunkID(i,j)]=1}
    }
    if(i<mx){
      const id=i+j*row,near=sqrt(min(dr[id],dr[id+row],dr[id+row+1],dr[id+1]));
      const rs=hypot(x-summit.x,z-summit.z),lot=max(abs(x-start.x)-16,abs(z-start.z)-11);
      const base=terrain(x,z);
      let rough=base;
      if(near<42){
        const bench=grade((arc[id]+arc[id+row]+arc[id+row+1]+arc[id+1])*.25);
        rough=mix(bench,clamp(base,bench-max(2,near-6)*1.4,bench+max(3,near-6)*1.8),sstep(7,36,near))
      }
      if(rs<50)rough=mix(summit.y,rough,sstep(23,50,rs));
      if(lot<25)rough*=sstep(0,25,lot);
      h=minimum=round(clamp(rough,0,222));kind=0;
      if(near<=7.65){
        const v=[id,id+row,id+row+1,id+1],y=v.map(q=>yy[q]),s=v.map(q=>arc[q]),d=v.map(q=>off[q]);
        h=(y[0]+y[1]+y[2]+y[3])*.25;minimum=min(...y);
        ramp[k]={y,s,d};kind=ROAD
      }
      if(kind===0||kind===ROAD&&near>=1.51){
        const b=bayAt(x,z);
        if(b){
          const v=[id,id+row,id+row+1,id+1],y=v.map(q=>mix(yy[q],b.y,sstep(10.5,18.1,abs(off[q]))));
          const s=[],d=[];
          for(let q=0;q<4;q++){
            const a=x0(i)+(q>1?2:0)-b.u,c=z0(j)+(q===1||q===2?2:0)-b.v;
            s.push(a*b.tx+c*b.tz);d.push(a*b.nx+c*b.nz)
          }
          h=(y[0]+y[1]+y[2]+y[3])*.25;minimum=min(...y);ramp[k]={y,s,d};kind=BAY
        }
      }
      if(rs<22){h=minimum=summit.y;kind=CROWN;ramp[k]=undefined}
      if(lot<=0&&z>offZ-186){h=minimum=0;kind=LOT;ramp[k]=undefined}
      if(z>maxZ-5&&kind===0)kind=GRAVEL;
      if(near>8&&i>=mx-4)h=minimum=0;
    }
    top[k]=h;cap[k]=floor(minimum-floorY-.49)+1;bandMap[k]=kind;
    stock+=cap[k];highest=max(highest,h)
  }
  offsets=off;distances=arc;initial=true
 }
 // Corners are ordered NW, SW, SE, NE. Sampling and rendering use the same NW-SE split.
 function interp(y,u,v){return u<v?y[0]+(y[1]-y[0])*v+(y[2]-y[1])*u:y[0]+(y[3]-y[0])*u+(y[2]-y[3])*v}
 function capY(k,x,z){
  const r=ramp[k];
  return !r?top[k]:interp(r.y,(x-x0(k%NX))*.5,(z-z0(floor(k/NX)))*.5)
 }
 function ground(x,z,y=1e4){
  if(!inWorld(x,z))return floorY;
  const k=ix(x)+iz(z)*NX,run=cuts.get(k);
  if(!run){
    const h=capY(k,x,z);
    return h<=y+1e-4?h:floorY
  }
  for(let q=run.length-1;q>=0;q-=2){
   const h=run[q]===cap[k]?capY(k,x,z):floorY+run[q];
   if(h<=y+1e-4)return h
  }
  return floorY
 }
 function occupied(x,y,z){
   if(y>=-4.19&&y<0&&D4Access.inside(x,z))return false;
  if(!inWorld(x,z))return false;
  if(y<floorY)return true;
  const k=ix(x)+iz(z)*NX;
  if(y>=capY(k,x,z)-1e-5)return false;
  const run=cuts.get(k);
  if(!run)return true;
  for(let q=0;q<run.length;q+=2){
    if(y<floorY+run[q])break;
    if(run[q+1]===cap[k]||y<floorY+run[q+1])return true
  }
  return false
 }
 function roadAt(x,z){
  if(!inWorld(x,z)||x>=seam)return false;
  const k=ix(x)+iz(z)*NX,r=ramp[k],run=cuts.get(k);
  if(run&&run[run.length-1]!==cap[k])return false;
  return bandMap[k]===BAY||bandMap[k]===CROWN||bandMap[k]===LOT||!!r&&abs(interp(r.d,(x-x0(k%NX))/2,(z-z0(floor(k/NX)))/2))<5.41
 }


 function hitKind(k,x,y,z){
  if(y<=floorY+.003)return ['bedrock',0x454557];
  const depth=capY(k,x,z)-y;
  if(depth<=.61&&roadAt(x,z))return ['road',0x64656d];
  if(depth<=.65&&x<seam&&y>=78)return ['rock',0xe0edf8];
  if(depth<=.5&&x<seam&&y<78)return ['grass',0x76954c];
  if(depth<2.71)return ['soil',0x976f53];
  return ['rock',0x78838a]
 }
 function ray(o,v,limit=150){
  const dx=v.x,dy=v.y,dz=v.z,ox=o.x,oy=o.y,oz=o.z;
  if(!initial||limit<=.045||!(dx||dy||dz))return null;
  if(!isFinite(limit))limit=2200;
  const ymin=min(oy,oy+dy*limit);
  if(ymin>highest+.01||ymin>-.99&&min(ox,ox+dx*limit)>=seam)return null;
  const sx=Math.sign(dx),szr=Math.sign(dz),rx=dx?1/dx:0,rz=dz?1/dz:0;
  let lo=0,hi=limit,nx=0,nz=0;
  if(dx){
   const a=((sx>0?minX:maxX)-ox)*rx,b=((sx>0?maxX:minX)-ox)*rx;
   if(a>lo){lo=a;nx=-sx}hi=min(hi,b)
  }else if(ox<minX||ox>=maxX)return null;
  if(dz){
   const a=((szr>0?minZ:maxZ)-oz)*rz,b=((szr>0?maxZ:minZ)-oz)*rz;
   if(a>lo){lo=a;nx=0;nz=-szr}hi=min(hi,b)
  }else if(oz<minZ||oz>=maxZ)return null;
  if(hi<lo)return null;
  let i=clamp(ix(ox+dx*(lo+1e-7)),0,NX-1),j=clamp(iz(oz+dz*(lo+1e-7)),0,NZ-1);
  let tx=dx?(x0(i+(sx>0?1:0))-ox)*rx:Infinity,tz=dz?(z0(j+(szr>0?1:0))-oz)*rz:Infinity;
  while(lo<=hi&&i>=0&&i<NX&&j>=0&&j<NZ){
   const k=i+NX*j,end=min(hi,tx,tz),y0=oy+lo*dy,y1=oy+end*dy;
   if(min(y0,y1)<=top[k]+(ramp[k]?.66:0)+.0001&&end>lo+1e-9){
    const run=cuts.get(k),rs=ramp[k],nr=run?run.length:2;
    let d=Infinity,kind=-1;
    if(y0>floorY&&y1<=floorY&&dy<0&&run&&run[0]!==0){d=(floorY-oy)/dy;kind=1}
    for(let q=0;q<nr;q+=2){
     const yb=floorY+(run?run[q]:0),up=(run?run[q+1]:cap[k]);
     if(max(y0,y1)<yb-.00001)continue;
     const natural=up===cap[k],yt=natural?top[k]:floorY+up;
     if(y0<yb){
       if(dy>0){let b=(yb-oy)/dy;if(b<d&&b<=end+1e-7){d=b;kind=-1}}
       continue
     }
     if(!natural||!rs){
       if(y0<yt-1e-6){
         if(lo>.045&&!occupied(ox+dx*(lo-1e-5),y0-dy*1e-5,oz+dz*(lo-1e-5))){d=lo;kind=0;break}
         continue
       }
       if(dy<0&&y1<=yt){const a=max(lo,(yt-oy)/dy);if(a<d){d=a;kind=1}}
       continue
     }
     const y=rs.y,ax=(ox-x0(i))*.5,az=(oz-z0(j))*.5;
     const diagonal=dx!==dz?2*(az-ax)/(dx-dz):Infinity;
     let t=lo;
     for(let s=0;s<2;s++){
       const stop=diagonal>t&&diagonal<end?diagonal:end;
       const f=oy+t*dy-interp(y,ax+t*.5*dx,az+t*.5*dz);
       if(f<-.00001){
         if(t===lo&&lo>.045&&!occupied(ox+dx*(lo-1e-5),y0-dy*1e-5,oz+dz*(lo-1e-5))){d=lo;kind=0}
         break
       }
       const g=oy+stop*dy-interp(y,ax+stop*.5*dx,az+stop*.5*dz);
       if(g<=1e-7&&g<f){let a=t+max(0,f)*(stop-t)/(f-g);if(a<d){d=a;kind=2}break}
       if(stop===end)break;t=stop
     }
    }
    if(d>.045&&d<=hi+1e-7&&isFinite(d)&&!(oy+dy*d> -4.19&&D4Access.inside(ox+dx*d,oz+dz*d))){
      const x=ox+dx*d,y=oy+dy*d,z=oz+dz*d;
      let n;
      if(kind===2&&rs){
       const h=rs.y,b=(x-x0(i))<(z-z0(j));
       n=V((b?h[1]-h[2]:h[0]-h[3])*.5,1,(b?h[0]-h[1]:h[3]-h[2])*.5).normalize()
      }else n=kind===0?V(nx,0,nz):V(0,kind,0);
      const [mat,color]=hitKind(k,x-n.x*.0003,y,z-n.z*.0003);
      return {d,x,y,z,n,mat,color}
    }
   }
   if(tx<=tz){lo=tx;i+=sx;tx+=2*abs(rx);nx=-sx;nz=0}
   else{lo=tz;j+=szr;tz+=2*abs(rz);nx=0;nz=-szr}
  }
  return null
 }
 const dirty=new Set(),special=new Uint8Array(span);
 function changed(i,j){
   const tile=chunkID(i,j);
   dirty.add(tile);special[tile]=1;
   if(i%sz===0&&i>0){dirty.add(tile-1);special[tile-1]=1}
   if(i%sz===sz-1&&i+1<NX){dirty.add(tile+1);special[tile+1]=1}
   if(j%sz===0&&j>0){dirty.add(tile-nx);special[tile-nx]=1}
   if(j%sz===sz-1&&j+1<NZ){dirty.add(tile+nx);special[tile+nx]=1}
   const a=i%sz===0&&i>0?-1:i%sz===sz-1&&i+1<NX?1:0;
   const b=j%sz===0&&j>0?-nx:j%sz===sz-1&&j+1<NZ?nx:0;
   if(a&&b)special[tile+a+b]=1
 }
 function expose(x,z){
   if(!inWorld(x,z))return;
   const i=ix(x),j=iz(z);if(special[chunkID(i,j)])return;
   changed(i,j)
 }
 function dig(x,y,z,r=1.3){
   if(!initial||r<=0||!Number.isFinite(x+y+z+r)||y+r<=floorY||y-r>highest||x-r>=seam&&y-r>-1.1)return 0;
   const a=max(0,ix(x-r)),b=min(NX-1,ix(x+r)),c=max(0,iz(z-r)),e=min(NZ-1,iz(z+r));
   let total=0;
   for(let j=c;j<=e;j++)for(let i=a;i<=b;i++){
    const k=i+NX*j;
    if(y-r>top[k]+.71)continue;
    const qx=clamp(x,x0(i),x0(i)+2),qz=clamp(z,z0(j),z0(j)+2);
    const rr=r*r-(x-qx)**2-(z-qz)**2;
    if(rr<=0)continue;
    const h=sqrt(rr),low=y-h-floorY,high=y+h-floorY,n=cap[k];
    if(high<=0||low>capY(k,qx,qz)-floorY+1e-6)continue;
    const l=clamp(floor(low),0,n-1),u=clamp(ceil(high),0,n);
    if(u<=l)continue;
    const run=cuts.get(k)||[0,n],out=[];
    let taken=0;
    for(let m=0;m<run.length;m+=2){
      const p=run[m],q=run[m+1];
      if(q<=l||p>=u){out.push(p,q);continue}
      if(p<l)out.push(p,l);
      if(q>u)out.push(u,q);
      taken+=min(q,u)-max(p,l)
    }
    if(!taken)continue;
    total+=taken;cuts.set(k,out);changed(i,j);
    if(i>=mx)BankFlow.deepen(x0(i)+1,z0(j)+1);
    if(u===n&&supports.has(k)){
     for(const obj of supports.get(k))if(!obj.dead)setHidden(obj);
     supports.delete(k)
    }
   }
   removed+=total;
   return total
 }


 // A single material uses the same sun, atmosphere and debris lights as the city.
 let material=null;
 function layer(){
  if(material)return material;
  material=new T.ShaderMaterial({uniforms,vertexShader:`
    attribute vec4 land;
    varying vec3 p,nn;
    varying vec4 k;
    void main(){
      p=position; nn=normal; k=land;
      gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
    }`,
   fragmentShader:sampleShadow+glnoise+`
    uniform float clock;uniform vec4 fire,blue; varying vec3 p,nn; varying vec4 k;
    float lineAt(float x,float c,float w){
      float a=min(.21,max(.006,.57*fwidth(x)));
      return 1.-smoothstep(w-a,w+a,abs(x-c));
    }
    void main(){
      vec3 eye=p-cameraPosition;float dist=length(eye);eye/=max(.001,dist);
      vec3 n=normalize(nn);float mat=floor(k.x+.5);
      float depth=max(0.,k.y);
      vec2 cells=floor((p.xz-n.xz*.006)*.5);
      float grain=hash(floor(p.xz*5.1)+floor(p.y*6.1)*vec2(19.5,.57));
      float layer=floor(p.y+.025);
      float tile=hash(cells+layer*vec2(.417,2.13));
      float farDetail=smoothstep(198.,843.,dist);
      tile=mix(tile,.47,farDetail*.711);
      float group=noise(p.xz*.026);
      float alt=p.y+9.*(group-.5)+3.5*(tile-.5);
      float fine=1.-smoothstep(33.,130.,dist);
      // Project the visible sides of distant terraces. Their hue and banding
      // approach the true blocks as the camera reaches the mesh boundary.
      float slope=length(n.xz);
      float front=max(0.,-dot(n.xz,eye.xz));
      float cliffs=front/(front+max(0.,-eye.y*n.y)+.081)*smoothstep(.03,.56,slope);
      vec3 stone=mix(vec3(.34,.385,.39),vec3(.60,.577,.535),tile*.66+.27*group);
      stone*=.88+.12*hash(vec2(floor(p.y*.45),.327));
      stone+=vec3(.1,.058,-.018)*step(.926,hash(cells+floor(p.y)*vec2(5.7,.71)));
      vec3 soil=mix(vec3(.468,.308,.211),vec3(.708,.55,.327),tile);
      vec3 grass=mix(vec3(.263,.474,.296),vec3(.617,.703,.302),group*.77+.21*tile);
      grass=mix(grass,vec3(.204,.427,.299),smoothstep(.23,.7,noise(p.xz*.047))*.62);
      // Accumulation starts in sheltered gullies before extending over the high ridges.
      // Only the exposed skin is snowy. Cutting through it reveals blue-grey rock.
      float drift=noise(p.xz*.097);
      float ledge=noise(p.xz*.019+vec2(4.89,2.31));
      float shelter=noise(vec2(p.x*.046+p.z*.021,p.z*.023+p.y*.041));
      float snowH=alt+(drift-.5)*7.4+(ledge-.52)*21.+(shelter-.46)*12.;
      float loopZone=1.-smoothstep(81.,254.,length((p.xz-vec2(-2317.,-1341.))*vec2(1.17,.91)));
      float snow=smoothstep(101.-34.*loopZone,143.-59.*loopZone,snowH);
      float rockFace=smoothstep(.45,.945,slope)*smoothstep(69.,107.,alt);
      snow*=1.-rockFace*clamp(.198+.945*shelter-.266*drift,.13,.92);
      float scallop=smoothstep(.33,.72,shelter+.12*(tile-.42));
      stone=mix(stone,vec3(.244,.307,.363)+.184*ledge,smoothstep(50.,115.,alt)*(.58+.32*scallop));
      vec3 ice=mix(vec3(.677,.804,.929),vec3(.992,.99,.993),.22+.43*drift+.21*ledge+.115*tile);
      ice+=vec3(.035,.021,.001)*max(0.,n.z*.45+n.x*.95);
      vec3 meadow=mix(grass,stone,smoothstep(69.-12.*loopZone,112.-38.*loopZone,alt)*.882);
      meadow=mix(meadow,ice,snow);
      float feather=min(.49,.043+fwidth(p.y)*.57);
      float bands=1.-smoothstep(cliffs-feather,cliffs+feather,fract(p.y+.025));
      bands=mix(bands,cliffs,farDetail);
      vec3 bank=mix(soil,stone,max(smoothstep(67.-6.*loopZone,104.-29.*loopZone,alt),.75*smoothstep(.55,1.,slope)));
      bank=mix(bank,ice*vec3(.91,.964,1.),snow*(1.-.45*smoothstep(.83,.98,slope)));
      vec3 raw=mix(meadow,bank*vec3(.87,.885,.927),clamp(.44*cliffs+.56*bands*smoothstep(.03,.39,cliffs),0.,1.));
      float mark=0.,asphalt=0.;
      if(mat==6.||mat==3.){
        float cap=smoothstep(.16,.23,depth+.09*grain);
        raw=mix(grass*.91,soil,cap);
        raw=mix(raw,stone,smoothstep(1.75,2.8,depth+.67*tile));
        if(alt>57.)raw=mix(raw,mix(stone,soil,.12),smoothstep(57.,71.,alt));
        if(p.y<-.5)raw=mix(stone,soil,.13);
        float driftDepth=1.72+.97*drift+.43*tile;
        float crust=(1.-smoothstep(.33,driftDepth,depth))*snow;
        raw=mix(raw,ice*vec3(.904,.985,1.048),crust);
        raw*=.915+.085*smoothstep(0.,.05,fract(p.y+.003));
        raw*=mat==3.?.65:1.;
      }else if(mat==5.){
        raw=vec3(.25,.256,.29)*(.78+.25*tile);
      }else if(mat==10.){
        raw=mix(vec3(.71,.592,.391),vec3(.865,.83,.602),.318*tile+.554*grain+.214*noise(p.xz*3.));
      }else if(mat==7.){
        raw=mix(vec3(.68,.625,.458),vec3(.76,.72,.549),tile);
      }else if(mat==2.||mat==8.){
        // Yellow hatching at the construction stop. A heli pad at the observation point.
        vec2 u=p.xz+vec2(379.,180.);
        float x=u.x,z=u.y;
        vec3 yellow=vec3(1.,.758,.188);
        raw=vec3(.37,.393,.413)+vec3((grain-.5)*.113);
        if(mat==2.){
          float hazard=max(lineAt(abs(x),14.4,.19),lineAt(z,9.,.19));
          hazard=max(hazard,step(7.4,z)*step(.54,fract((x+z)*.35)));
          raw=mix(raw,yellow,hazard);
          mark=max(lineAt(z,6.,.08),step(1.,z)*step(z,6.)*lineAt(fract((x+.2)/3.15),.5,.027));
        }else{
          u=p.xz+vec2(540.,351.);
          raw=mix(vec3(.329,.354,.402),vec3(.56,.539,.488),step(15.5,length(u)));
          raw+=vec3((grain-.5)*.118);
          vec2 h=u-vec2(4.,-4.);
          float radius=length(h);
          float pad=max(lineAt(radius,6.3,.23),lineAt(radius,6.96,.092));
          float logo=max(lineAt(abs(h.x),1.73,.46)*step(abs(h.y),3.),lineAt(h.y,0.,.36)*step(abs(h.x),1.75));
          raw=mix(raw,yellow,pad);
          mark=logo;
          if(abs(u.x)<10.5&&u.y>7.&&u.y<13.)mark=max(mark,max(lineAt(u.y,12.64,.09),lineAt(fract((u.x+1.75)/3.5),.5,.026)));
        }
        raw=mix(raw,vec3(.965,.963,.9),mark);
      }else if(mat==9.){
        float u=k.w,v=k.z;
        raw=vec3(.327,.363,.394)+vec3((grain-.5)*.088);
        float stripe=0.;
        for(int i=0;i<4;i++)stripe=max(stripe,lineAt(u,-7.2+3.3*float(i),.083));
        stripe*=step(10.56,v)*step(v,15.4);
        raw=mix(raw,vec3(.976,.939,.823),stripe);
        raw=mix(raw,vec3(.989,.726,.262),lineAt(v,15.43,.181));
        if(v>15.71){
          vec2 board=floor(vec2(.49*u,v*2.4));
          vec3 wood=mix(vec3(.445,.298,.213),vec3(.742,.548,.347),.49*hash(board)+.32*tile+.18*grain);
          raw=wood*(.847+.153*smoothstep(.0,.08,fract(v*2.4)));
        }
      }else if(mat==1.||mat==4.){
        float w=abs(k.z),s=k.w;
        float side=smoothstep(5.3,5.58,w);
        vec3 road=vec3(.27,.306,.344)+(.073*grain+.049*noise(p.xz*.42))*fine;
        road*=.95+.05*smoothstep(.25,1.,abs(abs(w-2.63)-.97));
        float middle=lineAt(w,.198,.081);
        float stripe=lineAt(w,5.16,.094);
        float edge=lineAt(w,5.91,.372)*step(.39,fract(s*.31));
        road=mix(road,vec3(1.,.728,.211),middle);
        road=mix(road,vec3(.965,.954,.915),stripe);
        vec3 rim=mix(vec3(.78,.73,.62),vec3(.24,.31,.353),edge);
        road=mix(road,rim,side);
        road=mix(road,ice,smoothstep(5.72,6.21,w)*smoothstep(65.,77.,snowH)*.77);
        float across=abs(w-2.71);
        float arrow=smoothstep(.26,.56,fine);
        float at=mod((k.z>0.?s:-s)+2.8,41.)-4.;
        arrow*=max(step(abs(at),1.36)*lineAt(across,0.,.136),step(across,1.)*lineAt(at+1.18*across,1.36,.22));
        road=mix(road,vec3(.961,.94,.847),arrow);
        asphalt=1.-smoothstep(6.23,6.45,w);
        raw=mix(raw,road,asphalt);
      }
      float exposed=mat==6.?mix(.86,1.,smoothstep(0.,1.,fract(p.y*.5+.151))):1.;
      raw*=1.+(.069*(grain-.5)+.071*(tile-.5))*fine;
      float sh=dist<218.?shadow(p,n):1.;
      float nl=max(0.,dot(sun,n))*sh;
      float light=.729+.19*n.y+.059*n.z;
      float ambient=mix(1.,.77,smoothstep(2.,6.,depth));
      vec3 c=raw*(ambientColor()*light+sunColor()*nl+cityLight(p))*ambient*exposed+cityLight(p)*.081;
      vec3 f=p-fire.xyz,b=p-blue.xyz;
      c+=vec3(1.,.48,.16)*fire.w/(1.+dot(f,f)*.18)+vec3(.02,.54,1.)*blue.w/(1.+dot(b,b)*.24);
      float mass=smoothstep(5.,80.,p.y);
      float fog=1.-exp(-max(0.,dist-15.)*mix(.00025,.000181,mass)-pow(dist*mix(.00057,.000332,mass),2.));
      c=mix(c,c*vec3(.868,.942,1.01)+vec3(.019,.031,.041)*cycle.x,smoothstep(60.,210.,dist)*.74);
      vec3 haze=hazeColor(eye);
      float alpine=smoothstep(73.,131.,p.y)*smoothstep(184.,798.,dist);
      c=mix(c,c*vec3(1.147,1.067,1.018)+.126*cycle.x,alpine*.624);
      float shale=smoothstep(62.,139.,p.y)*smoothstep(.173,.937,slope);
      c+=shale*vec3(.031,.024,.015)*cycle.x*(2.13*shelter-1.);
      vec3 resultColor=mix((c-.42)*1.054+.423,haze,fog);
    if(abs(p.x+2600.)<86.&&dist>49.){
       float hz_fringe=abs(p.x+2600.);
       float hz_canopy=noise(p.xz*.039+vec2(.29,3.191));
       float hz_patch=noise(p.xz*.0144+vec2(5.86,-.29));
       float hz_stone=smoothstep(49.,114.,p.y+17.*(hz_patch-.5));
       float hz_snow=smoothstep(102.,148.,p.y+18.*(hz_canopy-.52)+22.*(hz_patch-.55));
       float hz_light=.66*hz_canopy+.34*hz_patch;
       vec3 hz_lip=mix(mix(vec3(.19,.347,.218),vec3(.435,.542,.307),hz_light),vec3(.286,.341,.407)+.056*(hz_patch-.53),hz_stone);
       hz_lip=mix(hz_lip,mix(vec3(.42,.558,.736),vec3(.94,.965,1.),hz_light),hz_snow);
       hz_lip*=mix(vec3(.176,.267,.423),vec3(.984,1.,1.),cycle.x);
       hz_lip+=cycle.y*vec3(.118,.046,.018)*hz_light;
       float hz_air=1.-exp(-dist*.000251-pow(dist*.000387,1.93));
       float hz_blend=(1.-smoothstep(.76,42.+44.*hz_patch,hz_fringe))*smoothstep(49.,152.,dist);
       resultColor=mix(resultColor,mix(hz_lip,haze,hz_air),.97*hz_blend);
    }
      gl_FragColor=vec4(underwater(resultColor,p,eye,dist,clock),1.);
    }`});
  return material
 }


 // Surface extraction. Flat tops are merged in both X and Z. On a cut column the
 // remaining solid spans intersect only the neighbour's gaps, including tunnel roofs.
 class TileData{
  constructor(){this.p=[];this.n=[];this.a=[];this.ids=[]}
  vertex(x,y,z,nx,ny,nz,t,depth=0,w=0,s=0){
   this.p.push(x,y,z);this.n.push(round(127*nx),round(127*ny),round(127*nz));this.a.push(t,depth,w,s)
  }
  finish4(rev=false){
   const s=this.p.length/3-4;
   if(!rev)this.ids.push(s,s+1,s+2,s,s+2,s+3);
   else this.ids.push(s,s+2,s+1,s,s+3,s+2)
  }
  flat(x,z,w,d,y,t,h=y,rev=false){
    const s=rev?-1:1,r=max(0,h-y);
    this.vertex(x,y,z,0,s,0,t,r);this.vertex(x,y,z+d,0,s,0,t,r);
    this.vertex(x+w,y,z+d,0,s,0,t,r);this.vertex(x+w,y,z,0,s,0,t,r);this.finish4(rev)
  }
  slant(x,z,w,d,y,t,s=null,r=null){
    const a=(y[0]+y[1]-y[2]-y[3])/(2*w),b=(y[0]+y[3]-y[1]-y[2])/(2*d),mag=1/sqrt(1+a*a+b*b);
    for(let k=0;k<4;k++)this.vertex(k>1?x+w:x,y[k],k===1||k===2?z+d:z,a*mag,mag,b*mag,t,0,r?r[k]:71,s?s[k]:0);
    this.finish4()
  }
  wall(x,z,q,size,lo,lo2,hi,hi2,ht,ht2){
    let a=hi-lo,b=hi2-lo2;
    if(a<=.00002&&b<=.00002)return;
    let X=x+(q<2?0:size),Z=z+(q<2?size:0),d=0;
    if(a<0||b<0){
     d=a/(a-b);
     const sx=mix(x,X,d),sz=mix(z,Z,d),sy=mix(lo,lo2,d);
     if(a<0){x=sx;z=sz;lo=hi=sy;ht=mix(ht,ht2,d)}
     else{X=sx;Z=sz;lo2=hi2=sy;ht2=mix(ht,ht2,d)}
    }
    const nx=q<2?q===0?-1:1:0,nz=q>=2?q===2?-1:1:0;
    this.vertex(x,lo,z,nx,0,nz,EARTH,ht-lo);
    this.vertex(x,hi,z,nx,0,nz,EARTH,ht-hi);
    this.vertex(X,hi2,Z,nx,0,nz,EARTH,ht2-hi2);
    this.vertex(X,lo2,Z,nx,0,nz,EARTH,ht2-lo2);
    this.finish4(q===0||q===3)
  }
  sphere(){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.BufferAttribute(new Float32Array(this.p),3));
   geo.setAttribute('normal',new T.BufferAttribute(new Int8Array(this.n),3,true));
   geo.setAttribute('land',new T.BufferAttribute(new Float32Array(this.a),4));
   const Index=this.p.length>196605?Uint32Array:Uint16Array;
   geo.setIndex(new T.BufferAttribute(new Index(this.ids),1));
   geo.computeBoundingSphere();
   return geo
  }
 }
 const c0=[0,3,0,1],c1=[1,2,3,2];
 const corner=(k,a)=>k===-1?floorY:ramp[k]?ramp[k].y[a]:top[k];
 function wallFace(g,k,m,x,z,q){
   const ht=corner(k,c0[q]),ht2=corner(k,c1[q]),ot=corner(m,c0[q^1]),ot2=corner(m,c1[q^1]);
   const own=cuts.get(k),other=cuts.get(m);
   if(!own&&!other){
     if(ht>ot+.00002||ht2>ot2+.00002)g.wall(x,z,q,2,ot,ot2,ht,ht2,ht,ht2);
     return
   }
   for(let p=0,n=own?own.length:2;p<n;p+=2){
     const lo=own?floorY+own[p]:floorY,up=own?own[p+1]:cap[k];
     const hi=up===cap[k]?ht:floorY+up,hi2=up===cap[k]?ht2:floorY+up;
     if(!other){
       g.wall(x,z,q,2,max(lo,ot),max(lo,ot2),hi,hi2,ht,ht2);continue
     }
     let from=floorY,from2=floorY;
     for(let p2=0;p2<=other.length;p2+=2){
       const to=p2===other.length?4096:floorY+other[p2];
       if(to>lo&&(hi>from+.00002||hi2>from2+.00002)){
         g.wall(x,z,q,2,max(lo,from),max(lo,from2),min(to,hi),min(to,hi2),ht,ht2)
       }
       if(p2===other.length||to>=max(hi,hi2))break;
       const u=other[p2+1];
       from=u===cap[m]?ot:floorY+u;from2=u===cap[m]?ot2:floorY+u
     }
   }
 }
 function horiz(g,x,z,k){
   const a=ramp[k];if(a)g.slant(x,z,2,2,a.y,bandMap[k],a.s,a.d);
   else g.flat(x,z,2,2,top[k],bandMap[k])
 }
 function fineTile(key){
  const g=new TileData(),a=key%nx*sz,b=floor(key/nx)*sz;
  const endX=min(a+sz,NX),endZ=min(b+sz,NZ),used=new Uint8Array(sz*sz);
  let any=false;
  for(let j=b;j<endZ;j++)for(let i=a;i<endX;i++){
    const k=i+NX*j,r=cuts.get(k);
    if(!r||r.length){any=true;break}
  }
  if(!any){g.flat(x0(a),z0(b),2*(endX-a),2*(endZ-b),floorY,FLOOR);return g}
  for(let j=b;j<endZ;j++)for(let i=a;i<endX;i++){
   const k=i+NX*j,x=x0(i),z=z0(j),p=i-a+(j-b)*sz,run=cuts.get(k),h=top[k],t=bandMap[k];
   if(run){
     if(!run.length||run[0]!==0)g.flat(x,z,2,2,floorY,FLOOR);
     for(let q=0;q<run.length;q+=2){
       if(run[q]>0)g.flat(x,z,2,2,floorY+run[q],ROOF,h,true);
       if(run[q+1]===cap[k])horiz(g,x,z,k);
       else g.flat(x,z,2,2,floorY+run[q+1],EARTH,h)
     }
   }else if(ramp[k])horiz(g,x,z,k);
   else if(!used[p]){
     let u=1,v=1;
     const same=(l,r)=>!used[r]&&top[l]===h&&bandMap[l]===t&&!cuts.has(l);
     while(i+u<endX&&same(k+u,p+u))u++;
     if(u>0){
       rows:while(j+v<endZ){for(let q=0;q<u;q++)if(!same(k+v*NX+q,p+v*sz+q))break rows;v++}
       for(let iz=0;iz<v;iz++)used.fill(1,p+iz*sz,p+iz*sz+u);
       g.flat(x,z,2*u,2*v,h,t)
     }
   }
   wallFace(g,k,idx(i-1,j),x,z,0);wallFace(g,k,idx(i+1,j),x+2,z,1);
   wallFace(g,k,idx(i,j-1),x,z,2);wallFace(g,k,idx(i,j+1),x,z+2,3)
  }
  return g
 }


 // Far terrain is one indexed mesh. The active index list omits patches replaced by
 // the block mesh. Only mixed-resolution boundaries use their precomputed stitches.
 let low=null,remote=null,loIDs=null,loRanges=[],seen=[],loaded=new Array(span),mask=new Uint8Array(span);
 const NEAR=[78,117,151],ADJ=[-1,1,-nx,nx];
 let lastX=1e6,lastZ=1e6,lastY=1e6,lastTier=-1,pending=false,peakFaces=0,peakVisible=0,vertexBytes=0,highBuilt=0,frameCost=0;
 function coarseVertex(i,j,alter=false,urban=false){
  let y=0,n=0,capH=0;
  for(let p=0;p<4;p++){
    const k=idx(i-(p>1?1:0),j-(p===1||p===2?1:0));
    if(k<0||urban!==(k%NX>=mx))continue;
    const run=alter?cuts.get(k):null;
    const upper=run?run[run.length-1]||0:cap[k];
    y+=upper===cap[k]?corner(k,p):floorY+upper;
    n++;if(upper===cap[k]&&ramp[k])capH++
  }
  const q=i+(mx+1)*j;
  return {y:y/max(1,n),s:urban?0:distances[q],d:urban?80:offsets[q],grade:capH}
 }
 function roughTile(g,key,alter=false){
  const i=key%nx*sz,j=floor(key/nx)*sz,t=g.ids.length;
  if(i>=mx&&!alter){
    if(shores[key])g.flat(x0(i),z0(j),2*min(sz,NX-i),2*min(sz,NZ-j),-11.25,EARTH);
    return [t,g.ids.length]
  }
  const urban=i>=mx,r=min(i+sz,urban?NX:mx),e=min(j+sz,NZ),dx=alter?3:5;
  const sample=(a,b)=>coarseVertex(a,b,alter,urban);
  for(let a=i;a<r;a+=dx)for(let b=j;b<e;b+=dx){
   const a2=min(r,a+dx),b2=min(e,b+dx);
   const c=[sample(a,b),sample(a,b2),sample(a2,b2),sample(a2,b)];
   const near=c.some(p=>p.grade>0),k=idx(a+floor((a2-a)*.5),b+floor((b2-b)*.5));
   let style=bandMap[k]===LOT||bandMap[k]===CROWN||bandMap[k]===GRAVEL?bandMap[k]:near?LOW:0;
   if(bandMap[k]===BAY)style=GRAVEL;
   if(alter){
     const cut=cuts.get(k);
     if(c.every(t=>t.y<floorY+.01))style=FLOOR;
     else if(urban||cut&&cut[cut.length-1]!==cap[k])style=EARTH
   }
   g.slant(x0(a),z0(b),(a2-a)*2,(b2-b)*2,c.map(p=>p.y),style,c.map(p=>p.s),c.map(p=>p.d))
  }
  const end=[t,g.ids.length];
  for(let q=0;q<4;q++){
    if(alter&&mask[key+ADJ[q]]!==1&&!(q===0&&i===0||q===1&&r===mx||q===2&&j===0||q===3&&e===NZ))continue;
    const vertical=q<2,edge=q===0?i:q===1?r:q===2?j:e;
    const lo=vertical?j:i,hi=vertical?e:r;
    const H=u=>(vertical?sample(edge,u):sample(u,edge)).y;
    for(let a=lo;a<hi;a+=dx){
     const b=min(hi,a+dx),y0=H(a),y1=H(b);
     for(let u=a;u<b;u++){
      const hi0=mix(y0,y1,(u-a)/(b-a)),hi1=mix(y0,y1,(u-a+1)/(b-a));
      const X=vertical?edge:u,Z=vertical?u:edge;
      const m=idx(X-(q===0?1:0),Z-(q===2?1:0));
      const run=alter?cuts.get(m):null;
      const h=run&&run[run.length-1]!==cap[m]?floorY+(run[run.length-1]||0):null;
      const l0=h??corner(m,c0[q^1]),l1=h??corner(m,c1[q^1]);
      if(hi0>l0||hi1>l1)g.wall(x0(X),z0(Z),q,2,l0,l1,hi0,hi1,hi0,hi1);
      if(hi0<l0||hi1<l1)g.wall(x0(X),z0(Z),q^1,2,hi0,hi1,l0,l1,l0,l1)
     }
    }
    end.push(g.ids.length)
  }
  return end
 }
 function mount(geo,name){
   const obj=new T.Mesh(geo,layer());
   obj.name='西岭 · '+name;scene.add(obj);
   const a=geo.attributes;
   geo.peakSize=geo.index.array.byteLength+a.position.array.byteLength+a.normal.array.byteLength+a.land.array.byteLength;
   vertexBytes+=geo.peakSize;obj.visible=false;
   return obj
 }
 function release(key){
   const m=loaded[key];if(!m)return;
   scene.remove(m);m.geometry.dispose();vertexBytes-=m.geometry.peakSize;loaded[key]=null;highBuilt--
 }
 function buildGrid(){
   const g=new TileData();
   for(let i=0;i<span;i++)loRanges[i]=roughTile(g,i);
   low=mount(g.sphere(),'地形');loIDs=low.geometry.index.array.slice();
   low.geometry.index.setUsage(T.DynamicDrawUsage)
 }
 function indices(){
   const geo=low.geometry,index=geo.index,dest=index.array;
   let end=0;
   function copy(a,b){dest.set(loIDs.subarray(a,b),end);end+=b-a}
   for(let key=0;key<span;key++){
     if(mask[key])continue;
     const r=loRanges[key];
     copy(r[0],r[1]);
     if(r.length<3)continue;
     const i=key%nx,j=floor(key/nx);
     for(let q=0;q<4;q++){
       if(mask[key+ADJ[q]]===1||(q===0&&i===0)||(q===1&&i===mx/sz-1)||(q===2&&j===0)||(q===3&&j===nz-1))copy(r[q+1],r[q+2])
     }
   }
   index.clearUpdateRanges();if(end>0)index.addUpdateRange(0,end);
   index.needsUpdate=true;geo.setDrawRange(0,end);
   peakFaces=end/3
 }
 function remoteLayer(){
   if(remote){scene.remove(remote);remote.geometry.dispose();vertexBytes-=remote.geometry.peakSize;remote=null}
   const g=new TileData();
   if(stock===removed)g.flat(minX,minZ,maxX-minX,maxZ-minZ,floorY,FLOOR);
   else for(let key=0;key<span;key++)if(mask[key]===2)roughTile(g,key,true);
   if(g.ids.length)remote=mount(g.sphere(),'远处变形')
 }
 function pass(on){
   if(typeof Horizon!=='undefined')Horizon.pass(on);
   if(!low)return;
   low.visible=!!on&&peakFaces>0;if(remote)remote.visible=!!on;for(let m of seen)m.visible=!!on
 }
 const boundaryHeight=z=>top[clamp(iz(z),0,NZ-1)*NX]||0;
 function draw(cam,tier=1){
   if(!initial)reset();
   if(typeof Horizon!=='undefined')Horizon.draw(cam,tier,boundaryHeight);
   for(const [o,legs] of roofLinks)if(!o.dead&&legs.every(q=>q.dead))setHidden(o);
   const x=cam.position.x,z=cam.position.z,y=cam.position.y;
   if(!pending&&!dirty.size&&abs(x-lastX)<3&&abs(z-lastZ)<3&&abs(y-lastY)<8&&lastTier===tier)return;
   const warp=abs(x-lastX)+abs(z-lastZ)>47||lastTier!==tier;
   lastX=x;lastY=y;lastZ=z;lastTier=tier;
   const near=NEAR[tier]||126,visible=[],todo=[],next=new Uint8Array(span);
   let farDirty=false;
   for(let key of dirty){if(mask[key]===2)farDirty=true;release(key)}
   dirty.clear();
   for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
     const key=i+j*nx;
     if(i>=mx/sz&&!special[key]&&!shores[key])continue;
     const d=(x-(minX+(i+.5)*sector))**2+(z-(minZ+(j+.5)*sector))**2;
     if(stock===removed){next[key]=2;continue}
     const radius=(shores[key]&&!special[key]?80:near)+(mask[key]===1?17:0)+(special[key]?28:0);
     if(d>radius*radius||y>285){
       if(special[key]){next[key]=2;if(!loaded[key]&&mask[key]!==2)farDirty=true}
       continue
     }
     if(loaded[key])visible.push(key);else todo.push({key,d})
   }
   pending=false;
   if(todo.length){
     todo.sort((a,b)=>a.d-b.d);
     let budget=warp?22:4;
     for(const {key,d} of todo){
       if(budget<=0&&!special[key]&&d>55*55){pending=true;continue}
       const a=fineTile(key);
       loaded[key]=mount(a.sphere(),'岩层 '+key);
       highBuilt++;generations++;visible.push(key);budget--
     }
   }
   for(let key of visible)next[key]=1;
   let changed=lastTier<0||(!peakFaces&&!remote);
   for(let i=0;i<span;i++)if(next[i]!==mask[i]){
      changed=true;
      if(mask[i]===2||next[i]===2||ADJ.some(j=>mask[i+j]===2||next[i+j]===2))farDirty=true
   }
   for(const a of seen)a.visible=false;
   seen.length=0;mask=next;
   if(changed)indices();
   if(farDirty)remoteLayer();
   peakVisible=peakFaces+(remote?remote.geometry.index.count/3:0);
   for(const key of visible){
     const m=loaded[key];seen.push(m);peakVisible+=m.geometry.index.count/3;
   }
   frameCost=max(frameCost,peakVisible);
   pass(true)
 }
 let relief=null;
 function radar(g){
   if(!initial)return;
   if(!relief){
     if(typeof document==='undefined')return;
     const canvas=document.createElement('canvas');canvas.width=mx;canvas.height=NZ;
     const ctx=canvas.getContext('2d'),c=ctx.createImageData(mx,NZ);
     for(let j=0;j<NZ;j++)for(let i=0;i<mx;i++){
       const id=i+NX*j,h=top[id],r=i+j*mx,k=r*4,v=h/99;
       const dx=top[min(i+1,mx-1)+j*NX]-top[max(0,i-1)+j*NX],dz=top[i+max(0,j-1)*NX]-top[i+min(NZ-1,j+1)*NX];
       const a=clamp(1+.072*(dx+dz)+(round(h)%16===0&&h>8?.19:0),.57,1.37);
       c.data[k]=(29+v*85)*a;c.data[k+1]=(73+v*48)*a;c.data[k+2]=(68+v*49)*a;c.data[k+3]=255
     }
     ctx.putImageData(c,0,0);relief=canvas
   }
   g.save();g.drawImage(relief,minX,minZ,seam-minX,maxZ-minZ);
   g.beginPath();for(let j=0;j<road.length;j++){
     const [x,z]=road[j];if(j)g.lineTo(x,z);else g.moveTo(x,z)
   }
   g.lineCap=g.lineJoin='round';g.lineWidth=11;g.strokeStyle='#607476';g.stroke();
   g.lineWidth=2.2;g.strokeStyle='#ffd37a';g.stroke();
   g.fillStyle='#d5ab5e';g.beginPath();g.arc(summit.x,summit.z,14,0,TAU);g.fill();
   g.strokeStyle='#fef1cf';g.lineWidth=1.4;g.stroke();
   g.fillStyle='#233a42';g.font='bold 13px sans-serif';g.textAlign='center';g.textBaseline='middle';
   g.fillText('H',summit.x,summit.z);
   for(const b of lookouts){
     g.fillStyle='#173f52';g.strokeStyle='#e8f8ff';g.lineWidth=1.2;
     g.beginPath();g.arc(b.x,b.z,7.2,0,TAU);g.fill();g.stroke();
     g.fillStyle='#fff3dc';g.font='bold 10px sans-serif';g.fillText('P',b.x,b.z)
   }
   g.restore()
 }


 // Structures are regular world objects. Removing a supporting cap also removes
 // its attached rail, marker or tree, so blasted trenches have no floating foliage.
 const roofLinks=[];
 function at(k,o){
   if(k<0)return;
   let refs=supports.get(k);if(!refs)supports.set(k,refs=[]);
   refs.push(o)
 }
 function plant(o,x=o.x,z=o.z){
   at(idx(ix(x),iz(z)),o);props++;return o
 }
 function rail(ax,az,bx,bz,n,accent=false,tall=false){
   const x=(ax+bx)*.5,z=(az+bz)*.5,dx=bx-ax,dz=bz-az;
   const y=ground(ax,az),h=ground(bx,bz),v=.5*(h+y),L=hypot(dx,dz),a=atan2(dx,dz),r=-Math.atan((h-y)/L);
   const height=tall?1.18:.91;
   const o=plant(anchor(null,'pole',x,v+height*.55,z,abs(dx)*.72+.123,height,abs(dz)*.72+.123,0x81919b));
   const t=tall?0x2f4050:0x46515b;
   form(o,ax,y+height*.51,az,.163,height+.24,.163,t,4,a);
   form(o,ax,y+.139,az,.366,.28,.371,0x78808a,48,a);
   form(o,x,v+height-.18,z,.15,.282,hypot(L,h-y)+.096,tall?0xf7ac41:0xd5dad8,4,a,r);
   form(o,x,v+.302,z,.11,.091,hypot(L,h-y)+.12,t,4,a,r);
   form(o,ax,y+height+.084,az,.205,.187,.24,accent?0xff782b:0xffcb56,7,a);
   if(accent){
     for(let side of [-1,1])form(o,x+sin(a)*L*.29*side,v+height-.17+(h-y)*.29*side,z+cos(a)*L*.29*side,.163,.282,L*.26,0xe9a01b,4,a,r)
   }
   return o
 }
 function lanePoint(i,side=0){
   const a=road[max(0,i-1)],b=road[min(road.length-1,i+1)],[x,z]=road[i];
   const dx=b[0]-a[0],dz=b[1]-a[1],r=side/hypot(dx,dz);
   return [x-dz*r,z+dx*r,atan2(dx,-dz)]
 }
 function bendMarker(i,side){
   const [x,z,dir]=lanePoint(i,side*7.36);
   const h=ground(x,z),a=dir*-1;
   const o=plant(piece(null,'pole',x,h+1.19,z,.116,2.4,.13,0x37434e,4));
   const sign=(w,v,d,c,u=0,face=0,r=0)=>form(o,x+cos(a)*u+sin(a)*face,h+2.32+v,z-sin(a)*u+cos(a)*face,w,d,.17,c,4,a,0,r);
   sign(2.29,0,1.26,0x242e38);
   for(const face of [-1,1]){
     sign(2.18,0,1.14,0xffc334,0,.052*face);
     for(let j of [-.43,.43])for(let t of [-1,1])sign(.725,.227*t,.177,0x1a2f40,j,.127*face,t*side*.76)
   }
 }
 function entry(){
   const x=offX-397,z=offZ-190.6,a=HPI,h=6.27;
   const posts=[];
   for(let s of [-1,1]){
     const X=x,Z=z+s*6.89,Y=ground(X,Z);
     const o=plant(piece(null,'pole',X,(h+Y)*.5,Z,.42,h-Y,.5,0x2f4654,4));posts.push(o);
     form(o,X,Y+.68,Z,.84,1.46,.91,0xaebab6,48);
     for(let j=0;j<3;j++)form(o,X,Y+1.65+j*.35,Z,.44,.166,.54,0xffbc23,7);
     form(o,X,h-1.38,Z-s*1.23,.24,.26,3.66,0x3e545d,4,0,-s*.62);
     form(o,X,h+.84,Z,.78,.414,.86,0xff963d,7)
   }
   const board=plant(piece(null,'trim',x,h,z,.74,1.96,14.84,0x243b4a,4),x,z+6.89);
   roofLinks.push([board,posts]);
   const sign=(u,v,w,d,c,r=0,t=4,offset=.43)=>form(board,x+offset,h+v,z-u,w,d,.127,c,t,a,0,r);
   sign(0,.92,14.97,.13,0xffba24);sign(0,-.89,14.97,.108,0xe4e9d6);
   for(let k of [-5.95,-4.71,4.71,5.95])for(let side of [-1,1]){
     sign(k+(k<0?.29:-.29),side*.285,1.029,.267,0xffb72a,k>0?side*.693:-side*.693,7)
   }
   for(let s of [-1,1]){
     sign(s*.7,.019,1.978,.22,0xf7faf4,-s*.69,7);
     sign(s*2.31,.024,1.019,.147,0xacdfcf,-s*.69,7);
     sign(s*3.07,-.224,1.107,.149,0xacdfcf,s*.442,7)
   }
   sign(0,-.582,2.84,.104,0x96eae6);
   // Tall illuminated direction marker on the construction lay-by.
   const bx=offX-396.92,bz=offZ-174.34,by=ground(bx,bz);
   const p=plant(piece(null,'pole',bx,by+2,bz,.236,4,.18,0x354957,5));
   form(p,bx,by+3.14,bz,.27,1.97,1.89,0xf1e1bd,4);
   form(p,bx+.149,by+3.14,bz,.113,1.82,1.73,0x237496,4);
   for(const [Y,Z,W,D] of [[.462,.017,.166,.911],[-.036,.388,1.18,.182],[.215,-.351,.491,.187],[-.016,.016,.15,.84]]){
      form(p,bx+.233,by+3.14+Y,bz+Z,.075,W,D,0xfff5e1)
   }
 }
 function gazebo(){
   const x=offX-546,z=offZ-364,h=summit.y,c=0x993d29,d=0x374757;
   const p=plant(piece(null,'bench',x,h+.144,z,7.64,.312,6.26,0xb3b5b3,48));
   form(p,x,h+.33,z,6.83,.163,5.74,0xceb698,48);
   const posts=[];
   for(let j of [-1,1])for(let s of [-1,1]){
     const X=x+j*2.62,Z=z+s*2.13;
     const o=plant(piece(null,'pole',X,h+2.11,Z,.383,4.08,.383,c,4));
     posts.push(o);
     form(o,X,h+.52,Z,.64,.49,.643,0x6d6c66,48);
     form(o,X,h+3.68,Z,.94,.297,.94,0xd9a541,5);
     form(o,X,h+3.35,Z,.514,.241,.514,0xecaf47,5);
     form(o,X,h+3.91,Z,1.62,.224,1.41,0x714930,51)
   }
   const roof=plant(piece(null,'trim',x,h+4.073,z,7.81,.411,6.79,d,48));
   roofLinks.push([roof,posts]);
   for(let i=0;i<6;i++)form(roof,x,h+4.367+i*.24,z,8.71-1.064*i,.284,7.2-1.15*i,i===0?0x235552:0x30545b,4);
   form(roof,x,h+5.79,z,4.34,.276,.91,0x1e3949,4);
   for(let s of [-1,1]){
      form(roof,x,h+3.98,z+2.37*s,6.84,.222,.263,0xe7ac43,5);
      form(roof,x+s*2.31,h+5.918,z,.71,.23,.49,0x26545c,4,0,0,s*.46);
      for(let t of [-1,1]){
       const X=x+s*3.86,Z=z+t*3.18;
       form(roof,X,h+4.54,Z,1.45,.187,.961,0x244251,4,0,0,s*.395);
       form(roof,X,h+3.92,Z,.091,.893,.098,0x495448);
       form(roof,X,h+3.41,Z,.495,.536,.49,0xf45724,7);
       form(roof,X,h+3.12,Z,.236,.141,.238,0xffc544,7)
      }
      const o=plant(piece(null,'bench',x+2.25*s,h+.866,z,.47,.19,3.87,0x9f5234,51));
      for(let b of [-1,1])form(o,x+2.25*s,h+.59,z+1.4*b,.314,.48,.39,0x503929,51)
   }
   for(let j=0;j<36;j++){
     const t=j*TAU/36,r=(j+1)*TAU/36;
     if(cos(t)<-.54||j===4||j===31)continue;
     rail(summit.x+cos(t)*20.21,summit.z+sin(t)*20.21,summit.x+cos(r)*20.21,summit.z+sin(r)*20.21,j,false,true)
   }
 }
 function towerBeacon(){
   const x=offX-615,z=offZ-413,y=ground(x,z),a=plant(piece(null,'pole',x,y+8.21,z,.489,16.43,.493,0xd65832,5));
   for(let s of [-1,1])for(let t of [-1,1]){
    form(a,x+.92*s,y+7.35,z+.92*t,.29,14.91,.301,0x435a64,4,0,-.093*t,.093*s);
    for(let b=0;b<4;b++)form(a,x+(1.511-.34*b)*s,y+1.3+3.54*b,z+(1.511-.34*b)*t,.23,1.64,.24,0xe34e32,4,0,-.09*t,.09*s)
   }
   for(let b=0;b<4;b++){
     let w=3.57-.61*b;
     form(a,x,y+1.37+3.52*b,z,w,.168,w,0xd2d5cc,4)
   }
   for(let j=0;j<4;j++){
      const w=1.43-.267*j,c=j%2?0xd84736:0xdde5e2;
      for(let s of [-1,1]){
         form(a,x,y+3.08+j*3.52,z+w*s,.185,hypot(3.74,w*2.1),.182,c,4,0,0,.49*s);
         form(a,x+w*s,y+3.08+j*3.52,z,.182,hypot(3.74,w*2.1),.185,c,4,0,.49*s)
      }
      form(a,x,y+1.79+j*3.52,z,.91,3.57,.917,c,4)
    }
    form(a,x,y+15.1,z,1.17,.49,1.21,0xcc3629,4);
   form(a,x,y+16.391,z,.495,.519,.472,0xff4132,7)
 }
 function highPine(x,z,h,i,j){
   const a=hsh(i,j),t=.794+.58*hsh(i+24,j-754),r=(a-.5)*.47;
   const y=h+2.27*t;
   const stem=plant(piece(null,'tree',x,y,z,.43*t,4.55*t,.46*t,0x583422,51));
   const snow=h>71+5*hill(x,z,38)+7*(a-.5),mat=[0x133f36,0x1f5547,0x286a51,0x448562];
   for(let k=0;k<4;k++){
     let w=(4.04-.936*k)*t,Y=h+(2.27+1.033*k)*t;
     const u=r+.146*k;
     form(stem,x,Y,z,w,1.34*t,w,mat[k],52,u);
     if(snow&&(h>78||k>1||a>.64)){
       form(stem,x,Y+.664*t,z,w*.978,.303*t,w*.972,k===0?0xccdee7:0xf1f6f8,0,u);
       if(k===1||k===3)form(stem,x,Y+.342*t,z-.41*w,.236*t,.544*t,.411*t,0xd3e6e9,0,u)
     }
   }
   form(stem,x,h+6.042*t,z,.552*t,.752*t,.541*t,snow?0xfcffff:0x548c60,0,r)
 }
 function layby(b,j){
   const c=b.yaw;
   const spot=(u,v)=>[b.u+u*b.tx+v*b.nx,b.v+u*b.tz+v*b.nz];
   function obj(type,u,v,y,w,H,d,col,solid=true){
     const [x,z]=spot(u,v),h=ground(x,z);
     return plant(anchor(null,type,x,h+y,z,abs(w*b.tx)+abs(d*b.nx),H,abs(w*b.tz)+abs(d*b.nz),col,0,solid))
   }
   function box(o,u,v,h,w,H,d,col,t=0,p=0,r=0,a=0){
      const [x,z]=spot(u,v);
      form(o,x,b.y+h,z,w,H,d,col,t,c+a,p,r)
   }
   function edge(x,z,X,Z,light=false){
      const [a,q]=spot(x,z),[e,f]=spot(X,Z);
      return rail(a,q,e,f,0,light,true)
   }
   for(let i=0;i<5;i++)edge(-6.6+i*2.64,19.1,-3.96+i*2.64,19.1,i===0||i===4);
   for(let s of [-1,1]){
     edge(s*6.6,19.1,s*8.11,17.13,true);
     for(let i=0;i<3;i++)edge(s*8.11,17.13-i*2.43,s*8.11,14.7-i*2.43);
     const [x,z]=spot(s*8.11,9.84),y=ground(x,z);
     const cap=plant(piece(null,'pole',x,y+.61,z,.187,1.24,.194,0x46525e,4));
     form(cap,x,y+1.249,z,.238,.146,.236,0xffd01c,7)
   }
   // Wheel stops, wooden seats and a double-sided wayfinding sign.
   for(let u of [-5.55,-2.25,1.05]){
     const p=obj('bench',u,14.84,.099,1.49,.184,.229,0xf4b73c);
     const y=p.y-b.y;
     box(p,u,14.84,y,1.49,.184,.229,0x2d3d44,4);
     for(const t of [-1,0,1])box(p,u+.48*t,14.84,y+.013,.272,.196,.242,0xffc54b,4)
   }
   {
     const z=9.2,u=-8.57;
     const p=obj('pole',u,z,1.77,.147,3.54,.141,0x455256);
     const d=p.y-b.y-1.77;
     box(p,u,z,d+1.362,.166,2.729,.166,0x405661,5);
     box(p,u,z,d+.271,.461,.546,.457,0x8d989e,48);
     box(p,u,z,d+3.186,.188,1.623,1.48,0xfef3d3,4);
     for(let s of [-1,1]){
       const line=(y,x,w,h)=>box(p,u+.143*s,z+x*s,d+3.186+y,.045,h,w,0xfffae7);
       box(p,u+.099*s,z,d+3.186,.06,1.49,1.37,0x227196,4);
       line(0,.277,.16,1.074);line(.461,.012,.667,.147);
       line(.212,-.261,.156,.497);line(0,.014,.623,.156)
     }
   }
   const red=0x9b4631,stone=0x939797;
   const posts=[],U=-4.28,V=17.19;
   for(const side of [-1,1])for(const k of [-1,1]){
     const u=U+side*1.629,v=V+k*1.104;
     const p=obj('pole',u,v,1.39,.225,2.78,.225,red);
     posts.push(p);
     box(p,u,v,1.325,.235,2.94,.235,red,4);
     box(p,u,v,.136,.47,.447,.471,stone,48);
     box(p,u,v,2.413,.409,.214,.454,0xe0ab42,5)
   }
   const top=obj('trim',U,V,3.056,4.38,.937,3.26,0x2b5360);
   roofLinks.push([top,posts]);
   box(top,U,V,2.69,4.49,.192,3.596,0x66432e,51);
   for(let q=0;q<5;q++)box(top,U,V,2.864+q*.152,4.61-.257*q,.172,3.801-.79*q,q%2?0x325960:0x234150,4);
   for(let t of [-1,1]){
      box(top,U+t*1.935,V-1.413,2.547,.093,.492,.092,0x5c2b29);
      box(top,U+t*1.935,V-1.413,2.219,.392,.49,.397,0xff642e,7);
      box(top,U+t*1.935,V-1.413,1.938,.17,.109,.18,0xffc047,7);
      box(top,U+t*2.079,V,3.51,.55,.237,.594,0x21444f,4,0,t*.394)
   }
   for(const u of [U,5.614]){
     const v=u<0?V:17.257;
     const p=obj('bench',u,v,.401,2.53,.189,.709,0x8e502f);
     box(p,u,v,.471,2.53,.145,.643,0xb77a49,51);
     box(p,u,v-.29,.797,2.51,.331,.113,0x9c532e,51,.117);
     for(let s of [-1,1])box(p,u+.98*s,v,.199,.138,.713,.49,0x324351,4)
   }
   // A coin-operated scenic viewer over the parapet.
   const near=2.15,v=18.16;
   const p=obj('pole',near,v,.745,.428,1.49,.459,0x344d59);
   box(p,near,v,.194,.556,.361,.558,0x495c68,4);
   box(p,near,v,.827,.174,1.295,.173,0x518b92,4);
   box(p,near,v,1.316,.571,.411,.354,0x3e4c5c,4);
   for(let s of [-1,1]){
     box(p,near+s*.126,v+.122,1.557,.226,.236,.582,0xf7ae41,5,j?.19:-.116);
     box(p,near+s*.126,v-.21,1.552,.112,.139,.168,0x253e52,4);
     box(p,near+s*.126,v+.418,1.545,.161,.186,.121,0x76dce5,6)
   }
 }
 function furnish(){
   roofLinks.length=0;
   for(let j=0;j<NZ;j+=6)for(let i=0;i<mx;i+=6){
     const a=i+floor(hsh(i+221,j-371)*5),b=j+floor(hsh(i+87,j+96)*5);
     if(a>=mx-2||b>=NZ-3)continue;
     const x=x0(a)+1,z=z0(b)+1,k=idx(a,b),h=top[k];
     if(ramp[k]||h>87||bandMap[k]!==0||h<.01&&a>mx-13||z>maxZ-26||abs(z-summit.z)>460&&hsh(i,j)>.086+.082*hill(x,z,79)||
       hypot(x-summit.x,z-summit.z)<25||abs(x-start.x)<24&&abs(z-start.z)<19||hypot(x-offX+615,z-offZ+413)<8)continue;
     // Preserve the east-facing skyline from the terrace at (-522, -346).
     if(vistaGap(x,z,h))continue;
     const density=(z>offZ+88?.59:h>55?.696:.47)+.33*hill(x,z,49)+.19*hill(x,z,19);
     if(hsh(22+i,17+j)>density)continue;
     if(h>53||h>36&&hsh(i+17,j+8)>.548){highPine(x,z,h,i,j);continue}
     const scale=.66+hsh(a,b)*.94,y=h+2.11*scale;
     const stem=plant(piece(null,'tree',x,y,z,.421*scale,4.23*scale,.422*scale,0x724932,51));
     const golden=hsh(i+71,j+44)<.12,shape=hsh(a+7,b+2)<.28;
     const col=golden?[0xa55e22,0xcd9029,0xe8ad35,0xfac644]:shape?[0x357449,0x498848,0x649647,0x97b95a]:[0x1f5141,0x276950,0x418259,0x689d63];
     for(let t=0;t<4;t++){
       let w=(3.976-.885*t)*scale;
       form(stem,x,h+(2.21+.815*t)*scale,z,w,1.41*scale,w,col[t],52,.16*t+.32*hsh(i,j))
     }
   }
   for(let s of [-1,1]){
     for(let i=24;i<road.length-16;i+=2){
       const [ax,az]=lanePoint(i,s*6.46),[bx,bz]=lanePoint(i+2,s*6.46);
       if(hypot(ax-summit.x,az-summit.z)<21.64||s===1&&lookouts.some(b=>abs(i+1-b.index)<4.77))continue;
       if(i%24<6&&s===-1&&abs(ground(ax,az)-ground(ax,az+2))<1.2)continue;
       rail(ax,az,bx,bz,i,i%10===0)
     }
   }
   for(let i=32;i<road.length-23;i+=4){
     const a=lanePoint(i-4)[2],b=lanePoint(i+4)[2],dir=atan2(sin(b-a),cos(b-a));
     if(abs(dir)>.436)bendMarker(i,dir>0?-1:1)
   }
   entry();gazebo();towerBeacon();lookouts.forEach(layby)
 }


 function reset(){
   establish();pass(false);
   if(!low)buildGrid();
   if(remote){scene.remove(remote);remote.geometry.dispose();vertexBytes-=remote.geometry.peakSize;remote=null}
   for(let key=0;key<span;key++)if(special[key])release(key);
   cuts.clear();supports.clear();dirty.clear();special.fill(0);mask.fill(0);seen.length=0;
   pending=false;lastTier=-1;peakFaces=peakVisible=frameCost=removed=props=0;
   furnish()
 }
 function report(){
   let pairs=0;
   for(let run of cuts.values())pairs+=run.length/2;
   return {stock,removed,highest,route:round(length*10)*.1,points:road.length,step:unit,chunkSize:sector,
    touched:cuts.size,runs:pairs,special:special.reduce((a,b)=>a+b,0),dirty:dirty.size,
    scenePatches:seen.length+(peakFaces?1:0)+(remote?1:0),meshCount:highBuilt,rebuilt:generations,
    detailTriangles:peakVisible-peakFaces-(remote?remote.geometry.index.count/3:0),
    farTriangles:peakFaces+(remote?remote.geometry.index.count/3:0),faces:peakVisible,maxFaces:frameCost,bufferMB:round(vertexBytes/10485.76)/100,props}
 }
 return {minX,maxZ,floorY,ground,occupied,roadAt,ray,dig,expose,draw,pass,reset,report,road,summit,start,entry:entryPose,radar,lookouts}
})();



