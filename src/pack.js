// Keep physical hotkeys separate from gameplay actions. Inventory entries are
// stable item IDs. Moving a key never changes its quantity, rank or cooldown.
// Dedicated silhouettes keep similar vehicle keys distinguishable at 32 px.
Object.assign(badges,{
 d4:'<path d="M6 44V11l35-9 36 9v13L42 16l-10 3v12l10-3 35 7v10l-35-7-20 7Zm7-30v5l13-3v-5Zm0 10v5l13-3v-5Zm0 10v5l13-3v-5Z" fill-rule="evenodd"/><path d="M44 20l32 7v4l-32-7Z"/>',
 mahjong:'<path d="M2 19 40 3l39 16v7L42 42 2 26ZM9 30l6 2v11H9Zm57 2 6-2v13h-6ZM37 41h8v7h-8Z"/><path class="cut" d="M14 20 40 9l27 11-26 11Z M28 20h4m6-4h5m-5 8h5m6-4h4"/>',
 pact:'<path d="M51 17 39 4l3 13L29 8l2 9C19 16 13 12 6 5l5 18-7 1 13 8L6 42l20-2 13-9-2 11 8 6 27-4 6-9-6-10-12-3-3-11Z"/><path class="cut" d="m48 24 7 3m14 6h2m-23 5 20 1"/>',
 coupe:'<path d="M3 31 16 26 30 14h20l13 10 14 4 2 10H7Zm20-6h31l-7-8H33Z" fill-rule="evenodd"/><circle cx="21" cy="39" r="8"/><circle cx="63" cy="39" r="8"/>',
 coach:'<path d="M4 8h74v31H4Z"/><path class="cut" d="M10 14h11v10H10Zm17 0h11v10H27Zm17 0h11v10H44Zm18 0h10v20H62Z"/><circle cx="18" cy="40" r="7"/><circle cx="51" cy="40" r="7"/>',
 shovel:'<path d="M6 37h42l4 5-4 5H6L2 42ZM6 33V22h10V11h19l3 22ZM36 14 49 3l6 1 16 23 8-1-3 11-14 3-8-13 9 2L50 11 39 23Z"/><path class="cut" d="M21 16h9v8h-9Z"/>',
 aidvan:'<path d="M4 9h47v8h14l13 12v12H4Z"/><path class="cut" d="M17 24h22M28 14v20m30-11 11 6"/><circle cx="18" cy="41" r="7"/><circle cx="63" cy="41" r="7"/>',
 rescue:'<path d="M5 18h43v11h4V12h13l13 14v14H5Zm2-9h40v5H7Z"/><path class="cut" d="M11 23h30m-30 7h30m17-11h6l5 6H58Z"/><circle cx="21" cy="41" r="8"/><circle cx="63" cy="41" r="8"/>',
 cruiser:'<path d="M7 29 19 25 30 13h21l11 12 15 4v11H7ZM34 5h15v6H34Z"/><path class="cut" d="M31 19h18l5 7H26Zm6 15h6"/><circle cx="22" cy="41" r="7"/><circle cx="62" cy="41" r="7"/>'
});
const Pack=(()=>{
 const baseKeys=Object.keys(arsenal);
 const prev=new WeakMap();
 const vehicleInfo=['越野 · 水面漂浮','低趴 · 后驱','极速 · 跑山','旅行 · 全地形','大型 · 城市客运','工程 · 开挖地形','重型 · 冲撞','重型 · 履带','警灯 · 城市巡游','应急 · 补血','消防 · 水柱灭火','江面 · 漂移','旋翼 · 悬停','飞行 · 高速'];
 const slotTips=['','可叠放、拆除，或修补大坝','拾取蛛后掉落的金箱，解锁无限子弹','聚拢周围碎片，再按一次抛出','收服路人、小怪和载具 · 三格携带 · 再按切换拳头','41 层地标，瞄准地面放置','使用后恢复 32 生命和 12 护盾'];
 let drag=null,recentDrag=false,swap=-1,over=-1;
 function refresh(g){
    if(!g?.packCells)return;
    // Only append new pickups, never auto-sort or replace a player's hotkeys.
    const rows=g.packCells;
    const add=id=>{
       if(g.packNoticed.has(id))return;
       const k=rows.indexOf(null,10);
       if(k<0)return;
       g.packNoticed.add(id);rows[k]=id;g.packOrder++;
       if(!g.rushMode)g.packNews=true
    };
    for(const path of baseKeys)if(g.unlocked[path])add('path-'+path);
    for(let i=5;i<18;i++)if(g.stock[i]||g.rideRanks?.[i])add('car-'+i);
    if(g.fishMeals)add('meal-0');
   if(g.mahjong)add('plan-2')
 }
 const selected=g=>g.slot===5&&g.planPick?'plan-'+g.planPick:g.slot===0?'path-'+g.path:g.slot===8?'car-'+g.stockPick:g.slot===7?'car-4':'slot-'+g.slot;
 function shortcut(g,id,verb){
    const i=g.packCells.indexOf(id);
    if(touchUI)return i>=0&&i<10?'点第 '+(i+1)+' 格'+verb:'背包中'+verb;
    return i>=0&&i<10?'按 '+((i+1)%10)+' '+verb:'按 I 打开背包'
 }
 function details(g,key){
    if(!key)return null;
    const [kind,id]=key.split('-'),i=Number(id);
    if(key==='pact'){
       const can=Firefriend.ready(g);
       return ['pact','烬羽 · 龙盘',can?'∞':'锁','#ffc453',
          can?(touchUI?'轻点召唤，走近后点骑乘':'点击召唤，走近后按 F 骑乘'):'完成第 5 关，击败巨龙后解锁',
          can?'坐骑':'未解锁',can]
    }
    if(kind==='path'){
       const gun=gearStats(id,g.level);
       return [id,gun.name,g.rushMode?'∞':id===g.path?g.clip:'Lv.'+gun.rank,hexColor(gun.color),
        gun.tag+'　·　'+gun.tip,'Lv.'+gun.rank,!!g.unlocked[id]]
    }
    if(kind==='car'){
       const rank=g.rideRanks?.[i]||1,qty=g.rushMode||i===4?'∞':g.stock[i];
       const detail=qty?vehicleInfo[i-4]+(rank>1?'　·　耐久 +'+((rank-1)*15)+'%':''):'钥匙已用完，探索街区或击退怪物可补充';
       return [rideGlyph(i),rideName(i),qty,i===4?'#c8f38f':i<10?'#91ecd4':i>=15?'#87d4ff':'#ffc676',detail,'Lv.'+rank,!!qty]
    }
   if(key==='slot-4')return ['orb','精灵球',OrbTeam.count,'#62f8d1',slotTips[4],'收服',true];
    if(key==='slot-5')return ['crown',plans[0][0],'∞','#ffdc8a',slotTips[5],'建造',true];
   if(key==='plan-1')return ['d4',plans[1][0],'∞','#ffc263','五层双翼与 B1 车库 · 放下时清理范围内的物件','建造',true];
   if(key==='plan-2')return ['mahjong','麻将桌',g.mahjong||0,'#67ecc7',g.mahjong?'选一块平面放下 · 靠近可收回':'已摆好，靠近按互动键可收回','家具',!!g.mahjong];
    if(kind==='meal')return ['food','随身鱼干',g.fishMeals||0,'#88ffcb','受伤时自动吃一份，恢复 9 生命','自动',false];
    const a=slotStatus(g,i);
    return [a[0],a[1],a[2],a[3],i===2&&hasNova(g)?'已解锁无限子弹':slotTips[i],i===2&&hasNova(g)?'Lv.'+novaRank(g):'',a[2]!==0]
 }
 function paint(g){
    refresh(g);
    const belt=$('belt'),keys=g.packCells;if(!keys)return;
    if(!belt.childElementCount)belt.innerHTML=Array.from({length:10},(_,i)=>'<button type="button" data-slot="'+i+'"><b>'+((i+1)%10)+'</b><i></i><em></em></button>').join('');
    const key=[g.slot,g.orbMode,g.orbVersion,g.path,g.gear.name,g.gear.rank,g.trial,g.rushMode,g.crowns,g.firstAid,blockID,g.clip,!!vehicle,
       g.packOrder,g.planPick,g.mahjong,g.stockPick,g.emberPact,g.fishMeals,g.packNews,...g.stock,...g.rideRanks,...baseKeys.map(k=>g.unlocked[k])].join('-');
    if(prev.get(g)===key&&belt.dataset.sig===key)return;
    prev.set(g,key);belt.dataset.sig=key;
    const active=selected(g);
    const bagKey=document.querySelector('.packExtra');
    bagKey.hidden=!keys[9];
    bagKey.removeAttribute('id');
    for(let i=0;i<10;i++){
       const btn=belt.children[i],id=keys[i],bag=!id&&i===9,a=bag?slotStatus(g,9):details(g,id);
       if(i===9){btn.removeAttribute('id');if(bag){btn.id='packToggle'}else{bagKey.id='packToggle'}}
       const icon=a?.[0]||'';
       if(btn.dataset.icon!==icon){btn.children[1].innerHTML=icon?glyph(icon):'';btn.dataset.icon=icon}
       btn.style.setProperty('--item',a?.[3]||'#7798ad');
       btn.children[2].textContent=a?.[2]??'';
       btn.dataset.item=id||'';
       btn.className=(id===active?'active ':'')+(a?.[6]===false?'empty ':'')+(bag&&g.packNews?'fresh':'');
       btn.title=((i+1)%10)+'　'+(bag?'展开背包 · I':a?a[1]+(a[6]?'':' · '+a[4]):'空位 · 从背包拖入');
       btn.setAttribute('aria-label',btn.title);btn.setAttribute('aria-pressed',String(id===active))
    }
    bagKey.classList.toggle('fresh',!!g.packNews);
    const a=slotStatus(g,g.slot);
    $('gunIcon').innerHTML=glyph(a[0]);$('equipment').style.setProperty('--w',a[3]);
    const k=keys.indexOf('slot-1'),label=$('swapBuild').querySelector('kbd');
    if(label)label.textContent=k>=0&&k<10?String((k+1)%10):'I'
 }
 function choose(g,id,fromBag=false){
    if(!id){if(!fromBag)openBag();return}
    const [kind,tail]=id.split('-'),n=Number(tail);
    if(kind==='site'){if(!vehicle&&!playing(g)){if(g.planPick===2)g.planPick=0;closeSheet(true);beltPick(5,true);openAtlas(32)}return}
    const info=details(g,id);
    if(!info?.[6]){
       if(kind==='slot'&&n===2&&!fromBag){beltPick(2);return}
       if(kind==='slot'&&n===6&&!fromBag){beltPick(6);return}
       if(fromBag){showInfo(g,g.packCells.indexOf(id));return}
       if(kind==='car'){openBag(2);return}
       toast(info[4]);return
    }
    if(id==='pact'){
       if(vehicle){toast(vehicle.wyrm?'已经在骑龙了':'请先离开载具，再召唤巨龙');return}
       Firefriend.summon();return
    }
    if(vehicle&&kind!=='path'&&!(kind==='slot'&&(n===2||n===6))){
       toast(touchUI?'请先离开载具':'请先按 F 离开载具');return
    }
    if(fromBag)closeSheet(true);
    if(kind==='plan'||id==='slot-5'){g.planPick=kind==='plan'?n:0;beltPick(5)}
   else if(kind==='path'){
       if(g.path!==tail){
          const ammo=g.clip,cap=g.gear.cap,cd=g.reload;
          equip(tail);g.clip=min(g.gear.cap,ceil(g.gear.cap*ammo/cap));g.reload=cd
       }
       beltPick(0)
    }else if(kind==='car'){
       if(n!==4)g.stockPick=n;
       beltPick(n===4?7:8)
    }else beltPick(n);
    if(fromBag)g.newTool=1.5
 }
 function pick(i){
    const g=guard;
    if(!g||gate||director||paused)return;
    const id=g.packCells?.[i];
    if(!id){openBag();return}
    choose(g,id)
 }
 function wheel(dir){
    const g=guard;if(!g||gate)return;
    const keys=g.packCells,cur=keys.indexOf(selected(g)),start=cur>=0&&cur<10?cur:dir>0?-1:0;
    for(let i=1;i<=10;i++){
       const k=(start+dir*i+20)%10,id=keys[k];
       if(!id||id==='slot-6'||id==='pact'||id===selected(g)||vehicle&&id!=='slot-2'&&!id.startsWith('path-'))continue;
       if(!details(g,id)[6])continue;
       choose(g,id);return
    }
 }
 function showInfo(g,i){
    const target=$('packDetail');if(!target)return;
    const id=g.packCells[i],a=details(g,id);over=i;
    const label=!id?'空位':a[1],info=!id?'可将任意道具拖到这里':a[4];
    target.style.setProperty('--tone',a?.[3]||'#94a8b8');
    target.innerHTML='<i>'+(a?glyph(a[0]):'＋')+'</i><div><strong>'+label+'</strong>'+(a?.[5]?'<small>'+a[5]+'</small>':'')+'<p>'+info+'</p></div>'
 }
 function resetDrag(){
    if(drag){
       drag.source.classList.remove('inTransit');drag.to?.classList.remove('arrive');drag.ghost?.remove();
       const d=drag;drag=null;
       if(d.source.hasPointerCapture?.(d.pid))d.source.releasePointerCapture(d.pid)
    }
 }
 function cells(g){
    return g.packCells.map((id,i)=>{
       const a=details(g,id),hot=i<10,active=id===selected(g);
       const pin=hot?'<b>'+((i+1)%10)+'</b>':'';
       const title=(hot?'快捷键 '+((i+1)%10):'背包 '+(i+1))+'　'+(a?a[1]+(a[5]?' '+a[5]:''):'空位');
       return '<button type="button" data-cell="'+i+'" aria-label="'+title+'" aria-pressed="'+active+'"'+
        (id?' data-go="bag-'+id+'"':'')+' style="--tone:'+(a?.[3]||'#647b8f')+'" class="pkCell'+(hot?' quick':'')+
        (active?' current':'')+(!id?' vacant':!a[6]?' spent':'')+'">'+pin+
        (a?'<i>'+glyph(a[0])+'</i><em>'+a[2]+'</em>':'')+'</button>'
    }).join('')
 }
 function exchange(g,i,j){
    if(i===j||!g.packCells[i]||j<0||j>=40)return;
    const box=g.packCells;
    [box[i],box[j]]=[box[j],box[i]];g.packOrder++;
    $('packGrid').innerHTML=cells(g);
    showInfo(g,j);syncBelt(g);
    const a=$('packGrid').children[j];
    a.classList.add('landed');a.focus({preventScroll:true});
    put('packStatus','已移动到'+(j<10?'快捷键 '+((j+1)%10):'第 '+(j+1)+' 格'))
 }
 function bindGrid(g){
    const grid=$('packGrid'),target=e=>e.target.closest('[data-cell]');
    function begin(e){
       if(drag||gate!=='pack'||e.button!==0||e.isPrimary===false)return;
       const source=target(e);recentDrag=false;
       if(!source)return;
       const i=+source.dataset.cell;
       showInfo(g,i);
       if(!g.packCells[i])return;
       drag={pid:e.pointerId,source,i,x:e.clientX,y:e.clientY,to:null,ghost:null};
       try{source.setPointerCapture(e.pointerId)}catch{}
    }
    function move(e){
       if(!drag||drag.pid!==e.pointerId)return;
       const d=drag,x=e.clientX,y=e.clientY;
       if(!d.ghost){
          if(hypot(x-d.x,y-d.y)<6)return;
          d.source.classList.add('inTransit');
          const ghost=d.ghost=document.createElement('div');
          ghost.className='packGhost';ghost.innerHTML=d.source.querySelector('i').innerHTML;
          ghost.style.color=d.source.style.getPropertyValue('--tone');
          ghost.setAttribute('aria-hidden','true');$('sheet').append(ghost)
       }
       e.preventDefault();
       d.ghost.style.transform='translate3d('+(x-29)+'px,'+(y-37)+'px,0) rotate(-7deg)';
       const hit=document.elementFromPoint(x,y)?.closest('[data-cell]');
       if(hit!==d.to){
          d.to?.classList.remove('arrive');
          d.to=hit&&grid.contains(hit)?hit:null;
          d.to?.classList.add('arrive')
       }
    }
    grid.addEventListener('pointerdown',begin);
    grid.addEventListener('pointermove',move);
    grid.addEventListener('pointerup',e=>{
       if(!drag||drag.pid!==e.pointerId)return;
       move(e);
       const d=drag;
       resetDrag();
       if(d.ghost){
          e.preventDefault();recentDrag=true;swap=-1;
          if(d.to)exchange(g,d.i,+d.to.dataset.cell)
       }
    });
    grid.addEventListener('pointercancel',resetDrag);
    grid.addEventListener('lostpointercapture',resetDrag);
    grid.addEventListener('click',e=>{
       const el=target(e);
       if(!el)return;
       if(recentDrag&&e.detail!==0){recentDrag=false;e.preventDefault();e.stopPropagation();return}
       if(swap>=0){
          e.stopPropagation();const i=swap;swap=-1;
          grid.children[i].classList.remove('arrive');exchange(g,i,+el.dataset.cell)
       }
    },true);
    grid.addEventListener('pointerover',e=>{
       const el=target(e);if(el&&!drag)showInfo(g,+el.dataset.cell)
    });
    grid.addEventListener('focusin',e=>{const el=target(e);if(el)showInfo(g,+el.dataset.cell)});
    grid.addEventListener('keydown',e=>{
       const el=target(e);if(!el)return;
       const i=+el.dataset.cell,shift={ArrowRight:1,ArrowLeft:-1,ArrowUp:-10,ArrowDown:10}[e.code];
       if(shift){
          e.preventDefault();e.stopPropagation();grid.children[(i+shift+40)%40].focus()
       }else if(e.code==='Space'||e.code==='Escape'&&swap>=0){
          e.preventDefault();e.stopPropagation();if(e.repeat)return;
          if(swap<0){
             if(g.packCells[i]){swap=i;el.classList.add('arrive');put('packStatus','按方向键选择位置，再按空格交换')}
          }else{
             const a=swap;swap=-1;grid.children[a].classList.remove('arrive');
             if(e.code!=='Escape')exchange(g,a,i)
          }
       }
    });
    grid.addEventListener('contextmenu',e=>e.preventDefault())
 }
 function open(tab=0){
    const g=guard;if(!g||g.ended||gate&&!['pack','pause','fleet'].includes(gate))return;
    resetDrag();recentDrag=false;swap=-1;
    refresh(g);g.packNews=false;
    const bag=g.packCells,n=bag.filter(id=>id&&(id!=='pact'||Firefriend.ready(g))).length;
    const note=touchUI?'轻点使用，按住拖动换位':'点击使用，拖动换位';
    const title=vehicle?'下车后可放置载具和建筑':'第一排同步快捷栏';
    openSheet('pack','<section class="packWindow" aria-label="随身背包">'+
      '<header><div class="packMark">'+glyph('bag')+'</div><h2>随身背包</h2><span class="packCount">'+n+'<small> / 40</small></span><button id="packClose" data-go="resume" aria-label="收起背包">收起'+(touchUI?'':' <kbd>I</kbd>')+' <span>⌄</span></button></header>'+
      '<div class="packCaption"><b>快捷栏</b><span id="packStatus" aria-live="polite">'+note+'</span></div>'+
      '<div id="packGrid" aria-label="4 行 10 列">'+cells(g)+'</div>'+
      '<div id="packDetail" aria-live="polite"></div>'+
      '<footer><span>'+title+'</span><button data-go="bag-site-32"'+(vehicle||playing(g)?' disabled':'')+'>滨河空地 ↗</button><button data-go="boost">'+(g.rushMode?'恢复常规进度':touchUI?'火力全开':'火力全开　F2')+'</button></footer></section>');
    bindGrid(g);
    const idx=tab===1?bag.indexOf(g.planPick===1?'plan-1':'slot-5'):tab===2?bag.indexOf('car-'+g.stockPick):bag.indexOf(selected(g));
    showInfo(g,idx<0?0:idx);paint(g);OrbView.paint()
 }
 function action(key){
    if(!guard||gate!=='pack')return;
    if(key.startsWith('bag-tab-')){open(+key.split('-')[2]);return}
    const id=key.slice(4);
    if(id==='site-32'||guard.packCells.includes(id))choose(guard,id,true)
 }
 document.querySelector('.packExtra').onclick=()=>open();
 function actionPrimary(){if(guard)choose(guard,'path-pulse')}
 return {open,action,paint,pick,wheel,shortcut,resetDrag,selected,actionPrimary}
})();
function openBag(tab){Pack.open(tab)}
function bagAction(action){Pack.action(action)}
