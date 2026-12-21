import {saturdayRules} from './saturday-rules.mjs';

// One transient scene per street. Only motor owns loans and seats. No
// progress is awarded, billed or written into a player's persistent data.
export default function saturday(ctx){
 const rules=saturdayRules(),s=rules.initial(),watching=new Set();
 const held=new WeakMap(),last=new WeakMap();
 const {players,send,clock,notice}=ctx;
 let next=0,ambient=0;
 const actor=p=>({id:p.id,x:p.x,y:p.y,z:p.z,a:p.a,roll:p.driveRoll||0,
   passenger:p.ride?.seat>0,style:p.ride?.seat===0?p.ride.style:-1,transit:!!p.transit,hour:ctx.dayHour?.()});
 const playing=p=>!!p.started&&p.hp>0&&!p.activity&&!p.hidden&&!p.disconnected;
 const clear=p=>{watching.delete(p);send(p,{t:'saturday.clear'})};
 function sync(force=false){
  const t=clock();
  if(!force&&t<next)return;
  next=t+170;
  const bystanders=force||t>=ambient;
  if(bystanders)ambient=t+690;
  let packet;
  for(const p of players.values()){
   const joined=!!rules.member(s,p.id);
   if(!joined&&!bystanders&&s.members.length)continue;
   if(!s.members.length||!playing(p)||!joined&&!(rules.localParty(s,p)||rules.near(s.truck,p,160))){
    if(watching.has(p))clear(p);
    continue
   }
   // Round positions once for the whole room. Never include a player object,
   // their live account state, unrelated passengers or a private car.
   packet??=JSON.stringify({t:'saturday.state',scene:s},(key,v)=>
     typeof v==='number'&&!Number.isInteger(v)?Math.round(v*1000)/1000:v);
   watching.add(p);send(p,packet,!force)
  }
 }
 function leave(p){
  held.delete(p);last.delete(p);
  if(watching.has(p))clear(p);
  if(rules.leave(s,p.id)){
   ctx.modules.motor?.weekendDrop?.(p);
   sync(true)
  }
 }
 function handle(p,m){
  if(m.t==='saturday.leave')return leave(p);
  if(!playing(p)||p.transit||p.ride?.seat>0)return;
  const t=clock(),a=actor(p);
  if(m.t==='saturday.hold'){
   if(s.pot.holder===p.id&&!held.has(p))held.set(p,t);
   return
  }
  if(m.t==='saturday.cancel'){held.delete(p);return}
  if(m.t!=='saturday.action'||typeof m.a!=='string'||m.a.length>12)return;
  if(t-(last.get(p)??-1000)<80)return;
  last.set(p,t);
  const duration=Math.min(2,Math.max(0,t-(held.get(p)??t))/1000);
  held.delete(p);
  if(!rules.choices(s,a).some(q=>q.a===m.a))return notice(p,'位置变了，靠近目标后再试。');
  if(!rules.member(s,p.id)&&s.members.length>=8)return notice(p,'八个工位坐满了，等一哈。');
  const style=m.a==='bike'?15:m.a==='van'?35:null;
  if(style!==null&&!ctx.modules.motor?.weekendRide?.(p,style))return notice(p,'先结束订单，下车后在空地借活动车。');
  if(!rules.action(s,a,m.a,duration)){
   if(style!==null)ctx.modules.motor.weekendDrop(p);
   return
  }
  sync(true)
 }
 function tick(dt){
  if(!s.members.length)return;
  const people=new Map();
  for(const m of s.members){
   const p=players.get(m.id);
   if(!p){rules.leave(s,m.id);continue}
   if(!playing(p)){leave(p);continue}
   people.set(p.id,actor(p))
  }
  if(!s.members.length)return;
  rules.tick(s,dt,people);sync()
 }
 function resume(p){clear(p)}
 return {handle,tick,leave,disconnect:leave,resume,playing:p=>!!rules.member(s,p.id)}
}
