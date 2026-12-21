// Exercise the same hit testing and native buttons as the player,
  // including touch gestures. No call to the atlas selection callback.
  function mapPointer(type,x,y,id=1,touch=false){
    const canvas=$('atlasCanvas'),box=canvas.getBoundingClientRect();
    const X=box.x+x,Y=box.y+y;
    if(type==='pointerdown')expect(document.elementFromPoint(X,Y)===canvas,'Map target obscured at '+[x,y]);
    canvas.dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:touch?'touch':'mouse',
      clientX:X,clientY:Y,bubbles:true,cancelable:true,isPrimary:id===1}))
  }
  function mapTap({x,y},touch=false){
    for(const type of ['pointerdown','pointerup'])mapPointer(type,x,y,1,touch)
  }
  function citymap(){
    beginGame(false,0,true);closeSheet(false);leaveLook(false);guard.nextIn=240;
    draw();drawBattleHUD();updateSites();
    const P=AtlasPlaces,counts={};
    for(const p of P.all)counts[p.kind]=(counts[p.kind]||0)+1;
    expect(P.all.length===new Set(P.all.map(p=>p.d.id)).size&&districts.every(d=>P.get(d.id)?.d===d),'Stamp IDs changed or duplicated');
    for(const [k,n] of Object.entries({race:7,fish:8,tea:1,tiles:4,basket:20,pool:6,ping:17,landmark:5}))
      expect(counts[k]>=n,'Missing '+k+': '+counts[k]);
    const mini=AtlasMarks.mini(document.createElement('canvas').getContext('2d'),player.x,player.z,player.a,1.09);
    expect(mini.length>=3&&mini.length<=6&&mini.some(m=>m.p.kind==='race')&&mini.some(m=>m.count>1),'Missing nearby radar highlights');
    expect($('atlasQuick').contains($('map'))&&$('atlasQuick').innerText.includes('M'),'Map shortcut and minimap separated');
    click(point($('map')).el);
    expect(gate==='map'&&paused&&$('atlasCanvas')&&atlasView.marks.length>4,'Minimap did not open the atlas');
    const visible=()=>Array.from($('siteRows').querySelectorAll('[data-site]:not([hidden])'));
    const kind=k=>document.querySelector('[data-kind="'+k+'"]');
    const site=id=>document.querySelector('[data-site="'+id+'"]');
    const nearby=atlasView.marks,view=atlasView.view;
    const group=nearby.find(m=>m.p.kind==='pool');
    expect(group&&group.count===2&&nearby.filter(m=>m.p.kind==='pool').length===1,'Two billiard icons collide at normal zoom');
    const clear=marks=>marks.every((a,i)=>marks.slice(i+1).every(b=>hypot(a.x-b.x,a.y-b.y)>24));
    expect(clear(nearby),'Overlapping icons');
    mapTap(group);
    expect(visible().length===2&&atlasView.view.s>view.s&&$('placeTitle').textContent===group.p.d.name&&
      !$('travelBtn').disabled,'Group should reveal the name and travel action');
    click(visible()[1]);const dest=P.site(atlasChoice);
    expect($('placeTitle').textContent===dest.name&&$('travelBtn').textContent.includes(dest.short),'Wrong selected table');
    click($('mapOverview'));
    expect(atlasView.marks.some(m=>m.p.kind==='race')&&clear(atlasView.marks),'Grouping hid the rest of the city');
    click($('mapGroup'));click(kind('fish'));
    expect(visible().length===counts.fish&&atlasView.marks.every(m=>m.p.kind==='fish'),'Fish filter');
    click(kind('race'));expect(visible().length===counts.race,'Race filter');
    click(site(Circuits.kart.pin));const start={x:player.x,z:player.z};
    const trace=()=>atlasView.marks.find(m=>m.p.d.id===Circuits.kart.pin);
    expect(!!trace(),'Race pin not visible after list choice');
    click($('mapLocate'));
    // 十陵 is 14 km from the initial player, outside a neighbourhood view.
    // The race directory remains reachable while located on the player,
    // and each distant venue must reveal its own real, clickable pin.
    for(const q of [Circuits.gp,Circuits.kart]){
      expect(visible().includes(site(q.pin)),'Race not in list at player location '+q.key);
      click(site(q.pin));
      const m=atlasView.marks.find(v=>v.p.d.id===q.pin);
      expect(m&&near(player,start)&&hypot(q.ox-start.x,q.oz-start.z)>10000,'Missing distant race pin '+q.key);
      mapTap(m);
      expect($('placeTitle').textContent===q.name&&!$('travelBtn').disabled,'Wrong race destination '+q.key)
    }
    expect($('placeTitle').textContent===Circuits.kart.name&&$('siteHint').innerText.length&&
      !$('travelBtn').disabled&&near(player,start),'Tap should show the name before teleporting');
    click($('canFly'));expect(gate==='photo'&&viewer.index===Circuits.kart.pin&&!atlasView&&!$('cupInvite').getClientRects().length,'Aerial preview');
    click($('postAtlas'));expect(atlasChoice===Circuits.kart.pin&&gate==='map','Selection lost after preview');
    click(point($('travelBtn')).el);
    expect(!gate&&!paused&&Circuits.near()===Circuits.kart,'Kart pin did not reach the event');
    tap('Escape');action('page-travel');expect(gate==='map','Esc travel requires a second menu');
    const old=atlasChoice,at={x:player.x,z:player.z};
    const {w,h,s}=atlasView.view,xx=w*.43,yy=h*.47;
    mapPointer('pointerdown',xx,yy);mapPointer('pointermove',xx+46,yy);mapPointer('pointerup',xx+46,yy);
    expect(old===atlasChoice&&abs(atlasView.view.x-at.x)>20,'Drag caused a teleport selection');
    mapPointer('pointerdown',xx-64,yy,1,true);mapPointer('pointerdown',xx+64,yy,2,true);
    mapPointer('pointermove',xx+124,yy,2,true);
    mapPointer('pointerup',xx+124,yy,2,true);mapPointer('pointerup',xx-64,yy,1,true);
    expect(atlasView.view.s>s&&old===atlasChoice,'Pinch caused a selection');
    click($('mapLocate'));
    const before=atlasView.view;
    const rect=$('atlasCanvas').getBoundingClientRect(),cursor=rect.left+w*.72;
    const wheel=new WheelEvent('wheel',{deltaY:-160,clientX:cursor,clientY:rect.top+h*.5,bubbles:true,cancelable:true});
    $('atlasCanvas').dispatchEvent(wheel);const after=atlasView.view;
    const offset=wheel.clientX-rect.left-w*.5;
    expect(wheel.defaultPrevented&&after.s>before.s&&abs(before.x+offset/before.s-after.x-offset/after.s)<.02,
      'Wheel zoom slipped under cursor '+[wheel.defaultPrevented,before.s,after.s,before.x,after.x,offset]);
    atlasView.draw();
    mapTap({x:w*.335,y:h*.24});
    expect(P.site(atlasChoice)?.custom&&near(at,player)&&!$('travelBtn').disabled,'Plain blank map tap must offer travel');
    const custom=P.site(atlasChoice);
    click(point($('pinBtn')).el);expect(!gate&&getMapPin()===custom&&near(at,player),'Route pin moved the player');
    tap('KeyM');expect(atlasChoice===custom.id&&$('placeTitle').textContent===custom.name,'Map forgot the custom pin');
    click($('mapPick'));mapTap({x:w*.57,y:h*.55});
    const second=P.site(atlasChoice);
    expect(second.custom&&second.id!==custom.id&&getMapPin()===custom,'Pending point overwrote navigation');
    tap('Escape');expect(gate==='map'&&$('atlasGuide').hidden&&atlasChoice===second.id,'Escape must fold the guide before leaving the map');
    tap('Escape');tap('KeyM');expect(atlasChoice===custom.id&&near(at,player),'Cancel selected the wrong site');
    click(point($('travelBtn')).el);
    expect(!gate&&!paused&&abs(player.x-custom.a)+abs(player.z-custom.b)<.001&&pin===-1&&!atlasLog.has(custom.id),
      'Custom pin warp, navigation or stamp error');
    let arrivals=0;
    for(const p of P.all){
      const d=p.d;
      if(!['fish','pool','tiles','ping','basket','tea','race'].includes(p.kind))continue;
      if(d.id===1007){
        tap('KeyM');click(kind('fish'));click(site(1007));click($('canFly'));
        expect(gate==='photo'&&viewer.index===1007&&$('postName').innerText.includes('西岸栈桥'),'West pier photo');
        click($('postVisit'))
      }else warpDistrict(d.id);
      for(let i=0;i<14;i++){sim+=1/60;controlHero(1/60)}
      const target=nearestStop();
      expect(!player.swim&&!player.fly&&Number.isFinite(player.y)&&hypot(player.x-d.a,player.z-d.b)<5,'Invalid arrival '+d.name);
      if(p.kind==='fish')expect(target?.kind==='fish','No fishing prompt '+d.name);
      if(d.id===1007){
        expect(player.ground&&abs(player.y-CDPlaces.floor(d.a,.25,d.b))<.1&&target.X>.99,'Pier not grounded facing lake');
        cool=0;draw();tap('KeyE');expect(gate==='angling'&&$('fishHold'),'No cast from west pier');
        for(let j=0;j<66;j++)Angling.step(1/60);
        expect(!$('fishBand').hidden&&$('fishHow').innerText.includes('咬钩'),'West pier bobber bite');
        click($('fishBack'));expect(!gate&&player.ground&&abs(player.y-CDPlaces.floor(d.a,.25,d.b))<.1,'Leaving west pier fishing')
      }
      if(d.clubEntrance)walkClub(d);
      else if(['pool','tiles','ping'].includes(p.kind)){
        expect(target&&target.o===d.target,'Unreachable table '+d.name);
        if(p.kind!=='tiles')playAtStation(target)
      }
      if(p.kind==='basket')basketballShot(d);
      if(d.venue)expect((d.highland||d.regatta?RouteCup.near()?.id:Circuits.near()?.key)===d.venue,'No race at '+d.name);
      arrivals++
    }
    for(const [x,z] of [[worldLeft,north],[worldRight,south],[0,seaStart+790],[courtStart.x,courtStart.z],[-117.6,191.2]]){
      const d=MapLanding.mark(x,z)?.d;
      expect(d&&!d.blocked&&Number.isFinite(d.feet)&&!obAt(d.a,d.feet,d.b,.32,1.72,.39),'Obstructed landing '+[x,z]);
      if(z===seaStart+790)expect(d.swim,'No swimming arrival on open water')
    }
    const ref=Circuits.gp.arrival,[a,b,y]=ref;
    const table=Angling.install({x:a,y,z:b,theta:0});
    tap('KeyM');const item=P.all.find(m=>m.d.target===table);
    expect(item&&item.d.placed&&abs(item.d.feet-y)<.24,'Lost the portable table deck');
    click(site(item.d.id));click($('travelBtn'));expect(Angling.near()?.o===table&&abs(player.y-y)<.24,'Portable table wrong floor');
    Angling.retrieve({o:table});P.sync();expect(!P.get(item.d.id),'Removed table still on the map');
    const prev={phase:guard.phase,tripCD:guard.tripCD,free:guard.free,rushMode:guard.rushMode};
    try{
      Object.assign(guard,{phase:'swarm',tripCD:0,free:false,rushMode:false});
      tap('KeyM');click(site(1000));click($('travelBtn'));
      expect(guard.tripCD===8&&!gate,'Combat warp did not start cooldown');
      const from={x:player.x,z:player.z};
      tap('KeyM');click(site(1001));
      expect($('travelBtn').disabled&&$('travelBtn').textContent.includes('8'),'Missing combat cooldown');
      click($('canFly'));tap('Enter');
      expect(gate==='photo'&&$('postVisit').disabled&&near(player,from),'Aerial preview bypassed combat cooldown');
      click($('postAtlas'));tap('Escape');tap('Escape');guard.tripCD=0;
      tap('KeyM');click(site(1001));click($('canFly'));
      expect(!$('postVisit').disabled,'Aerial cooldown did not clear');
      click($('postVisit'));expect(!near(player,from)&&guard.tripCD===8,'Aerial travel failed after cooldown')
    }finally{Object.assign(guard,prev)}
    return {counts,nearby:nearby.length,mini:mini.length,arrivals,custom:[custom.a,custom.b]}
  }
