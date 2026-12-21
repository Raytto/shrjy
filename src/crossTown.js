// Tianfu 4th and 5th Streets. West side of the boulevard, north of the riverside.
Object.assign(civicSigns,{
 424:['抖音集团','C H E N G D U','#385466','#e7f2f4'],
 425:['成都桂溪广场','G U I X I   P L A Z A','#5c5952','#f7f3dc'],
 426:['长虹科技大厦','CHANGHONG   CENTER','#eceae3','#a62021'],
 427:['德必天府五街','W E   /   天府五街','#ce352f','#fffdf5'],
 428:['菁蓉汇','CHENGDU   INNOVATION','#3e3c34','#ffefc7'],
 429:['携程','成都研发中心','#0a579d','#ffffff'],
 430:['天府四街','TIANFU 4TH STREET','#18644d','#fffcdf'],
 431:['天府五街运动场','FOOTBALL   FIELD','#17362b','#f8f4ed']
});
yardBase(27,184,150,344,342,'#bdbeba');
yardBase(27,370,142,481,346,'#c9c8bd');
plantYard(27,76,125,800,372,({rect,path,pavers,box,circle,radar})=>{
 const grass='#698655',tan='#bfb6a4';
 path(tan,63,[106,293],[162,205],[184,176],[214,163]);
 rect(138,230,235,337,'#c4c1b2');
 path('#849465',15,[176,181],[198,154],[239,154]);
 rect(140,311,262,337,grass);
 path('#81965a',18,[269,184],[269,289],[253,317]);
 rect(341,258,365,326,'#647d4d');
 rect(394,212,460,253,'#849f6c');
 circle(412,233,13,11,'#c3c6be');
 rect(490,183,500,310,'#779658');
 rect(529,143,639,189,'#9b9da1');
 rect(564,187,586,315,'#9b9da1');
 rect(537,310,653,328,'#839551');
 path('#c6c5bb',6,[506,231],[537,230],[564,197],[587,230],[642,231],[734,238]);
 rect(688,188,740,293,'#7e9257');
 path('#c5b7a5',8,[693,277],[715,264],[715,216],[737,212]);
 circle(716,247,14.72,14.72,'#568e9a');
 circle(716,247,8.5,8.5,tan);
 if(!radar){
    pavers(515,131,644,210,'#777f86',4.8);
    for(let u=0;u<4;u++)for(let v=0;v<3;v++)box(559+u*8,157+v*8,3.7,3.7,grass);
    for(let p=0;p<7;p++)path('#e0ded5',1.13,[122+p*5.31,256],[173+p*6.4,179]);
 }
});
breezeway(27,6.78,[237,116],[236,148],[182,157],[170,162],[140,184],[111,203]);
breezeway(27,6.74,[274,115],[273,173],[273,256],[268,309],[252,339],[89,342],[48,345],[23,344]);
breezeway(27,7.24,[359,118],[359,204],[359,311],[484,311],[491,287],[487,130]);
breezeway(27,5.916,[346,365],[488,365],[657,354],[678,344],[702,340],[808,333],[878,335]);

