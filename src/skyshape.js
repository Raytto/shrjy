// Tianfu Avenue. Plan coordinates follow the north-up, compressed basin grid.
// All permanently visible details belong to the wall, slab or street object supporting them.
const skylineSigns=[
 ['环球时代中心','GLOBAL TIMES CENTER','#614538','#f5dfbd'],
 ['蜀都中心','SHUDU CENTRE','#504236','#f7ddac'],
 ['东方希望天祥广场','TIANXIANG PLAZA','#1e3844','#fff8de'],
 ['世纪城 · A 口','地铁  1   18  号线','#005e96','#ffffff'],
 ['腾讯成都 A 楼','TIANFU 3RD ST.   198','#224c81','#eef9ff'],
 ['腾讯成都 B 楼','TIANFU 3RD ST.   219','#224c81','#eef9ff'],
 ['通威国际中心','TONGWEI','#1c3d5b','#f5faf9'],
 ['中国成达','CHENGDA','#1b4a63','#ddf2f5'],
 ['四川观察','SICHUAN','#193e52','#fafefa'],
 ['棕榈泉酒店','PALM SPRINGS','#4a3432','#e8ce99'],
 ['天府二街','TIANFU 2ND STREET','#266250','#f7f6e4'],
 ['吉瑞三路','JIRUI 3RD ROAD','#166c54','#f2f8ee'],
 ['大源国际中心','ICON  /  SADI','#405561','#fff9eb'],
 ['锦城花舍','FLOWER SHOP','#e1cba6','#7f402b'],
 ['窗畔书店','PAGES   /   COFFEE','#154b46','#f9edd2'],
 ['上闲里 · 南门','COURTYARD   /   SOUTH','#7e3530','#ffe6b4']
];
// Called with a clipped, translated atlas cell. The unscaled drawing area is 512 x 512.
// Glass is semi-opaque in the atlas only. Its alpha selects the engine's reflection path.
function skylineSkin(id,g){
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 function line(x,y,u,v,w,c){
   g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 }
 const circle=(r,c)=>{g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,TAU);g.fill()};
 g.save();g.clearRect(0,0,512,512);
 if(id===181){
    const bg=g.createLinearGradient(0,0,512,512);
    for(const [k,c] of [[0,'#f0ca86'],[.46,'#bc8a51'],[1,'#926233']])bg.addColorStop(k,c);
    box(0,0,512,512,bg);
    for(let i of [12,23,42]){
       g.lineWidth=i===12?8:3;g.strokeStyle=i===23?'#f6dc9e':'#644127';g.strokeRect(i,i,512-i*2,512-i*2)
    }
    g.translate(256,256);
    for(let i=0;i<4;i++){
       box(178,177,27,27,'#6d4934');box(184,183,15,15,'#fbe1a2');g.rotate(HPI)
    }
    circle(248,'#5a3b2d');circle(242,'#f2d397');circle(235,'#805332');circle(228,'#3f332f');circle(218,'#fff8db');
    circle(170,'#bd9452');circle(166,'#fff8df');circle(144,'#ecdbb8');circle(141,'#fff9e3');
    g.textAlign='center';g.textBaseline='middle';g.font='bold 34px Georgia,serif';
    for(let k=0;k<60;k++){
       let a=k*TAU/60;
       g.save();g.rotate(a);box(k%5?-2:-4,-218,k%5?4:8,k%5?11:15,'#453a32');g.restore();
       if(k%5===0){
         let s=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][k/5];
         g.fillStyle='#3a2d25';g.fillText(s,sin(a)*188,-cos(a)*188,47)
       }
    }
    g.fillStyle='#9b7142';g.font='bold 18px Georgia';g.fillText('TIANFU',0,83);
    circle(19,'#2f2927');circle(10,'#d59e43');g.restore();return
 }
 const profile={
  // columns, rows, glass at sky and sill, mullion, spandrel, mullion width, sill height
  180:[4,3,'#82929a','#374450','#dfbd87','#b9905e',36,18],
  182:[6,3,'#859eac','#2a435b','#9eafbb','#f6f7f5',3.4,52],
  183:[7,5,'#90b9d8','#274d70','#b8d5e2','#537796',3,12],
  184:[9,4,'#507f9b','#0d2e45','#93b3c4','#18425a',2.1,4],
  185:[7,4,'#4c7495','#173453','#3a607b','#213856',1.35,8],
  186:[5,3,'#436d91','#122746','#8da8c5','#1d334b',3,6],
  187:[6,4,'#aad2e3','#56819e','#d3dfe1','#a5c0ca',4,6]
 }[id];
 if(!profile){box(0,0,512,512,'#a5b6bd');g.restore();return}
 const [nc,nr,sky,sill,mull,spand,pw,ph]=profile,dx=512/nc,dy=512/nr;
 for(let j=0;j<nr;j++){
   const y=j*dy,F=g.createLinearGradient(0,y,0,y+dy-ph);
   F.addColorStop(0,sky);F.addColorStop(.84,sill);F.addColorStop(1,sill);
   g.globalAlpha=.64;box(0,y,512,dy,F);g.globalAlpha=1;
   for(let i=0;i<nc;i++){
     const x=i*dx,k=(i*17+j*13+i*j*5+id*3)%29;
     if(k<7)box(x+1,y+2,dx-1,dy-ph-3,k<2?'#fee0a532':k<5?'#15253238':'#c4e6fa2c');
     if(k===7||k===11||k===14)box(x+pw,y+5,dx-pw-2,(dy-ph)*.45,'#eff6ee24');
     if(k%6===0)box(x+pw+4,y+dy*.17,dx-pw-9,3.8,'#fff2b484');
     box(x,y,pw,dy,mull);box(x,y,1.8,dy,'#eeffff80');box(x+pw,y,2,dy,'#08141f7f');
     if(id===180){
       box(x+5,y,7,dy,'#ffe1a6');box(x+pw-6,y,5,dy,'#8e693c');box(x+pw*.57,y,3,dy,'#cb985f');
       box(x+pw+7,y+7,dx-pw-15,2,'#c0c8bd');box(x+pw+6,y+22,dx-pw-11,2,'#435568');
       box(x+pw+(dx-pw)*.5,y+2,3,dy-ph,'#a8a098')
     }
     if(id===187&&k%12===0)box(x+pw+1,y+dy-ph-11,dx-pw-2,10,'#1d344e')
   }
   box(0,y+dy-ph,512,ph,spand);
   box(0,y+dy-ph,512,2.8,id===182?'#c9d7df':'#f1f5f57f');
   box(0,y+dy-3,512,3,'#07193199');
   if(id===182){
     box(0,y+dy-ph+6,512,7,'#c4d0d4');box(0,y+dy-10,512,7,'#d6e2e3');
     for(let m=0;m<3;m++)box(m*171+13,y+dy-ph,2,ph-3,'#ccd3d7')
   }
 }
 if(id===183){
   for(let i of [-1,1]){
     line(256-i*256,0,256+i*256,512,8.21,'#264e724f');
     line(256-i*256,0,256+i*256,512,4.9,'#e5f3fbe1')
   }
 }
 if(id===184)for(let j=0;j<9;j++)box((j+.5)*dx,0,1.947,512,'#c0d6d991');
 if(id===185)for(let j=1;j<nr*2;j++)box(0,j*dy*.5,512,2.1,'#d9efef4d');
 if(id===186)for(let j of [0,1,4]){
    box(j*dx,0,14,512,'#b5cddc');box(j*dx+9,0,6,512,'#55748c');box(j*dx,0,3,512,'#f5f9fa')
 }
 g.restore()
}

