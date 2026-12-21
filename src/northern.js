// A continuous north bank. Survey 92 = 3.888 m per coordinate; 93 & 94 add local scale.
const Jiaozi=(()=>{
 const ring=gp(92,216.45,86.81),H=7.38;
 function bar(o,A,B,w,h,c,t=4){
   const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2];
   form(o,(A[0]+B[0])*.5,(A[1]+B[1])*.5,(A[2]+B[2])*.5,hypot(dx,dy,dz)+.065,h,w,c,t,-atan2(dz,dx),0,atan2(dy,hypot(dx,dz)))
 }
 function halo(){
   const [x,z]=ring,N=80,A=(i,r=50,y=H)=>[x+r*sin(i*TAU/N),z+r*cos(i*TAU/N),y];
   const E=(i,r,y)=>{let [X,Z]=A(i,r);return [X,y,Z]};
   const pts=Array.from({length:N+1},(_,k)=>A(k));
   buildViaduct({id:'jzHalo',name:'交子之环',kind:'walk',lantern:true,lanes:2,width:10,piers:false,pts});
   const panels=viaRoutes.at(-1).steps;
   for(let i=0;i<N;i++){
     const row=panels[i];
     for(const k of [-1,1]){
       const o=k>0?row.panels.at(-1):row.panels[0];
       const rad=50+4.871*k;
       bar(o,E(i,rad,H-.435),E(i+1,rad,H-.435),.42,.75,0xb83527);
       bar(o,E(i,rad+.235*k,H-.536),E(i+1,rad+.235*k,H-.536),.09,.127,0xffb240,7);
       if(k>0&&abs((i+.5)%20-10)<1.49)continue;
       const first=o.draw.length;
       for(let j=0;j<2;j++){
          const u=i+j*.5,v=u+.5;
          for(const sign of [-1,1]){
             const wave=i=>2.04+1.1*sign*sin(i*TAU/10);
             bar(o,E(u,rad,H+wave(u)),E(v,rad,H+wave(v)),.328,.416,sign>0?0xf46b2d:0xc63f24);
             bar(o,E(u,rad+k*.177,H+wave(u)),E(v,rad+k*.177,H+wave(v)),.085,.071,sign>0?0xff781f:0xff4314,7);
             bar(o,E(u,rad,H-.13),E(u,rad,H+wave(u)),.059,.059,0x9f3322)
          }
       }
       bar(o,E(i,rad,H+.99),E(i+1,rad,H+.99),.155,.123,0xd6a878);
       bar(o,E(i,rad,H+.39),E(i+1,rad,H+.39),.11,.12,0xcf522c);
       Streetscape.take(o,first,'walkRail')
     }
   }
   for(let i=0;i<8;i++){
     const a=i*10+5.15,sgn=i%2?1:-1;
     let [u,v]=A(a);
     if(ranStep(u,v)===2)continue;
     const p=piece(null,'girder',u,3.45,v,1.8,6.9,1.8,0xb34538,4,0,0,1,1,1,pillars);
     for(let s of [-1,1])bar(p,[u,.72,v],E(a+s*.56,50+s*2.7,H-.48),.95,1.05,s>0?0xcf4426:0xf17434)
   }
   for(let side of [1,-1])for(let e of [-1,1]){
      const k=e>0?(side>0?10:30):(side>0?70:50);
      const ramp=e>0,L=ramp?118:48,W=e<0&&side>0?9.33:5.36;
      const p=(t,w=0)=>[x+e*(35.15+t*(ramp?104:35))+side*w,z+side*(35.15+t*(ramp?24:35))-e*w,H*(1-t)+.015];
      const pts=[p(0),p(.49),p(1)];
      buildViaduct({id:'haloRamp'+k,name:'交子之环 · 彩带',kind:'walk',lantern:true,lanes:2,width:W,piers:false,pts});
      for(const t of viaRoutes.at(-1).steps){
         for(const s of [-1,1]){
            const o=s<0?t.panels[0]:t.panels.at(-1),rot=-atan2(t.si,t.co),a=t.x-s*t.si*(W*.5-.1),b=t.z+s*t.co*(W*.5-.1);
            const first=o.draw.length;
            form(o,a,t.y+.427,b,t.half*2+.02,1.15,.22,0xb65034,4,rot,0,atan2(t.grade,1));
            form(o,a,t.y+1.037,b,t.half*2+.05,.075,.247,0xf5ab60,7,rot,0,atan2(t.grade,1));
            Streetscape.take(o,first,'walkRail')
         }
         if(!ramp)for(let i=-3;i<=3;i++){
           const x=t.half*i/3.49;
           form(t.panels[0],t.x+t.co*x,t.y+t.grade*x+.003,t.z+t.si*x,t.half*.297,.082,W-.19,0xecd6af,48,-atan2(t.si,t.co))
         }
      }
   }
 }
 function tower(s){
    const [x,z]=gp(93,267.57,190.02+s*14.483),south=s>0,stories=south?48:58;
    const n=16,m=27,b=site('天府双塔 · '+(south?'南塔':'北塔'),x,z,40.78,43.17,218,n,-.005,'twin');
    b.storeys=stories;
    const point=(k,q=1)=>{
       let a=k*TAU/m,r=q*(1-.118*max(-s*cos(a),0));
       return [sin(a)*20.37*r,cos(a)*21.573*r]
    };
    const grey=0xb7c3c5,bands=0x526979;
    for(let l=0;l<n;l++){
      const last=l===n-1,t=last?202.325:l*202.325/(n-1),h=last?15.675:202.325/(n-1),r=1-.073*l/(n-1);
      for(let k=0;k<m;k++){
         let f=TianfuSky.ribbonSide(b,point(k,r),point(k+1,r));
         const z0=point(k+.5)[1],hh=!last?h:(8.55+7.122*s*z0/21.57);
         const wall=f.put(l,'wall',0,t+hh*.5,-.228,f.len+.146,hh+.034,.55,0xffffff,south?488:487,f.len/12.44,hh/16.86);
         wall.color=0x88a3b4;
         f.trim(wall,0,t+hh-.075,.039,f.len+.145,.206,.288,grey);
         if(last){
           const y=t+hh;
           f.trim(wall,0,y-.41,.059,f.len+.201,.222,.36,bands);
           f.trim(wall,0,y-.102,.123,f.len+.185,.138,.231,0xeed79e,7);
           let roof=i=>{let [x,z]=point(i,r);return [x,210.875+7.122*s*z/(r*21.57),z]};
           triPanel(b,wall,roof(k),roof(k+1),[0,210.875,0],0x768992,4)
         }else{
           if(l%3===0)f.trim(wall,0,t+hh+.115,.018,f.len+.13,.256,.339,bands);
           if(l===0){
              f.trim(wall,0,5.775,.55,f.len+.225,.54,1.6,bands);
              f.trim(wall,0,2.881,.019,.36,5.76,.472,grey);
              f.trim(wall,0,.188,.085,f.len+.2,.37,.431,0xc6ccce)
           }
         }
      }
      if(!last){
        for(let i=0;i<5;i++){
          let X=(i-2)*7.2*r;
          const d=sqrt(1-((abs(X)+3.52*r)/(20.37*r))**2)*37.42*r;
          blockAt(b,l,'floor',X,t+h-.15,1.31*s,7.21*r,.314,d,0xa6aeae,48,0,3,6)
        }
        for(let i of [-1,1])for(let j of [-1,1])blockAt(b,l,'core',4.81*i,t+h*.5,4.07*j,3.14,h,3.23,0x958e85,48)
      }
    }
    for(let a of [HPI,-HPI]){
       const X=sin(a)*20.42;
       const q=blockAt(b,0,'trim',X,4.852,0,12.88,.501,6.729,0xb99874,4,a);
       band(b,q,X+3.33*sin(a),4.83,0,12.85,.131,.19,0xffd381,7,a);
       for(let sign of [-1,1])blockAt(b,0,'trim',X+2.76*sin(a),2.43,sign*5.91,.318,4.86,.424,0x83572f,4,a);
       boardAt(b,0,X,7.45,0,9.2,1.977,489,a);
    }
 }
 return {halo,tower,ring,bar}
})();
Object.assign(civicSigns,{
 489:['天府双塔','TIANFU TWIN TOWERS','#22313b','#fff4ce'],
 490:['成都复星艺术中心','FOSUN FOUNDATION','#d9dcd9','#222e38'],
 491:['交子公园','JIAOZI PARK','#314c39','#fff5dd'],
 492:['天府国际金融中心','TIANFU INTERNATIONAL FINANCE CENTER','#283c43','#f1f3ec'],
 493:['复地金融岛','FOSUN ISLAND','#1b3747','#dcbf93']
});
function northernArc(){
 Jiaozi.halo();Jiaozi.tower(-1);Jiaozi.tower(1);
 if(typeof FinancePark!=='undefined')FinancePark.place();
 if(typeof FIsland!=='undefined')FIsland.place();
}

