function beast(n){
 if(n.dead)return;
 if(n.giant)return GiantArt.draw(n);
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
