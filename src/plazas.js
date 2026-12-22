// West of the 5th Street station. Repeated curtain patterns are atlas tiles,
// while the entrance, light boxes and braces stay independent destructible pieces.
Object.assign(civicSigns,{
  457:['港汇天地','G L O B A L    /    H A R B O U R','#293e51','#ffdf9b'],
  458:['吉泰壹号','J I T A I    N °  1','#252c35','#eeeeed'],
  459:['吉泰锦江','JINJIANG   CENTRE','#324856','#d8eaef'],
  460:['紫光芯云中心','CLOUD    /   CENTRE','#4b3477','#ffffff'],
  461:['IC 科创中心','I C    /    PARK','#204762','#e7edf2'],
  462:['芯通科技','X I N T O N G','#214863','#f1ede3'],
  463:['紅  唐','H O N G   ·   T A N G','#eadcd1','#932a2b'],
  464:['美 年 广 场','M E I N I A N    /    P L A Z A','#414044','#fff4dc'],
  465:['A 座 大 堂','L O B B Y    A','#27252a','#ffeba0'],
  466:['花样年 · 美岸','F A N T A S I A','#584538','#fff8ed'],
  467:['河畔书房','C H E N G D U    /   R E A D','#1d423c','#f4e5b8']
});
Object.assign(skinRepeat,{454:[8,4],455:[8,4]});
function townSkin(id,g){
  if(id<454||id>456)return false;
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  if(id===456){
     box(0,0,512,512,'#61362c');
     const hue=['#c27850','#a95e45','#ba7551','#a66646','#ab593b','#b36143','#9e593d','#c57d53','#b3795c'];
     for(let j=0;j<4;j++)for(let i=0;i<16;i++){
        const x=i*32,y=j*128;
        box(x+1,y+2,30,125,hue[(i*41+j*11+2*i*j)%hue.length]);
        box(x+1,y+2,4,124,'#e49b6c');box(x+4,y+.8,23,4,'#d59168');
        box(x+27,y+3,3,124,'#774737')
     }
     return true
  }
  const t=id===455;
  g.clearRect(0,0,512,512);
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){
     const k=(i*7+j*13+9*j*i)%19,x=i*64,y=j*128;
     const a=g.createLinearGradient(x,y,x+18,y+135);
     a.addColorStop(0,t?'#647f9d':'#899cb3');a.addColorStop(1,t?'#162a45':'#344f68');
     g.globalAlpha=.65;box(x,y,64,128,a);g.globalAlpha=1;
     if(k===3||k===9||k===12)box(x+2,y+14,60,78,t?'#0e151b8f':'#dff5f582');
     if(k===7||k===8)box(x+5,y+11,55,48,'#18253544');
     box(x,y+121,64,7,t?'#192b32':'#272f3b');
     box(x,y+1,64,t?6:8,t?'#374d5b':'#bbcad2');
     box(x,y,t?22:5,128,t?'#c2c3bd':'#596878');
     box(x+1,y,t?5:2,128,t?'#ebebe2':'#d7ecff');
     if(t){
       box(x+19,y,5,128,'#707876');
       if(i%4===1)box(x+23,y+25,8,103,'#0e1728')
     }else{
       if(k<9||k===14)box(x+7,y+3,32,118,i%3===0?'#817564':'#e5dfd3');
       if(k===10||k===17)box(x+32,y+8,24,112,'#494945');
       if(i%2===1)box(x+35,y+6,2,119,'#292d2f')
     }
  }
  return true
}
plantYard(52,29,129,539,434,({rect,box,circle,path,pavers,radar})=>{
 const green=radar?'#496349':'#759453',lab=radar?'#414e57':'#b7b7b0';
 rect(53,151,275,274,lab);rect(70,284,275,415,'#aaa9a3');
 rect(320,159,425,407,lab);
 box(441,197,63.96,104.81,lab,-.078);
 box(465,369,119.48,105.4,lab);
 path('#989895',48,[332,211],[325,267],[311,348],[299,416]);
 rect(431,210,521,304,'#969990');
 if(!radar){
   pavers(114,162,259,261,'#97948c',6.5);
   for(let j=0;j<3;j++)for(let i=0;i<22;i++){
      const x=442.33+i*3.42,z=225.2+j*19.726;
      box(x,z,.128,5.1,'#eae3cc',.236);box(x+1.042,z-2.431,3.7,.138,'#eae3cc')
   }
 }
 for(let j=0;j<9;j++){
   const x=63.7+j*23.871;
   if(j!==6)box(x,155.3,17.21,4.69,green);
   box(x,272.34,16.69,5.04,green)
 }
 circle(158,219.1,38.73,27.98,'#d9cdaf');circle(158,219.1,31.4,21.87,'#a9aa96');
 circle(167,214.66,12.1,10.94,'#719f9b');
 path(green,5,[428,284],[451,290],[509,291]);path(green,5,[425,245],[428,161]);
 for(let i=0;i<7;i++)box(536.14,199.33+i*31.22,4.98,17,green)
});
breezeway(52,9.81,[536.66,167.2],[537,235],[536.578,433.1],[536.5,654.74],[537.5,701]);
breezeway(52,8.1,[29,282.48],[135,281.41],[294.16,282.64],[426.2,294.99],[534,304.43]);
breezeway(52,7.944,[428.14,134],[425.792,235],[421,290],[418,435]);
plantYard(52,539,160,922,696,({path,rect,box,pavers,circle,radar})=>{
  const mall=radar?'#5c6571':'#b8aea1',garden=radar?'#395c48':'#6d955c';
  path(mall,85,[565,225.8],[670,303.6],[745,346.3],[775.6,363.71]);
  path('#97877e',61.6,[570.09,233.75],[672,308.55],[754.477,357.45]);
  path('#c8bfad',17.22,[562.12,204.35],[624.33,251.34],[685.62,296.18],[723.99,320.92],[771.05,339.45]);
  path(mall,10.6,[541.23,229.75],[673.25,337.48],[767.99,388.27],[811.11,399.88]);
  rect(777.49,339.65,889.67,462.82,mall);
  rect(549,363.16,666.41,428.41,mall);
  for(let i=0;i<6;i++)box(802+i*13.4,347.67,7.5,3.81,garden);
  box(870.13,479.33,35.96,90,garden,.26);
  if(!radar)pavers(778,350,884,436,'#89897b',7.19);
  path('#97989a',19,[555,457.03],[690,461],[795,474.08],[881,506.09]);
  path('#8c9c63',41.2,[563,609],[630,572],[758,531],[797,497]);
  path('#aeaea4',17,[557.51,692.16],[650,640.1],[756.999,582],[894.51,502.72]);
  path('#6c7954',4.93,[549.8,685.09],[654,625.61],[752,573.12],[860,513.32]);
  circle(614.61,525,14.94,12.16,'#76735e');
  path('#a6aca3',6.75,[540.38,517.78],[628,529.16],[705.36,516.28],[790.61,475.33])
});

