// The Tianfu Avenue commercial frontage and the two northern Software Park campuses.
// Plan coordinates in survey panel 35. The building dimensions below are metres.
Object.assign(civicSigns,{
 402:['新 希 望 国 际','NEW HOPE   ·   INTERNATIONAL','#424342','#f5efde'],
 403:['通 威','T O N G W E I','#11518a','#ffffff'],
 404:['航兴国际广场','HANGXING   PLAZA','#253752','#f6f6f6'],
 405:['天府软件园 A 区','SOFTWARE PARK   /   A','#334849','#ecdb8f'],
 406:['天府软件园 B 区','SOFTWARE PARK   /   B','#334849','#ecdb8f']
});
function cornerOffice(ref,u,v,W,D,H,F,title,opt={}){
 const {rad=5,arcs=3,rot=0,floorsPer=5,skin=183,stepW=11.82,side=1,poster=0,sign=poster,pitch=1.742,
   frame=0xe4e3da,glass=0xffffff,top=0xbcc4c1,clad=0,lip=.14,bar=0,edge=false,light=false,roof=true}=opt;
 const N=ceil(F/floorsPer),b=site(title,...gp(ref,u,v),W,D,H,N,rot,'block');
 const outline=opt.outline||roundedOutline(-W*.5,W*.5,-D*.5,D*.5,rad,arcs);
 b.tex=skin;b.storeys=F;b.tint=glass;b.frame=frame;
 const ends=outline.map((p,k)=>TianfuSky.ribbonSide(b,p,outline[(k+1)%outline.length]));
 const kmax=outline.length,front=((side+3)%4+1)*(arcs+1)-1;
 for(let l=0;l<N;l++){
    const y0=H/F*floor(l*F/N),y1=H/F*floor((l+1)*F/N),dy=y1-y0,fh=H/F,rows=round(dy/fh);
    const last=l===N-1,at=y1-.183;
    const spine=blockAt(b,l,'core',-.177*W,y0+dy*.5,-.171*D,1.083,dy,1.118,frame,48);
    blockAt(b,l,'core',.177*W,y0+dy*.5,.171*D,1.083,dy,1.118,frame,48);
    if(!l||last||l%2===0)cutSlab(b,l,outline,at,13.22,.321,last?top:frame);
    if(last)solidOutline(b,l,outline,y1+.012,spine,top,48);
    for(let k=0;k<kmax;k++){
       const f=ends[k],L=f.len,axial=k%(arcs+1)===arcs;
       const gate=k===front||k===(front+kmax*.5)%kmax;
       let n=max(1,ceil(L/stepW));
       if(!l&&gate&&n%2===0)n++;
       const width=L/n,base=l===0&&gate&&L>5?min(dy,fh*1.76):0;
       for(let col=0;col<n;col++){
          const x=width*(col-(n-1)*.5),wide=width+.027;
          let o;
          if(base>0){
             if(col===n>>1)o=arcadeDoor(f,l,x,width,base,k===front?sign:0,frame);
             else{
               o=towerStrip(f,l,'wall',x,base*.5,wide,base,20,1,1.796,glass);
               f.trim(o,x,1.01,.027,wide,2.042,.512,0x435363,48);
               f.trim(o,x,base-.446,.055,wide,.903,.647,frame,48)
             }
          }
          if(dy-base>.02)o=towerStrip(f,l,'wall',x,y0+(base+dy)*.5,wide,dy-base,skin,max(1,round((dy-base)/fh)),pitch,glass,.38,-.169);
          if(lip>0||last){
             const h=last?max(.433,lip):lip;
             f.trim(o,x,y1-.5*h,.05,wide+.04,h,.622,frame,48)
          }
          if(axial&&clad&&(!gate||l)&&(!col||col===n-1)){
            let w=min(width*.64,clad);
            f.trim(o,x+(width-w)*.5*(col===0?-1:1),y0+dy*.5,.075,w,dy+.01,.753,frame,48)
          }
          if(bar&&axial){
             let count=ceil(width/bar);
             for(let j=0;j<count;j++){
               const X=x+((j+.5)/count-.5)*width;
               if(base>0&&col===n>>1&&abs(X)<3)continue;
               f.trim(o,X,y0+dy*.5,.089,.179,dy+.014,.585,frame,48)
             }
          }
          if(edge&&axial&&(col===0||col===n-1)){
             const X=x+(width-.396)*.5*(col===0?-1:1);
             f.trim(o,X,y0+dy*.5,.062,.396,dy+.005,.71,top,48);
             if(light)f.light(o,X,y0+dy*.5,.439,.141,dy,.139,0xf4f5ef,0xffefc9)
          }
          if(light&&last)f.light(o,x,y1-.381,.38,wide,.116,.121,0xe4e6e4,0xbadffd);
       }
       if(last&&k===front&&poster)f.board(l,0,H-4.083,.747,min(.87*L,20.37),min(.187*L,4.613),poster,0x1b354d)
    }
 }
 if(roof)roofKit(b,H+.106,1.42);
 return b
}
// Near-oval blue tower, its narrower east-west companion and a five-storey stone base.
yardBase(35,718,6,881,172,'#b5b6ab');
breezeway(35,5.62,[721,1],[722,127],[733,152],[826,155],[850,137],[849,55],[829,14],[780,10]);
plantYard(35,727,3,884,178,({box,rect,path,pavers,circle,radar})=>{
 path('#618749',11,[738,166],[847,165],[862,150],[860,27],[855,16]);
 path('#749250',9.2,[875,31],[875,146]);
 rect(737,16,823,139,'#c5c5b9');rect(786,75,880,101,'#b6b4a3');
 if(!radar){pavers(788,76,875,100,'#9a968c',5.41);for(let i=0;i<3;i++)circle(802,88,9+i*3,8+i*3,'#a8a293',0,1.13)}
 rect(732,119,747,145,'#6b8f54');rect(762,62,790,69,'#557244')
});
function tongweiA(){
 const b=cornerOffice(35,765,94,47.17,54.81,169,39,'通威国际中心',{rad:12.231,arcs:5,skin:183,frame:0x95b2c0,top:0xb5c9d6,bar:0,lip:.247,light:true,poster:403,sign:387,roof:false});
 const l=b.levels-1,roof=blockAt(b,l,'trim',-2.1,169.46,3.7,17.45,.924,20.63,0x768791,48);
 for(let j=0;j<13;j++){
   band(b,roof,-8.74+(j%2)*5.481,170.76,6+(j-6)*1.113,3.94,1.78,.947,0x536774,49)
 }
 const wing=cornerOffice(35,818,46,25.775,37.1,22.31,5,'通威国际中心 · 会议厅',{rad:4.08,arcs:2,skin:182,frame:0xc5c5b8,lip:1.016,side:1,roof:false});
 greenDeck(wing,0,0,0,22.431,15.7,20,.864);
 const plaza=cornerOffice(35,814,121,21.41,32.046,22.71,5,'通威国际中心 · 裙楼',{rad:3.73,arcs:2,skin:182,frame:0xc8c7bd,lip:.91,side:2,roof:false});
 greenDeck(plaza,0,0,0,22.835,14.96,21,.82);
 arcadeWing(35,789,53,805,53,13.97,21.91,'通威国际中心 · 北廊',0x68818e,7,14);
 arcadeWing(35,791,126,807,126,14.64,21.89,'通威国际中心 · 南廊',0x6b8497,7,14);
 kioskSign(35,865,109,9.58,HPI,387);
 for(const q of [[874,36,875,71,7.9,1.17,1],[875,110,875,158,7.26,1.095,7],[852,162,740,164,7.05,.919,9],[728,24,726,132,8.11,.917,11]])stripTrees(35,...q)
}
function tianfuCorridor(){
 tongweiA();landGate();
 if(typeof bigSource==='function')bigSource();
 if(typeof jitaiFrontage==='function')jitaiFrontage();
 if(typeof softwareNorth==='function')softwareNorth();
 if(typeof riverEstate==='function')riverEstate();
 if(typeof jitaiBusiness==='function')jitaiBusiness()
}
// Deep blue office pairs on either side of the covered Dayuan arcade.
yardBase(35,558,381,700,540);
yardBase(35,727,380,891,538,'#b8b7af');
breezeway(35,5.63,[698,365],[696,507],[686,536],[637,546]);
breezeway(35,5.36,[760,365],[761,421],[770,443],[769,491],[762,507],[760,555]);
plantYard(35,570,372,897,547,({rect,path,box,circle,pavers,radar})=>{
 rect(619,447,678,462,'#7b905d');
 rect(785,456,839,502,'#818f67');
 circle(812,480,17.8,13.6,'#cdd1c3');
 path('#cbc4b5',15,[853,379],[853,517],[888,544]);
 path('#66844d',18,[877,391],[879,436]);
 path('#5d8155',17,[862,476],[874,503]);
 path('#c1bfac',10,[806,452],[812,477],[828,479],[845,468],[879,449],[893,453]);
 path('#c8bbaa',9,[630,515],[682,520],[693,537]);
 rect(651,517,686,531,'#638444');
 if(!radar)for(let i=0;i<4;i++)box(859+i*4.2,534-i*1.66,1.97,16,'#8a8e8d',.358)
});
function bigSource(){
 const opts={rad:2.82,arcs:2,skin:184,frame:0xd2d7db,top:0xc3c9ce,lip:.087,edge:true,light:true,clad:1.73,bar:5.36};
 const a=cornerOffice(35,815,416,48.893,36.56,99.95,24,'大源国际中心 · 北座',{...opts,side:1,poster:386});
 const b=cornerOffice(35,795,510,46.123,29.548,99.95,24,'大源国际中心 · 南座',{...opts,side:0,poster:0});
 // Sky garden with recessed planting at the bridge.
 const link=arcadeWing(35,797,435,797,493,13.61,40.41,'大源国际中心 · 空中花园',0x637780,32.44,8);
 greenDeck(link,0,-1.044,0,40.484,23.12,9.339,.82);
 const c=pavilionAt(35,744,470,24.983,42.02,22.48,'大源国际中心 · 商业',{floors:5,skin:185,side:3,trim:1,sign:0,retail:2,frame:0x374949,dark:0x2c3c42,banding:.23,roof:false});
 greenDeck(c,c.levels-1,0,0,22.51,16.92,30.741);
 const d=cornerOffice(35,628,426,36.67,50.014,98.83,24,'大源国际中心 · 二期',{...opts,bar:0,side:1,poster:386});
 pavilionAt(35,662,484,34.1,20.74,74.45,'城南公寓酒店',{side:1,dense:1,skin:182,frame:0x979995,trim:1,pent:2.5,floors:19});
 pavilionAt(35,582,435,21.6,72.983,26.418,'大源国际中心 · 西楼',{side:3,dense:1,skin:185,frame:0x6c7981,retail:2,trim:0,floors:6});
 pavilionAt(35,602,508,54.78,22.564,46.488,'大源国际中心 · 创意园',{side:0,skin:183,frame:0xd7ddde,retail:1,trim:0,floors:11});
 kioskSign(35,862,472,7.06,HPI,386);
 for(const q of [[875,387,877,433,6.824,1.06,4],[874,483,869,514,6.651,1.12,6],[730,532,797,538,8.683,.89,1],[659,527,685,528,7.663,.732,9],[683,397,685,443,7.215,.987,9]])stripTrees(35,...q)
}
// Thin exterior planter runs double as public bench edging.
function rowBed(id,x,z,X,Z,scale=1,floral=0){
 const A=gp(id,x,z),B=gp(id,X,Z),L=hypot(A[0]-B[0],A[1]-B[1]);
 const a=atan2(A[1]-B[1],B[0]-A[0]),N=max(1,round(L/7.8));
 for(let i=0;i<N;i++){
   const t=(i+.5)/N,x=mix(A[0],B[0],t),z=mix(A[1],B[1],t),w=L/N-.117,dep=1.16*scale;
   const q=piece(null,'bench',x,.22,z,w,.44,dep,0x959b95,48,0,a,2,1,1,street);
   form(q,x,.456,z,w+.022,.104,dep+.127,0xdad6c7,48,a,0,0,3,1,.97,street);
   if((i+3)%5!==0){
     form(q,x,.586,z,w-.182,.212,dep-.13,0x4f723e,52,a,0,0,3,1,1,street);
     for(let j=0;j<(floral?5:3);j++){
       const h=(floral?.242:.362)+.12*cos(1.64*i-3.52*j),u=(.5-(.5+j)/(floral?5:3))*w;
       const co=floral&&j%2===0?floral:i%2===0?0x779f47:0x6c8e49;
       form(q,x+u*cos(a),.646+h*.38,z-u*sin(a),w/(floral?5.98:3.614),h,dep*.721,co,52,a+.066*j,.121,.08,1,1,.96,street)
     }
   }else form(q,x,.527,z,w-.188,.09,dep-.08,0x97653d,51,a,0,0,5,1,1,street)
 }
}
// Jobs, food, hotels and service alleys between the Third and the Fourth Street junctions.
for(const [x,z,u,v] of [[390,594,532,765],[556,601,698,761],[725,607,891,764],[392,788,533,935],[557,792,694,937],[727,788,894,934],[351,972,534,1155],[561,960,699,1165],[727,962,872,1149]]){
 yardBase(35,x,z,u,v,(z+v)%2?'#bfbeb8':'#b6b6ac')
}
breezeway(35,4.84,[908,731],[868,733],[738,733],[708,703]);
breezeway(35,5.78,[546,683],[477,688],[377,686]);
breezeway(35,5.61,[437,776],[436,872],[451,887],[549,888]);
breezeway(35,5.82,[710,837],[824,839],[859,851],[878,888],[877,916],[866,948]);
breezeway(35,5.61,[707,971],[785,972],[840,977],[855,995],[851,1090],[827,1116],[769,1149],[717,1149]);
breezeway(35,5.72,[463,948],[462,1013],[462,1101],[487,1137],[546,1138]);
plantYard(35,286,584,913,1162,({rect,path,box,circle,pavers,radar})=>{
 rect(874,608,892,670,'#729357');rect(845,699,900,721,'#7a9b55');
 rect(617,654,636,753,'#6d8755');rect(461,634,476,676,'#668750');
 path('#868786',6,[451,594],[451,650],[410,650],[404,632]);
 path('#b7aa93',8,[854,594],[860,693],[882,713]);
 path('#67884e',10,[757,616],[758,682]);
 path('#64834e',18,[430,788],[408,858],[403,909]);
 path('#789447',9,[756,787],[755,831],[762,912],[787,926]);
 rect(845,856,865,920,'#6a9157');
 rect(384,1016,433,1114,'#73905b');
 path('#5c8056',12,[898,804],[893,925],[902,940]);
 path('#729856',58,[885,977],[883,1071],[850,1144]);
 rect(778,1082,834,1116,'#688447');rect(618,1009,659,1063,'#708f51');
 rect(680,1080,701,1158,'#638754');
 path('#cabfa9',5,[890,977],[864,1040],[886,1093],[869,1168]);
 path('#bcb998',6,[864,1118],[835,1121],[805,1142],[750,1142]);
 circle(886,1060,12.1,13.37,'#bdc2aa');circle(886,1060,7.9,9.2,'#7da598');
 if(!radar){
   for(let k=0;k<7;k++)box(600+8*k,748,5.26,5.26,'#a09484',PI*.25);
   for(let k=0;k<6;k++)box(744+8*k,1118,5.372,5.372,'#9a9a94',PI*.25)
 }
});
function jitaiFrontage(){
 const m=(u,v,w,d,h,name,skin=182,side=0,props={})=>pavilionAt(35,u,v,w,d,h,name,{skin,side,floors:round(h/3.89),frame:0xddd9cf,dark:0x455765,trim:1,chunk:5,...props});
 // New Hope: narrow, dark glazed fins and a punched-stone end wall; opposing lobbies at the arcade.
 for(const [i,x,z,w,d,h,side] of [[0,801,642,73.842,38.94,99.90,2],[1,619,682,42.214,86.776,99.86,1],[2,798,710,69.811,24.337,89.68,0]]){
   const b=m(x,z,w,d,h,'新希望国际 · '+['A','B','C'][i]+' 座',184,side,{frame:0x817f78,dark:0x454e55,trim:0,pitch:1.57,poster:402,sign:402,panel:13.14,floors:i===2?24:26,retail:1,glass:0xdfd9d0,cap:0xc6c5bf});
   for(let l=0;l<b.levels;l++)for(let q=0;q<4;q++){
     const f=streetSide(b,q),L=f.len,largeFace=q%2===side%2,inc=largeFace?4.41:6.7;
     for(let k=0;k<=L+1;k+=inc){
        const u=(k/(inc*round(L/inc))-.5)*(L-.511);
        if(!l&&abs(u)<5.12)continue;
        const wid=k===0||L-k<.54?.626:largeFace?.228:1.03;
        const r=f.put(l,'trim',u,(l+.5)*b.step,.203,wid,b.step+.002,.576,largeFace?0xb9bbba:0xc6bca9,48);
        if(largeFace&&(k===0||abs(u-L*.5)<1.12))f.light(r,u,(l+.5)*b.step,.526,.065,b.step,.046,0xedffff,0xffedc0)
     }
   }
 }
 m(676,646,20.8,61.73,16.3,'新希望国际 · 街角商店',186,2,{retail:2,roof:false});
 arcadeWing(35,795,662,795,699,13.171,15.428,'新希望国际 · 购物廊',0x504e49,7,8);
 kioskSign(35,876,684,9.35,HPI,402);
 rowBed(35,879,624,879,668,1.9,0xcf7670);
 parkMetro(...gp(35,873,609),-HPI,124,'天府三街站','A');
 parkMetro(...gp(35,874,515),HPI,124,'天府三街站','B');
 const b1=m(788,809,62.1,28.73,93.13,'川庆大厦 · 北座',187,2,{floors:23,frame:0xe3e5e1,trim:1});
 const b2=m(812,889,43.89,40.47,98.79,'CPECC 大厦',187,1,{floors:24,frame:0xeeeeea,trim:1,cap:0xf9fafa});
 arcadeWing(35,788,823,788,868,13.79,25.53,'能源走廊',0x758b97,11,15);
 m(614,819,83.54,31.92,135.2,'花样年 · 香年广场 T3',183,2,{floors:36,frame:0x7b92a0,trim:0,banding:.112});
 m(599,900,51.98,41.19,155.88,'花样年 · 香年广场 T2',185,0,{floors:40,frame:0xb2c5cc,trim:0,cap:0x617b8c,ratio:.93});
 m(672,892,28.53,55.07,36.31,'香年广场 · 商街',184,1,{floors:8,retail:2,roof:false});
 m(485,632,54.13,52.01,121.84,'海洋中心 · 维港',183,2,{floors:30,frame:0x98aab1,trim:0});
 m(414,632,31.1,52.73,77.4,'维港 · 二期',184,3,{floors:20,dense:0});
 m(454,729,94.481,35.42,68.95,'天华培训中心',182,1,{dense:0});
 m(472,821,45.18,30.17,92.4,'天合凯旋广场 · 2 栋',182,2,{dense:0,trim:0});
 m(488,913,58.932,28.53,105.47,'天合凯旋广场 · 3 栋',186,3,{dense:0,pent:2.45});
 m(404,885,24.897,71.43,96.59,'天合凯旋广场 · 1 栋',187,3,{dense:0,rot:-.104});
 // South edge. Reflective fronts with solid frames and open green along the avenue.
 for(const [i,x,z,w,d,h] of [[0,643,999,67.1,37.61,115.42],[1,581,1076,28.7,99.86,99.9],[2,643,1122,67.13,34.84,30.67]]){
    const b=m(x,z,w,d,h,'航兴国际广场 · '+(i+1)+' 栋',185,1,{poster:i===0?404:0,sign:i===0?404:0,retail:i===2?2:0,frame:0xe3e4de,trim:0,banding:.149});
    for(const k of [0,1,2,3]){
       const f=streetSide(b,k),L=f.len;
       for(let j=0;j<b.levels;j++)for(const dir of [-1,1]){
         const u=dir*(L*.5-1.35),y=(j+.5)*b.step,broad=f.put(j,'trim',u,y,.236,2.751,b.step,.68,0xd9dce0,48);
         if(j+1===b.levels)f.trim(broad,dir*L*.25,h-1.73,.284,L*.5,3.53,.71,0xe5e6e4,48)
       }
    }
 }
 const zte=cornerOffice(35,792,1038,62.8,41.57,85.17,21,'中兴通讯 · 研发楼',{skin:183,arcs:2,rad:8,clad:.788,lip:.271,side:1});
 m(756,1105,42.5,31.4,27.86,'中兴通讯 · 南楼',184,0,{floors:6,trim:0});
 for(const [u,v,w,d,h,a,n] of [[411,982,73.4,24.8,48,0,1],[365,1066,42.46,92.55,139.75,-.087,2],[499,1045,40.85,108.02,144,0,3],[388,1147,86.32,23.1,45.37,0,4]]){
    m(u,v,w,d,h,'易上国际中心 · '+n+' 栋',n%2?184:183,1,{rot:a,dense:0,pent:2.04,frame:0x566678,trim:0})
 }
 for(const q of [[896,620,896,717,7.31,1.156,4],[849,740,768,740,6.5,1.19,7],[737,798,736,914,7.9,1.11,1],[890,797,899,910,7.45,1.23,6],[892,963,895,1041,7.4,1.263,5],[880,1076,849,1155,7.66,1.261,10],[840,1132,747,1157,7.975,.934,11],[762,829,815,829,6.171,.83,5],[409,684,431,681,6.468,.788,5],[668,850,667,911,5.955,1.136,6],[420,1039,418,1110,7,1.089,4]])stripTrees(35,...q)
}
// Eight by four bays. Exterior AC units, alternating mullions and warm-grey brise soleil.
skinRepeat[407]=[8,4];
function annexeSkin(g){
 g.clearRect(0,0,512,512);
 const q=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 for(let j=0;j<4;j++)for(let i=0;i<8;i++){
   const x=i*64,y=j*128,t=(i*79+j*31+i*j*71)%13;
   q(x,y,64,128,'#a59f92');
   g.clearRect(x+6,y+10,54,99);
   q(x+6,y+10,54,99,t<3?'rgba(121,140,151,.66)':t<9?'rgba(64,83,91,.55)':'rgba(116,123,128,.57)');
   q(x+6,y+11,54,21,'rgba(36,45,47,.37)');
   q(x,y,64,6,'#e6e1d6');q(x,y+6,64,5,'#827f78');
   q(x,y+11,64,8,'rgba(56,52,44,.53)');
   q(x,y,5,128,'#ccc8be');q(x+5,y,3,128,'#605e5a');
   q(x+28,y+16,3,90,'#c4c6c0');q(x+32,y+16,1,90,'#505c64');
   q(x+5,y+92,55,4,'#7d8888');q(x+6,y+106,58,4,'#636968');
   q(x,y+110,64,9,'#c0bdae');q(x,y+119,62,5,'#726e6b');
   if(t===0||t===2||t===7||t===9){
     q(x+34,y+70,26,27,'#40484f');q(x+30,y+69,27,21,'#e9ede7');
     for(let k=0;k<4;k++)q(x+34,y+72+4*k,19,2,'#9ea1a0');
     q(x+26,y+69,4,21,'#b6b8b3')
   }else if(i%3===1)for(let k=0;k<5;k++)q(x+10,y+22+6*k,45,1,'#a2aba9')
 }
}
// One central walk, four gardens and platforms down each side, like the original north campus blocks.
function campusLanes(id,x0,z0,x1,z1,boulevard,spine,arms){
 const r=refPoints[id][2];
 plantYard(id,x0,z0,x1,z1,({rect,circle,path,box,pavers,radar})=>{
    rect(x0,z0,x1,z1,radar?'#476364':'#64864d');
    const k='#6b9049',p='#bfbda9',c='#e3d7bf';
    path(p,12,[boulevard,z0+1],[boulevard,z1-1]);
    path('#ccc8b8',5.7,[spine,z0+1],[spine,z1-1]);
    for(let j=0;j<arms.length;j++){
      const z=arms[j];
      path(p,6.05,[x0,z+3],[spine,z+2],[boulevard,z],[x1,z-.9]);
      rect(boulevard+9,z+6,boulevard+22,z+40,k);
      circle(boulevard+9,z-10,8.43,8.13,c);
      circle(boulevard+10.2,z-9,4.92,5.36,'#719452');
      if(!radar)for(let n=0;n<6;n++)box(boulevard-4+n*1.62,z,1.15,5.431,'#fffdd2')
    }
    path(p,6.15,[x0+9,z0+26],[x0+8,z1-44],[x0+23,z1-8],[x1-19,z1-11],[x1-7,z1-30],[x1-7,z0+34]);
    path('#62914c',8,[spine-13,z0+16],[spine-15,z1-48]);
    if(!radar){
       pavers(boulevard-6,z0+1,boulevard+6,z1-2,'#999684',3.47);
       for(let j=z0+6;j<z1;j+=5.4){
          box(boulevard-2.9,j,.38,5.5,'#d9bf79');
          box(boulevard+4.87,j,.38,5.5,'#b8b09b')
       }
    }
 })
}
campusLanes(35,1002,20,1243,526,1131,1042,[130,257,393]);
campusLanes(35,1014,596,1263,1158,1151,1049,[677,821,966,1114]);
breezeway(35,4.76,[1040,9],[1044,433],[1049,500],[1073,514],[1227,510],[1231,9]);
breezeway(35,5.12,[1041,561],[1042,611],[1038,703],[1044,1038],[1055,1100],[1070,1124],[1218,1127],[1240,1107],[1244,634],[1225,609],[1118,610],[1076,609],[1046,622]);
plantYard(35,993,18,1264,1169,({box,rect,path,circle,pavers,radar})=>{
 // Quads off the central Avenue footpath
 const paint=radar?'#526773':'#bec4bb';
 for(let z of [78,197,327,450]){
   rect(1054,z-44,1118,z+44,paint);
   rect(1141,z-43,1222,z+43,paint);
   rect(1065,z-24,1105,z+24,'#66924a');
   rect(1172,z-11,1216,z+22,'#79964d');
   path('#c7b89d',7.21,[999,z],[1093,z],[1100,z+4],[1150,z+2],[1208,z+2]);
 }
 path('#c2bfae',9,[1004,24],[1015,454],[1019,491],[1034,510],[1072,520],[1127,525],[1130,554]);
 path('#c9c3af',8,[1018,584],[1026,1046],[1029,1094],[1047,1134],[1086,1147],[1223,1147]);
 path('#d0cdba',11,[1016,666],[1053,657],[1094,658],[1146,660],[1180,682]);
 rect(1148,359,1221,490,'#bfbbaa');
 circle(1185,459,21,25,'#79964a');circle(1185,459,18,22,'#979681');
 path('#8ba95f',17,[1164,617],[1168,1106]);
 
 // B1's cafeteria and B2, B3, B4. The main green remains continuous.
 for(let i=0;i<3;i++){
   const z=745+i*141;
   rect(1049,z-57,1135,z+52,paint);rect(1071,z-26,1116,z+22,'#819d4d');
   rect(1168,z-51,1236,z+60,paint);
   circle(1214,z-9,14.8,13.3,'#719b4a');
   path('#c5c5b4',8.29,[1036,z-59],[1077,z-59],[1121,z-56],[1149,z-64]);
   path('#b7a990',6.7,[1162,z-66],[1182,z-62],[1219,z-47],[1253,z-32]);
 }
 rect(1054,637,1135,676,paint);
 rect(1169,633,1237,698,paint);
 rect(1082,1132,1121,1162,paint);
 path('#c7c3b9',5.61,[1140,684],[1140,1106]);
 circle(1011,604,14.76,12.26,'#73954d');
 path('#d5d1c5',7.74,[1160,596],[1151,619],[1151,641]);
 path('#c9c6b6',18,[1131,573],[1151,592]);
 path('#d4cdbd',9,[1193,571],[1181,592],[1148,599],[1144,615]);
 path('#cfc6aa',16,[996,544],[1028,533],[1062,531],[1131,536]);
 if(!radar){
   pavers(1008,535,1107,541,'#afa084',3.54);
   pavers(1148,405,1214,489,'#a7a8a2',4.8);
   for(let i=0;i<9;i++)box(1174+5.16*i,515,1.412,10.1,'#efe6cd')
 }
})
// Covered colonnade. Columns stand beside the public walkway, never through its middle.
function gallery(ref,x,z,X,Z,W,name,rail=false){
 const a=gp(ref,x,z),u=gp(ref,X,Z),dx=u[0]-a[0],dz=u[1]-a[1],L=hypot(dx,dz);
 const h=rail?4.45:3.79;
 const b=site(name,mix(a[0],u[0],.5),mix(a[1],u[1],.5),L,W,h,1,-atan2(dz,dx),'span');
 const N=ceil(L/7.83),dw=L/N,stone=0xe6e4de,steel=0x5a6e72;
 for(let i=0;i<N;i++){
    const px=(i+.5)*dw-L*.5;
    const bolt=blockAt(b,0,'floor',px,h,0,dw+.004,.355,W,stone,48);
    for(const side of [-1,1]){
      const edge=side*(W*.5-.244),postx=px+.5*dw-.162;
      if(i===0)blockAt(b,0,'core',px-.5*dw+.162,h*.5,edge,.346,h,.376,stone,48);
      const pole=blockAt(b,0,'core',postx,h*.5,edge,.346,h,.376,stone,48);
      band(b,pole,postx,.342,edge,.442,.684,.463,0xa4a9a7,48);
      band(b,pole,postx,h-.432,edge,.647,.537,.66,stone,48);
      band(b,bolt,px,h-.219,edge,dw+.026,.292,.545,steel,48);
      tintRibbon(b,bolt,px,h-.38,edge*.722,dw-.294,.057,.111,0,0xf6f7f5,0xffe2bc);
      if(rail){
        band(b,bolt,px,h+.61,edge,dw,.797,.069,0x7a9c9d,6);
        band(b,bolt,px,h+1.07,edge,dw,.114,.116,steel,48);
        for(let j of [-1,1])band(b,bolt,px+j*dw*.246,h+.636,edge,.087,.919,.157,steel,4)
      }
    }
 }
 return b
}
function annexe(u,v,w,d,n,tag,rot,side=3){
 const X=tag.startsWith('B'),H=n*4.5+.42;
 const b=pavilionAt(35,u,v,w,d,H,'软件园 '+tag,{skin:407,frame:0xc5c1b7,cap:0xeceae2,dark:0x675f5c,chunk:3,pitch:2.32,side,floors:n,rot,banding:.156,dense:1,roof:true});
 for(let k=0;k<4;k++){
   const f=streetSide(b,k),count=round(f.len/5.36),L=f.len;
   for(let i=0;i<=count;i++){
      const x=(i/count-.5)*(L-.409);
      for(let l=0;l<b.levels;l++){
         const skip=!l&&k%2===side%2&&abs(x)<3.194,base=skip?4.85:0,y=(l+.5)*b.step+base*.5;
         const a=f.put(l,'trim',x,y,.418,i===0||i===count?.527:.31,b.step-base,.863,0xd6d0c6,48);
         if(i%3===1)f.trim(a,x,y,.889,.109,b.step-base,.109,0x626361)
      }
   }
   if(k===side)f.board(b.levels-1,L*.367,H-2.322,1.001,min(6.933,L*.213),2.4,X?406:405,0x345564)
 }
 return b
}
function campusCourt(u,v,w,d,n,tag,face=1,sidewalk=true){
 const h=4.5*n+.328,flank=min(w*.292,14.9),thick=min(14.52,d*.33);
 const opt={skin:n===4?182:187,frame:0xe2e1de,cap:0xe9edec,dark:0x6c7c7e,side:face,floors:n,dense:1,chunk:3,trim:0,panel:12.19,roof:false,banding:.53};
 const b=pavilionAt(35,u-(w-flank)/1.6,v,flank,d,h,'软件园 '+tag,opt);
 for(const s of [-1,1]){
   const t=pavilionAt(35,u+(flank+.015)/1.6,v+s*(d-thick)/1.6,w-flank-.05,thick,h,'软件园 '+tag+' · '+(s>0?'南楼':'北楼'),{...opt,side:s>0?0:2,roof:false,sign:s>0?0:tag==='B2'?406:tag==='A1'?405:0});
   if(s>0)greenDeck(t,t.levels-1,0,.8,h+.037,w*.512,thick*.5,.61)
 }
 const e=u+(w*.5-.57)/.8;
 if(sidewalk)gallery(35,e,v-(d*.5-thick)*1.25,e,v+(d*.5-thick)*1.25,4.45,'软件园 '+tag+' · 架空花园',true);
 const a=streetSide(b,3),L=a.len;
 for(let j of [-1,1])for(let l=0;l<b.levels;l++){
    const o=a.put(l,'trim',j*(L*.5-2.118),(l+.5)*b.step,.247,4.33,b.step,.639,0xc1c0b7,48);
    a.trim(o,j*(L*.5-.19),(l+.5)*b.step,.597,.35,b.step,.279,0xe3e2dc,48)
 }
}
function softwareNorth(){
 for(let j=0;j<4;j++){
    const z=78+j*123.4;
    campusCourt(j===0?1082:1086,z,50.71,64.187,4,'A'+(j+1));
    annexe(1182,z-(j===3?16.7:7.52),j===0?52.37:51.816,j===3?36.12:43.587,8,'A'+(j+5),-.007);
    rowBed(35,1146,z-20,1146,z+18,1.236,j===1?0xe1b663:0xd8857b);
    stripTrees(35,1067,z-13,1067,z+15,8.56,.831,j+1)
 }
 const t=pavilionAt(35,1186,475,47.45,23.4,8.71,'软件园 A9 · 小剧场',{skin:182,frame:0xf3f1e8,side:0,floors:2,roof:false,retail:2});
 gallery(35,1160,270,1225,270,3.56,'软件园 A 区 · 连廊');
 kioskSign(35,1056,504,7.84,-.08,405);
 pavilionAt(35,1091,659,62.74,21.16,5.39,'软件园 B1 · 服务中心',{skin:182,frame:0xd1d2cc,side:2,floors:1,retail:1,sign:406});
 for(let j=0;j<3;j++){
   const z=745+j*141;
   campusCourt(1093,z,68.962,70.13,5,'B'+(j+2),1);
   rowBed(35,1143.95,z-32,1143.95,z-11,1.33,j===1?0xd1ba4d:0);
   rowBed(35,1143.95,z+4,1143.95,z+32,1.14,0);
   stripTrees(35,1108,z-17,1108,z+18,6.77,.955,j+3)
 }
 for(let j=0;j<4;j++){
   const z=[667,799,920,1049][j];
   const u=j===0?1204:j===1?1206:1209;
   annexe(u,z,j===0?44.61:45.714,44.235,9,'B'+(5+j),-.43633,3);
   for(let i=0;i<7;i++)avenueSapling(35,1166,z-33+i*10.8,.86+(i%3)*.044,j*7+i,1)
 }
 // Primary pedestrian axis and two cross connections.
 gallery(35,1140,690,1140,1096,3.85,'软件园 B 区 · 空中步道',true);
 for(let k=0;k<47;k++){
    const z=689+k*8.651;
    if(abs(z-820)<8||abs(z-966)<8)continue;
    avenueSapling(35,1144+.0003*(z-690),z,.85+.14*cos(5.28*k),k,2)
 }
 gallery(35,1054,821,1137,814,3.21,'软件园 B2 · 南廊',true);
 gallery(35,1143,966,1171,967,3.39,'软件园 B3 · 东廊',true);
 kioskSign(35,1064,1139,10.14,-.205,406);
 for(const q of [[1017,32,1023,475,9.47,1.323,11],[1050,23,1050,432,7.644,1.036,6],[1119,35,1122,498,7.62,.887,8],[1235,62,1235,493,7.46,1.12,5],[1021,639,1028,1071,7.361,1.113,3],[1037,1117,1080,1148,7.551,1.139,7],[1254,673,1255,1116,7.78,1.27,2]])stripTrees(35,...q)
}
function avenueSapling(id,u,v,r,k,type=0){
 const [x,z]=gp(id,u,v);
 if(obAt(x,.124,z,.491,1.971)||ranStep(x,z))return;
 const tall=type===2,shrub=type===1,h=(shrub?1.891:tall?4.842:4.12)*r,wide=(shrub?.185:.248)*r;
 const o=anchor(null,'tree',x,h*.5,z,wide,h,wide,0x684e36);
 const colors=tall?[0xe5ad43,0xd29030,0xe49931,0xf0c767,0xc77923]:shrub?[0x547a39,0x759046,0x56893c,0x678443,0x699344]:[0x6e9644,0x729752,0x489052,0x6c9353,0x93ac4b];
 form(o,x,h*.5,z,wide,h,wide,0x6f553a,51,k*.21,.038,.027,1,4,1,street);
 form(o,x,r*.593,z,wide+.041,1.13*r,wide+.041,0xe2dbd2,48,k*.21,.028,.027,1,1,.973,street);
 const W=(shrub?2.534:tall?2.721:3.524)*r,dy=shrub?2.167:tall?4.141:3.171;
 form(o,x,h,z,W,dy*r,W*.934,colors[k%5],52,k*.786,.084,-.076,1,1,1,greens);
 for(let i=0;i<(shrub?2:4);i++){
    const a=k*5.42+i*1.571,dx=W*.317*sin(a),dz=W*.317*cos(a),p=(i-1)*r*.323;
    if(!shrub)form(o,x+dx*.49,h-r*(1.18-.18*i),z+dz*.47,wide*.443,r*1.796,wide*.491,0x674f38,51,a,1.06,0,1,2,.901,street);
    form(o,x+dx,h+p,z+dz,W*.67,dy*.67*r,W*.714,colors[(k+i*3)%5],52,a,.039*cos(k+i),.135,1,1,i===0?.864:.958,greens)
 }
 greenings.push(o)
}
function hangBetween(A,B,b,y){
 b.fallHeight=y;
 if(!b.counts[0]){b.counts[0]=b.left[0]=1}
 for(const [h,k] of [[A,B],[B,A]])(h.bridges||(h.bridges=[])).push({other:k,attachment:clamp(floor(y/h.step),0,h.levels-1),bridge:b});
 return b
}
function crownAxis(A,B,width,height,amount,base,tone,tag){
 const dx=B.x-A.x,dz=B.z-A.z,rot=-atan2(dz,dx),span=hypot(dx,dz)-(A.w+B.w)*.5+.42;
 const b=site(tag,(A.x+B.x)*.5,(A.z+B.z)*.5,span,width,base+height,1,rot,'bridge');
 const slices=17,unit=span/slices;
 const y=x=>base+amount*(2*x/span)**2;
 for(let k=0;k<slices;k++){
    const x=(k+.5-slices*.5)*unit,Y=y(x),slope=atan2(y(x+unit*.5)-y(x-unit*.5),unit),s=1/cos(slope),w=unit*s+.046;
    const dep=width+abs(x)*.133;
    const belly=blockAt(b,0,'wall',x,Y+height*.5,0,unit+.111,height-.12,dep-.84,tone,184,0,.225,1.125);
    for(let dir of [-1,1]){
      const z=dir*(dep*.5-.23);
      for(let i=0;i<5;i++){
        const h=height*.2;
        band(b,belly,x,Y+(i+.5)*h,z,w+.071,h+.216,.658,0x8ca7bb,185,0,0,slope,.31,.25);
        band(b,belly,x,Y+(i+1)*h,z+dir*.196,w+.02,.632,.494,tone,48,0,0,slope);
      }
      band(b,belly,x,Y+.06,z+dir*.27,w+.08,.126,.441,0xe6e5d6,7,0,0,slope);
      band(b,belly,x,Y+height+.138,z+dir*.123,w+.055,.197,.632,0xbedff6,7,0,0,slope);
    }
    band(b,belly,x,Y+height-.114,0,w,.52,dep,0x858b94,48,0,0,slope);
    band(b,belly,x,Y+.155,0,w,.411,dep-.12,0x798e99,48,0,0,slope)
 }
 return hangBetween(A,B,b,base+height*.5)
}
plantYard(35,217,-20,393,181,({box,rect,path,circle,pavers,radar})=>{
 const r='#b3b0a9',l='#bec2b9',g='#75995a';
 path(r,89,[278,17],[353,120]);
 rect(249,-21,392,119,l);rect(320,97,394,172,r);
 path('#747d7c',8,[236,-22],[253,27],[270,54],[308,128],[326,161],[344,172],[386,169],[388,-31]);
 path(g,7,[263,6],[293,101],[319,143],[340,158]);
 if(!radar){pavers(290,6,357,129,'#918f84',5.95);for(let i=0;i<7;i++)box(306+i*8,79-i*4.75,2.193,18,'#e0d9c8',.545)}
});
breezeway(35,5.44,[392,-44],[396,54],[399,170],[393,187]);
function landGate(){
 const A=[291,43],B=[350,134],angle=-atan2(B[1]-A[1],B[0]-A[0]);
 const build=([x,z],tag,i)=>{
   const h=198.25;
   const b=pavilionAt(35,x,z,42.713,39.516,h,'领地环球金融中心 · '+tag,{floors:46,side:0,skin:185,rot:angle,dense:1,trim:0,frame:0x435562,cap:0x8a969d,dark:0x182938,glass:0xcbd2da,chunk:5,roof:false,pitch:1.346});
   for(let j=0;j<4;j++){
     const f=streetSide(b,j),L=f.len;
     for(let l=0;l<b.levels;l++){
       const y=(l+.5)*b.step;
       for(let k of [-1,1]){
          for(let u of [L*.5-.361,L*.5-2.536,L*.247]){
            const last=u===L*.247;
            const o=f.put(l,'trim',u*k,y,.278,last?.76:.39,b.step+.052,last?.868:.584,last?0xd2d8d9:0x223448,48);
            if(last)f.light(o,u*k,y,.761,.184,b.step,.176,0xd1d9df,0xaad5ff)
          }
       }
       if(l===b.levels-1){
         const r=f.put(l,'trim',0,h-.725,.277,L+.818,1.45,1.172,0x465968,4);
         f.light(r,0,h-.252,.92,L+.664,.227,.163,0xcedbe1,0xa0caff)
       }
     }
     if(j===0||j===2){
       for(let side of [1,-1])f.put(0,'trim',side*6.78,7.14,.83,1.245,14.34,2.336,0xc3bba6,48);
       const top=f.put(0,'trim',0,13.925,.802,14.778,1.551,2.407,0xdcdbd4,48);
       f.light(top,0,13.109,2.151,14.42,.069,.316,0xfff6df,0xffdb91);
       if(j===0)f.board(0,0,11.35,.74,10.61,1.961,411,0x294353)
     }
   }
   return b
 };
 const a=build(A,'北塔',0),b=build(B,'南塔',1);
 crownAxis(a,b,20.958,19.261,5.223,173.75,0x425972,'领地环球金融中心 · 云门');
 const pl=pavilionAt(35,359,49,42.39,37.49,23.616,'领地环球金融中心 · 商业',{side:1,skin:184,floors:5,retail:2,trim:1,frame:0x384550,roof:false});
 greenDeck(pl,pl.levels-1,8,0,23.784,21.618,20.168,.755);
 for(let s of [[365,170,342,170,5.93,1.02,6],[375,154,385,93,7.42,1.081,3],[324,11,369,12,7.38,1.072,8],[247,38,298,131,8.48,.97,8]])stripTrees(35,...s)
}
civicSigns[411]=['领 地 环 球 金 融 中 心','GLOBAL   FINANCIAL   CENTER','#263449','#ffe8b9'];
Object.assign(skinRepeat,{412:[4,4],413:[4,4]});
// Recessed pairs of household windows, laundry ledges, AC screens and rounded handrails.
function gardenFlatSkin(g,id){
 g.clearRect(0,0,512,512);
 const stone=id===412?'#cac7c0':'#c4b39b',edge=id===412?'#8b979c':'#95877a',bright=id===412?'#e8ebe4':'#efe0ce';
 function q(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const x=i*128,y=j*128,variant=(19*j+5*i+11*i*j)%13,bay=id===413?i===1||i===3:i===0||i===3;
   q(x,y,128,128,stone);q(x,y,128,4,bright);q(x,y+4,128,8,'#999791');
   q(x,y,6,128,edge);q(x+6,y,4,128,bright);
   if(bay){
      q(x+16,y+13,112,106,'#797f7e');
      g.clearRect(x+19,y+18,99,91);
      q(x+19,y+18,99,91,variant<=4?'rgba(55,66,82,.53)':'rgba(109,140,165,.52)');
      for(let k=1;k<=2;k++)q(x+20+k*31,y+18,4,91,'#888d91');
      q(x+20,y+19,98,13,'rgba(28,44,53,.36)');
      if(variant<6)for(let k=0;k<4;k++)q(x+20+k*4,y+18,3,76,'#bfb9a4');
      q(x+13,y+104,113,16,bright);q(x+13,y+110,113,12,edge);
      for(let k=0;k<6;k++)q(x+16+k*21,y+73,2,33,'#666b67');
      q(x+13,y+72,114,3,'#444c51');q(x+13,y+70,114,2,'#c0c7c7');
      if(variant===4||variant===8){q(x+75,y+92,22,12,'#925848');q(x+70,y+83,29,11,'#657847')}
   }else{
      q(x+26,y+21,79,76,'#7a7d7b');g.clearRect(x+29,y+24,73,69);
      q(x+29,y+24,73,69,variant<6?'rgba(41,62,80,.59)':'rgba(104,127,141,.543)');
      q(x+30,y+25,71,9,'rgba(29,46,50,.38)');
      q(x+63,y+26,4,67,edge);q(x+29,y+42,73,2,edge);
      q(x+19,y+96,92,5,bright);q(x+19,y+101,92,4,edge);
      if(variant%2===1){
        q(x+78,y+87,40,30,'#9a978e');q(x+79,y+85,38,29,'#ece7d7');
        for(let i=0;i<5;i++)q(x+82,y+88+i*5,31,3,'#a2a8a8')
      }
   }
 }
}
// Short grouped slabs for the residential edge. Taller towers vary stair cores and inset balconies.
function riverFlat(ref,x,z,w,d,F,a,name,type=0,opt={}){
 const skin=type===1?413:412,H=opt.H||F*(opt.h||3.052)+.53,b=pavilionAt(ref,x,z,w,d,H,name,{side:2,dense:0,skin,frame:type===1?0xb9a995:0xc7cbcc,cap:type===1?0xaaa599:0xbfc1c1,pitch:3.64,floors:F,panel:15.7,rot:a,roof:false,trim:0,chunk:opt.chunk||6,glass:opt.glass||0xffffff});
 const kcore=F<10?1:F>23&&w>34?2:1,lh=F<13?1.61:3.24;
 for(let k=0;k<kcore;k++){
   const X=kcore===1?0:w*(k-.5)*.97;
   const p=blockAt(b,b.levels-1,'trim',X,H+lh*.48,-d*.263,6.418,lh,5.622,0xb8b5ac,48);
   band(b,p,X,H+lh,-d*.263,6.8,.24,6.041,0xe5e4e1,48)
 }
 for(let j=0;j<b.levels;j++){
   const y=(j+.5)*b.step;
   for(let side of [-1,1]){
      const t=side*w*.352,u=d*.5-.174;
      const r=blockAt(b,j,'trim',t,y,u,2.1,b.step,.989,type===1?0xd2c0a3:0xe1e4e2,48);
      if(opt.bay!==false){
       const rgb=type===1?0xf3e6c8:0xd4e0df,n=F/b.levels;
       band(b,r,t+side*1.373,y,u+.135,2.67,b.step,1.029,rgb,skin,0,0,0,.25,n/4);
       band(b,r,t+side*2.816,y,u+.264,.447,b.step,1.327,type===1?0xb3a386:0xaeb8c2,48)
      }
   }
   const stair=blockAt(b,j,'trim',0,y,-d*.5,5.5,b.step,1.03,type===1?0x91836e:0x7a8d99,48);
   band(b,stair,0,y,-d*.5-.61,2.707,b.step,.221,0xe5e2d5,183,0,0,0,.284,F/b.levels/5)
 }
 return b
}
plantYard(35,1277,12,1501,1155,({rect,box,circle,path,radar})=>{
 rect(1280,19,1407,489,'#648457');
 path('#c4bfb4',7.96,[1281,73],[1386,151],[1415,146],[1461,59]);
 path('#b5b69e',8,[1280,308],[1297,225],[1348,186],[1447,176]);
 path('#c3c0b0',7,[1311,555],[1328,511],[1392,457],[1392,369],[1387,322],[1278,319]);
 rect(1300,592,1430,1143,'#6f8b52');
 path('#aaa996',8.97,[1284,604],[1303,605],[1337,684],[1332,707],[1317,728],[1332,799],[1414,912],[1405,1016],[1312,1105],[1312,1164]);
 path('#aea995',7.3,[1279,827],[1329,872],[1334,950],[1297,1034],[1296,1062]);
 path('#a7ada5',6.83,[1427,574],[1424,700],[1437,1006],[1442,1130],[1401,1149],[1310,1149]);
 for(const [u,v] of [[1345,398],[1391,132],[1322,783],[1388,845],[1378,1088],[1361,1156]]){
    circle(u,v,25,11.22,'#bbc3ae',.62);
    circle(u,v,21.2,8.49,'#698f95',.62);
    circle(u+3.7,v,8.4,3.1,'#8ead66',.89)
 }
});
function riverEstate(){
 // Lawn court at the bend, then the staggered residences on the other side of T3.
 for(const [i,x,z,f,a] of [[0,1332,38,28,.04],[1,1405,42,31,.05],[2,1347,112,23,.16],[3,1442,100,24,-.161],[4,1324,259,19,1.437],[5,1363,217,21,.318],[6,1415,198,16,.349],[7,1386,288,22,-.285],[8,1326,379,25,.661],[9,1364,468,29,.703],[10,1311,492,20,.719]]){
    riverFlat(35,x,z,i===4?57.88:38.3,i<4?23.178:18.714,f,a,i<4?'英郡 · 三期':i<8?'盛南领地':'英郡 · 二期',i%2)
 }
 const stops=[[1376,642],[1389,748],[1372,833],[1391,961],[1391,1056]];
 for(let i=0;i<stops.length;i++){
    const [x,z]=stops[i];
    riverFlat(35,x,z,43.46,18.451,[28,31,26,30,32][i],.816,'英郡 · '+(i+1)+' 号楼',1,{h:3.117});
    if(i!==2)riverFlat(35,1324,z+31,24.91,16.022,15-i,.811,'英郡 · 花园洋房',1);
    stripTrees(35,1427,z-48,1430,z+31,7.56,1.22,19+i);
    stripTrees(35,1297,z-52,1298,z+44,9.528,1.279,6+i);
    stripTrees(35,1350,z-36,1411,z-31,7.43,1.025,i+2)
 }
 for(const q of [[1291,21,1296,478,10.61,1.125,13],[1423,321,1420,503,8.62,1.211,8],[1355,148,1413,142,6.64,.96,19],[1325,443,1395,369,9.7,1,18]])stripTrees(35,...q)
}
