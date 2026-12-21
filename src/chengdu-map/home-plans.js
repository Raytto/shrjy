// Coordinates in the two supplied drawings are interpreted north-up.
// The building itself keeps the original entrance and elevator orientation.
const planPoint=(h,x,z)=>h.id==='yintai'?[1.94-(z-384)/86,(x-910)/86]:[z-3.33,3.83-x];
function furnishedPlan(h){
 const [wall,wood,base,sofa,rug,accent]=textiles[h.id];
 const grand=h.id==='yintai',S=grand?86:1,pt=(x,z)=>planPoint(h,x,z);
 const point=(x,z,w,d,y,H,c,m=interior,solid=false,angle=0)=>{
   const [a,b]=pt(x,z);
   box(a,b,w,d,h.y+y,h.y+y+H,c,m,angle-h.a,solid)
 };
 const fix=(x,z,w,d,y,H,c,m)=>point(x,z,w,d,y,H,c,m,true);
 const round=(x,z,y,H,r,R,c,m=interior)=>{
   const [a,b]=pt(x,z);
   drum(a,b,h.y+y,h.y+y+H,r,R,c,m,12)
 };
 function edge(x,z,X,Z,glass=false,paint=wall){
   const len=hypot(X-x,Z-z)/S,angle=Math.atan2(Z-z,X-x);
   const span=(b,H,w,c,m=interior,solid=false)=>point((x+X)*.5,(z+Z)*.5,len+.016,w,b,H,c,m,solid,angle);
   if(glass){
     const [a,b]=pt((x+X)*.5,(z+Z)*.5);
     hit(a,b,len,.142,h.y,h.y+3.18,angle-h.a);
     span(0,.31,.165,base);span(.306,.062,.245,wood,oak);
     span(2.85,.34,.15,base);span(2.816,.042,.167,accent,bronze);
     span(.37,.153,.041,steel,mirrorGlass);
     const n=Math.ceil(len/1.46);
     for(let i=0;i<=n;i++)point(x+(X-x)*i/n,z+(Z-z)*i/n,.061,.119,.343,2.52,base);
     return
   }
   span(0,3.17,.127,paint,interior,true);span(0,.117,.177,wood,oak);
   span(3.037,.085,.169,porcelain);span(2.996,.02,.145,0xffe6b4,light)
 }
 function door(x,z,X,Z){
   const angle=Math.atan2(Z-z,X-x),len=hypot(X-x,Z-z)/S;
   point((x+X)/2,(z+Z)/2,len+.1,.17,2.46,.694,wall,interior,false,angle);
   point((x+X)/2,(z+Z)/2,len+.18,.193,2.39,.091,wood,oak,false,angle);
   for(const [a,b] of [[x,z],[X,Z]])point(a,b,.089,.18,0,2.42,wood,oak,false,angle)
 }
 function line(x,z,X,Z,A,B){
   const v=x===X;
   if(v){edge(x,z,x,A);door(x,A,x,B);edge(x,B,X,Z)}
   else{edge(x,z,A,z);door(A,z,B,z);edge(B,z,X,Z)}
 }
 function room(x,z,X,Z,c=wood,m=oak){
   const w=(X-x)/S,d=(Z-z)/S,a=(x+X)/2,b=(z+Z)/2;
   point(a,b,w,d,.005,.018,c,m);
   point(a,b,Math.min(1.416,w*.49),.165,3.112,.032,0xffedc8,whiteLight);
   for(let side of [-1,1])point(a+side*w*.273*S,b,.071,d*.72,3.133,.012,0xffebc4,light)
 }
 function greenery(x,z,y=0,r=.21){
   round(x,z,y,.36,r*.82,r,cream);round(x,z,y+.36,.04,r,r,base);
   for(let k=0;k<7;k++){
     const t=twice*k/7;
     round(x+cos(t)*r*.68*S,z+sin(t)*r*.68*S,y+.383,.3+.411*((k*3)%7)/6,.1,.029,k%2?0x628958:0x34644d)
   }
 }
 function bed(x,z,facingSouth=false){
   const local=(u,v,w,d,y,H,c,m,solid=false)=>point(x+(facingSouth?v:u)*S,z+(facingSouth?-u:v)*S,
     facingSouth?d:w,facingSouth?w:d,y,H,c,m,solid);
   local(0,0,2.07,1.86,.03,.35,base,oak,true);
   local(0,0,2.1,1.88,.38,.215,porcelain);
   local(-1.05,0,.146,2.04,.045,1.247,wood,oak,true);
   local(-.96,0,.07,1.752,.616,.565,sofa);
   local(.31,0,1.489,1.91,.595,.112,rug);
   local(.745,0,.348,1.92,.704,.031,accent);
   for(let s of [-1,1]){
     local(-.665,s*.46,.455,.741,.595,.143,0xfff7e9);
     local(-.866,s*1.237,.435,.433,.04,.467,wood,oak);
     local(-.866,s*1.237,.064,.064,.513,.265,sand,bronze);
     local(-.866,s*1.237,.294,.294,.774,.213,0xffdb87,light)
   }
 }
 function wc(x,z){
   fix(x,z+.207*S,.412,.174,.059,.788,porcelain);
   round(x,z,.058,.354,.156,.243,porcelain);
   round(x,z,.409,.051,.249,.245,porcelain);round(x,z,.461,.012,.166,.16,0x7a939d);
   point(x,z+.207*S,.116,.073,.846,.02,steel,bronze)
 }
 function counter(x,z,w,stove=false){
   fix(x,z,w,.487,.019,.821,base,oak);
   point(x,z,w+.045,.517,.84,.05,porcelain);
   for(let k=0;k<3;k++){
     const X=x+w*S*(k-1)/3;
     point(X,z-.26*S,w/3-.014,.03,.101,.65,wood,oak);point(X,z-.282*S,.103,.023,.63,.037,sand)
   }
   if(stove){
     point(x,z,.61,.428,.894,.021,graphite);
     for(const i of [-1,1])round(x+i*.155*S,z,.915,.024,.112,.119,steel);
     point(x,z,.641,.391,1.67,.15,steel,bronze)
   }else{
     point(x,z,.484,.328,.892,.014,steel,bronze);point(x,z,.402,.253,.91,.009,graphite);
     point(x,z+.187*S,.045,.049,.891,.297,steel);point(x,z+.104*S,.045,.195,1.17,.035,steel)
   }
 }
 function chair(x,z,dir){
   fix(x,z,.468,.47,.03,.406,wood,oak);
   point(x,z,.483,.487,.436,.078,sofa);
   point(x+.208*S*dir,z,.081,.474,.512,.388,sofa)
 }
 function desk(x,z){
   fix(x,z,.642,2.087,.069,.76,wood,oak);
   point(x,z,.71,2.129,.823,.051,base);
   point(x,z,.083,.112,.872,.264,steel);
   point(x,z,.081,.932,1.023,.56,graphite);point(x+.046*S,z,.025,.88,1.055,.497,0x4c7594,light);
   point(x+.181*S,z,.18,.538,.883,.027,porcelain);
   for(let j=0;j<6;j++)point(x,z+S*(.602+j*.072),.304,.045,.88,.29+.025*(j%3),j%2?rug:accent);
   chair(x+.81*S,z,1)
 }
 function lounge(sx,sz,tx,tz,width){
   const along=grand?0:PI/2;
   // The compact sofa looks south. In the penthouse the long east bank
   // looks west, with two separate reading chairs and a south loveseat.
   const C=grand?1:0,D=grand?0:1;
   const unit=(u,v,w,d,y,H,color,solid=false)=>point(sx+(C*u+D*v)*S,sz+(-D*u+C*v)*S,w,d,y,H,color,interior,solid,along);
   unit(0,0,.967,width,.041,.342,base,true);
   unit(.389,0,.222,width,.374,.605,sofa,true);
   for(let i=0;i<3;i++){
     const v=(i-1)*(width-.22)/3;
     unit(-.068,v,.782,(width-.24)/3-.016,.38,.189,sofa);
     unit(.26,v,.164,(width-.24)/3-.012,.547,.454,sofa)
   }
   for(const side of [-1,1]){
     unit(-.072,side*(width*.5-.106),.893,.243,.374,.355,sofa);
     unit(.02,side*(width*.5-.406),.291,.403,.563,.329,side===1?accent:porcelain)
   }
   const w=grand?2.754:1.36,H=w*9/16;
   point(tx-.043*C*S,tz+.043*D*S,.063,w+.123,1.64-H*.5,H+.078,graphite,interior,false,along);
   point(tx,tz,.016,w,1.679-H*.5,H,0x223442,interior,false,along);
   point(tx+.043*C*S,tz-.043*D*S,.189,w*.73,.661,.103,base,interior,false,along)
 }
 function studio(){
   // 8693 x 5089 mm shell. The 510 mm bay starts after the north return.
   room(0,0,8.183,5.089);room(0,3.426,2.47,5.089,0xc2c8c3,paver);
   room(2.47,3.426,4.75,5.089,0xe2dbce,paver);
   edge(0,0,8.183,0);edge(8.183,0,8.183,1.627);
   edge(8.183,1.627,8.693,1.627,true);edge(8.693,1.627,8.693,4.087,true);
   edge(8.693,4.087,8.183,4.087,true);edge(8.183,4.087,8.183,5.089);
   edge(8.183,5.089,0,5.089);line(0,0,0,5.089,1.367,2.582);
   line(0,3.426,2.47,3.426,1.47,2.394);
   line(2.47,3.426,4.75,3.426,2.879,4.131);
   edge(2.47,3.426,2.47,5.089);edge(4.75,3.426,4.75,5.089);
   edge(4.918,0,4.918,.754);wc(.473,4.684);counter(1.574,4.795,.938);
   counter(3.064,4.788,.938);counter(4.17,4.788,1.07,true);
   point(2.12,1.43,2.7,2.016,.025,.018,rug);
   lounge(1.984,.619,.747,3.297,2.526);
   bed(6.54,3.781,true);greenery(7.776,.418);
   // The former office envelope is now just a common gallery. It
   // connects the west opening to the lift without dilating the studio.
   block(-1.26,6.2,6.557,.175,h.y,h.y+3.17,base,interior);
   block(-4.5,4.951,.165,2.472,h.y,h.y+3.17,wall,interior);
   block(-3.917,-1.302,1.166,10.284,h.y,h.y+3.17,base,interior);
   block(1.861,-1.25,.17,7.41,h.y,h.y+3.17,wall,interior)
 }
 function penthouse(){
   // User reference points in image coordinates. 86 px per local metre.
   block(-13.1,0,18.29,12.66,h.y-.207,h.y,wood,oak);
   room(515,534,785,934);room(790,485,937,795,0xadc0c7,paver);
   room(945,618,1132,936,0xdad7cf,paver);room(972,441,1344,618,stone,paver);
   room(1132,552,1344,745,0xba9973,oak);room(1132,745,1344,937,0xcedad7,paver);
   room(385,950,786,1204);room(385,1204,727,1494,0xebdbcd,paver);
   room(385,1494,776,1965);room(385,1965,749,2357);
   room(789,944,1340,1068,0xd9c5a1,paver);
   room(787,1071,1114,1631);room(781,1631,1151,1938);room(752,1941,1431,2411);
   edge(515,534,985,441,true);edge(985,441,1152,394,true);door(1152,394,1306,394);
   edge(1306,394,1344,385);edge(1344,385,1344,1065);
   edge(1344,1065,1117,1065);edge(1117,1065,1117,1633);
   edge(1117,1633,1154,1633);edge(1154,1633,1154,1935);
   edge(1154,1935,1432,1935,true);edge(1432,1935,1432,2342,true);
   edge(1432,2342,996,2457,true);edge(996,2457,382,2347,true);
   edge(382,2347,382,1966,true);edge(382,1966,382,1492,true);
   edge(382,1492,382,1205,true);edge(382,1205,382,901,true);
   edge(382,901,515,895,true);edge(515,895,515,534,true);
   edge(790,477,790,797);edge(937,451,937,802);
   line(790,797,937,797,805,914);edge(515,935,683,935);
   line(940,618,1135,618,975,1095);line(1135,554,1135,940,636,723);
   edge(1135,554,1344,554);edge(1135,745,1344,745);
   line(1135,940,1344,940,1174,1273);
   line(788,935,788,1204,957,1058);edge(382,1204,788,1204);
   edge(727,1204,727,1494);line(382,1494,776,1494,570,695);
   line(776,1494,776,1965,1627,1754);line(382,1965,749,1965,592,711);
   edge(749,1965,749,2413);
   bed(623,716);wc(906,603);counter(861,527,1.16);
   counter(954,696,.243);fix(970,846,.484,1.557,.022,.841,base);
   point(970,846,.546,1.639,.864,.055,porcelain);
   for(const z of [798,837])round(969,z,.92,.029,.159,.179,graphite);
   fix(1104,845,.55,1.787,.027,.844,wood,oak);point(1104,845,.58,1.862,.874,.043,porcelain);
   point(1103,823,.402,.615,.922,.027,steel,bronze);
   for(let j=0;j<4;j++)point(1319,650,.4,1.86,.315+j*.56,.063,wood,oak);
   wc(1302,888);counter(1190,778,.957);greenery(1301,494);
   desk(421,1054);desk(421,2149);greenery(696,2290);
   wc(456,1435);counter(613,1243,1.97);
   fix(444,1283,.814,1.601,.024,.46,porcelain);point(444,1283,.678,1.44,.484,.022,0xa1c7cb);
   bed(495,1729);
   fix(936,1358,1.071,2.267,.069,.772,wood,oak);
   point(936,1358,1.16,2.38,.83,.085,0xe7d3b6,interior);
   for(const i of [1,-1])for(const j of [-1,0,1])chair(936+i*74,1358+j*62,i);
   for(const z of [1294,1358,1422]){
     round(936,z,2.601,.552,.021,.023,base);round(936,z,2.398,.213,.177,.092,accent,bronze);
     round(936,z,2.375,.032,.157,.157,lamp,whiteLight)
   }
   greenery(1081,1586);greenery(811,1129);
   point(1193,2154,3.487,4.081,.028,.039,rug);
   for(const z of [2008,2300])point(1193,z,3.351,.058,.071,.014,accent);
   lounge(1368,2144,766,2144,3.581);
   fix(1194,2144,.9,1.83,.063,.363,base);point(1194,2144,.96,1.9,.426,.057,wood,oak);
   for(const x of [1127,1218])chair(x,1993,-1);
   fix(1173,2316,1.764,.793,.033,.475,sofa);point(1173,2342,1.79,.255,.501,.46,sofa);
   greenery(825,2328);greenery(1380,2305);
   for(let i=-2;i<=2;i++){
     const x=1118+48*i,y=2.304+abs(i)*.133;
     round(x,2152,y,.9-y+2.25,.013,.021,sand,bronze);
     round(x,2152,y-.126,.143,.144,.127,0xffd690,whiteLight)
   }
 }
 if(grand)penthouse();else studio()
}
