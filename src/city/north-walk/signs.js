function northSkin(id,g){
 const W=[884,606,300,426,438,345,94,436][id-192];
 if(!W)return;
 g.save();g.scale(512/W,5.12);
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const line=(a,c,w=1,closed=false)=>{
  g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);
  if(closed){g.closePath();g.fillStyle=c;g.fill()}else{g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 };
 const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
 const wash=(...a)=>{let p=g.createLinearGradient(0,0,0,100);a.forEach((c,j)=>p.addColorStop(j/(a.length-1),c));box(-2,-2,W+4,105,p)};
 const text=(s,x,y,w,h,c='#fffdee',weight=800)=>{
  g.font=weight+' '+h+'px "Microsoft YaHei UI","PingFang SC",sans-serif';g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,w)
 };
 const light='#ffebaa',snow='#f6fff5',ink='#111b38',azure='#64edff';
 if(id===192){
  wash('#30383c','#222d36','#344349');
  for(let y=8;y<100;y+=14)box(0,y,W,1.7,'#121920');
  for(let x=43;x<W;x+=44)box(x,6,1.6,92,'#6b7774');
  // Two lines of illuminated wayfinding on a shallow openwork supporting frame.
  let x=22;
  for(let [title,sub,w,c] of [['东门广场','EAST PLAZA',233,'#ff7269'],['环球购物中心','GLOBAL MALL',326,'#ffda5f'],['海洋乐园','WATER PARK',226,'']]){
   for(let j=0;j<title.length;j++){
    let xx=x+w*(j+.5)/title.length;
    text(title[j],xx+2,40,56,54,'#0e151e');text(title[j],xx,37,56,54,c||['#55dfff','#ff9840','#7fef94','#ffe05c'][j])
   }
   text(sub,x+w/2,78,w,25,snow,700);x+=w+27
  }
 }else if(id===193){
  wash('#19255d','#557ae5','#ffc4ae','#233e88');dot(449,46,24,'#ffe79f');
  for(let j=0;j<37;j++)box((j*137)%W,7+(j*7)%31,j%5?1:3,1.2,'#fffbcd');
  for(let i=0;i<15;i++){
   let x=i*43-8,h=31+15*sin(i*2.38);
   line([x-45,71,x,h,x+54,71],'#467bc1',1,true);
   line([x-18,h+(71-h)*.4,x,h,x+24,h+(71-h)*.444,x+6,h+6,x+1,h+13,x-7,h+6],'#d0fdf8',1,true)
  }
  box(0,67,W,35,'#143775');
  for(let i=0;i<55;i++){
   let x=i*11.4-8,y=47+15*sin(i*1.753);
   box(x,y,13,71-y,'#133261');
   if(i%4===0)box(x+9,y-7,1.9,10,light);
   for(let k=y+2;k<67;k+=4)box(x+2+(i%3),k,3.5,1.53,i%2?azure:light);
   box(x-2,74+(i*13)%26,5+i%4*4,1.6,i%3?azure:'#ea9990')
  }
  for(let j=0;j<3;j++)for(let i=0;i<2;i++){const a=[];for(let x=0;x<W+5;x+=4)a.push(x,80+4*j+7*cos(.046*x-.38*j+i*.35));line(a,i?'#ffcf88':'#20c5f6',1.3)}
  // Original pixel panda. A square-window silhouette and a mountain skyline share the screen.
  g.save();g.translate(236,47);g.rotate(-.16);
  for(let s of [-1,1])dot(s*23,-24,12,ink);
  for(let k=-9;k<=9;k++){
   let w=3.5*round(10*Math.sqrt(1-k*k/95));
   box(-w,k*3.4,2*w,3.65,snow)
  }
  for(let s of [-1,1]){
   dot(s*15,-2,8.3,ink);dot(s*18,3,7,ink);dot(s*13,-4,2.2,snow);box(s*24-3,9,7,3,'#ffa29c');
   line([0,11,3*s,14,8*s,12],ink,1.9)
  }
  box(-3,7,6,4,ink);g.restore();
  for(let d of [1,0]){
   text('遇见成都',339+d,41+d,120,31,d?ink:snow);
   text('C H E N G D U',339+d,64+d,112,14,d?ink:light)
  }
 }else if(id===194){
  wash('#fff3cd','#e4a34a','#905429','#c39263');
  g.save();g.scale(1,.31);
  for(let j=-1;j<=40;j++)for(let i=-1;i<=6;i++){
   const x=i*50+(j%2)*25,y=j*8.33;
   line([x-25,y,x,y-8.3,x+25,y,x,y+8.3],'#7f481e77',1,true);
   line([x-23.7,y,x,y-7,x+23.7,y],'#ffdd88',1.7);
   line([x-20,y,x,y+6.8,x+20,y],'#d69656',2.7);
   line([x-20,y,x,y-5.7,x+20,y],'#8e582f',2.4)
  }
  g.restore();
 }else if(id===195){
  box(-1,-1,W+2,102,'#125699');box(330,0,W-323,100,'#01396b');box(0,93,W,9,'#24cad1');
  text('锦城广场',196,34,242,47);text('JINCHENG PLAZA',196,73,230,21,snow,650);text('E2',378,49,76,54,light);
  dot(44,47,31,snow);box(29,27,30,32,'#1461a2');box(33,32,22,13,snow);
  for(let i of [-1,1]){dot(44+8*i,52,3,snow);line([44+6*i,55,44+15*i,66],'#1461a2',3)}
 }else if(id===196){
  wash('#3a3024','#161e21','#251f1b');box(0,7,W,1.6,light);box(0,91,W,1.6,light);
  text('S K P',104,51,157,65);box(199,20,1.6,60,'#c49655');
  text('成都 · 西门',314,38,183,34,light,650);text('WEST ENTRANCE',314,71,182,18)
 }else if(id===197){
  wash('#122347','#215488','#1f3262','#25155a');
  for(let i=0;i<52;i++){
   const x=W*i/52,h=19+27*pow(.5+.48*sin(TAU*i/13+.835),2)+13*sin(TAU*i/26);
   box(x,99-h,4,h,i%2?'#298bda':'#66f2e3');
   for(let y=83-h;y>0;y-=13)box(x+1,y,1.15,2.3,'#b3ebff99')
  }
  for(let i=0;i<9;i++){
   const a=[];
   for(let k=0;k<=60;k++)a.push(k*W/60,30+i*4.3+(12+10*sin(i*.76))*sin(TAU*k/60)+8*sin(TAU*k/30));
   line(a,i%3===0?'#ffd1bd':i%3===1?'#66ddff':'#e794fc',i%3?1.25:2.5)
  }
 }else if(id===198){
  wash('#06327a','#0592d2','#62f7e8','#03556e');
  for(let i=0;i<15;i++)dot((i*53)%W,i*13%96,.7+i%3*.47,'#acfff7');
  for(let i=0;i<4;i++){
   let x=22+i*17,y=40-11*sin(2.4*i);
   line([x-8,y,x-4,y-4,x+4,y-4,x+8,y-1,x+13,y-5,x+13,y+5,x+8,y+1,x+3,y+4,x-4,y+4],i%2?'#ffb744':snow,1,true);dot(x-3,y-1,.9,ink)
  }
  text('海洋乐园',47,64,87,20,ink);text('WATER PARK',47,80,80,11,ink)
 }else if(id===199){
  wash('#013750','#075961','#144a60');text('金融岛码头',243,36,318,47,light);text('JINJIANG   /   FINANCIAL ISLAND',243,75,301,18,snow);
  line([22,47,73,47,63,62,31,62],snow,1,true);line([48,9,48,43,22,43],light,1,true);line([54,18,54,43,71,43],snow,1,true);
  for(let y of [69,76])line([18,y,28,y+3,38,y,48,y+3,58,y,68,y+3,78,y],azure,2.4)
 }
 g.restore()
}
