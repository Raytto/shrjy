// Tianfu Avenue at Xidun: three distinct glass bodies, open atrium and crystalline crowns.
Object.assign(civicSigns,{
 385:['希 尔 顿','H I L T O N    ·    C H E N G D U','#24486b','#fbfcff'],
 386:['大源国际中心','I C O N   /   D A Y U A N','#3c4a4c','#feebe0'],
 387:['通威国际中心','T O N G W E I','#185b92','#ffffff'],
 388:['天府金融大厦','TIANFU   FINANCE','#2d4249','#f1f2e9'],
 389:['天 府 三 街','TIANFU  3RD  STREET','#1e704d','#fffdfa']
});
plantYard(35,710,185,896,362,({box,circle,path,rect,pavers,radar})=>{
 const t='#c4bfaf',q='#a3a09c';
 rect(720,197,881,355,radar?'#344857':q);rect(728,209,842,351,t);
 path('#777c7d',8.84,[727,194],[844,195],[856,211],[853,266],[860,279],[852,310],[848,357]);
 path('#575f62',9,[733,361],[726,355],[724,296],[723,224],[727,194]);
 path(t,24,[754,212],[830,212],[839,236],[838,319],[829,346],[756,345]);
 path('#cfcbbc',25,[805,288],[881,287]);
 if(!radar){
   rect(810,249,859,330,'#b5aca2');
   for(let j=-4;j<=4;j++)for(let k=0;k<8;k++)box(813+k*5.8,290+j*9.04,4.183,4.184,(k%2)?'#d6cfc1':'#a29990',.7854);
   pavers(736,213,858,347,'#939790',6.3);
   for(let j=0;j<11;j++)box(852+j*2,287,1.24,10.5,'#f1eed5');
   for(let j=0;j<5;j++)box(869,222+j*9,11.97,1.72,'#e2e2d4',.067);
   for(let j=0;j<3;j++)circle(803,289,11.74+j*4.2,12.61+j*3.9,'#916d57',0,1.15)
 }
 path('#8ca46f',17,[874,199],[872,239],[876,264]);
 path('#748d56',16,[874,303],[876,349]);
 circle(860,326,8.3,11.457,'#879f68');circle(858,244,7.13,9.67,'#8d9e60');
 for(let j=-1;j<=1;j+=2){
    circle(847,290+j*10.05,6.98,5.617,'#52714b',0);
    circle(842,290+j*30.15,6.96,5.632,'#68814a',0);
    path('#d8d1c6',9,[841,290+j*49],[840,290+j*29],[846,290+j*12]);
  }
  path('#d7c7aa',5,[874,191],[873,263],[869,279]);
 path('#d7c7aa',5,[874,294],[872,304],[876,356])
});
/* @include city/commercial/construction.js */
/* @include city/commercial/crystal-towers.js */
function businessDistrict(){
  xidunPlaza();
  if(typeof techSquare==='function')techSquare()
}

/* @include city/commercial/access-and-materials.js */
/* @include city/commercial/tech-square.js */

/* @include city/commercial/hotel-entrance.js */
/* @include city/commercial/hotel-lounge.js */

