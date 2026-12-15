// Faceted structures on the east sidewalk of Tianfu Avenue.
// Every glass patch owns both its surface triangles and the lattice around it.
Object.assign(civicSigns,{
 470:['四川广播电视台','S I C H U A N    T V','#274452','#f5f5f3'],
 471:['四川观察','SICHUAN     OBSERVATION','#106665','#f3f2ef'],
 472:['棕榈泉国际中心','PALM SPRINGS   /   CHENGDU','#1b2934','#d9cbaa'],
 473:['成 达 大 厦','C H E N G D A','#51828d','#f3f7f6'],
 474:['天鹅湖花园','S W A N   L A K E','#514a41','#eee0c4'],
 475:['世龙广场','P L A Z A    /    01','#53646a','#e7eae3'],
 476:['汇尚公园','H U I S H A N G   P A R K','#2d6961','#e9f1d5'],
 477:['大源国际','I C O N','#3a5475','#dee5e8'],
 478:['世 纪 城 路','SHI JI CHENG  RD.','#286347','#f4f4f4']
});
const CrystalDistrict=(()=>{
 const ink=0x283743,rim=0x6693a1,ice=0xc0dee1,pearl=0xedeae4,blue=0x638198;
 const A=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
 const point=(a,y)=>[a[0],y,a[1]],seg=(a,b)=>hypot(a[0]-b[0],a[2]-b[2]);
 function skin(b,l,a,c,d,e,tex,tint){
   let pts=[a,c,d,e],x0=1e5,x1=-1e5,z0=1e5,z1=-1e5;
   for(let p of pts){
     const [x,z]=worldPair(b,p[0],p[2]);
     x0=min(x0,x);x1=max(x1,x);z0=min(z0,z);z1=max(z1,z)
   }
   const p=anchor(b,'wall',(x0+x1)*.5,(a[1]+d[1])*.5,(z0+z1)*.5,max(.264,x1-x0),d[1]-a[1],max(.264,z1-z0),tex===468?0x80a7b6:0x6389a6,l);
   if(seg(a,c)>.012)triPanel(b,p,a,c,d,tint,tex);
   if(seg(e,d)>.012)triPanel(b,p,d,e,a,tint,tex);
   b.left[l]=++b.counts[l];return p
 }
 // Bilinear subdivision is also used for the alternating, pointed facets:
 // a 16 m triangle pinches down to a single point at its upper storey.
 function sheet(b,l,a,c,d,e,tex,tint,floors,opts={}){
   let J=opts.divs||ceil(floors/2),last=null;
   for(let j=0;j<J;j++){
      const t=j/J,s=(j+1)/J;
      const a0=A(a,e,t),b0=A(c,d,t),a1=A(a,e,s),b1=A(c,d,s);
      const w=max(seg(a0,b0),seg(a1,b1)),N=clamp(ceil(w/(opts.bay||8.33)),1,10);
      for(let i=0;i<N;i++){
         const p=A(a0,b0,i/N),q=A(a0,b0,(i+1)/N),r=A(a1,b1,(i+1)/N),h=A(a1,b1,i/N);
         const o=last=skin(b,l,p,q,r,h,tex,tint);
         if(opts.edge&&!i)longBeam(b,o,...p,...h,opts.edge,opts.trim||ice);
         if(opts.end&&i===N-1)longBeam(b,o,...q,...r,opts.end,opts.trim||ice);
         if(opts.rule&&seg(h,r)>.015)longBeam(b,o,...h,...r,opts.rule,opts.edgeTint||blue);
         if(opts.screen&&j===J-1)longBeam(b,o,...h,...r,opts.screen,ink);
      }
   }
   return last
 }
 function broadcast(){
   // The broad side spans the avenue. The square rotates and softens
   // towards a narrow waist and then flares again, without stacking boxes.
   const H=135,F=31,n=8;
   const b=site('四川广播电视台',...gp(42,1128.91,492.39),51.84,58.8,H,n,.02264,'sctv');
   b.tex=185;b.storeys=F;b.frame=ink;
   function outline(t){
     const phi=.18-t*.419,A=.789+.249*abs(t-.455)*1.882;
     const u=21.76*A,v=22.793*A,ofs=(.5-t)*1.38;
     return [[-u,v],[u,v],[u,-v],[-u,-v]].map(([x,z])=>[x*cos(phi)+z*sin(phi)+ofs,-x*sin(phi)+z*cos(phi)])
   }
   for(let l=0;l<n;l++){
       const lower=l*4,upper=min(F,(l+1)*4),h=lower*H/F,y=upper*H/F;
       const a=outline(h/H),c=outline(y/H),d=y-h;
       const o=blockAt(b,l,'core',0,h+d/2,0,4.089,d,4.226,0x3d545f,48);
       for(let k=0;k<4;k++){
          const p=point(a[k],h),q=point(a[(k+1)%4],h),r=point(c[(k+1)%4],y),t=point(c[k],y);
          const w=seg(p,q);
          const bay=k%2?7:6, shade=k%2?0xd1e0e2:0xfdfaf3;
          for(let i=0;i<bay;i++){
             const t0=i/bay,t1=(i+1)/bay;
             const u=A(p,q,t0),v=A(p,q,t1),w=A(t,r,t1),U=A(t,r,t0);
             const a=i===0?.364:.065;
             sheet(b,l,u,v,w,U,469,shade,upper-lower,{edge:a,trim:k%2?ink:blue,divs:upper-lower,rule:.106,edgeTint:0x788995,screen:l===7?.711:l===3?.265:.178})
          }
          triPanel(b,o,t,r,[0,y,0],l===n-1?0x82898e:0x859298,48);
          if(l===n-1){
             longBeam(b,o,...t,...r,.774,ink);
             longBeam(b,o,t[0],y+.314,t[2],r[0],y+.314,r[2],.12,0xfdf5df,7)
          }
       }
       horizontalSlab(b,l,y-.126,23.532,23.724,0x888c8b,48,8.621,.251)
   }
   const f=streetSide(b,3);
   f.board(0,2.91,6.19,-1.05,16.51,3.32,470,ink);
   const entry=f.put(0,'trim',0,3.85,1.162,20.051,.443,8.204,0x5f7880,6);
   for(let s of [-1,1]){
      f.put(0,'core',s*8.33,1.835,4.439,.521,3.67,.505,0x718892,48);
      f.trim(entry,0,4.037,s*4.056+1.15,20.14,.421,.263,s===1?0xe5d4bc:ink,48)
   }
   const opt={skin:185,frame:0x494f51,cap:0x8a979f,dark:0x394b53,side:3,pitch:1.858,banding:.285,rot:.02};
   const main=pavilionAt(42,1132.191,278.026,79.363,249.62,28,'四川广播电视台 · 演播厅',{...opt,floors:5,chunk:2,sign:470,roof:false});
   const side=streetSide(main,3);
   for(let i=0;i<11;i++){
      const u=(i-5)*22.21;
      for(let l=0;l<main.levels;l++){
         const y=main.step*(l+.5);
         const w=i<3||i>=8?21.598:2.973;
         const o=side.put(l,'trim',u,y,.26,w,main.step+.012,.864,0x505861,48);
         side.trim(o,u-w*.49,y,.71,.263,main.step+.018,.271,ink,4);
         side.light(o,u-w*.441,y,.723,.105,main.step,.081,ice,0x76e7fb)
      }
   }
   for(let j=0;j<2;j++)for(let k=0;k<8;k++){
       const x=j===0?-12.57:15.42,z=(k-3.5)*25;
       const o=blockAt(main,main.levels-1,'trim',x,29.45,z,22.516,3.484,20.474,0xb6b5ae,49);
       for(let i=0;i<4;i++)band(main,o,x-8.08+i*5.386,31.379,z,4.912,.58,19.978,i%2?0xe5e4d9:0xbebeb8,48)
   }
   const north=pavilionAt(42,1143.5,91,96.655,40.717,23,'四川广播电视台 · 北馆',{...opt,floors:6,chunk:3,poster:471,side:2});
   const q=streetSide(north,2);
   for(let i=-10;i<=10;i++){
      const u=4.513*i;
      const ob=q.put(0,'trim',u,5.72,.861,.81,11.37,1.272,0x626263,48);
      q.trim(ob,u+.338,5.69,1.504,.279,11.369,.288,0xbcb8a7,4)
   }
   const low=pavilionAt(42,1122.73,555.65,56,29.11,16.4,'四川观察 · 新闻厅',{skin:363,side:3,frame:ink,glass:0x729198,floors:3,trim:1,roof:false,rot:.0412});
   const screen=streetSide(low,3);
   screen.board(0,.52,8.915,1.193,21.37,5.748,471,ink);
   const [X,Z]=gp(42,1081,565);
   for(let i=0;i<3;i++){
      const h=7.256-i*.714,o=piece(null,'pole',X,h/2,Z+2.53*i,.106,h,.106,0xe6e6e4,4,0,0,1,1,1,pillars);
      form(o,X-.172,h-.71,Z+2.53*i+.901,.078,1.196,1.853,i===1?0xe53526:0x428aa7,4,-.147)
   }
   hedgerow(42,1062,54,1079,580,1.276,3,10.3,2);
   hedgerow(42,1187,126,1191,410,.91,815,11.472,0);
   rowBed(42,1078,530,1078,574,1.1,2);
   kioskSign(42,1097,581,7.29,0,470);
   hedgerow(42,1159,577,1199,553,.886,747,8.65,1)
 }

 function chengda(){
   const H=140,n=9,F=30,W=49.928,D=68.4,dy=H/n;
   const b=site('成达大厦 · 成达综合楼',...gp(42,1145.453,1163.4),W,D,H,n,.03986,'diamond');
   b.tex=184;b.storeys=F;b.frame=0xb4c9d5;
   const outline=TianfuSky.oct(-W/2,W/2,-D/2,D/2,6.97);
   for(let k=0;k<8;k++){
      const f=TianfuSky.ribbonSide(b,outline[k],outline[(k+1)%8]),L=f.len,cols=ceil(L/8.74)|1,w=L/cols;
      for(let i=0;i<cols;i++){
         const x=w*(i-(cols-1)*.5);
         if(k===6&&i===(cols>>1))arcadeDoor(f,0,x,w,6.837,473,ice);
         else towerStrip(f,0,'wall',x,3.421,w,6.842,184,2,1.547,0xe1f0f3);
         const o=towerStrip(f,0,'wall',x,3.42+dy*.5,w,dy-6.841,185,2,1.421,0xbbdeeb);
         f.trim(o,x,dy-.669,.245,w+.04,1.38,.718,0x83aabb,48);
         f.light(o,x,dy-.187,.628,w+.086,.139,.133,0x85e3f8,0x8af7fe);
         if(i%2===1){
            f.trim(o,x,dy*.5,.755,.413,dy,1.781,0xcaced0,48);
            f.trim(o,x+.168,dy*.5,1.688,.137,dy,.19,0x899caa,4)
         }
      }
   }
   horizontalSlab(b,0,dy-.21,W-3.34,D-3.897,0x8ea8ac,48,8.3,.419);
   // Two linked jewels have alternating hexagonal floorplates. Their ridges
   // are actual creases, with the bright diagonal frame on the shared spine.
   for(const s of [-1,1]){
      const L=n-(s===1?1:0),z=s*15.19;
      const P=(k,l)=>{
         const a=TAU*k/6+(l%2)*PI/6;
         const R=l===L?.943:1;
         return [sin(a)*(l%2?18.921:21.872)*R,l*dy,z+cos(a)*(l%2?17.433:15.409)*R]
      };
      for(let l=0;l<L;l++){
         const y=l*dy;
         blockAt(b,l,'core',0,y+dy*.5,z,3.157,dy,4.118,0x708f9e,48);
         if(!l)continue;
         for(let i=0;i<6;i++){
            const a=l%2,p=P(i,l),q=P(i+1,l),r=P(i+a,l+1),t=P(i+a-1,l+1);
            const c0=(l+i)%2===0?0xb6d3da:0xa0c8d1,c1=i%2===0?0xc7e1ed:0xd0e5e9;
            const o=sheet(b,l,p,q,r,r,468,c0,3,{edge:.185,rule:0,trim:0xb8dfe8,divs:3});
            const k=sheet(b,l,p,p,r,t,468,c1,3,{edge:.195,rule:0,trim:0xadd2df,divs:3,screen:.096});
            triPanel(b,k,r,t,[.068,(l+1)*dy,z],l===L-1?0x476578:0x849582,48);
            if(l===L-1){
               longBeam(b,k,...r,...t,.38,0x91b8ca);
               longBeam(b,k,r[0],r[1]+.272,r[2],t[0],t[1]+.272,t[2],.127,0xffefd5,7);
               if(i%2===0){
                  const u=(r[0]+t[0])*.449,v=z+(r[2]+t[2]-2*z)*.433;
                  band(b,k,u,l*dy+dy+.633,v,.136,1.25,.131,rim,4)
               }
            }
         }
         if(l<L-1)horizontalSlab(b,l,y+dy-.153,25.467,19.548,0x869fa8,48,10,.306,0,z)
      }
   }
   for(let l=1;l<n-1;l++)for(let side of [-1,1]){
      const x=13.527*side,y=l*dy;
      const o=blockAt(b,l,'wall',x,y+dy*.5,0,1.132,dy,8.816,0xb2e8ee,187,0,.945,.819);
      for(let u of [-1,1])band(b,o,x+side*.695,y+dy*.5,4.433*u,.357,dy,.282,0xd4fdff);
      for(let j=0;j<3;j++){
         const a=(j+l)%2===0?1:-1,from=y+dy*j/3,to=y+dy*(j+1)/3;
         longBeam(b,o,x+.757*side,from,a*4.43,x+.757*side,to,-a*4.43,.324,0xffffff);
         longBeam(b,o,x+.938*side,from,a*4.43,x+.938*side,to,-a*4.43,.097,0xcfffff,7);
         if(j===0)band(b,o,x+.708*side,from+.089,0,.299,.226,8.846,0xc7ebe8)
      }
   }
   const f=streetSide(b,3),o=f.put(0,'trim',0,5.047,3.12,26.39,.464,6.618,0x90cdde,6);
   f.light(o,0,5.021,6.474,26.61,.167,.12,0xe1ecf7,0xffdeb4);
   for(let i=-3;i<=3;i++){
      const a=f.pt(i*4.064,.481),h=f.pt(i*4.064,6.325);
      longBeam(b,o,a[0],9.1,a[1],h[0],5.211,h[1],.155,ice)
   }
   f.board(0,-1.21,10.601,1.81,13.143,2.579,473,rim);
   TianfuSky.plaque(b,-W*.5-5.998,14.817,7.33,-HPI,171);
   hedgerow(42,1080,1122,1089,1209,.844,608,9.16,2);
   hedgerow(42,1119,1218,1209,1211,1.125,528,9.517,2);
   rowBed(42,1099,1190,1104,1204,1.34,1);
   return b
 }
 function palms(){
   const col=0x6f8c9b,cool=0x9aadb9,edge=0xb9c4c9;
   const w=43.872,d=47.549,H=200;
   const b=cornerOffice(42,1127.443,868.754,w,d,H,40,'棕榈泉国际中心 · 写字楼',{rad:4.672,arcs:2,floorsPer:4,skin:363,stepW:9.31,side:3,sign:472,frame:col,glass:0xa6c3da,lip:.124,edge:true,top:cool,light:true,rot:.0178,roof:false});
   for(let k=0;k<4;k++){
      const f=streetSide(b,k),L=f.len;
      for(let l=0;l<b.levels;l++){
         const y=b.step*l,ny=(l+1)*b.step,first=!l,last=l===b.levels-1;
         const span=L*.5-5.068;
         for(let j=0;j<=6;j++){
            let u=span*(j/3-1),inset=(j%3===0?1.153:.391),y0=first?10.878:y,y1=ny-(last&&(j%3)?1.665:0);
            let o=f.put(l,'trim',u,(y0+y1)/2,.278,inset,y1-y0,1.186,j%3===0?0x3b5872:edge,4);
            f.trim(o,u+inset*.314,(y0+y1)/2,.926,inset*.225,y1-y0,.205,cool,4);
            if(j%3===0)f.light(o,u-inset*.351,(y0+y1)/2,.895,.124,y1-y0,.128,0xedfaff,0x97cdff)
         }
         if(first){
             for(let j of [-1,1]){
                const o=f.put(0,'core',span*.86*j,5.486,.543,1.242,10.918,1.422,0x546268,4);
                f.trim(o,span*.86*j-.278,5.463,1.323,.138,10.944,.216,edge,4)
             }
             const o=f.put(0,'trim',0,10.347,.57,L-8.613,1.264,1.824,cool,48);
             f.light(o,0,9.694,1.385,L-8.571,.108,.127,0xfffbea,0xffedb1)
         }
         if(last){
             const o=f.put(l,'trim',0,H-1.871,.323,L-8.613,3.637,1.06,0x425776,187,2.019,1.26);
             f.light(o,0,H-.117,.861,L-8.381,.144,.177,0xe8ebed,0xd0e3f3);
             if(k===3||k===2)f.board(l,1,H-2.615,1.097,14.526,3.197,472,ink)
         }
      }
   }
   const canopy=streetSide(b,3),o=canopy.put(0,'trim',0,6.761,6.9,31.519,1.32,14.917,0x8f9c98,48);
   canopy.light(o,0,6.345,14.416,31.512,.206,.121,0xffdf91,0xffd27c);
   for(let n=-5;n<=5;n++)canopy.trim(o,n*2.934,6.066,6.958,.073,.157,14.527,0x747b74,4);
   const twin={frame:0x918b7d,cap:0xbfc4c2,skin:186,trim:2,retail:0,side:3,ratio:.935,floors:26,pent:3.7,rot:.0317,pitch:1.722};
   pavilionAt(42,1117.123,779.462,34.166,39.815,96.9,'棕榈泉国际中心 · 2 号楼',twin);
   pavilionAt(42,1166.41,770.315,33.641,49.577,93.769,'棕榈泉国际中心 · 行政公寓',{...twin,skin:182,floors:25,side:2});
   cornerOffice(42,1132.893,951.666,42.54,43.235,92.96,25,'棕榈泉 · 3 号楼',{...twin,glass:0xe1e8ee,arcs:2,rad:4.051,clad:3.44,lip:.26});
   const hotel={skin:183,frame:0xcbbda1,cap:0x9c907a,trim:2,side:3,banding:.201,rot:.0214,floors:18,sign:173,pent:2.336};
   const h=pavilionAt(42,1126.953,1046.664,45.17,52.647,79.136,'棕榈泉酒店',hotel);
   const s=streetSide(h,3),glass=s.put(0,'trim',0,5.961,5.33,24.89,1.104,10.914,0xb8b09b,48);
   for(let j=-6;j<=6;j++)s.trim(glass,j*1.858,5.378,5.486,.112,.169,10.736,0xd6b78d);
   s.board(0,0,6.257,10.926,11.796,1.797,173,ink);
   const wing={skin:363,frame:ink,cap:col,trim:1,banding:.477,side:3,floors:4,pitch:1.361,retail:2,rot:.019};
   const y=pavilionAt(42,1180.339,875.938,23.921,109.251,21.19,'棕榈泉 · 东街',{...wing,sign:472});
   greenDeck(y,y.levels-1,-9.21,1.6,21.064,4.93,78.5);
   arcadeWing(42,1180.258,954.935,1183.588,1018.6,14.727,17.337,'棕榈泉 · 花园回廊',col,7.055,2);
   pavilionAt(42,1179.734,1056.907,24.994,45.049,19.13,'棕榈泉 · 行政厅',{...wing,side:0});
   // Sidewalk palms are clustered at the paved drop-off, away from fast lanes.
   for(let i=0;i<15;i++){
      const [x,z]=gp(42,1078.6+i*.565,746+i*23.848);
      if(ranStep(x,z))continue;
      const y=7.313+.865*sin(1.699*i);
      let o=piece(null,'tree',x,y*.5,z,.44,y,.423,0x695136,51,0,.02,1,3,.93,pillars);
      for(let k=0;k<9;k++){
         const a=k*2.39+i, r=k%2?1.876:1.123;
         form(o,x+r*sin(a),y+.196,z+r*cos(a),.726,.385,r*1.98,k%2?0x557e38:0x6d9536,52,a,.193-.38*(k%2),.043,1,1,1,street);
         form(o,x+1.78*r*sin(a),y-r*.337,z+1.78*r*cos(a),.52,.34,1.27,k%2?0x446e3d:0x749444,52,a,.99,.061,1,1,1,street)
      }
   }
   hedgerow(42,1197,752,1209,1086,.967,176,11.39,0);
   kioskSign(42,1092,830,5.87,-HPI,472);
   kioskSign(42,1093,1083,5.791,-HPI,173);
   return b
 }

 function build(){broadcast();chengda();palms()}
 return {build}
})();
function downtown(){
 CrystalDistrict.build();westSecond();SwanSouth.build();shilongLot();
}

