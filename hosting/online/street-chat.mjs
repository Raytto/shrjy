import {reviewStreetText} from './chat-filter.mjs';

// A street room is an independent audience. Never use the roster broadcast,
// mesh transport, zone snapshots, player saves or a history of message bodies.
const reach=35,maxRise=3,span=10000;
export function streetChat(ctx){
  const {players,modules}=ctx;
  // A short, account-scoped cooldown outlives a reconnect. Only numeric times
  // are kept, with no timer or background task while the room is idle.
  const quota=new Map();
  let reapAt=0;
  function allow(id,now){
    if(now>=reapAt){
      for(const [key,row] of quota)if(row.expires<=now)quota.delete(key);
      reapAt=now+span
    }
    let row=quota.get(id);
    if(!row){row={times:[],attempts:[],expires:0};quota.set(id,row)}
    const since=now-span;
    while(row.times[0]<=since)row.times.shift();
    while(row.attempts[0]<=since)row.attempts.shift();
    if(row.times.length>=5||now-row.times.at(-1)<1000||row.attempts.length>=10)return null;
    row.attempts.push(now);row.expires=now+span;
    return row
  }
  function present(p){
    return !!p.started&&p.hp>0&&!p.bot&&!p.hidden&&!p.disconnected&&!p.activity&&!p.transit&&
      p.ws?.readyState===1&&players.get(p.id)===p&&!modules.campus?.live?.(p)&&
      Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z)
  }
  return function speak(p,raw,now){
    const reject=reason=>ctx.send(p,{t:'street.chat.error',reason});
    if(!present(p))return reject('away');
    const row=allow(p.id,now);
    if(!row)return reject('rate');
    const {text,reason}=reviewStreetText(raw);
    if(reason)return reject(reason);
    row.times.push(now);p.lastInput=now;p.warning='';
    const packet=JSON.stringify({t:'street.chat',id:p.id,text,until:now+span});
    ctx.send(p,packet);
    for(const peer of players.values()){
      if(peer===p||!present(peer))continue;
      // Motor synchronises seated passengers to the vehicle's street pose.
      const dy=p.y-peer.y;
      if(Math.abs(dy)>maxRise||(p.x-peer.x)**2+dy*dy+(p.z-peer.z)**2>reach*reach)continue;
      ctx.send(peer,packet,true)
    }
  }
}
