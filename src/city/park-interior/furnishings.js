 const alumTone=0xb8c0c1;

 // All coordinates below are relative to their own floor. The furniture is fictional:
 // a warm coworking studio, a quiet window seat, and a small review room.
 function fit(b,l,x,z,a=0){
   const y=l*b.step,c=cos(a),s=sin(a);
   const part=(t,u,v,k,w,h,d,color,tex=4)=>{
     const o=blockAt(b,l,t,x+u*c+k*s,y+v,z+k*c-u*s,w,h,d,color,tex,a);
     return t==='wallInner'&&tex===51&&v<1?Scenery.furniture(o,'wood'):o
   };
   const box=(o,u,v,k,w,h,d,color,tex=4,r=0)=>band(b,o,x+u*c+k*s,y+v,z+k*c-u*s,w,h,d,color,tex,a+r);
   return {part,box}
 }
 function officeStop(b,l,o,a,kind,title,dist,sunset=false){
   const A=b.rot+a,py=b.step*l+(b.levels===3?-.0005:.0045);
   const nx=sin(A),nz=cos(A),arm=kind==='desk'?.158:.153;
   const p={title:b.name.slice(-2)+' · '+(l+1)+'F '+title,kind,b,o,a:A,level:l+1,py,
      x:o.x+nx*arm,z:o.z+nz*arm,y:py+(kind==='desk'?.716:.471),px:o.x+dist*nx,pz:o.z+dist*nz,
      reach:kind==='desk'?1.634:1.471};
   if(kind==='bench'){p.seatY=py+.075;p.sunset=sunset}
   parkStops.push(p)
 }
 function computer(b,l,x,z,a,hue,style,compact=false){
   const {part,box}=fit(b,l,x,z,a),w=compact?1.171:1.369;
   const desk=part('wallInner',0,.668,0,w,.116,.599,oak,51);
   if(compact){desk.w=.876;desk.d=.866}
   if(!compact&&x===-.731||compact&&(l===1||l===3||l===5))officeStop(b,l,desk,a,'desk',l===3?'协作工位':'临窗工位',compact?1.289:1.425);
   box(desk,0,.742,0,w+.014,.067,.61,0xd4b08a,51);
   box(desk,0,.547,-.149,w-.266,.206,.086,steel);
   for(let s of [-1,1]){
     box(desk,s*(w*.5-.108),.335,0,.072,.62,.493,steel);
     box(desk,s*(w*.5-.108),.063,.018,.112,.093,.531,dusk)
   }
   box(desk,-.051,.94,-.135,.118,.335,.095,steel);
   box(desk,-.051,.813,-.111,.348,.071,.204,steel);
   box(desk,-.051,1.186,-.122,.803,.479,.096,0x182b36);
   box(desk,-.051,1.188,-.066,.748,.421,.023,0xffffff,style===2?203:190);
   box(desk,-.083,.795,.153,.456,.036,.173,0x2e3e47);
   box(desk,-.092,.817,.174,.39,.017,.073,0x637e88);
   box(desk,.269,.812,.131,.087,.069,.146,cream);
   if(style%3===1){
     box(desk,-.493,.826,.13,.249,.084,.212,hue,4,-.115);
     box(desk,-.505,.878,.15,.24,.028,.184,cream,4,-.149)
   }else{
     box(desk,.473,.878,.028,.148,.234,.146,hue);
     box(desk,.473,1.001,.028,.154,.037,.153,cream);
     box(desk,.473,1.022,.028,.122,.021,.122,0x633d2d)
   }
   // A low chair base is kept out of the corridor in the narrow towers.
   if(compact&&style%2)return;
   const seat=part('bench',.057,.458,.614,.479,.137,.397,steel);
   seat.workSeat={desk,a:b.rot+a,py:l*b.step};
   if(compact){seat.d=.216;seat.w=.206}
   box(seat,.057,.254,.61,.097,.461,.103,dusk);
   box(seat,.057,.083,.611,.543,.078,.097,dusk);
   box(seat,.054,.081,.615,.097,.077,.49,dusk);
   box(seat,.057,.748,.812,.482,.584,.082,hue);
   box(seat,.057,.941,.859,.393,.093,.029,cream)
 }
 function sofa(b,l,x,z,a,hue,w=1.78,small=false){
   const {part,box}=fit(b,l,x,z,a);
   const chair=part('bench',0,.327,0,w,.326,.588,0x324653);
   if(small){chair.w=.728;chair.d=.733}
   if(small&&l===8){
     officeStop(b,l,chair,a,'bench','落日座',1.277,true);
     box(chair,0,.381,.314,w-.203,.038,.054,warm,7);
     box(chair,0,.809,-.114,.416,.309,.131,0xffc164,4)
   }else if(!small&&a===-HPI)officeStop(b,l,chair,a,'bench','窗景沙发',.764);
   box(chair,0,.729,-.23,w-.029,.529,.176,hue);
   for(let i of [-1,1]){
     box(chair,i*w*.241,.517,.057,w*.439,.162,.538,hue);
     box(chair,i*(w*.5-.071),.492,.058,.136,.495,.589,hue);
     box(chair,i*w*.377,.122,.002,.138,.243,.483,steel)
   }
   if(!small){
    box(chair,w*.267,.75,-.007,.348,.324,.179,0xffbc64,4,.129);
    box(chair,-w*.25,.793,-.074,.388,.389,.168,cream,4,-.198)
   }
 }
 function archive(b,l,x,z,a,no,short=false){
   const {part,box}=fit(b,l,x,z,a),w=short?1.173:1.702;
   const shelf=part('wallInner',0,.541,-.117,w,1.061,.17,0x896349,51);
   for(let s of [-1,1])box(shelf,s*(w*.5-.046),.562,.003,.08,1.119,.339,oak,51);
   for(let i=0;i<=2;i++)box(shelf,0,.093+.508*i,.029,w,.078,.376,0xbb9267,51);
   for(let i=0;i<2;i++){
    let books=short?5:8;
    for(let j=0;j<books;j++){
     const h=.208+((i*3+j*5+l+no)%8)*.023;
     const c=[0x375f71,0x7c9b8e,0xd5aa54,0xac5842,0xe6d7b7][(l+i+no+j*3)%5];
     box(shelf,(-books*.5+.5+j)*(w-.243)/books,.133+i*.508+h*.5,.038,(w-.273)/books,h,.254,c)
    }
   }
   box(shelf,.321,1.247,.016,.214,.234,.214,cream);
   box(shelf,.297,1.462,.017,.318,.28,.277,leaf,52);
   box(shelf,.411,1.586,.021,.182,.237,.156,0x69ab65,52)
 }
 function board(b,l,x,z,a,j){
   const {part,box}=fit(b,l,x,z,a);
   const o=part('wallInner',0,1.716,0,1.696,.999,.082,dusk);
   box(o,0,1.716,.056,1.611,.92,.043,0xffffff,j);
   box(o,0,2.264,.072,1.277,.039,.146,warm,7)
 }
 function table(b,l,x,z,a,c,short=false){
   const {part,box}=fit(b,l,x,z,a),w=short?1.16:2.272;
   const top=part('wallInner',0,.766,0,w,.146,.637,0xdab389,51);
   if(short){top.w=.808;top.d=.821}
   for(let i of [-1,1]){
    box(top,w*.289*i,.375,-.036,.101,.68,.521,steel);
    box(top,w*.242*i,.853,-.059,.338,.046,.276,cream,4,i*.185);
    box(top,w*.274*i,.883,-.062,.213,.024,.116,c,4,i*.185)
   }
   box(top,.035,.976,.159,.156,.28,.15,glass,6);
   box(top,.035,1.134,.159,.104,.064,.089,cream);
   if(!short)for(let s of [-1,1]){
     const seat=part('bench',s*.53,.453,.599,.472,.111,.447,c);
     box(seat,s*.53,.289,.574,.112,.445,.103,dusk);
     box(seat,s*.53,.083,.575,.414,.077,.391,steel);
     box(seat,s*.53,.722,.778,.484,.463,.073,c)
   }
 }
 function lightbar(b,l,x,z,a,n,w,color){
   const {part,box}=fit(b,l,x,z,a);
   let t=b.step-n;
   const strip=part('trim',0,t,0,w,.074,.217,steel);
   box(strip,0,t-.048,0,w-.084,.047,.167,color,7);
   for(let s of [-1,1])box(strip,w*.363*s,b.step-(n+.158)*.5,0,.023,n-.15,.029,dusk)
 }
