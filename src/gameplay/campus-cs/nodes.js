// Short-lived, match-scoped data. RTC samples are a visual lead only.
// Authoritative gear, HP, eliminations and the shrinking circle remain
// independent of both peer packets and the ordinary street character.
function beginNodes(r,m){
 if(!Online.nodeHits||m.node!==1||!Array.isArray(m.slots)||typeof campusRays!=='function')return;
 r.nodes={slots:m.slots,frames:new Map(),latest:0,poses:new Map(),proofs:new Map(),next:0,seq:0,
  mesh:window.parkOnline?.mesh};
 cacheBoard(r,m.frame)
}
function cacheBoard(r,m){
 const n=r.nodes;
 if(!n||!Number.isSafeInteger(m.no))return;
 n.frames.set(m.no,m.list);
 if(n.frames.size>12)n.frames.delete(n.frames.keys().next().value)
}
function judge(r,m){
 const n=r.nodes;
 if(!n||!Online.connected||document.hidden||!Array.isArray(m.d)||m.d.length>32)return;
 const now=performance.now(),d=[];
 for(const job of m.d){
  const [num,stamp,src,,flags]=job;
  if(!Number.isSafeInteger(num)||num<=n.latest||!(flags&(256<<r.idx)))continue;
  const frame=n.frames.get(stamp);
  if(!frame)continue; // a missed base must be reassigned, not guessed
  const vote=campusRays(C,frame,job);
  if(vote<0)continue;
  // Reassignments can arrive behind a newer job. Keep a small exact
  // duplicate set rather than making old, unanswered jobs unvotable.
  if(n.seen?.has(num))continue;
  (n.seen??=new Set()).add(num);
  if(n.seen.size>96){
   const first=n.seen.values().next().value;n.seen.delete(first);
   n.latest=Math.max(n.latest,first-64)
  }
  d.push([num,vote]);
  if(src===r.idx&&vote){
   const witnesses=(flags>>>8)&~(1<<r.idx);
   if(!witnesses)r.hit=.14;
   else{
    n.proofs.set(num,{vote,witnesses,until:now+240});
    if(n.proofs.size>12)n.proofs.delete(n.proofs.keys().next().value)
   }
  }else if(vote&&n.slots[src]>=0&&flags&(256<<src)&&n.mesh?.active){
   n.mesh.send(n.slots[src],[6,r.id,1,r.idx,num,vote])
  }
 }
 if(d.length)Online.send({t:'campus.votes',id:r.id,d})
}
function peer(slot,d){
 const r=round,n=r?.nodes;
 if(!n||!Online.connected||document.hidden||!Array.isArray(d)||d[0]!==6||d[1]!==r.id)return;
 const [, ,type,i,seq,x,z,a,fire]=d;
 if(!Number.isInteger(i)||i<0||i>=n.slots.length||i===r.idx||slot<0||n.slots[i]!==slot||
    !Number.isSafeInteger(seq)||seq<1||!r.f.list[i]?.[3])return;
 const t=performance.now();
 if(type===1&&d.length===6){
  const p=n.proofs.get(seq);
  if(p&&p.until>=t&&p.witnesses&(1<<i)&&x===p.vote){r.hit=.14;n.proofs.delete(seq)}
  return
 }
 const base=r.f.list[i],last=n.poses.get(i);
 if(type!==0||d.length!==9||r.f.time<0||t-r.received>400||seq<=base[16]||seq>base[16]+24||
    seq<=(last?.seq||0)||![x,z,a].every(Number.isFinite)||Math.abs(a)>3.15||
    fire!==0&&fire!==1||Math.hypot(x-base[0],z-base[1])>3.6||!C.free(x,z,.44))return;
 n.poses.set(i,{seq,x,z,a,until:t+180});
 if(fire&&!base[11])r.actors[i].fire=.07
}
function visualFrame(r,now){
 const n=r.nodes;
 if(!n||!n.mesh?.active||!Online.connected||document.hidden)return r.f;
 n.mesh.tick(now);
 if(r.f.time<0)return r.f;
 if(now>=n.next&&r.seq>n.seq&&!r.confirm){
  n.next=Math.max(n.next+70,now+12);n.seq=r.seq;
  const q=x=>Math.round(x*100)/100;
  const sample=[6,r.id,0,r.idx,r.seq,q(r.x),q(r.z),q(r.a),r.firing?1:0];
  for(let i=0;i<n.slots.length;i++)if(i!==r.idx&&n.slots[i]>=0&&r.f.list[i][3])n.mesh.send(n.slots[i],sample)
 }
 let list;
 for(const [i,v] of n.poses){
  const base=r.f.list[i];
  if(!base[3]||v.until<now||v.seq<=base[16]){n.poses.delete(i);continue}
  list??=r.f.list.slice();
  const other=list[i]=base.slice();
  other[0]=v.x;other[1]=v.z;other[2]=v.a
 }
 return list?{...r.f,list}:r.f
}
