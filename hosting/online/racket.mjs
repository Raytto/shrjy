import { racketRules } from './racket-rules.mjs';

// One match per physical surface. Players keep the street position at which
// they pressed E. Moving, scoring, serving and leaving never mint currency.
export default function racket({players,modules,send,clock}){
 const r=racketRules(),games=new Map(),members=new Map();
 let serial=0;
 const available=(p,c)=>p.started&&p.hp>0&&!p.ride&&!p.activity&&!p.transit&&!p.hidden&&!p.disconnected&&
   !modules.saturday?.playing?.(p)&&!modules.beach?.playing?.(p)&&!modules.campus?.live?.(p)&&r.inside(c,p,.24);
 const tell=(p,c,why,key)=>send(p,{t:'racket.exit',c,why,key});
 const who=p=>({id:p.id,name:p.name,slot:p.slot,avatar:p.avatar,look:p.look});
 function describe(p,c){
   const g=games.get(c);
   send(p,{t:'racket.info',c,mode:!g?'open':g.s?'full':'join',n:g?.n,name:g?.team[0].name,key:g?.key})
 }
 function finish(g,reason,from){
   games.delete(g.c);
   for(const p of g.team){
     members.delete(p.id);
     if(reason&&!p.disconnected&&p!==from)tell(p,g.c,reason,g.key)
   }
 }
 function leave(p,reason='peer'){
   const g=members.get(p.id)?.g;
   if(g)finish(g,reason,p)
 }
 function add(g,p){
   const now=clock();
   members.set(p.id,{g,i:g.team.length,shift:p.shift,at:now});g.team.push(p)
 }
 function start(g){
   g.s=r.create(r.sites[g.c].table,g.n,g.team.length===1);
   const roster=g.team.map(who);
   g.team.forEach((p,i)=>send(p,{t:'racket.play',c:g.c,key:g.key,i,roster,s:g.s}))
 }
 function handle(p,m){
   const q=members.get(p.id),i=m.c;
   if(m.t==='racket.leave'){
     if(q&&q.g.c===i&&(m.key===q.g.key||m.key==null))leave(p);
     return
   }
   if(q){
     if(q.g.key!==m.key||i!==q.g.c||!q.g.s)return;
     const a=q.g.s.p[q.i];
     if(m.t==='racket.move'&&r.input(a,m.x))q.at=clock();
     if(m.t==='racket.swing'&&Number.isFinite(m.x)&&Number.isFinite(m.y)&&r.swing(q.g.s,a,m.x,m.y))q.g.next=0;
     return
   }
   if(!['racket.watch','racket.join','racket.wait','racket.solo'].includes(m.t))return;
   const site=Number.isSafeInteger(i)&&r.sites[i];
   if(!site||!available(p,site))return tell(p,i,'near');
   const g=games.get(i);
   if(m.t==='racket.watch')return describe(p,i);
   if(m.t==='racket.join'){
     if(!g||g.s||g.key!==m.key)return describe(p,i);
     const host=g.team[0];
     if(!available(host,site)||members.get(host.id)?.shift!==host.shift){
       finish(g,'near');return describe(p,i)
     }
     add(g,p);start(g);return
   }
   if(g||![1,2,3].includes(m.n))return describe(p,i);
   const slot={key:++serial,c:i,n:m.n,next:0,team:[]};
   add(slot,p);games.set(i,slot);
   if(m.t==='racket.solo')start(slot);
   else send(p,{t:'racket.waiting',c:i,key:slot.key,n:m.n})
 }
 function tick(dt,now){
   for(const g of games.values()){
     const {c,s,team,key}=g;
     if(team.some(p=>players.get(p.id)!==p||!available(p,r.sites[c])||members.get(p.id)?.shift!==p.shift)){
       finish(g,'near');continue
     }
     if(!s)continue;
     for(const p of team){
       const q=members.get(p.id);
       if(now-q.at>360)r.input(s.p[q.i],0)
     }
     const seq=s.seq;
     r.tick(s,dt);
     if(g.next>now&&seq===s.seq)continue;
     g.next=now+(s.phase==='live'||s.phase==='toss'?47:85);
     const data=JSON.stringify({t:'racket.sync',c,key,s,at:now},
       (_,v)=>typeof v==='number'&&!Number.isInteger(v)?Math.round(v*1e5)/1e5:v);
     for(const p of team)send(p,data,s.phase!=='over'&&seq===s.seq);
     if(s.phase==='over')finish(g)
   }
 }
 return {handle,tick,playing:p=>members.has(p.id),leave:p=>leave(p),disconnect:p=>leave(p,'lost'),idle(){games.clear();members.clear()}}
}
