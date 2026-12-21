import {secret,full} from './accounts.mjs';
import {legacyCharacterPacket,saveCharacter} from './character-wire.mjs';
import {waitingRoom} from './queue.mjs';
import {chooseSpawn} from './spawns.mjs';
import saturday from './saturday.mjs';
import beach from './beach.mjs';
import orbs from './orbs.mjs';
import racket from './racket.mjs';
import bumper from './bumper.mjs';
import streetKick from './street-kick.mjs';
import campusCS from './campus-cs.mjs';
import {streetChat} from './street-chat.mjs';
import boards from './boards.mjs';
import {malt} from './malt.mjs';
import school from './school.mjs';

const appearance=p=>p.look||p.lookRev?{look:p.look,lookRev:p.lookRev}:{};
const hitCapability=p=>p.nodeHits?{hits:1}:{};
export const fresh=p=>({id:p.id,name:p.name,avatar:p.avatar,...appearance(p),...hitCapability(p),x:p.x,y:p.y,z:p.z,a:p.a,hp:p.hp,ride:p.ride,activity:p.activity,slot:p.slot,
 ...(p.kit?{shirt:p.shirt,hat:p.hat,bot:!!p.bot,medal:p.medal}:{})});
const position=p=>({x:p.x,y:p.y,z:p.z,a:p.a});
const inTown=(x,y,z,a)=>[x,y,z,a].every(Number.isFinite)&&x>=-17200&&x<=37800&&z>=-30500&&z<=20500&&y>=-250&&y<=5000&&Math.abs(a)<100000;
const safeMoney=n=>Number.isSafeInteger(n)&&n>0&&n<=1e9;
const fine=n=>Math.round(n*100)/100;
export const cap=60;
const checkpointMs=5000;
// A reconnect's first reply can die with the transport. Until the client
// acknowledges the new visit, its original key may recover that same seat
// once the new socket is gone/silent. Never evict a responsive replacement.
export const resumeMatches=(p,key,t)=>typeof key==='string'&&key.length===43&&
 (p.resume===key||p.unheard===key&&t<p.untilAck&&(!p.ws||t-p.lastSeen>5200));
