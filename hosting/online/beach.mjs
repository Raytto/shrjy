import {beachRules} from './beach-rules.mjs';

// One authoritative rally per physical net. A departed player's slot immediately
// becomes a runner, including when the last packet was a diagonal movement.
export default function beach({players,send,clock,teleport,modules}){
 const r=beachRules(),games=new Map(),members=new Map();
 const available=p=>p.started&&p.hp>0&&!p.ride&&!p.activity&&!p.transit&&!p.hidden&&!p.disconnected;
 const tell=(p,c,why)=>send(p,{t:'beach.exit',c,why});
 function end(g){
   games.delete(g.s.c);
   for(const id of g.view){
     const p=players.get(id);
     if(p)tell(p,g.s.c,'end')
   }
   g.view.clear()
 }
 function leave(p,why='leave'){
   const q=members.get(p.id);if(!q)return;
   const {g,a}=q;
   members.delete(p.id);
   a.id=null;r.input(a,0,0);
   g.next=0;g.view.delete(p.id);
   if(!p.disconnected)tell(p,g.s.c,why);
   if(g.s.team.every(v=>v.id==null))end(g)
 }
 function handle(p,m){
   const q=members.get(p.id),t=clock();
   if(m.t==='beach.leave'){leave(p);return}
   if(m.t==='beach.join'){
     const c=m.c;
     if(q||!Number.isSafeInteger(c)||c<0||c>=10)return;
     const w=r.world(c,0,7.536);
     if(!available(p)||modules.saturday?.playing?.(p)||Math.abs(p.y)>.98||Math.hypot(p.x-w.x,p.z-w.z)>3.32)
       return tell(p,c,'near');
     const g=games.get(c)||{s:r.create(c,t+c*233),next:0,other:0,view:new Set()};
     const i=r.join(g.s,p.id);
     if(i<0)return tell(p,c,'full');
     const a=g.s.team[i],pos=r.world(c,a.u,a.v);
     if(!teleport(p,pos.x,0,pos.z,i<2?.29887:Math.PI+.29887)){
       a.id=null;return tell(p,c,'near')
     }
     games.set(c,g);g.next=g.other=0;g.view.add(p.id);
     members.set(p.id,{g,a,shift:p.shift,at:t});
     send(p,{t:'beach.joined',s:g.s,i});return
   }
   if(!q||!available(p)||q.shift!==p.shift)return;
   if(m.t==='beach.move'&&r.input(q.a,m.x,m.y))q.at=t;
   if(m.t==='beach.serve')r.serve(q.g.s,q.a.i)
 }
 function tick(dt,now){
   for(const [id,q] of members){
     const p=players.get(id);
     if(!p||!available(p)||q.shift!==p.shift){leave(p||{id,disconnected:1},'leave');continue}
     if(now-q.at>370)r.input(q.a,0,0)
   }
   for(const [c,g] of games){
     const s=g.s,prev=s.seq;
     r.tick(s,dt);
     if(s.win>=0&&s.wait<=0){
       for(const a of s.team)if(a.id!=null)members.delete(a.id);
       end(g);continue
     }
     for(const a of s.team)if(a.id!=null){
       const p=players.get(a.id);
       Object.assign(p,r.world(c,a.u,a.v),{y:0,a:a.i<2?.29887:Math.PI+.29887,stamp:now})
     }
     if(now<g.next&&s.seq===prev)continue;
     g.next=now+77;
     const visitors=now>=g.other;if(visitors)g.other=now+235;
     const w=r.world(c,0,0);
     let msg;
     for(const p of players.values()){
       const playing=members.get(p.id)?.g===g;
       if(!playing&&!visitors)continue;
       if(!playing&&(p.disconnected||p.hidden||Math.abs(p.y)>20||Math.hypot(p.x-w.x,p.z-w.z)>42)){
         if(g.view.delete(p.id)&&!p.disconnected)tell(p,c,'far');
         continue
       }
       g.view.add(p.id);
       msg??=JSON.stringify({t:'beach.state',s},(key,val)=>typeof val==='number'&&!Number.isInteger(val)?Math.round(val*1000)/1000:val);
       send(p,msg,true)
     }
   }
 }
 return {handle,tick,playing:p=>members.has(p.id),leave:p=>leave(p),disconnect:p=>leave(p),idle(){games.clear();members.clear()}}
}