function floatWing(b,level,f,spans,axis,low,high,extension,tone){
 const F=streetSide(b,f),w=min(F.len+extension,spans),y=.5*(high+low),h=high-low;
 const bar=F.put(level,'wall',axis,y,extension*.5,w,h,extension,tone,184,.74,1.17);
 F.trim(bar,axis,high-.207,extension*.5,w+.21,.456,extension+.22,0xd7d9da,48);
 F.trim(bar,axis,low+.123,extension*.5,w+.27,.328,extension+.29,0xb9bac0,4);
 for(let s of [-1,1])F.trim(bar,axis+s*(w*.5-.182),y,extension+.186,.339,h,.37,0xd5d8ce,4);
 F.light(bar,axis,low+.169,extension+.244,w,.104,.18,0xffedc4,0xffde98);
 return bar
}
function guixiGarden(){
 const pane=0xe2e7e9,blue=0xe4ebfa;
 const build=(x,z,w,d,h,n,l)=>{
   const b=pavilionAt(27,x,z,w,d,h,'天府四街 · 抖音集团 '+l,{side:2,skin:n>8?184:187,frame:0xd4dadc,cap:0xb9c1c5,floors:n,chunk:4,trim:0,roof:false,banding:0,pitch:1.528,sign:n===16?424:0});
   const fh=h/n;
   for(let q=0;q<4;q++){
     const f=streetSide(b,q),L=f.len;
     for(let k=0;k<b.levels;k++){
       const base=k*b.step,sy=k===b.levels-1,oy=(k+.5)*b.step,nv=max(1,round(L/2.267));
       const a=f.put(k,'trim',0,base+b.step-.159,.14,L+.44,.336,.91,pane,4);
       for(let j=0;j<nv;j++){
          const u=((j+.5)/nv-.5)*L;
          if(!k&&abs(u)<3.55)continue;
          f.trim(a,u,oy,.156,.132,b.step+.11,j%5===0?.756:.566,j%3===1?0x738da6:0xbccdd5,48)
       }
       for(let j=1;j<=round(b.step/fh);j++){
         let y=base+j*fh;
         const bevel=j===3&&(sy||k===1);
         f.trim(a,0,y-.51,.076,L+.216,.757,.294,bevel?0xf2e3c2:0xa2b6c1,48);
         if(bevel||j===1&&k<=1||sy&&j===4)f.light(a,0,y-.73,.275,L+.078,.181,.094,0xb8b8a5,0xffe5b8)
       }
       if(sy){
         f.trim(a,0,h-.119,.12,L+.934,.424,.951,0xbcccd5,4);
         f.light(a,0,h-.27,.621,L+.568,.149,.121,0xe3eff2,0xffe1a0)
       }
     }
   }
   const a=blockAt(b,b.levels-1,'trim',0,h+.55,0,w*.44,1.17,d*.65,0x848e96,4);
   for(let j=0;j<7;j++)band(b,a,0,h+1.347,(j-3)*d*.081,w*.39,.593,d*.046,0x686d75,49,0,0,0,2,1);
   return b
 };
 const a=build(540,242,30.11,85.319,76.85,16,'西楼'),d=build(608,264,31.79,77.93,57.945,12,'东楼');
 for(let k=2;k<4;k++){
   const f=streetSide(a,2),dy=a.step,l=k*a.step,y=l+dy*.5;
   const chin=k===2?.6:5.2;
   const bo=f.put(k,'wall',0,y,chin*.5,30.113,dy,chin,0xeaeff6,183,2.602,.8);
   for(let i=-6;i<=6;i++)f.trim(bo,i*2.455,y,chin+.075,.106,dy,.312,0xbfd2e0,4);
   for(let j=0;j<4;j++)f.trim(bo,0,l+(j+.03)*dy/4,chin+.02,30.231,.39,.296,0xabbac4,4);
   if(k===3){
     f.light(bo,0,l+.02,chin+.282,30.336,.243,.237,0xffedca,0xffd392);
     f.board(3,4.75,71.07,chin+.345,12.49,3.024,424,0x536573);
     const g=streetSide(a,1),len=21.016,up=l+.014;
     const corner=g.put(k,'wall',30.521,y,2.072,len,dy+.03,5.082,0xffebcb,187,1.88,.68);
     for(let j=0;j<=13;j++){
       let x=20.28+j*1.566;
       g.trim(corner,x,y,4.685,.146,dy+.134,.417,0xbbd1d3,4);
       g.light(corner,x,up+dy*.822,4.946,.093,dy*.345,.065,0xede9da,j%3===1?0x86e5ff:0xffdaa0)
     }
     for(let t=0;t<4;t++){
       let x=30.412-2.131*(t%2),yy=l+1.9+t*3.292;
       const [u,v]=g.pt(x,4.845);
       band(a,corner,u,yy,v,10.153,.286,.23,0xededdd,4,g.a,0,t%2?.307:-.307);
       g.light(corner,x-4.723,yy+1.582,5.022,2.6,.172,.165,0xe9c5a9,0xffeebd)
     }
     g.light(corner,30.521,up,4.757,len,.274,.237,0xe0d1b6,0xffdc9d);
     g.light(corner,40.8,y,4.786,.217,dy+.128,.32,0xe6e1d4,0xffdbab)
   }
 }
 floatWing(d,2,0,31.754,0,d.step*2,57.938,4.16,blue);
 const bridge=arcadeWing(27,558,267,590,267,16.782,14.161,'四街 · 共享连廊',0xc9cdd4,9.21,4);
 const wave=pavilionAt(27,523,160,32.57,19.03,12.95,'四街 · 访客中心',{skin:183,side:2,frame:0xdeddd6,cap:0xe3e4e3,floors:3,sign:424,roof:false});
 for(let k=0;k<2;k++){
    const f=streetSide(wave,k);
    for(let j=0;j<round(f.len/.757);j++){
       const x=j*.757+.342-f.len*.5,c=.76+.546*sin(j*.363+k);
       const t=f.put(0,'trim',x,8.285,c*.5,.125,8.967,c+.2,0xe0e2e4,4);
       if(j%4===2)f.light(t,x,8.265,c+.157,.054,8.917,.18,0xcce3f0,0x9ce8ff)
    }
 }
 for(let j=0;j<4;j++)for(let i=0;i<3;i++)avenueSapling(27,559+j*8,157+i*8,.784,j*3+i);
 kioskSign(27,607,157,7.228,-PI,424);
 // Old campus: white blades separated by gardens and a low, recessed connector.
 for(let i=0;i<2;i++){
   const Q=pavilionAt(27,678+i*81,235,31.334,98.121,35.35-i*6.2,'成都桂溪广场 · '+(i?'东区':'西区'),{side:i?1:3,skin:381,frame:0xe7e7df,cap:0xe2dfd4,glass:0xf4f1df,trim:1,floors:i?7:8,sign:425,chunk:4,pitch:1.635,banding:.6,roof:false});
   greenDeck(Q,Q.levels-1,0,0,Q.H+.18,16.62,41.508,1)
 }
 arcadeWing(27,694,185,744,185,11.844,15.71,'桂溪广场 · 展示间',0x4d6370,6.47,5);
 arcadeWing(27,697,277,741,277,10.591,21,'桂溪广场 · 多功能厅',0x8196a1,7.75,5);
 for(const p of [[690,154,806,154,7.55,1.19,2],[811,179,814,267,7.2,.96,2],[805,304,807,327,8.3,1.08,2],[653,309,753,311,6.778,.861,3],[520,330,689,330,7.54,1.058,5],[709,195,721,221,6.679,.896,8],[730,253,697,251,6.77,.717,9],[497,201,496,318,7.45,.986,1]])stripTrees(27,...p)
}
function crossTown(){for(const _ of crossTownSteps()){}}
function* crossTownSteps(){
 guixiGarden();yield;
 if(typeof fourHigh==='function'){fourHigh();yield}
 if(typeof techSouth==='function'){techSouth();yield}
 if(typeof publicPitch==='function'){publicPitch();yield}
 if(typeof riverWest==='function')riverWest()
}
function fourHigh(){
  const warm=0xe2e4e2,frost=0x97b7ce;
  const a=cornerOffice(27,227,225,43.616,54.552,154,38,'长虹科技大厦 · A 座',{side:2,rad:10.38,arcs:4,skin:183,stepW:9.2,pitch:1.477,frame:warm,lip:.336,clad:.619,bar:4.372,edge:true,light:true,poster:426});
  const b=cornerOffice(27,149,320,98.37,30.133,84,20,'长虹科技大厦 · B 座',{side:2,rad:4.08,arcs:2,skin:182,frame:warm,lip:.625,sign:426});
  for(let j=0;j<a.levels;j++){
     const h=j*a.step,Y=h+a.step*.5;
     for(let s of [-1,1]){
       const f=streetSide(a,s>0?1:3);
       const q=f.put(j,'trim',0,Y,.76,5.29,a.step+.034,1.985,0x4d6276,48);
       for(let n of [-1,1])f.trim(q,n*2.514,Y,1.645,.394,a.step+.042,1.45,warm,4);
       for(let row=0;row<5;row++){
         f.trim(q,0,h+(row+.88)*a.step/5,1.798,4.937,.181,.494,frost,4)
       }
     }
  }
  const canopyA=arcadeWing(27,193,301,222,259,13.72,10.5,'科技大厦 · 连廊',0x6f8c8f,6.226,1);
  const shade=pavilionAt(27,184,280,24.76,12.49,9.624,'科技大厦 · 展厅',{side:3,skin:187,floors:2,retail:1,roof:false});
  kioskSign(27,177,172,8.97,-PI+.16,426);
  for(let k of [0,1]){
     const b=cornerOffice(27,313,k?298:186,k?42:44,k?61.917:57.94,k?68.71:84.66,k?15:19,'携程信息技术大楼 · '+(k?'B':'A'),
       {side:1,skin:187,rad:12.4,arcs:3,bar:3.837,frame:0xf2efe6,clad:1.242,lip:.843,poster:429,light:true,roof:false});
     greenDeck(b,b.levels-1,0,0,b.H,23.315,32.5,1.125);
  }
  arcadeWing(27,314,219,314,264,14.872,17.324,'四街 · 创意长廊',0x8497aa,10.05,6);
  const f=pavilionAt(27,424,185,75.324,31.428,34.741,'四街 · 社区服务中心',{side:2,frame:warm,skin:182,trim:1,chunk:4,floors:8,cap:0xe4e4e3});
  pavilionAt(27,424,277,74.335,32.615,40.822,'四街 · 综合楼',{side:0,frame:0xe9d8c7,glass:0xf9f0e1,skin:182,trim:1,floors:9});
  pavilionAt(27,421,331,86.79,17.58,18.3,'四街 · 商业街',{side:0,skin:381,trim:1,glass:0xb5b7b2,floors:4,retail:2,roof:false});
  for(let q of [[363,151,364,307,6.37,.873,4],[391,343,492,344,7.63,.899,4],[179,157,241,158,7.26,1.075,8],[247,290,121,290,7.83,.903,3],[152,204,92,291,7.73,.943,5],[107,328,242,330,6.66,.885,2],[741,329,803,319,6.93,.78,3],[449,230,397,232,6.68,.875,2]])stripTrees(27,...q);
  for(let p of [[385,145,461,145],[172,205,149,244],[127,288,182,288]])rowBed(27,...p,1.195,0xf29462);
  kioskSign(27,817,144,6.423,-HPI,430)
}

