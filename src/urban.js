// Secondary compounds, derived from satellite building rows and the shared road grid.
// One floor module is kept coherent when fractured. Vertical segmentation is in metres.
const UrbanBlocks=(()=>{
 let built=0,skip=0,short=0,home=0;
 const lost=[];
 const family={
   ivory:[413,0xf0e2d3,0xc4b695,3.092,3.38],
   ash:[412,0xf5f8fb,0xb9c3c6,3.17,3.49],
   clay:[437,0xf6eae3,0xb59176,3.045,3.58],
   sky:[436,0xe3eef4,0x9fa6a7,3.105,3.415],
   warm:[71,0xefdbbf,0xdec4a5,3.44,2.579],
   white:[182,0xf6f4ef,0xd6d5cf,3.98,1.82],
   gold:[187,0xffead1,0xc5a880,4.29,1.757],
   ink:[185,0xb2c6d0,0x435765,4.03,1.78],
   blue:[184,0xe5f4ff,0xb5c5c7,4.11,1.7],
   fog:[364,0xc6d1d2,0x93a1a4,4.148,1.82],
   black:[183,0xa2b6c4,0x556877,4.23,1.66],
   pearl:[186,0xf7fbfa,0xcad3d4,4.206,1.96],
   olive:[74,0xe0eee3,0x89a79b,4.18,1.905]
 };
 function unit(title,x,z,w,d,F,a,style,HH=0,k=0){
    const [skin,tint,rim,fm,pitch]=family[style]||family.ivory;
    const flat=skin>=400,slim=min(w,d)<21,low=F<6;
    const H=HH||F*fm+(!flat?1.36:.48),n=ceil(F/(F>37?7:6));
    const b=site(title,x,z,w,d,H,n,a,'outer');
    b.storeys=F;b.tex=skin;b.tint=tint;b.frame=rim;
    const roof=flat?0xbcbcaa:0x888f91,rise=H/F;
    const side=k%2===0?0:2;
    for(let l=0;l<n;l++){
       const t=floor(F*l/n),u=floor(F*(l+1)/n),rows=u-t,dy=rise*rows,y0=t*rise,Y=y0+dy*.5,top=l===n-1;
       for(let j=0;j<4;j++){
          const f=streetSide(b,j),W=f.len;
          const m=max(1,ceil(W/31.88)),two=m>1,step=W/m;
          for(let index=0;index<m;index++){
            const U=(index+.5)*step-W*.5,q=towerStrip(f,l,'wall',U,Y,step,dy,skin,rows,pitch,tint);
            if(!l){
               const sash=flat?.625:3.596;
               f.trim(q,U,.5*sash,.055,step,sash,.23,!flat?0x465666:0x818074,!flat?183:48,step/11.85,.2);
               if(j===side&&index===(k%2?m-1:0)){
                  const dw=min(step*.74,flat?3.941:7.72),ht=flat?2.71:3.943;
                  f.trim(q,U,.5*ht,.17,dw,ht,.41,0x2b4045,5);
                  f.trim(q,U,.456*ht,.367,dw-.324,ht-.61,.117,0x8d9d9f,6);
                  f.trim(q,U,ht-.05,1.145,dw+2.13,.234,2.931,rim,4);
                  f.trim(q,U,ht-.185,2.361,dw*.577,.084,.248,0xffe3a4,7)
               }
            }
            if(j===side&&(!low||W>35)&&!slim){
              const du=U+(index%2?.279:-.273)*step;
              f.trim(q,du,Y,.33,flat?3.903:1.068,dy,.768,rim,48);
              if(flat)f.trim(q,du,Y,.718,3.02,dy,.166,tint,skin,.25,rows/4)
            }
            if((top||!flat&&n>4&&l===2)&&step>6)f.trim(q,U,y0+dy-.258,.102,step+.052,.502,.474,rim,48)
          }
       }
       if(!low)blockAt(b,l,'core',.02,Y,0,1.887,dy,1.72,0x848b87,48);
       if(top||l%2===1)horizontalSlab(b,l,y0+dy-.175,w+.21,d+.21,top?roof:rim,48,27.42,.35)
    }
    const L=n-1;
    if(min(w,d)>10.6){
      const u=w*((k%3)-1)*.153,v=-d*.176,dw=min(w*.414,12.11),dd=min(d*.45,13.41),dh=low?1.311:flat?3.161:5.03;
      const obj=blockAt(b,L,'trim',u,H+dh*.5,v,dw,dh,dd,rim,48);
      band(b,obj,u,H+dh+.016,v,dw+.42,.303,dd+.42,0xe3e1d9,48);
      if(!low&&w>20){
        const x0=-u+.054*w;
        band(b,obj,x0,H+.747,d*.225,dw*.76,1.491,d*.187,0x6e7777,49);
        if(!flat)band(b,obj,u,H+dh*.55,v+dd*.5,dw*.812,dh*.65,.149,0x455767,6)
      }
    }
    if(low)++short;
    if(flat)++home;
    ++built;
    return b
 }
 const steps=[[0,0],[0,-3],[0,3],[-4,0],[4,0],[0,7],[0,-7],[7,7],[7,-7],[-7,-7],[-7,7],[-12,0],[12,0],[0,13],[0,-13],[12,12],[-12,12],[12,-12],[-12,-12]];
 function row(id,name,style,F,w,d,a,points,adapt=1){
    let k=0;
    for(const p of points){
       const [u,v,f=F,rot=a,W=w,D=d,m=style,H=0]=p,[X,Z]=gp(id,u,v);
       const co=cos(rot),si=sin(rot);k++;
       let ok=false;
       place:for(const q of adapt>1?[1,.876,.72]:adapt?[1,.891]:[1]){
         for(let j=0;j<(adapt?steps.length:1);j++){
           const [dx,dz]=steps[j],x=X+co*dx+si*dz,z=Z+co*dz-si*dx;
           if(!freePlot(x,z,W*q,D*q,rot,f>7?4.01:2.83,4.326))continue;
           if(z< -4593&&abs(x)<127+hypot(W,D)*.5)continue;
           if(z>1600&&z<1690||typeof Peak!=='undefined'&&x<west+32)continue;
           unit(name+(points.length===1?'':' · '+k+' 栋'),x,z,W*q,D*q,f,rot,m,H,k);
           ok=true;break place
         }
       }
       if(!ok){++skip;lost.push([name,u,v])}
    }
 }
 // Consistent set-back, slightly different heights, alternating building wings.
 function array(id,name,style,f,w,d,rot,xs,zs,variant=0,skipCell=null){
    let i=1,pts=[];
    for(const z of zs)for(const u of xs){
       const k=i++,v=z+sin(k*50.16)*variant,x=u+cos(k*9.7)*variant;
       if(skipCell&&skipCell(u,z,k))continue;
       pts.push([x,v,f+(k%4===0?1:k%3===0?-1:0),rot+sin(k*7.33)*variant*.012,w+(k%3-1)*variant,d])
    }
    row(id,name,style,f,w,d,rot,pts)
 }
 function build(){
   built=skip=short=home=0;lost.length=0;
   dayuanGroup();
   northernBlocks(row,array);
   if(typeof eastNorthBlocks==='function')eastNorthBlocks(row,array);
   if(typeof westSideBlocks==='function')westSideBlocks(row,array);
   if(typeof urbanSouth==='function')urbanSouth(row,array);
   if(typeof RiverSport!=='undefined')RiverSport.build(row,array)
 }
 return {row,array,unit,build,lost,stats:()=>({built,skip,short,home})}
})();
function urbanFill(){UrbanBlocks.build()}

function northernBlocks(row,array){
 const I=92,theta=.018;
 const R=(name,style,f,w,d,pts,a=theta,adapt=1)=>row(I,name,style,f,w,d,a,pts,adapt);
 const A=(name,style,f,w,d,x,z,j=.27,a=theta,skip=null)=>array(I,name,style,f,w,d,a,x,z,j,skip);
 // West of Yizhou, including the southern edge of the hotel/shopping block and both residential courts.
 R('成都 W 酒店','black',33,46,32,[[106.5,69,33,.09,42,39,'black',142.45]]);
 R('合景 · 写字楼','ink',33,46,41,[[83,67],[68,72,28,theta,39,33,'blue']]);
 R('交子公园 · 西苑','ivory',25,37.9,20.48,[[61,39,24,.16],[74,38,26,.148],[87.55,38,30,.107],[99,40,25,.05],[116,41,27,-.14],[135,41,26,-.09],[121.5,63,21]]);
 R('誉峰东区','sky',30,36.57,23.14,[[156.55,37],[175.16,36,28],[195.79,38,27],[202.6,50,28,-.75,32,18]]);
 R('中海国际中心','ink',27,43,43,[[65,107,27],[90,107,25],[132,111,23],[165.21,112.12,24],[195,108,24]]);
 R('中海国际 · 商铺','white',3,80,27,[[66.56,122],[96.31,123.21],[127.55,121],[163.12,122.6,3,theta,86,22],[196,121,3,theta,68,19]]);
 R('中海 · 城南华府','clay',31,46,18.97,[[65,138.5,30],[84,134,33],[97,139.22,32],[68,156.45,33],[94,159.08,28],[61,179.56,27],[76,180,33],[99.49,180.1,30]]);
 R('中海 · 城南一号','ivory',31,40.19,21.74,[[121.62,135.23],[137,135.73,30],[154.71,134.19,30],[168,132],[183,133,33],[196.22,138.3,33,-.437],[124.45,162,30],[136.41,162.31,29],[192.7,158.93,30,-.085],[198.73,177.65,30,-.37],[155.61,163,28],[167.3,156.34,28],[119.6,179,32],[140,180,31],[161.93,177.63,32],[184,178.33,30]]);
 R('泡桐树小学 · 天府校区','warm',5,56.24,18.461,[[97.54,213.53,5,HPI],[96.13,233,5],[103.52,225,5,HPI,52,14],[61.61,233.03,3]]);
 R('南苑 · 西里','ash',14,41,16.43,[[66,251],[83,252,15],[99,254,16],[68,265],[82,270,13],[99,272.47,15]]);
 A('南苑 A 区','ivory',17,40.5,17.3,[123.71,137,155.6,171.4,187.7,202.47],[201,217.49,231,250.52],.72,theta,(x,z)=>x>133&&x<187&&z>214&&z<249);
 R('南苑 · 街巷','clay',6,55.27,15.733,[[125.68,269.1],[162,267.3],[178.72,267.17],[198,266.9]]);
 // A ring of smaller complexes around the Jiaozi roundabout. Preserve all four pedestrian approaches.
 R('金融汇 · 银行街','gold',5,23,62.93,[[245.1,41,3,.022,128,25.36],[228.83,123.5,4,.022,20,64.76],[251,134.21,4,.022,72,21.07],[293.03,130.28,3,.022,86,26]]);
 R('华商金融 · 西座','blue',26,41,46,[[283.4,108.3]],theta,2);
 R('创新 · 时代广场','pearl',24,39.13,39.416,[[232.77,157.93,24,theta,39.13,39.416,'pearl',99.7],[246.52,157.5,24,theta,40.25,39.416,'pearl',99.7],[258.74,157.8,24,theta,38.39,39.416,'pearl',99.7],[233.06,176,24,theta,40,37.01,'pearl',99.7]],theta,2);
 R('创新广场 · 沿街','gold',4,71,27.918,[[253.3,178.21]]);
 R('交子方圆','ink',24,39.56,43.43,[[283.05,157.68],[302,163.7,28],[283.85,176.87,4,theta,51,30.39,'pearl']]);
 R('中航国际交流中心','blue',31,47.2,45.15,[[233,202.58,31],[254.16,201.57,30],[235.4,223.27,26],[255.2,222.59,27]]);
 R('高盛金融中心','black',31,45,47,[[282,201,29],[301.97,202,30],[283.27,221.97,22],[302,223,29]]);
 R('锦城万达广场','gold',6,69.89,95.48,[[254,259.54],[285.32,259.49,6,-.141,92.33,95.36,'white'],[305.76,258.61,18,-.143,27.14,83.29,'ash']]);
 R('爱丽思酒店','fog',27,40.73,45.255,[[232.34,252.46],[232.94,270.89,21]]);
 // Low courtyard offices opposite the tall glass office quarter.
 R('市级机关第四办公区','white',7,87.12,27.09,[[338.67,198],[351.96,212.28,7,HPI,62,26],[332,218.2,7],[383.76,196.6,7,theta,111],[399,210,6,HPI,63,21],[384.57,219.31,6,theta,91]]);
 R('市级机关第三办公区','white',7,105.16,26.24,[[343.3,241.08],[355.44,253.31,7,HPI,59,22.52],[342.01,265.87],[384.72,239.72],[393.62,252.4,6,HPI,55,29],[383.4,265.24]]);
 // East of Tianfu Avenue: mirrored towers and a low exhibition base.
 R('交子金融广场','pearl',38,52.25,50.51,[[438.57,140.66,49,theta,53.71,46,'pearl',193.4],[464,141,33,theta,54.11,45.6,'fog'],[439.32,164.82,31],[464.3,163.88,29,theta,50,49,'blue']]);
 R('交子金融科技中心','olive',18,37.44,62.75,[[441,210.67],[465.55,210.01,21],[440,251.3,19],[464.75,250.74,21]]);
 R('成都金融广场','blue',42,50,49.41,[[578,128.4,53,theta,52.92,52.59,'gold',218],[603.47,128.27,42,theta,47.38,51,'pearl',184],[625.76,126.94,44,theta,46.47,47.35,'fog',190]]);
 R('英迪格酒店','gold',28,52.4,46.09,[[541.22,128.21]]);
 R('交子金融城 · 展厅','white',5,108,29.64,[[510.1,128.69],[540.55,149.89,6,theta,79,27.36],[544.25,169,4,theta,63.49,20.71],[573.66,160.6,4,HPI,96,37]]);
 R('嘉煜金融科技中心','ink',24,50.24,40.11,[[499.41,201],[520.48,204.87,19],[546.32,199.91,26],[566,201,24],[591.67,207.2,18,-.4],[500,218.37,7,theta,57,24,'white'],[548.44,217.69,8,theta,71,23,'white']]);
 R('综合中心','white',12,87,27,[[507.14,239.17],[502,258.01,10,.019,64,27],[519.6,259,13,HPI,73,27.6],[548.41,242.77,15],[540.55,263.45,9,theta,37,53]]);
 R('东方酒店','olive',21,48,51,[[566.5,248.55,21,-.577]]);
 // Right bank parks are deliberately very open here. No fabricated towers in the riverside lawns.
 R('鹭瑞苑','ivory',26,52,19.5,[[737.4,42.19,26,.21],[754,42,25],[765.78,42,25],[757,55,26],[767,54.37,24]]);
 R('交子公园 · 东苑','ash',30,44,21.63,[[794.61,43],[810,42.67],[825.64,43.64],[849,45.12],[804.24,57.6,30],[820.9,58.23,26],[845.87,57.89,25]]);
 R('交子金融博览大厦','blue',26,44,46,[[751,113,26,.147],[798.86,109,22,-.124],[842.89,109,23]]);
 R('金融城东 · 园区','fog',16,58,47,[[753,198],[770,195.1,22],[796,193.46,18],[818,192.11,17],[840.46,194.21,24],[852.62,207.8,27],[765,229.44,22],[801.57,228.21,18],[823.72,226.12,16],[850.18,229.9,14]]);
}

