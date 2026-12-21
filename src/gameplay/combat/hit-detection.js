function closestEnemy(o,range,skip=[]){
 let best=null,m=range;
 for(let n of monsters){
   if(n.dead||n.spawn>.23||skip.includes(n))continue;
   const d=hypot(n.x-o.x,n.z-o.z,n.y+n.height*.49-o.y)-n.radius;
   if(d<m){m=d;best=n}
 }
 return best
}
function trace(a,b,c,t=.127,w=.037){if(rays.length>145)rays.shift();rays.push({a:a.clone(),b:b.clone(),c,left:t,life:t,w})}
// Use the same moving landmarks as the animated dragon. Keeping the jaw,
// neck and ribcage separate leaves the air between a raised head and a wing clear.
function dragonVolumes(n,visit){
 const a=DragonArt.features(n),h=n.height;
 visit(a.a,h*.166,false);visit(a.b,h*.127,false);visit(a.c,h*.148,false);
 visit(a.shoulder,h*.258,false);visit(a.chest,h*.247,false);visit(a.hip,h*.197,false);
 visit(a.heart,h*.083,true)
}
function dragonHit(n,origin,v,limit,expand){
 let d=Infinity,crit=false;
 const speed2=v.lengthSq();
 if(!speed2)return null;
 dragonVolumes(n,(q,size,weak)=>{
   const dx=q.x-origin.x,dy=q.y-origin.y,dz=q.z-origin.z,r=size+expand+.04;
   const b=dx*v.x+dy*v.y+dz*v.z,c=dx*dx+dy*dy+dz*dz-r*r;
   const disc=b*b-speed2*c;
   if(disc<0||b<0&&c>0)return;
   const t=max(.04,(b-sqrt(disc))/speed2);
   if(t>=d||t>limit+.08)return;
   d=t;crit=weak
 });
 return Number.isFinite(d)?{n,d,p:origin.clone().addScaledVector(v,d),crit}:null
}
function hitRay(origin,v,limit,expand=0){
 const hits=[],street=Online.active?FieldNet.units:monsters;
 const wildlife=Online.arena||Online.me?.activity||race?[]:OrbWild.list;
 for(let i=0;i<street.length+wildlife.length;i++){
   const n=i<street.length?street[i]:wildlife[i-street.length];
   if(n.dead||n.captured||n.spawn>.24)continue;
   if(n.dragon){const hit=dragonHit(n,origin,v,limit,expand);if(hit)hits.push(hit);continue}
   if(n.giant){const hit=GiantArt.hit(n,origin,v,limit,expand);if(hit)hits.push(hit);continue}
   let q=enemyCenter(n),dx=q.x-origin.x,dy=q.y-origin.y,dz=q.z-origin.z;
   let w=n.radius+expand+.14,h=n.height*(n.kind==='king'?.408:.547)+expand+.125;
   const ix=1/(w*w),iy=1/(h*h),a=(v.x*v.x+v.z*v.z)*ix+v.y*v.y*iy;
   const b=((dx*v.x+dz*v.z)*ix+dy*v.y*iy),c=(dx*dx+dz*dz)*ix+dy*dy*iy-1;
   let disc=b*b-a*c;
   if(disc<0||b<0&&c>0)continue;
   const d=max(.04,(b-sqrt(disc))/a);
   if(d>limit+.08||n.wild&&(d>limit||!OrbWild.exposed(n)))continue;
   const p=origin.clone().addScaledVector(v,d);
   let crit=n.kind==='king'?abs(p.y-q.y)<n.height*.105&&hypot(p.x-q.x,p.z-q.z)>1.3&&abs((p.x-q.x)*cos(n.a)-(p.z-q.z)*sin(n.a))<2.41:p.y>n.y+n.height*.775;
   hits.push({n,d,p,crit});
 }
 return hits.sort((a,b)=>a.d-b.d);
}
function wound(n,amount,source='direct',crit=false,pt){
 if(n?.net)return;
 if(!n||n.dead||n.captured||n.ally||n.spawn>.24)return;
 if(typeof SchoolGuard!=='undefined'&&SchoolGuard.target(n,pt))return;
 if(n.wild)return OrbWild.hurt(n,amount,source);
 const g=guard;
 if(n.kind==='king'){
  if(n.molting>0)amount*=.16;
  else if(source==='shell')amount*=1.37;
  else amount*=crit?.76:.83;
 }
 amount=max(1,round(amount));
 const lost=min(n.hp,amount);
 n.hp=max(0,n.hp-amount);n.hurt=.114;
 if(source!=='flood'){n.provoke=g.time+4.46;g.engaged=true;g.lastFight=g.time}
 hitTick=now+.149;
 if(source!=='flood')g.hits++;
 g.lastTarget=n;g.tag=1.65;
 const p=pt||enemyCenter(n);
 if(source!=='flood'||n.hp===0)impactNumber(n,lost,0,{down:!n.hp,crit,color:crit?'#ffe34a':source==='flood'?'#78ecff':'#ffffff'});
 for(let j=0;j<(crit?5:2);j++)spark(p,rr(1.6,4.3),crit?0xffd448:0xd2faff);
 if(n.hp>0){
  if(n.kind==='king'&&n.phase===1&&n.hp<n.top*.49){
    if(n.dragon)return Emberwing.breakShell(n);
    n.phase=2;n.wind=0;n.timer=2.09;n.molting=1.91;g.alarm='沉钟正在蜕甲';g.alarmTime=1.93;g.alarmDetail='短暂减伤 · 立刻离开红圈';
    g.enemyBreak+=monsterStrike(V(n.x,n.y+3.4,n.z),9.8,16);
    const c=vehicle||player;
    warnAt(n,c.x,c.y,c.z,5.2,1.69,23,'flare');
    for(let side of [-1,1])spawnMob('moth',n.x+side*7,n.z+2);
    sfx('fall');ring(enemyCenter(n),32,0xff7032,.91)
  }
  return;
 }
 n.dead=true;OrbTeam.reward(n);g.kills++;g.waveKills++;g.streak=now<g.chainEnd?g.streak+1:1;g.best=max(g.best,g.streak);g.chainEnd=now+3.21;
 plusLife(g,g.drain);const family=n.dragon?'dragon':n.kind;g.kinds[family]=(g.kinds[family]||0)+1;
 if(n.dragon)Emberwing.slain(n);
 if(source!=='flood')CityLife.cheer('kill',n,n.dragon?'dragon':n.kind);
 award(n.dragon?16200:n.kind==='king'?12500:fauna[n.kind][7]*13,'驱散 '+(n.name||fauna[n.kind][0]));
 const center=enemyCenter(n),isKing=n.kind==='king';
 if(!n.captain)dropsFor(n);
 for(let i=0;i<(isKing?80:11);i++){
   let a=i*2.37;
   chip(center.x+rr(-.4,.4)*n.radius,center.y,center.z+rr(-.4,.4)*n.radius,sin(a)*rr(1,6),rr(1.2,6),cos(a)*rr(1,6),rr(.141,.347)*min(4,n.radius+.2),n.dragon?[0x281c35,0xd64524,0xffac40][i%3]:fauna[n.kind][8+i%3],i%3===2?7:5,1,1.15,.76,1,0)
 }
 ring(center,n.height*1.61,n.dragon?0xff6442:fauna[n.kind][10],.35);tone(270,76,.163,.085,'triangle');
 if(n.kind==='glob'&&!n.small&&!g.ended&&!n.captain&&monsters.length<19){
  g.quota+=2;
  for(let v of [-1,1])spawnMob('web',n.x+v*.774,n.z-v*.531,.68,true)
 }
 if(n.captain){if(g.phase==='infinite'){g.boss=null;g.alarm=n.dragon?'天火散去':'巨兽退潮';g.alarmDetail='战斗继续 · 援助已抵达';g.alarmTime=2.2;dropAt(n,'med');dropAt(n,'plan',50);dropAt(n,'burst');syncGuard()}else finishChallenge(n)}
}
function blastAt(p,dmg,r,color,source,primary=null,shot=null){
 if(RaceProtection.absorb(p,r)||SchoolGuard.target(shot?.parcel,p))return;
 if(source!=='nova')splashCatch(p,r);
 ring(p,r*2.07,color,.37);
 for(let n of monsters.concat(OrbWild.list)){
  if(n.dead||n.captured)continue;
  let v=enemyCenter(n),d=n.giant?GiantArt.gap(n,p):max(0,v.distanceTo(p)-n.radius);
  if(n.dragon)dragonVolumes(n,(q,size)=>{const gap=max(0,q.distanceTo(p)-size);if(gap<d){v=q;d=gap}});
  if((d<r||n===primary)&&(!n.wild||OrbWild.exposed(n,p)))wound(n,dmg*(1-.43*clamp(d/r)),source,n===primary,v);
 }
 for(let i=0;i<13;i++)spark(p,rr(1,7),color);
 if(source==='shell'||source==='jet'){
  const reach=shellReach(r,source==='shell'?shot:null);
  const num=weaponStrain(p,reach,sceneDamage.shellImpulse,shot);
  if(num)award(num*14,'掩体破坏');
  shaking=max(shaking,.066);sfx('impact',.56);
  for(let i=0;i<5;i++)smoke(p.x,p.y,p.z,rr(-1,1),rr(.42,2),rr(-1,1),rr(1.94,4.9),rr(.34,.82),i<3?0xffb738:0xff6242,.68)
 }
}
function relief(){
 if(!guard||guard.free)return;
 if(!vehicle&&neighbor?.rescuedDown>0){
  if(neighbor.walkId){
    if(WalkNet.rescue(neighbor)){sfx('chime');toast('已向 '+neighbor.name+' 伸出援手')}
    return
  }
  neighbor.rescuedDown=0;neighbor.vital=neighbor.life;neighbor.down=0;neighbor.wave=1.41;guard.aided++;if(typeof cityFeat==='function')cityFeat('rescue',1);
  const gain=plusLife(guard,13,'救援');toast('援助成功'+(gain?' · 生命 +'+gain:''));sfx('chime');return
 }
 if(!vehicle&&!neighbor&&!buddy){toast('靠近蓝色标记的市民可邀请同行');return}
 greet();if(buddy)guard.aided++
}
function pulseGuard(){
 if(Online.active||RaceProtection.banned()||SchoolGuard.banned(vehicle||player))return;
 const g=guard;if(!g||g.pulse>0||paused||g.free)return;
 const c=vehicle||player,p=V(c.x,c.y+1,c.z);
 const R=8.2;g.pulse=7*g.coolFactor;g.safe=max(.89,g.safe);
 blastAt(p,26+g.level*4.6,R,0x70eaff,'pulse');
 for(const n of monsters){
   if(n.dead||blip(n,c)>R+n.radius||n.kind==='king'||SchoolGuard.target(n))continue;
   const d=max(.1,blip(n,c));
   n.kx=(n.x-c.x)*14/d;n.kz=(n.z-c.z)*14/d;n.frozen=.93;n.wind=0;n.timer=1.12;
 }
 for(let h of hazards)if(blip(h,c)<5.3&&!h.boss)h.dead=true;
 for(let i=0;i<37;i++){
   let a=i*TAU/37;
   spark(V(p.x+3.1*sin(a),p.y,p.z+3.1*cos(a)),6.45,0x56eaff)
 }
 strain(p,2.07,4.6,true);sfx('vortex',.77);shaking=.085
}