function riverWest(){
 const slate=0x425565,carbon=0x252f3d,paper=0xe7e3d8,silver=0xbcc8d1,honey=0xb8a37d,soft=0x81878a;
 const office=(...args)=>pavilionAt(52,...args);
 const mall=(...args)=>rowWing(52,...args);
 const plants=(...args)=>hedgerow(52,...args);
 const row=(...args)=>EastBank.row(52,...args);
 const satin={skin:184,frame:slate,cap:soft,side:2,banding:.142,trim:1};
 // The two tower footprints sit either side of the through mall. The
 // suspended disc is held up by slimmer, inboard splayed pillars.
 const arc={rad:7.05,arcs:4,skin:363,side:2,frame:0x859baa,glass:0xccdded,clad:1.043,lip:.121,edge:true,light:true,floorsPer:5,pitch:1.682};
 cornerOffice(52,99.72,173.2,58.5,42.31,122.96,22,'港汇天地 · 北塔',{...arc,poster:457});
 cornerOffice(52,201.29,235.94,52.36,51.71,97.486,19,'港汇天地 · 南塔',{...arc,side:0,poster:457,glass:0xdfe8f5,rad:9.95});
 let market={...satin,retail:2,skin:183,frame:paper,floors:4,banding:.87,trim:0,pitch:1.362,side:1};
 const h=office(97.19,225.72,78.8,86.36,22.46,'港汇天地 · 西廊',market);
 const j=office(180.31,180.44,103.3,66.245,19.628,'港汇天地 · 东廊',{...market,side:0,sign:457,frame:0xc7bba5});
 greenDeck(h,0,36.92,-3,22.35,4.991,45.576);
 greenDeck(j,0,-15.614,30.808,19.54,51.06,4.924);
 const l=streetSide(h,1),r=streetSide(j,0);
 for(let f of [l,r]){
    for(let k=1;k<=3;k++)for(let i=-2;i<=2;i++){
       const X=i*15.01,y=k*(f===l?5.481:4.968);
       const o=f.put(0,'trim',X,y,1.812,15.09,.54,3.893,0xb9b5b0,48);
       f.trim(o,X,y+.642,3.523,15.15,.984,.163,0xb9d4ce,6);
       f.trim(o,X,y+1.15,3.526,15.217,.078,.174,paper,4);
       f.light(o,X,y-.151,3.779,15.033,.083,.085,paper,0xffeac1);
       if(i%2===0&&k===2)f.board(0,X,y+2.384,-.104,11.51,2.423,i<-1?457:i>1?126:177,slate)
    }
 }
 const canopy=site('港汇天地 · 云盘',...gp(52,153.33,234.9),48.31,48.31,22.57,1,0,'span');
 for(let s of [-1,1]){
    const post=blockAt(canopy,0,'core',s*13.51,8.42,0,1.233,16.84,1.233,slate,4,0,1,1,1,pillars);
    for(let n of [-1,1])band(canopy,post,s*13.48,12.374,n*3.882,.665,11.836,.665,silver,4,0,n*.735,0,1,1,pillars);
    band(canopy,post,s*13.51,.4,0,2.24,.8,2.24,0x6e7e6b,48,0,0,0,1,1,pillars)
 }
 const disk=blockAt(canopy,0,'wall',0,19.114,0,45.11,3.07,45.11,silver,4,0,1,1,1,pillars);
 for(let n=0;n<6;n++){
    const w=29.57+n*3.73;
    band(canopy,disk,0,15.881+n,0,w,1.341,w,n===0?carbon:n===4?0xc8cace:n===5?paper:0x959fa6,4,0,0,0,1,1,pillars)
 }
 for(let i=0;i<72;i++){
    const a=i*PI/36;
    band(canopy,disk,19.203*sin(a),18.061,19.203*cos(a),.224,.286,11.243,paper,4,a,-.492)
 }
 for(let [a,b,c,d] of [[134,215,134,254],[174,222,174,255],[137,211,146,211],[158,211,165,211],[195,203,210,203],[109,268,141.24,268],[164.09,268,180,268],[53,150,113,150],[202,151,266,151],[181,278.4,244,278.4]]){
   rowBed(52,a,b,c,d,1.61,2)
 }
 for(let [a,b,c,d] of [[132,216,132,256],[172,221,172,254],[110,265,141.24,265],[164.09,265,179,265],[182,274,250,274],[128,203,134,180],[67,149,260,150]]){
   plants(a,b,c,d,.851,98,10.55,2)
 }
 loopwork(52,131.608,166.83,1.17);
 const anchor={...satin,skin:363,frame:0x525d67,glass:0xcedee6,floors:23,trim:2,banding:0};
 tianfuOfficeFinish(office(247.79,175.36,50.835,52.23,105.34,'吉泰壹号 · 办公塔',{...anchor,poster:458,sign:458}),'jitai');
 tianfuOfficeFinish(office(246.7,228.938,43.4,72.66,22.15,'吉泰壹号 · 商业群楼',{...market,frame:slate,side:3}),'shops');
 cornerOffice(52,351.39,174.12,51.39,55.62,123.19,28,'吉泰锦江 · 北楼',{...arc,rad:3.6,arcs:2,skin:184,edge:false,frame:paper,poster:459,bar:9.512});
 office(359.28,230.45,63.83,57.55,100.56,'吉泰锦江 · 南楼',{...satin,floors:23,skin:184,frame:silver,side:3,trim:2,banding:.345,sign:459,ratio:.94});
 office(395.8,211.66,27.71,117.66,18.4,'吉泰锦江 · 展厅',{...market,floors:4,side:3});
 office(365.7,267.78,102.912,27.263,11.44,'吉泰路 · 临街商店',{...market,floors:2,side:0,frame:0xa0a6ad});
 kioskSign(52,314,196,5.53,-1.72,459);
 plants(441,215,519,215,.858,113,9.873);
 plants(441,279,519,279,.935,117,9.98);
 plants(306,269,317,156,.884,132,11.107);
 const cloud={...anchor,frame:0xc3c5bd,cap:0xdddcd4,skin:455,trim:1,dense:1,pitch:1.537,sign:460};
 for(let k=0;k<2;k++){
   const u=91.27+k*85.0;
   const a=office(u,k?345.72:343.05,45.24,67.824,k?101.8:94.33,'紫光芯云中心 · '+(k?'东塔':'西塔'),{...cloud,glass:0xfffaf3,poster:k?460:0,floors:k?24:22,side:k?3:1});
   for(let l=0;l<a.levels;l++)for(let s of [-1,1]){
      const y=a.H/a.levels,H=(l+.5)*y;
      const f=streetSide(a,k?3:1);
      f.put(l,'trim',s*31.624,H,.062,2.428,y,.84,paper,48)
   }
   office(u,393.65,58.71,39.466,19.63,'紫光芯云中心 · 裙楼',{...market,skin:363,frame:slate,side:0})
 }
 office(133.68,386.38,42.97,59.67,14.93,'芯云 · 展览厅',{...market,sign:460,floors:3,frame:carbon,side:2});
 arcadeWing(52,107.986,366,159.22,366,10.08,14.11,'紫光芯云 · 空中廊桥',carbon,8.97,1);
 office(224.081,354.74,43.971,109.96,19.23,'芯云 · 创新走廊',{...market,skin:362,frame:slate});
 const IC={...satin,skin:182,sign:461,side:3,frame:silver,trim:2};
 office(339.782,334.221,63.71,60.92,96.672,'IC 科创中心 · 孵化大厦',{...IC,floors:22,poster:461});
 office(365.5,388.296,108.51,54.563,69.42,'IC 科创中心 · 科技中心',{...IC,floors:16,skin:437,side:0,frame:0xd6d4c8});
 office(389.575,337.44,42.923,59.17,23.06,'IC 科创中心 · 商业楼',{...market,skin:184,side:2});
 const core={...satin,skin:187,sign:462,frame:paper,banding:.271,trim:1};
 for(let i=0;i<2;i++){
   const b=office(i?501.19:458.549,349+i*10,48.545,73.331,i?104.66:95.88,'芯通科技大厦 · '+(i?'东楼':'西楼'),{...core,floors:i?23:21,poster:i?462:0,side:2});
   const f=streetSide(b,2);
   for(let l=0;l<b.levels;l++){
     const y=b.H/b.levels,H=l*y;
     for(let s of [-1,1])f.put(l,'trim',s*19.168,H+y*.5,.046,3.177,y+.023,.823,paper,48);
     if(!l){
       const o=f.put(0,'wall',0,6.063,.655,31.173,12.12,.48,0xe7f4ff,184,2.322,1.67);
       for(let s=-5;s<=5;s++)f.trim(o,2.902*s,5.972,1.135,.151,11.95,.572,slate,4);
       f.light(o,0,12.119,.979,31.17,.264,.243,paper,0xffe3bc);
       f.board(0,0,8.879,1.462,11.063,2.248,462,carbon)
     }
   }
 }
 office(483.32,407.71,118.157,36.941,14.08,'芯通科技 · 配套商业',{...market,skin:187,frame:0xb2ac98,floors:3,side:0});

 // Copper screen lifted off the glass skin. The two copper flanks
 // and the screen are independent, so a hit in the middle opens up.
 const red={skin:185,frame:paper,cap:silver,retail:2,side:2,floors:10,trim:1,pitch:1.551,banding:.223};
 const p=mall(566.4,230.89,662.87,302.69,51.7,44.96,'红唐购物中心 · 西座',red);
 const q=mall(681.37,319.73,766.99,364.77,52.89,49.434,'红唐购物中心 · 东座',{...red,floors:11,sign:463,banding:.34});
 const arch=arcadeWing(52,661.06,304,683.094,318.02,22.582,23.76,'红唐 · 南北门',0xab5440,8.19,3);
 streetSide(arch,2).board(0,0,12.37,.445,16.71,3.644,463,slate);
 for(let a of [p,q]){
   const f=streetSide(a,2),x=a===p?-.246*a.w:.217*a.w;
   const mask=(u,y,w,h,k=.844)=>{
      const l=min(a.levels-1,~~(y/a.step));
      const o=f.put(l,'wall',x+u,y,k,w,h,.944,0xfaf7f7,456,max(.29,w/13.05),h/5.37);
      return o
   };
   for(let s of [-1,1]){
      mask(9.332*s,6.804,18.798,3.559);
      mask(9.332*s,20.003,18.78,3.763);
      mask(14.091*s,13.349,9.27,9.682)
   }
   const show=f.board(min(a.levels-1,~~(13.395/a.step)),x,13.395,1.406,16.22,8.806,a===p?127:177,carbon);
   if(show)f.light(show,x,8.823,1.62,16.85,.147,.22,0xff9835,0xff4c37);
   f.board(1,x+14.086,24.699,1.923,19.355,4.852,463,0xac6a4b);
   const g=streetSide(a,0),b=streetSide(a,2);
   for(let k=0;k<4;k++){
      const u=(.5-(k+.5)/4)*a.w;
      const w=a.w/4;
      for(let v of [g,b]){
         const o=v.put(0,'trim',u,4.684,.59,w+.091,.35,1.592,0x664a31,48);
         v.light(o,u,4.638,1.396,w+.016,.137,.116,0xf2e0bc,0xffd284);
         v.trim(o,u,4.335,1.307,w+.053,.363,.148,0xcc7a47,4)
      }
   }
 }
 for(let [a,b,c,d] of [[561,201,606,235],[621,246,667,281],[690,300,724,321],[727,324,757,337],[854,346,879,346]])rowBed(52,a,b,c,d,1.28,2);
 plants(562,207,731,333,.91,63,10.079);
 plants(687,352,741,383,.88,92,11.009);
 const foyer=office(850.82,381.48,68.583,55.96,62.4,'美年广场 · A 座',{skin:454,frame:0x5b5755,side:2,floors:12,chunk:3,trim:0,sign:465,retail:1,pitch:1.688});
 const front=streetSide(foyer,2);
 for(let l=0;l<4;l++){
   const y0=l*15.6,y=y0+7.8;
   for(let k=0;k<4;k++){
     const f=streetSide(foyer,k),e=k===2?-1:1;
     const tint=k===2||k===1?0xbe553a:0x616166;
     const span=k===2?4.28:k===1?5.471:1.012;
     const o=f.put(l,'trim',e*(f.len-span)*.5,y,.066,span,15.603,1.015,tint,48);
     f.trim(o,e*(f.len-span)*.5-.43,y,.616,.353,15.623,.172,k===2?0xe4773f:honey,4);
     if(l===3){
        const start=k===2?-19.27:k===1?11.71:0;
        const width=k===2?30.4:k===1?31.37:f.len;
        const lip=f.put(l,'trim',start,61.324,.271,width,k===1||k===2?2.91:.641,1.529,tint,48);
        f.light(lip,start,60.094,.993,width,.091,.126,0xffebbe,0xffd792)
     }
   }
 }
 const corner=front.put(3,'trim',24.353,52.087,.64,6.552,15.824,.627,0x454444,48);
 for(let i=0;i<4;i++)front.light(corner,24.166,46.642+i*3.628,1.002,2.06,.576,.138,0xe8e2d6,0xffebc7);
 front.board(3,-12.201,57.28,1.326,17.31,3.71,464,0x3d4144);
 streetSide(foyer,1).board(3,3.116,54.339,.983,19.14,4.206,464,0x464444);
 for(let i=0;i<3;i++){
   const y=9.491+i*4.927,L=38.71-i*2.227;
   const n=front.put(i===2?1:0,'wall',6.913,y,1.29,L,4.973,.54,0xe0edf4,363,L/9.11,.311);
   front.trim(n,6.913,y+2.388,1.66,L+.7,.478,.649,slate,48);
   for(let k=-3;k<=3;k++)front.trim(n,6.913+k*4.918,y,1.652,.419,4.981,.316,0xd8d8ca,4)
 }
 const fam={skin:454,pitch:1.657,frame:0x55575c,cap:0x726d69,retail:2,side:2,floors:9,trim:1,banding:.104};
 office(795.796,396.36,41.966,74.966,46.8,'美年广场 · B 座',{...fam,sign:464});
 office(848.167,423.194,78.388,36.182,41.6,'美年广场 · C 座',{...fam,side:1,floors:8});
 kioskSign(52,882.352,350.461,6.071,1.53,464);
 plants(787,347,883,347,.869,161,13.442);
 plants(886,353,890,447,.947,887,12.238);
 // School compound, gym and riverfront residences.
 const school={...satin,skin:437,trim:1,frame:0xf4e2c8,glass:0xe9ecef,pitch:2.49,floors:5,banding:.452};
 office(565.197,353.42,32.021,87.41,21.5,'成外附小 · 教学楼',{...school,side:3});
 office(627.75,397.69,105.249,28.53,20.5,'成外附小 · 南楼',school);
 office(607.09,348.688,50.972,41.937,14.17,'成外附小 · 风雨操场',{...school,skin:455,floors:2,side:0,roof:false});
 office(719.773,413.787,106.09,30.657,18.69,'美岸 · 临街商业',{...market,side:0,floors:4});
 plants(545,421,759,433,.933,111,10.73);
 plants(574,468,749,481,1,113,10.91);
 const bank=(i,f)=>({skin:413,tint:i%2?0xebebf0:0xfff8ee,frame:0xa69a89,pitch:3.063,window:3.517});
 row('花样年 · 美岸',[[574,585,39,.565],[620,563,31,.573],[664,550,36,.543],[694,511,32,.594],[731,500,39,.539],[765,485,31,.305],
    [568.93,504,28],[626,500,28],[585,628,33,.532],[661,590,30,.563],[706,567,31,.563],[766,533,30,.525],[809,514,32,.535]],46.127,24.88,35,0,bank);
 office(845.496,495.643,39.057,24.32,12.53,'美岸 · 临江书房',{...satin,frame:honey,side:0,rot:.542,sign:467,floors:3});
 plants(578,655,733,569,.967,555,12.19,2);
 plants(757,557,874,492,.886,693,13.94,2);
 kioskSign(52,674,466,6.972,3.265,466);
 const flats=(i,f)=>({skin:(i+f)%2?412:413,pitch:f>=28?3.078:3.174,tint:f<20?0xebe5d2:0xfafafa,frame:i%2?0xbec0b6:0xb4af9e,window:3.319});
 row('滨江天樾',[[90,467,14],[147,467,15],[203,469,14],[92,508],[166,514],[208,541,14,.09],[88,552,13],[139,548,15,.05]],55.651,24.12,16,.031,flats);
 row('蜀郡 · 又一城',[[293,460,22],[355,464,21],[294,493,13,.14],[366,502,15,-.174],[277,544,18],[337,558,12,.13],[407,468,24]],54.49,24,16,0,flats);
 const poly=[];
 for(let i=0;i<5;i++)for(let k=0;k<2;k++)poly.push([434.68+k*60+4.05*(i%2),466.09+i*43.19,[33,26,32,24,20][i]]);
 row('保利 · 创智锦城',poly,54,23.83,20,-.012,flats);
 const villas=[],dwell=[];
 for(let i=0;i<10;i++)for(let k=0;k<6;k++){
    const x=51+52.472*k-i*2.35;
    (i===0?dwell:villas).push([x,617.24+i*24.011,i===0?5:i%3===0?4:3,i===0?.016:k===3?.072:-.03])
 }
 row('西丰巢',dwell,47.318,19.75,5,0,{skin:413,roof:0x543f3a,window:2.81});
 row('蜀郡',villas,45.688,15.89,3,.05,{skin:413,roof:0x64514a,window:2.76});
 row('兰桥尚舍',[[784,787,6],[812,746,6],[856,735,5],[849,690,6,.458],[851,797,7],[871,850,11],[802,842,9]],51.59,20.06,6,.19,flats);
 row('恒庭',[[638,840,6,.316],[693,808,6,.487],[743,773,5,.555],[737,838,8,.047],[685,847,5]],44.15,16.026,5,.036,{skin:413,roof:0x8c5145});
}