// Offices and park trails that frame the towers. Preserve the sightline along Jiaozi Avenue.
const FinancePark=(()=>{
 function water(){
    const convert=rows=>rows.map(([z,x,X])=>[...gp(92,(x+X)*.5,z),(X-x)*refPoints[92][2]]);
    for(const r of [
       [[56,434,444],[59,429,450],[64,426,453],[72,425,455],[79,425,466],[86,426,477],[96,426,470],[106,429,471],[112,435,468],[116,442,460],[117,450,455]],
       [[36,111,114],[38,107,118],[43,98,119],[50,95,114],[58,81,103],[62,79,98],[69,79,86]]
    ]){
       const p=spline(convert(r),4.4);
       shoreRow(p);parkWaterways.push(p)
    }
 }
 function oval(x,z,w,d,h,name,tex,roof,s=0,rot=.013){
    const b=site(name,...gp(92,x,z),w,d,h,2,rot,'pod');
    const n=24,q=i=>[w*.5*sin(i*TAU/n),d*.5*cos(i*TAU/n)];
    for(let l=0;l<2;l++)for(let k=0;k<n;k++){
       const P=q(k),Q=q(k+1),f=TianfuSky.ribbonSide(b,P,Q);
       const o=towerStrip(f,l,'wall',0,b.step*(l+.5),f.len+.067,b.step,tex,round(h/8),1.68,0xedf9f8,.72,-.394);
       f.trim(o,0,b.step*(l+1)-.24,.31,f.len+.385,.712,1.51,roof,4);
       f.trim(o,0,b.step*(l+1)-.63,.98,f.len+.405,.134,.28,0xffedc4,7);
       f.trim(o,.49*f.len,b.step*(l+.5),.058,.24,b.step,.36,0xd7dbd9,4);
       if(l){
         const t=H=>[P[0],H,P[1]],T=H=>[Q[0],H,Q[1]];
         const rise=min(8.4,h*.42),c=[0,h+rise,0];
         triPanel(b,o,t(h),T(h),c,roof,4);
         longBeam(b,o,...c,...t(h),.118,0xdde4e4,4)
       }
    }
    for(let l=0;l<2;l++){
       for(let i=-4;i<=4;i++){
          let X=i*w/9;
          blockAt(b,l,'floor',X,(l+1)*b.step-.126,0,w/9,.26,d*sqrt(1-((abs(X)+w/20)/(w*.5))**2),0xb0b3b0,4)
       }
       for(let s of [-1,1])blockAt(b,l,'core',0,b.step*(l+.5),s*d*.219,3.74,b.step,4.93,0xd5d5cf,48)
    }
    if(s)for(let k of [1,-1])boardAt(b,0,k*(w*.5+.178),6.17,0,11.31,2.51,s,k*HPI);
    return b
 }
 function place(){
    const hall=oval(373.824,81.69,55.681,93.49,16.15,'天府国际金融中心 · 7 号楼',64,0xc0c7c7,492);
    for(const s of [-1,1]){
       areaBench(hall,s*35.3,4.54,s*HPI);areaBench(hall,s*35.3,-4.54,s*HPI)
    }
    kioskSign(92,322,86.74,5.28,-HPI,489);
    kioskSign(92,422.85,69.4,5.62,-HPI,491);
    for(const [X,Z,W,D,r,id] of [[345,49,48,102,.421,1],[346,121,47,118,-.551,4],[370,154,45,102,-.129,8],[371,42.3,49,77,.457,6]]){
        let b=pavilionAt(92,X,Z,W,D,23.59,'天府国际金融中心 · '+id+' 号楼',{skin:184,rot:r,floors:5,dense:1,side:0,sign:492,pent:1,banding:.22,frame:0xc4cbc6});
        for(let s of [-1,1]){
           const dy=s*D*.27;
           for(let i=-2;i<=2;i++){
             const t=blockAt(b,1,'trim',i*W*.17,b.H+.33,dy,W*.163,.716,D*.392,0x62676b,4);
             band(b,t,i*W*.17,b.H+.73,dy,W*.157,.21,D*.387,0x385255,181)
           }
        }
    }
    for(let a of [[321,48,323,74],[319,98,323,174],[339,89,357,82],[359,62,350,72],[341,144,350,170],[400,29,403,178],[350,176,395,176],[425,124,427,178],[485,106,554,108],[530,31,563,34],[532,39,527,149],[579,130,619,113],[427,32,427,57],[167,81,196,81],[166,93,196,93],[235,81,311,78],[235,92,311,90],[210,114,209,175],[221,110,220,173],[231,181,306,181],[57,95,140,94],[58,83,160,81],[589,194,610,192],[497,191,582,189]])hedgerow(92,...a,1.135,51,8.82,1);
    for(const [x,z,X,Z,k] of [[319,28,399,72,67],[327,97,400,177,201],[421,33,546,116,153],[539,38,632,106,113],[537,125,605,171,92],[61,31,119,67,58]]){
       grove(92,x,z,X,Z,k,k,1.114,(u,v)=>v>74&&v<93||u>567&&u<618&&v<73)
    }
    loopwork(92,507,84,1.91);
    for(let x of [322,350,392,458,493,573]){
       for(let i=0;i<7;i++){
          const X=x+i*2.11,Z=x>451?203:265;
          if(!ranStep(...gp(92,X,Z)))compactTree(...gp(92,X,Z),.986,i+3)
       }
    }
    const r0=0xbac6ca;
    for(const [x,z,w,d,a,f,name,skin,tint,h] of [
      [238.9,59,46,43,-.027,32,'AFC 中航国际广场 · A',364,0xdeeae9,139],
      [256,60,44,46,.019,31,'AFC 中航国际广场 · B',364,0xeeeee8,135],
      [252.4,108,48,43,.021,25,'东方希望中心',184,0xe1f4fc,116],
      [239,122,29,45,-.031,20,'东方希望中心 · 金融汇',183,0xa5c1c9,95],
      [283,52.08,37.83,41.46,.026,28,'金融城 8 号 · 西翼',74,0xe8e7e0,123],
      [301.31,62.77,45.64,47.38,.026,31,'金融城 8 号 · 东翼',74,0xe8e7e0,138],
      [298.61,105.1,45,43,.012,33,'华商金融中心',183,0xdde8eb,152],
      [198.6,61.12,38.7,47,.027,21,'悠方购物中心 · 东塔',186,0xece9e4,90.8],
      [186.3,103.84,43,53,.026,28,'中海国际中心 · B',69,0xfdf4eb,123],
      [155.3,107.81,47,51,.026,27,'中海国际中心 · E',69,0xfdf4eb,121]
    ]){
       if(!freePlot(...gp(92,x,z),w,d,a,1,3.05))continue;
       pavilionAt(92,x,z,w,d,h,name,{skin,glass:tint,floors:f,dense:0,trim:1,rot:a,pent:1.55,banding:.29,frame:r0})
    }
    for(const p of [[235,70.5,60,20],[283,72,52,21],[277,105,15.63,72],[308,130,19.54,79],[167,59,123.52,87.3],[184,44,94,29],[198,139,32,78],[125,105,82,41]]){
       const [x,z,w,d]=p;
       if(!freePlot(...gp(92,x,z),w,d,.019,1,3.35))continue;
       pavilionAt(92,x,z,w,d,18.46,x<214?'交子大道 · 商业街':'金融城 · 金街',{skin:183,floors:4,dense:1,retail:1,trim:1,rot:.019,frame:0xddd0b3})
    }
    trestle();
 }
 function trestle(){
   const p=viaRoutes.find(q=>q.route.id==='jinshang');
   if(!p)return;
   const u=gx(92,671.5),v=gz(92,179.61);
   const parts=p.steps;
   for(const sign of [-1,1]){
     const arch=t=>[u+t*90,7.37+48*(1-t*t),v-t*1.126+sign*(20.24*t*t-2.1)];
     const bar=Jiaozi.bar;
     for(let i=0;i<40;i++){
       const t=i/20-1,T=(i+1)/20-1;
       let A=arch(t),B=arch(T);
       const seg=parts.reduce((a,b)=>abs(a.x-A[0])<abs(b.x-A[0])?a:b);
       const o=sign>0?seg.panels.at(-1):seg.panels[0];
       const mid=arch((t+T)*.5);
       const bound=anchor(null,'girder',mid[0],mid[1],mid[2],4.62,abs(A[1]-B[1])+1.71,abs(A[2]-B[2])+1.855,0xdde0df);
       bound.feature=true;
       (o.footRails||(o.footRails=[])).push(bound);
       let w=2.118+.898*t*t;
       bar(bound,A,B,w,w,0xe1e1db);
       bar(bound,[A[0],A[1],A[2]+sign*w*.491],[B[0],B[1],B[2]+sign*w*.491],.15,.165,0x7cdafe,7);
       if(i>0&&i%2===0){
          let side=[A[0],7.43,v+sign*17.4-t*1.03];
          bar(bound,A,side,.194,.174,0x798c95);
          bar(bound,A,[side[0]+.37,side[1],side[2]],.094,.101,0xf2e8bd,7)
       }
     }
   }
 }
 return {place,oval,water}
})();
plantYard(92,45,25,638,276,({g,path,rect,circle,box,pavers,radar,v,r})=>{
 const glass=radar?'#42747d':'#97bdb7',plaza=radar?'#495a5a':'#c1baaa',foot=radar?'#55635e':'#decba8';
 rect(51,25,318,276,radar?'#354946':'#97a479');
 for(const x of [51,160,219,272])for(const z of [31,97,194]){
    const x1=x===51?146:x===160?210:x+41;
    rect(x,z,x1,z===31?76:z===97?180:267,plaza);
    pavers(x,z,x1,z===31?76:z===97?180:267,'#acaaa0',3.64)
 }
 rect(318,25,407,180,radar?'#285144':'#6d9553');
 rect(420,26,629,115,radar?'#285144':'#80a155');
 circle(373.81,81.59,15,20,plaza);
 path(foot,6.39,[318,84],[339,85],[364,81],[382,80],[416,79]);
 for(let i=0;i<5;i++)circle(373.81,81.59,9+i*2.51,16+i*1.761,foot,0,.74);
 path(foot,2.12,[329,66],[348,87],[326,113],[338,135],[365,152],[402,171]);
 path(foot,1.3,[371,27],[354,44],[377,58],[394,100],[355,115],[363,149],[354,175]);
 path(foot,1.31,[362,35],[358,88],[359,138],[346,151],[332,157],[323,173]);
 path(foot,2.01,[402,31],[385,39],[375,55],[401,87],[393,104],[378,129],[375,168]);
 path(foot,1.58,[437,119],[490,72],[508,84],[563,78],[588,85],[605,104],[637,81]);
 path(foot,1.59,[463,34],[479,61],[529,89],[533,109],[559,59],[608,42],[627,86]);
 path(foot,2.52,[429,47],[492,47],[506,88],[553,63],[600,97],[627,98]);
 circle(507,84,11.4,11.4,plaza);
 circle(507,84,10,10,'#78a693');
 for(let s of [-1,1]){
    circle(329,86.9+s*7.251,7.88,7.05,plaza);
    path(foot,2.29,[329,86.91+s*11],[342,87+s*12.9],[353,84+s*18]);
    circle(216.45,86.81,16.7,16.7,foot,0,2.45);
    path(foot,4,[216,87],[216+39*s,87+16*s])
 }
 for(let [x,z,X,Z] of [[328,198,406,267],[428,125,480,174],[422,191,480,265],[490,191,626,264],[519,122,622,176]]){
    rect(x,z,X,Z,plaza);pavers(x,z,X,Z,'#a6a69a',6.1)
 }
});
for(let Q of [
 [7,[52,149],[135,148],[214,146],[266,145],[317,142]],
 [9,[145,28],[145,86],[145,188],[146,277]],
 [8.4,[316,239],[215,240],[50,244]],
 [8,[111,88],[112,190],[114,278]],
 [9,[364,185],[365,275]],
 [10,[423,231],[481,230],[556,226],[599,223]],
 [9,[531,183],[531,276]],
 [10,[579,183],[578,222]],
 [8,[559,119],[558,180]],
 [8,[633,140],[637,165],[643,179]],
 [6.45,[736,179],[741,109],[735,41]],
 [7.8,[782,26],[779,179],[783,263],[814,359]]
])breezeway(92,...Q);

