// The room owns wounds, first aid, protection and evacuation. The rescue
// receipt, wallet change and gear share the same SQLite flush transaction.
import hospitals from './hospitals.mjs';
import {remember,gap,contact} from './lag.mjs';

// Only the shooter gets this receipt. Distinct victims of a single blast
// each get a row. An ordered id lets a client discard repeated receipts.
export function damageReceipt(by,hpLoss,armorLoss=0,helmet=false){
 const impactId=by.impactId=(by.impactId||0)+1;
 return {impactId,hpLoss,armorLoss,helmet:helmet&&armorLoss>0||undefined}
}
export const maxHp=80;
export {vests} from './gear-catalog.mjs';
const pvp={fist:13,pulse:16,rapid:10,fan:34,bolt:46,storm:14,rail:15,arc:24,glaze:36,shell:52,rift:62,orbit:56};
const clamp=(n,max)=>Math.min(max,Math.max(0,n));
const reentry=15000;
const sq=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2;
export function nearestHospital(p){
 return hospitals.reduce((a,b)=>sq(p,b)<sq(p,a)?b:a)
}
export function vitals(ctx,{field,status,street,free,fall}){
 const {send,notice,clock,save}=ctx;
 // Only the two participants get a red name, timed from the last damage
 // decision. Keep the small recovery list out of public frames and SQLite.
 const rivalryMs=30000,fights=new Map();
 let sweepAt=0;
 function tag(a,b,until){
   if(!fights.has(a.id))fights.set(a.id,new Map());
   fights.get(a.id).set(b.id,until)
 }
 function opponents(p){
   const t=clock();
   if(t>=sweepAt){
     sweepAt=t+rivalryMs;
     for(const [id,list] of fights){
       for(const [other,until] of list)if(until<=t)list.delete(other);
       if(!list.size)fights.delete(id)
     }
   }
   return [...(fights.get(p.id)||[])].filter(([,until])=>t<until)
 }
 function prepare(p){
   const f=field(p);
   f.armor=Number.isInteger(f.armor)?clamp(f.armor,75):0;
   f.order??=0;
   p.hp=f.rescue?0:(Number.isInteger(f.hp)&&f.hp>0?clamp(f.hp,maxHp):maxHp);
   p.lastHit=f.lastHit||0;
   p.invuln=f.shieldUntil||0;
 }
 function start(p){
   const f=field(p);
   if(p.hp>0&&!f.arrived){
     f.arrived=true;
     f.shieldUntil=p.invuln=clock()+reentry;
     send(p,{t:'field.safe',until:p.invuln});save(p)
   }
 }
 function shoot(p,t){
   if(p.invuln>t){p.invuln=field(p).shieldUntil=0;send(p,{t:'field.safe',until:0})}
 }
 // The hospital warp is a server decision. A stalled/disconnected spectator
 // never holds up this life, and retrying a saved rescue cannot charge twice.
 function recover(p,f,t){
   const h=hospitals.find(s=>s.id===f.rescue.id)||nearestHospital(p);
   if(!ctx.teleport(p,h.x,h.y,h.z,h.a))return;
   p.lastSafe={x:h.x,y:h.y,z:h.z,a:h.a};
   delete f.rescue;f.hp=p.hp=maxHp;f.shieldUntil=p.invuln=t+reentry;
   p.mobGrace=t+reentry;p.nextSpawn=t+reentry;p.lastHit=f.lastHit=0;
   p.readyAt=0;p.trail=[];p.reading=false;p.stance=0;
   status(p);notice(p,h.name+' · 已恢复体力，保护 15 秒，开枪后结束')
 }
 function evacuate(p,f,t){
   const h=nearestHospital(p),cost=fall.scatter(p,t);
   f.rescue={id:h.id,until:t,cost};
   // Capture the old location before leaving a car or changing warp epochs.
   // One local-only visual per nearby viewer, no shared vehicle or AI traffic.
   const scene={t:'field.evacuate',id:p.id,slot:p.slot,at:t,shift:p.shift,
     x:p.x,y:p.y,z:p.z,a:p.a,avatar:p.avatar};
   for(const q of ctx.players.values()){
     if(q!==p&&free(q)&&sq(p,q)<120**2&&Math.abs(p.y-q.y)<40)send(q,scene)
   }
   ctx.modules.motor?.down?.(p);
   p.trail=[];
   recover(p,f,t)
 }
 function hurt(p,n,source,t,rivalUntil){
   if(!free(p)||t<p.invuln)return;
   const f=field(p),amount=Math.min(p.hp+f.armor,n);
   const absorb=Math.min(f.armor,amount);
   f.armor-=absorb;p.hp-=amount-absorb;f.hp=p.hp;
   const hp=p.hp,hpLoss=amount-absorb;
   f.lastHit=p.lastHit=t;
   send(p,{t:'field.hurt',hp,armor:f.armor,amount,hpLoss,armorLoss:absorb,x:source.x,z:source.z,by:source.slot,rivalUntil});
   if(!hp)evacuate(p,f,t);
   save(p);
   return {amount,hp,hpLoss,armorLoss:absorb}
 }
 function update(p,t){
   if(!p.started||p.disconnected)return;
   const f=field(p);
   if(f.rescue)return recover(p,f,t);
   if(!free(p))return;
   if(p.hp<maxHp/2&&p.lastHit+16000<t&&t>=(p.heal||0)){
     p.hp=f.hp=Math.min(maxHp/2,p.hp+4);p.heal=t+1300;save(p);
     send(p,{t:'field.heal',hp:p.hp})
   }
   remember(p,t)
 }
 function protectedNow(p,t){
   return ctx.ward?.inside(p)||p.invuln>t||(p.reading&&t-(p.firedAt||0)>10000&&t-p.lastHit>10000)||ctx.school?.inside(p)
 }
 function rivals(p,m,k,radius,t,only){
   const {x,y,z}=m;
   // A hit packet only proposes a contact. Range, facing, elapsed time,
   // weapon, target life, street occlusion, cover and damage come from here.
   const dx=x-p.x,dz=z-p.z,r=Math.hypot(dx,dz);
   if(r>223||Math.abs(y-p.y)>222||Math.hypot(r,y-p.y)>227)return [];
   if(!p.ride&&r>3.8&&dx*Math.sin(p.a)-dz*Math.cos(p.a)<r*.62)return [];
   const ray={x:p.x,y:p.y+1.42,z:p.z};
   const hits=[];
   for(const other of only?[only]:ctx.players.values()){
     if(p===other||!free(other)||sq(p,other)>253**2)continue;
     const direct=m.rival===other.id&&contact(other,m,t);
     const spread=radius?gap(other,m,!!other.ride):Infinity;
     if(!direct&&spread>=radius)continue;
     const v=direct||other,pt={x:v.x,y:v.y+1.12,z:v.z};
     if(k==='fist'){
       const x=v.x-p.x,z=v.z-p.z,d=Math.hypot(x,z);
       if(other.ride||d>3.25||Math.abs(v.y-p.y)>1.86||d>.84&&x*Math.sin(p.a)-z*Math.cos(p.a)<d*.27)continue
     }
     if(!street.visible(ray,pt)||ctx.ward?.hit(ray,pt)||ctx.school?.hit(ray,pt)||
        radius&&(ctx.ward?.hit(m,pt)||ctx.school?.hit(m,pt))||
        v!==other&&(ctx.school?.hit(ray,other)||radius&&ctx.school?.hit(m,other)))continue;
     const cover=ctx.modules.motor?.cover?.(p,other)??1;
     if(!cover||protectedNow(other,t)){
       if(direct&&t>(p.nextTip||0)){p.nextTip=t+2200;notice(p,'对方当前受保护')}
       continue
     }
     const f=direct?1:.77*(1-spread/radius);
     hits.push({other,n:Math.max(1,Math.round(pvp[k]*cover*f))})
   }
   return hits
 }
 // The recipient checked contact on its own client. This transaction
 // owns armour, protection, the approved weapon table and hospital state.
 function accept(p,other,k,f,t,origin=p,impact=null){
   if(!free(p)||!free(other)||!Object.hasOwn(pvp,k)||ctx.school?.hit(p,other)||ctx.school?.inside(other)||
     p.ride&&ctx.school?.inside(p)||
     (p.x!==origin.x||p.z!==origin.z)&&ctx.school?.hit(origin,other)||
     impact&&(ctx.school?.hit(origin,impact)||ctx.school?.hit(impact,other)))return;
   const cover=ctx.modules.motor?.cover?.(p,other)??1;
   if(!cover||protectedNow(other,t)){
     if(t>(p.nextTip||0)){p.nextTip=t+2200;notice(p,'对方当前受保护')}
     return
   }
   resolve(p,[{other,n:Math.max(1,Math.round(pvp[k]*cover*f))}],t)
 }
 function resolve(p,hits,t){
   const rivalUntil=t+rivalryMs;
   for(const {other,n} of hits){
     const hit=hurt(other,n,p,t,rivalUntil);
     if(!hit)continue;
     tag(p,other,rivalUntil);tag(other,p,rivalUntil);
     send(p,{t:'field.hit',id:other.id,hp:hit.hp,amount:hit.amount,down:!hit.hp,rivalUntil,
       ...damageReceipt(p,hit.hpLoss,hit.armorLoss)})
   }
 }
 return {prepare,start,shoot,hurt,update,rivals,resolve,accept,protectedNow,opponents}
}
