// One existing structural bay is represented by a sill and a separately breakable header.
// The gap between the two is open to the exterior, including ray, sun and eye level.
function parkAperture(f,l,u,w,y,H,high,letter=0){
 const foot=high?.846:.937,soffit=high?H-.427:H-.733,clr=high?0x9ca9b2:0xb7aba1;
 const down=f.panel(l,'wall',u,y+foot*.5,0,(high?w*.5:w)+.023,foot,high?.173:.303,clr,48);
 if(high)for(let i of [-1,1])f.panel(l,'trim',u+i*w*.375,y+foot*.5,0,w*.25+.014,foot,.172,clr,48);
 const lint=f.panel(l,'lintel',u,y+(soffit+H)*.5,0,w+.015,H-soffit,high?.179:.304,clr,48);
 f.style(down,u,y+foot-.056,0,w+.07,.111,high?.312:.453,0x344959,5);
 f.style(down,u,y+foot+.009,-.113,w+.04,.047,.283,high?0x8ba9ae:0xbd946a,4);
 f.style(lint,u,y+soffit+.029,.024,w+.074,.102,.362,0x38505c,4);
 for(let s of [-1,1]){
  const j=u+(w*.5-.078)*s;
  f.style(lint,j,y+(foot+soffit)*.5,.017,.154,soffit-foot+.023,high?.181:.294,clr,48);
  f.style(lint,j-s*.092,y+(foot+soffit)*.5,.013,.049,soffit-foot+.024,.284,0x263945,4);
  f.style(lint,u+s*w*.175,y+(foot+soffit)*.5,.087,.052,soffit-foot+.013,.121,0x314457,4)
 }
 f.style(lint,u,y+soffit-.186,.064,w-.322,.051,.186,0x405364,4);
 if(!high){
   f.style(lint,u,y+soffit-.088,.098,w-.34,.151,.039,0x7195ad,6);
   f.style(lint,u,y+soffit-.051,-.134,w-.36,.057,.099,0xd2b796,5);
   if(l===2)f.style(lint,u,y+H+.045,.091,w+.045,.259,.275,0x928d87,4)
 }else{
   f.style(lint,u,y+H-.058,.079,w+.027,.123,.128,0x8e9aa1,4);
   if(l===8)f.style(lint,u,y+H+.15,.028,w+.028,.32,.19,0xe6e9e3,4)
 }
 if(letter)f.style(down,u,y+.467,.176,1.707,.599,.072,0xffffff,letter);
}
function parkCourtPanel(b,no,f,j,r,l,k,u,w,y,H){
 // Connection between the north wing and the enclosed dog-leg stair.
 if(j===0&&r<0&&k===1){
   const t=f.panel(l,'wall',u,y+H-.533,0,w+.027,1.066,.318,0xaba29a,48);
   for(let s of [-1,1]){
    const x=u+s*(w*.5-.166);
    const p=f.panel(l,'trim',x,y+1.174,0,.334,2.348,.311,0xb4a694,48);
    f.style(p,x-.145*s,y+1.174,0,.069,2.35,.388,0x164951,4)
   }
   f.style(t,u,y+2.394,0,w-.46,.101,.46,0x1c5f62,4);
   f.style(t,u,y+2.336,0,w-.578,.036,.372,0xffe6a1,7);
   f.style(t,u,y+2.819,-.213,1.821,.556,.074,0xffffff,200);
   f.style(t,u,y+2.821,.221,1.921,.53,.074,0xffffff,115+no);
   return true
 }
 if(r>0&&(j===1||j===3&&(k===1||k===2)||(j===0||j===2)&&k>0)){
   parkAperture(f,l,u,w,y,H,false,j===1&&l===1?115+no:0);
   return true
 }
 return false
}
function parkTowerPanel(b,no,f,j,l,k,u,w,y,H,spine,dark){
 if(j===2&&k===0||j===0&&k===2){
   const p=f.panel(l,'wall',u,y+H*.5,0,w*.502,H-.012,.186,0xb2c3ca,63);
   for(let s of [-1,1]){
    const q=f.panel(l,'trim',u+s*w*.375,y+H*.5,0,w*.256+.012,H-.012,.189,0x93a7b2,6);
    f.style(q,u+s*w*.261,y+H*.5,.098,.051,H,.132,0x3c5568,4)
   }
   f.style(p,u,y+H-.045,.119,w+.026,.116,.104,0xadbbbd,5);
   if(l===8)f.style(p,u,y+H+.155,.026,w+.031,.307,.168,0xe6e9e3,4);
   if(j===2)p.parkCall=true;return true
 }
 if((j===0||j===2)&&k===1){
   parkAperture(f,l,u,w,y,H,true);
   return true
 }
 return false
}
