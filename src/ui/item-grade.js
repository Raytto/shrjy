// Presentation only. A tier never changes a trade, a weapon stat or a match item.
// Zero is an actual common item. An unused cell has no tier.
const ItemGrade=(()=>{
 const palette=['#d4dbe4','#96d5b2','#94bee8','#c5a7e5','#e7b48b'];
 const beams=[0xd7e2ed,0x53e69d,0x56baff,0xbe83ff,0xffa45f];
 const labels=['普通','精制','稀有','史诗','传说'];
 const en=['Common','Fine','Rare','Epic','Legendary'];
 const hud=t=>palette[t]||palette[0];
 const glow=t=>beams[t]??beams[0];
 const name=t=>(globalThis.parkLanguage?.en?en:labels)[t]||'';
 const grades={
   fist:0,block:0,food:0,bag:0,blueprint:1,firstAid:1,orb:1,mahjong:2,d4:2,crown:3,swirl:4,pact:4,
   pulse:1,rapid:2,fan:2,bolt:2,storm:3,rail:3,arc:3,glaze:3,shell:4,rift:4,orbit:4,nova:4,
   med:1,ward:2,burst:2,plan:3,support:2,plate:2,
   jeep:0,car:1,coupe:3,coach:1,shovel:2,van:1,track:3,cruiser:1,aidvan:1,rescue:2,boat:2,heli:3,jet:4
 };
 const wear={
   canvas:1,trail:2,cap:0,leaf:1,ember:1,aqua:1,sunset:1,blossom:2,rider:1,lemon:0,snow:0,mint:1,med:1
 };
 // The showroom's style IDs and exploration keys share 4..14 only.
 const styles=[
   2,0,3,2,0,1,3,1,1,2,1,3,1,1,2, // road vehicles 0..14
   0,1,2,3,4,2,2,3,1,3,4,3,2,2,3,3,1,0,0,4,1,
   0,0,0, // street-only electric vehicles 36..38
   0,2,1,4,3,3 // service rig 39 & custom motorcycles 40..44
 ];
 const vehicle=i=>styles[i]??0;
 const ride=i=>i<15?vehicle(i):({15:2,16:3,17:4})[i]??0;
 const of=id=>Object.hasOwn(grades,id)?grades[id]:0;
 const outfit=id=>Object.hasOwn(wear,id)?wear[id]:0;
 function pack(key,art){
   if(!key)return 0;
   if(key.startsWith('wear-'))return outfit(key.slice(5));
   if(key.startsWith('orb-'))return key==='orb-empty'?1:3;
   if(key.startsWith('reserve-'))return of(key.slice(8));
   if(key.startsWith('car-'))return ride(+key.slice(4));
   return of(art)
 }
 function cargo(p){
   if(p.k==='outfit')return outfit(p.val);
   if(p.k==='gear')return of(p.val);
   if(p.k==='support')return ride(p.val+14);
   if(p.k==='planV')return ride(p.val);
   return p.k==='crown'?4:of(p.k)
 }
 const streetModels={rapid:'street/smg',storm:'street/ak',bolt:'street/bow',glaze:'street/frost',orbit:'street/orbit'};
 const streetWeapon=id=>streetModels[id]||id;
 const ammoArt=id=>['arc','rail','glaze','rift','orbit'].includes(id)?'cell':
   id==='shell'?'rocket':id==='fan'?'shells':id==='pulse'?'light':'heavy';
 function streetWear(id){
   const slot=OutfitData.catalog[id]?.slot;
   return slot==='aid'?'med':slot==='bag'?'bag':'street/'+id
 }
 function dropArt(o){
   if(o.kind==='gear')return streetWear(o.key);
   if(o.kind==='ammo')return ammoArt(o.key);
   return o.kind==='gun'?streetWeapon(o.key):o.key
 }
 const dropGrade=o=>o.kind==='gear'?outfit(o.key):o.kind==='cash'?4:o.kind==='plate'?of('plate'):of(o.key);
 // In the arena "rapid" is the AK and "bolt" is the sniper rifle.
 // Armor and backpacks retain their server-assigned tier, durability and size.
 const arena=(id,tier)=>id==='rapid'?3:id==='fist'||id==='plank'||id==='branch'||id==='bench'||id==='chair'||id==='trunk'?0:tier??0;
 const arenaArt=id=>id==='rapid'?'storm':id==='bolt'?'sniper':id;
 return {hud,glow,name,of,outfit,vehicle,ride,pack,cargo,arena,arenaArt,streetWeapon,streetWear,ammoArt,dropArt,dropGrade}
})();

// Currency amounts are the only part of a row colored by purchasing power.
// Unknown quotes, cash on hand, income and gifts are not expenses.
const ItemPrice=(()=>{
 function state(cost,balance){
   return Number.isFinite(cost)&&cost>0&&Number.isFinite(balance)?balance>=cost?'ok':'low':'neutral'
 }
 function tag(cost,balance,fmt,fund='cash'){
   if(!Number.isFinite(cost))return '—';
   if(cost<=0)return fmt(cost);
   return '<span data-cost="'+cost+'" data-cost-state="'+state(cost,balance)+'"'+(fund==='coins'?' data-cost-fund="coins"':'')+'>'+fmt(cost)+'</span>'
 }
 // In-world prompts also contain names, controls, healing and energy. Keep
 // them text-only and tint just the quoted amount, not the other numbers.
 function line(node,raw,cost,balance,fund='cash'){
   const s=UI.text(raw),coins=fund==='coins',key=coins?String(cost):'¥'+cost;
   const i=coins?s.search(new RegExp('\\b'+key+'(?=\\s*(?:金币|coins?\\b))','i')):s.indexOf(key);
   if(!Number.isFinite(cost)||cost<=0||i<0)return UI.write(node,raw);
   const old=node.querySelector('[data-cost-state]'),next=state(cost,balance);
   if(old&&+old.dataset.cost===cost&&node.textContent===s){
     if(old.dataset.costState!==next)old.dataset.costState=next;
     return
   }
   const span=document.createElement('span');
   span.dataset.cost=cost;span.dataset.costState=next;
   if(coins)span.dataset.costFund='coins';
   span.textContent=key;
   node.classList.add('priceArea');
   node.replaceChildren(s.slice(0,i),span,s.slice(i+key.length))
 }
 function stall(id,raw,p,g){
   if(p?.kind!=='food'&&p?.kind!=='vending')return put(id,raw);
   const cash=p.kind==='food'&&Online.active;
   line($(id),padActive?PadHud.format(id,raw):raw,p.kind==='vending'?Leisure.cost:p.price,
     cash?Online.me?.cash:Mahjong.money(g),cash?'cash':'coins')
 }
 function refresh(root,balance,fmt){
   if(!root?.querySelectorAll)return;
   for(const el of root.querySelectorAll('[data-cost-state]'))if(el.dataset.costFund!=='coins')el.dataset.costState=state(+el.dataset.cost,balance);
   if(Number.isFinite(balance))for(const el of root.querySelectorAll('[data-wallet]'))el.textContent=fmt(balance)
 }
 return {state,tag,refresh,line,stall}
})();
