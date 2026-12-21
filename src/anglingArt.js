// 原创水边模型。所有小件都使用现有的城市光照、雾、倒影与实例批次。
const AnglingArt=(()=>{
 const up=V(0,1,0),delta=V(),half=V(),size=V(),rot=new T.Quaternion(),basis=M(),local=M();
 const gold=0xffc96e,paper=0xfff2cd,red=0xd9432c,ink=0x183040,brass=0xe1a64b,aqua=0x6bf0d9;
 function beam(a,b,r,c,t=0,B=dyn){
  const length=delta.copy(b).sub(a).length();
  if(length<.00001)return;
  B.add(m1.compose(half.copy(a).lerp(b,.5),rot.setFromUnitVectors(up,delta.normalize()),size.set(r,length+.002,r)),c,t)
 }
 function ring(x,y,z,r,c,n=32,dotted=false){
  const d=TAU/n,l=r*d*(dotted?.7:1.076);
  for(let i=0;i<n;i++){
   const a=i*d+(dotted?sim*.56:0);
   dyn.add(trs(m1,x+r*cos(a),y,z+r*sin(a),l,dotted?.052:.036,dotted?.082:.04,HPI-a),c,7)
  }
 }
 function frame(x,y,z,theta,k=1,p=0,roll=0){trs(basis,x,y,z,k,k,k,theta,p,roll)}
 function bit(x,y,z,w,h,d,c,t=0,a=0,b=0,l=0,B=dyn){B.add(m1.multiplyMatrices(basis,trs(local,x,y,z,w,h,d,a,b,l)),c,t)}
 function ball(x,y,z,w,h,d,c,t=0,a=0,b=0,l=0){bit(x,y,z,w,h,d,c,t,a,b,l,frag)}
 // Only the wooden structure and playing surface have volume in the street.
 // Keep one set of dimensions for the placement preview, intact model and
 // collision rows. There is no persistent draw slot in the dynamic batch.
 const tableBatch={mesh:{setMatrixAt(){}}};
 function table(x,y,z,theta,k=1,ghost=false,error=false,tilt=0,roll=0,capture=null,cards=false){
  frame(x,y,z,theta,k,tilt,roll);
  const wood=ghost?(error?0xff583d:0x36e6be):0x643424,felt=ghost?(error?0xd03e24:0x4debc5):0x0d8060;
  const timber=capture?(u,v,q,w,h,d,c,t)=>{
   const m=M().multiplyMatrices(basis,trs(local,u,v,q,w,h,d));
   capture.push({B:tableBatch,k:0,m,c,t})
  }:bit;
  timber(0,.677,0,1.344,.128,1.344,wood,51);
  timber(0,.762,0,1.174,.067,1.174,felt,0);
  for(let s of [-1,1])for(let f of [-1,1])timber(s*.533,.35,f*.533,.113,.665,.113,wood,51);
  for(let s of [-1,1]){
   timber(0,.56,s*.53,1.124,.134,.085,wood,51);
   timber(s*.53,.56,0,.083,.133,1.124,wood,51);
   timber(0,.764,s*.628,1.36,.145,.106,wood,51);
   timber(s*.628,.764,0,.106,.145,1.158,wood,51)
  }
  if(capture)return;
  for(let s of [-1,1]){
   for(let f of [-1,1]){
    bit(s*.533,.064,f*.533,.124,.072,.124,brass,5);
    bit(s*.533,.559,f*.533,.126,.057,.126,brass,5)
   }
   bit(0,.701,s*.682,1.325,.021,.009,brass,5);
   bit(s*.682,.701,0,.01,.021,1.325,brass,5);
   bit(0,.844,s*.603,1.211,.016,.017,brass,5);
   bit(s*.603,.844,0,.017,.016,1.211,brass,5)
  }
  if(ghost)return;
  if(cards){
   // Three face-down hands, three exposed cards, a squared pack and fan.
   const back=(u,v,q,a)=>{
     bit(u,q,v,.101,.006,.15,paper,0,a);
     bit(u,q+.004,v,.087,.003,.137,0x9f2634,0,a);
     bit(u,q+.006,v,.041,.002,.041,brass,0,a+PI/4)
   };
   for(const r of [0,HPI,-HPI])for(let j=-3;j<=3;j++){
     const a=r+j*.118;
     back(-sin(a)*.37+sin(r)*.826,cos(r)*.826-cos(a)*.37,.8+.006*(j+3),a)
   }
   bit(-.362,.824,-.373,.105,.052,.157,paper,0,.09);
   back(-.362,-.373,.852,.09);
   for(let j=-1;j<=1;j++){
     const u=j*.122,c=j?red:ink;
     bit(u,.8,0,.106,.007,.157,paper);
     bit(u,.806,0,.046,.006,.046,c,0,PI/4);
     for(const s of [-1,1])bit(u+s*.036,.805,s*.057,.014,.006,.021,c)
   }
   return
  }
  // Four walls of double-backed tiles, brass rails, exposed discard pile and two dice.
  bit(0,.798,0,.19,.012,.19,0x213b32,4,0,0,0,wheel);
  for(let s of [-1,1]){
   for(let j=-6;j<=6;j++){
    for(let h=0;h<2;h++){
     const u=j*.064;
     bit(h===0?u:.446*s,.821,h===0?s*.446:u,h===0?.059:.081,.052,h===0?.081:.059,paper);
     bit(h===0?u:.446*s,.857,h===0?s*.446:u,h===0?.058:.079,.021,h===0?.079:.058,0x1da18e);
     if(j%3===0)bit(h===0?u:.446*s,.869,h===0?s*.446:u,.029,.006,.031,0x65d1ae)
    }
   }
   const u=s*.032;
   bit(u,.816,.01,.041,.04,.041,paper,0,s*.219);
   bit(u,.838,.01,.014,.005,.014,red)
  }
  for(let i=0;i<14;i++){
   const q=i*TAU/14,u=.228*cos(q),v=.191*sin(q),color=[red,0x057b4d,ink][i%3];
   bit(u,.813,v,.056,.038,.077,paper,0,q+.274);
   bit(u,.835,v,.029,.008,.023,color,0,q+.32)
  }
 }
 function creature(key,c,x,y,z,a,k,t){
  const flex=sin(t*4.15),head=0x102939,glow=0xfff7cb;
  frame(x,y,z,a,k,.07*flex,.106*flex);
  function eyes(w,Y,Z,r=.136){
   for(let s of [-1,1]){
    ball(w*s,Y,Z,r,r*1.147,r*.726,glow);
    ball(w*s-.015,Y,Z+r*.323,r*.627,r*.727,r*.31,head);
    ball(w*s-.027,Y+.021,Z+r*.431,r*.174,r*.193,.011,0xffffff,7)
   }
  }
  if(key==='fish2'){
    ball(0,0,0,.762,.718,.601,c);
    for(const s of [-1,1]){
     bit(.367*s,.028,0,.206,.278,.138,0xf76159,0,0,.38,s*(.51+.32*flex));
     ball(.216*s,-.161,.203,.118,.058,.069,0xff7165)
    }
    ball(0,-.144,.049,.618,.377,.532,paper);
    bit(0,.389,.042,.036,.284,.041,head,0,0,-.29);
    ball(0,.546,.084,.188,.212,.192,0xffec5c,7);
    bit(0,.637,.1,.091,.052,.098,red);
    for(let i=-1;i<=1;i++)bit(.117*i,-.352,.05,.043,.195,.069,red,0,0,.41*flex);
    eyes(.138,.022,.287,.153);bit(0,-.094,.319,.085,.033,.026,head)
  }else if(key==='ray'||key==='plug'||key==='fish1'){
    if(key==='fish1'){
     for(let s of [-1,1]){
      ball(.177*s,.164,.087,.124,.241,.127,0x9980f6,0,0,0,-.456*s);
      for(let i=0;i<3;i++)ball((.26+i*.168)*s,.231+.052*i+.103*sin(t*3+i),-.231,.052+i*.03,.057+i*.03,.052+i*.03,0x9cfff7,7)
     }
    }
   ball(0,0,0,.731,.343,.826,c);ball(0,-.06,.092,.497,.255,.754,0xaeeadd);
   for(let s of [-1,1]){
    for(let i=1;i<=7;i++)bit(s*(.231+i*.074),.018*i+.059+sin(i*.32+t*4)*i*.024,-.012-.028*i,
       .117,.107-i*.008,.69-i*.076,i===7?gold:c,0,0,.107,s*(.198+.27*flex));
    bit(.199*s,.129,.201,.112,.035,.14,0x253e5b,0);
    if(key==='plug'){bit(.14*s,.119,.406,.067,.094,.21,0xffda65,5);bit(.141*s,.19,.047,.082,.037,.119,head)}
   }
   for(let i=0;i<9;i++)ball(.13*sin(t*3+i*.44),.016*i,-.356-i*.069,.062,.057,.117,i===8?gold:c);
   eyes(.21,.08,.291,.124)
  }else if(key==='ink'||key==='jelly'){
   ball(0,.206,0,.73,.651,.64,c);ball(0,.059,0,.81,.218,.706,key==='ink'?0x583e80:0xffbd8c);
   for(let i=0;i<7;i++){
    let q=i*TAU/7;
    for(let j=0;j<4;j++){
     const w=.089-j*.01,r=.236+.037*sin(t*5+j*.945+i);
     bit(r*cos(q),-.046-.118*j,r*sin(q),w,.164,w,j%2?c:0xffada0,0,0,0,.294*sin(t*4+j))
    }
   }
   if(key==='ink'){
    for(let s of [-1,1])bit(.292*s,.284,-.027,.289,.267,.173,c,0,0,0,-.65*s);
    bit(0,-.074,.36,.119,.25,.043,0xeb6545,0,0,0,-.29);bit(0,.074,.354,.131,.099,.057,0xffd257);
    for(let j=0;j<2;j++)bit(j?.41:-.354,.394,.069,.109,.147,.139,ink)
   }else for(let j=-2;j<=2;j++)ball(j*.083,.32,.284,.043,.042,.068,paper,7);
   eyes(.126,.181,.328,.181)
  }else if(key==='wood'){
   bit(0,.021,0,.287,.409,.201,c,51);bit(0,.394,0,.317,.29,.286,0xe3ad6e,51);
   bit(0,.291,.151,.128,.017,.02,ink);
   bit(0,.51,0,.352,.081,.306,red);bit(.223,.515,0,.177,.075,.122,red,0,0,0,.387);
   for(let s of [-1,1]){
    ball(.209*s,.146,0,.119,.118,.119,brass,5);
    bit(.313*s,.113,.034,.127,.291,.127,c,51,0,0,-s*(.66+.24*flex));
    bit(.374*s,.082,.098,.126,.275,.126,0xe6af74,51,0,0,s*(.393+.31*flex));
    bit(.152*s,-.298,0,.164,.346,.164,0xd59559,51,0,0,s*.357);
    bit(.221*s,-.474,.055,.181,.096,.261,c,51)
   }
   eyes(.08,.39,.134,.081)
  }else if(key==='sub'){
   ball(0,0,0,1.15,.491,.489,c);bit(.17,.254,0,.098,.251,.11,c);bit(.11,.38,0,.236,.092,.118,c);
   for(let j=0;j<3;j++)ball(-.219+j*.212,.01,.223,.164,.164,.054,j%2?0x87e2ef:paper);
   bit(.572,0,0,.056,.367,.07,gold,0,0,t*6);eyes(.081,.039,.21,.071)
  }else if(key==='ribbon'){
   for(let i=0;i<15;i++){
    const u=i*.079-.57;
    ball(u,.126*sin(i*.49+t*6),.033*i,.204,.203-.006*i,.168,i%3===2?gold:c);
   }
   ball(-.617,.126*sin(t*6),0,.263,.26,.223,c);ball(-.652,.126*sin(t*6)+.048,.105,.081,.081,.066,ink)
  }else{
   const bread=key==='bread',bao=key==='bao';
   if(bread){
    bit(0,0,0,.667,.672,.346,0xb76929);bit(0,0,.057,.601,.605,.289,0xffdda1);
    for(let s of [-1,1])ball(.148*s,.308,0,.449,.311,.369,c);
    bit(.033,.288,.209,.162,.106,.063,0xffc442,0,0,0,.19)
   }else if(bao){
    ball(0,0,0,.83,.696,.764,c);
    for(let i=0;i<9;i++)ball(.141*cos(i*.698),.28,.141*sin(i*.698),.178,.213,.15,c)
   }else{
    ball(0,0,0,.853,.528,.487,c);ball(-.075,-.097,.028,.633,.331,.477,paper);
    ball(-.12,.063,.031,.328,.383,.474,c);
    for(let s of [-1,1])ball(.481,s*.123,.036,.395,.227,.097,key==='gold'?0xff5628:0x5db8dc,0,.21*flex,0,s*.682);
    ball(.034,.236,0,.296,.194,.081,c,0,0,0,-.389);
    for(let j=0;j<4;j++)ball(-.023+j*.064,.097-j*.014,.23,.03,.04,.019,paper,7)
   }
   for(let s of [-1,1])ball(s*.343,-.063,0,.271,.121,.093,gold,0,s*flex*.479,0,.51*s*flex);
   const Z=bread?.216:bao?.367:.219;
   eyes(.119,.033,Z,.134);bit(0,-.059,Z+.009,.083,.023,.029,red)
  }
 }
 function eye(s){
  const p=player,t=s.target,h=p.y+1.767;
  const reel=s.phase==='landed'?1:s.phase==='reeling'?clamp(s.time/.937):0;
  const q=mix(Math.atan((t.y-h)/t.d)*.533,-.068,reel)-.004*sin(3*s.clock);
  camera.position.set(p.x,h+.013*sin(s.clock*2.61),p.z);
  camera.rotation.set(q,-p.a,.002*sin(s.clock*1.3),'YXZ');
  camera.fov=(W<H?65:51)-reel*3.21;camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 function draw(s,[,,,color,key]){
  const p=s.target,t=s.clock,h=player.y+1.767,X=p.X,Z=p.Z;
  const at=(x,y,z)=>V(player.x+X*z-Z*x,h+y,player.z+Z*z+X*x);
  const win=s.phase==='reeling'||s.phase==='landed',u=win?s.phase==='landed'?1:clamp(s.time/.957):0;
  const v=1-(1-u)**3,bouncing=s.phase==='bite'?.20*sin(t*11)+.095*sin(t*22):0;
  const a=s.phase==='casting'?clamp(s.time/.652):1;
  const tipY=mix(1.122,-.339,a)+bouncing+v*.478+.118*sin(t*2.31);
  const base=at(.242+v*.095,-.347,.5),elbow=at(.467+v*.736,tipY*.68+.023,1.686),tip=at(.285+v*1.197,tipY+v*.446,2.917-v*.571);
  const pos=r=>base.clone().lerp(elbow,r).lerp(elbow.clone().lerp(tip,r),r);
  for(let i=0;i<16;i++){
   const k=i/16;
   beam(pos(k),pos(k+.0625),.034-.026*k,i<3?0x96522b:i%4===0?gold:ink,4);
   if(i%4===3)ballAt(pos(k),.024,paper)
  }
  // Blocky fingers curl around the cork grip behind the reel.
  const hand=pos(.064);
  frame(hand.x,hand.y,hand.z,-player.a,1,.24-.44*v,.13);
  bit(.057,-.056,.059,.128,.118,.215,0x1b3744,4);
  bit(.028,-.011,.012,.089,.112,.119,0xcd804d);
  bit(.035,-.033,.061,.122,.115,.042,0xd38432,4);
  for(let i=0;i<4;i++)bit(-.014,-.032+i*.018,-.006,.061,.016,.081,0xf5ae75,0,.05,.09);
  bit(-.006,.028,.025,.073,.035,.042,0xffbc84,0,0,.41,.25);
  const reel=pos(.13),left=reel.clone().add(V(.072*Z,0,-.072*X));
  beam(reel,left,.077,brass,5,wheel);ballAt(left,.053,ink);
  const float=V(p.x,p.y+.088+bouncing*.27,p.z);
  if(a<1){float.lerp(tip,1-a);float.y+=sin(PI*a)*1.774}
  else if(u<.18){
   ring(p.x,p.y+.057,p.z,.488+.173*sin(t*4),paper);
   ring(p.x,p.y+.083,p.z,.879+.222*sin(t*4+.978),0x74eed8,22);
   if(s.phase==='bite')for(let i=0;i<9;i++){
    const r=(i*.728+t*1.83)%1,q=i*2.4;
    ballAt(V(p.x+cos(q)*r,p.y+.098+r*(1-r)*1.542,p.z+sin(q)*r),.06*(1-r)+.026,paper)
   }
  }
  if(!win){
   ballAt(float,.201,red);
   const end=float.clone().add(V(0,.357,.003));beam(float,end,.058,paper,7);
   ballAt(end,.107,0xff642e,7);beam(tip,end,.009,0xfff6c9,7)
  }else{
   const narrow=W<H*1.15,side=narrow?0:.657;
   const k=clamp(W/H*.86,.48,1)*(key==='table'?.894:1),dest=at(side,narrow?-.463:-.199,2.96),body=float.clone().lerp(dest,v);
   body.y+=sin(u*PI)*(1.465+.139*(h-p.y))+.037*v*sin(t*3.44);
   const top=body.clone();top.y+=key==='table'?.712*k:.24*k;
   beam(tip,top,.006,0xfff9dc,7);
   const yaw=-player.a+.413+(1-v)*5.31+.107*sin(t*1.51);
   if(key==='table'){
    const Y=body.y-.445*k;
    table(body.x,Y,body.z,yaw,k,false,false,.557+.042*sin(t*3.899),.053*cos(t*3.34));
    for(let i of [-1,1]){
     const b=body.clone();b.x+=cos(yaw)*.523*k*i;b.z-=sin(yaw)*.523*k*i;b.y+=.277*k;
     beam(b,top,.007,0xffedb8,7)
    }
   }else creature(key,color,body.x,body.y,body.z,-player.a+.314*sin(t*2.39)+(1-v)*6,k*1.261,t);
   if(u<.97){
    for(let j=0;j<34;j++){
     const q=j*2.41,r=.35+u*(.82+j%4*.212);
     ballAt(V(p.x+sin(q)*r,p.y+u*(1-u)*(5+j%7),p.z+cos(q)*r),.143*(1-u)+.024,0xcdfffe,7)
    }
    ring(p.x,p.y+.086,p.z,.641+u*2.515,aqua)
   }
   for(let j=0;j<17;j++){
    const q=j*2.42+t*.273,r=.58+.079*(j%5),Y=.17+sin(q)*r,scale=.023*(.66+.34*sin(q+t*6.93))*k;
    const pt=at(side+cos(q)*r*k,Y*k-.396,2.91);
    if(v>.81)for(let i=0;i<2;i++)dyn.add(trs(m1,pt.x,pt.y,pt.z,scale*(i?2:.41),scale*(i?.41:3),scale*.3,-player.a,0,q),j%3?gold:paper,7)
   }
  }
  function ballAt(a,r,c,t=0){frag.add(trs(m1,a.x,a.y,a.z,r,r,r),c,t)}
 }
 return {table,ring,draw,eye,beam}
})();
