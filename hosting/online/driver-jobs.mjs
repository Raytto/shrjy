// City ride requests belong to the authenticated driver, never the vehicle.
// The client chooses a quote ID; the room supplies both stops and the fare.
import {randomUUID} from 'node:crypto';
import {driverStops} from './driver-stops.mjs';

const names=['小林','冯师傅','夏夏','陈同学','周嬢嬢','何老师','徐工','阿宁','小满','安安','方叔','苏姐'];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const quoteTTL=120000,stopMs=500,stopRadius=12,reconnectMs=5000;
const nearby=(p,q)=>dist(p,q)<=stopRadius&&Math.abs(p.y-q.y)<=3.5;
const routeName=j=>j.from.name+' → '+j.to.name;

function quotes(p){
 const stops=driverStops.slice().sort((a,b)=>dist(a,p)-dist(b,p));
 const west=dist(driverStops[0],p)<65;
 const nickname=Math.floor(Math.random()*names.length);
 const offers=[];
 // Three different journeys from the nearest curbs. In D4 the first one is
 // a straight introductory drive; longer rides are never priced by detours.
 for(const [i,length] of [200,720,1900].entries()){
   const from=west&&i===0?driverStops[0]:stops[i]&&dist(p,stops[i])<520?stops[i]:stops[0];
   const dest=stops.filter(s=>s!==from&&!offers.some(o=>o.to===s)&&dist(from,s)>90)
     .sort((a,b)=>Math.abs(dist(from,a)-length)-Math.abs(dist(from,b)-length));
   const to=west&&i===0?driverStops[1]:dest[0];
   if(!to)continue;
   const fee=Math.min(2400,5*Math.round((76+.56*dist(from,to))/5));
   offers.push({id:randomUUID(),from,to,name:names[(nickname+i)%names.length],avatar:(nickname+i)%6,fee})
 }
 return offers
}

