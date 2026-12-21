   // One style at a time. Keep the shared island and the actual train/gate
   // dimensions. Finish changes live above the crowd or on the column faces.
   label('column',192,1024);
   const finishes={
     四河:[0x68becc,0x224b71,'河湾'],
     华阳:[0xffe369,0xaf6536,'檐下'],
     海昌路:[0xf5c53f,0x87521b,'白浪'],
     广福:[0xeed73f,0x495461,'涟漪'],
     红石公园:[0xb0dd92,0x237064,'花径'],
     麓湖:[0x9dcff4,0x245481,'折光'],
     武汉路:[0x8ec881,0x286052,'林间'],
     天府公园:[0xa0e1eb,0x266487,'湖岸'],
     西博城:[0xedbc63,0x474156,'丝路'],
     广州路:[0xbbdf8f,0x1d6262,'芙蓉'],
     兴隆湖:[0x7fe2d0,0x126c81,'水影'],
     科学城:[0x90cdff,0x182f63,'星野']
   };
   let trimRoot,styleName;
   function interior(name){
     const spec=finishes[name];
     if(styleName===name)return !!spec;
     styleName=name;
     if(trimRoot){
       S.remove(trimRoot);
       for(const mesh of trimRoot.children){assets.delete(mesh);mesh.dispose()}
       trimRoot=null
     }
     if(!spec)return false;
     const [base,accent,motif]=spec;
     const hex=n=>'#'+n.toString(16).padStart(6,'0'),a=hex(base),b=hex(accent);
     const stars=motif==='星野'||motif==='丝路',garden=['林间','花径','芙蓉'].includes(motif);
     const dots=motif==='水影',zig=motif==='折光',eaves=motif==='檐下',park=motif==='湖岸';
     const flower=(p,x,y,r,c)=>{
       for(let j=0;j<5;j++)p.dot(x+sin(j*TAU/5)*r,y+cos(j*TAU/5)*r,r*.79,c);
       p.dot(x,y,r*.57,'#ffdb6a')
     };
     const pattern=board('column',a),g=pattern.g;
     for(let j=0;j<8;j++){
       if(dots||stars){
         for(let k=0;k<40;k++)pattern.dot(5+j*26,8+k*26,1.8+(j*59+k*83)%7,(j+k)%5===0?b:wh)
       }else if(garden){
         for(const v of [0,733])flower(pattern,((j*83)%197),v+25+32*j,9+j,j%2?'#ff9297':b)
       }else if(!eaves){
         for(const v of [0,737]){
           g.beginPath();g.moveTo(-4,v+32*j+41);
           g.quadraticCurveTo(95,v+32*j+(zig?4:109),202,v+32*j-27);
           g.strokeStyle=j%4?wh:b;g.lineWidth=zig?15:8;g.stroke()
         }
       }
     }
     pattern.rect(0,37,192,14,b);pattern.rect(0,991,192,19,b);
     pattern.rect(0,246,192,546,b);
     g.drawImage(signs.name.tex.image,10,256,172,526);
     const wrap=batch(),{box,placard,lit}=wrap;
     for(const d of sides)for(const z of columns){
       const x=d*2.36;
       for(const r of [0,HPI,PI,-HPI])placard('column',x+.321*sin(r),2.2,z+.321*cos(r),.635,3.73,r);
       box(x,4.11,z,.704,.12,.712,accent);
       box(x,4.37,z,.803,.389,.803,base);
       for(let j=0;j<3;j++){
         const width=.86+j*(garden?.4:park?.31:.145),y=4.62+.128*j;
         box(x,y,z,width,.134,width,j===1?accent:base)
       }
       if(garden||eaves)for(const sign of sides){
         box(x+sign*.506,4.49,z,.146,1.14,.262,accent,0,0,-sign*.81);
         box(x,4.49,z+sign*.506,.262,1.14,.146,accent,0,sign*.81)
       }
     }
     // Ceiling ribs follow the lake, a gabled ridge or the broken line of
     // Luhu. Stair headroom and the door lighting stay untouched.
     if(stars||zig||motif==='涟漪')box(0,4.97,4.5,8.46,.039,55,stars?accent:0x273844);
     for(let j=0;j<54;j++){
       const z=j-22;
       for(const d of sides){
         const phase=n=>zig?abs(n%4-2)*.67:sin(n*.521)*.50;
         const x=phase(j),next=phase(j+1);
         if(eaves){
           box(.69*d,4.725,z,1.48,.094,.143,accent,0,0,-d*.21)
         }else{
           box(d*(2.52+(x+next)*.5),4.784,z+.5,.117,.053,.043+hypot(1,next-x),
             j%4||!zig?base:0xffffff,atan2(d*(next-x),1),0,0,light)
         }
         if(stars)for(let t=0;t<5;t++){
           const r=.034+.012*((t+3*j)%5);
           lit(d*(.12+(371*t+31*j)%350/100),4.905,z+(t*19+j*7)%81/100,r,.038,r,t%2?white:base)
         }
         if(dots||garden||park){
           box(.69*d,4.817-x*.22,z,1.27,.177,.227,base,0,0,.148*d*x);
           lit(.69*d,4.706-x*.22,z,.61,.036,.119,0xeeffff)
         }
       }
     }
     trimRoot=wrap.finish();
     const poster=board('city',b),p=poster.g;
     const sky=p.createLinearGradient(0,0,0,518);sky.addColorStop(0,b);sky.addColorStop(1,a);
     poster.rect(0,0,768,512,sky);poster.dot(574,176,73,stars?'#ace0ff':'#fff2b0');
     if(stars){
       for(let j=0;j<112;j++)poster.dot(j*137%768,(j*71)%296,1+j%3,wh);
       p.strokeStyle='#ffffff96';p.lineWidth=6;p.beginPath();
       p.ellipse(574,176,142,23,-.31,0,TAU);p.stroke()
     }
     for(let j=0;j<3;j++){
       p.fillStyle=[wh,a,b][j];p.beginPath();p.moveTo(0,512);
       for(let x=0;x<=768;x+=12)p.lineTo(x,253+j*42+sin(x*.012+j)*35+cos(x*.018-.71*j)*29);
       p.lineTo(768,512);p.fill()
     }
     for(let j=0;j<41;j++){
       if(garden)flower(poster,j*71%765,366+(j*73)%157,5+(j*13)%13,j%3===0?wh:'#db766e');
       else poster.rect(j*211%722,380+j*53%127,9+(j*17)%67,4, j%3? a : wh)
     }
     if(motif==='芙蓉'){
       for(let d of sides)poster.dot(387+d*91,244,49,dk);
       poster.dot(387,302,115,wh);
       for(let d of sides){poster.dot(387+d*49,297,34,dk);poster.dot(381+d*47,289,10,wh)}
       poster.dot(387,335,15,dk)
     }
     poster.text(name,44,67,53,wh,380,'left');poster.text('01   /   '+motif,45,126,28,wh,328,'left');
     return true
   }
