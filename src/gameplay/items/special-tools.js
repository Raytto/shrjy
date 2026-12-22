function novaFire(x,y){
 const g=guard;
 if(g.novaTime>0||cool>0||gate||paused)return;
 if(SchoolGuard.banned(vehicle||player))return;
 if(!hasNova(g)&&g.trial<=0){
   if(!g.switchGuide){g.switchGuide=true;syncBelt(g)}
   return
 }
 let dir=V(x/W*2-1,1-y/H*2,.15).unproject(camera).sub(camera.position).normalize();
 const o=camera.position,weight=5.2,{wall,hits,alarm}=gameCast(o,dir,243,weight,.21,true,false,false,vehicle||player);
 const m=hits[0];
 let shot=m?{p:m.p,o:m.n,d:m.d}:wall;
 // The water probe also handles the high lake well above sea level.
 if(!m){
    const surface=waterContact(o,dir,shot.d,weight);
    if(surface)shot=surface
 }
 const target=shot.p;
 const origin=V(.32,-.27,.15).unproject(camera).sub(o).normalize().multiplyScalar(.79).add(o);
 if(vehicle&&!modeCam)origin.set(vehicle.x,vehicle.y+1.39,vehicle.z).addScaledVector(dir,1.38);
 SchoolGuard.muzzle(origin,vehicle||player);
 const time=clamp(shot.d/109,.057,.78);
 const edge=SchoolGuard.intercept(origin,target,shot.o,vehicle||player);
 if(!edge&&alarm&&alarm.d<=shot.d)CityLife.alarmHit(alarm,vehicle||player);
 if(edge)trace(edge.from,edge.p,nova.color,.135,.042);
 else if(!shot.o||!inPlaySpace(target))fadeCast(origin,target,nova.color,weight,shot.d,time);
 else flying.push({local:true,origin,p:target,t:time,travel:time,span:shot.d,weight,kind:0,nova:true,hit:shot.o,shot:streetShot('shell'),force:g.rushMode?12.5:8.22+max(0,novaRank(g)-4)*.33,damage:novaPower(g)*(g.buff>0?1.45:1)});
 sfx('pulse');tone(133,41,.36,.19,'sine');kick=.97;cool=g.novaTime=g.rushMode?.32:.79/g.rate;g.flash=.12;g.shots++;afterShot();StreetRelations.report(g,true);
 if(typeof CityLife!=='undefined')CityLife.alarmNoise?.(vehicle||player,'gun',true);
 if(!hasNova(g)){
   g.trial--;
   if(g.trial===0){
      // Do not carry a held trigger into the fallback weapon.
      g.trialGuide=g.phase==='ready';
      g.switchGuide=false;
      clearButtons();fireKey=false;pressing=null;
      g.slot=tool=0;lifting=.87;g.newTool=1.23;
      syncBelt(g);toolReadout(g);
      toast('试用弹已用完，已切换到'+g.gear.name,1.8)
   }
 }
}
function novaImpact(a){
 if(SchoolGuard.target(a.hit,a.p))return;
 const p=a.p,r=a.force,n=stats.broken;
 if(!StreetDamage.direct(a))detonate(p,r,14.3,false,a.hit,a.shot);
 blastAt(p,a.damage,r*1.16,nova.color,'nova');
 for(let j=0;j<3;j++)ring(V(p.x,p.y+j*.44,p.z),r*(1.5+j*.53),j===1?0xdcf6ff:0xffcf92,.22+.094*j);
 if(stats.broken>n){floatLabel({x:p.x,z:p.z,y:p.y+1.31},'破坏 ×'+(stats.broken-n),'#ffd16b',1.14,true)}
}
function magKey(){
 const g=guard;if(isPlacing(g)){g.rot=(g.rot+1)%4;sfx('click');if(touchUI)toast('已旋转 90° · 点准星放置',.87);return}
 if(g.slot===0)refill();else if(g.slot===1){toast(touchUI?'点按搭建 · 拆除键移除':'木方块 · 左键搭建，右键拆除',1.66)}
}
