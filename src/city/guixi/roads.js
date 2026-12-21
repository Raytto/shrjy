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
          const first=o.draw.length;
          if(j){
            beam(-hw,(w-.099)*side,.44,.106,.9,.106,0x593e35,4);
            beam(-hw,(w-.099)*side,.918,.16,.101,.16,0xffd484,7);
            beam(-hw,(w-.237)*side,-h*.5,.196,h+.04,.192,0x654531,51)
          }
          along((w-.099)*side,.82,.108,.145,0x9c502a,51);
          along((w-.099)*side,.374,.053,.091,0x88633b,4);
          Streetscape.take(o,first,'walkRail','wood')
        }
        continue
      }
      // Leave the paint attached to the slab. Detach the roadside hardware.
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
          const first=o.draw.length;
          along(side*(w-.171),.253,.56,.353,(j%9===0&&m.h>1.35)?0xeeb44c:0xdbdbd1,48);
          along(side*(w-.157),.619,.143,.151,major?0x288b83:0x1f7778,4);
          if(h>2.5&&j%4===1)beam(-hw*.76,side*(w-.362),.342,.49,.141,.043,warm,7);
          Streetscape.take(o,first,'rampRail')
        }
        if(h>1.26)along(side*(w*.65),-thick-.046,.26,major?.7:.48,0x53626b,48)
      }
      if(s>=nextLight&&h>1.21&&r.kind!=='return'){
        const a=j%2?1:-1;
        if(!joining(m,a)&&!(m.x>MX(430)&&m.x<MX(525)&&m.z>MZ(163)&&m.z<MZ(212))){
          const first=o.draw.length;
          beam(0,a*(w-.174),2.68,.123,5.26,.13,0x385265,4);
          beam(0,a*(w-1),5.27,.144,.156,1.81,0x3c5c69,4);
          beam(0,a*(w-1.71),5.145,.403,.162,.658,0xffe8a1,7);
          Streetscape.take(o,first,'lamp')
        }
        nextLight+=major?25:18
      }
      if(s>=nextSign&&(major||r.kind==='SKP'||r.kind==='west')&&(m.x<MX(395)||m.x>MX(541)||m.z<MZ(143)||m.z>MZ(218))){
        const W=major?5.89:4.29;
        const first=o.draw.length;
        for(let a of [-1,1]){
          beam(0,a*(w-.205),2.675,.174,5.39,.174,0x465967,5);
          form(o,x+a*co*.117,h+4.743,z+a*si*.117,W,1.48,.074,0xffffff,110,yaw+a*HPI)
        }
        beam(0,0,5.38,.213,.234,w*2+.21,0x536975,5);
        beam(0,0,4.751,.17,1.596,W+.123,0xe6eee6,4);
        Streetscape.take(o,first,'gantry');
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