// Shaded promenade, creative studios, and public sports facilities off 5th Street.
yardBase(27,18,374,220,683,'#afaca8');
plantYard(27,-60,352,692,969,({path,pavers,rect,box,circle,radar})=>{
 const sand='#cabdae',walk='#cdcbc2',lawn='#62824e',pave='#b7b9b2';
 rect(254,417,440,590,lawn);
 path(pave,72,[262,682],[363,678],[405,713],[358,771],[305,768]);
 rect(242,625,372,728,pave);
 rect(366,611,470,637,'#6b9080');
 path(walk,12,[190,413],[349,414],[415,446],[446,497],[477,547],[470,571],[421,601],[411,614],[405,644]);
 path(walk,8,[297,485],[441,480],[466,436],[491,409],[610,387],[688,385]);
 rect(266,493,350,558,'#b75142');
 rect(485,421,564,547,'#618553');
 // Gently curved park pond. Alternating shallow bands keep the outer edge on the paving canvas.
 for(let t=0;t<3;t++){
   let c=['#cfc1ab','#799ca0','#558b95'][t];
   path(c,41-4*t,[526,442],[521,466],[523,492],[535,534],[551,556]);
   circle(526,437,20.61-2*t,17-t,c);
   circle(552,562,19-2*t,11-t,c,.381);
 }
 circle(503,467,12,21,'#9ead61',-.35);
 path('#c4c9af',7,[555,436],[580,422],[647,410],[684,406]);
 rect(585,426,675,576,'#c6c2b4');
 rect(593,469,668,517,'#bf6450');
 rect(396,461,449,508,'#627b59');
 for(let k=0;k<3;k++){
    path(k===1?'#9fa3a7':walk,26,[40,401+k*67],[224,406+k*67]);
    rect(31+k*14,521,110+k*14,615,lawn)
 }
 rect(142,422,223,467,lawn);
 circle(120,551,27,35,'#c4bfad');
 circle(120,551,18,22,'#768c57');
 path(walk,6,[23,563],[96,537],[124,547],[143,601],[194,611],[233,611]);
 rect(261,670,351,713,'#829465');
 circle(322,681,14,12,'#a9c1b8');
 path(walk,28,[390,768],[534,662]);
 path(sand,13,[521,764],[587,710],[631,687],[676,683]);
 rect(500,782,548,890,'#c1b9a9');
 rect(562,665,674,680,'#849051');
 if(radar)return;
 pavers(256,660,380,744,'#9a988f',6.7);
 for(let i=0;i<7;i++)box(120,663+i*4.7,22,2.1,'#ede7d1');
 for(let i=0;i<11;i++)box(520,761+i*12,22,3.8,i%2?'#cdb88f':'#aca9a4');
 for(let i=0;i<8;i++){
   circle(518+sin(i*5.6)*5.89,476+i*8.7,5.5,.79,'#82b6bb')
 }
});
breezeway(27,6.93,[137,720],[139,619],[136,416],[132,359]);
breezeway(27,6.18,[0,460],[79,462],[126,458],[171,455],[244,458]);
breezeway(27,6.38,[-88,611],[14,617],[134,629],[225,630],[249,619],[318,609],[388,610],[427,636],[463,673],[491,709]);
breezeway(27,7.637,[13,363],[204,361],[230,369],[243,387],[247,531],[251,652],[267,785]);
breezeway(27,6.34,[430,903],[368,857],[346,835],[353,811],[380,787],[482,700],[540,653],[557,634],[564,614]);
breezeway(27,6.05,[393,876],[392,849],[417,813],[454,789],[495,742],[543,714],[558,717],[558,925],[532,956]);
function techSouth(){
 let i=0;
 for(let [x,z,w,d,h,a] of [[83,389,81.43,19.657,34.6,.012],[42,423,21.6,32.89,42.16,.019],[108,429,33.218,23.96,35,.033],
     [66,497,79.63,24.8,34.2,.045],[34,561,31.091,49.27,21,.022],[82,591,36.56,31.832,28,.051],
     [188,397,55.118,38.574,34.6,.013],[185,491,50.86,34,27.2,0],[191,557,49.84,46.21,34.31,.015],
     [69,654,70.2,20.43,30,-.044],[194,663,72.8,21.11,31,-.247],[292,384,76.6,18.1,31,.036],[345,432,127,21.334,28,0],
     [341,576,87.476,18.101,36.341,.018],[407,516,55.89,27.81,31.67,-.77]]){
    const tall=i++%4===1;
    const t=pavilionAt(27,x,z,w,d,h,'菁蓉汇 · 创新楼 '+i,{skin:tall?184:381,frame:0xa9a6a3,glass:tall?0xeacaae:0xc5b39f,rot:a,chunk:4,pitch:1.827,cap:0x867a72,sign:i===10?428:0,poster:i===7?428:0,trim:tall?1:0,side:i%3===1?0:3,floors:round(h/4.16),dense:i===7||i===11||i===10?1:0,retail:1,roof:false});
    greenDeck(t,t.levels-1,0,0,h+.1,w*.636,d*.48,.62)
 }
 kioskSign(27,128,672,8.914,-.021,428);
 rowBed(27,102,681,120,681,1.22,0xedc487);
 for(let p of [[232,391,229,535,.814,3],[52,520,115,519,1.007,8],[125,549,125,618,.87,4],[97,546,67,550,.896,9],[153,595,231,600,1.089,8],[214,687,151,680,.792,8],[362,456,279,450,.87,2]])hedgerow(27,...p);
 // WE low rise work centre above the diagonal approach. White overhangs, offset service strip.
 const A=pavilionAt(27,302,667,76.842,34.319,41.712,'德必天府五街 · 创意园',{skin:183,frame:0xeae9df,cap:0xe6e8e2,chunk:2,banding:.88,trim:1,floors:10,side:0,poster:427,retail:1,roof:false});
 const B=rowWing(27,369,651,421,705,31.852,42.41,'德必天府五街 · 创享园',{skin:187,frame:0xeeeef3,banding:.6,trim:1,floors:10,side:0,sign:427,pent:2});
 for(let b of [A,B]){
   for(let k=0;k<b.levels;k++){
     const f=streetSide(b,0),unit=b.H/10;
     for(let j=1;j<=2;j++){
        let y=k*b.step+j*unit;
        const o=f.put(k,'trim',0,y-.36,.316,f.len+.55,.729,1.026,0xe1e7ea,4);
        if(j===2)f.light(o,0,y-.75,.721,f.len-.21,.068,.182,0xf1ecce,0xffd062)
     }
   }
 }
 const kiosk=cornerOffice(27,305,737,37.268,29.728,11.89,2,'天府五街 · 设计空间',{side:2,arcs:2,skin:185,rad:6.934,lip:1.144,roof:false});
 greenDeck(kiosk,0,0,0,12.018,22.988,17.71,.905);
 for(let z of [706,720,735])parkBench(...gp(27,356,z),-HPI);
 kioskSign(27,347,778,8.441,-.66,427);
 for(let p of [[303,790,259,766,1.12,8],[283,700,341,700,.82,8],[264,610,414,609,1.042,8],[376,756,417,723,.893,3]])hedgerow(27,...p);
 for(let p of [[119,526,126,609,23,37,.752],[390,402,515,442,24,71,.957],[457,456,494,550,35,11,1.083],[564,454,585,556,25,161,1.217],[260,474,388,481,28,133,.859],[490,564,550,597,18,25,.814],[351,365,469,413,24,132,1.19]])grove(27,...p);
 const oak=pavilionAt(27,612,377,59.58,16.924,18.627,'天府街坊 · 东庭',{side:0,skin:381,frame:0xcdbca5,glass:0xefcbb6,chunk:4,floors:4});
 for(let j of [0,1,2]){
   let w=68.1,h=j===2?15.81:22.685;
   const c=pavilionAt(27,631,[448,531,581][j],w,18.787,h,'天府街坊 · 滨园 '+(j+1),{side:j?2:0,skin:j===2?182:381,frame:0xddd8cd,glass:0xd3b79b,chunk:4,trim:0,floors:j===2?4:5});
   if(j===2)greenDeck(c,0,0,0,h+.069,52.05,13.122,.612)
 }
 for(let q of [[490,402,527,405,.941,14],[605,564,677,559,1.07,22],[683,398,687,610,.983,28],[284,596,487,583,1.061,66],[585,431,581,573,1.218,31]])hedgerow(27,...q)
}

