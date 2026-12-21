// Retail facades are drawn from the same physical walls, canopy beams and
// mullions that the collision system indexes when the city is rebuilt.
const RetailWest=(()=>{
 const white=0xffffff,ink=0x25333e,warm=0xffd38d,stone=0xe6dcc9,gold=0xc6a475;
 function index(){
   if(districts.some(d=>d.retailWest))return;
   const x=-1738,z=-133;
   districts.push({id:districts.length,retailWest:true,name:'银泰城 · 益州大道',short:'银泰城',x,z,
      a:-1747,b:-133,h:5.27,side:-1,u:invU(x),v:invV(z),shot:[-1816,-183,69,-1678,-118,14,61],
      hint:'沿亮灯雨棚走进银泰城，沿街可见开放式商铺与玻璃塔楼'})
 }
 // Local atlas tiles. Draw the graphics at native resolution for each tier.
 function skin(id,g){
   if(id<613||id>628)return false;
   const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   function grad(y,Y,...colors){
     const v=g.createLinearGradient(0,y,0,Y);
     colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v
   }
   function label(t,x,y,w,h,c){
      g.save();g.translate(x,y);g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;
      g.font='bold 100px "Microsoft YaHei UI","Microsoft YaHei",Arial,sans-serif';
      g.scale(w/max(1,g.measureText(t).width),h/100);g.fillText(t,0,0);g.restore()
   }
   function circle(x,y,r,c){
      g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill()
   }
   function arc(x,y,r,from,to,w,c){
      g.beginPath();g.arc(x,y,r,from,to);g.lineWidth=w;g.strokeStyle=c;g.stroke()
   }
   if(id===613||id===614){
      box(0,0,512,512,id===613?grad(0,512,'#e6dccf','#e3dace','#cbc2b7'):grad(0,512,'#3a3536','#27272b','#252730'));
      g.save();g.translate(id===614?66:17,0);g.scale(id===614?.55:.839,1);
      box(18,92,91,317,'#d83a24');
      for(let i=0;i<3;i++){
         box(29+23*i,134+i*41,10,228-i*41,'#fff0bd');
         box(29,127+i*82,64-i*21,20,'#ffd789')
      }
      g.restore();
      label('银泰城',304,203,id===613?305:252,240,id===613?'#202a35':'#fffef4');
      label(id===613?'I N T I M E   C I T Y':'1F   ·   主 入 口',306,386,303,79,id===613?'#33475d':'#ffdf9d');
      for(let y of [14,487])box(0,y,512,7,'#caba8e')
   }else if(id===615||id===625){
      const tower=id===615,n=tower?8:4;
      box(0,0,512,512,grad(0,512,...(tower?['#748a98','#4e6579','#829aad','#65849b','#5d7689']:
      ['#879eaa','#9aaeb9','#627880','#4c656e','#83919b'])));
      for(let j=0;j<6;j++)for(let k=0;k<n;k++){
        const x=k*512/n,y=j*512/6,w=512/n,h=512/6;
        if((k*5+j*3)%7===3)box(x,y,w,h,'#121d3048');
        if((j*7+k*13)%17===3&&tower){
           box(x+3,y+h*.34,w-3,h*.62,'#102033');
           box(x+5,y+h*.34,w-9,h*.44,'#3f576a')
        }
        box(x,y,4,h,'#243847');box(x+3,y,1.6,h,'#dee9eb');
        box(x,y,w,tower?3:7,'#112638');box(x,y+4,w,tower?2:5,'#e0e8f0')
      }
   }else if(id===616){
      box(0,0,512,512,grad(0,512,'#22313b','#614536','#a27e5c','#43372f','#1a2833'));
      for(let i=0;i<4;i++){
        const x=128*i;
        box(x,0,9,512,'#14232e');box(x+10,0,3,512,'#d6bc83');
        box(x+29,83,72,10,'#fff1bd');box(x+30,103,71,3,'#fff7bd88');
        box(x+19,302,97,80,i%2?'#302d34':'#16292f');
        box(x+19,299,97,7,'#fbe2b1');box(x+22,352,91,3,'#fce5b799');
        for(const p of [0,1,2])box(x+32+p*24,248+p*6,15,51-p*6,['#d9bb8d','#543d2d','#f2eddf'][p]);
        box(x+12,94,96,291,grad(93,384,'#b2d3f40d','#aae0ff14','#e4f4ff23'))
      }
      for(const y of [43,123,391,463])box(0,y,512,8,'#222531');
      box(0,39,512,4,'#fff3c9')
   }else if(id===617){
      box(0,0,512,512,grad(0,512,'#beafa1','#ebddcb','#dfcbb8','#c9b9a7'));
      for(let i=0;i<26;i++){
         const x=i*512/26;
         box(x,0,i%6?2:5,512,'#68524675');box(x+4,0,3,512,'#fff5de77')
      }
      for(const y of [0,171,341])box(0,y,512,2,'#76625456')
   }else if(id<=620){
      const i=id-618,fg=['#ffc98f','#f9f3ca','#ffe5b1'][i];
      box(0,0,512,512,['#972237','#075365','#36204d'][i]);
      for(let j=0;j<8;j++)arc(320,317,75+j*30,-2.55-j*.13,.4+j*.08,12+j*.9,
        ['#f85844','#149a9d','#b365a9'][i]);
      circle(291,279,93,fg);circle(337,240,52,['#ea673e','#37c2c6','#ec8078'][i]);
      label(['晴 日','城 里','花 信'][i],138,74,179,56,fg);
      label(['SUN  /  CITY','CITY  WALK','IN  BLOOM'][i],242,452,381,31,fg)
   }else if(id<=623){
      const top=id===623,b=id===622;
      box(0,0,512,512,top?'#30414b':'#f3ede1');
      const c=top?'#ff5547':'#a81c30';
      g.save();g.translate(top?15:5,0);g.scale(top?.7:.9,4.76);
      arc(52,54,34,-.1,TAU-.72,12,c);box(52,49,37,11,c);g.restore();
      label('远大购物中心',top?286:257,208,top?355:289,213,c);
      label('GRAND SHOPPING CENTER',top?287:258,372,top?356:290,72,c);
      if(!top){
        box(417,68,4,376,'#ae9b86');
        label(b?'B':'A',463,261,66,273,c)
      }
   }else if(id===624){
      box(0,0,512,512,'#e9dec8');
      for(let j=0;j<9;j++)for(let k=-1;k<4;k++){
        const x=(k+.26*(j%3))*128,y=j*512/9;
        box(x,y,128,512/9,['#e6dbc7','#e3d4bf','#f4ead9','#dbcdb5','#f3e9d8'][(j*7+k+11)%5]);
        box(x,y,128,2.3,'#86776773');box(x,y,1.7,512/9,'#78583e49');
        if((j*3+k+1)%4===0)box(x,y+52,128,5,'#51402848')
      }
   }else{
      // The three pieces form one panorama across independently breakable
      // LED cabinets. Graphics are original, with no downloaded texture.
      const tile=id-626;
      g.save();g.translate(-tile*512,0);
      box(0,0,1536,512,grad(0,512,'#243a9c','#1258bb','#153a9c'));
      for(let edge of [0,1]){
        const cx=edge?1531:4,cy=edge?372:89;
        for(let k=0;k<7;k++)arc(cx,cy,452-k*64,0,TAU,69,
          ['#de2369','#f77c30','#e1354a','#ffcb56','#9b4096','#ffd562','#f24343'][k]);
        for(let k=0;k<4;k++)circle(edge?1353-k*44:177+k*44,edge?122+k*36:390-k*36,76-k*7,
           ['#fe9167','#00b7d9','#fb4757','#ffe05d'][k])
      }
      label('城市漫游',767,230,464,124,'#fffbde');
      label('CHENGDU    /    GRAND',767,342,412,39,'#ffed94');
      for(let i=0;i<32;i++)box(0,i*16,1536,1.7,'#05062233');
      g.restore()
   }
   return true
 }
 // Swap both the draw metadata and source row before the static renderer
 // chooses a resident slot. The cut faces will inherit this same material.
 function paint(r,id,u=1,v=1,c=white){
   if(!r?.B.a||r.k<0)return;
   r.t=id;r.c=c;
   const B=r.B,k=r.k;
   B.a.setXYZW(k,id,u,v,B.a.getW(k));B.mesh.setColorAt(k,col.setHex(c,T.LinearSRGBColorSpace));
   B.dirty=true
 }
 function row(r){
   const m=r.m.elements;
   return {x:m[12],y:m[13],z:m[14],angle:atan2(m[8],m[10]),w:hypot(m[0],m[2]),h:abs(m[5]),d:hypot(m[8],m[10])}
 }

 // Establish a local frontage from a surveyed canopy. Measure depth from
 // the face, so that a change in road alignment also rotates the additions.
 function ribbon(b,p,back){
   const a=p.angle-b.rot,s=sin(a),c=cos(a);
   const dx=p.x-b.x,dz=p.z-b.z;
   const x=dx*b.co-dz*b.si-s*back,z=dx*b.si+dz*b.co-c*back;
   return TianfuSky.ribbonSide(b,[x-c,z+s],[x+c,z-s])
 }
 function entry(b,o,g){
   const f=ribbon(b,g,g.d*.5),w=min(g.w-.35,9.9);
   const box=f.board(0,0,4.43,g.d+.149,w,1.46,614,ink);
   box.fracture='metal';
   for(const s of [-1,1]){
     const x=s*2.826;
     const post=f.put(0,'trim',x,2.163,.352,.32,4.326,.477,ink);
     f.trim(post,x,.278,.402,.425,.556,.502,gold,5);
     f.light(post,x,2.394,.623,.084,3.48,.067,0xffe7b8,warm);
     for(let j=0;j<2;j++){
       const u=x+s*(.296+.24*j);
       f.trim(post,u,2.249,.268,.086,4.398,.354,gold,5)
     }
     f.trim(o,s*(g.w*.5-.126),4.52,g.d*.5,.263,.577,g.d+.044,ink);
     f.light(o,s*(g.w*.5-.15),4.231,g.d*.5,.14,.073,g.d+.042,warm,0xffd467)
   }
   const lintel=f.put(0,'trim',0,4.24,.379,5.954,.584,.65,ink);
   for(let i=-2;i<=2;i++)f.light(lintel,i*1.185,4.246,.72,1.065,.374,.093,0xfff4d7,warm)
 }
 function poster(f,u,y,w,h,id){
   const q=f.put(0,'trim',u,y,1.197,w+.302,h+.41,.465,ink);
   q.fracture='metal';
   f.trim(q,u,y,1.446,w,h,.144,white,id);
   for(const s of [-1,1])f.light(q,u,y+s*(h*.5+.08),1.442,w+.16,.079,.125,0xffebcb,0xffbc60)
 }
 // Recover each supporting half-plane from the actual curtain wall, not
 // from a second map. Include the entire bay in the convex hull check.
 // The plaza-facing ramps and terraces are outside the occupied volume.
 function concourse(b,dept=false){
   const sides=[],doors=[];
   for(const o of b.all){
     const r=o.draw[0];
     if(!r)continue;
     if(o.type==='wall'&&(dept?r.t===185:o.l===2&&[391,423,69].includes(r.t))){
       const g=row(r),s=sin(g.angle-b.rot),c=cos(g.angle-b.rot);
       const dist=(g.x-b.x)*sin(g.angle)+(g.z-b.z)*cos(g.angle)+g.d*.5;
       const normal=sides.find(n=>n.s*s+n.c*c>.999998);
       if(normal)normal.dist=max(normal.dist,dist);
       else sides.push({s,c,dist})
     }
     if(o.type!=='trim'||abs(o.y-(dept?4.54:b.H>40?5.628:5.69))>.035)continue;
     const g=row(r);
     if(g.d<1.3||g.w<5)continue;
     const s=sin(g.angle-b.rot),c=cos(g.angle-b.rot);
     doors.push({x:(g.x-b.x)*b.co-(g.z-b.z)*b.si,z:(g.x-b.x)*b.si+(g.z-b.z)*b.co,s,c,
       reach:dept?18:b.H>40?58:42,width:dept?3.3:min(9,g.w*.326)})
   }
   b.allowBay=(y,x,z,w,d)=>{
     for(const n of sides)if(n.s*x+n.c*z+(abs(n.s)*w+abs(n.c)*d)*.5>n.dist+.215)return false;
     // Grand's lower atriums already have authored cores, shopfronts and
     // continuous walkways. Avoid growing a second mezzanine through them.
     if(y<(dept?3.3:b.H>40?13:6.2))for(const q of doors){
        const a=x-q.x,r=z-q.z,depth=-(q.s*a+q.c*r);
        if(depth>=0&&depth<q.reach&&abs(q.c*a-q.s*r)<q.width+.5*(abs(q.c)*w+abs(q.s)*d))return false
     }
     return true
   }
 }
 function intime(b,dept,office,front){
   if(dept)concourse(b,true);
   const first=streetSide(b,front);
   for(const o of b.all.slice()){
     if(!o.draw.length)continue;
     const base=o.draw[0],g=row(base);
     if(o.type==='trim'){
       for(const r of o.draw)if(r.t===508){
         // In the original block some wings have a second board directly
         // under their crown sign. Continue the cladding through that row.
         if(dept&&o.y<10)paint(r,616);
         else if(dept&&front===0&&abs(o.y-b.H+4.083)<.01)paint(r,617);
         else paint(r,613)
       }
       if(dept&&abs(o.y-4.54)<.04&&g.w>4&&g.d>1.3&&cos(g.angle-first.a-b.rot)>.998)entry(b,o,g);
       continue
     }
     if(o.type!=='wall')continue;
     if(dept&&base.t===48&&abs(o.y-b.H+5.51)<.01){
       paint(base,617,max(1,g.w/10.82),1);continue
     }
     if(base.t===20||base.t===187){
       paint(base,616,max(1,round(g.w/7)),max(1,round(g.h/5.5)));continue
     }
     if(base.t!==185)continue;
     if(office){
       paint(base,615,max(.25,g.w/10.4),max(1,g.h/11.14));continue
     }
     if(!dept)continue;
     // A continuous curved fascia around the department store, matching
     // the pitch of each physical wall even on the rounded corners.
     const h0=max(5.68,g.y-g.h*.5),top=b.H-.486,dh=top-h0;
     paint(base,616,max(1,round(g.w/6.62)),max(1,round(g.h/5.42)));
     if(dh<1)continue;
     const a=g.angle,s=sin(a),c=cos(a),w=g.w+.271;
     function clad(y,e,width,h,d,color,t=4,u=1){
       form(o,g.x+s*e,y,g.z+c*e,width,h,d,color,t,a,0,0,u,1)
     }
     clad(h0+dh*.5,.673,w,dh,.504,white,617,max(.54,w/10.82));
     clad(h0+.019,.761,w+.058,.527,.509,ink);
     clad(h0-.196,.901,w,.113,.317,0xffd078,7);
     clad(top-.027,.698,w,.235,.471,gold,5);
     clad(top-.218,.827,w,.093,.289,0xffdc9b,7)
   }
   if(!dept)return;
   // One street-facing triptych per long wing, kept below the high sign.
   const primary=front===3&&b.w<110;
   const gallery=primary||front===0?streetSide(b,2):first;
   for(const s of [-1,0,1])poster(gallery,6.36*s,primary?14.21:10.411,5.524,primary?12.5:7.738,619+s)
 }
 function relocateSign(o,y){
   // Vertical move only. Existing horizontal occupancy remains exact.
   const dy=y-o.y;o.y=y;
   for(const r of o.draw){
     r.m.elements[13]+=dy;
     r.B.mesh.setMatrixAt(r.k,r.m);r.B.dirty=true
   }
 }
 function blade(o,g,y,e,h,d,col){
   form(o,g.x+sin(g.angle)*e,y,g.z+cos(g.angle)*e,g.w+.012,h,d,col,4,g.angle)
 }
 function hallA(b,o,g){
   if(o.type!=='wall')return;
   const base=o.draw[0];
   if(base.t===69){
      paint(base,625,max(1,g.w/7.4),1.38);
      // Connect the blades to their own pane instead of bridging the hall
      // with a single screen that survives when an individual bay is lost.
      for(let k=0;k<8;k++)blade(o,g,g.y+(k-3.5)*1.535,.799,.132,.211,0xa9bec7)
   }else if(base.t===4&&o.l===3&&g.h>13){
      paint(base,4,1,1,0x222934);
      for(let k=0;k<4;k++)blade(o,g,g.y+(k-1.5)*3.18,.498,.32,.577,0x252f3b)
   }else if(base.t===391&&g.y>8&&g.y<11)paint(base,625,1,.766)
 }
 function hallB(b,f){
   const alum=0xd3dcdf;
   // Projecting glazed portal and a rooftop lantern. The upper logo
   // remains readable in front of this glass volume.
   for(let l=1;l<=3;l++)for(let k=-1;k<=1;k++){
     const u=k*8.078,h=6.35,y=(l+.5)*h,e=.424+.067*(1-abs(k));
     const q=f.put(l,'trim',u,y,e,8.063,h,.774,white,625,1,.679);
     q.fracture='glass';
     for(let i=0;i<4;i++)f.trim(q,u,y+(i-1.5)*h/4,e+.415,8.086,.103,.215,alum);
     f.trim(q,u-4.017,y,e+.391,.117,h,.23,alum)
   }
   for(const s of [-1,1]){
     const q=f.put(3,'trim',s*6.047,26.786,-.876,12.092,3.922,3.721,white,625,1.55,.452);
     q.fracture='glass';
     f.trim(q,s*6.047,28.739,-.78,12.135,.299,4.09,ink);
     f.light(q,s*6.047,28.556,1.208,12.093,.129,.122,alum,0xe7f7ff)
   }
   // Physical, separately hittable LED cabinets. Each has a matching
   // portion of the panorama using the engine's packed UV offset.
   for(let x=0;x<3;x++)for(let y=0;y<2;y++){
     const u=26.732+x*12.82,Y=9.724+y*6.376;
     const q=f.put(1+y,'trim',u,Y,1.415,12.82,6.376,.851,ink);
     q.fracture='metal';
     const [X,Z]=f.pt(u,1.415+.851*.5+.172*.5);
     band(b,q,X,Y,Z,12.773,6.329,.172,white,626+x+y/8192,f.a,0,0,1,.5);
     f.trim(q,u,Y+(y?3.194:-3.194),1.914,12.856,.276,.298,ink);
     f.light(q,u,Y+(y?3.19:-3.19),2.059,12.819,.078,.087,0xe4fbff,0xd1f9ff)
   }
   for(let i=0;i<5;i++){
     const u=24.231+i*7.999;
     const q=f.put(3,'trim',u,22.071,.458,7.998,5.481,1.337,white,625,1,.63);
     q.fracture='glass';
     for(let j=0;j<4;j++)f.trim(q,u,19.453+j*1.679,1.147,8.005,.108,.164,alum)
   }
 }
 function grand(b,A){
   concourse(b);
   let front;
   for(const o of b.all.slice()){
     if(!o.draw.length)continue;
     const base=o.draw[0],g=row(base);
     if(o.type==='trim'){
       const logo=o.draw.find(r=>floor(r.t)===420);
       if(logo&&o.y>5){
         if(o.y<8){paint(logo,A?621:622);relocateSign(o,4.672)}
         else paint(logo,623)
       }
       if(!A&&o.y>7.5&&o.y<11)for(const r of o.draw)
         if([103,104,112,114,126,127,154].includes(r.t))paint(r,616);
       if(!A&&g.x<b.x-25&&abs(g.y-5.69)<.035&&g.w>22&&g.d>6&&sin(g.angle)<-.9){
         front=ribbon(b,g,g.d*.5-.6705)
       }
     }else if(o.type==='wall'&&base.t===423){
       paint(base,624,max(.64,g.w/12),max(.63,g.h/9.25));
       if(A&&abs(sin(g.angle))>.9){
         blade(o,g,g.y-g.h*.5+.093,.337,.187,.461,stone);
         blade(o,g,g.y+g.h*.5-.19,.299,.376,.355,0xf2e4cd)
       }
     }else if(A)hallA(b,o,g);
     else if(o.type==='wall'&&base.t===391&&o.l>0)paint(base,625,max(.7,g.w/7.77),.748)
   }
   if(front)hallB(b,front)
 }
 function build(){
   for(const b of houses){
      if(b.name==='银泰城 · 百货')intime(b,true,false,b.intimeFace);
      else if(b.name==='银泰城 · 办公楼')intime(b,false,true,b.intimeFace);
      else if(b.name==='银泰城 · 街区')intime(b,false,false,b.intimeFace);
      else if(b.name==='远大购物中心 · A馆')grand(b,true);
      else if(b.name==='远大购物中心 · B馆')grand(b,false)
   }
 }
 return {index,skin,build}
})();
