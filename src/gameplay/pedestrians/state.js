 function dress(n){
   if(n.seated||n.pooled)return;
   // clearPack precedes the new clock. Anchor the encounter on the live cast.
   if(n.id===0){resetAt=sim;chatAt=sim+2.56}
   const key=n.id+(n.extra?locals.serial*29:0),campus=n.x> -528&&n.x<20&&n.z> -218&&n.z<254;
   if(campus){
      const role=staff[key%staff.length];
      n.role=role;n.courier=role===6;n.work=role!==6&&role!==8;
      n.carry=hand[role];n.card=moods[role];
      n.variant=[4,3,2,1,5,4,0,0,2][role];
      n.palette=n.courier&&(key&1)?0x189fc0:coats[role]
   }else if(n.extra&&!n.courier){
      // The preceding pooled pedestrian may have been a courier.
      n.variant=key%6;n.palette=clothes[(key*7)%clothes.length]
   }
   const at=sim+(n.id===8?.12:n.id===0?6.78:n.id===7?1.04:n.extra?1.7+key%31*.26:2.8+key*11%43*.23);
   n.rn={key,act:'',start:0,end:0,mood:'',at,campus,tone:tones[n.role],turn:0,turns:0,checked:0,recovered:0,fx:0,fz:0,
      seen:0,alarm:0,wary:0,calm:0,care:0,retry:0,panic:0,aid:0,share:0,chat:0};
 }
 const protectedByTask=n=>n.seated||n.follow||n===buddy||n.roadWalk||n.vendor||n.courtPass||n.courtSit||n.mate||n.guest||n.streetTask||n.overtime>sim;
 const occupied=n=>n.down>0||n.angry>0||n.strike>0||n.rescuedDown>0||n.swim||abs(n.vy)>.47||abs(n.vx)+abs(n.vz)>1.08;
 const free=n=>!protectedByTask(n)&&!occupied(n)&&!n.panic&&n.stuck<=0;
 function pose(n,act,dur,target=null){
    const r=n.rn;
    r.act=act;r.start=sim;r.end=sim+dur;
    r.turn=target?atan2(target.x-n.x,target.z-n.z):n.a;
 }
 function clear(r,n){
    if(r.act==='help'){r.patient=null;r.curb=false;r.share=0}
    if(n&&r.held&&abs(n.wait-(r.held-sim))<.002)n.wait=0;
    r.held=0;r.act='';r.end=0
 }
 function hold(n,r){
    // walkTown still solves every step, fall, collision, foot contact and turn.
    if(r.curb)return;
    n.heading=r.turn;
    const holdFor=min(r.end-sim,.29);
    if(n.wait<holdFor){n.wait=holdFor;r.held=sim+holdFor}
 }
 function curbside(n){
    const s=n.roadWalk;
    return !!s&&!s.walk&&!s.ready&&!s.approach&&!n.seated&&!n.follow&&!n.guest&&!n.streetTask&&!n.vendor&&!n.mate&&n!==buddy&&n.speed<.18&&
      !n.wait&&!n.look&&!n.wave&&!n.panic&&!(n.overtime>sim)&&!occupied(n)&&!ranStep(n.x,n.z)
 }
 function inWay(n){
    const x=n.x,z=n.z,b=.38+min(.57,(n.speed+abs(n.vx)+abs(n.vz))*.12);
    // The gait eases to rest over several frames. Leave room for that last step.
    if(ranStep(x,z)||ranStep(x+b,z+b)||ranStep(x+b,z-b)||ranStep(x-b,z+b)||ranStep(x-b,z-b)||!RoadReal.clearLane(x,z,-.18))return true;
    for(const c of localCars){
       if(abs(c.y-n.y)>2.45)continue;
       const margin=(c.def?.d||4)*.5+.85+min(abs(c.sp||0)*.45,6.3);
       if(square(c,n)<margin*margin)return true
    }
    return false
 }