// Fade at the playable city limits. This band is purely cosmetic beyond the last streets.
function endOfRiver(){
 const raw=byMap(92,[680,-521,169],[705,-456,183],[721,-380,188],[712,-300,196],[682,-238,179],[670,-191,154],[667,-160,163],[676,-107,169],[665,-58,190],[646,-16,178],[641,4.5,168]);
 const rows=spline([...raw,riverTrace[0],riverTrace[1]],9.05);
 const a=rows.findIndex(p=>p[1]>=riverTrace[0][1]);
 watercourse(rows.slice(0,a+2))
}
function urbanEdge(put,R){
 // Low woodland, avenues and continuing boulevards break up the eye-level edge on the north and east.
 const finish=(x,z,dx,dz,w)=>{
   const D=hypot(dx,dz);if(D<.4||w<4)return;
   dx/=D;dz/=D;
   const L=310,A=atan2(dx,dz),mid=(u,v)=>[x+dx*u+dz*v,z+dz*u-dx*v];
   const road=(pos,wid,id)=>{
      const [X,Z]=mid(L*.49,pos);
      put(X,-.293,Z,wid,.406,L+.4,A,id)
   };
   road(0,w,0x4b5050);road(-w*.5,1.66,0x999989);road(w*.5,1.66,0x999989);
   if(w>32)road(0,5.31,0x5a7544);
   for(let q=10;q<L;q+=23){
     for(const s of [-1,1]){
       const [X,Z]=mid(q,(w*.5+4)*s);
       put(X,3.3,Z,5.2,6.118,5.68,A,s===1?0x427652:0x65883d)
     }
   }
 };
 for(const r of RoadReal.roads){
   for(const j of [0,r.pts.length-1]){
     const [x,z]=r.pts[j],[prev,pr]=r.pts[j?j-1:1];
     if((abs(z-north)<18&&pr>z||abs(x-east)<18&&prev<x)&&z<coast-65)finish(x,z,x-prev,z-pr,r.width)
   }
 }
 for(let i=0;i<355;i++){
   const N=i<111;
   const X=N?worldLeft+R()*(east-worldLeft):east+23+R()*205;
   const Z=N?north-19-R()*182:coast-119-R()*(coast-north);
   if(N&&X> -278&&X<457)continue;
   const a=R()*PI,w=8+45*R(),d=7+29*R(),h=5+12*R();
   put(X,h*.36,Z,w,h,d,a,[0x487955,0x70884d,0x5e873e,0x739958][i%4]);
   if(i%3)put(X-4,h*.835,Z+4,w*.68,h*.55,d*.68,a,0x719a55)
 }
}
function lakeStrip(j){
 const t=j/54,w=82+96*max(0,sin(PI*t))**1.3+10*sin(7.1*t),z=DZ-62.74-4*j-76*t*t,x=-58*t-43*sin(PI*t)*t;
 return {x,w,z}
}
civicSigns[494]=['都江堰','DUJIANGYAN   /   07','#304954','#ffdf8a'];
civicSigns[495]=['七号电站','DUJIANGYAN    07','#263749','#f3d089'];
function damReserve(){
 const z0=DZ-61.25;
 let key=31567;
 const R=()=>((key=Math.imul(key,1664525)+1013904223|0)>>>0)/4294967296;
 const rock=[0x69735b,0x717565,0x787c65,0x8c8573],pine=[0x4a763b,0x356047,0x60804b,0x476640,0x789c4b];
 const clump=(x,z,y,r)=>{
    decor(x,y,z,r*1.29,r,r*1.45,pine[~~(R()*5)],52,R(),0,R()*.46-.23,1,1,1,hills)
 };
 const cone=(x,y,z,w,h,d,id)=>{
    decor(x,y,z,w,h,d,id,52,R(),R()*.09,R()*.19,2.92,3,1,hills)
 };
 for(let s of [-1,1]){
   for(let j=3;j<=54;j+=2){
      const K=lakeStrip(j),x=K.x+s*(K.w*.5+16),z=K.z;
      const H=29+5*R()+16*R()*R();
      cone(x,6.77,z,48,H,49,rock[j%4]);
      cone(x+s*25,4,z-5,58,54+R()*12,55,rock[~~(R()*4)]);
      if(j>9)cone(x+s*56,5,z-6,72,47+R()*32,81,0x677a47);
      for(let i=0;i<5;i++)clump(x+s*R()*37+1.26,z-9+R()*18,H*.46+4+R()*5,9.7+R()*14)
   }
   for(let j=0;j<5;j++){
      const x=s*(86+j*14),z=north-(j*.87+1)*22;
      cone(x,2,z,62,37+R()*14,64,0x787865);
      for(let i=0;i<6;i++)clump(x+s*R()*19,z-11+R()*23,18+R()*3,8+R()*15)
   }
 }
 for(let i=0;i<11;i++){
    let x=-158+i*22;
    cone(x,2.25,north-265,80,50+R()*55,68,0x60714e);
    for(let j=0;j<9;j++)clump(x+R()*24,north-245-R()*51,18+R()*12,7+R()*20)
 }
 // Protected scenic extension following the route of the Jin outside the city.
 for(let k=0;k<=13;k++){
    const z=north-27-35*k,u=223+sin(.542*k)*38+7.45*k;
    for(let s of [-1,1])for(let i=0;i<7;i++)clump(u+s*(128+R()*37),z-R()*37,4+R()*3,9+R()*15)
 }
 for(let s of [-1,1]){
    // Sectioned training basin curbs channel a breach. Each section has independent collision.
    for(let j=0;j<7;j++){
       const x=s*(33.37+j*.18),z=z0+13+7.68*j;
       let q=piece(null,'trim',x,.59,z,1.19,1.18,7.64,0x96a3a3,48);
       form(q,x,1.23,z,1.27,.181,7.646,0xc3c4ba,48);
       for(const a of [-1,1])form(q,x,1.67,z+a*3.17,.148,.768,.162,0x334952,4);
       form(q,x,2,z,.156,.139,7.65,0xf7c463,4);
       form(q,x,1.67,z,.126,.083,7.65,0x505756,4);
       if(j%2===0)form(q,x,2.118,z+.42,.21,.17,1.026,0xffbd42,7)
    }
    const x=s*54.8,z=z0+43.16;
    const [u,v]=refPixel(92,x,z);
    const bd=pavilionAt(92,u,v,24.6,17.3,s>0?9.45:5.7,'七号电站 · '+(s>0?'集控楼':'配电房'),{
       side:s>0?3:1,floors:s>0?2:1,frame:0xd1c8ad,skin:185,dark:0x2c424d,dense:1,sign:495,roof:false,trim:1,cap:0x819192
    });
    for(let x0 of [-6,0,6]){
       const q=blockAt(bd,bd.levels-1,'trim',x0,bd.H+1.21,-2.9,3.36,2.42,6.1,0x4f6666,49);
       band(bd,q,x0,bd.H+2.43,-2.9,3.45,.143,6.197,0x6e8791,4);
       band(bd,q,x0,bd.H+2.54,-2.9,2.63,.21,2.63,0x3c5254,4,0,0,0,1,1,pillars)
    }
    for(let j=0;j<5;j++){
      const x=s*40.791,z=z0+14+j*19;
      const a=piece(null,'pole',x,4.86,z,.293,9.72,.293,0x40505c,4);
      form(a,x,9.72,z,3.15,.27,.48,0x263644);
      form(a,x,9.56,z,2.6,.116,.432,0xffeca9,7);
      form(a,x,1.33,z,.52,2.68,.53,0x3d5158,4)
    }
 }
 const x=-24.63,z=z0+66.01;
 const p=piece(null,'trim',x,1.35,z,9.17,2.7,.854,0x28343c,4);
 form(p,x,1.43,z+.453,8.79,2.34,.107,0xffffff,494);
 for(let y of [.15,2.61])form(p,x,y,z+.488,9.18,.112,.128,0xfbc94c,4);
 for(let i=-5;i<=5;i++)if(i!==0){
    const x=i*6.36,pl=piece(null,'trim',x,19.31,z0+.94,6.271,.227,1.946,0x334755,4);
    form(pl,x,19.146,z0+1.91,6.27,.103,.086,0xffad50,7)
 }
}
plantYard(92,530,25,646,120,({path,box,circle,rect,pavers,radar})=>{
 const yard=radar?'#576566':'#a5a497',deck=radar?'#566b75':'#626d73',line=radar?'#9ba790':'#f6d79b';
 const X=592.54,Z=34.45;
 box(X,Z+7.75,36.17,20.75,yard);
 box(X,Z+12.8,19.45,18.73,deck);box(X,Z+21.515,27.53,10.31,yard);
 path(yard,9.53,[X,Z+14],[X,Z+37],[579,84],[570,104],[566,115]);
 for(let s of [-1,1]){
   path(yard,6.67,[X+s*12.86,Z+8],[X+s*13.49,Z+19],[X+s*4,Z+29]);
   path(line,.29,[X+s*7.61,Z+3],[X+s*7.62,Z+15],[X+s*4.23,Z+18]);
   for(let j=0;j<7;j++)box(X+s*(2.2+j*.67),Z+14.98,.3,2.44,line,s*.72)
 }
 if(!radar)for(let i=-4;i<=4;i++){
    box(X+i*1.77,Z+1.26,.169,1.86,'#7b8b87');
    for(let j=1;j<=3;j++)box(X+i*1.77,Z+2.3*j+2.031,.38,.136,'#b7beba')
 }
},1);
breezeway(92,8.31,[592.54,47.5],[592.6,69.11],[579,84],[570.2,104],[566,116]);
breezeway(92,7.09,[592.54,66.77],[607.8,66.3],[626.5,59.8],[638.94,61.36]);

