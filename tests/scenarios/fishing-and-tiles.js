  function reelByHud(button) {
    let held=false,prev=NaN;
    for(let i=0;i<1930 && $('fishActions').hidden;i++){
      if(!$('fishBand').hidden){
        const bar=parseFloat($('fishZone').style.bottom), fish=parseFloat($('fishIcon').style.bottom);
        const want=bar+8.4*(bar-(prev||bar))<fish+1;
        if(want!==held)button(held=want);
        prev=bar;
      }
      Angling.step(1/60);
    }
    if(held)button(false);
    expect(!$('fishResult').hidden,'Successful reel using the HUD');
  }

  // A newly placed table and the bank beneath it occupy the same spot but
  // are different actions. Paint the new target before pressing its key.
  function useFishingStop(table=null){
    draw();
    const stop=nearestStop();
    expect(table?stop?.o===table:stop?.kind==='fish','Wrong bank or table at interaction');
    if(touchUI)return click(point($('mobTalk')).el);
    const key=SceneKeys.label('main');
    expect(/^[EFRTG]$/.test(key)&&SceneKeys.projects('stop',stop),'Missing shortcut for '+stop.kind);
    tap('Key'+key)
  }

  function tableRound() {
    const g=guard, wallet=Mahjong.money(g), find=k=>document.querySelector('[data-ma="'+k+'"]');
    function act(k){
      const btn=find(k);
      expect(btn&&!btn.disabled,'Unavailable table action '+k);
      btn.scrollIntoView({block:'nearest'});click(point(btn).el);
    }
    const tile=id=>document.querySelector('[data-tile="'+id+'"]');
    const pick=id=>{
      const button=tile(id);
      if(button.offsetWidth)click(point(button).el);
      else {
        const p=Mahjong.locations().find(p=>p.id===id);
        const hit=document.elementFromPoint(p.x,p.y);
        expect(hit?.id==='teaRoom','3D hand covered by '+(hit?.id||hit?.className));
        hit.dispatchEvent(new MouseEvent('click',{clientX:p.x,clientY:p.y,bubbles:true,cancelable:true}));
      }
      expect(tile(id)?.getAttribute('aria-pressed')==='true','Tile selection '+id);
    };
    expect(wallet===200000&&gate==='mahjong'&&document.querySelector('.teaBank'),'Initial wallet');
    for(const unit of [1,2,5,10,20]){
      act('unit'+unit);
      expect(find('unit'+unit).getAttribute('aria-pressed')==='true','Pick stake '+unit);
    }
    act('go');Mahjong.step(.42);
    expect(Mahjong.info()?.actors===4&&Mahjong.info().tiles===108&&Mahjong.info().moving>0,'Deal four 3D hands');
    Mahjong.step(1.52);Mahjong.step(.5);
    const hand=Mahjong.locations();
    expect(hand.length===14&&Mahjong.state().wall===55&&Mahjong.state().stage==='swap'&&
      document.querySelectorAll('.teaSeat').length===4,'Dealer hand and wall');
    if(touchUI&&W/H<=.8){
      const pad=$('teaTiles');
      expect(pad.children.length===14&&pad.firstElementChild.offsetWidth>=36&&pad.firstElementChild.offsetHeight>=32,
        'Portrait tile controls too small');
      for(const button of pad.children)point(button);
    }
    const sets=[0,1,2].map(s=>hand.filter(p=>BloodBattle.suit(p.id)===s));
    const swap=sets.find(set=>set.length>=3).slice(0,3);
    pick(swap[0].id);Mahjong.step(.12);
    expect(find('swap').disabled&&tile(swap[0].id).disabled===false,'One tile cannot be exchanged');
    pick(swap[1].id);pick(swap[2].id);
    act('swap');Mahjong.step(.61);
    expect(Mahjong.state().stage==='missing','Exchange three matching suits');
    act('lack0');Mahjong.step(.61);
    const id=+document.querySelector('[data-tile]:not(:disabled)').dataset.tile;
    pick(id);act('out');Mahjong.step(.21);
    expect(Mahjong.state().stage==='reply'&&Mahjong.locations().length===13&&Mahjong.info().moving,'Animated discard');
    act('exit');act('back');
    expect(Mahjong.state().stage==='reply'&&!Mahjong.state().paid,'Cancel early exit');
    act('exit');act('settle');Mahjong.step(.45);
    const end=Mahjong.state();
    expect(end.paid&&end.stage==='end'&&end.delta%20===0&&g.teaChips===wallet+end.delta&&
      document.querySelectorAll('.teaPanel li').length===4,'Four-seat result paid once');
    act('again');
    expect(!Mahjong.state()&&!Mahjong.info()&&g.teaChips===wallet+end.delta,'Clear round before restart');
    act('go');Mahjong.step(2.2);
    expect(Mahjong.state().stage==='swap'&&Mahjong.info().tiles===108&&Mahjong.locations().length===14,'Re-deal');
    act('exit');act('settle');
    const second=Mahjong.state();
    act('leave');
    expect(!gate&&!paused&&!Mahjong.info()&&g.teaChips===wallet+end.delta+second.delta&&
      !document.querySelector('.teaBank')&&!document.body.classList.contains('playingTiles'),'Release table controls');
    cool=0;
    const placed=Angling.near()?.o;
    expect(placed&&!placed.houseTable,'Return to placed table before retrieval');
    useFishingStop(placed);
    act('retrieve');
    expect(!gate&&g.mahjong===1&&Angling.near()?.kind!=='table','Retrieve after play');
    draw();
    expect(g.slot===5&&g.planPick===2&&Pack.selected(g)==='plan-2','Retrieve into hand without placing');
    return {tiles:108,rounds:2,bank:g.teaChips};
  }

  function angling() {
    beginGame(false,0,true); closeSheet(false); leaveLook(false);
    const g=guard;
    stand(-242,.05,340,0);
    expect(!Angling.near(),'Inland casts');
    player.a=PI;
    expect(Angling.near()?.kind==='fish','Unmarked shore cast');
    tap('Escape'); action('page-travel'); click($('sheet').querySelector('[data-site="22"]'));click($('travelBtn'));
    const p=Angling.near();
    expect(p?.westView && p.x<player.x && abs(p.z-player.z)<.1,'Bridge sight line');
    const button = pressed => window.dispatchEvent(new KeyboardEvent(pressed?'keydown':'keyup',{code:'Space',bubbles:true,cancelable:true}));
    // Read only the public HUD. Simulate a real hold/release based on bar speed.
    const reel=()=>reelByHud(button);
    cool=0; useFishingStop();
    expect(gate==='angling' && $('fishHold'),'Start fishing');
    reel();
    expect($('fishTitle').textContent==='恭喜获得麻将桌' && g.mahjong===1 &&
      g.packCells.includes('plan-2'),'Table award');
    click($('fishLeave'));
    expect(!gate && g.slot===5 && g.planPick===2 && !placeSpot(g,placementRay(g)).err,'Usable table preview');
    cool=0; placeLatch=false; placeItem(placementRay(g));
    expect(g.mahjong===0 && Angling.near()?.kind==='table','Place on bridge');
    const placed=Angling.near().o, at={x:player.x,y:player.y,z:player.z,a:player.a};
    cool=0; useFishingStop(placed);
    expect(gate==='mahjong'&&!!document.querySelector('[data-ma="go"]'),'Sit at the placed table');
    const seats=tableRound();
    stand(-242,.05,340,PI); g.hp=40; cool=0; useFishingStop();
    expect(gate==='angling','Bank after bridge');
    reel();
    expect(g.hp>40 && g.creel.size===2,'Distinct catch restores health');
    click(point($('fishTag')).el);
    expect(!$('fishPages').hidden && $('fishPins').children.length===14,'3D catch log');
    click(point($('fishPages').querySelector('[data-page="-1"]')).el);
    expect($('fishTitle').textContent==='麻将桌' && g.mahjong===1,'Browse without granting duplicate items');
    tap('Escape');
    expect(gate==='angling' && $('fishPages').hidden && $('fishLeave').textContent==='收竿','Return from catch log');
    click($('fishAgain'));
    for(let i=0;i<1910 && $('fishActions').hidden;i++)Angling.step(1/60);
    expect($('fishResult').hidden && !$('fishActions').hidden && g.creel.size===2,'Escape without reward');
    tap('Escape');
    expect(!gate && !paused && !document.body.classList.contains('casting'),'Release controls');
    // Re-use the recovered table on the same bridge, turned 90 degrees.
    stand(at.x,at.y,at.z,at.a);
    Angling.place(g,{x:placed.x,y:placed.y-.42,z:placed.z,theta:placed.face+HPI});
    sim+=.5;draw();draw();
    const table=Angling.near()?.o;
    expect(placed.dead&&table?.fixture&&table!==placed&&table.draw.length===14&&table.fracture==='wood',
      'One new frame, four legs and two panels without duplicate contacts');
    const {x,y,z}=table,only=o=>o!==table;
    const through=scanRay(V(x,y-.17,z+1),V(0,0,-1),2,false,true,only);
    const leg=scanRay(V(x+.533,y-.17,z+1),V(0,0,-1),2,false,true,only);
    const top=()=>scanRay(V(x,y+1,z),V(0,-1,0),1.3,false,true,only);
    expect(!through.o&&leg.o===table&&top().o===table&&abs(top().p.y-y-.3755)<.001,
      'Table legs and felt must have distinct hit surfaces with empty space below');
    const hit=top().p;
    strain(hit,.1,5,true);
    const chunks=()=>rubble.filter(b=>b.material==='wood'&&blip(b,table)<1.6).length;
    const count=chunks();
    expect(count>1&&table.dead&&!top().o&&Angling.near()?.kind!=='table'&&obAt(x,y-.42,z,.2,1.4)!==table,
      'Table still visible or blocking after a direct hit, or missing wood');
    strain(hit,.1,5,true);draw();
    expect(count===chunks()&&g.mahjong===0,'A second hit duplicated pieces or restored inventory');
    return {species:g.creel.size,hp:g.hp,table:g.mahjong,seats,wood:count};
  }
