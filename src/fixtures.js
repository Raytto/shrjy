// ─── fixtures.js ───
function tree(x,z,r=1){
 const o=anchor(null,'tree',x,2.6*r,z,.66,5.2*r,.65,0x5e422d);
 form(o,x,1.96*r,z,.39*r,3.94*r,.39*r,0x5b4230,51,0,0,.06,1,3,.86,pillars);
 for(let i=0;i<6;i++){
  const a=i*TAU/6;
  form(o,x+.51*r*sin(a),3.58*r,z+.51*r*cos(a),.165,2.5*r,.15,0x644932,51,a,.61,0,1,1,.83,pillars);
 }
 for(let i=0;i<38;i++){
  const a=rnd()*TAU,k=(rnd()**.42)*2.03*r,h=rr(-.65,1.48)*r,R=rr(.84,1.91)*r;
  let c=pick(h>r*.61?[0x85a93e,0x87b445,0x618d2c,0x8fae45]:[0x407931,0x648c28,0x4e7826,0x367342,0x30602c]);
  form(o,x+sin(a)*k,5.25*r+h-.27*k,z+cos(a)*k,R*1.22,R,R,c,52,a,a*.31,0,2,1,clamp(.94+h*.17,.68,1.16),greens)
 }
 form(o,x,.18,z,1.46,.056,1.46,0x323c35,58);
}
function lamp(x,z,a,signal){
 const y=signal?5.87:6.29;
 const o=anchor(null,'pole',x,y/2,z,.34,y,.34,0x23313a);
 for(const [h,w,u] of [[y,.14,y*.5],[1.06,.29,.56],[.42,.47,.32],[.11,.39,1.11]])form(o,x,u,z,w,h,w,0x253038,5,0,0,0,1,1,1,pillars);
 const p=(s,h,w,d,l,c,t=0,rx=0)=>form(o,x+s*sin(a),h,z+s*cos(a),w,d,l,c,t,a,rx);
 if(!signal){
   lamps.push({o,x:x+2.77*sin(a),y:y+.655,z:z+2.77*cos(a)});
   p(.53,y+.37,.11,.11,1.55,0x25333b,4,-.68);p(1.9,y+.86,.115,.125,1.81,0x243542);
   p(2.76,y+.81,.63,.24,1.12,0x26323b);p(2.77,y+.67,.54,.069,.96,0xffe5a3,7);
 }else{
   Junctions.lamp(o,x,z,a,y);
   form(o,x-.46,3.89,z+.088,2.32,.58,.13,0xffffff,30);
   form(o,x+.086,3.29,z-.47,2.25,.5,.13,0xffffff,abs(x)<28&&abs(z)<40?38:z<-282?113:z<-210?107:z<-131?83:z<-63?108:109,HPI);
   p(.22,2.25,.32,.64,.64,0x323c38);
 }
}
function hydrant(x,z){
 const p=anchor(null,'hydrant',x,.61,z,.5,.88,.45,0xc63220);
 for(const [y,w,h] of [[.26,.51,.22],[.65,.37,.84],[.94,.49,.107],[1.08,.31,.17]])form(p,x,y,z,w,h,w,0xda3424,5,0,0,0,1,1,1,pillars);
 form(p,x,.71,z,.74,.23,.24,0xb52215,5,0,0,HPI,1,1,1,pillars)
}
function fixtures(){
 for(let x of [-36,0,36])for(let z of [-36,0,36]){
  if(z!==-36){
   lamp(x-6.53,z-6.66,0,true);lamp(x+6.63,z+6.58,PI,x!==0||z!==0);
   hydrant(x-8.53,z-6.61);hydrant(x+9.38,z+6.63);
  }
  for(let s of [-1,1]){
   if(z!==36)tree(x+s*7.54,z+14.13,rr(.78,1.2));
   if(z!==-36){
    tree(x+14.42*s,z-7.52,rr(.88,1.09));lamp(x+s*6.78,z-20.22,-s*HPI,false);
    if(x!==0||s===1)tree(x+s*7.4,z-14.3,rr(.78,1.04));
    if(z===0||x===0){
     const bin=piece(null,'bin',x+s*11.11,.71,z-7,.59,1.09,.62,0x116150,49);
     form(bin,bin.x,1.29,bin.z,.71,.14,.68,0x373c38);
    }
   }
  }
 }
 for(let i=0;i<18;i++){
   const x=i%2===0?-8:8,z=rr(-54,-39);
   const o=anchor(null,'cone',x,.34,z,.35,.72,.37,0xee5d16,0,false);
   form(o,x,.12,z,.46,.14,.46,0x252a2a);form(o,x,.4,z,.25,.52,.25,0xea541a);form(o,x,.48,z,.27,.12,.27,0xffe4c9);
 }
 for(let j=0;j<2;j++){
   const x=j===0?-26:53,z=j===0?-42:-41;
   const crane=piece(null,'crane',x,14,z,1.3,28,1.3,0xdf9328,49,0,0,1,10);
   for(let k of [-1,1])form(crane,x+k,14,z,.21,28,.29,0xffb53a);
   for(let i=0;i<13;i++)form(crane,x,1.1+i*2.18,z+.67,.16,2.88,.15,0xef9f30,0,0,0,i%2===0?.7:-.7);
   for(let k of [-1,1])form(crane,x,27.5+k*.83,z,32,.18,.57,0xffb636);
   for(let i=-7;i<=7;i++)form(crane,x+i*2,27.5,z,.13,2.81,.21,0xffb636,0,0,0,i%2===0?.84:-.84);
   form(crane,x+1.7,26,z,2.63,2,2.13,0x416171,14);
   form(crane,x-10,21,z,.071,12,.071,0x343538);
   form(crane,x-10,14.8,z,.71,.94,.7,0xffb636,45);
 }
}

