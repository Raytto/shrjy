// Only paid gear, positions, and progress are durable. The street encounter is
// shared by everyone in range and expires once players have moved on.
import {vitals,maxHp,vests,damageReceipt} from './vitals.mjs';
import hospitals from './hospitals.mjs';
import RaceWard from './race-ward.mjs';
import {wardrobe,receiveGear,space,riderKit,storeBelt,noSpace} from './gear.mjs';
import {gearCatalog,guns} from './gear-catalog.mjs';
import {streetDrops} from './street-drops.mjs';
import {worldBoss} from './world-boss.mjs';
import {patrol} from './patrol.mjs';
import {streets} from './streets.mjs';
import {foodMenu} from './river-menu.mjs';
import {laneMeal} from './chengdu-checkout.mjs';
import {streetMenu} from './chengdu-menu.mjs';
import {onTime,spend} from './lag.mjs';
import {streetHits} from './street-hits.mjs';
import {streetImpacts} from './street-impacts.mjs';
import {wildlife} from './wildlife.mjs';
import {parkboats} from './parkboats.mjs';
import {fishing} from './fishing.mjs';
const gunIds=Object.keys(guns);
// The last column is the base bounty. Apply the same per-player ceiling
// to the entire credit, including milestone bonuses, before logging it.
const kinds={web:[55,2.55,1.12,10],moth:[68,3.3,1.23,45],pup:[88,3.1,1.55,80],ram:[198,2.8,2.75,400],glob:[125,2.2,1.84,160]};
const bounty=(kind,rate)=>Math.min(1000,Math.max(10,Math.round(kinds[kind][3]*rate)));
const routes=[
 ['园区急件',0,-165.18,191.83,4,-59.2,267,180],
 ['中欧中心取件',4,-59.2,267,2,-447,381,480],
 ['天府夜班',2,-447,381,8,-536,-1068,1150],
 ['世纪城换乘',8,-536,-1068,10,-675,-1649,600],
 ['环球中心末班件',10,-675,-1649,15,-771.83,-3163.34,1800],
 ['锦江回程',15,-771.83,-3163.34,0,-165.18,191.83,2450]
];
// Entries sampled from the walkable doors in tests/avenue-map.mjs.
// Keep the original six order ids stable across account upgrades.
const tour=[
 [15,-771.83,-3163.34],[1610,-614.66,-4943.92],[1615,-663.68,-7183.33],
 [1621,-794.17,-10035.44],[1622,-583.46,-10839.14],[1623,-991.97,-11851.86],
 [1626,-857.17,-12704.67],[1627,509.24,-12625.98],[1628,718.27,-12463.02]
];
const stamps=[
 ['金融城签收单',1800],['候车厅失物',2100],['球馆散场急件',2600],['钟楼摄影底片',880],
 ['锦江茶样',1170],['天府广场展板',950],['春熙路首发',1420],['太古里花束',420]
];
const firstTour=routes.length,tourPaid=8000;
for(const [i,[title,reward]] of stamps.entries())routes.push([title,...tour[i],...tour[i+1],reward,i+1]);
routes.push(['园区夜归专送',...tour.at(-1),0,-165.18,191.83,7200]);
// Preserve the original courier route IDs and stamp column. The pickup is
// the actual food stall, not the centre of its nearest district.
for(const [slot,area,stall,door,x,z,fee,note] of [
 [13,0,'D4 蛋烘糕摊',0,-165.18,191.83,45,'放前台，别让开会的人闻到。'],
 [0,0,'锦江北岸 · 铁板摊',1,-410,92,68,'少放辣。上一单辣到我把周报写完了。'],
 [4,0,'锦江北岸 · 米线摊',2,-447,381,85,'汤和粉分开，需求和方案也是。'],
 [10,11,'市集 · 钟水饺',10,-675,-1649,75,'红油另装，白衬衫今天才穿。'],
 [11,11,'市集 · 冰粉摊',7,-688,-974.4,135,'到了打一次电话，千万别打群里。'],
 [12,11,'市集 · 蛋烘糕摊',6,-1112,-729,195,'收到餐才算午休开始。']
]){
 const [a,b,,,name]=foodMenu[slot];
 routes.push([name,area,a,b,door,x,z,fee,0,stall,note])
}
const legacyEstate=['parkc','xidun','royal'];
const homes=[
 ['园区公寓 · C 区',1,-410,92,58800],['希顿公馆 · 城景套间',7,-688,-974.4,168000],['皇庭国际 · 观景公寓',11,-841,-1671,498000]
];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const free=p=>!!p.started&&!p.transit&&!p.disconnected&&!p.hidden&&!p.activity&&p.hp>0;
const q=n=>Math.round(n*20)/20;
const stock=()=>({ammo:{pulse:20},kills:0,parcels:0,home:null,claimed:0,job:null});
const field=p=>p.data.field||=stock();
export default function create(ctx){
 const street=streets(ctx);
 const fall=streetDrops(ctx,{field,status,guns});
 const wear=wardrobe(ctx,{field,status,fall,guns,maxHp});
 const angler=fishing(ctx,{status,maxHp});
 const life=vitals(ctx,{field,status,street,free,fall});
 function estateFall(p,drop,t){
   if(!Number.isFinite(drop)||drop<3.5||p.ride)return;
   life.hurt(p,Math.min(320,Math.round((drop-3)*2.45)),p,t)
 }
 function bindEstate(p,index){
   if(!Number.isInteger(index)||!homes[index])return;
   const f=field(p);
   // A selected legacy rest point is not an exclusive ownership slot.
   if(f.home==null){f.home=index;status(p)}
 }
 const creatures=new Map(),loot=new Map(),{clock,send,notice}=ctx;
 const parks=wildlife(ctx,{life,street,free,creatures,kinds,damage});
 const boats=parkboats(ctx,free);
 const views=new WeakMap();
 // Index the small set of player positions an elected patrol needs. The
 // room checks these pairs inside its recipient loop, never per monster.
 let hunting=new WeakMap();
 const huntTarget=(p,q)=>hunting.get(p)?.has(q)===true&&free(p)&&free(q)&&!q.ride;
 let serial=0,last=0,world=0;
 const pick=list=>list[Math.floor(Math.random()*list.length)];
 const camps=worldBoss(ctx,{kinds,creatures,life,street,serial:()=>++serial,reward:settle});
 const contacts=streetHits(ctx,{free,views,creatures,life,damage,camps,street,kinds,distance});
 const crashes=streetImpacts(ctx,free);
 const roam=patrol(ctx,{city:true,reserved:camps.reserved,kinds,creatures,field,free,life,street,pick,serial:()=>++serial});
 // Each socket starts with a complete authoritative bag. Between joins we
 // keep a private wire baseline, never part of the persisted player data.
 const delivered=new WeakMap();
 const signature=value=>value&&typeof value==='object'?JSON.stringify(value):value;
 function status(p,full=false,acquired){
   wear.sync(p);
   const f=field(p),ack=p.firedSeq||0;
   f.hp=p.hp;
   const prior=delivered.get(p);
   const receipt=acquired?{acquired,pickId:++serial}:{};
   if(!p.meshCity||!prior||full){
     if(p.meshCity)delivered.set(p,{ack,seen:new Map(Object.entries(f).map(([k,v])=>[k,signature(v)]))});
     else delivered.delete(p);
     send(p,{t:'field.bag',...f,ack,...receipt})
   }else{
     // Pickups, gear, order acknowledgements and respawns affect available
     // actions immediately. Never expose pending kill counts through them.
     const {seen}=prior,next={t:'field.bag',patch:1,ack};
     for(const k in f){
       if(k==='kills')continue;
       const value=signature(f[k]);
       // A live hurt/shot receipt may have changed the client's value
       // since the baseline. An instant refill or heal can undo that
       // change exactly, so a zero net difference still needs its receipt.
       if(k==='hp'||k==='armor'||k==='ammo'&&ack!==prior.ack||value!==seen.get(k)){
         next[k]=f[k];seen.set(k,value)
       }
     }
     for(const k of seen.keys())if(!Object.hasOwn(f,k)){
       (next.removed??=[]).push(k);seen.delete(k)
     }
     if(acquired)Object.assign(next,receipt);
     prior.ack=ack;send(p,next)
   }
   ctx.save(p)
 }
 // Periodic absolute reconciliation coalesces all kills in the window,
 // including AoE. Shot acknowledgements and impact effects still arrive
 // immediately. Do not re-encode equipment or ammunition while idle.
 function assetDelta(p){
   const prior=delivered.get(p);
   if(!p.meshCity||!prior)return;
   const f=field(p),ack=p.firedSeq||0,{seen}=prior;
   let delta;
   for(const k of ['kills','hp','armor'])if(f[k]!==seen.get(k)){
     (delta??={})[k]=f[k];seen.set(k,f[k])
   }
   if(ack!==prior.ack){
     const rounds=signature(f.ammo);
     if(rounds!==seen.get('ammo')){
       (delta??={}).ammo={...f.ammo};delta.ack=ack;seen.set('ammo',rounds)
     }
     prior.ack=ack
   }
   return delta
 }
 const isTakeout=p=>!!routes[p?.data?.field?.job?.id]?.[9];
 function endJob(p){
   const food=isTakeout(p);
   field(p).job=null;
   if(food)ctx.modules?.motor?.finishTakeout?.(p)
 }
 function join(p){
   // A resumed socket needs an authoritative local set even if the last
   // sample queued on its old socket never made it to the browser.
   if(views.has(p))views.get(p).refresh=0;
   // A full disconnect puts the scooter away. A socket resume keeps it.
   if(isTakeout(p)&&!ctx.modules?.motor?.scooterOut?.(p))field(p).job.bikeReady=false;
   if(isTakeout(p))riderKit(field(p));
   field(p).orbs??={count:10,slots:[],rev:0};
   wear.join(p);p.nextSpawn??=clock()+5200;
   crashes.join(p);
   send(p,{t:'field.init',wildlife:parks.init(p),bounties:camps.catalog,states:camps.states(),kinds,sequence:p.huntSeq||0,guns,routes,tourPaid,homes,hospitals,maxHp,vests,opponents:life.opponents(p)});status(p,true);fall.expire(clock());fall.sync(p,true);
 }
 function drop(n,t,gun){
   const key=gun||pick(n.kind==='ram'?['shell','rift','orbit']:['pulse','rapid','bolt','fan','storm','glaze','rail','arc','rapid']);
   const id=++serial;
   loot.set(id,{id,x:n.x,z:n.z,y:n.y,key,qty:guns[key][2],until:t+100000});
   if(loot.size>90)loot.delete(loot.keys().next().value);
 }
 function damage(n,p,amount,t){
   const lost=Math.min(n.hp,amount);
   n.hp-=lost;n.hit=t;
   send(p,{t:'field.hit',unit:n.id,amount:lost,down:n.hp<=0,...damageReceipt(p,lost)});
   if(n.camp!=null)return camps.hit(n,p,t);
   (n.contributors??=new Map()).set(p.id,t);
   if(n.hp>0)return;
   creatures.delete(n.id);
   const kill={t:'field.kill',id:n.id,slot:p.slot};
   for(const peer of ctx.players.values())if(peer===p||views.get(peer)?.units.some(r=>r[0]===n.id))
     send(peer,kill);
   settle(n,p,t,null,n.contributors)
 }
 function settle(n,p,t,site,contributors){
   const f=field(p);f.kills++;
   const rate=f.kills===3?1.5:f.kills%10===0?2.5:1;
   const credit=k=>site?Math.min(1000,Math.max(10,Math.round(site.base*k))):bounty(n.kind,k);
   ctx.earn(p,credit(rate),site?'悬赏 · '+site.name:rate>1?'街区清剿 · 连胜奖金':'清除异兽');
   for(const [id,at] of contributors){
     const helper=ctx.players.get(id);
     if(helper&&helper!==p&&at+9000>t&&distance(helper,n)<140)ctx.earn(helper,credit(.45),'协同清剿');
   }
   if(f.kills===1||f.kills%4===0)fall.reward(n,f.kills===1?'canvas':pick(Object.keys(gearCatalog).filter(k=>!gearCatalog[k].bound)),t);
   drop(n,t,site?.drop);
   if(p.meshCity)ctx.save(p);else status(p);
 }
 // Cosmetic snapshots contain only a validated pose. Keep all ammunition
 // and weapon ownership private to the player who owns the equipment.
 function stance(p,value){
   if(boats.stance(p,value))return;
   // A local seat number only. The ordinary position and speed checks
   // still apply, even when travelling through the elevated turns.
   if(Number.isInteger(value)&&value>=8304&&value<8322){
     p.stance=!p.ride&&!p.activity&&p.hp>0&&p.y>=0&&p.y<11&&
       Math.abs(p.x+1848)<23&&Math.abs(p.z+12795)<17?value:0;
     return
   }
   if(value===8256||value===8272){
     // Park slides and street practice are cosmetic only. No extra speed,
     // multiplayer activity, currency, seat or ownership is granted.
     p.stance=!p.ride&&!p.activity&&p.hp>0&&p.y>=-.2&&p.y<=4?value:0;
     return
   }
   // Cosmetic only. Keep the gear nibble empty and the phone (8192)
   // distinct. These markers never allocate a vehicle, a seat or speed.
   if(value===8208||value===8224||value===8240){
     p.stance=!p.ride&&!p.activity&&p.hp>0&&p.y> -1.84&&p.y<-.32?value:0;
     return
   }
   if(!Number.isInteger(value)||value<0||value>=8192)return;
   const k=(value&15)-1;
   if(k>=0&&(!gunIds[k]||!Object.hasOwn(field(p).ammo,gunIds[k])))return;
   p.stance=value
 }
 function fire(p,m,t){
   const k=m.gun,f=field(p);
   if(typeof k!=='string'||!Object.hasOwn(guns,k)||!Number.isSafeInteger(m.seq)||m.seq<1)return;
   if(m.seq<=(p.firedSeq||0)){send(p,{t:'field.ammo',k,left:f.ammo[k]||0,ack:p.firedSeq});return}
   p.firedSeq=m.seq;
   if(ctx.ward?.denied(p)||ctx.school?.denied(p)||!free(p)||p.reading||!f.ammo[k]||!onTime(p,m,t,100)){
     send(p,{t:'field.ammo',k,left:f.ammo[k]||0,ack:m.seq,refused:1});return
   }
   const [power,interval]=guns[k];f.ammo[k]--;life.shoot(p,t);
   // Only a validated shot that actually clears a shield can authorise
   // follow-up structural damage. A blocked outside shot still costs ammo.
   p.firedAt=t;p.firedGun=k;p.absorbed=true;
   spend(p,m,t,interval);ctx.save(p);
   send(p,{t:'field.ammo',k,left:f.ammo[k],ack:m.seq});
   const {x,y,z}=m;
   if(![x,y,z].every(Number.isFinite)||Math.hypot(x-p.x,y-p.y,z-p.z)>240)return;
   const radius=RaceWard.radius(k);
   const h=ctx.ward?.stop(p,m,k==='shell'?.375:.015,radius)||
     ctx.school?.hit({x:p.x,y:p.y+1.42,z:p.z},m);
   // Spectators and racers can see a shot terminate at the course barrier.
   for(const peer of ctx.players.values())if(peer!==p&&!peer.transit&&!peer.hidden&&!peer.disconnected&&(!p.nodeHits||h||!contacts.sent(m,peer))&&distance(peer,p)<230)
     send(peer,{t:'field.trace',slot:p.slot,x:h?.p.x??x,y:h?.p.y??y,z:h?.p.z??z,k});
   // The client can discard an impact, never authorise one. This also
   // handles edge rounding and a shot made at the event's closing frame.
   if(h||m.absorbed===true)return;
   p.absorbed=false;
   // Only the accepted, unobstructed shot can reach a remote building edge.
   p.firedPoint={x,y,z,shot:t};
   angler.shot(p,m,radius,t);
   ctx.modules?.boards?.shot(p,m,radius,t);
   if(m.wild)parks.shot(p,m,k,power,radius,t);
   if(!p.nodeHits)return contacts.legacy(p,m,k,power,radius,t);
   contacts.claim(p,m,k,radius,t);
   ctx.modules.motor?.impact?.(p,{x,y,z,power,radius,cars:m.cars});
   contacts.monsters(p,m,k,power,radius,t)
 }
 // No debit or healing until both the pose and the server clock finish.
 // Reserve a unique order, not money. Walk-away, timeout and disconnect
 // are safe even when an old finish request arrives after a fresh login.
 const meals=new WeakMap(),biteMs=2400;
 const atCart=(p,[x,z])=>free(p)&&!p.ride&&!p.reading&&Math.hypot(p.x-x,p.z-z)<=3.85&&Math.abs(p.y)<1.85;
 function cancelMeal(p,reason){
   const q=meals.get(p);if(!q)return;
   meals.delete(p);
   if(!p.disconnected)send(p,{t:'field.mealEnd',order:q.order,reason})
 }
 function eat(p,t){
   const q=meals.get(p);if(!q)return;
   const item=q.item,f=field(p);
   if(crashes.closed(q.id,t))return cancelMeal(p,'摊位暂时关闭，未扣款');
   if(!atCart(p,item)||f.order!==q.order||t>q.until+10000)return cancelMeal(p,'已取消进食，未扣款');
   if(!q.finished||t<q.until)return;
   const [,,,,title,price,hp,energy]=item,amount=Math.max(0,Math.min(hp,maxHp-p.hp));
   if(amount<=0&&!energy)return cancelMeal(p,'体力已满');
   if(!ctx.pay(p,price,title))return cancelMeal(p,'余额不足');
   meals.delete(p);p.hp+=amount;f.nextMeal=t+12000;status(p);
   send(p,{t:'field.meal',id:q.id,order:q.order,amount,...(energy?{energy}:{})})
 }
 function purchase(p,f,m,t){
   // The order is consumed by a purchase or a validated meal reservation, even
   // when a reconnect spans SQLite flushes. Never accept a client price.
   if(m.order!==f.order){if(t>=(p.nextBuy||0)){p.nextBuy=t+330;status(p,true)}return}
   if(t<(p.nextBuy||0))return notice(p,'操作频繁，稍等一下');
   p.nextBuy=t+330;
   if(meals.has(p))return notice(p,'正在进食');
   const k=m.gun,done=id=>{f.order++;status(p,false,id)};
   if(m.kind==='meal'){
     if(ctx.modules?.motor?.driving?.(p))return notice(p,'请先结束网约车订单');
     const item=Number.isSafeInteger(m.id)&&(foodMenu[m.id]||laneMeal(m.id));
     if(!item)return;
     if(!atCart(p,item))return notice(p,'请先走到摊位前');
     if(crashes.closed(m.id,t))return notice(p,'摊位暂时关闭，请稍后再来');
     // A portion already being prepared remains available after closing.
     if(item[7]){
       const [,,,,,open,close]=streetMenu[item[3]],hour=ctx.dayHour();
       if(hour<open||hour>=close)return notice(p,'暂不营业，过会儿再来')
     }
     if(p.hp>=maxHp&&!item[7])return notice(p,'体力已满');
     if(t<(f.nextMeal||0))return notice(p,'刚吃过，稍后再来');
     if(p.cash<item[5])return notice(p,'余额不足');
     const order=++f.order;
     meals.set(p,{id:m.id,item,order,until:t+biteMs,finished:false});
     status(p);
     return send(p,{t:'field.eating',id:m.id,order,ms:biteMs})
   }
   if(m.kind==='gear'){
     if(typeof k!=='string'||!Object.hasOwn(gearCatalog,k))return;
     if(!receiveGear(f,k,true))return notice(p,'背包已满，先整理一下');
     const item=gearCatalog[k];
     if(!ctx.pay(p,item.price,item.name))return notice(p,'余额不足');
     receiveGear(f,k);return done('wear-'+k)
   }
   if(m.kind==='vest'){
     if(!Number.isInteger(m.id)||!vests[m.id])return;
     const [name,armor,price]=vests[m.id];
     if(f.armor>=armor)return notice(p,'当前护甲已经足够');
     if(!ctx.pay(p,price,name))return notice(p,'余额不足，先接一单跑腿吧');
     f.armor=armor;f.plate=Math.ceil(armor/3);return done()
   }
   if(k==='aid'){
     if(p.hp>=maxHp)return notice(p,'体力已满');
     if(t<(f.nextAid||0))return notice(p,'刚刚使用过急救包，稍后再用');
     if(!ctx.pay(p,25,'急救包'))return notice(p,'余额不足');
     f.nextAid=t+15000;p.hp=maxHp;return done()
   }
   if(typeof k!=='string'||!Object.hasOwn(guns,k))return;
   const [, ,pack,price,cost]=guns[k],owned=Object.hasOwn(f.ammo,k);
   if(m.kind==='gun'){
     if(owned)return notice(p,'已拥有这件武器');
     if(!f.reserve?.[k]&&!space(f))return notice(p,'背包已满，先整理一下');
     if((f.reserve?.[k]||0)+pack>999)return notice(p,'备用弹药已满，先整理一下');
     if(!cost||!ctx.pay(p,cost,'购入武器'))return notice(p,'余额不足，先完成几单跑腿吧');
     fall.unlock(f,k,pack);return done('path-'+k)
   }
   if(!owned)return notice(p,'请先拾取或购买这件武器');
   const packs=m.kind==='ammo'&&m.packs!==undefined?m.packs:1;
   if(!Number.isInteger(packs)||packs<1||packs>6)return;
   if(f.ammo[k]+pack*packs>999)return notice(p,'携带量即将达到上限');
   const rescue=packs===1&&k==='pulse'&&p.cash<price&&!Object.values(f.ammo).some(Boolean);
   if(!rescue&&!ctx.pay(p,price*packs,'弹药补给'))return notice(p,'余额不足，去接一单跑腿吧');
   f.ammo[k]+=rescue?8:pack*packs;done();
   if(rescue)notice(p,'已领取 8 发应急弹药')
 }
 function handle(p,m){
   const f=field(p),t=clock();
   if(m.t==='field.mealAction'){
     const q=meals.get(p);
     if(!q||q.order!==m.order)return;
     if(m.cancel===true)return cancelMeal(p,'已取消进食，未扣款');
     if(m.finish===true){q.finished=true;eat(p,t)}
     return
   }
   if(m.t==='field.decision')return contacts.decision(p,m,t);
   if(m.t==='field.shot')return fire(p,m,t);
   if(m.t==='field.parkBoat')return boats.action(p,m,t);
   if(m.t==='field.wildReply'||m.t==='field.wildAssist'||m.t==='field.wildPose')return parks.action(p,m,t);
   if(m.t==='field.punch'&&(ctx.ward?.denied(p)||ctx.school?.denied(p)))return;
   if(!free(p))return;
   if(m.t==='field.streetCrash')return crashes.handle(p,m,t);
   if(m.t==='field.blastAck')return camps.ack(p,m,t);
   if(m.t==='field.gear')return wear.act(p,m,t);
   if(m.t==='field.belt')return storeBelt(ctx,p,f,m.cells);
   if(m.t==='field.cast'||m.t==='field.caught'||m.t==='field.table'||m.t==='field.snack'||m.t==='field.fresh')return angler.handle(p,f,m,t);
   if(m.t==='field.place')return roam.spawn(p,m,t);
   if(m.t==='field.move')return roam.update(p,m,t);
   if(m.t==='field.punch'&&!p.reading&&!p.ride&&t>=(p.swing||0)){
     if(m.rival!=null){
       if(![m.x,m.y,m.z].every(Number.isFinite))return;
       p.swing=t+290;life.shoot(p,t);p.firedAt=t;p.firedGun=null;
       if((p.absorbed=!!(ctx.ward?.stop(p,m)||ctx.school?.hit(p,m))))return;
       if(p.nodeHits)return contacts.claim(p,m,'fist',0,t);
       const hits=life.rivals(p,m,'fist',0,t);
       life.resolve(p,hits,t);return
     }
     p.swing=t+550;
     if(m.board!=null)return ctx.modules?.boards?.punch(p,m.board,t);
     if(m.mainWild!=null)return parks.punch(p,m,t);
     if(p.nodeHits)return contacts.monsters(p,m,'fist',28,0,t);
     const n=creatures.get(m.id);
     if(n&&distance(p,n)<3.9&&Math.abs(p.y-n.y-(n.air||0))<3&&!ctx.ward?.stop(p,n)&&!ctx.school?.hit(p,n)&&(n.camp==null||street.visible(p,n))){
       if(n.camp!=null){life.shoot(p,t);p.firedAt=t;p.firedGun=null}
       damage(n,p,Math.round(28*camps.scale(n,'fist')),t)
     }
   }
   if(m.t==='field.take'){
     if(typeof m.id==='string')return fall.take(p,m.id,t);
     const o=loot.get(m.id);
     if(!o||distance(p,o)>4||Math.abs(p.y-o.y)>5)return;
     if(!Object.hasOwn(f.ammo,o.key)&&!f.reserve?.[o.key]&&!space(f))return noSpace(ctx,p,t);
     if((f.ammo[o.key]||0)+(f.reserve?.[o.key]||0)+o.qty>999)return;
     loot.delete(o.id);fall.unlock(f,o.key,o.qty);
     if(o.key!=='pulse')f.ammo.pulse=Math.min(999,f.ammo.pulse+5);
     send(p,{t:'field.taken',id:o.id,key:o.key,qty:o.qty});status(p)
   }
   if(m.t==='field.buy')return purchase(p,f,m,t);
   if(m.t==='field.scooter'){
     if(!isTakeout(p)||f.job.bikeReady||f.job.accepted!==m.order)return;
     ctx.modules?.motor?.takeout?.(p,m.point,true);
     return status(p)
   }
   if(m.t==='field.job'){
     if(m.cancel){endJob(p);return status(p)}
     if(ctx.modules?.motor?.weekendDriving?.(p))return notice(p,'请先归还活动用车再接单');
     if(ctx.modules?.motor?.driving?.(p))return notice(p,'请先结束网约车订单');
     if(!Number.isInteger(m.id)||!routes[m.id]||f.job)return;
     const r=routes[m.id];f.job={id:m.id,accepted:t,started:atDoor(p,r,1)?t:0};
     if(r[9]){riderKit(f);ctx.modules?.motor?.takeout?.(p,m.point)}
     status(p);notice(p,r[9]?(f.job.started?'已取餐，送往标记位置':'前往小吃摊，靠近后自动取餐'):
       f.job.started?'已取件，送往标记位置':'前往取件点，靠近后自动取件');
   }
   if(m.t==='field.home'){
     if(!Number.isInteger(m.id)||!homes[m.id]||f.home!==null)return;
     if(p.data.life?.homes?.includes(legacyEstate[m.id])||ctx.modules.rubble?.wingDown?.('a'+(7506+m.id)))return;
     if(!ctx.pay(p,homes[m.id][4],'购置公寓'))return notice(p,'购房款不足');
     f.home=m.id;ctx.modules.life?.registerLegacy?.(p,m.id);status(p);notice(p,'已购置公寓，回家可休息和领取补给');
   }
   if(m.t==='field.rest'){
     const i=m.id??f.home;
     if(!Number.isInteger(i)||!homes[i]||i!==f.home&&!p.data.life?.homes?.includes(legacyEstate[i]))return;
     if(ctx.modules.rubble?.wingDown?.('a'+(7506+i)))return notice(p,'楼栋正在抢修');
     const h=homes[i];
     if(distance(p,{x:h[2],z:h[3]})>65)return notice(p,'请先回到公寓附近');
     p.hp=maxHp;
     if(t-f.claimed>=1800000&&f.ammo.pulse<999){f.ammo.pulse=Math.min(999,f.ammo.pulse+24);f.claimed=t;notice(p,'回家休整 · 手枪补给已领取')}
     else notice(p,'回家休整 · 体力已恢复');
     status(p)
   }
 }
 function atDoor(p,r,i){
   // The observation deck, elevated ring and tunnels are not the counter.
   return Math.abs(p.y)<5.3&&Math.hypot(p.x-r[i+1],p.z-r[i+2])<(r[9]?(i===1?14:24):r[i]>=1600?60:48)
 }
 function courier(p,t){
   const f=field(p),j=f.job;if(!j)return;
   const r=routes[j.id];
   if(!r){endJob(p);status(p);return}
   if(!j.started){
     if(atDoor(p,r,1)){j.started=t;status(p);notice(p,r[9]?'已取餐 · 前往送餐点':'已取件 · 前往收件点')}
     return
   }
   if(!atDoor(p,r,4))return;
   const left=j.started+Math.max(5000,Math.hypot(r[2]-r[5],r[3]-r[6])*9)-t;
   if(left>0){
     if(t>=(p.courierNotice||0)){
       p.courierNotice=t+6600;notice(p,'请在收件点等候签收 · '+Math.ceil(left/1000)+' 秒')
     }
     return
   }
   const beforeCash=p.cash;
   endJob(p);f.parcels++;
   ctx.earn(p,r[7],(r[9]?'外卖送达 · ':'送达 · ')+r[0]);
   if(f.parcels%6===0)ctx.earn(p,1500,'跑腿满 6 单奖励');
   if(r[8]&&j.id>=firstTour){
     const before=f.cityStamps||0;
     f.cityStamps=before|(1<<(r[8]-1));
     if(before!==f.cityStamps){
       if(f.cityStamps===(1<<stamps.length)-1)ctx.earn(p,tourPaid,'集齐 8 枚成都印章');
       else notice(p,'新印章 · '+r[0]+'　'+f.cityStamps.toString(2).replaceAll('0','').length+' / '+stamps.length)
     }
   }
   ctx.receipt?.(p,r[9]?'takeout':'courier',r[0],p.cash-beforeCash,t-(j.accepted||j.started));
   status(p)
 }
 // field.s replaces both client lists. Empty/changed membership is reliable:
 // a congested socket must not keep a departed mob or a collected pickup.
 function syncView(p,t,targets=0,targetsHi=0,units=[],drops=[]){
   const prev=views.get(p);
   if(!units.length&&!drops.length){
     if(!prev)return;
     views.delete(p);
     send(p,{t:'field.s',targets:0,units,drops});return
   }
   const same=prev&&prev.units.length===units.length&&prev.drops.length===drops.length&&
     units.every((r,i)=>prev.units[i][0]===r[0])&&drops.every((o,i)=>prev.drops[i]===o);
   const packet={t:'field.s',targets,...(targetsHi?{targetsHi}:{}),units,drops};
   const signature=JSON.stringify(packet);
   if(same&&t<prev.refresh&&prev.signature===signature)return;
   views.set(p,{units,drops,signature,refresh:t+1000,
     ids:p.nodeHits?(same&&prev.ids||new Set(units.map(u=>u[0]))):null});
   send(p,packet,!!same&&!!prev.refresh)
 }
 function tick(dt,t){
   contacts.tick(t);
   crashes.tick(t);
   if(t-last<95)return;
   last=t;
   boats.tick(t);
   const active=[];
   for(const p of ctx.players.values()){
     life.update(p,t);
     if(meals.has(p))eat(p,t);
     if(!free(p)){
       if(!p.disconnected){
         syncView(p,t);
         if(p.fallView){p.fallView='';send(p,{t:'field.sites',sites:[]})}
       }
       continue
     }
     active.push(p);courier(p,t);roam.invite(p,t);
   }
   fall.expire(t);
   for(const [id,o] of loot)if(o.until<t)loot.delete(id);
   roam.trim(t,active);camps.tick(active,t);parks.tick(t,active);
   if(t-world<180)return;world=t;
   hunting=new WeakMap();
   const targets=active.filter(p=>!p.ride&&!life.protectedNow(p,t));
   const states=[];
   for(const n of creatures.values()){
     const c=roam.authority(n);
     // A street lease can extend far beyond rendering range. Its holder
     // needs this row only while a real target could trigger its local AI.
     // Leave a small movement margin around Hunt's maximum 19 m reach.
     let lo=0,hi=0;
     if(c?.owner)for(const p of targets){
       if(Math.abs(p.y-n.y)>=5||(n.x-p.x)**2+(n.z-p.z)**2>=24**2)continue;
       if(c.owner!==p){
         if(!hunting.has(c.owner))hunting.set(c.owner,new Set());
         hunting.get(c.owner).add(p)
       }
       if(p.slot<30)lo|=1<<p.slot;else hi|=1<<(p.slot-30)
     }
     if(c?.owner?.nodeHits===true){n.huntEpoch=c.epoch;n.huntLo=lo;n.huntHi=hi}
     states.push({n,owner:c?.owner,lo,hi,row:[n.id,n.kind,q(n.x),q(n.y),q(n.z),q(n.a||0),n.hp,t-n.hit<220,
       c?.owner?.slot??-1,c?.epoch||0,n.from===c?.epoch?n.seq||0:0,n.stop>t?n.stop:0,...(n.camp!=null?[camps.pose(n)]:[])]})
   }
   for(const p of active){
     fall.sync(p);
     // A floating inventory does not stop the world or erase nearby units.
     const units=[],drops=[];
     let lo=0,hi=0;
     for(const v of states){
       const duty=v.owner===p&&(v.lo||v.hi);
       if(!duty&&(v.n.x-p.x)**2+(v.n.z-p.z)**2>=160**2)continue;
       units.push(v.row);
       if(duty){lo|=v.lo;hi|=v.hi}
     }
     for(const o of loot.values())if((o.x-p.x)**2+(o.z-p.z)**2<130**2)drops.push(o);
     syncView(p,t,lo,hi,units,drops)
   }
 }
 function leave(p){meals.delete(p);parks.leave(p);boats.leave(p)}
 return {handle,join,tick,huntTarget,assetDelta,resume:join,isTakeout,eating:p=>meals.has(p),disconnect:leave,leave,prepare:life.prepare,start:life.start,creatures,loot,stance,estateFall,bindEstate,
   orbSync:status,orbTarget:parks.orbTarget,orbAlly:parks.orbAlly};
}
