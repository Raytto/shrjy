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
 JitaiLandmarks.petro();JitaiLandmarks.square();
 m(485,632,54.13,52.01,121.84,'海洋中心 · 维港',183,2,{floors:30,frame:0x98aab1,trim:0});
 m(414,632,31.1,52.73,77.4,'维港 · 二期',184,3,{floors:20,dense:0});
 m(454,729,94.481,35.42,68.95,'天华培训中心',182,1,{dense:0});
 JitaiLandmarks.triumph();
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
 JitaiLandmarks.ocg();
 for(const q of [[896,620,896,717,7.31,1.156,4],[849,740,768,740,6.5,1.19,7],[737,798,736,914,7.9,1.11,1],[890,797,899,910,7.45,1.23,6],[892,963,895,1041,7.4,1.263,5],[880,1076,849,1155,7.66,1.261,10],[840,1132,747,1157,7.975,.934,11],[762,829,815,829,6.171,.83,5],[409,684,431,681,6.468,.788,5],[645,850,645,911,5.955,1.136,6],[420,1039,418,1110,7,1.089,4]])stripTrees(35,...q)
}
