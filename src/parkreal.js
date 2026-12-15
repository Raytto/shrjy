// PARK REAL START
// Meter-scale Tianfu Software Park. Geometry and all interior layouts are original.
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
     fill(x-38,427,75,4,'#343a40')
   }
 }else if(id===225||id===227){
   const c=id===225,w=512/(c?4:6),rows=c?1:2,h=512/rows;
   tile(c?12:18,c?6:10,['#7c8588','#b2bec4','#a1afb8','#b4bdbf','#a9b3b8','#adb8bd']);
   for(let j=0;j<rows;j++)for(let i=0;i<(c?4:6);i++){
      let x=(i+.5)*w,y=j*h+h*.167,ww=c?69:40;
      pane(x-ww*.5,y,ww,h*.688,i+j*5,c);
      fill(x-ww*.5-6,y+h*.687,ww+10,6,'#e0e7e4');
      if(!c)paneMask(x-ww*.5+2.4,y+h*.08,ww-4.8,h*.508)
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
// D4, west side of the access road. The survey offsets run out from the
// road centre so the paint, car bodies and signposts share one transform.
// Striping and vehicle centres use the same map 27 coordinates.
const d4Apron={axis:1405,gtYaw:.238,left:1409.82,right:1417.12,start:682.45,step:5.16,slope:.756,count:5};
const parkEstate=(()=>{
 const dark=0x1b3447,matte=0x374a57,metal=0x8998a3,alum=0xbfc4c4,ivory=0xe6e6df,cream=0xd5cebf;
 const gold=0xe4ae42,orange=0xc66e3b,amber=0xffda83,lit=0xfff0d6,ice=0xb9f2ff,wood=0x9f714d;
 const mint=0x279382,grass=0x639045,water=0x477490,porch=0x8b7e76,stone=0xb0a39a,glass=0x7498ae;
 const low=[],high=[],wings=[],seats=[],doors=[],extras=[],spinners=[],sliders=[],panes=[];
 const courtProps={};
 let film=null,warmFilm=null;
 const Dcol=[0x13a5ab,0xdb8946,0x68a064],Hcol=[0x009fb0,0xf2a340,0x43ae84];
 function local(b,x,z,a=0){
    const A=(b?.rot||0)+a,co=cos(A),si=sin(A);
    const [X,Z]=b?worldPair(b,x,z):[x,z];
    const uv=(u=0,v=0)=>[X+co*u+si*v,Z+co*v-si*u];
    const piece0=(l,type,u,y,v,w,h,d,c,t=4,r=0,U=1,V=1)=>{
      const [xx,zz]=uv(u,v);
      // Store a stable 9-bit phase in the low bits of ambient occlusion. This
      // makes every bay independent, including its fragments after a wall hit.
      const phase=t===226||t===227||t>=236&&t<237?1+((floor(xx*19.317)+floor(zz*13.126)+l*137)&511):0;
      const o=piece(b,type,xx,y,zz,w,h,d,c,t,l,A+r,U,V,1-phase/32768);
      if(b&&l<b.levels&&hitTypes[type]){b.counts[l]+=hitTypes[type];b.left[l]=b.counts[l]}
      if(t===224||t===225||t===227)o.color=t===224?stone:0xa0afb6;
      if(t===226)o.color=0x8d635c;
      return o
    };
    const box=(o,u,y,v,w,h,d,c,t=4,r=0,rx=0,rz=0,U=1,V=1)=>{
      const [xx,zz]=uv(u,v);return form(o,xx,y,zz,w,h,d,c,t,A+r,rx,rz,U,V)
    };
    const pow=(o,u,y,v,w,h,d,c,t=4,r=0,rx=0,rz=0)=>{
      const [xx,zz]=uv(u,v);return form(o,xx,y,zz,w,h,d,c,t,A+r,rx,rz,1,1,1,pillars)
    };
    const stop=(o,kind,title,y,v=.1,reach=1.84,st=1.106,u=0,info={})=>{
      const [x,z]=uv(u,v),[px,pz]=uv(u,v+st);
      const p={title,kind,x,y,z,a:A,px,pz,reach,o,b,...info};parkStops.push(p);return p
    };
    const clear=(l,type,u,y,v,w,h,d,range=72)=>{
      const [x,z]=uv(u,v);
      const o=anchor(b,type,x,y,z,abs(co)*w+abs(si)*d,h,abs(co)*d+abs(si)*w,glass,l);
      if(b&&l<b.levels&&hitTypes[type]){b.counts[l]+=hitTypes[type];b.left[l]=b.counts[l]}
      panes.push({o,x,z,y,a:A,w,h,range});return o
    };
    return {b,A,X,Z,uv,p:piece0,f:box,round:pow,stop,clear}
 }
 function face(b,j,r,offX=0,offZ=0){
   const a=j*HPI;
   return local(b,offX+sin(a)*r,offZ+cos(a)*r,a)
 }
 const glyph={
   A:'01110/10001/10001/11111/10001/10001/10001',
   B:'11110/10001/10001/11110/10001/10001/11110',
   C:'01111/10000/10000/10000/10000/10000/01111',
   D:'11110/10001/10001/10001/10001/10001/11110',
   R:'11110/10001/10001/11110/10100/10010/10001',
   F:'11111/10000/10000/11110/10000/10000/10000',
   0:'01110/10001/10011/10101/11001/10001/01110',
   1:'00100/01100/10100/00100/00100/00100/11111',
   2:'01110/10001/00001/01110/10000/10000/11111',
   3:'11110/00001/00001/01110/00001/00001/11110',
   4:'00010/00110/01010/10010/11111/00010/00010',
   5:'11111/10000/10000/11110/00001/00001/11110',
   6:'01110/10000/10000/11110/10001/10001/01110',
   7:'11111/00001/00010/00100/00100/01000/01000',
   8:'01110/10001/10001/01110/10001/10001/01110',
   9:'01110/10001/10001/01111/00001/00001/01110'
 };
 function letters(a,o,x,y,z,s,txt,c=ivory,id=4,sub=false){
    let text=String(txt),w=text.length,all=(sub?1+.735*(w-1):w)*s*6,u=x-all*.5;
    for(let k=0;k<w;k++){
      const f=s*(sub&&k>0?.735:1),line=glyph[text[k]]?.split('/');
      if(!line)continue;
      if(text[k]==='D'){
        const rod=(a1,a2,l,h,r=0)=>a.f(o,u+a1*f,y+a2*f,z,l*f,h*f,max(.026,f*.543),c,id,0,0,r);
        rod(.912,3.5,.825,7);rod(2.371,.396,3.683,.792);rod(2.371,6.61,3.683,.792);
        rod(4.441,1.238,2.39,.879,.805);rod(4.441,5.756,2.39,.879,-.805);rod(5.017,3.496,.823,3.347);u+=f*6;continue
      }
      for(let j=0;j<7;j++)for(let i=0;i<5;){
        if(line[j][i]!=='1'){i++;continue}
        let right=i+1;while(right<5&&line[j][right]==='1')right++;
        a.f(o,u+(i+right+1)*.5*f,y+(6.5-j)*f,z,f*(right-i)+.003,f+.003,max(.026,f*.69),c,id);i=right
      }
      u+=f*6
    }
 }
 function metro(x,z,a,k=124,name='',ext='C2'){
   const b=site(name||(k===95?'世纪城':k===124?'天府三街':k===125?'天府五街':'成都地铁')+'站',x,z,6.4,12.6,3.92,1,a,'station');
   const d=local(b,0,0),{p,f}=d;
   for(let s of [-1,1])for(let i=0;i<4;i++){
      const z=-4.65+3.1*i;
      const pane=p(0,'wall',s*3.032,1.853,z,.137,3.65,3.088,0x80a4b3,6);
      f(pane,s*3.023,.275,z,.269,.538,3.127,metal,48);
      f(pane,s*3.111,1.371,z,.14,.149,3.121,ivory,4);
      if(i===0||i===3)p(0,'core',s*3.06,1.835,z+(i===0?-1.474:1.474),.233,3.66,.305,alum,5);
      else f(pane,s*3.029,1.829,z-1.473,.195,3.656,.172,alum,5)
   }
   for(let i=0;i<4;i++){
      let z=-4.65+i*3.1;
      const cap=p(1,'floor',0,3.695,z,6.58,.423,3.148,0xa7b5ba,5);
      f(cap,0,3.438,z,5.837,.105,3.14,cream,49);
      for(let s of [-1,1]){
       f(cap,2.37*s,3.363,z,.133,.074,3.113,lit,7);
       f(cap,3.33*s,3.564,z,.142,.22,3.119,0x207b96)
      }
      p(0,'floor',0,.007,z,6.186,.106,3.151,0xa2a8a7,48)
   }
   const back=p(0,'wall',0,1.707,-6.111,6.084,3.411,.212,dark,5);
   f(back,0,1.748,-5.979,5.241,2.168,.082,0xffffff,233);
   for(let j of [-1,0,1]){
      const o=p(0,'trim',j*2.423,.581,-.224,.16,1.072,8.109,glass,6);
      f(o,j*2.423,1.126,-.224,.181,.116,8.234,metal,5);
      f(o,j*2.423,.153,-.224,.204,.174,8.231,dark,4)
   }
   for(let s of [-1,1])for(let i=0;i<11;i++)f(back,s*1.212,.105,-4.1+i*.668,2.074,.085,.585,0x525b63,5);
   const crown=p(0,'trim',0,3.274,6.207,6.561,1.017,.372,0x115471);
   f(crown,-2.754,3.279,6.418,.884,.914,.055,0xffffff,232);
   f(crown,-.295,3.276,6.418,3.949,.917,.061,0xffffff,k);
   f(crown,2.522,3.262,6.431,1.421,.914,.082,dark);
   letters(d,crown,2.522,2.905,6.517,.102,ext,amber,7);
   const guide=p(0,'trim',-3.081,1.922,6.812,.181,3.84,.185,metal,5);
   f(guide,-3.073,3.982,6.815,1.062,1.215,.341,dark);
   f(guide,-3.073,3.995,6.999,.978,1.106,.061,0xffffff,232);
   f(guide,-3.074,2.788,6.814,.948,.747,.268,0x126b7d);
   letters(d,guide,-3.064,2.527,6.991,.071,ext,ivory,7);
   return b
 }
 // Monoline letters, raised above the masonry at Tianfu Third Street.
 // The space between the strokes stays open to the actual street behind it.
 function parkType(d,o,x,y,v){
   const script={
     T:'0646 2620',I:'2620',
     A:'002640 1232',N:'00064046',
     F:'000646 0333',U:'060110304146',
     S:'46160504133342413000',
     O:'103041453616050110',
     W:'0610233046',R:'00063645443303 2340',
     E:'46060040 0333',P:'00063645443303',K:'0600 460340'
   };
   const draw=(x0,y0,x1,y1,z,t,c)=>{
      const dx=x1-x0,dy=y1-y0;
      d.f(o,(x0+x1)*.5,(y0+y1)*.5,z,hypot(dx,dy)+.028,t,.118,c,7,0,0,atan2(dy,dx))
   };
   for(let p of [.287,1.711,3.483,4.932]){
      const h=p>4?1.374:2.172;
      d.f(o,x+p,y+h*.5-.072,v-.197,.045,h+.165,.085,0x5b676b,5)
   }
   const rim=[[-.13,.16],[-.073,1.673],[1.248,2.418],[4.053,2.474],[6.088,1.931],[6.284,1.484],[5.488,.517],[2.181,-.062],[-.13,.16]];
   for(let j=1;j<rim.length;j++){
     const [u,h]=rim[j-1],[p,q]=rim[j];draw(x+u,y+h,x+p,y+q,v-.115,.033,0x9c302b)
   }
   for(let [row,word] of ['TIANFU','SOFTWARE','PARK'].entries()){
      let X=x;
      for(let glyph of word){
         for(let path of script[glyph].split(' ')){
            const pt=i=>[X+Number(path[i])*.152,y+(2-row)*.795+Number(path[i+1])*.102];
            for(let j=2;j<path.length;j+=2)draw(...pt(j-2),...pt(j),v,.059,0xc3cbd0)
         }
         X+=glyph==='I'?.503:.793
      }
   }
 }
 function front(){
   const station=metro(...gp(35,1029,613),PI,124,'天府三街站','C2');
   const path=local(station,0,0);
   for(let j=0;j<3;j++){
     const z=8.428+j*4.288;
     const slab=path.p(0,'floor',0,-.019,z,5.969,.112,4.286,0xb8b4a9,48);
     path.f(slab,0,.046,z,.396,.038,4.227,0xdeb259)
   }
   const pt=gp(35,1011,602),angle=-2.341;
   const b=site('天府软件园 · 国家软件产业基地',...pt,20.4,2.28,3.516,1,angle,'landmark');
   const w=local(b,0,0),{p,f}=w;
   for(let j=0;j<8;j++){
     let x=(j-3.5)*2.47;
     const o=p(0,'wall',x,1.17,0,2.468,2.337,1.413,0xd5d9d4,48);
     f(o,x,.424,.156,2.464,.843,1.652,0xa4adb0,48);
     f(o,x,1.976,-.139,2.462,.972,1.619,ivory,48);
     if(j===1)parkType(w,o,-9.208,2.469,.054)
     if(j>=2){
       const tile=j-2,skin=229+floor(tile/3)+tile%3/8192,u=3.281+(tile-2.5)*12.91/6;
       f(o,u,1.267,1.006,12.91/6+.002,2.23,.041,0xffffff,skin,0,0,0,1,1/3);
       f(o,u,2.418,.637,12.91/6+.013,.132,.709,ivory)
     }
     if(j===0||j===7)for(let i=0;i<5;i++){
       const s=j===0?-1:1;
       f(o,s*(9.922+i*.152),1.09-i*.196,0,.382,2.15-i*.388,1.406,ivory,48)
     }
     if(j%2===1){
       const a=p(0,'trim',x,.169,3.183,.479,.306,.344,matte);
       f(a,x,.321,3.139,.391,.109,.243,lit,7,0,.311)
     }
   }
   grove(1019.336,628.684,.873,0,35);
   grove(1036.279,600.177,.942,1,35);
   beds(1024.442,596.521,3.331,1.317,0xd97845,angle,35);
   beds(1003.217,617.117,4.116,1.334,0xdb8852,angle,35);
   return b
 }

 // Every plate is split into small, independently removable cells. The stair void is
 // an actual gap in the plates, shared by rendering, movement, ray and collapse.
 function plates(b,l,x0,z0,x1,z1,bay=10,y=l*b.step,finish=0xaaa69b,at=null){
   const iw=max(1,ceil((x1-x0)/bay)),iz=max(1,ceil((z1-z0)/bay));
   const w=(x1-x0)/iw,d=(z1-z0)/iz,ground=l===0,h=ground?.104:.236;
   let owner=null;
   for(let k=0;k<iw;k++)for(let j=0;j<iz;j++){
      const x=x0+w*(k+.5),z=z0+d*(j+.5);
      const t=blockAt(b,l,'floor',x,y-h*.5+(ground?.038:0),z,w+.007,h,d+.007,finish,48,0,max(1,w*.322),max(1,d*.322));
      if(at&&abs(x-at[0])<=w*.5+.003&&abs(z-at[1])<=d*.5+.003)owner=t;
      if(b.name==='软件园 D4'&&l<=2)D4Office.finish(b,t,l,x,z,w,d,y);
      else if(!ground&&w>=3&&d>=3&&b.levels<=17&&(b.levels<7||j===0||k%2===0)){
        band(b,t,x,y-h-.031,z,min(w*.514,3.71),.065,.173,(l+k+j)%4?lit:ice,7)
      }
   }
   return owner
 }
 function flatNumber(d,o,text,u,y,v,h,ink=lit){
   const lamps=['1111110','0110000','1101101','1111001','0110011','1011011','1011111','1110000','1111111','1111011'];
   const strips=[[0,3,4,.75],[2,1.5,.75,3],[2,-1.5,.75,3],[0,-3,4,.75],[-2,-1.5,.75,3],[-2,1.5,.75,3],[0,0,4,.75]];
   const s=h/7.1,len=text.length;
   for(let j=0;j<len;j++){
     const x=u+(j-(len-1)*.5)*6.6*s,c=text[j];
     let row=c==='F'?'1000111':c==='R'?'1100111':lamps[c];
     for(let k=0;k<7;k++)if(row[k]==='1'){
       const [a,b,w,z]=strips[k];d.f(o,x+a*s,y+b*s,v,w*s,z*s,.033,ink,7)
     }
     if(c==='R')d.f(o,x+s,y-1.72*s,v,.91*s,3.82*s,.034,ink,7,0,0,.543)
   }
 }
 function lift(b,l,x,z,a,deck,label,h=b.step*l,roof=false,shaft=0){
   const d=local(b,x,z,a),{p,f,uv}=d,base=h+(l===0?.038:0);
   const panel=p(l,'wallInner',0,base+1.139,0,1.477,2.277,.182,matte,5);
   for(let s of [-1,1]){
     f(panel,s*.369,base+1.106,.129,.706,2.197,.074,s<0?0x879eab:0xa3b4b9,5);
     f(panel,s*.744,base+1.103,.154,.036,2.209,.053,s<0?amber:ice,7);
     f(panel,s*1.013,base+1.312,-.026,.521,2.622,.311,metal,5)
   }
   f(panel,0,base+2.424,-.011,1.58,.461,.34,dark);
   f(panel,0,base+2.425,.181,.996,.337,.048,0xffffff,201);
   f(panel,.493,base+1.256,.188,.176,.343,.059,dark);
   f(panel,.493,base+1.313,.229,.111,.059,.034,amber,7);
   f(panel,.493,base+1.211,.229,.111,.06,.034,ice,7);
   f(panel,-.268,base+1.564,.195,.866,.47,.074,dark);
   flatNumber(d,panel,roof?'RF':String(l+1)+'F',-.268,base+1.564,.251,.273);
   f(panel,0,base+.036,.149,1.636,.071,.379,metal,5);
   const [X,Z]=uv(0,.237),[px,pz]=uv(0,1.576);
   if(typeof parkLiftPoint==='function')parkLiftPoint(b,panel,{x:X,z:Z,y:base+1.42,px,pz,py:base,
      a:shaft?PI-d.A:roof?-1.36:-d.A-.638,level:l+1,deck,label,reach:2.22,shaft,
      title:shaft?b.name+(shaft===1?' · 北楼西梯':' · 南楼西梯'):b.name});
   doors.push({b,l,x:X,z:Z,px,pz,py:base});
   return panel
 }
 function canopy(d,l,u,y,w,depth,sign,light=amber){
   const {p,f}=d;
   const o=p(l,'trim',u,y,.82,w,.322,depth,matte);
   f(o,u,y+.164,.82,w+.141,.113,depth+.11,metal,5);
   f(o,u,y+.03,.91+depth*.5,w+.19,.267,.114,ivory,4);
   f(o,u,y-.18,.793+depth*.5,w,.071,.151,light,7);
   if(sign){
     f(o,u,y-.51,.84+depth*.5,min(3.414,w-.26),.764,.176,dark);
     f(o,u,y-.495,.954+depth*.5,min(3.291,w-.361),.664,.068,0xffffff,sign)
   }
   return o
 }
 function lobbyWall(d,l,y,h,width,door=null,w=4.818,id=0,awn=true){
   const {p,f}=d;
   function bays(left,right){
     let span=right-left;if(span<.092)return;
     const n=ceil(span/(abs(sin(d.A*2))>.75?3.2:5.08)),a=span/n;
     for(let i=0;i<n;i++){
       const u=left+a*(i+.5);
       const westD4=d.b===low[2]&&d.X<d.b.x-29.77;
       const publicRoom=westD4&&abs(u)<9.69||d.b.kind==='campusCourt'&&(d.A===HPI&&d.X>d.b.x||d.A===PI&&d.Z>d.b.z||d.b===low[2]&&d.Z<d.b.z-30);
       const tint=westD4?(i%2?0x537180:0x516c7a):d.b===low[2]?(i%2?0x334857:0x384e5b):(i%2?0x86abbe:0x7d9daf);
       const o=publicRoom?d.clear(l,'wall',u,y+h/2,0,a+.003,h-.031,.174,142):p(l,'wall',u,y+h/2,0,a+.003,h-.031,.174,tint,6);
       if(westD4){
          const base=abs(u)<6?.881:1.193;
          f(o,u,y+base*.5,.071,a+.006,base,.233,0x555460,48);
          f(o,u,y+base+.022,.115,a+.012,.072,.189,0x96989b,5);
          for(let k=0;k<4;k++)f(o,u+a*(k*.25-.5),y+(h+base)*.5,.084,.07,h-base,.137,dark,5);
          for(let level of [2.369,3.552,4.055])f(o,u,y+level,.083,a+.034,.081,.163,matte,5);
          if(i===1&&u<0){
             f(o,u+.542,y+2.93,.248,a*.238,1.149,.073,0x86a6bc,6,0,-.294);
             f(o,u+.542,y+2.418,.411,a*.243,.062,.093,alum,5)
          }
          continue
       }
       if(publicRoom){
         f(o,u,y+h-.156,.023,a+.057,.32,.245,0x445760,5);
         f(o,u,y+1.357,.052,a+.039,.063,.213,0xa6babb,5)
       }
       f(o,u,y+.284,.022,a+.069,.568,.263,matte,4);
       f(o,u-a*.5+.038,y+h*.5,.054,.106,h,.166,dark,5);
       f(o,u,y+h*.701,.045,a,.105,.211,metal,4);
       if(a>3.3)f(o,u,y+h*.5,.059,.071,h,.164,matte)
     }
   }
   if(door==null){bays(-width*.5,width*.5);return}
   const l0=door-w*.5,r0=door+w*.5;
   bays(-width*.5,l0);bays(r0,width*.5);
   if(d.b===low[2]&&width>65&&d.X<d.b.x-29.77)
     return p(0,'wall',door,3.739,0,w+.012,.343,.236,0x292b2d,5);
   const ht=min(h-.714,3.09);
   let o=p(l,'wall',door,y+(ht+h)*.5,0,w+.012,h-ht,.236,dark);
   for(let s of [-1,1]){
      const k=door+w*.499*s;
      f(o,k,y+ht*.5,.07,.169,ht,.284,metal,5);
      f(o,k+s*.107,y+ht*.5,.205,.034,ht,.03,lit,7);
      f(o,k+s*.379,y+1.435,.155,.53,2.871,.119,0x7eb5bf,6)
   }
   f(o,door,y+ht+.064,.048,w+.132,.146,.557,alum,5);
   f(o,door,y+ht+.014,.244,w-.212,.074,.134,lit,7);
   if(awn)canopy(d,l,door,y+h-.392,w+1.16,2.091,id);
   else if(id)f(o,door,y+ht+.382,.156,min(w-.616,2.91),.646,.092,0xffffff,id);
   return o
 }
 function outside(d,l,u,y,w,H,t=224,open=false,stoneColor=stone){
    const {p,f}=d;
    if(!open){
      const wall=p(l,'wall',u,y+H*.5,0,w+.009,H-.024,.32,0xffffff,t);
      if(t===224){
        f(wall,u,y+((l&1)?.297:H-.323),.164,w+.011,.631,.064,stoneColor,48);
        if(l%2===1){
          const s=w*.333;
          f(wall,u+s,y+1.428,.364,min(w*.134,1.24),1.134,.116,0x7d99a9,6,0,-.316);
          f(wall,u+s,y+.893,.532,min(w*.134,1.24)+.037,.082,.098,0x233541)
        }
      }
      return wall
    }
    const c=t===224?stoneColor:0xa9b3ba,foot=.851,top=H-.637;
    let sill=p(l,'wall',u,y+foot*.5,0,w+.009,foot,.344,c,48);
    const cap=p(l,'lintel',u,y+(top+H)*.5,0,w+.01,H-top,.363,c,48);
    f(sill,u,y+foot+.012,-.111,w+.022,.066,.496,0xac9b86,4);
    f(cap,u,y+top,.066,w+.047,.098,.392,matte);
    const count=t===224?3:4;
    for(let i=0;i<=count;i++){
      const x=u+w*(i/count-.5),edge=i===0||i===count;
      const a=t===224?w/count*.439:w/count*.201;
      f(cap,x,y+(top+foot)*.5,0,edge?a*.503:a,top-foot+.097,.316,c,48)
    }
    f(cap,u,y+top-.521,.057,w,.086,.229,dark);
    f(cap,u,y+top-.233,.069,w-.018,.42,.059,0x91b1bd,6);
    return sill
 }
 function airPlant(b,l,x,z,y,scale=1){
   let plant=blockAt(b,l,'trim',x,y+.537*scale,z,2.778*scale,1.065*scale,1.998*scale,0x98a7ab,49);
   band(b,plant,x,y+1.058*scale,z,2.829*scale,.1,2.051*scale,0xcdcfc9,4);
   for(let i of [-1,1])band(b,plant,x+i*.669*scale,y+1.129*scale,z,1.122*scale,.085,1.121*scale,0x3c4b4e,58,0,0,0,1,1,pillars);
   return plant
 }
 // In this stair the southern flight comes up to the landing from the east.
 // The local horizontal axis on its back wall runs to the viewer's right.
 function stairPanel(b,no,l,back,y,z){
    const wall=local(b,19.282,z,HPI),s=.775;
    const f=(o,x,h,v,w,H,depth,...a)=>wall.f(o,x*s,y+1.827+(h-y-1.573)*s,v,w*s,H*s,depth,...a);
    const d={f};
    f(back,0,y+1.573,.022,4.608,1.149,.063,dark);
    f(back,0,y+2.469,.023,1.151,.663,.064,dark);
    letters(d,back,0,y+2.279,.084,.058,'D'+no,lit,7,true);
    f(back,0,y+2.88,.037,4.615,.076,.139,lit,7);
    const stem=(x1,y1,x2,y2,w,c)=>{
       f(back,(x1+x2)*.5,y+(y1+y2)*.5,.084,hypot(x1-x2,y1-y2)+.021,w,.027,c,7,0,0,atan2(y2-y1,x2-x1))
    };
    for(let dir of [1,-1]){
       const up=dir>0,c=up?0x75f4ce:0xffc765,tab=-dir*1.155,u=-dir*.604;
       f(back,tab,y+1.577,.052,2.217,1.048,.018,up?0x124847:0x6a432a);
       f(back,tab,y+1.114,.069,2.193,.058,.024,c,7);
       flatNumber(d,back,(l+(up?2:1))+'F',-dir*1.455,y+1.635,.088,.498);
       // The first arrow gives elevation, the second traces the turn in plan.
       const tail=-dir*2.018,tip=1.631+.251*dir;
       stem(tail,1.631-.238*dir,tail,tip,.068,c);
       for(let k of [-1,1])stem(tail+.142*k,tip-dir*.166,tail,tip,.067,c);
       for(let k of [-1,1]){
          const arm=u+k*.289;
          stem(arm,1.394,arm,1.763,.094,c);
          stem(arm,1.759,arm-k*.133,1.889,.094,c)
       }
       stem(u-.157,1.889,u+.157,1.889,.095,c);
       for(let k of [-1,1])stem(u+dir*.289+k*.187,1.589,u+dir*.289,1.382,.097,c)
    }
 }
 function stairwell(b,no){
    const H=b.step,turn=H*.5,lo=21.619,hi=25.81,south=-21.681,north=-24.079,z=-22.88;
    const hue=Dcol[no-2];
    b.stairStops=[];
    function flight(l,y,Z,west){
      const k=west?-1:1,base=west?hi:lo,count=10,d=(hi-lo)/count,r=turn/count;
      for(let j=0;j<count;j++){
        const x=base+k*d*(j+.5),t=y+(j+1)*r;
        const o=blockAt(b,l,'step',x,t-.106,Z,d+.008,.212,2.376,0xc6baaa,48);
        b.stairStops[l].steps.push(o);
        band(b,o,x-k*(d*.5-.047),t+.009,Z,.087,.019,2.352,j===9?amber:hue,j===9?7:4);
        if(j%3===0){
          const s=west?1:-1;
          band(b,o,x,t+.534,Z+s*1.14,.055,1.083,.055,matte,5)
        }
        if(j===5){
          const s=west?1:-1;
          longBeam(b,o,base,y+1.064,Z+s*1.139,base+k*d*count,y+turn+1.064,Z+s*1.139,.081,0x97764d,4);
          longBeam(b,o,base,y+.947,Z-s*1.141,base+k*d*count,y+turn+.947,Z-s*1.141,.073,alum,5);
          longBeam(b,o,base,y+.986,Z+s*1.125,base+k*d*count,y+turn+.986,Z+s*1.125,.039,0x79f3cc,7);
          longBeam(b,o,base,y+.864,Z-s*1.146,base+k*d*count,y+turn+.864,Z-s*1.146,.036,0xffd17b,7)
        }
      }
    }
    for(let l=0;l<5;l++){
       let y=l*H,t=y+turn;
       if(l<4){
         const half=blockAt(b,l,'floor',20.364,t-.116,z,2.551,.232,5.098,0xb5b0a6,48);
         band(b,half,20.353,t+.017,z,2.441,.028,.564,hue);
         // One colour per direction. Both cues are attached to the landing.
         for(let d of [1,-1])for(let k of [-1,1]){
            band(b,half,20.363+k*.156-d*.544,t+.037,z,.432,.021,.089,d>0?0x79f3cc:0xffd17b,7,-k*d*.783)
         }
         const back=blockAt(b,l,'wallInner',19.193,t+1.522,z,.174,3.056,5.101,0x436567,48);
         b.stairStops.push({l,half,back,steps:[]});
         stairPanel(b,no,l,back,t,z);
         for(let side of [-1,1]){
           const curb=blockAt(b,l,'trim',20.416,t+.514,z+side*2.461,2.437,1.013,.113,glass,6);
           band(b,curb,20.419,t+1.056,z+side*2.462,2.467,.087,.132,metal,5)
         }
         flight(l,y,south,true);flight(l,t,north,false);
         // Treat each group of balusters as one contiguous, breakable rail.
         // Even when rubbing against it, a walker slides to the landing.
         for(let [a,end] of [[0,3],[3,6],[6,10]]){
            const d=(hi-lo)*.1,middle=lo+d*(end+a)*.5;
            const base=t-turn*(end-1)*.1-.107,top=min(base+H+(l===3?.95:0),t+turn*(end-.5)*.1+.952);
            const [xx,zz]=worldPair(b,middle,z);
            const rail=anchor(b,'trim',xx,(base+top)*.5,zz,(end-a)*d+.006,top-base,.096,matte,l);
            for(let m=a;m<end;m++){
               const x=lo+d*(m+.5),w=!m||m===9?.072:.043;
               const y0=t-turn*m*.1-.107,y1=min(y0+H+(l===3?.95:0),t+turn*(m+.5)*.1+.952);
               band(b,rail,x,(y0+y1)*.5,z,w,y1-y0,.096,metal,5)
            }
         }
       }
       if(l)for(let side of [-1,1]){
         const zz=z+side*2.582;
         const rail=blockAt(b,l,'trim',22.39,y+.496,zz,6.712,.964,.129,0x7da5aa,6);
         band(b,rail,22.382,y+1.028,zz,6.704,.095,.148,metal,5);
         band(b,rail,22.387,y+.971,zz,6.612,.036,.17,hue)
       }
       if(l===4){
         const edge=blockAt(b,l,'trim',25.804,y+.504,south,.127,.977,2.406,glass,6);
         band(b,edge,25.804,y+1.054,south,.14,.094,2.412,metal,5)
       }
       const gate=local(b,26.007,z,HPI);
       const sign=gate.p(l,'trim',0,y+2.929,0,4.636,.731,.194,dark);
       const lobby=no===4&&!l;
       gate.f(sign,lobby?-1.324:0,y+2.924,.135,lobby?1.792:1.927,lobby?.56:.617,.064,0xffffff,200);
       gate.f(sign,0,y+2.924,-.135,1.927,.617,.064,0xffffff,200,PI);
       flatNumber(gate,sign,(l+1)+'F',lobby?1.843:1.536,y+2.91,.139,.43);
       if(lobby){
          gate.f(sign,.499,2.924,.135,1.636,.56,.064,0xffffff,201);
          // The return flight hides the actual lift from the front door.
          // Keep a second blade aligned with the corridor and clear of the arch.
          const q=local(b,20.16,-26.717,HPI);
          const blade=q.p(0,'trim',0,2.843,0,1.792,.654,.141,dark);
          q.f(blade,0,2.853,.088,1.694,.575,.035,0xffffff,201);
          q.f(blade,0,2.513,.004,1.764,.031,.156,0xffe1a8,7);
          for(let k of [-1,1])q.f(blade,k*.647,3.513,0,.046,.807,.068,metal)
       }
       for(let i of [-1,1])gate.f(sign,i*1.748,y+(H+3.222)*.5,0,.063,H-3.231,.065,metal);
       gate.f(sign,0,y+2.565,.018,4.572,.044,.234,lit,7)
    }
 }
 function court(no,U,V){
   const step=4.125,w=64.8,d=72.8,H=5*step,west=-11.6,cut=15.017,k=no-2;
   const b=site('软件园 D'+no,...gp(27,U,V),w,d,H,5,0,'campusCourt');
   low.push(b);b.tex=no===4?236:224;b.frame=no===4?0x93979c:stone;
   const nz=-25.765,depth=21.732;
   for(let l=0;l<=5;l++){
     const y=step*l,c=l===5?0x737a7b:l?0xb8b0a7:0xaaa398;
     if(no===4&&l&&l<5)D4Office.decks(b,l,plates,c);
     else plates(b,l,-32.4,-36.4,west,36.4,11.1,y,c);
     plates(b,l,west,cut,32.4,36.4,11.1,y,c);
     let landing=null;
     if(!l||l===5)landing=plates(b,l,west,-36.4,32.4,-cut,11.1,y,c,[15.6,-25.184]);
     else{
       landing=plates(b,l,west,-36.4,19.11,-cut,11.1,y,c,[15.6,-25.184]);
       plates(b,l,19.11,-36.4,25.81,-25.416,11.1,y,c);
       plates(b,l,19.11,-20.344,25.81,-cut,11.1,y,c);
       plates(b,l,25.81,-36.4,32.4,-cut,11.1,y,c);
     }
     if(l===5)break;
     if(typeof shaft==='function')shaft(b,l,15.6,-26.76,landing,['接待大厅','创意工作室','程序组','产品组','园景书吧'][l]);
     for(let s of [-1,1]){
       for(let x of [-30.67,-12.653,3.822,16.716,30.784])for(let z of [15.736,35.121]){
          const p=blockAt(b,l,'core',x,y+step*.5,z*s,.732,step,.706,l?0xb2a598:0xc8c1b4,48);
          if(!l)band(b,p,x,.337,z*s,.811,.677,.785,matte,48)
       }
       blockAt(b,l,'core',-30.771,y+step*.5,s*5.162,.649,step,.65,cream,48)
     }
     if(!l){
       for(let s of [-1,1]){
         const j=s>0?0:2;
         const side=face(b,j,34.16);
         slidingDoor(side,0,7.917,lobbyWall(side,l,y,step,60.011,0,7.917,115+no));
         lobbyWall(face(b,2-j,-17.283,8.313),l,y,step,43.506,-s*14.285,5.387,115+no);
         const east=face(b,1,30.028,0,s*25.717),main=no===4&&s<0;
         const lintel=lobbyWall(east,l,y,step,16.924,s*4.042,s<0?7.389:5.634,main?0:115+no,!main);
         if(main)eastArrival(east,-4.042,lintel)
         slidingDoor(east,s*4.042,s<0?7.389:5.634,lintel)
       }
       const westFront=face(b,3,30.007);
       if(no===4){
         const header=lobbyWall(westFront,0,0,step,68.428,0,8.48,0,false);
         westApproach(westFront);
         westGallery(b,westFront,header)
       }else lobbyWall(westFront,0,0,step,68.428,0,5.436,115+no);
       lobbyWall(face(b,1,-13.424),0,0,step,34.525,0,no===4?7.746:5.725,no===4?0:115+no,no!==4)
     }else{
       const spans=[
         [face(b,3,32.24),72.8,10,1],
         [face(b,1,-11.782),30.12,4,2]
       ];
       for(let s of [-1,1]){
         spans.push([face(b,s<0?2:0,36.237),64.8,10,3]);
         spans.push([face(b,s<0?0:2,-15.179,10.402),43.988,7,4]);
         spans.push([face(b,1,32.235,0,s*25.698),21.402,3,5,s])
       }
       for(const [a,width,n,tag,side] of spans){
         const span=width/n;
         for(let j=0;j<n;j++){
           const u=span*(j+.5-n*.5);
           const name=tag===5&&j===(no===4&&side<0?0:1)||tag===3&&j===2;
           const art=no===4?(tag===4&&j===5&&a.Z<b.z||tag===3&&j===6):tag===5&&j===1&&side<0||tag===3&&j===6||tag===4&&j===5;
           const windowed=tag===1&&(j===4||j===5)||tag===3&&(j===4||j===8)||tag===4&&(j===1||j===4)||tag===5&&j===2&&side>0;
           const notch=no===4&&tag===1&&j===2&&l>=3;
           const pier=no===4&&(tag===1&&j===0||tag===3&&j===9&&a.Z<b.z-35);
           const glazed=no===4&&(tag===4&&a.Z>b.z+14&&l===4||
             tag===5&&side>0&&(j===0||l===4)||tag===3&&a.Z>b.z+35&&j>=8);
           const wall=glazed?EastCourt.ribbon(a,l,u,y,span,step,tag===3&&j===9):no===4&&tag===1?westWindows(a,l,u,y,span,step,j,windowed):pier?d4EndPier(a,l,u,y,span,step):name&&l===1?a.p(l,'wall',u,y+step*.5,0,span+.009,step-.024,.32,b.frame,48):
             notch?d4Recess(a,l,u,y,span,step):
             no===4&&windowed?d4View(a,l,u,y,span,step):
             no===4?d4Window(a,l,u,y,span,step,art,j):outside(a,l,u,y,span,step,224,windowed,b.frame);
           if(l===1&&name&&!glazed){
             a.f(wall,u,y+1.545,.239,span-.094,3.072,.146,no===4?0x666d76:stone,48);
             letters(a,wall,u,y+.391,.359,.334,'D'+no,lit,7,true)
           }
           if(l===4&&!notch)a.f(wall,u,y+step+.199,.023,span+.008,.452,.33,no===4?0xb8bcbe:0xb0a59c,48)
         }
       }
     }
   }
   stairwell(b,no);
   if(no===4){
      reception(b);
      D4Office.stairs(b,local,lift,flatNumber)
   }
   for(let s of [-1,1]){
     for(let x of [-25.32,-15.81,2.428,8.628,17.391])airPlant(b,5,x,26.425*s,H,1.398);
     const room=blockAt(b,5, 'trim',-23.22,H+1.201,s*16.339,7.971,2.443,4.54,0x959ea1,49);
     band(b,room,-23.22,H+2.437,s*16.339,8.093,.177,4.755,ivory,4)
   }
   const lantern=blockAt(b,5,'trim',22.539,H+.633,-22.887,7.461,1.198,5.771,0x7093a1,6);
   for(let i=-2;i<=2;i++)band(b,lantern,22.539+i*1.806,H+1.245,-22.887,.129,.105,5.909,alum,5);
   return b
 }

 function dzone(){
   for(const pair of [[2,397],[3,534],[4,670]])court(pair[0],1472,pair[1]);
   if(typeof officeTower==='function')for(const pair of [[5,340],[6,479],[7,614]])officeTower(pair[0],1590,pair[1])
 }

 function shaft(b,l,x,z,deck,label){
    const y=b.step*l,h=b.step;
    const rear=blockAt(b,l,'core',x,y+h*.5,z-2.843,4.273,h,1.124,0x95a2a3,48);
    for(let s of [-1,1])blockAt(b,l,'wallInner',x+s*1.707,y+h*.5,z-1.197,.897,h,2.217,0x95a2a3,48);
    band(b,rear,x,y+h-.493,z-.033,4.396,.874,.317,dark,5);
    band(b,rear,x,y+h-1.031,z+.137,4.169,.073,.19,lit,7);
    for(let s of [-1,1])band(b,rear,x+s*1.662,y+1.511,z-.007,.947,2.996,.201,0xac985d,51);
    return lift(b,l,x,z,0,deck,label)
 }
 function skyWindow(a,l,u,y,w,h){
   const {p,f}=a;
   let sill;
   for(let k of [-1,0,1]){
      const x=u+k*w/3,o=p(l,'wall',x,y+.336,0,w/3+.003,.672,.264,0x8c999b,48);
      f(o,x,y+.678,-.118,w/3+.012,.093,.516,0xb0805e,51);
      if(!k)sill=o
   }
   const cap=p(l,'lintel',u,y+h-.25,0,w+.011,.5,.263,0xb3b9b9,48);
   for(let s of [-1,1]){
      f(cap,u+s*(w*.5-.178),y+h*.5,0,.359,h,.323,0x617d92);
      f(cap,u+s*(w*.5-.364),y+h*.5,.068,.091,h,.221,matte)
   }
   f(cap,u,y+h-.654,-.235,w+.029,.137,.329,dark);
   f(cap,u,y+h-.736,-.316,w-.766,.055,.138,amber,7);
   return sill
 }
 function towerTerrace(b,no,deck){
   const y=b.H,l=b.levels;
   const hut=blockAt(b,l,'trim',-12.18,y+1.749,-6.373,6.412,3.497,.961,0x829ca8,49);
   for(let s of [-1,1]){
     blockAt(b,l,'trim',-12.18+s*2.431,y+1.749,-4.359,1.57,3.497,3.068,0x829ca8,49);
     band(b,hut,-12.18+s*1.389,y+1.716,-3.163,.591,3.418,.39,alum,49)
   }
   band(b,hut,-12.18,y+3.042,-3.104,4.226,.931,.421,alum,4);
   band(b,hut,-12.179,y+3.541,-4.44,7.282,.243,5.41,ivory);
   band(b,hut,-12.18,y+3.405,-1.92,6.592,.053,.134,lit,7);
   lift(b,l,-12.18,-2.739,0,deck,'屋顶露台',y,true);
   for(let s of [-1,1])for(let j of [0,1]){
     const a=face(b,(s>0?0:2)+j,j?27.288:11.269);
     const width=j?22.574:54.642,n=j?5:11;
     for(let i=0;i<n;i++){
        const u=(i+.5-n*.5)*width/n;
        // Use the published 68.10 m height for this lip; retain the roof
        // walking plane and shaft head unchanged.
        const lip=68.1-y;
        const r=a.p(l,'trim',u,y+lip*.5,0,width/n+.058,lip,.187,0x74868c,5);
        a.f(r,u,y+lip-.0525,0,width/n+.067,.105,.229,0xbbc6c6,5);
        if(i%3===0||i===n-1)a.f(r,u-width/n*.44,y+1.791,0,.126,3.552,.128,0x71858f,5);
        a.f(r,u,y+3.531,0,width/n+.071,.224,.173,0x667581,5)
     }
   }
   for(let s of [-1,1]){
     for(let i=0;i<3;i++)airPlant(b,l,3.214+i*6.128,s*5.293,y,1.663);
     const stack=blockAt(b,l,'trim',18.63,y+1.583,s*3.129,4.274,3.146,4.906,0x8c9090,49);
     band(b,stack,18.661,y+3.213,s*3.129,4.414,.161,5.122,0xb4babc,5)
   }
   for(let s of [-1,1]){
      const post=blockAt(b,l,'trim',-24.17,y+1.142,s*7.591,.153,2.234,.17,metal,5);
      band(b,post,-24.17,y+2.322,s*7.591,.291,.199,.288,0xf55c34,7)
   }
   const pole=blockAt(b,l,'trim',16.92,y+4.175,.277,.156,8.312,.15,metal,5);
   band(b,pole,16.92,y+8.347,.277,.289,.227,.297,0xfc6d54,7);
   // Put the additional building number on the short roof edge, clear of the 17F view.
   const front=face(b,3,27.278);
   const mark=front.p(l,'trim',0,y+1.846,0,6.939,2.992,.223,dark);
   front.f(mark,0,y+1.847,.129,6.839,2.931,.053,0xffffff,115+no)
 }
 function officeTower(no,U,V){
   const levels=17,step=3.956,H=step*levels;
   const b=site('软件园 D'+no,...gp(27,U,V),55.2,23.15,H,levels,.73,no===6?'spawn':'campusTower');
   high.push(b);b.tex=225;b.frame=metal;
   const labels=['接待大厅','双屏工作室','露台会议室','协作工位','产品部','开发工位','调试组','休息廊','灯光组','动画组','场景组','声音组','档案室','创意组','设计组','安静层','落日书吧'];
   for(let l=0;l<=levels;l++){
     const y=step*l,lo=(l>=3&&l<=7)?-22.024:-27.6;
     const deck=plates(b,l,lo,-11.575,27.6,11.575,11.79,y,l===levels?0xa5a9a5:l?0xa3abae:0xb2b2a9,[-12.18,-1.163]);
     if(l===levels){towerTerrace(b,no,deck);break}
     shaft(b,l,-12.18,-2.739,deck,labels[l]);
     const inset=l>=2&&l<=7,off=inset?2.788:0,width=55.2-off*2;
     for(let s of [-1,1]){
       for(let x of [-24.769,-4.826,10.89,24.598]){
         const col=blockAt(b,l,'core',inset&&x< -22?-20.931:x,y+step*.5,s*9.704,.694,step,.697,l?0xb1b8b8:0xd2d3cc,48);
         if(l===0)band(b,col,x,.488,s*9.704,.83,.978,.847,matte,48)
       }
     }
     if(!l){
       for(let s of [-1,1]){
         const a=face(b,s>0?1:3,24.221);
         const gap=s>0?6.857:7.842;
         slidingDoor(a,0,gap,lobbyWall(a,0,0,step,19.213,0,gap,115+no));
         lobbyWall(face(b,s>0?0:2,9.515),0,0,step,48.313,0,5.838,115+no);
         for(let end of [-1,1]){
           const pillar=a.p(0,'core',end*8.797,step*.5,2.803,.877,step,.779,cream,48);
           a.f(pillar,end*8.797,step*.5,3.211,.179,step-.372,.034,lit,7)
         }
       }
       continue
     }
     for(let j=0;j<4;j++){
       const end=!!(j%2),d=face(b,j,end?width*.5-.165:11.412,off),span=end?23.15:width,n=end?4:8,len=span/n;
       if(j===3&&inset){
         lobbyWall(d,l,y,step,23.137,l===2?0:null,3.528,0,false);
         for(let s of [-1,1]){
            const spine=d.p(l,'trim',s*10.722,y+step*.5,5.649,.683,step,.842,0x8a9298,48);
            d.f(spine,s*10.701,y+step*.5,6.098,.195,step,.071,0xb8ddef,7)
         }
         if(l===2)for(let i=0;i<5;i++){
            const u=(i-2)*4.376;
            const rail=d.p(l,'trim',u,y+.491,5.448,4.408,.99,.149,0x86aec3,6);
            d.f(rail,u,y+1.046,5.491,4.444,.111,.183,alum,5)
         }
         continue
       }
       for(let k=0;k<n;k++){
         const u=len*(k+.5-n*.5),open=(!end&&(k===1&&j===0||j===2&&k===2||j===2&&k===6));
         const cap=j===2&&k===6&&l===16;
         const closest=j===3&&k===1&&l===1;
         const border=(j===0&&k===0||j===2&&k===n-1)&&l>=8||j===3&&(k===0||k===n-1)&&l>=9;
         const o=cap?skyWindow(d,l,u,y,len,step):border?
            d.p(l,'wall',u,y+step*.5,0,len+.012,step-.016,.262,0x7895aa,6):
            outside(d,l,u,y,len,step,225,open);
         if(border){
           d.f(o,u,y+.375,.121,len+.016,.464,.053,0x516878,5);
           d.f(o,u,y+step*.5,.163,.114,step,.093,0x547384,5)
         }
         if(closest){
           d.f(o,u,y+1.736,.181,len-.012,3.426,.087,0x728994,48);
           letters(d,o,u,y+.493,.391,.358,'D'+no,lit,7,true)
         }
         if((l===1||l===8||l===16)&&!closest)d.f(o,u,y+step-.246,.162,len+.039,.288,.156,0x9caaad,5)
       }
     }
   }
   return b
 }

 // The moving glass is visual. Axles, side portal posts and circular headers are solid.
 // The parallel swing-door lane remains usable at every rotary angle.
 function revolving(a,u,y,l=0,warm=false){
   const {p,f,round,uv}=a;
   const metalwork=warm?0x242327:0xb7c1c7;
   const axis=p(l,'trim',u,y+1.493,.168,.193,2.932,.182,0x768d95,5);
   round(axis,u,y+2.931,.168,3.064,.274,3.064,warm?0x19191b:0xc3cccc,5);
   round(axis,u,y+2.793,.168,2.823,.044,2.823,warm?0xffd28b:lit,7);
   round(axis,u,y+.057,.168,2.968,.074,2.968,warm?0x252429:0x67717a,5);
   f(axis,u,y+1.475,.167,.217,2.931,.224,warm?0x302a25:alum,5);
   const [x,z]=uv(u,.168);
   spinners.push({o:axis,x,z,y,warm,A:a.A,k:spinners.length*.461});
   for(let s of [-1,1]){
     const edge=p(l,'trim',u+s*1.421,y+1.412,.166,.116,2.736,.124,metalwork,5);
     for(let h of [.202,1.097,2.62]){
       f(edge,u+s*1.364,y+h,.166,.093,.07,.742,warm?metalwork:alum,5);
       for(let r of [-1,1])f(edge,u+s*1.173,y+h,.171+r*.684,.076,.067,.887,warm?metalwork:alum,5,r*s*.497)
     }
     for(let r of [-1,1]){
       f(edge,u+s*.914,y+1.44,.159+r*1.083,.078,2.726,.082,warm?metalwork:0xcbd3d3,5);
       const [px,pz]=uv(u+s*1.177,.171+r*.684);
       panes.push({o:edge,x:px,z:pz,y:y+1.436,a:a.A+r*s*.497+HPI,w:.902,h:2.704,gold:warm})
     }
   }
   return axis
 }
 // ux,uz are the exact axle in the building frame, y is the finished floor.
 // Keep the historical portal's 168 mm offset internal to this adapter.
 function spinDoor(b,ux,uz,theta=0,y=0){
    const floorNo=b?.step?max(0,min(b.levels-1,floor((y+.086)/b.step))):0;
    return revolving(local(b,ux-.168*sin(theta),uz-.168*cos(theta),theta),0,y,floorNo)
 }
 function glassPane(o,x,y,z,a,w,h,range=96){
    // Visual only. The caller supplies the destructible host and its collision.
    if(!o||!(w>0&&h>0))return null;
    panes.push({o,x,y,z,a,w,h,range});
    return o
 }
 function slidingDoor(a,u,w,o){
   const [x,z]=a.uv(u,.118);
   sliders.push({o,x,z,A:a.A,w:w*.25,open:0});
   a.f(o,u,3.07,.161,.43,.129,.207,0x384356,5);
   a.f(o,u,3.051,.275,.061,.034,.028,0xa0fe87,7)
 }
 function draw(t){
   if(!spinners.length&&!panes.length)return;
   if(!film)film=new Batch(cube,332,true,false,false,new T.MeshBasicMaterial({
     color:0x89bed2,transparent:true,opacity:.272,depthWrite:false,side:T.DoubleSide
   }));
   if(!warmFilm)warmFilm=new Batch(cube,20,true,false,false,new T.MeshBasicMaterial({
     color:0xfadba5,transparent:true,opacity:.126,depthWrite:false,side:T.DoubleSide
   }));
   const view=camera.position;
   if(typeof detailOffices==='function')detailOffices(view);
   for(const d of panes){
     const r=d.range||65;
     if(d.o.dead||d.o.falling||abs(d.y-view.y)>max(24,r*.479)||abs(d.x-view.x)>r||abs(d.z-view.z)>r)continue;
     form(null,d.x,d.y,d.z,d.w,d.h,.044,0xffffff,0,d.a,0,0,1,1,1,d.gold?warmFilm:film)
   }
    for(const d of sliders){
      if(d.o.dead||d.o.falling||view.y>26||abs(view.x-d.x)>68||abs(view.z-d.z)>68)continue;
      let near=hypot(player.x-d.x,player.z-d.z)<5.29&&abs(player.y)<2.61;
      if(!near)for(const p of crowd)if(abs(p.x-d.x)<4&&abs(p.z-d.z)<4&&abs(p.y)<2.65&&!p.seated){near=true;break}
      d.open=damp(d.open,near?1:0,near?10:3.9,min(.12,t||.016));
      const co=cos(d.A),si=sin(d.A);
      for(let j of [-1,1])for(let side of [0,1]){
        const dx=j*d.w*(.5+(side?1:d.open*.91)),x=d.x+dx*co+side*si*.106,z=d.z-dx*si+side*co*.106;
        form(null,x,1.511,z,d.w,2.987,.054,ice,0,d.A,0,0,1,1,1,film);
        form(null,x,1.139,z,d.w,.071,.065,0xd0e1e5,5,d.A,0,0,1,1,1,dyn);
        form(null,x-j*d.w*.484*co,1.508,z+j*d.w*.484*si,.064,2.971,.083,0x98aeb7,5,d.A,0,0,1,1,1,dyn)
      }
    }
   for(const d of spinners){
     if(d.o.dead||d.o.falling||abs(view.y-d.y)>25||abs(d.x-view.x)>74||abs(d.z-view.z)>74)continue;
     const range=hypot(player.x-d.x,player.z-d.z),near=range<5.5&&abs(player.y-d.y)<2.18;
     const dt=max(.001,min(t||.016,.11));
     d.k+=dt*(near?.874:.307);
     for(let i=0;i<3;i++){
       const a=d.A+d.k+i*TAU/3,co=cos(a),si=sin(a),x=d.x+.73*co,z=d.z-.73*si;
       form(null,x,d.y+1.462,z,1.295,2.59,.062,d.warm?0xfff4dd:ice,0,a,0,0,1,1,1,d.warm?warmFilm:film);
       for(let k of [0,1])form(null,x,d.y+.144+k*2.55,z,1.297,.101,.074,d.warm?0x15181d:metal,5,a,0,0,1,1,1,dyn);
       form(null,d.x+1.331*co,d.y+1.419,d.z-1.331*si,.071,2.53,.092,d.warm?0x212123:0x92a3aa,5,a,0,0,1,1,1,dyn);
       form(null,x,d.y+1.08,z,1.215,.076,.104,d.warm?0xb4874c:0xd9e8eb,5,a,0,0,1,1,1,dyn);
       form(null,d.x+1.039*co,d.y+1.216,d.z-1.039*si,.109,.101,.103,amber,7,a,0,0,1,1,1,dyn)
     }
   }
 }

 // Stone wraps around the north-west corner. Keep the inset distinct from
 // the first pair of tall opening lights and keep the blank pier unbranded.
 function d4EndPier(d,l,u,y,w,h){
    const p=d.p(l,'wall',u,y+h*.5,0,w+.009,h-.024,.321,0xafabb1,48,0,2,1);
    for(let k=1;k<=4;k++)d.f(p,u,y+h*k*.25-.014,.161,w,.021,.027,0x8f9094,48);
    for(let k of [-1,0,1])d.f(p,u+w*k*.25,y+h*.5,.162,.023,h,.024,0x93969c,48);
    return p
 }
 function d4Window(d,l,u,y,w,h,art,j){
   const code=art?239:236,span=art?4:2;
   const o=d.p(l,'wall',u,y+h*.5,0,w+.009,h-.024,.32,0xffffff,code+((l-1)%span)/8192,0,1,1/span);
   o.color=art?0xd3713c:0x92989d;
   if(l&1){
     d.f(o,u,y+.107,.142,w+.009,.207,.069,art?0xdededa:0x909497);
     if(art){
       d.f(o,u,y+.852,.224,w*.839,.109,.187,0x908d89,5);
       d.f(o,u,y+.921,.217,w*.84,.017,.161,0xf58943,7)
     }else{
       // A staggered group of projecting, top-hinged opening lights. Their
       // lower edges catch the light even when seen obliquely from the road.
       const n=(j*5+l+floor(abs(d.Z+d.X)))%3;
       for(let m of n===1?[0,1]:[n-1]){
          const x=u+w*m/3,h0=1.273+.077*((j+l)%3);
          d.f(o,x,y+h0,.383,w*.111,1.246,.092,0x668295,6,0,-.336);
          d.f(o,x,y+h0-.59,.576,w*.127,.071,.141,ivory,5);
          d.f(o,x,y+h0-.54,.504,w*.128,.109,.196,0x2b3a4f)
       }
     }
   }else if(art)d.f(o,u,y+h-.193,.17,w+.012,.289,.134,ivory);
   if(art)for(let k of [-1,1])d.f(o,u+k*w*.424,y+h*.5,.179,.095,h+.008,.191,ivory,5);
   return o
 }
 // The real west elevation has one cut-in bay above three contiguous lights.
 // The interior and the exact mullion pitch are fictional.
 function d4Recess(d,l,u,y,w,h){
   const {f,p}=d;
   const q=d.clear(l,'wall',u,y+h*.5,-.638,w-.088,h,.181,159);
   for(let i of [-1,1]){
      const r=p(l,'wall',u+i*(w*.5-.085),y+h*.5,-.247,.188,h,.896,0x82848b,48);
      f(r,u+i*(w*.5-.086),y+h*.5,.217,.142,h,.065,0xc0c1bf,5)
   }
   for(let i=0;i<=5;i++)f(q,u+w*(i/5-.5),y+h*.5,-.6,.069,h,.164,matte,5);
   for(let i of [0,1,2])f(q,u,y+h*i*.5,-.587,w,.073,.179,matte,5);
   f(q,u,y+.215,-.562,w,.431,.176,0x405467,6);
   f(q,u,y+h-.124,-.501,w,.231,.381,metal);
   if(l===3)f(q,u,y+.028,-.031,w,.091,.651,0xabb3bb,5);
   return q
 }
 function d4View(d,l,u,y,w,h){
   const {f}=d,a=d.clear(l,'wall',u,y+h*.5,0,w+.005,h-.017,.208,114);
   // Keep the two west viewing bays in line with the seats. The transom
   // sits above seated eye height and does not cut through the horizon.
   const lounge=d.X<d.b.x-31.9;
   const pier=w*(lounge?.125:.213),space=w/3,base=(l&1)?.562:.272,hat=(l&1)?.305:.553;
   f(a,u,y+base*.5,0,w,base,.344,0xb7b8bb,48);
   f(a,u,y+h-hat*.5,0,w,hat,.344,0xb7b8bb,48);
   for(let i=0;i<4;i++){
      const x=u+(i-1.5)*space,edge=i===0||i===3,offset=i===0?1:i===3?-1:0;
      f(a,x+offset*pier*.25+(lounge&&!edge?Math.sign(x-u)*.259:0),y+h*.5,0,edge?pier*.5:pier,h-.013,.337,0xb9babe,48)
   }
   for(let i of [-1,0,1]){
      const x=u+i*(space+(lounge?.1295:0)),v=space-pier+(lounge?(i?-.259:.518):0);
      f(a,x,y+base+.042,.049,v+.055,.091,.298,alum,5);
      f(a,x,y+(lounge?2.523:1.423),.049,v,.079,.187,matte,5);
      f(a,x+v*.48,y+h*.5,.111,.066,h-base-hat,.138,dark,5);
      f(a,x-v*.51,y+(base+h-hat)*.5,.164,.052,h-base-hat,.108,ivory,5);
      if(lounge&&!i)f(a,x,y+(h-hat+2.523)*.5,.119,.05,h-hat-2.523,.093,dark,5)
   }
   // The two inner lights above the west portal form a narrow coloured
   // ribbon. Both viewing seats keep their own full-height clear window.
   if(lounge&&l<=2){
      const x=u-Math.sign(u)*(space+.128);
      f(a,x,y+h*.5,.158,1.953,h-.249,.048,0xffffff,239+(l-1)/8192,0,0,0,1,.25);
      f(a,x,y+.243,.193,2.013,.224,.086,alum,5)
   }
   if(l&1){
      const x=u+(u<0?-1:1)*(space+(lounge?.1295:0));
      f(a,x,y+1.315,.364,w*.108,1.224,.092,0x647d95,6,0,-.329);
      f(a,x,y+.748,.558,w*.124,.081,.146,ivory,5)
   }
   return a
 }
 // The west facade is a rhythm of three narrow, recessed windows per bay.
 // Keep the two viewing bays transparent and all facade pieces breakable.
 function westWindows(d,l,u,y,w,h,j,clear){
    const {f}=d,shade=[0x565860,0x5a5b61,0x595b62,0x5c5c63][(j+l)%4];
    const pier=0x67696e,alloy=0xb4b9bd,ink=0x30363e;
    const bottom=l===1?1.355:.537,top=h-.337,glassH=top-bottom;
    const o=clear?d.clear(l,'wall',u,y+h*.5,0,w+.009,h-.021,.304,121)
      :d.p(l,'wall',u,y+h*.5,-.082,w+.009,h-.021,.163,shade,48,0,3,2);
    const pitch=w/3,ww=clear?1.267:1.019;
    f(o,u,y+bottom*.5,.064,w+.008,bottom,.198,shade,48,0,0,0,3,1);
    f(o,u,y+h-.168,.064,w+.008,.341,.198,shade,48);
    f(o,u,y+h-.012,.166,w+.013,.036,.037,0x383d43,5);
    if(l===1){
      f(o,u,y+.025,.196,w+.021,.133,.254,0x33383e,5);
      f(o,u,y-.022,.302,w+.023,.052,.093,alloy,5)
    }
    for(let i=0;i<4;i++){
       const edge=i===0||i===3,dx=(pitch-ww)*(edge?.5:1);
       const x=u+(i-1.5)*pitch+(i===0?.5:i===3?-.5:0)*dx;
       f(o,x,y+(bottom+top)*.5,.062,dx+.01,glassH+.009,.202,shade,48,0,0,0,1,2);
       if(!edge)f(o,x,y+h*.5,.159,.019,h-.027,.021,pier,5)
    }
    for(let i=-1;i<=1;i++){
       const x=u+i*pitch,cy=y+(bottom+top)*.5;
       const pane=(l*7+j+i+11)%4,palette=[0x516777,0x617382,0x485e71,0x6a7d89];
       if(!clear)f(o,x,cy,.009,ww-.055,glassH,.058,palette[pane],6);
       for(let sign of [-1,1]){
         f(o,x+sign*(ww*.5-.027),cy,.077,.067,glassH,.148,ink,5);
         f(o,x+sign*(ww*.5+.016),cy,.135,.029,glassH,.053,alloy,5)
       }
       const sill=bottom+.988;
       for(let z of [bottom,sill,top])f(o,x,y+z,.087,ww+.027,.062,.151,ink,5);
       f(o,x,y+bottom-.014,.196,ww+.102,.072,.222,alloy,5);
       if(pane!==3||j===4||j===5){
         const a=-.31-.047*((j+i+4)%3),cy=y+sill-.481*cos(a);
         const v=.135-.481*sin(a),bcy=cy-.477*cos(a),bv=v-.477*sin(a);
         f(o,x,cy,v,ww-.079,.956,.057,pane===1?0x8596a9:0x677f96,6,0,a);
         for(let q of [-1,1])f(o,x+q*(ww*.5-.044),cy,v+.032,.043,.992,.064,alloy,5,0,a);
         f(o,x,bcy,bv,ww+.027,.078,.092,0xd9dddf,5,0,a);
         f(o,x,bcy-.037,bv-.013,ww+.024,.037,.079,ink,5,0,a)
       }
    }
    return o
 }
 // The ramp, landing, fluted railings and round posts use the same metre grid
 // as the street. Keep the straight walk from the spawn clear without jump.
 function westApproach(d){
   const {p,f,round}=d,span=5.836,high=.794,crest=3.221,end=11.335;
   function pave(a,b,y0,y1,n){
      const size=(b-a)/n,angle=Math.atan((y0-y1)/(b-a));
      for(let j=0;j<n;j++){
        const v=a+(j+.5)*size,y=y0+(y1-y0)*(j+.5)/n;
        const top=max(.023,y-.027);
        const o=p(0,'trim',0,top*.5,v,span,top,size+.005,0x808287,48);
        f(o,0,y-.027,v,span+.018,.069,size/cos(angle)+.013,0x9c9d9d,48,0,angle,0,2,1);
        if(j%4===3)f(o,0,y+.012-(size*.5-.013)*sin(angle),v+size*.5-.013,span,.009,.018,0x717477,5,0,angle)
      }
   }
   pave(crest,end,high,.051,15);
   pave(-.215,crest,high,high,3);
   pave(-4.368,-.215,.063,high,10);
   for(let side of [-1,1]){
     const u=side*(span*.5+.019);
     for(const [a,b,y0,y1,n] of [[crest,end,high,.051,6],[-.212,crest,high,high,3]]){
       const v=.5*(a+b),len=hypot(b-a,y1-y0),yc=.5*(y0+y1);
       const slope=Math.atan((y0-y1)/(b-a)),[x,z]=d.uv(u,v);
       const o=anchor(d.b,'trim',x,.509+yc,z,b-a+.081,1.036+abs(y0-y1),.115,metal,0);
       f(o,u,yc+.021,v,.144,.171,len+.014,0x7d7e7e,48,0,slope);
       f(o,u,yc+.116,v,.191,.046,len+.033,0xccd1d3,5,0,slope);
       for(let y of [.262,.426,.59,.754,.918])f(o,u,yc+y,v,.032,.035,len+.027,0xc8ced0,5,0,slope);
       f(o,u,yc+1.068,v,.088,.089,len+.041,0xaaafb2,5,0,slope);
       f(o,u,yc+1.102,v,.069,.026,len+.05,0xe0e4e3,5,0,slope);
       for(let k=0;k<=n;k++){
         const y=y0+(y1-y0)*k/n,t=a+(b-a)*k/n;
         f(o,u,y+.56,t,.07,1.013,.089,0x94999b,5);
         f(o,u-side*.038,y+.569,t+.025,.023,.946,.033,0xdfdfdb,5)
       }
     }
   }
   for(let u of [-2.475,-1.425,-.533,1.361,2.475]){
     const v=end+.233,[x,z]=d.uv(u,v);
     const o=anchor(d.b,'trim',x,.386,z,.193,.778,.193,0xb7babc,0);
     round(o,u,.023,v,.327,.045,.327,alum,5);
     round(o,u,.381,v,.191,.752,.191,0x96999c,5);
     round(o,u,.633,v,.201,.073,.201,0xe5ed30,7);
     round(o,u,.704,v,.204,.031,.204,0xc43932,4);
     round(o,u,.763,v,.212,.041,.212,0xe7e8e2,5);
     f(o,u-.052,.358,v+.079,.019,.518,.022,0xcdced1,5)
   }
 }
 // A through-route connects the street to the courtyard. The enclosed
 // entrance is on the right, facing north into the covered arcade.
 function westGallery(b,d,header){
   const iron=0x25272b,cap=0x3c4042,skin=0xdad8ce;
   const warm=0xffdfa1,bronze=0x956a36,deep=0x13181d;
   const {p,f,round}=d;
   function rib(frame,owner,x,y,v,w,h,thick,depth,n=16,paint=iron){
     const {f}=frame;
     for(let i=0;i<n;i++){
        const a=i*PI/n,c=(i+1)*PI/n;
        const X=x+w*cos(a),Y=y+h*sin(a),dx=x+w*cos(c)-X,dy=y+h*sin(c)-Y;
        f(owner,X+dx*.5,Y+dy*.5,v,hypot(dx,dy)+thick*.155,thick,depth,paint,5,0,0,atan2(dy,dx))
     }
   }
   function upright(u,v){
     const o=p(0,'trim',u,1.939,v,.386,3.858,.474,skin,48);
     f(o,u,.415,v,.484,.838,.527,deep,5);
     for(let a of [-1,1])f(o,u+a*.217,2.015,v,.069,3.745,.542,iron,5);
     f(o,u,.084,v,.599,.174,.641,cap,5);
     f(o,u,3.741,v,.671,.276,.641,deep,5);
     return o
   }
   function coffer(v0,v1,half){
     const L=v0-v1,k=(v0+v1)*.5;
     const o=p(0,'trim',0,3.827,k,half*2,.112,L+.023,0x323337,4);
     for(let u of [-half,-half*.5,0,half*.5,half])f(o,u,3.717,k,.15,.213,L+.031,deep,5);
     for(let z of [-.24,.24]){
       const v=k+z*L;
       f(o,0,3.68,v,half*2,.119,.178,iron,5);
       for(let s of [-1,1]){
          f(o,s*half*.5,3.604,v,half*.615,.036,.131,warm,7);
          f(o,s*half*.5,3.593,v-.047,half*.614,.024,.025,0xfff3c8,7)
       }
     }
     for(let s of [-1,1])f(o,s*half*.936,3.689,k,.094,.069,L+.033,bronze,5);
     const [x,z]=d.uv(0,k);
     lamps.push({o,x,z,y:3.462,noHalo:true})
   }
   // The facade number sits on the continuous stone apron above the soffit.
   const label=p(0,'trim',0,4.695,2.475,2.64,1.131,.064,0x55575d,48);
   letters(d,label,0,4.172,2.564,.155,'D4',0xf7f6f2,7,true);
   f(header,0,3.891,1.235,8.85,.152,2.487,0x505457,5);
   f(header,0,3.793,2.421,8.901,.091,.102,0x999b9c,5);
   f(header,0,3.712,2.439,8.897,.068,.104,iron,5);
   const caps=[[.728,3.988,.845],[-4.3,3.209,.485],[-13.74,3.232,.478],[-16.35,3.57,.441]];
   for(let i=0;i<caps.length;i++){
     const [v,r,foot]=caps[i],top=3.431;
     const o=p(0,'trim',0,3.654,v,r*2+.41,.233,.226,iron,5);
     for(let s of [-1,1])upright(s*r,v);
     rib(d,o,0,foot,v,r,top-foot,.22,.244,20);
     for(let s of [-1,1]){
        rib(d,o,r*s*.751,2.72,v,r*.249,.725,.073,.156,9);
        f(o,s*r*.503,3.102,v,.074,.847,.164,cap,5);
        f(o,s*r*.741,3.428,v,r*.509,.076,.198,iron,5);
        if(i===0)f(o,s*r*.722,3.64,v+.117,r*.397,.027,.057,warm,7)
     }
     if(i+1<caps.length)coffer(v,caps[i+1][0],max(r,caps[i+1][1]));
   }
   // Leaded glass, arched fanlights, a pair of locker banks inside the forecourt.
   for(let side of [-1,1]){
      const a=local(b,-28.36,side*3.958,side>0?PI:0);
      const w=3.244,o=a.p(0,'trim',0,1.899,0,w,3.751,.127,0x45372a,5);
      a.f(o,0,3.259,.076,w-.053,.922,.088,warm,7);
      a.f(o,0,.227,.052,w,.438,.092,iron,5);
      for(let i=-1;i<=1;i++){
         const u=w*i/3;
         a.f(o,u,1.625,.096,w/3-.035,2.36,.082,0xffffff,547);
         a.f(o,u-w/6,1.953,.161,.043,3.137,.077,iron,5);
         rib(a,o,u,2.23,.178,w/6,1.046,.046,.062,11);
         for(let j of [-1,1])a.f(o,u+j*w/18,1.622,.16,.019,2.347,.044,deep,5)
      }
      for(let y of [.45,1.188,1.987,2.79,3.397])a.f(o,0,y,.151,w,.047,.081,iron,5);
      a.f(o,0,3.684,.196,w,.089,.639,deep,5);
      a.f(o,0,3.61,.41,w-.178,.034,.151,warm,7);
      const u=-7.89+side*1.126;
      const bank=p(0,'trim',u,1.064,.467,2.229,2.114,.478,0x364047,5);
      f(bank,u,1.098,.718,2.15,1.953,.047,0xffffff,548);
      f(bank,u,2.135,.486,2.234,.067,.559,0x434749,5);
      f(bank,u,2.064,.764,2.084,.061,.047,side>0?0xffb21b:0xfd7758,7)
   }
   // The central medallion is deliberately free-standing, with two walkways.
   const v=-18.62,Y=1.609;
   const o=p(0,'trim',0,Y*.5,v,.083,Y,.109,deep,5);
   f(o,0,.07,v,.316,.117,.378,cap,5);
   for(let k of [-1,1]){
      for(let radius of [1.422,1.307,.722]){
         rib(d,o,0,Y,v,radius,radius*k,radius===1.422?.061:.034,.107,22,deep)
      }
      if(k>0)f(o,0,3.218,v,.042,.404,.067,iron,5)
   }
   round(o,0,Y,v,1.338,.131,1.338,bronze,5,0,HPI);
   round(o,0,Y,v,1.247,.158,1.247,0x201f20,4,0,HPI);
   for(let k of [-1,1])f(o,0,Y,v+.086*k,.88,.88,.008,0xffffff,546,k>0?0:PI);
   for(let i=0;i<12;i++){
      const a=i*TAU/12,x=1.014*cos(a),y=Y+1.014*sin(a);
      f(o,x,y,v,.786,.039,.091,deep,5,0,0,a);
      round(o,x,y,v,.518,.126,.518,bronze,5,0,HPI);
      round(o,x,y,v,.467,.145,.467,0x36312b,5,0,HPI);
      for(let j of [-1,1])f(o,x,y,v+j*.079,.139,.139,.021,0x785a31,5,0,0,a+.785)
   }
   // The glazed doors share the existing revolving-door collision driver.
   const gate=local(b,-20.90,3.115,PI),q=gate.f;
   const axle=revolving(gate,0,.038,0,true);
   const beam=gate.p(0,'trim',0,3.562,0,9.151,.575,.264,0x704c2a,5);
   q(beam,0,3.518,.116,8.988,.483,.067,0xffe1a4,7);
   q(axle,0,2.994,1.73,1.423,.379,.102,0x1c1c20,5);
   q(axle,0,2.994,1.791,1.395,.357,.028,0xffffff,545);
   for(let h of [2.796,3.192])q(axle,0,h,1.74,1.393,.018,.114,0xb69b6c,5);
   for(let u of [-4.112,-2.67,-1.519,0,1.519,2.67,4.112])q(beam,u,3.529,.156,.068,.592,.089,deep,5);
   for(let y of [3.216,3.751])q(beam,0,y,.088,9.166,.102,.253,deep,5);
   const amberPane=(o,u,y,v,w,h,turn=0)=>{
      const [x,z]=gate.uv(u,v);panes.push({o,x,y,z,w,h,a:gate.A+turn,range:80,gold:true})
   };
   for(let s of [-1,1]){
      const jamb=gate.p(0,'trim',s*1.622,1.637,0,.129,3.221,.187,deep,5);
      const side=gate.p(0,'trim',s*3.142,1.637,0,.131,3.221,.187,deep,5);
      const lite=gate.clear(0,'wall',s*3.891,1.656,0,1.257,3.16,.088,71);
      panes[panes.length-1].gold=true;
      q(lite,s*3.89,.423,.039,1.288,.769,.073,0x805835,5);
      q(lite,s*3.89,.837,.105,1.29,.061,.092,0xf5b857,7);
      q(lite,s*3.89,2.054,.08,.046,2.302,.08,iron,5);
      rib(gate,side,s*3.889,2.462,.128,.67,.635,.061,.11,9);
      rib(gate,side,s*2.388,2.402,.123,.74,.677,.067,.129,9);
      q(side,s*2.388,2.414,.08,1.451,.067,.143,iron,5);
      q(side,s*2.389,2.747,.146,.539,.193,.133,0x2db66b,7);
      q(side,s*2.389,2.738,.218,.279,.048,.028,lit,7);
      // Each side door is swung into the lobby, leaving a 1.29 m clear lane.
      const turn=s*(HPI+.036),u=s*3.063,v=-.667;
      amberPane(side,u,1.241,v,1.245,2.299,turn);
      for(let y of [.112,.886,2.356])q(side,u,y,v,1.245,.067,.096,iron,5,turn);
      q(side,s*3.039,1.225,-1.289,.088,2.411,.095,iron,5);
      q(side,s*2.968,1.243,-1.033,.044,.467,.053,bronze,5);
      for(let u of [1.62,3.143])q(jamb,s*u,1.612,.096,.034,3.11,.029,bronze,5);
      // Evergreen swags follow the curve of the stationary canopy.
      for(let i=0;i<11;i++){
         const t=i/10,u=s*(.771+t*.62),y=3.16-.328*sin(PI*t);
         const v=.35+sqrt(1.534**2-u*u);
         q(axle,u,y,v,.185,.241,.27,i%2?0x2d6239:0x397846,4,0,0,s*(t-.5));
         if(!(i%2))q(axle,u+.034,y-.074,v+.122,.11,.123,.108,i%4?0xd02c20:0xe9b349,4,0,0,.521)
      }
      for(let k of [-1,1]){
         q(axle,s*.985+k*.107,2.941,1.651,.226,.161,.133,0xc01d26,4,0,0,.478*k);
         q(axle,s*.985+k*.062,2.789,1.632,.079,.231,.078,0xb41c24,4,0,0,.397*k)
      }
      q(axle,s*.985,2.941,1.702,.122,.132,.109,0xee402d,4);
      for(let z of [1.83,2.66,3.55]){
         q(beam,s*1.993,3.806,-z,3.969,.169,.797,0x8d6938,4);
         q(beam,s*1.993,3.693,-z,3.84,.059,.505,0xffcf7e,7)
      }
   }
   rib(gate,beam,0,.461,.193,4.558,3.257,.167,.233,28,deep);
   for(let s of [-1,1])q(beam,s*4.556,.278,.193,.19,.554,.244,deep,5);
   q(axle,0,.052,1.14,6.383,.028,3.343,0x303139,4);
   q(axle,0,.064,2.817,6.413,.016,.024,0x83817b,5);
   gate.round(axle,0,.062,.168,3.123,.02,3.123,0x8e8e8b,5);
   for(let t of [-1,1]){
      rib(gate,beam,t*3.886,1.936,.149,.642,1.139,.035,.052,13);
      for(let r of [-1,1])q(beam,t*3.89+r*.316,1.477,.151,.026,1.269,.057,deep,5)
   }
   for(let u of [-1.204,1.204])q(beam,u,3.115,.477,2.35,.049,.129,0xffca64,7)
 }
 function eastArrival(d,door,lintel){
    const {p,f}=d,w=7.66,lip=.197;
    const support=4.154,c=0x9c2834;
    const eave=p(0,'trim',door,3.805,1.154,2*support+1.061,.369,2.414,0x34414d,5);
    f(eave,door,3.975,2.313,2*support+1.186,.124,.198,0x737980,5);
    f(eave,door,3.762,2.364,2*support+1.174,.279,.159,0x39424b,5);
    f(eave,door,3.598,2.203,2*support+.81,.065,.116,0xffdda4,7);
    const [lampX,lampZ]=d.uv(door,1.821);
    lamps.push({o:eave,x:lampX,z:lampZ,y:3.512,noHalo:true});
    f(lintel,door,3.296,.173,w-.194,.169,.132,dark,5);
    for(let k of [-1,1]){
       const x=door+support*k;
       const pillar=p(0,'trim',x,1.824,1.521,.609,3.641,.613,c,4);
       f(pillar,x,.345,1.527,.739,.696,.73,0x5b6064,48);
       f(pillar,x,.732,1.524,.682,.087,.694,alum,5);
       f(pillar,x-.105*k,2.218,1.861,.314,2.789,.081,0xb23838,4);
       f(pillar,x-.19*k,2.151,1.917,.034,2.476,.045,0xe98762,5);
       f(pillar,x,3.522,1.527,.697,.141,.687,0x3a424c,5);
       f(eave,door+k*support*.51,3.571,1.023,.173,.087,1.623,0xffedc7,7)
    }
    const inner=1.713,crest=2.348,far=3.64,n=3,h=(far-crest)/n;
    for(let i=0;i<n;i++){
       const v=crest+(i+.5)*h,top=lip*(1-i/n);
       const slab=p(0,'trim',door,top*.5,v,w,top,h+.012,0xabaeac,48);
       f(slab,door,top+.011,v+h*.5-.054,w+.024,.022,.089,0xe5ddd0,4)
    }
    p(0,'trim',door,lip*.5,(inner+crest)*.5,w,lip,crest-inner+.018,0xb2b1aa,48);
    for(let side of [-1,1]){
       const u=door+side*(w*.5+.026);
       const length=far-crest,mid=(far+crest)*.5;
       const slope=Math.atan(lip/length),L=hypot(length,lip);
       const [x,z]=d.uv(u,mid);
       const edge=anchor(d.b,'trim',x,.484+lip*.5,z,length+.052,.968+lip,.166,metal,0);
       f(edge,u,.012+lip*.5,mid,.166,.198,L+.047,0x8c9297,48,0,slope);
       f(edge,u,.101+lip*.5,mid,.166,.113,L+.053,0xabb2b4,5,0,slope);
       for(let level of [.596,.961])f(edge,u,level+lip*.5,mid,.075,.074,L+.178,alum,5,0,slope);
       const poles=1;
       for(let i=0;i<=poles;i++){
          const t=i/poles,Y=lip*(1-t),v=crest+t*length;
          f(edge,u,Y+.495,v,.089,.947,.088,0x9ca9ad,5);
          f(edge,u,Y+.977,v,.096,.032,.096,ivory,5)
       }
    }
    function hedge(u,v,W,D){
       const a=p(0,'trim',u,.226,v,W,.448,D,0x757378,48);
       f(a,u,.444,v,W+.037,.086,D+.059,0xb2ada6,48);
       f(a,u,.593,v,W-.08,.273,D-.079,0x486232,52);
       const along=W>D,n=max(2,ceil(max(W,D)/.91));
       for(let i=0;i<n;i++){
          const t=(i+.5)/n-.5,X=u+(along?t*W:0),Z=v+(along?0:t*D);
          const r=sin(i*3.394+v),A=along?W/n+.017:W-.103,B=along?D-.097:D/n+.019;
          f(a,X,.811+.046*r,Z,A,.361,B,[0x9b2937,0xbe2d3a,0x8b2b3d,0xd23832][i%4],52);
          f(a,X+A*.093*r,.996+.045*r,Z+B*.065*r,A*.817,.134,B*.821,
            [0xd54832,0xc63932,0xb43747,0xe2573a][i%4],52,r*.127,-r*.041,r*.037)
       }
    }
    for(let j of [-1,1])hedge(door+5.919*j,2.91,2.879,1.489)
 }
 function reception(b){
   // Fictional public lobby. Celadon orchid blossoms, bronze ribs, dark arch.
   const d=local(b,25.36,-31.16),{f,p,round}=d,copper=0xa36241,black=0x1d2226;
   const back=p(0,'wallInner',0,1.972,-1.829,9.226,3.927,.303,0x84533c);
   f(back,0,1.969,-1.647,7.876,3.814,.126,0xaf7051);
   for(let i=-21;i<=21;i++){
      const u=i*.214;
      f(back,u,1.929,-1.534,.073,3.73,.159,i%2?copper:0x935435);
      if(abs(i)<13){
         const top=.876+Math.sqrt(max(.001,2.701**2-u**2));
         f(back,u,top*.5,-1.388,.219,top,.158,black)
      }
   }
   for(let i=0;i<24;i++){
      const angle=(i+.5)*PI/24,u=cos(angle),v=sin(angle);
      f(back,u*2.716,.87+v*2.716,-1.341,.376,.146,.121,0x1a191a,4,0,0,angle+HPI);
      f(back,u*2.815,.87+v*2.815,-1.472,.377,.046,.093,0xe3a668,7,0,0,angle+HPI)
   }
   for(let s of [-1,1]){
      f(back,s*2.706,.438,-1.325,.128,.871,.138,black);
      f(back,s*2.81,.438,-1.444,.047,.871,.077,amber,7);
      const col=p(0,'core',s*4.306,1.961,-.284,.513,3.883,.507,ivory);
      round(col,s*4.306,1.961,-.284,.797,3.883,.794,0xf1ece1);
      round(col,s*4.306,.183,-.284,.814,.31,.813,0xc6c1b9);
      round(col,s*4.306,3.786,-.284,.86,.151,.863,lit,7)
   }
   for(let j=0;j<=18;j++){
      const r=(j-9)*.116;
      const x=sin(r),z=cos(r),len=6.179;
      f(back,x*len,3.756,z*len-2.116,.766,.12,1.451,0xa16547,4,r);
      f(back,x*len,3.669,z*len-2.115,.659,.09,1.437,0xf7e1bd,4,r);
      f(back,x*5.439,3.676,z*5.439-2.116,.64,.112,.104,0xffdf98,7,r);
      f(back,x*6.933,3.679,z*6.933-2.116,.816,.162,.107,0xffe8c0,7,r)
   }
   // The brand panel and its halo are part of the arched timber wall.
   f(back,0,2.139,-1.252,3.502,1.018,.093,0x765137);
   f(back,0,2.139,-1.184,3.428,.957,.068,0xffd497,7);
   f(back,0,2.139,-1.137,3.377,.907,.046,0xffffff,544);
   const counter=p(0,'wallInner',0,.52,1.054,4.841,.953,.91,0x865335);
   f(counter,0,.652,1.511,4.774,.705,.14,0xaa6f49);
   for(let j=0;j<6;j++)f(counter,0,.263+.13*j,1.589,4.757,.021,.033,j?copper:lit,j?4:7);
   f(counter,0,1.059,1.056,4.952,.169,1.147,0xc59872);
   f(counter,0,1.162,1.063,4.988,.059,1.184,0xe3c1a1);
   f(counter,0,1.087,1.647,4.97,.059,.047,0xffd9a0,7);
   for(let k of [-1,1]){
      f(counter,k*2.36,.603,1.08,.18,1.074,1.044,0xbc8456);
      f(counter,k*1.073,1.219,.881,.313,.047,.238,matte);
      f(counter,k*1.073,1.309,.881,.076,.225,.117,metal);
      f(counter,k*1.073,1.438,.883,.576,.358,.069,0x293238)
   }
   const ox=1.884,oz=1.162;
   round(counter,ox,1.292,oz,.342,.201,.344,0xc7cfbe);
   round(counter,ox,1.407,oz,.368,.073,.367,ivory);
   for(let i=0;i<4;i++){
      const s=i%2?1:-1,x=ox+s*(i>1?.161:.086),z=oz+(i>1?.092:-.072),h=.416+.093*i;
      f(counter,x,1.413+h*.5,z,.018,h,.024,0x496733,4,0,0,-.148*s);
      f(counter,x+s*.058,1.493,z,.238,.054,.1,0x526b33,4,0,0,.324*s);
      for(let j=0;j<4;j++){
        const x0=x+s*(h*.103+.048*j),y=1.426+h-.025*(j-1)**2;
        f(counter,x0,y,z,.096,.091,.086,j%2?0xfffdf7:0xffe8df,4,.503*i,0,.593*j);
        f(counter,x0,y,z+.046,.037,.036,.025,0xf5c35a)
      }
   }
   const mat=p(0,'trim',.101,.055,2.709,6.62,.034,1.89,0x6a5343);
   for(let i of [-1,1])f(mat,.101,.079,2.709+.844*i,6.364,.011,.053,0xb89469)
 }

 function seat(b,l,x,z,a,title,sunset=false,hue=0x926045){
   const d=local(b,x,z,a),{f,p}=d,Y=l?b.step*l:.042;
   const o=p(l,'bench',0,Y+.411,0,1.958,.152,.563,hue,51);
   for(let s of [-1,1]){
     f(o,s*.739,Y+.221,-.019,.087,.416,.473,matte,5);
     f(o,s*.742,Y+.599,-.237,.065,.647,.083,matte,5)
   }
   for(let i=0;i<2;i++)f(o,0,Y+.68+i*.172,-.273,1.958,.157,.108,hue,51,0,-.094);
   if(title)d.stop(o,'bench',title,Y+.512,.211,1.94,1.101,0,l?{py:Y,level:l+1,seatY:Y+.091,sunset}:{seatY:Y+.061});
   return o
 }
 function plant(b,l,x,z,y,s=1){
   const d=local(b,x,z),{p,f,round}=d;
   const o=p(l,'trim',0,y+.238*s,0,.486*s,.463*s,.486*s,0xd5c8ad,48);
   round(o,0,y+.46*s,0,.669*s,.128*s,.669*s,ivory);
   for(let k=0;k<5;k++){
      const r=k*TAU/5;
      f(o,.136*sin(r)*s,y+(.77+.078*k)*s,.136*cos(r)*s,.149*s,(.652+k*.133)*s,.207*s,k%2?0x79a349:0x418461,52,r,.29)
   }
   return o
 }
 function social(){
 const iron=0x293b46,coal=0x192939,ice=0xb9cdd1,cream=0xffefcd,oak=0xc08757,teal=0x137e71,mint=0x49efcf,amber=0xffb634;
 // Object-local front is +Z. Artwork, interaction face and standing points share a frame.
 function frame(b,x,z,a=0,absolute=false){
   if(!absolute&&b){[x,z]=worldPair(b,x,z);a+=b.rot}
   const s=sin(a),c=cos(a),S=abs(s),C=abs(c);
   const pos=(u,v)=>[x+c*u+s*v,z+c*v-s*u];
   const part=(type,y,w,h,d,color,u=0,v=0)=>{
     const [X,Z]=pos(u,v);
     return anchor(b,type,X,y,Z,C*w+S*d,h,S*w+C*d,color,0)
   };
   const box=(o,u,y,v,w,h,d,color,t=0,roll=0,pitch=0,turn=0,B=stat)=>{
     const [X,Z]=pos(u,v);form(o,X,y,Z,w,h,d,color,t,a+turn,pitch,roll,1,1,1,B)
   };
   const col=(o,u,y,v,d,h,color,t=0)=>box(o,u,y,v,d,h,d,color,t,0,0,0,pillars);
   const stop=(o,kind,title,y,v,reach=1.96,stand=1.09,u=0)=>{
     const [x,z]=pos(u,v),[px,pz]=pos(u,v+stand);
     parkStops.push({title,kind,x,y,z,a,px,pz,reach,o,b})
   };
   return {part,box,col,stop,pos}
 }
 function cup(f,o,x,y,z,c=teal){
   f.col(o,x,y+.083,z,.122,.166,cream);
   f.col(o,x,y+.081,z,.125,.078,c);
   f.col(o,x,y+.17,z,.144,.027,coal)
 }
 function succulent(f,o,x,y,z){
   f.box(o,x,y+.085,z,.204,.167,.195,0xf0d2b5);
   f.box(o,x,y+.229,z,.244,.152,.184,0x3a9164,52,.28);
   f.box(o,x-.043,y+.312,z,.116,.15,.182,0x91c157,52,-.31)
 }
 function badge(b,no){
   const f=frame(b,no<5?27.28:-18.794,no<5?-27.274:4.028,no<5?.38:-HPI),{part,box,stop}=f;
   const o=part('wallInner',.857,.435,1.714,.327,iron);
   box(o,0,.064,0,.44,.13,.345,0x33414c,5);
   box(o,0,.643,0,.211,1.046,.189,0x344456,4);
   box(o,0,.69,.102,.072,.89,.026,mint,7);
   box(o,0,1.396,0,.443,.634,.263,0xe8d9bd,4);
   box(o,0,1.431,.138,.406,.512,.047,coal);
   box(o,0,1.439,.166,.389,.454,.026,0xffffff,191);
   box(o,0,1.113,.045,.418,.116,.349,coal);
   box(o,0,1.177,.136,.298,.03,.171,mint,7);
   box(o,0,1.704,0,.37,.043,.164,amber,7);
   stop(o,'checkin','D'+no+' · 打卡机',1.434,.152,1.75,.957);
   return o
 }
 function workstation(b,no){
   const f=frame(b,7.871,-26.908,0),{part,box,col,stop}=f;
   const o=part('wallInner',.742,1.842,1.483,.715,oak),accent=no===3?0xf29648:no===2?0x439ebc:0x63bc9b;
   // Worksurface, acoustic felt, twin screens, desk mat, keyboard, mug and desk lamp.
   box(o,0,.753,0,1.842,.09,.705,oak,51);
   for(let i of [-1,1])box(o,i*.792,.371,-.018,.085,.735,.563,iron,4);
   box(o,0,.473,-.238,1.558,.304,.091,0x34545e,4);
   box(o,0,1.012,-.314,1.816,.48,.076,0x36887f);
   box(o,0,1.244,-.317,1.828,.049,.086,ice);
   box(o,-.234,.825,-.126,.29,.056,.166,iron);
   box(o,-.234,1,-.146,.076,.301,.109,coal);
   box(o,-.234,1.217,-.14,.892,.518,.069,coal);
   box(o,-.234,1.226,-.094,.841,.449,.029,0xffffff,190);
   box(o,.178,.982,-.094,.035,.022,.042,mint,7);
   box(o,.424,1.133,-.105,.383,.636,.063,coal,0,0,0,-.224);
   box(o,.414,1.137,-.064,.34,.578,.026,0xffffff,190,0,0,-.224);
   box(o,-.125,.809,.145,1.035,.02,.367,iron);
   box(o,-.241,.848,.139,.51,.059,.19,0xa8b8b6);
   for(let i=0;i<3;i++)box(o,-.27,.881,.077+.061*i,.393,.015,.029,cream);
   box(o,-.035,.892,.102,.063,.025,.103,accent);
   box(o,.192,.852,.177,.098,.064,.14,cream);
   cup(f,o,.653,.8,.149,accent);
   col(o,-.795,.823,-.146,.165,.049,iron);
   col(o,-.795,1.244,-.146,.039,.836,iron);
   box(o,-.687,1.66,-.136,.278,.045,.067,iron);
   box(o,-.527,1.607,-.127,.195,.128,.179,accent,0,-.183);
   box(o,-.521,1.536,-.127,.172,.025,.148,0xffdb8b,7);
   stop(o,'desk','D'+no+' · 双屏工位',1.22,.247,1.87,1.056,-.249);
   const x=.536,v=.736,p=part('bench',.586,.548,1.153,.524,iron,x,v);
   col(p,x,.292,v,.094,.523,0x828f91,5);
   for(let i of [0,HPI])box(p,x,.104,v,.582,.065,.08,iron,0,0,0,i);
   box(p,x,.527,v,.542,.156,.448,coal,4);
   box(p,x,.883,v+.239,.535,.569,.115,0x37495c,4,0,.087);
   box(p,x,.953,v+.301,.409,.086,.049,accent,0,0,.086);
   box(p,x,1.218,v+.274,.373,.155,.153,iron);
 }
 function vending(b,x,z,a,title,hue,abs=false){
   const f=frame(b,x,z,a,abs),{part,box,stop}=f;
   const o=part('wallInner',1.021,1.162,2.04,.759,hue);
   box(o,0,1.042,0,1.13,1.958,.704,hue);
   box(o,0,.079,0,1.087,.143,.686,iron);
   box(o,0,1.998,0,1.149,.064,.729,0xf3eadd);
   box(o,0,1.931,.359,1.044,.045,.039,0xffdd8f,7);
   box(o,-.106,1.272,.36,.854,1.215,.045,ice);
   box(o,-.106,1.269,.388,.806,1.16,.025,0xffffff,188);
   box(o,.427,1.1,.375,.207,1.02,.071,iron);
   box(o,.427,1.421,.412,.169,.218,.036,0x7cb9cc,7);
   box(o,.427,1.235,.412,.124,.047,.045,coal);
   for(let i=0;i<3;i++)box(o,.427,1.113-i*.09,.421,.114,.045,.036,i===2?mint:ice,i===2?7:0);
   box(o,.427,.749,.418,.136,.157,.039,coal);
   box(o,-.085,.399,.368,.741,.291,.058,coal);
   box(o,-.085,.442,.398,.672,.168,.026,0x466079,4);
   box(o,-.085,.511,.413,.678,.022,.023,amber,7);
   for(let s of [-1,1]){
      box(o,.563*s,1.43,0,.037,1.003,.417,0xf5ebd7);
      box(o,.584*s,1.454,0,.022,.53,.272,hue);
      box(o,.585*s,1.134,0,.026,.078,.271,hue);
      for(let j=0;j<3;j++)box(o,.567*s,.316+.069*j,0,.039,.031,.486,iron)
   }
   stop(o,'vending',title,1.345,.368,1.87,1.124)
 }
 function coffee(b){
   const f=frame(b,22.599,21.137,PI),{part,box,col,stop}=f;
   const o=part('wallInner',.791,1.947,1.581,.637,oak);
   box(o,0,.562,-.02,1.863,1.024,.535,0x197064);
   box(o,0,.13,-.013,1.884,.171,.552,iron);
   box(o,0,1.067,0,1.948,.108,.639,0xe4a56a,51);
   box(o,0,.991,.26,1.876,.045,.028,0xffdb86,7);
   for(let j=-1;j<2;j++){
      let x=j*.476;
      box(o,x,.516,.277,.286,.181,.048,cream);
      box(o,x,.623,.281,.299,.045,.041,amber);
      box(o,x+.163,.527,.279,.068,.12,.046,cream);
      box(o,x,.367,.281,.348,.043,.042,cream);
      for(let s of [-1,1])box(o,x+s*.058,.739,.273,.028,.099,.037,0xffd98e,7,-.183)
   }
   for(let s of [-1,1])box(o,s*.829,.578,.255,.059,.668,.047,amber);
   // Espresso machine, twin brass outlets, glass bean hopper, serving cups, napkins and menu.
   box(o,-.46,1.162,-.047,.747,.081,.469,iron,4);
   box(o,-.46,1.328,-.186,.728,.335,.165,coal);
   box(o,-.46,1.519,-.032,.78,.198,.471,0xe0d9c5,5);
   box(o,-.46,1.536,.206,.66,.067,.034,coal);
   for(let k of [-1,1]){
      const x=-.46+k*.171;
      box(o,x,1.538,.227,.083,.029,.017,k>0?mint:amber,7);
      col(o,x,1.393,.052,.093,.089,0xc49a5a,5);
      col(o,x,1.272,.063,.148,.133,cream);
      col(o,x,1.34,.063,.119,.013,0x6c351d)
   }
   col(o,-.669,1.718,-.099,.27,.219,0x744e36);
   col(o,-.669,1.838,-.099,.293,.041,iron);
   box(o,.17,1.151,-.006,.216,.065,.179,coal);
   box(o,.17,1.301,-.046,.075,.299,.072,iron);
   box(o,.17,1.397,-.017,.336,.263,.068,coal,0,0,-.168);
   box(o,.17,1.397,.026,.294,.228,.024,0xffffff,189,0,-.168);
   cup(f,o,.511,1.12,.137,teal);cup(f,o,.692,1.12,.087,0xd6733c);
   succulent(f,o,.773,1.12,-.146);
   stop(o,'coffee','D3 · 锦江咖啡',1.332,.267,2.03,1.206,.117);
   // A counter-high display shelf along the back. Keep both side doorways clear.
   const shelf=part('wallInner',.756,1.551,1.508,.355,teal,0,-1.06);
   box(shelf,0,.531,-1.06,1.547,.955,.348,0x18473f);
   box(shelf,0,1.033,-1.06,1.608,.101,.433,oak,51);
   for(let j=0;j<5;j++){
      const x=(j-2)*.313;
      box(shelf,x,1.27,-1.064,.22,.36-(j%2)*.044,.196,[amber,cream,teal,0xc75b36,0x9fb977][j]);
      box(shelf,x,1.267,-.963,.141,.119,.014,cream)
   }
   const sign=part('trim',2.486,2.19,.83,.192,teal,0,-.078);
   box(sign,0,2.484,-.078,2.177,.825,.181,0x293a32,4);
   box(sign,0,2.492,.024,2.101,.763,.039,0xffffff,189);
   for(let s of [-1,1]){
      box(sign,.799*s,3.052,-.078,.045,.319,.061,iron);
      box(sign,1.149*s,2.843,-.527,.036,.741,.036,coal);
      col(sign,1.149*s,2.462,-.527,.255,.148,0xe29a42);
      col(sign,1.149*s,2.379,-.527,.211,.046,0xffd683,7)
   }
   const blade=frame(b,25.419,16.151,PI),flag=blade.part('trim',2.422,1.489,.669,.111,teal);
   blade.box(flag,0,2.43,0,1.478,.64,.095,teal);
   blade.box(flag,0,2.434,.059,1.433,.581,.04,0xffffff,189);
   blade.box(flag,0,2.988,0,.067,.469,.057,coal);
   for(let s of [-1,1])blade.box(flag,.464*s,2.457,-.055,.267,.024,.021,amber,7);
   blade.box(flag,0,2.42,-.052,.331,.172,.029,cream);
   blade.box(flag,-.18,2.427,-.052,.071,.123,.029,cream);
   blade.box(flag,0,2.26,-.052,.379,.041,.029,cream);
   for(let s of [-1,1])blade.box(flag,.072*s,2.605,-.052,.036,.127,.029,cream,7,.137)
 }
 
 function shelf(b){
   const f=frame(b,-15.062,-7.166,-HPI),{part,box}=f;
   const o=part('wallInner',.901,1.298,1.798,.406,oak);
   box(o,0,.873,-.147,1.294,1.717,.073,0x58433d);
   for(let s of [-1,1])box(o,.604*s,.874,.005,.086,1.688,.394,oak,51);
   for(let j=0;j<4;j++)box(o,0,.132+j*.494,0,1.274,.064,.397,oak,51);
   box(o,0,1.714,0,1.359,.137,.449,0x326659);
   box(o,0,1.634,.183,1.156,.024,.069,0xffdf94,7);
   const colors=[0xfdba57,0xe77756,0x6ac0b4,cream,0x689baa,0xba9561];
   for(let j=0;j<3;j++)for(let k=0;k<7;k++){
      const xs=(k-3)*.148,h=.241+((j*5+k*13)%9)*.017;
      if(j===2&&k>4||j===0&&k===0)continue;
      box(o,xs,.164+j*.494+h/2,.044,.131,h,.238,colors[(j*3+k)%6]);
      if(k%2===1)box(o,xs,.242+j*.494,.168,.105,.023,.017,cream)
   }
   succulent(f,o,.369,1.153,.027);
   // Open-book pictogram.
   for(let s of [-1,1])box(o,s*.069,1.72,.229,.124,.079,.022,cream,7,s*.178)
 }

 function locker(b){
   const f=frame(b,28.72,24.276,-HPI),{part,box}=f;
   const o=part('wallInner',.859,1.508,1.718,.539,0x19747b);
   courtProps.locker=o;courtProps.block=b;
   box(o,0,.868,0,1.507,1.674,.532,iron);
   for(let j=0;j<3;j++)for(let i=0;i<3;i++){
      const x=(i-1)*.476,y=.397+j*.511;
      box(o,x,y,.274,.445,.478,.059,[0xe29338,0xedb241,0x389e94,0x177282][(i+2*j)%4]);
      box(o,x+.121,y+.095,.308,.098,.043,.029,cream)
   }
   box(o,0,1.421,.323,.338,.327,.052,coal);
   box(o,0,1.506,.363,.27,.062,.034,mint,7);
   for(let j of [-1,0,1])for(let k of [-1,0,1])box(o,k*.076,1.366+j*.057,.358,.055,.035,.042,k===1&&j===-1?amber:ice);
   box(o,0,1.733,0,1.562,.116,.582,cream);
   const parcel=part('bench',.219,.401,.421,.419,oak,.427,.634);
   box(parcel,.427,.217,.634,.398,.418,.417,oak,48);
   box(parcel,.427,.222,.634,.087,.425,.424,0xeabc73)
 }

 function bike(x,z,a,paint,title,rear=false){
   const f=frame(null,x,z,a),{part,box,stop}=f,o=part('bench',.556,1.682,1.112,.531,paint);
   const line=(x0,y0,x1,y1,h,d,c,v=0,t=0)=>box(o,(x0+x1)/2,(y0+y1)/2,v,hypot(x1-x0,y1-y0)+.012,h,d,c,t,atan2(y1-y0,x1-x0));
   // Wheel rims and spokes are small flat bars instead of a solid disc.
   for(let i of [-1,1]){
      const u=i*.526;
      for(let j=0;j<10;j++){
         const q=(j+.5)*TAU/10;
         box(o,u+.296*sin(q),.32+.296*cos(q),0,.195,.045,.058,0x273139,0,-q)
      }
      for(let q of [0,PI/3,PI*2/3])box(o,u,.32,0,.563,.014,.022,ice,0,q);
      box(o,u,.32,0,.126,.117,.083,paint);
   }
   line(-.526,.317,-.018,.31,.069,.099,paint);
   line(-.526,.317,-.198,.716,.052,.079,paint);
   line(-.021,.299,-.252,.858,.072,.072,paint);
   line(-.055,.359,.383,.713,.101,.085,paint);
   line(.525,.316,.352,.84,.055,.091,paint);
   line(.352,.84,.339,1.032,.043,.067,iron);
   line(-.204,.739,.363,.738,.036,.059,paint);
   box(o,-.253,.887,0,.249,.089,.184,coal);
   box(o,.329,1.036,0,.054,.056,.522,iron);
   for(let s of [-1,1])box(o,.327,1.038,.192*s,.063,.062,.142,coal);
   box(o,.582,.806,0,.321,.234,.322,0x344652);
   box(o,.582,.922,0,.348,.052,.338,paint);
   box(o,.582,.954,0,.292,.025,.274,coal);
   box(o,.585,.809,.163,.201,.068,.024,cream);
   box(o,-.521,.633,0,.424,.065,.15,paint);
   box(o,-.739,.608,0,.044,.084,.089,0xe55339,7);
   box(o,-.018,.313,0,.154,.171,.149,iron);
   line(-.021,.301,-.136,.151,.043,.04,ice,.087);
   box(o,-.139,.147,.119,.134,.046,.117,iron);
   line(-.198,.315,-.339,.018,.04,.079,coal,-.087);
   (rear?frame(null,x,z,a+PI).stop:stop)(o,'bike',title,.749,.202,1.69,.982)
 }
 function rack(x,z,a,name,two=true){
   const f=frame(null,x,z,a),[k,h]=f.pos(.148,-.772);
   bike(x,z,a,0x1aced3,name+' · 青柠单车');
   if(two)bike(k,h,a+.073,amber,name+' · 蜂蜜单车',true);
   const t=f.part('pole',.768,.163,1.536,.182,teal,1.162,-.336);
   f.box(t,1.162,.661,-.336,.092,1.322,.082,iron);
   f.box(t,1.162,1.371,-.336,.393,.407,.074,teal);
   // Parking P in small raised white pixels, readable from either side.
   for(let [u,y,w,d] of [[-.078,0,.056,.278],[.015,.11,.16,.052],[.015,-.012,.16,.049],[.089,.047,.059,.142]]){
     f.box(t,1.162+u,1.371+y,-.294,w,d,.027,cream,7)
   }
   f.box(t,1.162,.921,-.336,.105,.126,.096,amber);
   const v=two?-.367:0,d=two?1.516:.91;
   const plinth=f.part('floor',.016,2.119,.032,d,0xa5a29b,0,v);
   f.box(plinth,0,.016,v,2.118,.032,d,0x9f9e97,48);
   for(let s of [-1,1])f.box(plinth,.014,.039,v+s*(d/2-.042),2.047,.019,.071,0xffdf7d);
   for(let s of [-1,1])f.box(plinth,s*1.019,.039,v,.069,.019,d-.122,0xffdf7d)
 }

   const [d2,d3,d4]=low,[d5,d6,d7]=high;
   // All legacy services keep their order. Each marker belongs to a destructible object.
   badge(d6,6);badge(d5,5);badge(d7,7);
   workstation(d3,3);coffee(d3);vending(d3,26.078,21.764,PI,'D3 · 冰饮机',0x2b9f94);
   workstation(d2,2);seat(d2,0,27.364,16.753,PI,'D2 · 廊下长椅');
   vending(d2,6.03,-26.824,0,'D2 · 冰饮机',0x247fa9);
   workstation(d4,4);seat(d4,0,24.085,24.369,PI,'D4 · 取件长椅');
   vending(null,...gp(27,1152,464),PI,'C7 · 运动补给',0x268880);
   rack(...gp(27,1544,509),-HPI,'D6');
   rack(...gp(27,1543,314),-HPI,'D1',false);
   rack(...gp(27,1251,569),HPI,'C11');
   seat(null,0,...gp(27,1510,537),HPI,'D3 · 街角长椅');
   seat(null,0,...gp(27,1580,655),0,'D7 · 午休长椅');
   seat(null,0,...gp(27,1039,382),0,'C2 · 林下长椅');
   seat(null,0,...gp(27,1153,605),-HPI,'C6 · 读书长椅');
   seat(null,0,...gp(27,1154,443),-HPI,'C7 · 银杏长椅');
   locker(d4);badge(d4,4);if(typeof WestHall!=='undefined')WestHall.install(d4,frame,cup,succulent,seat);
   vending(d4,6.03,-26.824,0,'D4 · 冰饮机',0x217982);
   for(let b of low){
      shelf(b);
      plant(b,0,4.572,-26.712,.043,1.344);plant(b,0,9.887,-26.784,.043,1.319);
      if(b!==d4){
        badge(b,b===d2?2:3);
        const d=local(b,25.276,-30.319),{p,f}=d;
        const reception=p(0,'wallInner',0,.593,0,4.018,1.173,1.146,0x976b4a,51);
        f(reception,0,1.183,0,4.173,.097,1.249,0xe9e2cd);
        f(reception,0,.906,.591,3.83,.059,.116,0xffd18e,7);
        for(let s of [-1,1])f(reception,s*.955,1.432,.078,.754,.478,.089,dark);
        f(reception,0,.651,.613,1.553,.392,.063,0xffffff,115+(b===d2?2:3));
        plant(b,0,22.48,-30.125,.039,1.749)
      }
   }
   for(let i=0;i<3;i++){
      const b=high[i],d=local(b,-17.867,5.764,-HPI),{p,f}=d;
      const sign=p(0,'wallInner',0,.565,0,2.594,1.119,.889,Hcol[i]);
      f(sign,0,1.149,0,2.751,.102,.937,ivory);
      f(sign,0,.756,.462,1.677,.449,.079,0xffffff,120+i);
      f(sign,0,.225,.457,2.461,.043,.095,amber,7);
      for(let s of [-1,1]){
         const gate=local(b,-16.668,s*2.71,-HPI),o=gate.p(0,'trim',0,.57,0,.288,1.113,1.335,ice,5);
         gate.f(o,0,1.11,0,.294,.123,1.376,iron);
         gate.f(o,0,1.19,.457,.228,.055,.261,mint,7);
         gate.f(o,0,.772,.653,.226,.136,.048,mint,7);
         seat(b,0,7.276,s*8.569,s>0?PI:0);
         plant(b,0,9.127,s*8.714,.042,1.31)
      }
      const panda=frame(b,-17.943,5.198,-HPI),t=panda.box;
      t(sign,0,1.371,0,.255,.249,.211,0xf4f0dc);t(sign,0,1.591,.016,.324,.254,.238,cream);
      t(sign,0,1.551,.146,.067,.051,.031,coal);
      for(let s of [-1,1]){
        t(sign,.126*s,1.726,.021,.097,.114,.101,coal);t(sign,.081*s,1.621,.143,.079,.096,.029,coal,0,.36*s);
        t(sign,.071*s,1.632,.159,.025,.028,.021,cream,7);t(sign,.148*s,1.4+s*.05,.019,.102,.171,.108,coal,0,s<0?.376:-.843);
        t(sign,.072*s,1.293,.074,.123,.091,.156,coal)
      }
   }
   if(typeof fitout==='function')fitout();
   // Both sides of each station are accessible. Board the bicycle where it stands.
   rack(...gp(27,1424.15,675.93),PI,'D4 西门');
   rack(...gp(27,1547.86,691.52),0,'D7 林荫道');
   seat(null,0,...gp(27,1590.143,699.944),-HPI,'D7 · 木樨小径')
 }

 // Office fit-out. Structural parts and interaction faces always exist.
 // Only nearby seat backs, keyboards, cups and desktop details are submitted per frame.
 let smallOffice=null;
 function workIsland(b,l,x,z,a=0,title='',hue=0x598b8d){
   const d=local(b,x,z,a),{p,f}=d,py=l?l*b.step:.038;
   const [X,Z]=d.uv();
   const split=abs(sin(2*d.A))>.237,owners=[];
   const width=split?1.941:5.823;
   for(let k of split?[-1,0,1]:[0]){
      const x0=k*width,[px,pz]=d.uv(x0);
      const piece=anchor(b,'wallInner',px,py+.627,pz,abs(cos(d.A))*width+abs(sin(d.A))*1.481,
          1.254,abs(cos(d.A))*1.481+abs(sin(d.A))*width,wood,l);
      owners.push(piece);
      const d4=b===low[2];
      f(piece,x0,py+.732,0,width+.004,.082,1.493,d4?0xf0d9bd:l%3?0xd7c5aa:0xe2dfd2,51);
      f(piece,x0,py+(d4?.905:1.031),0,width,d4?.281:.509,.088,hue);
      if(split)f(piece,x0+k*.565,py+.366,0,.462,.714,1.276,k?0x9cabb0:0x596979,5);
      else{
         for(let k of [-1,1]){
           f(piece,2.592*k,py+.366,0,.529,.714,1.276,d4?0xb98258:0x9cabb0,d4?51:5);
           if(d4)for(let s of [-1,1])for(let j=0;j<3;j++){
              f(piece,2.592*k,py+.154+j*.207,s*.637,.489,.193,.038,0xc59369,51);
              f(piece,2.592*k,py+.196+j*.207,s*.662,.158,.022,.025,dark)
           }
         }
         f(piece,0,py+.464,0,4.821,.323,.19,0x536370)
      }
   }
   const o=owners[split?1:0];
   extras.push({o,owners:split?owners:null,x:X,z:Z,y:py,a:d.A,hue,key:extras.length,service:!!title});
   if(title){
      f(o,0,py+1.11,.359,.072,.681,.088,matte);
      f(o,-.167,py+1.249,.292,.86,.476,.077,dark);
      f(o,-.167,py+1.249,.356,.795,.426,.051,0xffffff,190);
      f(o,.494,py+1.227,.317,.422,.613,.089,matte,4,-.213);
      f(o,.489,py+1.227,.373,.393,.571,.032,0xffffff,190,-.213);
      f(o,-.159,py+.817,.618,.51,.093,.166,0x607483);
      f(o,0,py+.74,.756,1.769,.056,.036,0x71fbe5,7);
      f(o,.687,py+1.517,.432,.059,.033,.059,amber,7);
      d.stop(o,'desk',title,py+1.257,.716,2.047,split?1.543:1.157,-.155,{level:l+1,py})
   }
   return o
 }
 function detailOffices(view){
   if(!extras.length)return;
   if(!smallOffice)smallOffice=new Batch(cube,4096,true,false,false);
   for(let d of extras){
     if(!d.owners&&(d.o.dead||d.o.falling)||view.y<d.y-.93||view.y>d.y+4.882)continue;
     const dx=d.x-view.x,dz=d.z-view.z,dist=dx*dx+dz*dz;
     if(dist>1385)continue;
     const co=cos(d.a),si=sin(d.a);
     function f(u,y,v,w,h,t,c,tex=4,ang=0,rx=0){
        form(null,d.x+u*co+v*si,d.y+y,d.z+v*co-u*si,w,h,t,c,tex,d.a+ang,rx,0,1,1,1,smallOffice)
     }
     for(let i=-1;i<=1;i++)for(let s of [-1,1]){
       if(i===0&&d.service&&s===1||d.owners&&(d.owners[i+1].dead||d.owners[i+1].falling))continue;
       const x=i*1.875,seed=(d.key*11+(i+1)*3+(s>0?0:4))%16;
       const z=s*(1.14+seed*.013),yaw=.081*(seed%5-2);
       const d4=d.o.b===low[2],c=d4?0x2c3036:seed%4===3?dark:seed%4===2?0x404d58:0x455361;
       f(x,1.199,s*.237,.757,.458,.079,d4&&seed%4?0xc1c5c7:dark);
       f(x,1.205,s*.291,.707,.392,.041,0xffffff,seed===7?202:d4&&seed%3?555:190,s<0?PI:0);
       f(x,.464,z,.62,.172,.543,c,4,yaw);
       f(x,.83,z+.244*s,.636,.683,.108,seed%7===2?d.hue:c,4,yaw,.069*s);
       if(dist>597)continue;
       f(x,.236,z,.107,.379,.119,metal,5);
       f(x,.067,z,.592,.076,.164,matte,5,yaw);
       f(x,.924,s*.211,.067,.293,.064,matte);
       f(x,.811,s*.526,.536,.063,.194,seed%2?0x737d81:0xb7c3c0);
       if(dist>223)continue;
       f(x-.056,.789,s*.53,1.016,.023,.355,dark);
       f(x+.393*s,.825,s*.531,.096,.067,.154,ivory);
       f(x,.985,z+.316*s,.419,.067,.031,d.hue,4,yaw);
       f(x,.07,z,.579,.071,.124,matte,5,yaw+HPI);
       f(x,1.248,z+.296*s,.383,.166,.141,matte,4,yaw);
       if(d4&&dist<138){
         // Seats get padded arms at conversational distance. Staggered
         // accessories break the long banks into distinct work spaces.
         for(let k of [-1,1]){
           f(x+k*.302,.602,z,.052,.264,.076,c,4,yaw);
           f(x+k*.307,.724,z,.071,.05,.343,matte,4,yaw)
         }
         if(seed%4===2){
           f(x+.562,1.087,s*.31,.369,.551,.071,matte,4,-s*.194);
           f(x+.555,1.091,s*.359,.323,.489,.018,0xffffff,190,(s<0?PI:0)-s*.194)
         }
         if(seed%5===1){
           f(x-.059,.955,z+s*.293,.459,.492,.089,seed%3?0xb3c6c4:0xcb8a65,4,yaw,s*.097);
           f(x-.062,1.169,z+s*.229,.486,.099,.221,seed%3?0xb3c6c4:0xcb8a65,4,yaw)
         }
       }
       if(seed%4===0){
         f(x-.671,.857,s*.304,.351,.174,.388,0xac6749);
         f(x-.671,1.044,s*.305,.415,.257,.369,0x4a9764,52,.346);
         f(x-.607,1.212,s*.324,.222,.229,.194,0x8bba59,52,-.387)
       }else if(seed%4===1){
         for(let j=0;j<3;j++)f(x+.667,.801+j*.056,s*.337,.349,.054,.429,j===0?d.hue:j===1?amber:ivory,4,j*.082)
       }else{
         f(x-.599,.864,s*.412,.161,.176,.147,seed%3?ivory:gold);
         f(x-.599,.933,s*.412,.177,.051,.167,seed%3?d.hue:matte);
         f(x-.599,.953,s*.412,.11,.023,.098,0x644337)
       }
     }
   }
 }
 function meeting(b,l,x,z,hue,alt=false){
    const Y=l*b.step,H=b.step-.27,d=local(b,x,z),{p,f}=d;
    const wall=p(l,'wallInner',0,Y+H*.5,5.086,13.89,H,.184,0x556777,48);
    for(let i=-5;i<=5;i++)f(wall,i*.892,Y+H*.5,4.941,.812,H-.066,.141,i%2?0x987354:0x976747,51);
    f(wall,0,Y+1.972,4.764,4.098,2.414,.18,matte);
    f(wall,0,Y+1.992,4.642,3.994,2.282,.091,0xffffff,alt?203:202,PI);
    f(wall,0,Y+.682,4.736,4.627,.128,.464,0xcfcfc9);
    f(wall,0,Y+3.351,4.812,5.033,.087,.276,lit,7);
    function partition(q,w){
       const h=H-.29;
       const o=q.clear(l,'wallInner',0,Y+h*.5,0,w,h,.078);
       for(let i of [-1,0,1])q.f(o,w*i*.499,Y+h*.5,0,.078,h,.093,matte);
       q.f(o,0,Y+.103,0,w+.017,.206,.106,0x344550,4);
       q.f(o,0,Y+h+.098,0,w+.05,.298,.132,metal,4);
       q.f(o,0,Y+1.344,0,w+.015,.149,.074,0xb7cacb);
       q.f(o,0,Y+1.466,0,w+.016,.046,.089,hue)
    }
    for(let s of [-1,1]){
       partition(local(b,x+6.892*s,z,HPI),10.173);
       partition(local(b,x+4.021*s,z-5.034),5.762)
    }
    const gate=p(l,'trim',0,Y+(H+2.662)*.5,-5.027,2.41,H-2.665,.14,hue);
    f(gate,0,Y+2.682,-5.064,2.393,.062,.154,lit,7);
    f(gate,0,Y+3.097,-5.118,1.74,.682,.092,dark);
    f(gate,0,Y+3.097,-5.193,1.605,.601,.073,0xffffff,202,PI);
    const table=p(l,'wallInner',0,Y+.688,.057,6.832,.146,2.246,0xcca27c,51);
    f(table,0,Y+.777,.053,5.844,.033,.331,matte);
    for(let s of [-1,1]){
       f(table,s*2.413,Y+.367,.029,.393,.709,1.726,matte);
       for(let k=-2;k<=2;k++){
          const x=k*1.363;
          const chair=p(l,'bench',x,Y+.462,.031+s*1.758,.735,.146,.662,k%2?hue:0x455361);
          f(chair,x,Y+.24,.033+s*1.762,.161,.476,.162,metal,5);
          f(chair,x,Y+.079,.033+s*1.763,.666,.074,.523,matte,5);
          f(chair,x,Y+.893,.033+s*2.023,.719,.812,.142,k%2?hue:matte,4,0,.093*s);
          if(k%2===0){
            f(table,x,Y+.791,s*.749,.535,.039,.325,0xa2afb6,5);
            f(table,x,Y+.957,s*.574,.534,.344,.036,dark,4,0,-s*.216);
            f(table,x,Y+.966,s*.599,.446,.286,.038,0xffffff,190,s<0?PI:0,-.216)
          }else f(table,x,Y+.862,s*.694,.175,.202,.153,ivory)
       }
    }
    f(table,0,Y+3.32,.054,6.321,.148,.521,matte);
    f(table,0,Y+3.251,.054,6.212,.082,.479,lit,7);
    for(let k of [-1,1])f(table,k*2.532,Y+(H+3.331)*.5,.057,.039,H-3.284,.042,matte);
    return wall
 }

 function teaWall(b,l,x,z,a,hue){
   const Y=l*b.step,d=local(b,x,z,a),{p,f}=d;
   const o=p(l,'wallInner',0,Y+1.481,-.473,5.576,2.973,.161,0xe0cbb0,48);
   const counter=p(l,'wallInner',0,Y+.493,-.038,5.571,.972,.795,hue);
   f(counter,0,Y+1.007,0,5.731,.113,.939,0xe7e4db,48);
   f(counter,0,Y+.876,.369,5.418,.047,.052,0xd8e8de);
   for(let i=-3;i<=3;i++){
      const u=i*.782;
      f(o,u,Y+2.422,-.17,.758,.817,.419,i%2?0xb6885c:0xb9946e,51);
      f(o,u,Y+2.102,.061,.259,.037,.081,metal,5);
      f(counter,u,Y+.483,.357,.738,.677,.087,i%2?hue:0x31645e)
   }
   f(o,0,Y+1.99,-.082,5.434,.061,.145,0xffe6b1,7);
   f(counter,.628,Y+1.084,0,1.181,.048,.58,0x8597a1,5);
   f(counter,.628,Y+1.115,0,1.016,.04,.482,0x516c7a);
   f(counter,.632,Y+1.315,-.269,.087,.507,.086,alum,5);
   f(counter,.632,Y+1.547,-.095,.087,.074,.414,alum,5);
   f(counter,-1.822,Y+1.305,-.134,.75,.476,.411,dark);
   f(counter,-1.822,Y+1.593,-.059,.79,.182,.596,matte);
   f(counter,-1.822,Y+1.578,.256,.539,.071,.036,ice,7);
   f(counter,-1.822,Y+1.212,.129,.196,.264,.202,ivory);
   for(let j=0;j<3;j++){
      let u=1.96+.25*j;
      f(counter,u,Y+1.178,.125,.177,.244,.171,(j===1?hue:lit));
      f(counter,u,Y+1.328,.125,.189,.085,.18,0x9b603f)
   }
   for(let k of [0,1]){
      f(o,-.59,Y+1.252+k*.215,-.228,.694,.061,.372,wood,51);
      for(let j=0;j<3;j++)f(o,-.84+j*.248,Y+1.357+k*.215,-.214,.176,.154,.154,j?amber:ivory)
   }
   return o
 }
 function printer(b,l,x,z,a,hue){
   const d=local(b,x,z,a),{p,f}=d,Y=l*b.step;
   const o=p(l,'wallInner',0,Y+.554,0,.972,1.101,.787,0xc9d2cd,5);
   for(let i=0;i<3;i++){
      f(o,0,Y+.192+i*.211,.395,.917,.183,.047,0xa6b5b8);
      f(o,0,Y+.243+i*.211,.423,.288,.047,.019,matte)
   }
   f(o,0,Y+.864,.348,.869,.212,.147,matte);
   f(o,-.066,Y+.84,.412,.646,.096,.453,ivory);
   f(o,-.021,Y+1.138,.025,1.092,.077,.889,matte,5);
   f(o,-.017,Y+1.236,-.019,.956,.13,.762,ivory);
   f(o,-.031,Y+1.329,-.011,.646,.058,.503,metal,5);
   f(o,.277,Y+1.196,.481,.32,.166,.093,dark,4,0,-.627);
   f(o,.277,Y+1.225,.538,.243,.099,.044,ice,7,0,-.627);
   const cupboard=p(l,'wallInner',-1.617,Y+.504,-.062,1.738,.984,.651,hue,51);
   f(cupboard,-1.617,Y+1.028,-.062,1.791,.111,.697,cream);
   for(let j=0;j<5;j++){
     const u=-1.229-j*.163;
     f(cupboard,u,Y+1.361,-.128,.136,.556,.453,j%2?0x6587a8:0x3c576b);
     f(cupboard,u,Y+1.414,.114,.091,.272,.025,ivory)
   }
   return o
 }
 function cafeTables(b){
   const d=local(b,22.619,22.844,PI),{p,f}=d;
   const s=p(0,'wallInner',0,1.767,0,5.038,3.516,.285,0x2d4944);
   f(s,0,2.56,.171,4.741,1.249,.127,0xffffff,234);
   for(let k=0;k<2;k++){
     f(s,0,1.016+k*.411,.341,4.799,.088,.414,wood,51);
     for(let i=-7;i<=7;i++)if(abs(i)>2)f(s,i*.299,1.225+k*.426,.359,.186,i%3?.319:.227,.222,[0xb87839,amber,ivory,0xa0b6b6][(i+7+2*k)%4])
   }
   for(let i=0;i<7;i++){
      const x=(i%3)*5.128+8.013,z=26.05+floor(i/3)*4.068;
      const q=local(b,x,z),table=q.p(0,'wallInner',0,.775,0,1.361,.094,1.355,0xd2ae7f,51);
      q.round(table,0,.416,0,.229,.742,.231,matte,5);
      q.round(table,0,.887,0,.273,.163,.27,ivory);
      q.f(table,0,1.049,0,.347,.25,.371,0x4a8250,52,.272);
      for(let s of [-1,1]){
        const c=q.p(0,'bench',s*1.122,.478,0,.667,.104,.684,mint);
        q.f(c,s*1.122,.272,0,.181,.471,.177,matte);
        q.f(c,s*1.372,.804,0,.136,.631,.678,mint)
      }
   }
 }
 function fitout(){
   cafeTables(low[1]);
   for(let i=0;i<low.length;i++){
     const b=low[i],no=i+2;
     if(no===4)D4Office.install(b,local,workIsland,seat,plant,printer,teaWall);
     // D2 and D3 retain their cross aisles. Keep the D4 west lift exits clear.
     if(no!==4)for(let k=0;k<4;k++){
       const x=-25.817+7.37*k;
       workIsland(b,0,x,-29.867,0,'',Dcol[i]);
       workIsland(b,0,x,29.346,0,'',Dcol[i])
     }
     if(no!==4)for(let z of [-16.275,-7.918,4.876,13.914])workIsland(b,0,-25.631,z,HPI,'',Dcol[i]);
     for(let x of [8.03,16.31,24.618])if(i!==1&&no!==4)workIsland(b,0,x,30.882,0,'',Dcol[i]);
     for(let s of [-1,1]){
       seat(b,0,no===4&&s>0?-15.601:-18.612,s*4.336,HPI);
       plant(b,0,no===4?-15.517:-18.572,s*6.103,.043,1.57);
       plant(b,0,18.541,s*16.778,.043,1.591)
     }
     for(let l=no===4?2:1;l<=4;l++){
       const Y=l*b.step,accent=[0x468d89,0x547993,0x6b9668,0xb98454][(l+i)%4];
       const title='D'+no+' · '+(l+1)+'F ';
       workIsland(b,l,8.277,-22.682,0,title+'协作工位',accent);
       for(let k=0;k<5;k++){
          const x=-25.566+k*8.116;
          workIsland(b,l,x,-31.671,0,'',accent);
          const byLift=no===4&&k===1;
          if(k<4)workIsland(b,l,x,byLift?-27.886:-22.682,0,'',accent);
          workIsland(b,l,x,byLift?27.782:23.19,0,'',accent);
          workIsland(b,l,x,31.275,0,'',accent)
       }
       for(let s of [-1,1]){
         workIsland(b,l,-25.768,s*12.119,HPI,'',accent);
         workIsland(b,l,no===4?-14.52:-15.481,s*13.462,HPI,'',accent);
         plant(b,l,-23.017,s*6.636,Y,1.492)
       }
       meeting(b,l,20.155,26.856,accent,(l+i)%2===1);
       teaWall(b,l,-12.623,-4.622,-HPI,accent);
       printer(b,l,-12.916,5.883,-HPI,accent);
       seat(b,l,-28.926,l%2?-3.627:3.627,-HPI,title+'西窗长椅',false,wood);
       seat(b,l,-27.042,l%2?3.664:-3.664,HPI,null,false,accent);
       for(let k of [-1,1]){
          plant(b,l,20.263+k*7.751,21.844,Y,1.668);
          plant(b,l,14.123+k*3.932,-30.981,Y,1.463)
       }
       if(l===4){
          const reading=local(b,25.249,-31.985),p=reading.p(l,'wallInner',0,Y+1.097,0,6.431,2.168,.519,0x6e493a,51);
          for(let j=0;j<4;j++){
             reading.f(p,0,Y+.122+j*.51,.184,6.476,.081,.412,0xd6b480);
             for(let k=0;k<18;k++){
                let u=-2.901+k*.339,h=.294+.031*((3*k+2*j)%5);
                reading.f(p,u,Y+.17+j*.51+h*.5,.281,.276,h,.286,[0xb47a49,0x629788,cream,0x547897,metal][(j+3*k)%5])
             }
          }
          for(let s of [-1,1])seat(b,l,25.236+s*1.497,-29.609,PI)
       }else workIsland(b,l,25.346,-30.827,0,'',accent);
     }
     for(let l=0;l<=4;l++){
       const Y=l*b.step;
       // Direction band and a small wayfinding map by the lift, attached to its shaft.
       const way=local(b,15.622,-26.743),owner=b.all.find(o=>o.l===l&&o.type==='core'&&abs(o.z-(b.z-29.603))<.03);
       if(owner){
          way.f(owner,-1.683,Y+1.678,.179,.802,1.286,.092,0xffffff,237);
          mapHere(way,owner,-1.683,Y+1.678,.225,.802,1.286,1,150,157+i*121);
          way.f(owner,1.637,Y+1.508,.194,.872,.39,.129,dark);
          flatNumber(way,owner,(l+1)+'F',1.637,Y+1.515,.281,.277)
       }
     }
   }
   for(let i=0;i<high.length;i++){
      const b=high[i],no=5+i;
      for(let l=0;l<=16;l++){
         const Y=l?l*b.step:.039,accent=[0x71958c,0x547a98,0x977a54][(i+l)%3];
         for(let s of [-1,1]){
            for(let j=0;j<3;j++){
               const service=s<0&&j===0&&(l===1||l===3||l===5);
               if(l===0&&j<2)continue;
               workIsland(b,l,-.748+j*8.155,s*6.462,s>0?PI:0,service?'D'+no+' · '+(l+1)+'F 双屏工位':'',accent)
            }
         }
         if(l===0)continue;
         if(l%4===1)printer(b,l,22.859,1.903,-HPI,accent);
         if(l%4===2)teaWall(b,l,22.721,1.671,-HPI,accent);
         if(l===16){
           seat(b,l,-14.857,-8.335,PI+.73,'D'+no+' · 17F 落日长椅',true,0xa26a45);
           for(let k=0;k<2;k++)plant(b,l,-21.841+k*2.219,-9.031,Y,1.583)
         }else if(l%2===0)seat(b,l,-17.538,7.277,PI);
      }
   }
 }

 // Hardscape and softscape use the same calibrated map as the road renderer.
 // The park layers never cover the road surface except for the marked foot crossings.
 function groundPlan(g,x0,z0,x1,z1,radar){
    // This bay is painted on the same sparse surface as the surrounding verge.
    // The ground tiler removes the actual paint when a slab is broken.
    if(x0<gx(27,960)&&x1>gx(27,947)&&z0<gz(27,-43)&&z1>gz(27,-58)){
       g.save();g.translate(gx(27,954.17),gz(27,-50.83));g.rotate(3-PI);
       g.fillStyle=radar?'#525e65':'#9f9f95';g.fillRect(-2.028,-3.744,5.645,7.488);
       if(!radar){
          g.strokeStyle='#edebcf';g.lineWidth=.117;g.beginPath();
          g.moveTo(1.661,-3.374);g.lineTo(-1.661,-3.374);g.lineTo(-1.661,3.374);g.lineTo(1.661,3.374);g.stroke();
          g.fillStyle='#e2b358';g.fillRect(-1.17,-2.964,2.34,.27)
       }
       g.restore()
    }
    // The bridge heads and their signed walks are all painted on terrain.
    // Crossings are centred on the surveyed centreline and stop at each kerb.
    if(x1>gx(27,1511)&&x0<gx(27,1851)&&z1>gz(27,714)&&z0<gz(27,1099)){
       g.save();g.translate(gx(27,0),gz(27,0));g.scale(.8,.8);
       g.lineJoin='round';g.lineCap='butt';
       const route=(p,w=5.15,b=false)=>{
          const line=(color,n)=>{
             g.beginPath();for(let q of p)g.lineTo(...q);
             g.lineWidth=n;g.strokeStyle=color;g.stroke()
          };
          line(radar?'#425d57':'#9c927b',w+.478);line(radar?'#5c756b':b?'#c3b498':'#c5c1ad',w);
          if(!radar)line(b?'#ecddba':'#d5aa61',b?.307:.478)
       };
       const stripes=(x,z,a,w,steps)=>{
          if(radar)return;
          g.save();g.translate(x,z);g.rotate(-a);g.fillStyle='#e4e3d4';
          for(let j=0;j<steps;j++)g.fillRect(-2.787,w*((j+.288)/steps-.5),5.574,w/steps*.474);
          g.restore()
       };
       // Short crossing from the driveway, then a sweep behind the jump line.
       route([[1534.355,719.871],[1534.197,724.641]],5.66);
       stripes(1534.355,729.38,.1038,8.052,9);
       route([[1535.062,734.124],[1537.278,741.778],[1541.715,749.227],[1548.718,753.422],[1577.49,753.333]],5.531);
       route([[1541.715,749.227],[1544,761.7],[1551.917,771.888],[1593.977,773.01],[1620.36,775.872],[1642.35,775.742],[1670.364,780.193],[1683.125,784.237],[1693.1,790.436],[1705.12,793.11],[1718.967,796.16],[1748.667,796.342],[1787.292,801.997],[1809.753,801.241],[1822.343,800.65],[1827.472,799.773],[1830.461,800.154]],4.815,true);
       route([[1577.49,753.333],[1596.77,754.775],[1611.99,757.985],[1620.36,775.872]],4.186,true);
       // Bridge-side forecourt and an outlet to the north-bank park.
       route([[1824.882,769.169],[1826.352,774.541],[1829.542,781.74],[1833.364,788.906]],4.362,true);
       stripes(1832.74,794.271,-.1359,7.83,9);
       route([[1832.044,799.381],[1829.29,802.698]],6.132);
       route([[1814.06,1055.818],[1810.216,1060.44],[1805.222,1063.07],[1795.033,1069.051],[1794.978,1072.394]],6.263,true);
       stripes(1799.469,1083.859,.3743336,18.652,17);
       route([[1803.885,1095.101],[1805.816,1099.987]],5.516);
       g.restore()
    }
    if(x1<gx(27,926)||x0>gx(27,1643)||z1<gz(27,117)||z0>gz(27,791))return;
    const scale=gx(27,2)-gx(27,1);
    const rect=(x,z,w,d,c,a=0)=>{
       g.fillStyle=c;
       if(!a)g.fillRect(x-w*.5,z-d*.5,w,d);
       else{g.save();g.translate(x,z);g.rotate(-a);g.fillRect(-w*.5,-d*.5,w,d);g.restore()}
    };
    const stroke=(p,c,w)=>{
       g.beginPath();for(let q of p)g.lineTo(...q);
       g.lineWidth=w;g.strokeStyle=c;g.stroke()
    };
    const paving=radar?'#52616a':'#b4afa5',dark=radar?'#425563':'#8e9290',edge=radar?'#505e60':'#d0c8b5';
    const lawn=radar?'#385b45':'#7c9a50',hedge=radar?'#2b503f':'#597938';
    const path=(x,z,w,d,dir=0)=>{
       rect(x,z,w,d,dark);
       rect(x,z,w-.74,d-.74,paving);
       if(!radar){
          const horizontal=w>d;
          if(!horizontal){
             rect(x+dir,z,.49,d-.22,'#d5b170');
             for(let j=z-d*.5+3.4;j<z+d*.5;j+=6.2)rect(x,j,w,.21,edge)
          }else{
             rect(x,z+dir,w-.22,.49,'#d2ae71');
             for(let j=x-w*.5+3.4;j<x+w*.5;j+=6.2)rect(j,z,.21,d,edge)
          }
       }
    };
    function garden(x,z,w,d){
       rect(x,z,w,d,edge);rect(x,z,w-1.14,d-1.14,hedge);
       rect(x,z,w-2.703,d-2.703,lawn)
    }
    function zebra(u,v,turn=false,w=10.974){
       if(radar)return;
       for(let k=-4;k<=4;k++)rect(u+(turn?0:k*w*.111),v+(turn?k*w*.111:0),turn?5.511:w*.048,turn?w*.048:5.511,'#dbdac7')
    }
    g.save();g.translate(gx(27,0),gz(27,0));g.scale(scale,scale);
    g.lineCap='butt';g.lineJoin='round';
    if(x1>gx(27,1377)){
      path(1534.355,515.229,6.543,411.821,.071);
      for(let [v0,v1] of [[306.25,471.774],[480.235,608.798],[617.211,722.024]]){
         path(1515.563,(v0+v1)*.5,6.61,v1-v0,-.136);
         for(let u of [1397.951,1412.59])path(u,(v0+v1)*.5,u<1400?4.88:5.87,v1-v0)
      }
      for(let z of [302,476,613]){
         path(1464.134,z+6.604,109.041,4.767);
         if(z>302)path(1464.134,z-6.604,109.041,4.767)
      }
      for(let [i,z] of [397,534,670].entries()){
        const length=i>0?99.9:115;
        rect(1463.554,z+49.42-length*.5,97.71,length,paving);
        rect(1463.003,z,85.611,91.012,dark);
        rect(1463.288,z,84.332,89.22,paving);
        rect(1487.428,z,60.13,37.761,'#a09c93');
        rect(1485.342,z,47.33,36.479,paving);
        for(let s of [-1,1]){
          garden(1474.963,z+s*9.687,24.417,12.719);
          garden(1498.789,z+s*9.687,12.575,12.719);
          path(1489.061,z+s*31.665,46.331,7.535);
          path(1514.827,z+s*27.104,8.037,6.181);
          zebra(1525,z+s*27.104);
          if(s>0)rect(1535.678,z+27.104,7.882,6.397,paving)
        }
        path(1487.371,z,60.582,5.477);
        if(i!==2){
           garden(1422.896,z-21.912,10.17,33.117);
           garden(1422.896,z+21.402,10.021,34.213)
        }else garden(1422.896,z-20.76,10.11,32.388);
        for(let d of [-1,1]){
           rect(1513.746,z+d*27.104,6.616,7.12,edge);
           rect(1512.171,z+d*27.104,4.31,6.762,'#828992')
        }
      }
      // Connect both side doors to the perimeter walk, leaving the south drive open.
      path(1423.763,670,22.642,6.184);
      path(1464.016,719.458,104.981,5.163);
      path(1470.824,716.254,6.981,6.588);
      garden(1422.896,694.865,10.118,24.789);
      garden(1435.481,726.425,31.67,5.688);
      garden(1459.419,725.829,13.974,4.687);
      rect(1424.08,677.153,8.67,8.434,dark);
      if(!radar){
        for(let v of [674.717,678.331])rect(1424.08,v,8.636,.296,edge);
        rect(1470.834,716.354,8.251,1.136,edge)
      }
      g.save();g.beginPath();g.rect(1531.151,287.923,103.481,433.322);g.clip();
      for(let [i,z] of [340,479,614].entries()){
        const a=.73;
        rect(1590,z,84.271,49.592,paving,a);rect(1590,z,79.652,45.782,dark,a);
        rect(1590,z,78.41,44.31,paving,a);
        stroke([[1537.272,z+27.153],[1553.408,z+27.153],[1569.68,z+13.864]],edge,7.38);
        stroke([[1537.212,z+27.153],[1553.408,z+27.153],[1569.68,z+13.864]],dark,.411);
        path(1626.936,z-24.011,15.038,6.137);
        garden(1608.878,z+35.93,42.516,26.108);
        garden(1552.53,z-7.662,21.041,34.429);
        const v=z+65.62;
        path(1585.481,v,96.116,5.364);
        if(!radar&&i!==2){
          rect(1554.326,v+14.662,31.852,16.244,'#777f80');
          for(let k=-3;k<=3;k++)rect(1554.326+k*4.733,v+18.407,.188,8.42,edge);
          rect(1554.326,v+22.441,28.494,.207,edge)
        }
      }
      // Continue the second crossing into a pocket garden. Split for the tower
      // and its east gate at the long bend, with no kerb across the bike route.
      const lane=(points,w)=>{
         stroke(points,dark,w+.946);stroke(points,paving,w);
         if(!radar)stroke(points,'#e1bb77',.451)
      };
      const island=(points,color)=>{
         g.beginPath();for(let p of points)g.lineTo(...p);g.closePath();
         g.fillStyle=radar?lawn:color;g.fill();g.strokeStyle=hedge;g.lineWidth=.876;g.stroke()
      };
      island([[1541,704],[1559,704],[1576,707.24],[1580,709.77],[1578,716.22],[1542,715.66]],'#86a760');
      island([[1589,706.5],[1604,688],[1612,685.3],[1629.1,685.3],[1629.1,714.5],[1599,713.9]],'#79994e');
      island([[1570.1,684.859],[1589.7,684.859],[1582.691,693.756],[1570.795,692.908]],'#86a658');
      garden(1549.87,658.871,18.357,17.983);
      rect(1547.774,691.334,8.843,7.742,dark);
      if(!radar)for(let v of [689.369,693.242])rect(1547.774,v,8.833,.262,edge);
      rect(1588.323,699.894,5.67,5.618,paving);
      lane([[1565.114,659.196],[1572.6,657.56],[1583.6,657.56]],3.883);
      lane([[1561.8,697.58],[1563.41,682],[1563.4,669.681],[1566.337,655.483],[1566.144,649.061],[1562.33,637.4],[1561.93,634.506]],4.68);
      lane([[1537.021,697.104],[1553.781,697.104],[1561.8,697.58],[1574.37,700.4],[1581.5,699.95],[1587.89,696.34],[1597.04,685.67],[1603,681.05],[1610,679.62],[1634.85,679.62]],5.114);
      g.restore();
      // D4 kerbs and entrance aprons. The colours are drawn into the same
      // destructible surface as the street, with no collider on the path.
      function apron(x,z,w,d){
         rect(x,z,w,d,dark);
         if(radar)return;
         const nx=round(w/1.68),nz=round(d/1.151);
         for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
            rect(x+w*((i+.5)/nx-.5),z+d*((j+.5)/nz-.5),w/nx-.085,d/nz-.077,
              ['#b6b4ae','#bdbab0','#b3b2af','#c1bdb4'][(i*7+j*j+2*j)%4])
         }
         for(let side of [-1,1])rect(x,z+side*(d*.5-.217),w,.284,'#747675')
      }
      apron(1514.269,642.898,8.992,12.158);
      apron(1425.464,670,14.163,7.528);
      if(!radar){
         rect(1515.427,642.901,.43,12.262,'#d4ac68');
         rect(1516.918,642.902,3.337,.565,'#e0bf78');
         for(let sign of [-1,1]){
            rect(1517.994,642.90+2.381*sign,.542,3.563,'#daba77');
            rect(1518.639,642.90+3.871*sign,.411,4.11,edge)
         }
      }
      // The west footpath goes behind the parking bays, connecting both
      // crossings and the garden path. All paint lives on the terrain.
      {
         const {left:L,right:R,start:V,step:S,slope:K,count:N}=d4Apron;
         const d=(R-L)*K,far=V+S*N,tail=far+d;
         g.save();g.translate(2*d4Apron.axis,0);g.scale(-1,1);
         // Keep the ramp mouth and the bicycle rack open. The pavement
         // follows the tail of the row and then returns to the existing walk.
         rect(1412.59,695.582,5.87,42.337,paving);
         lane([[1412.59,670.684],[1416.22,671.768],[1421.19,674.741],
               [1421.19,tail-.371],[1412.59,719.368]],2.651);
         const ink='#f2efd8';
         const asphalt=(q,c)=>{g.beginPath();for(let p of q)g.lineTo(...p);g.closePath();g.fillStyle=c;g.fill()};
         asphalt([[L,674.328],[1416.629,674.328],[1416.629,V],
                  [R,V+d],[R,tail],[L,far]],radar?dark:'#747c81');
         if(!radar){
            rect(1414.225,678.389,4.126,8.122,'#656d72');
            rect(1414.225,674.328,4.321,.205,ink);
            rect(1416.288,678.389,.202,8.122,ink);
            for(let side of [-1,1])rect(1412.162,678.389+side*3.018,.197,2.086,ink);
            stroke([[L,V],[1416.31,V],[R,V+d]],ink,.217);
            // Buffer chevrons at the transition from parallel to angled bays.
            for(let j=1;j<=3;j++){
               const u=L+(R-L)*j/4;
               stroke([[u,V+max(0,(u-1416.31)*d/(R-1416.31))],[u,V+(u-L)*K]],'#e7bf73',.235)
            }
            stroke([[R,V+d],[R,tail]],'#cdcaba',.372);
            for(let j=0;j<=N;j++){
               const v=V+j*S;
               stroke([[L,v],[R,v+d]],ink,.223);
               if(j<N){
                  rect(L,v+.514,.195,1.028,ink);
                  rect(L,v+S-.514,.195,1.028,ink);
                  for(let k of [-1,1])rect(R-.306,v+d+S*.5+k*.963,.397,1.275,'#e1b14d')
               }
            }
         }
         g.restore()
      }
      for(let [u,v] of [[1544,509],[1543,314]])rect(u,v,5,6.4,dark);
      // Road markings live on breakable terrain, below the player and tyres.
      rect(1413.727,670,10.506,6.661,radar?dark:'#777c7d');
      if(!radar){
        for(let j=0;j<9;j++)rect(1408.983+j*1.178,670,.571,6.018,'#e6e4d6');
        rect(1413.748,673.701,9.583,.238,'#e4e3d5');
        rect(1413.748,666.299,9.583,.238,'#e4e3d5')
      }
      for(let z of [476,613])zebra(1425.221,z,true,7.412)
    }
    if(typeof courtPaint==='function'&&x0<gx(27,1414))courtPaint(g,rect,path,stroke,garden,zebra,radar,paving,dark,edge);
    g.restore()
 }

 // Local deterministic planting. No use of global game randomness.
 function grove(u,v,r=1,kind=0,id=27){
    const [x,z]=gp(id,u,v),k=sin(u*18.937+v*61.251),h=5.186*r;
    const t=anchor(null,'tree',x,h*.5,z,.613*r,h,.631*r,0x664938);
    const palettes=[
      [0x356639,0x48783e,0x679345,0x8aad51],
      [0x72672a,0xab8229,0xdbad34,0xffcf53],
      [0x265a41,0x33744e,0x54854c,0x6e9c4d],
      [0x67475d,0xab6978,0xdd92a0,0xffb4ad]
    ];
    const shades=palettes[kind];
    form(t,x,h*.391,z,.366*r,h*.789,.409*r,0x715139,51,0,0,k*.064,1,3,.96,pillars);
    if(id===27&&u>1462&&u<1567&&v>629&&v<715){
      form(t,x+(h*.391-.552)*sin(k*.064),.552,z,.378*r,1.099,.422*r,0xe7e8d9,4,0,0,k*.064,1,1,.98,pillars)
    }
    for(let j=0;j<3;j++){
       const a=j*TAU/3+k;
       form(t,x+.469*r*sin(a),.71*h,z+.466*r*cos(a),.161*r,2.454*r,.16*r,0x74553b,51,a,.53,0,1,3,.93,pillars)
    }
    for(let j=0;j<10;j++){
       const a=j*TAU*.382+k*1.51,q=j>=7?.553:1.119,broaden=kind===1?.787:1;
       const d=(j>=7?1.31:j>=4?1.62:1.335)*r*(1+.112*sin(j*2.73+k));
       const yy=4.448+j*.324+.241*cos(1.3*j+k);
       form(t,x+sin(a)*q*r*broaden,yy*r,z+cos(a)*q*r*broaden,1.416*d*broaden,d*(kind===1?1.556:.987),d*1.201*broaden,shades[j<3?0:j<6?1:j<8?2:3],52,a,.12*k,0,1,1,1,greens)
    }
    return t
 }
 function beds(u,v,w,d,flower=0,r=0,id=27){
   const [x,z]=gp(id,u,v),q=local(null,x,z,r),{p,f}=q;
   const border=p(0,'trim',0,.196,0,w,.392,d,0x98988e,48);
   f(border,0,.366,0,w+.063,.105,d+.06,0xb5b09f,48);
   f(border,0,.551,0,w-.162,.316,d-.162,0x426d34,52);
   const count=max(3,ceil(w/.854));
   for(let i=0;i<count;i++){
     const x=w*(i+.5)/count-w*.5;
     f(border,x,.731+.061*cos(i*94+u),0,w/count-.042,.201,min(d-.272,.923),i%2?0x6f9e41:0x86a843,52);
     if(flower&&i%3!==2){
       f(border,x-.137,.881+.061*cos(i*94+u),.193,.343,.171,.247,flower,4,.213);
       if(i%2===0)f(border,x+.137,.898+.061*cos(i*94+u),-.121,.188,.142,.227,0xffd383,4,.514)
     }
   }
   return border
 }
 function post(u,v,a,small=false){
   const q=local(null,...gp(27,u,v),a),{p,f,round}=q;
   const h=small?3.751:6.126,head=small?.414:1.251;
   const o=p(0,'pole',0,h*.5,0,.143,h,.142,0x354550);
   round(o,0,.382,0,.314,.76,.314,0x586972,5);
   round(o,0,.815,0,.206,.238,.206,alum);
   f(o,0,h-.411,head*.458,.149,.141,1.31*head,matte,5,0,-.659);
   f(o,0,h+.031,head,.487,.161,head+.204,dark);
   f(o,0,h-.076,head,.447,.091,head+.137,lit,7);
   if(typeof lamps!=='undefined'){
      const [x,z]=q.uv(0,head);lamps.push({o,x,z,y:h-.08})
   }
   return o
 }
 // The host owns both the marker and the panel, even on moving floors.
 function mapHere(local,o,u,y,z,w,h,side,x0,y0){
   const x=u+side*(x0/512-.5)*w,Y=y+(.5-y0/512)*h,r=w*.065;
   local.f(o,x,Y,z+side*.009,r*1.52,r*1.52,.011,0xfffdeb,7,0,0,PI*.25);
   local.f(o,x,Y,z+side*.019,r*1.12,r*1.12,.012,0xff4925,7,0,0,PI*.25)
 }
 function parkSign(u,v,a,art,w,h,anchorY=1.366,here=null){
   const d=local(null,...gp(27,u,v),a),{p,f}=d;
   const o=p(0,'trim',0,anchorY,0,w,h,.274,matte);
   for(let s of [-1,1]){
      f(o,0,anchorY,s*.158,w-.105,h-.112,.058,0xffffff,art,s<0?PI:0);
      if(here)mapHere(d,o,0,anchorY,s*.187,w-.105,h-.112,s,...here);
      f(o,s*(w*.5-.117),max(.01,anchorY-h*.5)*.5,0,.166,max(.043,anchorY-h*.5),.159,matte,5)
   }
   f(o,0,anchorY+h*.5,.049,w+.064,.054,.367,metal,5);
   f(o,0,anchorY+h*.5-.052,.136,w-.111,.036,.252,0xffe6a1,7);
   f(o,0,.071,0,w+.271,.142,.603,0xb7b8b5,48);
   return o
 }
 function courtyard(u,z,i){
    const c=i===0?0xe3aa46:i===1?0xf18e53:0xd67e82;
    for(let side of [-1,1]){
       for(let j=0;j<2;j++)grove(1468.762+11.455*j,z+side*9.624,.756+.174*j,(j+i+(side>0?1:0))%3);
       beds(1475.22,z+side*4.621,12.464,1.178,c);
       beds(1499.218,z+side*4.578,7.071,1.122,side>0?c:0xf49159);
       grove(1497.291,z+side*10.352,i===2&&side<0?.687:.813,(i+2)%3);
       const b=seat(null,0,...gp(27,1477.386,z+side*3.146),side>0?PI:0);
       if(i===2)courtProps[side>0?'south':'north']=b;
       post(1464.39,z+side*3.943,side>0?PI:0,true);
       post(1493.925,z+side*3.929,side>0?PI:0,true)
    }
    if(i===2){
       // Low planting along the public edge. Keep the doorway and the red
       // stair rails above the flowers, including from across the street.
       const u=1504.94,v=z-10.861;
       const b=beds(u,v,6.459,1.781,0xf47049,HPI);
       const d=local(null,...gp(27,u,v),HPI);
       for(let j=0;j<5;j++){
          const x=1.194*(j-2),r=j%2?.925:.703;
          d.f(b,x,.877,-.226,1.16,r,.834,0x385b38,52,.032);
          d.f(b,x,.956+r*.404,-.207,.934,r*.446,.744,j%2?0x669145:0x9d4536,52,.11);
          d.f(b,x-.195,1.064+r*.491,-.193,.474,.139,.537,j%2?0x8ab14f:0xe36342,52,.23)
       }
    }
    for(let j of [-1,1]){
       const v=z+j*37.203;
       if(i===2&&j<0){
          parkSign(1514.508,v,HPI,237,1.573,2.073,1.466,[207,403]);
          grove(1512.577,v-10.39,1.018,1);grove(1499.073,v-10.194,.937,2);
          beds(1514.316,v-4.994,5.353,1.067,0xe4885d,HPI)
       }else{
          beds(1514.273,v,4.299,1.118,c,HPI);
          if(j>0||i===0)grove(1514.282,v+4.571,.722,(i+1)%3)
       }
       if(i===2&&j<0)continue;
       const entry=z+j*27.104;
       for(let k of [-1,1]){
         const p=local(null,...gp(27,1514.58,entry+3.981*k));
         const bol=p.p(0,'pole',0,.331,0,.133,.662,.135,0x546675);
         p.round(bol,0,.35,0,.207,.689,.207,0x748589,5);
         p.round(bol,0,.53,0,.212,.093,.211,amber,7)
       }
    }
    for(let z0 of [z-49.379,z-14.575,z+17.281,z+48.543]){
       if(i===2&&z0===z-14.575)continue;
       post(1517.972,z0,HPI)
    }
    for(let v of [z-34.778,z-20.426,z+14.812,z+30.215]){
       if(i===2&&v>z+28)continue;
       grove(1423.471,v,1.09+.178*sin(v),v<z?2:0)
    }
 }
 function streetscape(){
    for(let i=0;i<3;i++){
       const z=[397,534,670][i],t=[340,479,614][i];
       courtyard(1472,z,i);
       for(let j=0;j<3;j++){
          grove(1546.983+(j%2)*8.806,t-20.496+13.452*j,1.121+.088*cos(j+t),j===1?1:(i+2)%3);
          grove(1595.673+13.492*j,t+34.857+3.701*cos(j+t),1.234+.133*sin(j+t),j%2?2:0)
       }
       for(let s of [-1,1]){
          beds(1551.124,t+27.153+s*5.374,8.732,1.44,0xd87a4d);
          post(1541.567,t+27.153+s*5.374,s>0?PI:0,true);
          beds(1605.928,t+35.22+s*10.46,16.754,1.47,s<0?0xe0ad46:0)
       }
       for(let z0 of [t-11.916,t+31.421,t+62.56]){
          post(1532.117,i===2&&z0===t+31.421?z0-8.382:z0,-HPI)
       }
       for(let x of [1558.471,1571.575,1584.779,1597.883,1611.237]){
          grove(x,t+58.45,1.063+.097*sin(x),1)
       }
       if(i<2){
         for(let n=0;n<3;n++)grove(1585.125+16.738*n,t+93.488,1.253,2);
         parkSign(1538.778,t+45.916,-HPI,237,1.433,1.926,1.406,[308,207+121*i])
       }
    }
    for(let i=0;i<29;i++){
       const z=316.465+i*14.371;
       if(abs(z-476)>9&&abs(z-613)>9){
         grove(1391.429,z,1.055+.204*cos(i),i%3===2?1:0);
         if(i%3===0){
            if(z>650&&z<700)post(1416.226,z-4.45,-HPI);
            else post(1410.764,z>700&&z<715?716.25:z,-HPI)
         }
       }
    }
    // Blue parking blades set behind the painted car bays.
    for(let [u,v] of [[1416.942,678.734],[1413.912,712.848]]){
       const q=local(null,...gp(27,2*d4Apron.axis-u,v),.982),{p,f}=q;
       const o=p(0,'pole',0,1.213,0,.127,2.426,.129,metal,5);
       f(o,0,.163,0,.236,.319,.226,dark,5);
       f(o,0,2.441,0,.814,1.078,.122,ivory);
       for(let s of [-1,1]){
          f(o,0,2.441,s*.069,.756,1.025,.032,0x1d5a88);
          for(let [x,y,W,H] of [[-.178,.101,.098,.578],[0,.348,.37,.083],[0,.055,.37,.091],[.174,.199,.094,.274]])
             f(o,x*s,2.467+y,s*.093,W,H,.039,lit,7);
          f(o,0,2.092,s*.089,.614,.126,.033,gold,5)
       }
    }
    // The northern entrance has a small stone marker facing the crosswalk.
    const guide=local(null,...gp(27,1386.931,313.732),-2.415);
    const base=guide.p(0,'trim',0,.872,0,5.024,1.735,.681,cream,48);
    guide.f(base,0,.143,.042,5.417,.291,.809,metal,48);
    guide.f(base,-2.563,.916,-.021,.472,1.677,.71,cream,48,0,0,-.229);
    guide.f(base,.108,1.005,.375,4.561,1.332,.125,0xffffff,231);
    guide.f(base,-.032,1.756,.024,5.16,.105,.811,ivory);
    guide.f(base,.114,1.688,.43,4.548,.038,.152,lit,7);
    // Low west and south side planting keeps the two D4 letters in view.
    grove(1423.41,701.632,1.045,2);
    // The west walk remains continuous on the street side of the ramp.
    beds(1423.47,709.799,6.354,1.019,0xe9c961);
    post(1418.811,658.348,HPI,true);post(1429.43,680.41,-HPI,true);
    for(let [u,v,r,k] of [[1424.98,726.44,1.04,2],[1439.51,726.39,.899,1],[1448.434,726.149,.857,0],[1462.587,725.84,.774,2]])grove(u,v,r,k);
    for(let x of [1453.46,1486.702])post(x,722.96,PI,true);
    beds(1459.326,723.408,6.589,.984,0xe79b66);
    beds(1479.17,723.463,6.359,.984,0xf1cb71);
    // Two branching walks through the grove below D7.
    for(let [u,v,r,k] of [
       [1535.16,660.092,1.198,0],[1556.32,649.81,1.116,2],[1553.3,677.39,.889,1],[1573.07,663.62,1.142,0],
       [1544.77,708.73,1.221,2],[1556.21,710.622,1.095,0],[1573.21,711.811,1.193,1],[1575.697,688.771,1.049,0],[1582.631,687.241,.809,3],
       [1597.831,702.63,1.032,2],[1606.327,691.241,.866,1],[1613.841,692.456,1.17,0],[1625.217,691.563,1.289,0],
       [1609.64,709.5,.989,0],[1622.88,705.422,1.335,2],[1628.624,710.895,.962,1]
    ])grove(u,v,r,k);
    post(1539.46,692.998,0,true);post(1559.241,681.1,0,true);
    post(1572.969,704.616,PI,true);post(1593.417,695.791,-2.366,true);post(1615.824,683.912,PI,true);
    beds(1549.06,704.286,9.709,1.317,0xeea549);
    beds(1576.249,692.966,8.931,1.173,0xe4775d,-.107);
    beds(1600.812,691.451,7.368,1.392,0xf1c36e,.893);
    beds(1557.911,672.429,4.746,1.135);
    if(typeof cLandscape==='function')cLandscape()
 }

 // C campus. Dimensions from calibrated plan vertices, not repeated U-shaped prefabs.
 function cSign(d,owner,no,x,y,v,size=.219){
   const w=(no<10?13.799:19.71)*size;
   d.f(owner,x,y,v,w,9.236*size,.169,0x2d515d);
   d.f(owner,x,y-4.443*size,v+.083,w,.91*size,.089,mint);
   letters(d,owner,x,y-size*3.382,v+.188,size,'C'+no,lit,7,true)
 }
 // Preserve the roofline when the small-detail batch is out of view. Each run
 // follows its individual roof slab or window bay during the building collapse.
 function wLight(o,d,u,y,v,w,h,depth,c,t=7){
    const [x,z]=d.uv(u,v);
    const m=trs(m1,x,y,z,w,h,depth,d.A);
    const k=stat.add(m,c,t,1,1,1,2);
    if(k!==-1)o.draw.push({B:stat,k,m:m.clone(),c,t})
 }
 // C6 is an east-west passage. Read the same destination on entering the
 // corridor and on leaving it. Both panels share the existing wall's damage.
 function c6Way(a,o,u,s,j,dx){
    for(const face of [-1,1]){
       const west=s*face<0,side=j*s*face;
       const id=west?(j>0?529:530):(j>0?532:531);
       const warm=j<0,colour=warm?0xffcb68:0x67e7d5;
       const inside=face<0,k=inside?.773:1,depth=inside?.688:.192;
       const mid=u-s*j*(dx-(inside?4.834:5.993));
       const board=(x,y,z,w,h,d,c,t=4,r=0)=>a.f(o,mid+k*face*x,2.021+k*y,face*(depth+z),w*k,h*k,d,c,t,inside?PI:0,0,r);
       board(0,0,(.164-depth)*.5,4.714,1.594,depth-.013,0x17323d,5);
       board(-side*.507,0,.089,3.564,1.436,.048,0xffffff,id);
       board(0,.776,.09,4.726,.062,.074,colour,7);
       const line=(x,y,X,Y)=>board(side*1.794+(x+X)/2,(y+Y)/2,.107,hypot(X-x,Y-y)+.042,.102,.045,colour,7,atan2(Y-y,X-x));
       if(id===530){
          line(-.257,-.337,-.257,.171);line(-.257,.171,.276,.171);
          for(const k of [-1,1])line(.064,.171+k*.216,.296,.171)
       }else if(id===531){
          line(.251,-.264,-.24,.237);line(.084,.237,-.252,.237);line(-.249,-.093,-.249,.251)
       }else{
          line(0,-.349,0,.326);
          for(const k of [-1,1])line(.253*k,.072,0,.339)
       }
    }
 }
 function wPart(no,u0,v0,u1,v1,start=0,end=0,tag=true,top=30.996){
    const [x0,z0]=gp(27,u0,v0),[x1,z1]=gp(27,u1,v1),a=-atan2(z1-z0,x1-x0);
    const len=hypot(x1-x0,z1-z0),w=len+start+end,mid=(end-start)*.5,D=17.6,step=top*.25;
    const b=site('天府软件园 C'+no,(x0+x1)*.5+mid*cos(a),(z0+z1)*.5-mid*sin(a),w,D,top,4,a,'campusWing');
    b.tex=226;b.frame=ivory;wings.push(b);
    const n=max(3,ceil(w/10.33)),dx=w/n,door=floor(n*.5),h0=step*.502;
    const westEdge=abs(u1-u0)<2&&u0<1020,streetSide=no<=4&&westEdge,terrace=no<=5||no===8;
    // The central axis goes all the way through the north and south blocks.
    // A narrow gallery below the wide cap joins the two solid ends.
    const gap=no===5?3:no===8&&u0===1074?4:0;
    const edge=local(b,0,0);
    const turn=start<0||end<0,walkThrough=turn&&(no===6||no===7);
    // The long north and south runs continue at these three plan coordinates.
    const inset=(d,u)=>d<0 ? d+3.925 : d>0 ? d-5.421 : (u===1074||u===1251||u===1084) ? 0 : 4.526;
    const setback=inset(start,u0),lastSetback=inset(end,u1);
    for(let j=0;j<n;j++){
       const x=(j+.5-n*.5)*dx;
       const slab=blockAt(b,4,'floor',x,top+.048,0,dx+.034,.483,21.866,0xecece6);
       // The gridded ribbon turns into the next slab. Only free ends leave a
       // white setback. Everything including roof plant belongs to this slab.
       const ia=j===0?setback:0,ib=j===n-1?lastSetback:0;
       const midX=x+(ia-ib)*.5,run=dx-ia-ib,cap=top+(turn ? .349 : .327);
       band(b,slab,midX,cap,0,run+.024,.188,10.826,0xb0b7bc,49);
       if(terrace)for(let s of [-1,1]){
          const bright=streetSide||s*cos(a)>.13||no===8&&u0>=1074&&s<0;
          wLight(slab,edge,x,top-.084,s*11.084,dx+.044,bright?.716:.426,.397,bright?0xffd797:0xf6c77d)
       }
       for(let k of [-1,0,1])band(b,slab,midX,cap+.122,k*3.641,run+.023,.101,k?.121:.221,k?0xc6cbca:0xe7e3d9,5);
       const cross=run>6.867?2:1;
       for(let k=0;k<cross;k++)band(b,slab,midX+run*((k+.5)/cross-.5),cap+.132,0,.135,.093,10.857,0xc5c6c1);
       if(j%4===1&&j<n-1&&run>5.49){
          const sign=sin(u0+v1)>0?1:-1,v=sign*2.221;
          band(b,slab,midX,cap+.321,v,3.28,.389,2.282,0x656f75,49);
          band(b,slab,midX,cap+.514,v,3.37,.111,2.365,0xc2cbd1);
          for(let k of [-1,1])band(b,slab,midX+k*.782,cap+.619,v,1.199,.147,1.191,0x404950,5,0,0,0,1,1,pillars)
       }
       if(j<gap){
          const y=step*2,h=3.628;
          const bridge=edge.p(2,'floor',x,y-.175,0,dx+.041,.372,5.585,ivory,4);
          edge.f(bridge,x,y+h,0,dx+.031,.317,5.692,ivory);
          edge.f(slab,x,top-.28,0,dx+.025,.211,16.674,cream);
          for(let k of [-1,1]){
             edge.f(bridge,x,y+h*.5,k*2.491,dx+.027,h-.07,.202,0x8aa8b8,6);
             edge.f(bridge,x,y+.815,k*2.626,dx+.041,.132,.197,alum,5);
             for(let t of [-1,1])edge.f(bridge,x+t*dx*.25,y+h*.5,k*2.568,.116,h,.157,matte,5);
             wLight(bridge,edge,x,y-.272,k*2.807,dx-.082,.119,.144,lit);
             wLight(slab,edge,x,top-.409,k*7.546,dx-.09,.134,.351,0xffe6ac)
          }
          continue
       }
       for(let s of [-1,1]){
          const z=s*7.146;
          const col=blockAt(b,0,'core',x+dx*.318,step*.256,z,.682,h0+.141,.699,0xd0cabe,48);
          band(b,col,x+dx*.318,.301,z,.744,.601,.762,matte);
          const a=face(b,s>0?0:2,7.438),u=x*s;
          if(j!==door){
            const o=a.p(0,'wall',u,h0*.501,0,dx+.054,h0,.187,0x7293aa,6);
            a.f(o,u,h0*.712,.098,dx,.093,.141,metal,5);
            if(no===6&&walkThrough&&abs(j-door)===1)c6Way(a,o,u,s,j-door,dx);
            if(streetSide&&s>0&&j===door-1&&no!==3){
               const coffee=no===4;
               a.f(o,u,3.261,.219,6.081,1.028,.212,0xffffff,coffee?234:235);
               a.f(o,u,2.781,.612,6.319,.094,1.197,coffee?0x245548:0x216b93,4,0,.109);
               a.f(o,u,2.656,1.194,6.326,.156,.109,coffee?0xdfb074:0x64cdc7,4);
               a.f(o,u,2.634,1.067,6.272,.047,.079,lit,7)
            }
            for(let k=0;k<3;k++)a.f(o,u+(k-1)*dx/3,h0*.5,.096,.095,h0,.167,matte)
          }else{
            const t=a.p(0,'wall',u,3.476,0,dx+.018,.774,.219,dark);
            for(let k of [-1,1]){
               const width=max(.287,(dx-3.979)*.5);
               const wall=a.p(0,'wall',u+k*(dx-width)*.5,1.565,0,width,3.113,.197,glass,6);
               a.f(wall,u+k*(dx*.5-width),1.556,.107,.123,3.112,.178,alum,5)
            }
            a.f(t,u,3.583,1.257,min(dx+.31,6.491),.229,3.544,ivory);
            a.f(t,u,3.436,2.81,min(dx+.196,6.471),.067,.259,lit,7);
            if(walkThrough||(tag||streetSide)&&s>0)cSign(a,t,no,u,3.431,3.172,.097)
          }
       }
       const cover=j%3===1?blockAt(b,0,'floor',x,h0-.117,0,dx+.028,.228,15.072,0xb5b5a8,48)
         :blockAt(b,0,'floor',x,h0-.117,0,dx+.029,.229,D+.022,0xb0aca7,48);
       if(j===door&&walkThrough){
          for(let k of [-1,0,1])band(b,cover,x,h0-.278,k*5.012,2.217,.106,.158,lit,7);
          const [X,Z]=worldPair(b,x,0);
          if(typeof lamps!=='undefined')lamps.push({o:cover,x:X,z:Z,y:h0-.356})
       }
    }
    for(let l=0;l<4;l++){
       const h=l?step:step-h0,Y=step*l+(l?0:h0);
       for(let j=0;j<n;j++){
          const x=(j+.5-n*.5)*dx;
          if(j<gap)continue;
          if(l)blockAt(b,l,'floor',x,Y-.104,0,dx+.016,.213,D+.197,0xbcb8a7,48);
          for(let s of [-1,1]){
             const d=face(b,s>0?0:2,8.689),u=s*x;
             const o=d.p(l,'wall',u,Y+h*.5,0,dx+.011,h-.022,.232,0xffffff,226,0,1,l?1:.5);
             if(l===2&&j===door&&tag&&s<0)cSign(d,o,no,u,Y+h*.702,.211,.243);
             if(terrace&&l===3)wLight(o,d,u,top-.646,1.314,dx-.043,.298,.232,0xffd395);
             const bars=streetSide?s>0&&(!j||j===n-1)
                 :no===8?s<0&&u0>=1074&&(j-gap)%4===0
                 :no<=5&&s*cos(a)>.12&&(j===1+gap||j===n-2);
             if(bars&&n>=4){
                const stripe=dx*(streetSide?.928:.712);
                const cx=u+(streetSide?(j?.31:-.31)*dx:0);
                const shade=[0xaf684e,0xc86a41,0xd58047,0xcf804e][l];
                wLight(o,d,cx,Y+h*.5,.179,stripe,h-.134,.21,shade,l?226:4);
                d.f(o,cx-stripe*.356,Y+h*.5,.299,stripe*.117,h,.113,0xbb7554,4);
                d.f(o,cx+stripe*.416,Y+h*.5,.299,stripe*.043,h,.113,0xf8be8c,4)
             }
             for(let k=0;k<(l?2:1);k++){
                const y=Y+(k+1)*step*.5-.146;
                d.f(o,u,y,.652,dx+.018,.264,1.605,0xe3e4db,4)
             }
          }
       }
       for(let s of [-1,1]){
         const d=face(b,s>0?1:3,w*.5-.126-(s<0?gap*dx:0));
         for(let j of [-1,1]){
           const o=d.p(l,'wall',j*4.407,Y+h*.5,0,8.823,h,.258,0xffffff,226,0,1,l?1:.5);
           if(l===3&&terrace)wLight(o,d,j*5.318,top-.311,1.415,10.694,.513,.397,0xffd58d);
           for(let k=0;k<(l?2:1);k++)d.f(o,j*4.696,Y+(k+1)*step*.5-.148,.607,10.314,.263,1.731,0xe8e9e1);
           if(l===0)d.p(0,'wall',j*4.409,h0*.5,-.688,8.849,h0,.282,0x7590a1,6)
         }
       }
    }
    return b
 }
 function wLink(b,u0,v0,u1,v1){
    const [x,z]=gp(27,u0,v0),[X,Z]=gp(27,u1,v1);
    const a=-atan2(Z-z,X-x),length=hypot(X-x,Z-z),n=ceil(length/5.96);
    const y=b.step*2,h=3.46,w=length/n;
    for(let i=0;i<n;i++){
       const t=(i+.5)/n,xx=x+(X-x)*t,zz=z+(Z-z)*t;
       const o=piece(b,'floor',xx,y-.141,zz,w+.036,.311,4.324,0xe2e1d9,4,2,a);
       form(o,xx,y+h,zz,w+.074,.323,4.541,0xe8e8e2,4,a);
       for(let k of [-1,1]){
          const u=xx+1.978*k*sin(a),v=zz+1.978*k*cos(a);
          form(o,u,y+h*.5,v,w+.065,h-.11,.16,0x8bb4c1,6,a);
          form(o,u,y+h*.5,v,.142,h,.189,matte,5,a);
          form(o,u,y+.832,v,w+.081,.139,.207,alum,5,a)
       }
       form(o,xx,y-.314,zz,w-.232,.075,.257,lit,7,a)
    }
 }
 function wBlock(){
    const A=wPart;
    A(2,1001,356,1074,338.479,9.881,0,true);
    A(8,1074,338.479,1251,296.011,0,0,true);
    A(8,1251,296.011,1325,278.2,0,0,false);
    A(2,1001,356,1001,419,-6.931,-7.722,false);
    const b2=A(2,1001,419,1070,419,8.826,0,true);
    A(7,1128,415,1174,415,0,8.826,true);
    A(7,1174,415,1174,473,-7.671,-7.406,false);
    A(7,1174,473,1127,485,8.714,0,false);
    const b3=A(3,1070,498,1005,515,0,9.248,true);
    A(3,1005,515,1005,579,-6.634,-7.777,false);
    const c3=A(3,1005,579,1070,579,8.81,0,false);
    A(6,1131,575,1179,575,0,8.806,true);
    A(6,1179,575,1179,635,-7.65,-6.858,false);
    A(6,1179,635,1130,646,9.113,0,false);
    const b4=A(4,1075,661,1011,677,0,9.308,true);
    A(4,1011,677,1011,736,-7.18,-7.797,false);
    A(4,1011,736,1084,736,8.818,0,false);
    A(5,1084,736,1203,736,0,0,true);
    wLink(b2,1068,418.914,1130,415.134);
    wLink(b3,1069,497.824,1128,484.886);
    wLink(c3,1068,578.771,1132,575.194);
    wLink(b4,1074,660.783,1131,646.116)
 }

 function cTower(no,u,v){
   const W=37,step=7.766,b=site('天府软件园 C'+no,...gp(27,u,v),W,W,11*step,11,.735,'campusTowerC');
   b.tex=227;b.frame=alum;
   for(let l=0;l<=11;l++){
     const roof=l===11,Y=l*step;
     for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)
         blockAt(b,l,'floor',j*12.292,Y+(l?-.131:-.091),k*12.292,12.31,.263,12.309,roof?0x929699:0xbdc0b9,48);
     if(roof)break;
     for(let j=0;j<4;j++){
        const d=face(b,j,W*.5-.179);
        if(l===0){
           // Raised white stone base with a recessed colonnade.
           lobbyWall(face(b,j,15.566),0,.026,3.805,31.004,j%2?0:null,5.63,0,true);
           for(let i=-2;i<=2;i++){
              const x=i*7.788;
              if(i===0&&j%2)continue;
              const o=d.p(0,'core',x,1.927,-.573,.822,3.884,.842,ivory,48);
              d.f(o,x,.343,-.573,.879,.674,.897,matte)
           }
        }
        const h=l?step:step*.5,base=Y+(l?0:step*.5);
        for(let k=-1;k<=1;k++){
           const w=12.304,x=k*w;
           const o=d.p(l,'wall',x,base+h*.5,0,w+.016,h-.021,.327,0xffffff,227,0,.6667,l?1:.5);
           if(k===1&&l>=2){
              d.f(o,x+1.263,base+h*.5,.198,2.422,h+.004,.193,0x324655,6);
              d.f(o,x+2.718,base+h*.5,.274,.468,h+.003,.382,0xd0d4d4)
           }
           if((l===4||l===9)&&k%2===0)d.f(o,x,base+h-.422,.161,12.336,.129,.122,0xd4d9db,5);
           if(l===0&&k===0&&j%2)cSign(d,o,no,x,5.516,.326,.227);
           if(l===10){
              d.f(o,x,base+h+.249,.009,w+.061,.752,.484,0xbdbfb9,48);
              d.f(o,x,base+h-.136,.137,w+.052,.104,.281,0xffeaae,7)
           }
        }
     }
     for(let s of [-1,1])blockAt(b,l,'core',s*12.678,Y+step*.5,s*12.626,.819,step,.83,alum,48)
   }
   const hut=blockAt(b,11,'trim',0,b.H+1.836,.017,14.038,3.651,14.091,0x9caaad,49);
   band(b,hut,0,b.H+3.709,0,14.414,.201,14.401,0xc5ceca,5);
   for(let s of [-1,1]){
     for(let j=-2;j<=2;j++)airPlant(b,11,s*11.876,j*5.115,b.H,1.648);
     const rod=blockAt(b,11,'trim',14.26*s,b.H+1.781,-14.28*s,.169,3.564,.166,metal,5);
     band(b,rod,14.26*s,b.H+3.592,-14.28*s,.294,.198,.31,0xf4533b,7)
   }
   return b
 }
 // Small, invented exhibition pieces. Everything on a table shares that
 // table's damage state. Seats use the same spatial lookup as street benches.
 function hallDisplay(b,east){
    const s=east?1:-1,X=4.986*s,{p,f}=local(b,X,.04),facing=-s*HPI;
    const desk=p(0,'trim',0,.42,0,4.672,.799,8.155,0x294045,48);
    f(desk,0,.151,0,4.686,.177,8.177,matte,5);
    f(desk,0,.782,0,4.798,.051,8.268,0xffc379,7);
    f(desk,0,.847,0,4.867,.091,8.323,ivory,4);
    f(desk,0,.904,0,4.666,.048,8.137,0x779e75,4);
    f(desk,-s*2.351,.49,0,4.841,.154,.068,0x969faa,5,facing);
    // A small city model, scaled to read at eye level from the benches.
    const model=(x,z,w,d,h,c=ivory,r=0,t=4,up=0)=>f(desk,x,.927+h*.5+up,z,w,h,d,c,t,r);
    model(1.93,0,.484,8.108,.016,0x579bab);
    model(.781,0,.261,8.075,.021,0x575e69);
    if(east){
       // Folded court, bridges and three angled towers.
       model(-.833,-3.611,2.5,.214,.337,ivory,.171);
       model(-.784,3.616,2.61,.211,.313);
       for(let i=-1;i<=1;i++){
          const z=i*2.516;
          model(-1.973,z,.211,1.406,.326);
          model(-1.424,z-.626,1.202,.224,.312,ivory,.16);
          model(-1.431,z+.665,1.206,.219,.324);
          model(.331,z-.138,.431,.431,.789,0x4e7c8c,.723,6);
          model(.331,z-.138,.458,.458,.068,ivory,.723,4,.789);
          model(1.327,z-.113,.722,.312,.617,0x849aa5,.731,48)
       }
       for(let z of [-1.261,1.261]){
          model(-.399,z,.216,1.38,.316);
          for(let side of [-1,1]){
             model(-.625,z+.561*side,.744,.216,.302);
             model(-.976,z+.561*side,.502,.088,.089,0xdcb46d,0,7,.186)
          }
       }
    }else{
       // Global Center's raised corners and blue saddle roof, facing the six columns.
       model(-.735,-.363,2.678,4.891,.232,0xf3ead5);
       for(let k=-5;k<=5;k++){
          const z=k*.421-.361,span=.689+.33*cos(k*.654),h=.217+span*.557;
          model(-.763,z,2.337,.414,h,0x548599,0,6,.227);
          model(-.763,z,2.488,.424,.063,ivory,0,4,.227+h)
       }
       model(1.333,-.617,.728,2.736,.091,0x57848c);
       for(let i=0;i<6;i++)model(1.323,-1.517+i*.37,.12,.142,.292+i*.062,0xa0e2eb,0,7,.083);
       for(let j of [-1,1])model(-.44,2.843+j*.33,3.201,.213,.209,0xcdc0a1,.143)
    }
    const r=local(b,9.793*s,.04,facing);
    const wall=r.p(0,'trim',0,1.976,0,10.38,3.911,.429,0x203c47,48);
    r.f(wall,0,2.995,.24,5.42,1.099,.078,0xffffff,east?80:91);
    r.f(wall,0,3.938,.01,10.72,.182,.866,0x435665,5);
    r.f(wall,0,3.811,.353,10.36,.073,.096,0xffe4b8,7);
    r.f(wall,0,.713,.211,10.249,1.342,.13,0xa27547,51);
    r.f(wall,0,1.39,.266,10.267,.046,.071,0xf5bf7e,7);
    for(let k of [-1,1]){
       for(let j=0;j<5;j++)r.f(wall,k*(3.066+j*.416),2.634,.276,.202,2.337,.127,j%2?0xb05d3b:0xcb914d,51);
       const x=-s*3.779,z=k*1.337,a=atan2(X-x,-z),o=seat(b,0,x,z,a);
       if(typeof addOutdoorSeat==='function'){
          const q=addOutdoorSeat(o,b.rot+a,east?'C1 · 园区沙盘':'C1 · 城市沙盘',.042);
          q.openAir=false
       }
    }
    // Keep light rails attached to the ceiling slabs above each display.
    for(let slab of b.all)if(slab.type==='floor'&&slab.l<2){
       const x=(slab.x-b.x)*b.co-(slab.z-b.z)*b.si,z=(slab.z-b.z)*b.co+(slab.x-b.x)*b.si;
       if(slab.l){
          if(abs(x)>8.71)continue;
          f(slab,x-X,4.758,z-.04,6.713,.143,.531,0x3b474a,5);
          f(slab,x-X,4.67,z-.04,6.431,.061,.222,0xffedbe,7)
       }else{
          if(abs(x)>4.477)continue;
          const split=abs(x)>.01,offset=split?Math.sign(x):0,len=b.d*.25;
          f(slab,offset*.947-X,.031,z-.04,split?1.907:3.815,.019,len+.009,0x46656a,48);
          for(let k of (split?[offset]:[-1,1]))f(slab,k*1.777-X,.043,z-.04,.062,.013,len+.01,0xd8ad6b,5)
       }
    }
 }
 function exhibition(east){
    const [x,z]=east?gp(27,1186,214):gp(27,1020,226),a=east?.138:.041;
    const w=east?61.418:49.683,d=east?39.669:42.2,H=10.34;
    const b=site(east?'软件园 C1 · 新经济场景馆':'软件园 C1 · 城市展厅',x,z,w,d,H,2,a,'expoPark');
    const amberStone=east?0xb39667:0xaeaea6;
    for(let l=0;l<=2;l++){
       const roof=l===2,y=b.step*l,r=roof?1.816:l?1.091:0;
       const body=local(b,0,0),n=ceil(w/9.818),dx=(w+2*r)/n,dz=(d+2*r)*.25;
       for(let j=0;j<n;j++){
          for(let k=0;k<4;k++){
             const x=(j+.5-n*.5)*dx,z=(k-1.5)*dz;
             const slab=body.p(l,'floor',x,y+(l?-.175:-.159),z,dx+.01,.361,dz+.013,roof?ivory:0xbcb29e,48);
             if(roof&&abs(z)<d*.25&&abs(x)<w*.351)body.f(slab,x,y+.163,z,dx-.109,.319,dz-.116,east?0x7e9cab:0x767e85,6)
          }
       }
       if(roof)break;
       for(let j=0;j<4;j++){
          const width=j%2?d:w,depth=j%2?w:d;
          const front=face(b,j,depth*.5-.134),n=ceil(width/7.47),span=width/n;
          for(let k=0;k<n;k++){
             const u=(k+.5-n*.5)*span;
             if(!l&&!(j%2)&&k===floor(n*.5)){
                const canopy=front.p(l,'trim',u,3.721,1.189,span+2.521,.319,5.022,amberStone,5);
                front.f(canopy,u,3.553,3.471,span+2.304,.101,.324,0xffdb95,7);
                const t=front.p(l,'wall',u,4.537,0,span+.014,1.201,.268,matte,5);
                front.f(t,u,4.542,.176,span-.089,1.076,.082,0xffffff,east?238:228);
                cSign(front,t,1,u,3.758,3.738,.113)
             }else{
                const o=!l&&!(j%2)&&abs(u)<span*1.21?front.clear(l,'wall',u,y+b.step*.5,0,span+.018,b.step-.022,.297,116):front.p(l,'wall',u,y+b.step*.5,0,span+.018,b.step-.022,.297,l?amberStone:0x809ca8,l?48:6);
                if(l===0){
                  for(let m=-1;m<=1;m++)front.f(o,u+span*m/3,2.614,.158,.147,5.108,.203,matte,5);
                  front.f(o,u,.311,.058,span,.619,.389,0x314550)
                }else{
                  front.f(o,u,y+2.781,.179,span+.027,2.561,.186,east?0x5b7887:0x7494a3,6);
                  for(let m=-1;m<=1;m++)front.f(o,u+span*m/3,y+2.367,.413,.202,4.512,.733,ivory,.0);
                  front.f(o,u,y+1.13,.31,span,.13,.427,0xf3e7c8)
                }
             }
          }
       }
       for(let s of [-1,1])for(let k of l?[-2,-1,0,1,2]:[-2,-1,-.342,.342,1,2])
          body.p(l,'core',k*w*.219,y+b.step*.5,s*d*.361,.724,b.step,.735,cream,48)
    }
    hallDisplay(b,east);
    return b
 }
 function czone(){
    wBlock();
    for(let [n,u,v] of [[12,1290,402],[11,1295,552],[10,1297,703]])cTower(n,u,v);
    exhibition(false);exhibition(true);
    metro(...gp(27,961.727,766.128),.012,125,'天府五街站','C2');
    const [x,z]=gp(27,963.827,143.268);
    const b=site('天府软件园 C 区 · 入口',x,z,20.981,1.352,3.373,1,-2.427,'landmark');
    const d=local(b,0,0),{p,f}=d;
    for(let j=-4;j<=4;j++){
       const x=j*2.281,h=3.182;
       const o=p(0,'wall',x,h*.5,0,2.287,h,.776,0x182c35);
       f(o,x,.181,.023,2.291,.363,1.143,metal,5);
       f(o,x,.479,.431,2.294,.093,.107,0x506e79,5);
       f(o,x,3.171,.098,2.287,.101,1.03,0x68797c,5);
       if(!j)f(o,0,1.725,.554,20.291,2.727,.181,0xffffff,228)
    }
    // Keep the flower boxes clear of the northbound walk around the sign.
    beds(953.22,149.874,3.72,.941,0xe79c4c,-2.427);
    beds(972.85,130.36,5.014,1.104,0xe79c4c,-2.427)
 }

 function courtPaint(g,rect,path,stroke,garden,zebra,radar,paving,dark,edge){
    g.save();
    g.beginPath();g.moveTo(969.67,179.754);g.lineTo(978.47,173.717);g.lineTo(1318.88,161.807);
    g.lineTo(1327.11,174.221);g.lineTo(1333.487,757.641);g.lineTo(1214.116,765.761);
    g.lineTo(1088.349,778.384);g.lineTo(975.825,777.462);g.closePath();g.clip();
    // The spine runs under both portals and the four internal bridges.
    rect(1146.787,471.636,368.433,622.876,radar?'#355342':'#88a262');
    for(let b of wings){
       const u=(b.x-gx(27,0))/.8,v=(b.z-gz(27,0))/.8;
       rect(u,v,b.w/.8+9,39.329,dark,b.rot);
       rect(u,v,b.w/.8+8.33,38.42,paving,b.rot)
    }
    const trace=(p,w=5.7)=>{
       stroke(p,edge,w+.895);stroke(p,paving,w);
       if(!radar)stroke(p,'#dac08b',.477)
    };
    trace([[975,300],[1075,273],[1176,246],[1325,212]]);
    trace([[1017.871,174.111],[1022.457,285.893]]);
    trace([[1179.447,166.817],[1190.049,243.148]]);
    trace([[1090,169],[1091,268]]);
    trace([[1119,212],[1174,213],[1172,254]]);
    // Access lane from the north loop and an off-street bay at C1.
    stroke([[1101,168.7],[1101,236.7]],dark,8.24);
    rect(1107.83,216,22.272,41.534,dark);
    if(!radar){
       for(let j=0;j<5;j++)rect(1110.65,196.05+j*9.984,11.48,.173,'#f1dec0');
       for(let j=0;j<4;j++)rect(1115.26,201.13+j*9.994,.263,2.834,'#f3dc88')
    }
    trace([[974,441],[1017,445],[1084,446],[1121,446],[1140,448.742],[1186,449.059],[1221,448]]);
    trace([[1017.469,445],[1017.469,451]],4.86);
    trace([[972,392.601],[1028,392.601],[1033,378.71],[1083,377.9]]);
    trace([[972,526.2],[984,526.2],[990.814,552.034],[1018.876,552.034],[1028.38,529],[1089,529],[1122,530],[1219,532]]);
    trace([[974,599],[1089,604],[1131,604],[1148,601.652],[1159.52,601.744],[1162.25,602.715],[1166.774,610.668],[1189,610.731],[1210,603.46],[1226,603.46]]);
    trace([[975,711.2],[1042.4,711.2],[1077,708],[1116,711],[1225,709]]);
    trace([[1149.45,710],[1149.45,772.52]]);
    for(let i of [0,1])trace([[1083.26+29.43*i,302],[1085.22+29.43*i,445],[1091.921+29.43*i,616],[1094.862+29.43*i,701],[1094.862+20.971*i,729],[1094.86+20.971*i,776]],5.683);
    const spine=[[1091,265],[1094,290],[1095,337],[1097,373],[1098.23,445],[1099.81,486],[1101.22,530],[1103.4,604],[1104.91,648],[1106.55,708],[1107,736],[1108,778]];
    stroke(spine,edge,9.353);stroke(spine,dark,8.284);stroke(spine,radar?paving:'#bda991',7.422);
    if(!radar){
       for(let i=0;i<83;i++){
          const v=273+i*6.123;
          rect(v>340?1095.406+(v-340)*.0296:1091.32+(v-267)*.053,v,7.442,.172,'#e0c399',.03)
       }
    }
    trace([[1222,281],[1221,448],[1229,769]],7.15);
    trace([[1284,270],[1287,472],[1296,646],[1297,763]]);
    trace([[1243,332],[1280,305],[1325,300]]);
    for(let v of [385,464,548,584,703,742]){
       trace([[1222,v+8],[1252,v],[1322,v+1],[1336,v]])
    }
    for(let [u,v] of [[1290,402],[1295,552],[1297,703]]){
       rect(u,v,56.581,56.581,dark,.735);
       rect(u,v,55.093,55.093,paving,.735);
       // Rose paving returns on the forecourts of the three high-rise blocks.
       if(!radar)for(let row=0;row<2;row++)for(let j=0;j<6;j++){
          const x=-26.073-row*5.323,z=(j-2.5)*5.323,a=.735;
          const U=u+x*cos(a)+z*sin(a),V=v+z*cos(a)-x*sin(a);
          rect(U,V,5.58,5.58,edge,a);rect(U,V,4.314,4.314,(j+row)%2?'#b77a69':'#c58c74',a)
       }
    }
    // Circular forecourt at the north bridge and a diamond of tree wells in
    // the southern cloister. The clear line down the centre remains rideable.
    const arc=(r,c)=>{
       g.beginPath();g.arc(1094.43,446.292,r,0,TAU);g.fillStyle=c;g.fill()
    };
    arc(13.933,dark);arc(13.326,edge);
    rect(1104.703,446.292,20.693,16.752,dark);
    rect(1104.489,446.292,20.473,15.467,edge);
    if(!radar){
       arc(12.69,'#c4b39f');arc(10.726,'#d9c7b3');arc(10.274,'#c2b099');
       for(let j=0;j<20;j++){
          const a=j*TAU/20;
          rect(1094.43+9.819*cos(a),446.292-9.819*sin(a),6.612,.237,'#e2d2ba',a)
       }
       arc(6.896,'#c9b7a4');arc(5.533,'#d9c9ac');
       rect(1098.23,446.447,7.291,26.249,'#bcab93',.026);
       for(let k of [-1,1])rect(1098.23+3.717*k,446.447,.244,26.249,'#d9c296',.026)
    }
    rect(1109.324,604.328,5.124,19.673,dark);rect(1109.182,604.328,4.553,18.619,paving);
    rect(1090.114,604.329,24.278,24.278,dark,PI*.25);
    rect(1090.114,604.329,23.139,23.139,edge,PI*.25);
    if(!radar){
       for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++){
          const x=1090.114+(j+k)*3.181,z=604.329+(j-k)*3.181;
          rect(x,z,3.927,3.927,(j+k)%2?'#c4baaa':'#b0b1a7',PI*.25)
       }
       for(let x of [1084.82,1095.407])for(let z of [599.19,609.467]){
          rect(x,z,4.219,4.219,'#e2d4bf',.785);rect(x,z,3.263,3.263,'#738c49',.785)
       }
    }
    for(let [u,v] of [[1100.14,530.343],[1107.221,708.173]]){
       rect(u,v,38.515,20.678,dark);rect(u,v,37.123,19.198,paving);
       if(!radar){
          rect(u,v,11.881,11.881,'#e7c78e',.79);
          rect(u,v,9.221,9.221,'#b8966b',.79)
       }
    }
    rect(1020,226,81.38,69.443,paving,.041);rect(1186,214,96.712,63.39,paving,.138);
    // Narrow approach bands land between the paired forecourt beds.
    for(let [x,z,a,d] of [[1020,226,.041,72],[1186,214,.138,62]])for(let s of [-1,1]){
       rect(x+sin(a)*s*d*.421,z+cos(a)*s*d*.421,6.55,d*.193,edge,a);
       if(!radar)rect(x+sin(a)*s*d*.421,z+cos(a)*s*d*.421,.511,d*.193,'#d5a862',a)
    }
    for(let [u,v] of [[1070,246],[1128,186],[1288,192],[1049,394],[1154,449],[1048,551],[1151,605],[1051,694],[1253,492],[1253,669]]){
       garden(u,v,22.119,19.383)
    }
    // Short paving cut-outs land at the actual openings across C7 and C6.
    trace([[1139,448.726],[1169.254,448.939]],4.15);
    trace([[1137,603.161],[1148,601.652],[1159.52,601.744],[1162.25,602.715],[1166.774,610.668]],4.122);
    // Two compact multi-use courts on the west strip.
    for(let [x,z] of [[1017.469,463.383],[1023.227,622.045]]){
       rect(x,z,31.178,26.094,'#4d9073');
       rect(x,z,26.459,21.421,'#e6ead2');
       rect(x,z,25.974,20.936,'#67b089');
       rect(x,z,.315,21.254,'#e4ebd3');
       for(let s of [-1,1]){
         rect(x+s*10.551,z,5.307,9.873,'#e3ead4');
         rect(x+s*10.551,z,4.812,9.241,'#539273')
       }
       if(!radar){
          g.beginPath();g.arc(x,z,3.889,0,TAU);g.strokeStyle='#e3ead2';g.lineWidth=.264;g.stroke()
       }
    }
    g.restore();
    path(953.71,773.052,23.613,6.47);
    rect(963.091,143.206,37.467,7.161,edge,-2.427);
    rect(963.091,143.206,36.893,6.322,dark,-2.427);
    // Walk round the flower bed, then join the marked crossing at Tianhua 2.
    trace([[955,777],[954,726],[951,646],[951,579],[949,495],[949,421],[949,332],[948,247],[947,182],[946.18,158],[944.321,145.538],[936.438,130.081],[927.783,120.148]],6.538);
    trace([[945.384,154.026],[959.823,157.026],[971.38,158.11],[980,158.901],[1017.005,157.38],[1017.54,163.41]],4.824);
    zebra(1017.555,167.604,true,8.145);
    trace([[1017.695,171.72],[1017.921,177.12]],4.843);
    // A verge broken by frequent crossings keeps a broad sightline to the W.
    for(const [u,v] of westRows()){
       rect(u,v,2.158,13.814,'#789952',.0118);
       rect(u,v,1.137,12.112,'#5d8349',.0118)
    }
    for(let [u,v] of [[965.43,300],[966.27,392.6],[966.84,442],[967.81,526.19],[968.71,599],[970.1,711.19]]){
       path((946+u-4)*.5,v,u-950.073,5.591);
       zebra(u,v,false,8.384)
    }
    path(1105.71,774.877,28.891,5.674);
    path(1107.992,776.437,8.344,6.435);
    path(1149.45,772.523,5.631,6.237);
    // Links to the D campus. Pavement stops at the kerbs and a painted crosswalk
    // continues over each drive. No raised geometry is placed in the road.
    trace([[1349,173.55],[1349.54,451],[1350.93,745]],5.65);
    // Three diagonal walks carry the ends of the W courtyards through the
    // tower portals. Stop at each ring-road kerb, including the shallow bend.
    for(let [u,v,x0,y0,y1] of [[1290,402,1221,448,371],[1295,552,1225.79,603.46,524],[1297,703,1228.34,742,673]]){
       const c=cos(.735),s=sin(.735),left=u+(v-y0)*c/s,right=u+(v-y1)*c/s;
       const ring=y1<458?1332+4*(y1-171)/287:1336+2*(y1-458)/307;
       trace([[x0,y0],[left,y0],[u-c*19.334,v+s*19.334]],4.971);
       trace([[u+c*19.334,v-s*19.334],[right,y1],[ring-4.04,y1]],4.971);
       zebra(ring,y1,false,8.197);
       trace([[ring+4.04,y1],[1350.53,y1]],4.971)
    }
    trace([[1379,124],[1380.8,318],[1380,750]],5.438);
    for(let [v,t] of [[301,309.4],[464,469.5],[584,606.4]]){
       const c=1332+(v-171)*.01235;
       zebra(c,v,false,8.497);
       path((c+4.161+1359.86)*.5,v,1359.86-c-4.161,5.616);
       zebra(1366.12,v,false,12.224);
       trace([[1372.214,v],[1380,v],[1397.93,t]],5.226);
       if(v>301){
          zebra(1405,t,false,9.414);
          path(1398.365,(t+v)*.5,4.789,abs(t-v)+4.37)
       }
    }
 }
 function miniCourt(u,v){
    for(let k of [1,-1]){
       const d=local(null,...gp(27,u+k*14.353,v),-HPI*k),{p,f}=d;
       const post=p(0,'pole',0,1.713,0,.15,3.418,.181,0x305151);
       f(post,0,3.227,.474,.179,.112,1.099,0x387266,5,0,-.18);
       f(post,0,3.526,1.092,1.868,1.097,.154,ivory);
       f(post,0,3.411,1.174,.813,.476,.051,0x28545d);
       f(post,0,3.41,1.199,.726,.387,.045,ivory);
       for(let i=0;i<7;i++){
          const a=TAU*i/7;
          f(post,.243*cos(a),3.018,1.521+.242*sin(a),.246,.057,.058,0xef6133,4,-a+HPI)
       }
       f(post,0,3.019,1.254,.19,.064,.184,0xe7543b,4)
    }
 }
 const vergeSegments=[];
 function westRows(){
    if(vergeSegments.length)return vergeSegments;
    for(let v=189.174;v<727;v+=13.317){
       if([211,248,300,355,392.6,442,477,526,570,599,641,711].every(z=>abs(v-z)>11.87))
          vergeSegments.push([954.414+(v-177)*.0119,v])
    }
    return vergeSegments
 }
 // Broad street trees need a legible silhouette from the elevated roads.
 // Three offset clumps make up each crown. One shared trunk takes the impact.
 function alley(u,v,r=1,kind=0){
   const [x,z]=gp(27,u,v),k=sin(1.37*u+.629*v),h=r*(6.484+.459*k);
   const a=anchor(null,'tree',x,h*.5,z,.612*r,h,.578*r,0x64533e);
   const palette=kind===1?[0x99753d,0xc39b44,0xeecc62]:kind===2?[0x2b593c,0x42723d,0x628841]:[0x2f6646,0x477f50,0x7ea04d];
   form(a,x,h*.519,z,.511*r,h*1.032,.495*r,0x644d3e,51,0,0,k*.04,1,4,1,pillars);
   for(let j=0;j<3;j++){
      const side=j===0?-1:j===1?1:0;
      form(a,x+1.087*r*side,h+(.207*k+(j===2?2.014:.371*j))*r,z+.684*side*k*r,
          (j===2?4.928:4.45)*r,(j===2?3.815:4.232)*r,(j===2?5.023:5.721)*r,palette[j],52,k*.256+2.323*j,.136*k,.088*side,1,1,1,greens)
   }
   return a
 }
 function cLandscape(){
    for(let [u,v] of [[1017.469,463.383],[1023.227,622.045]])miniCourt(u,v);
    for(let [u,v] of [[1049,394],[1154,449],[1048,551],[1151,605],[1051,694],[1253,492],[1253,669]]){
       for(let j of [-1,1])grove(u+j*6.061,v+4.312,1.074+.089*j,j>0?0:1);
       beds(u,v-9.61,9.586,.938,jadeBloom(u,v))
    }
    for(let i=0;i<30;i++){
       const z=190.664+i*19.124;
       if([300,317,392.6,442,526,599,711].every(v=>abs(z-v)>5.372)){
          grove(978.421+i*.176,z,1.133+.078*sin(z),i%3===1?1:2);
          if(i%4===3)post(973.03+i*.163,z+7.125,-HPI)
       }
       if(z>319.88&&z<762&&[385,464,528,548,584,703,742].every(v=>abs(z-v)>4.336))grove(1238.843+.014*(z-311),z,.986+.197*cos(z),i%3===2?1:0);
       if([274,283,301,385,402,464,548,552,584,703,742,764].every(v=>abs(z-v)>8.457)){
          grove(1322.738+i*.079,z,1.141+.117*cos(z),i%4===3?2:0);
          if(i%5===1)post(1326.654+i*.081,z+6.137,HPI)
       }
    }
    // Keep the centre of the promenade clear under all six crossings.
    for(let i=0;i<35;i++){
       const v=357.654+i*10.28;
       if([446,530,604,707].some(k=>abs(v-k)<10.176))continue;
       const u=1095.554+(v-340)*.0297;
       for(let k of [-1,1])alley(u+(8.225+.273*cos(v))*k,v,1+.115*cos(v),i%4===1?1:k>0?0:2);
       if(i%2===0){
          const s=i%4?-1:1;
          post(u+s*5.249,v,-s*HPI,true)
       }
    }
    for(let [i,[u,v]] of westRows().entries()){
       const [x,z]=gp(27,u,v),a=anchor(null,'trim',x,.255,z,.83,.506,9.34,0x537440);
       form(a,x,.132,z,.904,.252,9.42,0x968f78,48,.0118,0,0,1,4,1,street);
       form(a,x,.396,z,.819,.34,9.29,i%6===1?0x793e34:0x476b35,52,.0118,0,0,1,5,1,street);
       form(a,x,.598,z,.664,.12,9.22,i%6===1?0xa35448:i%3?0x68913b:0x87a748,52,.0118,0,0,1,5,1,street);
       if(i%3===1)form(a,x,.684,z+.841,.492,.078,4.01,0xe59556,52,.016,0,.011,1,3,1,street)
    }
    for(let i=0;i<48;i++){
       const z=180.249+i*11.689;
       if([300,392.6,442,526,599,711].some(v=>abs(z-v)<4.9))continue;
       const x=957.588+(z-177)*.0119;
       alley(x,z,1.183+.119*sin(i),i%7===1?1:i%3?2:0);
       if(i%4===2)post(x-1.348,z+4.823,-HPI,true)
    }
    for(let i=0;i<44;i++){
       const z=259.883+i*11.23;
       if([282,294,306,384,464,548,584,703].some(v=>abs(z-v)<6.117))continue;
       const x=1247.34+.014*(z-311);
       alley(x,z+(i===16?-4.394:i===43?6.614:0),.992+.15*sin(i),i%7===3?1:0)
    }
    for(let i=0;i<40;i++){
       const z=182.342+i*13.841;
       if([301,316,464,476,584,606,613,690].some(v=>abs(z-v)<7.52))continue;
       const x=1343.674+.0078*(z-171);
       if(abs(z-383)>6&&abs(z-657)>6)alley(x,z,.965+.151*sin(i),i%5===1?1:2)
    }
    for(let [u,v,a] of [[1109.692,439.468,0],[1109.672,453.232,0],[1090.337,435.132,.33]])beds(u,v,3.864,.966,jadeBloom(u,v),a);
    grove(1084.82,599.19,.849,2);grove(1084.82,609.467,.866,1);
    for(let v of [599.19,609.467])beds(1095.407,v,1.582,1.56,0xeb9566,.785);
    // Set a second row behind the C greenway and stagger the trees on the
    // two sides of Tuoxin East Street. Leave the walks to every junction open.
    for(let i=0;i<32;i++){
       const v=341.451+i*12.129;
       if([394,446,483,532,605,648,708,722].some(z=>abs(v-z)<6.771))continue;
       alley(1209.59+(v-340)*.012+.637*sin(i),v,1.157+.107*cos(i),i%7===2?1:i%3===1?0:2)
    }
    for(let i=0;i<32;i++){
       const v=319.236+i*12.819;
       if([385,402,464,476,548,552,584,606,613,690,703,742].every(z=>abs(v-z)>8.861)){
          alley(1327.537+(v-319)*.0085,v-(i===4||i===16?5.841:0),1.096+.122*cos(i),i%5===2?1:0)
       }
       if([314,335,464,476,524,585,605,613].every(z=>abs(v-z)>8.312)){
          alley(1385.719+.416*sin(i),v+2.529,1.036+.112*cos(v),i%7===3?1:i%2?0:2)
       }
    }
    for(let [u,v] of [[1097.863,446.714],[1100.219,530.121],[1103.358,605.433],[1106.879,707.141]]){
       for(let k of [-1,1])seat(null,0,...gp(27,u+k*5.796,v+7.227),PI);
       for(let k of [-1,1])post(u+k*5.796,v-7.74,0,true)
    }
    for(let i=0;i<16;i++){
       const v=352.116+i*25.984,u=1214.286+(v-352)*.012;
       if(i%2===1)post(u,v,HPI,true);else beds(u,v,7.756,1.326,0xd88e57,HPI)
    }
    for(let i=0;i<19;i++)grove(979.398+i*18.397,132.623+3.778*sin(i),1.096+.132*cos(i),i%3===1?1:0);
    for(let i=0;i<16;i++){
       const x=997.425+i*19.036;
       if(abs(x-1104)>19&&abs(x-1149)>6)grove(x,759.881,.991+.081*cos(i),1)
    }
    for(let [u,v] of [[1290,402],[1295,552],[1297,703]]){
       // Flank the walk instead of crossing the direct line to the door.
       for(let k of [-1,1])beds(u-27.831+k*6.043,v+25.147+k*6.693,4.928,1.167,0xd3785b,-.835);
       for(let s of [-1,1])grove(u+s*24.147,v-27.663,.963,s>0?3:1)
    }
    for(let [u,v,a] of [[1021.498,262.496,.041],[1190.684,247.632,.138]]){
       for(let k of [-1,1]){
          beds(u+cos(a)*k*12.733,v-sin(a)*k*12.733,7.422,1.132,jadeBloom(u,v),a);
          post(u+cos(a)*k*6.274,v-sin(a)*k*6.274,PI+a,true)
       }
    }
    for(let [u,v] of [[1031.265,400.913],[1152.914,436.397],[1145.339,624.498],[1142.444,702.803]]){
       beds(u,v,10.551,1.132,jadeBloom(u,v));
       post(u-9.142,v,0,true)
    }
    for(let [u,v] of [[1043,372],[1128,385],[1204,479],[1062,615],[1152,702]])post(u,v,HPI)
 }
 function jadeBloom(u,v){return sin(u+v)>=0?0xf09773:0xf6c059}

 // Follow the incoming flight through the turn. The same landing serves
 // both directions; a sidestep on it must not reverse the guidance.
 let stairAdvice=null;
 function clearStairAdvice(){
   if(!stairAdvice)return;
   if(stairAdvice.tip&&notice===stairAdvice.tip&&now<until)until=now;
   stairAdvice=null
 }
 function stairHint(){
   const p=player;
   if(!p||gate||vehicle||p.fly||p.swim||p.stool||freeCursor||!low.length)return clearStairAdvice();
   const west=D4Office.progress(low[2],p),x=west?.x??p.x-low[0].x;
   if(x<19.278||x>24.538)return clearStairAdvice();
   let b=west?low[2]:null;
   if(!b)for(let d of low)if(abs(p.z-d.z+22.88)<2.482){b=d;break}
   if(!b||b.fall)return clearStairAdvice();
   const v=west?.v??p.z-b.z+22.88,l=floor(p.y/b.step),level=west?west.level:b.stairStops[l],vx=west?.vx??p.vx;
   const rise=p.y-(l+.5)*b.step;
   if(!level||b.active<=l+1||abs(rise)>1.429||level.back.dead||level.half.dead
     ||level.back.falling||level.half.falling||level.steps.some(o=>o.dead||o.falling))return clearStairAdvice();
   if(stairAdvice?.level!==level||x>21.872&&vx<.1&&abs(v)>.309&&stairAdvice.up!==(v>0)){
      clearStairAdvice();
      if(x>24.329||vx>.31||abs(v)<.25)return;
      const up=v>0;
      if(up?rise>.229:rise<-.229)return;
      stairAdvice={level,up,tip:'',phase:0}
   }
   const a=stairAdvice,up=a.up,dir=up!==Boolean(west?.left)?'右':'左',turn=(up?v:-v)<-.43;
   if(turn&&(west?.ahead??sin(p.a))>.53){
      if(a.tip&&notice===a.tip)until=min(until,now+.24);
      a.phase=3;return
   }
   if((guard&&(guard.boss||guard.hurt>.08||guard.alarmTime>0))||now<until&&notice!==a.tip)return;
   const n=turn?2:1;
   if(a.phase>=n)return;
   const from=l+(up?1:2),to=l+(up?2:1);
   a.phase=n;
   a.tip=b.name.slice(-2)+' · '+from+'F → '+to+'F　'+(turn?'向'+dir+'转身，沿灯带'+(up?'上':'下')+'楼':'到平台向'+dir+'转两次');
   toast(a.tip,turn?2.841:2.716)
 }
 function build(){
   stairAdvice=null;
   parkStops.length=0;
   low.length=high.length=wings.length=seats.length=doors.length=extras.length=panes.length=sliders.length=spinners.length=0;
   if(typeof dzone==='function')dzone();
   if(typeof czone==='function')czone()
 }
 // River signs sit off the running line, above low planting. Both faces and
 // the rim use the post anchor, so no floating board survives a broken pole.
 function riverSigns(){
    function blade(u,v,a,front,reverse,sub,arrow=0){
       const [x,z]=gp(27,u,v),{p,f}=local(null,x,z,a);
       const o=p(0,'pole',0,1.411,0,.243,2.802,.263,0x365656,5);
       f(o,0,.151,0,.484,.289,.454,0x766d61,48);
       f(o,0,.41,0,.31,.158,.31,0xe8ac53,5);
       f(o,0,2.811,0,.274,.082,.295,0xffdd88,7);
       for(let k=0;k<2;k++){
          const h=k?1.596:2.273,w=k?2.159:2.683,H=k?.493:.612;
          f(o,0,h,0,w+.133,H+.105,.223,0x274644,4);
          for(const s of [-1,1]){
             const id=k?sub:s>0?front:reverse;
             f(o,0,h,s*.141,w,H,.068,0xffffff,id,s<0?PI:0)
          }
          if(!k)f(o,0,h+.355,0,w+.121,.048,.232,0xffdb92,7)
       }
       if(arrow){
          const side=arrow*(1.623);
          f(o,side,2.273,0,.533,.707,.161,0x254343,4);
          for(let k of [-1,1])f(o,side,2.273+k*.089,0,.296,.086,.232,0xffdf79,7,0,0,-.743*k*arrow)
       }
    }
    blade(1544.713,742.481,-2.918,527,354,355,-1);
    blade(1671.611,774.284,-1.706,527,354,355);
    blade(1836.572,803.814,-2.659,527,354,355);
    blade(1805.662,1053.758,2.817,528,527,355);
    beds(1547.947,743.721,2.012,.962,0xc99568,-.238);
    beds(1838.869,805.327,2.061,1.134,0xe08257,-.384);
    beds(1802.109,1054.72,2.07,1.018,0xf3b86b,.319);
    // Short warm marker lamps below the tree crowns; leave the westward
    // ramp's approach and run-out free, including the open grass behind it.
    for(const [u,v] of [[1585.526,768.651],[1618.782,770.896],[1643.084,771.729],[1672.889,785.401],
                        [1696.794,795.245],[1720.607,791.937],[1750.414,791.679],[1777.814,796.727],
                        [1807.764,797.109],[1796.916,1062.741],[1817.425,1059.376]]){
       const [x,z]=gp(27,u,v),o=piece(null,'pole',x,.356,z,.217,.712,.209,0x3e504e,5);
       form(o,x,.738,z,.19,.132,.184,0xffde96,7);
       form(o,x,.837,z,.241,.061,.222,0x405351,5)
    }
 }
 function life(){
   if(typeof social==='function')social();
   if(typeof streetscape==='function')streetscape();
   EastCourt.build(local,grove);
   riverSigns()
 }
 function ground(g,x0,z0,x1,z1,radar=false){
   if(typeof groundPlan==='function')groundPlan(g,x0,z0,x1,z1,radar)
 }
 return {build,life,ground,metro,front,draw,spinners,sliders,spinDoor,glassPane,courtProps,stairHint}
})();
function parkReal(){return parkEstate.build()}
function parkLife(){return parkEstate.life()}
function parkGround(g,x0,z0,x1,z1,radar=false){return parkEstate.ground(g,x0,z0,x1,z1,radar)}
function parkRealDraw(t){return parkEstate.draw(t)}
function parkSpinDoor(b,ux,uz,theta=0,y=0){return parkEstate.spinDoor(b,ux,uz,theta,y)}
function parkGlass(o,x,y,z,a,w,h,range=96){return parkEstate.glassPane(o,x,y,z,a,w,h,range)}
function parkFront(){return parkEstate.front()}
function parkMetro(x,z,a,k=124,label='',exit='C2'){return parkEstate.metro(x,z,a,k,label,exit)}
// World coordinates, in metres. Open courtyards and ground-floor porticos are outdoors.
function parkRoom(b,x,y,z){
 if(!b||!/^软件园 D[2-7]$/.test(b.name)||b.active<1||y<-.39||y>b.active*b.step+1.54)return null;
 const u=(x-b.x)*b.co-(z-b.z)*b.si,v=abs((z-b.z)*b.co+(x-b.x)*b.si);
 const l=max(0,floor((y+.072)/b.step));
 if(/[234]$/.test(b.name)){
   if(abs(u)>(l?32.401:30.031)||v>(l?36.401:34.166)||u>(l?-11.598:-13.406)&&v<(l?15.012:17.215))return null
 }else{
   if(v>(l?11.577:9.521)||u>(l?27.601:24.224)||u<(l>=3&&l<=7?-22.031:l?-27.602:-24.226))return null
 }
 if(l>=b.active&&b.active<b.levels)return null;
 return {b,l,tag:b.name+' · '+(l>=b.levels?'RF':(l+1)+'F')}
}