function hopeTowers(){
 const bronze=0x875e49,copper=0xb18460,graphite=0x233437,slate=0x525961;
 const twin=(X,Z,idx)=>{
   const w=46.752,d=49.039,H=219,F=45,n=12;
   const b=site('东方希望天祥广场 · '+idx+' 号楼',...gp(42,X,Z),w,d,H,n,.0229,'twin');
   b.tex=363;b.storeys=F;b.frame=bronze;
   // Street lobby, 37 x 3.9 m modules, six double-height upper floors,
   // the 6.3 m top storey and a louvred crown.
   const heights=[0,23.7,39.3,54.9,70.5,86.1,101.7,117.3,132.9,156.3,175.35,194.4,219];
   for(let k=0;k<4;k++){
     const f=streetSide(b,k),L=f.len,cols=5,width=L/cols;
     for(let l=0;l<n;l++){
       const lo=heights[l],hi=heights[l+1],dy=hi-lo,y=(lo+hi)*.5;
       const rows=l===0?4:l<8?4:l===8?6:l<11?3:1;
       for(let j=-2;j<=2;j++){
          const u=width*j,field=k%2===0,lead=j===2||j===-2;
          let o;
          if(l===0){
             if(j===0&&(k===1||k===0))arcadeDoor(f,0,u,width,6.676,349,graphite);
             else towerStrip(f,0,'wall',u,3.338,width,6.676,184,2,1.516,0xd4ddea);
             o=towerStrip(f,0,'wall',u,(hi+6.676)/2,width,hi-6.676,363,rows,1.549,0xc1bec0);
             const item=f.put(0,'trim',u,11.559,1.342,width+.08,.881,2.951,slate,48);
             f.light(item,u,11.296,2.825,width,.111,.125,0xffdb99,0xffca73)
          }else if(l===11){
             o=towerStrip(f,l,'wall',u,lo+3.15,width,6.3,184,rows,1.34,0xc4c5cb);
             const top=f.put(l,'wall',u,209.85,-.15,width+.072,18.3,.418,0xb8bbba,363,width/13.39,1.133);
             for(let i=-1;i<=1;i++)f.trim(top,u+i*width/3,209.883,.147,.334,18.34,.871,0xb6ad9f,4);
             for(let i of [201.3,210.9,218.57]){
                f.trim(top,u,i,.117,width+.081,.677,.843,slate,48);
                f.light(top,u,i+.253,.546,width+.086,.107,.196,0xe2d7b0,0xffedbb)
             }
          }else{
             o=towerStrip(f,l,'wall',u,y,width,dy,field?184:363,rows,1.483,field?0xb4cae6:0xcebbad);
          }
          for(let m=0;m<3;m++){
            const m0=u+(m-1.5)*width/3,rib=lead?.633:.317;
            if(!l&&j===0&&m!==0&&(k===1||k===0))continue;
            f.trim(o,m0,y,.167,rib,dy,.747,field?(m===0?slate:bronze):copper,48)
          }
          if(lead){
             const side=Math.sign(j),x=(L*.5-.821)*side;
             f.trim(o,x,y,.132,1.782,dy+.014,1.012,field?graphite:bronze,48);
             f.trim(o,x+.742*side,y,.718,.282,dy+.017,.219,copper,4);
             f.light(o,x-.579*side,y,.66,.133,dy,.134,0xffeac4,0xffba60)
          }
          if((l===4||l===8)&&!lead){
             const vent=f.put(l,'trim',u,hi-1.93,.618,width+.093,3.77,.982,0x1f252d,48);
             for(let r=0;r<5;r++)f.trim(vent,u,hi-.554-r*.657,1.147,width+.073,.116,.124,0x31333a,4)
          }
       }
     }
   }
   for(let l=0;l<n;l++){
      const Y=heights[l],hi=heights[l+1],dy=hi-Y;
      for(let a of [-1,1])blockAt(b,l,'core',7.93*a,Y+dy*.5,-6.44*a,3.3,dy,4.28,slate,48);
      if(l===0||l===11||l%2===0)horizontalSlab(b,l,hi-.144,w-.33,d-.35,0xb2b2ad,48,11.922,.287);
      if(l===11)horizontalSlab(b,l,200.52,w-.12,d-.16,0x878784,48,12.4,.31)
   }
   const face=streetSide(b,1);
   face.board(10,0,188.65,.917,23.536,4.431,349,graphite);
   TianfuSky.lowGarden(b,w*.5+3.1,15.4,1.627,10.21,true);
   TianfuSky.lowGarden(b,w*.5+3.1,-15.4,1.627,10.21,true)
 };
 twin(910.27,1115.561,1);
 twin(917.434,967.21,2);
 const home={skin:180,frame:0xbe8a63,cap:0x664b42,dark:0x463539,pitch:1.663,trim:2,pent:2.72,ratio:.982,side:3};
 pavilionAt(42,832.69,1015.59,29.174,41.645,131.1,'东方希望天祥广场 · 3 号楼',{...home,skin:412,floors:41,glass:0xe4d4c5,rot:.012});
 pavilionAt(42,846.141,1190.625,54.427,32.663,96.88,'东方希望天祥广场 · 天荟',{...home,skin:413,floors:30,glass:0xffeee4,rot:.012,side:0});
 pavilionAt(42,830.987,897.996,61.39,29.622,96.88,'东方希望天祥广场 · 北座',{...home,skin:413,floors:30,glass:0xf3d9bc,side:3,rot:.016});
 const canyon={skin:363,frame:bronze,cap:0x947259,dark:graphite,trim:1,retail:2,pitch:1.437,floors:4,side:1,banding:.367};
 const podium=pavilionAt(42,828.773,1109.34,32.143,71.26,19.44,'东方希望 · 天祥峡谷',{...canyon,sign:349});
 greenDeck(podium,0,12.009,0,19.399,6.714,44.608);
 pavilionAt(42,909.71,1193.93,39.2,30.18,18.75,'东方希望 · 南庭',{...canyon,side:0});
 pavilionAt(42,883.95,1044.34,45.7,24.63,16.89,'东方希望 · 天府店街',{...canyon,side:1,sign:349,floors:3});
 const high=arcadeWing(42,832.58,1040,843.426,1066,11.39,16.31,'天祥 · 商业连廊',0xb89463,7.39,2);
 const outer=arcadeWing(42,820.45,919.62,828.662,983.636,19.921,18.005,'天祥西门',0x6c584a,8.54,2);
 streetSide(outer,0).board(0,0,11.395,.609,16.592,3.58,349,graphite);
 for(let f of [streetSide(podium,1),streetSide(podium,3)]){
   for(let k=-3;k<=3;k++){
      const o=f.put(0,'trim',k*9.836,7.218,1.011,9.877,.692,2.598,0xc59e7a,48);
      f.light(o,k*9.836,6.914,2.332,9.874,.099,.127,0xfff7e7,0xffce74)
   }
 }
 for(let [x,z,X,Z,r] of [[947,889,958,1167,1.04],[872,1190,875,1210,.763],[815,970,830,962,.781],[862,1172,949,1170,.94],[945,1034,944,1076,.922]])hedgerow(42,x,z,X,Z,r,123,11.3,1);
 for(let [x,z,X,Z] of [[956,943,958,985],[953,1032,953,1064],[855,1102,855,1134],[875,1103,876,1123]])rowBed(42,x,z,X,Z,1.21,1);
 kioskSign(42,945,1178,6.79,1.019,349);
 parkBench(...gp(42,945.567,1050.2),-HPI,'天祥广场 · 中庭');
}

