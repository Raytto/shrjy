// NORTH WALK START
// Hand-painted signs for 8x10 extraMap. Coordinates are authored at the final panel aspect.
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
function northWalk(){
 const ivory=0xf6f4e9,alum=0xc7d0d3,brass=0xb68748,ice=0x92edff,warm=0xffdc8b,slate=0x213e55;
 // Each panel is anchored to its own obstruction or to an original host, never to the sky.
 const pair=(b,o,x,y,z,w,h,d,c,t,a=0,off=0)=>band(b,o,x+sin(a)*off,y,z+cos(a)*off,w,h,d,c,t,a);
 const front=(b,o,x,y,z,w,h,t,a=0,f=.08)=>pair(b,o,x,y,z,w,h,.044,0xffffff,t,a,f);
 function pot(b,x,z,r,tall=0){
  let o=blockAt(b,0,'bench',x,.27,z,r*2,.54,r*2,0xc7b39d,48,0,1,1,1,pillars);
  const ring=(y,d,h,c,t=5,B=pillars)=>band(b,o,x,y,z,d,h,d,c,t,0,0,0,1,1,B);
  ring(.433,r*2.08,.044,warm,7);ring(.56,r*2.12,.092,ivory);ring(.66,r*1.97,.19,0x497242,52);
  if(tall){
   ring(.78+tall*.28,.112,tall*.72,0x694832,51);
   ring(.76+tall*.76,r*1.79,tall*.71,0x447e48,52,greens);
   ring(.76+tall*1.05,r*1.18,tall*.52,0x83aa43,52,greens)
  }else ring(.817,r*1.8,.45,0x76a63a,52,greens)
 }
 function eastHall(b){
  // The shallow ribbed shell is built in the existing hall's coordinates. No change to supports.
  const base=b.d*.5;
  const arc=(n,rad,v,depth,fn)=>{
   for(let i=0;i<n;i++){
    const p=i*2/n-1,q=(i+1)*2/n-1,x0=p*rad,x1=q*rad,z0=v+depth*(1-p*p),z1=v+depth*(1-q*q);
    fn((x0+x1)/2,(z0+z1)/2,hypot(x1-x0,z1-z0),atan2(z0-z1,x1-x0),i,x0,z0,x1,z1)
   }
  };
  for(let k=0;k<13;k++){
   const f=k/12,r=18.46*sqrt(1-.933*f*f),h=9.51+.949*k,depth=5.2-3.28*f*f;
   arc(7,r,base+.34+.65*f,depth,(x,z,w,a,i)=>{
    const o=blockAt(b,h<11.4?1:h<15.9?2:h<20.3?3:4,'trim',x,h,z,w+.125,1.01,.29,0x334650,4,a);
    pair(b,o,x,h+.38,z,w+.22,.183,.84,k%3===0?ivory:alum,4,a,.226);
    pair(b,o,x,h+.29,z,w+.16,.079,.29,0x767f80,5,a,.41);
    if(k===12||k%3===1)pair(b,o,x,h+.32,z,w+.16,.037,.061,k===12?warm:0xfff1d1,7,a,.66)
   })
  }
  arc(13,20.8,base-.31,7.256,(x,z,w,a,i,x0,z0,x1,z1)=>{
   const o=blockAt(b,1,'trim',x,8.66,z,w+.13,.34,.37,ivory,5,a);
   pair(b,o,x,8.455,z,w+.23,.096,.21,0xffffdc,7,a,.152);
   pair(b,o,x,8.91,z,w+.28,.12,.61,0xebf4f4,4,a,-.16);
   band(b,o,x,8.957,(z+32.61)*.5,3.33,.14,max(.39,z-33.69),0x6a919f,6);
   const Z=min(35.83,z-.65);
   longBeam(b,o,x0,8.83,z0,x1,8.21,Z,.14,ivory);
   longBeam(b,o,x1,8.81,z1,x0,8.11,Z,.13,ivory);
   longBeam(b,o,x1,8.76,z1,x1,8.065,33.14,.097,alum);
   pair(b,o,x,8.175,z,w+.17,.073,.15,alum,4,a)
  });
  const plaque=blockAt(b,1,'trim',0,10.18,39.63,17.76,2.04,.19,0x232e3a,4);
  front(b,plaque,0,10.18,39.63,17.71,2,192,0,.116);
  for(let x=-8.6;x<9;x+=2.15)band(b,plaque,x,9.02,39.44,.06,.57,.09,alum,4);
  const tv=blockAt(b,0,'trim',0,6.601,36.24,16.79,2.85,.35,0x142939,4);
  front(b,tv,0,6.61,36.24,16.62,2.735,193,0,.204);
  for(let s of [-1,1]){
   const a=.36*s;
   const o=blockAt(b,0,'trim',10.33*s,6.608,35.5,4.22,2.83,.31,slate,4,a);
   pair(b,o,10.33*s,6.6,35.5,4.13,2.7,.055,0xffecd5,194,a,.195);
   {
    const x=s*15.31,z=33.68;
    let t=blockAt(b,0,'trim',x,3.81,z,4.212,4.56,.33,0x324b5b,4);
    front(b,t,x,3.82,z,4.072,4.39,198,0,.188);
    band(b,t,x,1.55,z,4.212,.076,.41,ice,7)
   }
   for(let j=0;j<3;j++){
    const x=s*(23.3+6.7*j),m=blockAt(b,0,'trim',x,6.72,34.66,5.34,.31,.57,ivory,5);
    band(b,m,x,6.566,34.786,5.29,.063,.375,warm,7)
   }
  }
  // Keep the original door bays open, including the exact clear width between each pair of posts.
  for(let o of b.all){
   const x=(o.x-b.x)*b.co-(o.z-b.z)*b.si,z=(o.x-b.x)*b.si+(o.z-b.z)*b.co;
   if(o.type==='lintel'&&z>30){
    band(b,o,x,4.401,32.86,4.09,.69,.26,brass,4);
    band(b,o,x,4.416,33.023,3.8,.48,.19,0x364b54,6);
    band(b,o,x,4.073,32.99,4.12,.078,.39,warm,7);
    band(b,o,x,4.905,36.83,4.12,.267,.28,ivory);
    band(b,o,x,4.74,36.912,4.14,.057,.14,0xffede1,7);
    for(let s of [-1,1]){
     const xx=x+s*1.898;
     band(b,o,xx,2.024,32.86,.156,4.046,.288,brass,4);
     band(b,o,xx,2.184,33.013,.047,3.77,.029,0xffdf9a,7);
     band(b,o,xx,4.43,32.968,.061,.63,.34,alum,4);
     band(b,o,xx,4.478,34.57,.06,.073,3.56,warm,7);
     band(b,o,x+s*.59,4.42,32.994,.062,.655,.39,brass,4)
    }
   }
   if(o.type==='core'&&o.l<=2){
    const side=abs(z)>26.1&&abs(x)<32.4;
    if(!side&&(abs(x)<34||abs(z)>25))continue;
    const yy=o.y+o.h*.5-.2,xx=side?x:(x>0?31.89:-31.89),zz=side?(z>0?22.899:-22.899):z,a=side?0:HPI,w=side?8.26:8.45;
    band(b,o,xx,yy,zz,w,.224,.15,0xfff6e5,4,a);
    band(b,o,xx,yy-.104,zz,w,.061,.153,warm,7,a);
    if(o.l===0){
     band(b,o,xx,yy+.57,zz,w,.83,.11,0x8196a1,6,a);
     band(b,o,xx,yy+.986,zz,w,.071,.15,brass,4,a)
    }
   }
   if(o.type==='floor'&&o.l===0&&z>40.17&&abs(x)>10.7){
    for(let s of [-1,1]){
     band(b,o,x,.357,z+s*1.277,6.97,.06,.132,ice,7);
     band(b,o,x+3.432*s,.347,z,.14,.082,2.65,0xbed5df,4)
    }
   }
  }
  // A low interior return step bridges the existing 54 cm drop on both portals.
  for(let s of [-1,1])for(let i=-2;i<=2;i++){
   const x=i*7.12,o=blockAt(b,0,'floor',x,.127,34.567*s,7.123,.27,1.173,0xd9d0b9,48);
   band(b,o,x,.266,34.093*s,7.119,.02,.079,brass,4)
  }
  // White stone paving and brass inlays frame the east axis without obstructing the drive aisle.
  for(let i=-2;i<=2;i++)for(let j=0;j<2;j++){
   let x=i*4.06,z=39.368+3.25*j;
   let o=blockAt(b,0,'floor',x,.048,z,4.052,.075,3.238,0xd5cfc2,48);
   if(!j)band(b,o,x,.094,z-1.389,4.072,.021,.07,0x8a6943,5);
   if(abs(i)===2){
    band(b,o,x,.093,z,.39,.024,3.22,0xb09972,5);
    band(b,o,x,.112,z,.085,.021,3.22,0xffe1b0,7)
   }
  }
  // Short, independent pool islands leave the through route and the original central atrium clear.
  for(let s of [-1,1]){
   const x=13.9*s;
   for(let j=-1;j<=1;j++){
    const z=j*4.39,o=blockAt(b,0,'floor',x,.219,z,6.38,.419,4.38,0xeae3d9,48);
    band(b,o,x,.449,z,5.88,.067,4.39,0x328ba3,6);
    for(let t of [-1,1])band(b,o,x+3.05*t,.464,z,.093,.079,4.38,ice,7);
    if(j)band(b,o,x,.49,z+2.04*j,6.28,.087,.245,ivory,5);
    const a=(j+1)*.6+1.11;
    for(let k=0;k<6;k++){
     let xx=x+(k-2.5)*.778,h=.719+1.87*(1+cos(k*.61+a));
     band(b,o,xx,.481+h*.5,z,.643,h,.67,0x297397,6);
     band(b,o,xx,.52+h,z,.684,.084,.684,ice,7)
    }
   }
   for(let i of [-1,1])pot(b,x,8.32*i,.86,2.38)
  }
 }
 const globe=houses.find(b=>b.kind==='global');if(globe)eastHall(globe);
 // The metro portal is a covered public shortcut. There is no train simulation below the deck.
 function metroPortal(){
  const b=site('锦城广场站 · E2',MX(368.73),MZ(138.6),3.74,5.84,3.44,1,.053,'metroEntrance');
  for(let z of [-1.92,0,1.92]){
   const f=blockAt(b,0,'floor',0,.067,z,3.71,.121,1.916,0xacb1ae,48);
   for(let j of [-1,0,1])band(b,f,0,.144,z+j*.615,.35,.046,.558,0xf9b93b,5);
   for(let s of [-1,1]){
    const x=s*1.633,t=blockAt(b,0,'wall',x,1.412,z,.164,2.754,1.971,0x91b6c9,6);
    band(b,t,x,.51,z,.289,1,1.961,slate,4);
    band(b,t,x,1.052,z,.328,.082,1.974,alum,5);
    band(b,t,x,1.428,z+s*.91,.224,2.873,.115,ivory,5);
    band(b,t,s*1.469,2.623,z,.078,.11,1.929,ice,7);
    const roof=blockAt(b,0,'trim',.929*s,2.804,z,1.89,.178,1.944,0x90afba,6);
    band(b,roof,.93*s,2.933,z,2,.143,2.012,0xdbe0df,5,0,0,-.109*s);
    band(b,roof,1.899*s,2.814,z,.11,.222,2.044,0x286187,4)
   }
  }
  for(let s of [-1,1])boardAt(b,0,0,2.924,2.899*s,3.84,.896,195,s>0?0:PI);
  boardAt(b,0,1.83,2.577,0,3.85,.924,195,HPI);
  boardAt(b,0,-1.83,2.577,0,3.85,.924,195,-HPI);
  for(let v of [85.7,95.5,125.5,148.49]){
   let x=MX((v>116?368.88:366.7)+.043*(v-118)),z=MZ(v),a=.046;
   const bed=piece(null,'bench',x,.17,z,3.74,.34,6.06,0xc8b9a1,48,0,a);
   form(bed,x,.401,z,3.46,.144,5.83,0x799d47,52,a);
   for(let s of [-1,1]){
    form(bed,x+cos(a)*1.878*s,.271,z-sin(a)*1.878*s,.071,.043,6.055,warm,7,a);
    form(bed,x+.369*s,.635,z+1.89*s,2.483,.347,1.441,s<0?0x658b46:0x4c8251,52,a);
    for(let i=-2;i<=2;i++)form(bed,x+i*.441+.369*s,.868,z+1.86*s+.33*sin(i*2),.272,.194,.238,(i+s)%2?0xffb6b2:0xffdd62,0,a)
   }
  }
 }
 metroPortal();
 function skpWalk(){
  const X=MX(425.8),Z=MZ(101),towers=houses.filter(o=>o.kind==='waterTower');
  if(towers.length!==6)return;
  // Wrap low bands of stone and light around the individual, still destructible fountain coping.
  const edge=[];
  region(X,Z,11.71,o=>{
   if(o.b||o.type!=='trim'||abs(o.y-.21)>.002)return;
   let u=(o.x-X)/10,v=(o.z-Z)/9.12;
   if(abs(hypot(u,v)-1)<.003)edge.push([o,atan2(u,v)])
  });
  for(let [o,a] of edge){
   const dot=(r,y,w,h,d,c,t)=>form(o,o.x+sin(a)*r,y,o.z+cos(a)*r,w,h,d,c,t,a);
   dot(.666,.088,2.355,.128,1.046,0xb8ae99,48);
   dot(.971,.167,2.321,.056,.08,warm,7);
   dot(.268,.241,2.242,.161,.166,0xece8dc,5)
  }
  // Reuse the existing planter supports. Inner and outer bronze folds disappear with each wall.
  for(let b of houses)if(b.kind==='sunken'){
   const ring=b.all.filter(p=>p.type==='wall');
   for(let o of ring){
    const x=o.x-b.x,z=o.z-b.z,a=atan2(x,z/.761),w=.264*b.w/2.18,h=o.h;
    for(let s of [-1,1])pair(b,o,x,h*.46,z,w+.049,h*.81,.055,0xffe6bc,194,a,s*.201);
    if(h>1)pair(b,o,x,h-.177,z,w+.1,.061,.12,warm,7,a,-.22);
    if(h<.83||h>1.62){
     pair(b,o,x,h+.646,z,w+.12,.046,.071,brass,4,a,-.46);
     pair(b,o,x,h+.419,z,.057,.49,.059,brass,4,a,-.46)
    }
   }
  }
  // Smoothly flared west passage. Rise the planted edges in lieu of cutting a tunnel into the river bed.
  const b=site('成都 SKP · 西门步廊',MX(409.28),MZ(114.68),5.12,9.29,3.81,1,-HPI,'mallGate');
  for(let k=-3;k<=3;k++){
   let z=k*1.32;
   const f=blockAt(b,0,'floor',0,.053,z,4.12,.09,1.314,k%2?0xafa593:0xbcb3a5,48);
   for(let s of [-1,1]){
    const narrow=k<=0&&s<0;
    const r=narrow?1.65+(k===0?.1:0):(s>0?1.704:1.858)+.105*max(0,abs(k)-1)**2,x=r*s,a=narrow?k===0?-.081:0:.182*k*s,h=2.517-.149*abs(k)**1.3,w=1.373/cos(a),rot=a+HPI;
    const wall=blockAt(b,0,'wall',x,h*.5,z,w,h,.328,0xffe4bd,194,rot);
    pair(b,wall,x,h-.104,z,w+.083,.078,.381,warm,7,rot);
    pair(b,wall,x,h+.078,z,w+.107,.253,.617,ivory,5,rot);
    pair(b,wall,x,h+.215,z,w+.131,.062,.589,brass,4,rot);
    pair(b,wall,x,h+.602,z,w+.079,.055,.05,brass,4,rot,-.05);
    pair(b,wall,x,h+.411,z,.043,.402,.042,brass,4,rot,-.05);
    pair(b,wall,x,.171,z,w+.082,.202,.413,0x927252,4,rot);
    if(abs(k)>1)pair(b,wall,x,h+.363,z,w+.052,.272,.562,k>0?0x599347:0x94af48,52,rot,s*.185);
    band(b,f,s*1.427,.114,z,.051,.038,1.313,warm,7);
    band(b,f,s*1.02,.108,z,.043,.029,1.313,brass,4);
    if(abs(k)===1){
     const p=blockAt(b,0,'trim',s*1.891,2.986,z,.51,1.213,1.368,0xc98f57,194);
     band(b,p,s*1.853,3.583,z,.684,.174,1.42,ivory,5)
    }
   }
   if(abs(k)<=1){
    const arch=blockAt(b,0,'lintel',0,3.079,z,4.026,.963,1.337,0xdbad6c,194);
    band(b,arch,0,3.563,z,4.35,.149,1.389,ivory,5);
    band(b,arch,0,3.724,z,3.96,.262,1.28,0x70984b,52);
    for(let j of [-1,0,1])band(b,arch,0,2.567,z+j*.437,3.626,.064,.071,j?brass:warm,j?4:7)
   }
  }
  for(let s of [-1,1])boardAt(b,0,0,3.12,2.158*s,4.378,.97,196,s>0?0:PI,0x6f5530);
  // Broad walk between the curb and water, with the original west-side destination kept clear.
  for(let k=0;k<4;k++){
   let x=MX(403.116+2.887*k),z=MZ(101.61);
   let f=piece(null,'floor',x,.061,z,2.299,.104,3.534,k%2?0xc9bda5:0xd1c4ae,48);
   for(let s of [-1,1]){
    form(f,x,.126,z+s*1.487,2.307,.027,.069,brass,4);
    form(f,x,.13,z+s*1.604,2.292,.038,.083,warm,7)
   }
  }
  const x=MX(408.18),z=MZ(106.34),a=-HPI-.078;
  let sign=piece(null,'bench',x,.642,z,3.34,1.287,.581,0x473b32,4,0,a);
  form(sign,x-.319,.729,z,3.17,1.024,.047,0xffffff,92,a);
  form(sign,x,.136,z,3.57,.261,.809,0xbea180,48,a);
  form(sign,x,1.299,z,3.416,.057,.635,warm,7,a);
  for(let [u,v,h] of [[405.87,93.39,1.29],[408.25,95.44,.62],[405.54,109.83,0],[411.03,108.17,.81],[412.87,134.15,1.31],[429.72,70.61,1.33]]){
   let x=MX(u),z=MZ(v);
   let o=piece(null,'bench',x,.256,z,1.322,.512,1.322,0xd4ccb4,48,0,0,1,1,1,pillars);
   form(o,x,.457,z,1.35,.052,1.35,warm,7,0,0,0,1,1,1,pillars);
   form(o,x,.72+h*.31,z,1.254,.654+h,1.254,0x72a848,52,0,0,0,1,1,1,greens)
  }
 }
 skpWalk();
 // Stacked, flared silver shell framed by the avenue, Jinyue Road and the riverside drive.
 function performanceHall(){
  const b=site('成都金融城演艺中心',MX(417.46),MZ(5.63),23.28,19.18,8.65,4,.284,'concert');
  const N=24,tan=Math.tan(PI/N),basalt=0x273b4e;
  for(let i=0;i<N;i++){
   const a=i*TAU/N,s=sin(a),c=cos(a);
   for(let j=0;j<4;j++){
    const rx=j?8.82+.674*j:8.61,rz=j?6.748+.623*j:6.519;
    const x=rx*s,z=rz*c,w=2*tan*hypot(rx*c,rz*s),r=atan2(rz*s,rx*c),y=j?1.388+j*2.012:1.226;
    if(j===0){
     if(min(i,N-i)<=1||abs(i-18)<2){
      const o=blockAt(b,j,'lintel',x,2.487,z,w+.12,.29,1.31,basalt,4,r);
      pair(b,o,x,2.327,z,w+.11,.056,.175,warm,7,r,.551);
      continue
     }
     const o=blockAt(b,j,'wall',x,y,z,w+.09,2.469,.36,0x9eb0b5,68,r);
     pair(b,o,x,y,z,.117,2.44,.554,ivory,5,r,.074);
     pair(b,o,x,.134,z,w+.12,.28,.68,basalt,4,r);
     pair(b,o,x,2.258,z,w+.104,.183,.787,alum,5,r,.171);
     if(i%3===0)pair(b,o,x,2.19,z,w,.046,.102,warm,7,r,.536)
    }else{
     const o=blockAt(b,j,'wall',x,y,z,w+.134,2.039,.587,j===1?0x97aeb4:0xbcc8cb,5,r);
     // The inclined fascia and its acoustic reveal belong to this exact wall bay.
     const shell=(v,y,w,h,d,c,t,angle=.268)=>band(b,o,x+sin(r)*v,y,z+cos(r)*v,w,h,d,c,t,r,angle);
     shell(.232,y+.013,w+.195,1.881,.498,j===1?0xb9c8cc:j===2?0xe1e6e5:ivory,5);
     shell(.191,y-.971,w+.234,.225,.796,basalt,4,0);
     shell(.464,y-.895,w+.199,.048,.356,j===2?warm:ice,7,0);
     if(j<3)shell(-.751,y-.832,w+.021,.038,.135,j===1?0xff997b:ice,7,0);
     if(j===3){
      if(i>=15||i<=2)shell(.522,y-.022,w+.103,1.443,.038,0xffffff,197);
      shell(.131,8.427,w+.339,.257,1.52,basalt,4,0);
      shell(-.879,8.416,w+.079,.116,1.188,0x647983,5,0);
      shell(.787,8.298,w+.259,.044,.172,ice,7,0)
     }
    }
   }
  }
  // Independently breakable roof chords with two partial spiral seams.
  const roof=[],step=1.494;
  for(let i=-7;i<=7;i++){
   const t=(abs(i)+.54)/7.65,x=i*step,d=18.055*sqrt(1-t*t)+.16;
   let o=blockAt(b,3,'floor',x,8.395,0,step+.008,.253,d,0x647983,5);
   roof.push(o);
   band(b,o,x-.654,8.531,0,.031,.033,d-.22,0x465b68,4)
  }
  for(let j=0;j<2;j++)for(let i=0;i<19;i++){
   const a=i*.241+.13+j*.31,r=3.27+j*2.63+.042*i,x=sin(a)*r,z=cos(a)*r*.794;
   const w=hypot(cos(a),sin(a)*.794)*r*.252;
   let o=roof[7+round(x/step)];
   band(b,o,x,8.565,z,w+.067,.079,.217,0xbccbd0,4,atan2(.794*sin(a),cos(a)));
  }
  // Open ground-level entry bays on both the plaza and avenue sides.
  for(let a of [0,-HPI]){
   const r=a?9.512:7.434,w=a?5.44:6.74;
   const x=sin(a)*r,z=cos(a)*r;
   const cover=blockAt(b,0,'trim',x,2.721,z,w+.396,.208,2.426,0x94adbc,6,a);
   pair(b,cover,x,2.652,z,w+.526,.245,.139,ivory,4,a,1.187);
   pair(b,cover,x,2.517,z,w+.525,.078,.109,warm,7,a,1.181);
   for(let s of [-1,1]){
    let X=x+cos(a)*(w*.5-.28)*s,Z=z-sin(a)*(w*.5-.28)*s;
    let p=blockAt(b,0,'trim',X,1.266,Z,.193,2.64,.256,0x9f8557,4,a);
    pair(b,p,X,1.388,Z,.053,2.14,.079,0xffeda1,7,a,.132)
   }
   boardAt(b,1,x+sin(a)*1.142,3.285,z+cos(a)*1.142,w,.962,161,a,basalt)
  }
  // Inset floor strips align with the two entry axes and keep the cross aisle open.
  for(let k=-4;k<=4;k++){
   let x=k*1.771,d=13.52*sqrt(1-k*k/25)+.592;
   let o=blockAt(b,0,'floor',x,.064,0,1.767,.104,d,k===0?0x722b3a:0x343d4b,k?48:5);
   if(!k)for(let s of [-1,1])band(b,o,.723*s,.125,0,.057,.026,d,0xffb174,7)
  }
  for(let [x,z,w,d] of [[0,8.734,6.38,3.977],[0,12.907,2.527,4.369],[-9.564,0,4.19,4.12],[-12.484,0,1.648,3.97]]){
   let o=blockAt(b,0,'floor',x,.064,z,w,.113,d,0xc6c0af,48);
   for(let s of [-1,1])band(b,o,x+(x<0?0:w*.387*s),.134,z+(x<0?d*.384*s:0),x<0?w:.071,.031,x<0?.071:d,warm,7)
  }
  // Low interior stage and alternating seats, with a clear central aisle.
  for(let k=-1;k<=1;k++){
   const x=k*2.58;
   let o=blockAt(b,0,'floor',x,.243,-3.61,2.576,.484,2.597,0x352940,4);
   band(b,o,x,.433,-2.277,2.58,.058,.098,0xff9276,7);
   band(b,o,x,.508,-3.61,2.57,.053,2.475,0x865834,51)
  }
  let screen=blockAt(b,0,'trim',0,2.108,-5.196,7.71,2.417,.093,basalt,4);
  front(b,screen,0,2.093,-5.196,7.61,2.28,197);
  band(b,screen,0,.682,-5.186,7.652,.464,.139,basalt,4);
  for(let s of [-1,1]){
   let x=s*4.341;
   let o=blockAt(b,0,'trim',x,2.34,-4.89,.75,4.229,.31,0x261d38,4);
   for(let k of [-1,0,1])band(b,o,x+.253*k,2.553,-4.723,.089,3.274-.59*s*k,.114,k?ice:0xff7ea3,7);
   longBeam(b,o,x,4.55,-4.976,x*.47,5.539,-4.976,.126,ice,7);
   longBeam(b,o,x,4.821,-4.962,x*.47,5.774,-4.962,.058,warm,7)
  }
  for(let i of [-1,1])for(let k=0;k<3;k++){
   const x=i*3.731,z=1.23+k*.94;
   let bench=blockAt(b,0,'bench',x,.201,z,4.077,.432,.649,0x8f3445,4);
   for(let j=-2;j<=2;j++)band(b,bench,x+j*.78,.679,z+.258,.737,.649,.172,k===0?0xe36454:0xbd4157,4,0,.127);
   band(b,bench,x,.124,z-.329,4.064,.031,.052,0xffb076,7)
  }
  for(let s of [-1,1])pot(b,s<0?-7.34:5.81,9.764,.68,1.44);
 }
 performanceHall();
 function riverWalk(){
  // A small timber landing aligned with the planted east bank of the upper branch of Jinjiang.
  // Its waterside edge stays on land; the navigable channel, flood map and existing bridge remain untouched.
  const b=site('锦江 · 金融岛码头',MX(488.49),MZ(43.37),10.785,4.87,3.362,1,-HPI+.149,'marina');
  for(let i=-2;i<=2;i++){
   const x=i*2.146,o=blockAt(b,0,'floor',x,.083,-.055,2.14,.158,4.746,0xa47c53,51);
   for(let k=-2;k<=2;k++)band(b,o,x+k*.431,.168,-.055,.022,.014,4.73,0x573f36,4);
   band(b,o,x,.178,2.216,2.141,.063,.125,0xffd192,7);
   if(abs(i)===2){
    for(let s of [-1,1]){
     const t=blockAt(b,0,'bench',x,.402,1.979*s,1.977,.651,.184,0x775234,51);
     band(b,t,x,.818,1.979*s,2.027,.106,.191,0x382f32,4);
     band(b,t,x,.731,2.053*s,1.917,.062,.087,warm,7);
     for(let k of [-1,1])band(b,t,x+.859*k,.557,s*1.979,.124,1.096,.135,0x554233,4)
    }
   }
  }
  for(let s of [-1,1])for(let k of [-1,1]){
   const x=s*2.279,z=-.335+1.26*k;
   const p=blockAt(b,0,'wall',x,1.397,z,.219,2.797,.219,0x733930,51);
   band(b,p,x,.421,z,.341,.46,.332,0x534e4a,48);
   band(b,p,x,2.31,z,.351,.437,.336,0xaa5237,4);
   band(b,p,x,2.42,z,.362,.053,.368,0xffd489,7);
   const X=x+.429*s,Z=z+.11*k;
   longBeam(b,p,x,1.914,z,x+.828*s,2.69,z,.137,0x934934,51);
   band(b,p,X,2.29,Z,.038,.819,.038,brass,4);
   band(b,p,X,2.101,Z,.4,.534,.401,0xff5d40,7,0,0,0,1,1,pillars);
   for(let j of [-1,1])band(b,p,X,2.101+.277*j,Z,.327,.058,.33,brass,4,0,0,0,1,1,pillars);
   band(b,p,X,1.718,Z,.056,.135,.057,0xec4533,7)
  }
  for(let i=-1;i<=1;i++){
   const x=i*2.06;
   let o=blockAt(b,0,'trim',x,2.722,-.342,2.096,.217,3.673,0x7b4434,51);
   for(let s of [-1,1]){
    band(b,o,x,3.036,-.342+s*.976,2.157,.171,2.173,0x214957,4,0,s*.255,i*.066);
    band(b,o,x,2.769,-.342+s*1.997,2.111,.146,.174,0x344652,5,0,0,i*.061);
    band(b,o,x,2.657,-.342+s*1.996,2.129,.039,.088,warm,7,0,0,i*.061);
    if(i!==0)longBeam(b,o,x+i*.657,2.856,-.342+s*1.99,x+i*1.362,3.199,-.342+s*1.99,.117,0x98693e,4)
   }
   band(b,o,x,3.293,-.342,2.161,.172,.338,0x243949,4)
  }
  for(let s of [-1,1])boardAt(b,0,0,2.751,-.342+2.098*s,4.354,.981,199,s===1?0:PI,0x143847);
  // River-facing highlights are mounted directly on the two existing buildings' west bays.
  for(let h of houses)if(h.name==='北岸街坊'&&abs(invU(h.x)-503.86)<.62&&invV(h.z)<54){
   const rim=h.w*.5,strip=invV(h.z)<31?ice:warm;
   for(let o of h.all){
    if(o.type!=='wall'||o.x-h.x>-.88*rim)continue;
    const x=-rim-.142,z=o.z-h.z;
    band(h,o,x,o.y,z,.196,o.h,.148,0x56818c,4);
    band(h,o,x-.144,o.y,z,.055,o.h,.078,strip,7);
    if(o.l===h.levels-1){
     band(h,o,x-.063,h.H-.127,z,.218,.189,o.d+.189,alum,4);
     band(h,o,x-.19,h.H-.238,z,.083,.061,o.d+.189,strip,7)
    }
   }
  }
 }
 riverWalk();
 function incubationLake(){
  // Abbreviated low-rise courts north of Jinyue Road. All are west of the flood simulation.
  const courts=[
   [342.52,20.73,10.51,11.68,8.58],[359.85,22.19,10.56,13.31,8.68],
   [346.37,-11.32,26.43,8.99,8.194],[291.31,24.92,20.91,9.543,8.192],
   [290.58,-12.35,21.57,9.662,8.728],[254.17,19.24,13.625,14.35,9.653],
   [254.17,-8.658,12.09,13.73,11.58],[325.99,23.11,6.476,11.62,7.079],
   [315.03,-12.32,7.161,8.394,10.514]
  ];
  for(let [u,v,w,d,h] of courts){
   const b=site('高新孵化园 · 湖畔街坊',MX(u),MZ(v),w,d,h,2,.017,'lakeCourt');
   const terra=u>321?0xf2bb88:u<267?0xb4c1c5:0xe4a877,level=h*.49;
   for(let a of [0,HPI,PI,-HPI]){
    const side=abs(sin(a))>.5,L=side?d-3.72:w,r=(side?w:d)*.5-.932,x=sin(a)*r,z=cos(a)*r;
    const tc=side?0xc5c8c7:0xeff1ef;
    if(!side){
     let span=(L-2.91)*.5;
     for(let s of [-1,1]){
      let xx=x+s*(span*.5+1.455);
      const o=blockAt(b,0,'wall',xx,level*.501,z,span,level,1.866,tc,68,a,max(1,round(span/4.55)),1);
      band(b,o,s*(L*.5-.352),level*.506,z,.786,level*1.055,2.011,terra,48)
     }
     let lintel=blockAt(b,0,'lintel',x,level-.519,z,2.926,1.041,1.866,terra,48,a);
     pair(b,lintel,x,level-1.068,z,3.536,.139,1.348,0x527588,6,a,1.317);
     pair(b,lintel,x,level-1.154,z,3.556,.054,.116,warm,7,a,1.933)
    }else blockAt(b,0,'wall',x,level*.5,z,L+.043,level,1.869,tc,68,a,max(1,round(L/4.5)),1);
    const o=blockAt(b,1,'wall',x,(level+h)*.5,z,L+.027,h-level+.009,1.884,tc,68,a,max(1,round(L/4.5)),1);
    pair(b,o,x,h-1.042,z,L+.062,.657,2.103,terra,48,a);
    pair(b,o,x,h+.082,z,L+(side?.176:.907),.221,2.551,0x8c989e,5,a);
    if(!side){
     for(let s of [-1,1])band(b,o,s*(L*.5-.352),(level+h-1.06)*.5,z,.786,h-level-1,2.059,terra,48);
     if(v>1)pair(b,o,x,h-.737,z,L-.436,.071,.093,warm,7,a,1.084)
    }
   }
  }
  // A shallow reflecting garden, split for local damage with two level pedestrian crossings.
  for(let k=0;k<14;k++){
   let x=MX(294.43+5.25*k),z=MZ(4.61-.083*k+.478*sin(k*.7));
   let D=6.687+.684*cos(k*1.125),cross=k===5||k===10||k===0;
   const o=piece(null,'floor',x,.062,z,4.203,.116,D,cross?0xb79d7d:0x397980,cross?48:6);
   for(let s of [-1,1]){
    form(o,x,.139,z+s*(D*.5-.11),4.201,.132,.234,0xc7c1b4,48);
    if(cross)form(o,x+1.49*s,.141,z,.058,.034,D,0xffdfa1,7);
    else if((s+k)%2===0){
     form(o,x,.325,z+s*(D*.5+.284),3.871,.49,.837,0x589447,52);
     form(o,x,.211,z+s*(D*.5-.161),2.435,.037,.087,warm,7)
    }
   }
  }
  const X=MX(288.04),Z=MZ(7.64);
  let roundel=piece(null,'platform',X,.139,Z,9.728,.267,9.728,0xdbc8ae,48,0,0,1,1,1,pillars);
  form(roundel,X,.283,Z,6.361,.066,6.361,0x8bada1,5,0,0,0,1,1,1,pillars);
  for(let i=0;i<12;i++){
   const a=i*TAU/12,x=X+4.31*sin(a),z=Z+4.31*cos(a);
   form(roundel,x,.311,z,2.28,.068,.234,i%2?0xf3d4a3:0x9a8859,i%2?7:5,a)
  }
  for(let [u,v] of [[278,4],[283,14],[297,11],[307,12],[322,-.94],[343,-3.41],[366,10.08],[331.91,29.4],[332.27,14.66],[309.36,23.44],[271,15.1],[306.18,-.956]]){
   let x=MX(u),z=MZ(v),h=1.861+.111*(floor(u)%4);
   const o=piece(null,'tree',x,h*.5,z,.263,h,.263,0x69523b,51);
   form(o,x,h+.398,z,1.958,1.71,1.949,0x517f46,52);
   form(o,x+.241,h+1.353,z,1.342,.863,1.182,0x85a743,52)
  }
 }
 incubationLake();
}
// NORTH WALK END
