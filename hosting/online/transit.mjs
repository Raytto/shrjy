import {randomBytes} from 'node:crypto';
import {metro,fixed,bays} from './transit-map.mjs';

// The wire carries stop numbers, never a destination transform. Manual
// elevator doors can face different ways on different floors. Procedural
// ones share the same shaft footprint at every stop.
const cabins=new Map(),shafts=new Map();
const key=(b,n)=>b+'/'+n;
for(const row of fixed){
 const [b,n,l,x,z,reach,px,y,pz,a,layer]=row;
 const id=key(b,n);
 if(!cabins.has(id))cabins.set(id,new Map());
 cabins.get(id).set(l,{x,z,reach,px,y,pz,a,layer})
}
for(const row of bays)shafts.set(key(row[0],row[1]),row);
function stop(generated,id,l){
 if(!generated)return cabins.get(id)?.get(l);
 const s=shafts.get(id);
 if(!s)return;
 const [,,first,x,z,px,pz,a,ys,layers]=s,i=l-first;
 if(i>=0&&i<ys.length)return {x,z,reach:2.43,px,y:ys[i],pz,a,layer:layers[i]}
}
const valid=Number.isSafeInteger;
const near=(p,x,z,r)=>Math.hypot(p.x-x,p.z-z)<=r;
const free=p=>p.started&&p.hp>0&&!p.ride&&!p.activity&&!p.disconnected&&!p.hidden;
const firstHop=9500,followingHop=19000;

export default function transit(ctx){
 const denied=(p,why)=>ctx.send(p,{t:'transit.denied',why});
 function usable(b,layer=1){
   const world=ctx.modules?.rubble;
   return !world?.down?.(b)&&(world?.levels?.(b)??Infinity)>=layer
 }
 function lift(p,m,now){
   if(!free(p)||p.transit)return denied(p,'请先下车并结束当前活动');
   if(![m.b,m.shaft,m.from,m.to].every(valid)||typeof m.generated!=='boolean'||m.from===m.to)return denied(p,'请重新选择楼层');
   const id=key(m.b,m.shaft);
   const from=stop(m.generated,id,m.from),to=stop(m.generated,id,m.to);
   if(!from||!to||!near(p,from.x,from.z,from.reach+.95)||Math.abs(p.y-from.y)>1.31)return denied(p,'请靠近这部电梯再选层');
   if(!usable(m.b,Math.max(from.layer,to.layer)))return denied(p,'楼层受损，请换一层');
   if(now<(p.liftReady||0))return denied(p,'电梯正在开门，请稍后再试');
   if(!ctx.teleport(p,to.px,to.y+.008,to.pz,to.a))return denied(p,'该楼层暂不可达');
   p.liftReady=now+420;
   ctx.send(p,{t:'transit.floor',level:m.to})
 }
 function ticket(p,resume=false,why=''){
   const {id,i,j,dir}=p.transit;
   ctx.send(p,{t:'transit.metro',id,i,j,dir,resume,why})
 }
 function enter(p,m){
   if(p.transit)return ticket(p,true);
   if(!free(p))return denied(p,'请先下车并结束当前活动');
   const {i,j}=m,door=valid(i)&&valid(j)&&metro[i]?.[j];
   if(!door||!near(p,door[1],door[2],5.75)||Math.abs(p.y-door[4])>4.45)return denied(p,'请靠近地铁口再进站');
   if(!usable(door[0]))return denied(p,'站口受损，换一个入口试试');
   p.transit={id:randomBytes(8).toString('hex'),i,j,dir:0,at:0};
   ticket(p)
 }
 function correct(p){
   p.transit.dir=0;
   ticket(p,false,'行程未能确认，已返回上次停靠的站台')
 }
 function alight(p,s,i,now){
   // Local trains have a 20 s cycle, including 9 s at the platform. A
   // passenger can catch a train just before the doors close. Additional
   // stations each require a full cycle. Allow some jitter at each end.
   if(!s.dir||!valid(i)||!metro[i])return correct(p);
   const stops=(i-s.i)*s.dir;
   if(stops<0||stops>0&&now-s.at<firstHop+(stops-1)*followingHop)return correct(p);
   if(stops)s.j=0;
   s.i=i;s.dir=0;s.at=0
 }
 function exit(p,s,m){
   if(s.dir||s.i!==m.i)return correct(p);
   const doors=metro[s.i];
   // The platform can select a different gate at this confirmed stop.
   // Ignore unknown indices and always resolve coordinates on the server.
   const usual=(valid(m.j)&&doors[m.j])||doors[s.j];
   const open=usable(usual[0])?usual:doors.find(q=>usable(q[0]));
   // Even if the whole station collapsed while the train was in transit,
   // let the player out on the same station's street side, past the shell.
   const [,,,x,y,z,a]=open||usual;
   const away=open?0:5.5;
   if(!ctx.teleport(p,x+Math.sin(a)*away,y,z-Math.cos(a)*away,a))return denied(p,'出站暂不可用，请稍后再试');
   p.transit=null;
   ctx.send(p,{t:'transit.surface',i:s.i,j:doors.indexOf(open||usual),emergency:!open})
 }
 function handle(p,m){
   const now=ctx.clock();
   if(m.t==='transit.enter')return enter(p,m);
   if(m.t==='transit.lift')return lift(p,m,now);
   const s=p.transit;
   if(!s||s.id!==m.id||p.disconnected)return;
   if(m.t==='transit.exit')return exit(p,s,m);
   if(m.t==='transit.board'){
     if(s.dir||m.i!==s.i||![1,-1].includes(m.dir)||!metro[s.i+m.dir])return correct(p);
     s.dir=m.dir;s.at=now
   }else if(m.t==='transit.alight')alight(p,s,m.i,now)
 }
 function resume(p){
   if(p.transit)ticket(p,true);
   else ctx.send(p,{t:'transit.surface',resume:true})
 }
 function leave(p){
   p.transit=null;delete p.liftReady
 }
 return {handle,resume,leave}
}
