// The room shares wildlife separately from scored patrols. Its den number
// is never a patrol ID, an ally ID or an account ID. A shot describes a
// contact only. No predicted hit, kill, capture or recoil changes life.
const shared=new Map(),visitors=new Map();
let activeWild=false,actionSerial=0,nextPose=0;
function disconnect(){
  activeWild=false;shared.clear();allies.length=0;visitors.clear();nextPose=0
}
function connect(config){
  disconnect();
  if(!config)return;
  activeWild=true;actionSerial=config.seq;list.length=0;
  for(const [kind,homeX,homeZ,...row] of config.dens){
    const n=creature(kind,homeX,0,homeZ,true);
    n.den=row[0];shared.set(n.den,n);apply({a:row},true)
  }
}
function apply(m,snap=false){
  const [id,x,y,z,a,hp,target,stop,swing=0,due=0,tx,ty,tz]=m.a;
  const n=shared.get(id);if(!n)return;
  if(snap||n.dead&&hp>0||hypot(n.x-x,n.z-z)>4.1)Object.assign(n,{x,y,z,a});
  if(m.loss&&n.hp>hp&&!n.dead){
    const v=enemyCenter(n);
    n.hurt=.15;spark(v,2.8,n.color);spark(v,2.1,0xfff3c5);
    if(m.by===Online.me?.slot){
      hitTick=now+.173;impactNumber(n,m.loss,0,{down:!hp,color:'#fff6c1'});
      guard.lastTarget=n;guard.tag=1.82;
      if(!hp)OrbTeam.reward(n)
    }
    if(!hp)ring(v,n.height*1.8,n.color,.39)
  }
  if(m.strike){
    const p=V(...m.strike);p.y+=.67;
    if(n.air)trace(enemyCenter(n),p,0xffb04e,.21,.064);
    n.hit=.29;ring(p,1.08,0xffc369,.22)
  }
  n.hp=hp;n.dead=hp<=0;n.captured=!!m.caught;
  n.peer={x,y,z,a,target,stop,swing,due};
  n.alert=target>=0?1:0;n.wind=0;
  if(swing){n.tx=tx;n.ty=ty;n.tz=tz;n.wind=n.windTotal}
  if(!n.dead&&!list.includes(n))list.push(n);
  if(n.dead&&list.includes(n))list.splice(list.indexOf(n),1)
}
function animate(n,c,dt){
  const r=n.peer,t=Online.serverNow;
  if(!r)return;
  const d=hypot(n.x-r.x,n.z-r.z),f=min(1,dt*14);
  n.x=mix(n.x,r.x,f);n.z=mix(n.z,r.z,f);
  const a=r.target<0&&blip(n,c)<6.8?atan2(c.x-n.x,c.z-n.z):r.a;
  n.a+=ang(n.a,a)*min(1,dt*10);
  n.y=mix(n.y,r.y+(n.air?.086*sin(n.age*3.53+n.id):0),f);
  n.walk+=dt*(.88+min(8,d*21));n.pace=min(1,d*4);
  n.frozen=max(0,(r.stop-t)/1000);n.alert=r.target>=0?1:0;
  n.wind=r.swing?clamp((r.due-t)*.001,.001,n.windTotal):0;
  if(r.swing&&r.target===Online.me?.slot&&r.swing!==n.replied&&t>=r.due){
    n.replied=r.swing;
    // The target confirms its own exposure on the physical client mesh.
    // The room still checks the locked point, life, shift and deadline.
    if(!vehicle&&!player.swim&&!player.fly&&Online.connected&&Online.me.hp>0&&
      hypot(c.x-n.tx,c.z-n.tz)<1.39&&!SchoolGuard.crossing(n,c)&&sight(enemyCenter(n),V(c.x,c.y+.89,c.z)))
      Online.send({t:'field.wildReply',id:n.den,swing:r.swing})
  }
}
function proposal(k,p,target,rival){
  if(!activeWild||Online.arena||Online.me?.activity)return;
  const direct=!rival&&target?.wild?target.den:null;
  const radius=RaceWard.radius(k),wild=direct?[direct]:[];
  if(radius)for(const n of list){
    if(!n.den||n.dead||n.den===direct)continue;
    const v=enemyCenter(n);
    if(v.distanceTo(p)<radius+n.radius&&!SchoolGuard.crossing(p,v)&&sight(p,v)&&exposed(n))wild.push(n.den)
  }
  return wild.length?{mainWild:direct,wild}:null
}
function assistTarget(n,t){
  if(!activeWild||!Online.connected||Online.arena||!n.item?.allyId)return;
  Online.send({t:'field.wildAssist',seq:++actionSerial,allyId:n.item.allyId,
    type:t.wild?'wild':'enemy',id:t.wild?t.den:t.id,ax:n.x,ay:n.y,az:n.z})
}
// The observer's copies are render-only. No shot, ball, ward, ally limit or
// damage calculation enumerates visitors. Only the room confirms a strike.
function peers(m){
  if(!activeWild||!Array.isArray(m.a))return;
  const seen=new Set();
  for(const [id,kind,x,y,z,a,stamp,tx,ty,tz] of m.a){
    if(!def(kind))continue;
    seen.add(id);
    let n=visitors.get(id);
    if(!n){
      n=creature(kind,x,y,z,false);n.y=y;n.a=a;
      visitors.set(id,n)
    }
    n.pose={x,y,z,a};
    if(stamp&&stamp!==n.strike){
      n.strike=stamp;n.hit=.28;
      const to=V(tx,ty,tz);
      if(n.air)trace(enemyCenter(n),to,n.color,.18,.052);
      else ring(to,.79,n.color,.23)
    }
  }
  for(const id of visitors.keys())if(!seen.has(id))visitors.delete(id)
}
function watchPeers(dt){
  if(!activeWild)return;
  for(const n of visitors.values()){
    const p=n.pose,d=hypot(n.x-p.x,n.z-p.z),f=d>3?1:min(1,dt*9.4);
    n.x=mix(n.x,p.x,f);n.y=mix(n.y,p.y,f);n.z=mix(n.z,p.z,f);
    n.a+=ang(n.a,p.a)*min(1,dt*10);n.age+=dt;
    n.walk+=dt*(.91+min(9,d*7));n.pace=min(1,d*2.6);
    n.hit=max(0,n.hit-dt);n.spawn=max(0,n.spawn-dt)
  }
  if(!allies.length||!Online.peers.size||vehicle)return;
  nextPose-=dt;if(nextPose>0)return;
  nextPose=.32;
  const q=x=>round(x*100)/100;
  Online.send({t:'field.wildPose',a:allies.map(n=>[n.item.allyId,q(n.x),q(n.y),q(n.z),q(atan2(sin(n.a),cos(n.a)))])})
}
