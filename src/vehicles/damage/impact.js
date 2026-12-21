 function impact(c,amount,from=null){
    if(!c||c.dead||!(c.hullMax>0)||!(c.hull>0)||!(amount>0))return;
    if(c.hull+amount>=c.hullMax-.001)strikes.delete(c);
    if(far(c))return;
    if(Number.isInteger(from?.panel)&&Number.isFinite(from.lx))return;
    const hp=clamp(c.hull/c.hullMax),loss=amount/c.hullMax;
    const before=clamp(hp+loss);
    const id=c.rig?16+c.support:c.style,f=c.rig?rigSize[c.support]:c.def;
    if(!f)return;
    const st=strikes.get(c)||{};
    const fitted=id<=8||id===12||!c.rig&&id>=22;
    if(fitted){
       locate(c,from,f,st,hp>0?before:st.hp??before,hp,loss);
       if(from?.type==='car'&&!from.rig||from?.fixedImpact&&loss>.065){
          st.road=true;
          if(hp<=.89){st.buckled=true;st.mask|=16384}
       }
       st.lamps=lampBits(st,hp)
    }
    if(before>=.29)st.lost=false;
    strikes.set(c,st);st.t=sim;st.k=clamp(.172+loss*3.24);
    const D=hp<.29&&before>=.29;
    if(fitted&&(from?.type==='car'||from?.fixedImpact)&&st.buckled){
       const flank=abs(st.v)<.393;
       const row=flank?2:st.v<0?0:4,mask=1<<(row+(st.hitSide>0?1:0));
       const zone=st.zones[row+(st.hitSide>0?1:0)];
       if(zone>(flank?.27:.154)&&!(st.off&mask)){
          st.off=(st.off||0)|mask
       }
    }
    if(D)st.lost=true
 }
 // A subcritical hit creases the actual panels. Sparks carry the contact
 // speed, but never stand in for a door or a windscreen.
 function shunt(c,strength){
    const st=stamp(c);
    if(!st?.zones||c.dead||far(c))return;
    const f=c.def,side=st.hitSide,end=st.end;
    const sideHit=abs(st.v)<.39;
    const x=sideHit?side*f.w*.49:clamp(st.u,-.83,.83)*f.w*.5;
    const y=clamp(f.h*.46,.48,.92),z=sideHit?st.v*f.d*.5:end*f.d*.46;
    const si=sin(c.a),co=cos(c.a);
    const at=V(c.x+x*co-z*si,c.y+y,c.z+x*si+z*co);
    wake(c);
    if(strength>.52&&st.hp<.55){
       st.buckled=true;st.mask|=16384;
    }
    const carryX=c.vx*.65+si*c.sp*.61,carryZ=c.vz*.65-co*c.sp*.61;
    const count=round(7+strength*19);
    for(let i=0;i<count&&glints.length<215;i++){
       const u=jitter(4.61+strength*7.14),w=jitter(6.42);
       const v=V(carryX+co*u-si*w,1.31+noise()*(3.67+strength*5.17),carryZ+si*u+co*w);
       glints.push({p:at.clone(),v,t:.14+noise()*.29,c:i%4===0?0xfff9b3:i%2?0xff9523:0xffcc55})
    }
    for(let i=0;i<7;i++){
       smoke(at.x+jitter(.57),at.y,at.z+jitter(.35),carryX*.94+jitter(1.75),1.2+noise()*2.6,carryZ*.94+jitter(1.75),
          1.02+1.27*strength,.67+noise()*.82,i%2?0x42434c:0x9b9ca1,.76)
    }
 }
