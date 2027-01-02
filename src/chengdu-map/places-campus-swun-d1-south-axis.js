// South axis. All plan dimensions below are campus metres. F maps them into D1.
function* swunD1SouthAxis(ctx){
 const {at,frame}=ctx,F=frame(0,0),P=SWUN_PAL,S=[-1,1],pi=Math.PI;
 const {cos,sin,hypot,atan2}=Math,brick=0x9b4a36,stone=0xe0dbcf,steel=P.steel,ink=P.carbon,gold=0xeeb762;
 const B=(...a)=>swunK_block(F,...a),D=(...a)=>swunK_box(F,...a);
 const pt=(x,y,z)=>{const [u,v]=at(x,z);return [u,y,v]};
 const rect=(x,z,w,d)=>S.flatMap(s=>[[x+s*w/2,z+s*d/2],[x-s*w/2,z+s*d/2]]);
 const plaque=(text,x,y,z,h,a=0)=>{
  const [u,v]=at(x,z),w=text.length*h*.89;
  D(x+.14*sin(a),z-.14*cos(a),w+.64,.23,y-h*.61,y+h*.61,ink,3,a);
  sign(text,u,y,v,w,h,gold,a)
 };
 const lamp=(x,z,y)=>fine(()=>D(x,z,1.84,.35,y-.15,y-.09,P.warmLight,251));
 const column=(x,z,r,y,h)=>{
  drum(...at(x,z),y,h,r,r,stone,7,12);
  diskHit(...at(x,z),r,y,h)
 };
 // Full-depth reveals. One contact per glazed span keeps the panes solid.
 function bays(x,z,len,y,top,a=0,pitch=4.8,wall=brick){
  const G=frame(x,z,a),n=Math.max(1,Math.round(len/pitch)),w=len/n;
  hit(...at(x,z),len,.46,y,top,a);
  swunK_box(G,0,0,len,.58,y,y+.73,wall,237);
  swunK_box(G,0,0,len,.58,top-.59,top,wall,237);
  swunK_box(G,0,0,len,.64,top-.12,top-.04,0x753d31,237);
  for(let j=0;j<n;j++){
   const q=(j+.5)*w-len/2;
   swunK_box(G,q,0,w*.74,.11,y+.73,top-.59,0x374d56,2);
   for(const s of S)swunK_box(G,q+s*w*.435,0,w*.13,.58,y+.73,top-.59,wall,237);
   fine(()=>{
    for(const i of [-1,0,1])swunK_box(G,q+i*w*.185,0,.07,.24,y+.73,top-.59,ink);
    swunK_box(G,q,0,w*.74,.24,top-1.24,top-1.15,ink);
    swunK_box(G,q,0,w*.78,.71,y+.68,y+.76,0x564340,7)
   })
  }
 }
 function entrance(x,z,w,y,top,width,axis='x',dir=1){
  swunK_openWall(F,x,z,w,y,top,.2,P.glassDark,2,[[0,width,y,y+3.2]],axis);
  swunK_openDoorLeaves(F,x,z,width,y,3.2,dir,axis);
  for(const s of S)for(let i=0;i<=3;i++){
   const q=s*(width+(w-width)*i/3)/2;
   D(x+(axis==='x'?q:0),z+(axis==='z'?q:0),.23,.32,y,top,steel)
  }
 }
 const g=225.7,v=298.5,c=223.2;
 ctx.plaza(g,301,82,33,0,0x64696b);
 ctx.walk(g,285,g,235,22,0x656869);
 ctx.walk(g,235,c,194,22,0x656869);
 ctx.walk(c,126,c,68.7,13,0xcac4b6);
 ctx.walk(145,62.7,295,62.7,12,0x656869);
 for(const s of S){
  const x=g+s*9;
  ctx.lawn(g+s*54,289,30,19);
  ctx.pond(g+s*54,290,29,3.6);
  patch(...at(g+s*54,290),29,3.6,.081,P.water,5);
  B(g+s*48,290,2.4,5.6,.09,.26,P.wood,234);
  ctx.row(g+s*41,295,g+s*67,295,6,9,1);
  ctx.row(g+s*46,288,g+s*69,288,6,12.5,2);
  ctx.row(g+s*35,239,g+s*35,276,8,10.5,1);
  D(g+s*54,297.6,28,.35,.06,.28,stone,7);
  for(let k=0;k<7;k++){
   const bx=g+s*(41.5+k*3.9);
   drum(...at(bx,296.1),.06,1.15+.28*(k%3),1.45,1.05,[0x2b4b32,0x3b603b,0x4d7344][k%3],10,9);
   drum(...at(bx+s*1.2,292.6),.06,1.85+.38*((k+1)%3),1.9,1.25,[0x284730,0x355838,0x436a40][(k+1)%3],10,9)
  }
  fine(()=>{
   for(let k=0;k<5;k++){
    const fx=g+s*(41.2+k*1.55);
    drum(...at(fx,296.2),.06,.48+.08*(k%2),.58,.46,k%2?0xb84a66:0xcf6a82,0,7)
   }
  });
  // Shrub-lined winding walks beside the two flower beds.
  for(let i=0;i<13;i++){
   const p=t=>[g+s*(31.8+3.13*t),255+6.8*sin(.48*t)];
   const [u,z]=p(i),[U,Z]=p(i+1);
   ctx.walk(u,z,U,Z,2.44,0xc2bdae);
   if(i%2)ctx.plant(u,z+6,7.6+2*cos(i),i%3?1:2);
   if(i>2&&i<12)ctx.plant(u,z-7,8.4+2*sin(i),1)
  }
  for(let i=0;i<10;i++){
   const p=(t,d)=>pt(g+s*(38+t*3.23),.077,274+3.65*cos(.63*t)+d*(2.4+1.7*sin(.62*t)));
   quad(p(i,-1),p(i+1,-1),p(i+1,1),p(i,1),0x517e83,5)
  }
  ctx.row(c+s*19,215,c+s*19,231,9,8,2);
  ctx.row(c+s*10,72,c+s*10,84,6,10,1);
  ctx.row(c+s*16,72,c+s*57,72,8,10,1);
  ctx.plant(g+s*36,281,9,2);
  for(let j=0;j<15;j++){
   const z=282-j*6,u=x-2.5*Math.max(0,(235-z)/41);
   patch(...at(u,z),3.3,6,.092,0xcfcabe,7);
   patch(...at(u-s*5.8,z),.16,3,.088,stone,7);
   if(j%3===0){
    const X=u+s*1.45;
    drum(...at(X,z),0,6,.13,.075,P.rail,3,7);
    rod(pt(X,5.6,z),pt(X-s,6.2,z),.08,steel,3);
    D(X-s,z,1.1,.39,6.09,6.24,P.warmLight,251)
   }
  }
 }
 // A continuous folded fascia over the two branch bearings. The soffit
 // recedes from the lip so both the dark joint and the silver edge read.
 ctx.unit('a210001',()=>{
  const crown=u=>13.2-6.05*(u/22)**2;
  const section=u=>{const taper=1-.22*(u/22)**2;return [[4.45,0],[4.46,-.14*taper],[4.21,-.22*taper],[4.15,-.84*taper],[3.94,-.94*taper],
   [-3.94,-.94*taper],[-4.15,-.84*taper],[-4.21,-.22*taper],[-4.46,-.14*taper],[-4.45,0]].map(([d,h])=>pt(g+u,crown(u)+h,v+d))};
  const skin=[0xd8dde2,0x3a4046,0xc7ccd1,0x767d83,0x454a50,0x767d83,0xc7ccd1,0x3a4046,0xd8dde2,0x9aa3a9];
  const segs=64;
  let A=section(-22);
  const first=A;
  for(let i=1;i<=segs;i++){
   const u=44*i/segs-22,C=section(u);
   for(let k=0;k<10;k++){
    const l=(k+1)%10;
    quad(A[k],A[l],C[l],C[k],skin[k],3)
   }
   hit(...at(g+u-22/segs,v),44/segs,8.9,Math.min(A[4][1],C[4][1]),Math.max(A[0][1],C[0][1]));
   fine(()=>{
    rod(C[4],C[5],.034,0x75797a,3);
    for(const n of [-3,-2,-1,0,1,2,3])rod(pt(g+u-44/segs,A[4][1]-.012,v+n),pt(g+u,C[4][1]-.012,v+n),.024,0x232a32);
    for(const j of [2,6])rod(C[j],C[j+1],.016,0x5d6264)
   });
   A=C
  }
  for(const [cap,rev] of [[first,false],[A,true]]){
   for(let k=1;k<9;k++){
    const p1=cap[0],p2=cap[rev?k:k+1],p3=cap[rev?k+1:k];
    quad(p1,p2,p3,null,0xb8bec4,3)
   }
  }
  for(const s of S){
   const x=g+s*27,p=g+s*19.2,b=g+s*31;
   B(x,v,23,9.6,4.42,4.93,0x706e68);
   D(x,v,23.3,9.83,4.54,5.04,0xc4c5c3);
   D(x,v,23.5,10,5.04,5.16,0x777e83);
   for(const t of S){
    const foot=pt(p,5.13,v+t*2.7);
    for(const q of [14.4,19.2,21.9])rod(foot,pt(g+s*q,crown(q)-.89,v+t*3.35),q===19.2?.18:.12,steel,3,8);
    for(let i=-11;i<=11;i++)D(x+i,v+t*4.93,.024,.04,4.55,5.04,0x65676b)
   }
   drum(...at(p,v),.09,4.43,.78,.72,0x986929,3,20);
   diskHit(...at(p,v),.78,0,4.43);
   fine(()=>{for(let j=0;j<24;j++){
    const a=j*pi/12;
    rod(pt(p+.78*cos(a),.1,v+.78*sin(a)),pt(p+.72*cos(a),4.41,v+.72*sin(a)),.047,0xc59344,3)
   }});
   B(b,v,11.4,7.1,0,3.09,brick,237);
   D(b,v,11.65,7.3,3.09,3.43,stone,7);
   B(b,v,10.9,6.9,3.43,4.43,0x28333a,2);
   for(let i=-5;i<=5;i++)D(b+i,v,.1,6.98,3.43,4.42,ink);
   const booth=g+s*23;
   B(booth,v,4.1,5.3,0,.92,0x827979);
   B(booth,v,3.92,5.13,.92,2.75,0x263b45,2);
   D(booth,v,4.41,5.56,2.75,3.01,steel);
   for(const t of S){
    D(booth+t*1.93,v,.1,5.24,.93,2.75,ink);
    D(booth,v+t*2.54,4,.16,1.8,1.9,steel)
   }
   for(let k=0;k<22;k++){
    const X=g+s*(26.5+k*1.07);
    D(X,v+5.68,.071,.12,.07,1,ink);
    for(const h of [.24,.85])D(X+s*.53,v+5.68,1.09,.095,h,h+.074,ink);
    D(X,v+5.68,.117,.15,.63,.78,0xd3a643)
   }
   for(let k=0;k<6;k++){
    const X=g+s*(12.64+2*k),Z=v+8.18+.54*k;
    D(X,Z,.48,.48,.071,.14,ink);
    for(let j=0;j<5;j++)drum(...at(X,Z),.14+j*.13,.27+j*.13,.19-.03*j,.16-.03*j,j%2?stone:0x8f332c,0,8)
   }
   // Raised arms and folded scissor fences leave the drive and footways clear.
   const j=g+s*11.9;
   B(j,v,.52,.72,.07,1.1,0x393d3e);
   for(let i=0;i<8;i++)rod(pt(j-s*.13*i,1+i*.54,v),pt(j-s*.13*(i+1),1.54+i*.54,v),.095,i%2?stone:0xb9342b);
   for(let i=0;i<8;i++)for(const t of S)rod(pt(j+s*(.35+i*.28),.71+t*.55,v),pt(j+s*(.87+i*.28),.71-t*.55,v),.044,ink);
   for(const t of S){
    const X=g+s*(39+t*1.8);
    for(let i=0;i<14;i++)D(X+s*i*.28,v,.075,.11,0,2.25,0x494c4a);
    D(X+s*1.8,v,4,.16,1.94,2.04,steel)
   }
  }
 },rect(g,v,77,10));
 ctx.unit('a210002',()=>{
  const z=v+5.24;
  for(let j=0;j<3;j++)B(g,z,4.32-j*.4,2.6-j*.25,.07+j*.37,.44+j*.37,j===1?0x706e65:0x424545);
  B(g,z,1.48,1.08,1.18,15.55,0x151619,3);
  for(const s of S){
   B(g+s*.85,z,.45,1.35,1.18,16.6,0xb8b2a1);
   for(let i=1;i<=16;i++)D(g+s*.85,z,.463,1.36,i,i+.032,0x817d72);
   const front=z+s*.57;
   for(const [i,ch] of [...'西南民族大学'].entries()){
    const [X,Z]=at(g,front);
    sign(ch,X,12.21-i*1.31,Z,1.05,1.36,0xf3c36f,s<0?pi:0)
   }
   for(const [i,y] of [2.08,2.68,3.29,3.91,4.48,13.26,15.21,16.1].entries())
    D(g,front,1.28,.066,y,y+.125,[gold,0x7d4632,0xb27635,0x7a2b22][i%4]);
   // Neutral roundel in the recessed head of the granite shaft.
   for(let i=0;i<24;i++){
    const point=a=>pt(g+.47*cos(a),14.27+.47*sin(a),front+s*.045);
    quad(point(i*pi/12),point((i+1)*pi/12),pt(g,14.27,front+s*.045),null,0x813333);
    rod(point(i*pi/12),point((i+1)*pi/12),.033,stone)
   }
   D(g,z+s*.79,3.29,.4,1.14,3.04,stone,7);
   D(g,z+s*1.01,3.01,.07,1.26,2.91,0xcebea6,7);
   sign('西南民族大学',...pt(g,2.13,z+s*1.07),2.49,.5,0x775026,s<0?pi:0)
  }
  for(const s of S){
   const x=g+s*2.75;
   drum(...at(x,v),.06,.56,1.75,1.72,0x836e5e,7,20);
   drum(...at(x,v),.56,.82,1.7,1.54,0x426335,10,20);
   diskHit(...at(x,v),1.75,0,.82);
   fine(()=>{for(let i=0;i<18;i++)drum(...at(x+1.22*sin(i*.35),v+1.22*cos(i*.35)),.72,1,.31,.21,i%2?0xb53354:0x943e52,0,6)})
  }
 },rect(g,v+2.2,8.9,8.2));
 yield;

 for(const s of S){
  const x=g+s*11.6,edge=(j,r=1)=>[x+s*19*r*sin(pi*j/24),259.2-22*r*cos(pi*j/24)];
  ctx.unit(s<0?'a210003':'a210004',()=>{
   for(let i=0;i<24;i++){
    const [u,z]=edge(i),[U,Z]=edge(i+1),w=Math.abs(u+U-2*x)/2;
    hit(...at(x+s*w/2,(z+Z)/2),w,Z-z,0,.48);
    quad(pt(u,0,z),pt(u,.48,z),pt(U,.48,Z),pt(U,0,Z),stone,7);
    const p=(j,k)=>{const [a,b]=edge(j,1-k/7);return pt(a,k<2?.48:.45,b)};
    for(let k=0;k<7;k++)quad(p(i,k),p(i+1,k),p(i+1,k+1),k===6?null:p(i,k+1),
     [stone,0x598445,0x678448,0x942438,0x516a37,0xcd4053,0x42713b][k]);
    if(i%2)drum(...at(...edge(i,.78)),.45,1.08,.67,.43,0x416c39,10,8)
   }
   D(x,259.2,.36,44,0,.51,stone,7);
   for(const t of S){
    const u=x+s*1.4,z=259.2+t*16;
    B(u,z,.52,.52,.45,2.68,P.rail,3);
    D(u,z,.61,.61,2.68,3.13,P.warmLight,251);
    D(u,z,.74,.74,3.13,3.22,steel)
   }
   for(const t of S){
    const q=at(x+s*6.3,259.2+t*6);
    ring(...q,.49,0,3,0x6d8440,0,24);
    ring(...q,.51,0,2.2,0xb33047,0,24);
    drum(...q,.5,1.66,1.53,.58,0x40683a,10,12)
   }
  },Array.from({length:25},(_,i)=>edge(i)))
 }
 yield;

 ctx.plaza(c,144,50,43);
 ctx.plaza(c,181,20,35);
 ctx.walk(156,190,214,190,4.4);
 ctx.walk(168,142,204,142,5);
 ctx.walk(242,159,266,159,5);
 ctx.walk(169.6,130,169.6,140,4);
 for(const x of [166,190,251,273])ctx.lawn(x,191,21,12,0x48613e);
 for(const s of S){
  ctx.lawn(c+s*16,181,11,32,0x48683e);
  for(let j=0;j<4;j++){
   const x=c+s*(14+j*.7),z=185+j%2*3;
   drum(...at(x,z),.07,1.26+j*.22,2.4,1.32,j%2?0x345137:0x254b38,10,10)
  }
  fine(()=>{
   // Leaves of the two low cycads beside the flag terrace.
   for(let k=0;k<4;k++)for(let j=0;j<25;j++){
    const a=j*2.4,h=1.28+k*.2,r=1.8+.63*cos(j*1.6);
    const leaf=(d,w,H)=>pt(c+s*(13.9+k*.68)+d*cos(a)-w*sin(a),H,185+k%2*3+d*sin(a)+w*cos(a));
    const A=leaf(0,0,h-.09),B=leaf(.48*r,.16,h+.82),C=leaf(r,0,h+.14*sin(j)),D=leaf(.48*r,-.16,h+.82);
    quad(A,B,C,D,[0x314d36,0x243e2a,0x4a683e][j%3],10)
   }
  });
  for(let j=0;j<7;j++)drum(...at(c+s*(11+j),189),.1,.57,.79,.67,j%2?0xa72d37:0x842c38,0,7);
  ctx.plant(c+s*29,191,7.3,2)
 }
 // Include low panels in the repair mesh without changing later units.
 function lowUnit(...args){
  const before=model.shortPanels;
  model.shortPanels=true;
  try{ctx.unit(...args)}finally{model.shortPanels=before}
 }
 lowUnit('a210005',()=>{
  const q=at(c,144),point=(a,r,y)=>pt(c+r*cos(a),y,144+r*sin(a));
  const paving=0xbfb7ac,drain=0x3c4040;
  diskHit(...q,12.4,.04,.14);
  let r=0;
  for(const [R,tint] of [[2.65,0xa99a93],[2.84,drain],[7.31,paving],[8.03,0xa97a67],[9.6,paving],
   [10,drain],[10.64,0xad8979],[11.04,drain],[12.4,paving]]){
   ring(...q,.14,r,R,tint,0,96);
   r=R
  }
  fine(()=>{
   for(let j=0;j<48;j++){
    const a=j*pi/24;
    for(const [l,h] of [[2.84,9.6],[11.04,12.4]])quad(point(a,l,.152),point(a+.002,l,.152),point(a+.002,h,.152),point(a,h,.152),0x867970);
    if(j%4===0){
     const p=at(c+5.46*cos(a),144+5.46*sin(a));
     patch(...p,1.43,1.11,.164,0x737477,3,a);
     patch(...p,1.3,.99,.177,0x384e50,2,a)
    }
   }
   for(const R of [4.12,5.01,6.42,8.85,11.7])ring(...q,.15,R,R+.023,0x948778,7,96);
   for(const R of [9.6,10.64]){
    for(const d of [0,.368])ring(...q,.157,R+d,R+d+.032,0x878480,3,96);
    for(let i=0;i<672;i++){
     const a=i*pi/336;
     quad(point(a,R,.163),point(a,R+.4,.163),point(a+.0035,R+.4,.163),point(a+.0035,R,.163),0x8c8984,3)
    }
   }
  });
  // Six treads rise from the sunken centre. Use the actual annuli for
  // contacts, then ease the outer terrace back to the street and door sills.
  const floor=roofShape(...q,39,39,.14,0);
  for(let i=0;i<8;i++){
   const R=12.4+i*.65,E=i===7?19.45:R+.65,y=.14+.15*Math.min(6,i+1),h=i===7?.12:y;
   const tone=i>5?0xb5a69b:i%2?0xbeb5ad:0xcfc7ba;
   for(let j=0;j<96;j++){
    const a=j*pi/48,b=(j+1)*pi/48;
    const A=point(a,R,y),B=point(b,R,y),C=point(b,E,h),D=point(a,E,h);
    quad(A,B,C,D,tone,7);
    floor(A,B,C,D);
    if(i<6){
     quad(A,B,point(b,R,y-.15),point(a,R,y-.15),0x796f68,7);
     fine(()=>quad(point(a,R-.012,y),point(b,R-.012,y),point(b,R-.012,y-.037),point(a,R-.012,y-.037),0x514941))
    }
   }
  }
  // Slotted bronze friezes. Draw the dancers, robes and flowing sleeves on
  // both skins in cylindrical coordinates so the relief follows the arc.
  const bronze=0xc5a663,shadow=0x74562e,alloy=0xbcc2c7,post=0x817677;
  const R=7.66,L=1.151,bottom=4.84,top=6.67;
  for(const s of S){
   const a0=s<0?pi:0;
   const arc=(a,y,dr=0)=>point(a0+a,R+dr,y);
   for(const a of [-.8,0,.8]){
    const p=at(c+s*R*cos(a),144+s*R*sin(a));
    drum(...p,.14,bottom,.275,.25,post,7,14);
    diskHit(...p,.275,.14,bottom);
    for(const y of [1.21,2.32,3.43,4.54,4.76])drum(...p,y,y+.072,.278,.278,0x454244,3,14,1,false)
   }
   for(let i=0;i<32;i++){
    const a=L*(i/16-1),b=a+L/16;
    for(const t of S){
     const y=t>0?top:bottom;
     quad(arc(a,y,-.16),arc(a,y,.16),arc(b,y,.16),arc(b,y,-.16),t>0?bronze:shadow,3);
     quad(arc(a,bottom,t*.16),arc(a,top,t*.16),arc(b,top,t*.16),arc(b,bottom,t*.16),i%3?bronze:0xb1904c,3);
     for(const h of [bottom+.05,top-.05])rod(arc(a,h,t*.16),arc(b,h,t*.16),.033,0xe1bc72,3)
    }
   }
   for(const t of S){
    const a=t*L;
    quad(arc(a,top,-.16),arc(a,top,.16),arc(a,bottom,.16),arc(a,bottom,-.16),shadow);
    for(let i=0;i<4;i++){
     const h=bottom+.46*i;
     quad(arc(a,h,-.15),arc(a+t*.02,h,-.15),arc(a+t*.02,h+.29,-.15),arc(a,h+.29,-.15),bronze,3)
    }
    fine(()=>{
     for(let j=-4;j<=4;j++){
      const f=j%2?1:-1,offset=.247*j;
      const atRelief=(x,y,d=.202)=>arc(offset+x/R,bottom+y,t*d);
      const line=(x,y,u,v)=>rod(atRelief(x,y),atRelief(u,v),.019,shadow,3);
      const loop=(x,y,r)=>{for(let k=0;k<8;k++)line(x+r*cos(k*pi/4),y+r*sin(k*pi/4),x+r*cos((k+1)*pi/4),y+r*sin((k+1)*pi/4))};
      loop(.12*f,1.41,.123);
      loop(.04*f,1.54,.088);
      for(let k=0;k<13;k++){
       const a=k*.142-.92,b=a+.142;
       line(a,1.1+.24*sin(4*a+.55*j),b,1.1+.24*sin(4*b+.55*j));
       line(a,1.04+.24*sin(4*a+.55*j),b,1.04+.24*sin(4*b+.55*j))
      }
      const pattern=[[-.72,1.26],[-.48,1.04],[-.08,1.28],[.23,1.22],[.5,1.54],[.73,1.6]];
      for(let i=1;i<pattern.length;i++)line(pattern[i-1][0]*f,pattern[i-1][1],pattern[i][0]*f,pattern[i][1]);
      for(let k=0;k<6;k++){
       const a=k*.15-.52;
       line(.064*f,.87,a*f,.53+.063*sin(6*a))
      }
      line(-.12*f,1.24,.06*f,.87);
      line(.24*f,1.22,.16*f,.83);
      line(-.07*f,.9,.24*f,.85);
      line(-.63*f,.25,-.78*f,.31);
      line(-.47*f,1.04,-.73*f,.85);
      line(-.73*f,.85,-.89*f,1.15);
      for(const [x,y,u,v] of [[-.1,1.23,-.52,.62],[-.52,.62,.37,.46],[.37,.46,.15,1.22],[-.3,.57,-.61,.25],[.14,.51,.4,.27],[.4,.27,.72,.32],[-.34,.76,.27,.65]])line(x*f,y,u*f,v);
      if(j%2)loop(-.53,.89,.1)
     }
    })
   }
   for(let j=0;j<7;j++){
    const h=bottom+.166+j*.25;
    for(let k=0;k<12;k++){
     const a=L+(pi-2*L)*k/12;
     rod(arc(a,h),arc(a+(pi-2*L)/12,h),.038,alloy,3,6)
    }
   }
   const x=c+s*.94;
   diskHit(...at(x,144),.29,.14,11.84);
   drum(...at(x,144),.14,11.88,.224,.193,0x666569,3,16);
   for(let i=0;i<7;i++){
    const y=.14+1.55*i;
    drum(...at(x,144),y,y+(i?1.01:1.38),.307,.294,0x655e5b,3,16);
    drum(...at(x,144),y+.98,y+1.028,.309,.309,0x928c84,3,16,1,false)
   }
   // A pair of split fans wraps around the central sun.
   for(let i=0;i<16;i++){
    const a=-.72+i*.117;
    const feather=(d,t,z)=>pt(c+s*(.32+d*cos(t)),12.44+d*sin(t),144+z);
    const r=3.01+.47*cos(a*2)+.22*sin(a)+.083*sin(i*1.9);
    for(const z of [-.16,.16]){
     quad(feather(.67,a-.062,z),feather(r,a-.026,z),feather(r,a+.026,z),feather(.67,a+.062,z),i%2?alloy:0xe0dfda,3)
    }
    quad(feather(r,a-.026,-.16),feather(r,a-.026,.16),feather(r,a+.026,.16),feather(r,a+.026,-.16),0xd9dedf,3);
    for(const t of S)quad(feather(.67,a+t*.062,-.16),feather(r,a+t*.026,-.16),feather(r,a+t*.026,.16),feather(.67,a+t*.062,.16),0x797e83,3)
   }
   rod(pt(x,10.24,144),pt(c+s*1.18,12.42,144),.26,alloy,3,10)
  }
  for(let j=0;j<16;j++){
   const a=j*pi/8;
   rod(pt(c,12.44,144),pt(c+1.23*cos(a),12.44+1.23*sin(a),144),.028,0xe4bf6a,3)
  }
  for(let i=0;i<12;i++){
   const a=i*pi/12,b=a+pi/12;
   drum(...q,12.44-.47*cos(a),12.44-.47*cos(b),.47*sin(a),.47*sin(b),0xffbf32,3,20,1,false)
  }
 },Array.from({length:36},(_,i)=>[c+19.45*cos(i*pi/18),144+19.45*sin(i*pi/18)]));
 yield;
 // The red granite dais is set clear of the plaza's south approach.
 const fx=c+.71,fz=181.6;
 for(let i=0;i<3;i++)B(fx,fz,5.9-i*.64,4.9-i*.64,.072+i*.17,.242+i*.17,i===2?0x813e32:0x662b27);
 for(const s of S){
  const x=fx+s*2.17;
  for(let i=-2;i<=2;i++){
   const z=fz+.79*i;
   drum(...at(x,z),.58,1.45,.045,.04,steel,3,8);
   drum(...at(x,z),1.44,1.54,.085,.065,steel,3,8)
  }
  for(const y of [.77,1.09,1.41])rod(pt(x,y,fz-1.62),pt(x,y,fz+1.62),.041,steel,3);
  for(const y of [.77,1.09,1.41])for(const t of S)rod(pt(x,y,fz+t*1.58),pt(x-s*.87,y,fz+t*1.58),.04,steel,3);
  for(const t of S)drum(...at(x-s*.87,fz+t*1.58),.58,1.45,.048,.044,steel,3,8);
  hit(...at(x,fz),.1,3.25,.58,1.46)
 }
 drum(...at(fx,fz),.56,17.6,.113,.066,steel,3,16);
 diskHit(...at(fx,fz),.115,.56,17.6);
 const flag=(x,y,d=0)=>pt(fx+x,17.43-y-.23*x+.065*sin(x*3.7),fz+.21*sin(2.6*x)+d);
 for(let j=0;j<24;j++){
  const x=j*.12;
  quad(flag(x,0),flag(x+.12,0),flag(x+.12,1.92),flag(x,1.92),0xbd1321)
 }
 for(const d of [-.048,.048])for(const [x,y,r] of [[.48,.48,.288],[.96,.192,.096],[1.152,.384,.096],[1.152,.672,.096],[.96,.864,.096]]){
  const a=x===.48?0:atan2(.48-x,y-.48);
  const star=i=>flag(x+r*(i%2?.382:1)*sin(a+i*pi/5),y-r*(i%2?.382:1)*cos(a+i*pi/5),d);
  for(let i=0;i<10;i++)quad(flag(x,y,d),star(i),star(i+1),null,0xffde50)
 }
 for(const [id,x,z,text] of [['a210006',213.4,184.9,'铸牢中华民族共同体意识'],['a210007',239.7,174.7,'社会主义核心价值观']]){
  lowUnit(id,()=>{
   B(x,z,4.26,1.1,.08,.31,0x8f8379);
   B(x,z,3.96,.69,.31,.88,0x7f3931,237);
   sign(text,...pt(x,.59,z+.37),3.51,.391,gold);
   D(x,z,4.05,.75,.88,.935,0xbf9364)
  },rect(x,z,4.26,1.1))
 }
 yield;

 // Each landing opens on the south. Guard only the other three edges.
 function guard(x,z,w,d,y){
  const a=w||.09,b=d||.09;
  hit(...at(x,z),a,b,y,y+1.1);
  fine(()=>{
   for(const s of S)swunK_rod(F,x+s*w/2,z+s*d/2,0,0,y,y+1.1);
   for(const h of [.52,1.08])swunK_rod(F,x-w/2,z-d/2,w,d,y+h,y+h,steel)
  })
 }
 function landing(x,z,w,d,y,u,v,depth=6,holeW=5){
  swunK_floorSlabWithHole(F,x,z,w,d,y,[u-x,v-z-depth/2,holeW,depth],stone,7,false);
  guard(u,v-depth,holeW,0,y);
  for(const s of S)guard(u+s*holeW/2,v-depth/2,0,depth,y)
 }
 const H=[.12,4.2,8.28,12,15.72,19.44];
 function entrancePane(x,z,w,y,h){
  B(x,z,w,.17,y,h,0x324651,2);
  for(let i=0;i<w;i+=1.65)D(x-w/2+i,z,.083,.29,y,h,ink);
  for(const t of [1.03,2.85])D(x,z,w,.29,y+t,y+t+.076,ink)
 }
 ctx.unit('a210008',()=>{
  // The side tables sit clear of the three return flights and door axes.
  for(const [x,z,w,d,u,v] of [[195.5,106,41,34,182,101],[252.7,105.1,44.6,32.2,268,101],[189,129.5,20,13,184,132]]){
   B(x,z,w,d,.04,H[0],stone);
   for(let k=1;k<=4;k++)landing(x,z,w,d,H[k],u,v);
   swunK_doubleStair(F,u,v,4.8,9.6,4.08,2,H[0]);
   swunK_doubleStair(F,u,v,4.8,9.6,3.72,2,H[2]);
   B(x,z,w,d,19.34,19.44,stone);
   for(let k=0;k<5;k++){
    const y=H[k],top=H[k+1]-.08;
    if(d===13){
     bays(x,136,w,y,top);
     for(const s of S)bays(x+s*9.9,z,12.6,y,top,pi/2);
     for(const q of [127,132])swunK_readingTable(F,192,q,y);
     // Curved oak screen along the projecting reading pavilion.
     for(let j=0;j<8;j++){
      const a=pi*(j/8-.44),u=193+4.65*cos(a),v=129.5+4.65*sin(a);
      D(u,v,1.86,.26,y,y+.87,P.wood,234,a+pi/2);
      D(u,v,.13,.13,y+.87,top,P.woodDark,234)
     }
     lamp(192,129,top);
     continue
    }
    const west=x<c,outer=west?175:275,southZ=west?123:121.2;
    bays(x,89,w,y,top);
    if(west&&k===0){
     entrance(outer,z,5,y,top,3.8,'z',-1);
     for(const t of S)bays(outer,106+t*9.75,14.5,y,top,pi/2)
    }else if(!west&&k===2){
     for(const t of S)bays(outer,105.1+t*9.3,13.6,y,top,pi/2)
    }else bays(outer,z,d,y,top,pi/2);
    if(k<2){
     const side=west?215.8:230.6;
     for(const t of S)bays(side,z+t*(west?10:9.1),west?14:12.2,y,top,pi/2);
     if(k===0)entrance(side,z,6,y,top,4,'z',west?1:-1);
     else bays(side,z,6,y,top,pi/2)
    }
    const l=west?199:230.4,r=x+w/2;
    if(west)bays(177,123,4,y,top);
    if(k===0){
     const door=west?207:242;
     entrance(door,southZ,8,y,top,4);
     for(const [a,b] of [[l,door-4],[door+4,r]])entrancePane((a+b)/2,southZ,b-a,y,top);
    }else if(west)bays(205,123,12,y,top,0,6);
    else bays(255.1,southZ,39.8,y,top,0,6.65);
    for(const i of [-1,0,1]){
     const q=x+6*i;
     for(const t of [94,99]){
      swunK_bookshelf(F,q,t,y,k+i+1);
      fine(()=>{
       for(let j=0;j<5;j++){
        const h=y+.15+j*.6;
        D(q,t+.19,2.16,.08,h,h+.07,P.woodDark,234);
        for(let m=0;m<8;m++){
         const height=.31+.1*sin(5*m+j);
         const X=q-.91+m*.257;
         quad(pt(X-.118,h+.075,t+.24),pt(X+.118,h+.075,t+.24),pt(X+.118,h+.14+height,t+.24),
          pt(X-.118,h+.14+height,t+.24),[0x89755d,0xcbb387,0x516d72,0x80514a,0x4b5a43][(m+j+k)%5])
        }
       }
      })
     }
     for(const t of [111,117])swunK_readingTable(F,q,t,y,t===111);
     for(const t of [96,106,116])lamp(x+i*11,t,top)
    }
    if(k<2)swunK_serviceCounter(F,west?202:248,102.4,5.2,y);
    for(const t of S)column(x+t*10,109,.32,y,top)
   }
  }
  // Third-floor transfer hall spans the entire portal. Daylight enters
  // through the glazed roof and two stacked voids above its reading well.
  for(let k=2;k<=4;k++){
   const y=H[k],top=H[k+1]-.08;
   if(k===2)B(c,106,14.4,34,8.2,y,stone);
   else{
    swunK_floorSlabWithHole(F,c,106,14.4,34,y,[0,-3,6,10],stone,7,false);
    for(const s of S){
     guard(c+s*3,103,0,10,y);
     guard(c,103+s*5,6,0,y)
    }
   }
   bays(c,89,14.4,y,top);
   for(const s of S){
    swunK_readingTable(F,c+s*3.3,117,y);
    lamp(c+s*4.8,116,top)
   }
  }
  swunK_floorSlabWithHole(F,c,106,14.4,34,19.44,[0,-3,6,10],stone,7,false);
  B(c,103,6,10,19.37,19.51,P.glass,2);
  for(let i=-2;i<=2;i++)D(c+i,103,.12,10,19.51,19.65,steel);
  D(225,89,100.5,.92,19.44,20,stone,7);
  D(217.2,123,36.4,.92,19.44,20.12,brick,237);
  D(217.2,123,36.6,1.02,20.12,20.24,stone,7);
  D(255.2,121.2,39.6,.92,19.44,20.12,brick,237);
  D(255.2,121.2,39.8,1.02,20.12,20.24,stone,7);
  B(235.4,122.1,.48,2,4.07,20.12,brick,237);
  D(177,123,4,.92,19.44,20,stone,7);
  D(189,136,20.6,.92,19.44,20,stone,7);
  for(const s of S)D(189+s*9.9,129.5,.92,13,19.44,20,stone,7);
  D(175,106,.92,34,19.44,20,stone,7);
  D(275,105.1,.92,32.2,19.44,20,stone,7);
  // Continuous curtain wall spanning the high breezeway. Independent
  // transoms, shadow lines and pale spandrels divide the reading floors.
  for(const s of S){
   entrancePane(c+s*5.46,122.91,3.42,.11,4.07);
   D(c+s*2.74,122.91,.096,.22,.09,4.07,ink);
   D(c+s*1.96,122.91,3.66,.18,3.06,4.07,0x2b3942,2);
   D(c+s*1.97,122.91,3.68,.27,3.04,3.14,ink)
  }
  swunK_openDoorLeaves(F,c,122.91,5.42,.09,3.04,1);
  B(c,123.51,24.4,1.44,4.07,5.51,brick,237);
  B(c,123.14,24.4,.18,5.51,19.44,0x324554,2);
  for(let i=0;i<15;i++){
   const h=5.51+i*.928;
   if(i%4===2||i%4===3)D(c,123.27,24.4,.08,h,h+.928,i%4===2?0x70908e:0x658285,2);
   D(c,123.36,24.4,.11,h,h+.067,ink)
  }
  for(let i=-5;i<=5;i++){
   const x=c+i*2.44;
   D(x,123.37,.087,.15,5.51,19.44,ink);
   if(i!==5)for(let k=0;k<4;k++)D(x+1.22,123.38,.061,.1,5.51+k*3.712,7.367+k*3.712,ink)
  }
  for(const [i,ch] of [...'圖書館'].entries()){
   const x=c+(i-1)*1.93;
   sign(ch,...pt(x+.028,4.765,124.26),1.17,1.47,0x523626);
   sign(ch,...pt(x,4.8,124.29),1.17,1.47,gold)
  }
  for(const x of [211.4,219.3,227.1,235]){
   column(x,123.6,.46,.06,4.07);
   drum(...at(x,123.6),3.86,4.07,.46,.56,stone,7,16)
  }
  column(202,123.85,.38,.07,4.06);
  for(const x of [246,253,260,267,274])column(x,121.95,.38,.07,4.06);
  B(238.1,122.55,5.4,1.9,4.02,19.93,brick,237);
  for(const y of [6.34,11.02,16.59])D(238.1,123.53,2.6,.17,y,y+1.13,ink,2);
  D(238.1,123.55,5.16,.55,10.23,13.89,0x29282b);
  D(238.1,123.85,4.96,.072,10.38,13.74,0x101013);
  for(const s of S){
   const x=c+s*6.02;
   D(x,106,.52,33,7.56,8.19,0x9b9389,7);
   for(const z of [92,99,109.5,115.5,121]){
    column(x,z,.33,.08,7.56);
    D(x,z,.99,1.07,7.1,7.57,stone,7);
    lamp(x-s*1.42,z,8.17)
   }
   patch(...at(c+s*4.2,106),.27,33,.091,0x867368,7)
  }
  for(let j=0;j<10;j++)D(c,91+j*3.34,11.77,.14,7.96,8.2,0x84776d,7);
  for(const x of [182,268]){
   D(x,98,6.3,8.5,19.45,20.88,0xafa599,7);
   D(x,98,6.6,8.8,20.88,21.09,stone,7);
   for(let i=-2;i<=2;i++)D(x+i,98,.84,7,21.11,21.23,0x495660,2)
  }
  // Retain the west stair and the original turning landing by the canopy.
  B(169.6,125,9.4,10,.04,.12,stone);
  entrance(169.6,130,9.4,.12,4.12,3.6);
  swunK_doubleStair(F,169.6,127.5,4.8,9.6,4.08,2,.12);
  for(let k=0;k<3;k++){
   if(k)landing(169.6,125,9.4,10,H[k],169.6,127.5);
   for(const s of S)bays(169.6+s*4.52,125,9.5,H[k],H[k+1]-.08,pi/2,3.2);
   for(const z of k?[120,130]:[120])bays(169.6,z,9.4,H[k],H[k+1]-.08,0,3.2)
  }
  B(169.6,125,9.7,10.4,11.92,12.17,stone);
  // West approach canopy.
  B(169.5,106,11,6,3.46,3.78,stone);
  for(const s of S){
   column(165,106+s*2.3,.33,0,3.46);
   lamp(169.5,106+s*1.9,3.46)
  }
  // Third-floor east door and a covered crossing with a street stair.
  B(287,106,24,5.5,7.94,8.28,stone);
  B(287,106,24,5.65,11.78,12.08,stone);
  bays(287,103.5,24,8.28,11.78);
  bays(284.5,108.5,19,8.28,11.78);
  bays(298.8,106,5,8.28,11.78,pi/2);
  swunK_flight(F,296.45,128.5,3.4,19.75,44,.12,8.16/44);
  guard(294.34,108.5,.68,0,8.28);
  guard(298.58,108.5,.76,0,8.28);
  for(const t of [110,115])column(296.45,t,.39,0,.12+(128.5-t)*8.16/19.75)
 },[[175,89],[275,89],[275,103.25],[299,103.25],[299,108.75],[275,108.75],[275,121.2],[240.8,121.2],[240.8,123],[199,123],[199,136],[179,136],[179,123],[175,123],[175,130],[164.9,130],[164.9,120],[175,120],[175,109],[164,109],[164,103],[175,103]],true);
 yield;

 // Narrow tower at the north return of the administration court.
 ctx.unit('a210009',()=>{
  const x=245,z=134.62,w=4.5,d=6.0,y=26.8;
  B(x,z,w,d,.04,.12,stone);
  entrance(x,z+2.87,w,.12,3.84,3.2);
  swunK_doubleStair(F,x,136.3,3.8,6.7,3.72,6,.12);
  for(let k=1;k<=6;k++){
   const h=.12+k*3.72;
   landing(x,z,w,d,h,x,136.3,4.42,3.8);
   lamp(x,z+2.2,h-.08)
  }
  B(x,z-2.87,w,.26,.12,y,brick,237);
  for(const s of S)B(x+s*2.12,z,.26,d,.12,y,brick,237);
  B(x-1.66,z+2.87,1.18,.26,3.84,y,brick,237);
  B(x+1.01,z+2.87,2.48,.26,3.84,y,brick,237);
  D(x-2.29,z-.55,.16,.94,4.02,23.2,0x24313a,2);
  for(let j=0;j<20;j++){
   const h=4.04+j*.94;
   D(x-2.38,z-.55,.067,.95,h,h+(j%4?.076:.24),j%4?ink:stone)
  }
  B(x-.65,z+2.82,.84,.18,3.84,23.1,0x283841,2);
  B(x-.65,z+2.87,.84,.26,23.1,y,brick,237);
  for(let i=0;i<20;i++){
   const h=3.84+.96*i;
   D(x-.65,z+2.94,.84,.11,h,h+(i%4?.073:.26),i%4?ink:stone)
  }
  B(x,z,4.62,6.06,y,y+4.4,brick,237);
  B(x,z,4.54,6.14,y-.18,y,brick,237);
  for(const h of [y,y+4.32])D(x,z,4.72,6.16,h,h+.093,0xc7ad98,7);
  for(let i=0;i<4;i++){
   const a=i*pi/2,off=i%2?2.38:3.09;
   const dial=(u,v)=>pt(x+u*cos(a)-off*sin(a),y+2.2+v,z+u*sin(a)+off*cos(a));
   const R=1.38;
   quad(dial(-R,-R),dial(R,-R),dial(R,R),dial(-R,R),0xffebd1,239);
   fine(()=>{for(let j=0;j<40;j++){
    const p=k=>dial(R*cos(k*pi/20),R*sin(k*pi/20));
    rod(p(j),p(j+1),.058,0xc09c6c,3,5)
   }});
   const sx=i===0||i===3?1:-1,sz=i<2?1:-1;
   B(x+sx*1.68,z+sz*2.38,1.04,1.04,y+4.4,34.0,brick,237)
  }
  B(x,z,4.36,5.76,34.0,34.55,brick,237);
  const ridge=(u,v)=>pt(x+u,35.3-u*.24,z+v);
  for(const s of S){
   const v=s*2.88,u=s*2.18;
   quad(ridge(-2.18,v),ridge(2.18,v),pt(x+2.18,34.55,z+v),pt(x-2.18,34.55,z+v),brick,237);
   quad(ridge(u,-2.88),ridge(u,2.88),pt(x+u,34.55,z+2.88),pt(x+u,34.55,z-2.88),brick,237)
  }
  quad(ridge(-2.18,-2.88),ridge(-2.18,2.88),ridge(2.18,2.88),ridge(2.18,-2.88),0x91857b,7)
 },rect(245,134.62,4.5,6.0),true);
 yield;
 // The two auditoria fan out from their brick end bays. The short face
 // looks across the plaza, with paired side doors behind the white frame.
 for(const [id,x,name,s] of [['a210010',155.8,'群言堂',-1],['a210011',209.2,'同辉堂',1]]){
  const z=164,rear=x-s*25,outline=[[x,z-11],[x,z+11],[rear,z+20],[rear,z-20]];
  ctx.unit(id,()=>{
   const corners=outline.map(([u,v],i)=>pt(u,[10.52,12.97,13.14,10.69][i],v));
   roofShape(...at(x-s*12.5,z),25,40,10.52,0)(...corners);
   quad(...corners,0xc5bfb4,7);
   for(let i=0;i<4;i++){
    const j=(i+1)%4,[u,v]=outline[i],[U,V]=outline[j],a=atan2(V-v,U-u);
    const A=corners[i],E=corners[j],len=hypot(U-u,V-v);
    quad(pt(u,9.4,v),A,E,pt(U,9.4,V),stone,0);
    rod(A,E,.117,0x88877e,7);
    if(!i)continue;
    if(i===2){B(rear,z,.5,40,.12,9.4,stone);continue}
    const G=frame((u+U)/2,(v+V)/2,a);
    const wall=(mid,w,lo,hi,tone=stone,d=.48)=>swunK_block(G,mid,0,w,d,lo,hi,tone,0);
    wall(0,len,0,2.76);
    const q=i===1?-10.9:10.9;
    swunK_box(G,q,-.25,3.5,.065,1.64,2.38,0x303438,2);
    for(let j=-3;j<=3;j++)swunK_box(G,q+j*.46,-.29,.054,.051,1.64,2.38,ink)
    wall(0,len,8.26,9.4);
    const offset=i===1?-3.7:3.7;
    for(const t of S)wall(t*(len+12)/4+offset/2,(len-12)/2-t*offset,2.76,8.26);
    for(let k=-2;k<=2;k++){
     const b=offset+k*2.4,h=3.24+.24*k;
     for(const t of S)wall(b+t*.85,.7,2.76,8.26);
     wall(b,1,2.76,h);
     wall(b,1,h,8.26,0x28343c,.12);
     for(const H of [5.21,7.42])swunK_box(G,b,0,1,.17,H,H+.1,ink)
    }
   }
   B(x-s*5,z,.44,22,.12,9.41,brick,237);
   B(x-s*2.5,z,5,21.7,.04,.46,0xb1a69b);
   B(x-s*2.5,z,5,21.7,4.17,4.39,stone);
   B(x,z,.76,22,4.17,9.4,stone,0);
   for(const t of S){
    const v=z+t*8.12;
    B(x,z+t*10.42,.76,1.16,.05,4.17,stone,0);
    D(x-s*4.76,v,.18,4.27,.47,4.16,0x30221c);
    entrance(x-s*3,v,4.52,.46,4.17,2.51,'z',s);
    lamp(x-s*1.95,v,4.14);
    for(let j=0;j<3;j++)B(x+s*(j+.5)*.56,v,.56,4.24,.04,.46-j*.14,0xb7aea2);
   }
   const arc=i=>[x+s*(2.94-.029*i*i),z+i];
   for(let i=-6;i<6;i++){
    const [u,v]=arc(i),[U,V]=arc(i+1),a=atan2(1,U-u),w=hypot(1,U-u)+.014;
    B((u+U)/2,v+.5,w,.41,.07,9.36,brick,237,a);
    quad(pt(u,9.36,v),pt(U,9.36,V),pt(x,9.36,V),pt(x,9.36,v),0x9e6f58,7)
   }
   for(const t of S){
    const v=z+6*t;
    B(x-s*1.49,v,6.98,.28,.07,9.35,brick,237);
    D(x+s*1.04,v+t*.17,1.39,.14,5.67,8.2,ink);
    for(let j=0;j<14;j++)D(x+s*1.04,v+t*.247,1.41,.09,5.69+j*.18,5.75+j*.18,0x444546);
    drum(...at(x+s*2.62,z+t*4.83),.04,9,.082,.082,stone,7,8)
   }
   for(const k of [-1,0,1]){
    const [u,v]=arc(k*2);
    D(u+s*.254,v,.12,1.28,2.26,3.48,0x1e2629,2,k*s*.11)
   }
   plaque(name,x+s*3.34,6.28,z,.73,-s*pi/2);
   if(s>0){
    for(let i=0;i<24;i++){
     const u=rear+12.49-i*.456,h=.185*(i+1);
     B(u,186.95,.456,2.6,.04,h,0xb3a598);
     for(const t of S){
      D(u,186.95+t*1.24,.457,.16,h-.14,h+.81,brick,237);
      rod(pt(u+.23,h+.8,186.95+t*1.24),pt(u-.23,h+.985,186.95+t*1.24),.061,steel,3)
     }
    }
    for(let k=0;k<3;k++)B(x+3.2+k*.52,z+1.1,.52,17,.04,.46-.139*k,k%2?0xb7a698:0xa4978b)
   }else{
    for(let i=0;i<=8;i++){
     const h=.13+i*.04;
     B(x-3.6,z-2.6+i,1.25,1,.04,h,stone);
     for(const t of S){
      const u=x-3.6+t*.58;
      rod(pt(u,h,z-2.6+i),pt(u,h+.91,z-2.6+i),.037,steel,3);
      for(const y of [.48,.9])rod(pt(u,h+y,z-3.1+i),pt(u,h+y+.04,z-2.1+i),.042,steel,3)
     }
    }
   }
   // Two-storey glazed foyer at the broad end, set back from the end wall.
   for(let j=0;j<2;j++){
    const y=j*4.52;
    B(rear+s*6,z+19.5,11,.23,y,y+4.43,0x304551,2);
    for(let k=0;k<7;k++)D(rear+s*(.52+k*1.8),z+19.66,.097,.1,y,y+4.43,ink);
    for(let k=0;k<3;k++)B(rear+s*(.6+k*5.48),z+21,.53,.59,y,y+4.45,brick,237);
    B(rear+s*6,z+20,11.6,3.08,y+4.24,y+4.54,brick,237);
    if(j)for(const h of [.38,.67,.99])D(rear+s*6,z+21,11.5,.07,y+h,y+h+.052,steel)
   }
  },[outline[0],[x+s*3,z-6],[x+s*3,z+6],...outline.slice(1)]);
  yield
 }
 ctx.plaza(256,159,19,12);
 ctx.unit('a210012',()=>{
  const x=264,z=159;
  // Two returns face west. Only the transverse eastern bar encloses the lobby.
  for(const s of S){
   const v=z+s*12.7;
   bays(x,z+s*15.55,28,0,4,0,4,P.stone);
   bays(x,z+s*9.88,28,0,4);
   for(const t of S)bays(x+t*13.8,v,5.5,0,4,pi/2);
   B(x,v,28,6,3.92,4.02,stone);
   for(let k=1;k<7;k++){
    const y=4*k,h=k===6?27.1:y+4;
    bays(x,z+s*15.55,28,y,h);
    bays(258,z+s*9.88,16,y,h);
    bays(250.2,v,5.5,y,h,pi/2);
    bays(s>0?277.8:266.2,z,19.4,y,h,pi/2);
    bays(277.8,v,5.5,y,h,pi/2)
   }
   swunK_roofCap(F,x,v,28,6,28,brick,stone,false);
   entrance(272+s*5.8,z,19.4,.12,4,5.6,'z',s);
   for(const u of [264,270,276]){
    column(u,z+s*4.4,.36,.12,4);
    lamp(u,z+s*3.3,4)
   }
  }
  B(272,z,12,19.4,.04,.12,stone);
  B(272,z,12,19.4,4,4.24,stone);
  B(264.6,z,3,19.4,3.76,4,stone);
  swunK_serviceCounter(F,272,155.5,4.7,.12);
  swunK_roofCap(F,272,z,12,19.4,28,brick,stone,false);
  plaque('南区行政楼',262.91,4.03,z,1.2,pi/2);
  // North return behind the first opening, with a shadowed strip of
  // projecting landings between the office block and the clock.
  B(256.4,138.49,12.61,9.2,.04,22.27,brick,237);
  D(256.4,138.49,12.96,9.6,22.27,22.48,0xbca393,7);
  for(let j=0;j<5;j++){
   const y=4.01*j;
   for(let k=0;k<3;k++){
    D(252.36+k*4.04,133.84,3.24,.21,y+1.41,y+3.51,0x39424a,2);
    D(252.36+k*4.04,133.71,3.25,.11,y+2.81,y+2.89,ink)
   }
   D(250.03,138.47,.19,5.12,y+.94,y+3.56,0x232c33,2);
   D(249.38,138.64,1.69,6.87,y+3.69,y+3.99,0xb0a492,7);
   for(const h of [.26,.58,.91])D(248.57,138.64,.068,6.86,y+4+h,y+4+h+.045,steel)
  }
  // Tall concrete screen on the west edge. Deep returns and slender
  // balustrades are visible through the three open bays.
  const front=248.68;
  for(const [u,w] of [[139.32,2.4],[148.5,4.15],[160.93,1.18],[174.01,3.53]]){
   B(front,u,1.46,w,.08,18.23,P.ivory,0);
   for(let k=1;k<8;k++)D(front-.739,u,.04,w,2.28*k,2.28*k+.028,0xb3ac9e,7)
  }
  for(const [lo,hi] of [[3.88,5.43],[16.05,18.25]]){
   B(front,156.95,1.41,37.6,lo,hi,stone,0);
   for(let k=0;k<17;k++)D(front-.716,138.4+k*2.31,.06,.031,lo,hi,0xbcb4a9,7)
  }
  for(let j=0;j<14;j++)D(253.3,139+j*2.72,9.46,.42,16.49,16.94,stone,7);
  for(const s of S){
   const v=z+s*8.9;
   for(let k=1;k<6;k++){
    const y=k*4;
    D(258.2,v,15.9,1.92,y-.42,y,0xab9e91,7);
    for(const h of [.33,.65,.98])D(258.2,v-s*.91,15.9,.055,y+h,y+h+.058,steel);
    for(let j=0;j<=8;j++)D(250.4+j*1.94,v-s*.91,.054,.067,y,y+1.03,steel)
   }
  }
  for(let k=1;k<6;k++){
   const y=k*4;
   D(265,z,2.05,15.96,y-.37,y,0xb7a592,7);
   for(const h of [.33,.65,.98])D(264,z,.061,15.96,y+h,y+h+.062,steel);
   for(let j=-4;j<=4;j++)D(264,z+j*1.93,.062,.068,y,y+1.01,steel)
  }
 },[[248,138],[250,138],[250,133.9],[262.8,133.9],[262.8,143],[278,143],[278,175],[248,175]]);
 yield
}
