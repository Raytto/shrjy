import {randomBytes} from 'node:crypto';
import {tiles} from './activity-tiles.mjs';
import {race,clubs,regattas} from './activity-race.mjs';
import createWard from './track-protection.mjs';

const id=()=>randomBytes(8).toString('hex');
const tableSpot=(table,seat)=>[-700+2.49+3.5*(table%2)+(seat%2?1.36:-1.36),.15,
  -707.67-2.39+4.23*Math.floor(table/2)+(seat<2?1.39:-1.39),seat<2?0:Math.PI];
const prizes=[500,300,100],entry=20,rental=100,limit=180000;
// One deadline per occupied heat. Changing the line-up cannot renew it.
// Use the last accepted street position, never coordinates in a sign-up.
const matchWindow=10000,waitBonus=60000;
// Legacy builds auto-enrol on approach. Only clients with the matching
// geometry should discover the Ring grids and the separate D4 kart circuit.
const ringCourses=clubs.filter(q=>q.id==='ringse'||q.id==='ringsw');
const kartCourses=clubs.filter(q=>q.id==='legou');
const legacyClubs=clubs.filter(q=>!ringCourses.includes(q)&&!kartCourses.includes(q));
const nearby=(p,c,margin=0)=>c.zones.some(([x,y,z,r])=>
  Math.abs(p.y-y)<3.5&&Math.hypot(p.x-x,p.z-z)<r+margin);
// Only a server-validated vehicle selection may set the rental component.
const due=(r,v)=>r.fee+(r.club?v?.rental||0:0);
const validSeat=(p,r,v)=>!v.local||(!p.hidden&&nearby(p,r.club,4));