const TianfuSky=(()=>{
 const ivory=0xeff1e8,deep=0x1c3247,bronze=0x906039,
   paleGold=0xf6d59b,slate=0x738690,white=0xffffff,azure=0x8cddef;
 const sides=[-1,1];
 let dusk=0;
 const lit=(a,b,v)=>((round(mix(a>>16,b>>16,v))<<16)|(round(mix((a>>8)&255,(b>>8)&255,v))<<8)|round(mix(a&255,b&255,v)));
 /* @include city/skyline/palace-and-plaza.js */
 /* @include city/skyline/mall-and-campus.js */


 /* @include city/skyline/towers.js */
 function hilton(){
   crystal([[380.15,501.662],[387.609,501.126],[386.481,495.611],[375.541,494.299],[379.41,501.047]],43.271,'希顿国际广场 · A 座',86,1,3.162);
   crystal([[368.347,512.462],[377.392,504.543],[368.496,495.504]],43.038,'希顿国际广场 · B 座',86,2,3.29);
   const c=crystal([[375.42,513.568],[389.046,513.074],[389.018,504.342],[384.627,504.12],[375.756,512.922]],43.49,'希尔顿酒店 · C 座',85,1,3.392);
   const [p,q]=c.poly;
   const F=ribbonSide(c,p,q);
   F.board(c.levels-1,0,c.H-1.468,.183,7.063,1.655,85,0x173856);
   tower(379.11,536.28,17.688,14.4,12.161,187,'ICON 大源国际中心',{sign:176,side:1,rot:-.036,frame:0x637c8d,step:4.054,roof:false});
 }


 function row(){
   royal(MX(352.177),MZ(388.652),13.8,12.8,65.1,-.031);
   buff(336.983,382.462,11.375,12.51,33.01,'环球时代中心 · B 座',164,2);
   buff(336.907,399.476,11.211,11.983,29.878,'环球时代中心 · C 座',164,0);
   buff(353.295,403.087,13.717,6.604,24.881,'环球时代中心 · D 座',-1,0);
   mall(354.84,370.827,31.521,7.489,'上闲里 · 商街',114,179);
   forecourt();metro();plaza();
   buff(344.071,451.751,12.264,16.591,34.684,'蜀都中心 · 西塔',165,2,true);
   buff(358.754,451.189,12.302,17.456,36.942,'蜀都中心 · 东塔',-1,0,true);
   tower(378.645,432.901,16.82,14.286,31.447,67,'东方希望天祥广场 · 北塔',{side:1,sign:166,rot:-.042,frame:0xb8ced1,step:4.492,roof:false});
   tower(378.42,451.392,16.04,14.358,27.71,67,'东方希望天祥广场 · 南塔',{side:1,rot:-.05,frame:0xb8ced1,step:4.616,roof:false});
   tower(290,381,18,26,25.8,64,'高新商务中心',{side:1,frame:0xc5bbad});
   tower(270,397,16,18,22.5,67,'大源商务区',{frame:0xd5c0ab});
   tower(252,377.261,19,12,15.13,69,'大源商务区',{frame:0xf0e4d1});
   tv();palms();chengda();hilton();
   campus(299.474,536.693,27.042,20.497,21.21,false);
   campus(246.602,576.613,21.984,16.588,21.473,true)
 }
 function name(u,v){
   if(u>411&&u<429&&v>288&&v<347)return '四川广播电视台';
   if(u>413&&u<448&&v>383&&v<422)return '棕榈泉国际中心';
   if(u>415&&u<434&&v>=422&&v<438.27)return '棕榈泉酒店';
   if(u>415&&u<449&&v>=438.27&&v<464)return '成达大厦';
   if(u>327&&u<390&&v>358&&v<414){
      if(v<377)return '上闲里商街';
      if(u>369)return '成都地铁大厦';
      return u<343||v>401?'环球时代中心':'皇庭国际中心'
   }
   if(u>327&&u<391&&v>=414&&v<466)
      return u>=369?'东方希望天祥广场':v<441?'蜀都赢品广场':'蜀都中心';
   if(u>364&&u<395&&v>490&&v<520)return '希顿国际广场';
   if(u>364&&u<395&&v>=520&&v<550)return '大源国际中心';
   if(u>278&&u<322&&v>517&&v<558)return '腾讯成都 A 楼';
   if(u>231&&u<268&&v>558&&v<590)return '腾讯成都 B 楼';
   return ''
 }
 return {row,royal,night,name,ribbonSide,oct,portal,sideAt,neon,plaque,seat,lowGarden}
})();
function skylineRow(){TianfuSky.row()}
function royalTower(x,z,w=43.2,d=39.6,H=208.15,rot=0){return clockTower(x,z,w,d,H,rot)}
function skylineDusk(v=0){TianfuSky.night(v)}
function skylineName(u,v){return TianfuSky.name(u,v)}
// End Tianfu Avenue.