// Jincheng Lake and the triangular meadows between Gui Stream and the third ring.
function northwestLakes(){
 if(typeof RiverSport!=='undefined')RiverSport.lakes();
 for(let outline of [
   [[50,150,157],[53,145,162],[58,142,166],[64,136,173],[70,131,180],[76,127,186],[83,129,189],[89,136,184],[92,152,182],[96,163,177],[98,170,173]],
   [[134,128,132],[136,124,144],[139,119,162],[144,116,177],[148,118,183],[153,135,192],[158,153,195],[162,166,193],[166,179,190],[167,184,189]]
 ]){
   const q=spline(outline.map(([z,x,X])=>[...gp(88,(x+X)/2,z),(X-x)*refPoints[88][2]]),4.3);
   shoreRow(q);riverRows[riverRows.length-1].planted=true;parkWaterways.push(q)
 }
}
function lawnCompound(ref,x,z,X,Z,count=0,meadow=true){
 const C=meadow?'#739550':'#b0ab9b';
 const W=X-x,H=Z-z,trim=.027*min(H,W),sx=refPoints[ref][2];
 plantYard(ref,x,z,X,Z,({path,rect,box,circle,radar})=>{
   const P=radar?'#476354':C,G=radar?'#58736a':'#cbc5a7',line=radar?'#385c53':'#6d904b';
   rect(x,z,X,Z,P);
   const at=(i,j)=>[x+i*W,z+j*H];
   for(let j=0;j<count;j++){
     const left=.115+.765*abs(sin(j*7.77+x)),top=.087+.812*abs(cos((j+1)*1.471+z)),r=.042+abs(cos(5.742*j))*.056;
     circle(...at(left,top),r*W,r*H,j%3?line:radar?'#4f755e':'#97ab6e')
   }
   path(G,2.689/sx,at(.03,.518),at(.235,.37),at(.45,.511),at(.74,.521),at(1,.422));
   path(G,2.269/sx,at(.462,.003),at(.452,.516),at(.341,.76),at(.516,1));
   path(G,3.577/sx,at(.08,.083),at(.863,.068),at(.96,.141),at(.961,.843),at(.862,.937),at(.11,.935),at(.045,.861),at(.045,.163),at(.08,.083));
   if(count>5){circle(...at(.45,.511),trim*1.79,trim*1.79,G);circle(...at(.45,.511),trim*.8,trim*.8,line)}
 })
}
for(let Q of [
 [92,49,294,84,347,8],[92,96,307,200,350,31],[92,59,125,103,182,13],[92,119,125,207,181,17],
 [92,120,198,206,261,9],[92,54,195,101,239,12],[88,125,31,204,127,52],[88,463,97,541,138,12],
 [88,124,175,199,251,12],[88,612,212,663,253,25],[88,644,162,691,189,5],[88,666,132,699,157,7],
 [92,707,82,863,117,29],[92,744,186,866,236,5,0],[92,730,255,860,351,50],
 [88,580,86,612,112,8],[88,575,145,593,157,8],[88,135,261,195,313,7]
])lawnCompound(...Q);
plantYard(88,120,29,246,253,({path,box,circle,radar})=>{
   const P=radar?'#49664f':'#698950',T=radar?'#526054':'#b9b794',G=radar?'#597361':'#d1b492';
   for(const [x,z,w,d] of [[166,43,43,8],[164,76,46,29],[189,116,12,13],[146,106,25,11],[176,157,24,7],[224,226,13,16]]){
      circle(x,z,w,d,P);
      circle(x,z,w-1.2,d-1,G,0,.412)
   }
   path(T,1.1,[124,35],[171,48],[185,54],[197,69],[198,85],[182,105],[158,107],[138,97],[127,86]);
   path(T,.82,[205,40],[198,46],[182,51],[148,40],[124,42]);
   path(G,.94,[208,46],[212,62],[204,82],[197,105],[172,110],[143,105],[128,110]);
   path(G,1.35,[159,31],[172,40],[193,58],[209,83],[197,108],[202,125],[199,144],[198,166],[189,177]);
   path(G,.724,[125,114],[155,128],[192,143],[183,152],[164,160],[128,165]);
   path(T,.635,[210,172],[222,184],[217,201],[236,217],[220,227],[224,247]);
   // Country club putting circles and sports campus lanes
   for(let i=0;i<17;i++)circle(154+34*cos(i*2.2),64+26.15*sin(i*2.2),1.857,1.235,radar?P:'#8fba5d');
   circle(83.65+63,203.1,13.866,7.98,T,0,2.57);
   circle(146.65,203.1,10.33,5.67,P)
});
plantYard(88,457,31,705,245,({path,rect,circle,radar})=>{
   const G=radar?'#425e49':'#688f49',L=radar?'#506959':'#83a461',P=radar?'#668271':'#c9be96';
   path(G,12.88,[462,81],[499,97],[533,102],[551,124],[537,136],[491,138],[463,136]);
   path(G,7.65,[454,81],[479,88],[501,96],[515,105],[527,120],[525,135]);
   path(P,1.19,[458,121],[502,116],[521,120],[531,116],[527,100]);
   path(P,1.44,[458,80],[462,108],[483,130],[527,136],[554,124]);
   path(L,7.97,[579,118],[586,111],[599,110],[606,116],[596,120],[578,122]);
   path(P,.846,[573,115],[582,111],[601,108],[606,112],[597,121],[577,121],[573,115]);
   path(P,1.28,[570,135],[584,134],[607,129],[624,120],[638,105],[644,90],[650,84],[667,82]);
   for(let x=658;x<699;x+=10.4)for(let z=51;z<106;z+=7.3){
      if(z>97||z>80&&x>687||x<667&&z<71)continue;
      rect(x,z,x+9.97,z+6.97,radar?L:['#aca269','#99995c','#aa9565','#9ca361'][~~(x*41+z*17)%4])
   }
   path(P,1.38,[662,39],[652,56],[657,82],[660,101],[681,105],[694,102],[706,100]);
   path(P,.69,[644,152],[639,136],[655,136],[665,140],[689,133],[701,144])
});
for(let Q of [
  [92,10.44,[90.2,286],[90.4,333.7],[90.7,357]],
  [92,7.08,[205,304],[150,306],[88.9,307],[51,309]],
  [92,7.54,[124,306],[124.31,343],[95.32,347],[90.6,353]],
  [92,6.85,[102,86],[102,117],[106,151],[107,188]],
  [92,6.81,[214,127],[146,128],[111,127],[51,127]],
  [92,7.06,[270,168],[219,168]],
  [92,9.028,[318,227],[365,226],[417,225]],
  [92,8.98,[486,144],[532.3,143],[634,141]],
  [92,10.18,[725,96],[738.8,97],[775,97.7],[841,97],[869,97]],
  [92,11.65,[816,27],[820,122],[823,177],[823,245],[813,284],[798,324],[782,339],[769,364]],
  [92,6.79,[750,217],[778,218],[850,216],[864,219]],
  [88,8.86,[654,21],[654,61],[652,78],[651,99],[650,119],[648,155],[633,170],[619,201]],
  [88,7.81,[562,190],[580,169],[590,161],[592,137],[572,144]],
  [88,6.73,[550,96],[558,105],[583,102],[590,111],[610,107]],
  [88,7.39,[684,186],[670,180],[671,163],[678,157],[686,155],[701,162]],
  [88,7.3,[614,204],[629,219],[621,233],[641,248],[649,250]],
  [88,7.24,[157,254],[154,222],[154,184],[174,175.4],[191,176.5],[204,178]],
  [88,7.94,[167,256],[169,220],[175,202],[187,177]],
  [88,8.19,[204,211],[185,206],[153,195],[128,188]],
  [88,10.64,[131,218],[170,223],[204,230]]
])breezeway(...Q);
for(let slot of [[88,653.32,190,'锦江 · 河东场',0],[88,660.49,190,'锦江 · 东二场',1],[88,653.32,194,'锦江 · 三号场',0],[88,660.49,194,'锦江 · 四号场',1]]){
 courtSites.push(slot);pitchDesign(slot)
}
function eastNorthBlocks(row,array){
 const t=.021,I=88;
 const R=(name,style,f,w,d,pts,a=t,adapt=1)=>row(I,name,style,f,w,d,a,pts,adapt);
 const A=(name,style,f,w,d,x,z,j=.269,a=t,skip=null)=>array(I,name,style,f,w,d,a,x,z,j,skip);
 // Small east bank compounds, lake neighbourhoods and Jin Yue.
 row(92,'南苑 · 庭院','ivory',20,46.13,18.6,t,[
   [106.8,317.91],[137,316.16],[161,316.21],[188,313.89],[108,339.77],[135,338.28],[180.91,336.96],[190.31,355.44],
   [107,355.57],[118.59,365.55],[145,361.11],[166.47,350.35],[162.63,365.15],[181,365.63]
 ]);
 row(92,'桔子酒店','ink',16,52,32,t,[[140.51,296.36],[156.8,296,16],[182.74,295.14,5,t,71.62,21.44,'white']]);
 row(92,'锦悦小区','ash',12,48,16,.039,[[60,296,15],[74,297],[67,319],[75.3,335.16],[59,343]]);
 R('锦城湖 · 接待中心','white',2,56.29,22.54,[[195.45,74.57,2,-.542,40,21],[228.58,94,4,-.321,51,60,'gold']]);
 R('锦城湖 · 游客中心','white',4,68.69,30,[[223.65,118.63,4,-.276],[217.5,186.12,3,-.16,39.39,37.31,'warm']]);
 R('城际酒店','fog',22,36.45,43.48,[[196.28,216.5,22,-.217]]);
 R('锦城湖畔 · 住宅','clay',25,40,21,[[148.8,241.21],[161,240.76,27],[181.34,238.47],[194.14,244.34],[198.83,237.69]]);
 R('锦城湖畔 · 一期','ivory',26,53.27,19.72,[[183.8,181.3],[192.43,188.19],[190.42,197.49],[162.95,185.26],[157.72,192.79],[169.94,207.4],[184.93,211.05],[161.54,215.37]],-.282,2);
 R('天府中学 · 锦城湖校区','warm',5,71.3,19.57,[[137.89,185.51,5,-.16],[138.12,196.46,6,-.206],[139,208],[139,215.85]]);
 R('锦江绿道 · 市民中心','pearl',4,53,23.3,[[570.7,92.11,5,-.16],[583.46,98.51,3,-.321,49,27],[589.67,89.41,6,.291],[600,97.41,5,-.58],[575.66,103.31,4,-.179],[591.94,102,4,.218]]);
 R('锦江绿道 · 驿站','gold',2,28,18,[[577,148.13],[590,140.44,2,.15],[649.85,139.48,2,-.174],[684,95,2,.236]]);
 R('球场 · 运动馆','blue',3,80.21,42.76,[[656.44,171.45,4,-.171],[687.4,185.21,3,-.243,67.1,35.21],[683.4,166.72,2,-.222,67.65,20.38,'white'],[643,187.72,3,1.243,72.1,21.12,'pearl']]);
 R('怡丰花园','ash',14,32.11,17.81,[[605.89,217.26,14,.357],[613.34,215.58],[607,227.49,15,.069],[615.96,224.1,14,.069],[618.9,234.76,12,-.743],[623.82,245.83,11,-.719],[630.33,239.4,16,-.719],[638.5,233.55,15,.803],[637.82,223.51,15,.571],[629.44,232.4,14,.707],[645.4,241.9,14,.419],[649.31,229.06,14,.334]]);
 R('府河东岸公寓','ivory',19,45.33,16.77,[[654,219],[655,229.55,18,.28],[659,241.71,16,.28],[670,237,18,.22],[671.27,226.86,18,.22],[670.69,217.74,22],[696,217.93,25],[690.64,229.5,16],[699,233.4,20]]);
 R('住宅 · 龙湖景','ivory',19,40.81,16.44,[[617,269.68,18,-.685],[625.3,276.37,18,-.69],[628.68,286.5,18,-.684],[639.54,286,16,.649],[641.31,299.41,19,-.77],[651.71,302.87,21,-.76],[657.15,317.61,18,-.724],[623.4,331.81,15,.522]]);
 for(const p of [
   [92,719,259,861,383,307,121,1.389],[92,748,122,866,174,149,31,1.147],
   [88,126,31,219,127,463,19,1.448],[88,130,129,234,173,237,71,1.39],
   [88,208,175,232,248,79,96,1.296],[88,139,186,203,248,99,1213,1.18],
   [88,465,92,550,139,468,33,1.457],[88,545,95,617,130,137,187,1.348],
   [88,628,117,703,180,188,42,1.243],[88,613,215,675,261,114,41,1.258],
   [88,576,149,602,188,57,23,1.36],[88,607,268,656,349,124,882,1.291]
 ])grove(...p);
 for(const p of [
   [92,202,288,194,359],[92,98,376,198,377],[92,66,320,151,318],[92,674,114,855,111],
   [88,688,21,621,26],[88,667,36,647,103],[88,128,22,221,24],[88,131,37,213,40],
   [88,187,171,201,136],[88,206.83,98,193.07,139],[88,201,139,198,244],[88,211,161,211,251],
   [88,569,201.23,558,188],[88,657,133,688,126],[88,587,212,634,213],[88,643,199,692,199],
   [88,203,251,128,253],[88,223,133,213,102],[88,657,201,700,201]
 ])hedgerow(...p,1.238,64,9.096)
}