export default function create(ctx){
 const ward=ctx.ward=createWard(ctx);
 const rooms=new Map(),participating=new Map(),last=new Map(),nextInvite=new Map();
 const missedResults=new Map(),lastTable=new Map();
 // The receipt is flushed in the same account transaction as the debit.
 // It survives a process crash, never a normal exit. A confirmed race
 // finish consumes the fee even when the driver stays to watch the podium.
 function remember(p,r,home,paid){
   if(!p.data)return;
   const state=p.data.activity||={};
   state.pending={v:1,room:r.id,kind:r.kind,paid,home};
   ctx.save(p)
 }
 function receipt(p,r,refund=false){
   const state=p.data?.activity,d=state?.pending;
   if(!d||r&&r.id!==d.room)return;
   delete state.pending;
   if(d.v===1&&refund&&['race','mahjong'].includes(d.kind)){
     if(d.paid===entry||d.kind==='race'&&d.paid===entry+rental)ctx.earn(p,d.paid,d.kind==='race'?'比赛中断 · 退回参赛费用':'牌局中断 · 退回预留款');
     if(!r&&Array.isArray(d.home)&&d.home.length===4&&d.home.every(Number.isFinite))ctx.teleport(p,...d.home)
   }
   ctx.save(p)
 }
 function sendList(to){
   const now=ctx.clock();
   const all=[...rooms.values()];
   const list=all.map(r=>({
     id:r.id,kind:r.kind,track:r.track,table:r.table,style:r.style,name:r.name,laps:r.laps,
     ...(r.club?.water?{water:true}:{}),
     fee:r.fee,cap:r.cap,prizes:r.prizes,playing:!!r.game,locked:r.locked,
     ...(r.scheduled?{scheduled:true,extended:!!r.extended}:{}),
     ...(r.club?{solo:!!r.solo,bots:r.bots||0,limit:r.limit,over:!!r.over}:{}),
     left:r.over?0:Math.max(0,(r.game?.endAt??r.expires)-now),
     members:r.members.filter(v=>!v.out).map(v=>({id:v.id,name:v.name,avatar:v.avatar,bib:v.bib,
       ...(r.club?{style:v.style,current:v.current,garage:v.garage,rental:v.rental,color:v.color,mods:v.mods,...(v.local?{local:true}:{})}:{}),
       ready:v.ready,away:!!ctx.players.get(v.id)?.disconnected}))
   }));
   // Only the host gets the invitation list. Before the event starts,
   // uninvited players see occupancy, never private names or readiness.
   const sync=p=>ctx.send(p,{t:'activity.rooms',rooms:list.map((q,i)=>{
     const r=all[i];
     // A completed grid is only a personal result screen. It cannot
     // block the next race, send invites or appear as a duplicate track.
     if(r.over&&participating.get(p.id)!==r)return null;
     if(r.game)return q;
     if(!r.scheduled&&r.members[0].id===p.id)return {...q,sent:[...r.invited],declined:[...r.declined]};
     if(r.invited.has(p.id))return {...q,invited:true};
     if(!r.locked||participating.get(p.id)===r)return q;
     return {...q,members:q.members.map(()=>({}))}
   }).filter(Boolean)});
   if(to)sync(to);else for(const p of ctx.players.values())sync(p)
 }
 function invite(p,q,r){
   let times=nextInvite.get(p.id);
   if(!times){times=new Map();nextInvite.set(p.id,times)}
   const now=ctx.clock();
   if((times.get(q.id)||0)>now)return;
   times.set(q.id,now+15000);
   if(r.kind==='mahjong'&&!r.invited.has(q.id)){
     ctx.send(q,{t:'activity.recruit',room:r.id,text:p.name+' 正在招募牌友 · '+r.name});return
   }
   ctx.notice(q,p.name+' 邀你参加'+r.name+' · 打开手机进入'+(r.kind==='race'?'车友会':'麻将约局')+'即可加入')
 }
 const busy=(p,race=false)=>p.hp<=0||ctx.modules?.motor?.driving?.(p)||p.ride&&!(race&&ctx.modules?.motor?.raceCar?.(p))||!!p.transit||!!p.disconnected;
 const raceQueue=p=>p.activity==='queue'&&participating.get(p.id)?.kind==='race'&&!participating.get(p.id).game;
 const streetTraffic=(p,t)=>p.activity==='race'&&!p.disconnected&&participating.get(p.id)?.game?.streetTraffic?.(p,t)===true;
 function chooseCar(p,r,m,previous){
   const current=m.current===true,garage=m.garage===true;
   if(r.club.water){
     if(current||garage||p.ride||m.style!==0||m.rental!==rental){
       ctx.notice(p,'请下车后报名，赛事统一提供快艇');return null
     }
     return {style:0,current:false,garage:false,car:null,rental}
   }
   if(current&&garage)return null;
   const motor=ctx.modules?.motor;
   const car=current?motor?.raceCar?.(p):garage?motor?.garageCar?.(p,m.style):null;
   const style=m.style??(current?car?.style:r.style);
   if((current||garage)&&(!car||style!==car.style||previous&&car.id!==previous)){
     ctx.notice(p,garage?'车库车辆不可用，请重新选车':'在乘车辆已变化，请重新选车');
     return null
   }
   if(!(current||garage?r.club.currentStyles:r.club.styles).includes(style)){
     ctx.notice(p,'这辆车不适合本赛道，请选择赛场提供的车辆');
     return null
   }
   // Old clients displayed only the entry price, including on automatic
   // walk-in. Do not collect a higher price than the one they displayed.
   if(!current&&!garage&&m.rental!==rental){
     ctx.notice(p,'租车费已更新，请刷新页面再报名');
     return null
   }
   return {style,current,garage,car:car?.id??null,color:car?.color,mods:car?.mods,rental:car?0:rental}
 }
 function unseat(p,car){
   if(!raceQueue(p))return;
   const r=participating.get(p.id),v=r.members.find(m=>m.id===p.id);
   if(!v?.current||car!==v.car)return;
   if(r.scheduled){
     ctx.notice(p,'你已下车，已退出匹配，未扣款');
     return depart(p)
   }
   Object.assign(v,{ready:false,style:r.club.styles[0],car:null,current:false,garage:false,rental,color:undefined,mods:undefined});
   ctx.notice(p,'你已下车，请重新选择赛车并准备');sendList()
 }
 function register(p,r,selection,m){
   // A phone sign-up from elsewhere stays remote. A walk-in must still
   // be at the venue when the grid is locked and the fee charged.
   if(r.club?.water&&(m.local!==true||!r.scheduled||!nearby(p,r.club,.75))){
     ctx.notice(p,'请步行到锦江岸边的快艇报名摊');return false
   }
   if(r.scheduled){
     const atTrack=nearby(p,r.club,m.local===true?2:0);
     if(m.local===true&&(!atTrack||p.hidden||!p.started))
       return ctx.notice(p,'请靠近发车区后再报名');
     if(atTrack)selection.local=true
   }
   rooms.set(r.id,r);add(p,r,selection);return true
 }
 function add(p,r,selection){
   missedResults.delete(p.id);lastTable.delete(p.id);
   r.members.push({id:p.id,name:p.name,avatar:p.avatar,ready:!!r.scheduled,...selection});
   r.invited.delete(p.id);r.declined.delete(p.id);
   p.activity='queue';participating.set(p.id,r);
   // Joining and leaving a grid repeatedly must not monopolize the track.
   if(!r.club||!r.expires)r.expires=ctx.clock()+limit
 }
 function returnHome(p,r){
   receipt(p,r);
   const home=r.members.find(v=>v.id===p.id)?.home;
   if(!home)return;
   const [x,y,z,a]=home;
   if(r.club&&ward.inside({x,y,z})){
     const q=ward.relocate({x,y,z});
     ctx.teleport(p,q.x,q.y,q.z,a,true)
   }else ctx.teleport(p,...home)
 }
 function release(p,r,why){
   if(participating.get(p.id)!==r)return;
   p.activity=null;participating.delete(p.id);
   ctx.send(p,{t:'activity.exit',room:r.id,why});
   if(r.game)returnHome(p,r);
   ctx.save(p)
 }
 function destroy(r,why){
   if(!rooms.delete(r.id))return;
   if(r.club)ward.close(r);
   for(const v of r.members){
     const p=ctx.players.get(v.id);
     if(!p||v.out)continue;
     if(r.game&&r.kind==='mahjong'&&!why){
       // Leave the hand and net result on screen until acknowledged.
       p.activity=null;participating.delete(p.id);returnHome(p,r)
     }else release(p,r,why)
   }
   sendList()
 }
 function depart(p,why){
   const r=participating.get(p.id);if(!r)return;
   const v=r.members.find(m=>m.id===p.id);
   release(p,r,why);v.out=true;
   if(r.game)r.game.leave(p);
   else{
     const hosted=r.members[0]===v;
     r.members=r.members.filter(m=>m!==v);
     if(hosted&&r.members.length&&!r.scheduled){
       const next=ctx.players.get(r.members[0].id);
       if(next)ctx.notice(next,'你已接任房主 · 大家准备好后由你开始')
     }
   }
   if(!rooms.has(r.id))return;
   if(!r.members.length)destroy(r);
   else sendList()
 }
 function start(p,r,request={}){
   if(r.members[0].id!==p.id||r.game)return;
   const solo=r.kind==='race'&&request.solo===true;
   if(solo&&r.members.length!==1)return ctx.notice(p,'已有车友加入，请先一起比赛或离开集合');
   if(!solo&&r.invited.size&&r.members.length<r.cap)return ctx.notice(p,'还有好友未回应。可以继续等，或先在名单中撤回邀请。');
   if(!solo&&r.kind==='race'&&r.members.length<2)return ctx.notice(p,'还需一位车手，也可直接单人参赛');
   if(!solo&&r.members.some(m=>!m.ready))return ctx.notice(p,'等大家都准备好再开始吧');
   const users=r.members.map(m=>ctx.players.get(m.id));
   for(const [i,u] of users.entries()){
     if(!u||busy(u,r.kind==='race')||u.activity!=='queue'||u.cash<r.fee)
       return ctx.notice(p,(u?.name||'队友')+(r.club?' 暂时无法参赛，请确认在线、车辆可用并且余额足够':' 暂时无法参加，请确认已下车、在线并且余额足够'));
     if(r.club){
       const v=r.members[i],change=solo&&(request.style!==undefined||request.current!==undefined);
       const validated=chooseCar(u,r,change?request:v,change?null:v.car);
       if(!validated){
         v.ready=false;sendList();
         if(u!==p)ctx.notice(p,u.name+' 需要重新选车');
         return
       }
       if(u.cash<due(r,validated))return ctx.notice(p,u.name+' 参赛余额不足');
       Object.assign(v,validated)
     }
   }
   if(r.club){
     r.solo=solo;
     r.bots=solo||r.scheduled?r.cap-r.members.length:0;
     r.finished=()=>{r.over=true;ward.close(r);sendList()}
   }
   const done=()=>destroy(r);
   r.arrived=u=>{
     const bill=u.data?.activity?.pending;
     if(bill?.room===r.id)bill.paid=0
   };
   r.finalView=(u,message)=>{
     missedResults.set(u.id,{message,until:ctx.clock()+35000});
     const group=r.returning||={ids:r.members.filter(v=>!v.out).map(v=>v.id),room:r.id,
       table:r.table,fee:r.fee,until:ctx.clock()+limit};
     if(group.ids.length>1)lastTable.set(u.id,group)
   };
   const game=r.kind==='race'?race(ctx,r,done):tiles(ctx,r,done);
   const paid=[];
   for(const [i,u] of users.entries()){
     const cost=due(r,r.members[i]);
     if(cost&&!ctx.pay(u,cost,r.club?.water?'锦江快艇报名费及租艇费':r.kind==='race'?(cost>r.fee?'车赛报名费及租车费':'车赛报名费'):'茶府本局预留')){
       if(r.club){r.solo=false;r.bots=0}
       for(const [j,a] of paid.entries())ctx.earn(a,due(r,r.members[j]),'活动取消 · 退回费用');
       return ctx.notice(p,'未能收齐费用，已取消开局')
     }
     paid.push(u)
   }
   r.game=game;
   if(solo)r.invited.clear();
   for(const [i,u] of users.entries()){
     if(r.club)ctx.modules?.motor?.gridExit?.(u);
     r.members[i].home=[u.x,u.y,u.z,u.a];r.members[i].bib=i+1;u.activity=r.kind;
     remember(u,r,r.members[i].home,due(r,r.members[i]));
     if(r.kind==='mahjong')ctx.teleport(u,...tableSpot(r.table,i))
   }
   // The waiting-room update precedes the private grid / hand, so clients
   // cannot interpret the initial modal as joining a different mini-game.
   if(r.club&&!r.club.water)ward.open(r);
   sendList();game.start()
 }
 function startScheduled(r,now){
   // Never debit a withdrawn, offline, unfunded or unseated rider. A late
   // process wake-up should not surprise anybody with a belated entry fee.
   if(now-r.expires>10000)return destroy(r,'匹配赛已错过发车时间，未扣款');
   r.members=r.members.filter(v=>{
     const p=ctx.players.get(v.id);
     if(!p){participating.delete(v.id);return false}
     if(v.ready&&validSeat(p,r,v)&&!busy(p,true)&&p.activity==='queue'&&p.cash>=due(r,v)&&chooseCar(p,r,v,v.car))return true;
     release(p,r,'未能就绪，已退出匹配赛，未扣款');
     return false
   });
   if(r.members.length)start(ctx.players.get(r.members[0].id),r,{solo:r.members.length===1});
   if(!r.game)destroy(r,'匹配赛已取消，未扣款')
 }
 function makeRoom(p,m,group=null){
   const r={id:id(),kind:m.kind,members:[],fee:entry,locked:m.locked===true,invited:new Set(),declined:new Set()};
   let selection;
   if(m.kind==='mahjong'){
     if(![0,1,2,3].includes(m.table))return;
     if([...rooms.values()].some(a=>a.table===m.table))return ctx.notice(p,'这桌刚被占了，请换一桌');
     Object.assign(r,{name:'浣溪茶府 '+(m.table+1)+' 号桌',table:m.table,cap:4,fee:m.free===true?0:entry})
   }else if(m.kind==='race'){
     const c=clubs.find(a=>a.id===m.track)||regattas.find(a=>a.id===m.track);
     if(c?.water&&m.scheduled!==true)return;
     if(!c||!Number.isInteger(m.laps)||m.laps<1||m.laps>c.limits.length)return;
     if([...rooms.values()].some(a=>a.track===m.track&&!a.over))return ctx.notice(p,'这条赛道正在使用，结束后可报名下一场');
     Object.assign(r,{track:c.id,name:c.name,style:c.styles.includes(m.style)?m.style:c.styles[0],
       club:c,laps:m.laps,limit:c.limits[m.laps-1],prizes,cap:c.cap});
     if(m.scheduled===true){
       if(r.locked||m.solo===true)return;
       r.scheduled=true;r.expires=ctx.clock()+matchWindow
     }
     selection=chooseCar(p,r,m);if(!selection)return
   }else return;
   if(p.cash<due(r,selection))return ctx.notice(p,'余额不足，先攒够 '+due(r,selection)+' 元再参加吧');
   if(!register(p,r,selection,m))return;
   if(r.club&&m.solo===true){
     r.members[0].ready=true;
     start(p,r,m);
     if(!r.game)destroy(r,'未能发车，已取消报名');
     return
   }
   if(group){
     group.next=r.id;
     for(const id of group.ids){
       const q=ctx.players.get(id);
       // A peer may be reconnecting to see a missed result. Keep the
       // invitation, never a seat, through the normal reconnect grace.
       if(q&&q!==p&&lastTable.get(id)===group&&!q.activity&&!q.ride&&!q.transit&&q.hp>0&&q.cash>=r.fee){
         r.invited.add(id);invite(p,q,r)
       }
     }
     if(!r.invited.size)ctx.notice(p,'同桌牌友暂时不方便加入，可以邀请其他街坊。')
   }
   if(r.kind==='mahjong'&&m.ai===true){
     r.members[0].ready=true;return start(p,r)
   }
   sendList();
   if(!r.locked&&!r.scheduled)for(const other of ctx.players.values())if(!other.activity&&other!==p&&!other.disconnected)invite(p,other,r)
 }
 // One short-lived group per finished hand. No client supplies a roster,
 // seat, price or permission to charge somebody else for the next round.
 function rematch(p,room){
   const g=lastTable.get(p.id);
   if(!g||g.room!==room||g.until<=ctx.clock())return ctx.notice(p,'这局已经结束一会儿了，请重新约桌。');
   if(p.cash<g.fee)return ctx.notice(p,'余额不足，可以开一桌免费练习。');
   if(g.next){
     const r=rooms.get(g.next);
     if(!r||r.game||r.members.length>=r.cap||!r.invited.has(p.id))return ctx.notice(p,'上桌的邀请已失效，可以另约一桌。');
     add(p,r);sendList();return
   }
   const taken=new Set([...rooms.values()].map(r=>r.table));
   const table=[g.table,0,1,2,3].find(k=>!taken.has(k));
   if(table==null)return ctx.notice(p,'四张桌都有人了，等有空位再试吧。');
   makeRoom(p,{kind:'mahjong',table,free:g.fee===0,locked:true},g)
 }
 function handle(p,m){
   if(m.t==='activity.received'){
     const final=missedResults.get(p.id);
     if(final&&m.room===final.message.room)missedResults.delete(p.id);
     return
   }
   const r=participating.get(p.id);
   if(m.t==='activity.decline'){
     const q=rooms.get(m.room);
     if(!q||q.game||!q.invited.delete(p.id))return;
     q.declined.add(p.id);
     const host=ctx.players.get(q.members[0].id);
     if(host){ctx.notice(host,p.name+' 这次不参加');sendList(host)}
     sendList(p);return
   }
   if(r&&r.id===m.room&&m.t==='activity.leave')return depart(p);
   if(r?.game){
     if(m.room===r.id)r.game.handle(p,m);
     return
   }
   if(m.t==='activity.extend'){
     if(!r?.scheduled||m.room!==r.id||r.extended||ctx.clock()>=r.expires||busy(p,true))return;
     const v=r.members.find(v=>v.id===p.id);
     if(!v||!validSeat(p,r,v))return;
     // The room, not an individual or socket, owns the one extension.
     r.extended=true;r.expires+=waitBonus;sendList();return
   }
   if(!['activity.create','activity.join','activity.ready','activity.start','activity.invite','activity.rematch'].includes(m.t))return;
   if(m.t==='activity.create'||m.t==='activity.join'||m.t==='activity.rematch'){
     const racing=m.t==='activity.create'?m.kind==='race':m.t==='activity.join'&&rooms.get(m.room)?.kind==='race';
     if(r||p.activity||busy(p,racing))return ctx.notice(p,racing?'请先结束当前活动或行程':'请先结束当前活动并下车');
     if(m.local===true&&(!racing||m.scheduled!==true||m.solo===true||m.locked===true))return;
     const now=ctx.clock();
     if(now<(last.get(p.id)||0))return ctx.notice(p,'操作太快了，请稍后再试');
     last.set(p.id,now+1000);
     if(m.t==='activity.rematch')return rematch(p,m.room);
     if(m.t==='activity.create'){
       // Two clients can submit the same quick match on the same frame.
       // Coalesce equivalent requests without silently changing lap count.
       const grid=m.scheduled===true&&racing&&m.solo!==true&&m.locked!==true&&
         [...rooms.values()].find(a=>a.scheduled&&!a.game&&a.track===m.track&&a.laps===m.laps);
       if(!grid)return makeRoom(p,m);
       m={...m,room:grid.id}
     }
     const q=rooms.get(m.room);
     if(!q||q.game||q.members.length>=q.cap)return ctx.notice(p,'暂时无法加入，换一场试试吧');
     if(m.local===true&&!q.scheduled)return;
     if(q.scheduled&&(m.scheduled!==true||q.expires<=ctx.clock()))
       return ctx.notice(p,'本场匹配赛已停止报名，请查看下一场');
     if(q.locked&&!q.invited.has(p.id))return ctx.notice(p,'这是好友局，请房主先从手机邀请你');
     const car=q.club?chooseCar(p,q,m):undefined;
     if(q.club&&!car)return;
     if(p.cash<due(q,car))return ctx.notice(p,'余额不足，需 '+due(q,car)+' 元');
     if(register(p,q,car,m))sendList();return
   }
   if(!r||m.room!==r.id)return;
   if(r.scheduled){
     if(m.t==='activity.ready'&&m.ready===false)depart(p);
     return
   }
   if(m.t==='activity.invite'){
     if(p.id!==r.members[0].id||typeof m.id!=='string'||typeof m.allow!=='boolean')return;
     if(m.allow===r.invited.has(m.id))return;
     if(!m.allow){r.invited.delete(m.id);sendList();return}
     const q=ctx.players.get(m.id);
     if(r.declined.has(m.id))return ctx.notice(p,'对方已婉拒本场邀请');
     if(!q||q.disconnected||q.activity||r.members.length>=r.cap)return ctx.notice(p,'对方暂时无法接受邀请或席位已满');
     r.invited.add(q.id);invite(p,q,r);sendList()
   }else if(m.t==='activity.ready'&&typeof m.ready==='boolean'){
     const v=r.members.find(v=>v.id===p.id);
     if(!v)return;
     if(m.ready&&(busy(p,!!r.club)||p.cash<r.fee))return ctx.notice(p,r.club?'请确认车辆可用并且余额足够':'请先下车并确认余额');
     const car=r.club&&(m.style!==undefined||m.current!==undefined);
     const next=car?chooseCar(p,r,m):null;
     if(car&&!next)return;
     if(m.ready&&p.cash<due(r,next||v))return ctx.notice(p,'余额不足，需 '+due(r,next||v)+' 元');
     if(m.ready===v.ready&&(!next||next.style===v.style&&next.car===v.car))return;
     if(ctx.clock()<(v.nextReady||0))return;
     if(next)Object.assign(v,next);
     v.nextReady=ctx.clock()+(r.club?100:300);
     v.ready=m.ready;sendList()
   }else if(m.t==='activity.start')start(p,r,m)
 }
 function join(p){
   ward.sync(p);
   if(!participating.has(p.id))receipt(p,null,true);
   ctx.send(p,{t:'activity.clubs',clubs:legacyClubs,ringCourses,kartCourses,regattas,prizes,entry,rental,matchWindow,waitBonus});sendList(p)
 }
 function resume(p){
   // A hand can end within the reconnect grace period. The ledger has
   // already settled. Replay only this player's final view, never the debit.
   const result=missedResults.get(p.id);
   if(result)ctx.send(p,result.message);
   join(p);
   const r=participating.get(p.id);
   if(r){r.game?.resume(p);sendList()}
 }
 function disconnect(p){
   const r=participating.get(p.id);
   if(!r)return;
   if(!r.game&&r.scheduled)return depart(p);
   if(!r.game)r.members.find(m=>m.id===p.id).ready=false;
   else r.game.disconnect?.(p);
   sendList()
 }
 function leave(p,why){
   const r=participating.get(p.id);
   if(r?.game&&why==='街区正在更新，请稍后再登录')receipt(p,r,true);
   depart(p);last.delete(p.id);nextInvite.delete(p.id);missedResults.delete(p.id);lastTable.delete(p.id);
   for(const times of nextInvite.values())times.delete(p.id);
   for(const q of rooms.values()){
     const changed=q.invited.delete(p.id)||q.declined.delete(p.id);
     if(!q.game&&changed){
       const host=ctx.players.get(q.members[0].id);
       if(host)sendList(host)
     }
   }
 }
 function tick(dt,now){
   for(const [key,result] of missedResults)if(now>=result.until)missedResults.delete(key);
   for(const [key,group] of lastTable)if(now>=group.until)lastTable.delete(key);
   for(const r of rooms.values()){
     if(r.game)r.game.tick(now);
     else if(r.scheduled){
       if(now>=r.expires){startScheduled(r,now);continue}
       if(now<r.nextCheck)continue;
       r.nextCheck=now+150;
       for(const v of r.members){
         if(!v.local)continue;
         const p=ctx.players.get(v.id);
         if(p&&!validSeat(p,r,v))depart(p,'已离开发车区，退出匹配，未扣款')
       }
     }
     else if(now>=r.expires)destroy(r,'集合超时，活动已取消')
   }
 }
 return {join,leave,resume,disconnect,handle,tick,raceQueue,unseat,streetTraffic}
}
