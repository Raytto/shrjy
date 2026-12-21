// One admission line for Survival. Each departed aircraft takes a private
// simulation with it. A later player cannot spawn into a running contest.
import {waitingRoom} from './queue.mjs';
import {legacyLook} from './character-wire.mjs';
import {room,resumeMatches} from './room.mjs';
import zone from './zone.mjs';
import rubble from './rubble.mjs';
import {publicRating} from './arena-rating.mjs';
import arena from './arena.mjs';
export const arenaCap=30;
export function arenaPool(accounts,settings={}){
 const clock=settings.clock||Date.now,players=new Map(),clients=new Set(),rooms=new Set();
 const send=(p,m)=>{if(p.ws?.readyState===1)p.ws.send(JSON.stringify(m))};
 const reject=(ws,why)=>{send({ws},{t:'bye',why});ws.close(1008)};
 // Admission covers a lobby, not spectators and previous matches in flight.
 const waiting={get size(){let n=0;for(const r of rooms)if(!r.ctx.modules.arena.sealed)n+=r.players.size;return n}};
 const queue=waitingRoom({players:waiting,cap:arenaCap,clock,send,reject});
 const retries=new Map();
 const unsettled=id=>{for(const r of rooms)if(r.ctx.modules.arena.hasPending(id))return true;return false};
 let nextPing=0;
 function refresh(){
   players.clear();
   for(const r of rooms)for(const p of r.players.values())if(!p.bot)players.set(p.id,r)
 }
 function lobby(){
   for(const r of rooms)if(!r.ctx.modules.arena.sealed&&r.players.size<arenaCap)return r;
   // Do not expose street cash, last position, world saves or garage writes.
   // Only the verified identity and the separate rating journal travel here.
   const profile=data=>({name:data.name,id:data.id,avatar:data.avatar,look:data.look,lookRev:data.lookRev,device:data.device,outfit:data.outfit,cash:0,pos:null,data:{}});
   const shadow={enter:profile,load:id=>profile(accounts.load(id)),history:()=>[],flush(){},clean(){},close(){}};
   const r=room(shadow,{zone,rubble,arena:ctx=>arena(ctx,accounts.arena,settings)},
     {arena:true,clock,requireZones:true,timeout:30000});
   rooms.add(r);return r
 }
 function socket(ws){
   ws.live=ws.queuedAt=clock();clients.add(ws);
   const pong=()=>{ws.live=clock()};
   const error=()=>ws.terminate();
   const closed=code=>{clients.delete(ws);retries.delete(ws);if(ws.line)queue.closed(ws,code===1006||code===1005)};
   const begin=clock();let budget=30,at=begin,identity=null,costumes=false;
   // Retry only the verified player's idempotent storage operation. Never
   // replay queue admission, a one-time login ticket or a socket handoff.
   const store=(action,success,n=0)=>{
     let value;
     try{
       if(unsettled(identity.id))throw Error('Pending settlement');
       value=action()
     }catch{
       if(n>=5)return reject(ws,'战绩服务暂时繁忙，请稍后再试');
       retries.set(ws,{at:clock()+200*2**n,run:()=>store(action,success,n+1)});
       return
     }
     success(value)
   };
   const showProfile=(page,first=false)=>store(()=>publicRating(accounts.arena.profile(identity.id,page)),
     history=>send({ws},{t:'arena.profile',...(first?{name:identity.name,avatar:identity.avatar,
       ...(identity.look?{look:costumes?identity.look:legacyLook(identity.look)}:{})}:{}),history}));
   function attach(r,data,resume,m){
     clients.delete(ws);retries.delete(ws);
     ws.off('message',onMessage);ws.off('close',closed);ws.off('pong',pong);ws.off('error',error);
     r.socket(ws);
     // Identity is produced locally after verification. Never accept a
     // ticket-like profile object from the network, including on resume.
     const join={t:'join',ver:1,zones:1,costumes:costumes?1:0,wire:m.wire,motion:m.motion,mesh:m.mesh,
       ...(resume?{resume}:{ticket:{id:data.id,name:data.name,device:data.device,avatar:data.avatar,look:data.look,lookRev:data.lookRev,outfit:data.outfit}})};
     ws.emit('message',Buffer.from(JSON.stringify(join)),false);
     refresh()
   }
   const onMessage=(raw,binary)=>{
     if(ws.readyState!==1)return;
     const now=clock();
     budget=Math.min(30,budget+(now-at)/250)-1;at=now;
     if(binary||raw.length>1700||budget<0)return reject(ws,'请稍后重试');
     let m;try{m=JSON.parse(raw)}catch{return ws.close(1003)}
     if(!m||typeof m!=='object')return ws.close(1003);
     ws.live=now;
     if(identity){
       if(m.t==='quit'){ws.close(1000);return}
       if(retries.has(ws))return;
       if(m.t==='arena.active'||m.t==='arena.history'){
         ws.lockerUntil=now+600000;
         if(m.t==='arena.active')return
       }
       if(m.t==='arena.history')return showProfile(m.page);
       if(m.t!=='arena.match')return;
       m={t:'join',zones:1,ver:1,mesh:m.mesh,wire:m.wire,motion:m.motion,outfit:m.outfit}
     }
     if(m.t!=='join'){
       if(!queue.message(ws,m,now))reject(ws,'请先登录');
       return
     }
     if(m.ver!==1||m.zones!==1)return reject(ws,'游戏版本更新了，请刷新页面');
     if(!identity)costumes=m.costumes===1;
     const resumed=typeof m.resume==='string'&&m.resume.length===43;
     let r,data,resume;
     if(resumed){
       if(ws.line)return reject(ws,'请重新连接');
       for(const match of rooms)if([...match.players.values()].some(p=>resumeMatches(p,m.resume,now))){r=match;break}
       if(!r)return reject(ws,'本局已结束，请重新进入')
       resume=m.resume
     }else{
       if(identity)data=identity;
       else{
         if(!ws.line||!queue.open(ws.line.key))return reject(ws,'请先排队');
         try{data=accounts.enter(m.ticket)}catch{return reject(ws,'登录已过期，请重新验证手机')}
       }
       refresh();
       r=players.get(data.id);
       // A fresh verified login intentionally starts a new match after
       // settlement. Only an explicit live resume may replay the old podium.
       if(r?.players.get(data.id)?.result){
         const old=r.players.get(data.id);
         if(!old.ws||old.device===data.device){
           r.ctx.dismiss(old,'战绩已保存');r=null;refresh()
         }
       }
       if(r){
         const p=r.players.get(data.id);
         if(p.ws||!p.disconnected||now-p.disconnected>30000)return reject(ws,'该角色已在另一页面参赛');
         // A browser refresh may bring a new OTP ticket. Restore the live
         // match and inventory, never count it as a fresh entrant.
         resume=p.resume;p.device=data.device
       }
       if(!identity&&!queue.take(ws,!!r))return reject(ws,'当前对局名额已满');
       if(!r&&!identity){
         identity={name:data.name,id:data.id,avatar:data.avatar,look:data.look,lookRev:data.lookRev,device:data.device};
         ws.arenaLocker=identity;ws.lockerUntil=now+600000;
         return showProfile(0,true)
       }
       if(!r){
         data.outfit=m.outfit;
         return store(()=>accounts.arena.saveStyle(data.id,m.outfit),()=>{
           // A different tab may have succeeded while storage was busy.
           refresh();
           if(players.has(data.id))return reject(ws,'该角色已在另一页面参赛');
           attach(lobby(),data,null,m)
         })
       }
     }
     attach(r,data,resume,m)
   };
   ws.on('pong',pong);ws.on('message',onMessage);ws.on('close',closed);ws.on('error',error)
 }
 function tick(){
   const now=clock();
   if(now>=nextPing){
     nextPing=now+8000;
     for(const ws of clients){
       if(ws.lockerUntil&&now>ws.lockerUntil){reject(ws,'选装页长时间无操作，已返回模式选择');continue}
       if(now-ws.live>30000||!ws.line&&!ws.lockerUntil&&now>ws.queuedAt+12000)ws.terminate();
       else if(ws.readyState===1)ws.ping()
     }
   }
   for(const r of rooms){
     const game=r.ctx.modules.arena;
     if([...r.players.values()].some(p=>!p.bot))r.tick();
     else game.retryResults(false);
     if(!game.pending&&![...r.players.values()].some(p=>!p.bot)){
       game.close();r.close();rooms.delete(r)
     }
   }
   for(const [ws,job] of retries)if(now>=job.at){
     retries.delete(ws);
     if(ws.readyState===1&&clients.has(ws))job.run()
   }
   refresh();queue.tick(now)
 }
 function close(){
   queue.clear();for(const ws of clients)ws.terminate();
   for(const r of rooms){
     const game=r.ctx.modules.arena;
     game.retryResults();
     if(game.pending)console.error('Arena storage unavailable at shutdown, unconfirmed results',game.pending);
     game.close();r.close()
   }
   retries.clear();rooms.clear();players.clear();clients.clear()
 }
 function forgetDevice(d){
   if(!d)return;
   for(const ws of clients)if(ws.arenaLocker?.device===d)reject(ws,'已退出账号');
   for(const r of rooms)r.forgetDevice(d);refresh()
 }
 return {socket,players,clients,rooms,tick,queue,forgetDevice,close}
}
