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
plantYard(42,505,282,968,622,({g,radar})=>{
 for(const q of CenturyWorks.lots){
   const points=CenturyWorks.loop(q);
   g.beginPath();g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);g.closePath();
   g.fillStyle=radar?'#704c39':'#937959';g.fill();
   g.strokeStyle=radar?'#e7a344':'#a8977c';g.lineWidth=3.7;g.stroke();
   if(radar){
     g.strokeStyle='#cf9a5f';g.lineWidth=1.8;
     for(const x of [q.x+52,q.x+87]){
       const z=CenturyWorks.south-q.shallow-(q.deep-q.shallow)*(x-q.x)/(q.X-q.x);
       g.beginPath();g.moveTo(x,z);g.lineTo(x,CenturyWorks.south);g.stroke()
     }
   }
 }
},1);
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
 shuduTerrace();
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
 // The two excavations share this east-west pavement. Their tree rows
 // sit on undisturbed soil between the gates and the road.
 for(let [a,b,c,d] of [[546,418,686,339],[821,294,890,256],[751,311,738,305],[758,270,843,211],[869,42,936,120],[543,611,551,611],[578,611,706,611],[777,611,781,611],[812,611,916,611]])plant(a,b,c,d,.996,81,10.639,1);
 kioskSign(42,911.6,237.96,8.026,HPI,476);
 for(let y of [169,178,187])parkBench(...gp(42,901.6,y),-.968,'汇尚公园 · 天府一街');
 grove(42,852,172,925,248,39,83,1.133,(x,y)=>x>890&&x<913||abs(x+y-1067)<6.2);
 const works={skin:187,frame:0xc9c9bd,cap:0xbbbbb2,side:0,trim:0,banding:.32,floors:8,ratio:1};
 put(789.337,104.378,54.539,82.923,24.34,'世龙国际中心 · 展厅',{...works,floors:5,sign:475,side:2});
 put(598,283.58,67.941,41.744,39.449,'世龙广场 · 一期',{...works,skin:184,sign:475});
 put(555.475,331.998,39.539,27.318,19.294,'世龙广场 · 西厅',{...works,side:3,floors:4});
}
