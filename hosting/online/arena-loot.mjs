// No paid inventory crosses this boundary. A drop is a single server-owned
// claim, including discarded partially loaded guns and worn armour.
import {gearCatalog,makeItem,addItem,consume,current,takeItem} from './arena-kit.mjs';
import {parkDrops,parkProps,parkWater} from './arena-spots.mjs';

const water=new Map(parkWater.map(([z,...bands])=>[z,bands]));
function lake(x,z){
 const row=water.get(Math.floor(z/8)),u=Math.floor(x/8);
 if(row)for(let i=0;i<row.length;i+=2)if(u>=row[i]&&u<=row[i+1])return true;
 return false
}
const landings=parkDrops.findIndex(p=>!p[3]);
const surface=['pulse','pulse','rapid','fan','plank','branch','katana','light','heavy','shells','med','med','bait','bag','bag','vest','helmet'];
const lobby=['rapid','fan','bolt','rail','arc','light','heavy','heavy','shells','cell','rocket','med','bag','bag','vest','helmet','laptop','chair'];
const upper=['bolt','rail','arc','shell','rift','cell','rocket','med','bag','vest','helmet'];
const stacks={light:24,heavy:30,shells:12,cell:16,rocket:4,bait:2};
const reach=o=>o.object?3.6:2.7;
const fixed=n=>Math.round(n*100)/100;
const serialize=o=>[o.key,o.x,o.y,o.z,o.item.id,o.item.tier,o.item.qty,o.item.loaded??-1,o.item.hp??-1];
const position=o=>[o.x,o.y,o.z].every(Number.isFinite);
const within=(p,o)=>Math.abs(p.y-o.y)<=(o.object?1.65:1.55)&&
  (p.x-o.x)**2+(p.z-o.z)**2<=reach(o)**2;

