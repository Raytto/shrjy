// Neutral park creatures have their own IDs, outside patrols, bounties and
// wave counts. Only nearby players receive motion. The room owns life, the
// provoked target, and one damage window per telegraphed counterattack.
// The offline spawn search resolves these clearings on the city geometry.
// Keep the exact clearings in the room to remove per-viewport differences.
const dens=[
 ['slime',-516,-2582],['web',-479,-2460,.013],['moth',-368.784,-2548.327,.368],
 ['web',-1018,-2415,.177],['moth',-820,-2614],
 ['web',-148,-352],['slime',-95,-388],['moth',542,-1448],['slime',478,-1372],
 ['slime',-1752.536,-2817.777],['web',-1867.321,-2684.668],['moth',74,460],['web',-250,524],['slime',-131,1083]
];
// Life, walking speed, height, hit radius, reach, retaliation, hover.
const species={slime:[32,2.47,1.12,.62,1.66,5,0],web:[29,2.5,1.15,.78,1.78,6,0],moth:[41,3.23,1.13,.88,4.4,7,1.18]};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const eye=p=>({x:p.x,y:p.y+1.42,z:p.z});
const centre=n=>({x:n.x,y:n.y+n.height*.55,z:n.z});
const q=x=>Math.round(x*100)/100;
const near=(p,n)=>Math.abs(p.x-n.x)<118&&Math.abs(p.z-n.z)<118;
const cards={
 slime:['slime','果冻史莱姆',0x23d7b2],web:['spider','斑点蛛',0x8246c0],
 moth:['bee','电翅蜂',0xf2a72e],pup:['pup','棘背兽',0x18af8e],
 glob:['glob','泡沫妖',0x33d5c3],ram:['ram','铸角犀',0xd95737],
 fish1:['fish1','泡泡鳐',0x43d7e7],fish2:['fish2','灯笼团子',0xffa64b]
};
export function wildlife(ctx,{life,street,free,creatures,kinds,damage}){
 const animals=dens.map(([kind,x,z,y=0],j)=>{
   const [hp,speed,height,radius,reach,harm,air]=species[kind];
   return {id:j+1,kind,home:{x,z},x,z,y:y+air,a:j*2.4,hp,top:hp,speed,height,radius,reach,harm,
     target:null,until:0,cool:0,stop:0,reset:0,wind:null,quiet:0,watchers:new Set()}
 });
 const user=new WeakMap();
 let last=0,swing=0,allySerial=0,displayAt=0;
 function row(n){
   const w=n.wind;
   return [n.id,q(n.x),q(n.y),q(n.z),q(n.a),n.hp,n.target?.slot??-1,n.stop,
     ...(w?[w.id,w.due,w.x,w.y,w.z]:[])]
 }
 function refresh(n,t){
   if(n.reset&&n.reset<=t){
     n.hp=n.top;n.reset=0;n.x=n.home.x;n.z=n.home.z;n.watchers.clear()
   }
 }
 function init(p){
   const t=ctx.clock();
   for(const n of animals)refresh(n,t);
   user.set(p,{seq:user.get(p)?.seq||0,pets:[],frame:'',poseAt:0});
   return {seq:user.get(p).seq,dens:animals.map(n=>[n.kind,n.home.x,n.home.z,...row(n)])}
 }
 function leave(p){
   if(user.has(p)){user.get(p).pets.length=0;user.get(p).frame=''}
   for(const n of animals){
     n.watchers.delete(p);
     if(n.target===p)n.target=n.wind=null
   }
 }
 function advance(session,m){
   if(!session||!Number.isSafeInteger(m.seq)||m.seq<=session.seq)return false;
   session.seq=m.seq;return true
 }
 function publish(n,data={}){
   const packet={t:'field.wild',a:row(n),...data};
   for(const p of ctx.players.values())if(free(p)&&near(p,n))ctx.send(p,packet)
 }
 function visible(a,b){
   return !ctx.ward?.hit(a,b)&&!ctx.school?.hit(a,b)&&street.visible(a,b)
 }
 function accessible(p,n,limit){
   if(!n||!n.hp||!free(p)||p.reading||ctx.ward?.inside(p)||ctx.ward?.inside(n)||ctx.school?.inside(p))return false;
   const a=eye(p),b=centre(n),d=dist(p,n);
   if(d>limit||Math.abs(a.y-b.y)>Math.min(limit,64))return false;
   if(!p.ride&&d>3.8&&(n.x-p.x)*Math.sin(p.a)-(n.z-p.z)*Math.cos(p.a)<d*.57)return false;
   return visible(a,b)
 }
 function disable(n,t){
   n.wind=n.target=null;n.reset=t+90000;n.until=n.stop=0
 }
 function wound(n,p,power,t,k){
   const loss=Math.min(n.hp,Math.max(1,Math.round(power)));
   n.hp-=loss;
   if(!n.hp)disable(n,t);
   else{
     if(n.target!==p){n.target=p;n.wind=null;n.cool=t+360}
     n.until=t+12800;
     if(k==='glaze'||k==='bolt'){n.stop=t+700;n.wind=null}
   }
   publish(n,{by:p.slot,loss})
 }
 // fire() calls this only after the normal ammo, sequence, range,
 // firing-rate and race-shield checks have accepted the shot.
 function shot(p,m,k,power,radius,t){
   if(!Array.isArray(m.wild)||m.wild.length>animals.length)return;
   const seen=new Set();
   for(const id of m.wild){
     if(!Number.isInteger(id)||seen.has(id))continue;
     seen.add(id);
     const n=animals[id-1];
     if(!accessible(p,n,100))continue;
     const direct=id===m.mainWild&&m.hit==null&&m.rival==null,b=centre(n);
     const d=Math.hypot(m.x-b.x,m.y-b.y,m.z-b.z);
     if(!Number.isFinite(d)||d>n.radius+(direct?1.09:radius+.17))continue;
     if(!direct&&(!radius||!visible(m,b)))continue;
     wound(n,p,power*(direct?1:.58),t,k)
   }
 }
 function punch(p,m,t){
   const n=Number.isInteger(m.mainWild)&&animals[m.mainWild-1];
   if(!advance(user.get(p),m)||!accessible(p,n,3.83)||p.ride||Math.abs(n.y-p.y)>2.55)return;
   life.shoot(p,t);wound(n,p,24,t,'fist')
 }
 // Patrol and den numbers overlap. Always resolve in the requested namespace.
 function target(type,id,t){
   if(!Number.isSafeInteger(id)||id<1)return null;
   const wild=type==='wild',n=wild?animals[id-1]:type==='enemy'?creatures?.get(id):null;
   if(!n||n.id!==id||n.camp!=null||n.captain||n.giant||n.dragon||n.ally||!(n.hp>0)||(!wild&&n.until&&n.until<t)||
      !Object.hasOwn(cards,n.kind)||(!wild&&!Object.hasOwn(kinds,n.kind)))return null;
   const pos=wild?n:{x:n.x,y:n.y+(n.kind==='moth'?2.4:0),z:n.z,height:kinds[n.kind][2],hp:n.hp};
   return {n,pos,wild,top:wild?n.top:kinds[n.kind][0]}
 }
 // The inventory module checks slots, consumes a ball and settles exactly
 // one of these two closures during the same room action. Never give loot
 // or kill credit for removing an otherwise healthy street patrol.
 function orbTarget(p,m,t,protectedTarget=null){
   if(!free(p)||p.ride||p.reading||!user.has(p))return null;
   const a=target(m.type,m.id,t);
   if(!a||Math.hypot(dist(p,a.pos),eye(p).y-centre(a.pos).y)>33)return null;
   if(ctx.school?.inside(p)||ctx.school?.hit(p,a.pos))return protectedTarget;
   if(!accessible(p,a.pos,33))return null;
   const {n,wild,top}=a,[id,name,color]=cards[n.kind];
   let live=true;
   function consume(){
     if(!live)return false;
     live=false;return target(m.type,m.id,t)?.n===n&&!ctx.school?.inside(p)&&!ctx.school?.hit(p,n)
   }
   return {item:{id,name,color,kind:n.kind,group:'mob'},chance:.66+.29*(1-Math.min(1,n.hp/top)),
     take(){
       if(!consume())return false;
       if(!wild)return creatures.delete(n.id);
       n.hp=0;disable(n,t);publish(n,{caught:true});return true
     },
     fail(){
       if(!consume())return;
       if(wild)wound(n,p,4,t,'orb');else damage(n,p,4,t)
     }}
 }
 function prune(p,s){
   if(!s?.pets.length)return;
   for(let i=s.pets.length-1;i>=0;i--){
     const a=s.pets[i];
     if(!free(p)||Math.hypot(p.x-a.x,p.z-a.z,p.y-a.y)>50.7)s.pets.splice(i,1)
   }
 }
 function orbAlly(p,item,dst,t){
   const session=user.get(p);
   if(!session||!free(p)||p.ride||item?.group!=='mob'||!Object.hasOwn(cards,item.kind))return null;
   const [x,y,z]=Array.isArray(dst)?dst:[dst?.x,dst?.y,dst?.z];
   if(![x,y,z,t].every(Number.isFinite)||Math.hypot(x-p.x,z-p.z,y-p.y)>50)return null;
   prune(p,session);
   const id=++allySerial;
   const kind=item.kind,air=kind==='moth'?1.18:kind==='fish1'?.89:kind==='fish2'?.69:0;
   session.pets.push({id,x,y,z,home:{x,y,z},kind,last:t,next:t+570,pose:{x,y:y+air,z,a:0,t}});
   if(session.pets.length>3)session.pets.shift();
   return id
 }
 function assist(p,m,t,s){
   if(!advance(s,m)||!Number.isSafeInteger(m.allyId))return;
   prune(p,s);
   const a=s.pets.find(q=>q.id===m.allyId);
   if(!a||t<a.next)return;
   const b=target(m.type,m.id,t);
   if(!b||ctx.ward?.inside(b.pos)||ctx.school?.inside(p)||ctx.school?.hit(p,b.pos))return;
   const ranged=a.kind==='moth'||a.kind==='fish1'||a.kind==='fish2',pos={x:m.ax,y:m.ay,z:m.az};
   if(![pos.x,pos.y,pos.z].every(Number.isFinite)||
     dist(pos,a.home)>18.5||Math.abs(pos.y-a.home.y)>4||
     dist(pos,a)>6.25*(t-a.last)/1000+.71||dist(pos,p)>50.2||
     dist(pos,b.pos)>(ranged?10.06:3.29)||Math.abs(pos.y-b.pos.y)>4.1||
     dist(b.pos,a.home)>18.5||dist(b.pos,p)>51||
     !visible({x:pos.x,y:pos.y+.64,z:pos.z},centre(b.pos))||
     !visible({x:a.home.x,y:a.home.y+1.18,z:a.home.z},centre(b.pos)))return;
   const hitAt=centre(b.pos);
   Object.assign(a,pos,{last:t,next:t+(ranged?1320:1030),pose:{...pos,t,
     a:Math.atan2(hitAt.x-pos.x,hitAt.z-pos.z)},strike:[t,q(hitAt.x),q(hitAt.y),q(hitAt.z)]});
   const hit=a.kind==='fish2'?11:ranged?8:a.kind==='slime'?7:9;
   if(b.wild)wound(b.n,p,hit,t,'ally');else damage(b.n,p,hit,t)
 }
 // A nearby viewer sees the pet but never runs its AI. These poses cannot
 // change the creature's combat location, cooldown or approved strike.
 function pose(s,m,t){
   if(!s.pets.length||t<s.poseAt||!Array.isArray(m.a)||m.a.length>3)return;
   s.poseAt=t+225;
   for(const v of m.a){
     if(!Array.isArray(v)||v.length!==5||!v.every(Number.isFinite))continue;
     const [id,x,y,z,a]=v,n=s.pets.find(o=>o.id===id);
     if(!n||Math.abs(a)>7||Math.hypot(x-n.home.x,z-n.home.z)>18.5||Math.abs(y-n.home.y)>4||
       Math.hypot(x-n.pose.x,z-n.pose.z)>6.3*(t-n.pose.t)/1000+.82)continue;
     n.pose={x,y,z,a,t}
   }
 }
 function spectators(active,t){
   if(t<displayAt)return;
   displayAt=t+244;
   const models=[];
   for(const p of active)for(const n of user.get(p)?.pets||[]){
     const v=n.pose;
     models.push({p,v,row:[n.id,n.kind,q(v.x),q(v.y),q(v.z),q(v.a),
       ...(n.strike&&t-n.strike[0]<620?n.strike:[])]})
   }
   for(const p of active){
     const s=user.get(p);
     if(!s||!models.length&&!s.frame)continue;
     const seen=[];
     for(const m of models){
       if(m.p===p||Math.abs(m.v.y-p.y)>24)continue;
       const d=(p.x-m.v.x)**2+(p.z-m.v.z)**2;
       if(d<64*64)seen.push({d,row:m.row})
     }
     if(seen.length>8)seen.sort((a,b)=>a.d-b.d);
     const a=seen.slice(0,8).map(o=>o.row);
     const frame=a.length?JSON.stringify(a):'';
     if(frame===s.frame)continue;
     s.frame=frame;ctx.send(p,{t:'field.wildAllies',a})
   }
 }
 function action(p,m,t){
   const n=Number.isInteger(m.id)&&animals[m.id-1],session=user.get(p);
   if(!session||!free(p))return;
   // Owner may leave by car while the idle animal has already walked back
   // from its last strike. Retire only a pet actually bound to this player.
   if(m.t==='field.wildPose'&&Number.isSafeInteger(m.gone)){
     const i=session.pets.findIndex(v=>v.id===m.gone);
     if(i!==-1)session.pets.splice(i,1);
     return
   }
   if(p.ride||p.reading||ctx.ward?.inside(p))return;
   if(m.t==='field.wildPose')return pose(session,m,t);
   if(m.t==='field.wildAssist')return assist(p,m,t,session);
   if(!n)return;
   if(m.t==='field.wildReply'){
     const w=n.wind;
     if(!w||m.swing!==w.id||n.target!==p||p.shift!==w.shift||t<w.due-80||t>w.due+760)return;
     n.wind=null;n.cool=t+2210;
     if(ctx.school?.inside(p)||ctx.school?.hit(n,w)||ctx.school?.hit(n,p))return;
     if(dist(p,w)<1.39&&dist(p,n)<n.reach+.87&&Math.abs(p.y-w.y)<1.18&&
       !life.protectedNow(p,t)&&!ctx.ward?.inside(n)&&visible(centre(n),eye(p))){
       life.hurt(p,n.harm,n,t)
     }
     publish(n,{strike:[w.x,w.y,w.z]});return
   }
 }
 function step(n,p,t,dt){
   const d=dist(n,p);
   if(n.stop>t)return;
   n.a=Math.atan2(p.x-n.x,p.z-n.z);
   if(n.wind){
     if(t>n.wind.due+760){n.wind=null;n.cool=t+1480}
     return
   }
   const clear=visible(centre(n),eye(p));
   if(clear&&d<n.reach&&t>=n.cool){
     n.wind={id:++swing,due:t+560,x:p.x,y:p.y,z:p.z,shift:p.shift};return
   }
   if(clear&&d<n.reach*.72)return;
   const amount=Math.min(n.speed*dt,d);
   for(const angle of [n.a,n.a+.87,n.a-.87]){
     const x=n.x+amount*Math.sin(angle),z=n.z+amount*Math.cos(angle);
     if(street.blocked(x,z,n.y+.42,n.radius*.51)||Math.hypot(x-n.home.x,z-n.home.z)>36)continue;
     n.x=x;n.z=z;break
   }
 }
 function tick(t,active){
   if(t-last<120)return;
   const dt=Math.min(.32,(t-last)/1000);last=t;
   for(const p of active)prune(p,user.get(p));
   spectators(active,t);
   for(const n of animals){
     refresh(n,t);
     const p=n.target;
     if(p&&(!free(p)||p.ride||p.reading||ctx.players.get(p.id)!==p||t>n.until||
       dist(n.home,p)>38||Math.abs(n.y-p.y)>3.1||life.protectedNow(p,t)||ctx.school?.inside(p)||ctx.school?.hit(n,p))){
       n.target=n.wind=null
     }
     const current=new Set();
     let close=false;
     for(const viewer of active)if(near(viewer,n)){
       current.add(viewer);if(dist(viewer,n)<8)close=true
     }
     if(n.target){step(n,n.target,t,dt);n.quiet=t+2200}
     else if(n.hp&&dist(n,n.home)>2.05){
       n.a=Math.atan2(n.home.x-n.x,n.home.z-n.z);
       const d=Math.min(dt*n.speed*.69,dist(n,n.home));
       n.x+=d*Math.sin(n.a);n.z+=d*Math.cos(n.a);n.quiet=t+550
     }else if(n.hp&&current.size&&!close&&t>=n.quiet){
       // A quiet den uses a small shared patrol. No remote idle traffic.
       const a=t*.00047+2.4*n.id,x=n.home.x+1.71*Math.sin(a),z=n.home.z+1.43*Math.cos(a);
       n.a=Math.atan2(x-n.x,z-n.z);
       const d=Math.min(.37,Math.hypot(x-n.x,z-n.z));
       if(!street.blocked(x,z,n.y+.19,n.radius*.57)){
         n.x+=d*Math.sin(n.a);n.z+=d*Math.cos(n.a)
       }
       n.quiet=t+410
     }else if(n.quiet&&t>=n.quiet)n.quiet=0;
     if(current.size){
       const msg={t:'field.wild',a:row(n)},pose=JSON.stringify(msg.a);
       for(const viewer of current)if(pose!==n.pose||!n.watchers.has(viewer))ctx.send(viewer,msg);
       n.pose=pose
     }
     n.watchers=current
   }
 }
 return {init,leave,shot,punch,action,tick,orbTarget,orbAlly}
}
