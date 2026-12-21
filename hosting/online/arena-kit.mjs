// Match-local items. No account purchases or cash writes, and only the room
// creates an item. Incoming commands refer to a slot, never to an item payload.
const melee=(name,tier)=>({name,tier,kind:'melee'});
const gun=(name,tier,ammo,mag,reload)=>({name,tier,kind:'gun',ammo,mag,reload});
const ammo=(name,tier,stack)=>({name,tier,kind:'ammo',stack});
const gear=(name,durability)=>({name,tier:1,kind:'gear',durability});
export const gearCatalog={
 katana:melee('武士刀',1),plank:melee('破木板',1),branch:melee('木棍',1),bench:melee('长板凳',1),
 trunk:melee('粗树干',1),chair:melee('椅子',1),laptop:melee('笔记本电脑',1),
 pingpong:melee('乒乓球桌',2),arcade:melee('街机',3),mahjong:melee('麻将桌',2),treadmill:melee('跑步机',3),
 pulse:gun('手枪',1,'light',12,1100),rapid:gun('AK 步枪',2,'heavy',30,1900),
 fan:gun('霰弹枪',2,'shells',6,2000),bolt:gun('狙击步枪',3,'heavy',5,2150),
 rail:gun('激光枪',3,'cell',20,1350),arc:gun('电弧枪',3,'cell',12,1500),
 shell:gun('榴弹炮',4,'rocket',3,2350),rift:gun('黑洞枪',4,'cell',4,2500),
 light:ammo('9 毫米子弹',1,120),heavy:ammo('7.62 毫米子弹',2,90),shells:ammo('霰弹',2,36),
 cell:ammo('能量电池',3,80),rocket:ammo('榴弹',4,12),
 med:{name:'急救包',tier:2,kind:'use',heal:40,stack:5},
 fish:{name:'鲜鱼',tier:1,kind:'use',heal:18,stack:6},
 bait:{name:'鱼饵',tier:1,kind:'use',stack:12},
 helmet:gear('头盔',[25,40,60,85]),vest:gear('防弹衣',[35,55,80,110]),bag:gear('背包')
};
const quick=9,valid=id=>typeof id==='string'&&Object.hasOwn(gearCatalog,id);
const slotOK=(k,i)=>Number.isInteger(i)&&i>=0&&i<k.slots.length;
const equipOK=id=>typeof id==='string'&&valid(id)&&gearCatalog[id].kind==='gear';
const wield=i=>!!i&&['melee','gun'].includes(gearCatalog[i.id].kind);
const error=error=>({error});
export function makeItem(id,tier,qty=1){
 if(!valid(id))return null;
 const info=gearCatalog[id];
 tier=Number.isInteger(tier)&&tier>=1&&tier<=4?tier:info.tier;
 const item={id,tier,qty:info.stack&&Number.isSafeInteger(qty)&&qty>0?qty:1};
 if(info.mag)item.loaded=info.mag;
 if(info.durability)item.hp=info.durability[tier-1];
 return item
}
export function createKit(starter='katana'){
 const slots=Array(quick).fill(null);
 slots[0]=makeItem(['katana','plank','branch','trunk','chair','laptop'].includes(starter)?starter:'katana');
 return {slots,selected:0,gear:{helmet:null,vest:null,bag:null},reload:null}
}
export const current=k=>k.slots[k.selected]||null;
function choose(k,i){
 if(k.selected!==i)k.reload=null;
 k.selected=i
}
function fallback(k,promote=true){
 // Prefer equipment already on a hotkey. If only a stowed weapon remains,
 // move it to the newly vacated key so the selection is still visible.
 const available=promote?k.slots:k.slots.slice(0,quick);
 let i=available.findIndex(wield);
 if(i<0)i=available.findIndex(item=>item&&gearCatalog[item.id].heal);
 if(i>=quick){
   const to=k.slots.indexOf(null);
   if(to<0||to>=quick)i=-1;
   else{k.slots[to]=k.slots[i];k.slots[i]=null;i=to}
 }
 choose(k,i)
}
function stash(k,item){
 const cells=k.slots,info=gearCatalog[item.id];
 let n=item.qty;
 if(info.stack)for(const x of cells){
   if(x?.id!==item.id||x.tier!==item.tier)continue;
   const q=Math.min(info.stack-x.qty,n);
   x.qty+=q;n-=q;
   if(!n)return true
 }
 while(n>0){
   const i=cells.indexOf(null);
   if(i<0)return false;
   const qty=Math.min(info.stack||1,n);cells[i]={...item,qty};n-=qty;
   if(i<quick&&wield(item))choose(k,i);
   else if(i<quick&&k.selected<0&&info.heal)choose(k,i)
 }
 return true
}
function resize(k,tier){
 const n=quick+tier*5;
 if(n<k.slots.length){
   if(k.slots.filter(Boolean).length>n)return false;
   for(const item of k.slots.splice(n))if(item)k.slots[k.slots.indexOf(null)]=item
 }
 while(k.slots.length<n)k.slots.push(null);
 return true
}
// Stage every multi-slot transaction before committing. In particular an
// overfull ammunition stack must not partially enter and still exist outside.
function copy(k){
 return {...k,slots:k.slots.map(x=>x&&{...x}),gear:{...k.gear}}
}
export function addItem(k,item){
 if(!item||!valid(item.id)||!Number.isInteger(item.tier)||item.tier<1||item.tier>4||!Number.isSafeInteger(item.qty)||item.qty<1)return false;
 const id=item.id,info=gearCatalog[id];
 if(!info.stack&&item.qty!==1)return false;
 if(info.mag&&(!Number.isInteger(item.loaded)||item.loaded<0||item.loaded>info.mag))return false;
 if(info.durability&&(!Number.isInteger(item.hp)||item.hp<1||item.hp>info.durability[item.tier-1]))return false;
 const work=copy(k),old=work.gear[id];
 if(equipOK(id)&&(!old||item.tier>old.tier||item.tier===old.tier&&item.hp>old.hp)){
   if(id==='bag'&&!resize(work,item.tier))return false;
   if(old&&!stash(work,old))return false;
   work.gear[id]={...item}
 }else if(!stash(work,item))return false;
 Object.assign(k,work);return true
}
const count=(k,id)=>k.slots.reduce((n,o)=>o?.id===id?n+o.qty:n,0);
const usableGun=(k,o)=>gearCatalog[o?.id]?.kind==='gun'&&(o.loaded>0||count(k,gearCatalog[o.id].ammo)>0);
// The room owns selection. Leave manual reload intact until both the
// magazine and compatible reserve are empty. Use the normal hotbar promotion
// rules for a stowed gun; -1 is the existing empty-hand (fist) state.
export function advanceIfEmpty(k,now){
 const old=current(k);
 if(!gearCatalog[old?.id]?.mag||usableGun(k,old))return false;
 let i=k.slots.findIndex(o=>o?.loaded>0);
 if(i<0)i=k.slots.findIndex(o=>usableGun(k,o));
 if(i<0)choose(k,-1);
 else kitAction(k,{action:'select',index:i},now);
 return true
}
// Applies only to a successful player claim, never a reconnect, health
// snapshot, purchase or bot inventory. Shared ammo revives one empty gun.
export function takeItem(k,item,now){
 const old=current(k),held=usableGun(k,old),selected=k.selected,reload=k.reload;
 const firstFree=k.slots.indexOf(null),info=gearCatalog[item?.id];
 const newSupply=info?.kind==='ammo'&&!count(k,item.id);
 if(!addItem(k,item))return false;
 if(held||info.kind==='gun'&&!usableGun(k,item)){
   k.selected=selected;k.reload=reload
 }else{
   const revived=o=>o?.loaded===0&&gearCatalog[o.id].ammo===item.id;
   const i=info.kind==='gun'?firstFree:newSupply?(revived(old)?selected:k.slots.findIndex(revived)):-1;
   if(i>=0&&i!==k.selected)kitAction(k,{action:'select',index:i},now)
 }
 return true
}
export function consume(k,id,qty=1){
 if(!valid(id)||!gearCatalog[id].stack||!Number.isSafeInteger(qty)||qty<=0||count(k,id)<qty)return false;
 for(let i=k.slots.length-1;i>=0&&qty;i--){
   const item=k.slots[i];if(item?.id!==id)continue;
   const n=Math.min(item.qty,qty);qty-=n;item.qty-=n;
   if(!item.qty)k.slots[i]=null
 }
 if(k.selected>=0&&!current(k))fallback(k);
 return true
}
export function useArmor(k,damage,head=false){
 if(!Number.isFinite(damage)||damage<=0)return 0;
 const name=head?'helmet':'vest',piece=k.gear[name];
 if(!piece)return damage;
 const absorbed=Math.min(piece.hp,Math.floor(damage*[.24,.35,.46,.58][piece.tier-1]));
 piece.hp-=absorbed;
 if(piece.hp<=0)k.gear[name]=null;
 return damage-absorbed
}
function missing(info){return '缺少'+gearCatalog[info.ammo].name+'，拾取后再换弹'}
function reload(k,now){
 const gun=current(k),info=gun&&gearCatalog[gun.id];
 if(!info?.mag)return error('请先拿起枪械');
 if(k.reload)return error('正在换弹');
 if(gun.loaded>=info.mag)return error('已装满');
 if(!count(k,info.ammo))return error(missing(info));
 k.reload={index:k.selected,start:now,end:now+info.reload};return {}
}
export function tickKit(k,now){
 const r=k.reload;
 if(!r||now<r.end)return false;
 k.reload=null;
 const gun=current(k),info=gun&&gearCatalog[gun.id];
 if(r.index===k.selected&&info?.mag){
   const n=Math.min(info.mag-gun.loaded,count(k,info.ammo));
   if(n>0&&consume(k,info.ammo,n))gun.loaded+=n
 }
 return true
}
export function fireKit(k,now){
 tickKit(k,now);
 const item=current(k),info=item&&gearCatalog[item.id];
 if(!wield(item))return '请先选择武器';
 if(k.reload)return '正在换弹';
 if(info.mag){
   if(!item.loaded)return count(k,info.ammo)?'弹匣已空，按 R 换弹':missing(info);
   item.loaded--
 }
 return null
}
function swap(k,i,j){
 if(!slotOK(k,j)||!k.slots[i]||i===j)return error('请选择另一个格子');
 [k.slots[i],k.slots[j]]=[k.slots[j],k.slots[i]];
 if(i===k.selected||j===k.selected){
   const target=i===k.selected?j:i;
   if(target<quick)choose(k,target);else fallback(k,false)
 }
 return {}
}
function equip(k,i){
 const work=copy(k),item=work.slots[i],id=item.id;
 if(!equipOK(id))return error('请选择头盔、防弹衣或背包');
 work.slots[i]=work.gear[id];
 if(id==='bag'&&!resize(work,item.tier))return error('背包放不下，先丢弃部分物品');
 work.gear[id]=item;
 if(work.selected===i)fallback(work);
 Object.assign(k,work);return {}
}
function strip(k,id,drop){
 if(!equipOK(id)||!k.gear[id])return error('这里没有装备');
 const work=copy(k),item=work.gear[id];
 if(id==='bag'&&!resize(work,0))return error('快捷栏装不下，先丢弃部分物品');
 if(!drop&&!stash(work,item))return error('没有空位');
 work.gear[id]=null;Object.assign(k,work);
 return drop?{drop:item}:{}
}
export function kitAction(k,m,now,missingHp=100){
 tickKit(k,now);
 if(m.action==='reload')return reload(k,now);
 if(m.action==='unequip'||m.action==='drop'&&m.gear!==undefined)return strip(k,m.gear,m.action==='drop');
 const i=m.index===undefined?k.selected:m.index;
 if(!slotOK(k,i)||!k.slots[i])return error('这里没有物品');
 const item=k.slots[i],info=gearCatalog[item.id];
 switch(m.action){
 case 'drop':
   k.slots[i]=null;
   if(i===k.selected)fallback(k);
   if(k.reload&&gearCatalog[current(k)?.id]?.ammo===item.id&&!count(k,item.id))k.reload=null;
   return {drop:item};
 case 'swap':return swap(k,i,m.to);
 case 'equip':return equip(k,i);
 case 'use':
   if(info.kind==='gear')return equip(k,i);
   if(item.id==='bait')return error('在岸边钓鱼时可使用鱼饵');
   if(!info.heal)return error('选中武器后再使用');
   if(!(missingHp>0))return error('生命已满');
   if(--item.qty===0){k.slots[i]=null;if(k.selected===i)fallback(k)}
   return {heal:Math.min(missingHp,info.heal)};
 case 'select':{
   if(info.kind==='gear')return equip(k,i);
   if(info.kind==='ammo')return error('选中相配的枪，再按 R 换弹');
   if(item.id==='bait')return error('在岸边钓鱼时可使用鱼饵');
   let to=i;
   if(i>=quick){
     const empty=k.slots.indexOf(null);
     to=empty>=0&&empty<quick?empty:k.selected>=0?k.selected:0;
     swap(k,i,to);
   }
   choose(k,to);return {}
 }
 default:return error('未知物品操作')
 }
}
