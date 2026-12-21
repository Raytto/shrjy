 // Six local wear zones travel with the original car and are discarded with it.
 // A wall may be a whole building. Sample its nearest extent, not its centre.
 // When there is no reported contact, use drift, travel direction and impact
 // impulse. No additional queries against the city or persistent decal lists.
 function stamp(c){
    if(!c||!c.hullMax||c.hull>=c.hullMax)return null;
    return strikes.get(c.breakSource||c)||null
 }
 // A falling section compresses the bonnet, passenger cell and tail in
 // different proportions. The contact point is in world coordinates.
 function roof(c,p,amount){
    if(!c||c.rig||c.dead||!p||c.style>=15||!(c.hullMax>c.hull&&c.hull>0&&amount>0))return;
    const hp=c.hull/c.hullMax,loss=min(1-hp,amount/c.hullMax);
    const st=strikes.get(c)||{},old=st.roof;
    const co=cos(c.a),si=sin(c.a),dx=p.x-c.x,dz=p.z-c.z;
    const x=clamp(2*(co*dx+si*dz)/c.def.w,-1,1);
    const z=clamp(2*(co*dz-si*dx)/c.def.d,-1,1);
    const keep=old?clamp((1-hp-loss)/max(.001,old.loss)):0;
    const power=clamp(1.28*sqrt(loss));
    const press=(slot,center)=>clamp((old?.[slot]||0)*keep+power*max(.115,1-abs(z-center)*.917));
    st.roof={nose:press('nose',-.78),middle:press('middle',0),tail:press('tail',.78),x,loss:1-hp};
    strikes.set(c,st);
 }
 function compression(c){
    const r=stamp(c)?.roof;
    if(!r)return null;
    r.fade=clamp((1-c.hull/c.hullMax)/max(.001,r.loss));
    return r
 }
 // Two bits per light. Damage in one corner must never knock out the
 // opposite lamp. Partial repair restores its previous output in stages.
 function lampBits(st,hp){
    if(!st?.zones||hp>=1)return 0;
    const a=st.zones,r=min(1,(1-hp)/max(.00001,1-st.hp));
    let v=0;
    for(let i=0;i<4;i++){
       const j=i<2?i:i+2;
       const d=(st.road?1.74*a[j]:a[j]+.139*a[2+(i&1)])*r;
       v|=(d<.081?0:d<.167?1:d<.283?2:3)<<(2*i)
    }
    return v
 }
 function lamps(c){
    const panels=StreetDamage.stamp(c);if(panels?.mask)return panels.lamps;
    const st=stamp(c);
    if(!st?.zones)return -1;
    const hp=clamp(c.hull/c.hullMax);
    return hp===st.hp?st.lamps:lampBits(st,hp)
 }
 function locate(c,from,f,st,before,hp,loss){
    const si=sin(c.a),co=cos(c.a);
    let u=0,v=0;
    if(from&&Number.isFinite(from.x)&&Number.isFinite(from.z)){
       const dx=from.x-c.x,dz=from.z-c.z,m=from.def||from;
       const r=from.def?from.a||0:0,C=cos(r),S=sin(r);
       const X=clamp(dx*C+dz*S,-.5*(m.w||0),.5*(m.w||0)),Z=clamp(dz*C-dx*S,-.5*(m.d||0),.5*(m.d||0));
       const k=from.def?.563:.984;
       const x=dx-k*(X*C-Z*S),z=dz-k*(X*S+Z*C);
       u=(co*x+si*z)*2/f.w;
       v=(co*z-si*x)*2/f.d
    }
    if(max(abs(u),abs(v))<.144){
       const lateral=(c.slip||0)-((c.vx||0)*co+(c.vz||0)*si);
       const forward=(c.sp||0)-((c.vx||0)*si-(c.vz||0)*co);
       if(abs(lateral)+abs(forward)>.75){
          u=lateral*1.271-.053*(c.spin||0);
          v=-forward
       }else{
          // A directionless event keeps its first point unless the car was repaired.
          u=st.u??.491;v=st.v??-1
       }
    }
    const d=max(.001,abs(u),abs(v));u/=d;v/=d;
    const side=u<-.038?-1:u>.038?1:st.side||1;
    const front=clamp((-v-.232)/.553),back=clamp((v-.232)/.553),left=clamp(.5-.672*u);
    const dz=[front,1-front-back,back],fresh=before>.9995||!st.zones;
    const q=st.zones||(st.zones=new Float32Array(6));
    const healing=fresh?0:min(1,(1-before)/max(.001,1-(st.hp??1)));
    let peak=0;
    for(let i=0;i<6;i++){
       const value=dz[i>>1]*(i&1?1-left:left);
       q[i]=min(1,q[i]*healing+loss*value);peak=max(peak,q[i])
    }
    const a=q[0]+q[2]+q[4],b=q[1]+q[3]+q[5];
    // Once a mirror has fallen, a scrape elsewhere may not swap the missing side.
    if(fresh||before>=.53)st.side=abs(a-b)<.006?side:a>b?-1:1;
    st.hitSide=side;st.u=u;st.v=v;st.hp=hp;
    const fore=q[0]+q[1],aft=q[4]+q[5];
    st.end=fore>=aft?-1:1;
    st.front=clamp(fore/max(.016,1-hp));
    st.back=clamp(aft/max(.016,1-hp));
    let pack=st.side<0?4096:0;
    for(let i=0;i<6;i++){
       const w=q[i]/max(.00008,peak);
       pack+=(w<.075?0:w<.339?1:w<.717?2:3)<<(2*i)
    }
    if(fresh)st.buckled=false;
    st.mask=pack*2+(st.buckled?16384:0);
    st.noseDamage=clamp(fore*1.232);
    st.tailDamage=clamp(aft*1.232)
 }
