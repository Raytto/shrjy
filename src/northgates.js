// Northern end of Tianfu Avenue. Street furniture and pools use the same metric
// survey grid as RoadReal. The shell is a destructible warped curtain wall.
function northGateSkin(id,g){
  if(id<390||id>398)return false;
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const grad=(x,y,X,Y,...cols)=>{
    const a=g.createLinearGradient(x,y,X,Y);cols.forEach((s,i)=>a.addColorStop(i/(cols.length-1),s));return a
  };
  const rule=(x,y,X,Y,c,w=3)=>{
    g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke()
  };
  function text(s,x,y,w,h,c,bold=700,font='"Microsoft YaHei UI", "Microsoft YaHei", Arial, sans-serif'){
    g.save();g.font=bold+' 100px '+font;g.textAlign='center';g.textBaseline='middle';
    g.translate(x,y);g.scale(w/g.measureText(s).width,h/100);g.fillStyle=c;g.fillText(s,0,0);g.restore()
  }
  g.save();g.clearRect(0,0,512,512);
  if(id===390||id===391){
    if(id===390){g.save();g.scale(.5,1)}
    const shop=id===391,C=shop?6:8,R=shop?2:3,W=512/C,H=512/R;
    for(let j=0;j<R;j++){
      const Y=j*H;
      for(let i=0;i<C;i++){
        const X=i*W,k=cos((j*11+i)*11.741),glint=k>.26;
        const tint=shop?(glint?'#91b6c7':'#739db3'):(glint?'#7194a8':'#59788f');
        g.globalAlpha=.56+.077*k;
        rect(X,Y,W+.2,H+.2,grad(0,Y,0,Y+H,shop?'#b1d2db':'#96adbc',tint,shop?'#326985':'#38586e','#28475f'));
        g.globalAlpha=1;
        if(k<-.21)rect(X,Y+H*.23,W,H*(.2-.09*k),'rgba(217,231,221,.16)');
        if(glint)rule(X+W*.91,Y+H*.22,X+W*.16,Y+H*.81,'rgba(239,253,255,.08)',W*.25);
        rect(X,Y,4,H,shop?'#c1ced2':'#90a5ae');rect(X+4,Y,2.8,H,'#3a505d');
        if(!(i%2)){rect(X+W*.44,Y+H*.69,W*.35,H*.061,'#30495b');rect(X+W*.44,Y+H*.68,W*.35,H*.019,'#aac1c4')}
      }
      rect(0,Y,512,5,'#cadcdc');rect(0,Y+5,512,7,'#364e61');
      rect(0,Y+.218*H,512,3,'#5d7785');
      rect(0,Y+.806*H,512,H*.185,shop?'#7899a3':'#4e6878');
      rect(0,Y+.81*H,512,5,shop?'#eef6f3':'#b6c7c9');
      rect(0,Y+.91*H,512,7,'#294150');rect(0,Y+.958*H,512,4,'#e0e9e5')
    }
    if(!shop){
      g.restore();
      // A second, opaque section of the atlas is reserved for the shadowed
      // sail. It reflects the sky in horizontal strips without office lights.
      rect(256,0,256,512,grad(256,0,486,480,'#375567','#233e56','#274459'));
      for(let i=0;i<8;i++){
        const x=257+32*i;
        rect(x,0,1.52,512,'#81909e');
        rect(x+1.66,0,2,512,'#2c414e')
      }
      for(let j=0;j<3;j++){
        const y=j*512/3;
        rect(256,y,256,4,'#7e919b');rect(256,y+5,256,8,'#172e40');
        rect(256,y+122,256,4,'#657e8a');rect(256,y+131,256,25,'rgba(17,41,54,.4)')
      }
    }
  }else if(id===392){
    g.save();g.scale(.5,1);
    rect(0,0,512,512,'#f8f9f2');
    for(let y=0;y<512;y+=128){
      rect(0,y+2,512,84,grad(0,y,0,y+84,'#fffffd','#e6edf0','#c9d6da'));
      rect(0,y+84,512,40,grad(0,y+84,0,y+121,'#1c3246','#536371'));
      rect(0,y+120,512,8,'#86969d');
      for(let x=4;x<512;x+=107)rect(x,y,1.5,83,'#a6b2b7')
    }
    g.restore();
    rect(256,0,256,512,grad(0,0,0,512,'#91c8e3','#57a3d1','#407aa6','#226095'));
    for(let i=0;i<7;i++){
      const x=257+i*36.4;
      rect(x,0,1.98,512,'#376182');rect(x+1.16,0,1.47,512,'#7caacc')
    }
    rect(256,441,256,13,'#92ccdf');
    rect(256,457,256,46,'#264761');
  }else if(id===393){
    const n=6,m=4,W=512/n,H=512/m;
    g.globalAlpha=.67;rect(0,0,512,512,grad(0,0,442,497,'#71b2cf','#95c3d9','#6794af','#437b9a'));
    g.globalAlpha=1;
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const x=i*W,y=j*H;
      rect(x,y,4,H,'#314c60');rect(x+4,y,4,H,'#b8cfd4');
      rect(x,y,W,3,'#d7e3e2');rect(x,y+3,W,3,'#5d7a8a');
      if((i+j)%2)rule(x,y,x+W,y+H,'#a0bbc0',2.2);else rule(x+W,y,x,y+H,'#a0bbc0',2.2);
      if(j%2===0)rule(x+W*.5,y,x+W*.5,y+H,'#8eabb5',2)
    }
  }else if(id===394){
    rect(0,0,512,512,grad(0,0,0,512,'#305775','#183245','#36576c'));
    for(let x=1;x<512;x+=32)rect(x,0,1.6,512,'#4d687a');
    for(let y=1;y<512;y+=81)rect(0,y,512,2.2,'#61798c');
    text('环 球 中 心',258,187,401,247,'#071e32',900);
    text('环 球 中 心',256,176,401,247,'#ffdf85',900);
    text('G L O B A L   C E N T E R',256,389,410,91,'#f9f5df',700,'Arial, sans-serif')
  }else if(id===395||id===398){
    const warm=id===398;
    rect(0,0,512,512,warm?grad(0,0,460,254,'#321536','#ce5774','#ee9962'):grad(8,0,515,500,'#1258aa','#148dac','#152d68'));
    for(let i=0;i<20;i++){
      g.beginPath();g.moveTo(-26,277+i*10);
      g.bezierCurveTo(180,795-i*28,330,66+i*19,534,-72+i*36);
      g.strokeStyle=warm?'#ffc99b74':'#92e2ec80';g.lineWidth=3;g.stroke()
    }
    if(warm){
      text('SKP',256,215,207,171,'#fffaf0',500,'Georgia, serif');
      text('C H E N G D U',256,346,199,50,'#ffffff',600)
    }else{
      text('天 堂 岛 海 洋 乐 园',256,219,414,145,'#fffcf1',900);
      text('PARADISE ISLAND   •   OCEAN PARK',256,346,318,54,'#f0fcff',600)
    }
  }else if(id===396){
    rect(0,0,512,512,'#1a1c25');
    text('SKP',256,211,368,277,'#fffef5',500,'Georgia, serif');
    text('C H E N G D U',256,401,369,68,'#fff9e8',400,'Arial, sans-serif')
  }else{
    rect(0,0,512,512,grad(0,0,0,512,'#312622','#eadeb5','#98745a','#302529'));
    rect(0,0,512,88,'#292933');
    for(let i=0;i<6;i++){
      const x=i*85;
      rect(x+8,118,78,242,grad(x,0,x+80,0,'#887259','#d9bd94','#927155'));
      for(let j=0;j<3;j++){
        const y=150+j*63;
        rect(x+12,y,62,4,'#ffe9ad');
        rect(x+18,y+28,19,29,['#684441','#49393b','#927252'][(i+j)%3]);
        rect(x+43,y+35,23,22,'#ede1ca');rect(x+11,y+56,64,4,'#5e473b')
      }
      rect(x,67,73,6,'#ffecba');
      rect(x,82,6,430,'#252b30');rect(x+5,89,2,385,'#aba085');
      rect(x+12,382,58,88,'rgba(42,45,48,.38)');
      rule(x+63,108,x+26,355,'#effaff17',27)
    }
    rect(0,470,512,42,'#71665d');
    text('T I A N F U    •    S T U D I O',256,39,251,30,'#fae2af',700)
  }
  g.restore();return true
}
const NorthGates=(()=>{
  const W=0xffffff,milk=0xf5f6f0,pearl=0xdfe9e7,ink=0x233e51,tan=0xe5d2ad,gilt=0xffcd74,ice=0x87ecfc;
  const TURNS=[-1,1],springs=[],boxes=[];
  let sheets,foam,film,pools,columns;
  const coord=(x,z)=>gp(54,x,z);
  const point=(b,x,y,z)=>[b.x+x*b.co+z*b.si,y,b.z+z*b.co-x*b.si];
  const shift=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
  function attach(o,B,m,c,t,u=1,v=1,priority=0){
    const k=B.add(m,c,t,u,v,1,priority);
    if(k>=0)o.draw.push({B,k,m:m.clone(),c,t})
  }
  function body(o,x,y,z,w,h,d,c,t=0,a=0,p=0,r=0,u=1,v=1,layer=0,B=stat){
    attach(o,B,trs(m1,x,y,z,w,h,d,a,p,r),c,t,u,v,layer);return o
  }
  /* @include city/north-gates/entry-and-atrium.js */
  /* @include city/north-gates/hotel.js */
  /* @include city/north-gates/plaza.js */
  /* @include city/north-gates/shops-and-gardens.js */
  /* @include city/north-gates/water.js */
  function build(){
    initSheets();initWater();
    boxes.length=0;
    center();
    plaza();
    shops();
    garden();
    pumps();
  }
  return {build,draw}
})();
function globalPlazas(){NorthGates.build()}
function northGateDraw(){NorthGates.draw()}