export default function loot(ctx,{update,live}){
 const ground=new Map(),casts=new Map(),taken=[],limits=new WeakMap(),reports=new WeakMap();
 let version=0,seq=0,active=false,roll=0,dropStart=0;
 const random=()=>((roll=(Math.imul(roll,1664525)+1013904223)>>>0)/4294967296);
 const packet=(op,data={})=>({t:'arena.loot',op,v:version,...data});
 const tell=(p,op,data)=>{if(!p.bot)ctx.send(p,packet(op,data))};
 const warn=(p,msg)=>{if(!p.bot)ctx.notice(p,msg);return false};
 function clear(){
   casts.clear();ground.clear();taken.length=0;
   active=false;seq=0
 }
 function put(x,y,z,item,key=++seq){
   const o={x,y,z,item,key,object:key<0};ground.set(key,o);return o
 }
 function start(seed){
   clear();active=true;version++;
   roll=2166136261;
   for(const c of String(seed))roll=Math.imul(roll^c.charCodeAt(0),16777619)>>>0;
   for(const [i,[x,y,z,id]] of parkProps.entries())put(x,y,z,makeItem(id),-i-1);
   for(const [i,[x,y,z,l]] of parkDrops.entries()){
     // One guaranteed supply at each designated landing cluster. Spawn
     // density and the probability of upgraded gear both rise indoors.
     const guarantee=i>=landings&&i<landings+45&&(i-landings)%3===0;
     if(!guarantee&&random()>(l===2?.92:l?.79:.48))continue;
     const list=l===2?upper:l?lobby:surface;
     const id=list[Math.floor(random()*list.length)],def=gearCatalog[id];
     const tier=def.kind==='gear'?(l===2?3+Number(random()<.55):l?2+Math.floor(random()*3):1+Number(random()<.23)):def.tier;
     put(x,y,z,makeItem(id,tier,stacks[id]||1))
   }
   dropStart=seq
 }
 function sync(p){
   if(!active||p.bot)return;
   const items=Array.from(ground.values()).filter(o=>!o.object);
   tell(p,'reset',{props:parkProps,gone:taken.slice()});
   // Keep even a full reconnect well below the per-frame payload limit.
   for(let i=0;i<items.length;i+=96)tell(p,'supply',{rows:items.slice(i,i+96).map(serialize)});
   const cast=casts.get(p);if(cast)tell(p,'cast',cast)
 }
 function erase(o){
   ground.delete(o.key);
   if(o.object)taken.push(o.key);
   ctx.broadcast(packet('erase',{key:o.key}))
 }
 function drop(pos,item){
   if(!active||!item||!Object.hasOwn(gearCatalog,item.id)||!pos||!position(pos))return false;
   // Bound abandoned drops without ever recycling an old claim identifier.
   if(ground.size>=1536)for(const o of ground.values()){
     if(o.key>dropStart){erase(o);break}
   }
   const o=put(fixed(pos.x),fixed(pos.y),fixed(pos.z),{...item});
   ctx.broadcast(packet('supply',{rows:[serialize(o)]}));
   return true
 }
 function near(pos,r=3){
   if(!active||!pos||!position(pos)||!(r>0))return [];
   const found=[];
   for(const o of ground.values()){
     const dx=o.x-pos.x,dz=o.z-pos.z;
     if(Math.abs(dx)>r||Math.abs(dz)>r||Math.abs(o.y-pos.y)>(o.object?1.65:1.55))continue;
     const d2=dx*dx+dz*dz;
     if(d2<=r*r)found.push({...o,d:Math.sqrt(d2)})
   }
   return found.sort((a,b)=>a.d-b.d||a.key-b.key).slice(0,12)
 }
 function take(p,m,t){
   if(!Number.isSafeInteger(m.key))return false;
   const o=ground.get(m.key);
   if(!o){
     tell(p,'erase',{key:m.key});return warn(p,'已被其他人拾取')
   }
   if(!within(p,o))return warn(p,'靠近物品后再试');
   const before=p.kit.selected,old=current(p.kit);
   if(!takeItem(p.kit,o.item,t))return warn(p,'背包已满，先丢弃物品或换个更大的背包');
   const now=current(p.kit),changed=now?.loaded!=null&&(before!==p.kit.selected||old?.id!==now.id);
   erase(o);update(p);tell(p,'got',{id:o.item.id,qty:o.item.qty,...(changed?{equipped:now.id}:{})});return true
 }
 // Floors and roofs can disappear. Only accept gravity updates from the
 // current cell owner, for the exact claim and height it observed. A crossing
 // handoff, replay or pickup can never re-create a discarded item.
 function settle(p,m,t){
   if(p.bot||!Array.isArray(m.rows)||!m.rows.length||m.rows.length>16||t<(reports.get(p)||0))return false;
   reports.set(p,t+180);
   const rows=[];
   for(const row of m.rows){
     if(!Array.isArray(row)||row.length!==4)continue;
     const [key,epoch,old,y]=row,o=ground.get(key);
     if(!o||o.object||o.y!==old||!Number.isFinite(y)||y< -12||y>old-.16||
        (o.x-p.x)**2+(o.z-p.z)**2>128**2)continue;
     const cell=ctx.modules?.zone?.authority(o.x,o.z);
     if(!cell||cell.owner!==p||cell.epoch!==epoch)continue;
     o.y=fixed(y);rows.push([key,o.y])
   }
   if(!rows.length)return false;
   ctx.broadcast(packet('settle',{rows}));return true
 }
 const escaped=(p,c)=>Math.abs(p.y-c.py)>1.1||(p.x-c.px)**2+(p.z-c.pz)**2>2.25;
 function stop(p,msg){
   casts.delete(p);tell(p,'end');if(msg)warn(p,msg)
 }
 function cast(p,m,t){
   if(casts.has(p)||!position(m))return false;
   const d=Math.hypot(p.x-m.x,p.z-m.z);
   if(d<2.1||d>25||!lake(m.x,m.z)||m.y< -4||m.y>.4||p.y-m.y<-.4||p.y-m.y>11.7)
     return warn(p,'请面向岸边的开阔水面');
   const bait=m.bait===true;
   if(bait&&!consume(p.kit,'bait',1))return warn(p,'没有鱼饵，按 E 也能钓鱼');
   if(bait)update(p);
   const bite=t+(bait?1650:2550)+Math.round(random()*1800);
   const c={x:m.x,y:m.y,z:m.z,px:p.x,py:p.y,pz:p.z,bait,at:t,bite,until:bite+2600};
   casts.set(p,c);tell(p,'cast',c);return true
 }
 function reel(p,t){
   const c=casts.get(p);if(!c)return false;
   if(escaped(p,c)||t>c.until){stop(p,'鱼已经溜走了');return false}
   if(t<c.bite)return warn(p,'还没咬钩，等浮漂下沉再收线');
   stop(p);
   const chance=random(),fish=chance<(c.bait?.94:.58);
   const item=fish?makeItem('fish',1,c.bait&&chance<.48?2:1):makeItem('bait',1,2);
   if(addItem(p.kit,item)){
     update(p);tell(p,'got',{id:item.id,qty:item.qty,caught:true})
   }else{
     drop(p,item);warn(p,'背包已满，渔获已放在脚边')
   }
   return true
 }
 function handle(p,m,t=ctx.clock()){
   if(!active||m?.t!=='arena.loot'||m.v!==version||!p?.kit||!live(p))return false;
   if(m.op==='settle')return settle(p,m,t);
   const last=limits.get(p);
   if(last&&last.v===version&&t<last.next)return false;
   limits.set(p,{v:version,next:t+95});
   if(m.op==='cast')return cast(p,m,t);
   if(m.op==='reel')return reel(p,t);
   if(m.op==='cancel'&&casts.has(p)){stop(p);return true}
   return m.op==='take'&&!casts.has(p)&&take(p,m,t)
 }
 function tick(dt,t=ctx.clock()){
   for(const [p,c] of casts){
     if(!live(p)||escaped(p,c))stop(p,'已收起钓竿');
     else if(c.until<t)stop(p,'慢了一步，鱼溜走了')
   }
 }
 return {start,clear,sync,drop,near,handle,tick,get version(){return version}}
}
