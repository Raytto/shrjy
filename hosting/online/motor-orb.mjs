// Road vehicles share their authoritative seats, ownership, lease and
// garage with motor.mjs. A throw supplies identity only. Never mint a
// garage car, tyre kit, fuel reading or position from the thrower's copy.
import {byStyle} from './motor-market.mjs';
import {restoreParts} from './motor-tuning.mjs';

// Width, length and height at ride height. Kept in sync with the playable
// fleet by motor-orb.test.mjs. Aircraft require an existing private garage.
export const orbBodies=new Map([
 [0,'旅行轿车',1.846,4.624,1.513],[1,'海湾出租车',1.848,4.699,1.728],
 [2,'赤焰跑车',1.92,4.565,1.331],[3,'港口皮卡',1.91,5.08,1.785],
 [4,'山雀越野',1.989,4.91,2.059],[5,'楔光 GT',1.994,4.679,1.247],
 [6,'澜影 V',2.002,4.787,1.295],[7,'云岭 SUV',1.993,5.032,1.754],
 [8,'天府公交',2.61,8.12,3.28],[9,'岩爪挖掘机',2.71,5.91,3.93],
 [10,'护川救援车',2.79,6.14,2.68],[11,'雷阵履带战车',3.08,5.67,2.57],
 [12,'锦川警车',1.938,4.971,1.712],
 [13,'青禾救护车',2.32,5.91,2.831],[14,'赤岸消防车',2.72,7.172,3.796],
 [15,'锦江共享单车',.674,1.702,1.446],[16,'桔风电动踏板车',.818,1.953,1.478],
 [18,'阿帕奇直升机',2.76,7.56,2.52],[19,'隼翼战斗机',6.68,7.94,1.97],
 [20,'赤影 · 赛摩',.872,2.154,1.343],[21,'铁隼 · 美式巡航',.989,2.541,1.369],
 [22,'凌风 F1',2,5.52,1.01],[23,'小旋风 · 卡丁车',1.39,1.99,1.04],
 [24,'云庭 S',1.95,5.32,1.509],[25,'星幕 · 长轴',2.04,5.78,1.661],
 [26,'山海 U8',2.12,5.34,1.951],[27,'流光 3',1.87,4.72,1.444],
 [28,'海湾 SU',1.974,4.988,1.448],[29,'绯羽 8',1.98,4.611,1.21],
 [30,'星河 ME',1.97,5.34,1.853],[32,'电光 E · 卡丁车',1.37,1.947,.989],
 [33,'赤星 100 · 卡丁车',1.343,1.92,.986],[35,'蓉光 · 面包车',1.66,4.39,1.75],
 [36,'赶场 · 货运电三轮',1.34,3.04,1.77],[37,'蓉巷 · 客运电三轮',1.32,2.782,1.817],
 [38,'闪电 · 碰碰车',1.68,1.96,1.18]
].map(([style,name,w,d,h])=>[style,{name,w,d,h}]));
const streetKey=id=>typeof id==='string'&&/^c[\w.-]{1,39}$/.test(id);
const bike=id=>id===15||id===16||id===20||id===21;
const light=id=>bike(id)||[23,32,33,36,37,38].includes(id);
const sport=id=>[2,5,6,22,29].includes(id);
const percent=n=>Math.round(Math.max(0,Math.min(100,n))*100)/100;
const inReach=(p,c)=>Math.hypot(c.x-p.x,c.y-p.y,c.z-p.z)<=36;
const awake=p=>p.hp>0&&!p.ride&&!p.hidden&&!p.transit&&p.started!==false;
const slots=p=>Array.isArray(p.data?.field?.orbs?.slots)?p.data.field.orbs.slots:[];
const sceneBody=style=>orbBodies.get(style)||{w:3,d:7,h:3};
// Reserve rotor and wing clearance like rideFoot() at the landing spot.
const apron=new Map([[18,{w:4.31,d:9.34,h:3.14,lift:.64}],[19,{w:8.11,d:8.42,h:2.37,lift:.38}]]);

