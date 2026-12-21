// Use the original table, chair and canopy meshes for assembly and wreckage.
// Materials and LOD are inherited from their usual builder. Components
// appear in physical order and disappear in the opposite order.
const MarketGear=(()=>{
 const m=M(),smooth=t=>(t=clamp(t),t*t*(3-2*t));
 const seatAt=part=>6.28+(part===10?3:part-11)*.42;
 function phase(o,t,part,roof=false){
   if(part>=10)return t>seatAt(part)+.28;
   if(roof)return t>7.07;
   return t>(o.kind==='tent'?6.31:5.66)
 }
 function gear(o,q,d,show,emit){
   const t=q.t;
   if(t<=5.16)return;
   function place(f,x,y,z,w,h,l,color,tex,a=0,p=0,r=0,batch){
     const part=place.section||0;
     let k;
     if(part>=10){
       k=smooth((t-seatAt(part))/.56);
       if(k<=0)return;
       y+=sin(k*PI)*.19+.23*(1-k);
       x+=.25*(1-k);r+=(1-k)*.45
     }else if(o.kind==='tent'||o.kind==='mat'){
       if(y<=.075&&l>2||w>2.8||y<.06){
         k=smooth((t-5.19)/1.12);if(!k)return;
         const old=l;
         l*=k;z=-1.24+(z+1.24)*k;
         if(old<.1)l=max(l,.017)
       }else if(o.kind==='tent'&&z<-.428){
         k=smooth((t-5.98)/1.62);if(!k)return;
         if(abs(r)>.7&&w>1.95){
           const angle=.84*k;
           x=Math.sign(x)*(.634+.34*(1-k));y=.081+.688*k;
           r=Math.sign(r)*angle;
         }else{
           if(k<.45&&abs(r)>.7)return;
           y=.064+(y-.064)*k;h*=k
         }
       }else{
         k=smooth((t-7.28)/.61);if(!k)return;
         y+=.12*(1-k);x+=.2*(1-k)
       }
     }else if(o.vendor){
       const high=y>1.7||h>1.45,goods=!high&&y>1.021;
       if(high){
         k=smooth((t-6.28)/1.34);if(!k)return;
         if(h>1.45){h*=k;y=.86+(y-.86)*k}
         else{w*=k;l*=k;y=1.17+(y-1.17)*k}
       }else if(goods){
         k=smooth((t-7.32-.27*clamp(x+.5))/.54);if(!k)return;
         x+=.21*(1-k);y+=.11*(1-k)
       }else{
         k=smooth((t-5.25)/1.02);if(!k)return;
         x*=.44+.56*k;w*=.44+.56*k;y=.43+(y-.43)*k;h*=k
       }
     }else if(y>.627){
       k=smooth((t-7.33-.32*clamp(x+.41))/.52);if(!k)return;
       y+=.27*(1-k);z-=.24*(1-k)
     }else{
       k=smooth((t-5.24)/1.16);if(!k)return;
       if(y<.4&&h>.48){
         const angle=(1-k)*1.22*(x<0?-1:1);
         y=.55*k-.264*cos(angle)+.32*(1-k);
         x-=sin(angle)*.25;r+=angle
       }else y=.327+(y-.327)*k
     }
     emit(f,x,y,z,w,h,l,color,tex,a,p,r,batch)
   }
   place.part=emit.part;show(o,d,place)
 }
 function cart(o,q,emit){
   const f=trs(m,q.x,o.y,q.z,1,1,1,q.a),rim=0x343643;
   const box=(x,y,z,w,h,b,color,p=0)=>emit(f,x,y,z,w,h,b,color,0,0,p);
   box(0,.24,0,.94,.11,1.32,rim);
   for(const i of [-1,1]){
     box(i*.435,.45,0,.058,.34,1.29,0x92704e);
     box(0,.44,i*.613,.88,.31,.043,0xa28156);
     for(const j of [-1,1]){
       emit(f,i*.45,.146,j*.46,.29,.11,.29,0x292b33,0,0,0,PI/2,wheel);
       emit(f,i*.512,.146,j*.46,.15,.024,.15,0xbfc3bf,0,0,0,PI/2,wheel);
       box(i*.446,.435,j*.595,.044,.46,.044,rim)
     }
   }
   box(.129,.565,.811,.043,.047,.676,rim,-.785);
   box(.129,.804,1.05,.267,.058,.062,rim);
   const l=q.load;
   if(l>.11)for(let i=0;i<4;i++)if(l>.18*i)
     box(0,.325+i*.076,-.08,.715,.065,.89,i%2?0xa74137:0x316860);
   if(l>.58){
     if(o.tiles){
       box(0,.628,-.02,.745,.083,.973,0x205443);
       for(let i=0;i<6;i++){
         box((i-2.5)*.111,.733,.24,.1,.122,.073,0xfff1cf);
         box((i-2.5)*.111,.733,.282,.1,.122,.017,0x15644b)
       }
     }else{
       box(0,.69,-.16,.744,.22,.361,o.kind==='tent'?0xd97834:0x3e8889);
       box(0,.677,.197,.699,.192,.319,0xe6d9ae);
       for(const i of [-1,1])box(i*.236,.71,.05,.061,.233,.796,0x2b3a3f)
     }
   }
 }
 function trike(o,q,emit){
   // The public car is rendered by traffic once it has a lease. The
   // approach is a temporary actor, so it has no seat or vehicle ID.
   if(q.car||q.mirror)return;
   const c=q.preview??=buildCar(q.x,q.z,PI-q.a,[0,0x3883a4,0x3a9494,0x3471a9,0xa94d43][q.cargo],36);
   Object.assign(c,{x:q.x,z:q.z,y:o.y,sp:q.lead.speed||0,tyrePhase:q.walk/c.def.r,
     cargo:q.cargo,cargoLevel:q.load,driver:q.lead.onTrike?q.lead:null});
   if(emit===model){TrikeArt.draw(c);return}
   const f=trs(m,q.x,o.y,q.z,1,1,1,q.a);
   emit(f,0,.423,0,1.055,.203,2.32,c.color,4);
   emit(f,0,.876,-.689,1.12,.213,1.34,c.color,4);
   for(const i of [-1,1]){
     emit(f,i*.51,.26,-.66,.526,.108,.526,0x26282a,4,0,0,PI/2,wheel);
     emit(f,i*.546,1.097,-.689,.045,.317,1.33,c.color,4)
   }
   emit(f,0,.26,.92,.519,.105,.519,0x242827,4,0,0,PI/2,wheel);
   if(q.load>.24)emit(f,0,1.19,-.64,.94,.413,1.12,0xcd9756)
 }
 function draw(o,q,d,show,emit=model){
   gear(o,q,d,show,emit);
   if(emit.part||!q.mobile)return;
   if(q.trike)trike(o,q,emit);else cart(o,q,emit);
   if(q.load>0&&q.load<1){
     const l=q.load;
     const x=q.x-(q.trike?.62:0)*sin(q.a),z=q.z-(q.trike?.62:0)*cos(q.a);
     const f=trs(m,mix(o.x,x,l),o.y+.58+.57*sin(l*PI)+(q.trike?.61:.066)*l,mix(o.z,z,l),1,1,1,o.a+ang(o.a,q.a)*l);
     emit(f,0,0,0,.82,.085,1.12,0x7f4225);
     emit(f,0,.05,0,.755,.022,1.05,o.tiles?0x29614d:0xd8a24d);
     emit(f,0,.12,-.29,.65,.13,.32,0xb68047);
     for(const i of [-1,1])emit(f,i*.237,.139,-.29,.041,.165,.334,0x444050)
   }
 }
 function scatter(o,d,paint,emit){draw(o,o.entry||o.pack,d,paint,emit)}
 return {draw,phase,smooth,scatter}
})();
