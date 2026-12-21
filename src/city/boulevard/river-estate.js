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