// Only pass stored server records here. Unknown mod IDs and paint are
// never copied through to a running vehicle.
export function orbItem(raw){
 if(!raw||raw.group!=='vehicle'||!orbBodies.has(raw.style))return null;
 const {style}=raw,spec=byStyle.get(style),owned=raw.owned===true;
 if(!spec||(spec.flight||style===11)&&!owned||!Number.isFinite(raw.hp)||!Number.isFinite(raw.fuel)||percent(raw.hp)<=0)return null;
 const color=Number.isInteger(raw.color)&&raw.color>=0&&raw.color<=0xffffff?raw.color:spec.color;
 const kit=owned&&raw.revision?restoreParts(spec,raw):{color};
 if(owned&&!spec.price&&!kit.revision)return null;
 return {id:bike(style)?'bike':'car',group:'vehicle',name:orbBodies.get(style).name,style,
   hp:percent(raw.hp),fuel:spec.range?percent(raw.fuel):100,...kit,owned,
   ...(!spec.flight&&streetKey(raw.street)?{street:raw.street}:{})}
}
function roadRow(row){
 return {id:row[0],x:row[1],y:row[2],z:row[3],a:row[4],style:row[5],color:row[6],hp:row[7],fuel:row[8]}
}
// Horizontal separating axes plus a separate elevation check. Keeping the
// deck layer prevents a lower road from blocking a bridge and vice versa.
function overlap(at,b,c,person=false){
 const other=person?{w:.72,d:.72,h:1.8}:sceneBody(c.style);
 if(c.y>=at.y+b.h+.13||at.y>=c.y+other.h+.13)return false;
 const x=c.x-at.x,z=c.z-at.z,a=at.a,r=c.a||0;
 const co=Math.abs(Math.cos(a-r)),si=Math.abs(Math.sin(a-r));
 const gap=(u,p,q)=>Math.abs(x*Math.cos(u)+z*Math.sin(u))>(p.w+q.w*co+q.d*si)*.5+.16||
   Math.abs(z*Math.cos(u)-x*Math.sin(u))>(p.d+q.d*co+q.w*si)*.5+.16;
 return !gap(a,b,other)&&!gap(r,other,b)
}