// Reuse three of the fixed street pedestrians. Walking, reactions, damage,
// car boarding, following the player and culling stay with the town simulation.
const parkCourtyard=(()=>{
 const props=parkEstate.courtProps,people=[];
 const live=o=>o&&!o.dead&&!o.falling;
 const routes=[
   // The two directions of the arcade leave its centreline and stairs open.
   [[1504.5,668.45],[1477.35,668.14,'north'],[1461,668.8],[1451.15,669.36],[1460.8,669.04],
    [1497.1,669.11],[1514.8,668.41],[1516.41,665.29],[1516.17,660.35,'corner'],[1514.8,668.29]],
   // Delivery run via the south door. The player has a separate pickup bench.
   [[1516.42,689.84],[1516.32,692.11,'turn'],[1514.53,696.44],[1506.21,697.11],[1506.38,700.05,'locker'],
    [1506.14,697.04],[1500.19,696.76],[1500.03,688.12],[1488.25,680.07],[1488.25,671.77],
    [1509.36,671.69],[1516.83,674.18],[1516.66,681.12,'corner'],[1516.61,676.17],[1516.62,658.8,'corner'],[1516.32,675.63]],
   [[1485.41,671.71],[1477.44,671.9,'south'],[1462.67,671.34],[1457.36,671.11,'corner'],
    [1466.48,671.66],[1491.43,671.04],[1510.08,671.05],[1516.66,673.29,'corner'],[1509.78,672.36]]
 ];
 function reset(){
   people.length=0;
   if(guard?.free||!props.block)return;
   const group=crowd.filter(n=>n.id>=10&&n.id<=15&&n.path?.length===4&&!n.seated&&!n.extra&&!n.roadWalk&&!n.follow&&n.x< -77&&n.z>188);
   for(let i=0;i<min(3,group.length);i++){
      const n=group[i],path=routes[i].map(([u,v,action])=>[...gp(27,u,v),action]);
      const [x,z]=path[0],[X,Z]=path[1],a=atan2(X-x,Z-z);
      if(obAt(x,.04,z,.34,1.62))continue;
      const delivery=i===1;
      Object.assign(n,{x,z,a,y:0,heading:a,path,goal:1,wait:0,look:0,courtPass:true,courtSit:false,
        role:delivery?6:i===2?2:0,courier:delivery,variant:delivery?0:i===2?2:4,
        work:!delivery,palette:[0x647393,0xf5a929,0x358b80][i],card:delivery?0:0x42bedd,
        carry:delivery?0:i?4:1});
      people.push({n,i,path,next:1,act:'',until:0,carry:n.carry,last:props.block.last})
   }
 }
 function leave(s,unsafe=false){
   const n=s.n;
   if(s.act){
     if(n.courtSit&&!n.seated){
       // Step off the furniture before restoring ordinary collision checks.
       const z=n.z+(s.act==='north'?.64:-.64);
       if(!obAt(n.x,.03,z,.29,1.56))n.z=z;
       if(n.y<.6&&abs(n.vy)<.22)n.y=.017
     }
     n.courtSit=false;n.carry=s.carry;n.wait=0;s.act='';
     if(unsafe)n.look=0
   }
 }
 function stop(s,act,h){
   const {n}=s,lunch=h>=11.3&&h<14.2,day=h>=6.3&&h<21.5;
   let len=0;
   if(act==='north'||act==='south'){
      if(!live(props[act])||act==='north'&&!lunch&&h<16)return;
      len=lunch?(act==='north'?13.82:19.36):day?(act==='north'?6.2:9.46):4.1;
      n.carry=act==='north'||!lunch?2:4
   }else if(act==='locker'){
      if(!live(props.locker))return;
      len=lunch?5.16:3.73;n.carry=2
   }else if(act==='corner'){
      len=day?1.46:7.08;
      if(!n.courier)n.carry=2
   }
   if(len){
      s.act=act;s.until=sim+len;s.start=sim;s.x=n.x;s.z=n.z;
      n.wait=.24;n.look=0;n.wave=0
   }
 }
 function rest(s,t){
    const {n,act}=s,bench=act==='north'||act==='south';
    const seat=bench?props[act]:null;
    if(sim>=s.until){leave(s);return}
    n.wait=.24;
    if(!bench&&act!=='locker')return;
    const a=bench?act==='north'?0:PI:HPI;
    n.a+=ang(n.a,a)*min(1,t*12);
    if(bench){
       const k=clamp((sim-s.start)*2.93),u=k*k*(3-2*k);
       n.x=mix(s.x,seat.x+(act==='north'?-.137:.211),u);
       n.z=mix(s.z,seat.z+.143*cos(a),u);
       n.y=mix(0,.077,u);n.speed=0;n.vy=0;n.courtSit=u>.52
    }else if(sim-s.start<.31)n.wave=.45
 }
 function tick(t){
   parkEstate.stairHint();
   const b=props.block;
   if(!b||!people.length)return;
   for(let i=people.length-1;i>=0;i--){
     const s=people[i],{n,path}=s;
     const outside=n.seated||n.follow||n===buddy||n.mate||n.guest||n.streetTask||n.roadWalk||n.overtime>sim||n.path!==path;
     const hit=b.last&&b.last!==s.last&&blip(b.last,n)<39,fall=!!b.fall||b.active<b.levels;
     const missing=s.act&&s.act!=='corner'&&!live(props[s.act]);
     s.last=b.last;
     if(outside||hit||missing||fall||n.panic||n.angry||n.down||n.strike||n.swim||n.rescuedDown||abs(n.vx)+abs(n.vz)>.68){
       leave(s,true);
       // Never steer a companion, passenger, displaced actor or responder back
       // through damaged walls. A released citizen stays in the ordinary pool.
       if(!outside&&!n.panic&&(hit||missing||fall)&&!n.down&&!n.angry){
         const src=hit?b.last:b;
         n.heading=atan2(n.x-src.x,n.z-src.z);n.panic=2.71;n.wait=n.look=0
       }
       n.courtPass=false;if(n.path===path)n.path=null;
       people.splice(i,1);continue
     }
     if(s.act){rest(s,t);continue}
     if(n.sleep||n.stuck>0)continue;
     const [x,z,act]=path[s.next];
     if(n.goal===s.next&&(n.x-x)**2+(n.z-z)**2>.68**2)continue;
     const h=inGameTime();
     s.next=(s.next+1)%path.length;
     // Outside the daytime delivery hours, return along the pavement instead.
     if(act==='turn'&&(h<7.1||h>=21.6||!live(props.locker)))s.next=13;
     else if(s.i===1&&s.next===13)s.next=0;
     n.goal=s.next;
     if(act)stop(s,act,h)
   }
 }
 return {reset,tick}
})();
// PARK REAL END
