 function riverWalk(){
  // A small timber landing aligned with the planted east bank of the upper branch of Jinjiang.
  // Its waterside edge stays on land; the navigable channel, flood map and existing bridge remain untouched.
  const b=site('锦江 · 金融岛码头',MX(488.49),MZ(43.37),10.785,4.87,3.362,1,-HPI+.149,'marina');
  for(let i=-2;i<=2;i++){
   const x=i*2.146,o=blockAt(b,0,'floor',x,.083,-.055,2.14,.158,4.746,0xa47c53,51);
   for(let k=-2;k<=2;k++)band(b,o,x+k*.431,.168,-.055,.022,.014,4.73,0x573f36,4);
   band(b,o,x,.178,2.216,2.141,.063,.125,0xffd192,7);
   if(abs(i)===2){
    for(let s of [-1,1]){
     const t=blockAt(b,0,'bench',x,.402,1.979*s,1.977,.651,.184,0x775234,51);
     band(b,t,x,.818,1.979*s,2.027,.106,.191,0x382f32,4);
     band(b,t,x,.731,2.053*s,1.917,.062,.087,warm,7);
     for(let k of [-1,1])band(b,t,x+.859*k,.557,s*1.979,.124,1.096,.135,0x554233,4)
    }
   }
  }
  for(let s of [-1,1])for(let k of [-1,1]){
   const x=s*2.279,z=-.335+1.26*k;
   const p=blockAt(b,0,'wall',x,1.397,z,.219,2.797,.219,0x733930,51);
   band(b,p,x,.421,z,.341,.46,.332,0x534e4a,48);
   band(b,p,x,2.31,z,.351,.437,.336,0xaa5237,4);
   band(b,p,x,2.42,z,.362,.053,.368,0xffd489,7);
   const X=x+.429*s,Z=z+.11*k;
   longBeam(b,p,x,1.914,z,x+.828*s,2.69,z,.137,0x934934,51);
   band(b,p,X,2.29,Z,.038,.819,.038,brass,4);
   band(b,p,X,2.101,Z,.4,.534,.401,0xff5d40,7,0,0,0,1,1,pillars);
   for(let j of [-1,1])band(b,p,X,2.101+.277*j,Z,.327,.058,.33,brass,4,0,0,0,1,1,pillars);
   band(b,p,X,1.718,Z,.056,.135,.057,0xec4533,7)
  }
  for(let i=-1;i<=1;i++){
   const x=i*2.06;
   let o=blockAt(b,0,'trim',x,2.722,-.342,2.096,.217,3.673,0x7b4434,51);
   for(let s of [-1,1]){
    band(b,o,x,3.036,-.342+s*.976,2.157,.171,2.173,0x214957,4,0,s*.255,i*.066);
    band(b,o,x,2.769,-.342+s*1.997,2.111,.146,.174,0x344652,5,0,0,i*.061);
    band(b,o,x,2.657,-.342+s*1.996,2.129,.039,.088,warm,7,0,0,i*.061);
    if(i!==0)longBeam(b,o,x+i*.657,2.856,-.342+s*1.99,x+i*1.362,3.199,-.342+s*1.99,.117,0x98693e,4)
   }
   band(b,o,x,3.293,-.342,2.161,.172,.338,0x243949,4)
  }
  for(let s of [-1,1])boardAt(b,0,0,2.751,-.342+2.098*s,4.354,.981,199,s===1?0:PI,0x143847);
  // River-facing highlights are mounted directly on the two existing buildings' west bays.
  for(let h of houses)if(h.name==='北岸街坊'&&abs(invU(h.x)-503.86)<.62&&invV(h.z)<54){
   const rim=h.w*.5,strip=invV(h.z)<31?ice:warm;
   for(let o of h.all){
    if(o.type!=='wall'||o.x-h.x>-.88*rim)continue;
    const x=-rim-.142,z=o.z-h.z;
    band(h,o,x,o.y,z,.196,o.h,.148,0x56818c,4);
    band(h,o,x-.144,o.y,z,.055,o.h,.078,strip,7);
    if(o.l===h.levels-1){
     band(h,o,x-.063,h.H-.127,z,.218,.189,o.d+.189,alum,4);
     band(h,o,x-.19,h.H-.238,z,.083,.061,o.d+.189,strip,7)
    }
   }
  }
 }
 riverWalk();
