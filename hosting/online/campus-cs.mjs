import {campusField} from './campus-field.mjs';
import {campusRound} from './campus-cs-sim.mjs';
import {campusJudges} from './campus-cs-judges.mjs';

// A separate, short-lived activity for the neighbourhood. A participant's
// ordinary character stays at its street position, never becoming a pawn.
export default function campusCS(ctx){
 const W=campusField(),{clock,players,notice,send,modules}=ctx;
 const queue=new Map(),tickets=new WeakMap(),requests=new WeakMap(),refusals=new WeakMap();
 let deadline=0,game=null,serial=0,nextState=0,nextFrame=0;
 const next=()=>String(clock())+'.'+(++serial);
 const participant=p=>game?.byId.get(p.id),live=p=>!!participant(p);
 const idle=p=>p.started&&p.hp>0&&!p.disconnected&&!p.hidden&&!p.activity&&!p.ride&&!p.transit&&
  !p.data.field?.job&&!modules.field?.eating?.(p)&&!modules.motor?.driving?.(p)&&!modules.motor?.hasCab?.(p);
 const charge=p=>p.data.campusEntry;
 const valid=(p,id)=>typeof id==='string'&&id.length>0&&charge(p)?.v===1&&charge(p).fee===W.fee&&charge(p).id===id;
 function info(p){
  if(!p||!p.started)return;
  if(!tickets.has(p))tickets.set(p,next());
  send(p,{t:'campus.info',open:!game,n:game?W.seats:queue.size,left:game?.sim.left??0,
   wait:Math.max(0,deadline-clock()),ticket:tickets.get(p),signed:queue.has(p.id),full:queue.size>=W.seats,
   registered:queue.get(p.id)?.id||'',busy:!idle(p)&&!live(p)})
 }
 function update(){
  nextState=clock()+(game||deadline?1000:30000);
  for(const p of players.values())if(game||deadline||tickets.has(p))info(p)
 }
 function refund(p,id,why){
  if(!valid(p,id))return false;
  if(!ctx.earn(p,W.fee,why))return false;
  delete p.data.campusEntry;ctx.save(p);return true
 }
 function cancel(p,why='A 区真人 CS · 赛前退费'){
  const entry=queue.get(p.id);if(!entry)return false;
  queue.delete(p.id);tickets.delete(p);
  if(!queue.size)deadline=0;
  refund(p,entry.id,why);info(p);nextState=0;return true
 }
 function register(p,msg){
  if(game||queue.size>=W.seats||queue.has(p.id)||!tickets.has(p)||tickets.get(p)!==msg.ticket)return info(p);
  if(!idle(p)||charge(p)){notice(p,'请先结束订单、下车或离开其他活动。');return info(p)}
  if(p.cash>2e9-W.prizes[0]){notice(p,'钱包已接近上限，暂时无法参加。');return info(p)}
  const id=next();
  if(!ctx.pay(p,W.fee,'A 区真人 CS · 报名')){notice(p,'余额不足 ¥100，未报名。');return info(p)}
  // Ledger and this marker are saved by the same account transaction.
  // A process interruption leaves either both or neither. Never use a
  // client value for the fee, the rank, the award or an interrupted refund.
  p.data.campusEntry={v:1,id,fee:W.fee};ctx.save(p);
  queue.set(p.id,{id,p,node:!!(p.nodeHits&&msg.node===1)});tickets.delete(p);
  if(!deadline)deadline=clock()+21000;
  if(queue.size===W.seats)deadline=Math.min(deadline,clock()+2500);
  update()
 }
 function rejectEntry(p){
  if((refusals.get(p)||0)>clock())return;
  refusals.set(p,clock()+3500);notice(p,'软件园 A 区比赛中，请沿外围道路绕行。')
 }
 const perimeter={inside:(x,y,z)=>W.inside({x,y,z}),moveHint:'软件园 A 区比赛中，人和车已一起移到外围。'};
 // Sweep the entire street segment. A high-speed car can cross a corner
 // between two network samples. The subway runs below the matching volume.
 function crosses(p,m){
  if(W.inside(m))return true;
  if(Math.max(p.x,m.x)<W.cx-W.w||Math.min(p.x,m.x)>W.cx+W.w||
     Math.max(p.z,m.z)<W.cz-W.d||Math.min(p.z,m.z)>W.cz+W.d)return false;
  let lo=0,hi=1;
  for(const [a,b,from,to] of [[p.x,m.x,W.cx-W.w,W.cx+W.w],[p.z,m.z,W.cz-W.d,W.cz+W.d],[p.y,m.y,-2.3,31]]){
   if(Math.abs(b-a)<1e-8){if(a<from||a>to)return false;continue}
   const t=(from-a)/(b-a),u=(to-a)/(b-a);
   lo=Math.max(lo,Math.min(t,u));hi=Math.min(hi,Math.max(t,u));
   if(lo>hi)return false
  }
  return hi>0&&lo<1
 }
 function boundary(p){
  if(!game||!W.inside(p)||p.transit)return false;
  // Relocate the car itself once, then all seats with their current driver,
  // no synthetic mileage or fuel debit. Occupants may not be split up.
  if(p.ride&&modules.motor?.clearCourse){
   modules.motor.clearCourse(perimeter,W.edge);return !W.inside(p)
  }
  const q=W.edge(p);ctx.teleport(p,q.x,q.y,q.z,q.a,true);rejectEntry(p);return true
 }
 function restrict(p,m){
  if(!game)return false;
  if(live(p))return true;
  if(p.transit||!crosses(p,m))return false;
  if(!boundary(p)){
   ctx.teleport(p,p.x,p.y,p.z,p.a,!!p.ride);
   rejectEntry(p)
  }
  return true
 }
 function relocate(p,x,y,z,a){
  if(!game||p.transit||!W.inside({x,y,z}))return null;
  return W.edge({x,y,z,a})
 }
 function start(){
  for(const {p} of [...queue.values()])if(!idle(p)||players.get(p.id)!==p)cancel(p);
  if(!queue.size)return;
  const team=[...queue.values()],id=next();
  const judges=team.some(s=>s.node)?campusJudges(ctx,id,team,W):null;
  const sim=campusRound(team.map(({p})=>p.name||'街坊'),clock(),judges);
  game={id,sim,judges,byId:new Map(),members:team,last:0};
  const frame=judges?judges.remember(sim.frame()):sim.frame();
  const slots=team.map(s=>s.node?s.p.slot:-1);
  queue.clear();deadline=0;
  modules.motor?.clearCourse?.(perimeter,W.edge);
  for(const p of players.values())boundary(p);
  for(const [idx,v] of team.entries()){
   const {p}=v;
   modules.saturday?.leave?.(p);
   p.activity='campus';p.lastSafe={x:p.x,y:p.y,z:p.z,a:p.a};
   v.idx=idx;game.byId.set(p.id,v);ctx.save(p);
   send(p,{t:'campus.begin',id,idx,players:sim.heroes.map(q=>[q.name,q.bot]),frame,...(v.node?{node:1,slots}:{})})
  }
  nextFrame=clock()+70;update()
 }
 function settle(g,entry,rank,kills,cause){
  const {p,id}=entry;
  // Clear membership before returning to the street. A repeated leave,
  // disconnect or frame still in flight cannot settle the same ticket.
  if(!g.byId.delete(p.id))return;
  if(p.activity==='campus')p.activity=null;
  let award=0;
  if(valid(p,id)){
   if(cause==='shutdown')refund(p,id,'A 区真人 CS · 维护退费');
   else {
    const prize=cause==='quit'?0:W.prizes[rank-1]||0;
    if(prize&&ctx.earn(p,prize,'A 区真人 CS · 第 '+rank+' 名'))award=prize;
    delete p.data.campusEntry
   }
   ctx.save(p)
  }
  tickets.delete(p);
  ctx.teleport(p,p.x,p.y,p.z,p.a,true);
  send(p,{t:'campus.result',id:g.id,rank,kills,award,cause});
  info(p)
 }
 function end(){
  game=null;deadline=0;nextFrame=0;update()
 }
 function scores(){
  const g=game;if(!g)return;
  while(g.last<g.sim.ranked.length){
   const r=g.sim.ranked[g.last++],entry=g.members[r.idx];
   if(entry)settle(g,entry,r.rank,r.kills,r.cause)
  }
  if(g.sim.done||!g.byId.size)end()
 }
 function leave(p){
  cancel(p);
  const seat=participant(p);
  if(seat){game.sim.forfeit(seat.idx);scores()}
  tickets.delete(p);requests.delete(p);refusals.delete(p)
 }
 function join(p){
  const record=charge(p);
  if(record&&!queue.has(p.id)&&!live(p))refund(p,record.id,'A 区真人 CS · 中断退费');
  boundary(p);if(game||deadline)info(p)
 }
 function handle(p,m){
  if(!p.started||p.disconnected)return;
  if(m.t==='campus.info'){
   const t=clock();
   if((requests.get(p)||0)>t)return;
   requests.set(p,t+210);return info(p)
  }
  if(m.t==='campus.join')return register(p,m);
  if(m.t==='campus.cancel'){
   if(queue.get(p.id)?.id===m.id)cancel(p);
   return
  }
  const seat=participant(p);
  if(!seat||game.id!==m.id||p.activity!=='campus')return;
  if(m.t==='campus.leave'){leave(p);return}
  if(m.t==='campus.votes')return game.judges?.receive(seat,m.d);
  if(m.t==='campus.input')game.sim.input(seat.idx,m);
  if(m.t==='campus.action'&&['pick','heal','reload'].includes(m.op)){
   if((seat.useAt||0)>clock())return;
   seat.useAt=clock()+125;
   if(!game.sim.act(seat.idx,m.op)&&m.op==='pick')send(p,{t:'campus.tip',id:game.id,key:'near'})
  }
 }
 function tick(dt){
  const now=clock();
  if(!game&&deadline){
   for(const {p} of [...queue.values()])if(!idle(p)||players.get(p.id)!==p)cancel(p);
   if(deadline&&now>=deadline)start()
  }
  if(game){
   for(const {p} of [...game.byId.values()]){
    if(!game)break;
    if(p.disconnected||players.get(p.id)!==p||p.activity!=='campus')leave(p)
   }
   if(!game)return;
   game.judges?.tick();
   game.sim.tick(dt);game.judges?.tick();scores();
   if(game&&now>=nextFrame){
    nextFrame=now+70;
    const frame=game.sim.frame();game.judges?.remember(frame);
    const packet=JSON.stringify({t:'campus.frame',id:game.id,...frame});
    for(const {p} of game.byId.values())send(p,packet,true)
   }
  }
  if(now>=nextState){
   if(game)for(const p of players.values())if(!live(p))boundary(p);
   update()
  }
 }
 function shutdown(){
  for(const {p} of [...queue.values()])cancel(p,'A 区真人 CS · 维护退费');
  if(game)for(const entry of [...game.byId.values()])settle(game,entry,0,0,'shutdown');
  game=null
 }
 return {join,resume:join,handle,leave,disconnect:leave,tick,restrict,relocate,live,shutdown}
}
