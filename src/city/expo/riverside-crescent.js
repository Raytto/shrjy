 // The two complexes are on the INSIDE of Century City Road. The outer
 // (river) side is parkland. Survey controls are tangent to t2 in world metres.
 const riversideHomes=(()=>{
   const peaks=[
     [345.1,-1947.3,2.013],[364.8,-1905.7,2.013],[382.6,-1868.9,1.892],
     [389.8,-1829.3,1.756],[396.1,-1793.4,1.536],[388.1,-1756.1,1.356],
     [378.3,-1711.1,1.356],[368.5,-1666.2,1.356],[358.7,-1621.2,1.356],[348.9,-1576.3,1.356]
   ];
   const gardens=[
     [330.6,-1515.3,1.018,29],[298.8,-1466.3,.964,30],[260.2,-1423.5,.734,31],
     [211.9,-1390.2,.665,30],[153.8,-1361.1,.518,32],[97.2,-1336.8,.326,31],[34.1,-1316.2,.253,29]
   ];
   const ash=0xd7d9d4,night=0x2c414e,white=0xeeece4,glass=0x7598ae;
   const pos=([x,z,a],u,v)=>[x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v];
   // Separate three-storey arcade facing the park. Each bay belongs to
   // its own support. Leave a clear walk from the middle doorway to the street.
   function shops(b,i){
     const f=streetSide(b,0);
     for(let l=0;l<3;l++){
       const y=l*3.62+.02;
       const cornice=f.put(0,'floor',0,y+3.51,2.38,31.62,.263,5.41,white,48);
       f.light(cornice,0,y+3.34,4.9,31.17,.071,.111,0xffebbb,0xffd890);
       for(const s of [-1,1]){
         const post=f.put(0,'wall',s*14.97,y+1.72,2.38,.593,3.53,4.923,ash,48);
         f.trim(post,s*3.53,y+1.72,4.37,.407,3.53,.442,ash,48);
         if(l===0)f.trim(post,s*3.53,.44,4.37,.698,.876,.693,night,4);
         const q=f.put(0,'wall',s*9.19,y+1.64,2.94,11.21,3.37,.385,white,20+(i+l+(s>0?1:0))%4,3);
         if(l===0||l===1&&i%2===0)f.board(0,s*9.2,y+2.874,3.332,10.85,.919,[103,104,112,177,178,127][(i+l+(s>0?3:0))%6],night);
         if(l)f.trim(q,s*9.21,y+.47,4.91,11.442,.94,.164,glass,6);
         if(l===0)f.trim(q,s*9.19,.184,3.186,11.38,.375,.564,night,48)
       }
     }
     f.board(0,0,4.056,5.09,6.8,1.41,518,night)
   }
   function peak([x,z,rot],i){
     const W=i===4?30.2:32.2,H=i<2?136.4:146.1,F=i<2?42:45,fh=H/F;
     const b=pavilion(x,z,W,22,H,'龙湖 · 世纪峰景 · '+(i+1)+' 号楼',{
       rot,skin:412,frame:ash,side:0,floors:F,chunk:i<2?6:5,roof:false,
       pitch:3.13,panel:14.8,portico:true,cap:0xb7bcc1
     });
     // Two round-ended north towers, a shallow middle pair, then deeper
     // alternating waves with the centre seam mirrored on each pair.
     const wave=i<2?[.04,2.52,3.25,2.65,1.1,1.97,.11]:
       i<4?[.22,.94,1.87,2.27,1.23,1.56,.21]:
       i<8?[.12,2.16,.62,2.67,3.05,1.86,.08]:[.15,2.53,1.65,.46,1.75,2.68,.18];
     if(i%2)wave.reverse();
     const pts=wave.map((dz,j)=>[(j/6-.5)*(W-.13),11+dz]);
     for(let j=0;j<6;j++){
       const f=TianfuSky.ribbonSide(b,pts[j],pts[j+1]),L=f.len;
       for(let l=0;l<b.levels;l++){
         const base=l*b.step,lo=max(4,round(base/fh)),hi=round((base+b.step)/fh),top=hi*fh;
         const q=towerStrip(f,l,'wall',0,(lo*fh+top)*.5,L+.091,top-lo*fh,670,hi-lo,1.69,0xb9cbd1,.43,-.226);
         for(let k=lo;k<hi;k++){
           const w=(j===2||j===3)&&i>=4?.639:.453;
           f.trim(q,0,k*fh+w*.5,.012,L+.139,w,.962,ash,48)
         }
         if(j===0||j===5)f.trim(q,(j?1:-1)*(L*.5-.11),(lo*fh+top)*.5,.042,.284,top-lo*fh,.657,ash,4);
         if(l===b.levels-1){
           const crown=f.put(l,'trim',0,H+1.83,.025,L+.085,3.763,.632,i<4?0x8b9fa9:0xa5b8c7,6);
           f.trim(crown,0,H+3.581,.053,L+.128,.314,.831,night,4);
           f.trim(crown,0,H-.022,.039,L+.176,.456,1.331,ash,48);
           f.light(crown,0,H+3.389,.386,L+.071,.123,.142,0xe3edf1,0xbaf3ff)
         }
       }
     }
     for(let s of [-1,1]){
       const edge=streetSide(b,s<0?3:1);
       for(let l=0;l<b.levels;l++){
         const y=b.step*(l+.5);
         const wall=edge.put(l,'wall',0,y,.1,i<4?9.51:5.87,b.step,.44,i<4?0x575f69:ash,48);
         if(i<4)for(let k=0;k<F/b.levels;k++)edge.trim(wall,0,b.step*l+fh*k+.1,.157,22.13,.307,.731,white,4)
       }
     }
     const back=streetSide(b,2);
     for(let l=0;l<b.levels;l++){
       const h=l?b.step:b.step-5.14,y=b.step*(l+1)-h*.5;
       const shaft=back.put(l,'wall',0,y,.717,6.44,h,1.51,0xbac1c9,48);
       back.trim(shaft,0,y,1.521,3.44,h,.23,0x5f778d,6);
       for(let s of [-1,1]){
         const bay=back.put(l,'wall',s*10.44,y,.378,6.089,h,.786,0xcad6de,670,.42,1.254);
         back.trim(bay,s*10.44,y-h*.5+.26,.677,6.43,.516,.58,ash,48)
       }
       if(l===b.levels-1)back.trim(shaft,0,H+1.43,-1.07,7.49,3.05,5.433,ash,48)
     }
     const cap=blockAt(b,b.levels-1,'trim',0,H+1.29,-2.42,12.381,2.57,6.83,0xb4bfc1,48);
     band(b,cap,0,H+2.58,-2.42,12.87,.278,7.41,ash,48);
     for(let j=-3;j<=3;j++)band(b,cap,j*1.53,H+3.05,-2.42,1.18,.818,5.71,0x64717b,49);
     shops(b,i)
   }
   function garden([x,z,rot,F],i){
     const b=pavilion(x,z,42,19.5,F*3.089,'成达佳园 · '+(i+1)+' 栋',{
       rot,skin:413,frame:0xbcb3a1,cap:0xe2dfd6,chunk:6,floors:F,pitch:3.06,
       side:0,panel:17.72,roof:false,pent:2.81
     });
     const f=streetSide(b,0);
     for(let l=0;l<b.levels;l++)for(let s of [-1,1]){
       const rows=round((l+1)*F/b.levels)-round(l*F/b.levels);
       const y=b.step*(l+.5),base=l*b.step;
       const bay=towerStrip(f,l,'wall',s*14.92,y,8.947,b.step,412,rows,2.92,0xf7efe2,2.046,1.023);
       for(let k=0;k<rows;k++)f.trim(bay,s*14.92,base+k*b.step/rows+.249,2.01,9.34,.558,.411,0xded6c7,48);
       f.trim(bay,s*10.17,y,1.023,.562,b.step,2.426,0x907360,48);
       if(l===b.levels-1)f.trim(bay,s*14.68,b.H+.139,.884,10.66,.41,4.226,white,48)
     }
   }
   plantYard(42,1702,102,2363,1252,({g,radar})=>{
     const stone=radar?'#66726d':'#bcb5a9',leaf=radar?'#3d684a':'#789657';
     for(let [rows,lane] of [[peaks,-17],[gardens,-18]]){
       const track=rows.map(p=>pos(p,0,lane));
       cityStroke(g,track,stone,6.21);
       cityStroke(g,rows.map(p=>pos(p,0,lane-6.07)),leaf,4.16);
       for(const p of rows){
         cityStroke(g,[pos(p,0,lane),pos(p,0,20)],stone,5.12);
         const v=rows===peaks?16.7:13.27;
         cityStroke(g,[pos(p,-17,v),pos(p,17,v)],stone,6.21);
         if(!radar)for(let s of [-1,1])cityStroke(g,[pos(p,s*4.37,v+1.7),pos(p,s*13.4,v+1.7)],'#a99d8e',.46)
       }
     }
   },1);
   return ()=>{
     peaks.forEach(peak);gardens.forEach(garden);
     for(let [x,z,a] of [[229,-1429,.597],[194,-1408,.56],[153,-1390,.491],[117,-1377,.349],[79,-1365,.284],[40,-1353,.191],[3,-1348,.163]]){
       if(freePlot(x,z,24.32,13.104,a,2,3))neighborhoodHome('成达佳园 · 花园联排',x,z,24.32,13.104,3,a,{roof:0x695144,skin:413})
     }
     // Narrow planted slopes in the gap between the exhibition loading
     // road and housing gardens. Keep pedestrian lanes free of trunks.
     let seed=35;
     for(let [a,b] of [
       [[-51,-1380],[72,-1383]],[[71,-1389],[199,-1445]],[[212,-1451],[285,-1518]],
       [[296,-1542],[328,-1615]],[[329,-1633],[345,-1718]],[[352,-1740],[350,-1789]],
       [[349,-1810],[329,-1871]],[[323,-1886],[291,-1957]]
     ]){
       const n=round(hypot(a[0]-b[0],a[1]-b[1])/3.7);
       for(let k=0;k<n;k++){
         seed++;
         const x=mix(a[0],b[0],k/n)+8*sin(seed*2.53),z=mix(a[1],b[1],k/n)+9*cos(seed*3.85);
         if(freePlot(x,z,2.5,2.5,0,2,1)&&!obAt(x,.19,z,2.58,2.212))compactTree(x,z,.96+.27*sin(seed*.873),seed)
       }
     }
     for(let [x,z,rot] of peaks){
       const [a,b]=pos([x,z,rot],0,-24.2);
       if(freePlot(a,b,2.33,1.86,rot,1.926,1.71))parkBench(a,b,rot,'世纪峰景 · 花园步道')
     }
   }
 })();
