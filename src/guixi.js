// 桂溪。UV is the north-up city plan. Heights, collision and road lengths are in metres.
const Guixi=(()=>{
 const loop=[[410,180.5],[425,182.1],[439,186.5],[450,188.63],[463,188.86],[472.3,188.34],[479.7,187.88],[484.2,189.1],[487.47,192.38],[488.68,196.88],[487.55,201.07],[484.53,203.51]];
 const slip=[[223.32,258],[228.4,248],[234.5,238],[236.1,228],[236.5,214],[239.1,202.8],[245,195.6],[254.5,192.3],[267.5,191],[282.7,189.7],[297,186.4],[312.5,183.9]];
 const deck=7.32,over=14.13;
 const links=[],routes=[],cells=new Map(),tile=(a,b)=>a*8192+b;
 let init=false,readyWater=false;
 const tone=(i,j=57)=>{let a=Math.imul(i|0,0x28ab84f5)^Math.imul(j|0,0x6c8e9cf5);a=Math.imul(a^(a>>>16),0x7feb352d);a=Math.imul(a^(a>>>15),0x846ca68b);return ((a^(a>>>16))>>>0)/4294967296};
 function rng(s){
   return (a=0,b=1)=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return a+(b-a)*s/4294967296}
 }
 function rise(d,L){
   const k=.121*L;
   d=clamp(d,0,L);
   return (d<k?.5*d*d/k:d>L-k?L-k-.5*(L-d)*(L-d)/k:d-.5*k)/(L-k)
 }
 function sample(raw,step){
   const p=spline(raw,.5),c=[];let last=null,L=0;
   for(const [u,v] of p){
     if(last)L+=.8*hypot(u-last.u,v-last.v);
     c.push(last={u,v,s:L})
   }
   const arc=(u,v)=>{
     let ds=1e10,s=0;
     for(const a of c){const d=(a.u-u)**2+(a.v-v)**2;if(d<ds){s=a.s;ds=d}}
     return s
   };
   let points=[],j=1;
   for(let i=0,n=ceil(L/step);i<=n;i++){
     const s=L*i/n;
     while(j<c.length-1&&c[j].s<s)j++;
     const a=c[j-1],b=c[j],t=clamp((s-a.s)/(b.s-a.s||1)),u=mix(a.u,b.u,t),v=mix(a.v,b.v,t);
     points.push({u,v,x:MX(u),z:MZ(v),s})
   }
   return {points,L,arc}
 }
 function add(raw,kind,width,step,grade){
   const {points:p,L,arc}=sample(raw,step),heights=grade(arc,L);
   for(const a of p)a.h=heights(a.s,a.u,a.v);
   const r={p,L,kind,width,line:p.map(a=>[a.u,a.v]),parts:[]};routes.push(r);
   for(let i=1;i<p.length;i++){
      const a=p[i-1],b=p[i],dx=b.x-a.x,dz=b.z-a.z,l=hypot(dx,dz),co=dx/l,si=dz/l,dh=b.h-a.h;
      const x=(a.x+b.x)*.5,z=(a.z+b.z)*.5,h=(a.h+b.h)*.5,s=(a.s+b.s)*.5,rad=width*.5;
      const m={x,z,h,s,co,si,w:rad,l,yaw:atan2(-si,co),pitch:Math.atan(dh/l),slope:dh/l,hw:l*.5,r,index:i-1,obj:null};
      r.parts.push(m);links.push(m)
   }
   for(let i=0;i<r.parts.length;i++){
      const a=r.parts[max(i-1,0)],b=r.parts[i],c=r.parts[min(i+1,r.parts.length-1)];
      const bend=max(abs(a.co*b.si-a.si*b.co),abs(b.co*c.si-b.si*c.co));
      b.extra=.038+b.w*.545*bend;
      const hw=b.hw+b.extra;
      b.dx=abs(b.co)*hw+abs(b.si)*b.w;b.dz=abs(b.co)*b.w+abs(b.si)*hw;
      for(let x=floor((b.x-b.dx)/8);x<=floor((b.x+b.dx)/8);x++)for(let z=floor((b.z-b.dz)/8);z<=floor((b.z+b.dz)/8);z++){
       const id=tile(x,z);
       if(!cells.has(id))cells.set(id,[]);
       cells.get(id).push(b)
      }
   }
   return r
 }
 function plan(){
   if(init)return;
   init=true;
   add(expressPts,'G5',11.36,5.56,(arc,L)=>(s,u)=>.045+(deck-.045)*rise((u-112)*.8,53.6)*rise((748-u)*.8,55.2));
   let yLoop=deck;
   // Widen the southern curve locally, keeping long vehicles clear of the sports court and the ground street.
   const extraX=[0,4.574,2.46,0,0,0,0,0,.51,1.23,1.89,1.73,.41],extraZ=[0,0,0,0,0,0,0,.82,2.84,3.58,3.21,2.13,.38];
   const fork=expressBranch.map(([u,v],i)=>[u+(extraX[i]||0),v+(extraZ[i]||0)]);
   add(fork,'SKP',5.71,2.05,(arc,L)=>{
     const peak=arc(459.6,177.6),start=arc(459.6,179),merge=arc(485.5,202.88);
     const at=s=>.046+(over-.046)*rise(s-2.4,peak-2.4)-(over-deck-.018)*rise(s-start,merge-start);
     yLoop=at(arc(...loop[loop.length-1]));return at
   });
   add(loop,'return',5.54,1.88,(arc,L)=>{
     const cross=arc(461,189);
     return s=>deck+.024+(yLoop-deck-.045)*rise(s-cross,L-cross)
   });
   add(slip,'west',5.72,2.43,(arc,L)=>{
     const end=arc(251,193);
     return s=>.045+(deck-.027)*rise(s-2,end-2)
   });
   add([[483.36,187],[493.75,187]],'gore',5.18,12,()=>s=>deck-.016);
   // Short boardwalks span the western lake. Their backing objects use the same deck sampler.
   for(const [u,v,d,w,q] of [[288,201.1,20,2.77,.104],[344,199.6,14.5,2.45,-.22]]){
     add([[u+q*d*.5,v-d*.5],[u-q*d*.5,v+d*.5]],'foot',w,1.75,(arc,L)=>s=>.074+.795*sin(PI*s/L))
   }
 }
 function top(x,z,h=1e4){
   if(z>MZ(267)||z<MZ(56))return -3;
   const list=cells.get(tile(floor(x/8),floor(z/8)));let best=-3;
   if(!list)return best;
   for(let i=0;i<list.length;i++){
     const m=list[i];
     if(!m.obj||m.obj.dead||m.obj.falling)continue;
     const dx=x-m.x,dz=z-m.z;
     if(abs(dx)>m.dx||abs(dz)>m.dz)continue;
     const t=dx*m.co+dz*m.si;
     if(abs(t)>m.hw+m.extra||abs(dx*m.si-dz*m.co)>m.w)continue;
     const y=m.h+m.slope*t;
     if(y<=h&&y>best)best=y
   }
   return best
 }
 function clear(u,v,margin=0){
   if(v<36||v>286)return false;
   if(u>220-margin&&u<567+margin&&v>180-margin&&v<269+margin)return true;
   if(u>443-margin&&u<483+margin&&v>55-margin&&v<188)return true;
   if(u>739-margin&&v>117-margin&&v<268+margin)return true;
   if(v<91||v>198+margin)return false;
   const r=margin+7.5;
   for(let k=1;k<expressPts.length;k++){
      let a=expressPts[k-1],b=expressPts[k];
      if(u<a[0]-r||u>b[0]+r)continue;
      const w=clamp((u-a[0])/(b[0]-a[0]));
      if(abs(v-mix(a[1],b[1],w))<r+1.4)return true
   }
   return false
 }
 // When a side ramp touches a through lane at the same grade, open the guardrail.
 function joining(m,side){
   const test=d=>{
     const x=m.x+side*m.w*m.si+d*m.co,z=m.z-side*m.w*m.co+d*m.si;
     const a=cells.get(tile(floor(x/8),floor(z/8)));if(!a)return false;
     for(const b of a){
       if(b.r===m.r||b.r.kind==='gore'||b.r.kind==='foot'||abs(b.h-m.h)>.88)continue;
       const px=x-b.x,pz=z-b.z;
       if(abs(px*b.co+pz*b.si)<b.hw+1.24&&abs(px*b.si-pz*b.co)<b.w+.85)return true
     }
     return false
   };
   return test(0)||test(m.hw)||test(-m.hw)
 }

 function buildWays(){
   const asphalt=0xbac3cd,panel=0xb9bec0,warm=0xffb21f;
   for(const r of routes){
    const major=r.kind==='G5',walk=r.kind==='foot',supports=[],n=r.parts.length;
    if(r.kind==='gore'){
       // A painted triangular island covers the void at the fork. It falls if its neighbours disappear.
       const m=r.parts[0],{x,z,h,w,l}=m,o=anchor(null,'span',x,h-.34,z,l,.68,2*w,0x969ea8);
       o.deck=true;o.top=h;m.obj=o;track.push(o);
       o.supports=links.filter(a=>a!==m&&a.obj&&hypot(a.x-x,a.z-z)<6.84).map(a=>a.obj);
       form(o,x,h-.43,z,l,.52,2*w,panel,48);form(o,x,h-.09,z,l,.18,2*w,asphalt,1);
       for(let j=0;j<5;j++)for(let side of [-1,1]){
          const d=3.46-.684*j,depth=.28+.084*d;
          form(o,MX(489.6+side*d*.5),deck+.058,MZ(185.71+.819*j-depth*.5),.8*hypot(d,depth)+.045,.029,.174,0xfff0c3,0,side*Math.atan(depth/d))
       }
       continue
    }
    if(!walk)flyovers.push(r.line);
    let last=-9,nextSign=major?69:34,nextLight=major?15:8;
    for(let j=0;j<n;j++){
      const m=r.parts[j],{co,si,pitch,yaw,s,x,z,h,l,w,hw,extra}=m,slope=m.slope;
      const thick=walk?.242:major?.914:.684,spread=abs(slope)*(hw+extra);
      const o=anchor(null,'span',x,h-.5*thick,z,2*m.dx,thick+2*spread,2*m.dz,walk?0xab774e:0x969ea8);
      // A rotated span has a larger axis-aligned probe than its visible surface. Use the low projected corner here so a bus on an uphill bend will not collide with its own road.
      o.deck=true;o.top=h-abs(slope)*(m.dx*abs(co)+m.dz*abs(si));m.obj=o;track.push(o);
      const run=l+2*extra,span=run/cos(pitch);
      const beam=(u,v,y,width,H,D,c,t=0,lean=false)=>{
        form(o,x+co*u+si*v,h+y+slope*u,z+si*u-co*v,width,H,D,c,t,yaw,0,lean?pitch:0)
      };
      const along=(v,y,H,D,c,t=0,L=span)=>beam(0,v,y,L,H,D,c,t,true);
      if(walk){
        along(0,-.15,.22,2*w,0x735039,51);
        for(let a of [-1,0,1])beam(l*a/3,0,-.044,l/(3*cos(pitch))-.021,.088,2*w,a===0?0xb48559:0xc18b56,51,true);
        for(let side of [-1,1]){
          if(j){
            beam(-hw,(w-.099)*side,.44,.106,.9,.106,0x593e35,4);
            beam(-hw,(w-.099)*side,.918,.16,.101,.16,0xffd484,7);
            beam(-hw,(w-.237)*side,-h*.5,.196,h+.04,.192,0x654531,51)
          }
          along((w-.099)*side,.82,.108,.145,0x9c502a,51);
          along((w-.099)*side,.374,.053,.091,0x88633b,4)
        }
        continue
      }
      // Each span, paint, lamp and cantilever share a damage anchor.
      along(0,-thick*.59,thick*.82,2*w-.034,panel,48);
      along(0,-.091,.18,2*w,asphalt,1);
      if(major)along(0,.024,.054,.242,warm,4);
      else along(0,.016,.022,.099,0xffe2a1,0,span*.48);
      const gap=m.h<.42;
      for(let side of [-1,1]){
        const open=joining(m,side);
        if(major)along(side*2.62,.017,.026,.134,0xf6f5df,0,span*.47);
        if(!open)along(side*(w-.537),.017,.026,.124,0xfeffea);
        if(!gap&&!open){
          along(side*(w-.171),.253,.56,.353,(j%9===0&&m.h>1.35)?0xeeb44c:0xdbdbd1,48);
          along(side*(w-.157),.619,.143,.151,major?0x288b83:0x1f7778,4);
          if(h>2.5&&j%4===1)beam(-hw*.76,side*(w-.362),.342,.49,.141,.043,warm,7);
        }
        if(h>1.26)along(side*(w*.65),-thick-.046,.26,major?.7:.48,0x53626b,48)
      }
      if(s>=nextLight&&h>1.21&&r.kind!=='return'){
        const a=j%2?1:-1;
        if(!joining(m,a)&&!(m.x>MX(430)&&m.x<MX(525)&&m.z>MZ(163)&&m.z<MZ(212))){
          beam(0,a*(w-.174),2.68,.123,5.26,.13,0x385265,4);
          beam(0,a*(w-1),5.27,.144,.156,1.81,0x3c5c69,4);
          beam(0,a*(w-1.71),5.145,.403,.162,.658,0xffe8a1,7);
        }
        nextLight+=major?25:18
      }
      if(s>=nextSign&&(major||r.kind==='SKP'||r.kind==='west')&&(m.x<MX(395)||m.x>MX(541)||m.z<MZ(143)||m.z>MZ(218))){
        const W=major?5.89:4.29;
        for(let a of [-1,1]){
          beam(0,a*(w-.205),2.675,.174,5.39,.174,0x465967,5);
          form(o,x+a*co*.117,h+4.743,z+a*si*.117,W,1.48,.074,0xffffff,110,yaw+a*HPI)
        }
        beam(0,0,5.38,.213,.234,w*2+.21,0x536975,5);
        beam(0,0,4.751,.17,1.596,W+.123,0xe6eee6,4);
        nextSign+=major?111:171
      }
    }
    // Piers are placed from the same path as the deck. Keep crossings open on both levels.
    if(walk)continue;
    for(let j=1;j<n-1;j++){
      const m=r.parts[j],{s,co,si,w,h,yaw}=m;
      if(h<2.18||s-last<(major?14.3:10.38)||s>r.L-3.3)continue;
      let foot=null;
      for(let off of [0,w*.453,-w*.453]){
        const x=m.x+off*si,z=m.z-off*co;
        if(x<west+1||x>east-1||abs(x-avenueX(z))<11.3||isRiver(x,z)||ranStep(x,z)||ranStep(x+.65,z+.78)||ranStep(x-.65,z-.78))continue;
        let blocked=false;
        for(const a of links){
          if(a.r===r||a.h>h+.68)continue;
          const dx=x-a.x,dz=z-a.z;
          if(abs(dx)>a.dx+1.48||abs(dz)>a.dz+1.48)continue;
          if(abs(dx*a.co+dz*a.si)<=a.hw+1.62&&abs(dx*a.si-dz*a.co)<=a.w+1.69){blocked=true;break}
        }
        if(!blocked){foot={x,z,off};break}
      }
      if(!foot)continue;
      const {x,z,off}=foot,H=h-(major?1.05:.89),d=major?1.78:1.14;
      const p=piece(null,'girder',x,H*.5,z,1.12,H,d,0xaeb6ba,48,0,yaw);
      form(p,x,.331,z,1.66,.691,d+.72,0x778991,48,yaw);
      form(p,x,H-.385,z,1.56,.772,d+.94,0x84949a,48,yaw);
      form(p,m.x,H-.06,m.z,1.48,.51,w*1.67,0x9baaad,48,yaw);
      for(let a of [-1,1])form(p,x+a*si*d*.5,H*.49,z-a*co*d*.5,.799,H*.68,.042,0x91a5af,4,yaw);
      if(H>3.58){
        form(p,x,1.063,z,1.158,.683,d+.061,0x287574,4,yaw);
        form(p,x,1.453,z,1.165,.116,d+.064,0xf2c35a,7,yaw)
      }
      supports.push({s,p});last=s
    }
    for(const m of r.parts){
      const span=m.obj,near=supports.filter(a=>abs(a.s-m.s)<(major?18.7:13.42)).map(a=>a.p);
      span.supports=m.h<1.9||!near.length?null:near
    }
   }
 }

 // The two irregular shorelines generate both the water mask and its visible wave mesh.
 const park=[[219,173],[245,177.6],[290,179],[345,177.3],[396,174],[445,172],[494,171],[555,165],[568,185],[568,228],[535,258],[519,272.3],[396,274],[314,276],[259,275],[217,273],[219,173]];
 const ponds=[
   [[244.2,199,0],[251.8,198.1,2.26],[267.5,200.4,3.28],[276.2,200.3,2.07],[289.3,201.9,5.15],[300.1,201.4,7.26],[312.5,199.3,4.54],[321.3,199.2,2.72],[334,199,2.9],[343.1,199.8,2.74],[351.7,199.6,2.26],[363.8,198.3,0]],
   [[485.9,255.4,0],[491.3,253.7,4.58],[499.8,250,8.58],[509.4,245.4,8.78],[516.3,242.4,7.36],[524.2,238.1,3.82],[528.7,235.1,.01]]
 ];
 const trails=[
   [3.46,[[222,202],[249,202],[265,207.4],[276,212.6],[294,213.4],[314,207.3],[329,208.1],[347,207.4],[360,207],[380,201],[390,200.2],[409,200.7],[429,205.4],[446,213.8],[462,218.2],[479,218.2],[491.2,211],[502,201.1],[517,196.5],[531,196.7],[551,201],[574,199]]],
   [2.7,[[227,209],[244,207],[263,216],[278,220],[301,219],[317,216],[337,216],[354,215.4],[370,209],[382,206],[394,205],[414,207],[432,212],[445,217],[460,221],[479,223],[496,212],[508.8,201.8],[527,200.5],[538,205],[537,220],[530,229],[529,234.8],[534.7,239.6],[550,237.7],[566,234.8]]],
   [2.19,[[229,268],[246,264],[258,262],[271,261],[295,262],[309,265],[328,269],[342,271],[359,267],[370,272],[387,281]]],
   [2.17,[[398,281],[418,268],[437,267],[451,268],[474,264],[489,261],[504,258],[521,249.7],[533,242],[551,238]]],
   [1.98,[[227,190],[243,190],[259,192],[278,192.5],[289,191.1],[308,191],[326,192],[342.4,192.4],[355,191],[369,193],[382,189]]],
   [1.81,[[253,275],[253,264],[258,246],[257,225],[263,216],[276,212.6],[283,211.4],[287,211],[289,191]]],
   [1.79,[[339,192],[342.4,192.4],[345.6,206.6],[351,214],[357,222],[364,230],[367,237],[364,247],[363,260],[373,274]]],
   [1.65,[[299,213.1],[299,216],[296,225],[295,235],[299,242],[304,253],[303,262],[302,272]]],
   [1.89,[[226,236],[237,236],[243,227],[258,229],[272,232],[292,232],[307,236],[320,236],[331,234],[339,225],[352,229],[364,230],[382,229],[403,230],[423,235],[439,240],[452,241],[466,237],[481,237],[492,236],[507,232],[514,225],[527,222],[542,221],[551,215]]],
   [1.67,[[310,219],[319,225],[329,227],[334,235],[341,241],[344,249],[353,256],[365,260],[380,264],[398,264],[417,261],[434,252],[439,241],[437,232],[449,224],[459,221],[463,216]]],
   [1.4,[[327,269],[334,252],[330,244],[319,236],[314,229],[324,221],[344,212],[355,203],[370,198],[383,196]]],
   [1.32,[[338,227],[345,222],[350,226],[348,231],[340,237],[341,241],[348,243],[355,248],[354,255],[346,255],[338,250],[334,248],[329,238],[330,234]]],
   [1.7,[[245,212],[243,227],[242,236],[250,248],[246,264],[248,271]]],
   [1.53,[[360,207],[369,218],[375,229],[376,249],[372,256],[364,266],[352,276]]],
   [1.84,[[404,220],[420,216],[436,213],[446,215],[453,225],[458,235],[459,244],[455,258],[464,266]]],
   [1.61,[[408,197],[410,207],[418,219],[415,227],[413,239],[417,250],[416,270]]],
   [1.31,[[405,250],[419,248],[430,246],[440,251],[449,257],[449,267],[443,275]]],
   [1.25,[[445,216],[439,220],[432,225],[431,234],[437,238],[449,236],[462,239],[470,245],[474,260],[484,271]]],
   [1.18,[[441,240],[445,233],[454,232],[458,228],[453,222],[443,230],[442,235],[447,241],[455,245],[456,252],[453,255],[443,255],[438,251],[443,246],[449,247],[452,245],[454,239]]],
   [1.97,[[471,222],[474,231],[479,237],[482,246],[484,254],[488,261],[496,270]]],
   [1.42,[[474,235],[486,236],[500,234],[514,228],[526,227],[530,229],[537,240]]],
   [1.49,[[493,212],[496,200],[505,193],[523,188],[536,184],[544,186],[549,197],[553,204],[551,215],[558,220],[566,225]]],
   [1.42,[[535,185],[526,201],[538,205],[545,216],[545,228],[537,232],[530,231]]],
   [1.62,[[422,205],[433,201],[441,199],[445,202],[443,207],[436,207],[433,201]]],
   [3.66,[[380,277],[376.6,265.3],[374.1,257],[375.9,249]]],
   [3.66,[[411.1,274.5],[413.8,264.3],[416.6,257.6],[417,250]]]
 ].map(([w,p])=>[w,spline(p,1.64)]);
 const roads=[
   spline([[96,146],[119,150.3],[139,149],[158,144],[183,143]],2.7),
   spline([[739,128],[750,126.8],[757,135],[756,158],[751,190],[750,229],[752,261]],2.7)
 ];
 function shores(list){
   const sampleT=(x,t)=>{const n=clamp(t,0,.999999)*(x.length-1),i=floor(n),a=x[max(i-1,0)],b=x[i],c=x[i+1],d=x[min(i+2,x.length-1)],q=n-i,r=q*q,l=q*r;
     return b.map((v,j)=>.5*(2*v+(c[j]-a[j])*q+(2*a[j]-5*v+4*c[j]-d[j])*r+(3*v-a[j]-3*c[j]+d[j])*l))
   };
   const p=Array.from({length:53},(_,j)=>sampleT(list,j/52));
   let A=[],B=[];
   for(let j=0;j<p.length;j++){
     let a=p[max(j-1,0)],b=p[min(j+1,p.length-1)],dx=b[0]-a[0],dz=b[1]-a[1],l=max(.001,hypot(dx,dz)),[u,v,w]=p[j];
     const gap=w/l;
     A.push([u-dz*gap,v+dx*gap]);B.push([u+dz*gap,v-dx*gap])
   }
   return {A,B,p:A.concat(B.slice().reverse())}
 }
 const shore=ponds.map(shores);
 function lakeSurface(){
   if(readyWater)return;
   readyWater=true;
   const n=7,m=53,a=waterGrid(n,m,shore.length);riverSheets.push(a);
   shore.forEach(({A,B},q)=>{
      for(let j=0;j<m;j++)for(let i=0;i<n;i++){
        let k=n*(m*q+j)+i,f=i/(n-1);
        a.pos.setXYZ(k,MX(mix(A[j][0],B[j][0],f)),canal.h+.027*sin(.31*j+.54*i),MZ(mix(A[j][1],B[j][1],f)));
        a.aux.setXYZ(k,1.88,i===0||i===n-1?.647:.02,10.035)
      }
   });
   a.pos.needsUpdate=a.aux.needsUpdate=true
 }
 const soccer=[495.4,220.74,-.449],tennis=[[244.7,243.8,.03],[244.1,257.7,.03]];
 const plazas=[[362,218,6.49],[317,229.2,6.14],[415,227,4.76],[444.8,245.3,5.32],[442.5,204.4,5.61],[526.91,234.2,4.79],[473.7,195.8,2.4],[277,219.8,2.32],[380.4,200.81,2.74],[409.9,201.11,2.69]];

 function texture(g,map,mask,path,rect,oval){
   plan();
   const rand=rng(21221),ink=(p,w,c,fill=false)=>path(g,p,w,c,[],fill);
   const line=(p,w,c)=>ink(p,w,c),fill=(p,c)=>ink(p,.12,c,true);
   function ring(u,v,r,w,c){
     g.beginPath();g.arc(u,v,r,0,TAU);g.strokeStyle=c;g.lineWidth=w;g.stroke()
   }
   function crop(ctx){
     ctx.save();ctx.beginPath();
     for(const [u,v] of park)ctx.lineTo(u,v);
     ctx.closePath();ctx.clip()
   }
   crop(g);crop(map);
   rect(g,214,151,360,134,'#749e56');rect(map,214,151,360,134,'#285849');
   // Layers of meadow, wooded groves, a central field and the old creek.
   for(let [u,v,w,h,col] of [
     [268,192,50,14,'#4c7f51'],[241,218,27,14,'#688348'],[300,206,52,12,'#557d45'],[352,236,24,21,'#698953'],
     [350,258,29,15,'#88ab44'],[281,243,24,25,'#93b456'],[278,246,22,16,'#abc65c'],[380,233,14,39,'#9fbc52'],
     [426,205,28,21,'#487747'],[464,203,21,14,'#517941'],[413,245,11,23,'#95b957'],[442,244,18,25,'#678f47'],
     [473,247,17,24,'#aac05e'],[525,186,45,24,'#40735a'],[551,204,26,29,'#63894a'],[512,237,28,16,'#4f764d']
   ]){
     oval(g,u,v,w,h,col);oval(map,u,v,w,h,v>230?'#35614b':'#214f46')
   }
   for(let j=0;j<1520;j++){
     const u=rand(221,568),v=rand(169,274),t=rand(.25,2.95);
     rect(g,u,v,t*1.61,t*.84,['#e4dd6b24','#5a803d33','#aed36a24','#37663c1f'][j%4])
   }
   for(let [u,v,w,h,a] of [[344,238,7.3,19,.51],[437.7,206.4,11.2,5.8,.23],[474,195.6,6.3,2.94,0]]){
     g.save();g.translate(u,v);g.rotate(a);
     for(let j=0;j<18;j++){
       const t=-h+j*h/8.5,H=sqrt(max(.01,1-t*t/h/h))*w;
       line([[-H,t+.226],[1.39*sin(.8*t),t-.33],[H,t+.51]],h*.114,['#ffe4a2','#df716b','#e89069','#a94f71','#eba457','#eda1ac'][floor(j/2)%6])
     }
     g.restore()
   }
   for(const [w,p] of trails){
     line(p,w+.67,'#51704c');line(p,w+.33,w>=2.6?'#f7eac4':'#bba982');
     line(p,w,w>=2.6?'#b45e4e':w>1.8?'#c5ae83':'#dbceaa');
     if(w>=2.6)path(g,p,.194,'#ffe5a2',[1.54,1.73]);
     if(w>1.46)path(map,p,max(1,w*.73),w>2.6?'#ab9061':'#638167')
   }
   for(const {p} of shore){
     ink(p,4.28,'#4f754a',true);ink(p,2.6,'#e2d39a',true);
     ink(p,1.03,'#c9ac73',true);fill(p,'#397b8d');
     path(map,p,.78,'#1e7286',[],true);path(mask,p,.085,'#ff0000',[],true)
   }
   for(const [u,v,r] of plazas){
     oval(g,u,v,r+.68,r+.68,'#557647');oval(g,u,v,r+.29,r+.29,'#e7d4b2');
     oval(g,u,v,r,r,'#bfa780');ring(u,v,r*.73,.31,'#e6d4ae');
     ring(u,v,r*.48,.21,'#e6d4ae');
     for(let i=0;i<12;i++){
       const c=cos(i*PI/6),s=sin(i*PI/6);
       line([[u+r*.37*c,v+r*.37*s],[u+r*.99*c,v+r*.99*s]],.097,'#ebdfc4')
     }
     oval(map,u,v,r,r,'#948760')
   }
   // Children's zones use interlocking EPDM rubber colours and small painted suns.
   for(let [x,y,r] of [plazas[1],plazas[2],plazas[3]]){
     oval(g,x,y,r-.3,r-.3,'#427e9a');
     for(let [u,v,R,c] of [[-.32,-.3,.52,'#f8ce60'],[.48,.22,.37,'#e27655'],[-.22,.46,.31,'#52bbad']]){
       oval(g,x+u*r,y+v*r,R*r,R*r,c);ring(x+u*r,y+v*r,R*r*.8,.155,'#ffedbf')
     }
   }
   for(let [u,v,a] of [soccer,...tennis]){
     const game=u>400,white='#f7f7df';
     const x=game?12.9:6.24,y=game?7.64:4.12;
     for(let ctx of [g,map]){
       ctx.save();ctx.translate(u,v);ctx.rotate(a);
       rect(ctx,-x-1.36,-y-1.36,2*x+2.72,2*y+2.72,game?'#3d7c47':'#3a7b74');
       rect(ctx,-x,-y,x*2,y*2,game?'#549e50':'#466db1')
     }
     if(game){
       for(let t=-6;t<6;t+=2)rect(g,t*x/6,-y,x/6,y*2,'#62a75e');
       rect(g,-x-1.15,-y-1.19,2.33,.302,'#e3c884');
       ring(0,0,2.57,.188,white);oval(g,0,0,.179,.179,white);
       for(let s of [-1,1]){
         line([[x*s,-4.54],[(x-3.64)*s,-4.54],[(x-3.64)*s,4.54],[x*s,4.54]],.181,white);
         line([[x*s,-2.81],[(x-1.72)*s,-2.81],[(x-1.72)*s,2.81],[x*s,2.81]],.171,white);
         oval(g,(x-2.88)*s,0,.175,.175,white)
       }
     }else{
       for(let s of [-1,1]){
         line([[-x,s*3.19],[x,s*3.19]],.12,white);line([[s*3,-3.19],[s*3,3.19]],.12,white)
       }
       line([[-3,0],[3,0]],.12,white)
     }
     line([[-x,-y],[x,-y],[x,y],[-x,y],[-x,-y]],.19,white);line([[0,-y],[0,y]],.164,white);
     g.restore();map.restore()
   }
   g.restore();map.restore();
   // Short service streets from the outer ground-level ends back into the local network.
   for(const p of roads){
     line(p,10.81,'#bec0b7');line(p,8.66,'#535e65');
     path(g,p,.21,'#fae3a2',[2.24,2.76]);path(map,p,8.75,'#576e78');path(mask,p,9.2,'#00ff00')
   }
 }
 function radar(g,path){
   plan();
   g.save();
   for(const r of [...routes].sort((a,b)=>+(a.kind==='SKP')-+(b.kind==='SKP'))){
      if(r.kind==='gore')continue;
      const w=r.width/.8,foot=r.kind==='foot',draw=(d,c)=>path(g,r.line,d,c);
      draw(w+1.07,'#293339');draw(w-.15,foot?'#d6cda4':r.kind==='SKP'?'#c39a51':'#a58456');
      if(!foot)path(g,r.line,.61,'#fce3a2',[2.45,1.96])
   }
   for(const [u,v] of [[362,218],[443,204],[495,220]]){
     g.fillStyle='#f8c967';g.beginPath();g.arc(u,v,1.84,0,TAU);g.fill()
   }
   g.restore()
 }

 // All props use the same breakable anchors as the streets. Local X is right, local Z faces the visitor.
 function local(u,v,angle=0){
   const x=MX(u),z=MZ(v),co=cos(angle),si=sin(angle);
   function at(a,b){return [x+co*a+si*b,z-si*a+co*b]}
   function body(type,a,y,b,W,H,D,c,solid=true){
     const [xx,zz]=at(a,b);
     return anchor(null,type,xx,y,zz,abs(co)*W+abs(si)*D,H,abs(si)*W+abs(co)*D,c,0,solid)
   }
   function draw(o,a,y,b,W,H,D,c,t=0,p=0,r=0,B=stat,yaw=0){
     const [xx,zz]=at(a,b);
     return form(o,xx,y,zz,W,H,D,c,t,angle+yaw,p,r,1,1,1,B)
   }
   return {at,body,draw}
 }
 function panda(){
   const {body,draw:f}=local(362,218,.173),white=0xfff6dd,black=0x162535,jade=0x23756b;
   const p=body('bench',0,.245,0,5.18,.49,4.81,jade);
   f(p,0,.125,0,5.89,.25,5.19,0xb5ab92,48,0,0,pillars);
   f(p,0,.33,0,5.47,.187,4.98,0x325a52,4,0,0,pillars);
   f(p,0,.477,0,5.3,.12,4.74,0xebb047,5,0,0,pillars);
   f(p,0,.692,2.3,3.1,.83,.133,0x344e4f,4);
   f(p,0,.703,2.394,2.96,.73,.053,0xffffff,111);
   const o=body('tree',0,2.04,-.22,2.88,3.02,2.34,white);
   const b=(...a)=>f(o,...a);
   b(0,1.62,-.18,2.38,1.86,2.11,white);
   b(0,2.314,-.23,2.66,.811,2.27,black);
   b(0,1.72,.71,1.72,1.571,.68,0xfffcf2,0,.185);
   b(0,2.71,.09,2.37,.246,2.18,jade);
   b(.964,2.189,1.165,.469,1.01,.226,0x23a688,0,-.092,.133);
   b(0,2.613,1.174,2.319,.213,.205,0x209e81,4);
   b(.977,1.824,1.208,.56,.166,.224,0xffc040,4,0,.133);
   for(let s of [-1,1]){
      b(s*.994,1.013,.86,.908,.83,1.66,black,0,-.137,0,stat,s*.292);
      b(s*1.143,1.013,1.69,.53,.459,.093,0x506170,4,0,0,stat,s*.292)
   }
   b(1.38,2.119,.266,.736,1.46,1.02,black,0,.4,.39);
   b(-1.61,2.685,.432,.74,1.78,1.02,black,0,-.259,.513);
   b(-2.058,3.564,.276,.812,.83,.899,black,0,-.092,.172);
   b(-2.123,3.49,.742,.453,.482,.09,0xf49a85,0,-.13,.23);
   for(let i=-1;i<=1;i++)b(-2.104+i*.237,3.851-.048*abs(i),.738,.151,.142,.081,0xf4b29d);
   const q=body('tree',0,3.869,-.03,3.39,2.53,2.46,white);
   const head=(...a)=>f(q,...a);
   head(0,3.816,-.043,3.28,2.23,2.52,white);
   head(0,4.829,-.04,2.62,.446,2.26,white);
   head(0,3.57,1.201,1.134,.696,.468,0xfffdf1);
   head(0,3.698,1.477,.391,.219,.098,black);
   head(0,3.458,1.489,.171,.114,.071,black);
   for(let s of [-1,1]){
     head(1.479*s,5.233,.18,1.078,1.078,1.15,black,0,.135,-s*.241);
     head(1.46*s,5.256,.794,.597,.534,.094,0x415460,0,.09,-s*.241);
     head(.853*s,3.977,1.217,.855,.922,.215,black,0,0,s*.254);
     head(.74*s,4.028,1.339,.244,.253,.09,0xfffcf5);
     head(.717*s,4.009,1.4,.144,.151,.043,0x354653);
     head(1.133*s,3.379,1.247,.47,.134,.116,0xf9a88d);
     head(.188*s,3.481,1.486,.259,.066,.058,0x322626,0,0,.26*s)
   }
   for(let j=0;j<8;j++){
     const a=-.92+1.84*j/7,X=sin(a)*3.7,Z=-cos(a)*3.49,h=2.7+1.67*sin(j*1.91)**2;
     const arm=body('tree',X,h*.5,Z,.157,h,.157,0x527540);
     f(arm,X,h*.5,Z,.136,h,.139,0x527940,4);
     for(let i=1;i<=3;i++){
       const s=i%2?-1:1;
       f(arm,X,h*.235*i,Z,.153,.079,.16,0x91b64c);
       f(arm,X+.374*s,h*.226*(1+i),Z,.992,.214,.471,i===2?0x699836:0x9fbf39,52,-.247,.523*s)
     }
   }
 }
 function sculpture(){
    const {body,draw:f}=local(441.6,204.9,-.268),sides=[0xc2385e,0xed5c53,0xf79143,0xffc664,0xffda7e];
    const arch=(s,u)=>[s*(3.86*cos(u)+.079),.529+4.13*sin(u),s*1.08+.474*cos(1.5*u)];
    for(const s of [-1,1]){
     const p=body('trim',0,3.83,s*1.12,7.8,1.06,1.16,0xf9663d);
     for(let d of [-1,1]){
       const x=d*3.94,z=s*1.08+(d===s?.47:0);
       const base=body('pole',x,1.39,z,1.15,2.68,1.13,0xce4b48);
       f(base,x,.149,z,1.46,.29,1.37,0xbead9d,48);
       f(base,x,.376,z,1.09,.31,1.11,0x823c36,4)
     }
     for(let i=0;i<20;i++){
       const u=i*PI/20,v=u+PI/20,[x,y,z]=arch(s,u),[X,Y,Z]=arch(s,v);
       const turn=atan2(Y-y,X-x),L=hypot(X-x,Y-y),th=.241+.22*sin(v*2.04)**2;
       f(p,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,L+.076,th,.787,sides[floor(i/4)],4,.06,turn);
       f(p,(x+X)*.5,(y+Y)*.5-.084,(z+Z)*.5+.417,L+.028,.091,.046,0xffe5ad,7,.061,turn);
       if(i%2===1){
          const b=arch(-s,PI-v);
          if(s>0)f(p,X,Y,Z*.5+b[2]*.5,.151,.154,abs(Z-b[2])+.12,0xd38b61,4)
       }
     }
    }
 }
 function parkGate(u,v,a){
    const {body,draw:f}=local(u,v,a),red=0x965338,gold=0xe9ac4d;
    for(let s of [-1,1]){
      const p=body('pole',s*3.22,1.94,0,.437,3.89,.595,red);
      f(p,3.22*s,1.919,0,.43,3.84,.562,red,51);
      f(p,3.22*s,.236,0,.812,.475,.87,0xc4b79e,48);
      for(let d of [-1,1])f(p,3.22*s,3.257,d*.278,1.42,.277,.231,gold,5);
      f(p,3.22*s,2.981,0,1.04,.261,.631,0x9a6840,51);
      f(p,3.22*s,3.683,0,1.53,.258,.61,0x3a7466,4);
      const lantern=body('trim',3.929*s,2.68,0,.531,.671,.567,0xf24829);
      f(lantern,3.929*s,3.16,0,.054,.69,.063,0x5e3a26);
      f(lantern,3.929*s,2.686,0,.495,.623,.506,0xe83c29,7,0,0,pillars);
      for(const dy of [-.285,.285])f(lantern,3.929*s,2.686+dy,0,.497,.074,.514,gold,5);
      f(lantern,3.929*s,2.19,0,.118,.289,.142,gold,4)
    }
    const g=body('trim',0,3.998,0,9.54,1.88,1.72,0x214c4a);
    f(g,0,3.679,0,8.94,.253,.436,red,51);
    for(let j=0;j<4;j++)f(g,0,4.14+j*.174,0,9.49-j*.401,.183,1.924-j*.475,j%2===0?0x275754:0x35706d,5);
    for(let s of [-1,1]){
       f(g,4.358*s,4.374,0,1.23,.165,1.886,0x305f5e,4,0,s*.243);
       f(g,0,3.583,.341*s,4.84,1.11,.096,0xffffff,111,0,0,stat,s<0?PI:0)
    }
    f(g,0,3.619,0,4.96,1.23,.563,0xf8be57,4)
 }

 function games(){
   const [u,v,a]=soccer,{body,draw:f}=local(u,v,-a);
   for(let s of [-1,1]){
     const x=s*10.32,paint=0xfeffea;
     for(let k of [-1,1]){
       let post=body('pole',x,.946,k*2.01,.167,1.925,.161,paint);
       f(post,x,.955,k*2.01,.164,1.91,.165,paint,4);
       f(post,x+.582*s,.875,k*2.01,.096,2.23,.091,paint,4,0,s*.585)
     }
     const net=body('trim',x+s*1.15,.88,0,.133,1.835,4.02,0x426769);
     f(net,x,1.879,0,.163,.162,4.161,paint,4);
     f(net,x+s*1.15,.049,0,.141,.098,4.12,paint);
     for(let i=-6;i<=6;i++)f(net,x+.587*s,.976,.309*i,.028,2.221,.029,0xc4e2df,0,0,s*.554);
     for(let i=1;i<6;i++)f(net,x+1.167*s*(1-i/6),1.86*i/6,0,.032,.026,4.06,0xc4e2df);
     for(let k of [-1,1]){
       const y=4.09,Z=7.48*k,X=s*11.13;
       const mast=body('pole',X,y,Z,.131,2*y,.13,0x273c4b);
       f(mast,X,y,Z,.135,2*y,.135,0x344959,4);
       f(mast,X,.34,Z,.491,.68,.498,0x7a8181,48);
       f(mast,X,2*y,Z,1.43,.92,.177,0x1e3a48,4,-.35*k);
       for(let j of [-.45,0,.45])for(let n of [-1,1])f(mast,X+j,2*y+n*.208,Z-.13*k,.336,.308,.105,0xffe6ad,7,-.35*k);
       const flag=body('cone',X*.919,.59,k*6.221,.07,1.19,.072,0xe8622d,false);
       f(flag,X*.919,.59,k*6.221,.055,1.18,.051,0xffe2bf);
       f(flag,X*.919+.231,1.031,k*6.221,.451,.297,.059,0xfc652b,7)
     }
     const score=body('bench',s*3.99,.46,-7.74,6.29,.97,1.692,0x81a5bb);
     for(let q=0;q<2;q++){
      f(score,s*3.99,.197+q*.194,-7.36-.782*q,6.24,.407+q*.397,.792,0x9caeb2,48);
      for(let j=-3;j<=3;j++){
        let X=s*3.99+j*.857,H=.511+q*.459,Z=-7.355-.782*q;
        f(score,X,H,Z,.766,.12,.465,q%2?0xffb647:0x1869a2,4);
        f(score,X,H+.212,Z-.218,.766,.428,.116,q%2?0xf58534:0x276ca1,4,.109)
      }
     }
   }
   const ball=body('bench',.04,.208,0,.382,.413,.394,0xf8faf7,false);
   f(ball,.04,.202,0,.399,.396,.399,0xfffded,0,.27,.19,greens);
   for(let j=0;j<5;j++)f(ball,.04+.158*cos(j*TAU/5),.21+.058*(j%2),.158*sin(j*TAU/5),.103,.134,.115,0x21404c,0,.13,.12);
   for(let [x,z,t] of tennis){
      const {body:b,draw:d}=local(x,z,-t);
      for(let s of [-1,1]){
        const o=b('pole',0,.525,s*3.565,.092,1.06,.091,0x315163);
        d(o,0,.519,s*3.565,.09,1.039,.091,0x324756,4)
      }
      const q=b('bench',0,.53,0,.079,.93,7.11,0x315464);
      for(let i=0;i<5;i++)d(q,0,.221+.176*i,0,.041,.039,7.14,i===4?0xf4eee4:0x436975);
      for(let i=-9;i<=9;i++)d(q,0,.559,.363*i,.035,.822,.038,0x29485a);
      d(q,3.66,.135,-2.22,.22,.22,.22,0xe1fe43,0,0,0,greens)
   }
 }
 function playground(u,v,a,small=false){
   const {body,draw:f}=local(u,v,a),teal=0x328589,red=0xe45f3b,sun=0xffbc41;
   for(const t of (small?[0]:[-1,1])){
      const X=t*1.716,k=body('bench',X,1.06,-.464,1.86,2.16,1.81,teal);
      for(let i of [-1,1])for(let j of [-1,1]){
         f(k,X+i*.731,1.433,-.464+j*.736,.148,2.874,.157,i===1?teal:0x43a8a9,4);
         f(k,X+i*.731,.147,-.464+j*.736,.246,.297,.259,0x34475f)
      }
      f(k,X,1.385,-.464,1.732,.147,1.842,0xc47b3a,51);
      for(let j=0;j<4;j++)f(k,X,2.84+j*.193,-.464,2.26-.535*j,.234,2.21-.511*j,t<0?sun:red,4);
      f(k,X,3.653,-.464,.163,.638,.153,0xfdebd9);
      f(k,X+.31,3.82,-.464,.588,.303,.104,t<0?red:sun,7);
      const slide=body('bench',X,.66,1.69,1.22,1.29,2.71,sun);
      f(slide,X,.752,1.48,1.11,.179,2.769,t>0?0x4ba2c8:sun,4,.49);
      for(let i of [-1,1])f(slide,X+i*.527,.872,1.48,.149,.39,2.911,t>0?teal:0xe8882e,4,.492);
      f(slide,X,.13,3,.99,.153,.783,t>0?0x4ba2c8:sun,4,.04);
      for(let j=0;j<5;j++)f(k,X,.157+j*.271,-2.055+.16*j,1.117,.203,.229,0xb5805c,51)
   }
   if(!small){
      const p=body('trim',0,1.386,-.452,1.91,.21,1.15,0xb68458);
      for(let k=-2;k<=2;k++)f(p,k*.349,1.34+.04*abs(k),-.452,.331,.141,1.14,0xac7844,51);
      for(let j of [-1,1])f(p,0,1.97,-.46+j*.548,1.971,.079,.083,teal,4)
   }
 }
 function kite(u,v,j){
   const {body,draw:f}=local(u,v,.077*j),p=body('trim',0,1.15,0,.123,2.271,.116,0x92583b);
   f(p,0,1.15,0,.091,2.32,.097,0x8b5f42,51);
   f(p,0,1.91,0,.128,.139,.38,0xfde2a1);
   for(let k=0;k<4;k++){
     let t=k*HPI+.41*j;
     f(p,cos(t)*.312,1.939+sin(t)*.312,.16,.603,.243,.119,[0xe95d41,0xf9b741,0x51bfa9,0x4c77b5][k],4,.169,t+.32)
   }
 }
 function grove(){
   const rand=rng(3179);
   const lanes=trails.map(([w,p])=>[w,p,p.reduce((a,[u,v])=>[min(a[0],u),min(a[1],v),max(a[2],u),max(a[3],v)],[9e9,9e9,-9e9,-9e9])]);
   function ok(u,v){
     if(v>267||u<225||u>560||v<176||abs(u-avenue(v))<14||v>260&&u>460&&u<506)return false;
     if((u-280)**2+(v-245)**2<222||(u-474)**2+(v-247)**2<61)return false;
     if(u>236&&u<254&&v>237&&v<264||u>478&&u<514&&v>205&&v<236)return false;
     if((u-364)**2+(v-230)**2<33||u>352&&u<372&&v>209&&v<229)return false;
     for(let [a,b,r] of plazas)if((u-a)**2+(v-b)**2<(r+2.56)**2)return false;
     const x=MX(u),z=MZ(v);
     if(ranStep(x,z)||ranStep(x-1.38,z-.42)||ranStep(x+1.38,z+.42)||ranStep(x,z+1.44)||ranStep(x,z-1.44)||top(x,z)>0||obAt(x,.17,z,1.22,3.5))return false;
     for(let [w,p,b] of lanes){
        if(u<b[0]-3||v<b[1]-3||u>b[2]+3||v>b[3]+3)continue;
        for(let q of p)if((q[0]-u)**2+(q[1]-v)**2<(w*.53+1.35)**2)return false
     }
     return true
   }
   const colors=[[0x307e5a,0x53965c,0x86ad4c],[0x397f41,0x6d9c44,0x90b650],[0x9f6530,0xe09a2c,0xf5c443],[0xad5364,0xe08585,0xfab7a0],[0x275949,0x386d4a,0x52874b]];
   let n=0;
   for(let i=0;i<1800&&n<249;i++){
     const u=rand(225,562),v=rand(177,268);
     if(!ok(u,v))continue;
     let f=rand(.53,1.079),x=MX(u),z=MZ(v);
     if(top(x+1.45,z)>0||top(x-1.45,z)>0||top(x,z+1.46)>0||top(x,z-1.46)>0)f*=.681;
     const k=rand(),h=rand(3.76,5.64)*f,c=colors[v<202&&k<.6?4:k<.36?0:k<.71?1:k<.88?2:3];
     const t=piece(null,'tree',x,.393*h,z,.32*f,.786*h,.33*f,0x65452e,51);
     if(k<.24){
       for(let q=0;q<3;q++)form(t,x,h*(.72+.211*q),z,(3.27-.71*q)*f,1.54*f,(3.27-.71*q)*f,c[q],52,.17*q)
     }else{
       for(let q=0;q<3;q++){
          form(t,x+f*(q-1),h*(q===1?1.01:.79),z+f*(q===0?.56:q===1?.11:-.42),f*(q===1?3.23:2.64),f*(q===1?2.965:2.174),2.794*f,c[q===1?2:q===0?0:1],52,rand(),.097,.093,1,1,1,greens)
       }
     }
     greenings.push(t);n++
   }
   for(let k=0;k<118;k++){
     const {A,B}=shore[k%3===0?1:0],row=k%2===0?A:B;
     let i=1+floor(rand(0,row.length-2)),[u,v]=row[i];
     const x=MX(u),z=MZ(v);
     if(top(x,z)>0||ranStep(x,z)===2)continue;
     const r=rand(.29,.86),p=piece(null,'bench',x,.184*r,z,1.54*r,.827*r,1.04*r,rand()<.48?0xc3b6a0:0x8b9386,48,0,rand(),1,1,1,hills);
     if(k%4===2)for(let t=0;t<3;t++)form(p,x-.23+t*.21,.319+t*.134,z+.139,.13,.69+t*.2,.123,t===2?0x8aad45:0x59964e,52,0,.321,t===2?.34:-.31)
   }
 }
 function boulevard(){
   // Tree-lined verges on Tianfu Avenue, with explicit gaps at the two access gates.
   for(let s of [-1,1]){
     for(let j=0;j<22;j++){
       const v=190.6+j*3.72,u=avenue(v)+s*(j%6===0?14.1:15.37),x=MX(u),z=MZ(v);
       if(abs(v-202)<5.4||v>259||ranStep(x,z)||top(x,z)>0||obAt(x,.072,z,.944,2.64))continue;
       if(j%6===0){
          const p=piece(null,'pole',x,3.32,z,.188,6.66,.186,0x40555f,4);
          form(p,x,.387,z,.532,.775,.511,0x516574,48);
          form(p,x-s*1.223,6.7,z,2.57,.145,.15,0x394f5b,4,0,0,-s*.123);
          form(p,x-s*2.589,6.78,z,1.056,.179,.453,0xffe5a3,7);
          const a=s<0?HPI:-HPI;
          form(p,x-s*.191,4.7,z,1.05,1.88,.096,0x3f816c,4,a);
          for(let k=0;k<3;k++)form(p,x-s*.269,4.303+.367*k,z-.256+.256*k,.183,.714,.066,0xf1ce5e,7,a,0,.21);
       }else{
          const t=piece(null,'tree',x,1.711,z,.245,3.436,.257,0x55452d,51);
          form(t,x,.234,z,1.121,.446,1.122,0xbdab96,48);
          form(t,x,.638,z,1.052,.563,1.11,0x5b803f,52);
          form(t,x,3.16,z,1.715,.934,1.817,0x6b803a,52,.106);
          form(t,x,3.967,z,2.531,1.21,2.474,s<0?0xcb872c:0x628c39,52,-.06);
          form(t,x,4.81,z,1.883,.893,1.924,s<0?0xf7bc3c:0x89b348,52,.083);
          greenings.push(t)
       }
     }
   }
 }
 function scenery(){
   panda();sculpture();games();
   playground(317,229.2,.27);playground(444.8,245.3,-.315,true);playground(415,227,-.944,true);
   parkGate(376.6,265.3,.228);parkGate(413.8,264.3,-.295);
   for(let k=0;k<10;k++)kite(337.9+1.007*k,248.76-2.23*k,k);
   for(let [u,v,a] of [[283,208,.211],[295,211.6,.097],[312,203.6,.14],[329,205,.179],[366.1,214.1,-.9],[352.7,219.2,1.11],[324,228.6,-.72],[418,207,.21],[431,212.9,1.21],[483.8,244.1,.492],[499.8,237.4,.493],[524.7,229.5,-.301],[253.9,250.7,-1.44],[284,230.2,-.089]]){
     const x=MX(u),z=MZ(v);
     if(!ranStep(x,z)&&!obAt(x,.11,z,.66,2.17)&&top(x,z)<0)parkBench(x,z,a)
   }
   for(const [u,v,a,id] of [[353.4,224.2,-.324,103],[327.1,260,.142,104],[429.4,219.9,1.15,103],[524.1,225.9,.21,104]]){
      if(!ranStep(MX(u),MZ(v)))streetStall(MX(u),MZ(v),a,id,id===104?0xd4593e:0x33857b)
   }
   for(const [u,v,a] of [[377,203,HPI],[408.8,199.1,-HPI],[419.1,262.2,.1],[379,261.8,HPI],[295.2,265,.093],[557,202,-HPI]]){
     if(!ranStep(MX(u),MZ(v)))roadsideBoard(MX(u),MZ(v),111,a,3.94)
   }
   boulevard();grove()
 }

 function build(){
   plan();lakeSurface();
   const restore=seed;seed=128377;
   buildWays();scenery();
   seed=restore
 }
 return {build,texture,radar,top,clear}
})();
function guixi(){Guixi.build()}
function guixiTexture(brush,radar,wc,path,rect,oval){Guixi.texture(brush,radar,wc,path,rect,oval)}
function guixiRadar(radar,path){Guixi.radar(radar,path)}
function guixiTop(x,z,h=1e4){return Guixi.top(x,z,h)}
function guixiClear(u,v,r=0){return Guixi.clear(u,v,r)}

