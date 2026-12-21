import {bumperRules} from './bumper-rules.mjs';

export default function bumper(ctx){
 const R=bumperRules(),owners=new Map(),claims=new WeakMap(),view=new Set();
 let s=null,next=0,nextView=0,at=0;
 const deny=(p,text)=>ctx.send(p,{t:'bumper.deny',text});
 const packet=()=>({t:'bumper.state',cars:s.cars.map(c=>[c.id,c.name,Math.round(c.x*100),Math.round(c.z*100),
   Math.round(c.a*1000),Math.round(c.vx*100),Math.round(c.vz*100),c.points,Math.ceil(c.time),c.hit])});
 function leave(p,reason='leave'){
   const q=owners.get(p.id);if(!q)return;
   const {c}=q;
   owners.delete(p.id);
   const gain=reason==='end'?R.reward(c):0;
   if(p.activity==='bumper')p.activity=null;
   if(gain)ctx.earn(p,gain,'人民公园碰碰车 · 碰撞奖励');
   if(!p.disconnected)ctx.send(p,{t:'bumper.done',score:c.points,gain,end:reason==='end'});
   // The room holds a participant at the turnstile. Its last safe outdoor
   // position is never moved inside the enclosure, even if the socket drops.
   R.seat(c,null,'');ctx.save(p);next=nextView=0;
   if(!owners.size){
     for(const id of view){
       const u=ctx.players.get(id);if(u&&!u.disconnected)ctx.send(u,{t:'bumper.clear'})
     }
     view.clear();s=null
   }
 }
 function handle(p,m){
   const q=owners.get(p.id),t=ctx.clock();
   if(m.t==='bumper.leave'){leave(p);return}
   if(q){
     if(m.t==='bumper.move'&&R.input(q.c,m.x,m.y))q.at=t;
     return
   }
   if(m.t!=='bumper.join'||!Number.isSafeInteger(m.ticket)||m.ticket<=0||m.ticket<=(claims.get(p)||0))return;
   if(!p.started||!p.hp||p.activity||p.ride||p.transit||p.hidden||p.disconnected||p.reading||!R.at(p)||
     ctx.modules.saturday?.playing?.(p)||ctx.modules.beach?.playing?.(p)||ctx.modules.racket?.playing?.(p)||
     ctx.modules.motor?.driving?.(p))return deny(p,'请步行到碰碰车入口，再试一次');
   const state=s||R.create(),c=state.cars.find(a=>!a.id);
   if(!c)return deny(p,'场内已满，请稍候');
   if(!ctx.pay(p,R.fee,'人民公园碰碰车 · '+R.seconds+' 秒'))return deny(p,'游戏币不足');
   claims.set(p,m.ticket);
   if(!s){s=state;at=t}
   R.seat(c,p.id,p.name);p.activity='bumper';
   owners.set(p.id,{c,p,at:t,until:t+R.seconds*1000,shift:p.shift});
   ctx.send(p,{...packet(),seat:c.i});next=nextView=0
 }
 function tick(dt,t){
   if(!s)return;
   const seconds=Math.min(.24,Math.max(0,t-at)*.001);at=t;
   for(const {c,p,at,shift} of owners.values()){
     if(p.disconnected||p.hidden||!p.hp||p.ride||p.shift!==shift||p.activity!=='bumper')leave(p);
     else if(t-at>310)R.input(c,0,0)
   }
   if(!s)return;
   R.step(s,seconds);
   for(const {p,c,until} of owners.values()){
     c.time=Math.max(0,(until-t)*.001);
     if(!c.time)leave(p,'end')
   }
   if(!s||t<next)return;
   next=t+52;
   const wire=JSON.stringify(packet());
   for(const {p} of owners.values())ctx.send(p,wire,true);
   if(t<nextView)return;
   nextView=t+210;
   for(const p of ctx.players.values()){
     if(owners.has(p.id))continue;
     if(p.disconnected||p.hidden||Math.abs(p.y)>28||Math.hypot(p.x-R.X,p.z-R.Z)>85){
       if(view.delete(p.id)&&!p.disconnected)ctx.send(p,{t:'bumper.clear'});
       continue
     }
     view.add(p.id);ctx.send(p,wire,true)
   }
 }
 return {handle,tick,playing:p=>owners.has(p.id),leave,disconnect:p=>leave(p),idle(){s=null;owners.clear();view.clear()}}
}
