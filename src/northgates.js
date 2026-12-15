// Northern end of Tianfu Avenue. Street furniture and pools use the same metric
// survey grid as RoadReal. The shell is a destructible warped curtain wall.
function northGateSkin(id,g){
  if(id<390||id>398)return false;
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const grad=(x,y,X,Y,...cols)=>{
    const a=g.createLinearGradient(x,y,X,Y);cols.forEach((s,i)=>a.addColorStop(i/(cols.length-1),s));return a
  };
  const rule=(x,y,X,Y,c,w=3)=>{
    g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke()
  };
  function text(s,x,y,w,h,c,bold=700,font='"Microsoft YaHei UI", "Microsoft YaHei", Arial, sans-serif'){
    g.save();g.font=bold+' 100px '+font;g.textAlign='center';g.textBaseline='middle';
    g.translate(x,y);g.scale(w/g.measureText(s).width,h/100);g.fillStyle=c;g.fillText(s,0,0);g.restore()
  }
  g.save();g.clearRect(0,0,512,512);
  if(id===390||id===391){
    if(id===390){g.save();g.scale(.5,1)}
    const shop=id===391,C=shop?6:8,R=shop?2:3,W=512/C,H=512/R;
    for(let j=0;j<R;j++){
      const Y=j*H;
      for(let i=0;i<C;i++){
        const X=i*W,k=cos((j*11+i)*11.741),glint=k>.26;
        const tint=shop?(glint?'#91b6c7':'#739db3'):(glint?'#7194a8':'#59788f');
        g.globalAlpha=.56+.077*k;
        rect(X,Y,W+.2,H+.2,grad(0,Y,0,Y+H,shop?'#b1d2db':'#96adbc',tint,shop?'#326985':'#38586e','#28475f'));
        g.globalAlpha=1;
        if(k<-.21)rect(X,Y+H*.23,W,H*(.2-.09*k),'rgba(217,231,221,.16)');
        if(glint)rule(X+W*.91,Y+H*.22,X+W*.16,Y+H*.81,'rgba(239,253,255,.08)',W*.25);
        rect(X,Y,4,H,shop?'#c1ced2':'#90a5ae');rect(X+4,Y,2.8,H,'#3a505d');
        if(!(i%2)){rect(X+W*.44,Y+H*.69,W*.35,H*.061,'#30495b');rect(X+W*.44,Y+H*.68,W*.35,H*.019,'#aac1c4')}
      }
      rect(0,Y,512,5,'#cadcdc');rect(0,Y+5,512,7,'#364e61');
      rect(0,Y+.218*H,512,3,'#5d7785');
      rect(0,Y+.806*H,512,H*.185,shop?'#7899a3':'#4e6878');
      rect(0,Y+.81*H,512,5,shop?'#eef6f3':'#b6c7c9');
      rect(0,Y+.91*H,512,7,'#294150');rect(0,Y+.958*H,512,4,'#e0e9e5')
    }
    if(!shop){
      g.restore();
      // A second, opaque section of the atlas is reserved for the shadowed
      // sail. It reflects the sky in horizontal strips without office lights.
      rect(256,0,256,512,grad(256,0,486,480,'#375567','#233e56','#274459'));
      for(let i=0;i<8;i++){
        const x=257+32*i;
        rect(x,0,1.52,512,'#81909e');
        rect(x+1.66,0,2,512,'#2c414e')
      }
      for(let j=0;j<3;j++){
        const y=j*512/3;
        rect(256,y,256,4,'#7e919b');rect(256,y+5,256,8,'#172e40');
        rect(256,y+122,256,4,'#657e8a');rect(256,y+131,256,25,'rgba(17,41,54,.4)')
      }
    }
  }else if(id===392){
    g.save();g.scale(.5,1);
    rect(0,0,512,512,'#f8f9f2');
    for(let y=0;y<512;y+=128){
      rect(0,y+2,512,84,grad(0,y,0,y+84,'#fffffd','#e6edf0','#c9d6da'));
      rect(0,y+84,512,40,grad(0,y+84,0,y+121,'#1c3246','#536371'));
      rect(0,y+120,512,8,'#86969d');
      for(let x=4;x<512;x+=107)rect(x,y,1.5,83,'#a6b2b7')
    }
    g.restore();
    rect(256,0,256,512,grad(0,0,0,512,'#91c8e3','#57a3d1','#407aa6','#226095'));
    for(let i=0;i<7;i++){
      const x=257+i*36.4;
      rect(x,0,1.98,512,'#376182');rect(x+1.16,0,1.47,512,'#7caacc')
    }
    rect(256,441,256,13,'#92ccdf');
    rect(256,457,256,46,'#264761');
  }else if(id===393){
    const n=6,m=4,W=512/n,H=512/m;
    g.globalAlpha=.67;rect(0,0,512,512,grad(0,0,442,497,'#71b2cf','#95c3d9','#6794af','#437b9a'));
    g.globalAlpha=1;
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const x=i*W,y=j*H;
      rect(x,y,4,H,'#314c60');rect(x+4,y,4,H,'#b8cfd4');
      rect(x,y,W,3,'#d7e3e2');rect(x,y+3,W,3,'#5d7a8a');
      if((i+j)%2)rule(x,y,x+W,y+H,'#a0bbc0',2.2);else rule(x+W,y,x,y+H,'#a0bbc0',2.2);
      if(j%2===0)rule(x+W*.5,y,x+W*.5,y+H,'#8eabb5',2)
    }
  }else if(id===394){
    rect(0,0,512,512,grad(0,0,0,512,'#305775','#183245','#36576c'));
    for(let x=1;x<512;x+=32)rect(x,0,1.6,512,'#4d687a');
    for(let y=1;y<512;y+=81)rect(0,y,512,2.2,'#61798c');
    text('环 球 中 心',258,187,401,247,'#071e32',900);
    text('环 球 中 心',256,176,401,247,'#ffdf85',900);
    text('G L O B A L   C E N T E R',256,389,410,91,'#f9f5df',700,'Arial, sans-serif')
  }else if(id===395||id===398){
    const warm=id===398;
    rect(0,0,512,512,warm?grad(0,0,460,254,'#321536','#ce5774','#ee9962'):grad(8,0,515,500,'#1258aa','#148dac','#152d68'));
    for(let i=0;i<20;i++){
      g.beginPath();g.moveTo(-26,277+i*10);
      g.bezierCurveTo(180,795-i*28,330,66+i*19,534,-72+i*36);
      g.strokeStyle=warm?'#ffc99b74':'#92e2ec80';g.lineWidth=3;g.stroke()
    }
    if(warm){
      text('SKP',256,215,207,171,'#fffaf0',500,'Georgia, serif');
      text('C H E N G D U',256,346,199,50,'#ffffff',600)
    }else{
      text('天 堂 岛 海 洋 乐 园',256,219,414,145,'#fffcf1',900);
      text('PARADISE ISLAND   •   OCEAN PARK',256,346,318,54,'#f0fcff',600)
    }
  }else if(id===396){
    rect(0,0,512,512,'#1a1c25');
    text('SKP',256,211,368,277,'#fffef5',500,'Georgia, serif');
    text('C H E N G D U',256,401,369,68,'#fff9e8',400,'Arial, sans-serif')
  }else{
    rect(0,0,512,512,grad(0,0,0,512,'#312622','#eadeb5','#98745a','#302529'));
    rect(0,0,512,88,'#292933');
    for(let i=0;i<6;i++){
      const x=i*85;
      rect(x+8,118,78,242,grad(x,0,x+80,0,'#887259','#d9bd94','#927155'));
      for(let j=0;j<3;j++){
        const y=150+j*63;
        rect(x+12,y,62,4,'#ffe9ad');
        rect(x+18,y+28,19,29,['#684441','#49393b','#927252'][(i+j)%3]);
        rect(x+43,y+35,23,22,'#ede1ca');rect(x+11,y+56,64,4,'#5e473b')
      }
      rect(x,67,73,6,'#ffecba');
      rect(x,82,6,430,'#252b30');rect(x+5,89,2,385,'#aba085');
      rect(x+12,382,58,88,'rgba(42,45,48,.38)');
      rule(x+63,108,x+26,355,'#effaff17',27)
    }
    rect(0,470,512,42,'#71665d');
    text('T I A N F U    •    S T U D I O',256,39,251,30,'#fae2af',700)
  }
  g.restore();return true
}
const NorthGates=(()=>{
  const W=0xffffff,milk=0xf5f6f0,pearl=0xdfe9e7,ink=0x233e51,tan=0xe5d2ad,gilt=0xffcd74,ice=0x87ecfc;
  const TURNS=[-1,1],springs=[],boxes=[];
  let sheets,foam,film,pools,columns;
  const coord=(x,z)=>gp(54,x,z);
  const point=(b,x,y,z)=>[b.x+x*b.co+z*b.si,y,b.z+z*b.co-x*b.si];
  const shift=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
  function attach(o,B,m,c,t,u=1,v=1,priority=0){
    const k=B.add(m,c,t,u,v,1,priority);
    if(k>=0)o.draw.push({B,k,m:m.clone(),c,t})
  }
  function body(o,x,y,z,w,h,d,c,t=0,a=0,p=0,r=0,u=1,v=1,layer=0,B=stat){
    attach(o,B,trs(m1,x,y,z,w,h,d,a,p,r),c,t,u,v,layer);return o
  }
  // A pair of instanced unit triangles gets an arbitrary affine basis. The two
  // panels meet on a common diagonal and share the full UV field, even on a twist.
  function initSheets(){
    if(sheets)return;
    sheets=[0,1].map(i=>{
      const p=[],n=[],uv=[],points=i?[[0,0],[1,1],[0,1]]:[[0,0],[1,0],[1,1]];
      for(const k of [1,-1])for(let j=0;j<3;j++){
        const [x,y]=points[k===1?j:2-j];
        p.push(x-.5,y-.5,0);n.push(0,0,k);uv.push(x,y)
      }
      const g=new T.BufferGeometry();
      for(const [key,a,width] of [['position',p,3],['normal',n,3],['uv',uv,2]])g.setAttribute(key,new T.BufferAttribute(new Float32Array(a),width));
      return new DistrictBatch(g,2800,2800,true,true)
    })
  }
  function panel(o,a,b,c,d,color,t=0,u=1,v=1,rank=4){
    const cx=(a[0]+c[0])*.5,cy=(a[1]+c[1])*.5,cz=(a[2]+c[2])*.5;
    for(let i=0;i<2;i++){
      const f=i?d:b;
      const x0=i?c[0]-f[0]:f[0]-a[0],y0=i?c[1]-f[1]:f[1]-a[1],z0=i?c[2]-f[2]:f[2]-a[2];
      const x1=i?f[0]-a[0]:c[0]-f[0],y1=i?f[1]-a[1]:c[1]-f[1],z1=i?f[2]-a[2]:c[2]-f[2];
      const x2=y0*z1-z0*y1,y2=z0*x1-x0*z1,z2=x0*y1-y0*x1,L=hypot(x2,y2,z2);
      if(L<.00001)continue;
      m1.set(x0,x1,x2/L,cx,y0,y1,y2/L,cy,z0,z1,z2/L,cz,0,0,0,1);
      attach(o,sheets[i],m1,color,t,u,v,rank)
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
  function center(){
    const b=site('新世纪环球中心',...coord(511,945),400,500,122,8,.024,'gallery');
    for(let k=0;k<4;k++){const f=face(b,k);wall(f);entry(f)}
    atrium(b);holiday(b)
  }
  function holiday(b){
    const pixel=(x,z)=>refPixel(54,...worldPair(b,x,z));
    const p=(x,y,z)=>point(b,x,y,z);
    for(const s of TURNS){
      const centerZ=78*s;
      pond(2,...pixel(-19,centerZ),42,.801,7,7);
      for(let i=0;i<7;i++){
        const a=TAU*(i+.26*s)/7,X=-19+cos(a)*45,x=abs(X)<6.1?6.1:X,z=centerZ+sin(a)*36;
        const o=blockAt(b,0,'tree',x,3.035,z,.572,6.07,.575,0x8b6748,51,0,1,3,1,pillars);
        band(b,o,x,.462,z,4.684,.911,4.684,0xd7b671,48,0,0,0,1,1,pillars);
        band(b,o,x,.815,z,4.762,.081,4.762,0xffefb2,7,0,0,0,1,1,pillars);
        band(b,o,x,.927,z,4.31,.117,4.31,0x819d45,52,0,0,0,1,1,pillars);
        for(let k=0;k<7;k++){
          const t=k*TAU/7+.25*i;
          band(b,o,x+1.45*sin(t),6.26-.052*k,z+1.45*cos(t),1.18,.253,3.542,k%2?0x4e9964:0x659844,52,t,-.278+.082*k,.112)
        }
        if(i%2===0)continue;
        const q0=x+7.5*cos(a+.71),q=abs(q0)<4.8?5.76:q0,r=z+6.793*sin(a+.71);
        const shade=blockAt(b,0,'pole',q,1.729,r,.163,3.458,.162,0xeeefdb,48);
        for(let j=0;j<8;j++){
          const edge=k=>p(q+sin(k*PI*.25)*2.737,2.802,r+cos(k*PI*.25)*2.737),top=p(q,3.54,r);
          panel(shade,edge(j),edge(j+1),top,top,j%2?0xfff6e3:i===1?0xee7851:0x69bdaa,0,1,1,1)
        }
        for(let k of TURNS){
          const X=q+k*1.65*cos(a),Z=r-k*1.65*sin(a);
          const bench=blockAt(b,0,'bench',X,.292,Z,.926,.584,2.428,0x98734d,51,a);
          band(b,bench,X,.584,Z,.843,.147,2.354,s>0?0x5fc9d2:0xf5be64,48,a)
        }
      }
    }
    // A service stair, observation landing and low rails make the structure
    // legible from the promenade. Keep the underside free for the return bend.
    const X=-9.147,Z=-122.483,D=42.03,L=14.29;
    for(let j=0;j<60;j++){
      const y=L*(j+1)/60,z=Z+D*(j+.5)/60;
      const o=blockAt(b,0,'floor',X,y-.219,z,5.57,.438,D/60+.011,0xdbc396,48);
      if(j%3===0)band(b,o,X,y-.092,z-.359,5.58,.066,.082,0xffdc88,7);
      if(j%5!==0)continue;
      const h=L*j/60,k=Z+D*j/60;
      for(let s of TURNS){
        const x=X+s*2.677;
        band(b,o,x,h+.66,k,.116,1.12,.141,ink,4);
        beam(o,p(x,h+1.21,k),p(x,h+1.21+L/12,k+D/12),.17,.144,0xf2dfb5,4,2);
        beam(o,p(x,h-.235,k),p(x,h-.235+L/12,k+D/12),.278,.421,0x637f8d,4,2);
        if(j===10||j===30||j===40)blockAt(b,0,'pole',x,h*.5,k,.382,h,.382,milk,48)
      }
    }
    const platform=blockAt(b,0,'floor',X,L-.297,-77.121,8.33,.594,6.712,0xb58b52,51);
    for(let s of TURNS){
      const x=X+s*3.956;
      const o=blockAt(b,0,'pole',x,8.69,-74.72,.417,17.38,.459,0xeaeae3,48);
      band(b,o,x,L+.501,-77.1,.171,.972,6.812,0x81b7bf,6);
      band(b,o,x,L+1.061,-77.1,.221,.151,6.846,ink,4);
      band(b,o,x,L-.412,-77.1,.619,.164,6.862,gilt,7)
    }
    band(b,platform,X,17.836,-74.72,8.422,1.713,.373,W,395)

    // A pair of helical flumes above the side pool. The two main axes stay clear.
    for(let k=0;k<2;k++){
      const pointOn=t=>{
        const a=t*PI*2.232+.317;
        const R=11.5+2.692*k+3.772*t;
        return p(-21+cos(a)*R,.193+(1-t)*13.297+.74*k*4*t*(1-t),-78+sin(a)*R)
      };
      for(let j=0;j<21;j++){
        const a=pointOn(j/21),d=pointOn((j+1)/21),c=k?0xf59d51:0x21bbcb;
        const o=bound(b,0,'trim',c,a,d);
        beam(o,a,d,2.331,1.284,c,0,2,.91);
        beam(o,shift(a,0,.691,0),shift(d,0,.691,0),1.742,.238,0x82d4e6,6,2,.412);
        for(let s of TURNS){
          const ang=atan2(d[0]-a[0],d[2]-a[2]),x=s*cos(ang)*.947,z=-s*sin(ang)*.947;
          beam(o,shift(a,x,.889,z),shift(d,x,.889,z),.301,.567,c,4,1,.457)
        }
        if(j>0&&j%4===0){
          const [x,y,z]=a;
          const pier=piece(b,'pole',x,.5*y,z,.52,y,.512,milk,48,0,0,1,1,1,pillars);
          body(pier,x,y-.941,z,2.163,.464,2.163,0xf6d78d,4,0,0,0,1,1,2,pillars)
        }
      }
    }
  }
  function grounds(){
    // Register before the base map is composed. Terrain tiles later replay only
    // the overlapping plots, so the same geometry lines up on the plan and road.
    plantYard(54,149,556,883,1312,({rect,box,circle,path,pavers,radar})=>{
      rect(188,563,854,1286,radar?'#4e5960':'#b6b3a9');
      box(511,945,513,640,radar?'#5a636a':'#cfbfac',.024);
      box(511,945,378,445,'#c4b8a6',.024);
      box(511,945,534,37,'#b0ada4',.024);box(511,945,44,681,'#b0aba0',.024);
      path('#dbd9ca',13,[177,946],[410,945],[692,938],[865,939]);
      if(radar)return;
      pavers(215,582,844,1266,'#665f572e',13.64);
      for(const r of [52,58,69,77,82,99,106])circle(513,942,r,r,'#a99578',0,1.38);
      for(let j=0;j<24;j++){
        const a=TAU*j/24;
        box(513+cos(a)*77,942+sin(a)*77,54,1.52,'#ede0c9',-a)
      }
      for(let s of TURNS){
        const x=s>0?490:485,z=s>0?1043:848;
        circle(x,z,61,53,'#a5947d');circle(x,z,60,51,'#e0c995');
        circle(x,z,58,49,'#e6ce9f',0,.59);
        for(let i=0;i<13;i++){
          let a=TAU*i/13;
          circle(x+cos(a)*55,z+sin(a)*46,3.41,2.94,'#939f65')
        }
      }
      const lane=(x,z,X,Z,n)=>{
        const dx=(X-x)/n,dz=(Z-z)/n,w=hypot(dx,dz),a=atan2(dx,dz);
        for(let i=0;i<n;i++){
          let u=x+i*dx,v=z+i*dz;
          box(u,v,7.33,.198,'#f4eee2',a);
          if(i%11===0)box(u,v,7.7,2.64,'#789862',a)
        }
        box((x+X)/2-3.45*cos(a),(z+Z)/2+3.45*sin(a),.22,w*n,'#f5ece1',a)
      };
      lane(815,617,822,882,66);lane(824,990,831,1262,68);lane(780,587,282,599,125);
      lane(199,685,206,892,52);lane(211,999,219,1205,51);lane(354,1282,721,1271,92);
      box(824,938,69,55,'#d7c8b6',.024);box(823,938,68,31,'#beaa9d',.024);
      pavers(785,908,860,965,'#645a5340',3.85)
    });
    plantYard(54,863,534,1131,1312,({rect,circle,path,pavers,box,radar})=>{
      rect(884,549,1116,1299,radar?'#385342':'#8fa668');
      const walk=(...p)=>{path('#bbb6a8',7.42,...p);path('#dfd7c3',5.84,...p)};
      walk([883,651],[925,685],[993,712],[1050,691],[1082,697],[1122,729]);
      walk([878,735],[965,719],[1029,668],[1115,581]);
      walk([872,798],[973,745],[1087,673],[1120,625]);
      walk([882,1093],[960,1101],[1057,1094],[1106,1116]);
      walk([894,1115],[927,1174],[989,1203],[1041,1245],[1081,1268],[1128,1280]);
      walk([909,1298],[923,1229],[979,1196],[1056,1142],[1070,1069]);
      rect(854,809,1069,1025,radar?'#556367':'#bdb6a8');
      box(1005,915,108,175,'#d2c7b8');
      box(1010,915,99,128,'#c3b6a4');
      circle(1004,917,54,54,'#988778');circle(1004,917,52,52,'#dbceb7');
      if(radar){circle(1004,917,31,31,'#479db0');return}
      pavers(883,814,1067,1017,'#4b505227',6.75);
      for(let i=0;i<5;i++){
        const x=898+i*12.26;
        for(const [z,n] of [[841,18],[951,14]]){
          box(x,z+n*1.73,7.75,n*3.46,'#aca79e');
          for(let j=0;j<=n;j++)box(x,z+j*3.46,7.75,.181,'#faf8f0');
          box(x+3.84,z+n*1.73,.176,n*3.46,'#faf8f0')
        }
      }
      for(const [x,d] of [[954,172],[970,148],[1038,148],[1054,172]])box(x,917,1.44,d,'#f0e4cc');
      for(const [z,w] of [[833,91],[842,76],[991,76],[1002,91]])box(1004,z,w,.92,'#f0e4cf');
      for(let r=15;r<=52;r+=4)circle(1004,917,r,r,'#9f8d7c',0,.54);
      for(let i=0;i<20;i++){const a=TAU*i/20;box(1004+42*cos(a),917+42*sin(a),18,.86,'#9e8e7d',-a)}
      box(912,923,86,19,'#d5ccc1');box(912,923,84,8,'#c4b8a8');
      for(let k=-1;k<=1;k+=2)box(912,923+5*k,86,.54,'#fcf1d5')
    });
    plantYard(54,1221,526,1582,1265,({box,rect,path,circle,pavers,radar})=>{
      const grass=radar?'#365247':'#76945e',dark=radar?'#283e3b':'#7f806e',m=radar?'#4c5a5e':'#bbafa0';
      rect(1238,530,1573,1261,grass);
      // A woven understory. Large colour fields read from the avenue, while
      // finer flower clusters are only drawn by the nearby street tiles.
      if(!radar){
        for(let j=0;j<9;j++)for(let k=0;k<10;k++){
          const x=1258+32*k+8*sin(j*1.7+k*4.76),z=539+j*84+8*cos(k*1.13-j*1.91);
          circle(x,z,8+k%9,19+j%5,['#6f8c56','#83a36b','#779950','#658652'][(j+2*k)%4],.588*sin(k*.834+j*.628));
          for(let u=0;u<4;u++){
            const v=k*2.804+u*1.656+j*2.49;
            circle(x+cos(v)*10,z+sin(v)*15,2.16+.81*cos(v),1.33+.68*sin(v),['#879842','#af9a54','#68804b','#947458'][(j+k+u)%4],v)
          }
        }
      }
      const walk=(w,...p)=>{path(dark,w+2.77,...p);path(m,w,...p)};
      walk(13,[1231,824],[1310,824],[1341,806],[1466,806],[1502,826],[1520,911],[1474,978],[1316,997],[1237,998]);
      walk(13,[1232,902],[1296,903],[1331,917],[1406,907],[1500,907],[1581,869]);
      walk(9,[1253,581],[1277,644],[1299,734],[1298,825],[1293,916],[1309,991],[1310,1165]);
      walk(7,[1513,564],[1531,620],[1519,724],[1514,800],[1521,881],[1545,924],[1525,1011]);
      for(const x of [1251,1320,1463,1503])walk(6,[x,550],[x+8,620],[x,783],[x-7,857],[x+1,939],[x-8,1033],[x,1145]);
      for(const z of [587,773,804,985,1146,1254])walk(7,[1244,z],[1364,z+4],[1490,z+1],[1531,z-3]);
      for(let i=0;i<6;i++)walk(3.86,[1236,573+i*75],[1283,583+i*75],[1336,571+i*75],[1465,595+i*75],[1548,571+i*75]);
      walk(7,[1228,1208],[1300,1206],[1339,1206],[1395,1192],[1454,1198],[1511,1195],[1547,1207]);
      walk(6,[1387,1115],[1386,1173],[1377,1206],[1402,1234],[1402,1256]);
      for(const [x,z] of [[1388,662],[1390,945]]){
        box(x,z,133,103,dark);box(x,z,129,99,m);box(x,z,107,77,'#dac9b1');
        box(x,z,71,53,'#bea88a');box(x,z,62,44,'#e0d0b9');
        pavers(x-63,z-48,x+63,z+48,'#534d4830',4.07)
      }
      for(let i=0;i<10;i++){
        const a=TAU*i/10,u=1362+cos(a)*65,v=1206+sin(a)*47;
        walk(4.55,[1362+17*cos(a+.21),1206+17*sin(a+.21)],[1362+42*cos(a),1206+26*sin(a)],[u,v],[u+11*cos(a),v+4*sin(a)])
      }
      walk(5,[1296,1164],[1303,1153],[1314,1149],[1446,1149],[1460,1152],[1470,1162],[1473,1183],[1473,1225],[1468,1244],[1456,1251],[1320,1251],[1304,1245],[1296,1234],[1296,1164]);
      for(let i=0;i<12;i++){
        const a=i*TAU/12;
        walk(5.46,[1362+33*cos(a+.204),1206+22*sin(a+.204)],[1362+56*cos(a),1206+37*sin(a)],[1362+66*cos(a-.12),1206+46*sin(a-.12)])
      }
      if(radar){circle(1362,1206,43,36,'#4182ac');return}
      for(let i=0;i<61;i++){
        let x=1331+((17*i)%120),z=720+((i*67)%78);
        circle(x,z,1.4+i%2,1.28+i%3,['#c79a5b','#94a655','#ac8066'][i%3])
      }
      for(let j=0;j<6;j++){
        const t=j*TAU/6;
        circle(1362+cos(t)*34,1206+sin(t)*25,12,8.34,'#c6b9a4',-t)
      }
    })
  }
  grounds();
  const free=(x,z,r)=>RoadReal.clearLane(x,z,r)&&!obAt(x,.094,z,r,3.6);
  function grove(x,z,X,Z,count,s,k=0){
    for(let i=0;i<count;i++){
      const [u,v]=coord(mix(x,X,i/max(1,count-1)),mix(z,Z,i/max(1,count-1)));
      if(!free(u,v,1.276))continue;
      const a=k+i*3,r=s*(.93+.145*sin(a*1.817));
      const o=anchor(null,'tree',u,3.06*r,v,.45,6.12*r,.436,0x5a493a);
      const warm=a%9===1||a%13===3;
      const leaf=warm?[0xd79941,0xe8bd66,0xe1a14d]:[0x327254,0x75a44d,0x538955];
      form(o,u,1.78*r,v,.354*r,3.56*r,.331*r,0x604d37,51,.256*a,.028,0,1,2,1,pillars);
      for(let j=0;j<3;j++){
        const b=a+j*2.25,d=r*(j?3.06:3.74);
        form(o,u+sin(b)*r*(j?1.31:.28),(j?3.61+.32*sin(b):5.022)*r,v+cos(b)*r*(j?1.29:.22),d,d*.904,d,leaf[(a+j)%3],52,b,.19*cos(b),.282,1,2,1,greens)
      }
      greenings.push(o)
    }
  }
  function seat(x,z,a=0){
    const [xx,zz]=coord(x,z);if(!free(xx,zz,1.67))return;
    const o=piece(null,'bench',xx,.193,zz,2.552,.386,.927,0x5f6564,48,0,a);
    for(let k=-1;k<=1;k++)form(o,xx+sin(a)*k*.283,.427,zz+cos(a)*k*.283,2.961,.109,.252,0xb8834f,51,a);
    form(o,xx+sin(a)*.412,.685,zz+cos(a)*.412,2.932,.411,.116,0xa66c43,51,a,.17);
    form(o,xx,.165,zz,2.627,.055,.941,0xffd594,7,a)
  }
  function bollard(x,z,h,mode=0){
    const [u,v]=coord(x,z);
    if(!free(u,v,.494))return;
    const w=h<2?.23:.29,cap=h<2?.29:.692;
    const o=piece(null,'pole',u,h*.5,v,w,h,w,0x30424a,5);
    form(o,u,h-cap*.54,v,w+.03,cap,w+.03,mode?0xffdfa4:0xe0f7fe,7);
    form(o,u,.19,v,w+.18,.38,w+.18,0x505863,4);
    if(h>4){
      form(o,u,h-.3,v,w+.81,.81,w+.81,0xffdf8f,7,0,0,0,1,1,1,greens);
      form(o,u,h-.8,v,.87,.113,.87,0x3e4647,4)
    }
    if(h>3.2||mode===2)lamps.push({o,x:u,y:h-.12,z:v})
  }
  function post(x,z,id=359,width=5.11,a=HPI){
    const [u,v]=coord(x,z);if(!free(u,v,width*.49))return;
    const o=piece(null,'trim',u,1.13,v,width,2.26,.382,0x253b45,48,0,a);
    form(o,u,1.42,v,width+.031,1.41,.462,W,id,a);
    form(o,u,.665,v,width+.037,.052,.465,gilt,7,a);
    form(o,u,.216,v,width+.196,.432,.701,0x867a69,48,a)
  }
  function plaza(){
    const [a,b]=coord(965,740);
    const prior=parts.length;
    pandaPlinth(a,b,HPI-.23,2.69,359);
    const figure=parts.slice(prior).find(o=>o.type==='tree');
    if(figure)for(let s of TURNS){
      const phi=HPI-.23;
      const xx=a+s*2.12*cos(phi)+.81*sin(phi),zz=b-s*2.12*sin(phi)+.81*cos(phi);
      body(figure,xx,9.073,zz,1.982,2.061,1.62,0x102334,0,phi,.038,s*.206,1,1,2,greens);
      body(figure,xx+.651*sin(phi),9.19,zz+.651*cos(phi),.98,.938,.143,0x405262,0,phi,.042,s*.206)
    }
    for(let s of TURNS)bollard(965,740+s*8,3.89,1);
    for(const [x,z,a] of [[927,835,0],[952,1003,PI],[832,915,HPI],[831,969,HPI],[952,1125,HPI],[1053,855,HPI]]){
      post(x,z,x<880?394:359,5.23,a)
    }
    for(let x of [895,919,944]){
      for(let z of [833,914,942,1006]){
        if(x!==944||z!==1006)bollard(x,z,8.45)
      }
    }
    for(let z of [848,867,973,989])for(let s of TURNS)bollard(1003+42*s,z,1.34,1);
    for(const [x,z,X,Z,n,s] of [[892,571,1042,562,15,1.23],[1092,572,1091,623,6,.84],[901,641,921,683,5,1.115],[924,738,950,730,5,1.17],[987,715,1066,693,7,1.047],[956,771,1067,742,9,.962],[883,841,889,885,4,1.04],[890,960,890,1006,4,1],[880,1048,988,1049,9,1.17],[916,1127,953,1174,6,1.088],[938,1231,1076,1254,13,1.35],[1067,1157,1093,1231,7,1.072],[230,632,229,832,18,1.157],[248,1049,255,1228,13,1.191],[809,640,816,847,15,1.12],[817,1004,824,1238,17,1.155],[304,577,712,571,22,1.05],[345,1294,717,1283,21,1.02]]){
      grove(x,z,X,Z,n,s,n)
    }
    for(let z of [851,872,964,981]){
      seat(976,z,HPI);seat(1034,z,-HPI)
    }
    for(let z of [652,735,820,873,1005,1074,1167,1231])bollard(843,z,5.72);
    // Covered portal, transparent side walls and colour band at Jincheng Square.
    for(let [x,z,d] of [[974,1007,2],[963,1095,1],[1264,1131,3]]){
      const [xx,zz]=coord(x,z);
      if(!free(xx,zz,6.34))continue;
      const b=site('锦城广场 · 地铁口',xx,zz,7.93,11.348,4.811,1,HPI*d,'portal');
      for(let s of TURNS){
        const side=blockAt(b,0,'wall',s*3.76,1.93,0,.43,3.86,11.35,0xa4d4e8,391,0,2,1);
        band(b,side,s*3.76,.474,0,.523,.948,11.43,0x435c64,48);
        for(let j=-2;j<=2;j++)band(b,side,s*3.765,1.965,j*2.708,.574,3.93,.17,ink,4)
      }
      const roof=blockAt(b,0,'floor',0,3.911,0,8.389,.4,12.27,W,393,0,2,2);
      band(b,roof,0,3.96,6.078,8.433,1.13,.32,W,248);
      band(b,roof,0,3.323,6.078,8.448,.145,.34,0x00cedf,7);
      blockAt(b,0,'wall',0,1.818,-5.543,7.528,3.636,.345,ink,4);
      for(let j=-1;j<=1;j++)blockAt(b,0,'trim',j*2.32,.483,-1,.18,.966,7.42,0x91a9b6,4)
    }
  }
  function glimmerBox(b,x,z,w,d,h,lit){
    for(let dir=0;dir<4;dir++){
      const a=dir*HPI,c=round(cos(a)),s=round(sin(a)),L=s?d:w,R=(s?w:d)*.5;
      const N=ceil(L/2.9);
      for(let j=0;j<N;j++){
        const u=L*((j+.5)/N-.5),X=x+c*u+s*R,Z=z-s*u+c*R;
        const p=blockAt(b,0,'wall',X,h*.5,Z,L/N+.012,h,.281,lit?0xbecacd:0xd8eee9,6,a,.57,1);
        band(b,p,X-c*.5*L/N,h*.5,Z+s*.5*L/N,.064,h+.127,.34,0x9d8766,4,a);
        band(b,p,X,h-.13,Z,L/N+.009,.157,.548,0xffdea8,7,a);
        band(b,p,X,.19,Z,L/N+.009,.38,.493,ink,4,a);
        if(lit){
          const [xx,zz]=worldPair(b,X+s*.19,Z+c*.19);
          boxes.push({o:p,x:xx,z:zz,a:a+b.rot,w:L/N,h,j,n:N})
        }
      }
    }
    const a=blockAt(b,0,'floor',x,h+.064,z,w+.65,.378,d+.65,0x98714f,5,0,2,2);
    for(let k=-2;k<=2;k++){
      band(b,a,x+k*3,h+.264,z,.143,.175,d+.46,0xc8a16e,4)
    }
  }
  function flight(b,x,z,a,w,n=16,dist=9.28,L=4.08){
    const c=cos(a),s=sin(a);
    for(let j=0;j<n;j++){
      const y=(j+1)*L/n,q=dist*(j+.5)/n;
      const o=blockAt(b,0,'floor',x+s*q,y*.5,z+c*q,w,y,dist/n+.002,0xb7a68e,48,a);
      band(b,o,x+s*(q-dist/(2*n)),y-.066,z+c*(q-dist/(2*n)),w,.048,.066,j%4===0?0xffeaba:0xdecba9,j%4===0?7:48,a)
    }
    for(let i of TURNS){
      const u=i*w*.5,r=[x+c*u,.528,z-s*u],t=[x+c*u+s*dist,L+.524,z-s*u+c*dist];
      const p=point(b,...r),q=point(b,...t);
      const o=bound(b,0,'trim',0xb79a68,p,q);
      beam(o,p,q,.316,.91,0x8d7456,5);
      beam(o,shift(p,0,.423,0),shift(q,0,.423,0),.366,.076,0xffe492,7)
    }
  }
  function bridgeSpan(b,x,z,X,Z,y,w=5.05,rails=true){
    const n=ceil(hypot(X-x,Z-z)/7.44),a=atan2(X-x,Z-z);
    const len=hypot(X-x,Z-z)/n;
    for(let i=0;i<n;i++){
      const u=mix(x,X,(i+.5)/n),v=mix(z,Z,(i+.5)/n);
      const o=blockAt(b,0,'floor',u,y-.269,v,w,.538,len+.031,0xcdb894,48,a);
      if(rails&&i>0)for(let k of TURNS){
        const l=u+k*w*.49*cos(a),r=v-k*w*.49*sin(a);
        band(b,o,l,y+.451,r,.215,1.115,len+.024,0x80c2bc,6,a);
        band(b,o,l,y+1.036,r,.239,.086,len+.045,0x614e3f,5,a);
        band(b,o,l,y-.178,r,.218,.163,len+.046,0xffe59e,7,a)
      }
    }
  }
  function shoppingCourt(x,z,south){
    const b=site(south?'成都 SKP · 南庭':'成都 SKP · 北庭',...coord(x,z),103.2,76.8,8.3,1,.008,'mall');
    const height=4.08,R=13,bronze=0x94734e,stone=0xc7b49e;
    for(let dir=0;dir<4;dir++){
      const f=face(b,dir),{half,block,put,xyz}=f,run=half-R;
      const n=ceil((run-6.8)/6.1),U=(run-6.8)/n;
      for(let s of TURNS){
        for(let j=0;j<n;j++){
          const u=(6.8+U*(j+.5))*s,hot=(j===1&&dir%2);
          const o=block(0,'wall',u,1.94,-4.43,U+.008,3.88,8.86,stone,48);
          put(o,u,1.855,-8.94,U-.106,3.512,.235,W,hot?398:397);
          put(o,u,1.846,.146,U-.119,3.487,.336,j%3?0xb4d8da:W,j%3?391:397);
          put(o,u,3.789,-4.4,U+.041,.568,10.56,bronze,5);
          put(o,u,height+.043,-3.6,U+.011,.119,6.85,0x65904f,52);
          put(o,u,3.588,-9.746,U+.042,.108,.169,0xffcf77,7);
          put(o,u,3.84,.91,U+.048,.146,.136,0xffde83,7);
          put(o,u,4.528,-9.34,U+.017,.893,.136,0x96c1c6,6);
          put(o,u,4.989,-9.34,U+.033,.085,.159,bronze,4);
          if(j%2===1){
            const can=0x589355;
            put(o,u,4.304,-2.97,U*.8,.43,2.82,0x9ac458,52);
            put(o,u,4.809,-2.97,2.642,.878,1.879,can,52,1,1,2,greens)
          }
        }
      }
      if(dir===1||dir===3){
        block(0,'floor',0,3.794,-4.521,13.64,.572,9.57,stone,48);
        for(let i=-10;i<=10;i++){
          const y=3.16-.458*cos(i*.363);
          const o=block(0,'trim',i*.643,3.971,.59,.338,2*(4.41-y),.524,0xc49656,5);
          put(o,i*.643,y-.365,.84,.241,.096,.261,0xffdd82,7)
        }
        block(0,'trim',0,5.15,.56,8.7,2.851,.435,W,396);
        block(0,'trim',0,4.968,-9.34,7.6,2.042,.382,W,south?398:396);
        for(let t of TURNS){
          const o=block(0,'core',6.57*t,1.96,-4.17,.61,3.92,9.4,bronze,5);
          put(o,6.57*t,2.074,.58,.314,3.705,.213,0xfed592,7)
        }
        const [a,,d]=f.loc(13,0,-19.17);
        flight(b,a,d,f.a,7.1,16,9.612);
        const [x1,,z1]=f.loc(-13,0,10.87);
        flight(b,x1,z1,f.a+PI,7.14,16,10.38)
      }else{
        const o=block(0,'trim',0,3.951,-4.516,13.75,.39,9.368,0x7d705b,4);
        put(o,0,4.09,-4.516,13.769,.189,9.472,stone,48);
        put(o,0,3.802,.212,13.82,.082,.27,gilt,7);
        block(0,'trim',0,4.961,-8.85,10.32,2.216,.262,W,396)
      }
    }
    // Rounded bronze parapets and planting beds wrap the four corners.
    for(let sx of TURNS)for(let sz of TURNS){
      function v(k,r,y){let a=k*HPI/6;return point(b,sx*(b.w/2-R+r*cos(a)),y,sz*(b.d/2-R+r*sin(a)))}
      for(let j=0;j<6;j++){
        const a=v(j,R,0),e=v(j+1,R,0),i=v(j,R,height),h=v(j+1,R,height),m=v(j,3.79,height),n=v(j+1,3.79,height);
        const o=bound(b,0,'wall',bronze,a,e,i,h);
        panel(o,a,e,h,i,0xc6b397,392,.5,1,3);
        const roof=bound(b,0,'floor',0x6b8846,i,h,n,m);
        panel(roof,i,h,n,m,0x679455,52,1,1,3);
        beam(o,v(j,R+.17,3.821),v(j+1,R+.17,3.821),.55,.548,bronze,4,2);
        beam(o,v(j,R+.56,3.869),v(j+1,R+.56,3.869),.284,.138,gilt,7,3);
        beam(roof,m,n,.688,.676,bronze,5,2);
        const p=v(j,3.79,0),q=v(j+1,3.79,0);
        panel(o,p,q,n,m,W,397,1,1,3)
      }
    }
    if(!south)glimmerBox(b,0,0,21.6,17.8,6.91,true);
    else glimmerBox(b,0,2.34,17.35,13.24,5.394,true);
    for(let s of TURNS){
      for(let t of TURNS){
        const X=s*22,Z=t*16;
        const o=blockAt(b,0,'bench',X,.413,Z,7.9,.826,7.9,0xab8e68,4,0,1,1,1,pillars);
        band(b,o,X,.89,Z,7.14,.227,7.14,0x628947,52,0,0,0,1,1,pillars);
        band(b,o,X,.722,Z,8.03,.116,8.03,0xffdf93,7,0,0,0,1,1,pillars);
        band(b,o,X,2.51,Z,.39,3.034,.388,0x524333,51,0,0,0,1,1,pillars);
        band(b,o,X,4.97,Z,6.44,4.31,5.031,south?0x6ca03c:0x499351,52,0,.125,.354,1,1,greens)
      }
    }
  }
  function shops(){
    shoppingCourt(1388,662,false);shoppingCourt(1390,945,true);
    const b=site('成都 SKP · K 大道',...coord(1388,820),112,102,7.84,1,.008,'mall');
    glimmerBox(b,0,40,21,13.5,6.67,true);
    bridgeSpan(b,0,-3,0,19,4.08,5.6);
    flight(b,0,29.1,PI,5.43,16,10.11);
    for(let s of TURNS){
      bridgeSpan(b,0,-3,33*s,-18,4.08,5.47);
      const end=blockAt(b,0,'floor',33*s,3.809,-18,6.47,.542,6.15,0xd8c4a7,48);
      band(b,end,33*s,4.57,-21.012,6.48,.98,.152,0x92b6c4,6);
      band(b,end,33*s,5.08,-21.012,6.51,.072,.204,0x6a594e,4);
      flight(b,46.81*s,-18,-s*HPI,5.562,16,10.611);
      const [px,pz]=worldPair(b,37*s,14);
      const wing=site('成都 SKP · 露台',px,pz,17,38,4.23,1,-.094*s,'mall');
      const slab=blockAt(wing,0,'core',0,1.921,0,16.42,3.842,37.46,0x938267,48);
      band(wing,slab,0,3.61,0,17.33,.46,38.35,0x987046,5);
      band(wing,slab,0,3.874,0,17.35,.127,38.45,0xffda82,7);
      band(wing,slab,0,4.069,0,17.47,.263,38.5,0x76a25d,52);
      for(let r of TURNS){
        for(let i=-2;i<=2;i++){
          const o=blockAt(wing,0,'wall',r*8.391,1.71,i*7.461,.314,3.414,7.427,W,i===0?396:397,0,1,1);
          band(wing,o,r*8.566,1.71,i*7.461-3.592,.29,3.454,.227,0xb39156,5)
        }
      }
      for(let j=-3;j<=3;j++)band(wing,slab,0,4.44,j*4.88,10.333,.581,3.389,j%2===0?0x5e9246:0x85ad50,52)
    }
    blockAt(b,0,'core',0,1.861,-3,2.611,3.722,2.514,0x857156,4,0,1,1,1,pillars);
    for(let s of TURNS)blockAt(b,0,'core',s*25,1.864,-14.34,1.283,3.728,1.282,0x84755b,4,0,1,1,1,pillars)
  }
  function greenHall(x,z,a,L,n,screen){
    const b=site('成都 SKP · 花园长廊',...coord(x,z),L,17.2,7.66,1,a,'mall');
    const step=L/n;
    const q=(x,r,k=0)=>point(b,x,.61+7.044*(.5-.5*cos(PI*r))+k,8.08-16.16*r);
    for(let i=0;i<n;i++){
      const xa=(i/n-.5)*L,xb=xa+step;
      const p=blockAt(b,0,'wall',(xa+xb)/2,2.613,-3.52,step+.013,5.226,.41,W,i%4?397:398);
      band(b,p,xa,2.7,-3.621,.216,5.4,.58,0x90744f,5);
      if(i%2===0){
        const col=blockAt(b,0,'core',xa,3.385,-7.59,.526,6.77,.526,0xad8f66,5);
        band(b,col,xa,3.32,-7.897,.149,6.212,.069,0xffdeb5,7)
      }
      for(let j=0;j<5;j++){
        const u=j/5,v=(j+1)/5,p=q(xa,u),r=q(xb,u),s=q(xb,v),t=q(xa,v);
        const o=bound(b,0,'floor',0x538057,p,r,s,t);
        panel(o,p,r,s,t,i%2?0x5f9346:0x699849,52,2,2,3);
        beam(o,p,t,.25,.231,0xc19660,5,2);
        if(i===0||i===n-1){
          const m=i===0?xa:xb;
          beam(o,q(m,u,-.48),q(m,v,-.48),.5,1.31,0xf0ece4,48,2);
          beam(o,q(m,u,-1.04),q(m,v,-1.04),.57,.23,0xedb668,7,2)
        }
        if(j===4){
          beam(o,q(xa,v,-.63),q(xb,v,-.63),.49,1.382,0x98724f,5,3);
          beam(o,q(xa,v,-1.31),q(xb,v,-1.31),.52,.148,0xffdb8b,7,2)
        }
      }
    }
    if(screen){
      for(let j=-9;j<9;j++){
        const line=(t,u)=>point(b,t*2.31,5.27+.98*cos(t*.339)+u,9.06+.862*cos(t*.264));
        const p=line(j,-1.63),r=line(j+1,-1.63),s=line(j+1,.01),v=line(j,.01);
        const shade=bound(b,0,'trim',0x87684b,p,r,s,v);
        panel(shade,p,r,s,v,0x9a764f,5,1,1,3);
        beam(shade,r,p,.561,.12,gilt,7,3);
        beam(shade,s,v,.701,.17,0xffdfa0,7,3);
        const support=blockAt(b,0,'trim',(j+.5)*2.31,1.708,8.664,2.394,3.42,.481,0x8d6649,5);
        band(b,support,(j+.5)*2.31,2.674+.88*cos((j+.5)*.332),8.686,2.397,3.65,.534,0x8d704f,5)
      }
      blockAt(b,0,'trim',0,5.65,10.172,22.73,4.323,.453,W,398)
    }
  }
  function planter(x,z,s,k){
    const [xx,zz]=coord(x,z);if(!free(xx,zz,s*.57))return;
    const p=piece(null,'bench',xx,.53,zz,s,1.06,s,0x9b7245,4,0,0,1,1,1,pillars);
    body(p,xx,.959,zz,s+.16,.092,s+.16,0xffd277,7,0,0,0,1,1,2,pillars);
    body(p,xx,1.132,zz,s-.288,.257,s-.288,k%2?0x688a37:0x569146,52,0,0,0,1,1,1,pillars);
    body(p,xx,1.451,zz,s-.461,.939,s-.461,k%2?0x85b545:0x79b849,52,.93*k,0,0,1,1,2,greens)
  }
  function gardenEdge(){
    // Interrupted handrails leave the entrances, metro side and park paths open.
    const [x,z]=coord(1384,1202);
    const bronze=0x816044;
    function arc(a,b,k){
      const dx=b[0]-a[0],dz=b[1]-a[1],L=hypot(dx,dz),angle=atan2(dx,dz);
      const xx=(a[0]+b[0])*.5,zz=(a[1]+b[1])*.5;
      if(!free(xx,zz,.45)||L<.1)return;
      const o=piece(null,'bench',xx,.357,zz,.72,.714,L+.136,bronze,4,0,angle);
      body(o,xx,.769,zz,.84,.177,L+.187,0xffd681,7,angle,0,0,1,1,3);
      body(o,xx,.911,zz,.95,.158,L+.148,0xb99664,5,angle);
      const s=cos(angle)*1.31,v=-sin(angle)*1.31;
      if(k%3)body(o,xx+s,.413,zz+v,1.93,.824,L*.92,k%2?0x577a3c:0x78963e,52,angle);
      if(k%4===1)lamps.push({o,x:xx,y:.921,z:zz})
    }
    const w=71.5,d=42.497,r=12;
    for(let k=0;k<4;k++){
      const a=HPI*k,si=round(sin(a)),co=round(cos(a)),T=si?d:w,D=si?w:d;
      const pt=(u,v)=>[x+co*u+si*v,z-si*u+co*v];
      const n=si?8:15;
      for(let j=0;j<n;j++){
        const t=(j+.5)*2/n-1;
        if(abs(t)<.166||k===1&&j===6||k===0&&j===4||k===2&&(j===2||j===11))continue;
        arc(pt((T-r)*(t-1/n),D),pt((T-r)*(t+1/n),D),j+11*k)
      }
      const corner=t=>pt((T-r)+r*sin(HPI*t),D-r+r*cos(HPI*t));
      for(let i=0;i<5;i++)arc(corner(i/5),corner((i+1)/5),k+i+1)
    }
    for(let i=0;i<14;i++){
      const a=TAU*(i+.517)/14,s=sin(a),c=cos(a);
      const k=1362+55*c,j=1206+37*s;
      if(i!==1&&i!==2&&i!==3&&i!==6)grove(k-2*s,j+2*c,k+3*s,j-3*c,2,.671+(i%4)*.064,7*i);
      if(i!==2&&i!==3)bollard(k+5*s,j-4*c,1.23,2)
    }
    for(const [x,z,X,Z,n,s] of [[1292,1163,1303,1182,4,.83],[1304,1221,1369,1240,8,.624],[1434,1240,1463,1220,6,.81],[1455,1171,1466,1208,6,.83],[1483,1091,1489,1233,13,.879],[1312,1089,1444,1085,12,1.124],[1436,1133,1513,1167,7,.888],[1235,1099,1241,1242,12,1.04],[1244,970,1279,1010,5,.71],[1412,768,1491,801,8,.824],[1371,740,1430,760,7,.704],[1488,849,1542,881,6,1.14],[1256,704,1303,720,5,.915]]){
      grove(x,z,X,Z,n,s,n*2)
    }
  }
  function garden(){
    gardenEdge();
    greenHall(1393,1124,.008,54,12,true);
    greenHall(1282,850,HPI,39,9,false);
    for(let [x,z] of [[1254,841],[1250,922],[1256,1207],[1320,686],[1292,1002],[1456,841],[1477,1156]])post(x,z,396,4.89,-HPI);
    for(let i=0;i<16;i++){
      const a=TAU*(i+.183)/16;
      const x=1362+60*cos(a),z=1206+42.6*sin(a);
      planter(x,z,i%2?6.43:4.84,i);
      for(let k of TURNS)bollard(x+4.62*k*sin(a),z-4.62*k*cos(a),1.24,1)
    }
    for(const [x,z,X,Z,n,s] of [[1250,564,1438,546,14,1.05],[1454,543,1554,593,9,1.27],[1237,582,1239,769,16,1.41],[1265,593,1271,734,11,.816],[1300,552,1312,758,19,1.04],[1331,574,1445,565,9,1.036],[1473,536,1479,784,23,.941],[1529,566,1542,784,23,1.25],[1567,575,1574,938,26,1.049],[1311,727,1439,731,12,.898],[1343,768,1381,757,6,.971],[1229,785,1237,944,11,.781],[1283,907,1297,1029,12,1.012],[1329,1002,1455,1011,12,.888],[1473,874,1485,1024,11,1.116],[1511,774,1534,989,18,1.206],[1521,1100,1501,1228,11,1.091],[1257,1092,1281,1195,8,.988],[1245,1228,1317,1248,8,1.081],[1417,1247,1490,1243,7,.695],[1459,1176,1472,1227,6,.741],[1290,1117,1343,1094,5,.884]]){
      grove(x,z,X,Z,n,s,n+3)
    }
    for(const z of [581,627,706,795,874,930,1009,1101,1162,1227]){
      bollard(1248,z,4.342,1);bollard(1494,z,4.178,1)
    }
    for(const z of [596,728,834,999,1023,1112,1190,1213]){
      seat(1287,z,HPI);seat(1491,z,-HPI)
    }
    for(let j=0;j<8;j++){
      const x=1299+j*22.9;
      for(let z of [594,776,1019,1164,1252])bollard(x,z,1.122,1)
    }
  }
  function pond(id,x,z,r,ratio,n,m){
    const [u,v]=coord(x,z),half=r*1.036,w=half*2/n,d=half*ratio*2/m;
    const waterTiles=Angling.pond(id,u,v,r,ratio,n,m);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const px=(i+.5)/n*2-1,pz=(j+.5)/m*2-1;
      if(px*px+pz*pz>1.21)continue;
      const xx=u+px*half,zz=v+pz*half*ratio,y=.072;
      const o=anchor(null,'floor',xx,y*.48,zz,w,y,d,0x497b8d,0,false);
      const mat=trs(m1,xx,y,zz,w+.005,d+.005,1,0,-HPI);
      waterTiles[i*m+j]=o;
      const k=pools.add(mat,W,id,u,v,r,3);
      if(k>=0)o.draw.push({B:pools,k,m:mat.clone(),c:0x487a8e,t:6})
    }
  }
  function pumps(){
    springs.length=0;
    pond(0,1004,917,31.48,1,9,9);
    pond(1,1362,1206,43.606,.707,13,10);
    const [x,z]=coord(1362,1206);
    for(let i=0;i<6;i++){
      const tall=i%2===0,a=i*PI/3+.41,d=tall?10.2:7.84;
      const xx=x+sin(a)*d,zz=z+cos(a)*d,n=tall?9:6,H=n*13/3,h=H/n;
      const b=site('成都 SKP · 生机之塔',xx,zz,2.377,2.377,H,n,0,'watercolumn');
      const tower={x:xx,z:zz,b,h,n,col:columns[i],cells:[]};
      springs.push(tower);tower.col.set(xx,zz,H,i);
      for(let j=0;j<n;j++){
        const y=h*(j+.5),r=2.45-.159*j/n;
        const o=anchor(b,'core',xx,y,zz,r,h,r,0x2a435b,j);
        b.counts[j]=b.left[j]=2;
        body(o,xx,y,zz,r,h+.013,r,0x152f50,5,0,0,0,1,1,4,pillars);
        body(o,xx,y+h*.5-.187,zz,r+.157,.307,r+.157,0x304a66,4,0,0,0,1,1,3,pillars);
        body(o,xx,y+h*.5-.17,zz,r+.239,.119,r+.239,0x70bdea,7,0,0,0,1,1,4,pillars);
        if(j===0){
          body(o,xx,.24,zz,3.52,.465,3.52,0x212f40,5,0,0,0,1,1,3,pillars);
          body(o,xx,.392,zz,3.55,.132,3.55,0x97e9ff,7,0,0,0,1,1,3,pillars)
        }
        if(j===n-1){
          body(o,xx,H-.017,zz,r-.157,.084,r-.157,0x0e1d2a,5,0,0,0,1,1,3,pillars);
          for(let t of TURNS)body(o,xx+t*.511,H+.394,zz,.044,.79,.044,0x7996ab,4)
        }
        for(let q=0;q<4;q++){
          const a=q*HPI+.08*i;
          body(o,xx+sin(a)*r*.5,y,zz+cos(a)*r*.5,.073,h-.04,.061,0x5c7793,4,a)
        }
        tower.cells.push({o,y,r:r+.327})
      }
    }
  }
  function initWater(){
    if(pools)return;
    columns=Array.from({length:6},()=>new T.Vector4());
    const un={...uniforms,ngColumns:{value:columns}};
    const intro=sampleShadow+glnoise+`
    uniform float clock;
    varying vec3 pos,N,tint;
    varying vec2 st;
    flat varying vec4 meta;
    vec3 showLight(float tower,float h){
      float t=mod(clock,240.);
      vec3 blue=vec3(.074,.484,1.24),aqua=vec3(.056,1.04,.996);
      vec3 col=mix(blue,aqua,.243+.224*sin(t*.676+tower*.762+h*.17));
      float mode=smoothstep(55.,61.,t)*(1.-smoothstep(112.,121.,t));
      col=mix(col,vec3(.073,.277,1.128)+vec3(.311,.604,.285)*(.5+.5*cos(.914*h-t*1.932+tower)),mode);
      float prism=smoothstep(117.,124.,t)*(1.-smoothstep(172.,181.,t));
      col=mix(col,.591+.471*cos(vec3(.14,2.32,4.221)+tower*.94+h*.104+clock*.365),prism);
      float wave=smoothstep(178.,184.,t)*(1.-smoothstep(231.,239.,t));
      col=mix(col,mix(vec3(1.07,.38,.155),vec3(.713,.109,.947),.5+.5*sin(clock*.419-h*.117)),wave);
      return col;
    }
    vec3 mistAt(float d,vec3 v,vec3 c){
      float fog=1.-exp(-max(0.,d-15.)*.00054-pow(d*.00064,2.));
      return underwater(mix(c,hazeColor(v),fog),pos,v,d,clock);
    }`;
    const poolMat=new T.ShaderMaterial({uniforms:un,polygonOffset:true,polygonOffsetUnits:-4,polygonOffsetFactor:-.17,vertexShader:sharedVS,fragmentShader:intro+`
    uniform vec4 ngColumns[6];
    uniform float mirrorOn;
    uniform sampler2D reflMap;
    uniform mat4 mirrorM;
    void main(){
      vec2 q=(pos.xz-meta.yz)/meta.w;
      bool skp=meta.x>.5&&meta.x<1.5;
      bool lagoon=meta.x>1.5;
      if(skp)q.y/=.707;else if(lagoon)q.y/=.801;
      float th=atan(q.y,q.x),r=length(q);
      float rim=skp?.716+.229*cos(th*6.+.71)+.047*sin(th*3.):.797+.154*cos(th*5.+.419);
      if(lagoon)rim=.84+.089*cos(3.*th)+.038*sin(6.*th);
      float border=(rim-r)*meta.w;
      if(border<=0.)discard;
      vec3 v=pos-cameraPosition;float d=length(v);v/=max(.001,d);
      float t=clock;
      vec2 xy=pos.xz-meta.yz;
      float wave=noise(xy*1.63+vec2(t*.663,t*.341))-.5;
      float ripple=sin(3.134*xy.y+1.756*xy.x-t*1.811+3.9*wave)*(.64+.33*sin(xy.y*1.46+t*.73));
      vec2 grain=vec2(wave,ripple);
      vec3 warm=vec3(1.22,.763,.259);
      float edge=.21*sin(th*4.+t*.7);
      vec3 c=mix(vec3(.042,.148,.237),skp?vec3(.127,.388,.583):vec3(.164,.624,.687),cycle.x)*(.93+.15*wave+.034*ripple);
      vec3 refl=hazeColor(reflect(v,vec3(0.,1.,0.)));
      vec4 proj=mirrorM*vec4(pos.x,.0,pos.z,1.);
      if(mirrorOn>.5&&proj.w>.0&&d<465.){
        vec2 p=proj.xy/proj.w*.5+.5;
        if(min(min(p.x,1.-p.x),min(p.y,1.-p.y))>.019)refl=texture2D(reflMap,p+grain*.0046).rgb;
      }
      float fres=pow(clamp(1.+v.y,0.,1.),3.);
      c=mix(c,refl,.236+.52*fres+.098*ripple);
      float shine=max(0.,dot(reflect(v,normalize(vec3(.073*wave,1.,.041*ripple))),solar));
      c+=pow(shine,56.)*vec3(.68,.51,.26)*cycle.x;
      if(lagoon){
        float drift=sin(1.889*border-clock*2.29+1.12*ripple);
        vec3 clear=mix(vec3(.028,.344,.495),vec3(.073,.71,.833),cycle.x);
        c=mix(c,clear,.324)+vec3(.12,.174,.141)*(drift*.36+.53+wave*.34)*smoothstep(-1.,.6,drift);
        c+=vec3(.69,.919,1.)*(1.-smoothstep(.16,1.94,border+.458*drift+.111*ripple))*.521;
      }else if(!skp){
        float f=abs(fract(r*22.+.43)-.5),burn=1.-smoothstep(.0,.096,f);
        float core=.287+.048*cos(5.*th+.418);
        vec3 coin=mix(vec3(.392,.218,.066),vec3(.834,.642,.378),cycle.x)*(1.+.092*burn);
        if(r<core)c=mix(coin,vec3(.995,.859,.561),.28*burn+.11*sin(th*20.));
        float a=th-floor((th+.084)/1.25664+.5)*1.25664;
        float k=length(q-vec2(cos(th-a-.084),sin(th-a-.084))*.632);
        c=mix(c,coin,1.-smoothstep(.126,.131,k));
        c+=vec3(.814,.734,.326)*max(1.-smoothstep(.004,.012,abs(r-core)),1.-smoothstep(.003,.012,abs(k-.131)));
      }else if(d<350.){
        for(int i=0;i<6;i++){
          vec4 pole=ngColumns[i];
          if(pole.z<.1)continue;
          float span=length(pos.xz-pole.xy);
          float spray=1.-smoothstep(1.57,3.24+wave*.628,span);
          float streak=max(0.,sin(9.2*span-t*7.632+wave*2.638));
          float halo=1./(1.+span*span*.078);
          vec3 glow=showLight(float(i),0.);
          c+=glow*halo*(.263+.684*cycle.z+.088*streak);
          c+=mix(glow,vec3(.964,.991,1.),.78)*spray*(.493+.298*wave+.341*streak);
        }
      }
      float lip=1.-smoothstep(.115,.253,border);
      c=mix(c,mix(vec3(.74,.592,.458),warm,cycle.z*.647),lip);
      c+=vec3(.892,.888,.715)*(.27+.236*cycle.z)*(1.-smoothstep(.093,.824,border+edge));
      gl_FragColor=vec4(mistAt(d,v,c),1.);
    }`});
    const fallMat=new T.ShaderMaterial({uniforms:un,vertexShader:sharedVS,transparent:true,depthWrite:false,fragmentShader:intro+`
    void main(){
      vec3 v=pos-cameraPosition;float d=length(v);v/=max(.001,d);
      float t=clock,h=pos.y;
      bool cube=meta.x>7.;
      float X=st.x*(cube?meta.z*12.:139.);
      float ph=hash(vec2(floor(X),meta.x+.131));
      float speed=(cube?2.38:4.463)*(1.+.46*ph);
      float flow=sin((h+speed*t)*.813+6.284*ph);
      float roll=h+speed*t;
      float cover=1.-smoothstep(.109,.479,abs(fract(X+.013*roll)-.5));
      float streak=smoothstep(.29,.914,.5+.5*sin(roll*.98+ph*31.));
      float sparkle=pow(max(0.,sin(roll*4.42+ph*41.5)),13.);
      float veil=noise(vec2(X*.41,h*.666+clock*3.397));
      float farFade=1.-smoothstep(43.,152.,d);
      float spk=farFade*cover*(streak*.445+sparkle*.171+veil*.551);
      vec3 c;float a;
      if(!cube){
        float y=st.y;
        float ring=1.-smoothstep(.005,.043,abs(y-.962));
        float rim=1.-smoothstep(.005,.227,abs(y-.953));
        float pool=1.-smoothstep(.0,3.784,h);
        vec3 g=showLight(meta.x,h);
        float day=cycle.x;
        vec3 cold=mix(g,vec3(.529,.786,.934),day*.649);
        float edge=1.-max(0.,-dot(v,normalize(N)));
        c=cold*(.565+.257*veil+spk*.588+.17*edge);
        c+=vec3(.133,.224,.229)*(flow*.25+spk*.82);
        c+=g*(.278*rim+pool*(.355+.428*veil))+.353*ring+pool*.22;
        a=clamp(.426+.34*spk+.512*ring+.126*edge+.183*rim+pool*.38+.12*cycle.z,.35,.99);
      }else{
        float y=st.y;
        float panel=(meta.x-9.+st.x)/meta.y;
        float corr=noise(vec2(X*.63,roll*4.7));
        float u=panel+.008*(corr+veil-1.);
        float post=1.-smoothstep(.024,.058,abs(abs(u-.5)-.148-.057*smoothstep(.42,.94,y)));
        float glint=exp(-abs(y-.264-.042*(veil-.5)-.023*(corr-.5))*7.674);
        float top=smoothstep(.67,.993,y);
        vec3 tintA=mix(vec3(.43,.62,.718),vec3(.358,.463,.591),cycle.z);
        c=mix(tintA,vec3(.925,.65,.417),top);
        c=mix(c,vec3(.47,.286,.203),post*(.56+.2*veil));
        c+=vec3(.969,.754,.544)*glint*(.29+.69*cycle.z)*(1.-post*.77)+vec3(.671,.842,.859)*(.228*spk+.134*veil+.096*(corr-.5));
        c+=vec3(.47,.392,.208)*pow(y,18.)*.89+vec3(.779,.782,.761)*exp(-y*12.)*.43;
        a=.764+.163*glint+.121*spk;
      }
      gl_FragColor=vec4(mistAt(d,v,c),a);
    }`});
    pools=new DistrictBatch(new T.PlaneGeometry(1,1),306,306,false,false);
    pools.drawn.material=poolMat;
    foam=new Batch(new T.CylinderGeometry(.5,.536,1,20,1,true),54,true,false,true,fallMat);
    film=new Batch(new T.PlaneGeometry(1,1),108,true,false,true,fallMat);
    foam.mesh.renderOrder=film.mesh.renderOrder=3
  }
  function draw(){
    if(!foam||!springs.length)return;
    const p=camera.position,t=sim,lit=uniforms.cycle.value.z;
    const range=quality?741:412,age=t%240;
    const dx=springs[0].x-p.x,dz=springs[0].z-p.z,D=dx*dx+dz*dz;
    if(D<range*range&&abs(p.y)<510){
      for(let i=0;i<6;i++){
        const {x,z,h,n,col,cells}=springs[i];
        let high=0;
        for(let j=0;j<n;j++){
          const {o,y,r}=cells[j];
          if(o.dead||o.falling)break;
          high=(j+1)*h;
          foam.add(trs(m1,x,y,z,r,h+.012,r,i*.076),W,i,y,j,n)
        }
        col.z=high;
        if(!high||D>186*186||p.y>120)continue;
        const colr=age>120&&age<179?[0x95baff,0xff7cc5,0x76efc8,0xa195ff,0xffb284,0x77dbff][i]:age>181&&age<233?0xfd72be:0x53baff;
        const near=D<89**2&&p.y<48;
        const count=near?(quality?8:4):3;
        if(lit>.14&&puffMesh.count<763){
          billboard(x,1.634,z,10.28,colr,.34*lit,3);
          billboard(x,high-.24,z,6.81,colr,.334*lit,3)
        }
        for(let j=0;j<count&&puffMesh.count<764;j++){
          const phase=(j*.529+.415*t+i*.137)%1,a=j*2.398+i*.812+.37*sin(t*1.056+j);
          const r=1.344+1.134*phase,x1=x+cos(a)*r,z1=z+sin(a)*r;
          billboard(x1,phase*1.124+.432,z1,3.9+phase*2.3,lit>.5?0x95cdf6:0xf2ffff,.63*sin(phase*PI),0,t*.452+j,phase+i,.741);
          if(near){
            const f=(t*2.13+j*.387+i*.451)%1,k=1.173+1.21*f;
            drops.add(trs(m1,x+cos(a)*k,.15+f*(2.782-2.66*f),z+sin(a)*k,.073,.117,.07,a),0xd3eaf4,6)
          }
        }
      }
    }
    if(p.y<227)for(let k=0;k<boxes.length;k++){
      const q=boxes[k];
      if(q.o.dead||q.o.falling||abs(q.x-p.x)>362||abs(q.z-p.z)>362)continue;
      film.add(trs(m1,q.x,q.h*.5,q.z,q.w-.021,q.h-.151,1,q.a),W,9+q.j,q.n,q.w,q.h)
    }
  }
  function build(){
    initSheets();initWater();
    boxes.length=0;
    center();
    plaza();
    shops();
    garden();
    pumps();
  }
  return {build,draw}
})();
function globalPlazas(){NorthGates.build()}
function northGateDraw(){NorthGates.draw()}
