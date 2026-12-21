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
   pavilionAt(42,1166.41,770.315,33.641,49.577,93.769,'棕榈泉国际中心 · 服务公寓',{...twin,skin:182,floors:25,side:2});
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
   pavilionAt(42,1179.734,1056.907,24.994,45.049,19.13,'棕榈泉 · 会客厅',{...wing,side:0});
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
