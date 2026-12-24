// ─── detail.js ───
function streetLife(){
 const saved=seed;seed=1946;
 for(let b of houses){
  const z=b.z+b.d*.5,x=b.x;
  for(let j of [-1,1]){
    const xx=x+j*(b.w*.5-2);
    const planter=piece(b,'trim',xx,.56,z+.84,1.51,.78,.86,0x4a5956,48);
    form(planter,xx,.94,z+.84,1.61,.13,.96,0x996e43,51);
    for(let k=0;k<10;k++){
     form(planter,xx+rr(-.54,.54),1.03+rr(.08,.42),z+rr(.67,1.02),rr(.34,.75),rr(.43,.72),rr(.45,.84),pick([0x478343,0x296039,0x82a436,0x517923]),52,rnd(),rnd(),0,1,1,1,greens);
    }
    const lamp=piece(b,'trim',xx,2.42,z+.24,.32,.67,.37,0xffdf9b,7);
    for(let k of [-1,1])form(lamp,xx,2.42+.35*k,z+.24,.401,.114,.42,0x534232,5);
  }
  if(b.style===1||b.style===0){
    for(const s of [-1,1])for(let i=0;i<b.levels;i++){
      const p=b.all.find(o=>o.type==='wall'&&o.l===i&&o.face===0&&o.x===x+s*(b.w/2-1.5));if(!p)continue;
      form(p,x+s*(b.w*.5-.21),i*storey+1.89,z+.27,.121,3.58,.132,0x465351,5);
      form(p,x+s*(b.w*.5-.21),i*storey+.88,z+.27,.151,.091,.182,0xcaa771,5);
    }
  }
  if(b.style===1){
   for(let j of [-1,1]){
    const pole=piece(b,'trim',b.x+b.w/2+.17,4.89,b.z+j*3.5,.29,4.71,2.25,0x293e4c,4,1);
    form(pole,pole.x+.24,5.88,pole.z,1.89,2.16,.22,0xffffff,j>0?41:42,HPI);
   }
  }
  if(b.levels>4){
    for(let i=0;i<3;i++){
     const xx=x+rr(-5.5,5.5),zz=b.z+rr(-5,5),h=rr(1.5,6.92);
     const a=piece(b,'trim',xx,b.H+h/2,zz,.084,h,.084,0x384651,5,b.levels);
     form(a,xx,b.H+h,zz,.15,.21,.153,i===0?0xff4a23:0x919ca1,i===0?7:5);
     if(i===2)for(let j=0;j<4;j++)form(a,xx,b.H+h-.25-j*.33,zz,2.4-.37*j,.049,.042,0x39464b);
    }
  }
 }
 for(let k=0;k<260;k++){
  let x=rr(-50,50),z=rr(-54,54);
  if(roadDist(x)>7&&roadDist(z)>7)continue;
  const t=paving.get(gkey(x,z));
  if(!t)continue;
  let a=rnd()*PI;
  if(k%5===0)form(t,x,groundAt(x,z)+.029,z,.22,.007,.14,pick([0xeedec2,0xb0aaa7,0xbc9570,0xf2e5d6]),52,a,0,0,1,1,1,street);
  else form(t,x,groundAt(x,z)+.023,z,.091,.043,.081,pick([0x706763,0x665543,0x4d4633]),52,a,.31,.4,1,1,1,street);
 }
 for(let m of [-36,0,36])for(let n of [-36,0,36])for(let s of [-1,1]){
  let x=m+7.01*s,z=n-11.2;
  if(n===-36)continue;
  const o=piece(null,'meter',x,.92,z,.116,1.56,.13,0x546268,5);
  form(o,x,1.63,z,.298,.404,.238,0x394955,5);
  form(o,x,1.705,z+.12,.207,.129,.053,0x92e1cf,7);
  form(o,x,1.57,z+.129,.104,.033,.036,0x92865f);
  let sx=m+18*s,sz=n-7.42;
  const seat=piece(null,'bench',sx,.63,sz,2.08,.183,.73,0x985932,51);
  form(seat,sx,1.006,sz-.31,2.047,.55,.12,0xa5623e,51,0,-.123);
  for(let k of [-1,1])form(seat,sx+.78*k,.513,sz,.113,.68,.61,0x2f393d)
 }
 for(const o of parts){
   if(o.type!=='tree')continue;
   const rr0=o.h/5.2;
   for(let i=0;i<43;i++){
    let a=rr(0,TAU),k=rr(1.47,2.63)*rr0,h=rr(-1.17,1.38)*rr0;
    let col=pick(h>.54*rr0?[0x9dbd3e,0x6b9836,0x77a72f]:[0x457621,0x668d28,0x3c692d]);
    form(o,o.x+cos(a)*k,o.h+h-.25*rr0,o.z+sin(a)*k,.86*rr0,rr(.36,1.12)*rr0,.82*rr0,col,52,a,rr(0,PI),0,1,1,.98,greens)
   }
 }
 for(let j of [-1,1]){
  for(let k=0;k<56;k++){
   let x=j*rr(38,70),z=rr(-74,-47),H=rr(2,12);
   decor(x,H*.51,z,1.66,1.03*H,1.82,0x74533e,0,0,0,0,1,1,1,farfield);
   for(let i=0;i<4;i++){
    let d=rr(.72,1.78)*6-i*.6;
    decor(x+rr(-.85,.85),H+i*2.6,z,d,7,d,pick([0x436b40,0x56754c,0x769459,0x426149]),52,rnd(),rnd(),0,2,2,1,hills)
   }
  }
 }
 for(let x of [-19.89,-16.14]){
   const carpet=piece(null,'trim',x,.328,-7.96,3.62,.034,1.61,0xa33224,0);
   carpet.solid=false;
 }
 seed=saved;
}
/* @include gameplay/qingshui-winter.js */
function birds(){
 QingshuiWinter.draw();
 for(let i=0;i<23;i++){
  const q=i*1.622,u=sim*.103+q*.23,d=23+8*sin(2*q);
  const x=sin(u)*d+6*cos(q),z=-22+cos(u)*d,y=23+.43*i+sin(q*3.2+sim*.77)*1.46;
  const flap=.38+.48*sin(q+sim*(4.2+.066*i));
  for(let j of [-1,1]){
    let w=j*.28;
    drops.add(trs(m1,x+w*sin(u),y+.06,z+w*cos(u),.62,.052,.172,u-HPI,0,flap*j),0x444e54);
    drops.add(trs(m1,x+w*2.79*sin(u),y+.27*sin(flap)+.05,z+w*2.79*cos(u),.48,.047,.127,u-HPI,0,-flap*.38*j),0xe5e4d9);
  }
 }
}

