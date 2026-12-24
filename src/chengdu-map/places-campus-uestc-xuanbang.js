 // East shore: the teaching block, a clock tower on the south corner
 // and the darker eighteen-storey north tower share a repair address.
 function xuanbang(){
   const a=1.64,h=34.63,{bar,wall,pos,label}=campusFrame(455,-315,a);
   college(455,-315,99,41,h,a,ivory,lattice);
   college(449,-237,51,13.77,31.75,1.641);
   // The recessed entrance looks across the lake.
   for(const f of [-1,1]){
     wall(f*9.67,26.54,1.68,11.91,0,8.88,ivory);
     for(let i=0;i<3;i++){
       const u=f*(2.89+i*3.21);
       wall(u,31.48,.99,1.02,0,9.08,0xede2c7);
       bar(u,31.48,1.38,1.41,.14,.83,0xb3a28a);
       bar(u,31.48,1.47,1.53,8.16,8.92,ledge)
     }
     bar(f*43.68,20.87,2.21,1.61,0,h+.42,0xc8ad91);
     bar(f*12.75,20.97,1.81,1.63,0,h+.92,0xe3ceb1)
   }
   wall(0,26.45,22.94,13.35,8.87,9.74,0x48516a);
   wall(0,26.45,23.31,13.76,9.74,10.04,0xbaab91);
   wall(0,26.45,21.13,12.28,10.04,10.86,0x3c4562);
   bar(0,32.56,12.76,.36,6.65,8.93,0x4e4143);
   label('宣邦楼',0,32.76,6.87,7.86,1.59,gold);
   path([pos(0,20.56),pos(0,41.14)],5.42);
   for(const f of [-1,1])for(let i=0;i<8;i++){
     const x=f*(16.84+3.43*i);
     bar(x,20.78,.26,.491,1.25,h-1.47,0xf2dfc2)
   }
   // Dark curtain wall with different widths of fins around the corners.
   const north=campusFrame(458.66,-382.75,.068),H=71.28;
   north.wall(0,0,32.28,31.37,0,H,0x253a55,office);
   north.wall(0,0,32.6,31.6,H-.42,H+.39,0x314058);
   north.wall(0,0,25,24,H+.39,H+1.28,0x546275);
   for(let j=0;j<4;j++){
     const U=j%2?15.7:16.15,V=j%2?16.14:15.69;
     const frame=campusFrame(458.66,-382.75,.068+j*half);
     for(let i=-8;i<=8;i++){
       const u=U*i/8.36;
       frame.bar(u,V+.24,abs(i)===8?.43:.142,.5,.23,H+.22,0x26304a)
     }
     for(let k=1;k<18;k++)frame.bar(0,V+.117,2*U,.27,k*3.96-.19,k*3.96+.08,0x344a65)
   }
   // Masonry corner lantern, inset clock faces and a ribbed finial.
   const x=435.74,z=-225.9,Hc=45.48;
   const tower=campusFrame(x,z,.071);
   tower.wall(0,0,11.17,11.17,0,Hc,0xeed6b2);
   for(let i=0;i<4;i++){
     const {face,bar,pos}=campusFrame(x,z,.071+i*half);
     for(let j=0;j<8;j++){
       const y=1.46+j*4.01;
       for(let k=-1;k<=1;k++){
         face(2.39*k,5.62,1.52,y,y+2.67,0x45576a,pane);
         bar(2.39*k,5.726,1.93,.31,y-.165,y+.034,shade)
       }
     }
     for(let k=-2;k<=2;k++)bar(k*2.52,5.79,.34,.42,.16,34.39,ivory);
     for(const k of [-1,1])bar(k*4.88,5.851,.61,.54,35.75,44.69,shade);
     const p=(u,y,v=5.781)=>{const [X,Z]=pos(u,v);return [X,y,Z]};
     const at=(t,r,q=5.748)=>p(sin(t)*r,39.74+cos(t)*r,q);
     for(let j=0;j<24;j++){
       const t=j*twice/24,b=t+twice/24;
       quad(at(t,3.05),p(0,39.74,5.748),at(b,3.05),null,0xfcf3d7);
       rod(at(t,3.05,5.882),at(b,3.05,5.882),.14,0x835d38);
       if(j%2===0)rod(at(t,2.31,5.92),at(t,2.78,5.92),.091,ink)
     }
     rod(p(0,39.74,5.99),at(.94,2.44,5.99),.124,ink);
     rod(p(0,39.74,5.99),at(-1.27,1.62,5.99),.156,ink)
   }
   for(const h of [1.364,33.87,35.2,44.03,45.001])tower.bar(0,0,12.25,12.25,h,h+.5,0xbba382);
   drum(x,z,Hc,Hc+3.76,5.86,5.33,0xe6c99b,0,12,1,true,.07);
   drum(x,z,Hc+3.76,Hc+5.61,5.83,4.72,0x354469,0,16);
   drum(x,z,Hc+5.61,Hc+7.76,4.72,.72,0x4e5d7c,0,16);
   drum(x,z,Hc+7.76,Hc+9.19,.67,.408,gold,0,10);
   diskHit(x,z,5.81,Hc,Hc+4.3);
   for(let j=0;j<12;j++){
     const t=twice*j/12;
     rod([x+5.831*cos(t),Hc,z+5.831*sin(t)],[x+5.45*cos(t),Hc+3.78,z+5.45*sin(t)],.214,ivory)
   }
 }
