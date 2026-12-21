import {gearCatalog,current,kitAction,tickKit} from './arena-kit.mjs';
import {fresh} from './room.mjs';
import {shirts,hats,starters} from './arena-rating.mjs';
const names=['小熊猫','Alex','幺妹儿','团子','辣椒面','阿七','雨燕','钟水饺','阿梨','老段','梧桐','核桃','青山','牛肉锅盔','小九','电台','星竹','茶茶','林深','阿福','银杏叶','Mo','竹筏','小黄鸭','路西','花生','豆花','西岭','山雀','南风'];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function opponents(ctx,{prepare,live,air,loot,sync,attack}){
 let epoch=0,next=0,due=0;
 const bots=new Map();
 function fill(seed){
   const free=new Set(Array.from({length:30},(_,i)=>i));
   for(const p of ctx.players.values())free.delete(p.slot);
   for(const slot of free){
     const i=(slot+seed%30)%30,p={id:'auto-'+slot,bot:true,avatar:i%8,name:names[i]+' · AI',slot,
       cash:0,ledger:[],data:{},outfit:{shirt:shirts[i%8],hat:hats[i%4],weapon:starters[i%6]},
       shift:0,activity:null,ride:null,started:ctx.clock(),zCells:null};
     prepare(p);ctx.players.set(p.id,p);bots.set(slot,p);ctx.broadcast({t:'arrived',p:fresh(p)})
   }
 }
 // Nearby zone owner first. A bounded number of active bots can be assigned
 // to the same peer. A disconnected owner never authorizes a late decision.
 function assign(t){
   const peers=[...ctx.players.values()].filter(p=>!p.bot&&p.ws&&!p.hidden&&!p.disconnected&&p.hp>0);
   if(!peers.length)return;
   const load=new Map(peers.map(p=>[p,0])),max=Math.ceil(bots.size/peers.length)+1;
   for(const n of bots.values()){
     if(!live(n))continue;
     const cell=ctx.modules.zone?.authority(n.x,n.z);
     let owner=null,score=Infinity;
     for(const p of peers){
       if(load.get(p)>=max)continue;
       const s=dist(p,n)+load.get(p)*35-(p===cell?.owner?80:0)-(n.botOwner===p?140:0);
       if(s<score){owner=p;score=s}
     }
     if(!owner)continue;
     load.set(owner,load.get(owner)+1);
     if(n.botOwner!==owner){
       n.botOwner=owner;n.botEpoch=++epoch;n.botSeq=0;n.botAt=t;n.credit=1
     }
   }
 }
 function tick(t){
   if(t>=next){next=t+720;assign(t)}
   if(t<due)return;due=t+460;
   const batches=new Map(),circle=air.circle(t);
   for(const n of bots.values()){
     if(!live(n)||!n.botOwner?.ws)continue;
     if(tickKit(n.kit,t))sync(n);
     const hand=current(n.kit),info=gearCatalog[hand?.id];
     if(info?.kind==='gun'&&!hand.loaded&&!n.kit.reload){
       const r=kitAction(n.kit,{action:'reload'},t);
       if(r?.error)n.kit.selected=n.kit.slots.findIndex(it=>it?.loaded||gearCatalog[it?.id]?.kind==='melee')
     }
     let goal;
     if(!hand?.loaded||n.hp<58){
       const items=loot.near(n,68);
       const item=items.find(o=>o.item?.loaded||o.item?.id==='med'||o.item?.id==='vest'||o.item?.id==='helmet');
       if(item)goal=[item.x,item.y,item.z,item.key]
     }
     if(!batches.has(n.botOwner))batches.set(n.botOwner,[]);
     batches.get(n.botOwner).push([n.slot,n.botEpoch,n.x,n.y,n.z,hand?.loaded?1:0,goal||null])
   }
   for(const [owner,list] of batches)ctx.send(owner,{t:'arena.bots',list,circle:[circle.x,circle.z,circle.r]})
 }
 function decisions(p,m,t){
   if(!p.ws||p.bot||p.hidden||!Array.isArray(m.list)||m.list.length>30||!Number.isSafeInteger(m.n)||m.n<=0)return;
   for(const a of m.list){
     if(!Array.isArray(a)||a.length!==8)continue;
     const [slot,e,x,y,z,angle,target,key]=a,n=bots.get(slot);
     if(!n||n.botOwner!==p||e!==n.botEpoch||m.n<=n.botSeq||!live(n))continue;
     if(![x,y,z,angle].every(Number.isFinite)||Math.abs(angle)>64)continue;
     n.botSeq=m.n;
     const d=Math.hypot(x-n.x,z-n.z);
     n.credit=Math.min(7,n.credit+Math.max(0,t-n.botAt)*.006);n.botAt=t;
     if(d>n.credit+.12||Math.abs(y-n.y)>1.4||y< -5||y>200)continue;
     n.credit=Math.max(0,n.credit-d);
     Object.assign(n,{x,y,z,a:angle});
     if(key!=null&&t>=(n.pickTime||0)){
       n.pickTime=t+850;
       if(loot.handle(n,{t:'arena.loot',op:'take',key,v:loot.version},t)){
         const it=current(n.kit);
         if(it?.id==='med'&&n.hp<92){
           const r=kitAction(n.kit,{action:'use',index:n.kit.selected},t,100-n.hp);
           n.hp=Math.min(100,n.hp+(r?.heal||0))
         }
         const gun=n.kit.slots.findIndex(o=>o?.loaded);
         if(gun>=0)n.kit.selected=gun;sync(n)
       }
     }
     if(!Number.isInteger(target)||target<0||t<(n.tryAt||0))continue;
     const rival=[...ctx.players.values()].find(q=>q.slot===target&&q!==n&&live(q));
     if(!rival||Math.abs(n.y-rival.y)>7)continue;
     const gun=!!current(n.kit)?.loaded,range=dist(n,rival);
     if(range>(gun?64:3.35))continue;
     n.tryAt=t+720+Math.random()*720;
     const hit=Math.random()<(gun?.56-range*.006:.74),miss=hit?0:4;
     attack(n,{seq:(n.firedSeq||0)+1,gun:current(n.kit)?.id||'fist',rival:hit?rival.id:null,
       x:rival.x+miss,y:rival.y+1,z:rival.z+miss},t)
   }
 }
 function release(p){
   for(const n of bots.values())if(n.botOwner===p)n.botOwner=null;
   next=due=0
 }
 return {fill,tick,decisions,bots,release}
}