export function room(accounts,factories,options={}){
 const players=new Map(),modules={},pending=new Set(),clients=new Set();
 const idle=options.idle||600000,hidden=options.hidden||120000,timeout=options.timeout||30000;
 const clock=options.clock||Date.now;
 let sunriseAt=0,seq=0,previous=clock(),nextWrite=0,nextClean=0,nextState=0,nextPing=0;
 function send(p,m,optional=false){
   const ws=p.ws;if(!ws||ws.readyState!==1)return;
   if(ws.bufferedAmount>1024*1024){ws.terminate();return}
   if(optional&&ws.bufferedAmount>65536)return;
   ws.send(typeof m==='string'||m instanceof Uint8Array?m:JSON.stringify(p.costumes?m:legacyCharacterPacket(m)));
 }
 function broadcast(m,except){
   const s=JSON.stringify(m),previous=legacyCharacterPacket(m);
   const legacy=previous===m?s:JSON.stringify(previous);
   for(const p of players.values())if(p!==except)send(p,p.costumes?s:legacy)
 }
 function notice(p,text){send(p,{t:'notice',text:String(text).slice(0,180)})}
 function save(p){pending.add(p)}
 function checkpointDue(p,t){
   const age=t-Math.max(p.lastSaved,p.firstReportAt??p.lastSaved);
   if(age<checkpointMs)return false;
   // The first browser report can trail login. Do not write its old
   // position just before the next 5 s sample and then wait another 5 s.
   // This hint can only delay a normal write. Missing packets, repeated
   // flags and a stalled tab cannot extend the wait beyond this window.
   const elapsed=t-p.positionReport;
   return !(elapsed>=checkpointMs-1000&&elapsed<checkpointMs+250&&age<checkpointMs+1250)
 }
 let retryWrite=0,writeError=false,pendingDrops=null;
 function flush(force=false,placement=null){
   if(!pending.size&&!pendingDrops)return true;
   if(!force&&retryWrite>clock())return false;
   try{
     const t=clock();
     // Street drops and their claimants form one SQLite transaction. A
     // disconnect or shutdown must also drain the affected final state.
     const ready=[...pending].filter(p=>force||pendingDrops||p===placement?.owner||!p.meshCity||!p.ws||
       players.get(p.id)!==p||checkpointDue(p,t));
     if(!ready.length&&!pendingDrops)return true;
     for(const p of ready)modules.motor?.checkpoint?.(p);
     accounts.flush(ready,pendingDrops,placement?.boards);
     for(const p of ready){pending.delete(p);if(p.meshCity)p.lastSaved=t}
     pendingDrops=null;retryWrite=0;writeError=false;
     return true
   }catch(e){
     if(!writeError){
       console.error('Street save pending',e?.name);writeError=true;
       for(const p of pending)notice(p,'正在恢复存档连接，请稍候')
     }
     retryWrite=clock()+1000;
     return false
   }
 }
 function balance(p,n,why,holdNotice=false){
   if(!Number.isSafeInteger(p.cash+n)||p.cash+n<0||p.cash+n>2e9)return false;
   p.cash+=n;p.ledger.push([clock(),n,p.cash,String(why||'').slice(0,80)]);save(p);
   const at=p.ledger.at(-1)[0];
   if(p.meshCity)p.assetChanges.push([n,p.ledger.at(-1)[3],at]);
   else if(!holdNotice)send(p,{t:'balance',cash:p.cash,n,why,at});
   return true;
 }
 // Commit the private purchase and purse together. key and why come only
 // from the server-side callbacks below, never from the packet.
 function buyStreet(p,price,next,key,why){
   const prior=p.data[key],cash=p.cash,ledger=p.ledger.length,assetCount=p.assetChanges?.length;
   const at=clock();
   if(!safeMoney(price)||!balance(p,-price,why,true))return 'funds';
   p.data[key]=next;
   if(!flush(false,{owner:p})){
     p.cash=cash;p.ledger.length=ledger;
     if(p.meshCity)p.assetChanges.length=assetCount;
     if(prior!==undefined)p.data[key]=prior;else delete p.data[key];
     return 'storage'
   }
   if(!p.meshCity)send(p,{t:'balance',cash:p.cash,n:-price,why,at})
 }
 function publishAssets(p,t){
   if(!p.meshCity||!p.ws||t-p.assetAt<checkpointMs)return;
   const field=modules.field?.assetDelta?.(p);
   if(!p.assetChanges?.length&&!field)return;
   // The server owns the ledger. No client-provided total or reward is
   // accepted. The phone only needs its newest twelve entries per batch.
   send(p,{t:'asset.sync',cash:p.cash,changes:p.assetChanges.slice(-12),count:p.assetChanges.length,at:t,...(field?{field}:{})});
   p.assetChanges.length=0;p.assetAt=t;
 }
 // The credit is committed with gameplay state. Acknowledging the visual
 // receipt only dismisses it and can never produce a second balance change.
 function receipt(p,kind,title,amount,elapsed,fee=0){
   if(options.arena)return;
   const list=p.data.receipts??=[];
   const item={id:secret(),kind,title,amount,fee,elapsed:Math.max(0,Math.round(elapsed))};
   list.push(item);if(list.length>8)list.shift();
   save(p);send(p,{t:'receipt',item})
 }
 function teleport(p,x,y,z,a=p.a,clear=false){
   if(!inTown(x,y,z,a))return false;
   const safe=modules.campus?.relocate?.(p,x,y,z,a);
   if(safe){({x,y,z,a}=safe);clear=true}
   Object.assign(p,{x,y,z,a,stamp:clock(),shift:p.shift+1,allow:0,grace:clock()+1750,driveTravel:0,zView:null});
   if(clear)p.lastSafe=position(p);
   send(p,{t:'warp',x,y,z,a,shift:p.shift,...(clear?{clear:1}:{})});save(p);return true;
 }
 // Shared street time. A 360 s day starts at 08:00 for the first arrival.
 const dayHour=(t=clock())=> (8+Math.max(0,t-sunriseAt)%360000/15000)%24;
 const ctx={players,modules,send,broadcast,notice,save,receipt,teleport,clock,dayHour,dismiss:drop,loadWorld:accounts.loadWorld,saveWorld:accounts.saveWorld,
   orbKeys:options.arena?[]:accounts.orbKeys?.()||[],
   stageDrops:rows=>{pendingDrops=rows},
   buyBoard:(p,price,next)=>buyStreet(p,price,next,'boards','留言木牌'),
   buyMalt:(p,price,next)=>buyStreet(p,price,next,'malt','搅搅糖'),
   commitBoards:(owner,boards)=>{save(owner);return flush(false,{owner,boards})},
   pay:(p,n,why)=>n===0||safeMoney(n)&&balance(p,-n,why),
   earn:(p,n,why)=>safeMoney(n)&&balance(p,n,why)};
 if(!options.arena)ctx.school=school(ctx);
 for(const [k,make] of Object.entries(factories))modules[k]=make(ctx);
 const speak=options.arena?null:streetChat(ctx);
 if(!options.arena)modules.boards=boards(ctx);
 if(!options.arena)modules.malt=malt(ctx);
 if(!options.arena){modules.saturday=saturday(ctx);modules.campus=campusCS(ctx);modules.kick=streetKick(ctx);modules.bumper=bumper(ctx);modules.beach=beach(ctx);modules.racket=racket(ctx);modules.orbs=orbs(ctx)}
 function call(name,method,...args){
   try{return modules[name]?.[method]?.(...args)}
   catch(err){
     console.error('room module error',name,method,err?.name,String(err?.stack?.split('\n')[1]||'').slice(-140));
     if(method==='handle')notice(args[0],'操作失败，请稍后再试');
   }
 }
 function each(method,...args){for(const key in modules)call(key,method,...args)}
 function drop(p,why='已离开 Online'){
   if(players.get(p.id)!==p)return;
   const ws=p.ws;
   send(p,{t:'bye',why});p.ws=null;p.resume=null;
   each('leave',p,why);
   players.delete(p.id);save(p);flush();broadcast({t:'left',id:p.id});
   if(ws){ws.player=null;ws.close(1000)}
 }
 function reject(ws,why){send({ws},{t:'bye',why});ws.close(1008)}
 const seats=options.arena?30:cap;
 const queue=waitingRoom({players,cap:seats,clock,send,reject});
 function connect(ws,m,t){
   let p,rejoin=false;
   if(m.ver!==1||options.requireZones&&m.zones!==1)return reject(ws,'游戏版本更新了，请刷新页面');
   if(typeof m.resume==='string'&&m.resume.length===43){
     if(ws.line)return reject(ws,'该连接正在排队，请先退出排队');
     p=[...players.values()].find(v=>resumeMatches(v,m.resume,t));
     if(!p||p.disconnected&&t-p.disconnected>timeout)return reject(ws,'会话已结束，请重新登录');
     if(p.unheard!==m.resume){p.unheard=m.resume;p.untilAck=t+18000}
     if(p.ws){const old=p.ws;old.player=null;p.ws=null;old.terminate()}
     rejoin=true;
   }else{
     let data;
     try{data=accounts.enter(m.ticket)}catch{return reject(ws,'登录已过期，请重新验证手机')}
     // A disconnected player's pending save may be newer than this ticket.
     if([...pending].some(p=>p.id===data.id)&&!players.has(data.id)){
       if(!flush())return reject(ws,'存档正在恢复，请稍后再试');
       data={...accounts.load(data.id),device:data.device}
     }
     if(!queue.take(ws,players.has(data.id)))return reject(ws,full);
     if(players.has(data.id)){
       const old=players.get(data.id);drop(old,'该角色已在其他页面登录');
       if(pending.has(old))return reject(ws,'存档正在恢复，请稍后再试');
       data={...accounts.load(data.id),device:data.device};
     }
     if(!players.size)sunriseAt=t;
     const slot=Array.from({length:seats},(_,i)=>i).find(i=>![...players.values()].some(v=>v.slot===i));
     const first=data.pos&&inTown(data.pos.x,data.pos.y,data.pos.z,data.pos.a)?{...data.pos}:chooseSpawn(players);
     p={...data,...first,slot,ledger:[],ride:null,activity:null,shift:0,hp:100,stamp:t,grace:t+2000,lastSafe:first,lastInput:t,hidden:0,lastSaved:t,allow:0,loadedAt:t};
     // Legacy accounts can predate the nested inventory and receipt map.
     p.data??={};
     modules.field?.prepare?.(p);
     modules.arena?.prepare?.(p);
     players.set(p.id,p);
   }
   p.zones=m.zones===1;p.motion=p.zones&&m.motion===1;p.mesh=p.zones&&m.mesh===1;
   p.meshCity=!options.arena&&p.zones&&m.city===1;
   // Re-negotiate on every socket, including a resume with different code.
   p.costumes=m.costumes===1;
   p.nodeHits=!!p.meshCity&&m.hits===1;
   p.canBoards=!options.arena&&m.boards===1;
   p.assetChanges=[];p.assetAt=t;p.firstFrame=true;p.zView=null;
   p.wire=p.motion&&m.wire===1&&!!modules.zone?.readPacket;
   Object.assign(p,{ws,resume:secret(),disconnected:0,stamp:t,warning:'',lastSeen:t}); ws.player=p;
   // The wallet is private. Include pending rows on immediate reconnect, too.
   const recent=[...p.ledger.slice(-12).reverse().map(([at,n,,why])=>[n,why,at]),...accounts.history(p.id)].slice(0,12);
   const schoolState=ctx.school?{schoolOpen:ctx.school.allowed(t,p)}:{};
   send(p,{t:'welcome',...schoolState,...(p.meshCity?{city:1}:{}),...hitCapability(p),receipts:options.arena?[]:p.data.receipts||[],moveN:p.moveN||0,wire:p.wire?1:0,recent,me:{...fresh(p),cash:p.cash},shift:p.shift,resume:p.resume,rejoin,now:t,sunriseAt,roster:[...players.values()].map(fresh),idle,hidden});
   broadcast({t:'arrived',p:fresh(p)},p);
   if(!rejoin)each('join',p);else each('resume',p);
 }
 function move(p,m,t){
   if(p.ride?.seat>0||m.shift!==p.shift||p.arenaPlane||options.arena&&!modules.arena.canMove(p,m))return;
   if(p.hp<=0||p.activity==='mahjong')return;
   if(p.meshCity&&m.n!==undefined&&(!Number.isSafeInteger(m.n)||m.n<=(p.moveN||0)))return;
   let {x,y,z,a}=m;
   if(!inTown(x,y,z,a))return;
   if(modules.campus?.restrict?.(p,m))return;
   if(p.ride?.seat===0&&modules.motor?.moveAllowed?.(p,m)===false)return;
   // The direct path sends sparse absolute checkpoints. Grant travel
   // strictly by elapsed wall time, never by packet count or client time.
   const dt=Math.max(0,Math.min(p.meshCity?5.6:1.3,(t-p.stamp)/1000));
   const maxSpeed=p.ride||p.activity==='race'?180:35;
   // Accumulate at wall-clock rate. Sending additional packets never increases travel credit.
   p.allow=Math.min(maxSpeed*(p.meshCity?Math.max(1.5,dt+.15):1.5),p.allow+maxSpeed*dt);
   p.stamp=t;
   const d=Math.hypot(x-p.x,z-p.z);
   if(d>p.allow+1.5&&(t>p.grace||d>6)||Math.abs(y-p.y)>Math.max(12,dt*180)&&!p.ride&&t>p.grace){
     if(t-(p.correction||0)>650){
       p.correction=t;send(p,{t:'warp',...position(p),shift:p.shift,correct:true});
     }
     return;
   }
   if(d>p.allow+1.5)p.grace=0;
   let travel=d;
   if(p.ride?.seat===0){
     if(p.meshCity){
       // Only sequenced trips can claim a winding path. Spend that same
       // travel credit once, including closed loops and the final dismount.
       if(m.n&&Number.isFinite(m.trip)&&m.trip>d)travel=Math.max(d,Math.min(m.trip,p.allow+1.5));
       p.driveTravel=(p.driveTravel||0)+travel
     }
     modules.motor?.driverMoved?.(p,x,y,z,t)
   }
   p.allow=Math.max(-1.5,p.allow-travel);
   p.zView=null;
   const moved=d>.001||p.y!==y||p.a!==a;
   Object.assign(p,{x,y,z,a});
   p.driveRoll=p.ride?.seat===0&&Number.isFinite(m.roll)&&Math.abs(m.roll)<=3.15?m.roll:0;
   p.wheelRate=Math.abs(p.driveRoll)>=1.26&&Number.isInteger(m.wheelRate)&&Math.abs(m.wheelRate)<=320?m.wheelRate:0;
   if(p.meshCity&&m.save===1&&Number.isSafeInteger(m.n)){
     // A character may finish loading several seconds after welcome. Only
     // the initial, sequenced sample may establish this first play window.
     // Never retime a previous save, a pending trade or an active journey.
     if(!p.moveN&&p.lastSaved===p.loadedAt&&t-p.loadedAt<checkpointMs&&
        !p.ledger.length&&!p.shift&&!p.ride&&!p.activity)p.firstReportAt=t;
     p.positionReport=t
   }
   if(Number.isSafeInteger(m.n)&&m.n>(p.moveN||0))p.moveN=m.n;
   p.meshMask=p.mesh&&Number.isInteger(m.fast)&&m.fast>=0&&m.fast<2**30?m.fast:0;
   p.meshHigh=p.mesh&&Number.isInteger(m.fastHi)&&m.fastHi>=0&&m.fastHi<2**30?m.fastHi:0;
   p.meshReported=t;
   if(m.pose!==undefined)(modules.field||modules.arena)?.stance?.(p,m.pose);
   if(!p.ride&&!p.activity)p.lastSafe=position(p);
   if(p.meshCity){if(moved)save(p)}
   else if(t-p.lastSaved>=5500){save(p);p.lastSaved=t}
 }
 function route(ws,m,t){
   if(!m||typeof m.t!=='string'||m.t.length>50)return;
   const p=ws.player;
   if(!p){if(m.t==='join')connect(ws,m,t);else if(!queue.message(ws,m,t))reject(ws,'请先登录');return}
   if(p.ws!==ws)return;
   p.lastSeen=t;p.unheard=null;
   if(m.t==='quit'){drop(p);return}
   if(m.t==='character.set'&&!options.arena){
     // The socket is the identity. No player ID, prices, item IDs or
     // transform data are accepted. Once in play the appearance is fixed.
     const failed=why=>send(p,{t:'character.error',why,...appearance(p)});
     if(p.started||!accounts.characters)return failed('closed');
     if(p.nextLook>t)return failed('busy');
     p.nextLook=t+600;
     try{
       const result=saveCharacter(accounts.characters,p,m);
       if(!result)return failed('invalid');
       Object.assign(p,result.stored);
       if(!result.ok)return failed('conflict');
     }catch{
       // COMMIT may have succeeded. Read back before allowing another save.
       try{Object.assign(p,accounts.characters.read(p.id))}catch{}
       return failed('storage')
     }
     broadcast({t:'character.saved',id:p.id,...appearance(p)});return
   }
   if(m.t==='received'&&!options.arena){
     const list=p.data.receipts,i=list?.findIndex(o=>o.id===m.id);
     if(i>=0){list.splice(i,1);save(p)}
     return
   }
   if(m.t==='presence'){
     if(m.playing===true&&!p.started){p.started=t;modules.field?.start?.(p)}
     p.reading=m.reading===true;p.phone=m.phone===true||m.phone===undefined&&p.reading;
     const wasHidden=!!p.hidden;
     if(m.hidden){if(!p.hidden)p.hidden=t}
     else if(!p.hidden||t-p.hidden<hidden)p.hidden=0;
     if(options.arena&&wasHidden!==!!p.hidden)call('arena','visibility',p);
     if(!p.hidden&&m.input===true){p.lastInput=t;p.warning=''}
     if(Number.isSafeInteger(m.ping))send(p,{t:'pong',ping:m.ping,now:t});
     return;
   }
   // Only the text is supplied by the client. Identity and position belong
   // to the current socket's player, including on a resumed session.
   if(m.t==='street.chat'){speak?.(p,m.text,t);return}
   if(modules.bumper?.playing(p)&&!m.t.startsWith('zone.')){
     if(m.t.startsWith('bumper.'))call('bumper','handle',p,m);
     return
   }
   if(modules.racket?.playing(p)&&!m.t.startsWith('zone.')){
     if(m.t.startsWith('racket.'))call('racket','handle',p,m);
     return
   }
   // The A match uses its own server input. Block ordinary shots, item,
   // vehicle, shop and world mutation commands until the pawn is released.
   if(!options.arena&&m.t.startsWith('campus.')){call('campus','handle',p,m);return}
   if(modules.campus?.live?.(p)){
     // Keep only the participant's existing RTC grants negotiable.
     if(p.activity==='campus'&&p.nodeHits&&p.zones&&
        (m.t==='zone.signal'||m.t==='zone.assist'||m.t==='zone.mesh'))call('zone','handle',p,m);
     return
   }
   if(m.t.startsWith('zone.')&&p.zones){
     // Match cells route caretaker elections, shots and rubble. Civilian
     // rows, parked vehicles and their transactions belong to Online only.
     if(options.arena&&['zone.push','zone.ask','zone.commit','zone.local'].includes(m.t))return;
     if(m.t==='zone.push'&&m.packed===1){
       if(!p.motion||!Array.isArray(m.d)||m.d.length>100||!modules.zone?.unpack)return;
       m.d=modules.zone.unpack(m.d)
     }
     call('zone','handle',p,m);return
   }
   if(options.arena&&(m.t.startsWith('arena.')||m.t.startsWith('field.'))){call('arena','handle',p,m,t);return}
   if(p.hp<=0)return;
   if(options.arena&&m.t!=='pos'&&!modules.arena.live(p))return;
   if(!options.arena&&m.t==='saturday.leave'){call('saturday','leave',p);return}
   if(p.transit&&m.t!=='orbs.commuter'&&!m.t.startsWith('transit.'))return;
   if(m.t==='landing'){
     // Once at spawn, never as a free in-game fast travel mechanism.
     if(!p.pos||p.started||p.landed||p.shift||p.ride||p.activity||!inTown(m.x,m.y,m.z,p.a))return;
     p.landed=true;
     if(Math.hypot(p.x-m.x,p.z-m.z)>50.1||Math.abs(p.y-m.y)>10)return;
     teleport(p,m.x,m.y,m.z);p.lastSafe=position(p);
     notice(p,'原来的位置已被占用，已在附近落脚');return
   }
   if(m.t==='pos'){if(!modules.beach?.playing(p))move(p,m,t);return}
   if(options.arena&&m.t==='motor.driver')return;
   if((m.t==='transit.enter'||m.t==='transit.lift')&&modules.motor?.driving?.(p))
     return notice(p,'请先结束网约车订单');
   const i=m.t.indexOf('.'),key=m.t.slice(0,i);
   if(i>0&&Object.hasOwn(modules,key))call(key,'handle',p,m);
 }
 function socket(ws){
   const t=clock();Object.assign(ws,{created:t,live:t,budget:120,volume:307200,stamp:t});
   clients.add(ws);
   ws.on('pong',()=>{ws.live=clock()});
   ws.on('message',(raw,binary)=>{
     if(ws.readyState!==1)return;
     const t=clock(),dt=(t-ws.stamp)/1000;ws.stamp=t;ws.live=t;
     ws.budget=Math.min(120,ws.budget+dt*90)-1;
     ws.volume=Math.min(307200,ws.volume+dt*102400)-raw.length;
     if(ws.budget<0||ws.volume<0)return reject(ws,'发送过于频繁，请稍后再试');
     let m;
     if(binary){
       if(!ws.player?.wire||(m=modules.zone.readPacket(raw))?.t!=='zone.push')return ws.close(1003)
     }else try{m=JSON.parse(raw.toString())}catch{return ws.close(1003)}
     try{route(ws,m,t)}catch(e){
       console.error('Room request failed',e?.name);
       if(!ws.player)reject(ws,'存档正在恢复，请稍后再试');
       else notice(ws.player,'操作失败，请稍后再试')
     }
   });
   ws.on('error',()=>ws.terminate());
   ws.on('close',code=>{
     clients.delete(ws);
     if(ws.line)queue.closed(ws,code===1006||code===1005);
     const p=ws.player;if(p?.ws!==ws)return;
     p.ws=null;p.disconnected=clock();save(p);flush();each('disconnect',p);
   });
 }
 function distribute(t){
   const roster=Array.from(players.values()),n=++seq;
   // Encode each row once. Keep sending stop samples briefly to arrest
   // extrapolation. Legacy clients get a refresh each second, connected
   // street peers only need the five-second overview and authoritative changes.
   const full=n%10===0,frames=roster.map((p,i)=>{
     p.frameIndex=i;
     const pose=p.ride||p.activity?0:p.phone?8192:(p.stance||0);
     const ride=p.ride?[p.ride.id,p.ride.seat,p.ride.style]:0;
     const data=[p.slot,fine(p.x),fine(p.y),fine(p.z),fine(p.a),p.hp,ride,p.activity||0,p.shift,pose,p.moveN||0];
     const row=JSON.stringify(data);
     p.forceRow=p.lastHp!==p.hp||p.lastShift!==p.shift||p.lastRide!==p.ride||p.lastAct!==p.activity;
     p.lastAct=p.activity;p.lastHp=p.hp;
     const seated=ride&&p.lastRide===p.ride&&p.lastShift===p.shift;
     p.changedRow=row!==p.lastRow;
     if(p.changedRow){p.lastRow=row;p.nextRest=n+2}
     p.lastRide=p.ride;p.lastShift=p.shift;
     // Nearby movement of seated players is already carried by motor.frame.
     p.pushRow=full||(seated?n%5===0:n<=p.nextRest);
     return {row,data,player:p}
   });
   const header='{"t":"frame","n":'+n+',"at":'+t+',"list":[';
   const overview=n%50===0,updates=overview?frames:frames.filter((v,i)=>roster[i].forceRow||roster[i].changedRow);
   let overviewPacket=null;
   for(const p of roster){
     if(!p.ws||p.hidden&&!full)continue;
     // Keep the roster usable for discovery and sparse map fixes, without
     // streaming everyone's stop poses or replaying old poses over RTC.
     const pulse=p.firstFrame||t-(p.frameAt||0)>=650;
     if(p.meshCity&&!p.firstFrame&&!pulse&&!updates.length)continue;
     const complete=!p.meshCity||p.firstFrame||overview;
     const source=complete?frames:updates;
     const list=source.filter(v=>{
       const q=v.player;
       if(p.meshCity){
         if(p.firstFrame||q.forceRow)return true;
         if(q===p)return pulse||overview;
         if(p.hidden)return false;
         if(overview)return true;
         if(!q.changedRow)return false;
         if(p.activity==='race'&&q.activity==='race'&&q.meshCity)return false;
         const a=p.zView||p,b=q.zView||q;
         if((a.x-b.x)**2+(a.z-b.z)**2>270**2&&
             !(p.ride&&p.ride.id===q.ride?.id)&&!modules.field?.huntTarget?.(p,q))return false;
         return !(t-q.meshReported<320&&q.meshLinks?.get(p.slot)===p&&p.meshLinks?.get(q.slot)===q&&
           ((p.slot<30?q.meshMask:q.meshHigh)&(1<<(p.slot%30))))
       }
       if(q===p||full)return true;
       if(!q.pushRow&&!q.forceRow)return false;
       if(options.arena&&q.bot&&q.botOwner===p&&n%2===0)return true;
       if(!q.forceRow&&n%5&&t-q.meshReported<320&&q.meshLinks?.get(p.slot)===p&&((p.slot<30?q.meshMask:q.meshHigh)&(1<<(p.slot%30))))return false;
       const d=(q.x-p.x)**2+(q.z-p.z)**2;
       return p.activity==='race'||d<57600||q.ride?.seat===0&&q.zoneSpeed>14&&n%3===0&&d<1000000
     });
     // Both modes negotiate the same self-contained codec per connection.
     // Small rosters, older peers and unencodable values still use JSON.
     if(p.meshCity){
       // Even a perfectly quiet street must keep the wire health check
       // and the street clock fresh. A pulse carries only the local row.
       if(!complete&&pulse&&!list.includes(frames[p.frameIndex]))list.push(frames[p.frameIndex]);
       p.firstFrame=false;if(pulse||overview)p.frameAt=t
     }
     if(!list.length)continue;
     let packet;
     if(p.wire&&p.zVersion===2&&list.length>=4){
       packet=list.length===frames.length&&overviewPacket||
         modules.zone?.framePacket?.({t:'frame',n,at:t,list:list.map(v=>v.data)},2);
       if(list.length===frames.length)overviewPacket=packet
     }
     send(p,packet||header+list.map(v=>v.row).join(',')+']}',true);
   }
 }
 function tick(){
   const t=clock(),dt=Math.max(0,Math.min(.25,(t-previous)/1000));previous=t;
   if(t>=nextPing){
     nextPing=t+10000;
     for(const w of clients){
       if((!w.player&&!w.line&&t-w.created>12000)||t-w.live>30000)w.terminate();
       else if(w.readyState===1)w.ping();
     }
   }
   for(const p of players.values()){
     if(p.bot)continue;
     if(p.arenaCloseAt&&t>=p.arenaCloseAt){drop(p,'本场比赛已结束，战绩已保存');continue}
     publishAssets(p,t);
     if(p.hidden&&t-p.hidden>=hidden){drop(p,'后台停留过久，已保存进度并离线');continue}
     if(t-p.lastInput>=idle){drop(p,'长时间无操作，已保存进度并离线');continue}
     // An open TCP socket can outlive the device. An active wire client
     // sends a zone beat each second and presence even when stationary.
     if(p.wire&&p.started&&!p.hidden&&!p.disconnected&&p.ws&&t-p.lastSeen>6400)p.ws.terminate();
     if(p.disconnected&&t-p.disconnected>timeout){drop(p,'网络连接已断开');continue}
     if(t-p.lastInput>=idle-60000&&!p.warning){notice(p,'即将因挂机下线，操作一下可继续游玩');p.warning='idle'}
   }
   queue.tick(t);
   if(players.size){
     ctx.school?.allowed(t);
     each('tick',dt,t);
     if(t>=nextState){distribute(t);nextState=t+92}
   }else each('idle',t);
   if(t>=nextWrite){flush();nextWrite=t+200}
   if(t>=nextClean){
     try{accounts.clean();nextClean=t+600000}
     catch(e){console.error('Street maintenance postponed',e?.name);nextClean=t+30000}
   }
 }
 function close(){
   queue.clear();
   modules.campus?.shutdown?.();
   for(const p of [...players.values()])drop(p,'街区正在更新，请稍后再登录');
   for(const w of clients)w.terminate();
   if(!flush(true))console.error('Storage unavailable at shutdown, uncommitted profiles',pending.size);
   accounts.close();
 }
 function forgetDevice(d){
   if(!d)return;
   for(const p of players.values())if(p.device===d)drop(p,'已退出账号，下次请重新验证手机')
 }
 return {players,clients,socket,tick,close,ctx,forgetDevice,queue};
}
