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
  // Leave the ring road and its interchange exits entirely at grade.
  // Retain the old playable switchbacks and feather the former cliff
  // down to the west and north plains.
  const fading=sstep(minX+5,minX+183,x)*sstep(CDTerrain.westJoin+6,-1595,z);
  if(!fading)return 0;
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
  return fading*clamp(max(y,border*(apron+variation*sstep(25,146,d))),0,back>195?min(222,195+.414*(back-195)):222)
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
 // The western ridge uses independent noise at each cell centre. Sample
 // it while the city is being assembled. Roads, cuts and ownership still
 // use the same authoritative establishSteps pass on the main thread.
 let sampler=null,heights=null,sampled=false;
 function retireSampler(){
   sampler?.terminate();sampler=null
 }
 function preheat(){
   if(initial||sampler||heights||typeof Worker==='undefined'||typeof Blob==='undefined'||
      (navigator.hardwareConcurrency||2)<4||(navigator.deviceMemory||4)<4)return;
   try{
     const text='const {abs,min,max,floor,exp,sin,cos}=Math,clamp='+clamp.toString()+',mix='+mix.toString()+',sstep='+sstep.toString()+';\n'+
       hsh.toString()+'\n'+hill.toString()+'\n'+terrain.toString()+'\n'+
       'let minX,minZ,maxZ,offX,offZ,CDTerrain;onmessage=({data})=>{let mx,n,unit;'+
       '[minX,minZ,maxZ,offX,offZ,CDTerrain,mx,n,unit]=data;const h=new Float64Array(mx*n);'+
       'for(let j=0;j<n;j++){const z=minZ+j*unit+1;if(z<=CDTerrain.westJoin+6)continue;'+
       'for(let i=0;i<mx;i++)h[i+j*mx]=terrain(minX+i*unit+1,z)*.81}postMessage(h,[h.buffer])}';
     const url=URL.createObjectURL(new Blob([text],{type:'text/javascript'}));
     try{sampler=new Worker(url,{name:'Xiling heights'})}finally{URL.revokeObjectURL(url)}
     const w=sampler;
     w.onmessage=({data})=>{
       if(w!==sampler)return;
       if(data instanceof Float64Array&&data.length===mx*NZ)heights=data;
       retireSampler()
     };
     w.onerror=e=>{e.preventDefault();if(w===sampler)retireSampler()};
     w.onmessageerror=()=>{if(w===sampler)retireSampler()};
     w.postMessage([minX,minZ,maxZ,offX,offZ,{westJoin:CDTerrain.westJoin},mx,NZ,unit])
   }catch{retireSampler()}
 }
 if(typeof addEventListener==='function')addEventListener('pagehide',retireSampler);
 function* establishSteps(){
  if(initial)return;
  const nodes=layout(),row=mx+1,nv=(NZ+1)*row;
  prepareStops();yield;
  const radius=46,dr=new Float32Array(nv).fill(1e5),off=new Float32Array(nv),arc=new Float32Array(nv),yy=crest;
  yield;
  for(let k=1;k<nodes.length;k++){
    if(k%24===0)yield;
    const A=nodes[k-1],B=nodes[k],dx=B.x-A.x,dz=B.z-A.z,inv=1/(dx*dx+dz*dz);
    const l=max(0,ix(min(A.x,B.x)-radius)),r=min(mx,ix(max(A.x,B.x)+radius));
    for(let j=max(0,iz(min(A.z,B.z)-radius)),e=min(NZ,iz(max(A.z,B.z)+radius));j<=e;j++){
      for(let i=l;i<=r;i++){
        const id=i+row*j,x=slopeX(i)-A.x,z=z0(j)-A.z,p=clamp((x*dx+z*dz)*inv),dist=(x-p*dx)**2+(z-p*dz)**2;
        if(dist<dr[id]){
          dr[id]=dist;off[id]=(z*dx-x*dz<0?-1:1)*sqrt(dist);arc[id]=A.s+(B.s-A.s)*p
        }
      }
    }
  }
  for(let j=0;j<=NZ;j++){
    if(!(j%32))yield;
    for(let i=0;i<=mx;i++)yy[i+j*row]=grade(arc[i+j*row])
  }
  // The central 2 m grid is flat subsoil except for the channel mask,
  // tunnels, hand-built relief and excavations. Fill dry cells in native
  // batches. Skip no water: CDTerrain.plain is false throughout this grid.
  retireSampler();
  const height=heights;sampled=!!height;heights=null;
  const plainLayers=floor(-1.11-floorY-.49)+1;
  flat.top.fill(-1.11);flat.cap.fill(plainLayers);flat.band.fill(EARTH);
  stock=typeof riverBed==='function'?plainLayers*(NX-mx)*NZ:0;
  for(let j=0;j<NZ;j++){
    if(j%8===0)yield;
    const cityRow=typeof cityMask==='undefined'?null:j*(NX-mx);
    for(let i=0;i<NX;i++){
      const k=i+j*NX,x=x0(i)+1,z=z0(j)+1;
      let h=-1.11,kind=EARTH,minimum=h;
      if(i>=mx&&typeof riverBed==='function'){
        // Include the old road tunnel outside the water stencil. Restrict
        // exceptions to their documented survey envelopes before querying.
        if(cityRow!==null&&cityMask[cityRow+i-mx]!==1&&
           !(z< -1800&&x> -740&&x< -529)&&!ParkRelief.near(x,z)&&
           !(z>=-3306&&z< -1762&&x>=-1014&&x< -438)&&!EastCourt.inside(x,z))continue;
        stock-=plainLayers;
        h=minimum=riverBed(x,z);
        if(h< -1.3){kind=10;shores[chunkID(i,j)]=1}
        const turf=ParkRelief.get(x,z);
        if(turf){const y=turf.y;h=(y[0]+y[1]+y[2]+y[3])*.25;minimum=min(...y);ramp[k]={y};kind=EARTH}
        if(Arcades.inside(x,z)){h=minimum=Arcades.soil(x,z);kind=EARTH;shores[chunkID(i,j)]=1}
        if(EastCourt.inside(x,z)){h=minimum=-4.676;kind=EARTH;shores[chunkID(i,j)]=1}
      }
      if(i<mx){
        const id=i+j*row,near=sqrt(min(dr[id],dr[id+row],dr[id+row+1],dr[id+1]));
        const rs=hypot(x-summit.x,z-summit.z),lot=max(abs(x-start.x)-16,abs(z-start.z)-11);
        const base=height?height[i+j*mx]:terrain(x,z)*.81;
        let rough=base;
        if(near<42){
          const bench=grade((arc[id]+arc[id+row]+arc[id+row+1]+arc[id+1])*.25);
          rough=mix(bench,clamp(base,bench-max(2,near-6)*1.4,bench+max(3,near-6)*1.8),sstep(7,36,near))
        }
        if(rs<50)rough=mix(summit.y,rough,sstep(23,50,rs));
        if(lot<25)rough*=sstep(0,25,lot);
        h=minimum=clamp(rough,0,222);kind=0;
        if(near<18||rs<32||lot<9||j>=NZ-sz)finer[chunkID(i,j)]=1;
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
      const layers=floor(minimum-floorY-.49)+1;
      writeBed(k,h,layers,kind);
      stock+=layers;highest=max(highest,h)
    }
  }
  yield* joinSlopeSteps(yy);offsets=off;distances=arc;initial=true
 }
