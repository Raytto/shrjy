function parkSkin(id,g){
 const white='#fff9dd',mint='#63f0cf',yellow='#ffca56',dk='#143041',ink='#112231',teal='#10685e';
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const text=(s,x,y,w,h,c)=>{
    g.save();g.fillStyle=c;g.font='900 96px "Microsoft YaHei UI","Microsoft YaHei",Arial,sans-serif';
    g.textAlign='center';g.textBaseline='middle';g.translate(x,y);g.scale(w/Math.max(1,g.measureText(s).width),h/96);g.fillText(s,0,0);g.restore()
 };
 const stamp=(x,y,w,h,pattern,c)=>{
    pattern.forEach((line,j)=>{for(let i=0;i<line.length;i++)if(line[i]!==' ')box(x+i*w,y+j*h,w+.12,h+.12,c)})
 };
 const sky=(t,b,y=0,h=512)=>{
    const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,t);q.addColorStop(1,b);return q
 };
 // Four tiers of pixel cans and glass bottles. The loading flap and payment column are 3D.
 if(id===188){
    box(0,0,512,512,ink);box(7,7,498,498,'#ebfbfc');
    const drinks=['#de3246','#168571','#f2b531','#2a85c5','#f37834','#80489a','#aad441'];
    for(let j=0;j<4;j++){
       const top=13+j*122;box(15,top,482,115,sky('#709093','#dcffed',top,109));box(15,top,482,5,'#466176');
       for(let k=0;k<6;k++){
          const x=33+78*k,y=top+96,c=drinks[(k+2*j+(j===2?2:0))%7],can=(j+k)%4<2;
          box(x-4,y-7,55,9,'#263945');box(x+7,y-(can?68:88),34,7,can?white:'#277881');
          if(!can)box(x+11,y-81,26,17,'#c4f0e7');
          box(x+4,y-(can?69:73),40,16,c);box(x,y-63,48,62,c);
          box(x,y-51,48,4,'#ffffff97');box(x+6,y-60,4,51,'#ffffff72');
          if(k%2===0){box(x+17,y-43,18,23,white);box(x+13,y-39,26,15,white);box(x+20,y-35,12,6,c)}
          else for(let k=0;k<5;k++)box(x+7*k+5,y-25-5*k,9,8,white);
          box(x+39,y-58,6,54,'#1516204c');box(x+4,y-6,40,5,can?'#ccd7cb':'#112e3666');
          box(x+6,top+103,36,9,(j+k)%5===1?yellow:mint)
       }
       box(15,top+96,482,4,'#f9ffff');box(15,top+115,482,5,dk);
    }
    for(let x of [25,298]){g.save();g.translate(x,-64);g.rotate(.23);box(0,0,44,648,'#ffffff22');box(53,0,7,648,'#ffffff3d');g.restore()}
    return
 }
 if(id===189){
    box(0,0,512,512,'#164736');box(6,13,500,486,yellow);box(10,24,492,463,'#155446');
    stamp(26,84,9,22,['  X  X   X   ','   X  X   X  ','  X  X   X   ','             ','XXXXXXXXXX   ','XXXXXXXXXXXXX','XXXXXXXXXX  X','XXXXXXXXXXXXX',' XXXXXXXX    ','  XXXXXX     ','             ','XXXXXXXXXXXX '],white);
    box(23,368,111,12,yellow);
    text('锦江咖啡',316,163,305,164,white);
    text('R I V E R   •   B R E W',316,296,291,55,yellow);
    box(151,343,329,5,'#75a579');
    text('冷萃    拿铁    橘子美式',315,408,312,78,'#f9e7bb');
    return
 }
 if(id===190){
    box(0,0,512,512,dk);box(0,0,512,46,ink);box(0,480,512,32,'#158a91');
    for(let i=0;i<3;i++)box(16+i*21,15,14,16,['#f07562',yellow,mint][i]);
    text('CITY    /    PREVIEW',222,25,200,24,'#c2e1e7');
    box(13,59,351,275,sky('#55b6f1','#ffe9b2',59,275));
    box(43,93,48,52,yellow);box(35,99,64,40,yellow);
    for(let k=0;k<3;k++){box(121+69*k,103+(k%2)*28,36,10,white);box(129+69*k,94+(k%2)*28,16,9,white)}
    for(let j=0;j<12;j++){
       const x=14+j*29,y=161+(j*37)%61;box(x,y,27,278-y,j%3?'#5482a2':'#776fa3');
       box(x+2,y,4,277-y,'#98d6d6');
       for(let k=0;k<4;k++)if(y+k*18<254)box(x+10,y+11+k*18,10,6,(k+j)%3?'#c4ecfa':yellow);
    }
    box(13,256,351,78,'#13827c');box(13,259,351,5,'#9ed94d');
    for(let j=0;j<7;j++)box(30+41*j,270+j%3*16,17+j*3,5,mint);
    box(44,284,72,7,'#f2fdff');box(50,291,55,7,white);box(69,270,18,15,'#ff7a4b');
    box(88,254,4,31,white);box(92,254,14,12,yellow);
    box(374,59,129,403,ink);
    for(let j=0;j<3;j++){
       box(383,69+59*j,29,46,[mint,'#fa9c63','#90a4ff'][j]);box(418,75+59*j,74,10,'#c3ddeb');box(418,96+59*j,52,9,'#4499b1');
    }
    box(383,258,111,14,'#a9fbe0');box(383,297,86,9,'#bba1f7');box(383,326,105,9,'#f69765');
    stamp(415,361,10,12,['X    ','XXX  ','XXXXX','XXX  ','X    '],mint);
    for(let j=0;j<5;j++){
      box(21+j%2*24,352+23*j,93,11,j%2?mint:'#ef9571');box(124+j%2*24,352+23*j,191-j*16,11,j%3?white:'#99e1f5')
    }
    return
 }
 if(id===191){
    box(0,0,512,512,ink);box(9,9,494,494,mint);box(16,16,480,480,sky('#1a4a61','#0a303e'));
    for(let i of [0,1]){
       const x=i?425:45;box(x,57,42,9,mint);box(x+(i?33:0),57,9,41,mint);
       box(x,415,42,9,mint);box(x+(i?33:0),382,9,41,mint)
    }
    box(126,88,260,133,'#58cfcb');box(126,98,260,109,white);box(126,122,260,20,dk);
    box(141,154,48,40,yellow);box(267,160,99,10,teal);box(310,180,56,8,teal);
    box(222,53,67,49,'#f2ad42');box(210,97,91,17,yellow);box(230,55,51,24,dk);
    text('打 卡',256,307,281,119,white);text('CHECK   IN',256,406,246,42,mint);
    box(223,453,66,7,yellow)
 }
}
