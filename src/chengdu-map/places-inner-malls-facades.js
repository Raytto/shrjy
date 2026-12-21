// Common lobbies and tenant stairs sit behind each original elevation.
// The architectural references are used only to select volumes, colours
// and rhythms. Shop panels are geometric, without imported brand artwork.
function elevation(x,z,w,d,a,n,H,side,label,type,wall,accent,tint,portal,wing){
 const step=H/n,beam=0x384651,linen=0xece5d7,warm=0xffd083;
 const front=storefront(x,z,w,d,a,side);
 for(let k=0;k<4;k++){
   const {at,a:A,along}=storefront(x,z,w,d,a,k);
   const transom=type==='gold'||type==='capita'||type==='mix'||type==='roof'?step*2.52:step*1.9;
   schools.trim(...at(0,0),along,step,H-step,tint,office,A);
   // Upper thermal panels and a continuous soffit. Keep an illuminated
   // vertical cleft above each door so entries remain legible from afar.
   const slot=min(15.17,along*.32),rise=type==='sm'||type==='ito'?step*1.3:transom;
   for(const q of [-1,1]){
     const u=(along+slot)*.25*q,l=(along-slot)*.5;
     box(...at(u,.119),l,.364,rise,H-.275,wall,0,A);
     box(...at(u,.328),l,.131,rise,rise+.097,warm,light,A);
     if(type==='woven'||type==='frame'||type==='north'){
       const stop=min(50,ceil(l/2.21));
       const frame=type==='frame';
       for(let j=0;j<stop;j++){
         if(frame){
           schools.trim(...at(u,.338),l,rise+(H-rise-.51)*j/stop,.218,0xb5b6af,0,A)
         }else{
           const t=u+((j+.5)/stop-.5)*l;
           box(...at(t,.388),.194,.31,rise,H-.27,j%3?0x7b8791:0xb5b5b3,0,A)
         }
       }
     }else{
       fine(()=>{
         const count=max(2,ceil(l/4.6));
         for(let i=1;i<count;i++)schools.trim(...at(u+l*(i/count-.5),.311),.064,rise,H-rise-.28,0x95897b,0,A);
         for(let i=1;i<5;i++)schools.trim(...at(u,.32),l,rise+(H-rise)*i/5,.058,0x918674,0,A)
       })
     }
   }
   box(...at(0,0),along+.86,1.04,H-.337,H+.155,beam,0,A);
   schools.trim(...at(0,.531),along+.571,H-.144,.139,0xffd187,light,A);
   for(let i=1;i<=2;i++){
     const y=i*step;
     if(y>rise+.25)break;
     box(...at(0,.154),along+.574,.814,y-.154,y+.432,wall,0,A)
   }
   if(k===side)continue;
   // Small opposite exits have a continuous canopy; no wall, poster
   // or decorative beam descends into an open doorway.
   box(...at(0,.929),portal+2.7,2.34,4.15,4.416,accent,0,A);
   box(...at(0,2.15),portal+2.68,.1,4.167,4.248,0xffedbe,whiteLight,A)
 }
 const {at,a:A,along}=front;
 const p=(u,y,v)=>{const [X,Z]=at(u,v);return [X,y,Z]};
 const plate=(u,v,l,t,b,h,c,m=0)=>box(...at(u,v),l,t,b,h,c,m,A);
 const thin=(u,v,l,b,h,c,m=0)=>schools.trim(...at(u,v),l,b,h,c,m,A);
 const R=min(20.75,along*.285),brand=min(19.2,along*.465),H0=4.286;
 const canopyColor=type==='ito'||type==='sm'?linen:accent;
 // Bowed glass frontage above the primary opening; ground-level
 // openings, deep pillars and aluminium canopy remain independently solid.
 function arc(y,dy,len,rise,col,mat){
   const point=(i,Y)=>p(len*(i/8-1),Y,.44+rise*(1-((i-8)/8)**2));
   for(let j=0;j<16;j++){
     const a=point(j,y),b=point(j+1,y),c=point(j+1,y+dy),d=point(j,y+dy);
     quad(a,b,c,d,col,mat);
     if(mat===mirrorGlass)rod(a,d,.059,beam);
     quad(c,d,p(len*(j/8-1),y+dy,.207),p(len*((j+1)/8-1),y+dy,.207),col);
     if(mat!==mirrorGlass){
       const lo=point(j,y),hi=point(j+1,y);
       quad(lo,hi,p(len*((j+1)/8-1),y,.189),p(len*(j/8-1),y,.189),col)
     }
   }
 }
 if(['capita','mix','sm'].includes(type)){
   arc(H0,.35,R+1.464,3.58,canopyColor,bronze);
   arc(H0+.36,5.1,R,2.08,0x6c8c94,mirrorGlass);
   const top=type==='sm'?H-.112:H*.676;
   arc(9.76,top-9.76,R+.564,2.82,wall,0);
   arc(9.347,.361,R+.621,3.19,type==='capita'?0x679683:warm,bronze);
   arc(top,.371,R+.58,3.127,linen,0);
   if(type==='mix'){
     for(let j=0;j<3;j++){
       const b=top+.41+j*3.114;
       arc(b,2.87,R-j*1.734,2.41,0x554f49,mirrorGlass);
       arc(b+2.86,.249,R-j*1.734,2.57,0xecc777,light)
     }
   }
   hit(...at(0,1.347),R*1.67,2.693,H0,top,A);
   const Y=type==='sm'?H*.661:12.726;
   sign(label,...p(0,Y,3.404),brand,3.11,type==='mix'?0xffecca:accent,A);
   for(const q of [-1,1]){
     const X=(R+.854)*q;
     plate(X,.738,.327,1.487,.05,H0,beam);
     hit(...at(X,.738),.331,1.487,.06,H0,A)
   }
 }else{
   plate(0,1.351,brand+3.131,3.297,H0,H0+.303,canopyColor,bronze);
   plate(0,2.999,brand+3.19,.077,H0,H0+.127,warm,whiteLight);
   if(type==='roof'){
     plate(0,1.079,brand+5.761,2.707,9.777,10.319,0xdebb8e,bronze);
     plate(0,2.431,brand+5.751,.08,9.779,9.962,warm,light)
   }
   if(type==='woven'){
     const span=along*.479;
     const u=[[-span,7],[-span,H*.653],[.08*span,H-.458],[span,H*.671],[.071*span,9.12]];
     for(let i=1;i<4;i++)quad(p(u[0][0],u[0][1],.783),p(u[i][0],u[i][1],.783),p(u[i+1][0],u[i+1][1],.783),null,accent);
     fine(()=>{
       for(let i=-8;i<=8;i++){
         const t=i/8,z=H*.632+1.727*sin(t*2.567),x=t*span*.745;
         for(const q of [-1,1]){
           rod(p(x,z+.731,.822),p(x+q*.842,z,.822),.054,0xe8b5a3);
           rod(p(x,z-.731,.822),p(x+q*.842,z,.822),.054,0xe8b5a3)
         }
       }
     })
   }
   if(type==='frame'){
     for(const q of [-1,1])plate((R*.722)*q,.667,5.323,.632,4.04,H-.328,0xc26326);
     plate(0,.667,R*1.446,1.073,H-2.882,H-.336,0xe17b33);
     for(let i=2;i<n;i++)plate(0,.691,R*1.21,.541,i*step,i*step+.588,0x433d3c)
   }
   if(type==='sun'){
     for(const q of [-1,1]){
       const u=q*min(along*.325,28.945),Y=H*.619;
       for(let j=0;j<26;j++){
         const a=twice*j/26,r=j%3===0?7.529:5.618;
         rod(p(u+cos(a)*2.1,Y+sin(a)*2.1,.499),p(u+cos(a)*r,Y+sin(a)*r,.499),.108,warm,light)
       }
     }
   }
   if(type==='pink'){
     const w=along*.249;
     for(const q of [-1,1]){
       const u=q*w;
       // Glazed roof clerestory, end returns and the far face of the
       // folded lightbox. Close the gap beneath its rising centre.
       quad(p(0,H-.13,.217),p(u,H-.13,.217),p(u,H+2.47,.217),p(0,H+2.47,.217),0x485265,mirrorGlass);
       quad(p(u,H-.09,.331),p(u,H-.09,-8.31),p(u,H+4.23,-8.31),p(u,H+4.23,.331),0x774656);
       quad(p(0,H-.09,-8.31),p(u,H-.09,-8.31),p(u,H+4.23,-8.31),p(0,H+6.5,-8.31),0x885666);
       for(let j=0;j<7;j++)thin(u*(j+.5)/7,.23,.13,H-.11,2.491,beam);
       quad(p(0,H+6.5,.931),p(0,H+2.33,.931),p(u,H-.51,.331),p(u,H+4.23,.331),0xeb76a1,ribbon);
       quad(p(0,H+6.5,.931),p(u,H+4.23,.331),p(u,H+4.23,-8.31),p(0,H+6.5,-8.31),0xc78fa1)
     }
     hit(...at(0,-3.51),w*1.966,8.543,H,H+4.372,A)
   }
   if(type==='ito'){
     const [X,Z]=at(-along*.391,-3.514);
     drum(X,Z,0,H+3.227,5.915,5.915,0xa4abb3,0,14);
     diskHit(X,Z,5.92,0,H+3.227);
     for(let j=0;j<n;j++)drum(X,Z,j*step+2,j*step+3.13,5.994,5.994,0x46535c,mirrorGlass,14,1,false);
     box(X,Z,9.349,9.349,H+3.227,H+11.664,0xd8d4c5,0,A);
     thin(-along*.391,1.199,7.64,H+4.06,6.78,accent)
   }
   const base=type==='ito'?linen:type==='pink'?0x673646:accent;
   plate(0,1.024,brand+1.883,.467,5.483,9.612,base);
   const [tx,tz]=at(0,1.273);
   sign(label,tx,7.558,tz,brand,3.112,type==='ito'?accent:0xfff5d2,A)
 }
 // Original colour-block poster panels frame the entrances. No remote
 // photographs or imported signs are required by the renderer.
 if(along>68)for(const q of [-1,1]){
   const u=q*along*.354,Y=H*.638;
   if(type==='sun'||type==='ito'&&q===-1||type==='woven')continue;
   const w=min(17.12,along*.152);
   plate(u,.624,w+.919,.419,Y-4.326,Y+5.286,beam);
   const dawn=q===1;
   thin(u,.873,w,Y-3.977,8.94,dawn?0xa95c47:0x396574);
   const sun=p(u+w*q*.218,Y+1.58,.902);
   const point=i=>p(u+w*q*.218+cos(i*twice/12)*2.065,Y+1.58+sin(i*twice/12)*2.065,.902);
   for(let j=0;j<12;j++)quad(sun,point(j),point(j+1),null,dawn?0xffcd87:0xe3ebd5,light);
   // A pair of original paper-cut Sichuan ridgelines behind the glazing.
   for(let j=0;j<2;j++){
     const h=i=>Y+(j?-1.674:.61)+1.11*sin(i*1.82+q+1.47*j)+.75*cos(i*.744+wing*1.617);
     const pt=(i,y)=>p(u+w*(i/8-.5),y,.937+j*.027);
     for(let i=0;i<8;i++)quad(pt(i,Y-3.973),pt(i,h(i)),pt(i+1,h(i+1)),pt(i+1,Y-3.973),
       j?(dawn?0x613d47:0x20494a):(dawn?0xe59462:0x64a8a7))
   }
   thin(u,.997,w*.473,Y-3.68,.19,0xffc87a,light)
 }
 if(wing)return;
 function tower(u,v,L,D,roof,tone,lit=false){
   const [X,Z]=at(u,-v);
   block(X,Z,L,D,H,roof,tone,office,A);
   box(X,Z,L+.87,D+.86,roof-.85,roof+.144,0xb7bfbe,0,A);
   for(const q of [-1,1])for(let i=-3;i<=3;i++){
     const off=u+i*L*.133;
     plate(off,-v+q*(D*.5+.1),.517,.539,H,roof,lit?0x7493cb:0xaaa9a3,lit?ribbon:0)
   }
 }
 if(type==='north'){
   for(const q of [-1,1])tower(36*q,23,29.7,28.32,q>0?103.65:117.2,0x49596f,true)
 }else if(type==='frame')tower(0,51,82.1,27.2,88.53,0x827971);
 else if(type==='gold')tower(0,48,58.15,21.16,79.294,0x705f5c);
 else if(type==='mix')tower(-40,59,31.3,33.3,98.751,0x4b667f)
}
