  const cell = i => $('sheet').querySelector('button[data-cell="'+i+'"]');
  function point(el) {
    const box=el.getBoundingClientRect();
    const x=round(box.left+box.width/2), y=round(box.top+box.height/2);
    const hit=document.elementFromPoint(x,y);
    expect(box.width && box.height && el.contains(hit),
      (el.id || 'Cell '+el.dataset.cell)+' covered by '+(hit?.id || hit?.tagName));
    return {el,x,y};
  }
  function grid() {
    const cells=$('sheet').querySelectorAll('button[data-cell]');
    expect(gate==='pack' && cells.length===40 && guard.packCells.length===40, 'Missing 40-slot bag');
    const pos=Array.from(cells,el=>point(el));
    expect(pos.every(({el,x,y},i)=>+el.dataset.cell===i &&
      abs(y-pos[i-i%10].y)<=1 && abs(x-pos[i%10].x)<=1 &&
      (i%10===0 || x>pos[i-1].x) && (i<10 || y>pos[i-10].y)), 'Bag must have four rows of ten');
  }
  function dragCell(i,j,pointerType='mouse',cancel=false) {
    const from=point(cell(i)), to=point(cell(j)), expected=guard.packCells.slice();
    const send = (type,p,buttons) => from.el.dispatchEvent(new PointerEvent(type,{
      pointerType,pointerId:13,isPrimary:true,button:0,buttons,
      clientX:p.x,clientY:p.y,bubbles:true,cancelable:true
    }));
    send('pointerdown',from,1);
    send('pointermove',{x:(from.x+to.x)/2,y:(from.y+to.y)/2},1);
    send('pointermove',to,1);
    send(cancel?'pointercancel':'pointerup',to,0);
    if (!cancel&&!([0,9].includes(i)||[0,9].includes(j))) [expected[i],expected[j]]=[expected[j],expected[i]];
    expect(gate==='pack' && expected.every((token,k)=>guard.packCells[k]===token &&
      cell(k).dataset.go===(k===9?'resume':token?'bag-'+token:undefined)), pointerType+' drag '+i+' to '+j);
    expect(expected.slice(0,10).every((token,k)=>$('belt').children[k].dataset.item===(token || '')),
      'Hotbar out of sync with first row');
  }
  function pack() {
    beginGame(false,0,true); closeSheet(false); leaveLook(false); draw();
    const g=guard, belt=$('belt'), start=['slot-4','path-pulse','slot-2','slot-1','slot-5',
      'car-4','car-6','car-16','car-17',null,'slot-3','slot-6'];
    start[12]='plan-1';start[13]='orb-empty';start[19]='pact';
    expect(g.packCells?.length===40 && g.packCells.every((token,i)=>token===(start[i] ?? null)),
      'Initial inventory and shortcuts');
    const pick = (digit,slot,id) => {
      tap('Digit'+digit);
      const btn=belt.children[(digit+9)%10];
      expect(!gate && g.slot===slot && (id===undefined || sizeOf(g).id===id) &&
        btn.getAttribute('aria-pressed')==='true', 'Wrong item on key '+digit);
    };
    for (const [i,slot] of [4,0,2,1,5,7,8,8,8].entries())
      pick(i+1,slot,i<5 ? undefined : Number(start[i].slice(4)));
    tap('Digit0');
    grid();
    const clock=sim,shots=g.shots,back=getComputedStyle($('sheet'));
    stepGame(.08,false);
    expect(liveOverlay()&&sim>clock&&back.backdropFilter==='none'&&back.backgroundImage==='none'&&back.backgroundColor==='rgba(0, 0, 0, 0)','The street keeps running without a backdrop');
    const equipped=(i,slot)=>expect(gate==='pack'&&g.slot===slot&&cell(i).matches('.current[aria-pressed=true]')&&belt.children[i].matches('.active[aria-pressed=true]'),'Window keeps its first row and HUD in sync at '+i);
    tap('Digit1');equipped(0,4);expect(!g.orbMode,'Key 1 must always equip fists');
    click(point(cell(1)).el);equipped(1,0);
    click(point(belt.children[0]).el);equipped(0,4);
    tap('Numpad3');equipped(2,2);
    expect(!!$('wearBench').querySelector('[data-wear="gun"].filled')&&g.shots===shots&&!handFire&&!aiming,'Quick equip must not fire through the window');
    expect(cell(19).dataset.go==='bag-pact' && cell(19).textContent.includes('锁'), 'Locked dragon slot');
    click(point(cell(19)).el);
    expect(gate==='pack' && !g.emberPact && !parkedRigs.some(c=>c.wyrm), 'Early dragon summon');
    dragCell(1,18,'mouse',true); // Cancelling a gesture must keep the item.
    dragCell(0,18);dragCell(1,9);dragCell(2,0); // pinned controls
    dragCell(1,18);dragCell(18,3);dragCell(18,1);
    dragCell(2,17); // Leave an actual opening between two items.
    tap('Digit1');equipped(0,4);
    tap('Digit2');equipped(1,1);
    tap('Digit0');expect(!gate,'Key 0 closes a live inventory');
    pick(1,4);pick(4,0);pick(2,1);
    click(belt.querySelector('[data-slot="0"]'));
    expect(g.slot===4&&!g.orbMode&&!gate,'Fixed fist on HUD');
    const wheel = deltaY => canvas.dispatchEvent(new WheelEvent('wheel',{deltaY,bubbles:true,cancelable:true}));
    wheel(120);
    expect(g.slot===1 && !gate, 'Wheel follows the moved tool');
    wheel(120);
    expect(g.slot===0 && g.path==='pulse', 'Wheel must skip empty slots');
    wheel(-120);
    expect(g.slot===1 && !gate, 'Reverse wheel order');
    click(point($('packToggle')).el);
    dragCell(3,39);
    click(point(cell(39)).el);
    expect(!gate && g.slot===0 && g.path==='pulse', 'Select from last row');
    tap('KeyI');
    expect(gate==='pack' && cell(39)?.dataset.go==='bag-path-pulse', 'Moved item lost after reopen');
    tap('KeyI');
    expect(!gate && g.trial===20 && !g.placements, 'Moving items should not consume them');
    return {cells:g.packCells.length, first:g.packCells[0], last:g.packCells[39]};
  }

  function drops() {
    beginGame(false,0,true); closeSheet(false); leaveLook(false);
    const g=guard;
    g.roll=833;
    tap('KeyJ');
    expect(g.phase==='swarm' && !gate, 'Start challenge for drop test');
    const step=() => {
      sim+=.05; now+=.05; battleTick(.05);
      if (gate || paused || hudPause || g.ended) throw Error('Pickup interrupted play: '+(gate || g.ended || 'pause'));
    };
    const gather = group => {
      for (let i=0; i<40 && group.some(p=>cargo.includes(p)); i++) step();
      expect(group.every(p=>p.taken && !cargo.includes(p)), 'Nearby drops were not collected');
      const gained=group.filter(p=>p.k==='gear'||p.k==='planV').map(p=>(p.k==='gear'?'path-':'car-')+p.val);
      if(gained.length)expect(gained.includes(Pack.selected(g))&&g.packCells.slice(1,9).includes(Pack.selected(g)),
         'Pickup must be selected in a movable shortcut');
    };
    const reward = kind => {
      const n=spawnMob('web',player.x+4,player.z);
      for (let i=0; i<20 && n.spawn>.24; i++) step();
      const id=g.dropID, before=g.gained;
      wound(n,n.top*10);
      const pile=cargo.filter(p=>p.id>id), p=pile.find(p=>p.k===kind), xp=pile.find(p=>p.k==='xp');
      expect(n.dead && p && xp?.val>0, 'Missing '+kind+' or XP on kill '+g.kills);
      expect(!p.moving && !p.taken && Number.isFinite(p.y) && hypot(p.x-n.x,p.z-n.z)<1.4,
        'Missing physical '+kind+' at enemy');
      if (kind==='gear') expect(!g.unlocked[p.val], 'Prefer a new equipment path before upgrading');
      else expect(!g.stock[p.val] && !g.rideRanks[p.val], 'Prefer an unowned vehicle');
      draw();
      for (let i=0; i<4; i++) step();
      expect(cargo.includes(p) && !p.moving && g.gained===before, 'Drop collected before it appeared');
      gather([p,xp]);
      expect(g.gained>=before+xp.val, 'XP pickup did not grant experience');
      if (kind==='gear') expect(g.unlocked[p.val]===p.rank, 'Equipment rank after pickup');
      else expect(g.stock[p.val]===1 && g.rideRanks[p.val]===1, 'Initial vehicle key and rank');
      return p;
    };
    const first=reward('gear'), car=reward('planV');
    // The same family can yield more than one item. Prefer missing types.
    expect(reward('gear').val!==first.val && reward('planV').val!==car.val, 'Early repeat');
    const id=car.val, key=first.val;
    // Inject repeats through the real drop path, leaving pickup and upgrades untouched.
    gather([dropAt(player,'gear',key),dropAt(player,'planV',id)]);
    expect(g.unlocked[key]===first.rank+1 && g.rideRanks[id]===2 && g.stock[id]===2, 'Repeat upgrade');
    const level=g.level, maxRank=arsenal[key].hi;
    gather([dropAt(player,'xp',needXP(level)),
      ...Array.from({length:4},()=>dropAt(player,'planV',id)),
      ...Array.from({length:maxRank-first.rank},()=>dropAt(player,'gear',key))]);
    expect(g.unlocked[key]===maxRank, 'Repeated equipment did not reach its own cap');
    expect(g.level>level && g.xp<needXP(g.level), 'XP must level up without choices');
    expect(g.rideRanks[id]===5 && g.stock[id]===6, 'Vehicle rank cap and extra keys');
    click($('packToggle'));
    for (const token of ['path-'+key,'car-'+id])
      expect(g.packCells.filter(v=>v===token).length===1, 'Missing or duplicated cell '+token);
    action('bag-path-'+key);
    if(gate==='pack')tap('Digit0');
    expect(!gate && g.path===key && g.gear.rank===g.unlocked[key], 'Equip the upgraded pickup');
    return {kills:g.kills, level:g.level, gear:key, rank:g.gear.rank, vehicle:id, keys:g.stock[id]};
  }
