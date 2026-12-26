 let roadX=0,roadZ=0,roadY=0,roadGeneration=0,roadPulse=-90;
 const roadAnchor=new WeakMap();
 const flora=[],skyline=[],plainSky=[],nearRoad=[];
 // Read the initial broad phase without touching its visit stamps. The same tree
 // occupies multiple cells. Its centre cell contributes exactly one mirror silhouette.
 // Cache nearby centre lines, matching lane widths and directions. The hood, mirrors and instruments
 // stay in a single foreground pass. The mirror uses the instrument canvas at its own refresh rate.
 const rearLanes=[],rearTowers=[],rearPoly=new Float64Array(8);
 // A single depth on each two-pixel column masks actors and trees behind the facing buildings.
 const rearDepth=new Float32Array(256);
 const mirrorEye=()=>id===8||id===14?2.04:id===9||id===10||id===11||id===13?1.86:id===15||id===16?1.65:id===20||id===21||(id>=40&&id<=44)?1.46:1.336;
 const obscured=(x,z,pad=.44)=>x>0&&x<512&&rearDepth[x>>1]+pad<z;
 let rearLegs=0;
 // At most the surrounding nine tiles contribute to a new-area mirror.
 // Never iterate through the city network while rendering a cockpit.
 function mirrorDistrict(c){
    const {tiles,tileSpan,id:tileKey}=CDRoads;
    const x=floor(c.x/tileSpan),z=floor(c.z/tileSpan);
    for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++){
      const t=tiles.get(tileKey(i,j));if(!t)continue;
      for(const b of t.lots)if(b.h>c.y+1.9&&abs(b.x-c.x)<326&&abs(b.z-c.z)<326)plainSky.push(b);
      for(const s of t.lines){
        if(s.k<0)continue;
        const dx=c.x-s.a[0],dz=c.z-s.a[1],u=s.co,v=s.si;
        const at=clamp(dx*u+dz*v,0,s.len);
        const r=dx-u*at,h=dz-v*at,dist=r*r+h*h;
        if(dist>162**2||abs(c.y-s.y-s.dy*at/s.len)>1.68+.022*sqrt(dist))continue;
        const q=rearLanes[rearLegs]||(rearLanes[rearLegs]={});
        q.x=s.a[0]-.12*u;q.z=s.a[1]-.12*v;q.u=u;q.v=v;q.len=s.len+.24;q.w=s.half;
        q.kerb=s.half+(s.y>.5?.29:1.28);q.aux=false;q.park=s.k>=6;
        q.one=s.r.oneway;q.count=max(1,min(6,q.one?s.r.lanes:round(s.r.lanes*.5)));q.t0=s.off-.12;
        rearLegs++
      }
    }
 }
 function mirrorStreets(c){
    rearLegs=0;plainSky.length=0;
    if(CDRoads.active&&CDTerrain.metro(c.x,c.y,c.z)){
       mirrorDistrict(c);
       if(c.x<west-162||c.x>east+162||c.z<north-162||c.z>coast+162||abs(c.y)>2)return
    }
    if(typeof RoadReal==='undefined'||c.x<west)return;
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
          q.x=a[0]+u*s0;q.z=a[1]+v*s0;q.u=u;q.v=v;q.len=s1-s0;q.w=w;q.aux=r.kind==='avenue';q.one=false;
          q.kerb=max(w+1.77,r.width*.5);q.park=r.kind==='park'||!!section;q.count=max(1,min(4,r.lanes||1));q.t0=s0;
          rearLegs++
       }
     }
    }
 }
 function mirrorMap(c,g,night,pole,D,top,si,co){
    if(!rearLegs||!CDTerrain.metro(c.x,c.y,c.z)&&(c.y< -1.12||c.y>3.35||c.x<west))return false;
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
       }else if(!m.one&&(!m.park||m.w>4.31))stripe(0,gold);
       if(m.w<(m.one?2.8:5.8))continue;
       const stride=m.aux?3.55:m.w/m.count;
       const phase=ceil(m.t0/9)*9-m.t0,first=m.forward<0?0:max(0,floor((-m.depth/max(.1,m.forward)-6)/9)*9-9);
       for(let j=phase+first;j<m.len;j+=9){
          const hz=m.depth+(j+2)*m.forward;if(hz< -m.w||hz>85)continue;
          if(m.one){
             for(let i=1;i<m.count;i++)tape(m,-.106,.106,-m.w+2*i*stride,white,j,min(m.len,j+4.164));
             continue
          }
          for(let i=1;i<m.count;i++)for(let dir of sides){
             const offset=(m.aux?2.67:0)+i*stride;
             if(abs(m.lateral+m.axis*j-offset*dir*m.forward)>1.39*hz+8)continue;
             tape(m,-.116,.116,offset*dir,white,j,min(m.len,j+4.164))
          }
       }
    }
    // Two actual street-facing sides per nearby block, with stacked windows and its surviving height.
    let count=0;
    for(let k=0;k<skyline.length+plainSky.length;k++){
       const city=k>=skyline.length,ix=city?k-skyline.length:skyline[k];
       const b=city?plainSky[ix]:houses[ix];
       if(!b||b.dead||!city&&!b.active||b.w<1.52||b.d<1.52)continue;
       const dx=b.x-c.x,dz=b.z-c.z,X=dx*co+dz*si,Z=dz*co-dx*si;
       const sn=city?-b.si:b.si||0,cs=b.co??1;
       const a=co*cs-si*sn,j=co*sn+si*cs;
       const w=city?b.w:b.w*.5,d=city?b.d:b.d*.5,rx=abs(w*a)+abs(d*j),rz=abs(j*w)+abs(a*d);
       if(Z+rz<=lim||Z-rz>276||abs(X)-rx>(Z+rz)*1.146)continue;
       const q=rearTowers[count]||(rearTowers[count]={});
       q.a=a;q.j=j;q.X=X;q.Z=Z;q.w=w;q.d=d;q.H=city?b.h-c.y:b.H*b.active/(b.levels||1);
       q.band=city?b.office:b.kind==='campusCourt'||b.kind==='campusTower'||b.kind==='spawn';q.tint=ix%3;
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
    if(roadAnchor.get(parts[0])===roadGeneration&&abs(roadX-c.x)<12&&abs(roadZ-c.z)<12&&abs(roadY-c.y)<1.4)return;
    roadX=c.x;roadZ=c.z;roadY=c.y;if(parts[0])roadAnchor.set(parts[0],++roadGeneration);flora.length=skyline.length=0;
    mirrorStreets(c);
    if(c.x>east+334||c.z<north-334||c.z>coast+334)return;
    if(c.x<worldLeft-334&&(c.x<CDTerrain.xilingLeft-334||c.x>CDTerrain.xilingFoot+334||c.z<CDTerrain.westJoin-334))return;
    const x=floor(c.x/4),z=floor(c.z/4);
    for(let i=x-26;i<=x+26;i++)for(let j=z-26;j<=z+26;j++){
       const key=cellID(i,j),ar=grid.read?grid.read(key):grid.get(key);if(!ar)continue;
       for(let k=0;k<ar.length;k++){
          const o=ar[k];
          if((o.type==='tree'||o.type==='pole'||o.type==='lamp')&&floor(o.x/4)===i&&floor(o.z/4)===j)flora.push(o)
       }
    }
    for(let j=0;j<houses.length;j++){
       const b=houses[j];if(b.H>2.07&&abs(b.x-c.x)<334&&abs(b.z-c.z)<334)skyline.push(j)
    }
 }
