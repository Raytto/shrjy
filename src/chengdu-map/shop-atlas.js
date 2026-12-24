 // One shared sign and stock sheet. A separate strip keeps the west mall
 // lettering out of the random pool of ordinary neighbourhood signs.
 function shopAtlas(){
   const a=document.createElement('canvas');a.width=512;a.height=560;
   const g=a.getContext('2d',{alpha:false});
   const names=['桐巷鲜果','蓉城百货','锦江小卖部','安逸茶铺','幺妹蔬菜','槐树便利','川味干杂','竹里茶行'];
   const trim=['#963932','#256158','#2b5e80','#665444','#a14a2a','#39685d','#803830','#55633d'];
   const stock=['#b74c3c','#73995c','#e3bb5d','#8597ad','#ead9b2','#4e6944','#ba7443','#abada0'];
   const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   for(let i=0;i<8;i++){
     g.save();g.translate(i%2*256,floor(i/2)*48);
     rect(0,0,256,48,trim[i]);rect(4,4,248,1,'#daa763');rect(4,42,248,1,'#d4a150');
     g.font='bold 29px "Microsoft YaHei UI",sans-serif';g.textAlign='center';g.textBaseline='middle';
     const name=names[i];
     for(let j=0;j<name.length;j++){
       const x=128+(j-(name.length-1)*.5)*37;
       g.fillStyle='#38261c';g.fillText(name[j],x+1,26);
       g.fillStyle='#ffedbc';g.fillText(name[j],x,24)
     }
     for(const x of [15,241]){
       g.fillStyle='#dcaf63';g.beginPath();g.arc(x,24,7,0,TAU);g.fill();
       rect(x-2,22,4,4,trim[i])
     }
     g.restore();
     g.save();g.translate(i%4*128,192+floor(i/4)*160);
     rect(0,0,128,160,'#543728');
     for(let j=0;j<5;j++){
       const top=j*31+2,n=8+(j+i)%5;
       rect(4,top,120,27,'#33271e');
       for(let k=0;k<n;k++){
         const w=117/n-1,x=6+k*117/n,h=14+((i+k*5+j*3)%9);
         const col=stock[(3*i+floor(k*.5)+2*j)%8],y=top+27-h;
         rect(x,y,w,h,col);rect(x,y,w,2,'#cdad74');
         if((j+i)%2===0)rect(x+w*.2,y-3,w*.6,3,col);
         rect(x+1.5,y+5,w-2.5,5,'#f2deaf');
         rect(x+2,y+6,w-3,1,trim[(j+k)%8])
       }
       rect(0,top+27,128,3,'#a67a4a');rect(0,top+27,128,1,'#d3bc89');
       for(let k=0;k<5;k++)rect(6+24*k,top+28,7,2,'#ead5ae')
     }
     rect(0,0,4,160,'#936b4a');rect(124,0,4,160,'#936b4a');
     g.restore()
   }
   for(const [i,name] of ['麦当劳','龙湖时代天街'].entries()){
     const x=i*256;
     rect(x,512,256,48,i?'#345258':'#9f3029');
     rect(x+3,514,250,2,'#eca843');
     g.font='bold 28px "Microsoft YaHei UI",sans-serif';g.textAlign='center';g.textBaseline='middle';
     g.fillStyle=i?'#ecf0ec':'#ffdf7c';g.fillText(name,x+128,537)
   }
   const texture=new T.CanvasTexture(a);texture.colorSpace=T.NoColorSpace;
   texture.anisotropy=2;return texture
 }
