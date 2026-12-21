// The 8 invaders share hit feedback, but have their own silhouettes and motion.
const fauna={
 web:['斑点蛛',29,2.5,1.15,.78,1.78,6,6,0x33215b,0x8246c0,0xff66cb],
 pup:['棘背兽',46,3.78,1.53,.81,2.12,8,8,0x19363c,0x18af8e,0xc8ff67],
 moth:['电翅蜂',41,3.23,1.13,.88,14,7,10,0x282540,0xf2a72e,0x8ffbff],
 glob:['泡沫妖',73,2.64,1.81,1.12,2.43,11,11,0x20465c,0x33d5c3,0xfffd9f],
 ram:['铸角犀',155,2.32,2.75,1.43,12,16,17,0x4e243a,0xd95737,0xffc647],
 shell:['熔岩钳卫',315,1.75,4.81,2.11,5.6,19,27,0x2f253f,0x913661,0xff9250],
 seer:['浮灯水母',112,2.04,3,1.39,21,12,16,0x282251,0x7154de,0x51eeff],
 king:['渊冠 · 沉钟',13600,2.15,17.8,6.2,23,24,250,0x122039,0x146086,0x54ffff]
};
const hides=new Batch(boulder,2850,true),ridges=new Batch(orb,3500,true);
const beastBase=M(),vfxMatrix=M();
const actorsFX=[],rays=[],cargo=[],monsters=[],hazards=[],labels=[],podShots=[];
/* @include creatures/giant-animation.js */