const FIsland=(()=>{
 const homes=[
   [1,526,369,45,.71,30.91,22.13],[2,548,348,45,.691,30.92,22.13],[3,565.38,325.47,45,.67,30.44,21.565],
   [4,505,393,38,.72,27.88,23.66],[5,485.35,419.81,24,.731,28.29,19.14],
   [6,528,427,28,.272,30.76,19.72],[7,555.27,424.6,30,.228,31.06,20.28],[8,560.74,401.67,37,-.111,34.19,21.642],
   [9,593.25,330.07,45,-.22,22.3,26.97],[10,616,327.82,43,-.18,27.92,22.288],
   [11,582.61,354.42,44,-.161,32.11,22.77],[12,613,355.37,44,-.064,31.83,21.612],[13,626.8,369.62,37,.346,24.18,20.01],
   [15,666.6,424.1,35,.592,28.33,22.21],[16,644.423,431.422,24,-.091,28.41,21.47],[17,617,426,30,.091,27.1,19.53],[18,590.47,421.34,37,-.114,27.28,21.54]
 ];
 function arts(){
    const [x,z]=gp(94,535.29,296.0),H=15.6;
    const b=site('成都复星艺术中心',x,z,23.1,19.48,H,3,.79,'gallery');
    const U=roundedOutline(-11.55,11.55,-9.74,9.74,3.42,4);
    for(let l=0;l<3;l++){
       horizontalSlab(b,l,b.step*(l+1)-.136,20.77,18.21,0xdedbd5,48,9,.273);
       for(let k=0;k<U.length;k++){
         const f=TianfuSky.ribbonSide(b,U[k],U[(k+1)%U.length]);
         const box=l===0||k===19||k===9&&l===1;
         const p=f.put(l,'wall',0,(l+.5)*b.step,-.178,f.len+.06,b.step,.401,box?0xc4d4d9:0xfaf9f3,box?68:4,f.len/8,.33);
         const count=l===0?1:4;
         for(let j=0;j<count;j++){
            const y=b.step*(l+1-j*.25);
            f.trim(p,0,y-.032,.051,f.len+.095,.102,.128,0x343d46,4)
         }
         if(l===2)f.trim(p,0,H+.044,.044,f.len+.105,.19,.204,0xdddcd5,48)
       }
       blockAt(b,l,'core',0,(l+.5)*b.step,0,1.58,b.step,1.82,0xd7d6cd,4)
    }
    for(let s of [-1,1]){
       boardAt(b,2,0,13.58,s*9.967,10.21,2.05,490,s<0?PI:0,0xd6d6d4);
       for(let t of [-1,1])areaBench(b,s*15,t*6.86,s*HPI);
    }
 }
 function square(){
   const X=gp(94,593.56,402.7);
   const b=site('金融岛 · 林下水庭',X[0],X[1],50,14,2.17,1,.12,'square');
   for(let i=-3;i<=3;i++){
     let base=blockAt(b,0,'trim',i*6.671,.026,0,6.68,.252,11.55,0x37627b,6);
     for(let j of [-1,1]){
        band(b,base,i*6.671,.205,j*5.77,6.72,.162,.321,0xc5c9bd,48);
        band(b,base,i*6.671,.195,j*5.46,6.71,.092,.116,0xb6f8d1,7)
     }
     if(i%2===0){
       blockAt(b,0,'trim',i*6.671,.212,0,2.86,.127,11.4,0xcbcabc,48)
     }else{
       for(let s of [-2,0,2])blockAt(b,0,'trim',i*6.67,.23,s*1.51,1.35,.167,1.347,0x96b4ad,4)
     }
   }
   for(let i of [-1,1])for(let j of [-1,1])areaBench(b,i*16,j*8.55,j>0?PI:0);
   kioskSign(94,627.38,397.62,4.55,PI,493)
 }
 function place(){
   arts();square();
   for(let [n,x,z,F,a,w,d] of homes){
      let b=neighborhoodHome('复地金融岛 · '+n+' 栋',...gp(94,x,z),w,d,F,a,{skin:n%4===0?413:412,frame:0xc8ceca,tint:0xeee9df,pitch:3.14});
      for(let s of [-1,1]){
         const X=w*.46*s;
         for(let l=0;l<b.levels;l++){
            let y=b.step*(l+.5);
            const t=blockAt(b,l,'trim',X,y,0,1.02,b.step,d+.71,0x9b9b92,48,0,1,4);
            band(b,t,X+.574*s,y,.44,.14,b.step,d*.81,0xf3f4f1,412,0,0,0,2.45,(F/b.levels)/4)
         }
         for(let l=0;l<b.levels;l++){
            let y=b.step*(l+.5),q=blockAt(b,l,'trim',w*.211*s,y,d*.5+.69,4.291,b.step,1.408,0x6e7e8a,412,0,.36,(F/b.levels)/4);
            band(b,q,w*.211*s,y,d*.5+1.41,3.53,b.step,.123,0xeaeceb,69,0,0,0,.445,(F/b.levels)/3)
         }
      }
   }
   for(let [k,x,z,w,d,h,r] of [
      [1,609,246,43,43,177.64,.219],[2,580,269,38,43,153,.517],[3,620,285,43,37,161,.189],[4,556,292,23,28,69.11,.72],
      [5,612,211,39.8,21.7,22,.23],[6,531.2,336.62,48.93,18.66,19.1,.737],[7,506.87,357.73,48,21,21.3,.827],
      [8,486.8,379.22,48,19.2,20.5,.882],[9,525.7,316.1,39,18.52,21.13,.811]
   ]){
      if(!freePlot(...gp(94,x,z),w,d,r,.61,2.94))continue;
      let l=k<5;
      pavilionAt(94,x,z,w,d,h,l?'复星国际金融中心 · '+k:'复地金融岛 · 复悦荟',{rot:r,dense:k===1?1:0,skin:l?184:182,side:2,floors:round(h/4.43),sign:k===1?493:0,retail:l?0:1,banding:l?.257:.46,trim:1,frame:l?0xc8c6b4:0xc8c0b8,pent:1.8});
   }
   for(let [x,z,X,Z] of [[459,353,466,420],[468,354,480,344],[478,445,518,468],[519,469,565,475],[570,475,674,470],[695,466,668,401],[661,380,646,326],[645,325,634,265],[625,224,620,190],[485,332,518,299],[539,283,559,259],[563,252,591,222]])hedgerow(94,x,z,X,Z,1,136,9.21,1);
   grove(94,468,199,681,471,217,395,1.327,(x,z)=>x+z<814||z>393&&z<412&&x>577&&x<611);
   kioskSign(94,473.2,355.9,5.36,-2.32,490)
 }
 return {place}
})();
plantYard(94,438,170,739,506,({rect,circle,path,radar})=>{
 const foot=radar?'#5e726c':'#d7c9a9',stone=radar?'#485458':'#bab6ac';
 circle(570,395,122,83,radar?'#376450':'#74a050');
 path(stone,21,[497,398],[629,261],[611,194]);
 path(stone,23,[484,392],[613,212]);
 path(foot,4,[574,326],[549,401],[514,425],[484,426]);
 path(foot,3,[469,354],[562,345],[663,432],[595,460],[508,435]);
 path(foot,2.2,[526,421],[546,393],[649,309],[604,274],[560,341]);
 circle(535.3,296,13.7,13.7,stone);
 circle(593.6,402.4,26.9,9.1,'#bcb6ad');
 for(let i=0;i<6;i++)circle(579+i*11,442+5*sin(i),5.9,4.4,radar?'#2b4745':'#95ae69')
});
breezeway(94,10.12,[654,388.73],[674.3,408.5],[683.1,431],[685,457],[669,473],[606,476],[544,475],[510,469],[474,446],[455,410],[454,381],[465,348],[486,327],[503,325],[591,226],[601,203],[626,203],[645,299],[652,376],[654,388.73]);
breezeway(94,7.12,[599,388.73],[552,388.27],[548,393],[540,400],[525,409],[509,423],[486,448]);

