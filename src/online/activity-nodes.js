// City races exchange transient positions only with this heat's human
// entrants. Slots come from the room roster. Peer claims never update the
// wallet, official finish time or accepted timing gates.
const HeatNodes=(()=>{
 let math;
 function configure(r,m){
   r.node=null;
   if(!Online.cityLink||m.city!==1||m.stations!==m.checkpoints?.length)return;
   math??=racePace();
   const track=r.course||r.circuit||GlobalTrack;
   const q={id:m.track,w:m.width,length:m.length,route:!!r.course,stations:m.checkpoints,
     grid:m.members.map(p=>p.grid),line:m.members.some(p=>p.ai)?RaceWard.line(track):null};
   const node=r.node={q,prizes:m.prizes,slots:new Map(),gates:[],socket:false,reported:false,
     total:r.laps*m.stations,at:0,sample:0,ms:0,serverAt:0,ticket:null,prior:null};
   for(const [i,u] of m.members.entries()){
     const p=r.riders[i];p.netSeq=-1;p.netRevision=0;p.arrival=null;p.receivedAt=0;
     p.limit=math.speedLimit(q,u.style,u.mods);
     if(p.ai){p.pilot=math.pilot(q,{id:m.room,laps:m.laps,members:m.members},i);p.pilot.contact(u.contact)}
     else if(!p.me)node.slots.set(u.slot,p);
     else reset(r,{point:u.grid,seq:-1,ms:0})
   }
 }
 function reset(r,m){
   const node=r.node;if(!node)return;
   const [x,y,z]=m.point,ms=m.ms||0;
   r.seq=max(r.seq,m.seq||0);
   Object.assign(node,{prior:{x,y,z,ms},ms,serverAt:0,at:0,ticket:null,gates:[],reported:false});
   r.me.arrival=null
 }
 function sync(r,m){
   if(!r.node)return;
   if(m.city!==1){r.node=null;return}
   r.node.socket=!!m.socket
 }
 function keep(r,p,m,i,stamp){
   const a=r.node;if(!a)return false;
   const row=m.rows[i],ack=m.ack[i],revision=row[14];
   if(p.me)a.gates=a.gates.filter(g=>g[0]>=row[8]);
   if(revision!==p.netRevision){
     p.netRevision=revision;p.netSeq=ack;p.arrival=null;p.receivedAt=0
   }
   const recent=p.me?r.seq>ack:p.ai||p.netSeq>ack&&stamp-p.receivedAt<630;
   p.netSeq=max(p.netSeq,ack);
   if(m.over||row[11]!=null||row[13]||row[15]){p.arrival=null;return false}
   return recent
 }
 function position(r,p,v,next){
   p.marker=next;p.next=r.course?min(next,r.stations-1):next;
   p.s=p.progress=math.progress(r.node.q,r.node.q.grid[p.bib-1],v,next,r.laps)
 }
 function peer(slot,d){
   const r=race,a=r?.node;
   if(!r?.online||!a||r.over||!Online.cityLink||d.length!==17&&d.length!==18||d[0]!==4||d[1]!==r.netId)return;
   const p=a.slots.get(slot),stamp=performance.now();
   if(!p||p.out||p.finish!=null||Online.peers.get(p.id)?.slot!==slot)return;
   const [,,seq,revision,ms,x,y,z,heading,speed,pitch,roll,brake,next,place,finish,gain,wheelRate=0]=d;
   if(!Number.isSafeInteger(seq)||seq<=p.netSeq||revision!==p.netRevision||
      !Number.isInteger(ms)||ms<0||ms>r.limit||abs(ms-(stamp-r.netStart))>1800||
      ![x,y,z,heading,speed,pitch,roll].every(Number.isFinite)||abs(x)>50000||abs(z)>50000||
      abs(y)>5000||abs(heading)>100000||abs(speed)>p.limit||abs(pitch)>4||abs(roll)>4||
      !Number.isInteger(wheelRate)||abs(wheelRate)>320||wheelRate&&abs(roll)<1.26||
      typeof brake!=='boolean'||!Number.isInteger(next)||next<0||next>a.total||
      !Number.isInteger(place)||place<1||place>r.riders.length||
      (next===a.total?finish!==ms||gain!==math.prize(a.prizes,place):finish!==null||gain!==0))return;
   if(next&&math.station(a.q,next-1)-a.q.grid[p.bib-1][4]>p.limit*ms/1000+5)return;
   const from=p.target;
   if(from&&p.receivedAt&&hypot(x-from.x,y-from.y,z-from.z)>p.limit*(stamp-p.receivedAt+350)/1000+5)return;
   p.receivedAt=stamp;p.netSeq=seq;p.speed=abs(speed);p.arrival=finish;
   p.target={x,y,z,a:heading,speed,pitch,roll,brake,stamp,revision,wheelRate};
   position(r,p,p.target,next)
 }
 function rivals(r,a,stamp,ms){
   for(const p of r.riders){
     if(!p.ai||p.finish!=null)continue;
     const v=p.pilot.sample(ms);p.target={...v,stamp,revision:0};p.speed=v.speed;
     p.s=p.progress=v.s;
     while(p.marker<a.total&&v.s>=math.station(a.q,p.marker))p.marker++;
     if(ms>=p.pilot.finish){p.arrival=p.pilot.finish;p.marker=a.total}
   }
 }
 const time=p=>p.finish==null?p.arrival??Infinity:round(p.finish*1000);
 function rank(r){
   const order=r.riders.slice().sort((x,y)=>x.finish!=null&&y.finish!=null?x.rank-y.rank:
     Number(x.finish==null)-Number(y.finish==null)||time(x)-time(y)||Number(!!x.out)-Number(!!y.out)||
     y.progress-x.progress||x.bib-y.bib);
   order.forEach((p,i)=>{if(p.finish==null)p.rank=i+1});
   r.place=r.me.rank
 }
 function sample(r,a,ms){
   const p=r.me,c=r.car,q=a.q,previous=a.prior;
   const v={x:c.x,y:c.y,z:c.z,a:c.a,speed:c.sp,pitch:c.pitch,roll:c.roll,brake:c.brake>0,ms};
   if(c.wheelRate)v.wheelRate=c.wheelRate;
   const old=p.marker;
   let next=old;
   while(next<a.total&&math.cross(previous,v,q.stations[next%r.stations],q)){
     a.gates.push([next,previous.ms,previous.x,previous.y,previous.z,ms,v.x,v.y,v.z]);next++
   }
   position(r,p,v,next);a.prior=v;
   if(next!==old)raceChime(r);
   if(next===a.total)p.arrival=ms;
   return floor(next/r.stations)!==floor(old/r.stations)
 }
 function transmit(r,a,stamp,ms){
   const p=r.me,v=a.prior,ticket=a.ticket,mesh=window.parkOnline?.mesh;
   const seq=++r.seq;
   const packet=[4,r.netId,seq,r.revision,v.ms,v.x,v.y,v.z,v.a,v.speed,v.pitch,v.roll,v.brake,
     p.marker,ticket?.[1]??p.rank,ticket?.[0]??null,ticket?.[2]??0];
   if(v.wheelRate)packet.push(v.wheelRate);
   let fast=true;
   for(const [slot,rival] of a.slots){
     if(rival.out||rival.away)continue;
     if(Online.peers.get(rival.id)?.slot!==slot||!mesh?.send(slot,packet)||
        rival.finish==null&&ms>800&&(!rival.receivedAt||stamp-rival.receivedAt>630))fast=false
   }
   return fast
 }
 function step(r,stamp){
   const a=r.node;
   if(!a||!r.started||r.over)return;
   const ms=a.ms=max(a.ms,min(r.limit,round(stamp-r.netStart)));
   r.left=max(0,r.limit-ms);
   if(stamp<a.at)return;
   a.at=max(stamp+1,(a.at||stamp)+70);
   rivals(r,a,stamp,ms);
   const lap=!r.finished&&!a.ticket&&sample(r,a,ms);
   rank(r);
   if(gate==='cup'&&stamp>=a.sample){a.sample=stamp+250;updateBoard(r)}
   if(r.finished)return;
   if(!a.ticket&&r.me.marker===a.total)a.ticket=[ms,r.me.rank,math.prize(a.prizes,r.me.rank)];
   const fast=transmit(r,a,stamp,ms);
   const socket=a.socket||!fast;
   if(!lap&&a.reported&&fast===a.fast&&stamp-a.serverAt<(a.ticket?450:socket||r.visibleUntil>sim?100:5000))return;
   // Send the world pose first so the room can validate the racing position.
   // The reliable report retains gate crossings until the room acknowledges.
   Online.position(true);
   if(send('drive',{room:r.netId,revision:r.revision,seq:r.seq,...a.prior,next:r.me.marker,
       gates:a.gates,ticket:a.ticket,peer:fast})){
     a.serverAt=stamp;a.reported=true;a.fast=fast
   }
 }
 return {configure,sync,keep,reset,peer,step}
})();