// Along the east curb, the public walk is a continuous strip. Most of the
// setback stays free for traffic, the portico, and player vehicle delivery.
plantYard(42,1037,38,1210,1225,({rect,box,path,pavers,circle,radar})=>{
 const tone=radar?'#576275':'#bcb9b0',walk=radar?'#627677':'#a8a69d';
 rect(1052,42,1192,597,tone);rect(1066,714,1191,1101,tone);
 path('#9fa2a0',31,[1096,1138],[1123,1194],[1163,1211],[1191,1204],[1190,1143],[1137,1130],[1096,1138]);
 box(1151,1164,89,73,tone);box(1094,1163,25,54,walk);
 path(walk,10,[1058,45],[1062,256],[1071,561],[1075,871],[1085,1222]);
 for(let [x,z,w,h] of [[1079,277,19,423],[1071,130,9,162],[1070,390,12,192],[1139,586,25,12],[1109,634,66,19],[1180,648,46,56],[1089,758,14,39],[1092,954,12,92],[1093,1052,14,45],[1171,1017,53,12],[1122,1207,23,13]])box(x,z,w,h,'#668357',.011);
 if(!radar){
   pavers(1071,728,1182,1093,'#9a9289',4.063);
   pavers(1079,1129,1135,1194,'#908e85',3.963);
   for(let i=0;i<3;i++)circle(1100,868,16+i*2.48,17+i*2.48,'#846b5c',0,.715);
   path('#777878',9.261,[1063,800],[1095,807],[1098,848],[1084,873],[1099,891],[1099,969],[1065,982]);
   path('#9d9690',6.86,[1151,694],[1151,668],[1171,650],[1201,652]);
 }
});
plantYard(42,293,42,971,1228,({rect,box,path,pavers,circle,radar})=>{
 const tone=radar?'#505958':'#b6b5b2',flag=radar?'#57626a':'#bbafa4',sage=radar?'#436147':'#789653';
 rect(301,47,715,211,tone);
 rect(303,248,491,403,flag);rect(540,247,714,310,tone);
 rect(303,430,495,840,tone);rect(302,872,507,1032,tone);
 rect(304,1066,563,1222,flag);
 rect(582,1063,789,1227,tone);
 rect(817,864,960,1222,flag);
 rect(572,875,753,1025,sage);
 box(649,925,202,102,sage,-.082);
 box(806,911,82,86,flag,.143);
 box(641,501,181,165,'#a29a7e');
 box(837,492,150,207,'#b7a785');
 path('#9f9979',118,[807,454],[889,428],[852,520]);
 path('#b6a283',70,[850,313],[635,446],[602,551]);
 path(sage,39,[525,416],[702,328],[769,300],[902,182],[939,109]);
 rect(880,153,939,288,sage);
 for(let i=0;i<3;i++)path('#bcb3a2',6.15,[753,218+i*37],[832+i*14,218+i*21],[936,95+i*60]);
 path('#d9d1bd',4.51,[759,94],[826,93],[892,142],[916,196],[916,242],[831,284],[796,286]);
 circle(864.44,206.88,24.77,23.78,'#b4aa97');
 circle(867.74,202.77,13.67,13.67,sage);
 path(tone,15,[554,953],[599,952],[629,1001],[723,1007],[756,961]);
 path(flag,10,[616,863],[659,913],[663,1012],[606,1049]);
 path(flag,12,[735,861],[663,916],[708,946],[751,928]);
 circle(669,954,47.46,45.4,tone);
 circle(669,954,33.52,33.52,sage);
 circle(669,954,14.84,14.84,flag);
 for(let [x,z,w,d] of [[595,871,42,8],[617,914,26,24],[693,1024,47,15],[541,521,16,122],[892,1157,114,11],[900,1064,68,11],[953,1000,11,211],[551,1111,12,97],[418,846,122,9]])box(x,z,w,d,sage);
 if(radar)return;
 pavers(831,863,955,1221,'#918572',5.9);
 pavers(324,487,472,800,'#8c908f',5.71);
 pavers(582,1064,789,1225,'#989787',6.351);
 path('#887e76',6.9,[958,897],[938,922],[938,1015],[920,1025],[912,1064],[935,1087],[937,1174],[956,1201]);
 path('#98988d',9,[810,1156],[871,1156],[873,1070],[831,1058],[831,1045]);
 path('#9e998c',12,[495,765],[424,762],[420,830]);
 path('#a09783',21,[530,599],[704,590],[901,591]);
 path('#cfbc96',9.6,[612,604],[617,557],[652,526],[722,527]);
 for(let i=0;i<16;i++)box(609.43+i*6.38,606.52,.37,10.39,'#ead4b5');
 for(let j=0;j<7;j++)box(892,231+j*4.1,30,.536,'#d1cab4')
});
function westSecond(){
 const slate=0x3d5668,copper=0xb78b63,cream=0xe0dccf;
 const stone={skin:180,frame:copper,cap:0xcdaf89,dark:0x5f473b,pitch:2.12,side:0,trim:1,banding:.212,retail:1,rot:.021,glass:0xffeee6};
 const put=(x,z,W,D,H,name,s)=>pavilionAt(42,x,z,W,D,H,name,s);
 const plant=(...args)=>hedgerow(42,...args);
 hopeTowers();
 const s1=[[611,1108,27.14,47.06,30,3],[742,1112,25.518,48.076,32,2],[677,1142,43.29,23.336,13,1],[643,1199.12,59.57,31.976,36,0],[739,1203.11,54.537,27.815,31,0]];
 const s2=[[353.44,976.51,81.31,36.773,27,0],[389,893.89,116.137,24.128,23,2],[484.176,943.775,30.381,80.467,5,1],[413.54,1011,52.64,17.288,4,0]];
 for(let i=0;i<2;i++){
    const prefix=i?'蜀都中心二期':'蜀都中心一期';
    for(let [j,[x,z,w,d,N,side]] of (i?s2:s1).entries()){
       const H=N*(N>28?3.795:4.047)+1.44,name=prefix+' · '+(i?[3,5,2,1]:[4,5,3,1,2])[j]+' 号楼';
       let home={...stone,floors:N,banding:.173,trim:1,side,sign:N>20?348:0,pitch:1.921,skin:j===4?413:180,ratio:N>12?.943:1,pent:N>20?1.223:0,rot:i?-.003:.018};
       const t=put(x,z,w,d,H,name,home);
       if(N<=20)continue;
       for(let l=0;l<t.levels;l++)for(let k=0;k<4;k++){
          const f=streetSide(t,k),h=t.step,top=l===t.levels-1;
          const u0=f.len*.5*(top?.943:1);
          for(let s of [-1,1]){
             const u=s*(u0-2.099);
             const o=f.put(l,'trim',u,h*(l+.5),top?f.len*-.027:.414,3.733,h,.972,0xc39b74,48);
             if(!top)f.trim(o,u+s*1.07,h*(l+.5),.944,.919,h,.412,0xe2c4a1,48);
             if((k===side||k===0)&&!top)f.light(o,u+s*1.507,h*(l+.5),1.183,.133,h,.132,0xf1cea5,0xffc085)
          }
       }
    }
 }
 kioskSign(42,605,1067,8.51,PI,348);
 kioskSign(42,510,1008,6.83,HPI,348);
 // Keep the circular cut-through garden between the clock tower and the
 // office blocks open. A paved outer loop and the two main paths meet it.
 loopwork(42,669,954,1.088);
 for(let i=0;i<21;i++){
    const a=TAU*i/21;
    if(abs(sin(a))<.39||abs(cos(a))<.272)continue;
    const x=669+53.09*sin(a),z=954+50.16*cos(a);
    avenueSapling(42,x,z,1.116,i,i%3==1?2:0);
    if(i%2===1)parkBench(...gp(42,669+40.63*sin(a),954+39.94*cos(a)),a+PI,'蜀都赢品广场 · 环形花园')
 }
 for(let [a,b,c,d] of [[555,881,582,1024],[597,879,651,878],[715,880,739,931],[579,1033,607,1033],[618,1156,764,1156],[360,1066,503,1067],[759,993,754,954],[784,1167,776,1097],[399,833,499,836]])plant(a,b,c,d,1.07,round(a+b),10.221,2);
 const crystal={skin:184,frame:0xb8c4cf,side:0,trim:1,banding:.239,pent:3.82,ratio:.963};
 put(497.3,1102.72,60.093,47.576,98.34,'雄川金融中心 · 二号楼',{...crystal,floors:23,side:2});
 put(512.64,1184.33,67.552,48.472,97.8,'希尔顿欢朋酒店 · 天府二街',{...crystal,skin:183,frame:0xbfa57f,floors:23});
 put(365.08,1184.149,76.373,44.465,86.74,'雄川金融中心 · 三号楼',{...crystal,retail:2,floors:20});
 put(363.417,1105.64,84.862,48.73,78.871,'雄川金融中心 · 1 号楼',{...crystal,retail:1,skin:186,floors:18});
 const block={frame:0xa09280,cap:0xbfb8a5,dark:0x4a4544,skin:183,side:1,dense:1,trim:0,banding:.74,floors:6,retail:2};
 const one=put(430.682,742.183,70.72,128.539,32.159,'世纪城 · 南里入口',block);
 greenDeck(one,one.levels-1,-30.39,5.162,one.H-.081,6.461,81.419);
 put(339.451,746.023,49.952,131.21,47.82,'世纪城西路 · 商务楼',{...block,skin:437,side:3,floors:10});
 put(351.508,586.745,74.89,34.918,28.81,'世豪 · 喷泉广场',{...block,side:0});
 put(426.168,500.671,86.281,87.621,33.942,'世纪城商业中心 · 剧场',{...block,side:3,skin:455,frame:0xc0b8a9,floors:5});
 put(332.18,486.342,46.048,64.581,24.872,'潮流街 · 影城',{...block,skin:436,side:3,floors:4});
 put(459.94,583.372,64.676,28.926,16.341,'世豪 · 南街',{...block,floors:3});
 for(let [a,b,c,d] of [[300,828,478,829],[481,694,480,781],[487,502,488,559],[305,609,486,609],[304,897,302,950]])plant(a,b,c,d,.882,191,9.51,0);
 put(402.85,271.27,111.971,30.626,36.72,'IMC 国际广场 · 北座',{...block,skin:182,floors:8,side:2});
 put(412.785,372.493,101.91,32.05,40.14,'IMC 国际广场 · 南座',{...block,side:0,skin:362,floors:8});
 arcadeWing(42,319.02,293.02,319.422,349.9,18.924,23.7,'IMC 西入口',0x4b5b70,7.671,3);
 loopwork(42,399.024,322,.951);
 // West of the avenue the aerial reference has two empty sites on both
 // sides of the road. They stay open so a full-size tower can be built here.
 for(let [a,b,c,d] of [[546,418,686,339],[821,294,890,256],[751,311,738,305],[758,270,843,211],[869,42,936,120],[557,576,711,581],[759,592,895,593]])plant(a,b,c,d,.996,81,10.639,1);
 kioskSign(42,911.6,237.96,8.026,HPI,476);
 for(let y of [169,178,187])parkBench(...gp(42,901.6,y),-.968,'汇尚公园 · 天府一街');
 grove(42,852,172,925,248,39,83,1.133,(x,y)=>x>890&&x<913||abs(x+y-1067)<6.2);
 const works={skin:187,frame:0xc9c9bd,cap:0xbbbbb2,side:0,trim:0,banding:.32,floors:8,ratio:1};
 put(789.337,104.378,54.539,82.923,24.34,'世龙国际中心 · 展厅',{...works,floors:5,sign:475,side:2});
 put(598,283.58,67.941,41.744,39.449,'世龙广场 · 一期',{...works,skin:184,sign:475});
 put(555.475,331.998,39.539,27.318,19.294,'世龙广场 · 西厅',{...works,side:3,floors:4});
}

