  // Use two closed, UV-matched prisms per quad. Keep the shared diagonal
  // even on twisted panels and use a real basis for contact and cuts.
  function initSheets(){
    if(!sheets)sheets=[faceBatch(0),faceBatch(1)]
  }
  function panel(o,a,b,c,d,color,t=0,u=1,v=1,rank=4){
    for(let i=0;i<2;i++){
      const p=i?c:a,q=i?d:b,r=i?a:c;
      const x=V(...q).sub(V(...p)),y=V(...r).sub(V(...p)).addScaledVector(x,-.5);
      const n=V().crossVectors(x,y),area=n.length();if(area<.00001)continue;
      n.multiplyScalar((o.type==='floor'?.288:o.type==='wall'?.32:.12)/area);
      const m=M().makeBasis(x,y,n).setPosition(...p);
      const B=sheets[i],k=B.add(m,color,t,u,v,17);
      if(k>=0)o.draw.push({B,k,m,c:color,t})
    }
  }
  function bound(b,l,type,c,...p){
    let ax=1e5,az=1e5,ay=1e5,bx=-1e5,bz=-1e5,by=-1e5;
    for(let [x,y,z] of p){ax=min(x,ax);ay=min(y,ay);az=min(z,az);bx=max(x,bx);by=max(y,by);bz=max(z,bz)}
    const o=anchor(b,type,(ax+bx)*.5,(ay+by)*.5,(az+bz)*.5,bx-ax+.19,by-ay+.11,bz-az+.19,c,l);
    if(b&&hitTypes[type])b.left[l]=b.counts[l]+=hitTypes[type];
    return o
  }
  function beam(o,a,b,w,h,c,t=4,k=0,ext=.08){
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],q=hypot(x,z),d=hypot(q,y);
    if(d<.001)return;
    const tX=q>1e-5?z/q:1,tZ=q>1e-5?-x/q:0,L=(d+ext)/d;
    m1.set(tX*w, y*tZ*h/d, x*L,(a[0]+b[0])*.5,0,q*h/d,y*L,(a[1]+b[1])*.5,tZ*w,-y*tX*h/d,z*L,(a[2]+b[2])*.5,0,0,0,1);
    attach(o,stat,m1,c,t,1,1,k)
  }
  function face(b,dir){
    const a=dir*HPI,co=round(cos(a)),si=round(sin(a)),half=(si?b.d:b.w)/2,depth=(co?b.d:b.w)/2;
    const loc=(u,y,r)=>[co*u+si*(depth+r),y,co*(depth+r)-si*u];
    const xyz=(u,y,r=0)=>point(b,...loc(u,y,r));
    const block=(l,k,u,y,r,w,h,d,c,t=0,U=1,V=1)=>{
      if(b.kind!=='gallery'||k!=='wall'||w<8)return blockAt(b,l,k,...loc(u,y,r),w,h,d,c,t,a,U,V);
      // Keep the broad podium at the same distance tier as the upper wing.
      const [x,,z]=xyz(u,y,r),A=b.rot+a,X=abs(cos(A)),Z=abs(sin(A));
      const o=anchor(b,k,x,y,z,X*w+Z*d,h,Z*w+X*d,c,l);
      b.left[l]=b.counts[l]+=hitTypes[k];
      return body(o,x,y,z,w,h,d,c,t,A,0,0,U,V,4)
    };
    const put=(o,u,y,r,w,h,d,c,t=0,U=1,V=1,K=0,B=stat)=>body(o,...xyz(u,y,r),w,h,d,c,t,b.rot+a,0,0,U,V,K,B);
    const board=(l,u,y,r,w,h,id,col=ink)=>boardAt(b,l,...loc(u,y,r),w,h,id,a,col);
    return {b,a,dir,co,si,half,depth,loc,xyz,block,put,board}
  }
  function wall(f){
    const {b,dir,half,si,xyz,block,put,board}=f,n=si?44:36;
    const peak=[116,122,114,119][dir];
    const crest=t=>{
      const a=abs(t);
      return a<.694?mix(peak,99.6,.5-.5*cos(PI*a/.694)):99.6+14.4*pow((a-.694)/.306,1.67)
    };
    const edge=(t,j,add=0)=>{
      const a=abs(t),g=j*.2,h=j<=4?24+15.55*j:mix(86.2,crest(t)-7.4-8.1*a**5,j-4);
      return xyz(t*(half-2.8+21.6*g*a*a),h,-2.8+g*(5.8+15.8*a**3)+add)
    };
    const tip=(t,s=0)=>xyz(t*(half+27.3),crest(t)-s*(7.4+8.1*abs(t)**5),9.7+17.6*abs(t)**3-s*2.3);
    const rim=(t,k)=>xyz(t*(half-47),k?crest(t)-3.5:44,-47);
    const onEast=dir===1,doorWidth=si?31:15;
    for(let i=0;i<n;i++){
      const a=2*i/n-1,d=2*(i+1)/n-1,t=(a+d)/2;
      const L=2*half/n,x=t*half;
      const open=abs(x)<doorWidth;
      if(!open){
        const showroom=i%4!==0;
        const o=block(0,'wall',x,3.22,-1.65,L+.017,6.44,1.25,W,showroom?397:391,2,1);
        put(o,x,6.47,-.18,L+.04,.57,4.32,pearl,48);
        put(o,x,6.13,1.46,L,.092,.72,0xffe4a3,7);
        put(o,x-L*.5,3.1,-.63,.59,6.2,1.22,tan,48)
      }
      const base=block(1,'wall',x,15.22,-1,L+.04,17.56,2,0xb9d0db,391,1.1,2);
      for(let k=0;k<3;k++){
        const y=6.59+8.57*k;
        put(base,x,y,.27,L+.04,1.168,3.68,pearl,48,1,1,4);
        put(base,x,y-.48,2.19,L+.055,.139,.24,k===1?0xffda98:0xf6fbfa,7,1,1,3)
      }
      if(!(i%2))put(base,x,23.03,.31,L*.86,.69,.35,0x324c59,4);
      // A swept dark glass sail on each wing. Clipping the diagonal inside
      // every bay keeps both the mullions and the adjoining light face aligned.
      for(let j=0;j<5;j++){
        const A=edge(a,j),B=edge(d,j),C=edge(d,j+1),D=edge(a,j+1);
        const cutA=clamp((.987-abs(a))*8.95,j,j+1),cutD=clamp((.987-abs(d))*8.95,j,j+1);
        const o=bound(b,2+j,'wall',0x648198,A,B,C,D);
        const ca=edge(a,cutA),cd=edge(d,cutD),tint=onEast?0xe0edee:0xe6f0ea;
        const h=1;
        if(cutD>j||cutA>j)panel(o,A,B,cd,ca,tint,390,.5,h);
        if(cutD<j+1||cutA<j+1)panel(o,ca,cd,C,D,0xdeeaf5,390+1/128,.5,h);
        if(j<4){
          const shade=abs(t)>.987-(j+1)/8.95;
          if(!shade)beam(o,edge(a,j+1,.19),edge(d,j+1,.19),.52,.286,0xc4d5d7,4,3);
          if(i%3===0)beam(o,A,D,.19,.22,shade?0x486474:0xb7c8cc,4,1)
        }
        if(j!==4)continue;
        const e=tip(a,1),g=tip(d,1),h1=tip(a),h2=tip(d),j1=rim(a,1),j2=rim(d,1);
        const cap=bound(b,7,'trim',pearl,D,C,e,g,h1,h2);
        panel(cap,D,C,g,e,0xa7bbca,4);
        panel(cap,e,g,h2,h1,W,392,.5);
        beam(cap,tip(a,.978),tip(d,.978),.91,.464,0xa6dbff,7,4);
        beam(cap,h1,h2,1.23,.604,0xffebc8,7,4);
        for(let k of si?[.237,.484,.735]:[.49])beam(cap,tip(a,k),tip(d,k),1.14,.398+abs(t)*.158,0xe0e8ee,7,4);
        const roof=bound(b,7,'floor',milk,h1,h2,j1,j2);
        panel(roof,h1,h2,j2,j1,milk,48,1,3);
        beam(roof,j1,j2,1,.824,milk,48,3);
        if(i%5===0)beam(roof,h1,j1,.33,.18,0xb9c8cd,4,2);
        const p1=rim(a,0),p2=rim(d,0);
        const lining=bound(b,5,'trim',0x738997,p1,p2,j2,j1);
        panel(lining,p1,p2,j2,j1,0xc4dadd,390,.5,3.45)
      }
    }
    const label=block(6,'trim',0,dir===1?94.4:88.2,5.42,si?68:57,15.35,.78,W,394);
    put(label,0,dir===1?86.51:80.31,5.56,si?68:57,.24,1.19,0xffde8d,7,1,1,3);
    for(const s of TURNS){
      arch(f,s*(si?110:86));
      if(dir!==0)arch(f,s*(si?187.5:152))
    }
  }
  function arch(f,u){
    const {b,block,put,board,xyz}=f;
    const o=block(0,'trim',u,10.3,1.14,14.8,13.49,2.64,0x82bacc,391,2,1.244);
    for(let s of TURNS){
      const col=block(0,'core',u+s*8.58,5.2,3.95,1.71,10.4,7.93,milk,48);
      put(col,u+s*8.58,2.7,8.05,1.18,5.42,.18,ink,4);
      put(col,u+s*7.14,5.2,5.48,.282,10.4,3.46,0xffe6ad,7);
      put(col,u+s*6.95,3.19,5.42,.381,6.38,.38,0x475a64,5)
    }
    function p(j,y,r){return xyz(u+r*cos(PI*j/12),10.4+r*sin(PI*j/12),y)}
    for(let j=0;j<12;j++){
      const t=bound(b,1,'trim',milk,p(j,1.51,8.6),p(j+1,7.88,8.6));
      beam(t,p(j,4.47,8.61),p(j+1,4.47,8.61),6.95,1.73,milk,48,3,.34);
      beam(t,p(j,7.68,7.46),p(j+1,7.68,7.46),.51,.26,0xffdd91,7,2);
      if(j%2===0)beam(t,p(j,3.1,7.84),xyz(u,8.52,3.1),.25,.245,0xe5ecea,4,1)
    }
    put(o,u,6.74,5.22,14.13,.72,5.56,ink,48);
    put(o,u,3.12,1.53,13.96,6.24,.25,W,391,2,1.15);
    board(0,u,7.11,8.17,11.5,2.7,394)
  }
  function oceanGate(f){
    const {b,block,xyz,put,board}=f;
    function p(j,k){
      const v=j/17;
      const u=(k/6-1)*61.3*sqrt(max(.0042,1-v*v));
      return xyz(u,17.73+60.26*v,5.2+9.2*(1-v)*cos((k-6)*.159))
    }
    for(let j=0;j<17;j++)for(let k=0;k<12;k++){
      const a=p(j,k),d=p(j,k+1),e=p(j+1,k+1),h=p(j+1,k);
      const o=bound(b,1+floor(j/5),'wall',0x7cb9d8,a,d,e,h);
      panel(o,a,d,e,h,j%2?0x99d6ff:0xb5ddff,392+1/128,.5,1);
      beam(o,a,d,.924,.375,0x4485d8,7,4);
      if(!k||k===11)beam(o,k?d:a,k?e:h,1.42,1.08,0x9ee9ff,7,4);
      if(j===16)beam(o,e,h,1.374,1.064,0x9ee9ff,7,4);
      if(j%4===1)beam(o,d,e,.124,.166,0xbddeed,4,1)
    }
    const screen=block(1,'trim',0,20.5,14.9,73.6,10.54,1.35,ink);
    put(screen,0,20.5,16.073,70.43,9.47,.16,W,395,1,1,4);
    put(screen,0,15.54,16.219,72.16,.14,.36,0xffe39e,7,1,1,3);
    for(const s of TURNS)put(screen,s*36.43,20.5,15.84,.41,10.39,.61,pearl,4)
  }
  function entry(f){
    const {b,half,dir,si,block,xyz,put,board}=f;
    const east=dir===1,L=si?31:13.5,dist=east?37:si?28:14,base=si?8.86:7.66,rise=si?5.27:3.7,steps=si?12:8;
    if(east)oceanGate(f);
    const arc=(i,r)=>xyz(L*(i*2/steps-1),base+rise*sin(i*PI/steps),r);
    for(let i=0;i<steps;i++){
      const o=bound(b,1,'floor',0x9ac1d0,arc(i,-2),arc(i+1,-2),arc(i+1,dist),arc(i,dist));
      panel(o,arc(i,-2),arc(i+1,-2),arc(i+1,dist),arc(i,dist),0xd3eded,393,1,4);
      beam(o,arc(i,dist),arc(i+1,dist),.72,.53,pearl,48,3);
      beam(o,arc(i,-2),arc(i,dist),.22,.38,pearl,4,2);
      for(let j=1;j<=2;j++)beam(o,arc(i,dist*j/3),arc(i+1,dist*j/3),.19,.29,0x8298a3,4,2)
    }
    for(let s of TURNS){
      const pillarCount=si?6:3;
      const side=block(0,'trim',L*s,base,dist*.5,.76,.83,dist+2,milk,48);
      put(side,L*s,base-.41,dist*.5,.816,.094,dist+2,0xffda8c,7);
      for(let k=0;k<=pillarCount;k++){
        const r=k*(dist-1)/pillarCount;
        const o=block(0,'core',L*s,base/2,r,.915,base,.927,pearl,48);
        put(o,L*s,.72,r,1.228,1.44,1.24,ink,4);
        for(let v of TURNS)beam(o,xyz(L*s,base*.654,r),xyz(s*(L-2.21),base+.42,r+v*1.84),.32,.41,milk,4,1)
      }
      const shop=block(0,'wall',s*(L*.71),3.02,-6,L*.58,6.04,1.26,0xc8edf1,391,si?3:1,1);
      put(shop,s*L*.71,5.89,-5.33,L*.627,.49,1.47,ink,5);
      put(shop,s*L*.71,5.62,-4.61,L*.624,.08,.16,gilt,7);
      for(let k=0;k<=4;k++)put(shop,s*L*(.43+.14*k),3,-5.26,.208,6,.4,ink,5)
    }
    const fascia=block(0,'trim',0,base,dist+.41,L*2+.92,1.1,.87,ink,5);
    put(fascia,0,base-.38,dist+.91,L*2+.91,.136,.47,0xffde92,7);
    board(0,0,base+.2,dist+1,si?21.9:12.4,si?4.16:2.81,394);
    for(let s of TURNS)for(let j=0;j<3;j++){
      const x=(L*.7+j*1.39)*s;
      const col=block(0,'pole',x,.386,dist+3,.32,.77,.32,ink,4);
      put(col,x,.612,dist+3,.344,.162,.344,0xffcf72,7)
    }
  }
  function atrium(b){
    const q=(x,y,z)=>point(b,x,y,z);
    // Long barrel over the ocean hall, with an elliptic southern termination
    // and a lower east-west lantern over the main concourse.
    function vault(p,n,m,du,dv){
      for(let j=0;j<m;j++)for(let i=0;i<n;i++){
        const a=p(i/n,j/m),d=p((i+1)/n,j/m),e=p((i+1)/n,(j+1)/m),h=p(i/n,(j+1)/m);
        const o=bound(b,5,'floor',0x83afc5,a,d,e,h);
        panel(o,a,d,e,h,0xcddeeb,393,du,dv);
        beam(o,a,h,.428,.422,0xb1c6cc,4,3);
        if(!(j%2))beam(o,a,d,.314,.32,0x9bafbc,4,3)
      }
    }
    vault((t,r)=>{
      const a=t*PI,h=r<.74?1:sqrt(max(0,1-((r-.74)/.26)**2));
      return q(-19-90*cos(a),44+55*sin(a)*h,-203+362*r)
    },20,14,2,3);
    vault((t,r)=>q(64+89*r,44+19*sin(t*PI),-9-29*cos(t*PI)),10,6,1,1.5);
    const terrace=(x0,z0,x1,z1)=>{
      const w=x1-x0,d=z1-z0,n=ceil(w/27),m=ceil(d/27);
      for(let i=0;i<n;i++)for(let j=0;j<m;j++){
        const x=x0+w*(i+.5)/n,z=z0+d*(j+.5)/m;
        const o=blockAt(b,4,'floor',x,43.63,z,w/n+.02,.74,d/m+.02,0x526a76,48,0,5,5);
        if((i+3*j)%8===2){
          band(b,o,x,45.2,z,9.4,2.448,10.1,0xacc1c5,49);
          for(let s of TURNS)band(b,o,x+s*2.19,46.53,z,3.2,.33,7.9,ink,4)
        }else if((i+5*j)%7===5)band(b,o,x,44.38,z,9.54,.772,10.43,0x5b8c54,52);
        if((i+j)%2===0)band(b,o,x,43.21,z,w/n-.91,.16,.36,0xffe2ae,7)
      }
    };
    terrace(-153,-203,-109,203);terrace(71,-203,153,-38);terrace(71,20,153,203);terrace(-109,159,71,203);
    for(let k=0;k<4;k++){
      const {half,block,put,xyz}=face(b,k),n=k%2?18:14,L=2*(half-47)/n;
      for(let j=0;j<n;j++){
        const x=(j+.5-.5*n)*L;
        block(3,'floor',x,43.64,-24,L+.11,.72,46.1,0x7e96a2,48,3,5);
        const ux=x-L*.5;
        const pier=abs(ux)>1?block(0,'core',ux,21.66,-47,2.19,43.32,2.21,0xdbdcce,48,1,8):null;
        if(pier)put(pier,ux,1.51,-47,2.8,3.02,2.83,ink,4);
        if(abs(x)>L){
          const glass=block(2,'trim',x,25.3,-47,L+.03,35.94,.68,0xd3d4c6,391,2,4);
          put(glass,x,8.16,-47,L+.12,.89,3.62,tan,48);
          put(glass,x,7.51,-49,L+.11,.41,.61,gilt,7)
        }
        if(abs(x)>L&&j%2===0)block(0,'trim',x,4.155,-63,L*.923,8.31,9.2,0xf1ece4,397,2,1);
        if(pier&&j%2===0)beam(pier,xyz(x-L*.5,29,-46.4),xyz(x-L*.5,43,-62.71),1.087,1.15,pearl,4,2)
      }
    }
    // Two off-axis colonnades leave a clear passage between the grand doors.
    for(let s of TURNS)for(let k=-4;k<=4;k++){
      if(!k)continue;
      const x=s*87,z=k*30.2;
      const o=blockAt(b,0,'core',x,21.915,z,2.82,43.82,2.82,tan,48,0,1,3,1,pillars);
      band(b,o,x,.85,z,4.2,1.7,4.21,ink,4,0,0,0,1,1,pillars);
      for(let t of TURNS){
        beam(o,q(x,28,z),q(x-s*13,44,z+9.7*t),1.37,1.46,tan,4,2);
        beam(o,q(x,29,z),q(x+s*12,44,z+12*t),1.13,1.17,milk,4,2)
      }
    }
  }