// Local flocks. Position and weather effects deliberately never draw from the gameplay RNG.
const PlazaFlocks=(()=>{
 const anchors=[[-79.56,175.3,-.088],[-779,-3164,.2],[-842.81,-1666.31,-1.41],[-535.22,-2582,.17],[-481.27,-2906.14,1.2],[-448.55,376,.46],[-68.07,264.83,1.572],[-499,-1032.7,0],[-419.05,91.18,-.87],[-505,1036,.08],
   [-13906.17,-22951.22,-.63],[-13891.02,-22955,-.63],[-13939.7,-22978.23,.94],[-14158.39,-22547.2,-.63],
   [-13739.75,-23017.8,.12],[-13633.31,-23351.29,.75],[-13734.56,-23422.89,-.59],[-13512.02,-23344.33,-.38],
   [-14211.75,-22711.38,-.66],[-13171.15,-22987.16,-.63],[-13769.16,-22837.04,.94],[-13907.45,-22955.63,-.52]];
 const spots=anchors.map(([x,z,a],j)=>({x,z,a,j,burst:-60,sense:0,landed:true,ready:false,flock:Array.from({length:j?7:9},(_,i)=>{
    const p=(i+5*j)*2.38,h=sin(p*4.265)*.5+.5;
    const u=cos(p)*(.5+1.13*h),v=sin(p)*(.86+3.74*h);
    return {x:x+u*cos(a)+v*sin(a),z:z+v*cos(a)-u*sin(a),y:0,p,h,i,ok:false,iv:i%2?1:-1,face:a+2.88*h-.47,
        body:i%4===2?0xf0ede1:i%4===3?0x929696:0x8997ac,ink:i%4===2?0xd4d1c5:0x49576c}
 })}));
 const frame=M(),wing=M(),extra=M();
 function reset(){for(let f of spots){f.burst=-60;f.sense=0;f.landed=true;f.ready=false}}
 function scare(f){
   if(sim-f.burst<10.75)return;
   f.burst=sim;f.landed=false;
   if(soundOn&&ac&&blip(f,camera.position)<21){
     for(let k=0;k<7;k++){hiss(1200+k*21,270,.132,.094,k*.074);hiss(3100,591,.087,.043,k*.074+.016)}
   }
 }
 function shock(p,r){
   if(!p||abs(p.y)>23)return;
   for(const f of spots)if(abs(f.x-p.x)<r+25&&abs(f.z-p.z)<r+25&&blip(f,p)<r+17)scare(f)
 }
 function refresh(f){
    for(const b of f.flock){
       b.y=terrainDeck(b.x,b.z,.7);
       b.ok=b.y>=-.08&&b.y<.55&&!obAt(b.x,b.y+.03,b.z,.36,.45,.18)&&!isRiver(b.x,b.z);
    }f.ready=true
 }
 function tick(){
   const a=vehicle||player;
   for(const f of spots){
      if(sim<f.sense||abs(a.x-f.x)>44||abs(a.z-f.z)>44||abs(a.y)>18)continue;
      f.sense=sim+.072;
      if(!f.ready)refresh(f);
      if(sim-f.burst<8.82)continue;
      if(blip(a,f)<(vehicle?5.22+abs(a.sp)*.234:5.21)||cars.some(c=>!c.dead&&abs(c.sp)>3&&abs(c.x-f.x)<6.1&&abs(c.z-f.z)<7.3&&c.y<2.3&&blip(f,c)<5.61))scare(f);
   }
 }
 function draw(){
   const cam=camera.position;
   for(const f of spots){
     if(abs(cam.x-f.x)>62||abs(cam.z-f.z)>62||abs(cam.y)>43)continue;
     if(!f.ready||(!f.landed&&sim-f.burst>6.53)){refresh(f);f.landed=true}
     const detail=blip(f,cam)<24&&budget.tier>=1;
     for(const b of f.flock){
       if(!b.ok)continue;
       const {x,z,y,p,h,i,iv,face,body,ink}=b;
       const e=clamp((sim-f.burst-h*.29)/8.12),t=e*TAU;
       const fly=e>0&&e<1,k=fly?clamp(18*min(e,1-e)):0;
       const peck=fly?0:pow(max(sin(sim*3.764+p*1.01),0),4)*clamp(3*sin(p+sim*.833));
       const roll=fly?iv*.242*sin(t):0,turn=face+.43*cos(sim*1.046+p);
       let X=x,Y=y,Z=z,A=turn;
       if(fly){
          const u=(1-cos(t))*(1.84+h*1.25),v=iv*sin(t)*(9.4+2.3*h);
          X+=u*cos(f.a)+v*sin(f.a);Z+=v*cos(f.a)-u*sin(f.a);
          Y+=sin(t*.5)*(5.36+2.63*h)+.31*sin(t*4.23)*k;
          A+=k*ang(A,f.a+atan2((1.84+h*1.25)*sin(t),iv*cos(t)*(9.4+2.3*h)))
       }
       const scale=1.007+.235*h;
       trs(frame,X,Y+.133+.02*k,Z,scale,scale,scale,A,.122*peck-.27*k*cos(t),roll);
       model(frame,0,0,0,.138,.136,.238,body,0,0,-.253+.256*k);
       model(frame,0,-.019,-.155,.095,.036,.132,ink,0,0,-.172);
       const neck=.069-.068*peck-.055*k,chin=.106+.025*peck+.044*k;
       model(frame,0,neck,chin,.096,.115,.09,i%4===2?body:0x367071,0,0,-.283-.56*peck);
       model(frame,0,neck+.054-.068*peck,chin+.028+.037*peck,.094,.092,.095,ink);
       if(detail){
          model(frame,0,neck+.055-.065*peck,chin+.04+.037*peck,.101,.018,.019,0x221d1c);
          model(frame,0,neck+.027-.072*peck,chin+.085+.037*peck,.027,.025,.044,0xf29557,0,0,.23+peck*.44);
       }
       for(let j of [-1,1]){
          if(detail&&!fly)model(frame,j*.029,-.085,-.021,.018,.09,.027,0xc26945);
          if(k<.012){model(frame,j*.063,.006,-.034,.038,.104,.192,ink,0,0,-.262);continue}
          const r=sin(p+sim*(21.2+4.71*h))*(.97-.52*pow(sin(t*.5),4))+.088;
          wing.multiplyMatrices(frame,trs(extra,j*.059,.042,.013,1,1,1,j*.222,0,j*r));
          model(wing,j*.082,0,0,.176,.036,.154,body);model(wing,j*.22,-.012,-.026,.136,.023,.099,ink,0,0,0,-j*.193);
       }
     }
   }
 }
 return {draw,tick,reset,shock,spots}
})();