const sportsGrounds=[];
function makeGoal(ref,x,z,s=1){
 const [u,v]=gp(ref,x,z),a=s===-1?0:PI,r=(x,y,z,w,h,d,c,owner=null)=>{
   const X=u+s*x,Z=v+s*z;
   if(!owner)return piece(null,'goal',X,y,Z,w,h,d,c,4,0,a,1,1,1,street);
   else return form(owner,X,y,Z,w,h,d,c,4,a,0,0,1,1,1,street)
 };
 const poles=[];
 for(let j of [-1,1]){
   const q=r(j*3.66,1.246,0,.124,2.492,.126,0xf1efe3);
   poles.push(q);
   r(j*1.84,2.476,0,3.714,.124,.126,0xf6eee6,q);
   r(j*3.656,1.246,1.901,.095,2.492,.094,0xd5dada,q);
   for(let y of [.062,2.457])r(j*3.659,y,.95,.098,.094,1.899,0xd8d7d4,q);
   for(let i=0;i<13;i++){
      const x=(i+.5)*.28*j;
      r(x,1.24,1.9,.021,2.427,.022,0xe1e4e3,q);
      r(x,2.436,.94,.024,.038,1.863,0xe1e4e3,q)
   }
   for(let i=0;i<9;i++){
      const y=.273*(i+.39);
      r(j*1.83,y,1.9,3.66,.027,.031,0xe3e4de,q);
      r(j*3.66,y,.94,.023,.035,1.892,0xe2e3db,q)
   }
 }
 return {x:u,z:v,s,poles}
}
function fieldLamp(ref,x,z,a,h=16.43){
 const [u,v]=gp(ref,x,z),b=piece(null,'lamp',u,h*.5,v,.351,h,.376,0x54646b,4,0,a,1,1,1,street);
 form(b,u,.629,v,.756,1.253,.756,0x3f5158,4,a,0,0,1,1,1,street);
 form(b,u,h-.2,v,3.881,1.438,.279,0x415254,4,a,0,0,1,1,1,street);
 for(let i=0;i<4;i++)for(let j=0;j<2;j++){
    const t=(i-1.5)*.91,dx=cos(a)*t+sin(a)*.18,dz=cos(a)*.18-sin(a)*t;
    form(b,u+dx,h-.546+j*.691,v+dz,.791,.532,.241,0xfef4d1,7,a,.362,0,1,1,1,street)
 }
 return b
}
function publicPitch(){
 const end1=makeGoal(27,626,751.4,-1),end2=makeGoal(27,626,876.6,1);
 sportsGrounds.length=0;sportsGrounds.push({x:end1.x,z:mix(end1.z,end2.z,.5),ends:[end1,end2]});
 const shade=site('五街运动场 · 西看台',...gp(27,522,814),14.677,58.971,7.988,1,0,'arena');
 for(let k=0;k<7;k++){
   const z=(k-3)*8.437,x=-5.87,p=blockAt(shade,0,'core',x,3.839,z,.532,7.699,.472,0x5b615b,4);
   band(shade,p,.17,7.25,z,14.855,.29,8.442,0xe7ded1,48,0,0,.121,1,2);
   for(let s of [-1,1]){
     band(shade,p,s*6.58,7.317+s*.82,z,.347,.595,8.429,0x90663d,4);
     band(shade,p,s*6.56,6.917+s*.82,z,.158,.212,8.412,0xffedcd,7)
   }
   band(shade,p,-3.57,5.795,z,6.313,.213,.345,0x746557,4,0,0,.371)
 }
 for(let i of [-1,1]){
    fanSeats(27,526,814+i*16.452,23,5,HPI);
    for(let j of [-1,1])fieldLamp(27,626+71.44*j,814+64.22*i,atan2(-j,-i),17.324)
 }
 sideBoard(shade,1,6.565,10.07,1.374,431,.576);
 const hub=cornerOffice(27,653,653,37.74,32.9,16.121,3,'五街运动场 · 训练中心',{frame:0xb8a58e,rad:3.75,arcs:2,skin:182,lip:1.29,side:0,sign:431,roof:false});
 greenDeck(hub,0,0,0,16.137,25.73,21.67,.9);
 for(let [x,z,a] of [[677,743,-HPI],[552,902,HPI],[585,695,0],[648,939,PI]])parkBench(...gp(27,x,z),a);
 fanSeats(27,556,641,14,3,HPI);
 fanSeats(27,340,598,18,3,PI);
 for(let t of [[581,690,677,690,.996,12],[687,772,691,904,.875,16],[578,937,669,936,.892,27],[550,749,546,703,.89,31],[489,753,492,849,1.12,8],[488,873,564,931,1.083,23]])hedgerow(27,...t);
 for(let [x,z,w,d] of [[479,789,28,39],[671,945,27,55],[534,866,22,43],[492,708,31,28]])grove(27,x,z,x+w,z+d,12,round(x+z),.9);
 for(let i=0;i<4;i++){
    const w=rowWing(27,389+i*41,803-i*31,424+i*41,777-i*31,22,16.21+i*3.5,'五街 · 北岸街坊 '+(i+1),{floors:4+i,frame:0xf8f1dc,glass:0xf1ebdd,roof:false,retail:1,skin:182,side:2,trim:0});
    greenDeck(w,w.levels-1,0,0,w.H+.1,24.316,13.267,.673)
 }
}

