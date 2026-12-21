// The room owns filled orbs and consumes them only after a successful spawn.
// Portraits of seated, working or player characters never move their source.
import {space} from './gear.mjs';
import {validCharacter} from './character.mjs';
const roles=new Set(['coder','courier','vendor','walker']);
const folk=new Set(['','aunt','uncle','sis']);
const styles=new Set(['','moth','bamboo','opera','flight','grocery','fan','practice','photo','guide','teaCup']);
const local=new Set(['sun','tent','river','tea','cake','lunch','plant','d5','rain','late','sugar','mat','work',
 'parcel','maps','stroll','cosplay','grocery','fitness','outing','laneCart','angler']);
const fits=(n,hi,lo=0)=>Number.isInteger(n)&&n>=lo&&n<=hi;
const inRange=(p,q,r)=>q&&[q.x,q.y,q.z].every(Number.isFinite)&&Math.hypot(q.x-p.x,q.z-p.z,q.y-p.y)<=r;
const held=o=>o?.group==='person'&&!o.echo;
const pack=p=>p.data?.field?.orbs;
function description(d){
 if(!d||!roles.has(d.id)||typeof d.name!=='string'||!d.name||d.name.length>12||/[\x00-\x1f<>]/.test(d.name)||
    !fits(d.color,0xffffff)||typeof d.key!=='string'||d.key.length>58||!Array.isArray(d.look))return;
 const {name,color,key,look,id}=d,street=d.street===true;
 if(street){
   const match=/^street:(0|2|3):(-?\d{1,9}):([A-Za-z0-9]+):[0-3]$/.exec(key);
   if(!match||!local.has(match[3])||(match[1]==='0')!==(match[3]==='laneCart')||(match[1]==='3')!==(match[3]==='angler')||
      look.length!==8||!fits(look[0],1e7)||!fits(look[1],5)||!fits(look[2],11,-1)||
      !look.slice(3,6).every(c=>c===null||fits(c,0xffffff))||!styles.has(look[6])||!folk.has(look[7]))return
 }else if(!/^crowd:(?:n[a-zA-Z0-9_-]{1,46}|solo[0-9]{1,8}-[0-9]{1,10})$/.test(key)||look.length!==10||
    !look.every((v,i)=>i===8?folk.has(v):fits(v,i===1?8:i<4?7:i===9?1e7:0xffffff)))return;
 return {group:'person',id,name,color,key,street,look:look.slice(),...(d.echo===true?{echo:true}:{})}
}
const freeSlot=bag=>{const i=bag.slots.indexOf(null);return i<0?bag.slots.length:i};
const fish={fish1:['泡泡鳐',0x43d7e7],fish2:['灯笼团子',0xffa64b]};
// Distinguish a protected target from a stale ID without ever treating
// it as an available capture. The client owns the single throttled hint.
const protectedTarget=Symbol('school');
export default function orbs(ctx,random=Math.random){
 const {modules,players,send,broadcast,clock}=ctx;
 const hidden=new Map(),casts=new WeakMap(),pickups=new WeakMap();
 // Rebuild key reservations from saved inventories without exposing account
 // IDs, names or a wardrobe. Replace each mask with a live descriptor on join.
 for(const {owner,group,key} of ctx.orbKeys||[]){
   if(group!=='person'||typeof key!=='string')continue;
   const street=key.startsWith('street:');
   const mask=description({id:'walker',name:'街坊',key,color:0,street,
     look:street?[0,0,-1,null,null,null,'','']:[0,0,0,0,0,0,0,0,'',0]});
   if(!mask)continue;
   if(!hidden.has(key))hidden.set(key,new Map());
   hidden.get(key).set(owner,mask)
 }
 function register(p,o){
   if(!held(o))return;
   let owners=hidden.get(o.key);
   if(!owners){hidden.set(o.key,owners=new Map());broadcast({t:'orbs.hide',item:o},p)}
   owners.set(p.id,o)
 }
 function restore(p,o,dst){
   const owners=hidden.get(o.key);
   if(owners?.delete(p.id)&&!owners.size){
     hidden.delete(o.key);broadcast({t:'orbs.restore',item:o,dst},p)
   }else if(dst&&o.echo)broadcast({t:'orbs.restore',item:o,dst},p)
 }
 function join(p){
   for(const o of pack(p)?.slots||[])register(p,o);
   const list=Array.from(hidden.values(),v=>v.values().next().value);
   for(let i=0;i<list.length;i+=48)send(p,{t:'orbs.world',list:list.slice(i,i+48)})
 }
 function commit(p){
   pack(p).rev++;
   modules.field.orbSync(p)
 }
 function addFish(p,kind){
   const bag=pack(p);
   if(!bag||!Object.hasOwn(fish,kind)||!space(p.data.field))return false;
   const index=freeSlot(bag),[name,color]=fish[kind];
   bag.slots[index]={group:'mob',id:kind,kind,name,color};commit(p);
   send(p,{t:'orbs.result',op:'fish',result:'caught',index,rev:bag.rev});return true
 }
 function person(p,m){
   const item=description(m.person);
   if(!item||!inRange(p,m,34)||hidden.has(item.key))return;
   if(ctx.school?.hit(p,m))return protectedTarget;
   if(m.peer!=null){
     const u=players.get(m.peer);
     if(!u||p===u||u.transit||u.hp<=0||!inRange(p,u,34)||!inRange(u,m,4)||item.street||!item.echo)return;
     if(ctx.school?.inside(u)||ctx.school?.hit(p,u))return protectedTarget;
     item.avatar=u.avatar;item.character=validCharacter(u.look)?u.look.slice():null;
     item.name=u.name.slice(0,12)
   }else if(!item.street){
     const row=modules.zone?.get(item.key.slice(6));
     if(row&&(!inRange(p,{x:row[1],y:row[2],z:row[3]},36)||Math.hypot(m.x-row[1],m.z-row[3])>5))return;
     if(row&&ctx.school?.hit(p,{x:row[1],y:row[2],z:row[3]}))return protectedTarget
   }
   return {item,chance:.81,take:()=>!hidden.has(item.key)}
 }
 function handle(p,m){
   const bag=pack(p),t=clock(),op=m.t.slice(5),seq=m.seq;
   if(bag&&op==='sync'&&t>=(p.nextOrbSync||0)){p.nextOrbSync=t+1500;modules.field.orbSync(p,true);return}
   if(!bag||!Number.isSafeInteger(seq)||seq<=0||!['capture','supply','commuter','release'].includes(op))return;
   const reply=(result,extra)=>send(p,{t:'orbs.result',seq,op,rev:bag.rev,result,...extra});
   if(m.rev!==bag.rev){
     modules.field.orbSync(p,true);
     return reply('stale')
   }
   if(!(p.hp>0)||p.activity||p.disconnected||!!p.transit!==(op==='commuter')||
      op!=='supply'&&p.ride)return reply('busy');
   if(op==='supply'){
     if(!inRange(p,m,4.5)||bag.count>9989||t<(pickups.get(p)||0))return reply('busy');
     if(!bag.count&&!space(p.data.field))return reply('full');
     pickups.set(p,t+1150);bag.count+=10;commit(p);return reply('stock')
   }
   if(t<(casts.get(p)||0))return reply('busy');
   const {index,dst}=m;
   if(op==='release'){
     if(!fits(index,bag.slots.length-1)||!inRange(p,dst,18)||!Number.isFinite(dst.a)||Math.abs(dst.a)>100000||
        Math.abs(dst.y-p.y)>3.5)return reply('blocked');
     const item=bag.slots[index],at={x:dst.x,y:dst.y,z:dst.z,a:dst.a};
     if(!item)return reply('blocked');
     let allyId;
     if(item.group==='vehicle'){
       if(!modules.motor?.orbRelease?.(p,item,at,t))return reply('blocked')
     }else if(item.group==='mob'){
       allyId=modules.field.orbAlly(p,item,at,t);
       if(!Number.isSafeInteger(allyId))return reply('blocked')
     }else if(item.group==='person')restore(p,item,at);
     else return reply('blocked');
     casts.set(p,t+280);
     bag.slots[index]=null;commit(p);
     return reply('out',{index,item:{...item,allyId},dst:at})
   }
   if(op==='capture'&&(ctx.school?.inside(p)||
      m.type==='miss'&&[m.x,m.y,m.z].every(Number.isFinite)&&ctx.school?.hit(p,m)))return reply('school');
   if(!bag.count)return reply('empty');
   // The last empty ball gives up its own slot.
   if(bag.count>1&&!space(p.data.field))return reply('full');
   let target;
   if(op==='commuter'){
     if(p.orbMet)return reply('busy');
     target={chance:.81,take:()=>true,item:{group:'person',id:'coder',name:'程序员',echo:true,
       key:'crowd:nmetro',color:0x28bf98,street:false,look:[4,0,0,5,0xf5b57e,0x36263c,0x18253c,0,'',0]}}
   }else if(m.type==='person')target=person(p,m);
   else if(m.type==='vehicle')target=modules.motor?.orbTarget?.(p,m,t,protectedTarget);
   else if(m.type==='wild'||m.type==='enemy')target=modules.field.orbTarget(p,m,t,protectedTarget);
   else if(m.type!=='miss')return reply('miss');
   if(target===protectedTarget)return reply('school');
   if(!target&&m.type!=='miss')return reply('miss');
   casts.set(p,t+480);
   if(!target||random()>=target.chance){
     target?.fail?.();bag.count--;commit(p);
     return reply(target?'escaped':'ground',{chance:target?.chance})
   }
   if(!target.take())return reply('miss');
   const i=freeSlot(bag);
   bag.count--;bag.slots[i]=target.item;register(p,target.item);
   if(op==='commuter')p.orbMet=true;
   commit(p);reply('caught',{index:i,chance:target.chance})
 }
 return {join,resume:join,handle,addFish}
}
