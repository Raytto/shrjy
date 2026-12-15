// Global Center. Four occupied arcades, scalloped eaves, inner barrel vault and walkable atrium.

function globalCenter(){
 const w=81,d=66.8,x=MX(293.5),z=MZ(110.8),h=26;
 const b=site('环球中心',x,z,w,d,h,6,HPI+.031,'global');b.tex=75;
 function crest(t){
   return 24.85+5.45*cos(t*PI*.935)+6.32*pow(abs(t),9)
 }
 function point(side,U,V){const a=side*HPI;return [cos(a)*U+sin(a)*V,-sin(a)*U+cos(a)*V]}
 for(let side=0;side<4;side++){
   const a=side*HPI,span=side%2?d:w,rad=(side%2?w:d)*.5,N=side%2?16:20,step=span/N;
   const coord=(u,v)=>point(side,u,rad+v);
   function detail(o,u,y,v,w,h,d,c,t=0,tilt=0,roll=0,uu=1,vv=1){
     const [xx,zz]=coord(u,v);band(b,o,xx,y,zz,w,h,d,c,t,a,tilt,roll,uu,vv)
   }
   for(let i=0;i<N;i++){
    const t=(i+.5)/N*2-1,T=(i/N)*2-1,E=(i+1)/N*2-1;
    let u=t*span*.5,yRoof=crest(t),pitch=Math.atan((crest(E)-crest(T))/step),area=side%2===0?9.32:8.26;
    const base=6.96;
    for(let l=0;l<6;l++){
      const ground=l===0,H=ground?base:(yRoof-base-.4)/5,bot=ground?0:base+(l-1)*H,above=bot+H;
      let v=ground?-1.7:-.74+1.67*(l/5);
      const [xx,zz]=coord(u,v);
      let o;
      if(ground&&side%2===0&&abs(t)<.29){
        o=blockAt(b,l,'lintel',xx,5.97,zz,step+.04,2.11,.6,0xf3ede1,48,a);
        detail(o,u-1.87,2.52,v,.35,5.07,.86,CREAM,5);
        detail(o,u,4.77,v+2.49,step+.08,.33,5.38,0x78a9bf,75,.068);
        detail(o,u,4.99,v+5.11,step+.08,.261,.23,0xcfddea,5);
        detail(o,u-1.87,2.44,v+4.69,.19,4.89,.16,0x92a7ab,4);
      }else{
        o=blockAt(b,l,'wall',xx,bot+H*.5,zz,step+.039,H+.07,.52,ground?0xeee7cf:0xf2f8fe,ground?68:75,a);
        detail(o,u,bot+.17,v+.17,step+.06,ground?.34:.14,.62,ground?0x707070:0xbbc9cc,4);
        if(ground){
          detail(o,u,3.1,v+.29,step*.93,3.18,.27,0xc2e3ea,65);
          detail(o,u,5.3,v+.46,step+.084,.66,1.21,0xf9f5e7,48);
          detail(o,u-1.95,2.62,v+.31,.43,5.34,1.29,0xd2c9b7,48)
        }else {
          detail(o,u-step*.5,bot+H*.5,v+.22,.098,H+.21,.18,0xa7bdc7,4,-.076);
          if(l===1)detail(o,u,7.12,v+.63,step+.13,.35,1.46,0xf4f1e9);
        }
      }
      if(i%2===0){
        const [fx,fz]=coord(u+step*.48,-area*.57);
        const m=blockAt(b,l,'core',fx,bot+H*.5,fz,.62,H+.15,.62,0xb5bdbd,48,a);
        if(l<5)detail(m,u+step*.49,above-.22,-area*.53,step*2,.33,area+.7,0xc0c5c6,48);
      }
      if(l===5){
         const ot=step/cos(pitch)+.26,Y=yRoof-.19;
         // Nest the white rim around the blue glass instead of a single flat box.
         detail(o,u,Y,-area*.34,ot,1.06,area+7.72,0xf7f4e9,0,0,pitch);
         detail(o,u,Y-.56,4.49,ot,.16,.41,0x849daa,4,0,pitch);
         for(let s=0;s<3;s++)detail(o,u,Y-1.01-s*.6,3.55-s*.85,ot,.239,2.16,0xeae9e1,0,0,pitch);
         detail(o,u,Y+.37,-area*.67,ot,.41,1.26,0xd5dce0,5,0,pitch)
      }
    }
   }
   if(side%2===0){
     boardAt(b,4,0,24,side===0?rad+1.48:-rad-1.5,15.81,2.57,91,a);
     for(let k of [-1,1]){
       const [xx,zz]=coord(23.25*k,1.03);
       let o=blockAt(b,0,'trim',xx,3.27,zz,4.52,6.11,1.24,CREAM,48,a);
       detail(o,23.25*k,2.81,1.81,3.34,5.35,.31,0x308496,6);
       detail(o,23.25*k,6.54,1.17,5.87,.91,1.88,CREAM);
     }
   }
 }
 // Glass canopy arch over the courtyard, modular skylight ribs running N-S.
 for(let k=0;k<16;k++)for(let j=0;j<10;j++){
   const x=(k-7.5)*4.05,z=(j-4.5)*5.41,r=z/27,v=x/33;
   const y=22.9+7.31*(1-r*r)-1.36*v*v;
   const o=anchor(b,'floor',b.x+x*b.co+z*b.si,y,b.z+z*b.co-x*b.si,5.47,1.97,4.11,0x6c96a9,5);
   const pitch=Math.atan(.54*r),sw=5.53/cos(pitch);
   band(b,o,x,y,z,4.12,.48,sw,0x6a9bac,75,0,pitch);
   band(b,o,x,y+.28,z,4.12,.068,sw,0x587889,6,0,pitch);
   band(b,o,x+2.024,y+.35,z,k%3?.088:.25,.11,sw,0xadc5cb,4,0,pitch);
   band(b,o,x,y+.32,z,4.11,.125,.085,STEEL,4,0,pitch);
   if(j===1||j===8)band(b,o,x,y+.47,z,4.12,.14,.36,0xa5bfca,4)
 }
 // Low stepped podium, entrance paving and public ornamental pools.
 for(let a of [0,2]){
   const s=a?-1:1;
   for(let i=-4;i<=4;i++){
    for(let k=0;k<3;k++)blockAt(b,0,'floor',i*7.12,.127+k*.139,(d*.5+3.66-k*.68)*s,7.13,.27,1.19,0xd8d1bd,48);
    if(abs(i)>=2&&abs(i)<4)blockAt(b,0,'floor',i*7.12,.166,(d*.5+7.66)*s,7.01,.33,2.66,0x3a99af,6)
   }
 }
}
function skpPark(){
 const X=MX(425.8),Z=MZ(101);
 // Alternating heights inspired by the six water columns in the park.
 for(let k=0;k<6;k++){
  let a=k*TAU/6+.28,r=k%2?4.07:4.36,x=X+sin(a)*r,z=Z+cos(a)*r,h=(k%2?26:39)*.32;
  const b=site('SKP · 水景塔',x,z,2.6,2.6,h,k%2?3:4,0,'waterTower');b.tex=78;
  for(let i=0;i<b.levels;i++){
    const y=b.step*(i+.5);
    const o=blockAt(b,i,'wall',0,y,0,2.41,b.step+.014,2.41,0x73c9ff,78,0,1,1,1,pillars);
    for(let t of [-.43,.49])band(b,o,0,y+b.step*t,0,2.51,.146,2.51,0xa0f4ff,7,0,0,0,1,1,pillars);
    if(i===b.levels-1)sprays.push(o)
  }
 }
 const p=piece(null,'platform',X,.13,Z,20,.28,18,0x1a6879,5,0,0,1,1,1,pillars);
 form(p,X,.28,Z,19.66,.14,17.65,0x2598b3,6,0,0,0,1,1,1,pillars);
 for(let i=0;i<30;i++){
   let a=i*TAU/30,x=X+sin(a)*10,z=Z+cos(a)*9.12;
   const q=piece(null,'trim',x,.21,z,2.11,.45,.44,0xaac2c1,48,0,a);
   form(q,x,.47,z,2.11,.063,.26,0x91fdff,7,a);
 }
 for(let [u,v,r] of [[419,59,9.18],[429,136,8.98],[419,154,5.27],[434,80,5.42],[409,122,4.43]]){
   const x=MX(u),z=MZ(v),b=site('SKP · 下沉庭院',x,z,2.18*r,1.59*r,2.36,1,0,'sunken');
   const o=blockAt(b,0,'floor',0,.054,0,r*2,.11,r*1.51,0x16344a,6,0,1,1,1,pillars);
   for(let j=0;j<23;j++){
     const a=.41+j*TAU/25,u=r*sin(a),v=r*.761*cos(a),h=1.34+.86*sin(a);
     let w=.264*r;
     let p=blockAt(b,0,'wall',u,h*.5,v,w,h,.36,0xc68d62,65,a);
     band(b,p,u,h,v,w+.22,.24,1.57,CREAM,48,a);
     band(b,p,u,h+.22,v,w+.24,.13,.54,0xffcc78,7,a);
     if(j%2)band(b,p,u,h+.29,v+.15,w+.26,.34,.64,0x669644,52,a)
   }
   if(v<70||v===136)boardAt(b,0,-r-.25,1.71,0,4.46,1.92,92,-HPI)
 }
 for(let i=0;i<3;i++)for(let j=0;j<5;j++){
   const x=MX(401.5+i*5.66),z=MZ(70.5+j*3.53);
   const o=piece(null,'bench',x,.25,z,3.72,.56,1.47,0xc6c6b8,48);
   form(o,x,.62,z,3.66,.25,1.42,0x79a853,52)
 }
}
function drawGarden(){
 for(let o of sprays){
  if(o.dead||o.falling||abs(o.z-camera.position.z)>120||abs(o.x-camera.position.x)>120)continue;
  const h=o.y+o.h/2;
  for(let j=0;j<19;j++){
    const a=TAU*j/19,x=o.x+sin(a)*1.32,z=o.z+cos(a)*1.32;
    let t=(sim*.49+j*.013+j%4*.211)%1;
    drops.add(trs(m1,x,max(.48,h*(1-t)),z,.07,.69+sin(j*.37)*.29,.07,a),j%2?0x6dddff:0xccffff,7)
  }
 }
}
function century(){
 // Celebration boulevard and the international conference building north of the exhibition fan.
 const c=tower(479,307,44.7,13,12.82,76,'世纪城国际会议中心',{step:6.4,roof:false,rot:.024,sign:93,kind:'meeting',frame:0xd1d9de});
 for(let s of [-1,1]){
   const x=s*15.22;
   blockAt(c,0,'wall',x,6.91,1.58,4.87,13.82,8.72,0xe8f5ff,65,0,2,2,1,pillars);
   blockAt(c,1,'trim',x,13.9,1.58,6.27,.55,9.22,CREAM,48,0,1,1,1,pillars)
 }
 for(let i=-3;i<=3;i++){
   let o=c.all.find(o=>o.l===0&&o.type==='wall');if(o){
     longBeam(c,o,i*4-2,.7,5.75,i*4+2,12.19,5.75,.181,CREAM);
     longBeam(c,o,i*4+2,12.19,5.75,i*4+5.97,.7,5.75,.181,CREAM)
   }
 }
 const hotel=tower(453,294,13.2,20.1,23.34,73,'世纪城天堂洲际',{rot:.18,frame:0xc6b198,roof:false});
 tower(435,321,12.99,19.12,14.37,67,'世纪城假日酒店',{rot:-.22,frame:0xc0b391,roof:true});
 tower(449,340,30.1,7.6,6.8,69,'水岸街市',{frame:0xcdb098,roof:false});
 // Nine radially aligned exhibition halls with independent arched roofs and V-shaped skylights.
 const X=MX(499),Z=MZ(369),N=9,angle=Math.PI*.968/N;
 for(let i=0;i<N;i++){
    const a=HPI+(i-4)*angle,r=37.8,x=X+sin(a)*r,z=Z+cos(a)*r;
    const w=18.66,d=27.4,b=site('新国际会展中心 · '+(9-i)+'号馆',x,z,w,d,7.72,2,a,'expo');b.tex=77;
    for(let s of [-1,1]){
      let rad=r+s*d/2,width=rad*angle;
      for(let j=0;j<4;j++){
        const xx=(j-1.5)*width/4,zz=d*.5*s;
        let p=blockAt(b,0,'wall',xx,1.85,zz,width/4+.03,3.71,.34,0xd4d4cb,67,0,1,1);
        let q=blockAt(b,1,'wall',xx,5.22,zz,width/4+.05,3.21,.41,0xdde3e4,69);
        for(let k=0;k<4;k++)band(b,q,xx,4.12+.68*k,zz+.23*s,width/4+.05,.18,.34,0x8b9498,4);
        if(s<0)band(b,p,xx,3.61,zz-.25,width/4+.1,.93,.56,0xd4503e,4);
      }
      for(let j=0;j<6;j++){
        const z=(-.5+(j+.5)/6)*d,x=s*(r+z)*angle*.48;
        const p=blockAt(b,0,'wall',x,1.85,z,.36,3.69,d/6+.24,0xeff0e8,68,s*angle*.47);
        const q=blockAt(b,1,'wall',x,5.21,z,.38,3.04,d/6+.15,0xdde3d8,48,s*angle*.47);
        band(b,q,x,6.68,z,.65,.25,d/6+.34,STEEL,4,s*angle*.47);
        if(j%2)basePier(b,x*.86,z)
      }
    }
    for(let k=0;k<7;k++){
      let v=(k+.5)/7,z=(v-.5)*d,r2=r+z,wide=r2*angle*.98;
      const y=7.11+2.41*sin(PI*v),pitch=-Math.atan(cos(PI*v)*.276);
      const p=blockAt(b,1,'floor',0,y,z,wide,.51,d/7+.31,0xbcd2df,77,0,2,1);
      band(b,p,0,y+.38,z,wide,.21,d/7+.33,0xc5dbe6,5,0,pitch);
      band(b,p,0,y+.51,z,wide*.087,.056,d/7+.33,0x87b1cb,6,0,pitch);
      for(let s of [-1,1]){
        band(b,p,wide*.48*s,y+.39,z,.24,.27,d/7+.39,0x6f8c9a,4,s*angle*.48,pitch);
        let u=k<3?1-k*.251:(k-3)*.247;
        band(b,p,wide*.41*s*u,y+.547,z,1.26,.14,d/7+.57,0xf8fbf5,0,(k<3?-.236:.348)*s,pitch)
      }
    }
    for(let j=0;j<3;j++){
      const x=(j-1)*2.79;
      const q=blockAt(b,0,'trim',x,4.3,-15.12,3.02,.27,3.61,CREAM,75);
      band(b,q,x,4.51,-15.12,.21,.13,3.63,0x394d65);
      band(b,q,x,2.13,-16.75,.14,4.19,.23,0xa2b7bb,4);
    }
    if(i===4)boardAt(b,1,0,5.96,-14.33,8.93,1.72,94,PI)
 }
 for(let i=0;i<29;i++){
   let a=PI*(i+.5)/29,r=17.86;
   let o=piece(null,'bench',X+sin(a)*r,.243,Z+cos(a)*r,2.01,.53,1.03,0xd4dbcb,48,0,a);
   form(o,o.x,.51,o.z,2.06,.14,1.21,0xb58a63,51,a)
 }
 const ct=piece(null,'platform',X,.09,Z,21.34,.18,21.34,0xddcdb5,2,0,0,3,3,1,pillars);
 form(ct,X,.25,Z,14.11,.23,14.11,0x54939b,6,0,0,0,2,2,1,pillars);
 for(let j=0;j<7;j++){
   const a=j*TAU/7;form(ct,X+sin(a)*2.21,2.85,Z+cos(a)*2.21,.62,5.67,.5,j%2?0xe69234:0xe6ba57,5,a,.4,.4);
 }
}


