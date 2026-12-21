  function courtyard() {
    const d=districts.find(site=>site.eastCourt);
    expect(d && d.id===42 && districts[42]===d, 'Missing D4 east courtyard at map destination 43');
    tap('KeyM');
    expect(gate==='map', 'Map did not open');
    click(document.querySelector('[data-filter="1"]'));
    const row=$('siteRows').querySelector('[data-site="'+d.id+'"]');
    expect(row && !row.hidden && row.getClientRects().length, 'Courtyard missing in landmarks');
    click(row);
    expect($('placeTitle').textContent===d.name, 'Selected the wrong landmark');
    click($('travelBtn')); draw();
    expect(!gate && !paused && !vehicle && hypot(player.x-d.a,player.z-d.b)<.25,
      'Travel did not arrive at the east stair head');
    const seats=[...new Set([...streetSeats.values()].flat())]
      .filter(s=>s.kind==='bench' && EastCourt.inside(s.x,s.z) && s.py<-4)
      .sort((a,b)=>a.x-b.x);
    expect(seats.length===2, 'Expected the garden bench and indoor bench');

    const tick=()=>{sim+=1/60; controlHero(1/60);};
    function walk(x,z,y) {
      const distance=()=>hypot(x-player.x,z-player.z);
      pressed.add('KeyW');
      const steps=Math.ceil((distance()/footPace(false)+.75)*60);
      for (let i=0; i<steps && distance()>.43; i++) {
        player.a=atan2(x-player.x,player.z-z);
        tick();
      }
      pressed.delete('KeyW');
      for (let i=0; i<32; i++) tick();
      expect(distance()<.6 && abs(player.y-y)<.21 && player.ground && !player.swim && !player.fly,
        'Blocked or wet route at '+[x,z]+' reached '+[player.x,player.y,player.z].map(n=>n.toFixed(2)));
    }
    const route=[[-57.51,d.b,-2.22],[-57.51,188.36,-4.44],[-50.72,188.36,-4.44],[-50.72,181.98,-4.44]];
    const saved=guard.hp;
    function useSeat(){
      // The walk above runs physics only. Draw before reading the new
      // seat or stand-up prompt, just as a normal gameplay frame does.
      closestActors();draw();
      const key=SceneKeys.label('main','E');
      expect(/^[EFRTG]$/.test(key),'Missing courtyard seat key');
      tap('Key'+key)
    }
    try {
      for (const p of route) walk(...p);
      guard.hp=64;
      for (const seat of seats) {
        walk(seat.px,seat.pz,seat.py);
        player.a=atan2(seat.x-player.x,player.z-seat.z);
        const previous={x:player.x,z:player.z}, hp=guard.hp;
        expect(nearestStop()===seat, 'Incorrect target for '+seat.title);
        useSeat();
        expect(player.stool?.p===seat && !gate && !player.swim, 'Could not sit at '+seat.title);
        for (let i=0; i<110; i++) tick();
        expect(guard.hp===hp, 'Bench healed before two seconds');
        for (let i=0; i<41; i++) tick();
        expect(guard.hp===hp+6 && player.stool?.p===seat && !player.swim, 'Bench recovery at '+seat.title);
        useSeat();
        expect(!player.stool && near(previous,player) && !obAt(player.x,player.y,player.z),
          'Cannot stand up safely at '+seat.title);
      }
      for (const p of route.reverse()) walk(...p);
      walk(d.a,d.b,0);
      return {landmark:d.id+1, benches:seats.length, recovered:guard.hp-64};
    } finally {
      if (player.stool) standUp(true);
      guard.hp=saved;
    }
  }

  function metro() {
    const stations = MetroMap.stops;
    expect(stations.map(s => s.name).join('/') === '孵化园/锦城广场/世纪城/天府三街/天府五街/华府大道/四河/华阳/海昌路/广福/红石公园/麓湖/武汉路/天府公园/西博城/广州路/兴隆湖/科学城',
      'Line 1 order');
    const exits = stations.flatMap((s,i) => s.exits.map((_,j) => MetroMap.live(i,j)));
    expect(exits.length === 64 && exits.every(Boolean), 'Missing street exit');
    const advance = seconds => {
      for (let i = 0; i < round(seconds*25); i++) Subway.step(.04);
      draw();
    };
    const attempts=[],blocked=[];
    function approach(i,e,lane){
      const dx=sin(e.a),dz=-cos(e.a),side=lane*(i===5?-1.84:-2.3);
      const x=e.x-3.05*dx-side*dz,z=e.z-3.05*dz+side*dx;
      Object.assign(player,{x,z,y:terrainDeck(x,z)+.045,a:e.a,ground:true,fly:false,swim:false,vx:0,vy:0,vz:0});
      pressed.add('KeyW');
      for(let k=0;k<180&&!Subway.active();k++)controlHero(1/60);
      pressed.delete('KeyW');
      return Subway.active()
    }
    for(const [i,r] of stations.entries())for(const e of r.exits)for(const side of [0,1]){
       if(!approach(i,e,side)){
         blocked.push([r.name,e.code,side,round((player.x-e.x)*100),round((player.z-e.z)*100),round(player.y*100)]);continue
       }
       attempts.push(r.name+e.code);Subway.exit();
       expect(!Subway.active()&&Subway.near()?.i===i,'Walk-out failed at '+r.name+e.code)
    }
    expect(!blocked.length,'Blocked entrance, relative cm '+JSON.stringify(blocked));
    const keyMove=(code,on)=>window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
    const march=(key,dt)=>{
      keyMove(key,true);
      for(let k=0;k<round(dt*100);k++)Subway.step(.01);
      keyMove(key,false);draw()
    };
    const toPlatform=()=>{
       const duration=(-16-Subway.locateFloor().z)/footPace(true);
       march('KeyW',duration);
       // Approach the closed doors at the same point in the train cycle.
       advance(max(0,9.27-duration))
    };
    const walkDown=()=>{
       const at=Subway.locateFloor();
       expect(at.zone==='entry'&&at.y>10,'Upper landing before walking');
       keyMove('ShiftRight',true);toPlatform();keyMove('ShiftRight',false);
       const p=Subway.locateFloor();
       expect(p.zone==='platform'&&abs(p.z+16)<.09&&abs(p.y-1.65)<.01,'Walk to platform through B1 and B2')
    };
    const look=a=>{
       const p=Subway.locateFloor();
       pan(ang(p.a,a)/.0028,0,false,1);
       draw()
    };
    const walkUp=()=>{
       const p=Subway.locateFloor();
       click($('metroExit'));
       expect(Subway.active()&&Subway.locateFloor().z===p.z,'Look toward the exit without skipping a flight');
       keyMove('ShiftRight',true);
       if(abs(p.x)>1.48){
         keyMove('KeyW',true);
         for(let i=0;i<105&&abs(Subway.locateFloor().x)>1.18;i++)Subway.step(.01);
         keyMove('KeyW',false);click($('metroExit'))
       }
       keyMove('KeyW',true);
       for(let i=0;i<1200&&Subway.active();i++)Subway.step(.01);
       keyMove('KeyW',false);keyMove('ShiftRight',false);
       expect(!Subway.active(),'Climb both stair flights')
    };
    function toDoor(dir){
       look(PI);keyMove('ShiftRight',true);
       march(dir>0?'KeyA':'KeyD',abs(3.64*dir-Subway.locateFloor().x)/footPace(true));
       keyMove('ShiftRight',false);
       expect(!Subway.locateFloor().ride&&Subway.locateFloor().x*dir>3.5,'At selected platform door');
       click($('metroGo'))
    }
    for(const [from,to] of [[3,2],[2,3]]){
       expect(approach(from,stations[from].exits[0],0),'Street approach by foot');
       const enter=from>to?'KeyD':'KeyA',leave=from>to?'KeyA':'KeyD';
       // Meet the timed train using the fast pace. W alone now walks.
       keyMove('ShiftRight',true);
       toPlatform();march(enter,1.12);
       expect(!$('metroExit').hidden&&!$('metroGo').disabled,'No crossing when closed');
       advance(1.96);march(enter,.64);
       expect($('metroExit').hidden&&$('metroName').textContent===stations[from].name,'Walk onto open train');
       advance(10);march(leave,.63);
       expect($('metroExit').hidden,'No walking off a train in the tunnel');
       advance(8.82);march(leave,.56);
       expect(!$('metroExit').hidden&&$('metroName').textContent===stations[to].name,'Walk out at the next platform');
       march(leave,abs(Subway.locateFloor().x)/footPace(true));
       keyMove('KeyS',true);
       for(let i=0;i<980&&Subway.active();i++)Subway.step(.01);
       keyMove('KeyS',false);keyMove('ShiftRight',false);
       expect(!Subway.active()&&Subway.near()?.i===to,'Use stairs back to street without Q')
    }
    for (const [from, to] of [[3,2], [2,3]]) {
      const d = districts.find(v => v.metro === from);
      openAtlas(d.id); click($('travelBtn'));
      expect(Subway.near()?.i === from && Subway.enter() && Subway.active(), 'Enter from map');
      walkDown();click($(from > to ? 'metroNorth' : 'metroSouth'));
      toDoor(from > to ? -1:1);advance(7.8);
      expect($('metroExit').hidden && $('metroName').textContent === stations[from].name, 'Board train');
      advance(7.4);
      expect($('metroName').textContent.includes(stations[to].name), 'Next station');
      click($('metroGo')); advance(12.4);
      expect(!$('metroExit').hidden && $('metroName').textContent === stations[to].name, 'Automatic exit');
      walkUp();
      expect(!Subway.active() && Subway.near()?.i === to, 'Return to surface at destination');
    }
    // A complete round trip over the seam at Huafu Avenue with the
    // actual scheduler, final-stop unloading and an alternate street gate.
    for (const [origin, last] of [[0,17],[17,0]]) {
      const dir = origin < last ? 1 : -1;
      const d = districts.find(v => v.metro === origin);
      openAtlas(d.id); click($('travelBtn'));
      expect(Subway.enter(), 'Enter through terminal map pin '+JSON.stringify([origin,atlasChoice,gate,player.x,player.y,player.z,MetroMap.nearest(player)]));
      walkDown();
      const way = $(dir>0?'metroSouth':'metroNorth');
      expect(way.textContent.includes(stations[last].name),'Correct line terminus');
      click(way);toDoor(dir);advance(7.8);
      for(let k=origin+dir;k!==last+dir;k+=dir){
        advance(20);
        expect($('metroName').textContent===stations[k].name,'Through train at '+k);
        expect($('metroTrace').children.length===5&&$('metroTrace').querySelector('.here')?.textContent===stations[k].name,
          'Rolling station list at '+k);
        expect($('metroExit').hidden===(k!==last),'Terminal alight at '+k)
      }
      click($('metroGate'));advance(.04);
      const alternate=stations[last].exits[1];
      expect($('metroGate').textContent.includes(alternate.code+'口'),'Gate selector at '+last);
      walkUp();
      expect(!Subway.active()&&Subway.near()?.i===last&&Subway.near()?.j===1,'Alternate gate at '+last)
    }
    const fromMap = i => {
      openAtlas(districts.find(d => d.metro === i).id); click($('travelBtn'));
      expect(Subway.enter(), 'Enter platform at ' + stations[i].name);
      walkDown();advance(4.88);
      const p=Subway.locateFloor();
      look(atan2(2.93-p.x,p.z+18.05));
    };
    const slots = OrbTeam.slots, start = OrbTeam.count, street = crowd.find(n => n.partner?.id === 'coder');
    expect(street && OrbTeam.fish('fish1',0x28caae), 'Carry an existing companion into the station');
    const kept = slots[0];
    draw();const fishHand=equipTestOrb('orb-0');
    expect(fishHand.key>=2&&fishHand.key<=9&&OrbTeam.selected()===kept,'Carry the fish on its actual shortcut');
    fromMap(2);
    expect(!$('metroCatch').hidden, 'Spot the commuter at Century City');
    tap('KeyV'); advance(.12); walkUp();
    expect(!Subway.active() && OrbTeam.count === start && !slots[1], 'Exit during throw cancels without charging');
    fromMap(1);
    expect(!$('metroCatch').hidden, 'Spot the commuter at Jincheng Plaza');
    const frozen = sim, people = crowd.length;
    const random = Math.random;
    try {
      Math.random = () => .99;
      tap('KeyV'); advance(.92);
      expect(OrbTeam.count === start-1 && !slots[1] && !OrbTeam.metCoder && crowd.length === people, 'Failed throw costs exactly one ball');
      Math.random = () => .12;
      click($('metroCatch')); tap('KeyV'); advance(.92);
    } finally { Math.random = random; }
    const n = slots[1]?.n;
    expect(slots[1]?.id === 'coder' && n?.captured && n !== street && !street.captured && crowd.length === people+1, 'One new partner, original coder retained');
    expect(OrbTeam.count===start-2&&slots[0]===kept&&!slots[2]&&OrbTeam.selected()===slots[1]&&
      guard.packCells.includes('orb-0')&&Pack.selected(guard)==='orb-1'&&sim===frozen,
      'Preserve the prior fish and street clock while selecting the newly caught commuter');
    toDoor(1);advance(1.32);
    expect($('metroExit').hidden && $('metroCatch').hidden, 'Board normally with companion');
    tap('KeyV'); tap('KeyE');advance(1.32);walkUp();
    expect(!Subway.active() && Subway.near()?.i === 1 && slots[1]?.n === n, 'Step off and return to street with companion');
    tap('Digit1');expect(!OrbTeam.held(),'Switch away from the passenger after leaving the station');
    const held=equipTestOrb('orb-1');
    expect(held.key>=2&&held.key<=9&&OrbTeam.selected()===slots[1],'Actual passenger shortcut after exiting the metro');
    for (let i=0;i<20;i++) simulate(1/60);
    draw(); useAt(W/2,H/2);
    for (let i=0;i<60;i++) simulate(1/60);
    expect(!n.captured && n.partner.out && !slots[1] && slots[0] === kept && OrbTeam.count === start-2, 'Release the same programmer outside');
    fromMap(2); advance(20.1); tap('KeyV'); advance(.92);
    expect($('metroCatch').hidden && !slots[1] && OrbTeam.count === start-2, 'No second commuter across stations or train cycles');
    walkUp();
    beginGame(false,0,true); closeSheet(false); leaveLook(false);
    expect(!OrbTeam.metCoder && OrbTeam.slots.every(v => !v), 'New city resets the encounter');
    // Run this branch in a fresh city. The roster is extensible, so a
    // filled three-cell display must not be mistaken for a full bag.
    const full=loadTestOrbBag(expect),stock=OrbTeam.count;
    draw();equipTestOrb();fromMap(1);
    const prior=guard.packCells.slice();
    expect(!$('metroCatch').hidden&&$('metroCatch').textContent.includes('背包已满'),'Commuter advertises an actually full bag');
    tap('KeyV');advance(.92);
    expect(OrbTeam.count===stock&&!OrbTeam.metCoder&&!Subway.area().ball&&
      prior.every((id,i)=>guard.packCells[i]===id)&&full.every((v,i)=>OrbTeam.slots[i]===v),
      'Full bag blocks the throw without a debit or overwrite');
    walkUp();
    beginGame(false,0,true);closeSheet(false);leaveLook(false);
    expect(!OrbTeam.metCoder&&OrbTeam.slots.every(v=>!v)&&OrbTeam.count===start,'Reset after the full bag test');
    return {exits: exits.length, lanes:attempts.length, walkThrough:2, journeys: 6, fullLine:2, commuter: n.name,full:full.length};
  }
