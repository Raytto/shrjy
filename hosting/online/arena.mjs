import {randomInt,randomUUID} from 'node:crypto';
import {createKit,gearCatalog,makeItem,current,fireKit,tickKit,kitAction,useArmor,advanceIfEmpty} from './arena-kit.mjs';
import flight,{arenaMaxHp} from './arena-flight.mjs';
import lootSystem from './arena-loot.mjs';
import {opponents} from './arena-bots.mjs';
import {dress,publicRating,publicRow} from './arena-rating.mjs';
import {patrol} from './patrol.mjs';
import {damageReceipt} from './vitals.mjs';
import {streets} from './streets.mjs';
import {remember,contact,onTime,spend} from './lag.mjs';

// D4 rooftop spawn positions in room-slot order, as local [x, z] pairs.
export const roof=[[-140,188],[-140,193],[-127,167],[-126,215],[-122,167],[-138,197],[-93,215],[-127,220],[-126,162],[-122,220],[-142,184],[-131,171],[-136,185],[-136,190],[-94,220],[-143,197],[-122,213],[-131,211],[-144,190],[-136,201],[-97,212],[-112,212],[-106,212],[-121,162],[-134,194],[-125,171],[-118,170],[-131,160],[-118,211],[-134,181]];
const weapons={pulse:[25,230],rapid:[19,99],fan:[60,490],bolt:[83,600],rail:[19,100],arc:[34,297],shell:[88,810],rift:[98,1100]};
const strikes={katana:[34,460],plank:[33,500],branch:[31,431],trunk:[48,800],chair:[42,681],laptop:[29,424],bench:[48,847],pingpong:[54,910],arcade:[61,1070],mahjong:[58,970],treadmill:[60,1050],fist:[15,430]};
const kinds={web:[55,2.55,1.12,0],moth:[68,3.3,1.23,0],pup:[88,3.1,1.55,0],ram:[198,2.8,2.75,0],glob:[125,2.2,1.84,0]};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),pick=a=>a[randomInt(a.length)],q=n=>Math.round(n*20)/20;
export default function arena(ctx,ranking,opts={}){
 const {players,send,notice,broadcast,clock}=ctx,match=randomUUID();
 const creatures=new Map(),street=streets(ctx);
 let phase='lobby',start=0,until=0,total=0,seed=0,serial=0,lastHunt=0,lastSync=0,closing=false;
 const humans=()=>[...players.values()].filter(p=>!p.bot);
 const connected=p=>!p.bot&&!!p.ws&&!p.disconnected;
 const ready=p=>connected(p)&&!p.hidden;
 const alive=p=>phase==='playing'&&p.hp>0&&!p.eliminated;
 const live=p=>alive(p)&&!p.arenaPlane;
 const count=()=>[...players.values()].filter(p=>p.hp>0&&!p.eliminated).length;
 const air=flight(ctx,{damage:(p,n)=>hurt(p,n,'圈外'),stormOut,alive,landed(p){p.nextSpawn=clock()+1800;state(p)}});
 const loot=lootSystem(ctx,{update:sync,live});
 const bots=opponents(ctx,{prepare,live,air,loot,sync,attack});
 const hunt=patrol(ctx,{kinds,creatures,field:p=>({kills:p.monsters}),free:p=>live(p)&&(p.bot||connected(p)),
   life:{protectedNow:()=>false,hurt:(p,amount,n)=>hurt(p,amount,'异兽',null,false,n)},street,pick,serial:()=>++serial});
 function prepare(p){
   const [x,z]=roof[p.slot],o=dress(p.outfit);
   Object.assign(p,{x,y:20.685,z,a:Math.atan2(-117.6-x,z-191.2),shirt:o.shirt,hat:o.hat,kit:createKit(o.weapon),hp:arenaMaxHp,
     medal:p.bot?undefined:ranking.emblem(p.id),monsters:0,kills:0,humanKills:0,eliminated:false,nextSpawn:Infinity,lastSafe:{x,y:20.685,z,a:0}})
 }
 function canMove(p,m){
   if(live(p))return true;
   if(phase!=='lobby'&&phase!=='countdown')return false;
   if(m.x>=-170&&m.x<=-65.2&&m.z>=134.8&&m.z<=247.6&&m.y>=20.35&&m.y<=32)return true;
   if(clock()>(p.bounce||0)){
     const [x,z]=roof[p.slot];p.bounce=clock()+700;
     ctx.teleport(p,x,20.685,z);notice(p,'匹配中，请在乐狗天台等候')
   }
   return false
 }
 function state(p){
   if(p.bot)return;
   const lobby=!start;
   send(p,{t:'arena.state',phase,total:lobby?30:total,alive:lobby?0:count(),waiting:humans().filter(ready).length,
     endsAt:lobby?until:start+1200000,startedAt:start,air:!!p.arenaPlane,dead:p.eliminated,hp:p.hp,kills:p.kills,monsters:p.monsters})
 }
 function states(){for(const p of humans())state(p)}
 function look(p){
   const i=current(p.kit);
   return [p.slot,i?.id||'',i?.tier||0,p.kit.gear.helmet?.tier||0,p.kit.gear.vest?.tier||0,p.kit.gear.bag?.tier||0]
 }
 function sync(p,initial=false,spent=''){
   const row=look(p),key=JSON.stringify(row);
   if(!p.bot)send(p,{t:'arena.kit',kit:p.kit,hp:p.hp,ack:p.firedSeq||0,...(initial?{catalog:gearCatalog}:{}),...(spent?{spent}:{})});
   if(key!==p.displayed){p.displayed=key;broadcast({t:'arena.look',list:[row]})}
 }
 function join(p){
   if(start)bots.release(p);
   send(p,{t:'field.init',sequence:p.huntSeq||0,kinds,guns:weapons,routes:[],homes:[],maxHp:arenaMaxHp});
   send(p,{t:'arena.look',list:[...players.values()].map(look)});
   sync(p,true);state(p);
   if(start){air.sync(p);loot.sync(p)}
   if(p.result)send(p,p.result);
   if(!start)check(clock())
 }
 function check(t){
   if(start||closing)return;
   const size=humans().filter(ready).length;
   if(size<2){until=0;phase='lobby'}
   else if(!until){until=t+(opts.matchWait??120000);phase='countdown'}
   if(size>=30||size>=2&&t>=until)return launch(t);
   states()
 }
 function launch(t){
   for(const p of humans())if(!ready(p))ctx.dismiss(p,'本场比赛已开始，请重新匹配');
   start=t;total=30;phase='playing';seed=randomInt(1,0x7fffffff);
   bots.fill(seed);
   for(const p of players.values()){
     p.arenaPlane=true;p.hp=arenaMaxHp;p.nextSpawn=Infinity;p.firedAt=0;p.grace=t+500;
   }
   states();broadcast({t:'arena.look',list:[...players.values()].map(look)});
   loot.start(seed);air.start(seed,t);
   for(const p of humans())loot.sync(p)
 }
 // Freeze place, score inputs and time before database I/O. A temporary
 // failure must not interrupt elimination, or change an earlier result.
 const results=new Map();
 function settle(entry,t){
   const {p,outcome}=entry;
   try{
     // finish checks (player,match) before writing. If only profile failed
     // the second attempt reads the same exact record.
     const row=ranking.finish(p.id,match,outcome);
     p.result={t:'arena.result',row:publicRow(row),history:publicRating(ranking.profile(p.id))};
   }catch(e){
     if(!entry.tries){
       console.error('Match result pending',e?.name);
       notice(p,'成绩正在保存，稍后可在个人战绩查看')
     }
     entry.next=t+Math.min(8000,250*2**Math.min(5,entry.tries++));
     return
   }
   results.delete(p.id);p.arenaCloseAt=t+90000;
   send(p,p.result)
 }
 function retryResults(force=true){
   if(!results.size)return;
   const t=clock();
   for(const e of results.values())if(force||t>=e.next)settle(e,t)
 }
 function result(p,place,cause,forfeit=false){
   if(p.bot||p.result||closing||results.has(p.id))return;
   const at=clock(),outcome={at,total,place,kills:p.kills,humanKills:p.humanKills,monsters:p.monsters,seconds:Math.floor((at-start)/1000),cause,forfeit};
   const entry={p,outcome,tries:0};
   results.set(p.id,entry);settle(entry,at)
 }
 function end(){
   if(phase!=='playing')return;
   const survivors=[...players.values()].filter(alive);
   if(survivors.length>1&&survivors.some(p=>!p.bot))return states();
   phase='done';
   if(survivors.length===1)result(survivors[0],1,'最后生还');
   for(const p of humans())if(!results.has(p.id))p.arenaCloseAt??=clock()+90000;
   air.clear();states()
 }
 function stormOut(fallen){
   // Simultaneous eliminations tie behind the survivors. First place always
   // requires a living winner, even when the last players all die together.
   const place=Math.max(2,count()+1);
   for(const p of fallen)eliminate(p,place,'圈外');
   end()
 }
 function defeat(p,cause,killer,forfeit=false){
   if(p.eliminated||phase!=='playing')return;
   const place=1+[...players.values()].filter(v=>v!==p&&alive(v)).length;
   eliminate(p,place,cause,killer,forfeit);end()
 }
 function eliminate(p,place,cause,killer,forfeit=false){
   p.eliminated=true;p.hp=0;
   if(killer&&killer!==p){
     killer.kills++;if(!p.bot)killer.humanKills++;
     state(killer)
   }
   if(!p.arenaPlane){
     let i=0;
     for(const item of [...p.kit.slots,...Object.values(p.kit.gear)])if(item){
       const a=i*2.4,r=.4+Math.sqrt(i++)*.46;
       loot.drop({x:p.x+Math.sin(a)*r,y:p.y,z:p.z+Math.cos(a)*r},item)
     }
   }
   broadcast({t:'arena.out',name:p.name,cause,slot:p.slot,killer:killer?.name||''});
   result(p,place,cause,forfeit)
 }
 function hurt(p,n,cause,by=null,head=false,source=by){
   if(!live(p))return;
   const damage=cause==='圈外'?n:useArmor(p.kit,n,head);
   const before=p.hp;
   p.hp=Math.max(0,p.hp-damage);
   const hpLoss=before-p.hp,armorLoss=n-damage,amount=hpLoss+armorLoss;
   send(p,{t:'field.hurt',hp:p.hp,amount,hpLoss,armorLoss,helmet:head&&armorLoss>0||undefined,
     x:source?.x??p.x,z:source?.z??p.z,by:by?.slot});
   if(by)send(by,{t:'field.hit',id:p.id,amount,down:!p.hp,...damageReceipt(by,hpLoss,armorLoss,head)});
   sync(p);
   if(!p.hp&&cause!=='圈外'){
     const name=cause==='异兽'&&({web:'斑点蛛',pup:'棘背兽',moth:'电翅蜂',glob:'泡沫妖',ram:'铸角犀'})[source?.kind];
     defeat(p,name?'被'+name+'击败 · 最后一击 '+damage:cause,by)
   }
 }
 function monster(n,p,damage,t){
   const lost=Math.min(n.hp,damage);
   n.hit=t;n.hp-=damage;
   send(p,{t:'field.hit',unit:n.id,amount:lost,down:n.hp<=0,...damageReceipt(p,lost)});
   if(n.hp>0)return;
   p.monsters++;creatures.delete(n.id);
   const id=pick(n.kind==='ram'?['shell','rail','rift']:['pulse','rapid','pulse','fan','rapid','rail','arc','bolt','rift','shell']);
   const gun=makeItem(id),g=gearCatalog[id];loot.drop(n,gun);
   loot.drop({x:n.x+.9,y:n.y,z:n.z+.5},makeItem(g.ammo,undefined,g.mag));
   broadcast({t:'field.kill',id:n.id,slot:p.slot});state(p)
 }
 function attack(p,m,t){
   if(!live(p)||!Number.isSafeInteger(m.seq)||m.seq<1||m.seq<=(p.firedSeq||0))return;
   p.firedSeq=m.seq;
   const item=current(p.kit),k=item?.id||'fist',spec=weapons[k]||strikes[k];
   const melee=!!strikes[k];
   if(p.reading&&!p.bot||!spec||m.gun!==k||!onTime(p,m,t,65)){sync(p);return}
   const error=item&&fireKit(p.kit,t);
   if(error){notice(p,error);sync(p);return}
   p.firedAt=t;p.firedGun=melee?'pulse':k;spend(p,m,t,spec[1]);
   const empty=!melee&&!p.bot&&advanceIfEmpty(p.kit,t);
   sync(p,false,empty?k:'');
   const {x,y,z}=m;
   if(![x,y,z].every(Number.isFinite)||Math.hypot(x-p.x,y-p.y,z-p.z)>(melee?5.6:245))return;
   const blast=({shell:4.7,arc:2.8,rift:6.5})[k]||0;
   if(melee)broadcast({t:'arena.swing',slot:p.slot});
   else for(const q of humans())if(q!==p&&dist(p,q)<250)send(q,{t:'field.trace',slot:p.slot,x,y,z,k});
   // The firing client supplies its nearest unoccluded hit. The room checks
   // range, cadence and target geometry before mutating a player's inventory.
   const dmg=Math.round(spec[0]*(p.bot?.54:1));
   for(const q of players.values()){
     if(!live(q)||q===p||melee&&dist(p,q)>4.5)continue;
     const range=Math.hypot(q.x-x,q.z-z,Math.max(0,q.y-y,y-q.y-2));
     // Keep ordinary splash damage at the present position. Rewind only
     // the named direct contact and never bridge floors or fast travel.
     const direct=m.rival===q.id&&contact(q,m,t,melee?1.85:2.3);
     if(!direct&&(!blast||range>blast))continue;
     const head=direct&&!melee&&y-direct.y>=1.47&&y-direct.y<2.25;
     hurt(q,Math.max(1,Math.round(dmg*(direct?(head?1.45:1):.55))),'被击倒',p,head)
   }
   for(const n of creatures.values()){
     const h=kinds[n.kind][2],dy=y-n.y-(n.kind==='moth'?2.4:0);
     const range=Math.hypot(x-n.x,z-n.z,Math.max(0,-dy,dy-h));
     if(m.hit===n.id&&range<h+1.3||blast&&range<=blast)monster(n,p,dmg,t)
   }
 }
 function handle(p,m,t){
   if(m.t==='arena.history'&&t>=(p.historyAt||0)){
     p.historyAt=t+250;send(p,{t:'arena.history',history:publicRating(ranking.profile(p.id,m.page))});return
   }
   if(!alive(p))return;
   if(m.t==='arena.flight')return air.handle(p,m,t);
   if(m.t==='arena.bots')return bots.decisions(p,m,t);
   if(m.t==='field.place')return hunt.spawn(p,m,t);
   if(m.t==='field.move')return hunt.update(p,m,t);
   if(p.arenaPlane)return;
   if(m.t==='arena.loot')return loot.handle(p,m,t);
   if(m.t==='arena.shot')return attack(p,m,t);
   if(m.t==='arena.wood'&&t-p.firedAt<1700&&p.branchAt!==p.firedAt&&Number.isFinite(m.x)&&Number.isFinite(m.z)&&dist(p,m)<90){
     p.branchAt=p.firedAt;
     loot.drop({x:m.x,z:m.z,y:p.y},makeItem('branch'));return
   }
   if(m.t==='arena.kit'){
     const r=kitAction(p.kit,m,t,arenaMaxHp-p.hp);
     if(r.error)notice(p,r.error);
     if(r.drop)loot.drop({x:p.x+Math.sin(p.a)*.85,z:p.z-Math.cos(p.a)*.85,y:p.y},r.drop);
     if(r.heal)p.hp=Math.min(arenaMaxHp,p.hp+r.heal);
     sync(p)
   }
 }
 function tick(dt,t){
   retryResults(false);
   if(closing||phase==='done')return;
   if(!start){
     if(until&&t>=until||t>=lastSync){lastSync=t+950;check(t)}
     return
   }
   air.tick(dt,t);if(phase!=='playing')return;
   for(const p of humans())if(live(p)){
     if(tickKit(p.kit,t))sync(p);
     if(connected(p))hunt.invite(p,t)
   }
   bots.tick(t);loot.tick(dt,t);
   for(const p of players.values())if(live(p))remember(p,t);
   if(t-lastHunt<180)return;lastHunt=t;
   const active=[...players.values()].filter(live);
   hunt.trim(t,active);
   let targets=0;for(const p of active)targets|=1<<p.slot;
   const rows=[];
   for(const n of creatures.values()){
     const c=hunt.authority(n);
     rows.push({n,owner:c?.owner,row:[n.id,n.kind,q(n.x),q(n.y),q(n.z),q(n.a||0),n.hp,t-n.hit<220,c?.owner?.slot??-1,c?.epoch||0,n.from===c?.epoch?n.seq||0:0,0]})
   }
   for(const p of humans()){
     const units=rows.filter(r=>r.owner===p||dist(p,r.n)<142).map(r=>r.row);
     if(units.length||p.saw)send(p,{t:'field.s',targets,units,drops:[]},true);
     p.saw=units.length
   }
 }
 function leave(p,why){
   if(closing||p.eliminated||why==='街区正在更新，请稍后再登录')return;
   if(!start&&humans().filter(ready).length<2){until=0;phase='lobby';states()}
   if(start)defeat(p,'提前离场',null,true);
 }
 function disconnect(p){
   if(!start)check(clock());
   else if(!p.ws||p.hidden)bots.release(p)
 }
 function stance(p,bits){if(Number.isInteger(bits)&&bits>=0&&bits<8192)p.stance=bits}
 function close(){closing=true;air.clear();loot.clear()}
 return {prepare,join,resume:join,disconnect,visibility:disconnect,leave,stance,handle,tick,live,canMove,close,creatures,air,loot,bots,
   retryResults,get pending(){return results.size},hasPending:id=>results.has(id),
   get sealed(){return !!start},get stats(){return {phase,until,total,seed,alive:count(),start}}}
}