export function driverJobs(ctx,{rideOf,fareCar,publish,plans}){
 const active=new Map(),lists=new WeakMap(),commands=new WeakMap(),missed=new WeakMap();
 const {clock=Date.now,send}=ctx;
 const driving=p=>active.has(p);
 function start(p){
   return {offers:[],job:active.get(p)?.job||null}
 }
 function reply(p,error){
   const view=start(p);
   if(!view.job)view.offers=lists.get(p)?.offers||[];
   send(p,{t:'motor.driver',...view,...(error?{error}:{})})
 }
 function conflict(p){
   if(!p.started||p.hp<=0||p.disconnected||p.hidden)return '回到街区后再接单';
   if(p.activity||p.transit)return '请先结束当前活动或行程';
   if(p.data.field?.job)return '请先结束跑腿任务';
   if(ctx.modules?.field?.eating?.(p))return '请先吃完手里的食物';
   if(fareCar(p)||rideOf(p)?.cab)return '请先结束叫车行程';
   if(rideOf(p)?.weekend)return '请先归还活动用车再接单';
   if(p.ride&&p.ride.seat!==0)return '请先下车或坐到驾驶位';
   return ''
 }
 function clear(p){
   const state=active.get(p);
   if(!state)return;
   active.delete(p);
   const {car,seat,tag}=state;
   // No index-based blanket cleanup: a real passenger may now own a seat.
   if(car&&car.people[seat]===tag){
     car.people[seat]=null;
     publish(car)
   }
   return state.job
 }
 function cancel(p,reason){
   if(!clear(p))return;
   if(p.disconnected&&reason)missed.set(p,{error:reason});
   else reply(p,reason)
 }
 function disconnect(p){
   lists.delete(p);
   const s=active.get(p);
   if(!s)return;
   // Hold the reservation but do not let a broken socket finish a stop.
   s.waiting=null;s.returnBy=clock()+reconnectMs
 }
 function expire(p,s,now){
   if(!s.returnBy||now<s.returnBy)return false;
   const job=clear(p);
   missed.set(p,{expiredFare:job.fee,error:'断线超时，网约车订单已取消，未结算 ¥'+job.fee});
   return true
 }
 function resume(p){
   const s=active.get(p),now=clock();
   // Check the deadline here too: reconnect can beat the next room tick.
   if(s?.returnBy&&!expire(p,s,now)){
     s.returnBy=0;s.last=now
   }
   const info={...start(p),...missed.get(p)};
   missed.delete(p);
   return info
 }
 function leave(p){
   clear(p);lists.delete(p);commands.delete(p)
 }
 function handle(p,m){
   if(ctx.players.get(p.id)!==p)return;
   const now=clock();
   let burst=commands.get(p);
   if(!burst||now-burst.at>=1000){burst={at:now,n:0};commands.set(p,burst)}
   if(++burst.n>8){if(burst.n===9)reply(p,'操作频繁，请稍后再试');return}
   const state=active.get(p);
   if(m.action==='cancel'){
     if(!state)return reply(p);
     if(m.id!=null&&m.id!==state.job.id)return reply(p,'该订单已结束');
     return cancel(p)
   }
   if(m.action!=='list'&&m.action!=='accept')return reply(p,'无效的订单操作');
   if(state)return reply(p,m.action==='accept'&&m.id!==state.job.id?'请先完成当前订单':'');
   const blocked=conflict(p);
   if(blocked)return reply(p,blocked);
   const list=lists.get(p);
   if(m.action==='list'){
     if(!list||now-list.at>=1500||dist(p,list)>250)
       lists.set(p,{at:now,x:p.x,z:p.z,offers:quotes(p)});
     return reply(p)
   }
   const selected=list?.offers.find(o=>o.id===m.id);
   const stale=list&&(now-list.at>quoteTTL||dist(p,list)>500);
   if(!selected||stale){
     if(stale)lists.delete(p);
     return reply(p,'订单已失效，请重新获取')
   }
   const car=rideOf(p);
   if(p.ride&&(!car||car.people[0]!==p.id||!car.hp||car.fuel<=0||car.people.indexOf(null,1)<0))
     return reply(p,'请驾驶有空余乘客座位的车辆');
   if(p.cash+selected.fee>2e9)return reply(p,'余额即将达到上限，暂时无法接单');
   const job={...selected,stage:'pickup',accepted:now,started:0};
   lists.delete(p);plans.delete(p);
   active.set(p,{job,shift:p.shift,waiting:null});
   reply(p)
 }
 function owns(p,c){
   return c&&!c.cab&&!c.weekend&&c.hp>0&&p.ride?.seat===0&&c.people[0]===p.id
 }
 // This hook runs only after room.move has accepted a position. A warp
 // (new shift), waiting for a large travel allowance, or reported speed
 // alone cannot supply the sequential driving samples needed to earn a fare.
 function moved(p,x,y,z,t){
   const s=active.get(p);
   if(!s||s.job.stage!=='ride')return;
   const d=Math.hypot(x-p.x,z-p.z);
   if(!d&&Math.abs(y-p.y)<.2)return;
   const credit=Math.min(s.maxHop,s.credit+Math.max(0,t-s.last)*.115);
   if(s.shift!==p.shift||d>credit+1.5||Math.abs(y-p.y)>Math.max(9,d*.7+3))
     return cancel(p,'位置发生跳变，行程已结束');
   s.credit=credit-d;s.last=t;s.travel+=d;
   if(d>.16&&t-s.sample>=35){s.count++;s.sample=t}
 }
 function pickup(p,s,c,now){
   const seat=c.people.indexOf(null,1);
   if(seat<1||c.fuel<=0){
     if(s.warned!==c){s.warned=c;ctx.notice(p,seat<1?'需要一个空余乘客座位，请换车或腾出座位':'请先给车辆补能')}
     return
   }
   const job=s.job,tag='rider:'+job.avatar;
   job.stage='ride';job.started=now;
   const length=dist(c,job.to);
   Object.assign(s,{car:c,seat,tag,waiting:null,last:now,travel:0,sample:now,count:0,
     credit:8,maxHop:Math.max(55,Math.min(115,length*.4)),required:length-stopRadius-1});
   c.people[seat]=tag;
   publish(c);reply(p)
 }
 function finish(p,s,now){
   if(s.count<3||s.travel<s.required||now-s.job.started<Math.max(1100,s.required/115*1000))return;
   // Consume the reservation before any wallet / receipt notifications.
   const job=clear(p);
   if(!job)return;
   const title=routeName(job);
   if(!ctx.earn(p,job.fee,'网约车 · '+title))return reply(p,'余额已达上限，无法结算');
   reply(p);
   ctx.receipt(p,'driver',title,job.fee,now-job.accepted)
 }
 function tick(now){
   for(const [p,s] of active){
     if(ctx.players.get(p.id)!==p){leave(p);continue}
     if(p.disconnected){expire(p,s,now);continue}
     const c=rideOf(p),riding=s.job.stage==='ride';
     if(p.shift!==s.shift||!p.hp||p.activity||p.transit){
       cancel(p,'已离开服务路线，订单已取消');continue
     }
     if(riding&&(s.car!==c||!owns(p,c)||c.people[s.seat]!==s.tag)){
       cancel(p,'驾驶员已离车，行程已结束');continue
     }
     const stop=riding?s.job.to:s.job.from;
     if(p.hidden||!owns(p,c)||!nearby(c,stop)||!nearby(p,stop)||c.speed>1.6||Math.abs(c.roll||0)>.76){
       s.waiting=null;continue
     }
     if(!s.waiting||s.waiting.car!==c)s.waiting={car:c,since:now};
     if(now-s.waiting.since<stopMs)continue;
     if(riding)finish(p,s,now);else pickup(p,s,c,now)
   }
 }
 function stand(p){
   const s=active.get(p);
   if(!s)return;
   if(s.job.stage==='ride')cancel(p,'乘客已下车，行程已结束');
   else s.waiting=s.warned=null
 }
 return {resume,disconnect,handle,driving,moved,tick,stand,cancel,leave}
}
