import {randomInt} from 'node:crypto';
import B from './mahjong-rules.mjs';

// One wall lives here, never in a browser. Each submitted move is scoped
// to a hand ID and serial; reconnects and repeated clicks cannot play twice.
const rng=()=>randomInt(0x100000000)/0x100000000;
const botNames=['阿程','老唐','小苏','芸姐'];
function wants(s,i){
 if(s.phase==='swap'||s.phase==='missing')return true;
 if(s.phase==='turn')return s.turn===i;
 if(s.phase!=='reply')return false;
 const c=B.claims(s,i);
 return !!(c.hu||c.pong||c.kong)
}
function valid(s,i,op,x){
 if(!wants(s,i))return false;
 const p=s.ps[i];
 if(s.phase==='swap')return op==='swap'&&Array.isArray(x)&&x.length===3&&new Set(x).size===3&&
   x.every(v=>Number.isInteger(v)&&p.hand.includes(v)&&B.suit(v)===B.suit(x[0]));
 if(s.phase==='missing')return op==='missing'&&[0,1,2].includes(x);
 if(s.phase==='reply')return op==='pass'||(['pong','kong','hu'].includes(op)&&!!B.claims(s,i)[op]);
 const a=B.ability(s);
 return op==='out'&&a.out.includes(x)||op==='hu'&&!!a.hu||op==='kong'&&a.kong.includes(x)
}

// Cap the total possible loss by the amount held at the start. Apportion
// the same whole-coin pool to winners so a capped hand remains zero-sum.
export function splitChips(values,hold){
 const groups=[1,-1].map(side=>values.map(v=>Math.max(0,Math.min(hold,v*side))));
 const pool=Math.min(...groups.map(v=>v.reduce((x,y)=>x+y,0)));
 const result=values.map(()=>0);
 if(!pool)return result;
 for(const [i,row] of groups.entries()){
  const sum=row.reduce((x,y)=>x+y,0),whole=row.map(x=>Math.floor(pool*x/sum));
  const order=row.map((v,j)=>({j,r:pool*v%sum})).sort((a,b)=>b.r-a.r);
  const rest=pool-whole.reduce((x,y)=>x+y,0);
  for(let j=0;j<rest;j++)whole[order[j].j]++;
  for(let j=0;j<row.length;j++)result[j]+=whole[j]*(i===0?1:-1)
 }
 return result
}
export function tiles(ctx,room,done){
 const started=ctx.clock();
 const game=B.newRound(1,rng);
 const seats=B.seats.map(i=>room.members[i]||{name:botNames[i-1],id:null});
 let need=[],moves=[],due=0,advanceAt=0,received=[],settled=false;
 const human=i=>seats[i].id&&!seats[i].out;
 const person=i=>human(i)&&ctx.players.get(seats[i].id);
 function publish(i){
   const p=person(i);if(!p)return;
   const s=game,final=s.phase==='end',local=j=>(j+4-i)%4,idx=k=>(k+i)%4;
   const ps=B.seats.map(k=>{
     const j=idx(k),q=s.ps[j],self=!k;
     return {name:seats[j].name,bot:!human(j),away:!!person(j)?.disconnected,avatar:seats[j].avatar??-1,
       hand:self||q.win||final?q.hand:q.hand.length,river:q.river,melds:q.melds,
       missing:q.missing,delta:q.delta,win:q.win&&{...q.win,from:local(q.win.from)}}
   });
   const ask=need[i]&&!moves[i];
   const events=s.events.map(e=>{
     const o={name:e.name};
     if(e.who!=null)o.who=local(e.who);
     if(e.id!=null&&(e.name!=='摸牌'||e.who===i))o.id=e.id;
     return o
   });
   const message={t:'activity.tiles',room:room.id,table:room.table,fee:room.fee,
     waiting:!!ask,left:Math.max(0,due-ctx.clock()),gain:final?room.settlement[i]:null,
     pending:s.phase==='swap'||s.phase==='missing'?need.filter((v,j)=>v&&!moves[j]&&person(j)).length:0,
     s:{unit:s.unit,ps,phase:s.phase,turn:local(s.turn),serial:s.serial,dir:s.phase==='swap'?0:s.dir,
       wall:s.wall.length,drawn:s.turn===i?s.drawn:null,afterKong:!!s.afterKong,last:s.last&&{...s.last,from:local(s.last.from)},
       events,wins:s.wins.map(local),received:s.phase==='missing'?received[i]:[],
       options:ask&&s.phase==='reply'?B.claims(s,i):null,
       ledger:final?s.ledger.map(q=>({why:q.why})):[]}};
   // A socket can drop after send() but before the page receives the score.
   // Keep its last view through the resume window, without settling again.
   if(final)room.finalView(p,message);
   if(!final||!p.disconnected)ctx.send(p,message)
 }
 function notify(){B.seats.forEach(publish)}
 function schedule(now){
   if(game.phase==='end'){
     if(settled)return;
     settled=true;
     room.settlement=splitChips(game.ps.map(q=>q.delta),room.fee);
     for(const i of B.seats){
       const p=person(i);if(!p)continue;
       const back=room.fee+room.settlement[i];
       const paid=back>0&&ctx.earn(p,back,'浣溪茶府 · 退回余款及本局赢分');
       ctx.receipt?.(p,'tiles','浣溪茶府',(paid?back:0)-room.fee,now-started);
       p.activity=null;
       ctx.save(p)
     }
     need=[];moves=[];notify();done();return
   }
   moves=[];need=B.seats.map(i=>!!person(i)&&wants(game,i));
   const timeout={swap:26000,missing:18000,reply:7000,turn:16000}[game.phase]||0;
   due=now+(need.some(Boolean)?timeout:0);
   // Pause a little on every exposed discard, and longer on a win.
   const event=game.events[0]?.name;
   advanceAt=now+(event==='胡'||event==='自摸'?900:game.phase==='reply'?410:
    game.phase==='draw'?120:game.phase==='turn'?410:game.phase==='swap'?1800:450);
   notify()
 }
 function play(now){
   if(settled||now<advanceAt||now<due&&need.some((v,i)=>v&&!moves[i]&&person(i)))return;
   const s=game;
   let ok;
   if(s.phase==='swap'||s.phase==='missing'){
      const all=B.seats.map(i=>(moves[i]||B.advice(s,i))[1]);
      if(s.phase==='swap')received=all.map((_,i)=>all[(4+i-s.dir)%4]);
      ok=B.act(s,s.phase,all[0],all)
   }else if(s.phase==='reply'){
      const all=B.seats.map(i=>(moves[i]||B.advice(s,i))[0]);
      ok=B.act(s,'pass',null,all)
   }else{
      const action=moves[s.turn]||B.advice(s);
      ok=B.act(s,...action)
   }
   if(!ok)throw new Error('Unresolvable tea round at '+s.phase);
   schedule(now)
 }
 function handle(p,msg){
   const i=seats.findIndex(q=>q.id===p.id&&!q.out);
   if(i<0||settled||msg.t!=='activity.play')return;
   if(msg.serial!==game.serial||!need[i]||moves[i]||!valid(game,i,msg.op,msg.x)){
     publish(i);return
   }
   moves[i]=[msg.op,msg.x];
   if(game.phase==='swap'||game.phase==='missing')notify();else publish(i);
   play(ctx.clock())
 }
 function leave(){if(!seats.some((_,i)=>person(i)))done();else notify()}
 return {start:()=>schedule(ctx.clock()),tick:play,handle,leave,resume:notify,disconnect:notify}
}