Object.assign(civicSigns,{
 496:['两江国际','LIANGJIANG INTERNATIONAL','#273947','#e9e2b7'],
 497:['先锋 · 若水居','R U O   S H U I','#58514b','#ede7c8'],
 498:['美仑美奂酒店','MADISON   /   CHENGDU','#343441','#eee1cd'],
 499:['保利国际广场','POLY INTERNATIONAL PLAZA','#304052','#d9edfa'],
 500:['金控时代广场','FINANCIAL TIMES PLAZA','#1f344a','#eae9ce'],
 501:['星宸国际','XINGCHEN   /   CENTRAL','#5d544c','#fff5de'],
 502:['航天城上城','AEROSPACE   /   CITY','#363746','#dee8e8'],
 503:['保利 · 时光里','P O L Y    /    W A L K','#683645','#ffe3b5'],
 504:['锦城湖公园','JINCHENG LAKE','#34513c','#f0efd1'],
 505:['盛邦街','SHENGBANG ST','#18744d','#ffffff'],
 506:['益州大道','YIZHOU AVE','#18744d','#fffdfa']
});
// Two split arcs descending into a shared garden. Glass bays, end walls, fins, cut roofs
// remain independently removable. There is no collision box over the internal walk.
function chengduCollaboration(){
 const [x,z]=gp(42,151.26,335.88),a=.068,N=21;
 const R=69.34,S=53.23,D=20.44;
 const glass=0xd8ebf4,frame=0xebece6,end=0xd4d9d4;
 for(const j of [0,1]){
   const name='高新创合中心 · '+(j?'北翼':'南翼');
   const b=site(name,x,z,R*2,S*2,65,3,a,'splitArc');
   const start=.996+j*PI,endT=3.77+j*PI,at=k=>start+(endT-start)*k/N;
   const gap=q=>D*(q<.02?1:.988);
   const Q=(t,r=0)=>[(R-r)*cos(t),(S-r)*sin(t)];
   // Roof falls to the south, following the height of the northern and southern streets.
   const roof=t=>51.535-14.01*sin(t)-1.287*cos(t);
   b.poly=[...Array.from({length:N+1},(_,k)=>Q(at(N-k))),...Array.from({length:N+1},(_,k)=>Q(at(k),D))];
   const level=(k,i)=>i===0?0:i===1?8.92:i===2?24.973:roof(at(k));
   const F=i=>max(1,round((level(i,3)-level(i,2))/4.068));
   for(let i=0;i<N;i++){
      const A=at(i),B=at(i+1),P=Q(A),T=Q(B),M=Q(A,D),U=Q(B,D),a=(A+B)*.5,inside=Q(a,D*.5);
      for(let l=0;l<3;l++){
         const low=level(i,l),hA=level(i,l+1),hB=level(i+1,l+1),top=(hA+hB)*.5,dy=min(hA,hB)-low;
         for(let inner=0;inner<2;inner++){
            const L=inner?M:T,E=inner?U:P,f=TianfuSky.ribbonSide(b,L,E),W=f.len;
            const panes=l===0?2:l===1?4:F(i);
            let base=low;
            if(!l&&(i===5||i===15)){arcadeDoor(f,l,0,W,6.3,inner?0:361,frame);base=6.3}
            const o=towerStrip(f,l,'wall',0,(min(hA,hB)+base)*.5,W+.073,min(hA,hB)-base,l?185:183,panes,l?1.655:1.816,l?glass:0xa7bdc8,.5,-.169);
            if(l===2){
               if(abs(hA-hB)>.001){
                  const v=inner?hA:hB,w=inner?hB:hA;
                  const q=[L[0],min(v,w),L[1]],r=[E[0],min(v,w),E[1]],p=v>w?[L[0],v,L[1]]:[E[0],w,E[1]];
                  triPanel(b,o,q,r,p,0x96b4be,4)
               }
               for(let y of [0,.834])longBeam(b,o,P[0]*(1-inner)+M[0]*inner,hA-y,P[1]*(1-inner)+M[1]*inner,T[0]*(1-inner)+U[0]*inner,hB-y,T[1]*(1-inner)+U[1]*inner,y?.186:.595,frame);
               if(!inner&&i===11)f.board(2,0,top-5.07,.733,10.72,2.58,361,0x274359)
            }
            if(l<2){
               f.trim(o,0,top-.191,.221,W+.341,.43,.882,frame,48);
               f.light(o,0,top-.441,.593,W+.082,.098,.083,0xd1e2ed,0xd7edff)
            }
            for(let m=0;m<=(inner?0:2);m++)f.trim(o,(-.5+m/3)*W,low+dy*.5,.067,.125,dy,.262,m?0xcdd7dc:frame,4)
         }
         if(i===0||i===N-1){
            const f=TianfuSky.ribbonSide(b,...(i?[U,T]:[P,M]));
            const top=i?hB:hA;
            const o=towerStrip(f,l,'wall',0,.5*(top+low),f.len,top-low,184,l?l===1?4:F(i):2,1.821,0xc8dada);
            for(let k of [-1,1]){
               f.trim(o,k*(f.len*.5-.377),.5*(top+low),.05,1.03,top-low,.726,frame,4);
               f.light(o,k*(f.len*.5-.231),.5*(top+low),.424,.075,top-low,.084,0xfffefe,0xfdf2cc)
            }
            for(let h=low+1.31;h<top-.451;h+=2.03)f.trim(o,0,h,.183,f.len,.173,.501,frame,4)
         }
         if(i%3===1){
           const o=blockAt(b,l,'core',inside[0],low+.5*(top-low),inside[1],.984,top-low,1.652,0xb0b8b6,48,-a)
         }
         const L=Q((B+A)/2,D*.5),w=hypot(T[0]-P[0],T[1]-P[1]),r=hypot(P[0]-M[0],P[1]-M[1]);
         const mat=blockAt(b,l,'floor',L[0],min(hA,hB)-.27,L[1],r*.901,.367,w*.81,end,48,-a);
         const tri=(p,y)=>[p[0],y,p[1]];
         triPanel(b,mat,tri(P,hA),tri(T,hB),tri(U,hB),l===2?0xb6c3c6:end,48);
         triPanel(b,mat,tri(M,hA),tri(P,hA),tri(U,hB),l===2?0xb6c3c6:end,48);
         if(l===2)for(let m=0;m<3;m++){
            const p=Q(mix(A,B,m/3),.321),u=Q(mix(A,B,m/3),D-.349),h=mix(hA,hB,m/3)+.17;
            longBeam(b,mat,p[0],h,p[1],u[0],h,u[1],.313,frame);
            if(m===1&&i%3===1)longBeam(b,mat,p[0],h+.218,p[1],u[0],h+.218,u[1],.107,0xdbfaff,7)
         }
      }
   }
 }
 // Alternating planted beds on the edge of the elliptical plaza.
 for(let j of [0,1])for(let k=0;k<14;k++){
   const v=1.159+PI*j+.174*k,dx=37.87*cos(v),dz=23.356*sin(v);
   if(k%4!==0){
     compactTree(x+dx,z+dz,.856+.15*cos(k),k+7);
     const a=-atan2(23.356*cos(v),-37.87*sin(v));
     const q=piece(null,'trim',x+dx,.316,z+dz,4.811,.483,1.95,0xbeb7a6,48,0,a);
     form(q,x+dx,.764,z+dz,4.277,.516,1.69,0x679442,52,a)
   }else{
     const a=atan2(-dx,-dz);
     if(typeof addOutdoorSeat==='function'){
       const o=piece(null,'bench',x+dx,.29,z+dz,3.311,.567,.867,0x826346,51,0,a);
       addOutdoorSeat(o,a,'创合庭院')
     }
   }
 }
 kioskSign(42,195,397,7.125,.307,361)
}
plantYard(42,34,243,267,411,({box,rect,circle,path,pavers,radar})=>{
 const C=radar?'#526263':'#b5b4aa',P=radar?'#4c7065':'#729951';
 rect(43,247,260,403,C);pavers(44,251,258,398,'#999d98',2.97);
 for(let k=0;k<4;k++)circle(151,336,108-k*6,78-k*4,k%2?C:'#999b8c',.068,1.32);
 circle(151,336,59,40,P,.068);
 for(let k=0;k<6;k++)circle(151,336,46+k,29+k*.892,k%2?C:'#acc295',.068,.74);
 path(C,8.41,[89,242],[94,279],[114,311],[151,343],[216,376],[242,412]);
 path('#dcdace',4.97,[94,287],[113,325],[152,350],[181,357],[224,376],[262,395]);
 circle(151,336,36.2,22,C,.068);circle(151,336,17.22,11.17,'#aac2bc',.068);
 for(let k of [-1,1])box(151+k*12,336-k*11,17,3.23,'#6d915c',.36)
});
breezeway(42,10.66,[30,28],[33,229],[34,414],[38,641],[45,866],[46,1035]);
breezeway(42,9.14,[36,414],[3,428],[-48,502],[-181,500],[-316,502],[-418,501]);
breezeway(42,12.3,[38,628],[18,608],[-77,598],[-138,607],[-232,618],[-317,618],[-427,622]);
breezeway(42,8.86,[183,235],[3,241],[-138,248],[-316,247],[-425,246]);
breezeway(42,7.41,[32,865],[-90,865],[-206,874],[-326,871],[-429,878]);
breezeway(42,7.1,[35,664],[146,639],[262,625],[277,619],[463,605],[508,600]);
breezeway(42,6.86,[-188,503],[-193,383],[-193,250],[-195,215],[-195,138],[-195,45]);
breezeway(42,6.94,[-27,423],[-36,338],[-43,267],[-47,228],[-47,50]);
breezeway(42,6.32,[-162,874],[-166,790],[-203,664],[-196,611]);
breezeway(42,5.94,[-49,1034],[-43,925],[-56,861],[-59,749],[-67,663],[-81,608]);

