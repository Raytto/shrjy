  function touch() {
    // Every button must receive the centre of its own hit area, even after the HUD reflows.
    const pointer = (el,type,x,y) => el.dispatchEvent(new PointerEvent(type,{
      pointerType:'touch',pointerId:9,isPrimary:true,clientX:x,clientY:y,bubbles:true,cancelable:true
    }));
    const target = id => point($(id));
    const press = id => {
      const {el,x,y}=target(id);
      pointer(el,'pointerdown',x,y); pointer(el,'pointerup',x,y);
    };
    const cover=$('landscapeGate');
    if(innerWidth<=innerHeight||innerWidth<560){
      expect(window.parkViewport.blocked&&!cover.hidden&&$('landscapeTitle').textContent==='请用横屏','Portrait prompt');
      expect(cover.contains(document.elementFromPoint(innerWidth/2,innerHeight/2)),'Viewport guard behind play surface');
      const before=gate;
      tap('KeyM');pointer(canvas,'pointerdown',W/2,H/2);pointer(canvas,'pointerup',W/2,H/2);
      expect(before===gate&&!pressed.size&&!handFire,'Input leaked through orientation guard');
      return {blocked:true,w:innerWidth,h:innerHeight}
    }
    expect(!window.parkViewport.blocked&&cover.hidden&&!gate&&!paused&&$('sheet').hidden,'Landscape can resume');
    pointer(canvas,'pointerdown',W/2,H/2); pointer(canvas,'pointercancel',W/2,H/2);
    draw();
    expect(touchUI && !mouseMode, 'Did not switch to touch');
    // The long wayfinding label must stay reachable beside the controls.
    const move=(x,y,duration)=>{
       const stick=target('stick');
       pointer(stick.el,'pointerdown',stick.x+x*50,stick.y+y*50);
       for(let i=0;i<round(duration*100)&&Subway.active();i++)Subway.step(.01);
       pointer(stick.el,'pointercancel',stick.x,stick.y);draw()
    };
    Subway.startAt({i:16,j:0});draw();
    expect($('metroGate').disabled,'Keep the entrance while on its stairs');
    move(0,-1,3.3);
    for(const name of ['A口','B口','C口','D口']){
      const gate=target('metroGate').el,box=gate.getBoundingClientRect();
      const title=$('metroPanel').querySelector('header').getBoundingClientRect();
      expect(gate.textContent.includes(name)&&box.left>=0&&box.right<=innerWidth&&
        (box.left>=title.right||box.top>=title.bottom),'Tap Xinglong Lake '+name);
      click(gate);draw()
    }
    expect($('metroGate').textContent.includes('A口'),'Wrap to the first metro gate');
    Subway.reset();
    Subway.startAt({i:3,j:0});draw();
    const toPlatform=52.65/footPace(true);
    move(0,-1,toPlatform);
    // The train timetable runs independently of the player's pace.
    for(let i=round(toPlatform*100);i<927;i++)Subway.step(.01);
    draw();
    expect(Subway.locateFloor().zone==='platform','Walk through station to platform');
    for(const id of ['metroExit','metroSouth','metroNorth','metroGo'])target(id);
    move(1,0,6.4);
    expect($('metroExit').hidden,'Walk aboard with the street thumbstick');
    for(let i=0;i<610;i++)Subway.step(.01);
    draw();click(target('metroGo').el);
    for(let i=0;i<1470;i++)Subway.step(.01);
    draw();
    expect(!$('metroExit').hidden&&$('metroName').textContent==='世纪城','Touch exit at destination');
    click(target('metroExit').el);move(0,-1,abs(Subway.locateFloor().x)/footPace(true));
    expect(abs(Subway.locateFloor().x)<1.45,'Walk to central stairs');
    click(target('metroExit').el);move(0,-1,10);
    expect(!Subway.active()&&Subway.near()?.i===2,'Walk back up to the street by touch');
    syncUI();draw();
    challengeHint();
    drawBattleHUD();updateSites();
    click(point($('map')).el);
    expect(gate==='map'&&atlasView.marks.length,'Tap minimap on a small screen');
    const mark=atlasView.marks.find(m=>m.p.kind==='race')||atlasView.marks[0];
    mapTap(mark,true);
    expect($('placeTitle').textContent===mark.p.d.name&&!$('travelBtn').disabled,'Tap an icon to reveal its travel button');
    for(const id of ['travelBtn','pinBtn','atlasClose','mapPick','mapLocate','mapPlus'])point($(id));
    click(point($('mapSearch')).el);
    const field=$('roadName');field.value='天府立交';field.dispatchEvent(new Event('input'));
    const match=Array.from($('roadMatches').children).find(row=>row.textContent.includes('天府立交'));
    expect(match&&!$('roadSearch').hidden,'Missing touch road search');
    click(point(match).el);expect(atlasChoice===1700&&$('roadSearch').hidden,'Touch road result');
    point($('driveHere'));point($('mapTour'));point($('canFly'));
    click($('mapLocate'));
    click($('mapPick'));
    const view=atlasView.view;
    mapTap({x:view.w*.56,y:view.h*.47},true);
    expect(AtlasPlaces.site(atlasChoice)?.custom&&!$('travelBtn').disabled,'Tap to choose a custom point');
    click(point($('atlasClose')).el);expect(!gate&&!paused,'Cancel touch travel');
    openMenu();
    for(const el of $('sheet').querySelectorAll('button'))point(el);
    action('page-travel');expect(gate==='map'&&$('atlasCanvas').clientHeight>95,'Touch travel map');click(point($('atlasClose')).el);
    action('page-controls');expect($('sheet').textContent.includes('触屏操作'),'Touch help');
    action('page-main');action('resume');expect(!gate&&!paused&&touchUI,'Touch menu resume');
    // Use the actual mobile hit boxes in English as well. No shot may leak
    // from the same touch that is pressing a rep or holding Boost.
    try{
      openMenu();draw();click(point($('sheet').querySelector('[data-language]')).el);draw();
      expect(window.parkLanguage.en&&$('playNow').innerText.includes('Resume'),'Touch language switch');
      for(const el of $('sheet').querySelectorAll('button'))point(el);
      action('resume');draw();
      const shots=guard.shots;
      for(const kind of ['spin','yoga']){
        const p=parkStops.find(p=>p.kind===kind&&p.title.includes('D4'));
        stand(p.px,p.py??.04,p.pz,atan2(p.x-p.px,p.pz-p.z));player.p=-.16;cool=0;
        viewCamera(.2);syncUI();draw();click(target('mobTalk').el);stepGame(.18);draw();UI.refresh($('hud'));
        const q=player.stool;
        expect(q?.mode===kind&&$('mobTalk').textContent==='Finish','Touch '+kind+' label '+$('mobTalk').textContent);
        const {el,x,y}=target('fireTouch');
        expect(el.dataset.fit&&!/[一-龥]/.test(el.dataset.fit),'Touch button '+el.dataset.fit);
        const slow=q.speed;pointer(el,'pointerdown',x,y);stepGame(1.24);
        const fast=q.speed;pointer(el,'pointerup',x,y);stepGame(.68);
        expect((kind==='spin'?(fast>slow*1.6&&q.speed<fast):q.effort===1)&&guard.shots===shots,'Touch '+kind+' response');
        click(target('mobTalk').el);stepGame(.1);draw();
        expect(!player.stool&&!handFire,'Touch finish '+kind)
      }
    }finally{window.parkLanguage.set(false)}
    warpDistrict(22); stepGame(.22,false); syncUI(); draw();
    click(target('mobTalk').el);
    expect(gate==='angling','Mobile fishing prompt');
    for(let i=0;i<62;i++)Angling.step(1/60);
    press('fishHold');
    click(target('fishBack').el);
    expect(!gate && !paused && guard.trial===20,'Touch casting closed');
    cool=0;draw();click(target('mobTalk').el);
    reelByHud(down=>pointer($('fishHold'),down?'pointerdown':'pointerup',W/2,H*.84));
    click(target('fishLeave').el);
    expect(guard.planPick===2&&guard.mahjong===1,'Touch preview after fishing');
    cool=0;placeLatch=false;press('fireTouch');draw();
    expect(!guard.mahjong&&Angling.near()?.kind==='table','Place table from touch controls');
    cool=0;click(target('mobTalk').el);
    const seats=tableRound();
    const cards=Angling.tables.find(t=>t.houseTable&&t.cards);
    stand(cards.x,.127,cards.z-2.23,PI);cool=0;stepGame(.13);
    const dd=checkCardTable({draw,expect,tap,click,point});
    // A successful placement returns to the pistol. Re-select the original
    // slot before the existing backpack drag and ammunition trial.
    click(point($('belt').children[2]).el);
    expect(guard.slot===2&&guard.trial===20,'Return to pre-cast toolbar selection');
    warpDistrict(0); stepGame(.22,false); syncUI(); draw();
    click(target('packToggle').el);
    grid();
    dragCell(0,12,'touch');dragCell(12,0,'touch');
    dragCell(1,12,'touch');dragCell(12,1,'touch');
    dragCell(1,9,'touch');
    click(target('packClose').el);
    for (const id of ['stick','leap','mobBoard','fireTouch','swapBuild']) target(id);
    challengeHint();
    click(target('packToggle').el);
    dragCell(9,1,'touch');
    click(target('packClose').el);
    expect(!gate && !paused && guard.slot===2 && guard.trial===20, 'Touch drag leaked into gameplay');
    for (const id of ['stick','leap','mobBoard','fireTouch','swapBuild']) target(id);
    press('leap'); stepGame(.14,false); press('leap'); stepGame(.04,false);
    syncUI(); draw();
    expect(player.fly, 'Double tapping jump did not start flight');
    const down=target('descend'), tip=$('centerTip').getBoundingClientRect();
    expect(!tip.height || down.y<tip.top || down.y>tip.bottom || down.x<tip.left || down.x>tip.right,
      'Flight hint covered the down button');
    // On the shortest portrait screen, check the pre-challenge hint as well.
    const calm=innerWidth<=320, g=guard, start=flying.length;
    if (calm) {
      press('leap'); stepGame(.1,false); press('leap'); syncUI();
    } else click(target('nextWave').el);
    expect(!player.fly && g.phase===(calm?'ready':'swarm') && g.trial===20, 'Touch trial setup');
    for (let i=1; i<=20; i++) {
      g.novaTime=cool=0; press('fireTouch');
      expect(g.trial === max(20-i,0) && g.shots === min(i,20), 'Touch trial ' + i);
    }
    flying.length=start; syncUI(); draw();
    if (calm) {
      target('mobTalk');
      challengeHint();
      click(target('nextWave').el);
    }
    expect(g.phase==='swarm' && !g.switchGuide && $('switchGuide').hidden && $('learn').hidden &&
      !g.packCells.includes('slot-2') && !$('belt').children[2].dataset.item, 'Touch trial must free the spent cell');
    for (const id of ['stick','leap','mobBoard','fireTouch','swapBuild']) target(id);
    const clip=g.clip;
    expect(g.slot===0 && tool===0 && !handFire && !fireKey && g.shots===20, 'Automatic switch leaked into gameplay');
    g.novaTime=cool=0; press('fireTouch');
    expect(g.shots===21 && g.clip===clip-1 && g.trial===0 && g.phase==='swarm', 'First action after switch');
    const kart=checkTouchCircuit({draw,expect,point,click});
    return {width:innerWidth,height:innerHeight,shots:g.shots,seats,dd,kart};
  }
