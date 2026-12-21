function parkInsideSkin(id,g){
 const aspect=id===200?3.35:id===201?2.92:1.74;
 const W=100*aspect;
 g.save();g.scale(512/W,5.12);
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const text=(s,x,y,w,n,c='#fff',i=800)=>{g.textBaseline='middle';g.textAlign='center';g.fillStyle=c;g.font=i+' '+n+'px "Microsoft YaHei UI","PingFang SC",sans-serif';g.fillText(s,x,y,w)};
 const line=(a,c,w=1,p=false)=>{g.beginPath();for(let j=0;j<a.length;j+=2)g.lineTo(a[j],a[j+1]);if(p){g.closePath();g.fillStyle=c;g.fill()}else{g.strokeStyle=c;g.lineWidth=w;g.stroke()}};
 const ink='#173443',jade='#55f3bb',gold='#ffcf62',paper='#fffae8';
 if(id===200||id===201){
  const stair=id===200,c=stair?jade:gold;
  box(-1,-1,W+2,102,ink);box(0,91,W,11,c);box(0,0,89,93,c);
  if(stair){
   line([14,75,32,75,32,59,50,59,50,43,68,43,68,28,80,28],ink,6);
   line([15,49,47,17,26,17,47,17,47,38],ink,6)
  }else{
   for(let s of [-1,1]){
    let x=44+s*17;
    line([x,45-s*26,x,45+s*26,x-12,45+s*14,x,45+s*26,x+12,45+s*14],ink,6)
   }
  }
  const x=(89+W)/2;
  text(stair?'楼梯':'电梯',x,33,W-107,46,paper);text(stair?'S T A I R S':'E L E V A T O R',x,71,W-108,22,c)
 }else if(id===202){
  box(0,0,W,100,'#e9ede8');box(0,0,W,6,'#43bb9a');
  text('创意工作室',48,20,83,14,ink);text('D / LAB',141,19,50,12,'#007c70');
  for(let k=0;k<4;k++){
   box(9+40*k,34,34,6,'#acbbb7');
   for(let j=0;j<3;j++){
     if(k===3&&j===2)continue;
     const x=9+k*40,y=43+j*15;
     box(x,y,34,12,['#ffd865','#ffa18e','#8ce6d5','#89c4ee'][(j+k)%4]);
     box(x+3,y+3,12+6*((j+k)%3),2,'#515d69');box(x+3,y+7,9,1,'#686b6d')
   }
  }
 }else if(id===203){
  const g1=g.createLinearGradient(0,0,0,100);g1.addColorStop(0,'#2c568d');g1.addColorStop(.64,'#f5a58c');g1.addColorStop(1,'#39254b');
  box(0,0,W,100,g1);g.beginPath();g.arc(130,40,22,0,TAU);g.fillStyle='#ffde86';g.fill();
  for(let k=0;k<4;k++)line([k*52-31,73,k*52+6,34+k*4,k*52+57,72],'#836179',1,true);
  for(let i=0;i<19;i++){
   let h=8+((i*19)%29),x=i*9.7;
   box(x,81-h,10,h+19,'#153049');
   for(let y=85-h;y<=88;y+=6)box(x+2,y,3,2,i%2?jade:gold)
  }
  text('成都',31,21,50,21,paper);text('CHENGDU',32,39,44,7.5,paper);
  line([-1,96,56,82,134,91,180,73],'#ffc57c',2.75)
 }
 g.restore()
}