// Dabang/Dayuan group. The open lawn in front of the office is kept clear of an unbuilt tower.
function dayuanGroup(){
 chengduCollaboration();
 const O=(u,v,w,d,h,f,name,skin,sign=0,rot=.018,options={})=>
 cornerOffice(42,u,v,w,d,h,f,name,{skin,side:0,sign,poster:sign,rot,arcs:1,rad:min(2.4,min(w,d)*.08),floorsPer:5,stepW:16,frame:0xd9ddd8,top:0xc0c7ca,glass:0xedf4f8,lip:.17,edge:true,...options});
 const L=(x,z,w,d,F,title,skin=185,side=0,rot=.017,sign=0)=>{
    return pavilionAt(42,x,z,w,d,F*4.37,title,{skin,dense:0,trim:1,side,rot,floors:F,retail:1,cap:0xc7ccd1,frame:0xd3d6d7,sign,banding:.216,pent:0})
 };
 // White ceramic grid and a recessed glass seam on the Yizhou junction.
 for(let i=0;i<2;i++){
   const W=43.36,D=40.91,H=i?167.25:179.55;
   const b=O(i?-86:-158.22,i?148:98,W,D,H,i?42:43,'两江国际 · '+(i?'B':'A')+' 座',186,496,.018,{rad:1.404,side:i?1:3,lip:.108,clad:1.53,stepW:17.94,light:true});
   for(let s of [-1,1])for(let l=0;l<b.levels;l++){
      const h0=floor(l*b.storeys/b.levels)*H/b.storeys,h1=floor((l+1)*b.storeys/b.levels)*H/b.storeys,dy=h1-h0;
      const f=streetSide(b,s===1?0:2),off=W*.303;
      const v=towerStrip(f,l,'trim',off,(h1+h0)*.5,6.42,dy,185,round(dy/4.1),1.67,0x9bacb8,.875,.349);
      f.trim(v,off-3.106,(h1+h0)*.5,.771,.176,dy,.268,0xedf0eb,4);
      f.trim(v,off+3.106,(h1+h0)*.5,.771,.176,dy,.268,0xedf0eb,4)
   }
 }
 L(-124,203,96,18.336,4,'两江国际 · 商业裙楼',185,0);
 L(-137,155,30,34.3,4,'两江国际 · 大堂',186,3);
 L(-92,78,33.189,37.451,5,'两江国际 · 商务中心',185,2);
 O(-256,104,41.38,43.32,134.55,31,'两江国际 · 西塔',185,496,.026,{side:3,bar:2.71});
 O(-265,190,37.14,40.73,121.9,28,'两江国际 · 商务楼',186,0,.022,{side:3});
 // Asymmetric commercial base, stone fins and light shelves.
 const residence=O(187,119,80,29.774,157.73,43,'先锋 · 若水居',185,497,.595,{clad:1.79,bar:2.82,rad:2.1,arcs:2,frame:0xc4b598,light:true,stepW:13.9});
 const hotel=O(103.223,183.774,43.179,26.29,99.14,25,'美仑美奂酒店',187,498,.57,{clad:1.86,bar:2.332,frame:0xdcc9b1});
 L(220,190,53.31,37.18,5,'先锋 · 若水居商业街',183,0,.008,497);
 L(160,195,42.61,14.82,5,'美仑商业 · 连廊',184,1,.93);
 const plate=streetSide(residence,2);
 for(let l=0;l<residence.levels;l++){
    const H=residence.step,Y=H*(l+.5);
    for(let m=-2;m<=2;m++){
      const p=plate.put(l,'trim',m*14.45,Y,.413,2.784,H,.906,0xbaa579,48);
      plate.trim(p,m*14.45,Y,.94,2.183,H,.17,0xacb9c9,6)
    }
 }
 // Xingchen: four slender glass blocks around the lower plaza.
 for(let [i,x,z,H] of [[0,-251.34,302.1,99.37],[1,-239.06,414.673,99.34],[2,-145.81,329.88,111.48],[3,-152.1,430.37,103.81]]){
   const a=O(x,z,35.63,33.944,H,i<2?26:round(H/4.01),'星宸国际 · '+(i+1)+' 栋',183,i?0:501,.017,{side:i>1?1:3,edge:true,frame:0x746f68,glass:0xd5cdc9,bar:1.92});
   for(let m of [0,1,2,3]){
     const f=streetSide(a,m);
     for(let l=0;l<a.levels;l++){
        const h=a.step,y=h*(l+.5),o=f.put(l,'trim',0,y,.416,.374,h,.647,0x74685d,4);
        for(let v of [-2,-1,1,2])f.trim(o,6.085*v,y,.257,.326,h,.621,0xb3a687,4);
        if(l===a.levels-1)f.light(o,0,a.H+.194,.121,f.len-.37,.113,.13,0xffefd4,0xffce91)
     }
   }
 }
 L(-249,366,45.68,32.59,5,'星宸国际 · 商业长街',187,3,.111,501);
 L(-156,377,43.76,24.09,4,'星宸国际 · 创业广场',183,1);
 L(-181,557,89.89,23.669,4,'航天城上城 · 商业街',68,2,.027,502);
 O(-263,550.47,33.6,44.71,100.22,23,'航天城上城 · 高层办公',184,502,.017,{side:3,rad:2.12,frame:0xa2acae});
 O(-79,547,34.82,41.32,123.9,30,'航天城上城 · 东座',184,502,.422,{side:0,rad:2.46,clad:3.107});
 O(88,580.23,33.424,40.7,73.6,18,'朗丽兹酒店',187,0,.03,{side:0,bar:4.63,clad:2.198,glass:0xe6decf});
 L(121,466,47,40.51,4,'航天城 · 云台',184,0);
 for(let [x,z,w,d,a] of [[206,468,56.91,36.71,.335],[228.5,531,40.47,33.3,.134],[153,540,58.47,48.71,-.049],[186,594,35.99,23.697,.244]]){
   const b=L(x,z,w,d,5,'保利时光里 · 文化商业',184,2,a,x>220?503:0);
   let W=w*.44,D=d*.46,y=b.H+.23;
   const q=blockAt(b,b.levels-1,'trim',0,y,0,W,.46,D,0x495865,4,.132);
   for(let s of [-1,1])longBeam(b,q,s*.5*W,y+.412,-.5*D,-s*.5*W,y+.412,.5*D,.672,0xe6e4de)
 }
 L(95,776.33,47.64,69.73,6,'保利国际广场 · 商业楼',183,0,.012,499);
 const poly=O(233.36,773.616,51.863,50.318,177.55,42,'保利国际广场 · 二期',185,499,.023,{rad:4.79,arcs:3,frame:0xd2dce0,glass:0xbdd1df,edge:true,side:1,lip:.221,light:true});
 for(let k=0;k<4;k++){
   const f=streetSide(poly,k),l=poly.levels-1;
   for(const y of [14,27,39.9]){
      const h=poly.H/42*y,q=f.put(min(l,floor(h/poly.step)),'trim',0,h-1.65,.345,f.len-7.18,3.01,.5,0x526570,49);
      f.trim(q,0,h-.117,.613,f.len-7.075,.23,.407,0xd6dedd);
      f.light(q,0,h-.339,.733,f.len-7.13,.09,.122,0xdef2f6,0x66dfff)
   }
 }
 L(226.487,680.64,49.79,38.217,4,'保利国际 · 北庭',184,0,.026);
 L(164.03,822,36.03,31.38,4,'保利国际 · 画廊',185,0);
 const fin=O(232.1,940.57,43.44,40.58,135.882,32,'金控时代广场 · 东楼',185,500,.024,{side:0,bar:3.23,edge:true});
 O(101.6,941.67,49.55,43.211,119.833,28,'金控时代广场 · 西楼',187,500,.011,{side:0,edge:true});
 L(169.15,939.4,45.381,31.149,4,'金控时代广场 · 商业裙房',187,0,.029,500);
 L(163.38,996,82.331,26.1,5,'金控时代广场 · 南翼',185,0);
 L(114,890,50.183,20.71,4,'金控时代广场 · 北翼',187,2,.023);
 for(const [u,v,d] of [[-231,45,2],[-219,614,3],[-19,862,3],[45,111,1],[260,525,1],[55,719,1],[48,731,1],[-190,795,0],[-43,470,3]]){
   kioskSign(42,u,v,5.431,d*HPI,d===2?496:d===3?506:505)
 }
 for(const r of [[44,237,259,238],[43,433,262,436],[261,82,262,222],[262,261,261,399],[261,460,261,605],[264,672,264,844],[266,828,185,833],[211,854,68,856],[57,908,57,996],[-29,32,-27,202],[-304,53,-316,514],[-297,531,-321,848],[-284,636,-111,638],[-228,841,-87,841],[-205,328,-194,486],[24,338,27,594],[-288,453,-34,453]])hedgerow(42,...r,1.067,313,9.71,1);
}
plantYard(42,-323,25,279,1040,({rect,path,circle,pavers,radar})=>{
 const p=radar?'#53615e':'#b4b4aa',q=radar?'#60746b':'#ddd7c2';
 for(const [x,z,X,Z] of [[44,38,265,219],[-277,52,-79,231],[-291,256,-53,463],[-303,524,-57,588],[46,449,264,617],[48,654,268,838],[56,875,267,1027]]){
    rect(x,z,X,Z,p);pavers(x,z,X,Z,'#a7a598',6.26)
 }
 path('#788e49',13.74,[65,59],[75,173],[167,86],[233,53]);
 rect(79,656,191,731,radar?'#487251':'#719751');path('#d7cbb1',3.58,[70,684],[137,664],[185,710],[176,739],[128,711],[138,657]);
 path('#6b8a41',14.75,[-316,651],[-227,648],[-101,647]);
 for(let [x,z] of [[125,164],[-211,353],[-213,178],[79,490],[153,635],[142,783]]){
   circle(x,z,17.32,15.11,q);circle(x,z,14,12.77,'#95ac8c');
   circle(x,z,8.27,7.98,'#7a9d48')
 }
});

