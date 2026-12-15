// Huafu Avenue & the south bank. X/Z coordinates follow the same survey as
// RoadReal. The four additional canvases are painted locally at map startup.
function yuandaSkin(id,g){
  if(id<420||id>423)return false;
  const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  function type(t,x,y,w,h,c,weight=700,font='"Microsoft YaHei UI","Microsoft YaHei",Arial,sans-serif'){
    g.save();g.font=weight+' 100px '+font;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;
    g.translate(x,y);g.scale(w/max(1,g.measureText(t).width),h/100);g.fillText(t,0,0);g.restore()
  }
  function gradient(x,y,X,Y,...c){
    const l=g.createLinearGradient(x,y,X,Y);
    c.forEach((v,i)=>l.addColorStop(i/(c.length-1),v));return l
  }
  function poly(c,...points){
    g.fillStyle=c;g.beginPath();for(const [a,b] of points)g.lineTo(a,b);g.closePath();g.fill()
  }
  const circle=(x,y,r,c)=>{
    g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()
  };
  const solid='#fffbef',orange='#ffb443',midnight='#182d3a';
  g.save();g.clearRect(0,0,512,512);
  if(id===420||id===421){
    const rows=id===420?[
      ['远大购物中心','GRAND SHOPPING CENTER','#f0eee8','#a8233b','A'],
      ['远大购物中心','GRAND SHOPPING CENTER','#343232','#fff1d9','B'],
      ['蓝润置地广场','LANRUN   •   LANDMARK','#162e46','#f2fbff'],
      ['远大海湾云锦','GRAND   •   RIVERSIDE','#283532','#f0d7a3']
    ]:[
      ['海湾大酒店','GRAND BAY HOTEL   /   CHENGDU','#314651','#f5e4c5'],
      ['左 岸 花 都','JINJIANG    •    WEST BANK','#745643','#ffe3a7'],
      ['景 茂 城 果','JINGMAO   /   HUAFU AVENUE','#343737',solid],
      ['璞 锦 书 院','P U J I N     A C A D E M Y','#324b42','#ffdd97']
    ];
    rows.forEach(([a,b,bg,fg,c],i)=>{
      const y=i*128;
      fill(0,y,512,128,bg);
      const x=c?211:256,w=c?351:423;
      type(a,x,y+48,w,60,fg,800);
      type(b,x,y+97,w-6,22,fg,600);
      if(c){
        fill(406,y+15,1.8,98,fg);
        type(c,453,y+62,67,96,fg,800,'Arial')
      }else{
        fill(17,y+20,4,88,fg);fill(490,y+20,4,88,fg)
      }
    })
  }else if(id===422){
    // Four small illustrated window displays. No external artwork.
    for(let i=0;i<4;i++){
      g.save();g.translate((i%2)*256,floor(i/2)*256);
      g.beginPath();g.rect(0,0,256,256);g.clip();
      if(!i){
        fill(0,0,256,256,gradient(0,0,201,247,'#032540','#174c79','#4696b5'));
        circle(173,111,56,'#ffe09d');
        const shades=['#b4bec2','#6c95a0','#285673','#173552'];
        for(let j=0;j<4;j++){
          let v=161+20*j,pts=[];
          for(let a=0;a<=18;a++)pts.push([a*15,v+17*cos(.77*a+3.28*j)+9*cos(a*2.13+j*8)]);
          poly(shades[j],[0,256],...pts,[256,256])
        }
        type('锦江之夜',94,33,145,35,solid);
        type('R I V E R    N I G H T',85,62,120,13,solid);
        for(let j=0;j<9;j++)fill(17+23*j,226-9*sin(j*6.7),7,3,orange)
      }else if(i===1){
        fill(0,0,256,256,gradient(0,0,234,194,'#82233b','#ef5636','#ffab32'));
        for(let k=0;k<13;k++){
          g.strokeStyle='#ffe5b280';g.lineWidth=2.4;
          g.beginPath();g.arc(235,180,k*13+28,0,TAU);g.stroke()
        }
        type('55',95,77,144,142,solid,900,'Arial');
        type('CITY  BEAT',98,154,146,25,midnight,800);
        type('天府不眠夜',124,214,200,39,solid,800)
      }else if(i===2){
        fill(0,0,256,256,'#e5dfc1');
        circle(126,133,105,'#156e60');circle(126,133,93,'#173f3c');
        circle(140,146,55,'#f2e9d6');circle(140,146,43,'#a85f3c');
        circle(140,146,32,'#643420');circle(130,141,13,'#fff0cf');circle(149,141,13,'#fff0cf');
        poly('#fff0cf',[119,148],[140,170],[160,148]);
        type('COFFEE',126,69,104,19,solid,700);
        type('西岭小馆',124,230,139,28,solid);
        fill(26,88,61,9,'#fead43')
      }else{
        fill(0,0,256,256,gradient(0,14,183,213,'#40203e','#74365e','#c47481'));
        for(let k=0;k<7;k++){
          const z=71+23*k;
          poly(k%2?'#7e445c':'#b85871',[0,z],[133,z-72],[256,z+11],[256,z+37],[133,z-47],[0,z+26])
        }
        type('S P R I N G',114,46,169,26,'#ffe4b6');
        type('花间有约',128,154,209,52,solid,800);
        fill(27,210,191,3,orange);type('ART    /    DESIGN',114,232,145,16,solid)
      }
      g.restore()
    }
  }else{
    // A light limestone running bond, slightly different warm/cool tiles.
    const shades=['#dfded9','#eae8e1','#d9d9d5','#f2f1eb','#d8d8d4','#e6e5e0','#ebebe7'];
    fill(0,0,512,512,'#acada8');
    for(let j=0;j<16;j++)for(let k=-1;k<5;k++){
      const x=k*128+(j%4)*32,y=j*32,c=shades[(j*5+k*11+77+(j*k+100)%4)%7];
      fill(x+.64,y+.74,127.1,30.97,c);
      fill(x+1.27,y+1.58,126,1.13,'#ffffff7e')
    }
  }
  g.restore();return true
}
const Yuanda=(()=>{
  const W=0xffffff,frost=0xf1f0ea,alum=0xd5dedf,slate=0x364957,iron=0x273946,night=0x152737,
        glass=0xcfdae4,chalk=0xeee7d4,bronze=0x91745b,warm=0xffdc98,cool=0xe0f6ff,
        sides=[-1,1],scale=refPoints[52][2],p=(x,z)=>gp(52,x,z);
  const width=(x,z)=>hypot(x,z);
  const sign=k=>(k<4?420:421)+(3-(k&3))/8192;
  const panel=k=>422+((k&1)*64+1-((k>>1)&1))/8192;
  const start=(title,x,z,w,d,h,n,rot=0,kind='house')=>site(title,...p(x,z),w,d,h,n,rot,kind);
  function add(o,x,y,z,w,h,d,c,t=0,a=0,u=1,v=1,rank=0,batch=stat,rx=0,rz=0){
    const m=trs(m1,x,y,z,w,h,d,a,rx,rz),k=batch.add(m,c,t,u,v,1,rank);
    if(k>=0)o.draw.push({B:batch,k,m:m.clone(),c,t});
    return o
  }
  function frame(b,x,z,a,len){
    const co=cos(a),si=sin(a),loc=(u,r)=>[x+co*u+si*r,z-si*u+co*r];
    function trim(o,u,y,r,w,h,d,c,t=0,U=1,V=1,K=0,B=stat,da=0,rx=0,rz=0){
      const [X,Z]=loc(u,r);return add(o,X,y,Z,w,h,d,c,t,a+da,U,V,K,B,rx,rz)
    }
    function put(l,type,u,y,r,w,h,d,c,t=0,U=1,V=1,K=0,B=stat,da=0){
      const [X,Z]=loc(u,r),C=abs(cos(a+da)),S=abs(sin(a+da));
      const o=anchor(b,type,X,y,Z,C*w+S*d,h,C*d+S*w,c,l);
      if(b&&hitTypes[type])b.left[l]=b.counts[l]+=hitTypes[type];
      return add(o,X,y,Z,w,h,d,c,t,a+da,U,V,K,B)
    }
    function plaque(l,u,y,r,w,h,id,c=night){
      let q=put(l,'trim',u,y,r,w+.21,h+.23,.335,c,4,1,1,3);
      trim(q,u,y,r+.18,w,h,.069,W,sign(id),1,.25,3);
      trim(q,u,y+h*.5+.123,r+.113,w+.184,.061,.18,id===1?warm:cool,7);
      return q
    }
    function poster(o,u,y,r,w,h,id){
      trim(o,u,y,r,w+.203,h+.224,.185,iron,4);
      trim(o,u,y,r+.098,w,h,.063,W,panel(id),.5,.5,2)
    }
    return {b,a,len,x,z,loc,put,trim,plaque,poster}
  }
  const mid=b=>frame(b,b.x,b.z,b.rot,b.w);
  function plane(b,i,r=0){
    const a=b.rot+i*HPI,L=i%2?b.d:b.w,c=(i%2?b.w:b.d)/2+r;
    return frame(b,b.x+c*sin(a),b.z+c*cos(a),a,L)
  }
  // A clock-wise survey ring. Each segment's +z faces away from the interior.
  function edge(b,A,B){
    const x=(A[0]+B[0])/2,z=(A[1]+B[1])/2,dx=B[0]-A[0],dz=B[1]-A[1];
    return frame(b,...p(x,z),atan2(dz,-dx),width(dx,dz)*scale)
  }
  function skins(id,w,stories,spacing=1.87){
    const [c,y]=skinRepeat[id]||(id===391?[6,2]:[1,1]);
    return [max(1,round(w/spacing))/c,stories/y]
  }
  function shell(f,l,type,u,y,r,w,h,d,t,stories,K=4,color=W,pitch=1.87){
    const [U,V]=skins(t,w,stories,pitch);
    return f.put(l,type,u,y,r,w,h,d,color,t,U,V,K)
  }
  function shellAll(b,l,y,h,n,skin=68,span=12,space=1.88,tint=W){
    for(let j=0;j<4;j++){
      const F=plane(b,j),N=ceil(F.len/span),w=F.len/N;
      for(let k=0;k<N;k++)shell(F,l,'wall',(k+.5)*w-F.len*.5,y,-.246,w+.012,h,.501,skin,n,4,tint,space)
    }
  }
  function cap(b,l,y,w,d,h,c,mat=48,r=0,z=0,span=15){
    const F=mid(b),nx=ceil(w/span),nz=ceil(d/span);
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
      F.put(l,'floor',r+w*((i+.5)/nx-.5),y,z+d*((j+.5)/nz-.5),w/nx+.017,h,d/nz+.017,c,mat,1,1,4)
  }
  function plant(b,l,x,z,y,w=5.4,d=4.82,h=2.12){
    const F=mid(b);
    const a=F.put(l,'trim',x,y+h/2,z,w,h,d,alum,49);
    F.trim(a,x,y+h+.01,z,w+.072,.173,d+.079,slate,58);
    for(let s of sides)F.trim(a,x+s*w*.239,y+h+.125,z,min(w*.442,d*.79),.179,min(w*.442,d*.79),0x839097,4,1,1,0,pillars)
  }
  function post(F,l,u,r,y,h,w,c=iron){
    const a=F.put(l,'wall',u,y+h/2,r,w,h,w,c,4);
    F.trim(a,u,y+.388,r,w+.159,.773,w+.159,slate,48);return a
  }
  function boxCore(b,l,x,z,y,h,w=5.8,d=5.8){
    return mid(b).put(l,'core',x,y+h/2,z,w,h,d,0x59636b,49)
  }
  function beam(F,o,u1,r1,u2,r2,y,w,h,c,t=4){
    const a=atan2(u2-u1,r2-r1);
    F.trim(o,(u1+u2)/2,y,(r1+r2)/2,w,h,width(u1-u2,r1-r2)+.039,c,t,1,1,0,stat,a)
  }
  function diagonal(F,o,u,y,v,w,h,d,a,c,t=4){
    F.trim(o,u,y,v,w,h,d,c,t,1,1,0,stat,0,0,a)
  }
  // Convex podium fill. Each narrow strip remains a proper, breakable slab.
  function plate(b,ring,l,y,h,c,step=9.4){
    const levels=Array.from(new Set(ring.map(q=>q[1]))).sort((x,z)=>x-z);
    const range=z=>{
      let left=1e6,right=-1e6;
      for(let i=0;i<ring.length;i++){
        const [x0,z0]=ring[i],[x1,z1]=ring[(i+1)%ring.length];
        if(z<min(z0,z1)||z>max(z0,z1)||z0===z1)continue;
        const x=mix(x0,x1,(z-z0)/(z1-z0));
        left=min(left,x);right=max(right,x)
      }
      return [left,right]
    };
    for(let i=1;i<levels.length;i++){
      const z0=levels[i-1],z1=levels[i],count=ceil((z1-z0)*scale/step),d=(z1-z0)/count;
      for(let j=0;j<count;j++){
        const z=z0+d*(j+.5),[a,r]=range(z),[a0,r0]=range(z-d*.499),[a1,r1]=range(z+d*.499);
        if(r-a<.01)continue;
        const n=ceil((r-a)*scale/14.27);
        for(let k=0;k<n;k++){
          const t=(k+.5)/n,w=(r-a)*scale/n,[X,Z]=p(mix(a,r,t),z);
          // An oblique last tile covers the chamfer without a stair-stepped roof.
          const sk=(mix(a1,r1,t)-mix(a0,r0,t))*scale,
           extra=max(abs(r0-r1),abs(a0-a1))*scale/(n*2),
           o=anchor(b,'floor',X,y,Z,w+abs(sk)+extra,h,d*scale,c,l);
          m1.set(w+extra+.019,0,sk,X,0,h,0,y,0,0,d*scale+.021,Z,0,0,0,1);
          const id=stat.add(m1,c,48,2,2,1,4);
          if(id>=0)o.draw.push({B:stat,k:id,m:m1.clone(),c,t:48})
        }
      }
    }
  }
  const windows=[103,104,112,154,126,127,114,104,126,112];
  function strip(o,F,u,y,r,w,h,d,c,t=4,K=0){F.trim(o,u,y,r,w,h,d,c,t,1,1,K,street)}
  function shop(F,l,u,w,h,i,y=0,k=0,n=0){
    const frameColor=[iron,0x73543e,0x465958,bronze,0x454c52][i%5],id=windows[i%windows.length];
    const high=h>6.34,a=high?1.46:1.09;
    const o=shell(F,l,'wall',u,y+h/2,k-.23,w+.007,h,.441,391,1,2,[W,0xe6deda,0xf9ead7,0xd6e0de][i%4],1.44);
    F.trim(o,u,y+h-a*.52,k+.092,w+.008,a+.044,.512,frameColor,4);
    strip(o,F,u,y+h-.037,k+.411,w+.019,.064,.202,warm,7);
    strip(o,F,u-w*.5+.105,y+h*.5,k+.028,.211,h,.52,alum);
    if(n<2){
      strip(o,F,u,y+.222,k+.004,w,.446,.521,0x4d5053);
      const logo=min(w*.737,4.927);
      strip(o,F,u,y+h-a*.55,k+.366,logo,a*.854,.097,W,id);
      if(n===0){
        const b=min(2.625,.354*w);
        strip(o,F,u,y+1.61,k+.102,b+.22,3.19,.202,iron);
        strip(o,F,u,y+1.582,k+.21,b,3.02,.104,0xa3d0e2,6);
        strip(o,F,u,y+1.588,k+.316,.082,3.082,.127,slate);
        if(i%3!==1){
          const side=(i%2?1:-1);
          F.poster(o,u+w*.336*side,y+2.08,k+.072,min(w*.195,1.775),2.59,(i*5)%4)
        }
      }
    }
    return o
  }
  function arcade(F,l=0,h=6.464,N=12,port=[],off=0,seed=0,e=1,y=0){
    const n=max(1,round(F.len/N)),w=F.len/n;
    for(let i=0;i<n;i++){
      const u=w*(i+.5)-F.len/2;
      if(port.some(([a,b])=>abs(a-u)<b*.5))continue;
      shop(F,l,u,w,h,i+seed,y,off,e)
    }
  }
  function portico(F,l,u,y,w,d,id=-1){
    const o=F.put(l,'trim',u,y,d*.5-.203,w,.354,d+.935,slate,4);
    F.trim(o,u,y+.226,d*.5-.203,w-.254,.193,d+.836,0x95b8c9,6);
    F.trim(o,u,y-.186,d+.201,w+.077,.251,.355,frost,4);
    strip(o,F,u,y-.339,d+.11,w-.352,.045,.218,warm,7);
    const count=ceil(w/2.22);
    for(let k=0;k<=count;k++){
      const x=u+(w-.24)*(k/count-.5);
      strip(o,F,x,y+.35,d*.5-.192,.109,.087,d+.916,iron);
      if(k%2)strip(o,F,x,y-.203,d*.46,.121,.065,d*.769,cool,7)
    }
    for(let s of sides){
      const x=u+(w*.5-.534)*s;
      const q=post(F,l,x,d-.674,0,y-.08,.409,slate);
      F.trim(q,x,1.08,d-.674,.582,2.16,.582,bronze,5);
      strip(q,F,x,y-.72,d-.654,.546,.986,.548,warm,7)
    }
    if(id>=0)F.plaque(l,u,y+1.239,d+.264,min(11.23,w*.842),1.855,id)
  }
  function foyer(F,u,y,w,h,l,id){
    const n=max(3,round((w-5)/3.6)),d=(w-5.8)/n;
    for(let i=0;i<n;i++){
      const v=u+(i+.5-n*.5)*d;
      if(abs(v-u)<2.4)continue;
      const a=F.put(l,'wall',v,y+1.92,-.47,d-.035,3.839,.197,0x99b7c5,6);
      F.trim(a,v-d*.5,y+1.92,-.48,.125,3.84,.337,0xcab893,4);
      strip(a,F,v,y+1.412,-.333,d,.096,.082,warm,7)
    }
    for(let s of sides){
      const x=u+s*(w*.5-1.44),q=F.put(l,'wall',x,y+h*.5,-.102,2.92,h,.691,alum,4);
      F.poster(q,x,y+2.85,.305,1.9,3.824,id+(s>0?1:0))
    }
    const top=F.put(l,'trim',u,y+h*.5+1.928,-.48,w-5.63,h-3.814,.286,0xa5c2c9,391,2,.5);
    F.trim(top,u,y+3.981,-.323,w-5.66,.321,.438,slate,5);
    strip(top,F,u,y+3.851,-.133,w-5.66,.071,.229,warm,7)
  }
  function retailCore(b,o,w,d,h,index){
    const C=index%2?0x72553e:slate;
    for(let k=0;k<4;k++){
      const a=b.rot+k*HPI,L=k%2?d:w,T=k%2?w:d;
      const F=frame(b,o.x+sin(a)*.5*T,o.z+cos(a)*.5*T,a,L);
      F.trim(o,0,h*.5,.081,L+.154,h,.17,C,4);
      if(k%2===1||b.d<150)F.poster(o,0,2.561,.246,min(L*.71,2.918),3.424,(index+k)%4);
      const high=min(5.77,h-.488);
      for(let s of sides){
        strip(o,F,s*(L*.5-.318),high*.5,.236,.142,high,.277,0xd8b780,5);
        strip(o,F,s*(L*.5-.128),high*.5,.306,.069,high,.158,warm,7)
      }
      strip(o,F,0,high-.232,.339,L+.763,.456,.557,bronze,5);
      strip(o,F,0,high-.424,.377,L+.842,.123,.561,warm,7);
      strip(o,F,0,.29,.153,L+.524,.578,.357,0xcfb899,48)
    }
  }
  function chandelier(b,x,z,w,drop,y,n){
    const [X,Z]=p(x,z);
    const M=frame(b,X,Z,0,w*2),a=M.put(0,'trim',0,y-.138,0,w*.794,.276,w*.794,0x907659,5,1,1,2,pillars);
    const h=y-drop;
    for(let i=0;i<n;i++){
      const rot=TAU*i/n,r=w*.724,u=sin(rot)*r,v=cos(rot)*r,sz=2*Math.tan(PI/n)*r;
      M.trim(a,u,h,v,sz+.067,.218,.426,0xd5a964,5,1,1,0,street,rot);
      M.trim(a,u,h-.136,v,sz+.061,.112,.382,0xffebc2,7,1,1,0,street,rot);
      if(i%3===0){
        M.trim(a,u,h+drop*.5,v,.053,drop,.059,iron,4,1,1,0,pillars);
        M.trim(a,u,h-.674,v,.052,1.096,.056,bronze,5,1,1,0,pillars);
        M.trim(a,u,h-1.237,v,.317,.627,.318,warm,7,1,1,0,pillars);
        beam(M,a,0,0,u,v,h+.099,.168,.071,0xb19163,5)
      }
    }
    M.trim(a,0,h+drop*.5,0,.238,drop,.232,bronze,5,1,1,0,pillars);
    M.trim(a,0,h-.157,0,w*.743,.653,w*.743,0xddb877,5,1,1,1,pillars);
    M.trim(a,0,h-.494,0,w*.676,.135,w*.676,0xfff1c2,7,1,1,0,pillars)
  }
  function boutique(b,x,z,a,w,d,k){
    const F=frame(b,...p(x,z),a,w);
    const o=F.put(0,'wall',0,.581,0,w,1.162,d,0x97704d,51);
    F.trim(o,0,1.191,0,w+.214,.137,d+.235,frost,4);
    for(let v of sides){
      strip(o,F,0,.821,v*(d*.5+.052),w-.223,.423,.165,iron,4);
      for(let i=0;i<4;i++)strip(o,F,(i-1.5)*w*.221,1.355,v*d*.317,w*.118,.173,.394,[0xe3bd6f,0x9f603c,0xea9664,0xdaba8d][(k+i)%4],48);
      const q=post(F,0,(w*.5-.416)*v,-d*.36,0,3.675,.147,slate);
      strip(q,F,(w*.5-.416)*v,2.304,-d*.362,.241,.711,.239,warm,7)
    }
    const roof=F.put(0,'trim',0,3.746,0,w+.471,.241,d+.611,bronze,4);
    for(let i=0;i<9;i++){
      const X=(i-4)*(w+.505)/9;
      strip(roof,F,X,3.556,d*.519,(w+.532)/9,.363,.473,i%2?frost:k%2?0xc15341:0x438b78,48)
    }
    F.trim(roof,0,3.786,-.124,w*.658,.927,.219,iron,4);
    strip(roof,F,0,3.786,.039,w*.633,.868,.111,W,windows[(k+5)%windows.length])
  }
  function retail(a,b){
    chandelier(a,1031,751,9.421,3.325,13.14,24);
    chandelier(a,1023.2,787.3,6.461,3.075,13.14,18);
    chandelier(b,1042,979,6.428,.866,5.925,18);
    chandelier(b,1041,920,4.536,.881,5.93,15);
    chandelier(b,1042,1044,4.796,1.032,5.96,15);
    for(let [x,z,k] of [[1021,712,0],[1031,712,1],[1041,712,2],[1051,712,3],
         [1037,783,2],[1027,798,4],[1032,772,1],[1017,773,3]])boutique(a,x,z,0,7.859,2.857,k);
    for(let z of [918,943,1012,1049]){
      for(let s of sides)boutique(b,1041.5+5.868*s,z,-s*HPI,7.975,2.811,(z+(s>0?3:0))%5)
    }
    for(let j of sides){
      const F=frame(a,...p(1036,751),-j*HPI,50);
      for(let i=0;i<4;i++){
        const t=i*10.32+3.841;
        const o=F.put(0,'trim',t,12.721,j*2.325,.145,.349,55.58,0xad9875,5);
        strip(o,F,t,12.515,j*2.325,.101,.13,54.324,warm,7)
      }
    }
  }
  // A block's 181.2 m tower. The transfer floor cantilevers south, with
  // recessed corners, a graphite soffit and dark double-height sky lobby.
  function hotel(){
    const H=181.2,b=start('远大购物中心 · 海湾大酒店',1031,682.3,51.3,54.84,H,12),F=mid(b),s=H/12;
    for(let l=0;l<12;l++){
      const y=l*s,h=l===11?s-1.17:s;
      boxCore(b,l,-1,0,y,h,11.54,13.2);
      const long=l<6,t=l===6,top=l===11;
      const w=(t?54.89:long?51.3:48.71),d=t?74.8:long?54.84:53.692,z=t?8.48:long?0:-.351;
      cap(b,l,y+h-.214,w+.113,d+.174,.43,top?alum:slate,48,0,z,19);
      for(let i=0;i<4;i++){
        const a=i*HPI,L=i%2?d:w,D=i%2?w:d,
          f=frame(b,b.x+sin(a)*D*.5,b.z+z+cos(a)*D*.5,a,L);
        const N=ceil(L/10.95),dx=L/N;
        for(let k=0;k<N;k++){
          const u=(k+.5)*dx-L/2;
          if(!l&&i===3&&abs(u)<8){
            const o=shell(f,l,'wall',u,10.985,-.252,dx+.006,8.23,.503,391,2);
            f.trim(o,u,7.176,.171,dx+.007,.605,1.09,iron,4);
            continue
          }
          const code=t?66:!l?391:i%2?69:64;
          const color=t?0x95a4bb:long?0xe0e3e9:0xdceefa;
          const q=shell(f,l,'wall',u,y+h/2,-.247,dx+.011,h+.014,.511,code,!l?3:t?3:l===2?3:4,4,color,long?1.884:1.585);
          if(t){
            for(let j=0;j<=5;j++)f.trim(q,u,y+.077+j*(h-.15)/5,.062,dx+.021,.146,.348,j===0?cool:alum,j===0?7:4);
            f.trim(q,u,y+.322,rim(i),dx+.018,.49,.484,iron,4,1,1,3);
            continue
          }
          if(k===0||i===0||i===2){
            const stripe=k===0;
            f.trim(q,u-dx*.5+.34,y+h/2,.011,stripe?.794:.168,h+.016,stripe?1.018:.477,stripe?frost:slate,4,1,1,stripe?3:0)
          }
          const edge=abs(u)<dx*.524;
          if(edge&&i%2===0)f.trim(q,0,y+h*.5,.155,1.689,h+.022,.687,slate,4,1,1,3);
          if(i%2===1&&l>=7&&k>0&&k<N-1){
            f.trim(q,u,y+h*.5,.138,.192,h+.016,.422,alum,5);
            if(k===1||k===N-2)f.trim(q,u+dx*(k===1?-.47:.47),y+h*.5,.402,.585,h+.011,.863,frost,4)
          }
          if((l===5||l===7||top)&&i%2){
            f.trim(q,u,y+(l===7?.344:h-.766),.053,dx+.005,l===7?.756:1.621,.46,iron,4,1,1,3);
            f.trim(q,u,y+(l===7?.081:h-.156),.325,dx+.025,.112,.263,cool,7)
          }
        }
        if(t&&i%2===1)f.plaque(l,-6,y+8.309,.486,23.525,3.846,0,slate);
        if(top&&i%2===0)f.plaque(l,10.621,y+h-4.061,.411,18.667,2.751,4);
        if(i<2&&top){
          const a=f.put(l,'trim',0,H-.72,-.527,L+.173,1.577,1.429,alum,4);
          f.trim(a,0,H-.55,.206,L,.152,.223,cool,7)
        }
      }
      if(!l){
        const w=plane(b,3);
        foyer(w,0,0,18.277,6.894,0,0);portico(w,0,0,6.374,21.61,6.22,4);
        F.put(0,'floor',-16.27,6.823,0,18.78,.37,37.496,0x9e9890,48);
        for(let j of sides){
          F.put(0,'wall',-12.828,3.369,j*17.212,23.798,6.783,.481,0xc2baac,48);
          F.put(0,'wall',-7.514,3.369,j*7.178,.416,6.783,20.121,0xab9c84,48);
          const q=F.put(0,'wall',-14.62,.68,j*9.533,3.381,1.36,5.73,slate,4);
          strip(q,F,-14.625,1.347,j*9.535,3.51,.166,5.963,warm,7)
        }
      }
      if(t){
        for(let k=-3;k<=3;k++){
          const r=F.put(l,'trim',k*8.142,y-.127,35.03,8.154,.311,21.414,0x293c48,4);
          strip(r,F,k*8.142,y-.334,35.03,.143,.111,20.884,warm,7)
        }
      }
    }
    for(let i of sides)plant(b,11,9.7*i,-7.5,180.05,9.314,14.96,1.01);
    function rim(i){return i===2?.151:.068}
  }
  function hallA(){
    const ring=[[1011.6,703],[1052,703],[1094,731],[1094,741],[1033,806],[1011.6,806]],
      b=start('远大购物中心 · A馆',1052.8,754.5,82.4*scale,103*scale,54.4,4),dy=13.6,
      faces=ring.map((v,i)=>edge(b,v,ring[(i+1)%ring.length]));
    const west=faces[5],entry=-4.78;
    const aOffset=[0,-.5,-.5,-.5,-.32,-.32];
    for(let i=0;i<faces.length;i++){
      const F=faces[i],bearing=i===5,n=ceil(F.len/8.61),w=F.len/n;
      const door=bearing?entry:i===3?3.328:i===4?0:-1000;
      const portal=i===4?11.1:20.54;
      for(let j=0;j<n;j++){
        const u=(j+.5)*w-F.len*.5,c=j+.5-n*.5,slot=abs(u-door)<portal*.5;
        if(!slot)shop(F,0,u,w,6.28,2*i+j,0,-.3,i===0?2:j%3===0?0:1);
        const q=shell(F,0,'wall',u,9.955,-.421,w+.012,7.363,.515,391,1,4,0xdcdfe0);
        F.trim(q,u,6.495,.158,w+.037,.392,1.261,slate,4);
        strip(q,F,u,6.271,.609,w-.079,.073,.345,warm,7);
        if(i===3||bearing){
          F.trim(q,u-w*.5+.136,9.835,.078,.22,7.41,.814,0x9bafbc,4);
          if(j%2===0)strip(q,F,u,10.161,-.015,w,.101,.811,alum)
        }
        for(let l=1;l<=2;l++){
          const low=dy*l,y=low+dy/2,pane=bearing&&abs(c)<3.1||i===3&&abs(c-1)<2.75;
          const h=F.put(l,'wall',u,y,pane?-.585:-.118,w+.02,dy+.011,pane?.793:.526,W,pane?69:423,pane?w/8.42:w/20.67,pane?1.16:1.263,4);
          if(pane){
            const offY=l===1?.57:dy-.57;
            F.trim(h,u,low+offY,.051,w+.037,1.213,1.089,alum,4);
            F.trim(h,u-w*.5+.09,y,-.149,.128,dy+.011,.266,alum,4);
            if(c>=1){
              for(let k=0;k<11;k++){
                F.trim(h,u,low+.604+k*1.104,.021,w+.079,.155,.469,k===0&&l===1?cool:alum,k===0&&l===1?7:4,1,1,0,street)
              }
            }
          }
          if(i===4||i===2||i===3&&j===2){
            const k=i===4?0:i===2?1:3;
            F.trim(h,u,y,.197,w+.016,dy+.013,.143,iron,4);
            if(i===4||i===2){
              // Continuous graphic split over several independent wall sections.
              
              const U=.5/n,V=.25;
              F.trim(h,u,y,.292,w+.009,dy+.013,.066,W,422+(64*(j+(i===2?n:0))+2+l-1)/8192,U,V,3)
            }else F.trim(h,u,y,.291,w-.52,dy-.47,.065,W,panel(k-(l-1)),.5,.5,3);
          }
          if(!pane&&l===1)F.trim(h,u,low+.139,.104,w+.027,.361,.695,slate,4);
          if(!pane&&l===2)F.trim(h,u,low+dy-.111,.166,w+.036,.236,.644,frost,4)
        }
        const v=F.put(3,'wall',u,dy*3.5,aOffset[i]-1.194,w+.02,dy+.018,.628,0x39515f,4,1,1,4);
        for(let k=0;k<7;k++)F.trim(v,u,dy*3+.227+k*2.142,aOffset[i]-.821,w+.079,.126,.246,k===6?alum:0x87969b,4);
        F.trim(v,u,54.152,aOffset[i]-.933,w+.082,.446,.959,0x58707e,4,1,1,3);
        strip(v,F,u,54.273,aOffset[i]-.414,w,.102,.247,cool,7);
        if((i===5||i===3)&&j>2&&j<n-3){
          const e=j>n-6;
          F.trim(v,u,46.737,-.15,w+.036,e?8.942:4.058,2.028,0x567080,4,1,1,3);
          F.trim(v,u,46.737-(e?4.285:1.943),.212,w+.024,.175,1.67,alum,4)
        }
      }
      if(door>-500){
        const centers=Array.from({length:n},(_,k)=>w*(k+.5)-F.len*.5).filter(x=>abs(x-door)<portal*.5);
        const u=(centers[0]+centers[centers.length-1])*.5,w0=w*centers.length;
        foyer(F,u,0,w0,6.281,0,i%3);
        portico(F,0,u,5.628,w0+.743,i===4?3.772:6.357,0)
      }
      if(bearing||i===3)F.plaque(3,F.len*.32,47.27,1.134,25.58,4.837,0,slate);
      if(i===4)F.plaque(3,0,45.718,.177,19.648,3.87,0,slate);
      if(i===1)F.plaque(2,0,34.615,.201,18.327,3.872,0,alum)
    }
    // A street-level atrium connecting the west and south-east doors.
    const [u,z]=p(1011.6,754.5);
    plate(b,ring,0,13.357,.46,0xd0c9b9);plate(b,ring,3,53.86,.452,alum);
    for(let i=0;i<4;i++){
      for(let [x,z] of [[-23,-36],[21,-20],[-24,29]]){
        const q=boxCore(b,i,x,z,i*dy,i===3?dy-.48:dy,6.252,7.662);if(!i)retailCore(b,q,6.252,7.662,dy,x>0?0:z>0?1:2)
      }
    }
    for(let side of sides){
      const f=frame(b,u+41.5,z+side*19.486,side>0?PI:0,55);
      arcade(f,0,5.116,8.01,[],0,side>0?0:4,0);
      for(let j=0;j<6;j++){
        const x=(j-2.5)*9.162;
        const v=shell(f,0,'wall',x,8.377,-.18,9.177,6.564,.425,391,1);
        f.trim(v,x,5.265,1.447,9.176,.454,3.22,alum,4);
        strip(v,f,x,5.023,2.902,9.098,.069,.271,warm,7);
        strip(v,f,x,11.451,.018,9.176,.168,1.991,warm,7)
      }
      for(let k=0;k<4;k++){
        const x=side>0?7+17*k:10+16*k,v=west.put(0,'wall',side*12.45,6.689,-x,.688,13.38,.704,alum,4);
        for(let m of sides){
          diagonal(west,v,side*12.45+2.111*m,10.817,-x,.411,6.828,.52,-.713*m,frost);
          strip(v,west,side*12.45+3.936*m,12.977,-x,1.745,.294,1.07,warm,7)
        }
      }
    }
    // Follow the chamfer with a pair of stepped skylights and fine ribs.
    const T=mid(b);
    for(let k=0;k<3;k++){
      const x=k===0?-33.174:k===1?-16.171:1.067,
        d=k===2?14.38:22.426,r=k===2?-5.343:-.318;
      const frame=T.put(3,'trim',x,54.326,r,13.66,.672,d+.471,0x87867f,48);
      for(let s of sides){
        T.trim(frame,x+s*3.035,55.065,r,6.21,.382,d,0x83a9b8,6,2,3,2,stat,0,0,-s*.154);
        T.trim(frame,x+s*6.223,54.641,r,.26,.541,d+.107,alum,5);
        for(let m=0;m<6;m++){
          const z=r+d*(m/5-.5);
          T.trim(frame,x+s*3.051,55.249,z,6.209,.148,.226,alum,5,1,1,0,stat,0,0,-s*.154)
        }
      }
      T.trim(frame,x,55.758,r,.334,.249,d+.027,frost,4)
    }
    for(let j=0;j<4;j++)plant(b,3,-18+11*j,-30,54.105,8.476,9.752,3.298);
    for(let j=0;j<7;j++){
      const t=west.put(3,'trim',-45+j*11.3,54.47,-2.07,10.994,.721,1.699,slate,48);
      for(let m=0;m<3;m++)west.trim(t,-49+j*11.3+m*3.5,55.372,-2.117,2.73,2.592,2.283,m===2?0x397549:0x5e8648,52,1,1,0,greens)
    }
    for(let j=0;j<5;j++){
      const x=-37+j*6.173;
      const v=west.put(3,'trim',x,54.269,-8.45,6.189,.456,9.302,alum,4);
      west.trim(v,x,54.672,-8.45,6.16,.473,9.09,0x83a4b3,6)
    }
    return b
  }
  function hallB(){
    const ring=[[1034,869],[1048,869],[1063,890],[1068,1068],[1062,1084],[1024,1084],[1019,1074],[1015,897]],
      b=start('远大购物中心 · B馆',1041.5,976.5,53*scale,215*scale,25.48,4),h=b.step,F=mid(b),
      faces=ring.map((v,i)=>edge(b,v,ring[(i+1)%ring.length]));
    // The west curtain is split into a series of setbacks. Keep a direct
    // pedestrian shortcut at the central court and a second one to the north.
    for(let [i,f] of faces.entries()){
      const west=i===6,east=i===2,major=west||east,hero=west||i===4||i===7,
        n=ceil(f.len/8.96),w=f.len/n,port=i===7||i===4||major;
      const entry=west?-8.53:0;
      for(let k=0;k<n;k++){
        const u=(k+.5)*w-f.len*.5,
          wave=hero?.842*cos(u*.103-.38):0,
          setback=major?-.073:0,show=hero&&major&&abs(u-entry)<19.3,
          central=port&&abs(u-entry)<(major?14.52:7.31);
        if(!central)shop(f,0,u,w,h,4*i+k,0,setback,major&&k%3===0||i===4||i===7?0:1);
        const q=shell(f,1,'wall',u,h*1.5,-.341,w+.024,h+.007,.51,391,1,4,k%4===0?glass:W,1.535);
        f.trim(q,u,h+.216,.178,w+.026,.452,1.478,hero?bronze:slate,4);
        strip(q,f,u,h-.023,.757,w-.061,.124,.274,warm,7);
        f.trim(q,u-w*.5+.126,h*1.5,.012,.246,h+.034,.738,alum,4);
        if(hero&&!show&&k%2!==0)strip(q,f,u,h*1.58,.198,w+.047,.118,.286,frost,4);
        for(let j=2;j<=3;j++){
          const y=(j+.5)*h;
          const glazed=show||i===7||i===1||i===4||west&&k>1&&k<6||east&&k%7<3,
            step=glazed?-.534+setback:-.14+setback+wave*.168,
            wall=glazed?shell(f,j,'wall',u,y,step,w+.035,h+.01,.595,391,1,4,i===4?0xcad6d9:W,1.74):
                       f.put(j,'wall',u,y,step,w+.021,h+.02,.581,0xeadfd0,423,w/20.61,h/10.92,4);
          if(glazed){
            f.trim(wall,u-w*.5+.097,y,.041,w*.027,h+.018,1.022,hero?bronze:alum,4);
            f.trim(wall,u,y-h*.5+.237,-.047,w+.039,.527,.781,0x5d5146,5)
          }
          if(j===2){
            f.trim(wall,u,h*2+.392,.041,w+.043,.768,1.436,0x564e43,4);
            strip(wall,f,u,h*2+.747,.827,w+.027,.185,.271,0xf6cf9a,7);
            if(major&&k%7===4&&!show){
              f.poster(wall,u,y+.17,.254,w*.83,h*.788,k%4)
            }
          }
          if(!glazed&&hero){
            for(let r=0;r<3;r++){
              const v=u+w*(r-1)/3;
              const x=.507+.384*(.5+.5*cos(v*.246-.37));
              f.trim(wall,v,y,x*.386,.195,h+.041,x,0xb79d78,5,1,1,0,street)
            }
          }
          if(j===3){
            f.trim(wall,u,y+h*.5-.277,-.222,w+.065,.563,2.384,0x5e615e,4);
            f.trim(wall,u,y+h*.5-.101,.236,w+.073,.201,1.723,0xe6c499,5);
            strip(wall,f,u,y+h*.5-.604,1.012,w+.082,.079,.143,k%4===0?cool:warm,7);
            if(west&&!show){
              const signSpan=k>=11&&k<=16||k===0||k===n-1;
              if(!signSpan&&k%8>=3&&k%8<=6)f.trim(wall,u,y+.172,.311,w+.089,1.115,1.534,0xbda883,48)
            }
          }
        }
        if(!major)continue;
        // Recessed display behind each narrow fan of champagne-coloured mullions.
        if(!show&&k%8<2&&k>0&&k<n-1){
          const rise=7.05,v=f.put(1,'trim',u,rise+1.671,.591,w-.312,3.273,.519,iron,4);
          f.trim(v,u,rise+1.681,.899,w-.612,3.013,.124,W,windows[(k+i)%windows.length],1,1,2)
        }
      }
      if(port){
        const c=Array.from({length:n},(_,j)=>w*(j+.5)-f.len*.5).filter(u=>abs(u-entry)<(major?14.52:7.31));
        if(!c.length)continue;
        const u=(c[0]+c[c.length-1])*.5,L=c.length*w;
        foyer(f,u,0,L,h,0,i%3);portico(f,0,u,5.69,L+.862,major?6.181:3.87,1);
        f.plaque(3,u,21.96,1.142,min(F.len*.754,L+.93),3.287,1,iron);
        if(west){
          for(let side of sides){
            const x=u+(L*.5+2.975)*side;
            const v=f.put(1,'floor',x,6.114,2.832,6.33,.572,7.11,0xb6aaa0,48);
            f.trim(v,x,6.697,6.067,6.332,1.103,.074,0xa5c3c6,6);
            strip(v,f,x,7.27,6.106,6.435,.092,.123,bronze,5);
            for(let j=0;j<3;j++){
              const X=x+(j-1)*1.963;
              f.trim(v,X,6.587,5.213,1.852,.398,.925,bronze,4);
              f.trim(v,X,6.889,5.213,1.681,.862,1.031,0x3e8954,52,1,1,0,greens)
            }
            for(let j=0;j<2;j++){
              const X=x+(j-.5)*5.38;
              post(f,0,X,5.719,0,5.88,.319,0x937c61)
            }
          }
          // Two fan-shaped metal blades climb up beside the terrace.
          for(let v of sides){
            const x=u+v*(L*.5+.7);
            for(let k=0;k<4;k++){
              const r=1.026+.896*k,w=1.253+.373*k;
              const q=f.put(2,'trim',x+v*1.491*k,13.55+.36*k,r,w,.573,2.231,bronze,5);
              diagonal(f,q,x+v*1.49*k+v*.953,18.873,r,.266,11.52,.307,-.18*v,0xddc498,5);
              diagonal(f,q,x+v*1.49*k+v*.936,18.874,r+.146,.132,11.516,.04,-.18*v,warm,7)
            }
          }
          for(let j of [-1,1])f.plaque(3,j*f.len*.371,21.753,1.144,18.332,2.966,1)
        }
      }
    }
    plate(b,ring,0,h-.113,.207,alum,10.38);
    plate(b,ring,3,25.006,.362,0xb6b9b4,10.77);
    for(let j=0;j<7;j++){
      const r=-92+j*32.11;
      if(abs(r+9)<17)continue;
      for(let s of sides){
        const x=s*14.46;
        for(let l=0;l<4;l++){
          const o=boxCore(b,l,x,r,l*h,l===3?h-.51:h,3.756,5.239);
          if(!l)retailCore(b,o,3.756,5.239,h,j+(s>0?0:1))
        }
        const a=F.put(3,'trim',x,25.632,r,9.83,1.623,19.242,0x9aa59d,48);
        for(let i=0;i<4;i++)F.trim(a,x+(i%2-.5)*4.52,26.487,r+5.216*(i>1?-1:1),3.951,.254,6.111,slate,58)
      }
    }
    for(let j=0;j<9;j++){
      const r=(j-4)*24.224,w=j===4?17.63:13.44;
      const a=F.put(3,'trim',0,25.498,r,w+.484,.939,18.531,0x64747b,4);
      for(let k of sides){
        F.trim(a,k*w*.247,26.312,r,w*.51,.297,18.613,0x93c3d3,6,1,1,2,stat,0,0,-k*.103)
      }
      strip(a,F,0,26.715,r,.152,.118,18.713,frost,4)
    }
    // Warm colonnade and directional pools of light, clear of the through routes.
    for(let s of sides){
      const f=frame(b,b.x+s*21.065,b.z-2,-s*HPI,215.24),N=19;
      for(let k=0;k<N;k++){
        const u=(k-9)*11.328,r=f.loc(u,0)[1]-b.z;
        if(abs(r)<21.83)continue;
        const q=shop(f,0,u,11.328,5.97,k+3,0,-.081,1);
        strip(q,f,u,5.827,2.799,10.917,.161,.337,0xffe9c6,7);
        if(k%2===0)post(f,0,u-5.62,6.18,0,h,.456,alum)
      }
    }
    for(let k=-9;k<=9;k++){
      const r=k*13.68;
      let q=F.put(0,'trim',0,6.028,r,13.163,.297,2.421,0x876d52,51);
      strip(q,F,0,5.857,r,12.338,.178,1.618,0xffdda9,7)
    }
    return b
  }
  // Lanrun's crown is an open portal. The two transfer floors are intentionally
  // set behind the fine silver fins rather than pasted onto a smooth glass slab.
  function lanrun(){
    const b=start('蓝润置地广场 · T1',855,1082.51,49.767,47.43,177,13,.016),floor=b.step,
          group=mid(b),tower=0xc4d5e8,kant=0xf0f3ee;
    for(let l=0;l<12;l++){
      const base=l*floor,code=l===0?391:66;
      boxCore(b,l,0,0,base,floor,12.18,11.93);
      cap(b,l,base+floor-.183,b.w-.394,b.d-.391,.353,slate,48,0,0,19.44);
      for(let i=0;i<4;i++){
        const f=plane(b,i),r=i%2===1,L=f.len,n=6,w=L/n;
        for(let j=0;j<n;j++){
          const u=w*(j-2.5);
          if(!l&&i===2&&abs(u)<w){
            shell(f,l,'wall',u,9.844,-.252,w+.018,7.566,.507,391,1);continue
          }
          const gap=(l===4||l===8)&&j>0&&j<5,part=gap?3.22:0;
          const o=shell(f,l,'wall',u,base+(floor+part)*.5,-.323,w+.016,floor-part+.008,.648,code,l?3:2,4,l?tower:W,l?1.579:1.747);
          if(gap){
            const q=f.put(l,'wall',u,base+part*.5,-.492,w+.031,part+.016,.64,night,4,1,1,4);
            for(let h of [.145,1.34,2.276,3.049])f.trim(q,u,base+h,-.058,w+.033,.118,.441,h<1?alum:slate,4)
          }
          for(let k=0;k<3;k++){
            const m=u-w*.5+(k+.1)*w/3;
            f.trim(o,m,base+(floor+part)*.5,.041,.131,floor-part+.023,.417,0xb1bbbf,5)
          }
          if(j===0||j===n-1){
            const side=j===0?-1:1;
            f.trim(o,side*(L*.5-.663),base+floor/2,-.172,1.42,floor+.015,1.618,kant,4,1,1,4);
            f.trim(o,side*(L*.5-1.61),base+floor/2,.044,.498,floor+.026,.691,0x3a4850,4,1,1,3);
            if(l>1)f.trim(o,side*(L*.5-.35),base+floor/2,.684,.132,floor+.016,.115,cool,7,1,1,2)
          }
          if(r&&j===2)f.trim(o,-3.574,base+floor/2,.102,1.563,floor+.012,.551,slate,4,1,1,4)
        }
      }
    }
    const y=12*floor;
    for(let i=0;i<4;i++){
      const f=plane(b,i),w=f.len;
      for(let side of sides){
        const u=side*(w*.5-2.133);
        const v=f.put(12,'wall',u,y+floor*.5,-.967,4.302,floor,1.856,0x485c69,4,1,1,4);
        f.trim(v,u+1.276*side,y+floor*.5,-.092,1.498,floor+.062,1.821,kant,4,1,1,4);
        f.trim(v,u+1.458*side,y+floor*.5,.85,.261,floor+.039,.223,cool,7)
      }
      const o=f.put(12,'core',0,y+floor-2.684,-1.126,w+.172,5.368,2.474,slate,4,1,1,4);
      for(let j=0;j<3;j++)f.trim(o,0,y+floor-.352-j*1.89,.07,w+.184,.093,.361,j?alum:cool,j?5:7);
      f.trim(o,0,y+.426,-.43,w+.312,.862,1.181,slate,4,1,1,4);
      if(i===1||i===2)f.plaque(12,0,y+floor-2.758,.326,26.561,4.511,2)
    }
    for(let s of sides){
      const o=group.put(12,'trim',7.5*s,y+1.566,-1,8.327,3.132,10.963,0x47585f,58);
      group.trim(o,7.5*s,y+3.171,-1,8.127,.168,10.78,slate,4)
    }
    const door=plane(b,2);
    foyer(door,0,0,16.55,6.148,0,2);portico(door,0,0,5.484,17.683,6.177,2);
    // Three freestanding shop galleries framing the external retail lane.
    function market(x,z,w,d,rot,name,north,east){
      const c=start(name,x,z,w,d,20.89,3,rot),h=20.89/3;
      for(let i=0;i<4;i++){
        const f=plane(c,i),m=ceil(f.len/8.786),W0=f.len/m,main=i===2&&north||i===1&&east;
        for(let j=0;j<m;j++){
          const u=(j+.5-m*.5)*W0,k=3*i+j;
          shop(f,0,u,W0,h,k,0,-.213,main?0:1);
          const q=shell(f,1,'wall',u,1.5*h,-.257,W0+.012,h,.51,391,1,3,0xe1dbc9);
          f.trim(q,u,h+.327,-.012,W0+.019,.665,2.017,iron,4);
          strip(q,f,u,h+.081,1.018,W0+.035,.138,.158,warm,7);
          const t=f.put(2,'wall',u,2.5*h,-.4,W0+.012,h,.807,0x415056,4,1,1,4);
          if(main&&j%4<2){
            f.poster(q,u,1.558*h,.272,W0-.239,h*.751,(k+1)%4);
            f.trim(t,u,2.26*h,.169,W0-.306,h*.454,.598,iron,4);
            f.trim(t,u,2.256*h,.498,W0-.711,h*.409,.129,W,windows[k%windows.length])
          }else{
            for(let r=0;r<4;r++){
              const m=u+(r-1.5)*W0/4;
              f.trim(q,m,1.564*h,.282,.394,h*1.311,1.123,bronze,5,1,1,0,street)
            }
          }
          for(let r=0;r<5;r++){
            f.trim(t,u,2.537*h+.673*r,.161,W0+.041,.247,1.118,alum,5)
          }
          strip(t,f,u,c.H-.154,.511,W0+.031,.144,.566,cool,7)
        }
        if(main&&f.len>33)f.plaque(2,f.len*.194,17.741,.796,14.23,2.583,2)
      }
      for(let l=0;l<3;l++)boxCore(c,l,0,0,l*h,l===2?h-.43:h);
      cap(c,2,20.572,w,d,.446,slate,48,0,0,13.21);
      plant(c,2,0,0,20.798,6.95,6.077,2.358);
      return c
    }
    market(892.58,1081.76,34.84,62.931,.016,'蓝润置地广场 · 天府里',true,true);
    market(803.61,1080.31,60.955,58.382,.012,'蓝润置地广场 · 悠客大街',true,false);
    market(741.1,1083.7,50.29,52.38,.013,'蓝润置地广场 · 赏味市集',true,false);
    // Set-back second row, framing the residential park.
    for(let [i,x,z,w,d,n] of [[2,862,1149,47.29,29.573,30],[3,801,1145,48.754,30.43,30],[4,745,1149,45.16,25.71,29],[5,693,1145,37.593,24.72,28]]){
      const A=start('蓝润置地广场 · '+i+'号楼',x,z,w,d,n*3.38+3.574,7,.016);
      plainRise(A,0,69,0xe9cf9f,n)
    }
  }
  function plainRise(b,style,skin,color,n){
    const h=b.step,N=b.levels,c1=style?0xd9b78d:0xe3c391,c2=style?0xb99567:0xc1a17a;
    b.storeys=n;b.frame=c2;b.tex=skin;b.tint=color;
    for(let i=0;i<N;i++){
      const r=round((i+1)*n/N)-round(i*n/N),base=i*h;
      boxCore(b,i,0,0,base,h-.261,8.016,7.313);
      for(let j=0;j<4;j++){
        const f=plane(b,j),m=ceil(f.len/12.85),w=f.len/m;
        for(let a=0;a<m;a++){
          const u=(a+.5-m*.5)*w;
          if(style&&i===0&&j===0){
            shop(f,i,u,w,4.373,style+a,0,.01,1);
            shell(f,i,'wall',u,(h+4.37)/2,-.253,w+.022,h-4.37,.511,skin,max(1,r-1),4,color,2.094);
            continue
          }
          const t=shell(f,i,'wall',u,base+h/2,-.253,w+.022,h+.014,.511,skin,r,4,color,style?1.96:1.686);
          if(j%2===0){
            f.trim(t,u-w*.5+.519,base+h/2,.014,1.032,h+.019,1.389,c1,48,1,1,3);
            f.trim(t,u+w*.5-.339,base+h/2,.171,.693,h+.015,.712,c2,48,1,1,3);
            if(i===N-1||i===0||i===N-2&&style)f.trim(t,u,base+h-.569,.068,w+.047,1.154,1.094,c1,48,1,1,3);
            if(style&&j===0&&a%2===0){
              for(let k=1;k<=r;k++){
                const Y=base+k*h/r;
                f.trim(t,u,Y-.097,.493,w-.984,.186,1.712,0xdad6c6,48);
                f.trim(t,u,Y+.43,1.238,w-.992,.919,.143,0x71858c,6)
              }
            }
          }else{
            if(a===0)f.trim(t,-f.len/2+2.449,base+h/2,-.288,4.96,h+.031,1.122,c2,48,1,1,4);
            if(a===m-1)f.trim(t,f.len/2-1.513,base+h/2,.084,3.101,h+.043,.833,c1,48,1,1,3)
          }
        }
      }
    }
    cap(b,N-1,b.H-.296,b.w,b.d,.517,0xa0a09c,48);
    const f=mid(b),x=style?b.w*.229:0;
    const c=f.put(N-1,'trim',x,b.H+1.456,0,12.316,3.11,9.624,c2,48);
    f.trim(c,x,b.H+3.153,0,12.723,.327,9.947,0x554f47,4);
    plant(b,N-1,style?-x:11.72,b.d*.205,b.H-.039,5.17,4.421,1.452)
  }
  function westbank(){
    for(let [k,x,z,w,d,n,r] of [[1,888.6,957.2,26.4,87.2,24,.022],[2,818.3,997,69,23.03,24,.006],
        [3,802.5,953.97,23.22,60.57,23,.04],[4,823.2,916.9,53.36,22.181,24,.06]]){
      const b=start('景茂城果 · '+k+'号楼',x,z,k%2?d:w,k%2?w:d,n*3.195+2.38,6,k%2?r+HPI:r);
      plainRise(b,1,71,0xffeed5,n);
      if(k===1){
        const f=plane(b,0);
        f.plaque(5,0,b.H-3.58,1.438,18.173,3.669,6);
        f.plaque(0,12.46,8.477,1.349,9.781,2.19,6)
      }
      if(k===2)plane(b,0).plaque(0,2,6.57,1.292,11.174,2.56,6)
    }
    // Compact walk-ups in alternating rows, broken by the central water garden.
    const coords=[];
    for(let j=0;j<6;j++){
      const z=881+23.76*j;
      const map=j<2?[597,639,681,725,765]:j===2||j===3?[597,639,674,756]:[597,637,676,723,759];
      for(let i=0;i<map.length;i++){
        const x=map[i],d=i===0?.144:0;
        const a=-.112+.023*j-.03*d;
        coords.push([x,z+(i===0?2.1:i===3?-1.8:0),i===0?39.921:i===map.length-1?33.71:35.158,15.692,a])
      }
    }
    for(let [i,pt] of coords.entries())walkup(i+1,...pt);
    academy()
  }
  function walkup(i,x,z,w,d,a){
    const h=18.78,rise=3.188,N=2,b=start('左岸花都 · '+i+'栋',x,z,w,d,h,N,a),f=mid(b),
      roof=[0x865143,0x85594b,0x6b5653,0x764940,0x79514d][i%5];
    b.storeys=6;b.frame=roof;b.tex=68;b.tint=0xfff7e7;
    for(let l=0;l<N;l++){
      boxCore(b,l,0,0,l*h/2,h/2-.179,4.418,4.076);
      for(let j=0;j<4;j++){
        const F=plane(b,j),n=j%2?1:3,L=F.len/n;
        for(let k=0;k<n;k++){
          const u=L*(k+.5-n*.5),y=h*(l+.5)*.5;
          const v=shell(F,l,'wall',u,y,-.241,L+.026,h/2+.008,.493,68,3,4,0xfff7e7,2.293);
          if(j%2){
            F.trim(v,-3.561,y,.022,6.172,h*.5,.582,0xece7da,48,1,1,3);
            F.trim(v,3.937,y,.017,3.778,h*.5,.612,0xd9d5c7,48)
          }else{
            F.trim(v,u-L*.5+.654,y,.051,1.43,h*.5+.008,1.119,0xf1ecdf,48,1,1,2);
            if(j===0&&k===1){
              F.trim(v,u,y,.178,3.421,h*.5,1.301,frost,48,1,1,3);
              F.trim(v,u,y,.841,1.942,h*.5,.121,0x9fa997,68,.52,1);
              if(!l){
                F.trim(v,u,1.553,1.023,2.67,3.111,.351,0x82533f,51);
                F.trim(v,u,3.267,1.37,3.725,.291,2.324,roof,4)
              }
            }
            if(!l)F.trim(v,u,1.027,.074,L+.044,2.054,.585,0xa49077,48)
          }
        }
      }
    }
    const q=f.put(1,'floor',0,h-.21,0,w+.582,.428,d+.541,0xf0eade,48,1,1,4);
    for(let s of sides){
      f.trim(q,0,h+rise*.5,s*(d*.25+.154),w+1.174,.498,hypot(rise,d/2+.487),roof,48,3,1,4,stat,0,atan2(rise,d/2)*s);
      f.trim(q,0,h+.114,s*(d*.5+.237),w+.971,.369,.614,0x643b2a,4);
      for(let t of sides){
        const roofEnd=f.put(1,'trim',t*(w*.5-.17),h+rise*.309,s*d*.181,.32,1.964,d*.367,0xded9ca,48);
        if(s>0)f.trim(roofEnd,t*(w*.5-.17),h+2.359,0,.326,1.174,d*.253,0xded9ca,48)
      }
    }
    f.trim(q,0,h+rise+.036,0,w+1.121,.359,.453,0x72402e,4,1,1,3)
  }
  function academy(){
    const c=start('璞锦书院',646.8,1083.8,76.448,44.643,16.72,3,.017);
    for(let k=0;k<3;k++){
      const h=c.step;
      boxCore(c,k,-14.738,0,k*h,h-.314,7.889,6.744);
      for(let i=0;i<4;i++){
        const f=plane(c,i),n=ceil(f.len/8.498),w=f.len/n;
        for(let j=0;j<n;j++){
          const u=w*(j+.5-n*.5);
          if(!k&&i===2&&abs(u)<6)continue;
          const o=shell(f,k,'wall',u,(k+.5)*h,-.22,w+.026,h,.477,391,1,4,0xd9d9cb);
          f.trim(o,u-w*.5+.173,(k+.5)*h,.077,.354,h,.866,0x624939,51);
          f.trim(o,u,(k+1)*h-.603,.114,w+.032,1.205,1.246,0xe7e1cf,48)
        }
      }
      cap(c,k,(k+1)*h-.186,c.w+.176,c.d+.168,.368,alum,48,0,0,17)
    }
    const f=plane(c,2),w=mid(c);
    portico(f,0,0,4.311,15.16,4.616,7);
    for(let j of sides){
      let o=w.put(2,'trim',0,17.114,j*11.657,77.89,.847,23.312,0x3b4348,48);
      w.trim(o,0,18.53,j*11.66,78.99,.894,23.817,0x485358,48,4,2,4,stat,0,.113*j)
    }
  }
  const clouds=[
    [1438,405,32.71,22.934,39,.354],[1485,385,35.254,22.68,39,.313],[1529,397,33.647,22.91,39,-.418],
    [1570,423,30.916,21.78,39,-.528],[1613,452,32.233,21.739,37,1.007],[1642,481,29.736,22.741,37,1.043],
    [1578,478,30.128,22.48,37,-.338],[1534,463,33.489,22.95,37,1.21],[1490,449,30.957,22.191,37,-.313],
    [1447,442,31.92,21.977,37,-.312],
    [1536,540,34.329,23.135,35,-.37],[1579,552,30.119,23.912,35,-.374],[1622,570,32.836,23.512,35,1.195],
    [1514,587,33.396,22.29,35,1.176],[1556,607,32.623,21.98,35,-.354],[1598,620,33.981,23.491,35,1.154],
    [1495,635,33.828,22.21,35,1.185],[1534,657,31.418,22.109,35,-.368],[1567,674,32.356,21.96,35,1.212],
    [1501,694,34.753,23.717,35,-.36]
  ];
  function cloudRibs(a,box){
    const b=this;
    for(let side of sides)for(let edge of sides){
      const [x,z]=worldPair(b,(b.w*.5-.827)*side,(b.d*.5-1.947)*edge);
      box(a,x,b.H*.5,z,2.332,b.H-.144,4.991,b.rot,b.frame)
    }
  }
  function cloudHome(i,x,z,w,d,n,r){
    const flag=i%3===2,rev=i%4===0,code=flag?64:rev?70:66,H=n*3.165+3.684,
      b=start('远大海湾云锦'+(i<10?'一期':'南区')+' · '+(i+1)+'栋',x,z,w,d,H,7,r),s=b.step,
      f=mid(b),mull=flag?0xe5e8e5:0xf0f3ec,tint=rev?0xe9edf1:0xcbdbe7;
    b.storeys=n;b.frame=mull;b.tex=code;b.tint=tint;
    // Preserve the silver paired ribs from Software Park while using the distant
    // skyline mesh. Its damage mask turns this entire group off as a unit.
    b.skyTrim=cloudRibs;
    for(let l=0;l<7;l++){
      const y=s*l,stories=round(n*(l+1)/7)-round(n*l/7),H0=l===6?s-1.242:s;
      boxCore(b,l,0,0,y,H0-.124,7.1,7.294);
      for(let j=0;j<4;j++){
        const F=plane(b,j),front=j%2===0,m=front?3:2,p=F.len/m;
        for(let v=0;v<m;v++){
          const u=(v+(1-m)/2)*p;
          const shift=(j===0?v===0:j===2?v===m-1:false)?-.461:0;
          const h=!l&&front&&v===1?s-4.294:H0;
          const q=shell(F,l,'wall',u,y+H0-.5*h,-.245+shift,p+.017,h+.02,.496,code,stories-+(h<H0),4,tint,1.657);
          if(front){
            const X=u+(v===0?.5:-.5)*p;
            if(v!==1){
              F.trim(q,u+Math.sign(u)*(p*.5-.67),y+H0/2,-.149+shift,1.506,H0+.021,1.467,mull,4,1,1,3);
              F.trim(q,X,y+H0/2,.038,.977,H0+.007,1.138,slate,4,1,1,3);
              if(v===2)F.trim(q,X+.976,y+H0/2,.146,1.368,H0+.023,1.479,mull,4,1,1,3)
            }else if(j===0||i%4===2){
              F.trim(q,u,y+H0-.186,.074,p+.113,.411,1.066,0xdce6eb,4,1,1,2)
            }
            if(h<H0){
              const t=F.put(0,'wall',u,2.164,-.497,p+.08,4.334,.942,0x7c9094,6,1,1,3);
              F.trim(t,u,1.783,.071,3.382,3.56,.318,bronze,4);
              F.trim(t,u,1.722,.261,2.887,3.384,.197,0x5e8392,6);
              F.trim(t,u,3.747,.844,p+.417,.291,2.155,slate,4);
              F.trim(t,u,3.614,1.868,p+.149,.111,.152,warm,7)
            }
          }else{
            const side=(v===0?-1:1);
            F.trim(q,u+side*(p*.5-2.178),y+H0/2,-.116,4.479,H0+.017,.978,mull,4,1,1,4);
            F.trim(q,u-side*(p*.5-.98),y+H0/2,.116,2.052,H0+.019,.765,flag?slate:alum,48,1,1,3)
          }
          if(!l&&h===H0)F.trim(q,u,2.001,-.102+shift,p+.014,4.037,.717,0x817866,48)
        }
        if(l===6){
          const q=F.put(l,'trim',0,H-.712,-.15,F.len+.731,1.424,1.277,mull,4,1,1,4);
          F.trim(q,0,H-.225,.559,F.len+.771,.122,.221,i%5===1?warm:cool,7)
        }
      }
    }
    cap(b,6,H-1.057,w,d,.372,alum,48,0,0,18.58);
    const q=f.put(6,'trim',-3.028,H+.319,.868,9.517,3.286,8.89,0xb6bec1,48);
    f.trim(q,-3.028,H+1.989,.868,9.981,.274,9.153,slate,4);
    plant(b,6,7.182,-2.066,H-.87,5.289,6.664,1.54);
    if(i%3===1)f.trim(q,-4.731,H+2.559,2.954,.198,1.078,.219,0xff6641,7)
  }
  function bay(){
    clouds.forEach((a,i)=>cloudHome(i,...a));
    // Copper and dark stone porter's lodge at the east apex.
    for(let [k,x,z,r] of [[0,1651.39,453.74,-.464],[1,1474.46,366.84,.328],[2,1511.085,510,-.402],[3,1537.5,711,1.213]]){
      const b=start('远大海湾云锦 · '+(k===0?'东门':k===1?'锦江门':k===2?'南区会客厅':'南门'),x,z,33.27,10.544,8.571,1,r,'gate');
      const F=mid(b);
      const roof=F.put(0,'floor',0,7.257,0,34.488,1.172,11.261,slate,4,1,1,4);
      F.trim(roof,0,8.059,0,34.903,.517,11.685,0xad8859,5);
      F.trim(roof,0,6.696,0,34.223,.119,11.193,warm,7);
      for(let i of sides){
        const x=i*12.819;
        const gate=F.put(0,'core',x,3.346,0,6.414,6.692,8.79,0x465154,48);
        for(let j of sides){
          F.trim(gate,x,3.751,j*4.473,5.869,4.639,.233,0xbad4d3,391,1,.5,2);
          F.trim(gate,x+i*2.516,3.383,j*4.569,.939,6.766,.321,bronze,5)
        }
        plane(b,i>0?0:2).plaque(0,0,7.07,.664,11.29,1.94,3)
      }
    }
    // Low sports buildings and outdoor courts separating the two tower arrays.
    for(let [j,x,z,w,d,angle,h] of [[1,1461,511,63.207,17.36,-.348,16.017],[2,1424,632,57.312,18.385,-.341,14.164],[3,1406,666,68.937,19.538,-.335,19.03]]){
      const b=start('云锦南园 · 运动馆 '+j,x,z,w,d,h,2,angle);
      for(let l=0;l<2;l++){
        shellAll(b,l,h*(l+.5)/2,h*.5,2,68,10.197,2.109,0xe2e8e1);
        boxCore(b,l,0,0,l*h*.5,h*.5-.186);
        for(let i of [0,2]){
          const f=plane(b,i),n=ceil(w/8),v=w/n;
          for(let j=0;j<n;j++){
            const u=(j+.5-n*.5)*v;
            const q=f.put(l,'trim',u,h*(l+1)*.5-.514,.037,v+.085,1.041,1.756,0xe0d2bd,48);
            f.trim(q,u-v*.5,h*(l+.5)/2,.296,.291,h*.5,.86,frost,4)
          }
        }
      }
      cap(b,1,h-.213,w,d,.414,0xc2b9a8);
      portico(plane(b,0),0,0,4.741,12.529,3.825);
      plant(b,1,-7.819,0,h,5.392,5.469,2.15)
    }
  }
  const clear=(x,z,r=.52)=>abs(x-RoadReal.avenueX(z))>39.984+r&&!isRiver(x,z)&&RoadReal.clearLane(x,z,r+.81)&&!inLane(x,z,r+.471)&&!obAt(x,.054,z,r,4.471,.049);
  function marker(x,z,a,k,h=5.37){
    const [u,v]=p(x,z);if(!clear(u,v,2.264))return;
    const F=frame(null,u,v,a,4.447);
    const o=F.put(0,'trim',0,h*.5,0,4.416,h,.693,0x222e36,4,1,1,2,street);
    strip(o,F,0,.311,0,4.851,.635,.998,0x9b907a,48);
    for(let s of sides){
      strip(o,F,2.021*s,h*.538,0,.114,h*.872,.781,warm,7);
      const [X,Z]=F.loc(0,.373*s);
      add(o,X,h*.704,Z,3.827,.909,.141,W,sign(k),a+(s<0?PI:0),1,.25,2,street);
      add(o,X,h*.392,Z,2.816,h*.289,.124,W,panel(k%4),a+(s<0?PI:0),.5,.5,2,street)
    }
    strip(o,F,0,h-.156,0,4.587,.229,.838,bronze,5)
  }
  function lantern(x,z,kind=0){
    const [u,v]=p(x,z),tall=kind===2,h=tall?6.583:kind?3.312:1.148;
    if(!clear(u,v,tall?.87:.671))return;
    const o=piece(null,'pole',u,h*.5,v,.233,h,.232,0x344042,4,0,0,1,1,1,pillars);
    form(o,u,.225,v,.415,.45,.415,0x58554f,48,0,0,0,1,1,1,pillars);
    form(o,u,h-.327,v,tall?.513:.279,.58,tall?.513:.285,kind?warm:cool,7,.456,0,0,1,1,1,street);
    form(o,u,h+.057,v,tall?.857:.376,.109,tall?.857:.378,0x3d4846,4,.46,0,0,1,1,1,street);
    if(tall||kind===1)lamps.push({o,x:u,y:h-.327,z:v});
    return o
  }
  function bench(x,z,a=0){
    const [u,v]=p(x,z);if(!clear(u,v,1.686))return;
    const F=frame(null,u,v,a,2.904),q=F.put(0,'bench',0,.164,0,2.936,.329,.786,0x999a91,48,1,1,0,street);
    for(let i=-1;i<=1;i++)strip(q,F,0,.397,i*.268,3.101,.127,.233,0xa97b4b,51);
    for(let s of sides)strip(q,F,s*1.247,.568,-.246,.132,.873,.129,slate,4);
    F.trim(q,0,.827,-.261,3.128,.379,.126,0x99633b,51,1,1,0,street,0,-.133)
  }
  function flower(x,z,a=0,w=6.275,d=1.85,k=0){
    const [u,v]=p(x,z);
    const r=max(w,d)*.54;
    if(!clear(u,v,r))return;
    const F=frame(null,u,v,a,w),q=F.put(0,'bench',0,.276,0,w,.553,d,k%2?0x81796b:0xb8b2a5,48,1,1,0,street);
    strip(q,F,0,.557,0,w-.211,.217,d-.195,0x518149,52);
    strip(q,F,0,.166,0,w+.131,.108,d+.102,0xdbab71,4);
    for(let j=0;j<4;j++){
      const x=(j-1.5)*w*.222;
      F.trim(q,x,.719+.083*cos(k+j),sin(2.84*j)*d*.111,w*.237,.517,d*.683,j%2?0x759746:0x457d46,52,1,1,0,greens,0,.126,.153);
      F.trim(q,x+.211,.937,-.154,w*.132,.227,d*.256,[0xffb547,0xf0c974,0xd35d47,0xe68e77][(j+k)%4],52,1,1,0,greens,0,.086,-.122)
    }
  }
  function parasol(x,z,k=0){
    const [u,v]=p(x,z);if(!clear(u,v,3.065))return;
    const F=frame(null,u,v,k*.472,4.29),c=[0xa13730,0x3d7267,0xdf9834,0x337a90][k%4];
    const q=F.put(0,'pole',0,1.642,0,.139,3.284,.139,bronze,5,1,1,0,pillars);
    F.trim(q,0,.866,0,1.547,.151,1.547,0x9b6947,51,1,1,0,pillars);
    for(let i=0;i<6;i++){
      const a=i*PI/3;
      F.trim(q,1.041*sin(a),3.166,1.041*cos(a),1.514,.097,2.626,i%2?frost:c,48,1,1,0,street,a,.244);
      F.trim(q,2.276*sin(a),2.815,2.276*cos(a),1.522,.294,.199,i%2?frost:c,48,1,1,0,street,a)
    }
    F.trim(q,0,3.534,0,.381,.271,.381,bronze,4,1,1,0,pillars);
    for(let s of sides){
      const o=F.put(0,'bench',s*1.196,.243,0,.57,.486,1.017,0x776c60,48,1,1,0,street);
      strip(o,F,s*1.211,.512,0,.634,.111,1.092,c,4);
      strip(o,F,s*1.454,.744,0,.132,.74,1.091,c,4)
    }
  }
  function fountain(x,z,r){
    // Low mirror pool with an open gold knot. Each beam belongs to a short
    // pedestal, so breaking one part does not orphan a floating halo.
    const [u,v]=p(x,z),F=frame(null,u,v,0,r*2),n=20;
    const base=F.put(0,'bench',0,.071,0,r*1.8,.141,r*1.8,0x728a8a,48,1,1,2,pillars);
    F.trim(base,0,.216,0,r*1.808,.16,r*1.808,0x479caa,6,1,1,2,pillars);
    for(let j=0;j<n;j++){
      const a=j*TAU/n,s=sin(a),c=cos(a),X=r*s,Z=r*c;
      const q=F.put(0,'bench',X,.242,Z,2*PI*r/n+.163,.486,r*.248,j%2?0xd0bd9c:0xcaac8c,48,1,1,1,street,a);
      F.trim(q,X,.382,Z,2*PI*r/n+.154,.049,r*.256,j%4===0?cool:warm,7,1,1,0,street,a);
      if(j%2===0)waterSteps.push({o:q,w:1.514,a:a+PI,jet:3})
    }
    const b=start('远大广场 · 金环',x,z,r*.81,r*.81,8.32,2,0,'art'),M=mid(b);
    for(let j=0;j<3;j++){
      const a=j*TAU/3,s=sin(a),c=cos(a),r0=r*.339;
      for(let k=0;k<16;k++){
        const t=TAU*(k+.5)/16;
        const R=r0*cos(t),y=4.154+3.368*sin(t),L=2*PI/16*width(3.368*cos(t),r0*sin(t));
        const F=frame(b,b.x+r0*.149*s,b.z+r0*.149*c,a+r0*.183,j);
        const q=F.put(y<4.164?0:1,'wall',R,y,s*.474,.273,.431,.271,0xb27943,4,1,1,1);
        const angle=atan2(3.368*cos(t),-r0*sin(t));
        F.trim(q,R,y,s*.474,L+.191,.372,.617,0xe4a55c,5,1,1,2,stat,0,0,angle);
        F.trim(q,R,y,s*.474+.328,L+.089,.097,.066,warm,7,1,1,0,street,0,0,angle)
      }
    }
    const pillar=M.put(0,'core',0,.681,0,3.398,.829,3.398,slate,4,1,1,2,pillars);
    M.trim(pillar,0,.886,0,3.461,.119,3.461,cool,7,1,1,1,pillars)
  }
  const driveways=[
    [[1360.7,401.72],[1370.47,420],[1377.84,430.36],[1388,438],[1451,464],[1541,496],[1630,528],[1659.6,543]],
    [[1520,489],[1486,569],[1453,650],[1433,710]],
    [[1695.9,456.45],[1659,545],[1616,627],[1580,709],[1564,739],[1558.53,745],[1551.93,747],[1542,744]],
    [[1108.3,827.74],[1104,840],[1085,888],[1088,978],[1092,1062],[1102,1088],[1113.2,1098],[1124,1101.8],[1138,1099.44],[1175,1086]],
    [[670,1108],[674,1159],[754,1170],[868,1167],[907,1163],[916,1117]]
  ];
  const strips=driveways.flatMap(lane=>lane.slice(1).map(([x,z],i)=>{
    const [a,b]=lane[i],dx=x-a,dz=z-b;return [a,b,dx,dz,1/(dx*dx+dz*dz)]
  }));
  function inLane(x,z,pad){
    const [a,b]=refPixel(52,x,z),r=4.42+pad/scale;
    for(let i=0;i<strips.length;i++){
      const [u,v,dx,dz,inv]=strips[i],s=a-u,t=b-v,k=clamp((s*dx+t*dz)*inv);
      if((s-dx*k)**2+(t-dz*k)**2<r*r)return true
    }
    return false
  }
  function grove(x,z,X,Z,N,h,seed=0,rand=.24){
    for(let i=0;i<N;i++){
      const t=N>1?i/(N-1):0,j=seed*17+i*3,scale=h*(.954+.167*cos(j*1.821)),jitter=rand*sin(2.156*j),
        a=mix(x,X,t)+jitter,b=mix(z,Z,t)+rand*cos(3.681*j);
      // The ponds are part of the tile artwork. Reserve their waterline and approaches explicitly.
      if(((a-717)/16.55)**2+((b-939)/21.91)**2<1||((a-893)/10.11)**2+((b-1131)/12.61)**2<1)continue;
      if(abs(a-697.7)<5&&b>987&&b<1027||abs(a-912.138)<4.77&&b>1060&&b<1103||abs(a-987.438)<4.33&&b>1052&&b<1100)continue;
      const [u,v]=p(a,b);
      if(!clear(u,v,max(1.57,1.68*scale)))continue;
      const warm=j%17===0||j%11===1||seed%13===0,
        leaf=warm?[0xcf8834,0xe9aa47,0xf8c35e,0xffcf68]:j%7<3?[0x347751,0x629645,0x588c43,0x78aa55]:[0x386b45,0x4e8445,0x477d4d,0x689b43];
      const o=anchor(null,'tree',u,2.667*scale,v,.426*scale,5.334*scale,.443*scale,0x5c432f);
      form(o,u,1.894*scale,v,.349*scale,3.789*scale,.352*scale,0x65442c,51,j*.22,.083,.012,1,3,1,pillars);
      for(let k=0;k<4;k++){
        const a=j*.233+k*2.087,d=(k===3?3.656:2.951)*scale;
        const r=k===3?.119:1.249;
        form(o,u+scale*r*cos(a),(k===3?5.421:3.644+.422*sin(k*3.48+j))*scale,v+scale*r*sin(a),
          d,d*(warm?1.216:.982),d*.936,leaf[k],52,a,.118+.09*sin(a),.24*cos(a),1,1,.908+.031*k,greens)
      }
      greenings.push(o)
    }
  }
  function metroGate(x,z,r,side){
    const b=start('华府大道站 · '+(side>0?'A':'C2')+'口',x,z,6.751,15.493,4.472,1,r,'canopy'),M=mid(b);
    // Glass pedestrian pavilions. This is the visible entrance structure only.
    // Letterforms are attached to the fascia on both faces of the pylon.
    function exitTag(q,f,u,y,z,ratio){
      function stroke(x1,y1,x2,y2){
        const x=u+.5*(x1+x2)*ratio,Y=y+.5*(y1+y2)*ratio;
        f.trim(q,x,Y,z,(width(x2-x1,y2-y1)+.082)*ratio,.138*ratio,.063,0xfff0b4,7,1,1,0,street,0,0,atan2(y2-y1,x2-x1))
      }
      if(side>0){
        stroke(-.375,-.442,-.027,.442);stroke(.375,-.442,.027,.442);stroke(-.236,-.097,.236,-.097)
      }else{
        stroke(-.13,.422,-.597,.422);stroke(-.599,.422,-.599,-.422);stroke(-.599,-.422,-.116,-.422);
        stroke(.114,.422,.589,.422);stroke(.59,.422,.59,.004);stroke(.584,0,.111,0);
        stroke(.111,0,.111,-.422);stroke(.111,-.422,.602,-.422)
      }
    }
    for(let d of sides){
      const f=plane(b,d>0?1:3);
      for(let k=-1;k<=1;k++){
        const u=k*5.155;
        const q=f.put(0,'wall',u,.329,-.076,5.182,.661,.601,0x657070,48);
        f.trim(q,u,.651,-.012,5.227,.152,.711,0x9f9d93,4);
        const g=f.put(0,'wall',u,2.095,.033,5.168,2.782,.147,0xb7d3dd,391,1,.441,2);
        for(let j=-1;j<=1;j++){
          f.trim(g,u-2.553+1.721*(j+1),2.039,.152,.111,2.761,.166,alum,5)
        }
        f.trim(g,u,1.542,.131,5.165,.138,.074,0xe4e8e0,4);
        f.trim(g,u,3.614,.041,5.188,.442,.415,iron,4);
        const t=f.put(0,'floor',u,3.867,-1.393,5.177,.271,4.692,slate,4);
        f.trim(t,u,4.071,-1.398,5.226,.219,4.806,alum,5);
        f.trim(t,u,3.762,.826,5.199,.093,.295,cool,7);
        strip(t,f,u,3.631,-1.722,4.996,.079,.358,0xfff1ce,7)
      }
      const name=f.put(0,'trim',0,3.025,.256,7.688,.955,.346,0x042858,4);
      f.trim(name,.792,3.033,.443,5.723,.817,.095,W,158);
      exitTag(name,f,-2.95,3.062,.479,.722);
      const sign=plane(b,d>0?0:2);
      const q=sign.put(0,'trim',0,3.513,-.028,7.674,1.161,.447,0x11293c,4);
      sign.trim(q,.674,3.549,.241,5.784,1.023,.129,W,158);
      exitTag(q,sign,-2.996,3.521,.255,.874);
      for(let s of sides)post(sign,0,s*3.216,-.194,0,3.754,.337,slate)
    }
    for(let k=-7;k<=7;k++){
      const stone=M.put(0,'floor',0,.023,k*.992,5.537,.045,.948,0x99978a,48);
      strip(stone,M,-.994,.047,k*.992,.421,.021,.957,0xe6bf63,48)
    }
    const q=M.put(0,'trim',side*4.202,2.585,7.333,.581,5.177,.561,slate,4);
    M.trim(q,side*4.202,5.198,7.332,.611,1.773,1.873,0x004ca2,4);
    for(let a of sides){
      const [X,Z]=M.loc(side*4.202+a*.32,7.332);
      exitTag(q,frame(b,X,Z,r+a*HPI,1.872),0,5.226,.019,1.083);
      M.trim(q,side*4.202,5.186,7.332+a*.948,.124,1.096,.087,0xfff0b4,7)
    }
    M.trim(q,side*4.212,4.433,7.324,.723,.152,1.951,cool,7);
  }
  function footbridge(){
    const a=start('左岸花都 · 映水廊',717.6,936.039,39.63,3.738,3.821,1,.166,'canopy'),f=mid(a);
    for(let k=-4;k<=4;k++){
      const x=k*4.326;
      const plank=f.put(0,'floor',x,.127,0,4.343,.254,3.742,0xbd8355,51,6,2);
      for(let j=-2;j<=2;j++)strip(plank,f,x+j*.871,.269,0,.057,.044,3.729,0x885e43,51);
      for(let s of sides){
        const q=f.put(0,'wall',x,.777,1.668*s,4.327,1.042,.116,0x704838,4);
        f.trim(q,x,1.312,1.668*s,4.352,.123,.183,0xcd8657,51);
        strip(q,f,x,1.227,1.671*s,4.333,.073,.237,0xffdf9f,7);
        for(let d of sides)strip(q,f,x+1.917*d,.87,1.675*s,.217,1.191,.222,bronze)
      }
    }
    for(let x of [-6.328,0,6.328]){
      const q=f.put(0,'trim',x,3.772,0,.261,.311,5.511,0x674638,51);
      for(let s of sides){
        const t=f.put(0,'wall',x,2.166,1.663*s,.22,3.401,.231,0x704939,51);
        f.trim(t,x,2.967,2.287*s,.516,.894,.541,0xffd685,7,1,1,0,pillars);
        strip(t,f,x,3.518,2.287*s,.061,.327,.056,iron)
      }
      for(let j=-3;j<=3;j++)strip(q,f,x,3.927,j*.819,6.487,.216,.268,0x724638,51)
    }
    // The tiled pond remains visible after a local chip, while the low rim,
    // sprays, floating leaves and reflective strips break away independently.
    const [u,v]=p(717,939),N=48,W=20.47,D=27.07;
    for(let j=0;j<N;j++){
      const t=(j+.5)*TAU/N,X=W*sin(t),Z=D*cos(t);
      if(abs((X-.794)*.165+(Z+3.921)*.986)<3.14)continue;
      const a=atan2(D*sin(t),W*cos(t)),w=TAU/N*hypot(W*cos(t),D*sin(t));
      const E=frame(null,u+X,v+Z,a,w),o=E.put(0,'trim',0,.097,0,w+.067,.193,.542,0x92876c,48,1,1,0,street);
      strip(o,E,0,.198,0,w+.076,.077,.593,0xd1bf96,48);
      if(j%4===2)strip(o,E,0,.147,-.31,w*.702,.079,.079,warm,7);
      if(j%6===3){
        for(let k of [-1,0,1]){
          const r=2.96+sin(k*.73+j)*.713;
          E.trim(o,k*1.186,.079,-r,.953,.058,1.231,k?0x609450:0x35765a,52,.5,.5,0,pillars,1.741+k);
          if(k===0)E.trim(o,0,.263,-r,.466,.317,.511,0xf4c6c7,4,1,1,0,street,.164,-.213,.37)
        }
      }
    }
    for(let j=0;j<32;j++){
      const s=(j-15.5)/16,w=40.782*Math.sqrt(1-s*s),z=s*26.96;
      const t=piece(null,'trim',u,.023,v+z,w,.046,1.697,0x46909c,0,0,0,2,1,1,street);
      if(j%2===0)continue;
      for(let k of [-1,1]){
        const dx=k*w*(.238+.141*sin(j*4.31+k)),m=min(3.641,w*.146);
        add(t,u+dx,.054,v+z+k*.481,m,.012,.071,j%3===0?0xdae3d8:0x8bc6ca,6,.033,1,1,0,street)
      }
    }
    const [x,z]=p(718,949);
    for(let j=0;j<10;j++){
      const q=TAU*j/10,v=4.993*sin(q),u=4.992*cos(q);
      const t=piece(null,'trim',x+v,.075,z+u,.924,.149,.319,0x719694,4,0,q,1,1,1,street);
      waterSteps.push({o:t,w:.866,a:q+PI,jet:2})
    }
  }
  function parkGate(){
    const b=start('左岸花都 · 华府门',697.7,1009.818,24.845,5.26,7.1,1,.003,'gate'),F=mid(b);
    for(let s of sides){
      const x=s*9.665;
      const q=F.put(0,'core',x,2.522,0,4.189,5.046,4.545,0xe7d6ac,48);
      F.trim(q,x,.841,0,4.416,1.688,4.838,0x987655,48);
      F.trim(q,x,5.475,0,4.588,1.126,4.98,0x724a3b,4);
      F.trim(q,x,3.818,2.315,3.539,1.493,.229,0xa4b5bd,391,1,.398);
      F.trim(q,x,6.12,0,4.797,.217,5.071,warm,7);
      for(let j of sides){
        F.trim(q,x+j*1.573,3.497,2.373,.267,3.149,.29,frost,4)
      }
    }
    const top=F.put(0,'trim',0,5.496,0,22.84,.762,3.393,slate,4);
    F.trim(top,0,5.982,0,22.824,.247,3.732,0xcfac7d,5);
    F.trim(top,0,5.131,0,22.837,.178,3.73,warm,7);
    for(let k of [0,2])plane(b,k,-.878).plaque(0,0,5.733,.124,10.394,1.827,5)
  }
  function civic(){
    metroGate(912.138,1086.826,.025,1);
    metroGate(987.438,1081.046,.025,-1);
    footbridge();parkGate()
  }
  function life(){
    // Retail approaches. Preserve the axis in front of each doorway for the camera.
    marker(987.5,739.38,-HPI,0,6.71);marker(1007,812.24,-.384,0,5.97);
    marker(986.71,965,-HPI,1,6.84);marker(1024,1092,.053,1,5.37);
    marker(906.24,1068,HPI,2,5.48);marker(910,1011,HPI,6);
    marker(712,1011,0,5);marker(650,1056,PI,7);
    marker(1470,382,PI+.344,3);marker(1653,480,1.12,3);
    marker(1516.44,522.34,PI-.35,3);
    fountain(996,1000,8.628);
    for(let n of [0,1,2]){
      for(let s of sides){
        const z=751+10.399*s;
        flower(995+n*5.477,z,-HPI,5.163,1.701,n+1);
        lantern(990+n*8.728,751+6.836*s,n===2?2:1);
        bench(980+n*6.631,751+5.838*s,s<0?PI:0)
      }
    }
    for(let s of sides){
      for(let j=0;j<4;j++){
        lantern(985.71+j*6.628,979+s*6.785,j===0||j===3?2:0);
        bench(988.19+j*5.829,979+s*8.442,s<0?PI:0)
      }
      for(let j=0;j<6;j++){
        flower(1005.42+j*.054,979+s*(18.49+j*7.611),HPI-.024,5.628,1.773,j+2)
      }
      for(let j=0;j<6;j++)parasol(1006.13,750.944+s*(19.184+5.371*j),j+(s>0?1:3));
      for(let j=0;j<4;j++){
        bench(1042+s*5.71,948+j*24.121,-s*HPI);
        flower(1042+s*5.806,951.708+j*24.121,HPI,4.294,1.341,3+j)
      }
      for(let j=0;j<3;j++){
        bench(1023.81+j*8.468,751+s*5.076,s>0?0:PI);
        flower(1027.92+j*8.472,751+s*5.076,0,4.911,1.447,1+j)
      }
    }
    for(let j=0;j<18;j++){
      const t=TAU*j/18,u=996+10.662*sin(t),v=1000+10.424*cos(t);
      if(j%3===0)bench(u,v,t);else lantern(u,v,j%2)
    }
    for(let j=0;j<5;j++){
      parasol(1007.11,931.32+j*5.527,j);
      parasol(1011.325,1023+j*6.46,j+1);
      parasol(904.257+j*.112,1078.48+j*5.511,j+2)
    }
    for(let j=0;j<10;j++){
      const u=1047.31+4.226*j,v=800.89-4.603*j;
      lantern(u,v,j%2===1?2:1);
      lantern(1011.582,916+j*5.926,j%3===0?1:0)
    }
    for(let i=0;i<14;i++){
      lantern(615.861+i*19.486,1053.62,i%2===0?1:2);
      lantern(780.64+i*9.146,1017.11,i%3?0:2)
    }
    for(let j=0;j<8;j++){
      lantern(909.72,917+j*12.24,2);
      flower(907.475,916+j*12.462,HPI,6.987,2.467,j);
      lantern(636.686+j*15.489+(j===4?5.28:0),1009,j%3?1:2);
      lantern(731.187+j*23.175,1126.79,iMod(j))
    }
    function iMod(j){return j%3===0?2:1}
    for(let x of [702,735,764,832,876,908]){
      lantern(x,1063,1);lantern(x,1108.261,1);
      flower(x+1.091,1056,.02,5.486,1.422,1)
    }
    for(let j=0;j<7;j++){
      const x=1518.62+18.532*j,z=492.748+6.964*j;
      lantern(x,z,2);lantern(x-4.153,z+17.896,1)
    }
    // Sports pitches use the parcel's original axis.
    const [X,Z]=p(1437,570),F=frame(null,X,Z,-.362,60.371);
    for(let s of sides){
      for(let e of sides){
        const q=F.put(0,'pole',30.93*s,1.344,e*3.151,.167,2.698,.171,W,4,1,1,0,pillars);
        strip(q,F,30.93*s,2.671,0,.193,.178,6.517,W,4);
        strip(q,F,31.742*s,.083,e*3.15,1.71,.153,.166,frost,4);
        const [x,z]=F.loc(s*43.981,e*34.532);
        const o=piece(null,'pole',x,5.952,z,.226,11.904,.226,iron,5,0,0,1,1,1,pillars);
        strip(o,F,s*43.981,12.14,e*34.532,3.487,1.137,.363,slate);
        for(let k=-1;k<=1;k++)strip(o,F,s*43.981+k,12.173,e*34.112,.843,.869,1.131,cool,7)
      }
    }
    for(let k=-6;k<=6;k++){
      const r=F.put(0,'bench',5.624*k,.563,-43.866,5.619,1.126,2.738,0x9e755e,48,1,1,1,street);
      strip(r,F,5.624*k,1.207,-44.472,5.619,.298,1.838,k%2?0xe3a264:0xa44a34);
      strip(r,F,5.624*k,.674,-42.238,5.619,.891,.674,0xd9b480,48)
    }
  }
  function garden(){
    const lanes=[
      // Yuanda's lawn and the commercial promenade
      [979,660,980,678,6,1.291],[987,655,997,651,5,1.432],[991,679,999,694,6,1.164],
      [977,701,976,729,8,1.345],[990,703,985,723,7,1.519],[1000,711,999,731,6,1.18],
      [977,771,976,789,5,1.141],[982,777,992,783,5,1.077],[994,791,998,809,6,1.394],
      [976,804,977,841,9,1.379],[981,815,996,802,5,1.17],[1041,810,1088,754,10,1.22],
      [1070,701,1101,713,7,1.01],[1088,652,1103,687,8,1.283],[1066,660,1081,677,5,1.39],
      [985,908,991,937,7,1.35],[1000,906,1002,926,6,1.126],[987,940,996,953,5,1.328],
      [987,1017,990,1042,7,1.207],[998,1021,1006,1043,6,1.218],[993,1064,995,1084,7,1.32],
      [1000,1060,1010,1076,5,1.228],[1090,846,1107,871,7,1.265],[1097,883,1101,971,17,1.276],
      [1073,907,1077,953,11,1.019],[1077,985,1080,1069,15,1.245],[1098,981,1103,1054,13,1.266],
      [1090,1080,1076,1098,6,1.016],[1001,889,1025,866,6,1.379],[1043,847,1060,837,5,1.187],
      // Huafu Avenue and Lanrun
      [593,1069,594,1104,7,1.461],[606,1063,606,1104,9,1.311],[685,1062,696,1101,7,1.565],
      [718,1108,754,1108,7,1.014],[762,1060,762,1098,9,1.119],[832,1063,832,1105,7,1.25],
      [879,1065,879,1104,9,1.336],[917,1074,918,1101,6,1.362],
      [613,1124,643,1186,16,1.576],[637,1126,655,1172,12,1.27],[662,1125,661,1146,6,1.34],
      [690,1126,785,1126,16,1.107],[797,1126,875,1126,15,1.241],[689,1160,893,1161,28,1.12],
      [702,1179,896,1181,32,1.674],[880,1131,884,1158,9,1.139],
      // Courtyard streets and the old walk-ups
      [582,1017,687,1016.94,18,1.342],[733,1018,762,1018,7,1.223],
      [575,890,576,999,19,1.26],[616,884,614,1004,20,1.134],[658,878,658,1001,20,1.245],
      [701,879,699,904,7,1.335],[698,923,700,968,10,1.581],[735,922,737,968,9,1.241],
      [738,873,740,910,7,1.332],[740,974,737,1003,6,1.32],[772,887,773,1007,19,1.257],
      [787,884,843,880,14,1.411],[784,902,783,977,13,1.19],[823,927,826,975,10,1.06],
      [847,927,848,983,11,1.281],[872,906,874,998,14,1.073],[907,898,913,959,11,1.13],
      // Bay gardens on both sides of the scenic spur
      [1419,394,1421,438,9,1.243],[1444,381,1467,374,6,1.381],[1494,364,1520,375,7,1.114],
      [1546,388,1587,413,9,1.256],[1590,418,1634,443,9,1.352],[1662,467,1658,499,7,1.338],
      [1430,423,1509,410,15,1.32],[1515,415,1613,466,19,1.388],[1423,445,1539,488,22,1.069],
      [1541,484,1638,520,18,1.174],[1414,460,1513,497,17,1.284],[1540,507,1651,548,21,1.306],
      [1405,492,1383,555,14,1.382],[1380,559,1363,646,17,1.453],[1391,601,1423,613,8,1.109],
      [1449,612,1481,546,14,1.206],[1442,646,1419,688,10,1.33],
      [1491,531,1446,657,24,1.494],[1530,516,1455,698,29,1.244],
      [1593,542,1524,716,25,1.256],[1641,558,1571,702,28,1.313],[1516,571,1589,596,14,1.387],
      [1502,623,1579,651,13,1.307],[1464,674,1558,712,16,1.188]
    ];
    const budget=greens.mesh.count+3472;
    for(let [i,[x,z,X,Z,N,h]] of lanes.entries()){
      const count=min(N-(N>8?1:0),floor((budget-greens.mesh.count)/4));
      if(count<1)break;
      grove(x,z,X,Z,count,h,7+i,i<39?.641:1.182)
    }
  }
  function ground(){
    // Paint the same plot both on the road tiles and on the minimap. All public
    // lanes are painted by RoadReal afterwards, so kerbs and crossings win.
    const surface=(e,c,...pts)=>{
      const {g,v}=e;g.beginPath();for(const q of pts)g.lineTo(...v(...q));
      g.closePath();g.fillStyle=c;g.fill()
    };
    const paving=(e,...pts)=>surface(e,e.radar?'#665d59':'#cfbfab',...pts);
    const lawn=(e,...pts)=>surface(e,e.radar?'#35533b':'#67944e',...pts);
    function walk(e,id,w,...v){
      const {path,radar}=e;
      path(radar?'#736b5a':'#9b9988',w+.91,...v);
      if(!radar){
        path(id===0?'#ddd2bd':id===1?'#c7c4b5':'#beb5a5',w,...v);
        if(w>6.539)path('#b1a491',.407,...v)
      }
    }
    function lane(e,...v){
      const {path,radar,box}=e;
      path(radar?'#596271':'#c7c4b4',12.64,...v);
      path(radar?'#435562':'#808381',8.82,...v);
      if(radar)return;
      path('#e4d9b2',.181,...v);
      for(let i=1;i<v.length;i++){
        const [a,b]=v[i-1],[x,z]=v[i],d=width(x-a,z-b),dx=(x-a)/d,dz=(z-b)/d,rot=atan2(dx,dz);
        for(let t=3.22;t<d-1;t+=7.49)for(let s of sides)box(a+t*dx+s*dz*3.34,b+t*dz-s*dx*3.34,.16,2.574,'#eeebe0',rot)
      }
    }
    function compass(e,x,z,d){
      const {circle,box}=e;if(e.radar)return;
      circle(x,z,d,d,'#a0927f');circle(x,z,d-.703,d-.703,'#e7d6b8');
      circle(x,z,d*.756,d*.756,'#b3a28e',0,.289);
      for(let i=0;i<16;i++){
        const a=i*TAU/16;
        box(x+d*.587*sin(a),z+d*.587*cos(a),d*.034,d*(i%2?.544:.696),'#a88e74',a)
      }
      circle(x,z,d*.259,d*.259,'#658883');circle(x,z,d*.209,d*.209,'#e7d1a7')
    }
    plantYard(52,949,638,1125,886,e=>{
      const {pavers,path,box,rect,circle,radar}=e;
      paving(e,[963,645],[1109,643],[1119,715],[1028,820],[964,885]);
      lawn(e,[967,646],[1003,650],[1005,787],[996,824],[970,865]);
      walk(e,0,8.71,[967,648],[993,688],[1008,708],[1008,791],[991,835],[969,870]);
      walk(e,0,5.114,[970,763],[994,739],[1008,725]);
      walk(e,0,5.46,[972,763],[999,786],[1025,802]);
      walk(e,1,12.95,[969,751],[1008,751],[1033,751]);
      walk(e,1,5.42,[969,692],[1016,682],[1097,682]);
      rect(1011,665,1048,713,radar?'#666869':'#c3b5a1');
      if(radar)return;
      pavers(1004,656,1092,741,'#68665840',6.71);
      pavers(1002,742,1059,774,'#68665840',6.71);
      pavers(1006,774,1036,801,'#68665840',6.71);
      box(1046,751,77,33,'#d9c7aa');pavers(1008,734,1071,767,'#75655630',3.249);
      path('#8e7e66',.388,[1009,742],[1050,742],[1061,734]);
      path('#8e7e66',.388,[1009,759],[1044,759],[1053,772]);
      compass(e,1031,751,9.327);compass(e,992,751,8.862);
      for(let i=0;i<6;i++){
        const x=968+6*i;
        box(x,751,.268,13.289,'#786a6190');
        box(x,682,.106,7.356,'#92847176',-.322)
      }
      for(let j=0;j<3;j++)circle(989-j*4.33,708+j*6,9.628-j*1.812,5.174,'#588847',.661);
      for(let r of [9.4,8.59,7.72])circle(988,791,r,r,'#d6c7a5',0,.346);
      walk(e,2,4.882,[1001,800],[998,820],[979,834]);
      path('#aa927d',.495,[1028,829],[1080,766],[1104,734]);
      for(let v of [737,758])path('#dcc09c',1.075,[1006,v],[1013,v])
    });
    plantYard(52,970,808,1184,1111,e=>{
      const {pavers,path,box,circle,radar}=e;
      paving(e,[973,906],[1068,808],[1117,831],[1112,1087],[1085,1106],[976,1100]);
      lawn(e,[979,912],[1005,895],[1011,934],[1010,964],[1000,955],[979,947]);
      lawn(e,[974,1018],[1007,1018],[1009,1088],[988,1099],[974,1099]);
      lawn(e,[1063,858],[1083,841],[1112,857],[1111,1060],[1088,1077],[1077,1018]);
      lane(e,...driveways[3]);
      walk(e,0,6.241,[979,930],[992,953],[1012,970],[1017,990]);
      walk(e,0,7.31,[981,907],[1007,892],[1025,868],[1069,823]);
      walk(e,0,11.754,[974,979],[1032,979],[1090,968]);
      walk(e,1,7.171,[975,1053],[1001,1053],[1020,1050]);
      walk(e,1,7.04,[981,1097],[987.82,1093],[986.98,1053],[993,1041]);
      walk(e,0,5.625,[986.98,1066],[997,1066],[1011,1055]);
      walk(e,0,6.23,[987.36,1093],[1004,1091],[1017,1081]);
      box(987.438,1081.046,10.484,24.237,radar?'#555d62':'#a9a899',.025);
      if(!radar){
        path('#d9b85d',.36,[984.51,1096.5],[986.9,1093.26],[986.19,1066],[1000,1066])
      }
      walk(e,0,6.616,[1019,897],[1012,941],[1016,1014],[1018,1082],[1056,1095],[1080,1080]);
      if(radar)return;
      box(1041,980,43,211,'#d4c6b0',.024);
      pavers(1010,899,1071,1079,'#77695836',4.454);
      pavers(980,953,1011,1017,'#74675548',4.217);
      for(let j=0;j<5;j++){
        path(j===2?'#e6d9bc':'#a68f73',j===2?1.448:.297,[1039+j,875],[1040+j,975],[1042+j,1085])
      }
      compass(e,997,979,11.512);compass(e,1042,979,9.331);compass(e,1044,1092,9.239);
      for(let r of [13.8,12.3,11.8,9.733,7.781])circle(996,1000,r,r*.781,'#ab9a81',.015,.419);
      for(let j=0;j<9;j++){
        const z=930+8.18*j;
        box(1098,z,8.302,7.272,'#667d52');
        box(1096,z,3.3,.373,'#d6ceaa')
      }
    });
    plantYard(52,559,853,934,1039,e=>{
      const {radar,box,path,rect,circle,pavers}=e;
      rect(567,864,863,1037,radar?'#2d503f':'#739856');
      rect(779,873,919,1037,radar?'#486252':'#c3b8a4');
      rect(786,887,855,995,radar?'#3a6143':'#7c9d5d');
      for(let j=0;j<6;j++){
        let z=881+23.76*j;
        for(let [x,a] of [[618,-.078],[729,.039]]){
          if((j===2||j===3)&&x===729)continue;
          box(x,z,82,15.151,radar?'#556264':'#bfaf9a',a)
        }
        walk(e,0,4.196,[568,z+8.129],[619,z+10.543],[680,z+10.744],[706,z+9.028]);
        walk(e,0,3.641,[736,z+8.426],[781,z+9.883])
      }
      for(let x of [618,697,741,779])walk(e,1,x===697?6.612:4.076,[x,865],[x-2.1,937],[x+.943,1003],[x+1.593,1026]);
      walk(e,1,7.782,[566,1014],[865,1013],[907,1019]);
      walk(e,2,5.614,[778,899],[850,898],[849,972],[823,986],[774,986]);
      walk(e,0,4.29,[814,897],[826,941],[816,985]);
      circle(718,939,18.57,23.439,radar?'#365456':'#a7ab83');
      circle(717,939,15.334,20.811,radar?'#417986':'#6e9e94');
      if(radar)return;
      circle(716,940,13.436,18.608,'#589294');
      circle(714,939,9.171,12.723,'#55939e');
      path('#d0bd97',2.856,[697,939],[738,932]);
      rect(889,888,918,1024,'#d9c8ad');pavers(889,888,918,1025,'#75665052',5.541);
      compass(e,817,961,8.171);
      for(let j=0;j<4;j++)path('#e2d982',.155,[785,878+j*3.33],[837,878+j*3.33])
    });
    plantYard(52,574,1040,922,1212,e=>{
      const {rect,pavers,box,circle,radar}=e;
      paving(e,[576,1041],[926,1039],[921,1189],[661,1197],[621,1161],[586,1117]);
      lawn(e,[584,1052],[609,1052],[622,1101],[688,1112],[690,1175],[639,1177],[598,1138]);
      lawn(e,[676,1118],[898,1118],[898,1179],[697,1188],[675,1170]);
      lane(e,...driveways[4]);
      for(let x of [713,767,833,876,909])walk(e,0,6.92,[x,1050],[x,1132],[x+5,1162]);
      if(radar)return;
      pavers(613,1049,913,1113,'#7f756855',5.915);
      for(let z of [1055,1059,1061,1105,1110])box(785,z,255,.385,'#ab876b');
      compass(e,854,1059,8.712);compass(e,905,1064,10.662);
      walk(e,0,7.07,[911.997,1054],[911.996,1081],[912.572,1107],[892.127,1110]);
      box(912.138,1086.826,10.481,24.241,'#a9a899',.025);
      e.path('#d9b85d',.36,[911.18,1065],[911.428,1087],[911.81,1103],[904.18,1105]);
      circle(893,1131,9.336,11.517,'#76a3a5');
      for(let i=0;i<11;i++)box(643+i*6.626,1134,6.414,9.173,i%2?'#94aa5a':'#638b48')
    });
    plantYard(52,1340,333,1710,771,e=>{
      const {box,path,circle,radar}=e;
      lawn(e,[1408,376],[1498,346],[1683,452],[1550,759],[1361,680],[1434,480]);
      for(let k=0;k<3;k++)lane(e,...driveways[k]);
      walk(e,1,5.621,[1406,391],[1437,428],[1499,423],[1536,432],[1597,450],[1637,467],[1667,450]);
      walk(e,0,5.181,[1476,360],[1471,416],[1503,449],[1502,483]);
      walk(e,0,5.227,[1574,394],[1552,443],[1565,491],[1559,506]);
      walk(e,0,5.811,[1524,506],[1611,544],[1621,605],[1567,642],[1530,683],[1555,739]);
      walk(e,2,4.462,[1515,560],[1550,577],[1592,589],[1642,580]);
      walk(e,2,4.968,[1460,669],[1514,619],[1544,624],[1604,647]);
      walk(e,2,5.135,[1409,476],[1452,506],[1474,550],[1443,623],[1421,669],[1441,704]);
      for(let [i,[x,z,w,d,n,r]] of clouds.entries()){
        const h=(d/scale)+10.835;
        box(x,z,(w/scale)+4.632,h,radar?'#63747e':'#b5ad96',r);
        if(radar)continue;
        box(x,z,(w/scale)+3.711,h-.917,'#d2c4af',r);
        for(let s of sides){
          const o=h*.582;
          box(x+s*sin(r)*o,z+s*cos(r)*o,6.341,5.37,'#ac9b87',r)
        }
      }
      if(radar)return;
      for(let [x,z] of [[1465,424],[1555,445],[1532,611],[1544,565],[1585,591]])compass(e,x,z,8.16);
      // A small athletics loop and two adjacent playing courts.
      const r=-.362,X=(u,v)=>[1437+u*cos(r)+v*sin(r),570-u*sin(r)+v*cos(r)];
      box(1437,570,80.21,74.174,'#487e53',r);
      circle(1437,570,38.2,33.73,'#af6253',r);
      for(let i=0;i<5;i++)circle(1437,570,37.827-1.11*i,33.203-1.11*i,'#e7c6ac',r,.153);
      circle(1437,570,32.422,27.717,'#4d9048',r);
      for(let j=0;j<10;j++)box(...X((j-4.5)*4.81,0),4.93,30.135,j%2?'#5f9b51':'#4d9048',r);
      for(let s of sides){
        box(...X(0,s*14.77),46.728,.259,'#f4eee6',r);
        box(...X(23.35*s,0),.271,29.698,'#f4eee6',r);
        box(...X(17.414*s,0),.172,16.041,'#f4eee6',r);
        for(let t of sides)box(...X(20.49*s,t*7.98),6.247,.184,'#fff6df',r)
      }
      box(1437,570,.199,29.35,'#f8f5dc',r);circle(1437,570,4.492,4.492,'#f2f1d9',r,.208);
      for(let i of sides){
        box(...X(i*9,45.788),17.4,15.79,'#817261',r);
        box(...X(i*9,45.788),16.61,14.97,'#518694',r);
        box(...X(i*9,45.788),.179,14.79,'#faf3dd',r)
      }
    })
  }
  ground();
  function build(){
    hotel();
    const a=hallA();
    const b=hallB();
    lanrun();
    westbank();
    bay();
    retail(a,b);
    civic();
    life();
    garden();
  }
  // Keep the five hand-painted approaches on the same driving surface
  // as the arterial roads. The walkways, pools and lawns remain unchanged.
  function mask(g){
    g.save();g.lineJoin=g.lineCap='round';g.strokeStyle='#fff';g.lineWidth=8.82*scale;g.setLineDash([]);
    for(const points of driveways){
      g.beginPath();g.moveTo(...p(...points[0]));
      for(let j=1;j<points.length;j++)g.lineTo(...p(...points[j]));
      g.stroke()
    }
    g.restore()
  }
  return {build,mask}
})();
function yuandaLandmarks(){Yuanda.build()}
function yuandaMask(g){Yuanda.mask(g)}