// A survey-visible unfinished site at the north-west corner of the T1 bend.
// Independent column bays leave a path through the shell at street level.
plantYard(42,300,39,724,219,({rect,box,path,circle,radar})=>{
 const mud=radar?'#7d7662':'#b49d78';
 rect(308,48,714,203,mud);
 path('#a69883',24,[337,58],[336,176],[466,191],[612,187],[679,182],[685,57]);
 path('#cfbe9f',9.647,[666,187],[665,71],[564,64],[494,66],[462,66],[450,190],[338,189]);
 for(let [x,z,w,d] of [[360,98,81,95],[397,158,81,55],[533,137,92,97],[645,114,88,87]])box(x,z,w,d,'#acaaa2');
 for(let i=0;i<9;i++)box(313+i*2.84,176,2.44,18,'#95806b')
});
function shilongLot(){
 const yellow=0xf2ae2a,bright=0xffda48,slate=0x243844,raw=0xbcb8aa,pewter=0x72716f;
 function lifting(u,v,H,A,name){
    const n=ceil(H/11.97),b=site(name,...gp(42,u,v),3.85,3.85,H,n,A,'truss'),d=b.step;
    for(let l=0;l<n;l++){
       const p=l*d;
       const base=blockAt(b,l,'core',0,p+d*.5,0,.583,d,.563,0xd29021,4);
       for(let s of [-1,1])for(let t of [-1,1]){
          const x=s*1.343,z=t*1.343;
          const post=blockAt(b,l,'wall',x,p+d*.5,z,.321,d,.327,yellow,4);
          for(let i=0;i<3;i++){
             const y0=p+i*d/3,y1=y0+d/3;
             if(s===t){
                longBeam(b,post,x,y0,z,-x,y1,z,.156,yellow);
                longBeam(b,post,x,y1,z,-x,y1,z,.151,bright)
             }else{
                longBeam(b,post,x,y0,z,x,y1,-z,.154,yellow);
                longBeam(b,post,x,y1,z,x,y1,-z,.157,bright)
             }
          }
       }
       if(l%2||l===n-1)band(b,base,0,p+d-.493,0,3.41,.257,3.44,slate,48);
       if(l===n-1){
          band(b,base,0,H+.15,0,5.4,1.04,5.4,yellow,4,0,0,0,1,1,pillars);
          for(let j=-4;j<15;j++){
             const x=j*4.113,y=H+1.616;
             const o=blockAt(b,l,'wall',x,y-.628,0,4.124,.334,2.527,yellow,4);
             band(b,o,x,y+1.49,0,4.129,.345,.342,bright,4);
             for(let s of [-1,1]){
                const v=.5*s;
                longBeam(b,o,x-2.056,y-.56,s*1.137,x,y+1.436,0,.165,bright);
                longBeam(b,o,x+2.056,y-.56,s*1.137,x,y+1.436,0,.165,yellow)
             }
             if(j<-1)band(b,o,x,y+.26,0,3.931,2.126,2.38,j===-4?0xe3dfd2:pewter,48)
          }
          const peak=blockAt(b,l,'core',0,H+6.398,0,.61,8.273,.611,bright,4);
          for(let x of [-13.49,21.3,45.598])longBeam(b,peak,0,H+10.17,0,x,H+2.558,0,.129,slate);
          band(b,peak,0,H+10.611,0,.343,.435,.344,0xff4831,7);
          const cab=blockAt(b,l,'trim',1.373,H-1.87,1.33,2.618,3.295,1.881,0xf5eddb,48);
          band(b,cab,1.523,H-1.829,1.484,2.46,2.077,1.901,0x38677c,6);
          const hook=blockAt(b,l,'trim',35.731,H-.24,0,1.933,.691,1.741,0xd68422,4);
          const len=H*.278;
          for(let k of [-1,1])band(b,hook,35.731+.428*k,H-len*.5,0,.062,len,.061,slate,4);
          band(b,hook,35.731,H-len,0,1.361,.953,.936,yellow,4)
       }
    }
 }
 function concrete(x,z,w,d,n,K){
    const dh=4.206,H=n*dh,b=site('世龙建设中 · '+K,...gp(42,x,z),w,d,H,n,0,'frame');
    for(let l=0;l<n;l++){
       let y=l*dh;
       horizontalSlab(b,l,y+dh-.17,w,d,l%3===0?0xbab8b1:0xa09f99,48,13.96,.34);
       for(let j=0;j<4;j++)for(let k=0;k<4;k++){
          const u=(w-3.136)*(j/3-.5),v=(d-3.136)*(k/3-.5);
          const o=blockAt(b,l,'core',u,y+dh*.5,v,.648,dh,.651,raw,48);
          if(l===n-1&&k%2===1)band(b,o,u,y+dh+.792,v,.235,1.695,.21,0x604332,4)
       }
       if(l>2&&l>=n-4)for(let k=0;k<4;k++){
          const f=streetSide(b,k),L=f.len;
          for(let i=-1;i<=1;i++){
             const u=i*L/3;
             const o=f.put(l,'wall',u,y+dh*.5,.51,L/3+.122,dh,.179,(i+l)%3?0x4b8277:0x4f7773,48);
             f.trim(o,u,y+dh-.22,.654,L/3+.12,.264,.244,0xd0d4c7,4);
             f.trim(o,u-L/6,y+dh*.5,.682,.213,dh,.269,0xd8aea1,4)
          }
       }
    }
 }
 for(let p of [[365,104,53.945,63.81,10,'西座'],[403,173,50.71,28.07,4,'西庭'],[518,134,54.468,69.326,13,'中央塔'],[617,159,57.6,45.363,8,'东庭'],[667,91,48.12,47.18,6,'东座']])concrete(...p);
 lifting(421,114,62.87,2.687,'工地 · 金黄塔吊');
 lifting(565,124,86.93,-.437,'工地 · 东塔吊');
 lifting(631,60,49.83,2.284,'工地 · 北塔吊');
 for(let i=0;i<13;i++){
    const [x,z]=gp(42,333.418+i*29.1,208.43);
    if(i!==6&&i!==10&&i!==3){
       const p=piece(null,'wall',x,1.388,z,22.998,2.777,.153,0x506b6b,48,0,0,3,1);
       form(p,x,2.71,z,23.03,.174,.237,0xdfd5c2,4);
       form(p,x,1.42,z+.097,14.368,2.091,.062,i%2?0xa9c9cb:0xe7debf,i%3?475:127)
    }
 }
 for(let j=0;j<5;j++){
   let [x,z]=gp(42,322.772+j*5.927,178.37);
   const p=piece(null,'crate',x,1.12,z,3.817,2.24,10.527,[0xa45c46,0x728696,0xd89a3c][j%3],48);
   for(let s of [-1,1])form(p,x,1.077,z+s*5.324,3.482,1.966,.128,0x536974,49)
 }
 hedgerow(42,756,280,831,232,.879,189,8.518,2);
 hedgerow(42,311,45,598,46,.894,309,11.73,2)
}