// Along Yizhou. Start and end blocks are the same GCJ-02 aerial frame as the central avenue.
for(const [x,z,X,Z,count=6,r=1] of [
 [196,75,216,109,19],[219,77,248,111,15],[197,117,222,152,8],[225,116,249,152,22],
 [193,164,199,190],[208,165,247,188,20],[220,197,249,242,5,0],[193,202,209,240,10],
 [263,162,289,190,9,0],[264,200,285,216,7],[265,222,287,242,8,0],
 [297,193,311,212,6,0],[297,223,316,241,7],[329,223,353,240,14,0],
 [195,257,210,287,11],[218,257,247,296,12,0],[216,302,247,333,10],
 [264,255,289,284,6,0],[264,294,288,313,6,0],[265,319,286,334,7,0],
 [296,255,321,290,9,0],[294,293,323,333,22],[328,254,357,280,5,0],[327,291,366,307,5,0],[329,315,375,333,8,0],
 [195,348,224,362,3,0],[226,348,250,378,8,0],[223,386,248,420,16],
 [265,345,290,376,4],[297,347,335,377,13,0],[341,345,376,373,6,0],
 [264,386,288,421,8],[298,388,330,422,8,0],[346,387,372,411,0,0]
])lawnCompound(89,x,z,X,Z,count,r);
for(const [w,...p] of [
 [13.5,[218,72],[218,103],[222,122],[226,152],[229,160]],
 [14.42,[192,115],[220,114],[256,113]],[8.45,[214,73],[223,90],[248,90],[256,89]],
 [18.87,[190,161],[206,161],[230,161],[256,161]],
 [16.2,[192,196],[216,195],[252,193]],[8.71,[226,160],[226,175],[228,194],[229,205],[230,226],[230,249]],
 [16.58,[197,154],[200,168],[207,188],[212,198],[213,218],[214,249],[214,276],[214,292],[211,301],[205,309],[199,315],[192,319]],
 [15.78,[211,299],[253,298],[290,297]],[9.51,[226,300],[225,339]],
 [12.62,[211,88],[206,110],[205,127],[213,145]],[8.67,[192,88],[212,98],[216,101]],
 [11.33,[192,133],[213,135],[246,135],[255,135]],
 [14.65,[290,159],[290,191],[291,218],[291,250],[291,298],[291,340]],
 [15.68,[290,218],[267,218],[254,219]],[9.8,[263,192],[288,191]],
 [13.55,[324,218],[324,246],[324,271],[326,311],[326,337]],[13.31,[257,285],[291,285],[323,285],[370,284]],
 [14.96,[325,310],[381,310]],[11.33,[258,314],[291,314],[325,313]],
 [9.89,[342,285],[344,309],[344,338]],
 [14.2,[256,382],[293,382],[338,382],[382,381]],
 [12.46,[293,339],[293,382],[294,427]],[16.28,[337,339],[337,382],[336,427]],
 [12.45,[220,340],[221,378],[221,394],[220,428]],
 [10.8,[193,366],[220,366]],[12.33,[221,381],[240,382],[255,382]],
 [9.34,[294,403],[334,402],[362,402],[376,404]],[8.53,[213,393],[198,424]]
])breezeway(89,w,...p);

function westSideBlocks(row,array){
 const q=.0115,A=(a,b,c,d,e,f,g,h,j=0,k=null)=>array(89,a,b,c,d,e,f,g,h,j,k);
 const C=(name,m,f,W,D,pts,rot=.018,adapt=1)=>row(89,name,m,f,W,D,rot,pts,adapt);
 const route=(n,style,f,w,d,ps)=>row(42,n,style,f,w,d,.013,ps,2);
 route('两江 · 西门商业','white',5,27,45.24,[[-346,85],[-351,156],[-356,211,4,.143,38.98,23.18,'ink'],[-351,292,7,.069,37.96,31.87,'pearl'],[-347,367,5,-.054,32.37,58.61],[-346,456,6,.017,41.89,48.61,'gold']]);
 route('航天城上城 · 西区','ash',21,38.43,24.47,[[-368,541,27,.039],[-347,582,4,.017,52.43,16.27,'olive']]);
 route('香悦城 · 悦公馆','ivory',23,49,24.13,[[-353,707],[-257,701],[-366,793,26],[-333,749,4,.01,90.22,20.27,'warm'],[-249,804,20,.024],[-322,841,3,.01,94.85,23.9,'gold']]);
 route('香悦城 · 公寓','blue',20,46,24.9,[[-140,681,23],[-119,759,22],[-112,828,4,.023,50.83,25.91,'white'],[-12,739,21,1.46,91.87,27.151,'ash'],[-3,838,3,.02,36.03,24.8,'gold']]);
 route('ICON 和郡','ash',26,48.93,20.13,[[-356,917],[-278,931],[-179,927],[-97,915,25],[-332,981,26],[-233,996,26],[-137,985,26],[-3,965,7,1.546,93.58,31,'white']]);
 route('ICON 和郡 · 南庭','ivory',24,47,21.36,[[-342,1092],[-356,1199,25],[-256,1194,25],[-236,1077],[-175,1161],[-106,1201],[-68,1123,25],[24,1167,22],[-150,1075,4,.006,60.86,22.05,'warm']]);
 route('富润国际广场','fog',28,46.24,39.88,[[104,1103,25,.023,37.08,38.23],[226,1106,29,.008,42.35,40.03,'blue'],[125,1183,26,.015,72.126,41.013,'ink'],[219,1194,4,.001,51.79,42.54,'pearl']]);
 A('天悦府','sky',32,47.12,17.72,.041,[200.21,211.8],[79,91,106],1.33);
 A('天悦府 · 中庭','ash',31,43.8,19.36,.034,[227.7,241.33],[80,101,109],.72);
 C('天合 · 汇锦城','ivory',28,45.811,21.13,[[200,120],[212,120],[215.11,129,31,.13],[199,130],[215,141,26,.153],[207,151],[216,153.1],[231,122.5,28,.38],[241,118.7,3,.07,51.17,20.24,'blue'],[242,129,31,-.599],[237.3,141.61,30,-.454],[243,151,28,.694],[233,153,25,.543]]);
 C('华府西苑','clay',18,50.2,17.4,[[214,167],[217,177,18,-.052],[213,185.22,17],[237.88,166.4],[243,174,18,.012],[235,179],[241.2,185.86]]);
 A('华润凤凰城','ivory',32,43.08,20.53,.12,[199.6,207.24],[204,218,232,241],1.2);
 C('益州小学','white',5,65,18.53,[[241.16,198],[240,207.72],[244.51,216,4],[234.85,205.67,4,1.62,43.28,17.11,'warm']]);
 C('天府天玺','pearl',27,38.17,32.86,[[218,207,5,.04,46.88,25.16,'fog'],[221,218],[220,235,24],[236.4,221.56,26],[241.9,230,25],[240.9,241.37,22]]);
 A('复地 · 雍湖湾','clay',30,50.3,18.47,.012,[199.5,209],[261,271,283,296],.812);
 C('翡翠兰庭','ivory',32,44.83,20.71,[[202.5,326.93],[218,327.66],[231,307.38,28],[243.31,309.16,27],[234,323],[244,324],[222,314,5,.037,18.73,52.15,'pearl']]);
 fuchengQuarter();
 C('复地 · 复城国际','fog',29,44.1,31.76,[[241,290,4,.009,81,25.77,'warm'],[223.69,263,29,.442,48.34,39.09,'sky'],[232.61,276,6,.01,32.4,35.13,'warm']]);
 C('软件创新园','pearl',7,72.63,25.51,[[275,258],[280,269,6,-.029,48.19,43.16,'black'],[267.72,274,7,1.566,73.35,18.1],[276.3,280]]);
 C('先进科技研发中心','blue',14,48.38,38.37,[[274,303.7,20,.027,73.94,57.34,'black'],[305,307.7,8,.01,41,32,'fog'],[319,304,8,1.61,80.18,27.33,'white'],[305,323,12,-.023,55,32.15,'ink'],[318,325,14,.011,32.12,46.73,'ink']]);
 C('中粮 · 天府宸悦','ivory',28,51.24,19.83,[[267.55,321.1],[281.24,321.92],[270.3,331.44,31],[281.53,332.34,31]]);
 C('创新时代广场','pearl',28,61.64,35.91,[[307.23,261.79],[316,279,6,0,65.47,22.15,'sky'],[296.8,275.38,4,1.65,63,28.86,'gold'],[303.64,294.5,4,.086,77.69,22.29,'white']]);
 C('川威大厦','black',26,44.71,42.91,[[335.1,263.67],[349.34,264.8,29,.1,36.93,41.62,'gold'],[342,277.2,5,.02,87.72,27.18,'pearl'],[360,278,9,.095,47,38.9,'fog']]);
 C('恒大珺临阁','gold',30,44.195,21.84,[[335.1,296.36],[331.9,305,28],[352,293],[365.88,294,30],[364,305.13],[353,304,4,.02,48.72,26.21,'warm']]);
 C('峰汇中心','blue',27,38.21,41.49,[[335.1,319.9],[334,330.29,23],[352.9,323.96,21],[365.68,319],[369,331.15,24],[354,332,5,.018,60.49,18,'warm']]);
 C('泰合国际金融中心','ink',23,64.38,36.4,[[206.39,352.47,23,.01,64.382,27.187,'ink',95.85],[228.11,354.32,19,.161,49.81,36.45,'pearl',86.9],[241.82,354.08,5,.02,49.7,37.44,'warm'],[235.51,368.65,4,-.05,74.41,48.39,'warm']]);
 C('金融城 · 生产园区','pearl',9,52.28,34.76,[[275,350.55,5,.02,104.7,35.04,'white'],[270,370.6,7],[282,369.88,11],[302,351.8],[315.2,351.3,10],[327.4,359.45,10,1.634,97.5,29.18],[301.72,367.71,8],[316.12,372.8,8,.027,51.66,31.2,'blue']]);
 C('太平洋保险金融大厦','blue',31,55.181,44.529,[[350.6,351.46,28],[366.27,354.11,26],[349.25,368.34,4,.03,79.17,37.91,'fog'],[367.92,369.34,23,.003,46.31,47.23,'black']]);
 C('招银金融中心','olive',23,43.76,38.47,[[270,391],[281.27,394,21],[272.81,411.32,26],[283.56,413.98,20,1.58,77.48,28.84,'pearl'],[302,391.8,21],[324,392,25],[306,413.5,25],[327,417.4,21],[312,390,6,.08,47.82,31.38,'gold'],[318,412,5,.02,42.89,51.55,'fog']]);
 C('财智中心','fog',25,44.57,40.05,[[348.12,391,25],[364.78,391.4,28],[350.37,413.31,5,.015,80,38.16,'white'],[365.23,413.91,23,.67,49.15,22.943,'ink']]);
 C('林荫办公区','sky',12,50.71,29.25,[[233.08,392.71,5],[242.5,402.6,14,1.555],[231,414,11],[207,373,19,-.233],[204.6,386,13,-.348],[202,396.3,13,-.523]]);
 for(const [x,z,X,Z,n,a] of [
  [193,73,254,156,277,1.328],[197,165,256,242,193,1.18],[271,174,318,236,98,1.225],
  [193,257,254,335,291,1.22],[263,257,326,335,146,1.1],[334,255,367,335,107,1.28],
  [193,345,255,427,316,1.345],[262,347,326,422,173,1.077],[342,347,368,417,116,1.377]
 ])grove(89,x,z,X,Z,n,91+x+z,a);
 for(let a of [[249.22,78,249,157],[240.8,198,213.46,196.74],[248,259,249.5,333],[262.79,349,263.2,422],[263.39,233.37,263.11,164],[249.11,352.71,249.32,422.83],[299.15,380,364.288,379.812],[227.2,345.63,253.1,345.13],[348,333.26,375,334.87],[265.13,253.837,308,253.48],[278,247,335,246.09],[291.1,144,292.1,154]])hedgerow(89,...a,1.077,153,8.26);
}

