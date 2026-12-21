// Removable street sets live in their own small index. Their presence must
// never change building IDs, road-piece IDs or the world's random sequence.
const StreetImpacts=(()=>{
 const mounted=new Map(),closed=new Map(),moving=[];
 const key=(area,id)=>area+':'+id;
 const clock=()=>Online.active?performance.now():sim*1000;
 const q=x=>round(x*100)/100;
 // Neighbour groups can change with local sunlight and free space. A
 // different scene occupying the same source cell is a different target.
 const match=(set,row)=>!set||set.kind===row[2]&&abs(set.o.x-row[3])<.08&&abs(set.o.z-row[4])<.08;
 function waits(area,id,part=0){
   if(!closed.size)return false;
   const name=key(area,id),c=closed.get(name+':'+part);
   return !!c&&c.until>clock()&&match(mounted.get(name),c.row)
 }
 let checkAt=0;
 /* @include gameplay/city-life/impact-fixtures.js */
 /* @include gameplay/city-life/impact-actors.js */
 /* @include gameplay/city-life/impact-debris.js */
 function record(row,ms,live){
   const [area,id,kind,x,z,part,vx,vz,dx,dz]=row;
   const name=key(area,id),k=name+':'+part,t=clock(),last=closed.get(k);
   const set=mounted.get(name);
   if(!match(set,row))return;
   if(last&&last.until>t&&match(set,last.row)){
     if(Online.active)last.until=t+ms;
     return
   }
   closed.set(k,{row,until:t+ms});
   if(!set)return;
   apply(set,part,vx,vz,dx,dz,live,ms)
 }
 function receive(m){
   if(!Online.active||Online.arena||!Array.isArray(m.row)||m.row.length!==10||
      !Number.isFinite(m.ms)||m.ms<=0||m.ms>46000)return;
   record(m.row,m.ms,!!m.live)
 }
 // Cup cars are separate from ordinary traffic leases. Only the local
 // driver may send a contact. Bots produce the same visuals locally.
 function racer(c){
   return !!race?.cup&&race.started&&!race.finished&&(race.car===c||c.cupBot&&!c.cupDone)
 }
 function report(c,msg){
   if(!Online.active||!race?.online||race.car!==c||!racer(c))return;
   // The mesh can coast for seconds between room checkpoints. Refresh
   // once per impact frame before the room measures the driver's reach.
   if(race.impactAt!==sim){race.impactAt=sim;Online.position(true)}
   Online.send({t:'activity.streetContact',room:race.netId,...msg})
 }
 function raceImpact(m){
   if(!race?.online||!race.started||race.finished||m.room!==race.netId)return false;
   if(m.walk){
     const n=crowd.find(n=>!n.pooled&&!n.seated&&!n.dead&&!n.captured&&!n.streetDown&&!n.down&&
       (n.walkId||n.walkHome)===m.walk&&abs(n.y-m.y)<2.24&&hypot(n.x-m.x,n.z-m.z)<4.8);
     if(!n||![m.vx,m.vz].every(Number.isFinite)||hypot(m.vx,m.vz)>38)return false;
     return !!toss(n,m.vx,m.vz,false,false,true)
   }
   if(!Array.isArray(m.row)||m.row.length!==10||!Number.isFinite(m.ttl)||m.ttl<=0||m.ttl>46000)return false;
   record(m.row,m.ttl,true);return true
 }
 function send(set,part,p,vx,vz,c){
   const {area,id,kind,o}=set;
   if(waits(area,id,part)||typeof SchoolGuard!=='undefined'&&SchoolGuard.target(o,p))return false;
   const scale=min(1,179/max(.001,hypot(vx,vz)));
   const row=[area,id,kind,q(o.x),q(o.z),part,q(vx*scale),q(vz*scale),q(p.x-o.x),q(p.z-o.z)];
   // Predict locally. A stale seat or a rejected report cannot permanently
   // close a shop. Only the room's echo extends the provisional lifetime.
   const ttl=part>0&&part<10?4400:area===2?29000:area===3||kind==='bench'?34000:46000;
   if(Online.active){
     const msg={row,...((o.pack||o.entry)?.mobile?{transit:true}:null)};
     if(race?.cup)report(c,msg);
     else Online.send({t:'field.streetCrash',...msg})
   }
   record(row,Online.active&&!race?.cup?2700:ttl,true);
   return true
 }
 function leaveSeat(o){
   const seat=player.stool;if(!seat||seat.p!==o.stop)return;
   if(o.tableInUse)return Mahjong.interrupted(o);
   // An accepted streetCrash already cancels the order in the room.
   // Don't send another cancel or announce a second result from interrupt().
   if(Online.active&&seat.mode==='food'&&seat.order!=null)seat.resolved=true;
   standUp(true)
 }
 function apply(set,part,vx,vz,dx,dz,live,remaining=0){
   const {o,area}=set,persons=o.people||[],p=V(o.x+dx,o.y+.62,o.z+dz);
   if(o.tableInUse)leaveSeat(o);
   if(part>0&&part<10){
     const n=persons[part-1];if(!n||n.onTrike)return;
     if(live)toss(n,vx,vz);else restoreActor(n,vx,vz,(4400-remaining)/1000,p.x,p.z);
     if(area===0)leaveSeat(o);
     return
   }
   if(part!==0&&!set.boxes.some(b=>b.part===part&&!b.dead))return;
   if(live)scatter(set,part,p,vx,vz);
   if(!part||part===10)leaveSeat(o);
   if(part){
     o.brokenSeats=(o.brokenSeats||0)|(1<<part);
     for(const b of set.boxes)if(b.part===part)b.dead=true;
     if(part===10)o.stop.o.dead=true;
     const n=persons[part-11];
     if(n){
       n.courtSit=false;
       if(live)toss(n,vx*.79,vz*.79);
       else restoreActor(n,vx*.79,vz*.79,(29000-remaining)/1000,n.x,n.z)
     }
     return
   }
   if(live)for(const n of persons){
     const q=o.entry||o.pack;
     if(n.onTrike&&q?.lead===n&&q.mobile&&!q.car&&!q.mirror)n.onTrike=false;
     if(n.onTrike||n.streetDown)continue;
     const d=hypot(n.x-p.x,n.z-p.z);
     // Near the bumper a shattered counter can strike its owner. Others
     // leave on foot instead of being flung from across the table.
     const f=d<1.83?clamp(1.18-.32*d,.44,.94):0;
     toss(n,vx*f,vz*f,!f)
   }
   unmount(o);set.remove(o)
 }
 function breakProp(box,p,vx,vz,c){
   return !box.dead&&send(box.streetSet,box.part,p,vx,vz,c)&&box.dead
 }
 function tick(dt){
   if(moving.length)advance(dt);
   if(!closed.size)return;
   const t=clock();if(t<checkAt)return;
   checkAt=t+160;
   for(const [k,c] of closed)if(c.until<=t){
     closed.delete(k);
     const [area,id,,,,part]=c.row;
     const set=mounted.get(key(area,id));
     if(part>=10&&set&&match(set,c.row)){
       set.o.brokenSeats&=~(1<<part);
       for(const b of set.boxes)if(b.part===part)b.dead=false;
       if(part===10&&!set.o.gone)set.o.stop.o.dead=false
     }else if(!part&&area===1)CityLife.checkBenches()
   }
 }
 function reset(){
   for(const set of mounted.values())unmount(set.o);
   for(const a of moving)a.source.streetDown=null;
   closed.clear();moving.length=0;checkAt=0
 }
 function forPeople(fn){for(const set of mounted.values())if(set.o.people)for(const n of set.o.people)fn(n)}
 return {fixture,propAt,people,push,breakProp,mount,unmount,progress,tick,draw,shadows,waits,receive,raceImpact,reset,occupiedAt,forPeople,
   inspect:()=>({sets:mounted.size,cells:gridSize(),closed:closed.size,actors:moving.slice()})}
})();
