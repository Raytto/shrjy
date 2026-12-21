// Only valuables enter SQLite. Car/body animation never has authority over
// a claim. A room flush commits both the site and the changed wallets/bags.
import {noSpace,loadKit,loseGear,receiveGear,space} from './gear.mjs';
import {randomUUID} from 'node:crypto';
const ttl=15*60*1000;
export function streetDrops(ctx,{field,status,guns,roll=Math.random}){
 const sites=new Map(),items=new Map();
 const clock=ctx.clock;
 function add(q){
   sites.set(q.id,q);
   for(const o of q.items)items.set(o.id,{q,o})
 }
 for(const q of ctx.loadWorld?.('street_drops')||[])if(q.until>clock())add(q);
 const dirty=()=>ctx.stageDrops?.([...sites.values()]);
 function expire(t){
   let changed=false;
   for(const [id,q] of sites)if(q.until<=t){
     for(const o of q.items)items.delete(o.id);
     sites.delete(id);changed=true
   }
   if(changed)dirty()
 }
 function scatter(p,t){
   const f=field(p),cost=Math.floor(p.cash/4);
   const {x,y,z}=p,id=randomUUID();
   const q={id,x,y,z,until:t+ttl,ready:t+1100,items:[],revision:0};
   function put(kind,key,qty){
     // Golden-angle offsets in metres. All clients receive the same pose.
     const i=q.items.length,a=p.a+i*2.39996323,d=1.13+.34*Math.sqrt(i);
     q.items.push({id:id+'.'+i,kind,key,qty,x:x+Math.sin(a)*d,y,z:z-Math.cos(a)*d,phase:i+1})
   }
   if(cost&&ctx.pay(p,cost,'倒下掉落现金'))put('cash','cash',cost);
   // Presence of a key is the gun licence, even at zero rounds.
   for(const [k,n] of Object.entries(f.ammo)){
     if(Object.hasOwn(guns,k)&&n>0&&roll()<1/3){put('ammo',k,n);f.ammo[k]=0}
   }
   for(const [k,n] of Object.entries(f.reserve||{})){
     if(n>0&&roll()<1/3){put('ammo',k,n);delete f.reserve[k]}
   }
   // A purchased vest absorbs hits before health. Its intact plates are
   // salvageable only once. A salvaged plate cannot generate more plates.
   if(f.plate){
     if(roll()<1/3)put('plate','vest',f.plate);
     else f.armor=f.plate;
     delete f.plate
   }
   loseGear(f,put,roll);
   f.lastFall={id,x,y,z,until:q.until};
   add(q);dirty();return cost
 }
 // Separate voluntary drops from death markers. The owner must first
 // leave pickup range, so dropping from a standing position is useful.
 function place(o,kind,key,qty,t,owner,rounds=0){
   const id=randomUUID(),{x,y,z}=o;
   const item={id:id+'.0',kind,key,qty,x,y,z,phase:1,rounds};
   const q={id,x,y,z,items:[item],owner,loose:true,until:t+180000,ready:t+520,revision:0};
   add(q);dirty()
 }
 function discard(p,kind,key,qty,t,rounds){
   if(t<(p.nextDiscard||0))return ctx.notice(p,'丢弃太快了，请稍等');
   if(sites.size>=750)return ctx.notice(p,'街区物品过多，请稍后再试');
   p.nextDiscard=t+360;
   const a=(p.a||0)+Math.random()*1.32-.66;
   place({x:p.x+Math.sin(a)*1.3,y:p.y,z:p.z-Math.cos(a)*1.3},kind,key,qty,t,p.id,rounds);
   return true
 }
 function reward(pos,key,t){
   if(sites.size<750)place({x:pos.x+1.16,z:pos.z-.57,y:pos.y},'gear',key,1,t)
 }
 function take(p,id,t){
   const ref=items.get(id);
   if(!ref)return;
   const {q,o}=ref,f=field(p);
   if(q.owner===p.id||t<q.ready||t>=q.until||Math.hypot(o.x-p.x,o.z-p.z)>3.5||Math.abs(p.y-o.y)>2.7)return;
   let qty=o.qty,stored=false;
   if(o.kind==='gear'){
     qty=1;
     if(!receiveGear(f,o.key))return noSpace(ctx,p,t);
   }else if(o.kind==='gun'&&Object.hasOwn(guns,o.key)){
     loadKit(f);
     if(Object.hasOwn(f.ammo,o.key))return;
     if(!f.reserve?.[o.key]&&!space(f))return noSpace(ctx,p,t);
     if((f.reserve?.[o.key]||0)+(o.rounds||0)>999)return ctx.notice(p,'备用弹药已满，先整理一下');
     unlock(f,o.key,o.rounds||0);
   }else if(o.kind==='cash'){
     qty=Math.min(qty,2e9-p.cash);
     if(!qty||!ctx.earn(p,qty,'拾取掉落现金'))return
   }else if(o.kind==='plate'){
     qty=Math.min(qty,75-f.armor);
     if(!qty)return;
     f.armor+=qty
   }else if(o.kind==='ammo'&&Object.hasOwn(guns,o.key)){
     stored=!Object.hasOwn(f.ammo,o.key);
     if(stored&&!f.reserve?.[o.key]&&!space(f))return noSpace(ctx,p,t);
     const bag=stored?(f.reserve??={}):f.ammo;
     qty=Math.min(qty,999-(bag[o.key]||0));
     if(!qty)return;
     bag[o.key]=(bag[o.key]||0)+qty
   }else return;
   o.qty-=qty;
   if(!o.qty){items.delete(id);q.items.splice(q.items.indexOf(o),1)}
   q.revision++;if(q.loose&&!q.items.length)sites.delete(q.id);dirty();
   ctx.send(p,{t:'field.taken',id,key:o.key,kind:o.kind,qty,stored});
   status(p)
 }
 // Reuse the street encounter interest radius. Reliable changes replace
 // the small local list, with no periodic retransmit of stationary loot.
 function sync(p,reset=false){
   const near=[];
   for(const q of sites.values()){
     const d=Math.hypot(q.x-p.x,q.z-p.z);
     if(q.owner===p.id&&d>4){delete q.owner;q.revision++;dirty()}
     if(d<145)near.push(q)
   }
   const key=near.map(q=>q.id+':'+q.revision).join('|');
   if(reset||key!==(p.fallView||'')){
     p.fallView=key;
     ctx.send(p,{t:'field.sites',sites:near})
   }
 }
 function unlock(f,k,n){
   if(!Object.hasOwn(f.ammo,k))loadKit(f).rev++;
   const saved=f.reserve?.[k]||0;
   if(saved)delete f.reserve[k];
   f.ammo[k]=Math.min(999,(f.ammo[k]||0)+saved+n)
 }
 return {scatter,take,expire,sync,unlock,discard,reward}
}