Object.assign(civicSigns,{
 507:['复城国际','F U   C I T Y   /   PLAZA','#34383c','#f5e2a6'],
 508:['银　泰　城','I N T I M E   C I T Y','#1c292d','#f7ffff'],
 509:['天府软件园 G 区','T I A N F U   S O F T W A R E   P A R K','#5f5050','#fffdf7'],
 510:['文化方洲','C U L T U R E   /   P A R K','#296358','#e2feea'],
 511:['南郡七英里','SEVEN    MILES','#675042','#f7ddaa'],
 512:['英伦联邦','B R I T I S H     T O W N','#5e5445','#e5d2aa'],
 513:['锦江慢行道',' /     J I N    R I V E R     /','#375f3c','#fcfff0']
});
function fuchengQuarter(){
 for(let [i,x,z,W,D,a] of [[0,243.91,262.27,48.67,35.69,-.053],[1,242.55,278.71,44.78,38.69,-.071]]){
    const N=7,F=29,H=119.55,rad=i?14.9:15.4,arcs=5,o=roundedOutline(-W*.5,W*.5,-D*.5,D*.5,rad,arcs);
    const b=cornerOffice(89,x,z,W,D,H,F,'复城国际 · '+(i?'南':'北')+'楼',{floorsPer:5,rot:a,arcs,rad,skin:185,frame:0x33434f,glass:0xf3f7f9,poster:0,lip:.079,side:1,edge:true,bar:0,sign:507,pitch:1.572});
    for(let j=0;j<o.length;j++){
       const f=TianfuSky.ribbonSide(b,o[j],o[(j+1)%o.length]),W=f.len;
       if(j%6===0)for(let l=0;l<b.levels;l++)f.put(l,'trim',-W*.5+.206,b.step*(l+.5),.317,.505,b.step,.574,0x30444f,48);
       for(const k of [1,3]){
          const l=k,Y=H*floor((l+1)*F/b.levels)/F;
          const t=f.put(l,'trim',0,Y-.66,.362,W+.23,1.448,.59,0x1d272e,4);
          f.trim(t,0,Y+.118,.62,W+.21,.139,.355,0xc4bdab,48)
       }
    }
 }
 const p=cornerOffice(89,223.96,284.656,31.92,70.56,22.629,5,'复城国际 · 商业廊',{rot:.055,frame:0xd5c4ac,top:0xb1aa98,rad:12.65,arcs:5,skin:183,side:3,poster:507,lip:.594,pitch:1.842,clad:3.05,bar:1.233,light:true});
 kioskSign(89,249.97,273.42,9.16,HPI,507)
}
// West of the software park. The atrium axis is oblique. It opens to the east on a landscaped plaza.
function intimes(){
 const glass=0xdef3f9;
 const wing=(x,z,w,d,rot,type=1,side=0)=>{
    const H=type===1?16.9:type===2?23.84:21;
    const b=cornerOffice(91,x,z,w,d,H,type===1?3:type===2?4:5,'银泰城 · '+(type===1?'街区':'百货'),{rad:min(w,d)*.24,arcs:type===1?1:3,rot,stepW:20.41,pitch:2.156,side,sign:type===1?0:508,poster:type===1?0:508,frame:0xdebfa6,glass,skin:type===1?187:185,bar:type===1?0:3.33,clad:2.024,light:type!==1,edge:true,lip:.687});
    if(type!==1){
       for(const k of [0,2]){
          const f=streetSide(b,k),L=f.len;
          const e=f.put(0,'wall',0,H-5.51,.319,L*.54,7.9,1.273,0xb7a78e,48,L/8.533,1);
          f.trim(e,0,H-1.621,1.177,L*.54,.338,.673,0xbba983,4);
          if(k===0)f.board(0,0,H-5,1.071,min(20,L*.46),3.664,508)
       }
    }
 };
 for(const [x,z,a,H,F] of [[194.68,124.44,.015,92.17,22],[207.26,124.66,.019,82.8,20],[269.42,124.94,.046,106.82,26]]){
    const b=cornerOffice(91,x,z,41.94,40.74,H,F,'银泰城 · 办公楼',{skin:185,frame:0xb6bbbf,top:0x244450,glass:0xcedbdf,arcs:1,rad:.945,poster:508,side:2,rot:a,bar:0,lip:.115,edge:true,pitch:1.298});
    const cap=blockAt(b,b.levels-1,'trim',0,H+1.027,0,b.w-1.677,2.243,b.d-1.868,0x34516b,6,0,6,1);
    band(b,cap,0,H+2.371,0,b.w+.033,.681,b.d+.122,0x6b7a7f,48)
 }
 for(const a of [
    [199.136,137.275,105.21,58.723,.113,2,3],[200.446,150.547,116.37,66.07,.229,2,3],
    [218.452,128.423,44.3,88.44,-.168,2,2],[234.17,125.66,83.51,65.82,.101,3,2],
    [223.984,142.832,60.13,47.03,.302,2],[246.089,142.64,92.167,66.83,.23,3],
    [243.527,156.277,113.78,46.358,.271,2,1],[221.53,156.759,68.53,37.69,.069],
    [209.21,163.153,45,26,.135],[193.41,164.393,76.51,24.21,.181],[257.62,137,33.83,40.53,.471],
    [257.242,125.339,48,44.348,.016],[241.11,175.25,27.488,56.75,-.491]
 ])wing(...a);
 for(let [i,u,v,r] of [[0,206.11,160.339,4.115],[1,230.831,151.297,4.22],[2,254.57,149.04,2.925],[3,211.268,165.274,5.317]]){
   const [x,z]=gp(91,u,v);
   for(let j=0;j<12;j++){
      const a=j*PI/6,w=r*.542;
      const q=piece(null,'trim',x+sin(a)*r,.478,z+cos(a)*r,w,.956,.434,0xc2ab8b,48,0,a);
      form(q,q.x,1.036,q.z,w+.095,.209,.665,0x766758,49,a);
      if(j%4===0)compactTree(x+sin(a)*r*.68,z+cos(a)*r*.68,1.18,(i+j)%3)
   }
 }
 for(const [x,z,a] of [[189.64,133.93,-HPI],[216.5,152,.02],[244.74,188.731,1.367],[273.7,125.47,1.194]])kioskSign(91,x,z,7.96,a,508)
}
plantYard(91,185,116,287,194,({circle,path,box,pavers,radar})=>{
   const x=radar?'#516165':'#c9c1af',q=radar?'#5f6d6a':'#b8ae9c';
   box(225.046,139.73,74.6,36.56,x,.035);pavers(191,121,253,156,'#aea291',.855);
   path(q,7.096,[186,160],[198,159],[222,151],[241,149.823],[266,142]);
   path('#e8d0a2',1.271,[186,160],[198,159],[222,151],[241,149.823],[266,142]);
   for(let [u,v] of [[207,160],[231,151],[254,149],[214,165]]){
     circle(u,v,5,5,q);circle(u,v,3.96,3.96,'#d5c3af');circle(u,v,4.46,4.46,'#eee0cc',0,.263)
   }
});

