// Artwork for D4. All shapes are generated at atlas creation, including the
// woven shades. No photographs, screen captures or labelled desks are needed.
const D4Identity=(()=>{
 const ink='#191b20',gold='#ffbf25';
 function badge(g,x,y,d,negative=false){
  g.save();g.translate(x,y);g.scale(d/100,d/100);
  if(!negative){
   for(const [p,col] of [[0,ink],[5,gold]]){
    g.fillStyle=col;g.beginPath();g.roundRect(p,p,100-p*2,100-p*2,20-p);g.fill()
   }
  }
  g.fillStyle=negative?gold:ink;
  g.beginPath();g.moveTo(6,55);g.lineTo(24,50);g.lineTo(32,39);g.lineTo(42,36);
  g.quadraticCurveTo(41,29,33,17);g.quadraticCurveTo(47,18,54,29);
  g.lineTo(56,15);g.bezierCurveTo(70,22,67,32,74,42);
  g.quadraticCurveTo(90,57,95,81);g.lineTo(84,86);
  g.quadraticCurveTo(71,69,52,68);g.quadraticCurveTo(40,69,30,73);
  g.quadraticCurveTo(13,75,8,62);g.closePath();g.fill();
  g.fillStyle=negative?ink:gold;g.beginPath();g.moveTo(37,46);g.lineTo(46,42);g.lineTo(43,47);g.fill();g.restore()
 }
 function label(g,x,y,w,neon=false){
  g.save();g.translate(x,y);g.scale(w/470,w/470);
  // Rounded sign lettering, individually spaced ▸ wall, window, canopy.
  if(!neon)badge(g,0,0,100);
  const p=new Path2D('M127 7V62H169 M231 7H188 M188 34H225 M188 62H231 M302 16A28 28 0 1 0 304 51V35H282 M351 5A29.5 29.5 0 1 1 350.9 5 M400 7V40C400 72 454 72 454 40V7');
  g.lineWidth=12.3;g.lineJoin='round';g.lineCap='square';g.strokeStyle=ink;
  if(neon){
   g.translate(-118,15);g.shadowColor='#ff8b00';g.shadowBlur=9;g.strokeStyle='#ffae12';g.lineWidth=16;g.stroke(p);g.shadowBlur=0;g.strokeStyle='#fff6bf';g.lineWidth=10;
  }
  g.stroke(p);
  if(!neon){
   g.fillStyle=ink;g.font='bold 26px Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';
   for(let k=0;k<5;k++)g.fillText('GAMES'[k],129+k*81,90);
  }
  g.restore()
 }
 function skin(id,g){
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const fill=(...colors)=>{
   let a=g.createLinearGradient(0,0,0,512);colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));rect(0,0,512,512,a)
  };
  if(id===543||id===544){
   if(id===543){
    fill('#ab9d86','#e5d9c1','#f3ead6','#eee6d4','#d6cbb2');
    for(let k=4;k<507;k+=5){rect(k,0,1.2,512,'#62513713');rect(0,k,512,1,'#fffcf02e')}
    rect(0,498,512,4,'#b8ae99');rect(0,503,512,9,'#ede9dc');
    g.scale(1,.735);label(g,120,104,272)
   }else{fill('#d6c8ae','#f1e9da','#dbceb6');g.scale(1,3.8);label(g,23,18,466)}
  }else if(id===545){
   fill('#282629','#171619','#37281f','#211d1a');g.scale(1,3.8);label(g,39,8,584,true)
  }else if(id===546){
   fill('#292727',ink,'#131416');badge(g,64,59,384,true)
  }else if(id===547){
   // Three lobes with a cut jewel in each. The ironwork is separate geometry.
   const palette=['#aa3221','#efa12d','#d96920','#fff297','#268274','#cc4026','#97cd92','#497e95'];
   fill('#ffea87','#803118','#ef9e2b');
   g.strokeStyle='#332b24';g.lineWidth=5;
   const poly=(points,c)=>{
    g.fillStyle=c;g.beginPath();points.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.fill();g.stroke()
   };
   for(let x=-1;x<=4;x++)for(let y=-1;y<=4;y++){
    const u=32+x*149+(y%2)*74.5,v=52+y*138;
    g.save();g.translate(u,v);g.scale(.89,1);
    poly([[0,-127],[83,0],[0,127],[-83,0]],palette[(x+3*y+10)%8]);
    for(let j=0;j<8;j++){
     g.rotate(PI/4);poly([[0,0],[-22,-39],[0,-68],[22,-39]],palette[(x*2+y+8+j*3)%8])
    }
    poly([[0,-23],[-19,0],[0,23],[19,0]],'#fff695');g.restore()
   }
   for(let k=0;k<5;k++)rect(0,k*126,512,6,'#291e1b')
  }else if(id===548){
   fill('#eff0ea','#cad4d1','#b9c1bf');
   rect(0,0,512,62,'#204252');rect(0,57,512,6,'#ffb34b');
   g.font='bold 36px Arial, sans-serif';g.fillStyle='#f7fafc';g.fillText('快 递 柜    /    D 4',256,31);
   for(let i=0;i<7;i++)for(let j=0;j<8;j++){
    const x=4+i*72,y=65+j*55;
    rect(x,y,71,53,'#717e81');rect(x+1,y+1,68,50,(i+j*3)%13?'#dfdfd5':'#efb331');
    rect(x+54,y+18,7,11,'#85969b');rect(x+4,y+2,58,1,'#ffffff')
   }
   rect(218,121,142,163,'#15303b');rect(233,138,112,83,'#54b4c9');rect(233,236,60,10,'#86dbad');rect(232,260,110,9,'#091123')
  }else if(id===549){
   badge(g,0,0,512)
  }else return false;
  return true
 }
 // Raised letters follow the blue glass return. Keep the gaps transparent.
 function raised(d,o,x,y,w){
  const k=w/475,F=(u,v,a,b,col=0x171a1b,r=0,t=5)=>d.f(o,x+(u-237)*k,y+(51-v)*k,.356,a*k,b*k,.187,col,t,0,0,r);
  F(52,50,101,101,0x1c1b1a);
  d.f(o,x-185*k,y+k,.459,100*k,100*k,.033,0xffffff,549);
  function arc(u,v,r0,first,last,r=26,th=11){
   let n=Math.ceil((last-first)*r/10);
   for(let j=0;j<n;j++){
    const a=first+(j+.5)*(last-first)/n;
    F(u+r*cos(a),v+r*sin(a),(r+th*.48)*(last-first)/n+.52,th,r0,HPI-a)
   }
  }
  F(128,31,12,62);F(149,57,43,12);
  F(189,31,12,62);
  for(let j=0;j<3;j++)F(210,6+j*25.5,j===1?31:44,11);
  arc(278,31,undefined,.68,TAU-.65);F(293,34,29,10);F(302,42,10,17);
  arc(352,31,undefined,0,TAU);
  for(let i of [400,452])F(i,19,11,37);
  arc(426,36,undefined,0,PI);
  // The smaller, widely tracked GAMES line uses individual narrow strokes.
  const glyphs=['01110/10000/10111/10001/01110','00100/01010/11111/10001/10001','10001/11011/10101/10001/10001','11111/10000/11110/10000/11111','01111/10000/01110/00001/11110'];
  glyphs.forEach((g,i)=>g.split('/').forEach((line,j)=>{
   for(let m of line.matchAll(/1+/g))F(124+i*80+(m.index+m[0].length*.5)*4,80+j*4,m[0].length*4,4.15)
  }))
 }
 return {skin,raised}
})();
