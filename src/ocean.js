// A loop around the two harbour islands. All distances relative to the waterline.
const oceanPath=[[0,64],[102,127],[243,135],[336,247],[300,392],[216,521],[87,455],[-70,405],[-247,438],[-334,285],[-255,137],[-96,71]].map(([x,z])=>[x,z+seaStart]);
const boatFrame=M();
function outerMarks(){
 for(let s of [-1,1]){
  // The highland catchment now occupies the northeastern corner of the bay.
  const reach=seaStart+(s>0?993:0);
  for(let i=0;i<22;i++){
    const x=(s>0?east+24:worldLeft-26)+rr(-8,8),z=reach-3+i*17;
    decor(x,-2,z,rr(22,47),rr(16,54),rr(23,41),pick([0x7f938a,0x778a81,0x476e70]),52,rnd(),.26,.31,3,4,1,hills)
  }
  for(let i=0;i<19;i++){
   const x=s*i*25-191,z=south+37+rr(-6,16);
   decor(x,-4,z,rr(16,33),rr(22,57),rr(23,39),0x518387,52,rnd(),.17,-.26,4,4,1,hills)
  }
  if(typeof CoastLife==='undefined')for(const a of [0,1]){
    const x=s*(a?104:178),z=seaStart+(a?16:206);
    decor(x,-4,z,10,11,9,0x5e7277,52,0,0,0,1,1,1,hills);
    for(let j=0;j<7;j++)decor(x,1.64+j*2.21,z,4.411-j*.216,2.27,4.41-j*.216,j%2?0xeb4f30:0xf1eee7,5,0,0,0,1,1,1,pillars);
    decor(x,15.66,z,5.24,.57,5.24,0x183545,4);decor(x,17.04,z,2.91,2.53,2.91,0xffda6d,7);
    decor(x,18.54,z,4.72,.51,4.72,0xdd5038)
  }
  for(let i=0;i<18;i++){
   const x=s>0?east-2:worldLeft+2,z=reach+11+i*18;
   Scenery.buoy(x,z,seaDatum+.42,.641,1.51,.641,0xff9731,7,seaDatum+1.44,.55,.731)
  }
  for(let i=0;i<12;i++){
   const x=i*23*s-87,z=south-3;
   Scenery.buoy(x,z,seaDatum+.63,.751,1.41,.751,0xff9731,7)
  }
  // Outlying cargo ships beyond the beacon line.
  const x=s>0?worldLeft-20:east+25;
  for(let i=0;i<2;i++){
   const z=seaStart+(s<0?993:0)+68+i*91+s*21;
   decor(x,seaDatum+1,z,11,4.68,48,0x192e42,5);
   decor(x,seaDatum+3.6,z,10.4,1.65,48.21,0x9f4831,4);
   decor(x,seaDatum+8,z-16,9.6,9,12,0xf0f1ed,48);
   decor(x,seaDatum+10,z-17,9.7,2,9.3,0x184d68,6);
   for(let j=-1;j<=1;j++)for(let b=-1;b<=2;b++)for(let k=0;k<2;k++)
    decor(x+j*3,seaDatum+5.9+2.8*k,z+4.8+b*7.26,2.8,2.71,7.1,pick([0xd55330,0x2697af,0xb49638,0x486988]),49)
  }
 }
}
function floats(c){
 const m=trs(boatFrame,c.x,c.y,c.z,1,1,1,-c.a,c.pitch,c.roll),f=c.z>=seaStart?clamp((c.z-seaStart)*.78,.16,1):1;
 for(let a of [-1,1]){
  model(m,a*(1+.33*f),.241,0,.606*f,.561,4.82,0x203642);
  model(m,a*(1+.33*f),.462,0,.534*f,.246,4.09,0xffb333,45);
  for(let i=0;i<3;i++)model(m,a*(1+.35*f),.431,(i-1)*1.461,.615*f,.326,.21,0x223040);
  if(abs(c.sp)>2)for(let j=0;j<12;j++)model(m,(1.52+.22*j)*a,.174,j*.574+.031*cos(j+sim*12),.146+sin(j+sim*8)*.063,.093,.71,0xb8fffc,7,.36*a)
 }
}
function drawRoute(){
 const g=guard;if(!g?.free||g.ringIndex>=oceanPath.length)return;
 const i=g.ringIndex,[x,z]=oceanPath[i],[ax,az]=i?oceanPath[i-1]:[0,seaStart+7];
 // The next beacon peeks through the current gate, so a pilot can line up the next turn.
 if(i+1<oceanPath.length){
   const [X,Z]=oceanPath[i+1],preview=trs(boatFrame,X,seaDatum+3.6,Z,1,1,1,atan2(X-x,Z-z));
   for(let j=-8;j<=8;j++){
     let p=j*TAU/24;
     model(preview,sin(p)*7.24,cos(p)*7.24,0,1.18,.24,.3,0x4edfff,7,0,0,-p)
   }
 }
 const a=atan2(x-ax,z-az),m=trs(boatFrame,x,seaDatum+3.6,z,1,1,1,a),last=i===oceanPath.length-1;
 if(i+1<oceanPath.length){
   const [X,Z]=oceanPath[i+1],v=sin(atan2(X-x,Z-z)-a);
   if(abs(v)>.14)for(let s of [-1,1])model(m,.28*Math.sign(v),5.06+.42*s,0,1.36,.34,.39,0xeaffff,7,0,0,-s*.72*Math.sign(v))
 }
 for(let j=0;j<36;j++){
  const p=j*TAU/36,h=cos(p)*7.2;
  if(h<-3.5)continue;
  model(m,sin(p)*7.2,h,0,.976,.31,.53,last?j%2?0xffffff:0x263948:j%6===0?0xfcffff:0xffb736,7,0,0,-p);
  if((j+floor(sim*8))%5===0)model(m,sin(p)*6.62,cos(p)*6.62,0,.73,.107,.18,0xedffff,7,0,0,-p)
 }
 for(let s of [-1,1]){
  model(m,s*6.03,-2.67,0,.986,2.131,1.013,0x303849,45);
  model(m,s*6.03,-1.391,0,.767,.66,.812,0xffffbb,7);
 }
}
function ferryRun(t){
 const g=guard,c=vehicle||player;
 if(g.ringIndex>=oceanPath.length||!vehicle)return;
 if(abs(c.sp)>2||g.ringIndex)g.seaTime+=t;
 const [x,z]=oceanPath[g.ringIndex];
 if(c.y<seaDatum+10.76&&hypot(x-c.x,z-c.z)<8.9){
   g.ringIndex++;ring(V(x,c.y+1,z),16,0xffb723);sfx('chime');
   if(g.ringIndex===oceanPath.length){g.seaBest=min(g.seaBest,g.seaTime);toast('环湾完成 · '+g.seaTime.toFixed(1)+' 秒 · '+(padActive?'LB + ↑':'Enter')+' 重跑',5)}
   else toast('航标 '+g.ringIndex+' / 12',.88)
 }
}
function hullRatio(c){
 if(c.hullMax)return clamp(c.hull/c.hullMax);
 return clamp(1-c.dmg/26)
}
function smokeDamage(c,t){
 if(c.style===15)return;
 const h=hullRatio(c);if(h>.77||c.dead||StreetDamage.mask(c)&&h>.18)return;
 const level=h<.29?3:h<.53?2:1;
 const a=c.a,back=c.support===3?2.36:c.rig?1.07:c.def?.smokeZ??-1.46,side=c.def?.smokeX??.94;
 const x=c.x-sin(a)*back+side*cos(a),z=c.z+cos(a)*back+side*sin(a),y=c.y+(c.rig?1.51:c.def?.smokeY??.961);
 if(rnd()<t*[0,3.7,11.3,19][level]){
   smoke(x,y,z,.47+rr(-.45,.39),rr(1.43,2.91),.44,1.11+level*.391,1.07+level*.4,[0,0xcfd4d6,0x6e7076,0x272c39][level],[0,.24,.4,.63][level]);
   if(level===3||rnd()<.21)spark(V(x,y,z),4.1,0xff862a)
 }
 if(level===3&&rnd()<t*7.4)smoke(x,y,z,.36,1.81,.33,.98,.51,0xff992a,.63,3)
}
function scuff(c){
 if(!c.rig&&typeof GarageWear!=='undefined')return;
 if(c.rig&&c.support>=1&&c.support<=3&&typeof drawAero==='function')return;
 if(c.style>=4)return;
 const h=hullRatio(c);if(h>.77||c.dead)return;
 const f=trs(boatFrame,c.x,c.y,c.z,1,1,1,-c.a,c.pitch,c.roll);
 const z=c.support===3?2.32:c.rig?1.2:-1.56;
 model(f,.33,c.rig?1.01:1.02,z,.76,.119,1.06,0x202b33,52,.28,.06,h<.48?.41:.14);
 for(let a of [-1,1]){
   for(let i=0;i<(h<.3?4:h<.54?3:1);i++){
    const X=c.rig?1.201:1.043;
    model(f,a*X,.598+i*.056,-.74+i*.414,.111,.091+i*.024,.611,0x101823,5,0,.34-.24*i,.093);
    model(f,.56*a,.72+i*.073,2.19,.53,.072,.071,0x35343a,5,0,0,a*.37)
   }
   if(h<.3)model(f,a*1.07,.43,1.16,.133,.528,1.08,0x513632,4,a*.46,.37,-.33);
 }
 if(h<.3)model(f,0,.452,2.31,1.95,.221,.221,0x352e37,4,0,.13,-.232)
}
function damageHull(c,amount){
 if(!c||c.dead)return;
 // A race rental can hit the quay but must not dismount its driver into
 // open water. The impact response still stops the hull and shakes it.
 if(c.regatta&&race?.car===c)return;
 if(amount>=c.hull)c.breakHull=c.hull;
 c.hull=max(0,c.hull-amount);c.dmg=26*(1-hullRatio(c));
 if(typeof GarageWear!=='undefined')GarageWear.impact(c,amount);
 const v=V(c.x,c.y+1,c.z);
 for(let i=0;i<9;i++)spark(v,rr(2,7),i%2?0xffdd54:0xff7139);
 if(c===vehicle){shaking=.087;c.light=.17}
 if(!c.hull&&vehicle===c)returnRig(true)
}