// The north & south G clusters are separated by Tianfu Fifth Street.
// Campus façades have dark mullions, a brise-soleil and a white overhanging edge.
function westernCampus(){
 const block=(x,z,w,d,H,F,a=0,side=1,sign=0,skin=184)=>{
    const b=pavilionAt(91,x,z,w,d,H,'软件园 G 区 · '+(z<200?'北座':'南座'),{floors:F,dense:1,trim:0,side,sign,skin,rot:a,frame:0xbcb9b0,cap:0xcfcfc4,chunk:5,banding:.187,pitch:1.977});
    for(const k of [side,(side+2)%4]){
       const f=streetSide(b,k),W=f.len;
       for(let l=0;l<b.levels;l++){
         const y=b.step*(l+.5);
         const lower=l===0?min(4.34,b.step*.84):0,N=ceil(W/5.037);
         for(let j=0;j<N;j++){
            const x=W*((j+.5)/N-.5);
            f.put(l,'trim',x,y+lower*.5,.21,.38,b.step-lower,1.097,j%3?0xd6d6d0:0xb2aa99,48)
         }
         if(l!==b.levels-1)continue;
         const e=f.put(l,'trim',0,H+.233,.26,W+2.37,.619,2.26,0xe0dfd5,4);
         f.trim(e,0,H-.213,1.001,W+.239,.287,.324,0x74706a,48)
       }
    }
 };
 for(const p of [
   [147.91,174.82,65.5,18.81,23.7,5,.015,0,0,182],[163.72,175.91,67.71,18.42,23.7,5,.021,2,0,182],
   [158,185,97.19,25.026,26.63,6,.023,0,509],[136.2,186.25,84.66,29.19,24.5,5,.041,0,0,186],
   [132.033,176,36.434,32.112,38.51,8,.046,1,0,182],[169.26,190.28,17.62,34.44,18.4,4,.034,1,0,74],
   [133.99,211.441,58.324,25.244,23.946,5,.016,2,0,182],[149.46,212.07,83.4,24.42,22.93,5,.029,2,509,182],
   [166.423,212.554,74.15,21.92,23.7,5,.006,2,0,182],[160.57,221.25,134.8,28.245,27.43,6,.015,0],
   [142.236,224.62,29.133,55.364,31.126,7,.031,1,0,185],[160.74,231.569,145.321,23.289,24.33,5,.018,0,0,186],
   [154.834,240.54,60.73,22.491,23.99,5,.006,0,0,182],[170.3,241.1,72.52,25.37,24.81,5,.018,1,509,186],
   [132.8,239.52,47.38,84.16,14.43,3,.031,0,0,74]
 ])block(...p);
 kioskSign(91,166.96,194.46,10.36,.006,509);
 kioskSign(91,175.68,219.24,8.96,HPI,509);
 kioskSign(91,142.34,168.52,6.957,3.06,510);
}
for(let [x,z,X,Z,n,m=1] of [
 [128,120,171,164,46],[128,170,172,195,7],[129,204,175,247,8],
 [194,119,262,145,6,0],[186,170,244,193,15],[134,254,174,270,14],[129,276,177,348,2,0],
 [124,367,162,410,12],[180,368,252,416,24],[253,325,273,376,18],
 [125,427,161,455,13],[175,429,258,453,8],[322,442,389,454,32]
])lawnCompound(91,x,z,X,Z,n,m);
for(let [w,...pts] of [
 [14.9,[126,167],[148,167],[164,167],[178,168]],
 [6.97,[155.36,168],[155.48,181.21],[167.32,181.12],[174.66,181.12],[175.08,197]],
 [8.36,[126.5,200],[126.54,220],[126.61,240],[126.71,249],[145,250],[172,250],[182,250]],
 [7.14,[179,217],[168,217],[152,217],[135,217],[126,217]],
 [6.73,[146.87,217],[146.78,222],[146.78,233],[146.43,243],[149,254],[149,269]],
 [8.62,[130,274],[158,277],[180,281]],
 [12.53,[127,352],[141,354],[158,356],[172,358]],
 [10.76,[124,390],[144,390],[158,395],[167,398]],
 [8.668,[146,276],[144,303],[142,327],[141,353],[141,381]],
 [13.68,[181,170],[209,169],[230,166.9],[244,163.1],[266,157.63]],
 [13.43,[238,198],[235,184],[232,171],[230,167]],
 [7.04,[250,114],[250.18,131.87],[232.04,135.329],[233.16,148.41],[229.83,155],[229.4,167]],
 [11.39,[186,223],[189,258],[188,271]],
 [9.38,[185,368],[199,368],[216,368],[247,367],[256,363]],
 [8.38,[184,386],[203,386],[228,385],[243,385],[260,381]],
 [11.174,[181,404],[206,404],[220,403],[246,401],[264,401]],
 [10.84,[202,372],[202,400],[201,417]],
 [9.44,[222,364],[222,384],[221,402]],
 [7.443,[240,318],[246,335],[248,358],[248,384],[248,407]],
 [7.543,[233,388],[232,405],[230,419]],
 [13.69,[168,438],[198,440],[233,440],[255,437]],
 [9.486,[181,451],[185,437],[192,423]],
 [7.93,[250,442],[241,438],[227,423]]
])breezeway(91,w,...pts);
function urbanSouth(row,array){
 intimes();westernCampus();
 const R=(n,m,f,w,d,points,a=.016,b=1)=>row(91,n,m,f,w,d,a,points,b);
 R('银泰城 · 住宅','sky',29,43.67,22.968,[[197,178],[208,177.16,27],[218,176.78],[244.73,165.74,28,.393],[239.4,191.6,29],[218.58,187.05,31],[225.184,191.37,29],[196.13,187.52],[209.91,191,24]]);
 R('益州文化方洲','warm',3,30.18,17.68,[[135.31,126.42],[145.28,125.11,3,.037,57.88,22.04,'pearl'],[164.92,150.35,2,.152,28.923,24.36,'white'],[148.09,156,2,.08,61.78,13.97,'white']]);
 R('软件园配套 · 北苑','ivory',19,47.482,17.967,[[150,135],[160.28,134.78],[134.82,138.519],[134.76,156.77],[153.48,151.36,3,.091,34,17.7,'fog']]);
 R('嘉祥瑞街','gold',3,52.45,23.893,[[135.77,256.337],[158.722,258],[170.73,257.416],[137.433,265.714],[159.302,268,5,.028,84.694,28.67,'fog']]);
 const low=(n,ps,a=.01,w=44.73,d=13.31,F=6,opt={})=>EastBank.row(91,n,ps,w,d,F,a,{skin:413,roof:0x705546,...opt});
 const cells=(x0,z0,x1,z1,sx,sz,d,m=0)=>{
    let a=[];for(let j=z0;j<=z1;j+=sz)for(let i=x0;i<=x1;i+=sx)a.push([i+sin(j*7.1)*m,j+d*(i-x0)]);return a
 };
 low('伏龙安置小区',cells(130.81,282,172,349,10.3,6.86,.08),-.078,43.92,13.76,6,{roof:0x797b7a,skin:412});
 low('伏龙 · 南院',cells(130,361,163,386,10.3,6.87,.08),-.078,39.78,14.36,6,{roof:0x635f59,skin:436});
 low('益州社区',cells(129,397,163,413,9.53,6.36,.08),-.085,34.94,13.275,5,{roof:0x797c79,skin:436});
 low('蜀郡 · 东苑',cells(244,319,265,363,8.82,5.91,-.016,.096),.041,37.864,13.675,4,{roof:0x735040});
 low('蜀郡 · 南苑',cells(182,372,239,408,9.73,5.88,.01,.71),-.021,32.73,13.16,5);
 low('蜀郡 · 河岸',cells(255,361,266,411,8.542,6.332,.11,.986),-.131,33.749,14.23,4,{roof:0x533d37});
 R('益州国际','pearl',18,42.528,35.2,[[157.92,402,20],[184,410,14],[192.17,411.51,5,.082,58.24,21.733,'warm'],[158,363.72,18,-.063,52.09,22.486,'ink']]);
 array(91,'绿水康城','ash',25,47.237,18.52,.068,[134.77,147.69,157.34],[430.77,443.32,449.421],1.397);
 R('绿地 · 临江组团','ivory',23,41.977,21.74,[[199.91,431.52,15],[211.15,431.93],[223.873,432.112],[238.067,428.94],[196,447.76],[182.85,449.612],[212.633,447.78],[226.738,447.199],[238.19,448.14]]);
 for(const [x,z,X,Z,n,r] of [[130,118,178,200,446,1.332],[132,205,176,280,166,1.283],[189,121,248,191,227,1.21],[127,277,175,355,224,1.295],[131,352,175,410,161,1.255],[180,372,268,414,302,1.245],[125,432,266,449,334,1.369],[221,365,265,415,111,1.185]])grove(91,x,z,X,Z,n,x+z,r);
 for(const a of [[185.886,119,185.533,192],[174.222,116,173.24,163],[182.13,288,175.39,339],[143.36,350,166.8,353.65],[188.66,369,234,367.55],[162.23,411,124.22,410.364],[269.52,115,255.77,143.473]])hedgerow(91,...a,1.108,653,9.159);
 if(typeof southernManor==='function')southernManor(row,array)
}

// Southern bank. Keep the rectangular green clear for a player's whole new tower.
// Rows of pitched roofs follow the diagonal garden lane. The airport apron begins outside this block.
for(const [w,...pts] of [
  [6.642,[1538,744],[1524,781],[1508,829],[1483,903],[1457,970],[1438,1029],[1424,1062]],
  [6.615,[1486,898],[1457,882],[1412,869],[1378,860],[1349,848]],
  [6.481,[1377,860],[1364,895],[1349,940],[1338,960]],
  [6.724,[1454,883],[1435,941],[1423,973]],
  [8.241,[1111,975],[1117,1006],[1138,1021],[1168,1019],[1234,1033],[1286,1050],[1352,1059],[1401,1071]],
  [6.71,[1267,900],[1253,937],[1246,963],[1230,1027]],
  [5.978,[1178,925],[1216,931],[1251,946],[1300,966],[1356,984],[1397,1013],[1438,1023]],
  [5.331,[1410,768],[1403,821],[1395,857]],
  [5.26,[1399,828],[1456,851],[1495,862]],
  [5.171,[1610,605],[1654,607],[1677,623],[1748,623]],
  [5.47,[1569,795],[1603,813],[1658,808],[1674,801],[1686,770],[1692,748],[1705,741],[1752,746]],
  [5.13,[1686,770],[1656,768],[1640,782],[1638,804],[1638,848]],
  [5.352,[1551,837],[1572,852],[1609,862],[1672,884],[1691,905],[1689,940],[1679,954]],
  [6.157,[1563,1031],[1599,1043],[1620,1056],[1642,1066],[1713,1066],[1751,1051]]
])breezeway(52,w,...pts);
plantYard(52,1101,704,1743,1096,({circle,path,box,radar,pavers})=>{
   const lane=radar?'#52705d':'#c8c5ae',grass=radar?'#446857':'#719650';
   box(1453,801,76,84,grass,-.31);
   for(let j=0;j<9;j++){
      const x=1426-j*6.705,z=881+j*17.461;
      box(x,z,114,10.928,grass,-.338);
      box(x,z-.53,115,1.96,lane,-.338);
   }
   for(let i=0;i<6;i++){
      const x=1537-i*12.918,z=773+i*41.39;
      box(x,z,6.85,43.989,grass,-.309)
   }
   for(let [u,v,rx,rz] of [[1687,922,58,39],[1648,678,42,32],[1677,999,37,21]]){
      circle(u,v,rx,rz,grass);circle(u,v,rx*.77,rz*.851,lane,0,2.522);
      circle(u,v,rx*.337,rz*.52,'#85a457');
      path(lane,2.45,[u-rx*.932,v+6],[u-rx*.3,v],[u-rx*.16,v-rz*.48],[u+rx*.3,v-rz*.18],[u+rx,v-5.54]);
      path(lane,1.936,[u,v-rz*.961],[u-1,v-rz*.4],[u+rx*.27,v+4.31],[u+1,v+rz*.932]);
   }
});
function southernManor(row,array){
   const opts={skin:413,roof:0x583f39,frame:0xbaa088};
   const slabs=[];
   for(let j=0;j<10;j++){
      const x=1426-j*6.705,z=881+j*17.461,a=-.338;
      for(let i of [-2,-1,0,1,2]){
         const X=x+i*22.936*cos(a),Z=z-i*22.936*sin(a);
         if(Z>1061)continue;
         slabs.push([X,Z,4,a,(i===1?24.488:23.161),13.48])
      }
   }
   EastBank.row(52,'南郡七英里 · 联排',slabs,23.161,13.48,4,-.338,{...opts,pitch:3.04,window:3.07});
   const low=(name,pts,w,d,f=5,a=-.352)=>EastBank.row(52,name,pts,w,d,f,a,opts);
   low('鑫阳花园',[[1445,743],[1477.1,755],[1438.1,767],[1469.2,778],[1428.24,791],[1460.4,805],[1424.33,818],[1459.58,828]],32.441,14.69,6);
   low('远大街 · 商铺',[[1169.32,892.71,3,.035],[1206,911.7,3,-.163],[1223,974.83,4,1.212],[1192.67,948.66,4,-.166],[1187.12,999.07],[1284.16,930.17,4,-.416,22.1,14.03],[1280.3,1023.62],[1312,1035.73],[1351,1040.4]],31.481,19.21,3,-.332);
   row(52,'远大 · 后街','ivory',17,47.31,22.52,.019,[[1107.47,1038.21,15,-.043],[1116.371,978.993,24,-.216],[1129.843,923.444,15,.254,40,18],[1235,960,13,1.38,41,23],[1277.1,986.27,11,-.216]]);
   const towers=[[1590.53,723.03,28,-.377],[1629.1,742.961,28,-.274],[1730.79,677.236,24,.006],[1704,689,23,.016],[1582.65,880.311,28,.006],[1624.36,883.42,26,.006],[1745.22,902.24,28,.013],[1644,941.15,27,.067],[1576.813,983.77,32,.037],[1648,986.32,30,.007],[1744.829,1032.22,22,.02],[1675.339,1103.14,26,-.059]];
   EastBank.row(52,'中德 · 英伦联邦花园',towers,40.067,23.518,27,.01,{skin:413,roof:0x554a44,frame:0xae8d76,tint:0xfcf5e2});
   // The low western street has a vehicular cut through to the mall, no buildings across the runway.
   for(const [x,z,X,Z,n,a] of [
      [1412,751,1520,863,81,1.03],[1355,860,1478,978,111,1.11],[1284,911,1418,1051,161,.977],
      [1170,890,1278,1021,104,1.137],[1097,878,1142,1038,83,1.176],[1556,646,1732,875,141,1.414],[1556,887,1744,1097,149,1.247]
   ])grove(52,x,z,X,Z,n,x+z,a);
   for(let a of [[1287,1005,1326,906],[1383,973,1416,876],[1384,998,1421,1013],[1444,808,1492,825],[1494,829,1516,762],[1322,904,1354,857],[1739,890,1746,1051],[1262,849,1149,807]])hedgerow(52,...a,1.037,746,7.05);
   kioskSign(52,1463.75,880.167,7.919,1.242,511);
   kioskSign(52,1544.45,812.24,7.938,-1.936,512);
}