// South courts on the south bank. Paths follow the gaps between individual
// towers on the supplied aerial, including the meandering east perimeter.
const SwanSouth=(()=>{
 const towers=[
    [3,1279,796,1340,794,21.95,8],
    [1,1417,805,1477,807,22.28,8],
    [4,1205,839,1242,830,19.73,7],
    [7,1498,844,1535,857,18.93,6],
    [5,1271,879,1324,903,23.59,8],
    [6,1383,909,1438,920,23.65,8],
    [8,1596,922,1647,905,23.41,7],
    [11,1204,927,1251,938,21.02,6],
    [10,1318,977,1356,983,26.06,8],
    [9,1476,979,1518,989,27.536,8],
    [16,1601,1029,1649,1023,21.618,8],
    [12,1220,1034,1255,1057,23.32,6],
    [13,1336,1079,1384,1075,24.85,8],
    [15,1483,1090,1539,1066,20.12,7],
    [19,1263,1165,1340,1162,21.995,6],
    [18,1427,1160,1490,1160,22.166,7],
    [17,1582,1167,1623,1168,20.99,7]
 ];
 const lanes=[
  [[1174,749],[1229,767],[1271,807],[1307,822],[1391,811],[1465,831],[1490,871],[1526,886],[1530,932],[1538,954]],
  [[1275,740],[1275,819],[1295,824],[1338,846],[1361,870],[1369,922],[1402,928],[1457,949],[1518,940],[1550,936],[1604,941],[1662,939]],
  [[1197,878],[1254,883],[1288,919],[1333,923],[1369,927]],
  [[1166,617],[1182,776],[1190,887],[1197,976],[1210,1008],[1248,1014],[1265,1044],[1268,1098],[1252,1151],[1245,1211]],
  [[1192,1009],[1220,972],[1244,953],[1289,938]],
  [[1231,1090],[1268,1050],[1310,1032],[1339,1016],[1446,1004],[1455,952]],
  [[1453,1004],[1509,1022],[1527,1041],[1556,1040],[1579,1067]],
  [[1463,1114],[1453,1089],[1469,1048],[1500,1030]],
  [[1523,728],[1527,788],[1556,822],[1568,873],[1549,911],[1539,936],[1578,994],[1579,1123]],
  [[1541,763],[1572,841],[1657,843],[1672,846]],
  [[1250,1153],[1268,1136],[1394,1145],[1431,1194],[1508,1191],[1565,1180],[1611,1213]]
 ];
 const lakes=[
 [[824,1398,1401],[831,1386,1414],[839,1372,1426],[855,1376,1449],[879,1393,1444],[893,1399,1429],[895,1405,1422]],
 [[1002,1388,1394],[1016,1376,1408],[1031,1392,1411],[1043,1399,1404]],
 [[958,1284,1289],[967,1271,1294],[986,1262,1284],[1004,1263,1278],[1013,1271,1274]]
 ];
 function water(){for(let pond of lakes)SwanExpo.lake(pond,false)}
 plantYard(42,1067,557,1678,1233,({rect,box,path,circle,pavers,radar})=>{
   const mall=radar?'#686555':'#bbb4a5',walk=radar?'#576452':'#b6b6a6';
   rect(1096,621,1157,698,mall);
   box(1120,619,62,22,mall);
   path(mall,17.9,[1126,630],[1121,677],[1142,685],[1198,692]);
   path(walk,9.6,[1138,704],[1220,735],[1305,728],[1401,715],[1489,749],[1588,726],[1651,746]);
   rect(1200,764,1564,1100,radar?'#486b53':'#73915d');
   rect(1241,1147,1644,1223,mall);
   for(let pts of lanes)path(walk,5.6,...pts);
   for(let [i,x,z,X,Z] of towers){
      const a=i>=17?mall:'#afa992';path(a,44.16,[x,z],[X,Z]);
      path('#adb58e',6.3,[x-14,z+21],[x,z+28],[X,z+29],[X+13,Z+16]);
      if(i===10||i===9||i===11||i===13)circle(X+4.418,Z,16.94,18.31,'#699aaa')
   }
   for(let [x,z,w,h] of [[1456,1138,197,7],[1513,1074,55,14],[1241,1172,4,74],[1350,1171,9,23],[1560,808,18,68]])box(x,z,w,h,'#73924d');
   path('#6d8e5a',32,[1172,576],[1148,620],[1163,680]);
   for(let row of lakes)path('#858e65',9.19,...row.map(([z,l,r])=>[l,z]));
   if(!radar)pavers(1278,1183,1646,1217,'#a5a091',5.961)
 });
 function avoid(u,v){
   for(let p of lanes)for(let i=1;i<p.length;i++){
      const [x,z]=p[i-1],dx=p[i][0]-x,dz=p[i][1]-z;
      if(abs(u-x)>abs(dx)+7||abs(v-z)>abs(dz)+7)continue;
      const t=clamp(((u-x)*dx+(v-z)*dz)/(dx*dx+dz*dz));
      if((u-x-t*dx)**2+(v-z-t*dz)**2<37.41)return true
   }
   return false
 }
 function build(){
   for(let [i,...p] of towers){
      SwanExpo.gardenBlock(['南区 '+i+' 栋',...p],i);
      const b=parcels[parcels.length-1];b.tex=71;b.storeys=b.levels*4;b.tint=i%2?0xe6ddcf:0xd2c4af;b.frame=0xb4ab9d
   }
   pavilionAt(42,1612,806.17,54.95,43.171,18.21,'世纪城 · 烟草大厦',{floors:4,skin:437,frame:0xe1d8c2,side:1,trim:1});
   pavilionAt(42,1113.768,669.83,42.315,29.415,22.94,'世纪城 · 写字楼',{floors:5,skin:187,side:3,trim:1,frame:0xefeee8,retail:1});
   const shop={floors:3,skin:363,side:0,trim:0,frame:0xb29879,retail:2};
   for(const [x,z,w] of [[1321.69,1201.24,91.086],[1470.415,1203.383,66.923],[1553.74,1202.081,58.049],[1617,1202.24,32.877]]){
      pavilionAt(42,x,z,w,21.462,14.23,'天鹅湖花园 · 商业街',shop)
   }
   kioskSign(42,1557,1111,8.92,0,474);
   kioskSign(42,1211,1110,7.831,0,474);
   kioskSign(42,1167,728,6.962,-1.176,474);
   for(let [x,z,a] of [[1402,937,.38],[1453,986,1.8],[1521,1037,.04],[1216,960,1.1],[1291,951,-.2],[1387,842,.99],[1272,853,0],[1332,943,-.3]])parkBench(...gp(42,x,z),a,'天鹅湖花园 · 林间长椅');
   for(let [x,z,X,Z,n] of [[1187,754,1368,900,84],[1221,918,1554,1097,217],[1570,838,1658,1097,68],[1357,753,1519,917,107],[1505,1148,1558,1194,19],[1158,641,1187,681,12]]){
      grove(42,x,z,X,Z,n,n+218,1.313,avoid)
   }
   hedgerow(42,1259,1133,1557,1137,1.069,899,9.22,1);
   hedgerow(42,1266,1219,1626,1221,1.282,586,11.798,2)
 }
 return {build,water}
})();

