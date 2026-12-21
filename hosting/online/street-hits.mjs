// The street's firing client selects the contacts. A compatible player at
// the other end confirms a hit from their own short motion history. Pair
// the two authenticated sockets in either order and settle each pair once.
// Only legacy shooters need the old spatial scan.
export function streetHits(ctx,{free,views,creatures,life,damage,camps,street,kinds,distance}){
 const {players,send}=ctx,waiting=new Set(),tables=new WeakMap(),serial=new WeakMap();
 function table(q){
   if(!tables.has(q))tables.set(q,new Map());
   return tables.get(q)
 }
 function key(p,id){return p.slot+'/'+p.shift+'/'+id}
 function matches(v,d){
   return v[1]===d[1]&&v[2]===d[2]&&v[3]===d[3]&&v[4]===d[4]&&v[5]===d[5]&&
     v[6]===d[10]&&v[7]===d[11]&&v[8]===d[12]
 }
 function eligible(b,t){
   const {p,q,d}=b;
   return t<=b.end&&p.ws===b.from&&q.ws===b.to&&p.shift===d[10]&&q.shift===d[12]&&
     players.get(p.id)===p&&players.get(q.id)===q&&free(p)&&free(q)&&q.ride===b.ride
 }
 function discard(b){
   waiting.delete(b);table(b.q).delete(b.key)
 }
 function complete(b,v,t){
   if(!matches(v,b.d))return;
   discard(b);
   if(v[9]<=0||!eligible(b,t))return;
   // Use the room's original muzzle and impact, never a position from
   // the returning peer. The bell or either player can move mid-flight.
   const d=b.d;
   life.accept(b.p,b.q,d[2],v[9]/1000,t,{x:d[6],y:d[7],z:d[8]},
     b.radius?{x:d[3],y:d[4],z:d[5]}:null)
 }
 function decision(q,m,t){
   const v=m.v;
   if(!q.nodeHits||!free(q)||!Array.isArray(v)||v.length!==10||v[8]!==q.shift||
      !Number.isSafeInteger(v[1])||v[1]<1||typeof v[2]!=='string'||v[2].length>12||
      !v.slice(3).every(Number.isFinite)||![1,2].includes(v[7])||!Number.isInteger(v[9])||
      v[9]<0||v[9]>(v[7]===2?770:1000))return;
   const p=players.get(v[0]);
   if(!p?.nodeHits||p===q||p.shift!==v[6]||!free(p))return;
   const list=table(q),id=key(p,v[1]),b=list.get(id);
   if(b?.d){complete(b,v,t);return}
   // RTC can cross before the attack arrives on the ordered socket.
   if(v[1]<=(serial.get(p)||0)||b||list.size>=48)return;
   const early={p,q,from:p.ws,to:q.ws,key:id,v,end:t+450};
   list.set(id,early);waiting.add(early)
 }
 function retry(b){
   b.asked=true;
   send(b.q,{t:'field.review',slot:b.p.slot,d:b.d})
 }
 function tick(t){
   for(const b of waiting){
     if(t>b.end||b.p.ws!==b.from||b.q.ws!==b.to)discard(b);
     else if(b.d&&!b.asked&&t>=b.again)retry(b)
   }
 }
 const sent=(m,q)=>{
   const mask=q.slot<30?m.traceLo:m.traceHi;
   return q.nodeHits&&Number.isInteger(mask)&&mask>=0&&mask<2**30&&!!(mask&(1<<(q.slot%30)))
 };
 function claim(p,m,k,radius,t){
   if(!Number.isSafeInteger(m.stroke)||m.stroke<1||m.stroke<=(serial.get(p)||0))return;
   serial.set(p,m.stroke);
   if(!Array.isArray(m.contacts)||m.contacts.length>60)return;
   const used=new Set();
   for(const row of m.contacts){
     if(!Array.isArray(row)||row.length!==4)continue;
     const [who,warp,mode,step]=row,q=players.get(who);
     if(!q||q===p||!free(q)||used.has(q)||warp!==q.shift||!Number.isSafeInteger(step)||
       (mode===1?m.rival!==q.id:mode!==2||!radius||m.rival===q.id)||
       q.ride&&(k==='fist'||q.ride.id===p.ride?.id))continue;
     used.add(q);
     if(!q.nodeHits){
       // An older spectator cannot return a receipt. Preserve its original
       // checks on this one mixed pair only, never scan the street again.
       life.resolve(p,life.rivals(p,m,k,radius,t,q),t);continue
     }
     if(ctx.school?.inside(q)||ctx.school?.hit(p,q)||radius&&ctx.school?.hit(m,q))continue;
     const d=[5,m.stroke,k,m.x,m.y,m.z,p.x,p.y,p.z,p.a,p.shift,mode,warp,step];
     const list=table(q),id=key(p,m.stroke),prior=list.get(id);
     if(list.size>=48&&!prior)continue;
     if(prior)discard(prior);
     const b={p,q,key:id,d,radius,from:p.ws,to:q.ws,ride:q.ride,again:t+185,end:t+900};
     list.set(id,b);waiting.add(b);
     if(prior?.v&&prior.p===p&&prior.to===q.ws&&prior.from===p.ws&&prior.end>=t&&matches(prior.v,d))complete(b,prior.v,t);
     else if(!sent(m,q))retry(b)
   }
 }
 function monsters(p,m,k,power,radius,t){
   // A ray has one primary contact. A blast can still include other IDs.
   const fist=k==='fist',direct=fist?m.id:m.rival==null?m.hit:null;
   const splash=!fist&&radius&&Array.isArray(m.splash)?m.splash.slice(0,32):[];
   if(!direct&&!splash.length)return;
   const view=views.get(p);if(!view)return;
   for(const id of new Set([direct,...splash])){
     const n=creatures.get(id);
     if(!n||!view.ids.has(id)||ctx.ward?.inside(n)||ctx.school?.hit(p,n)||radius&&ctx.school?.hit(m,n))continue;
     if(fist){
       if(ctx.ward?.stop(p,n))continue;
       if(n.camp!=null){life.shoot(p,t);p.firedAt=t;p.firedGun=null}
     }else if(!n.elite&&(k==='glaze'||k==='bolt'))n.stop=t+700;
     damage(n,p,Math.round(power*(id===direct?1:.58)*(fist&&n.camp==null?1:camps.scale(n,k))),t)
   }
 }
 function legacy(p,m,k,power,radius,t){
   const {x,y,z}=m;
   const targets=life.rivals(p,m,k,radius,t);
   ctx.modules.motor?.impact?.(p,{x,y,z,power,radius});
   life.resolve(p,targets,t);
   // Snapshot before applying AoE. A new phase never inherits the previous hit.
   for(const n of [...creatures.values()]){
     if(!creatures.has(n.id))continue;
     const height=n.height??kinds[n.kind][2],dy=y-n.y-(n.air??(n.kind==='moth'?2.4:0));
     const dist=Math.hypot(x-n.x,z-n.z,Math.max(0,-dy,dy-height));
     const direct=m.hit===n.id&&dist<height+1.4;
     if((!direct&&(!radius||dist>radius))||distance(n,p)>220||ctx.ward?.inside(n)||ctx.ward?.hit(m,n)||
       ctx.school?.hit(m,n)||ctx.school?.hit(p,n))continue;
     if(n.camp!=null&&!street.visible({x:p.x,y:p.y+1.36,z:p.z},{x:n.x,y:n.y+n.air+height*.5,z:n.z}))continue;
     if(!n.elite&&(k==='glaze'||k==='bolt'))n.stop=t+700;
     damage(n,p,Math.round(power*(direct?1:.58)*camps.scale(n,k)),t);
   }
 }
 return {sent,decision,tick,claim,monsters,legacy}
}
