function parkRealSkin(id,g){
 // The district signs are sampled after the park facade series in this atlas.
 if(id===224&&typeof civicSigns!=='undefined'){
    civicSigns[527]=['马蹄莲人行桥','CALLA LILY BRIDGE','#114b53','#fff3cd'];
    civicSigns[528]=['竹岛公园　海湾云锦','ZHUDAO PARK    /    YUNJIN','#29544e','#e0f3ce'];
    civicSigns[529]=['天府大道','沿步道向西　约 180 m','#144b50','#f1fff6'];
    civicSigns[530]=['C1 城市展厅','前行 60 m　中轴右转','#183752','#ffefd0'];
    civicSigns[531]=['C11 共享单车','东侧广场　约 80 m','#183752','#ffefd0'];
    civicSigns[532]=['D4 西门','经 C11 过街　约 330 m','#144b50','#f1fff6'];
 }
 const ink='#122e40',white='#f9f5e8',aqua='#62eee0',gold='#ffd171',amber='#e3a347';
 const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const line=(v,c,w=1,close=false)=>{
   g.beginPath();for(let i=0;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);
   if(close){g.closePath();g.fillStyle=c;g.fill()}else{g.lineWidth=w;g.strokeStyle=c;g.stroke()}
 };
 const label=(str,x,y,w,h,c=white,weight=700)=>{
   g.save();g.translate(x,y);g.font=weight+' 72px "Microsoft YaHei UI","Microsoft YaHei",Arial,sans-serif';
   g.textAlign='center';g.textBaseline='middle';g.scale(w/max(1,g.measureText(str).width),h/72);
   g.fillStyle=c;g.fillText(str,0,0);g.restore()
 };
 // Retain the full pane colour. Only its alpha is a mask for office lights.
 const paneMask=(x,y,w,h)=>{
   g.save();g.globalCompositeOperation='destination-out';
   fill(x,y,w,h,'rgba(0,0,0,.36)');g.restore()
 };
 const fade=(y,h,c1,c2)=>{let r=g.createLinearGradient(0,y,0,y+h);r.addColorStop(0,c1);r.addColorStop(1,c2);return r};
 const tile=(nx,ny,clrs)=>{
  let w=512/nx,h=512/ny;
  fill(0,0,512,512,clrs[0]);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const x=w*i,y=h*j;
    fill(x+.9,y+1.1,w-1.8,h-2.2,clrs[1+(i*3+j*5+i*j)%(clrs.length-1)]);
    fill(x+1.3,y+1.2,w-2.5,1.31,'#ffffff33')
  }
 };
 const pane=(x,y,w,h,i,edge=false)=>{
    fill(x-5,y-5,w+10,h+10,'#26384b');
    fill(x-1,y+1,w,h,fade(y,h,i%5===0?'#b2c3d2':'#98afc0',i%4===0?'#415265':'#546b81'));
    fill(x+1,y+1,w-3,h*.062,'#becdd9');
    fill(x+1,y+h*.562,w-3,h*.366,'#24374855');
    fill(x+1,y+h*.525,w-2,h*.118,'#ffffff12');
    if(edge){
      line([x,y+h*.27,x+w,y+h*.03,x+w,y+h*.123,x,y+h*.402],'#ffffff24',1,true);
      fill(x-1,y+h*.61,w+2,6,'#233b53')
    }
 };
 g.save();
 if(id===224){
   tile(9,6,['#79716d','#b3a59d','#bab1a7','#bfb4aa','#b4a8a1','#b9aba0']);
   for(let i=0;i<3;i++){
     const x=(i+.5)*512/3;
     pane(x-39,-3,78,518,i,true);fill(x-46,0,5,512,'#574c48');
     fill(x+42,0,4,512,'#e3dcd5');fill(x-36,348,69,76,'#3e576f77');
     fill(x-38,427,75,4,'#343a40');
     paneMask(x-35,18,70,289);paneMask(x-35,326,70,92)
   }
 }else if(id===225||id===227){
   const c=id===225,w=512/(c?4:6),rows=c?1:2,h=512/rows;
   tile(c?12:18,c?6:10,['#7c8588','#b2bec4','#a1afb8','#b4bdbf','#a9b3b8','#adb8bd']);
   for(let j=0;j<rows;j++)for(let i=0;i<(c?4:6);i++){
      let x=(i+.5)*w,y=j*h+h*.167,ww=c?69:40;
      pane(x-ww*.5,y,ww,h*.688,i+j*5,c);
      fill(x-ww*.5-6,y+h*.687,ww+10,6,'#e0e7e4');
      paneMask(x-ww*.5+2.4,y+h*.08,ww-4.8,h*.508)
   }
 }else if(id===226){
   fill(0,0,512,512,'#87574f');
   for(let i=0;i<2;i++){
     const y=256*i;
     fill(0,y+13,512,205,fade(y,213,'#7c9aab','#30475b'));
     for(let j=0;j<8;j++){
       const x=j*64;
       if(j%3===2)fill(x+2,y+32,61,146,'#8596a944');
       fill(x,y+20,4,187,'#203642')
     }
     fill(0,y+138,512,9,'#314558');fill(0,y+193,512,33,'#773b3c');
     fill(0,y+222,512,34,'#f8f7e9');fill(0,y+6,512,15,'#273b46');
     for(let j=0;j<8;j++)paneMask(64*j+6,y+23,56,113)
   }
 }else if(id===228){
   fill(0,0,512,512,'#17272c');
   label('TIANFU',104,141,171,287,'#e8efee',500);
   label('SOFTWAREPARK',180,369,331,273,'#e5efee',500);
   label('天府软件园',427,397,144,185,'#e3eeee',500);
   fill(355,293,149,8,'#76adde')
 }else if(id===229||id===230){
   // Six adjacent, approximately square facade panels. Stack three samples
   // vertically per atlas slot for legible lettering at first-person scale.
   for(let row=0;row<3;row++){
     const panel=3*(id-229)+row;
     const top=512*(.0065+.987*(2-row)/3);
     g.save();g.beginPath();g.rect(0,top-.27,512,512*.987/3+.54);g.clip();
     g.translate(512*(.0065-.987*panel),top);g.scale(.987,.329);
     fill(-9,-5,3090,523,'#d4d7d4');fill(-9,367,3090,149,'#afbac0');
     label('国家软件产业基地（成都）',1536,194,2872,209,'#232f39',600);
     label('National Software Industry Base (Chengdu)',1536,433,2934,107,'#253642',500);
     g.restore()
   }
 }else if(id===236){
   // Narrow paired ribbons set into grey ashlar. The two floors share one
   // vertical reveal; only the aluminium vents make a strong white stripe.
   tile(10,14,['#717379','#95969c','#95969c','#929498','#999b9f','#98999d']);
   for(let i=0;i<3;i++){
     const X=(i+.5)*512/3;
     fill(X-43,32,86,451,'#777c83');fill(X-35,33,78,445,'#d6d7d4');
     fill(X-35,35,72,445,'#34404b');fill(X-32,40,67,431,'#152936');
     for(let j=0;j<2;j++){
       const y=40+222*j;
       fill(X-28,y,59,193,fade(y,193,i===1?'#91a6b9':'#728c9f','#354c64'));
       fill(X-28,y+128,59,66,'#475368');fill(X-29,y+128,61,5,'#182331');
       fill(X-28,y+142,59,4,'#a8b2b8');fill(X-28,y+195,59,8,'#1c2932');
       fill(X-28,y+193,59,3,'#8499a4');fill(X-29,y,4,193,'#9eafbf');
       fill(X-29,y,63,5,'#233341');fill(X+28,y+4,4,193,'#202d39');
       line([X-25,y+71,X+28,y+36,X+28,y+83,X-25,y+119],'#eefbff1b',1,true);
       paneMask(X-24,y+6,50,120);paneMask(X-22,y+148,48,39)
     }
     fill(X-38,27,81,7,'#f5f4ec');fill(X-35,469,72,9,'#e3e5e1');
     fill(X-33,479,77,4,'#555963')
   }
   fill(0,0,512,6,'#8a8b90');fill(0,505,512,7,'#7d8086')
 }else if(id===231){
   fill(0,0,512,512,'#163345');
   fill(0,0,128,512,'#e2a335');
   label('D',62,218,82,351);
   label('园 区',64,428,74,82);
   label('天府软件园',321,205,312,181);
   label('TIANFU SOFTWARE PARK',321,372,319,79,'#bed8da',500)
 }else if(id===232){
   fill(0,0,512,512,'#075587');fill(0,420,512,92,'#50bbc2');
   line([84,277,231,83,286,83,428,272],white,34);
   line([85,280,152,292,258,157,368,292,424,272],white,19);
   line([244,180,244,311,194,360,320,360,272,311,272,180],white,1,true);
   label('成都地铁',256,460,364,67)
 }else if(id===233){
   fill(0,0,512,512,'#f2efdf');fill(0,0,512,101,'#185481');
   label('天府软件园',241,39,365,46);label('TIANFU SOFTWARE PARK',244,78,352,19,'#bfe9f1');
   for(let i=0;i<4;i++){
     const y=108+i*99;
     fill(7,y,101,89,['#3b8a60','#4262ab','#25748b','#976021'][i]);
     label(['G','↑','↓','M'][i],59,y+43,46,42);
     label(['园区环行','天府三街','天府五街','地铁换乘'][i],213,y+21,159,23,ink,600);
     fill(127,y+58,353,4,'#537288');
     for(let j=0;j<8;j++)fill(127+49*j,y+54,j===2?15:11,12,j===2?'#d34d39':'#3b6271')
   }
 }else if(id===234||id===235){
   const cup=id===234,c=cup?'#184739':'#176ba2';
   fill(0,0,512,512,c);fill(0,0,512,24,cup?'#d8c18d':'#06b692');
   fill(0,482,512,30,cup?'#db9f5d':'#dfb641');
   if(cup){
     fill(42,180,59,140,white);fill(50,321,43,21,white);
     line([102,201,118,201,118,269,102,269],white,8);
     line([54,157,49,127,58,86,54,64],white,5);
     line([81,164,77,116,85,92],white,5)
   }else label('24H',80,241,103,146);
   label(cup?'锦江咖啡':'园区便利店',309,200,333,168);
   label(cup?'JINJIANG COFFEE':'PARK MINI MART',309,366,318,76,cup?'#efd4a7':'#92f9dd',600)
 }else if(id===237){
   // One north-up plan, many placements. The marker belongs to the sign,
   // so the sign on the other side of the street can never claim this entrance.
   fill(0,0,512,512,'#f3f2e6');
   fill(0,0,512,106,ink);
   fill(0,105,512,7,'#4ed2c4');
   label('D 区导览',187,42,305,47);
   line([51,69,64,81,51,93,38,81],'#ff6340',1,true);
   label('您在此处',177,81,176,26,aqua);
   label('N',438,31,37,27,white,800);
   line([438,47,471,89,438,79,406,89],white,1,true);
   line([438,47,438,79,406,89],aqua,1,true);
   fill(229,112,47,400,'#a5b6b4');
   for(let i=0;i<12;i++)fill(249,124+33*i,7,17,'#f5f4de');
   for(let i=0;i<3;i++){
      const y=194+i*121;
      fill(16,y-52,186,105,'#bbdaac');
      fill(273,y-16,228,15,'#d7e0ce');
      fill(36,y-47,158,94,'#a96c34');
      fill(84,y-23,119,46,'#f3f2e6');
      label('D'+(i+2),139,y,89,40,ink,900);
      const b=y-19;
      line([298,b+2,422,b-53,484,b-7,361,b+49],'#147878',1,true);
      label('D'+(i+5),393,b+1,86,37,white,800)
   }
 }else if(id===238){
   fill(0,0,512,512,'#846c56');
   for(let j=0;j<3;j++)for(let i=0;i<8;i++){
     const x=i*64,y=j*171;fill(x+3,y+2,58,158,(i+j)%2?'#a18563':'#957d63');
     fill(x+6,y+8,52,143,(i+j)%3===1?'#f0b759':'#b89171')
   }
   fill(0,165,512,185,'#122f40');
   label('新经济场景馆',254,228,418,79);label('C1  /  NEW ECONOMY HALL',253,304,438,44,'#9ed9e4')
 }else if(id===239){
   // Two independent fire-coloured glass ginkgo fans. No logos or photos.
   tile(10,24,['#696e75','#979fa1','#969da2','#879197','#92999b','#959c9e']);
   const reds=['#c53323','#f07619','#e54715','#ffae21','#a92a1f','#fcbc33','#ee5c10','#8a231d','#f1631e','#ff8c17'];
   for(let row=0;row<2;row++){
     let y=10+row*256;
     fill(32,y-4,448,236,'#d8d8d3');fill(35,y-1,442,231,'#4c4544');
     fill(39,y,433,207,'#d4441b');
     g.save();g.beginPath();g.rect(39,y,434,207);g.clip();
     let X=row?179:338,Y=y+238;
     const P=(i,j)=>{
        const t=-.82+i*.0732,r=35+j*42+(j>1&&j<8?((i*13+j*17)%19)-6:0);
        return [X+(row?1:-1)*Math.sin(t)*r*2.68,Y-Math.cos(t)*r]
     };
     for(let i=0;i<24;i++)for(let j=0;j<8;j++){
        let a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1);
        let key=(3*i+7*j+5*row+i*j)%10;
        const pane=(u,v,w,idx)=>{
          const face=[...u,...v,...w,...u];
          line(face,reds[idx],1,true);line(face,'#4d221bc9',.821)
        };
        pane(a,b,c,key);pane(a,c,d,(key+(i+j)%3+1)%10)
     }
     for(let i=0;i<7;i++)fill(40+71.5*i,y,3.4,207,'#643021');
     fill(39,y+115,433,2.1,'#613528');g.restore();
     for(let j=0;j<6;j++)fill(38,y+207+3.57*j,436,1.54,'#9dabad')
   }
 }
 g.restore()
}
