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