/* @include creatures/monster-models.js */
function monsterShadows(blob){
 for(const n of monsters)if(!n.dead){
   let w=n.radius;blob(n.x,groundAt(n.x,n.z),n.z,w*2.77,w*2.26,-n.a)
 }
}
function drawGear(piece,root,inWorld=false,g=guard){
 const info=g.slot===2?nova:g.gear,c=info.color,k=info.k,lv=info.tier+1;
 const dark=0x192335,silver=0xe7eeef,black=0x0d1622;
 const body=M().multiplyMatrices(root,trs(localFrame,-.012,.081,-.104,.753,.753,.753,-.052,-.045+(g.reload>0&&g.slot===0?.65*sin(g.reload/info.reload*PI):0),-.056));
 const b=(x,y,z,w,h,d,col,em=false,a=0,p=0,r=0)=>piece(body,x,y,z,w,h,d,col,em?bright:hard,a,p,r);
 b(0,.026,-.006,.128,.125,.242,dark);
 const len=k==='rail'?.405:k==='pulse'&&lv<3?.246:.352;
 b(0,.104,.053-len*.5,.16,.115,len,silver);b(0,.137,.082,.145,.072,.107,black);
 b(0,.141,.142,.086,.032,.019,c,true);
 for(let f of [-1,1]){
   b(f*.083,.057,-.069,.037,.077,.215,c,false);
   for(let j=0;j<3;j++)b(f*.1,.056,.006-j*.039,.011,.055,.017,dark);
   b(f*.069,.178,-.033,.018,.045,.14,dark)
 }
 if(k==='bolt'){
  for(let f of [-1,1]){
    b(.193*f,.122,-.232,.319,.057,.078,dark,false,-f*.46);
    b(.178*f,.152,-.21,.305,.027,.03,c,true,-f*.46);
    b(.17*f,.112,-.013,.411,.01,.012,c,true,f*.617)
  }
  b(0,.19,-.212,.031,.032,.413,c,true)
 }else if(k==='nova'){
   const a=sim*1.6+g.novaTime*1.9;
   for(let q=0;q<8;q++){
      const v=a+TAU*q/8,dx=cos(v),dy=sin(v),h=.113+g.flash*.31;
      b(dx*h,.12+dy*h,-.277,.078,.066,.34,q%2?silver:dark,false,0,0,v);
      b(dx*h,.12+dy*h,-.174,.082,.07,.036,hasNova(g)?0x6ffcf4:c,true,0,0,v);
      b(dx*(h-.02),.12+dy*(h-.02),-.42,.092,.078,.064,black,false,0,0,v)
   }
   b(0,.114,-.398,.132,.129,.19,0xffd974,true,0,0,a);
   for(let j=0;j<5;j++)b(-.067+.033*j,.188,.075,.023,.013,.052,hasNova(g)||g.trial>j*nova.cap/5?c:0x3a4a52,true)
 }else if(k==='shell'){
   for(let j=0;j<9;j++){
    const a=j*TAU/9;
    b(.118*sin(a),.112+.118*cos(a),-.139,.071,.063,.31,j%2?silver:dark,false,0,0,-a);
    b(.111*sin(a),.112+.111*cos(a),-.077,.077,.067,.04,c,true,0,0,-a)
   }
 }else if(k==='rapid'){
    b(0,.09,-.324,.151,.127,.138,silver);
    for(let s of [-1,1])b(s*.091,.08,-.251,.027,.084,.274,c,true,.035);
    b(.019,-.036,-.136,.114,.154,.12,dark,false,0,.23);
 }else if(k==='glaze'||k==='arc'||k==='rift'||k==='orbit'){
    for(let i=0;i<6;i++){
      const t=TAU*i/6+(k==='orbit'||k==='rift'?sim*1.4:.145),r=k==='rift'?.137:k==='arc'?.108:.089;
      for(let j=0;j<3;j++){
         const d=r+j*(k==='rift'?.011:.012),ang=t+j*.189;
         b(cos(ang)*d,.106+sin(ang)*d,-.135-j*.103,.044,.066,.101,j===1||k==='glaze'?c:i%2?silver:dark,j===1,0,0,ang)
      }
    }
    if(k==='glaze')for(let j=-2;j<=2;j++)b(.045*j,.166+cos(j*.73)*.057,-.318,.028,.049,.249-.026*abs(j),0xbffeff,true,.142*j,.126);
    if(k==='arc')for(let j=0;j<4;j++)b(.024,.22,-.12-j*.055,.123,.05,.027,j%2?0xcffbff:c,true,0,.22);
    if(k==='rift'||k==='orbit'){
      b(0,.117,-.28,.126,.126,.126,k==='rift'?black:c,k==='orbit',sim,sim);
      for(let q=0;q<2;q++)piece(body,0,.105,-.231,.398,.39,.391,c,ringHand,q*HPI,sim,q+.04)
    }
 }else if(k==='rail'){
    for(let f of [-1,1])b(.07*f,.143,-.288,.043,.056,.373,c,true);
    b(0,.151,-.21,.066,.052,.586,0xdfffff,true);
    b(0,.212,-.057,.094,.097,.111,black);
    b(0,.212,.014,.061,.052,.032,c,true)
 }else if(k==='fan'){
    for(let f of [-1,1])b(f*.062,.153,-.125,.113,.088,.383,black);
    for(let f of [-1,1])b(f*.062,.198,-.129,.073,.014,.223,c,true)
 }else if(k==='storm'){
    b(0,.104,-.333,.127,.126,.285,dark);b(0,.17,-.238,.061,.018,.433,c,true);
    b(0,.17,-.017,.098,.098,.107,black);b(0,.197,.039,.058,.027,.014,c,true)
 }
 if(info.crowns>0){
   for(let j=0;j<info.crowns;j++)b(-.073+j*.036,.158,.139,.021,.012,.027,j%2?0xffed99:c,true);
   if(info.crowns>=3){
     const N=info.crowns>=5?8:5;
     for(let j=0;j<N;j++){
        let theta=sim*(k==='bolt'?1.23:2.08)+TAU*j/N;
        const R=.145+.011*sin(sim*4+j)+g.flash*.113;
        b(R*cos(theta),.104+R*sin(theta),-.318,.019,.044,.105,c,true,0,0,theta)
     }
   }
 }
 if(g.flash>0)b(0,.125,-len-.111,.139,.122,.202,0xffffbf,true,0,0,sim*21);
 if(inWorld)return;
 glowHand.position.set(0,.16,-.05).applyMatrix4(body);glowHand.intensity=.018+g.flash*2;glowHand.color.setHex(c)
}