export function motorOrb(ctx,{cars,ownerCar,garage,stats,empty,aiding,add,remove,publish,garageUpdate,limit,valid}){
 const {send,players}=ctx,held=new Set(),released=new WeakSet();
 // A cached street kit may follow its physical car within this session.
 // Only the pre-installation paint reaches the persistent inventory.
 const temporary=new WeakMap();
 const stored=(p,style)=>slots(p).some(o=>o?.group==='vehicle'&&o.owned===true&&o.style===style);
 const owned=p=>slots(p).filter(o=>o?.group==='vehicle'&&o.owned===true).map(o=>o.style);
 const hold=id=>{
   if(!streetKey(id)||held.has(id))return;
   held.add(id);
   const zone=ctx.modules?.zone;
   if(zone?.get?.(id))zone.take(id,Infinity);
   zone?.suppress?.(id,Infinity);
   for(const q of players.values())send(q,{t:'motor.held',id,orb:true})
 };
 // The room normally creates Zone before Motor. Also support a room
 // fixture that assigns its modules only after their constructors finish.
 for(const o of ctx.orbKeys||[])if(o.group==='vehicle')hold(o.key);
 let initialized=!!ctx.modules?.zone;
 function rejoin(p){
   if(!initialized&&ctx.modules?.zone){
     initialized=true;
     for(const id of held)ctx.modules.zone.suppress?.(id,Infinity)
   }
   for(const item of slots(p)){
     const v=orbItem(item);
     if(!v||v.owned&&!garage(p)[v.style])continue;
     if(v.street&&!cars.has(v.street))hold(v.street)
   }
 }
 function find(p,m){
   if(!awake(p)||!m||!orbBodies.has(m.style)||m.motor!=null&&m.street!=null)return null;
   if(m.motor!=null){
     const c=cars.get(m.motor);
     if(!c||c.style!==m.style||!inReach(p,c)||!empty(c)||c.cab||c.valet||aiding(c)||
       c.weekend||c.hp<=0||c.coast||Math.abs(c.speed)>1.6)return null;
     if(c.owner!=null&&(c.owner!==p.id||!garage(p)[c.style]||stored(p,c.style)))return null;
     if(byStyle.get(c.style).flight&&(!c.owner||Math.abs(c.y-p.y)>3.4))return null;
     if(c.owner&&c.style===16&&ctx.modules?.field?.isTakeout?.(p))return null;
     return {c,owned:c.owner!=null,street:streetKey(c.id)?c.id:null}
   }
   if(m.style===11||!streetKey(m.street)||held.has(m.street)||cars.has(m.street))return null;
   const row=ctx.modules?.zone?.get?.(m.street);
   if(!row||row[0]!==m.street||row[5]!==m.style||!(row[7]>0))return null;
   const c=roadRow(row);
   return inReach(p,c)?{c,owned:false,street:m.street,zone:true,row}:null
 }
 function orbTarget(p,m,t,protectedTarget=null){
   const target=find(p,m);if(!target)return null;
   const {c,street,owned:mine}=target;
   if(ctx.school?.inside(p)||ctx.school?.hit(p,c))return protectedTarget;
   const item=orbItem({group:'vehicle',style:c.style,...stats(c),owned:mine,street,
     ...(c.sessionKit?{color:c.sessionKit.baseColor}:{})});
   if(!item)return null;
   let taken=false;
   return {item,chance:mine?1:light(c.style)?.83:sport(c.style)?.65:.77,
     take(){
       const now=find(p,m);
       if(taken||!now||ctx.school?.inside(p)||ctx.school?.hit(p,now.c)||
          now.owned!==mine||now.street!==street||now.zone!==target.zone||
          (now.zone?now.row!==target.row:now.c!==c))return false;
       taken=true;
       // The caller commits the slot and the garage in the same save.
       if(mine)garage(p)[c.style]=stats(c);
       if(c.sessionKit)temporary.set(item,{sessionKit:c.sessionKit,color:c.color,mods:c.mods,revision:c.revision});
       if(!target.zone)remove(c,false,true);
       if(street)hold(street);
       if(mine){
         garageUpdate(p);
         send(p,{t:'motor.orb',style:c.style,stored:true})
       }
       return true
     }}
 }
 function orbRelease(p,raw,dst,t=ctx.clock?.()??Date.now()){
   if(!awake(p)||!slots(p).includes(raw)||released.has(raw))return false;
   const item=orbItem(raw);if(!item||!dst)return false;
   const body=apron.get(item.style)||orbBodies.get(item.style),{x,y,z,a}=dst;
   if(!valid(x,y,z)||!Number.isFinite(a)||Math.abs(a)>100000||Math.abs(y-p.y)>3.4||
      Math.hypot(x-p.x,z-p.z)>Math.max(5,body.d*.65+2.5)+4)return false;
   if(item.street&&cars.has(item.street))return false;
   const active=item.owned&&ownerCar(p);
   if(item.owned&&(!garage(p)[item.style]||active&&(active.style===item.style||
      !empty(active)||active.valet||aiding(active))))return false;
   if(cars.size>=limit&&!active)return false;
   for(const c of cars.values())if(overlap(dst,body,c))return false;
   for(const q of players.values())if(q.hp>0&&!q.hidden&&!q.transit&&overlap(dst,body,q,true))return false;
   let obstructed=false;
   ctx.modules?.zone?.nearbyCars?.(x,z,11,row=>{
     if(!obstructed&&row[7]>0&&overlap(dst,body,roadRow(row)))obstructed=true
   });
   if(obstructed)return false;
   const record=item.owned?garage(p)[item.style]:item;
   if(!(record.hp>0))return false;
   released.add(raw);
   if(active)remove(active);
   if(item.street)held.delete(item.street);
   const c=add(item.style,{x,y:y+(body.lift||0),z,a},{...stats(record),...(item.street?{id:item.street}:{}),
      ...(item.owned?{owner:p.id,protectedUntil:t+20000}:{})});
   const kit=temporary.get(raw);
   if(!item.owned&&kit?.sessionKit.session.live)Object.assign(c,kit);
   temporary.delete(raw);
   if(item.owned)send(p,{t:'motor.orb',style:item.style,stored:false});
   publish(c);return true
 }
 return {orbTarget,orbRelease,stored,owned,held,rejoin}
}
