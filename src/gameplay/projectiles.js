// The first stretch is exactly on the cursor. Only distant game effects
// bend. Sample the same curve for the voxel contacts and for the trail.
function fallFX(d,weight){
 const q=max(0,d-82)/140;
 return q*q*weight
}
function curveFX(d,u,weight){return fallFX(d,weight)*u-fallFX(d*u,weight)}
// A reticle can see over a wall from a chase camera. Confirm the actual
// line out of the shooter as well before alarming a person or animal.
function streetShotClear(hit,source){
 const p=V(hit.x,hit.y,hit.z),a=V(source.x,source.y+1.42,source.z);
 if(!inPlaySpace(p)||SchoolGuard.target(hit.actor,p)||SchoolGuard.intercept(a,p,hit.actor,source,false)||
    RaceProtection.inside(p)||RaceProtection.line(a,p))return false;
 const v=p.clone().sub(a),d=v.length();
 if(d<.05)return true;
 v.multiplyScalar(1/d);
 let wall=scanRay(a,v,d,true);
 if(Online.active&&Online.boards)wall=Online.boards.clip(a,v,wall,0);
 return !wall.o||wall.o===hit.actor||wall.d>=d-.02
}
// The room can relay the end of a spent shot, but never an actor ID.
// A bystander must actually be at that point in the observer's scene.
function streetShotEcho(source,end){
 if(Online.arena||source.offline||source.activity||source.hp<=0||!CityLife.alarmRay)return;
 const o=V(source.x,source.y+1.42,source.z),v=end.clone().sub(o),d=v.length();
 if(!(d>.04&&d<242))return;
 const hit=CityLife.alarmRay(o,v,d+.34,{source,radius:.12});
 if(hit&&abs(hit.d-d)<.85&&streetShotClear(hit,source))CityLife.alarmHit(hit,source)
}
function gameCast(o,dir,limit,weight=0,size=0,actors=true,multi=false,rivals=false,shooter=null){
 const hits=[],seen=new Set();
 let offset=0,start=o,wall,alarm;
 do{
    const end=weight?min(limit,offset?offset+29:82):limit;
    const goal=o.clone().addScaledVector(dir,end);
    goal.y-=fallFX(end,weight);
    const segment=goal.clone().sub(start),length=segment.length();
    if(length<=.0001)break;
    segment.multiplyScalar(1/length);
    wall=scanRay(start,segment,length,actors);
    if(rivals&&!Online.arena&&Online.boards)wall=Online.boards.clip(start,segment,wall,size);
    const shield=RaceProtection.hit(start,segment,wall.d,size);
    if(shield&&shield.d>.001){
      const {d,p,n}=shield;
      wall={d,p:V(p.x,p.y,p.z),n:V(n.x,n.y,n.z),o:{type:'raceShield'},shield}
    }
    for(const h of hitRay(start,segment,wall.d,size)){
       if(h.d>wall.d||seen.has(h.n))continue;
       h.d=offset+h.d/length*(end-offset);
       if(h.d>limit||!inPlaySpace(h.p))continue;
       seen.add(h.n);hits.push(h)
    }
    if(rivals){
      const rival=FieldNet.peerHit(start,segment,wall.d,size,wall.o);
      if(rival&&(!hits.length||offset+rival.d/length*(end-offset)<hits[0].d))return {wall,hits,rival}
    }
    // Only gun callers opt in. Use the same curved segments and first
    // solid contact as the weapon. Keep peer contacts and cover intact.
    if(shooter&&!alarm&&!Online.arena&&typeof CityLife!=='undefined'&&CityLife.alarmRay){
      const stop=hits.length?min(wall.d,(hits[0].d-offset)*length/(end-offset)):wall.d;
      let hit=stop>0&&CityLife.alarmRay(start,segment,stop,{source:shooter,radius:min(size,.12)});
      if(!hit&&!hits.length&&wall.o?.type==='citizen'){
        const {x,y,z}=wall.p;
        hit={kind:'person',actor:wall.o,d:wall.d,x,y,z}
      }
      if(hit&&hit.d>=0&&hit.d<=stop&&streetShotClear(hit,shooter)){
        alarm={...hit,d:offset+hit.d/length*(end-offset)}
      }
    }
    wall.d=offset+wall.d/length*(end-offset);
    if(wall.o&&!inPlaySpace(wall.p))wall.o=null;
    if(wall.o||hits.length&&!multi||end===limit)break;
    start=goal;offset=end
 }while(offset<limit);
 return {wall,hits,alarm}
}
function fadeCast(origin,p,color,weight,span,travel=.5){
 // Never dispatch impact callbacks for scenery beyond the action radius.
 flying.push({local:true,origin:origin.clone(),p:p.clone(),t:travel,travel,pure:true,color,weight,span});
}
function castPulse(p,kind=0,radius=5.25,pure=false,hit=null){
 if(SchoolGuard.banned(vehicle||player))return false;
 const origin=V(.36,-.28,.15).unproject(camera).sub(camera.position).normalize().multiplyScalar(.72).add(camera.position);
 SchoolGuard.muzzle(origin,vehicle||player);
 const span=p.distanceTo(origin),travel=clamp(span/95,.041,.615);
 const edge=SchoolGuard.intercept(origin,p,hit,vehicle||player);
 if(edge)trace(edge.from,edge.p,toolColors[kind],.135,.042);
 else if(pure)fadeCast(origin,p,toolColors[kind],0,span,travel);
 else flying.push({local:true,origin,p,t:travel,travel,kind,radius,hit});
 sfx('pulse');kick=.95;return true
}
function flyEffects(t){
 for(let i=flying.length-1;i>=0;i--){
   const a=flying[i];a.t-=t;
   if(a.t+t>0&&SchoolGuard.crossing(a.origin,a.p,clamp(1-(a.t+t)/a.travel),clamp(1-a.t/a.travel),
      null,a.hit,a.local,a.color??(a.local?toolColors[a.kind]:null))){flying.splice(i,1);continue}
   if(RaceProtection.active()&&!a.pure){
     const p=a.origin.clone().lerp(a.p,clamp(1-(a.t+t)/a.travel));
     const u=a.origin.clone().lerp(a.p,clamp(1-a.t/a.travel));
     if(RaceProtection.flash(RaceProtection.line(p,u,.1))){flying.splice(i,1);continue}
   }
   if(a.pure){
      if(a.t<=-.21)flying.splice(i,1);
      continue
   }
   if(a.t>0)continue;
   flying.splice(i,1);if(a.nova)novaImpact(a);else if(a.kind===1)singularity(a.p);else detonate(a.p,a.radius);
   hitTick=now+.245
 }
}
function drawPulses(){
 for(const a of flying){
   const r=clamp(1-a.t/a.travel),l=max(.001,a.p.distanceTo(a.origin)),span=a.span??l,weight=a.weight||0;
   const fade=clamp((a.t+.21)/.123),color=a.color??toolColors[a.kind];
   const count=min(22,ceil(r*l/.127));
   for(let i=0;i<count;i++){
      const u=max(0,r-.118*i/l),k=.19*(1-i/count)*fade;
      vw.lerpVectors(a.origin,a.p,u);vw.y+=curveFX(span,u,weight);
      frag.add(trs(m1,vw.x,vw.y,vw.z,k,k,k),i===0?0xf8feff:color,7)
   }
   vw.lerpVectors(a.origin,a.p,r);vw.y+=curveFX(span,r,weight);
   billboard(vw.x,vw.y,vw.z,(a.pure?1.82:1.21)*fade,color,.81*fade,3)
 }
}
