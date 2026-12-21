function doll(g,small=false){
 const photo=CharacterView.portrait(People.of(player,true,g.kit?.wear),small);
 const w=small?116:260,h=small?116:444;
 return '<svg viewBox="0 0 '+w+' '+h+'" aria-hidden="true"><image width="'+w+'" height="'+h+'" href="'+photo+'"/></svg>' 
}
const equipped=(g,slot)=>slot==='gun'?(g.slot===0&&!AutoEquip.held(g)?'path-'+g.path:g.slot===4?activeOrb(g):g.slot===2?'slot-2':null):
 g.kit.wear[slot]?'wear-'+g.kit.wear[slot]:null;
function slotFor(id){
 if(id?.startsWith('path-')||id==='slot-2'||Online.active&&id==='slot-4')return 'gun';
 return id?.startsWith('wear-')?catalog[id.slice(5)].slot:null
}
function paper(g){
 return '<div class="wearFigure">'+doll(g)+'</div>'+
  ['head','gun','body','bag','feet'].map(slot=>{
    const id=equipped(g,slot),info=details(g,id),name=part(slot),text=info?.[1]||name;
    return '<button type="button" data-wear="'+slot+'" aria-label="'+name+(info?' · '+text:'')+'" title="'+text+'" style="--tone:'+(info?.[3]||'#91a6b8')+'" class="'+(info?'filled':'free')+'">'+
      '<i>'+itemArt(id,info?.[0]||'wear'+slot)+'</i><span>'+name+'</span></button>'
  }).join('')
}
function gauge(g){
 const n=shortCount(g),total=capacity(g);
 return '<b'+(n>total?' class="overload"':'')+'>'+n+'</b><small> / '+total+'</small>'
}
function redraw(g){
 if(gate!=='pack')return;
 resetDrag();hideMenu();swap=-1;
 const oldFocus=document.activeElement?.dataset.cell;
 $('packGrid').innerHTML=cells(g);
 $('packGrid').setAttribute('aria-label',(g.packCells.length/10)+' 行 10 列');
 $('wearBench').innerHTML=paper(g);
 $('packCount').innerHTML=gauge(g);
 if($('packMoney'))$('packMoney').textContent=Online.money((Online.me||Online.solo).cash);
 if(oldFocus!=null)$('packGrid').children[+oldFocus]?.focus({preventScroll:true});
 showInfo(g,max(0,over));paint(g);
 if(window.parkLanguage.en)UI.refresh($('sheet'))
}
function highlight(g,slot){
 const s=$('packStatus');
 if(!s)return;
 s.textContent=equipped(g,slot)?part(slot)+' · '+details(g,equipped(g,slot))[1]:
   txt('拖入对应装备','Drag to equip')+' · '+part(slot)
}
function useWeapon(g,id){
 AutoEquip.cancel();
 if(id==='slot-4'||id==='slot-2'){
   const keep=gate==='pack'&&liveOverlay();
   if(gate==='pack'&&!keep)closeSheet(true);
   beltPick(+id.slice(5),false,keep,id==='slot-4'?'fist':'');
   if(keep){redraw(g);highlight(g,'gun')}
   return
 }
 if(Online.active)FieldNet.select(id.slice(5));
 else if(g.path!==id.slice(5)){
   const ammo=g.clip,cap=g.gear.cap,cd=g.reload;
   equip(id.slice(5));g.clip=min(g.gear.cap,ceil(g.gear.cap*ammo/cap));g.reload=cd
 }else{g.slot=0;tool=0}
 if(gate==='pack'){redraw(g);highlight(g,'gun')}
}
function actOnItem(g,id,action,worn,cell){
 if(action==='select')return choose(g,id,gate==='pack');
 if(action==='gun')return useWeapon(g,id);
 const [family,key]=id.split('-');
 if(family==='wear'){
   if(action==='remove'&&!roomFor(g))return full(g);
   const old=equipped(g,catalog[key].slot);
   if(action==='remove'&&Number.isInteger(cell))g.gearReturn={id,cell,rev:g.kit.rev+1};
   else if(action==='wear'&&old&&old!==id&&g.kit.items[key]===1&&!g.packCells.includes(old)){
     g.gearReturn={id:old,cell:g.packCells.indexOf(id),rev:g.kit.rev+1}
   }
 }
 const kind=family==='path'?'gun':family==='reserve'?'ammo':'gear';
 if(Online.active){
   if(!Online.connected)return Online.notice('请稍候，正在重连');
   if(Online.me?.activity||Online.me?.hp<=0)return Online.notice('暂时无法操作背包');
   return Online.send({t:'field.gear',kind,action,key,worn,rev:g.kit.rev})
 }
 const kit=g.kit,items=kit.items;
 if(family==='wear'){
   const slot=catalog[key].slot,old=kit.wear[slot];
   if(worn?old!==key:!items[key])return;
   if(action==='wear'){
     if(old===key)return;
     if(old)items[old]=(items[old]||0)+1;
     kit.wear[slot]=key
   }else if(action==='remove')items[key]=(items[key]||0)+1;
   else if(action==='use'){
     if(worn||!catalog[key].hp||g.hp<=0||g.hp>=g.maxHP)return;
     if(g.time<g.nextKitAid)return toast('刚刚使用过急救包，稍后再用',1.5);
     plusLife(g,catalog[key].hp,itemName(key));g.nextKitAid=g.time+15
   }
   if(worn)delete kit.wear[slot];else if(!--items[key])delete items[key]
 }else if(id==='slot-6'&&g.firstAid)g.firstAid--;
 else if(family==='car'&&+key!==4&&g.stock[key])g.stock[key]--;
 else return;
 if(action==='drop'){
   const p=dropAt(player,family==='wear'?'outfit':family==='car'?'planV':'firstAid',family==='wear'?key:+key);
   p.x=player.x+sin(player.a)*1.45;p.z=player.z-cos(player.a)*1.45;
   p.local=p.leaveFirst=true
 }else if(action==='sell')Online.spendSolo(-value(id),'卖出装备');
 kit.rev++;g.packOrder++;refresh(g);placeReturn(g);redraw(g);
 if(action==='wear')highlight(g,catalog[key].slot)
}
function value(id){
 const [family,key]=id.split('-');
 if(family==='wear')return min(90,floor(catalog[key].price/3));
 if(family==='path'&&Online.active)return min(90,floor(FieldNet.gunPrice(key)/3));
 return family==='car'?40:id==='slot-6'?6:0
}
function options(g,id,worn){
 const info=details(g,id),slot=slotFor(id);
 const list=[];
 if(slot==='gun')list.push(['gun',txt('装备','Equip')]);
 else if(slot==='aid'||info[6]&&!slot)list.push(['use',txt('使用','Use')]);
 else if(worn)list.push(['remove',txt('卸下','Unequip')]);
 else if(slot&&equipped(g,slot)!==id)list.push(['wear',txt('装备','Equip')]);
 if(!g.rushMode&&value(id)>0){
   list.push(['sell',txt('卖出','Sell')+'　'+(Online.active?Online.money(value(id)):value(id)+' '+txt('金币','coins'))]);
   list.push(['drop',txt('丢弃','Drop')])
 }else if(id.startsWith('reserve-'))list.push(['drop',txt('丢弃','Drop')]);
 return list
}
function hideMenu(){$('gearMenu')?.remove()}
function itemMenu(g,el,x,y){
 const slot=el.dataset.wear;
 const id=slot?equipped(g,slot):g.packCells[+el.dataset.cell];
 if(!id){if(slot)highlight(g,slot);return}
 const info=details(g,id),worn=!!slot&&slot!=='gun';
 const list=options(g,id,worn);
 resetDrag();hideMenu();
 const menu=document.createElement('section');
 menu.id='gearMenu';menu.setAttribute('role','group');menu.setAttribute('aria-label',info[1]);
 menu.style.setProperty('--tone',info[3]);
 menu.innerHTML='<div><i>'+itemArt(id,info[0])+'</i><strong>'+info[1]+'</strong></div>'+
  (list.length?list.map(([k,title])=>'<button type="button" data-act="'+k+'">'+title+'</button>').join(''):'<p>'+info[4]+'</p>');
 $('sheet').append(menu);
 const r=el.getBoundingClientRect(),m=menu.getBoundingClientRect();
 menu.style.left=clamp(x||r.right,6,innerWidth-m.width-6)+'px';
 menu.style.top=clamp(y||r.top,6,innerHeight-m.height-6)+'px';
 menu.onclick=e=>{
   const b=e.target.closest('[data-act]');if(!b||gate!=='pack')return;
   const a=b.dataset.act;
   if((a==='sell'||a==='drop')&&b.dataset.sure!=='1'){
     b.dataset.sure='1';b.textContent=txt('确认','Confirm ')+b.textContent;return
   }
   hideMenu();
   actOnItem(g,id,a==='use'&&!id.startsWith('wear-')?'select':a,worn)
 };
 if(!x&&!y)menu.querySelector('button')?.focus({preventScroll:true})
}
