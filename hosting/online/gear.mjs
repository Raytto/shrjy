import {gearCatalog as catalog,emptyPackSize,packLoad,gearValue} from './gear-catalog.mjs';

export function loadKit(f){
 return f.kit??={rev:0,items:{},wear:{}}
}
function remove(items,key){
 if(!--items[key])delete items[key]
}
export function space(f,needed=1){
 return packLoad(f)+needed<=(catalog[f.kit?.wear?.bag]?.size||emptyPackSize)
}
export function noSpace(ctx,p,t){
 if(t<(p.packWarning||0))return;
 p.packWarning=t+1600;
 ctx.notice(p,'背包已满，先整理一下')
}
// The belt is a preference, never ownership. Validate both fixed cells and
// each movable reference against the server inventory before writing it.
export function storeBelt(ctx,p,f,cells){
 if(!Array.isArray(cells)||![40,50].includes(cells.length)||cells[0]!=='slot-4'||cells[9]!==null)return;
 const refs=new Set(['slot-4',...Object.keys(f.ammo).map(k=>'path-'+k),
   ...Object.keys(f.reserve||{}).map(k=>'reserve-'+k),...Object.keys(f.kit?.items||{}).map(k=>'wear-'+k)]);
 if(f.orbs?.count>0)refs.add('orb-empty');
 f.orbs?.slots?.forEach((o,i)=>{if(o)refs.add('orb-'+i)});
 if(f.mahjong>0)refs.add('plan-2');
 if(f.fishMeals>0)refs.add('meal-0');
 for(const key of cells)if(key!==null&&!refs.delete(key))return;
 if(refs.size||f.belt&&cells.length===f.belt.length&&cells.every((key,i)=>key===f.belt[i]))return;
 f.belt=cells.slice();
 ctx.save(p)
}
// Treating a wound requires a separate, explicit use action.
export function firstAid(p,f,t,maxHp,key){
 const amount=catalog[key]?.hp;
 if(!amount||!(p.hp>0&&p.hp<maxHp)||t<(f.nextAid||0))return 0;
 const healed=Math.min(maxHp-p.hp,amount);
 p.hp+=healed;f.nextAid=t+15000;
 return healed
}
export function receiveGear(f,key,check=false){
 if(typeof key!=='string'||!Object.hasOwn(catalog,key)||catalog[key].bound)return false;
 const kit=loadKit(f),first=catalog[key].slot==='bag'&&!kit.wear.bag;
 if(!first&&!space(f))return false;
 if(check)return true;
 if(first)kit.wear.bag=key;
 else kit.items[key]=(kit.items[key]||0)+1;
 kit.rev++;return true
}
// The first order equips it, returning the old jacket even if the bag
// is full. Later orders respect the player's choice of outfit.
export function riderKit(f){
 const kit=loadKit(f),old=kit.wear.body;
 if(old==='rider'||kit.items.rider)return;
 if(old)kit.items[old]=(kit.items[old]||0)+1;
 kit.wear.body='rider';kit.rev++
}
export function loseGear(f,put,roll){
 const kit=loadKit(f);
 for(const [slot,key] of Object.entries(kit.wear)){
   if(catalog[key]?.bound)continue;
   if(roll()<1/3){put('gear',key,1);delete kit.wear[slot]}
 }
 for(const [key,n] of Object.entries(kit.items)){
   if(catalog[key]?.bound)continue;
   for(let i=0;i<n;i++)if(roll()<1/3){put('gear',key,1);remove(kit.items,key)}
 }
 // Lost packs never delete additional inventory. Overloaded players can
 // still rearrange, sell, drop, or put on another backpack.
 kit.rev++
}
export function wardrobe(ctx,{field,status,fall,guns,maxHp}){
 const {send,notice}=ctx;
 function style(p){
   return {t:'field.outfit',id:p.id,wear:loadKit(field(p)).wear}
 }
 function sync(p){
   const packet=style(p),sig=JSON.stringify(packet.wear);
   if(sig!==p.lookSig){p.lookSig=sig;ctx.broadcast(packet,p)}
 }
 function join(p){
   for(const other of ctx.players.values())if(other!==p)send(p,style(other));
   p.lookSig=null
 }
 function act(p,m,t){
   const f=field(p),kit=loadKit(f);
   if(m.rev!==kit.rev)return;
   const {action,key,kind}=m;
   if(typeof key!=='string'||!['wear','remove','use','drop','sell'].includes(action))return;
   if(typeof m.worn!=='boolean')return;
   if(kind==='gear'){
     if(!Object.hasOwn(catalog,key))return;
     if(catalog[key].bound&&action!=='wear'&&action!=='remove')return;
     const {name,slot,price,hp}=catalog[key],old=kit.wear[slot];
     if(m.worn?old!==key:!kit.items[key])return;
     if(action==='wear'){
       if(m.worn||old===key||slot==='aid')return;
       if(old)kit.items[old]=(kit.items[old]||0)+1;
       kit.wear[slot]=key
     }else if(action==='remove'){
       if(!m.worn)return;
       if(!space(f))return noSpace(ctx,p,t);
       kit.items[key]=(kit.items[key]||0)+1
     }else if(action==='use'){
       if(!hp||m.worn)return;
       if(p.hp>=maxHp)return notice(p,'体力已满');
       if(t<(f.nextAid||0))return notice(p,'刚刚使用过急救包，稍后再用');
       if(!firstAid(p,f,t,maxHp,key))return
     }else if(action==='sell'){
       if(!ctx.earn(p,gearValue(price),'回收 · '+name))return notice(p,'余额已达上限')
     }else if(!fall.discard(p,'gear',key,1,t))return;
     if(m.worn)delete kit.wear[slot];else remove(kit.items,key)
   }else if(kind==='gun'||kind==='ammo'){
     if(!Object.hasOwn(guns,key)||m.worn)return;
     if(kind==='gun'){
       if(key==='pulse'||!Object.hasOwn(f.ammo,key))return;
       if(action==='sell'){
         if(!ctx.earn(p,gearValue(guns[key][4]),'回收武器'))return notice(p,'余额已达上限');
         if(f.ammo[key])(f.reserve??={})[key]=f.ammo[key]
       }else if(action!=='drop'||!fall.discard(p,'gun',key,1,t,f.ammo[key]))return;
       delete f.ammo[key];
       if(p.firedGun===key)p.firedGun='pulse'
     }else{
       if(!f.reserve?.[key]||action!=='drop'||!fall.discard(p,'ammo',key,f.reserve[key],t))return;
       delete f.reserve[key]
     }
   }else return;
   kit.rev++;status(p)
 }
 return {join,sync,act}
}
