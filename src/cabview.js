// CABVIEW START — foreground cockpit for local driving.
// Uses the existing WebGL context. Pixels in the instrument atlas come from the local
// simulation, including a separate low-resolution projection of the rear street.
const CabView=(()=>{
 const sides=[-1,1],ink=0x0e1823,dark=0x162430,coal=0x213140,navy=0x192d45,carbon=0x253846,
       slate=0x394e5e,rubber=0x21303a,steel=0x617987,alloy=0x9db4c0,silver=0xb8cbd1,ice=0xe6f4f4,
       ivory=0xffedc2,cream=0xffdf8a,cyan=0x59f3fd,gold=0xffb433,red=0xff483d,teal=0x48e4b7,
       orange=0xff7727,blue=0x279cff,lit=0xf7fff3;
 // [cabinet type, trim, instrument light, body finish, mirror trim / secondary paint]
 const codes=[
   [0,0x7a9caa,0x73deff,0x31465a,0xb5c4ce],   // saloon
   [1,0xe7a128,0xffd15a,0x3c4147,0x247176],   // taxi
   [2,0xf34630,0xffad3e,0x2d3d49,0xf5f6ec],   // compact sports
   [3,0xcb6935,0xffcf7e,0x394c55,0x99aeaa],   // pickup
   [3,0xe19c32,0x88ffde,0x394853,0xabc0c5],   // trail
   [2,0xff6135,0xffb54b,0x313943,0xffd196],   // wedge
   [2,0x2795dd,0x67f0ff,0x233853,0xdde6ec],   // streamlined
   [0,0xbd8f68,0xb1fbfc,0x334652,0xe6ceb4],   // SUV
   [4,0x15947a,0x80ffcb,0x324851,0xc9f5e4],   // bus
   [5,0xf1a835,0xffd465,0x3c4347,0x222728],   // digger
   [3,0x648569,0xb7f497,0x36463e,0xdee5c3],   // rescue
   [5,0x4184aa,0x7df1ff,0x293d50,0x92d6ed],   // tracked
   [6,0x316ccd,0x8adfff,0x273851,0xe8f8ff],   // patrol
   [6,0x139d90,0x59ebcf,0x37555a,0xdff8f0],   // ambulance
   [6,0xde4030,0xffbd3f,0x44373c,0xffd935],   // fire engine
   [7,0x18c6c8,0x77f3ff,0x273e4a,0xf4fff5],   // bicycle
   [7,0xe05b42,0xffe8b7,0x3c4450,0xffedc7],   // scooter
   [8,0xf58b2f,0x62f8ff,0x233e55,0xd5e5ec],   // runabout
   [9,0xe5802a,0x85ffdb,0x294251,0xffda7d],   // rotorcraft
   [10,0x2287bf,0x63f4ff,0x23374b,0xc5e2f0],  // flight
   [7,0xdc2730,0x6de9ff,0x152433,0xffcb59],   // sport motorcycle
   [7,0x333d4d,0xffbd62,0x2e2024,0xd5dfe2]    // touring twin
 ];
 const cab=new T.Scene(),eye=new T.PerspectiveCamera(64,1,14,3700);
 const trim=M(),tmp=M(),mat=M(),stand=M(),consoleM=M(),deck=M(),helm=M(),controls=M(),arm=M(),post=M(),glass=M(),pivot=M();
 const pools=[],palette=new T.Color(),serials=new WeakMap();
 let serial=0;
 // The second scene is a scaled, fixed frame inside the vehicle. Use the
 // same turn, suspension pose and lens as the body rendered in world space.
 const basis=new T.Quaternion(),mount=new T.Quaternion(),seatEuler=new T.Euler();
 const cabF=500/Math.tan(33*PI/180);
 function pose(c){
    const level=c.rig?(c.support===1?-.142:-.33):eyeHeight[c.style]?-.068:-.086;
    const roll=c.def?.motorbike?Motorbikes.motion(c).roll*.589:c.roll||0;
    basis.setFromEuler(seatEuler.set(c.pitch||0,-c.a,roll,'YXZ'));
    mount.setFromEuler(seatEuler.set(level,0,0,'YXZ'));
    eye.quaternion.copy(basis).multiply(mount).invert().multiply(camera.quaternion);
    eye.position.set(0,0,cabF);
    eye.aspect=camera.aspect;eye.fov=camera.fov;eye.zoom=camera.zoom;
    eye.updateProjectionMatrix()
 }
 const sun={value:new T.Vector4(1,0,0,0)};
 let solid,disk,tile,chip,inkwell,clock=-99,atlasStep=0;
 let unit=0,last=-100,spin=0,brake=0,hit=0,life=1,lastType=-1;
 let dialSpeed=-1,dialHealth=-1,dialMode=-1;
 function statusMode(c){
    if(c.rig)return 0;
    if(v>1&&(c.drift>.45&&c.sliding>.5||c.sliding>.193&&abs(c.slip||0)>3.93))return 3;
    if(c.sp<-.21)return 2;
    return brake>.29?1:0
 }
 let A=860,s=1,Tall=false,narrow=false,compact=false,B=0,v=0,hp=1,id=0,
   kind=0,paint=0,led=0,body=0,edge=0,sky=0,race=false,marine=false,air=false,two=false,busy=false;
 const tone=c=>'#'+c.toString(16).padStart(6,'0');
 const soft=(c,k)=>((min(255,(c>>16)*k)|0)<<16)|((min(255,((c>>8)&255)*k)|0)<<8)|(min(255,(c&255)*k)|0);
 
 function batch(g,n,texture=false){
   const attr=new T.InstancedBufferAttribute(new Float32Array(n*4),4);
   attr.setUsage(T.DynamicDrawUsage);g.setAttribute('detail',attr);
   const material=new T.ShaderMaterial({uniforms:{tone:sun,atlas:{value:texture?chip:null}},
    vertexShader:`
      attribute vec4 detail;
      varying vec3 dye;
      varying vec2 coord;
      uniform vec4 tone;
      void main(){
         mat4 mv=viewMatrix*instanceMatrix;
         vec3 n=normalize(mat3(mv)*normal);
         vec3 p=(mv*vec4(position,1.)).xyz;
         float glow=detail.x;
         float facing=.831+.13*n.z+.218*n.y-.123*n.x;
         vec3 shine=vec3(.22,.29,.4)*(.17+.83*tone.x);
         vec3 light=mix(vec3(.376,.503,.674),vec3(.982,1.01,1.057),tone.x)+vec3(.18,.04,-.08)*tone.y;
         float edge=pow(max(0.,1.-abs(dot(n,normalize(-p)))),3.);
         vec3 pigment=instanceColor;
         vec3 shaded=pigment*(facing*light)+shine*(.069+.191*edge)+vec3(.23,.145,.081)*tone.z;
         shaded+=tone.w>0.?vec3(.14,.028,.01)*tone.w:vec3(.016,.066,.191)*(-tone.w);
         dye=mix(shaded,pigment,clamp(glow,0.,1.));
         coord=vec2((detail.x+uv.x*detail.z)/512.,1.-(detail.y+(1.-uv.y)*detail.w)/256.);
         gl_Position=projectionMatrix*vec4(p,1.);
      }`,
    fragmentShader:texture?`
      uniform sampler2D atlas; varying vec2 coord;
      void main(){gl_FragColor=texture2D(atlas,coord);}
    `:`
      varying vec3 dye;
      void main(){gl_FragColor=vec4(dye,1.);}
    `
   });
   const m=new T.InstancedMesh(g,material,n);m.count=0;m.frustumCulled=false;
   m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);
   for(const at of [m.instanceMatrix,m.instanceColor])at.setUsage(T.DynamicDrawUsage);
   cab.add(m);pools.push(m);
   m.detail=attr;return m
 }
 function init(){
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;
    inkwell=canvas.getContext('2d',{alpha:false});
    chip=new T.CanvasTexture(canvas);chip.colorSpace=T.NoColorSpace;chip.generateMipmaps=false;
    chip.minFilter=chip.magFilter=T.LinearFilter;
    solid=batch(new T.BoxGeometry(),1024);
    disk=batch(new T.CylinderGeometry(.5,.5,1,14),92);
    tile=batch(new T.PlaneGeometry(1,1),8,true)
 }
 // Virtual units are one thousandth of the image height. The perspective at z=0 is
 // identical at all aspect ratios. Deeper panels and nearer hands still foreshorten.
 function anchor(m,x,y,z,scale=1,p=0,a=0,r=0){
    const q=(cabF-z)/cabF,f=q*scale;
    return trs(m,x*q,y*q,z,f,f,f,a,p,r)
 }
 function place(m,base,x,y,z,scale=1,a=0,p=0,r=0){
    return m.multiplyMatrices(base,trs(tmp,x,y,z,scale,scale,scale,a,p,r))
 }
 function piece(b,x,y,z,w,h,d,c,l=0,a=0,p=0,r=0,bin=solid){
    if(bin.count>=bin.instanceMatrix.count)return;
    const i=bin.count++;bin.setMatrixAt(i,mat.multiplyMatrices(b,trs(tmp,x,y,z,w,h,d,a,p,r)));
    bin.setColorAt(i,palette.setHex(c,T.LinearSRGBColorSpace));
    bin.detail.setX(i,l)
 }
 function dot(b,x,y,z,d,h,c,l=0){
    piece(b,x,y,z,d,h,d,c,l,0,HPI,0,disk)
 }
 function bar(b,x,y,X,Y,z,h,d,c,l=0){
    piece(b,(x+X)/2,(y+Y)/2,z,hypot(X-x,Y-y)+.28,h,d,c,l,0,0,atan2(Y-y,X-x))
 }
 function screen(b,x,y,z,w,h,u,v,s,t){
    piece(b,x,y,z,w,h,1,0xffffff,0,0,0,0,tile);
    tile.detail.setXYZW(tile.count-1,u+.5,v+.5,s-1,t-1)
 }

 let roadX=0,roadZ=0,roadGeneration=0,roadPulse=-90;
 const roadAnchor=new WeakMap();
 const flora=[],skyline=[],nearRoad=[];
 // Read the initial broad phase without touching its visit stamps. The same tree
 // occupies multiple cells. Its centre cell contributes exactly one mirror silhouette.
 // Cache nearby centre lines, matching lane widths and directions. The hood, mirrors and instruments
 // stay in a single foreground pass. The mirror uses the instrument canvas at its own refresh rate.
 const rearLanes=[],rearTowers=[],rearPoly=new Float64Array(8);
 // A single depth on each two-pixel column masks actors and trees behind the facing buildings.
 const rearDepth=new Float32Array(256);
 const mirrorEye=()=>id===8||id===14?2.04:id===9||id===10||id===11||id===13?1.86:id===15||id===16?1.65:id===20||id===21?1.46:1.336;
 const obscured=(x,z,pad=.44)=>x>0&&x<512&&rearDepth[x>>1]+pad<z;
 let rearLegs=0;
 function mirrorStreets(c){
    rearLegs=0;if(typeof RoadReal==='undefined'||c.x<west)return;
    for(let section=0;section<2;section++){
     if(section&&typeof sideStreets==='undefined')break;
     for(const r of section?sideStreets:RoadReal.roads){
       if(r.drive<3.36||r.id==='eastwalk')continue;
       const w=r.drive*.5,R=133+w;
       for(let j=1;j<r.pts.length;j++){
          const a=r.pts[j-1],b=r.pts[j],dx=b[0]-a[0],dz=b[1]-a[1];
          if(c.x<min(a[0],b[0])-R||c.x>max(a[0],b[0])+R||c.z<min(a[1],b[1])-R||c.z>max(a[1],b[1])+R)continue;
          const L=hypot(dx,dz);if(L<.312)continue;
          const u=dx/L,v=dz/L,side=(c.z-a[1])*u-(c.x-a[0])*v;
          if(abs(side)>R)continue;
          const s=(c.x-a[0])*u+(c.z-a[1])*v;
          const s0=max(-.087,s-142),s1=min(L+.087,s+142);
          if(s1<=s0)continue;
          const q=rearLanes[rearLegs]||(rearLanes[rearLegs]={});
          q.x=a[0]+u*s0;q.z=a[1]+v*s0;q.u=u;q.v=v;q.len=s1-s0;q.w=w;q.aux=r.kind==='avenue';
          q.kerb=max(w+1.77,r.width*.5);q.park=r.kind==='park'||!!section;q.count=max(1,min(4,r.lanes||1));q.t0=s0;
          rearLegs++
       }
     }
    }
 }
 function mirrorMap(c,g,night,pole,D,top,si,co){
    if(!rearLegs||c.y< -1.12||c.y>3.35||c.x<west)return false;
    const eye=mirrorEye();
    const lim=D*eye/87.8,p=rearPoly;
    // Project a ribbon with the near plane clipped in camera coordinates. World-space dash spacing
    // means the centre stripe and shoulders recede consistently, including in reverse or while turning.
    const tape=(m,a,b,k,color,s0=0,s1=m.len)=>{
       const u=m.axis,v=m.forward,x=m.lateral,z=m.depth;
       const x0=x+s0*u,z0=z+s0*v,x1=x+s1*u,z1=z+s1*v;
       a+=k;b+=k;
       if(max(z0,z1)+max(a*u,b*u)<lim)return;
       p[0]=x0-a*v;p[1]=z0+a*u;p[2]=x1-a*v;p[3]=z1+a*u;
       p[4]=x1-b*v;p[5]=z1+b*u;p[6]=x0-b*v;p[7]=z0+b*u;
       let px=p[6],pz=p[7],first=true;
       g.beginPath();
       for(let i=0;i<8;i+=2){
          const X=p[i],Z=p[i+1];
          if((Z>=lim)!==(pz>=lim)){
             const f=(lim-pz)/(Z-pz),x=pole+mix(px,X,f)*D/lim;
             if(first)g.moveTo(x,top+87.8);else g.lineTo(x,top+87.8);
             first=false
          }
          if(Z>=lim){
             const x=pole+X*D/Z,y=top+eye*D/Z;
             if(first)g.moveTo(x,y);else g.lineTo(x,y);
             first=false
          }
          px=X;pz=Z
       }
       if(!first){g.closePath();g.fillStyle=color;g.fill()}
    };
    const grey=night?'#1d2d40':'#546071',verge=night?'#343e49':'#b1b3b2',white=night?'#bdcbd0':'#fff3df';
    const lawn=night?'#143132':'#799a66',gold=night?'#b28c59':'#eed17c';
    g.fillStyle=lawn;g.fillRect(0,top,512,126-top);
    for(let k=0;k<rearLegs;k++){
       const m=rearLanes[k],dx=m.x-c.x,dz=m.z-c.z;
       m.lateral=dx*co+dz*si;m.depth=dz*co-dx*si;
       m.axis=m.u*co+m.v*si;m.forward=m.v*co-m.u*si;
       const z1=m.depth+m.forward*m.len,far=max(m.depth,z1),x1=m.lateral+m.axis*m.len;
       m.visible=far+m.kerb>lim&&min(m.depth,z1)<152&&min(m.lateral,x1)<far*1.37+m.kerb&&max(m.lateral,x1)>-far*1.37-m.kerb;
       if(m.visible)tape(m,-m.kerb,m.kerb,0,verge)
    }
    for(let k=0;k<rearLegs;k++){
       const m=rearLanes[k];if(m.visible)tape(m,-m.w,m.w,0,grey)
    }
    for(let k=0;k<rearLegs;k++){
       const m=rearLanes[k];if(!m.visible||abs(m.forward)<.372)continue;
       const stripe=(q,col)=>tape(m,-.104,.104,q,col);
       stripe(m.w-.119,white);stripe(-m.w+.119,white);
       if(m.aux){
          tape(m,-1.33,1.33,0,lawn);
          for(let j of sides){
             tape(m,-1.83,1.83,18.14*j,lawn);
             stripe(j*16.196,white);stripe(j*20.16,white);stripe(j*1.57,gold)
          }
       }else if(!m.park||m.w>4.31)stripe(0,gold);
       if(m.w<5.8)continue;
       const stride=m.aux?3.55:m.w/m.count;
       const phase=ceil(m.t0/9)*9-m.t0,first=m.forward<0?0:max(0,floor((-m.depth/max(.1,m.forward)-6)/9)*9-9);
       for(let j=phase+first;j<m.len;j+=9){
          const hz=m.depth+(j+2)*m.forward;if(hz< -m.w||hz>85)continue;
          for(let i=1;i<m.count;i++)for(let dir of sides){
             const offset=(m.aux?2.67:0)+i*stride;
             if(abs(m.lateral+m.axis*j-offset*dir*m.forward)>1.39*hz+8)continue;
             tape(m,-.116,.116,offset*dir,white,j,min(m.len,j+4.164))
          }
       }
    }
    // Two actual street-facing sides per nearby block, with stacked windows and its surviving height.
    let count=0;
    for(let ix of skyline){
       const b=houses[ix];if(!b||b.dead||!b.active||b.w<1.52||b.d<1.52)continue;
       const dx=b.x-c.x,dz=b.z-c.z,X=dx*co+dz*si,Z=dz*co-dx*si;
       const a=co*(b.co??1)-si*(b.si||0),j=co*(b.si||0)+si*(b.co??1);
       const w=b.w*.5,d=b.d*.5,rx=abs(w*a)+abs(d*j),rz=abs(j*w)+abs(a*d);
       if(Z+rz<=lim||Z-rz>276||abs(X)-rx>(Z+rz)*1.146)continue;
       const q=rearTowers[count]||(rearTowers[count]={});
       q.a=a;q.j=j;q.X=X;q.Z=Z;q.w=w;q.d=d;q.H=b.H*b.active/(b.levels||1);
       q.band=b.kind==='campusCourt'||b.kind==='campusTower'||b.kind==='spawn';q.tint=ix%3;
       q.far=max(lim,Z-rz*.722);
       let i=count++;
       while(i&&rearTowers[i-1].far<q.far){rearTowers[i]=rearTowers[i-1];i--}
       rearTowers[i]=q
    }
    const face=(q,x0,z0,x1,z1,shade)=>{
       if(max(z0,z1)<lim)return;
       if(z0<lim){x0=mix(x1,x0,(z1-lim)/(z1-z0));z0=lim}
       if(z1<lim){x1=mix(x0,x1,(z0-lim)/(z0-z1));z1=lim}
       const l=pole+D*x0/z0,r=pole+D*x1/z1;
       if(max(l,r)<0||min(l,r)>512||abs(l-r)<1.2)return;
       const sy=D/z0,ty=D/z1,Y=top+eye*sy,T=top+eye*ty;
       if(q.H>=eye){
          const start=max(0,ceil((min(l,r)-1)*.5)),end=min(256,ceil((max(l,r)-1)*.5));
          const slope=(ty-sy)/(r-l);
          for(let j=start;j<end;j++)rearDepth[j]=min(rearDepth[j],D/(sy+(2*j+1-l)*slope))
       }
       const panel=(b,u,col)=>{
          g.fillStyle=col;g.beginPath();g.moveTo(l,Y-sy*b);g.lineTo(r,T-ty*b);
          g.lineTo(r,T-ty*u);g.lineTo(l,Y-sy*u);g.closePath();g.fill()
       };
       const glass=night?shade?'#132137':'#182c4a':shade?'#375373':'#4a7697';
       const body=night?shade?'#23334b':'#2e4862':q.band?shade?'#87949e':'#a9b5c0':shade?'#63809b':'#7595af';
       panel(0,q.H,body);
       const f=min(z0,z1),levels=min(11,ceil((max(z0,z1)*top/D+eye)/3.92));
       const lit=night?(q.tint?'#f2c572':'#a8c5da'):shade?'#6686a0':'#87b0ca';
       for(let i=0;i<levels;i++){
          const a=i*3.92+.46,b=min(a+(i===0?2.83:2.52),q.H-.37);
          if(b<=a)break;
          panel(a,b,night&&(i+q.tint)%3===1?lit:glass);
          if(f<49)panel(a,a+.17,lit)
       }
       if(f<83&&abs(l-r)>22){
          g.strokeStyle=body;g.lineWidth=clamp(61/f,.63,4.25);g.beginPath();
          const n=min(19,ceil(hypot(x1-x0,z1-z0)/(q.band?3.067:4.267)));
          for(let p=0;p<=n;p++){
             const u=p/n,s=D/mix(z0,z1,u),x=pole+mix(x0,x1,u)*s;
             if(x<0||x>512)continue;
             g.moveTo(x,top+eye*s);g.lineTo(x,top+(eye-q.H)*s)
          }
          g.stroke()
       }
       if(q.band&&f<63)panel(3.203,3.563,night?'#fbc17d':'#cd6b3e')
    };
    for(let i=max(0,count-24);i<count;i++){
       const q=rearTowers[i],{a,j,X,Z,w,d}=q,L=X*a-Z*j,H=X*j+Z*a;
       if(abs(L)>w){
          const k=L>0?-w:w;
          face(q,X+k*a-d*j,Z-k*j-d*a,X+k*a+d*j,Z-k*j+d*a,1)
       }
       if(abs(H)>d){
          const k=H>0?-d:d;
          face(q,X+k*j-w*a,Z+k*a+w*j,X+k*j+w*a,Z+k*a-w*j,0)
       }
    }
    return true
 }
 function streetSample(c){
    if(roadAnchor.get(parts[0])===roadGeneration&&abs(roadX-c.x)<12&&abs(roadZ-c.z)<12)return;
    roadX=c.x;roadZ=c.z;if(parts[0])roadAnchor.set(parts[0],++roadGeneration);flora.length=skyline.length=0;
    mirrorStreets(c);
    const x=floor(c.x/4),z=floor(c.z/4);
    for(let i=x-26;i<=x+26;i++)for(let j=z-26;j<=z+26;j++){
       const ar=grid.get(cellID(i,j));if(!ar)continue;
       for(let k=0;k<ar.length;k++){
          const o=ar[k];
          if((o.type==='tree'||o.type==='pole'||o.type==='lamp')&&floor(o.x/4)===i&&floor(o.z/4)===j)flora.push(o)
       }
    }
    for(let j=0;j<houses.length;j++){
       const b=houses[j];if(b.H>2.07&&abs(b.x-c.x)<334&&abs(b.z-c.z)<334)skyline.push(j)
    }
 }
 function streetMirror(c,g,night,pole,D,horizon,si,co){
    streetSample(c);
    const avenue=typeof RoadReal!=='undefined'&&abs(co)>.79&&abs(c.x-RoadReal.avenueX(c.z))<34;
    const paved=avenue||ranStep(c.x,c.z)>0||c.y>1;
    const underground=avenue&&c.y<-3.88;
    const p=avenue?pole+D*(si+.022*co)/(co-.022*si):pole;
    let left=-4.82,right=4.82,lanes=2;
    if(avenue){
       const axis=RoadReal.axis(c.z),aux=abs(c.x-axis.x)>18.5;
       const strip=aux?axis.auxOffset:axis.north;
       const orient=(c.x<axis.x?-1:1)*(co<0?-1:1),start=orient*strip[0]-(c.x-axis.x)*Math.sign(co);
       const step=aux?3.52:3.55;
       lanes=strip.length;left=(start+(orient<0?-step*(lanes-1):0)-step*.5)*.729;
       right=left+step*lanes*.729
    }
    const survey=!underground&&mirrorMap(c,g,night,pole,D,horizon,si,co);
    if(underground){
       g.fillStyle=night?'#1d2b3c':'#43566a';g.fillRect(0,0,512,45);
       for(let k of sides)for(let i=0;i<9;i++){
          const f=1+i*3.4;
          g.fillStyle=night?'#ffefb9':'#d3fef2';g.fillRect(p+k*f*3.5-f*.26,horizon-f*1.29,1.1+f*.62,1.1+f*.175)
       }
    }else if(!survey){
       // Compressed perspective. Geometry, height, position, damage and moving
       // traffic are read from this district. Markings between intersections are schematic.
       const yEye=c.y+1.39;
       for(let i of skyline){
          const b=houses[i];if(!b||b.active<1||b.dead)continue;
          const dx=b.x-c.x,dz=b.z-c.z,depth=-dx*si+dz*co;
          if(depth<6||depth>314)continue;
          const side=dx*co+dz*si;
          if(abs(side)>depth*1.27+18||abs(side)<2.1)continue;
          const width=clamp((abs(co)*b.w+abs(si)*b.d)*D/depth*.812,1,175);
          const x=pole+side*D/depth-width*.5;
          const top=horizon-D*(b.H*(b.active||1)/(b.levels||1)-yEye)/depth;
          const y=max(-3,top),Y=horizon+min(49,yEye*D/depth);
          if(Y<=y)continue;
          g.fillStyle=night?'#172840':b.style%2?'#60869e':'#7794a3';
          g.fillRect(x,y,width,Y-y);
          g.fillStyle=night?'#2c4661':'#92b5c8';
          g.fillRect(x,y,width*.39,Y-y);
          g.fillStyle=night?'#ffe1a1':'#b5c9d5';
          for(let v=y+3;v<Y-4;v+=8)g.fillRect(x+.124*width,v,width*.239,1.86)
       }
    }
    if(!survey&&!paved){
       g.fillStyle=night?'#173638':'#719761';g.fillRect(0,46,512,79);
       g.fillStyle=night?'#3c5860':'#9db878';g.fillRect(0,52,512,7)
    }else if(!survey){
       for(let j=0;j<=lanes;j++){
          const k=j?1:-1,L=mix(left,right,j/lanes),edge=j===0||j===lanes;
          if(edge){
             g.fillStyle=underground?'#8d9798':night?'#314836':'#79a661';
             g.beginPath();g.moveTo(p,horizon);g.lineTo(p+L*90,133);
             g.lineTo(p+(L+1.72*k)*90,133);g.closePath();g.fill();
             g.fillStyle=night?'#9ba0a0':'#d9d7ce';
             g.beginPath();g.moveTo(p,horizon);g.lineTo(p+L*90,133);
             g.lineTo(p+(L+.141*k)*90,133);g.closePath();g.fill()
          }else{
             g.fillStyle=night?'#b9cee0':'#fff4df';
             for(let i=0;i<9;i++){
                const d=5+i*9+((c.trip||0)%9)*(c.sp<0?-1:1);
                if(d<=2)continue;
                const y=339/d,v=339/(d+4.33);
                g.beginPath();g.moveTo(p+L*y,horizon+y);g.lineTo(p+(L+.096)*y,horizon+y);
                g.lineTo(p+(L+.096)*v,horizon+v);g.lineTo(p+L*v,horizon+v);g.fill()
             }
          }
       }
    }
    if(underground)return;
    let n=0;
    for(let o of flora){
       if(o.dead||o.falling||abs(c.y-(o.y-o.h*.5))>4.5)continue;
       const dx=o.x-c.x,dz=o.z-c.z,depth=-dx*si+dz*co;
       if(depth<1.9||depth>81)continue;
       const side=dx*co+dz*si;
       if(abs(side)>depth*1.291||obscured(pole+side*D/depth,depth,1.73))continue;
       const f=nearRoad[n]||(nearRoad[n]={});
       f.x=pole+side*D/depth;f.s=D/depth;f.h=min(14,o.h);f.a=o.type==='tree';
       let j=n++;while(j&&nearRoad[j-1].s>f.s){nearRoad[j]=nearRoad[j-1];j--}
       nearRoad[j]=f
    }
    for(let j=max(0,n-42);j<n;j++){
       const f=nearRoad[j],x=f.x,y=horizon+f.s*mirrorEye(),h=f.s*f.h;
       const w=max(1,h*(f.a?.036:.018));
       g.fillStyle=night?'#0b1728':f.a?'#503c2e':'#3c4c57';g.fillRect(x-w*.5,y-h,w,h);
       if(f.a){
          g.fillStyle=night?'#102935':'#2a663d';g.fillRect(x-h*.214,y-h*.911,h*.417,h*.381);
          g.fillStyle=night?'#20404c':j%3?'#649839':'#407e45';g.fillRect(x-h*.158,y-h,h*.258,h*.274)
       }else{
          const a=max(2,h*.103);
          g.fillStyle=night?'#ffd886':'#eff6f2';g.fillRect(x-a,y-h,a*2,a*.659);
          if(night){g.fillStyle='#ffd87946';g.fillRect(x-1.3*a,y-h-a*.45,a*2.6,a*1.52)}
       }
    }
 }
 function mirrorPerson(g,o,x,y,d,night){
    const w=.115*d,a=clamp(o.speed||0,0,2.8)*.089*sin(o.step||0)*d;
    g.fillStyle=night?'#10212b':'#203347';
    for(let f of sides){
       let l=x+f*(w+a*.47);
       g.fillRect(l-w*.77,y-d*.726,w*1.54,d*.688);
       g.fillRect(l-w,y-d*.081,w*1.97,d*.096)
    }
    g.fillStyle=tone(o.palette||0xf47741);
    g.fillRect(x-d*.195,y-d*1.342,.39*d,.681*d);
    for(let f of sides){
       let t=y-d*(o.wave&&f>0?1.614:1.282);
       g.fillRect(x+w*(1.947*f-.456),t,.9*w,.442*d);
       g.fillStyle=tone(o.skin||0xe8af84);g.fillRect(x+w*(1.947*f-.43),t+(o.wave&&f>0?-.063:.417)*d,.86*w,.104*d);
       g.fillStyle=tone(o.palette||0xf47741)
    }
    g.fillStyle=tone(o.skin||0xe8af84);
    g.fillRect(x-.16*d,y-1.69*d,.32*d,.353*d);
    g.fillStyle=tone(o.hair||0x1e2735);
    g.fillRect(x-.177*d,y-1.731*d,.354*d,.119*d)
 }
 function mirrorCar(g,o,x,y,r,a,night,depth){
    const co=cos(a),si=sin(a),k=abs(co),l=abs(si),f=o.def;
    const du=f?.w||1.92,dl=f?.d||4.64;
    const id=o.style,big=id===8||id===13||id===14,low=id===2||id===5||id===6;
    if(id===15||id===16||f?.motorbike){
       if(o.driver||o.cupBot)mirrorPerson(g,o.driver||o,x,y-r*.104,r,night);
       g.fillStyle='#11202d';
       for(let j of sides)g.fillRect(x+r*(j*l*.498-.114),y-r*.564,r*.228,r*.56);
       g.fillStyle=tone(o.color||0xf6b43e);g.fillRect(x-r*.259,y-r*.842,r*.518,r*.347);
       g.fillStyle=co>0?'#fffedb':'#ffc564';g.fillRect(x-r*.099,y-r*.786,r*.198,r*.14);
       return
    }
    const w=min(271,r*(du*k+dl*l)),h=min(116,r*(f?.h||1.54)),paint=tone(o.color||0xafc9cc),front=co>0;
    const z=x-w*.5,u=x+w*.5,t=y-h,bumper=y-h*.13,belt=y-h*(low?.61:big?.576:.568);
    const roof=t+h*(id===1?.121:.028),offset=front?1:-1;
    const head=w*.49*(du*k)/(du*k+dl*l),face=x+offset*si*(w*.49-head)/max(.0001,l);
    const d=depth-.242*(dl*k+du*l);
    for(let j=max(0,ceil((z-1)*.5)),n=min(256,ceil((u-1)*.5));j<n;j++)rearDepth[j]=min(rearDepth[j],d);
    g.fillStyle=night?'#080e19':'#2834429c';g.fillRect(z-.076*w,y-.098*h,w*1.152,h*.155);
    g.fillStyle='#0c1823';
    for(let j of sides)g.fillRect(x+w*(j*.369-.083),y-h*.376,w*.166,h*.383);
    g.fillStyle=paint;
    const shoulder=(big?.062:.142)+l*(big?.011:.124);
    g.beginPath();g.moveTo(z,bumper);g.lineTo(z,belt+.052*h);g.lineTo(x-w*.403,belt);
    g.lineTo(z+w*shoulder,roof);g.lineTo(u-w*shoulder,roof);g.lineTo(x+w*.409,belt);
    g.lineTo(u,belt+.052*h);g.lineTo(u,bumper);g.closePath();g.fill();
    g.fillStyle=night?'#0b1e30':'#1d3a55';
    g.beginPath();g.moveTo(x-w*.357,belt-.036*h);g.lineTo(z+w*(shoulder+.034),roof+h*.048);
    g.lineTo(u-w*(shoulder+.034),roof+h*.048);g.lineTo(x+w*.357,belt-.036*h);g.closePath();g.fill();
    g.fillStyle=night?'#43708c':'#79aac7';
    g.fillRect(x-w*.278,roof+h*.086,.554*w,h*.067);
    if(o.driver&&front&&k>.31){
       g.fillStyle='#172331';g.fillRect(x+.118*w,belt-h*.184,.113*w,h*.165)
    }
    if(l>.266||big){
       const n=id===8?5:big?3:2;
       g.fillStyle=paint;
       for(let j=1;j<n;j++)g.fillRect(x+w*(j*.599/n-.314),roof+h*.081,max(1,w*.019),belt-roof-h*.094)
    }
    if(id===1&&o.hull>=o.hullMax*.29){
       g.fillStyle='#ffdf6e';g.fillRect(x-w*.145,t,w*.29,h*.133);
       g.fillStyle='#152531';g.fillRect(x-w*.071,t+h*.038,w*.142,h*.056)
    }else if(id===8&&front){
       g.fillStyle='#e9af47';g.fillRect(x-w*.22,t+h*.108,.44*w,.079*h)
    }
    g.fillStyle='#22323d';g.fillRect(z,y-.221*h,w,.086*h);
    if(k>.244){
       const active=front?night?'#fcfcea':'#ffefc9':o.brake>.02?'#ff7c42':'#e53d30';
       const ey=y-h*(big?.329:.411),bh=h*(big?.071:.115);
       for(let s of sides){
          if(s>0&&o.hull<o.hullMax*.33)continue;
          const px=face+head*(.693*s-.152),pw=max(1.1,head*.308);
          if(night||!front&&o.brake>.02){
             g.fillStyle=front?'#fff1ce50':'#ff684271';g.fillRect(px-pw*.48,ey-bh*.476,pw*1.96,bh*2.06);
             if(night){g.fillStyle=front?'#fceec735':'#ed534136';g.fillRect(px,y-.019*h,pw,h*(o.brake?.277:.143))}
          }
          g.fillStyle=active;g.fillRect(px,ey,pw,bh)
       }
       g.fillStyle='#132436';g.fillRect(face-.456*head,ey+.061*h,.912*head,.099*h);
       g.fillStyle=front?'#649ac1':'#dce8f2';g.fillRect(face-.155*head,y-.249*h,.31*head,h*.061)
    }
    if(o.siren||id===12||id===13||id===14){
       const blink=o.siren&&floor(sim*4.64)%2;
       g.fillStyle=o.siren?(blink?'#ff3937':'#55d3ff'):'#b54438';
       g.fillRect(x-w*.237,t-.031*h,w*.474,max(h*.104,1.72))
    }
    if(o.brake>.01&&!front){g.fillStyle='#ff674d';g.fillRect(x-w*.133,roof-h*.014,w*.266,max(1,h*.044))}
 }
 let tailSource=0,tailSince=0,tailUntil=0,tailSide=0,tailUrgent=0,tailStamp=-9;
 // Mirror warning is tied to the vehicle in this lane, with a short entry and release delay.
 // An adjacent row of parked cars should never blink through the side of a stationary mirror.
 function mirrorAlert(c,g,n){
    if(unit!==tailSource||sim<tailStamp||sim-tailStamp>.51){
       tailSide=tailUrgent=tailUntil=0;tailSince=sim;tailSource=unit
    }
    tailStamp=sim;
    const w=c.def?.w||2,d=c.def?.d||4.71,reverse=c.sp<-.12;
    let hot=0,side=0;
    for(let j=n-1;j>=0;j--){
       const q=traffic[j],b=q.c;if(q.z>d*.5+11.63)break;
       const bw=b.def?.w||2,bd=b.def?.d||4.51;
       const a=cos(b.a-c.a),u=abs(a),v=abs(sin(b.a-c.a));
       const x=q.x-spin*(reverse?.25:0)*min(q.z,5.9);
       if(abs(x)>(w+bw*u+bd*v)*.5+.21)continue;
       const gap=q.z-(d+bd*u+bw*v)*.5;
       const closure=b.sp*a-c.sp;
       if(gap>(reverse?6.22:3.41)||!reverse&&(closure<1.18||gap>closure*1.12))continue;
       hot=gap<1.18?2:1;side=abs(x)<.664?3:x<0?1:2;
       break
    }
    if(hot){
       if(sim-tailSince>.077||hot===2||tailUntil>sim){
          tailUntil=sim+.386;tailSide=side;if(hot===2)tailUrgent=sim+.334
       }
    }else tailSince=sim;
    if(tailUntil<=sim)return;
    g.fillStyle=tailUrgent>sim?'#ff7e46':'#ffbe43';
    for(let s of sides)if(tailSide&(s<0?1:2)){
       const x=s<0?18:494;
       g.fillRect(x-4,9,8,12);g.fillRect(x-4,25,8,5)
    }
 }
 const traffic=[];
 function rear(c,g){
   const wet=marine||!c.rig&&carWater(c),night=sky>.47;
   const si=sin(c.a),co=cos(c.a),horizon=43;roadPulse=sim;
   g.save();g.beginPath();g.rect(0,0,512,126);g.clip();
   const bg=g.createLinearGradient(0,0,0,126);
   bg.addColorStop(0,night?'#223857':'#72b3dc');bg.addColorStop(.34,night?'#5e7891':'#e2eeee');
   bg.addColorStop(.35,wet?'#67ccdf':night?'#29384d':'#9db0b0');
   bg.addColorStop(1,wet?'#215c7b':night?'#0f1723':'#4b6472');
   g.fillStyle=bg;g.fillRect(0,0,512,126);
   const pole=256,D=244;
   if(!wet){
      rearDepth.fill(1e5);
      streetMirror(c,g,night,pole,D,horizon,si,co);
      let n=0;
      for(let other of cars){
         if(other===c||other.dead||abs(other.y-c.y)>4)continue;
         const dx=other.x-c.x,dz=other.z-c.z,z=dz*co-dx*si,x=dx*co+dz*si;
         if(z<.94||z>68||abs(x)>z*1.49+1.7||obscured(pole+x*D/z,z,2.29))continue;
         let a=traffic[n]||(traffic[n]={});a.c=other;a.z=z;a.x=x;
         let j=n++;while(j&&traffic[j-1].z<z){traffic[j]=traffic[j-1];--j}
         traffic[j]=a
      }
      for(let j=max(0,n-16);j<n;j++){
          const q=traffic[j],o=q.c,r=min(D/q.z,79),x=pole+q.x*r;
          if(obscured(x,q.z,1.76))continue;
          mirrorCar(g,o,x,horizon+min(97,r*(mirrorEye()+c.y-o.y)),r,o.a-c.a,night,q.z)
      }
      mirrorAlert(c,g,n);
      // Don't retain deleted vehicle objects through a static viewport.
      for(let j=0;j<n;j++)traffic[j].c=null;
      for(let o of crowd){
         if(o.seated||o.down>.2||abs(c.y-o.y)>2.43)continue;
         const dx=o.x-c.x,dz=o.z-c.z,z=dz*co-dx*si,x=dx*co+dz*si;
         if(z<1.5||z>19||abs(x)>z*1.22)continue;
         const d=min(55,D/z),a=pole+x*d,b=horizon+min(94,d*(mirrorEye()+c.y-o.y));
         if(obscured(a,z))continue;
         mirrorPerson(g,o,a,b,d,night)
      }
   }else{
      g.strokeStyle='rgba(238,255,255,.71)';g.lineWidth=5;
      for(let k of sides){
         g.beginPath();g.moveTo(pole+k*15,46);g.quadraticCurveTo(pole+spin*65+k*41,89,pole+k*116,126);g.stroke();
      }
   }
   g.fillStyle=night?'#28649d25':'#b4dffc1e';g.fillRect(0,0,512,126);
   g.globalAlpha=.056;g.fillStyle='#ffffff';
   for(let y=0;y<126;y+=4)g.fillRect(0,y,512,1);
   g.restore()
 }
 function print(g,x,y,str,px,c,align='center',face='Arial'){
    g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';
    g.font='900 '+px+'px '+face+',sans-serif';g.fillText(str,x,y)
 }
 function band(g,x,y,w,h,n,ratio,c){
    const L=w/n;
    for(let j=0;j<n;j++){
       g.fillStyle=(j+.39)/n<ratio?j>n*.876?'#ff8054':c:'#264053';
       g.fillRect(x+j*L,y,L-2,h)
    }
 }
 function dial(g,x,y,r,f,c){
    g.save();g.translate(x,y);g.lineCap='butt';
    const a=-3.76,T=4.42;
    g.lineWidth=5;g.beginPath();g.arc(0,0,r-3,a,a+T);g.strokeStyle='#294154';g.stroke();
    if(f>.003){
       g.beginPath();g.arc(0,0,r-3,a,a+T*f);
       g.strokeStyle=c;g.stroke()
    }
    for(let i=0;i<13;i++){
       const q=a+T*i/12,b=r-(i%3?8:12);
       g.beginPath();g.moveTo(cos(q)*(r+1),sin(q)*(r+1));g.lineTo(cos(q)*b,sin(q)*b);
       g.strokeStyle=i>10?'#ff8058':'#d2e5e7';g.lineWidth=i%3?1.71:2.86;g.stroke()
    }
    g.rotate(a+T*f);g.fillStyle='#ff6b37';g.fillRect(-5,-2,r-8,4);
    g.fillStyle='#e6ffff';g.fillRect(-3.5,-3.5,7,7);g.restore()
 }
 function horizon(g,c,x,y,r){
    g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();g.translate(x,y);g.rotate(-c.roll);
    const p=clamp(1.8*c.pitch,-.59,.59)*r;
    g.fillStyle='#2d7d9b';g.fillRect(-r,-r,2*r,p+r);
    g.fillStyle='#8e4c2b';g.fillRect(-r,p,2*r,r-p);
    g.fillStyle='#e0fff5';g.fillRect(-r,p-1,2*r,2);
    for(let k of sides)for(let j=1;j<4;j++)g.fillRect(-5-j%2*4,p+k*j*9,10+j%2*8,1.5);
    g.restore();g.fillStyle='#fff2a7';g.fillRect(x-26,y-1,16,3);g.fillRect(x+10,y-1,16,3);g.fillRect(x-2,y-2,5,5)
 }
 // A short, one-shot needle check and exterior sweep share the entry timer.
 // The digital speed and selected gear always use the physical movement.
 function startBand(c){
    const u=typeof GaragePlus!=='undefined'&&GaragePlus.ignition?GaragePlus.ignition(c):-1;
    if(u<=0)return 0;
    const a=clamp(u/.407),b=clamp((u-.407)/.593);
    return a*a*(3-2*a)-b*b*(3-2*b)
 }
 // Small auxiliary display. The silhouette is sampled in vehicle space:
 // the two front corners at the top correspond to the actual damaged side.
 function roadMonitor(g,c,cool,test){
    const stamp=typeof GarageWear==='undefined'?null:GarageWear.stamp?.(c);
    const hurting=hp<.993&&stamp?.zones;
    const bump=(c.travelPeak||0)>.012||!c.grounded;
    const W=id===4?24:22,x=47,y=65;
    g.save();
    g.beginPath();g.rect(0,0,176,128);g.clip();
    g.fillStyle='#0d1a27';g.fillRect(0,0,176,128);
    g.strokeStyle='#1c3544';g.lineWidth=1.6;
    for(let i=-7;i<9;i++){
       g.beginPath();g.moveTo(i*17,0);g.lineTo(i*17+97,128);g.stroke()
    }
    g.save();g.translate(x,y);
    const tip=id===4?4:9;
    g.beginPath();g.moveTo(-W+tip,-43);g.lineTo(W-tip,-43);g.lineTo(W,-34);
    g.lineTo(W,33);g.lineTo(W-5,42);g.lineTo(-W+5,42);
    g.lineTo(-W,33);g.lineTo(-W,-34);g.closePath();
    g.fillStyle='#35637b';g.fill();g.strokeStyle=cool;g.lineWidth=3.2;g.stroke();
    g.fillStyle='#0e2631';g.beginPath();g.moveTo(-W+3,-17);g.lineTo(W-3,-17);
    g.lineTo(W-7,-4);g.lineTo(-W+7,-4);g.closePath();g.fill();
    g.fillRect(-W+7,18,(W-7)*2,9);
    g.fillStyle=tone(paint);g.fillRect(-W+7,-32,(W-7)*2,6);
    g.fillStyle='#ff7757';g.fillRect(-W+2,33,9,5);g.fillRect(W-11,33,9,5);
    if(hurting)for(let i=0;i<6;i++){
       const dmg=stamp.zones[i];
       if(dmg<.003)continue;
       const side=i%2?1:-1,m=i>>1;
       g.fillStyle=dmg>.149?'#ff6641':dmg>.045?'#ff9c34':'#ffe36a';
       g.fillRect(side*(W-8)-5,m*25-36,10,22)
    }
    for(let i=0;i<4;i++){
       const q=c.susp?.[i]||0,k=i%2?1:-1;
       g.save();g.translate(k*(W+9),(i<2?-25:26)-q*45);
       if(i<2)g.rotate(-(c.turn||0));
       g.fillStyle=abs(q)>.122?'#ff7843':abs(q)>.037?'#ffcb49':test>.5?'#eeffff':cool;
       g.fillRect(-4.6,-10,9.2,20);
       g.restore()
    }
    g.restore();
    const warn=hurting&&hp<.861,trip=c.trip||0;
    const name=warn?'HULL':bump?(c.grounded?'TRAVEL':'AIR'):id===4?'TRAIL':'TRIP';
    const number=warn?round(hp*100)+'%':bump?round((c.travelPeak||0)*1000):trip>=1000?(trip/1000).toFixed(trip>=10000?1:2):round(trip);
    print(g,130,28,name,name.length>5?17:20,warn?'#ffc373':cool);
    print(g,130,65,''+number,max(17,min(35,123/max(1,String(number).length))),warn&&hp<.34?'#ff8564':'#efffff');
    if(!warn)print(g,130,98,bump?'mm':trip>=1000?'km':'m',22,cool);
    else band(g,96,93,68,11,8,hp,hp<.35?'#ff6644':cool);
    g.restore()
 }
 function raceDial(g,c,rpm,gear,cool,alert){
    // One instrument texture update, shared with the main speed digits.
    g.save();
    const led=alert?'#ff6948':cool;
    for(let k of sides){
       const x=k<0?49:279,y=66;
       g.save();g.translate(x,y);g.beginPath();
       if(id===6)g.arc(0,0,40,0,TAU);
       else{
          g.moveTo(-35,28);g.lineTo(-35,-19);g.lineTo(-17,-39);
          g.lineTo(26,-39);g.lineTo(37,-25);g.lineTo(37,29);g.closePath()
       }
       g.fillStyle=id===6?'#112f42':'#172a39';g.fill();
       g.strokeStyle='#294353';g.lineWidth=3.2;g.stroke();
       if(k<0){
          g.fillStyle=rpm>.872?'#ff7042':led;
          g.fillRect(-20,-38,40,4);
          print(g,0,-1,gear,53,rpm>.873?'#ff8648':cool);
          print(g,0,41,'GEAR',16,'#b9d5de')
       }else{
          g.strokeStyle=led;g.lineWidth=4.6;g.beginPath();
          g.arc(0,0,37,-3.58,-3.58+3.992*hp);g.stroke();
          print(g,0,-2,round(hp*100)+'%',22,led);
          band(g,-29,20,59,7,7,hp,led)
       }
       g.restore()
    }
    g.restore()
 }
 function atlas(c){
    const g=inkwell,cool=tone(led),warm=tone(edge);
    const flow=clamp(v/(c.def?.speed||[1,20,16,34][c.support])/1.34);
    const test=startBand(c);
    const gear=flow*6.91,phase=gear-floor(gear),driveLoad=clamp(c.engineLoad||0);
    const revs=kind===5||two&&!c.def?.motorbike||air||marine?flow*.78:
       mix(.076+flow*.46,.258+.632*phase,clamp(gear));
    const rpm=max(test,clamp(revs+driveLoad*.122+.006*cos(sim*14.39)));
    const speed=String(round(v*3.6));
    const kph=c.sp<-.21?'R':v<.14?'P':id===15?'B':air?'A':'D';
    const skating=statusMode(c)===3;
    const stopping=!c.rig&&brake>.29&&c.sp>=-.21;
    const inReverse=!c.rig&&kph==='R';
    const alert=hp<.24,drive=skating?'DRIFT':inReverse?'R':stopping?'BRAKE':'';
    const status=skating?'#ffc03f':inReverse?'#8eeaff':stopping?'#ff5838':cool;
    const tilt=abs(spin);
    if(!air&&!marine&&id!==15&&(!busy||inReverse||id===8||id===14||two)&&
       (clock<0||sim<roadPulse||sim-roadPulse>.072))rear(c,g);
    g.save();g.translate(0,128);
    g.fillStyle='#09161f';g.fillRect(0,0,512,128);
    g.fillStyle='#112737';g.fillRect(0,0,331,13);
    band(g,15,7,302,8,29,stopping?max(flow,.14):race?rpm:max(test,flow),stopping?'#ff6148':cool);
    if(air){
       horizon(g,c,51,69,39);
       print(g,280,59,String(round(c.y)),41,'#f0feff');
       print(g,280,92,'ALT  M',16,cool);
       print(g,165,64,speed,speed.length>2?66:75,'#f3ffff');
       print(g,164,110,'KM/H',16,cool)
    }else{
       if(!race){
          dial(g,51,67,36,max(test,flow),cool);dial(g,280,67,36,rpm,warm);
          print(g,51,97,kph,20,cool);
          print(g,280,97,round(100*hp)+'%',17,hp<.31?'#ff7054':cool)
       }else{
          raceDial(g,c,rpm,kph==='D'?String(1+floor(flow*6.91)):kph,cool,hp<.327);
       }
       print(g,165,63,speed,speed.length>2?69:80,'#f2ffff');
       print(g,164,110,inReverse?'KM/H':drive||'KM/H',drive&&!inReverse?19:17,drive&&!inReverse?status:cool);
       if(drive&&!race){
          g.fillStyle=status;g.fillRect(93,103,7,15);g.fillRect(230,103,7,15)
       }
    }
    const pulse=typeof GaragePlus!=='undefined'&&GaragePlus.signal?GaragePlus.signal(c):null;
    const blink=pulse==null?(tilt>.247&&sin(sim*9.4)>-.03?(spin<0?2:1):0):floor(pulse);
    const bright=pulse==null||pulse-blink>.19;
    if(bright&&blink){
       g.fillStyle='#7cfbac';
       for(let k of sides)if(blink&(k<0?1:2)){
          const x=165+k*64;
          g.beginPath();g.moveTo(x+13*k,29);g.lineTo(x-k,18);g.lineTo(x-k,24);
          g.lineTo(x-12*k,24);g.lineTo(x-12*k,34);g.lineTo(x-k,34);g.lineTo(x-k,40);g.fill()
       }
    }
    g.translate(336,0);
    g.fillStyle='#122637';g.fillRect(0,0,176,128);
    if(air){
       const hdg=(round(c.a*180/PI)%360+360)%360;
       print(g,88,21,'HEADING',20,cool);
       print(g,88,63,String(hdg).padStart(3,'0')+'°',49,'#eaedda');
       print(g,88,107,((c.vy||0)>=0?'+':'')+round(c.vy||0)+' M/S',21,cool)
    }else if((skating||stopping||inReverse||alert)&&!marine&&kind!==6&&kind!==5&&id!==8){
       if(skating){
          print(g,88,25,'DRIFT',26,status);
          const angle=round(atan2(abs(c.slip||0),max(.25,abs(c.sp)))*180/PI);
          print(g,88,67,c.drift>1?round(c.drift)+' m':angle+'°',38,'#ffffed');
          band(g,16,101,146,12,12,clamp(abs(c.slip||0)*.086),status)
       }else if(inReverse||stopping){
          const reverse=inReverse;
          print(g,88,27,reverse?'REVERSE':'BRAKE',24,status);
          for(let j=0;j<3;j++){
             const x=43+j*44;
             g.lineWidth=9;g.strokeStyle=reverse?status:brake>(2-j)*.33?status:'#28425b';
             g.beginPath();
             if(reverse){g.moveTo(x+11,52);g.lineTo(x-9,74);g.lineTo(x+11,95)}
             else{g.moveTo(x-15,55);g.lineTo(x-15,99);g.moveTo(x-2,55);g.lineTo(x-2,99)}
             g.stroke()
          }
       }else{
          print(g,88,25,'HULL',24,'#ff784a');
          print(g,88,69,round(hp*100)+'%',43,'#fff8dd');
          band(g,16,103,146,10,13,hp,'#ff5838')
       }
    }else if(race||id===4){
       roadMonitor(g,c,cool,test)
    }else if(id===8){
       print(g,87,32,'天府公交',29,cool);
       g.fillStyle='#396271';g.fillRect(13,58,149,3);print(g,87,91,'软件园',32,'#f4ffe7')
    }else if(kind===6){
       const name=id===12?'PATROL':id===13?'MED':'RESCUE';
       print(g,88,23,name,25,cool);g.strokeStyle=warm;g.lineWidth=4;g.beginPath();
       for(let i=0;i<160;i++){
          const t=(i+sim*57)%89;
          const h=id===13?max(0,1-abs(t-37)/7)*29-max(0,1-abs(t-47)/5)*19:id===12?sin(i*.21+sim*2)*sin(i*.058)*17:23*(c.spray||0);
          g.lineTo(8+i,67-h)
       }
       g.stroke();print(g,88,103,id===14&&c.spray>.01?'FLOW':c.siren?'ON':'READY',22,'#f6f8e8')
    }else{
       print(g,88,26,id===1?'TRIP':id===9?'LIFT':id===11?'HULL':marine?'COURSE':'DIST',21,cool);
       print(g,88,65,marine?String((round(c.a*180/PI)%360+360)%360)+'°':kind===5?round((id===9?c.boom||0:hp)*100)+'%':(c.trip>999?(c.trip*.001).toFixed(2)+' km':round(c.trip||0)+' m'),35,'#f5fcff');
       band(g,15,100,149,10,13,kind===5&&id===9?clamp(c.boom||0):hp,cool)
    }
    dialSpeed=round(v*3.6);dialMode=statusMode(c);dialHealth=round(hp*100);
    g.restore();
    if(c.rig&&typeof RigRide!=='undefined')RigRide.dials?.(g,c);
    chip.needsUpdate=true;clock=sim;atlasStep++
 }

 function viewMirror(m,x,y,z,w,h,u=0,d=512){
    piece(m,x,y,z,w+17,h+15,11,ink,0,0,0,0);
    piece(m,x,y+1,z+4,w+11,h+8,8,steel);
    piece(m,x,y,z+8,w+5,h+5,6,coal);
    screen(m,x,y,z+12,w,h,u,0,d,126);
    piece(m,x+w*.39,y-h*.5-4,z+10,6,2.4,4,teal,.9)
 }
 function mascot(m,x,y){
    const swing=sin(sim*3.01)*(.036+min(.094,v*.004))-.22*spin-(vehicle?.roll||0)*.54;
    place(post,m,x,y,0,1,0,0,swing);
    piece(post,0,-13,0,2.1,32,2,ink);
    piece(post,0,-28,1,7,7,6,gold,.81,0,0,.71);
    for(let k of sides)piece(post,k*11,-32,0,8,9,6,ink,0,0,0,k*-.294);
    piece(post,0,-41,1,26,19,11,ice,.54);
    for(let k of sides){
       piece(post,k*6,-41,8,7,6,2,ink,.26,0,0,k*.418);
       piece(post,k*6,-40,9.5,2,2,1,lit,1)
    }
    piece(post,0,-45,7.2,4,3,2,ink);
    piece(post,0,-52,1,13,5,6,orange,.8)
 }
 function breakGlass(c){
    if(hp>.788||two)return;
    const strike=!c.rig&&typeof GarageWear!=='undefined'?GarageWear.stamp?.(c):null;
    const side=strike?.side||1;
    // Kept on the outer panes, never through the central aiming corridor.
    const count=hp<.29?3:hp<.53?2:1;
    for(let j=0;j<count;j++){
       const k=j===0?side:-side;
       const x=k*A*(j===2?.686:.839),y=marine?-137:j===0?65:j===1?-66:249;
       const severity=strike?.zones?clamp((.872-hp)*2.48+.30*(strike.front||0),.479,1):1;
       const scale=clamp(A/764,.42,1.161)*(marine?.597:severity);
       anchor(glass,x,y,-226,scale,0,0,j*.937);
       for(let i=0;i<6;i++){
          const a=i*1.054+j*.817,l=22+(i*17+j*21)%36;
          let u=0,z=0;
          for(let q=0;q<3;q++){
             const b=a+.288*sin(12*i+j+q*2.67),dx=cos(b)*l*(.448+q*.406),dy=sin(b)*l*(.448+q*.406);
             bar(glass,u+1,z-1,u+1+dx,z-1+dy,0,2.74-.589*q,.5,0x263440,.67);
             bar(glass,u,z,u+dx,z+dy,1,1.95-.392*q,.5,0xcbebef,.73);
             if(q===1&&i%2===0)bar(glass,u,z,u+cos(b+.84)*l*.483,z+sin(b+.84)*l*.483,1,1.41,.6,ice,.799);
             u+=dx;z+=dy
          }
       }
       dot(glass,0,0,1,12,2,0xbae3eb,.77);
       if(strike)for(let i=0;i<5;i++){
          const a=i*1.047+j*.817,r=22+7*sin(i+id),d=1.07;
          bar(glass,cos(a)*r,sin(a)*r,cos(a+d)*(r+4),sin(a+d)*(r+4),1,1.27,.42,ice,.574)
       }
    }
 }
 function windows(c){
    if(two)return;
    const rim=clamp(31*A/737,17,45),alpha=Tall?.052:.118;
    
    anchor(trim,0,0,-157);
    for(let k of sides){
       const x=k*A;
       if(!marine){
          const x1=x*(1-alpha),x2=x*1.039;
          const z1=air?329:kind===4?534:554;
          const z2=kind===4?-245:air?66:-231;
          bar(trim,x1,z1,x2,z2,-3,rim+14,22,ink);
          bar(trim,x1,z1,x2,z2,7,rim,17,kind===5?body:coal);
          bar(trim,x1-k*rim*.295,z1,x2-k*rim*.295,z2,16,4.5,3,steel);
          if(air){
             const xx=x*(id===19?.537:.679);
             bar(trim,x1,z1,xx,459,1,rim+14,18,ink);
             bar(trim,x1,z1,xx,459,13,rim,17,body);
             bar(trim,xx,459,x*.294,514,2,rim,17,coal);
             bar(trim,x1,z1,xx,459,21,4.1,6,edge,.623);
             bar(trim,x*1.038,82,x*.779,-328,4,rim+9,16,ink);
             bar(trim,x*1.038,82,x*.779,-328,12,12,8,body);
             bar(trim,x*1.038,82,x*.779,-328,18,3,7,steel,.534)
          }else{
             bar(trim,x*.297,533,x*.968,456,1,63,8,ink);
             bar(trim,x*.382,522,x*.986,449,9,18,7,coal);
             if(kind===3||kind===5){
                for(let j=0;j<3;j++)dot(trim,x1+(x2-x1)*(.208+j*.139),z1+(z2-z1)*(.208+j*.139),17,9,4,alloy)
             }
          }
       }else{
          bar(trim,x*1.05,-208,x*.751,-58,5,18,11,steel);
          bar(trim,x*1.05,-208,x*.751,-58,12,4,6,ice,.731);
          bar(trim,x*.751,-58,x*.462,-31,5,8,9,alloy);
          bar(trim,x*.462,-31,x*.393,-201,7,5,6,steel);
          bar(trim,x*.917,-199,x*.711,-111,6,5,9,paint)
       }
    }
    if(air){
      piece(trim,0,504,10,A*.781,42,13,coal);
      if(id===18){
         piece(trim,0,475,13,A*.379,53,44,ink);
         for(let i=-2;i<=2;i++)piece(trim,i*min(24,A*.064),457,39,min(17,A*.046),9,6,i===0?orange:led,.71)
      }
    }
    if(!marine&&!air){
       piece(trim,0,514,4,A*2.31,52,21,coal);
       if(!busy){
          const w=Tall?A*(W<401?.632:.666):clamp(A*.395,163,326),h=w*.247;
          const x=A*(Tall?W<401?.087:.181:.137);
          const y=(Tall&&W<401?379:466)-h*.52;
          anchor(post,x,y,-119,1,0,-.037);
          const reach=522-y-h*.5;
          piece(post,0,h*.51+reach*.5,-15,36,reach+27,18,ink);
          piece(post,-3,h*.5+23,-3,18,41,12,coal);
          viewMirror(post,0,0,0,w,h);
          if(!Tall&&(kind===1||id===4))mascot(post,w*.412,-h*.5-3)
       }
       if((kind===4||id===14)&&!Tall&&!compact){
          for(let k of sides){
             const x=k*A*.913;
             anchor(post,x,62,-83,.94);
             bar(post,0,42,k*A*.14,78,-3,11,16,coal);
             bar(post,0,-56,k*A*.146,-63,-3,9,15,steel);
             viewMirror(post,0,0,0,85,117,k<0?0:419,93)
          }
       }
    }
    if(kind===6&&c.siren){
       for(let k of sides){
          const on=(floor(sim*4.12)%2===0)===(k<0);
          piece(trim,k*A*.712,481,22,201,9,9,on?k>0?blue:red:coal,on?1:0)
       }
    }
    breakGlass(c)
 }

 // Side doors, roof, passenger seat and rear shelf share the same fixed
 // coordinates as the windshield. Turning the head never animates a panel.
 function surround(c){
    if(two)return;
    const half=A*1.206,front=-165,rear=cabF+1180,depth=rear-front,mid=(rear+front)*.5;
    const sill=marine?-236:air?-342:-283,roof=551;
    const seat=cabF+119;
    stand.identity();
    piece(stand,0,-798,mid,2*half,40,depth,ink);
    // Low glances expose the footwell, lap, stitching and centre console.
    const clothes=player.pants??0x22344b;
    for(const k of sides){
       const x=k*136;
       piece(stand,x,-556,cabF-182,153,146,564,clothes,0,-k*.052,-.136);
       piece(stand,x+k*14,-518,cabF-422,154,162,155,clothes,0,0,-.151);
       piece(stand,x+k*14,-635,cabF-471,142,242,135,soft(clothes,.851),0,0,.249);
       piece(stand,x+k*8,-727,cabF-536,121,94,216,ink);
       piece(stand,x+k*8,-754,cabF-536,122,14,218,slate);
       for(let i=0;i<3;i++)piece(stand,x+k*8,-683,cabF-603+i*25,88,6,9,steel);
       piece(stand,x,-454,cabF-343,114,5,9,soft(clothes,1.22));
    }
    piece(stand,0,-694,cabF+42,532,129,663,coal);
    piece(stand,394,-622,cabF-282,215,319,713,carbon);
    piece(stand,394,-456,cabF-282,196,21,701,slate);
    piece(stand,394,-441,cabF-443,152,15,295,ink);
    piece(stand,395,-399,cabF-455,41,86,39,silver);
    piece(stand,395,-354,cabF-455,84,49,83,coal);
    piece(stand,395,-327,cabF-457,69,8,61,edge);
    piece(stand,397,-429,cabF-91,174,53,272,body);
    piece(stand,320,-402,cabF-91,3,4,249,paint,.22);
    if(!marine){
       piece(stand,0,roof+28,mid,half*2+34,52,depth,coal);
       piece(stand,0,roof+3,mid,half*1.89,12,depth-145,carbon);
       piece(stand,0,roof-11,cabF-217,206,24,111,ink);
       piece(stand,0,roof-24,cabF-221,138,4,42,alloy,.34);
       for(const k of sides){
          piece(stand,k*half*.966,roof-19,mid,half*.094,65,depth,ink);
          piece(stand,k*half*.972,roof-41,mid,half*.084,9,depth,edge,.16);
          piece(stand,k*half*.57,roof-11,58,half*.644,26,320,slate);
          piece(stand,k*half*.57,roof-26,58,half*.59,6,278,coal);
          piece(stand,k*half*.915,roof-63,cabF,27,16,202,alloy);
          for(const f of [-1,1])piece(stand,k*half*.94,roof-48,cabF+f*95,half*.067,40,22,coal)
       }
    }
    for(const k of sides){
       const x=k*half;
       piece(stand,x,sill-302,mid,44,605,depth,body);
       piece(stand,x-k*23,sill-6,mid,38,37,depth,coal);
       piece(stand,x-k*46,sill-14,mid,9,8,depth,alloy,.28);
       piece(stand,x-k*26,sill-108,mid,17,9,depth,paint,.33);
       if(!marine){
          for(const z of [seat+293,rear-28]){
             piece(stand,x,sill+(roof-sill)*.5,z,41,roof-sill+38,81,ink);
             piece(stand,x-k*22,sill+(roof-sill)*.5,z,14,roof-sill+9,53,coal)
          }
          piece(stand,x-k*44,sill-81,seat-318,48,69,226,ink);
          piece(stand,x-k*62,sill-74,seat-318,34,19,136,silver);
          piece(stand,x-k*69,sill-166,seat-76,137,38,622,carbon);
          piece(stand,x-k*81,sill-144,seat-76,117,11,535,slate);
          for(let i=0;i<3;i++)piece(stand,x-k*88,sill-134,seat-246+i*48,35,8,29,i===0?led:ink,.36);
          if(!air&&!Tall&&kind!==4&&id!==14){
             trs(post,x+k*104,sill+186,front+208,1,1,1,-k*.69);
             piece(post,-k*77,-73,-13,211,29,46,coal,0,0,0,k*.32);
             piece(post,-k*148,-106,-12,89,69,61,ink);
             viewMirror(post,0,0,0,159,91,k<0?0:294,218)
          }
       }
    }
    piece(stand,0,sill-234,rear,half*2,485,65,body);
    piece(stand,0,sill,rear-79,half*2,46,185,coal);
    if(!marine){
       piece(stand,0,roof-65,rear,2*half,144,66,carbon);
       for(const k of sides){
          piece(stand,k*half*.939,128,rear,half*.147,796,86,coal);
          const x=k*half*.51;
          piece(stand,x,sill-149,rear-158,half*.82,446,178,carbon);
          for(const d of sides)piece(stand,x+d*72,sill+91,rear-143,17,183,17,silver);
          piece(stand,x,sill+201,rear-143,295,149,123,ink);
          piece(stand,x,sill+210,rear-213,273,113,27,coal);
          piece(stand,x,sill+182,rear-229,194,6,8,edge,.22)
       }
    }
 }
 // Draw the actual passenger in the adjoining seat. This also keeps them
 // visible in peripheral vision without making their scale depend on yaw.
 function rider(c){
    const n=c.passenger;
    if(two||air||marine||id===9||id===11)return;
    const scale=clamp(A*.00106,.72,1.015);
    trs(stand,A*.789,-125,cabF+56,scale,scale,scale,PI-.133,-.01,.026*spin);
    if(!n){
       piece(stand,0,-241,-120,399,503,122,carbon);
       piece(stand,0,56,-120,243,163,129,ink);
       piece(stand,0,56,-50,209,124,20,coal);
       piece(stand,0,-452,36,408,128,405,coal);
       for(const k of sides)piece(stand,k*164,-232,-57,43,435,49,body);
       return
    }
    const skin=n.skin??0xf2b380,hair=n.hair??0x472d23,shirt=n.palette??0xc65231;
    const stress=clamp(hit*.931+(n.panic||0)*.692);
    piece(stand,53,-206,-120,372,481,104,carbon);
    piece(stand,58,64,-127,237,173,101,coal);
    piece(stand,58,65,-68,212,148,18,slate);
    const pants=n.pants??0x34475b;
    piece(stand,38,-584,-118,392,575,134,coal);
    piece(stand,3,-462,-24,363,177,229,slate);
    piece(stand,19,-387,11,294,111,179,pants);
    piece(stand,23,-331,17,287,39,188,ink);
    piece(stand,18,-332,116,52,29,11,steel,.081);
    for(let k of sides){
       piece(stand,19+k*76,-431,98,139,113,194,pants,0,0,.184);
       piece(stand,16+k*73,-696,161,132,471,124,soft(pants,.804),0,0,-.052,.052*k);
       piece(stand,16+k*76,-473,192,137,100,67,soft(pants,.913));
       piece(stand,13+k*79,-390,179,103,56,38,soft(pants,1.086),0,0,.194)
    }
    piece(stand,21,-192,-6,258,304,154,shirt);
    piece(stand,24,-142,76,37,189,15,soft(shirt,.71));
    piece(stand,21,-51,68,134,39,36,0xf1e2d0);
    piece(stand,11,-43,39,88,74,91,skin);
    for(let k of sides){
       piece(stand,17+k*148,-151,6,77,216,128,shirt,0,.097,-.123,.09*k);
       piece(stand,17+k*147,-257,84,72,171,88,skin,0,0,-.563,.194*k);
       piece(stand,17+k*123,-334,148,78,86,79,skin,0,0,-.418,.183*k);
       piece(stand,17+k*97,-337,162,46,48,65,soft(skin,.948),0,0,-.174,-k*.243);
       piece(stand,12+k*145,-197,76,76,24,24,soft(shirt,.784),0,0,-.082,.063*k)
    }
    bar(stand,143,-42,-63,-339,99,34,18,ink);
    bar(stand,137,-45,-69,-343,109,8,4,slate,.19);
    piece(stand,102,-103,116,39,29,8,steel,.187,0,0,-.605);
    piece(stand,104,-103,121,22,17,4,coal,.19,0,0,-.605);
    const turn=-.462+clamp(n.look||0)*.509+.076*sin(sim*.947);
    place(post,stand,-3,79,21,1,turn,-.087+.03*cos(sim*1.131),.046*spin-.054*stress);
    piece(post,0,0,0,216,207,194,skin);
    piece(post,0,91,-3,237,71,214,hair);
    piece(post,0,26,-85,231,157,67,hair);
    piece(post,27,55,99,141,26,21,hair);
    piece(post,-47,45,104,28,37,18,hair);
    const shut=sin(sim*1.58+(n.id||0)*.431)>.998;
    for(let k of sides){
       piece(post,k*106,43,3,21,75,152,hair);
       piece(post,k*112,-11,-7,29,45,42,soft(skin,.83));
       piece(post,k*51,4,102,38,shut?4:31,12,0x382b2d);
       if(!shut)piece(post,k*51-4,9,109,11,11,4,ice,.638);
       piece(post,k*51,31,102,49,8,9,hair,0,0,0,k*(-.089+stress*.431));
       piece(post,k*69,-32,101,31,9,9,soft(skin,.887))
    }
    piece(post,0,-14,104,19,35,16,soft(skin,.933));
    piece(post,0,-54,101,47,9+stress*13,8,0xab5546);
    for(let k of sides)piece(post,k*24,-51,101,12,8,9,0xab5546,0,0,0,k*.37)
 }
 function cluster(c){
    const w=air?218:two?159:race?207:189,h=w*.386;
    const k=air?.21:two?.13:.02;
    place(consoleM,deck,0,two?49:5,two?108:-2,two?.928:1,0,-k);
    piece(consoleM,0,0,-1,w+45,h+20,37,ink);
    piece(consoleM,0,-1,9,w+31,h+17,23,body);
    piece(consoleM,0,0,18,w+18,h+14,13,steel);
    piece(consoleM,0,0,24,w+14,h+10,11,ink);
    screen(consoleM,0,0,31,w,h,0,128,332,128);
    piece(consoleM,0,h*.5+10,13,w+24,9,57,coal);
    const warning=hp<.243,stopping=!c.rig&&brake>.25&&c.sp>=-.21;
    const rev=!c.rig&&c.sp<-.21;
    const revbar=race?max(startBand(c),clamp((v/(c.def?.speed||35)/1.34*6.91)%1+max(0,c.engineLoad||0)*.091)):0;
    const meter=stopping||revbar>.944?red:rev?ice:warning?orange:air?led:edge;
    piece(consoleM,0,h*.5+9,41,w*.592,3.7,3,meter,stopping?1:.589);
    if(race||air||kind===3||two){
       const count=two?3:6,flow=race?revbar:max(startBand(c),clamp(v/(c.def?.speed||[1,20,16,34][c.support])/1.33));
       for(let k of sides){
          for(let i=0;i<count;i++){
             const q=k*(w*.278+6.67+i*6.86),active=i<flow*count;
             const hue=stopping?red:rev?ice:warning?orange:active?(i>count-2?orange:led):coal;
             piece(consoleM,q,h*.5+9,43,4.65,4.7,3,hue,active||stopping||rev||warning?.98:.219)
          }
       }
    }
    if(!two){
       for(let k of sides){
          piece(consoleM,k*(w*.5+17),0,15,13,h+12,16,coal,0,0,0,-k*.083);
          piece(consoleM,k*(w*.5+14),8,24,4,h*.724,6,paint,.38);
          piece(consoleM,k*(w*.5+17),-h*.416,26,4.1,4,3,alloy)
       }
    }
 }
 function vent(m,x,y,z,r=1){
    place(post,m,x,y,z,r);
    piece(post,0,0,0,117,56,13,steel);
    piece(post,0,0,6,109,51,11,ink);
    for(let j=-1;j<2;j++)piece(post,0,j*11,11,96,5,7,slate,0,0,-.23);
    piece(post,-11,0,17,17,10,6,alloy)
 }
 function info(x,y,z,scale,angle,reverse){
    place(post,deck,x,y,z,scale,angle,-.087);
    piece(post,0,0,-10,177,118,25,ink);
    piece(post,0,0,1,159,114,14,steel);
    piece(post,0,0,7,152,106,13,coal);
    if(reverse){
       // The same rear strip is inset here while backing up. Guide arms respond
       // to steering. The clearance between obstacles is deliberately not inferred.
       screen(post,-5,2,14,133,86,148,0,216,126);
       for(let k of sides){
          const x=-5+43*k,u=-5+23*k+11*spin;
          bar(post,x,-35,u,1,16,2.1,.72,teal,.96);
          for(let i=0;i<3;i++){
             const q=-5+k*(24+i*9)+spin*(10-i*4);
             piece(post,q,-1-i*14,16.7,9.7,2.68,.96,i===2?red:i?gold:teal,.94)
          }
       }
       piece(post,-5,-40,18,31,3,2,red,.981)
    }else screen(post,-5,0,14,125,91,336,128,176,128);
    for(let i=0;i<3;i++)piece(post,65,27-26*i,16,8,13,6,i===0?led:i===1?edge:paint,.73)
 }
 function deckBody(c){
    if(two)return;
    const X=(A+26)/s;
    const high=marine?39:air?46:race?18:0;
    piece(deck,0,-299,-41,X*2.3,527,78,ink);
    piece(deck,0,-135+high,-17,X*2.18,165,57,body);
    piece(deck,0,-81+high,-26,X*2.22,82,89,coal,0,0,-.088);
    piece(deck,0,-84+high,19,X*2.28,14,6,edge,.249);
    piece(deck,0,-101+high,16,X*2.36,11,8,ink);
    for(let k of sides){
       const x=k*(X+135)*.5,L=X-116;
       const y=air?-34:marine?-12:-32,r=k*(air?.158:marine?.077:race?.038:.015);
       piece(deck,x,y,-34,L,42,69,body,0,0,0,r);
       piece(deck,x,y+16,-17,L,19,35,marine?edge:slate,0,0,0,r);
       piece(deck,x,y+13,6,L,7,16,kind===6||id===4?paint:coal,0,0,0,r);
       piece(deck,x,y-24,12,L,16,6,paint,.458,0,0,r);
       piece(deck,x,y-29,18,L,2.5,3,edge,.472,0,0,r);
       if(!Tall&&(race||air||id===6)){
          piece(deck,k*298,-14,17,244,4,4,led,.877,0,0,r);
          for(let i=0;i<6;i++)piece(deck,k*(342+i*14),-66,25,6,24,11,i<3?paint:slate,.32,0,0,-.401)
       }
       if((id===4||kind===5||id===14)&&!Tall){
          piece(deck,k*232,-24,19,79,22,18,steel);
          for(let i=0;i<4;i++)piece(deck,k*(207+i*16),-22,29,8,22,6,i%2?paint:ink,.246,0,0,-.454)
       }
       if(!Tall){
          piece(deck,k*146,-25,11,52,76,47,coal,0,0,0,k*.414);
          piece(deck,k*159,-28,31,13,68,9,edge,.212,0,0,k*.48);
          if(k<0&&A/s>454)vent(deck,-328,-54,19,.98);
          if(k>0&&A/s>682)vent(deck,546,-58,20,1.21)
       }
    }
    if(id===19){
       for(let k of sides){
          bar(deck,k*107,46,k*155,74,-42,7,10,slate);
          bar(deck,k*155,74,k*198,77,-42,6,11,body);
          for(let j=0;j<5;j++){
             const X=k*(126+j*14.1),Y=44+j*5.2;
             piece(deck,X,Y,-36,8,4.5,6,(k<0?v:abs(c.vy||0)*3.46)>j*8?cyan:slate,.89,0,0,k*.392)
          }
       }
    }
    piece(deck,0,-57,7,396,103,32,ink);
    piece(deck,0,-32,-15,304,137,41,coal);
    if(!Tall&&!narrow){
       const x=kind===4?338:air?331:348;
       const y=kind===1||kind===6?28:compact?21:kind===4?19:air?16:3;
       if(kind===1){
          piece(deck,x,-21,33,79,92,44,ink);
          piece(deck,x,y+52,53,126,11,35,gold,.72)
       }
       info(x,y,68,kind===1?.844:kind===6?.864:air?.794:.772,-.091,!c.rig&&kind!==4&&kind!==5&&kind!==6&&c.sp<-.21);
       if(kind===6){
          for(let i=0;i<4;i++){
             piece(deck,x-53+36*i,-46,51,33,25,24,coal);
             piece(deck,x-53+36*i,-41,66,24,7,8,[red,blue,teal,gold][i],c.siren&&i<2?.97:.608)
          }
       }else if(air||kind===5||kind===4){
          for(let i=0;i<5;i++)piece(deck,-368+32*i,6+13*(i%2),11,22,14,8,i%2?led:edge,.86);
       }
    }
    if((id===1||kind===4)&&!narrow){
       const u=id===1?paint:teal;
       for(let j=0;j<10;j++)piece(deck,-453+j*17,-3,12,12,9,7,j<v*.47?u:slate,.753)
    }
    if(kind===6||marine||id===4){
       for(let k of sides)for(let j=0;j<3;j++)piece(deck,k*(213+15*j),-42,35,7,16,6,j===0&&hp<.48?red:j===1?led:edge,.79)
    }
 }

 // A grip is assembled around a fixed contact. The wrist turns with it, the elbow
 // stays further out, so a tight turn never carries a forearm over the instruments.
 const joint=V(),shoulder=V(),elbow=V(),span=V(),up=V(0,1,0),jointM=M(),pivotQ=new T.Quaternion();
 function sleeve(a,b,tint,width){
    span.subVectors(b,a);
    const dist=span.length();
    if(dist<.01)return;
    pivotQ.setFromUnitVectors(up,span.multiplyScalar(1/dist));
    jointM.makeRotationFromQuaternion(pivotQ).setPosition(a);
    piece(jointM,0,dist*.5,0,width,dist+19,width,tint)
 }
 function hold(base,k,x,y,z,twist,size=1,barMode=false){
    const cloth=player.palette??0xe9ad33,skin=player.skin??0xefba81;
    const glove=race||air?0x202932:kind===6?navy:coal;
    const seam=kind===1||two?cloth:edge;
    const turn=clamp(twist,-.53,.53);
    const rollWrist=turn-k*(barMode?.296:.218)+brake*.043*k;
    const dx=k*(barMode?45:58),dy=barMode?-128:-158;
    const L=hypot(dx,dy),r=atan2(dx,-dy);
    place(arm,base,x,y,z,size,0,0,turn*.23);
    // The wheel drives the wrists. Each sleeve still ends at the shoulder,
    // even when viewed from above or with the controls scaled for touch.
    joint.set(dx*.79,dy*.80,74).applyMatrix4(arm);
    shoulder.set(k*214,-223,cabF+43);
    elbow.set(k*(262+25*min(1,abs(spin))),min(joint.y-43,-375),cabF-251);
    sleeve(joint,elbow,soft(cloth,.883),81*size);
    sleeve(elbow,shoulder,soft(cloth,.795),99*size);
    piece(arm,dx*.56,dy*.59,46,71,L*.86,71,cloth,0,0,-.48,r);
    piece(arm,dx*.793,dy*.803,74,81,69,82,soft(cloth,.817),0,0,-.478,r);
    piece(arm,dx*.337,dy*.349,31,73,14,73,edge,.157,0,-.381,r);
    piece(arm,dx*.262,dy*.274,27,67,25,65,glove,0,0,-.393,r);
    piece(arm,dx*.211,dy*.231,30,68,9,67,steel,.166,0,-.304,r);
    place(arm,base,x,y,z,size,k*-.22,.104,rollWrist);
    piece(arm,1,-8,13,72,78,52,glove);
    piece(arm,-k*3,7,34,59,50,20,slate);
    piece(arm,-k*4,8,44,46,36,8,glove);
    for(let j of sides)piece(arm,j*27,-9,33,14,55,16,soft(slate,.824),.117,j*-.41,.026,j*.099);
    for(let j=0;j<3;j++)piece(arm,k*(8+j*7),-14,43,3,11,4,steel,.213,0,0,k*.349);
    piece(arm,-k*6,16,48,27,5,4,seam,.653);
    piece(arm,-k*8,6,48,23,5,4,seam,.527);
    if(race||id===4){
       for(let i=0;i<3;i++){
          piece(arm,k*(17-i*3),22-i*12,49,5,9,4,paint,.589,0,0,k*-.34);
          piece(arm,k*(-19+i*12),-4,49,7,4,3,slate,.43)
       }
       piece(arm,0,-29,39,52,9,11,paint,.274);
       piece(arm,0,-35,38,49,3,9,steel,.294)
    }
    for(let i=0;i<4;i++){
       const u=(i-1.5)*16;
       piece(arm,u,29-abs(i-1.5)*3,7,14,31,39,glove,0,0,-.152);
       piece(arm,u,39-abs(i-1.5)*3,-6,14,18,29,two&&id===15?skin:steel,.045,0,-.309);
       piece(arm,u,27-abs(i-1.5)*3,31,13,9,9,carbon,.18);
       piece(arm,u,34-abs(i-1.5)*3,27,10,4,9,race?paint:steel,.171)
    }
    piece(arm,-k*36,-6,15,26,53,38,glove,0,0,-.083,k*.367);
    piece(arm,-k*42,15,5,22,25,31,two&&id===15?skin:slate,0,0,-.18,k*.291);
    piece(arm,-k*35,-8,34,13,26,10,soft(slate,1.092),0,0,-.048,k*.507)
 }
 function steering(c){
    const yacht=marine,large=kind===4||kind===3||id===14;
    const R=race?178:yacht?166:large?183:174;
    const half=race&&id!==2,segments=32,tube=large?27:race?27:yacht?20:24;
    const center=id===2?91:race?81:kind===4?91:large?93:88;
    const tilt=-.235-(kind===4?.057:0);
    place(helm,deck,0,-center,69,Tall?.931:1,0,tilt,0);
    const r=spin*(half?.357:race?.516:.794);
    place(controls,helm,0,0,0,1,0,0,r);
    piece(helm,0,-91,-44,108,203,89,ink);
    for(let i=0;i<segments;i++){
       const a=TAU*i/segments,b=TAU*(i+1)/segments,t=(a+b)*.5;
       if(half&&sin(t)>.748)continue;
       const u=R*cos(a),v=R*cos(b),y=R*sin(a),w=R*sin(b);
       const h=half?min(137,y):y,H=half?min(137,w):w;
       const rim=tube+(abs(cos(t))>.83?5:0);
       const color=abs(cos(t))>.826?(race?paint:large?rubber:slate):
            yacht?0x985d39:kind===3?0x172530:kind===4?0x1d3134:ink;
       piece(controls,(u+v)*.5,(h+H)*.5,0,rim,hypot(v-u,H-h)+2.8,tube+4,color,0,0,0,atan2(H-h,v-u)-HPI,disk);
       bar(controls,u*.971,h*.971,v*.971,H*.971,14,2.9,3.4,yacht?ivory:race?soft(paint,.83):i%3===0?steel:carbon,.203)
    }
    if(!half){
       piece(controls,0,R,.5,25,tube+2,tube+8,paint,.431);
       piece(controls,0,R,18,9,19,3,lit,.78)
    }else for(let k of sides){
       piece(controls,k*125,126,0,25,24,31,edge,.483,0,0,k*-.42);
       piece(controls,k*119,128,16,13,12,6,paint,.733,0,0,k*-.42)
    }
    for(let k of sides){
       const target=race?-28:large?1:-13;
       bar(controls,k*21,-16,k*(R-5),target,-1,42,29,coal);
       bar(controls,k*23,-12,k*(R-8),target+6,13,17,10,large?steel:race?paint:edge,.169);
       bar(controls,k*13,-27,k*66,-137,-4,26,27,slate);
       if(!yacht){
          piece(controls,k*99,target-3,16,51,37,16,ink);
          for(let j=0;j<3;j++)piece(controls,k*(84+j*13),target+3,26,7,5,4,j===1?led:alloy,.91);
          piece(controls,k*102,target-9,26,22,4,4,steel,.544)
       }else{
          dot(controls,k*82,-13,19,14,9,silver,.59)
       }
       if(large)piece(helm,k*153,5,-42,105,15,17,steel,0,0,0,k*.167);
       if(race){
          for(let j=0;j<5;j++){
             piece(controls,k*(113+j*8.9),target+21-j*.84,25,4.8,7.3,5,carbon,.164,0,0,k*.392);
             piece(controls,k*(103+j*8.7),target-20+j*.84,22,4.7,5,4,steel,.247,0,0,k*.392)
          }
          dot(controls,k*80,target+21,25,17,7,k>0?paint:edge,.57);
          dot(controls,k*80,target+21,31,8,4,k>0?gold:slate,.357);
          piece(helm,k*141,58,-29,27,91,13,steel,0,0,.082,k*-.321);
          piece(helm,k*132,89,-13,22,26,7,slate,0,0,.068,k*-.321);
          piece(helm,k*132,89,-8,12,3,4,ice,.88);
          if(k>0)piece(helm,k*132,89,-8,3,12,4,ice,.88)
       }
       const t=spin*(half?.284:.392),gx=k*(R-4)*cos(t)-35*sin(t),gy=k*R*sin(t)+35*cos(t);
       hold(helm,k,gx,gy+3,12,t,.954)
    }
    if(race||large){
       piece(controls,0,-12,13,120,77,51,ink);
       piece(controls,0,-7,36,102,56,16,body);
       piece(controls,0,13,46,68,5,6,paint,.47)
    }else{
       dot(controls,0,-13,17,114,27,steel);
       dot(controls,0,-13,35,99,21,coal)
    }
    for(let k of sides)bar(controls,0,-6,k*23,-21,49,8,5,edge,.77);
    piece(controls,0,-24,49,13,7,6,paint,.68);
    if(race||large)for(let j of sides){
       dot(controls,43*j,-12,47,7,3,alloy,.489);
       piece(controls,34*j,-27,47,16,4,3,slate,.411,0,0,j*.149)
    }
 }
 function sticks(c){
    const tracked=kind===5,jet=kind===10;
    for(let k of sides){
       const rate=tracked?spin*k:jet?spin*.688:spin*k*.43;
       const boost=tracked?c.boom||0:clamp(abs(c.vy||0)/13);
       const x=k*(jet?197:207)+spin*(tracked?13:27);
       const y=-58+rate*42+boost*16*(k>0?1:-1);
       place(controls,deck,x,y,92,1,0,-.109,-rate*.26);
       piece(controls,0,-78,0,43,216,52,ink);
       piece(controls,0,-75,-3,17,102,62,steel);
       piece(controls,0,18,0,55,134,52,slate);
       piece(controls,0,36,15,62,87,44,coal);
       piece(controls,-k*9,73,21,74,43,41,ink);
       dot(controls,-k*24,76,44,19,9,k>0?orange:led,.81);
       piece(controls,k*6,75,44,21,11,7,steel,.5);
       piece(controls,0,48,32,41,6,6,edge,.407);
       if(jet)bar(controls,0,-48,-k*163,-35,-14,34,42,body);
       hold(controls,k,0,-3,14,-k*.071,.997,true)
    }
    if(jet){
       piece(deck,0,-105,48,246,61,61,ink);
       for(let j=-4;j<=4;j++)piece(deck,j*19,-83,89,14,8,13,abs(j)<=v/11?led:slate,.922)
    }else if(tracked){
       for(let k of sides){
          piece(deck,k*104,-103,51,39,72,49,ink);
          piece(deck,k*104,-81,75,17,21,13,k>0?paint:edge,.587);
          piece(deck,k*104,-117,75,17,21,13,dark)
       }
    }
 }

 function bars(c){
    const scooter=id===16,bike=id===20||id===21,tour=id===21;
    const dist=Tall?180:tour?284:bike?231:scooter?214:221;
    const angle=spin*.046;
    place(controls,deck,0,-27,39,1,-.096*spin,-.092,angle);
    if(bike){
       const trim=tour?silver:slate;
       // Clip-on bars and a short sculpted fairing, or the raised chrome
       // bars, polished tank consoles and round gauges of the cruiser.
       for(const k of sides){
          piece(controls,k*75,-217,-12,171,265,137,paint,0,0,-.133,k*.227);
          piece(controls,k*113,-152,51,19,135,8,tour?gold:ivory,.198,0,-.11,k*.249);
          piece(controls,k*102,-56,9,91,57,56,trim);
          dot(controls,k*108,-54,47,37,17,tour?slate:gold);
          dot(controls,k*108,-54,59,21,12,steel);
          dot(controls,k*108,-54,68,11,9,carbon);
          if(tour){
             bar(controls,k*48,-122,k*146,-21,-29,35,32,silver);
             dot(controls,k*148,42,3,69,23,silver);
             dot(controls,k*148,42,19,58,17,ink);
             for(let j=0;j<9;j++){
                const a=(j-4)*.514;
                piece(controls,k*148+sin(a)*23,42+cos(a)*23,34,3,6,3,cream,.8,0,0,-a)
             }
             const speed=clamp(v/41),rev=clamp(.127+speed*.49+(speed*6.91%1)*.303+.104*(c.engineLoad||0));
             const a=(k>0?speed:rev)*4.1-2.04;
             bar(controls,k*148,42,k*148+sin(a)*21,42+cos(a)*21,36,3.6,3.6,gold,.87)
          }else{
             bar(controls,k*98,-84,k*168,91,-75,62,14,paint);
             bar(controls,k*115,-63,k*201,88,-71,13,12,ice);
             bar(controls,k*138,-56,k*214,67,-78,29,23,ink)
          }
       }
       piece(controls,0,-222,48,tour?121:58,296,38,trim);
       dot(controls,0,-169,76,99,19,silver);
       dot(controls,0,-169,91,76,12,ink);
       piece(controls,0,-173,104,39,12,6,steel)
    }else if(!scooter){
       place(post,deck,0,-47,-191,1.023,spin*.137,.252);
       piece(post,0,-65,0,439,21,298,slate);
       for(let n=-6;n<=6;n++)piece(post,n*32,4,-102,9,153,9,carbon);
       piece(post,0,73,-101,449,17,21,paint);
       piece(post,0,24,-101,443,8,8,slate);
       piece(post,0,73,97,448,17,19,paint);
       for(let k of sides){
          piece(post,k*214,73,0,18,18,205,paint);
          piece(post,k*192,-1,-4,11,153,11,steel,0,0,0,.227*k)
       }
       piece(controls,0,-318,0,57,640,48,steel);
       piece(controls,0,-43,0,78,87,71,paint);
       dot(controls,0,-37,47,27,22,alloy);
       for(let k of sides)bar(controls,k*114,-9,k*62,-103,-7,7,6,ink)
    }else{
       piece(controls,0,-161,-21,437,225,133,paint);
       piece(controls,0,-351,-13,361,281,106,body);
       piece(controls,0,-564,16,284,354,146,coal);
       piece(controls,0,-217,51,149,92,122,body);
       for(let k of sides){
          bar(controls,k*194,-124,k*124,-323,58,31,15,edge);
          bar(controls,k*168,-153,k*104,-329,64,11,8,paint)
       }
       dot(controls,0,-197,115,67,19,alloy);
       dot(controls,0,-197,127,53,11,ink);
       piece(controls,0,-197,135,33,8,5,steel,.214,0,0,.649);
       piece(controls,0,-91,11,363,97,117,body);
       piece(controls,0,-53,28,316,61,75,edge);
       piece(controls,0,-19,3,273,102,67,paint)
    }
    for(let k of sides){
       const y=(tour?22:-9)-spin*k*19;
       bar(controls,0,-36,k*(dist-49),y,-3,28,31,alloy);
       bar(controls,k*(dist-75),y,k*(dist+47),y,0,44,43,ink);
       piece(controls,k*(dist+49),y,1,16,49,49,paint,.319);
       piece(controls,k*(dist-63),y,2,42,62,53,coal);
       piece(controls,k*(dist-62),y+8,29,22,10,9,k>0?red:teal,.811);
       piece(controls,k*(dist-62),y-12,29,18,11,7,steel);
       bar(controls,k*(dist-52),y+22,k*(dist+26),y+59-18*brake,-8,13,15,alloy);
       if(scooter||bike){
          const u=k*(dist+(Tall?73:compact&&W<865?106:153)),V=Tall?136:115;
          const end=u-k*(bike?36:0),cap=V-(bike?26:0);
          bar(controls,k*(dist-61),y+12,end,cap,bike?-77:-58,13,17,ink);
          bar(controls,k*(dist-63),y+14,end,cap,bike?-68:-49,4,6,alloy,.163);
          viewMirror(controls,u,V,-60,111,71,k>0?293:0,219)
       }else if(k<0){
          dot(controls,-dist+84,y+28,12,52,39,alloy);
          dot(controls,-dist+84,y+28,34,39,12,ice);
          dot(controls,-dist+84,y+28,43,12,7,steel)
       }
       hold(controls,k,k*dist,y,17,0,.96,true)
    }
 }

 // The cockpit and detailed exterior sample the same phase. Paused simulation
 // time cannot advance the blades. Parked cars stay still without a driver.
 const blades=new WeakMap(),atRest={phase:0,angle:0,trail:0};
 function wiper(c,rain){
    const id=c.rig?16+c.support:c.style;
    if(id===11)return atRest;
    const active=rain>.058&&(c===vehicle||c.driver||c.bot||c.response||abs(c.sp)>.43);
    let r=blades.get(c);
    if(!r&&!active)return atRest;
    const dt=r?sim-r.last:1e4;
    if(!r||dt<0||dt>.711){
       if(!active)return atRest;
       r={phase:0,angle:0,trail:0,last:sim,rate:1,park:c===vehicle?.331:.163+id*.0425};
       blades.set(c,r)
    }else if(dt>0){
       r.last=sim;
       if(!r.phase&&active){
          r.park-=dt;
          if(r.park<=0){r.phase=.001;r.rate=1/(1.477-.687*rain-.169*clamp(abs(c.sp)*.031))}
       }
       if(r.phase>0){
          r.phase+=dt*r.rate;
          if(r.phase>=1){
             r.phase=0;r.park=.093+4.2*pow(1-clamp(rain*1.17),2.21)
          }
       }
       r.angle=(.5-.5*cos(TAU*r.phase))*(id===8||id===9||id===11||id===14||id===18?1.528:1.469);
       r.trail=max(r.angle/1.46,r.trail-dt*(.723+.646*rain))
    }
    return r
 }
 // Separate optical layer, behind the dashboard but in front of the road. Each bead
 // lives in pane coordinates until gravity, airflow, evaporation or a blade removes it.
 // No scene copy or full-screen postprocess. The two blades share the bead draw.
 const pane=(()=>{
    const capacity=1432,N=1320,stride=7;
    const field=new Float32Array(N*stride),range=new Float32Array(12);
    let mesh,layout,attrs,blend=0,phase=0,pos=0,frames=0,
        count=0,active=0,seedWet=31479,oldAspect=0;
    const lens={value:new T.Vector4(1,1,1,1)};
    function rng(){seedWet=(Math.imul(seedWet,1664525)+1013904223)>>>0;return seedWet/4294967296}
    function prepare(){
       const geo=new T.PlaneGeometry(1,1);
       layout=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4);
       attrs=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4);
       for(let b of [layout,attrs])b.setUsage(T.DynamicDrawUsage);
       geo.setAttribute('shape',layout);geo.setAttribute('film',attrs);
       const mat=new T.ShaderMaterial({transparent:true,depthTest:true,depthWrite:false,
         uniforms:{lens,tone:sun},vertexShader:`
           attribute vec4 shape,film;
           uniform vec4 lens;
           varying vec2 tile;
           varying vec4 bead;
           void main(){
              tile=position.xy*2.;
              vec2 axis=shape.zw;
              vec2 normalDir=normalize(vec2(axis.y,-axis.x));
              vec2 p=shape.xy+axis*tile.y+normalDir*(tile.x*film.x);
              gl_Position=projectionMatrix*viewMatrix*vec4(p*lens.x,lens.y,1.);
              bead=film;
           }`,
         fragmentShader:`
           varying vec2 tile;
           varying vec4 bead;
           uniform vec4 lens,tone;
           void main(){
              float day=tone.x;
              float alpha=bead.y;
              vec3 dye;
              if(bead.z<.5){
                 // Dark refracting upper rim and inverted sky highlight, fading into a
                 // narrow tail. Only bead-sized quads are shaded, never empty glass.
                 vec2 q=vec2(tile.x,(tile.y+1.)*bead.w-1.);
                 float r=length(q*vec2(1.+.082*q.y,.958));
                 float spec=1.-smoothstep(.103,.341,length(q-vec2(-.31,.389)));
                 float lower=smoothstep(-.23,.5,-q.y);
                 float rim=smoothstep(.413,.936,r);
                 float cover=1.-smoothstep(.779,1.068,r);
                 float tail=(1.-smoothstep(.05,.209,abs(q.x)))*smoothstep(.69,1.,q.y)*(1.-tile.y)*.394;
                 dye=mix(vec3(.067,.137,.235),vec3(.724,.866,.953),lower);
                 dye+=vec3(.37,.31,.23)*spec+vec3(.137,.181,.226)*rim*lower;
                 dye=mix(dye,vec3(.69,.855,.92),clamp(tail*1.6,0.,1.));
                 dye*=mix(vec3(.662,.795,.945),vec3(1.),day);
                 alpha*=min(.953,cover*(.227+.396*rim+.189*lower+.721*spec)+tail);
              }else if(bead.z<1.5){
                 float edge=smoothstep(.56,.89,abs(tile.x));
                 dye=mix(vec3(.045,.078,.119),vec3(.169,.219,.266),.23+.77*day);
                 dye=mix(dye,vec3(.043,.064,.091),edge);
                 dye+=vec3(.164,.208,.236)*(1.-smoothstep(.09,.241,abs(tile.x+.33)))*(.37+.63*day);
              }else if(bead.z<2.5){
                 dye=vec3(.054,.086,.124)*(.64+.36*day);
              }else if(bead.z<3.5){
                 float r=length(tile);
                 float rim=smoothstep(.63,.78,r)-smoothstep(.78,.939,r);
                 dye=mix(vec3(.082,.131,.181),vec3(.341,.418,.481),rim)*(.54+.46*day);
                 alpha*=1.-smoothstep(.869,1.,r);
              }else{
                 dye=mix(vec3(.311,.571,.747),vec3(.732,.921,1.),day);
                 alpha*=(1.-abs(tile.x))*(1.-abs(tile.y));
              }
              float blink=tone.w*.17;
              dye+=vec3(max(blink,0.),.019,max(-blink,0.));
              gl_FragColor=vec4(dye,alpha);
           }`
       });
       mesh=new T.InstancedMesh(geo,mat,capacity);
       mesh.count=0;mesh.frustumCulled=false;mesh.renderOrder=1;
       cab.add(mesh)
    }
    function mark(x,y,u,w,r,alpha,kind,stretch=1){
       layout.setXYZW(count,x,y,u,w);
       attrs.setXYZW(count,r,alpha,kind,stretch);count++
    }
    function line(x,y,u,w,r,alpha,kind){
       mark((x+u)*.5,(y+w)*.5,(u-x)*.5,(w-y)*.5,r,alpha,kind)
    }
    function rotor(x,y,a,b,i){
       const s=sin(a),c=cos(a),q=sin(b),r=cos(b),sign=i===0?1:-1;
       const j=i*6;
       range[j]=x;range[j+1]=y;range[j+2]=c*sign;range[j+3]=s;
       range[j+4]=r*sign;range[j+5]=q
    }
    function sweep(j,R,fade){
       const x=range[j],y=range[j+1],u=range[j+4],w=range[j+5],k=j===0?1:-1;
       const a=x+R*u*.16,b=y+R*w*.16,g=x+R*u,h=y+R*w;
       const p=x+R*u*.569,q=y+R*w*.569;
       const J=clamp(R/606,.55,1.21),mx=x+R*u*.229+w*19*J*k,my=y+R*w*.229-u*19*J*k;
       line(a,b,g,h,5.4*J,fade,2);
       line(a+w*3*J*k,b-u*3*J*k,g+w*3*J*k,h-u*3*J*k,2.61*J,fade*.88,1);
       line(a+w*8*k,b-u*8*k,g+w*8*k,h-u*8*k,4*J,fade*.483,4);
       line(x,y,mx,my,7.1*J,fade,1);
       line(mx,my,p,q,5.3*J,fade,1);
       mark(p,q,0,10.5*J,10.5*J,fade,3);
       mark(mx,my,0,7.7*J,7.7*J,fade,3);
       for(let k of sides){
          line(p,q,p+k*u*R*.24,q+k*w*R*.24,3.1*J,.947*fade,1);
          const X=p+k*u*R*.179,Y=q+k*w*R*.179;
          mark(X,Y,0,5.5*J,5.5*J,fade,3)
       }
    }
    function reset(){
       field.fill(0);count=active=0;blend=phase=pos=0;frames=0;
       oldAspect=A;seedWet=53681+id*907;
       if(mesh)mesh.visible=false
    }
    function draw(c,t,renew){
       const rain=typeof rainPower==='function'?clamp(+rainPower()||0):0;
       if(two){if(mesh&&mesh.visible)reset();oldAspect=0;return}
       if(renew||abs(A-oldAspect)>27.5)reset();
       if(renew)t=0;
       t=clamp(t,0,.121);
       if(!rain&&blend<=.002&&phase===0){
          if(mesh&&mesh.visible)reset();
          return
       }
       if(!mesh)prepare();
       mesh.visible=true;count=0;frames++;
       blend=frames===1?rain:damp(blend,rain,rain>blend?4.873:1.643,t);
       const speed=clamp(v*.031);
       const windshield=!(marine||id===11||id===19);
       const fast=kind===4||id===14||id===18||kind===5;
       const idle=.041,offset=clamp(.073*A,33,55);
       const pivot=B+2-(Tall?10:0),R=clamp(A-offset*.81,544,fast?641:609);
       const last=pos;
       const fade=.966-.063*speed;
       if(windshield){
          const arm=wiper(c,rain);phase=arm.phase;pos=arm.angle;
          for(let j=0;j<2;j++){
             const k=j===0?1:-1;
             rotor(k*offset,pivot,idle+last,idle+pos,j)
          }
       }
       const top=marine?-45:488,bottom=marine?B-37:B-56;
       const density=clamp((A/888)*(.13+.87*blend)*(marine?.35:air?.692:1),.032,1.3);
       const n=min(N,floor(921*density));
       const newBirth=frames===1||active===0;
       if(n<active)field.fill(0,n*stride,active*stride);
       active=n;
       const V=1-.67*speed*(air?.89:1);
       const swept=windshield&&fade>.043&&abs(pos-last)>.00012,lo=R*R*.026,hi=R*R*1.022;
       const amount=(.651+.305*blend);
       outer:for(let j=0;j<n*stride;j+=stride){
          let age=field[j+3]+t;
          if(age<0){field[j+3]=age;continue}
          if(age>=field[j+4]){
              if(!rain||rng()>.66+.34*rain){
                 field[j+3]=-.047-rng()*.234;continue
              }
              field[j]=(rng()*2-1)*A;
              field[j+1]=bottom+rng()*(top-bottom);
              field[j+2]=(.94+pow(rng(),2.47)*4.68)*clamp(A*.0013,.66,1.185);
              field[j+4]=(.83+rng()*4.486)*(.88+.33*V);
              field[j+5]=rng()*.43+.102;
              field[j+6]=rng()*2-1;
              age=newBirth?field[j+4]*rng()*.73:.002
          }
          field[j+3]=age;
          const f=age/field[j+4],r=field[j+2],s=field[j+6];
          const slide=clamp((f-field[j+5])*4);
          const drift=(.58+r*r*.147)*(1+slide*slide*23)*(1+speed*.96);
          const slope=clamp(field[j]/A,-1,1)*speed*(air?1.4:.684)+spin*.279+s*.102;
          const rise=air||marine?speed*1.72-1:speed*.724-1;
          const x=field[j]+=slope*t*drift;
          const y=field[j+1]+=rise*t*drift;
          if(abs(x)>A+7||y>top||y<bottom){
             field[j+4]=0;continue
          }
          if(swept){
             const g=x<0?6:0;
             const a=x-range[g],b=y-range[g+1],d=a*a+b*b;
             if(d>lo&&d<hi&&b>=-2){
                const h=a*range[g+3]-b*range[g+2],H=a*range[g+5]-b*range[g+4];
                if(h*H<0||abs(H)<5.8+r){
                   field[j+4]=0;field[j+3]=-.139-rng()*(2.147-1.511*rain);
                   continue outer
                }
             }
          }
          if(marine&&y>-31-124*clamp((abs(x)/A-.49)*2.02))continue;
          const central=clamp((x*x+y*y-31*31)/25026);
          const alpha=amount*central*min(1,age*8.1,(1-f)*5.432)*clamp((blend+.018)*6.14);
          if(alpha<.025)continue;
          const width=r*(.752+.39*f);
          const tail=clamp((drift-3)*.089,0,7.2);
          const len=1+tail,dy=rise>0?-1:1;
          mark(x-slope*width*tail,y+dy*width*tail,-slope*width*len,dy*width*len,width,alpha,0,len);
       }
       if(windshield&&fade>.01){
          sweep(0,R,fade);sweep(6,R,fade)
       }
       mesh.count=count;
       lens.value.set(1+171/cabF,-171,blend,speed);
       for(let b of [attrs,layout]){
          b.clearUpdateRanges();if(count)b.addUpdateRange(0,count*4);b.needsUpdate=true
       }
    }
    return {draw}
 })();

 function draw(c){
    if(!c||c!==vehicle||modeCam!==1||viewer||gate==='home'||mutedUI||director?.cinema||director?.t>3.68||c.dead)return false;
    id=c.rig?16+c.support:c.style;
    const spec=codes[id];if(!spec)return false;
    if(!solid)init();
    kind=spec[0];paint=spec[1];led=spec[2];body=spec[3];edge=spec[4];
    two=kind===7;marine=kind===8;air=kind>=9;race=kind===2||id===20||id===21;
    if(two||id===4||race)paint=c.color??paint;
    sky=uniforms.cycle.value.z;v=c.rig?abs(c.sp||0):hypot(c.sp||0,c.slip||0);
    hp=c.hullMax>0?clamp(c.hull/c.hullMax):clamp(1-(c.dmg||0)/26);
    const target=c.rig?clamp((c.roll||0)/(marine?.127:id===18?.216:.61),-1,1):
          clamp((c.turn||0)*2.261,-1,1),stop=clamp((c.brake||0)*6);
    let uid=serials.get(c);if(!uid){uid=++serial;serials.set(c,uid)}
    const t=sim-last,reset=uid!==unit||lastType!==id||t<0||t>.42;
    if(reset){
       unit=uid;lastType=id;spin=target;brake=stop;hit=0;life=hp;clock=-99
    }else if(t>0){
       spin=damp(spin,target,11.4,t);
       brake=damp(brake,stop,15,t);
       hit=max(0,hit-t*3.87);
       if(hp<life-.002)hit=clamp(.27+(life-hp)*5.33);
       life=hp
    }
    last=sim;
    for(let m of pools)m.count=0;
    const ratio=W/H;
    A=clamp(ratio*500,644,943);Tall=ratio<.839;narrow=ratio<1.288;compact=H<497;
    busy=!!(guard?.boss||guard?.alarmTime>0||guard?.phase==='alarm');
    pose(c);
    s=clamp(ratio*1.06,.56,1.026);
    if(touchUI)s*=Tall?.933:.963;
    B=(Tall?-158:compact?-194:-197)+(id===20?17:id===21?3:two?-17:air?-5:0);
    const pulse=kind===6&&c.siren?(floor(sim*4.12)%2?1:-1)*(.611+.239*cos(sim*21)):0;
    const cy=uniforms.cycle.value;sun.value.set(cy.x,cy.y,hit,pulse);
    // Mirrors normally tick at 12 Hz. Refresh the same atlas earlier if an
    // instrument would otherwise lag through a brake, direction or health change.
    const delta=abs(round(v*3.6)-dialSpeed),age=sim-clock;
    if(age>.083||age<0||reset||age>.034&&startBand(c)>.001||statusMode(c)!==dialMode||round(hp*100)!==dialHealth||
       delta>2||delta&&age>=(touchUI?.046:.029))atlas(c);
    pane.draw(c,t,reset);
    if(!two)windows(c);
    surround(c);rider(c);
    anchor(deck,0,B,-33,s,.021);
    if(two)bars(c);
    else{
       deckBody(c);
       if(c.rig&&typeof RigRide!=='undefined')RigRide.panel?.(c,deck,piece,bar,dot,A/s,Tall||narrow);
       if(kind===5||air)sticks(c);
       else steering(c)
    }
    cluster(c);
    for(let m of pools){
       for(let a of [m.instanceMatrix,m.instanceColor,m.detail]){
          a.clearUpdateRanges();if(m.count)a.addUpdateRange(0,m.count*a.itemSize);
          a.needsUpdate=true
       }
    }
    renderer.clearDepth();renderer.render(cab,eye);
    return true
 }
 // True in-vehicle eye points. The body pose moves beneath a lightly isolated
 // seat. Forward direction, free-look angles, FOV and input still belong to the
 // normal game camera. The original view remains the fallback for large vehicles.
 const eyeHeight=[1.269,1.268,1.107,1.493,1.514,1.126,1.127,1.466,0,0,0,0,1.271];
 function roadEye(c,t,o){
    if(c?.def?.motorbike&&!viewer&&!director)return Motorbikes.eye(c,o);
    if(!c||c.rig||c.dead||c!==vehicle||viewer||director||mutedUI||typeof GaragePlus==='undefined')return false;
    const h=eyeHeight[c.style];if(!h)return false;
    // The chase camera can lag a corner, but the dashboard moves with the
    // car. Recover only the last few degrees of automatic forward tracking.
    // Manual look, aiming and a stationary driver's view never get recentered.
    if(lookFree<=0&&abs(c.sp)>2.1&&!aiming&&t>0){
       const gap=ang(driveCam,c.a),r=clamp((.712-abs(gap))/.495);
       driveCam+=gap*(1-exp(-11.3*t*r*r*(3-2*r)))
    }
    const si=sin(c.a),co=cos(c.a),sports=c.style===2||c.style===5||c.style===6;
    const offset=sports?-.248:-.286,front=c.style===4?.127:sports?-.018:.081;
    const grade=c.roadSight??c.roadAngle??0,p=c.pitch||0,r=c.roll||0;
    const dy=clamp((c.heave||0)*.917+sin(p)*front+sin(r)*offset*.461,-.142,.162);
    camera.position.set(c.x+si*front+co*offset,c.y+h+dy,c.z-co*front+si*offset);
    camera.rotation.set(clamp(o.p+.146+grade*.274+clamp(p-grade,-.106,.111)*.207,-1.03,.83),
       -driveCam,clamp(-r*.243,-.041,.041),'YXZ');
    c.eyeAt=sim;return true
 }
 return {draw,wiper,roadEye}
})();
function drawCab(c=vehicle){return CabView.draw(c)}
// CABVIEW END
