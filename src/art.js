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
function beast(n){
 if(n.dead)return;
 const {kind:k,x,y,z}=n,def=fauna[k],king=k==='king',s=n.size||1;
 const anim=n.walk,warning=n.wind>0?n.wind/n.windTotal:0,breathe=sin(sim*2.36+n.id);
 const flip=n.hurt>.06,second=king&&n.phase>1;
 const base=flip?0xffc7aa:def[8],plate=flip?0xffecd5:second?0xbc3f49:def[9],light=warning||second?0xff6e36:def[10],horn=king?0xffaf36:0xffd7a3,eye=0x130f24;
 const spawn=clamp(1-(n.spawn||0)*1.96,.025,1),h=def[3]*s*spawn;
 const B=trs(beastBase,x,y,z,h,h,h,n.a,warning*.082-(n.hurt||0)*.78,0);
 const tile=(x,y,z,w,a,d,c,r=0,p=0,t=0,mesh=dyn,em=0)=>model(B,x,y,z,w,a,d,c,em?7:0,r,p,t,mesh);
 const rock=(x,y,z,w,a,d,c,rot=0,em=0)=>tile(x,y,z,w,a,d,c,0,0,rot,hides,em);
 const thorn=(x,y,z,w,a,d,c,r=0,p=0,t=0,em=0)=>tile(x,y,z,w,a,d,c,r,p,t,ridges,em);
 const glow=(x,y,z,w,a,d,c,t=0)=>tile(x,y,z,w,a,d,c,0,0,t,dyn,1);
 function jointBar(x,y,z,a,b,c,width,depth,tint,fire=0){
   const dx=a-x,dy=b-y,dz=c-z;
   tile((a+x)/2,(b+y)/2,(c+z)/2,width,hypot(dx,dy,dz)+width*.35,depth,tint,atan2(dx,dz),atan2(hypot(dx,dz),dy),0,dyn,fire)
 }
 const hop=abs(sin(anim)),bob=(king?.008:.025)*breathe;
 if(n.captain&&!king){
   const y=(k==='web'?.74:k==='moth'?.49:k==='pup'?.955:k==='glob'?.947:k==='ram'?1.12:k==='seer'?.87:.96)+bob;
   for(let j=0;j<6;j++){
      const a=j*TAU/6+sim*.21,X=.246*sin(a),Z=.246*cos(a);
      glow(X,y+.071,Z,.087,.15+.061*(j%2),.087,0xffba29);
      thorn(X,y+.174+.03*(j%2),Z,.105,.109,.1,0xfff4ad,a,1)
   }
   tile(0,y-.009,0,.53,.082,.53,0xf4a731,0,0,0,wheel,1)
 }
 if(k==='web'){
   let q=bob+.042*hop;
   rock(0,.57+q,-.22,1.05,.75,1.12,base);
   rock(0,.72+q,-.28,.96,.56,.94,plate);
   rock(0,.46+q,.317,.86,.61,.71,base);
   for(let a of [-1,1]){
     for(let i=0;i<4;i++){
      let t=anim+i*PI+a*HPI,f=(i-1.5)*.358,v=.57+.19*cos(f*4)+.08*sin(t),p=.73+q+.119*sin(t)+warning*.24;
      jointBar(a*.28,.49+q,f*.65,v*a,p,f,.146,.116,plate);
      jointBar(v*a,p,f,(v+.23)*a,.025+.254*max(0,sin(t)),f*1.44+.17*cos(t),.094,.105,base);
      rock(v*a,p,f,.157,.16,.164,i%2?plate:light,0,i%2?0:1)
     }
     rock(a*.174,.551+q,.605,.227,.192,.143,light,0,1);
     rock(a*.317,.642+q,.47,.13,.116,.14,light,0,1);
     thorn(a*.168,.267+q,.61,.138,.365,.16,horn,0,-.3,a*.17);
     tile(a*.19,.944+q,-.29,.14,.064,.46,light,.18*a,0,0,dyn,1)
   }
 }else if(k==='pup'||k==='ram'){
   const angry=k==='ram',v=.54+bob+hop*.038;
   rock(0,v,-.18,angry?1.04:.75,angry?.78:.56,1.32,base);
   rock(0,v+.14,.05,.85,.49,1.02,plate);
   rock(0,v+.04,.53,angry?.919:.7,.6,.65,plate);
   tile(0,v-.038,.824,.49,.199,.24,base);
   tile(0,v-.182,.796,.43,.09,.26,eye);
   for(let a of [-1,1]){
     for(let f of [-1,1]){
       const t=sin(anim+a*f*HPI),x=a*(angry?.331:.251),z=f*.439-.09;
       jointBar(x,v,z,x,.146+.088*abs(t),z+.213*t,.19,.213,base);
       tile(x,.106+.157*max(0,t),z+.211*t,.238,.194,.34,plate,0,t*.31)
     }
     glow(a*.21,v+.082,.777,.155,.078,.085,light,a*.38);
     thorn(a*.254,v+.311,.493,.2,.302,.218,base,0,-.282,-a*.4);
     thorn(a*.172,v-.123,.913,.08,.17,.082,horn);
     if(angry){thorn(a*.405,v+.078,.81,.264,.26,.61,horn,-a*.22,-.38);rock(a*.404,v+.122,.242,.48,.54,.46,plate)}
   }
   if(angry)thorn(0,v+.19,.985,.311,.305,.779,light,0,-.55,0,1);
   for(let i=0;i<5;i++)thorn(0,v+.39-i*.04,.25-i*.208,.172,.362,.211,light,0,-.61,0,1);
   jointBar(0,.53,-.67,.176*sin(anim*.66),.818+bob,-1.091,.118,.118,base);
 }else if(k==='moth'){
   const q=sin(sim*42)*.62;
   rock(0,.492,-.25,.74,.77,1.34,base);
   for(let j=0;j<3;j++)rock(0,.5,-.52+j*.31,.66,.734,.25,plate);
   rock(0,.481,.531,.99,.911,.73,plate);
   thorn(0,.517,-.986,.227,.23,.553,horn);
   for(let a of [-1,1]){
     rock(.267*a,.55,.813,.302,.388,.203,eye);
     glow(.26*a,.575,.897,.146,.227,.092,light,a*.23);
     jointBar(.19*a,.861,.504,.344*a,1.169,.817,.046,.046,base);
     for(let j=0;j<2;j++){
       let X=a*(.801-.158*j),Y=.75+sin(q)*.54;
       tile(X,Y,.057-.531*j,1.011-.18*j,.055,.436,light,a*(.26+j*.1),.13,q*a,ridges,1);
       jointBar(a*.19,.611,.165-.497*j,X,Y,.037-.57*j,.048,.062,base)
     }
     for(let i=0;i<3;i++)jointBar(.16*a,.29,.38-.257*i,.41*a,-.015,.51-i*.428,.053,.072,base)
   }
 }else if(k==='glob'){
   const v=.47+.051*sin(sim*5+n.id);
   rock(0,v,0,1.18-v*.28,v*1.96,1.14,plate);
   rock(0,v+.07,.31,.806,.484,.71,base);
   for(let a of [-1,1]){
    glow(.168*a,v+.107,.645,.127,.145,.071,light,a*.26);
    for(let i=0;i<3;i++)rock(a*(.41+.07*cos(anim+i)),.143,.4-i*.391,.45,.31,.46,plate);
    thorn(.312*a,v*1.937,0,.253,.364,.31,light,0,0,-a*.41,1)
   }
   glow(0,v-.043,.67,.121,.036,.05,light)
 }else if(k==='seer'){
   const q=.751+bob;
   rock(0,q,0,1.13,.643,1.16,plate);rock(0,q-.106,0,1.22,.184,1.21,light,0,1);
   rock(0,q-.211,0,.746,.41,.714,base);
   for(let i=0;i<9;i++){
     const a=i*TAU/9,x=sin(a)*.371,z=cos(a)*.371,u=x+.146*sin(sim*3+a),v=z+.119*cos(sim*2+a);
     jointBar(x,q-.146,z,u,.239+bob,v,.068,.052,plate);
     jointBar(u,.223+bob,v,u+.106*sin(sim*4+a),.04+bob*1.66,z*.65,.052,.046,light,1)
   }
   rock(0,q-.023,.48,.47,.46,.267,base);rock(0,q-.012,.601,.252,.29,.136,light,0,1);
   rock(0,q-.012,.665,.082,.183,.041,eye)
 }else{
   const q=.486+bob+.012*hop;
   rock(0,q,-.027,.88,.467,.77,base);
   rock(0,q+.124,-.028,.836,.445,.728,plate);
   for(let j=0;j<4;j++)tile(0,q-.181+j*.067,.241+j*.033,.433+.047*j,.049,.132,base,0,.15);
   for(const a of [-1,1]){
    for(let i=0;i<4;i++){
      const t=anim+i*PI+a*HPI,z=(i-1.6)*.187,w=(.56+.092*sin(i)+.061*cos(t))*a,p=q+.025+.065*sin(t);
      jointBar(.33*a,q-.081,z*.62,w,p,z,.108,.122,base);
      jointBar(w,p,z,w*1.215,.048+.1*max(0,sin(t)),z*1.334+.085*cos(t),.104,.082,plate);
      rock(w,p,z,.184,.16,.166,i%2?base:plate);
      thorn(w*1.198,.103+.084*max(0,sin(t)),z*1.34+.085*cos(t),.134,.27,.146,horn,0,-.21,-a*.16);
      glow(w,p+.052,z+.068,.101,.031,.047,light);
    }
    const arm=.724+.054*cos(sim*1.6+a),y=q+.069+.31*warning+.04*sin(sim*2.61+a);
    jointBar(.33*a,q,.21,.58*a,q-.08,.342,.157,.19,plate);
    jointBar(.58*a,q-.08,.342,arm*a,y,.581,.131,.142,base);
    rock(arm*a,y,.612,.429,.391,.342,plate);
    for(let b of [-1,1]){
       let open=b*(.105+.044*warning+.032*cos(sim*2.7+a));
       thorn((arm-.055)*a,y+open,.738,.29,.145,.35,b>0?plate:base,-a*.36,b*.19);
       thorn((arm-.12)*a,y+open*.77,.867,.123,.125,.25,horn,-a*.62,b*.53);
    }
    for(let i=0;i<3;i++){
      const u=.314-i*.076;
      thorn(u*a,q+.253+i*.039,-.056,.183,.36,.172,i===2?horn:plate,0,-.279,-a*.572);
      rock(u*a,q+.095+i*.031,.073,.28,.31,.335,plate,-a*.25);
    }
    tile(.187*a,q+.071,.322,.224,.131,.135,eye,0,0,a*.31);
    glow(.187*a,q+.065,.391,.162,.043,.044,light,a*.31);
    thorn(.147*a,q-.067,.386,.107,.245,.115,horn,0,-.451,-a*.15);
   }
   rock(0,q-.011,.39,.223,.243,.152,base);
   thorn(0,q-.019,.473,.165,.191,.081,light,0,0,0,1);
   if(king){
    for(let i=-2;i<=2;i++){
     const a=i*.106,s=.438-abs(i)*.071;
     thorn(a*1.32,q+.25,-.149,.16,s+.073,.182,base,0,-.22,-a*1.9);
     thorn(a*1.53,q+.291,-.117,.106,s,.161,horn,0,-.22,-a*1.9);
     thorn(a*1.8,q+.294+s*.45,-.121,.037,.089,.047,light,0,0,0,1)
    }
    for(let i=0;i<8;i++){
      let a=i*TAU/8+sim*.54;
      glow(sin(a)*.135,q-.013+cos(a)*.14,.451,.037,.044,.021,horn,-a)
    }
   }
 }
}
function monsterShadows(blob){
 for(const n of monsters)if(!n.dead){
   let w=n.radius;blob(n.x,groundAt(n.x,n.z),n.z,w*2.77,w*2.26,-n.a)
 }
}
function drawGear(piece,root,inWorld=false){
 const g=guard,info=g.slot===2?nova:g.gear,c=info.color,k=info.k,lv=info.tier+1;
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

