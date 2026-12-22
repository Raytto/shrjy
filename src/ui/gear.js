// Shared data drives the paper doll, the shop and the world outfit. The
// shortcut grid stores references, never a second copy of an owned item.
const {catalog,base}=OutfitData;
const txt=(cn,en)=>window.parkLanguage.en?en:cn;
const itemName=k=>txt(catalog[k].name,catalog[k].en);
const clothing=id=>id?.startsWith('wear-')&&catalog[id.slice(5)]?.cut;
const coveredSlot=(g,slot)=>slot==='legs'&&!!catalog[g.kit.wear.body]?.suit;
const uncoverPants=()=>txt('先脱下套装，再换裤子','Take off the suit to change pants.');
const part=slot=>({
  head:txt('头部','Head'),body:txt('上衣','Top'),legs:txt('裤子','Pants'),feet:txt('鞋子','Shoes'),
  gun:txt('武器','Weapon'),bag:txt('背包','Pack'),aid:txt('补给','Aid'),suit:txt('套装','Suit')
})[slot];
Object.assign(badges,{
 wearhead:'<path d="M9 32V25A27 19 0 0 1 63 25V33ZM9 35H76L72 40H9Z"/><path class="cut" d="M39 20l6-6 6 6-6 6Z"/>',
 wearbody:'<path d="M17 9 31 4 41 14 51 4 65 9 77 31 65 37 58 24 60 48H22L24 24 17 37 5 31Z"/><path class="cut" d="M40 15h3v31h-3zM46 20h8v4h-8zM28 32h8v4h-8z"/>',
 wearlegs:'<path d="M22 4H60L67 48H46L41 24L36 48H15Z"/><path class="cut" d="M22 12H60M32 13L24 21M50 13L58 21"/>',
 wearfeet:'<path d="M9 36V17L22 21 32 10 50 24 72 30 74 36ZM9 39H74V44H9Z"/><path class="cut" d="M25 28 36 18 40 20 29 30ZM36 30 45 23 49 25 40 32Z"/>',
 wearbag:'<path d="M31 11V4H51V11H59L64 18V46H18V18L23 11ZM11 23H16V40H11ZM66 23H71V40H66Z"/><path class="cut" d="M35 8H47V11H35ZM26 27H56V30H26ZM26 34H56V37H26ZM36 14H46V23H36Z"/>',
 wearaid:'<path d="M16 13H31V6H51V13H66L70 18V42L66 46H16L12 42V18ZM35 9V13H47V9Z"/><path class="cut" d="M36 19H46V25H52V34H46V40H36V34H30V25H36Z"/>',
 weargun:badges.pulse,
 reserve:'<path d="M16 44V18L23 7 30 18V44ZM34 44V18L41 7 48 18V44ZM52 44V18L59 7 66 18V44Z"/><path class="cut" d="M14 33H68V37H14Z"/>'
});
function description(k){
 const a=catalog[k];
 if(a.bound)return txt('首单赠送，可自由换穿，不可出售或丢弃','First order gift. Change outfits any time. Cannot sell or drop.');
 if(a.suit)return txt('套装占用裤子栏，脱下后恢复原裤子','Locks the pants slot. Take off to restore your pants.');
 if(a.cut)return txt('穿上后，换下的衣物会放回背包','Wear to return your previous item to the bag.');
 return a.size?txt('负重上限 '+packSize(k)+' 件，首个背包自动穿戴','Carry '+packSize(k)+' items. First pack auto-equips.'):
  a.hp?txt('恢复 '+a.hp+' 生命，冷却 15 秒','Restore '+a.hp+' HP. Cooldown 15s.'):
  txt('改变角色外观，属性不变','Cosmetic only')
}
// All solo transactions stay on this run's guard and wallet. The browser
// only supplies the product and stall IDs. Resolve the counter again on payment.
function shopSolo(kind,k,site){
 const g=guard;
 if(!Online.solo?.hp||!g?.kit||Online.active||Online.arena)return '';
 const {wear,items}=g.kit;
 let price,name,id,apply;
 if((kind==='gear'||kind==='clothes')&&typeof k==='string'&&Object.hasOwn(catalog,k)&&!catalog[k].bound){
   const item=catalog[k],first=item.slot==='bag'&&!wear.bag;
   if(kind==='clothes'){
     if(!item.cut||item.school&&site!==0)return '';
     if(!Number.isSafeInteger(site)||site<0||ClothesMarket.closest()?.id!==site)return '请先走到摊位前'
   }else if(item.stall)return '';
   price=item.price;name=itemName(k);
   if(!first)id='wear-'+k;
   apply=()=>{
     if(first)wear.bag=k;else items[k]=(items[k]||0)+1;
     g.kit.rev++;g.packOrder++
   }
 }else if(kind==='gun'&&Object.hasOwn(OutfitData.guns,k)){
   if(g.unlocked[k])return '已拥有这件武器';
   price=OutfitData.guns[k][4];name=arsenal[k].names[0];id='path-'+k;
   apply=()=>takeGear(g,k,arsenal[k].lo)
 }else if(kind==='vest'&&Number.isInteger(+k)&&OutfitData.vests[k]){
   const [label,n,cost]=OutfitData.vests[k];
   if(g.ward>=n)return '当前护甲已经足够';
   price=cost;name=label;
   apply=()=>{g.ward=n;g.maxWard=max(n,g.maxWard)}
 }else if(kind==='aid'){
   if(g.hp>=g.maxHP)return '体力已满';
   if(g.time<g.nextKitAid)return '刚刚使用过急救包，稍后再用';
   price=25;name='急救包';apply=()=>{plusLife(g,g.maxHP,name);g.nextKitAid=g.time+15}
 }else return '';
 if(id){
   refresh(g);
   if(!canGain(g,id,false))return '背包已满，先整理一下'
 }
 if(!(price>0&&Online.spendSolo(price,name)))return '余额不足';
 apply();
 if(id)gained(g,id,kind==='gear');
 syncUI();
 return '购入 '+name
}
function shopSelect(k){
 const g=guard;
 if(!Online.solo?.hp||!g.unlocked[k]||!Object.hasOwn(arsenal,k))return;
 delete g.pendingGain;
 placeGain(g,'path-'+k);useWeapon(g,'path-'+k);syncUI()
}
function giftRider(){
 const g=guard;
 if(!Online.solo?.hp||!g?.kit)return false;
 const {wear,items}=g.kit,old=wear.body;
 if(old==='rider'||items.rider)return true;
 if(old){
   refresh(g);
   if(!roomFor(g))return full(g);
   items[old]=(items[old]||0)+1
 }
 wear.body='rider';g.kit.rev++;g.packOrder++;
 refresh(g);redraw(g);return true
}
function placeReturn(g){
 const move=g.gearReturn;
 if(!move)return;
 delete g.gearReturn;
 const a=g.packCells,i=a.indexOf(move.id),j=move.cell;
 if(g.kit.rev!==move.rev||i<0||i===j||j<0||j>=a.length||locked(i)||locked(j))return;
 [a[i],a[j]]=[a[j],a[i]];g.packOrder++;saveBelt(g)
}
function syncKit(g,m){
 const before=g.kit?.rev;
 g.kit=m.kit||{rev:0,items:{},wear:{}};
 g.reserveAmmo=m.reserve||{};
 const wanted=new Set(['slot-4',...Object.keys(m.ammo).map(k=>'path-'+k),
   ...Object.keys(g.kit.items).map(k=>'wear-'+k),...Object.keys(g.reserveAmmo).map(k=>'reserve-'+k)]);
 g.mahjong=m.mahjong||0;g.fishMeals=m.fishMeals||0;g.fishRev=m.fishRev||0;
 // Restore ownership before filtering the first belt, including a board
 // the player moved to a shortcut in an earlier visit.
 if(Number.isInteger(m.skateboard))g.skateboard=m.skateboard;
 special(g,id=>wanted.add(id));
 let changed=before!==g.kit.rev,skateLayout=false;
 if(g.restoreBelt){
   delete g.restoreBelt;
   if(Array.isArray(m.belt)){
     g.packCells=m.belt.slice(0,50);
     changed=true
   }
 }
 normalise(g);
 const arranged=g.packCells;
 for(let i=0;i<arranged.length;i++){
   if(!arranged[i])continue;
   if(!wanted.delete(arranged[i])){
     if(arranged[i]===skateKey)skateLayout=true;
     arranged[i]=null;changed=true
   }
 }
 for(const id of wanted){
   const i=vacancy(arranged,!id.startsWith('path-'));
   if(id===skateKey)skateLayout=true;
   if(i>=0){arranged[i]=id;g.packNews=changed=true}
 }
 g.packNoticed=new Set(arranged.filter(Boolean));delete g.specialStamp;
 if(changed){
   placeReturn(g);g.packOrder++;
   if(skateLayout)saveBelt(g);
   if(gate==='pack')redraw(g)
 }
}
function kitDetail(g,kind,k){
 if(kind==='reserve'){
   const gun=gearStats(k,g.level);
   return [ItemGrade.ammoArt(k),gun.name+txt('备用弹',' rounds'),g.reserveAmmo[k],hexColor(gun.color),
    txt('获得对应武器后自动装入','Automatically loaded after picking up the weapon.'),txt('备用','Spare'),false]
 }
 const a=catalog[k];
 return ['wear'+a.slot,itemName(k),g.kit.items[k]||1,a.color,coveredSlot(g,a.slot)?uncoverPants():description(k),part(a.suit?'suit':a.slot),true]
}
function shortCount(g){
 return g.packCells.filter(id=>id&&!id.startsWith('wear-')&&(id!=='pact'||Firefriend.ready(g))).length+
   Object.values(g.kit.items).reduce((n,q)=>n+q,0)
}
// Solo starts with 40 spaces for plans and tools. Both modes gain the same pack bonus.
function packSize(k){return (catalog[k]?.size||base)+(Online.active?0:40-base)}
function capacity(g){return packSize(g.kit.wear.bag)}
function roomFor(g,n=1){return shortCount(g)+n<=capacity(g)}
