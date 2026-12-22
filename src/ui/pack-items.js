// A slot points to ownership in the kit, arsenal or orb team. Only these
// references move. Position 0 (key 1) and position 9 (key 0) are reserved.
const locked=i=>i===0||i===9;
const skateKey='skate-0';
const hasSkate=g=>Number.isSafeInteger(g.skateboard)&&g.skateboard>0&&!Online.arena;
const activeOrb=g=>g.orbMode?'orb-'+(OrbTeam.selection>=0?OrbTeam.selection:'empty'):'slot-4';
function vacancy(cells,storage=false){
 let i=cells.indexOf(null,storage?10:1);
 if(i===9)i=cells.indexOf(null,10);
 if(i<0&&storage)return vacancy(cells);
 // Retain all references even in a legacy over-capacity save. This never
 // changes the load limit or grants items. One extra row covers key 0.
 if(i<0){i=cells.length;cells.push(...Array(10).fill(null))}
 return i
}
function normalise(g){
 const a=g.packCells;
 if(a[0]==='slot-4'&&!a[9]&&a.length>=40)return;
 while(a.length<40)a.push(null);
 const i=a.indexOf('slot-4'),old=a[0],last=a[9];
 if(i>=0)a[i]=null;
 a[0]='slot-4';a[9]=null;
 if(old&&old!=='slot-4')a[i>0&&i!==9?i:vacancy(a)]=old;
 if(last&&last!=='slot-4')a[vacancy(a,true)]=last;
 g.packOrder++
}
function special(g,accept){
 if(OrbTeam.count>0)accept('orb-empty');
 OrbTeam.slots?.forEach((v,i)=>{if(v)accept('orb-'+i)});
 if(g.fishMeals>0)accept('meal-0');
 if(hasSkate(g))accept(skateKey);
 if(g.mahjong>0)accept('plan-2')
}
function updateSpecial(g){
 const stamp=(g.orbVersion||0)+'/'+OrbTeam.count+'/'+(g.fishMeals||0)+'/'+(g.mahjong||0)+'/'+Number(hasSkate(g));
 if(g.specialStamp===stamp)return;
 g.specialStamp=stamp;
 const wanted=new Set(),a=g.packCells;
 special(g,id=>wanted.add(id));
 for(let i=1;i<a.length;i++){
   const id=a[i];
   if(!id||!(id.startsWith('orb-')||id==='plan-2'||id==='meal-0'||id===skateKey))continue;
   if(!wanted.delete(id)){a[i]=null;g.packOrder++}
 }
 for(const id of wanted){
   a[vacancy(a,true)]=id;g.packOrder++;
   if(id===skateKey)g.packNews=true
 }
}
function saveBelt(g){
 if(!Online.active||Online.arena||!Online.connected||g.restoreBelt||!Online.send)return;
 const tag=g.packCells.join('|');
 if(tag===g.savedBelt)return;
 if(Online.send({t:'field.belt',cells:g.packCells.slice()}))g.savedBelt=tag
}
function full(g){
 const t=performance.now();
 if(t<(g.fullNotice||0))return false;
 g.fullNotice=t+1600;
 const message=txt('背包已满，先整理一下','Bag full · Make room first');
 if(Online.active)Online.notice(message);else toast(message,1.52);
 return false
}
function canGain(g,id,warn=true){
 if(!g?.packCells||Online.arena)return false;
 if(id===skateKey&&hasSkate(g))return false;
 if(g.specialStamp===undefined)refresh(g);else normalise(g);
 const stacked=g.packCells.includes(id)&&!id.startsWith('wear-');
 const last=id.startsWith('orb-')&&id!=='orb-empty'&&OrbTeam.count===1&&g.packCells.includes('orb-empty');
 if(id==='slot-6'&&g.firstAid>=9||id==='meal-0'&&g.fishMeals>=9)return warn&&full(g);
 if(stacked||last||id.startsWith('wear-')&&catalog[id.slice(5)]?.slot==='bag'&&!g.kit.wear.bag)return true;
 return roomFor(g)||warn&&full(g)
}
function dry(g,key){
 return key?.startsWith('path-')&&(Online.active?FieldNet.empty(key.slice(5)):!g.rushMode&&key==='path-'+g.path&&g.clip===0)
}
function placeGain(g,id){
 if(id===skateKey)return false;
 const a=g.packCells,source=a.indexOf(id);
 delete g.displacedPath;
 if(source<1||source===9)return false;
 if(source<9)return true;
 let target=a.indexOf(null,1);
 if(target<1||target>8){
   const active=g.slot===0&&!AutoEquip.held(g)?a.indexOf('path-'+g.path):-1;
   target=active>0&&active<9&&dry(g,a[active])?active:a.findIndex((key,i)=>i>0&&i<9&&dry(g,key));
   if(target<0)target=8
 }
 if(a[target]==='path-'+g.path)g.displacedPath={id,back:source};
 [a[source],a[target]]=[a[target],a[source]];
 g.packOrder++;
 return true
}
function focusGain(g,id){
 if(id===skateKey||!g.packCells.includes(id)||g!==guard||g.ended||g.hp<=0||Online.arena)return false;
 if(!AutoEquip.available()){g.pendingGain=id;return false}
 delete g.pendingGain;
 AutoEquip.release();
 if(id.startsWith('path-')){
   AutoEquip.disarm();
   if(Online.active)FieldNet.select(id.slice(5),true);
   else{const wait=cool;equip(id.slice(5));cool=max(cool,wait);syncUI()}
 }else if(id.startsWith('orb-')){
   if(id==='orb-empty')AutoEquip.hand(true);
   else OrbTeam.select(+id.slice(4))
 }else if(id==='plan-2'){
   g.planPick=2;beltPick(5,true)
 }else if(id.startsWith('car-')){
   g.stockPick=+id.slice(4);beltPick(g.stockPick===4?7:8,true)
 }else if(id==='slot-2')beltPick(2,true);
 else AutoEquip.hold(g,id);
 return selected(g)===id
}
function gained(g,id,shopShortcut=false){
 if(!g?.packCells||Online.arena)return false;
 delete g.specialStamp;
 refresh(g);
 // A street stall or a neighbour's garment leaves the active tool in
 // hand. The phone gear shop retains its pre-existing shortcut preview.
 if(!shopShortcut&&clothing(id)){
   g.packNews=gate!=='pack';
   if(gate==='pack')redraw(g);
   return false
 }
 // Picking up the board never swaps out a weapon or arms a held trigger.
 if(id===skateKey){
   if(gate==='pack')redraw(g);
   return hasSkate(g)
 }
 if(!placeGain(g,id))return false;
 g.newTool=1.32;g.packOrder++;g.packNews=true;
 saveBelt(g);
 const active=focusGain(g,id);
 if(gate==='pack')redraw(g);
 return active||g.pendingGain===id
}
function flushGain(g){
 const pending=g?.pendingGain;
 if(!pending||!AutoEquip.available())return;
 delete g.pendingGain;
 focusGain(g,pending)
}
function orbDetail(id){
 const item=OrbTeam.slots?.[+id];
 if(!item)return ['orb','精灵球',OrbTeam.count,'#62f8d1',slotTips[4],'收服',OrbTeam.count>0];
 const name=String(item.name||'伙伴').replace(/[&<>"']/g,'');
 return ['orb',name+' · 精灵球',1,'#c5a7e5','对准前方空地投出，放出'+name,'伙伴',true]
}
function itemArt(id,icon){
 if(clothing(id)){
   const a=catalog[id.slice(5)];
   return ItemArt.svg('wear'+a.cut,'glyph',a.color)||glyph(icon)
 }
 const item=id?.startsWith('orb-')&&OrbTeam.slots?.[+id.slice(4)];
 return item&&OrbView.icon?OrbView.icon(item.id):glyph(icon)
}
