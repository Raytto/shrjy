import {campusRays} from './campus-cs-rays.mjs';

// At most two initial votes. Only an unresolved disagreement or a failed
// voter recruits a spare. Ballots are local to one CS match, never accounts.
export function campusJudges(ctx,id,members,W){
 const pending=new Map(),{clock,send}=ctx;
 let current,number=0,sequence=0;
 const eligible=s=>s?.node&&s.p.activity==='campus'&&s.p.ws&&!s.p.disconnected&&!s.p.hidden&&
  !(s.p.ws.bufferedAmount>65536)&&ctx.players.get(s.p.id)===s.p;
 function remember(frame){
  frame.no=++number;current=frame;return frame
 }
 function submit(shot,board,apply){
  const t=clock();
  if(!current||!members.some(s=>eligible(s)&&!(s.rest>t))&&!pending.size)return false;
  // An input held through a slow frame can fire several times. Each job
  // references the last frame the room sent, plus just the movement since.
  shot[0]=++sequence;shot[1]=current.no;
  const wire=shot.slice();
  for(let j=0;j<W.seats;j++)if(shot[4]&(1<<j)){
   const prev=current.list[j],x=Math.round((board[j][0]-prev[0])*100),z=Math.round((board[j][1]-prev[1])*100);
   if(x||z)wire.push((x+4096)<<16|(z+4096)<<3|j)
  }
  pending.set(sequence,{shot,wire,board,apply,start:t,asked:new Set(),needed:new Map(),answers:new Map()});
  return true
 }
 function allowed(q,code){
  const {board,shot}=q,[,,src,k,live]=shot,g=W.guns[k];
  if(!Number.isSafeInteger(code)||code<0||code>=16**g.n)return false;
  // Reject impossible seat ids and out-of-range reports. No barrier search
  // or per-pawn ray loop in the normal room path.
  for(let i=0;i<g.n;i++){
   const j=((code>>>(i*4))&15)-1;
   if(j===-1)continue;
   if(j===src||!(live&(1<<j))||j>=W.seats)return false;
   const x=board[j][0]-board[src][0],z=board[j][1]-board[src][1];
   if(x*x+z*z>(g.range+1.2)**2)return false
  }
  return true
 }
 function receive(s,rows){
  if(!eligible(s)||!Array.isArray(rows)||rows.length>32)return;
  for(const row of rows){
   if(!Array.isArray(row)||row.length!==2)continue;
   const q=pending.get(row[0]);
   if(!q||q.result!=null||!q.needed.has(s)||!allowed(q,row[1])||clock()>q.needed.get(s))continue;
   q.needed.delete(s);
   const votes=(q.answers.get(row[1])||0)+1;
   q.answers.set(row[1],votes);
   if(votes>=2||!q.needed.size&&q.answers.size===1)q.result=row[1]
  }
 }
 function tick(){
  if(!pending.size)return;
  const now=clock(),mail=new Map();
  for(const q of pending.values()){
   if(q.result!=null)continue;
   for(const [s,until] of q.needed)if(!eligible(s)||until<=now){
    if(until<=now)s.rest=now+1400;
    q.needed.delete(s)
   }
   if(q.needed.size)continue;
   if(q.answers.size===1){q.result=q.answers.keys().next().value;continue}
   const fresh=!q.asked.size;
   // Prefer the shooter. Rotate NPC shots and second opinions across
   // the active devices so a single player never has to host the room.
   const seat=members[q.shot[2]],take=s=>{
    if(!eligible(s)||s.rest>now||q.asked.has(s))return;
    q.asked.add(s);q.needed.set(s,Math.min(now+280,q.start+530));
    if(!mail.has(s))mail.set(s,[]);
    mail.get(s).push(q.wire);
    q.wire[4]|=1<<(8+s.idx)
   };
   if(now-q.start<530){
    if(fresh)take(seat);
    for(let i=0;i<members.length&&q.needed.size<(fresh?2:1);i++)take(members[(q.shot[0]+i)%members.length])
   }
   if(!q.needed.size)q.result=campusRays(W,q.board,q.shot)
  }
  for(const [s,d] of mail)send(s.p,{t:'campus.rays',id,d});
  // Resolve in firing order, even if a faster peer answers a later shot
  // first. Deleting before applying guards against late duplicate ballots.
  for(const [serial,q] of pending){
   if(q.result==null)break;
   pending.delete(serial);q.apply(q.result)
  }
 }
 return {submit,remember,tick,receive}
}
