// One real UI path for the disposable WebView2 tests in both modes.
// Read ownership, then use the number key bound to the item, or the bag.
// Never assign a cell, orbMode, slot or selection to make a throw succeed.
function equipTestItem(id){
  const row=guard.packCells,index=row.indexOf(id);
  if(gate||paused||index<1||index===9||row.lastIndexOf(id)!==index)
    throw Error('Unavailable item '+JSON.stringify({id,index,gate,paused,items:row}));
  const tap=digit=>{
    for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{
      code:'Digit'+digit,key:String(digit),bubbles:true,cancelable:true
    }))
  };
  const key=index<9?index+1:0;
  // Acquiring a companion auto-selects it. Selecting that same orb again
  // must prove the shortcut actually works rather than accept a no-op.
  if(Pack.selected(guard)===id){
    tap(1);
    if(OrbTeam.held()||Pack.selected(guard)!=='slot-4')
      throw Error('Cannot switch from the held item to fists');
  }
  const hot=$('belt').children[index];
  if(key){
    if(hot?.dataset.item!==id)throw Error('Shortcut differs from the first inventory row');
    tap(key)
  }else{
    tap(0);
    const cell=$('packGrid')?.querySelector('[data-go="bag-'+id+'"]');
    if(gate!=='pack'||!cell||cell.disabled||Number(cell.dataset.cell)!==index)
      throw Error('Missing owned item in bag '+JSON.stringify({id,index,gate}));
    cell.scrollIntoView({block:'nearest',inline:'nearest'});
    const r=cell.getBoundingClientRect();
    if(r.width<=0||r.height<=0||!cell.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
      throw Error('Item hidden in the bag '+id);
    cell.click()
  }
  if(gate||paused||Pack.selected(guard)!==id||key&&hot.getAttribute('aria-pressed')!=='true')
    throw Error('Wrong held item '+JSON.stringify({id,key,index,gate,paused,selected:Pack.selected(guard)}));
  return {id,index,key}
}
function equipTestOrb(id='orb-empty'){
  const input=equipTestItem(id),selection=id==='orb-empty'?-1:Number(id.slice(4));
  if(!OrbTeam.held()||OrbTeam.selection!==selection)
    throw Error('Wrong held orb '+JSON.stringify({id,selected:OrbTeam.selection,held:OrbTeam.held()}));
  return input
}

// Three cells are only the initial roster. Fill the real carrying capacity
// with individually owned fishing catches, using the usual award path.
function loadTestOrbBag(expect){
  let samples=0;
  while(Pack.roomFor(guard)){
    const kind=++samples%2?'fish1':'fish2';
    expect(samples<=64&&OrbTeam.fish(kind,kind==='fish1'?0x29aaff:0xff9900),'A real catch occupies a free cell')
  }
  const items=OrbTeam.slots.slice();
  expect(items.length>3&&new Set(items).size===items.length&&items.every((o,i)=>o&&guard.packCells.includes('orb-'+i)),
    'Each captured fish has its own inventory cell beyond slot three');
  expect(!OrbTeam.free()&&!OrbTeam.fish('fish2',0xff9900),'Reject a further catch at capacity');
  return items
}
