// Injected only into the temporary test page, inside the game's own closure.
window.runRegression = (() => {
  capturing = true; // Stop the animation loop. Advance the real simulation explicitly.
  soundOn = false;
  let checks;
  function expect(ok, message) {
    if (!ok) throw Error(message);
    checks++;
  }
  const draw = () => display(1/30);
  const tap = code => {
    for (const type of ['keydown', 'keyup'])
      window.dispatchEvent(new KeyboardEvent(type, {code, bubbles: true, cancelable: true}));
  };
  function click(button) {
    expect(button && !button.disabled, 'Unavailable button ' + button?.id);
    button.click();
  }
  const action = id => click($('sheet').querySelector('[data-go="' + id + '"]'));
  const stand = (x, y, z, a = 0) => Object.assign(player, {
    x, y, z, a, p: 0, vx: 0, vy: 0, vz: 0, ground: true, swim: false,
    fly: false, stool: null, step: 0, speed: 0, doorPass: null,
  });
  const near = (a, b) => hypot(a.x-b.x, a.z-b.z) < .01;
  const lot = () => districts.find(d => d.name.includes('滨河空地'));
  function challengeHint() {
    const tip=$('learn'), text=tip.textContent.replace(/\s/g,'');
    const {y}=point(tip);
    expect(!tip.hidden && y<H/2 && text.includes('赢取NB武器和载具') && text.includes('终极巨龙') &&
      (touchUI || text.includes('按J开启挑战')), 'Missing persistent challenge prompt: '+text);
  }
  // Only the regression page supplies synchronous outcomes. The actual Chrome
  // walkthrough checks the real gesture and native lock.
  function mockLock(run) {
    let held=null;
    const set=target=>{held=target;document.dispatchEvent(new Event('pointerlockchange'))};
    try {
      Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>held});
      document.exitPointerLock=()=>set(null);
      canvas.requestPointerLock=()=>set(canvas);
      run();
    } finally {
      leaveLook(false);
      delete canvas.requestPointerLock; delete document.exitPointerLock; delete document.pointerLockElement;
    }
  }
  function startTestPage(){
    if(gate==='pause'&&guard.awaitStart)mockLock(()=>action('resume'))
  }
  function startup() {
    draw();
    expect($('splash').hidden&&gate==='pause'&&paused&&freeCursor&&guard.awaitStart,'Desktop must wait for a start gesture');
    expect($('playNow').textContent.includes('点击开始游戏'),'Missing desktop start');
    expect(!$('sheet').querySelector('[data-district],.controlList,#ideaForm,#musicRange'),'Keep submenus closed');
    const surface=getComputedStyle($('sheet'));
    expect(surface.backdropFilter==='none'&&surface.backgroundImage==='none'&&parseFloat(surface.backgroundColor.split(',')[3])<=.2,'Initial view must remain visible');
    const outside=()=>click(document.elementFromPoint(5,5));
    click($('pauseTitle'));expect(paused&&guard.awaitStart,'The panel itself is not the backdrop');
    for(const el of $('sheet').querySelectorAll('button'))point(el);
    const first={time:guard.time,clock:guard.nextIn,trial:guard.trial,angle:player.a};
    tap('KeyW');tap('KeyJ');tap('Escape');simulate(.5,33);
    expect(guard.time===first.time && guard.nextIn===first.clock&&guard.phase==='ready'&&gate==='pause','Do not play before click');
    action('page-travel');expect($('sheet').querySelectorAll('[data-district]').length===6,'Six quick stops');
    outside();expect(paused&&pausePage==='travel'&&!requesting,'Do not start on submenu backdrop');
    tap('Escape');action('page-controls');expect(!!$('sheet').querySelector('.controlList')&&pausePage==='controls','Help page');
    action('page-main');click($('sheet').querySelector('[data-idea]'));expect(gate==='ideas','Feedback form');
    tap('Escape');action('page-settings');
    expect($('musicRange')&&$('ssRange')&&pausePage==='settings','Settings subpage');
    action('sound');expect(pausePage==='settings','Keep settings open');action('sound');tap('Escape');
    action('page-street');action('bag');tap('Escape');
    expect(pausePage==='street' && gate==='pause' && guard.awaitStart,'Nested inventory must not start the game');
    tap('Escape');tap('KeyM');tap('Escape');
    expect(gate==='pause'&&pausePage==='main'&&guard.awaitStart,'Map cancel returns to initial pause');
    mockLock(()=>{
      const accept=canvas.requestPointerLock;
      canvas.requestPointerLock=()=>{throw new Error('denied')};
      click(point($('playNow')).el);simulate(.25,45);
      expect(gate==='pause'&&guard.awaitStart&&guard.lockRetry&&guard.time===0&&guard.nextIn===first.clock,'Retry when lock was denied');
      canvas.requestPointerLock=()=>{};
      outside();simulate(.25,45);
      expect(hudPause&&requesting&&guard.time===0&&guard.trial===first.trial,'Pending lock must not advance');
      canvas.requestPointerLock=accept;accept();
      expect(locked&&armed&&!freeCursor&&!guard.awaitStart&&!hudPause&&!paused&&!handFire&&guard.trial===first.trial,'First click must lock without firing');
      document.exitPointerLock();
      expect(gate==='pause'&&paused&&freeCursor&&!armed&&!guard.awaitStart,'Lock loss opens the shared pause menu');
      outside();expect(paused&&gate==='pause'&&!locked,'Do not resume a normal pause on backdrop click');
      click(point($('playNow')).el);
      expect(locked&&!paused&&armed&&!guard.awaitStart&&!handFire,'Reacquire from continue')
    });
    draw();
    expect($('splash').hidden && !gate && !paused && guard.phase === 'ready', 'Ready after start');
    expect(guard.trial === 20 && guard.slot === 2 && !guard.rushMode, 'Initial 20 rounds');
    challengeHint();
    const badge = $('gameVersion').textContent.trim();
    expect(/^V\d+\.\d+\.\d+$/.test(badge) && $('loadVersion').textContent.trim() === badge,
      'Loading screen and HUD versions must match');
    const target = sight(W/2, H/2).o;
    expect(target?.b?.name.includes('D4'), 'Spawn should face D4');
    const button = $('nextWave').getBoundingClientRect();
    expect(button.width > 60 && button.top < 36 && abs(button.x + button.width/2 - W/2) < 3,
      'Challenge button must be visible and top-centred');
    return {building: target.b.name, rounds: guard.trial};
  }

  function entrance() {
    const door = parkEstate.spinners.find(d => d.o.b?.name.includes('D4'));
    expect(door && !door.o.dead, 'Missing D4 revolving door');
    function walk(frames) {
      let crossed = false, peak = 0;
      pressed.add('KeyW');
      for (let i = 0; i < frames; i++) {
        controlHero(1/60);
        crossed ||= !!player.doorPass;
        peak = max(peak, player.y);
      }
      pressed.clear();
      return {crossed, peak};
    }
    stand(courtStart.x, .045, courtStart.z, 1.58);
    const ramp = walk(420);
    expect(ramp.peak > .45 && player.x > door.x + 6, 'Cross the ramp and arcade');
    for (const sign of [1, -1]) {
      for (const dx of [0, -2.39, 2.39]) {
        stand(door.x + dx, .04, door.z - sign*3.87, sign > 0 ? PI : 0);
        const path = walk(89);
        expect((player.z-door.z)*sign > 3 && path.crossed === (dx === 0),
          'Blocked or misrouted door ' + [sign,dx,player.x,player.z]);
      }
    }
    const snack = parkStops.find(p => p.kind === 'snack' && p.title.includes('D4'));
    expect(liveStop(snack) && !civicSigns[536], 'D4 snack shelf must work without its former sign');
    stand(snack.px, floorAt(snack.px,.25,snack.pz), snack.pz, atan2(snack.x-snack.px,snack.pz-snack.z));
    guard.hp = guard.maxHP - 23;
    guard.ward = guard.maxWard - 10;
    closestActors();
    expect(nearestStop() === snack, 'Snack shelf must be reachable');
    tap('KeyE');
    expect(guard.hp === guard.maxHP - 7 && guard.ward === guard.maxWard - 2 &&
      guard.pocketSnack === 1 && stationCD(snack) > 0, 'D4 snack pickup, healing and cooldown');
    tap('KeyE');
    expect(guard.hp === guard.maxHP - 7, 'Extra pickup during restock');
    // Walk both wings from the centre of the gallery. The return flight
    // on each stair is offset in X and has to clear the 2F floor opening.
    const b=door.o.b;
    for(const side of [-1,1]) {
      const go=(x,z,level)=>{
        x+=b.x;z=b.z+z*side;
        pressed.add('KeyW');
        for(let f=0; f<240 && hypot(x-player.x,z-player.z)>.354; f++) {
          player.a=atan2(x-player.x,player.z-z);
          controlHero(1/60);parkEstate.stairHint()
        }
        pressed.clear();
        for(let f=0;f<24;f++)controlHero(1/60);
        expect(hypot(x-player.x,z-player.z)<.27 && (level==null||abs(player.y-level*b.step)<.15),
          'D4 walking route blocked at '+[x,z,level,player.x,player.y,player.z])
      };
      stand(b.x-20.9,.038,b.z-.18,side===1?PI:0);
      if(side>0){
        go(-20.9,4.77,0);go(-24.06,4.77,0);go(-24.06,8.658,0);
      }
      go(-20.9,side>0?8.658:8.08,0);go(-20.9,14.576);go(-18.51,14.576);go(-18.51,8.079,1);
      go(-15.765,8.079,1);go(-15.765,17.011,1);go(-19.7,17.011,1);
      go(-19.7,20.568,1);
      player.a=side>0?PI:0;closestActors();tap('KeyE');
      click([...$('sheet').querySelectorAll('[data-elev]')].find(e=>e.querySelector('b')?.textContent==='1F'));
      expect(!gate && player.y<.15 && abs(player.z-b.z)>19,'D4 lift did not return to the lobby');
    }
    beginGame();
    return {passages: 6, peak: ramp.peak, snack: true};
  }

  function cameraMode() {
    const toggle = $('camToggle');
    expect(!vehicle && !followBack && modeCam === 0 && !toggle.hidden, 'First-person default');
    click(toggle); draw();
    expect(followBack && modeCam === 1 && camera.position.distanceTo(V(player.x,player.y+1.7,player.z)) > 2,
      'Third-person camera must pull back');
    const c = cars.find(v => v.style === 4 && !v.dead && !v.bot && !v.response);
    expect(c, 'Missing parked SUV');
    stand(c.x+1.8, c.y, c.z);
    board(c); draw();
    expect(vehicle === c && followBack && modeCam === 0, 'Entering a vehicle must retain follow view');
    click(toggle); draw();
    expect(!followBack && modeCam === 1, 'Switch to cab view');
    // Inspect the number actually drawn on the instrument texture, including
    // changes of only one km/h between two renders at the same simulation time.
    const ink = CanvasRenderingContext2D.prototype, paint = ink.fillText;
    const before = {sp:c.sp,slip:c.slip}, hidden=mutedUI;
    let shown;
    try {
      mutedUI=false;
      ink.fillText=function(value,x,y,...other){
        if (this.canvas.width===512 && x===165 && y===63) shown=Number(value);
        return paint.call(this,value,x,y,...other);
      };
      for(const [speed,slide,want,r] of [[20,15,90,false],[8,0,29,false],[8.25,0,30,false],[-.25,0,1,true],[-5,0,18,true],[5,0,18,false],[0,0,0,false]]){
        c.sp=speed;c.slip=slide;drawCab(c);
        expect(shown===want && speedKmh(vehicleSpeed(c))===want && reverseGear(c)===r,'Vehicle dial '+speed+' / '+slide+' got '+shown);
      }
    } finally {
      ink.fillText=paint;Object.assign(c,before);mutedUI=hidden;
    }
    board(); draw();
    expect(!vehicle && !followBack && modeCam === 0, 'Leave vehicle in first person');
    tap('KeyX');
    expect(followBack && modeCam === 1, 'X did not toggle the camera');
    tap('KeyX');
    return {button: toggle.textContent};
  }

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
      for (let i=0; i<270 && distance()>.43; i++) {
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
    try {
      for (const p of route) walk(...p);
      guard.hp=64;
      for (const seat of seats) {
        walk(seat.px,seat.pz,seat.py);
        player.a=atan2(seat.x-player.x,player.z-seat.z);
        const previous={x:player.x,z:player.z}, hp=guard.hp;
        expect(nearestStop()===seat, 'Incorrect target for '+seat.title);
        tap('KeyE');
        expect(player.stool?.p===seat && !gate && !player.swim, 'Could not sit at '+seat.title);
        for (let i=0; i<110; i++) tick();
        expect(guard.hp===hp, 'Bench healed before two seconds');
        for (let i=0; i<41; i++) tick();
        expect(guard.hp===hp+6 && player.stool?.p===seat && !player.swim, 'Bench recovery at '+seat.title);
        tap('KeyE');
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
    expect(stations.map(s => s.name).join('/') === '孵化园/锦城广场/世纪城/天府三街/天府五街/华府大道',
      'Line 1 order');
    const exits = stations.flatMap((s,i) => s.exits.map((_,j) => MetroMap.live(i,j)));
    expect(exits.length >= 16 && exits.every(Boolean), 'Missing street exit');
    const advance = seconds => {
      for (let i = 0; i < round(seconds*25); i++) Subway.step(.04);
      draw();
    };
    for (const [from, to] of [[3,2], [2,3]]) {
      const d = districts.find(v => v.metro === from);
      openAtlas(d.id); click($('travelBtn'));
      expect(Subway.near()?.i === from && Subway.enter() && Subway.active(), 'Enter from map');
      click($(from > to ? 'metroNorth' : 'metroSouth'));
      click($('metroGo')); advance(7.8);
      expect($('metroExit').hidden && $('metroName').textContent === stations[from].name, 'Board train');
      advance(7.4);
      expect($('metroName').textContent.includes(stations[to].name), 'Next station');
      click($('metroGo')); advance(12.4);
      expect(!$('metroExit').hidden && $('metroName').textContent === stations[to].name, 'Automatic exit');
      click($('metroExit'));
      expect(!Subway.active() && Subway.near()?.i === to, 'Return to surface at destination');
    }
    const fromMap = i => {
      openAtlas(districts.find(d => d.metro === i).id); click($('travelBtn'));
      expect(Subway.enter(), 'Enter platform at ' + stations[i].name);
      advance(7.9);
    };
    const slots = OrbTeam.slots, start = OrbTeam.count, street = crowd.find(n => n.partner?.id === 'coder');
    expect(street && OrbTeam.fish('fish1',0x28caae), 'Carry an existing companion into the station');
    const kept = slots[0];
    OrbTeam.select(0);
    fromMap(2);
    expect(!$('metroCatch').hidden, 'Spot the commuter at Century City');
    tap('KeyV'); advance(.12); tap('KeyQ');
    expect(!Subway.active() && OrbTeam.count === start && !slots[1], 'Exit during throw cancels without charging');
    fromMap(1);
    expect(!$('metroCatch').hidden, 'Spot the commuter at Jincheng Plaza');
    const frozen = sim, people = crowd.length;
    slots[1] = slots[2] = kept;
    try {
      tap('KeyV'); advance(.92);
      expect(OrbTeam.count === start && slots.every(v => v === kept), 'Full party blocks station capture');
    } finally { slots[1] = slots[2] = null; }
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
    expect(OrbTeam.count === start-2 && slots[0] === kept && !slots[2] && OrbTeam.selection === 0 && sim === frozen, 'Preserve party, selection and street clock');
    click($('metroGo')); advance(1.32);
    expect($('metroExit').hidden && $('metroCatch').hidden, 'Board normally with companion');
    tap('KeyV'); tap('KeyE'); advance(1.32); tap('KeyQ');
    expect(!Subway.active() && Subway.near()?.i === 1 && slots[1]?.n === n, 'Step off and return to street with companion');
    OrbTeam.select(1);
    for (let i=0;i<20;i++) simulate(1/60);
    draw(); useAt(W/2,H/2);
    for (let i=0;i<60;i++) simulate(1/60);
    expect(!n.captured && n.partner.out && !slots[1] && slots[0] === kept && OrbTeam.count === start-2, 'Release the same programmer outside');
    fromMap(2); advance(20.1); tap('KeyV'); advance(.92);
    expect($('metroCatch').hidden && !slots[1] && OrbTeam.count === start-2, 'No second commuter across stations or train cycles');
    tap('KeyQ');
    beginGame(false,0,true); closeSheet(false); leaveLook(false);
    expect(!OrbTeam.metCoder && OrbTeam.slots.every(v => !v), 'New city resets the encounter');
    return {exits: exits.length, journeys: 2, commuter: n.name};
  }

  // Fire through the game's ordinary input path at known fixture coordinates.
  function fire(from, to, heavy) {
    beltPick(heavy ? 2 : 0, true);
    cool = guard.novaTime = guard.reload = 0;
    camera.position.copy(from); camera.lookAt(to); camera.updateMatrixWorld();
    useAt(W/2, H/2);
    if (heavy) flyEffects(.9);
  }
  function street() {
    const site = lot();
    warpDistrict(site.id);
    const c = addCar(site.x, site.z, .49, 0xedab27, 0, false, false);
    const point = (x,z) => V(c.x + cos(c.a)*x - sin(c.a)*z, c.y+.66, c.z+sin(c.a)*x+cos(c.a)*z);
    for (const [x,z,index] of [[-5,-.34,2],[5,.69,5],[-.5,6,6]]) {
      fire(point(x,z), point(z === 6 ? x : 0, z === 6 ? 0 : z), false);
      const bits = StreetDamage.mask(c);
      expect(bits && !(bits & ~(3 << (2*index))) && !c.dead, 'Damage leaked from zone ' + index);
      repairCar(c,c.hullMax);
      expect(!StreetDamage.mask(c), 'Repair left stale damage');
    }
    fire(point(-5,-.4), point(0,-.4), true);
    expect(c.dead && StreetDamage.split(c), 'Direct hit must break up the vehicle');

    const n = civilian(c.x+11, c.z+15);
    n.life = n.vital = 64;
    const tick = count => {
      for (let i = 0; i < count; i++) { sim += .02; walkTown(.02); }
    };
    for (const heavy of [false,true]) {
      fire(V(n.x,n.y+1,n.z+5), V(n.x,n.y+1,n.z), heavy);
      expect(n.down > 0, 'Civilian should fall');
      tick(27);
      expect(n.tilt > .75 && !StreetDamage.canFall(n), 'Fall animation and repeat-hit protection');
      tick(108);
      expect(n.down === 0 && n.tilt < .01 && n.vital === 64 && !n.seated && StreetDamage.canFall(n),
        'Civilian should stand up again');
    }
    warpDistrict(districts.find(d => d.name.includes('软件园大牌')).id);
    for (let i = 0; i < 105; i++) { sim += .047; carMotion(.047); }
    const movingCar = cars.find(v => v.autoFlow && v.bot && !v.dead && v.style < 15 && v.sp > 4);
    expect(movingCar, 'No moving traffic');
    const start = V(movingCar.x, movingCar.y, movingCar.z);
    StreetDamage.strike(movingCar, start, 12);
    const mask = StreetDamage.mask(movingCar);
    for (let i = 0; i < 16; i++) { sim += .04; carMotion(.04); }
    expect(mask && mask === StreetDamage.mask(movingCar) && !near(movingCar,start),
      'Moving vehicle lost local damage');
    return {zones: 3, movingStyle: movingCar.style, recovered: true};
  }

  function placement() {
    const g = guard, belt = $('belt');
    const aim = (x,y,z,X,Z) => {
      stand(x,y,z,atan2(X-x,z-Z));
      player.fly = true; player.ground = false;
      player.p = atan2(terrainDeck(X,Z)-y-1.727-.011*sin(sim*1.52), hypot(X-x,Z-z));
      shaking = kick = 0;
      viewCamera(.016); viewCamera(.016);
    };
    const preview = () => {
      const p = placeSpot(g,placementRay(g)); guideBlock();
      expect(!p.err && !p.hidden && near(previewGhost.position,p) &&
        abs(previewGhost.position.y-p.y-p.h/2-.06)<.01, 'Incorrect ghost position: ' + p.err);
      return p;
    };
    const place = () => { cool = 0; clearButtons(); useCenter(false); clearButtons(); };
    // Check the empty site before parking anything on the same lot.
    openBag(1); action('bag-site-' + lot().id); click($('travelBtn'));
    expect(g.slot === 5 && near(preview(),lot()), 'Construction site via bag and map');
    expect(g.stock[16] === 1 && belt.children[7].dataset.icon === 'heli', 'Initial helicopter');
    click(belt.children[7]);
    expect(g.slot === 8 && sizeOf(g).id === 16, 'Helicopter selection');
    aim(-120,390,1248,-43,1108);
    player.p = 1.36; viewCamera(.016); place();
    expect(g.stock[16] === 1 && !g.placements, 'Invalid placement spent stock');
    aim(-120,390,1248,-43,1108);
    const before = preview(); tap('KeyR'); const p = preview();
    expect(near(before,p) && abs(ang(p.theta,before.theta+HPI)) < .001, 'Rotate in place');
    place();
    const heli = g.newRide;
    expect(heli?.support === 2 && heli.ticket === 16 && near(heli,p) &&
      abs(ang(heli.a,p.theta))<.001 && g.stock[16] === 0 && g.slot === 0,
      'Helicopter final position, rotation or stock');
    tap('Digit6'); tap('KeyX');
    expect(followBack && g.slot === 7, 'Third-person SUV placement');
    aim(-137,317,1225,-69,1136);
    const spot = preview(); place();
    expect(g.newRide?.ticket === 4 && near(g.newRide,spot) &&
      abs(g.newRide.y-spot.y)<.01 && slotStatus(g,7)[2] === '∞', 'Unlimited SUV or landing mismatch');
    tap('KeyX');
    openBag(1); action('bag-site-' + lot().id); click($('travelBtn'));
    const occupied = placeSpot(g,placementRay(g));
    expect(near(occupied,lot()) && occupied.err, 'Occupied site must reject a tower');
    place();
    expect(g.placements === 2 && !heli.dead, 'Rejected placement changed existing objects');

    // This fixture contains removable street furniture. Preview is read-only.
    g.rot = 1;
    aim(-349,359,290,-309,123);
    const plan = preview(), count = playerSites.length;
    expect(plan.remove?.length && plan.remove.every(o => !o.dead), 'Destructive or empty preview');
    place();
    const tower = playerSites.at(-1);
    expect(playerSites.length === count+1 && near(tower,plan) && tower.levels === 41 &&
      plan.remove.every(o => o.dead), 'Tower position, structure or cleanup');
    return {placed: g.placements, helicopterStock: g.stock[16], floorCount: tower.levels};
  }

  function structure() {
    const roof = houses.find(b => b.name === '天府软件园 C6');
    const tile = roof?.all.filter(o => !o.dead && o.type === 'floor' && o.y > roof.H-2)[1];
    expect(tile, 'Roof test tile');
    const fall = frames => { for (let i=0; i<frames; i++) controlHero(.016); };
    stand(tile.x,roof.H+3.24,tile.z);
    player.ground=false; player.fly=true;
    pressed.add('KeyC'); pressed.add('ShiftLeft'); fall(75); pressed.clear();
    const top = tile.cover?.top ?? tile.y+tile.h/2;
    expect(abs(player.y-top)<.03, 'Fast descent passed through the roof');
    player.fly=false; fall(120);
    expect(player.ground && abs(player.y-top)<.03, 'Standing roof has no support');
    setHidden(tile); fall(120);
    const drop = top-player.y;
    expect(tile.dead && player.ground && drop>2.5 && drop<6, 'Breached roof still supports the player');

    const tower = houses.find(b => b.name === '环球时代中心 B 座');
    expect(tower?.framePlan && tower.active>1, 'Missing structural test tower');
    const initial = tower.active;
    function hit(u,y,v,r) {
      const [x,z] = worldPair(tower,u,v);
      strain(V(x,y,z),r,14.3,false); Interior.flush();
    }
    function settle() {
      for (let i=0; i<160; i++) {
        sim+=.033; Interior.flush(); updateFalls(.033); runDebris(.033); runEffects(.033);
      }
    }
    hit(0,7.6,20.2,6.36);
    expect(tower.active === initial && cascades.some(q => q.b === tower && q.local && q.list.length),
      'One support loss should release only a local bay');
    settle();
    hit(11,3,13.6,8.2); hit(-2.6,2,15,8.2);
    expect(tower.active < initial && cascades.some(q => q.b === tower && !q.local && q.list.length),
      'Connected support losses should release the upper section');
    settle();
    expect(!cascades.some(q => q.b === tower), 'Unfinished collapse');
    return {drop: +drop.toFixed(2), activeFloors: tower.active};
  }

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
    if (!cancel) [expected[i],expected[j]]=[expected[j],expected[i]];
    expect(gate==='pack' && expected.every((token,k)=>guard.packCells[k]===token &&
      cell(k).dataset.go===(token?'bag-'+token:undefined)), pointerType+' drag '+i+' to '+j);
    expect(expected.slice(0,10).every((token,k)=>$('belt').children[k].dataset.item===(token || '')),
      'Hotbar out of sync with first row');
  }
  function pack() {
    beginGame(false,0,true); closeSheet(false); leaveLook(false); draw();
    const g=guard, belt=$('belt'), start=['path-pulse','slot-2','slot-4','slot-1','slot-5',
      'car-4','car-6','car-16','car-17',null,'slot-3','slot-6'];
    start[12]='plan-1';start[19]='pact';
    expect(g.packCells?.length===40 && g.packCells.every((token,i)=>token===(start[i] ?? null)),
      'Initial inventory and shortcuts');
    const pick = (digit,slot,id) => {
      tap('Digit'+digit);
      const btn=belt.children[(digit+9)%10];
      expect(!gate && g.slot===slot && (id===undefined || sizeOf(g).id===id) &&
        btn.getAttribute('aria-pressed')==='true', 'Wrong item on key '+digit);
    };
    for (const [i,slot] of [0,2,4,1,5,7,8,8,8].entries())
      pick(i+1,slot,i<5 ? undefined : Number(start[i].slice(4)));
    tap('Digit0');
    grid();
    expect(cell(19).dataset.go==='bag-pact' && cell(19).textContent.includes('锁'), 'Locked dragon slot');
    click(point(cell(19)).el);
    expect(gate==='pack' && !g.emberPact && !parkedRigs.some(c=>c.wyrm), 'Early dragon summon');
    dragCell(0,13,'mouse',true); // Cancelling a gesture must keep the item.
    dragCell(0,13); dragCell(13,3); dragCell(13,0);
    dragCell(1,9); // Make 0 a normal shortcut and leave a hole after 1.
    click(point($('packClose')).el);
    pick(1,1); pick(4,0); pick(0,2);
    click(belt.querySelector('[data-slot="0"]'));
    expect(g.slot===1 && !gate, 'Click on remapped shortcut');
    const wheel = deltaY => canvas.dispatchEvent(new WheelEvent('wheel',{deltaY,bubbles:true,cancelable:true}));
    wheel(120);
    expect(g.slot===4 && !gate, 'Wheel must skip empty slots');
    wheel(120);
    expect(g.slot===0 && g.path==='pulse', 'Wheel did not follow remapped first row');
    wheel(-120);
    expect(g.slot===4 && !gate, 'Reverse wheel order');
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
    const slot=g.slot, path=g.path, step=() => {
      sim+=.05; now+=.05; battleTick(.05);
      if (gate || paused || hudPause || g.ended) throw Error('Pickup interrupted play: '+(gate || g.ended || 'pause'));
    };
    const gather = group => {
      for (let i=0; i<40 && group.some(p=>cargo.includes(p)); i++) step();
      expect(group.every(p=>p.taken && !cargo.includes(p)), 'Nearby drops were not collected');
      expect(g.slot===slot && g.path===path, 'Pickup changed selected item');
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
    expect(!gate && g.path===key && g.gear.rank===g.unlocked[key], 'Equip the upgraded pickup');
    return {kills:g.kills, level:g.level, gear:key, rank:g.gear.rank, vehicle:id, keys:g.stock[id]};
  }

  function challenge() {
    let dragonTested=false;
    // Fresh world: earlier damage and placements must not affect progression.
    beginGame(false,0,true); closeSheet(false); leaveLook(false);
    const g = guard;
    g.roll = 833;
    expect(g.trial === 20 && g.slot === 2 && !hasNova(g), 'Trial setup');
    draw();
    challengeHint();
    // Keep the real charge/guide logic, skip cooldowns and discard queued
    // projectiles before impact so the spawn remains usable for all five waves.
    const shots = g.shots, pending = flying.length;
    for (let i=1; i<=21; i++) {
      g.novaTime=cool=0; useAt(W/2,H/2);
      expect(g.shots-shots === min(i,20) && g.trial === max(0,20-i), 'Trial shot ' + i);
      if (i===19) expect(!g.switchGuide && $('switchGuide').hidden && !$('learn').hidden, 'Premature switch prompt');
    }
    expect(flying.length-pending === 20, 'Extra or missing trial projectile');
    flying.length=pending;
    syncBelt(g);
    expect(!$('learn').hidden && !$('switchGuide').hidden, 'Trial exhausted without guidance');
    challengeHint();
    click($('learn'));
    expect(g.phase==='swarm' && g.slot===2 && g.switchGuide && $('learn').hidden,
      'Starting the challenge must not automatically switch items');
    click($('switchGuide'));
    expect(g.phase === 'swarm' && g.slot === 0 && $('switchGuide').hidden, 'Guide button actions');

    // Kill enemies quickly, leaving drops, level-ups, and collection to the director.
    const bosses=new Set(), alarms=new Set(), boxes=[], keys=[];
    let breath=false;
    const step = () => {
      sim+=.065; now+=.065; battleTick(.065);
      if (gate || paused || hudPause || g.ended) throw Error('Challenge interrupted: '+(gate || g.ended || 'pause'));
    };
    for (let i=0; i<5000; i++) {
      if (g.phase==='ready') {
        const box=boxes.at(-1);
        expect(box?.taken && !cargo.includes(box) && g.done===g.crowns && g.earned.length===g.done &&
          g.unlocked[box.path]>=box.rank && hasNova(g), 'Unclaimed reward for wave '+g.done);
        // A distant vehicle key may follow the chest by several frames.
        for (let j=0; j<95 && g.vehicleWins<g.done; j++) step();
        const key=keys.at(-1);
        expect(g.vehicleWins===g.done && key?.taken && !cargo.includes(key) && g.lastSupport!==key.hint,
          'Uncollected key or stale pickup hint on wave '+g.done);
        syncUI();
        if (g.done===5) {
          expect($('learn').hidden, 'Campaign hint still visible after five waves');
          break;
        }
        challengeHint();
        click($('nextWave'));
        expect(g.phase==='swarm', 'Next wave not started');
      }
      step();
      if (g.phase==='alarm') alarms.add(g.alarm);
      for (const n of monsters.slice()) {
        if (n.dead || n.spawn>.24) continue;
        if (n.captain && !bosses.has(n.name)) {
          if(!n.dragon) expect(n.giant && n.height>10,'Undersized champion '+n.kind);
          if(n.kind==='king'&&!n.dragon)expect(abs(n.height-96)<1,'City-scale champion');
          bosses.add(n.name);
        }
        if (n.kind==='king' && n.phase===1) { wound(n,n.top*.7); continue; }
        if (n.dragon) {
          if (!dragonTested) {
            const anchors=DragonArt.features(n);
            const from=V(player.x,player.y+1.61,player.z);
            const look=key=>anchors[key].clone().sub(from).normalize();
            for (const key of ['a','b','c','heart','hip']) {
              const hit=hitRay(from,look(key),from.distanceTo(anchors[key])).find(h=>h.n===n);
              expect(hit && hit.d>0 && Number.isFinite(hit.p.y),'Unreachable dragon '+key);
              expect(!dragonHit(n,from,look(key),max(0,hit.d-.21),0),'Dragon hit beyond obstruction');
            }
            expect(n.height>=40 && DragonArt.muzzle(n).distanceTo(anchors.b)<n.height*.29,
              'Dragon scale or mouth alignment');
            dragonTested=true;
          }
          breath ||= hazards.some(h => h.kind==='breath');
          if (!breath && n.age<10) continue;
        }
        wound(n,n.top*10);
      }
      if (g.phase==='loot' && g.done>boxes.length) {
        const found=cargo.filter(p=>p.k==='crown');
        const box=found[0];
        expect(found.length===1 && box.val===g.done && !box.taken && g.crowns===boxes.length &&
          box.path in arsenal && box.rank===bountyGrade[g.done], 'Missing physical chest for wave '+g.done);
        const key=cargo.find(p=>p.k==='planV' && p.bossKey);
        expect(key && !key.taken && key.hint, 'Missing boss vehicle key');
        boxes.push(box); keys.push(key);
      }
    }
    expect(g.phase==='ready' && g.done===5 && g.crowns===5 && boxes.length===5 && g.vehicleWins===5,
      'Five chests and five vehicle rewards: '+[g.phase,g.done,g.crowns,boxes.length,g.vehicleWins]);
    expect(bosses.size===6 && alarms.size>=6 && breath && g.emberPact, 'Final boss transition');
    tap('KeyG');
    expect(gate === 'fleet' && $('sheet').querySelector('[data-go="ride4"]:enabled'), 'Dragon unavailable');
    tap('Escape'); tap('KeyI');
    expect(gate==='pack' && cell(19)?.dataset.go==='bag-pact' && cell(19).textContent.includes('\u221e'),
      'Unlocked dragon missing from bag');
    click(point(cell(19)).el);
    expect(!gate && !paused, 'Dragon summon left the bag open');
    const dragon = g.newRide;
    expect(dragon?.wyrm && parkedRigs.includes(dragon), 'Summon the unlocked dragon');
    stand(dragon.x, terrainDeck(dragon.x,dragon.z+1.4), dragon.z+1.4);
    closestActors(); tap('KeyF');
    expect(vehicle === dragon, 'Mount the summoned dragon');
    const start = dragon.y;
    pressed.add('KeyW'); pressed.add('Space');
    for (let i=0; i<135; i++) { sim+=1/60; fleetTick(1/60); }
    pressed.clear(); draw();
    cool=0; useAt(W/2,H/2);
    expect(vehicle === dragon && dragon.y>start+5 && dragon.burst>0 && dragon.fireEnd>sim,
      'Ride, gain altitude and breathe fire');
    expect(dragon.body.flight?.rise>.7 && dragon.body.flight?.glide<.1,'No climb stroke');
    const high=dragon.y;
    pressed.add('KeyW');pressed.add('KeyC');
    for(let i=0;i<62;i++){sim+=1/60;fleetTick(1/60)}
    pressed.clear();draw();
    expect(dragon.body.flight.glide>.93 && dragon.vy<0 && dragon.vy>-8 &&
        dragon.sp>10 && dragon.y>high-8,'No shallow glide after climbing');
    pressed.add('Space');
    for(let i=0;i<58;i++){sim+=1/60;fleetTick(1/60)}
    pressed.clear();draw();
    expect(dragon.body.flight.glide<.09 && dragon.vy>6,'Dragon failed to leave glide');
    tap('KeyJ');
    expect(g.phase==='infinite' && !gate && !paused, 'Continue to endless mode');
    g.nextGiant=0;
    step();
    const giant=g.boss, last=g.dropID;
    expect(giant?.captain, 'Missing endless boss');
    for (let i=0; i<50 && !giant.dead; i++) {
      step();
      if (giant.spawn<=.24) wound(giant,giant.top*10);
    }
    const drops=cargo.filter(p=>p.id>last).map(p=>p.k);
    expect(giant.dead && drops.includes('gear') && drops.includes('planV') && !drops.includes('crown') &&
      g.phase==='infinite' && g.crowns===5, 'Endless rewards must keep the challenge running');
    return {kills:g.kills, bosses:bosses.size, rewards:g.crowns, mounted:true, endless:true};
  }

  function controls() {
    const g = guard, trial = g.trial;
    const advances = () => {
      const t = g.time;
      stepGame(.08,false);
      return g.time > t;
    };
    const sceneClick = () => {
      const args = {button:0, clientX:W/2, clientY:H/2, bubbles:true, cancelable:true};
      canvas.dispatchEvent(new MouseEvent('mousedown',args));
      canvas.dispatchEvent(new MouseEvent('mouseup',args));
    };
    try {
      tap('Escape');
      expect(gate==='pause' && paused && freeCursor && !advances(), 'Esc must pause and release');
      action('page-travel');tap('Escape');
      expect(gate==='pause' && pausePage==='main' && !advances(), 'One level back');
      tap('KeyI'); tap('Escape');
      expect(gate==='pause' && paused && freeCursor && !advances(), 'Closing a bag must keep the HUD paused');
      action('resume');
      expect(!gate && !hudPause && !freeCursor && advances(), 'Continue must actually resume the clock');
      for (const [key, sheet] of [['KeyI','pack'], ['KeyM','map']]) {
        tap('KeyL');
        expect(freeCursor && !armed && advances(), 'L must release without pausing');
        tap(key);
        expect(gate === sheet, 'Missing ' + sheet);
        tap('Escape');
        expect(!gate && freeCursor && !armed, 'Lost release state after ' + sheet);
        sceneClick();
        expect(armed && !freeCursor && !handFire && g.trial === trial, 'Resume click fired after ' + sheet);
      }
      return {rounds:g.trial, resumed:true};
    } finally {
      leaveLook(false);
    }
  }

  function occlusion() {
    const anchor = parkEstate.spinners.find(d => d.o.b?.name.includes('D4'));
    const car = cars.find(c => c.style===3 && !c.dead && !c.bot && blip(c,courtStart)<40);
    expect(anchor && car && !vehicle, 'Missing D4 camera fixtures');
    if (!followBack) tap('KeyX');
    try {
      // Outside the pickup, facing away. The car must block the boom, not the reticle.
      const gap = car.def.w/2+.54, a = car.a;
      stand(car.x+cos(a)*gap-sin(a)*.96,car.y,car.z+sin(a)*gap+cos(a)*.96,a+HPI);
      player.p=.36; draw();
      const hit = sight(W/2,H/2);
      expect(hit.o !== car && (hit.p.x-player.x)*sin(player.a)-(hit.p.z-player.z)*cos(player.a)>0,
        'Reticle hit a parked car behind the player');
      // D4 arcade: look down beside a beam, ascend to the soffit, then descend.
      stand(anchor.x+8.08,.04,courtStart.z,HPI);
      const clear = () => {
        player.p=-1.34; draw();
        const q=camera.position;
        expect(!obAt(q.x,q.y-.08,q.z,.105,.18,0), 'The camera near plane grazed a beam');
      };
      clear(); tap('KeyZ');
      const hold = (key,frames) => {
        pressed.add(key);
        for(let i=0; i<frames; i++) controlHero(1/60);
        pressed.delete(key);
      };
      hold('Space',55); clear();
      expect(player.fly && player.y>1.8 && player.y<2.5, 'Missing low ceiling contact');
      expect(camera.position.y < player.y+1.74, 'Camera crossed the floor above the player');
      const ceiling = camera.position.y;
      hold('KeyC',50); clear();
      expect(player.y<.2, 'Descent blocked');
      return {ceiling:+ceiling.toFixed(2)};
    } finally {
      if (followBack) tap('KeyX');
      stand(courtStart.x,.08,courtStart.z,courtStart.a);
      player.p=courtStart.p;
    }
  }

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
    const initialTip=$('mobileTip').hidden;
    $('mobileTip').hidden=false;
    for(const [i,title] of ['要得','不要管我'].entries()){
      mobileAdvice();draw();
      expect(paused && gate==='mobileAdvice' && $('mobileTitle').textContent==='建议PC浏览器体验','Mobile prompt');
      const b=$('sheet').querySelectorAll('button')[i];
      expect(b.textContent===title,'Mobile choice '+title);
      click(point(b).el);draw();
      expect(!gate && !paused && $('sheet').hidden,'Mobile continue '+title);
    }
    $('mobileTip').hidden=initialTip;
    pointer(canvas,'pointerdown',W/2,H/2); pointer(canvas,'pointercancel',W/2,H/2);
    draw();
    expect(touchUI && !mouseMode, 'Did not switch to touch');
    challengeHint();
    openMenu();
    for(const el of $('sheet').querySelectorAll('button'))point(el);
    action('page-travel');click(point($('sheet').querySelector('[data-go="page-main"]')).el);
    action('page-controls');expect($('sheet').textContent.includes('触屏操作'),'Touch help');
    action('page-main');action('resume');expect(!gate&&!paused&&touchUI,'Touch menu resume');
    warpDistrict(22); stepGame(.22,false); syncUI(); draw();
    click(target('mobTalk').el);
    expect(gate==='angling','Mobile fishing prompt');
    for(let i=0;i<62;i++)Angling.step(1/60);
    press('fishHold');
    click(target('fishBack').el);
    expect(!gate && !paused && guard.trial===20,'Touch casting closed');
    warpDistrict(0); stepGame(.22,false); syncUI(); draw();
    click(target('packToggle').el);
    grid();
    dragCell(0,12,'touch'); dragCell(12,0,'touch');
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
    for (let i=1; i<=21; i++) {
      g.novaTime=cool=0; press('fireTouch');
      expect(g.trial === max(20-i,0) && g.shots === min(i,20), 'Touch trial ' + i);
    }
    flying.length=start; syncUI(); draw();
    if (calm) {
      target('mobTalk');
      click(target('learn').el);
    }
    expect(g.phase==='swarm' && g.switchGuide && !$('switchGuide').hidden && $('learn').hidden, 'Wrong in-wave guide');
    for (const id of ['stick','leap','mobBoard','fireTouch','swapBuild']) target(id);
    const clip=g.clip;
    click(target('switchGuide').el);
    expect(g.slot===0 && !g.switchGuide && $('switchGuide').hidden && g.shots===20, 'Switch tap leaked into gameplay');
    g.novaTime=cool=0; press('fireTouch');
    expect(g.shots===21 && g.clip===clip-1 && g.trial===0 && g.phase==='swarm', 'First action after switch');
    return {width:innerWidth,height:innerHeight,shots:g.shots};
  }

  function clock() {
    beginGame(); soundOn=false;
    const g=guard;
    draw();
    expect(g.phase==='ready'&&g.nextIn===30&&$('nextWave').textContent.includes('30 秒'), 'Countdown did not start at 30s');
    const atStart=g.slot;
    const snapshots=[];
    for(const [id,n] of [[0,30],[1,60],[2,180],[3,180],[4,180],[5,180]]){
      g.done=id; scheduleChallenge(g);
      expect(g.nextIn===n, 'Wrong interval at '+id);
      draw();
      snapshots.push($('nextWave').textContent);
      expect($('nextWave').textContent.includes(n+' 秒'),'Countdown missing for tier '+id);
    }
    g.done=0;scheduleChallenge(g);
    battleTick(.01,11.25);
    const rest=g.nextIn;
    expect(abs(rest-18.75)<1e-6,'Elapsed time must not be slowed by the frame cap');
    openBag(); countChallenge(g,21);
    expect(gate==='pack'&&g.nextIn===rest,'Inventory did not stop the clock');
    click($('packClose'));draw();
    const oldPause=hudPause;hudPause=true;countChallenge(g,33);hudPause=oldPause;
    expect(g.nextIn===rest,'Paused UI spent time');
    const oldRace=race;race={};countChallenge(g,40);race=oldRace;
    expect(g.nextIn===rest,'Side activity interruption');
    battleTick(.016,rest-.001);draw();
    expect(g.phase==='ready'&&$('nextWave').classList.contains('imminent'),'Started early');
    battleTick(.016,.001);draw();
    expect(g.phase==='swarm'&&g.wave===1&&g.nextIn===null&&$('rest').hidden&&g.slot===atStart,'First timed start');
    const waveQueue=g.queue;
    countChallenge(g,500); tap('KeyJ');
    expect(g.queue===waveQueue&&g.wave===1,'Repeated start on timer and keypress');
    beginGame();
    const fresh=guard;countChallenge(fresh,29.9);
    tap('KeyJ');const queue=fresh.queue;
    expect(fresh.phase==='swarm'&&fresh.nextIn===null,'Manual start during countdown');
    countChallenge(fresh,1);
    expect(fresh.queue===queue,'Expired countdown started a duplicate wave');
    beginGame();const next=guard;next.done=1;next.phase='loot';scheduleChallenge(next);
    countChallenge(next,60);
    expect(next.nextIn===0&&next.phase==='loot','Started on top of pending loot');
    next.phase='ready';countChallenge(next,.01);
    expect(next.phase==='swarm'&&next.wave===2,'Did not resume after chest');
    beginGame();const end=guard;end.done=5;scheduleChallenge(end);
    countChallenge(end,180);
    expect(end.phase==='infinite'&&end.nextIn===null,'Endless mode did not start');
    breakEndless();countChallenge(end,240);
    expect(end.phase==='ready'&&end.nextIn==null,'Manual stop re-entered endless');
    beginGame();
    return {intervals:snapshots.length,free:guard.phase};
  }

  function water() {
    beginGame(); soundOn=false;
    const x=-119, z=295, inlet=z-10, sealed=z-26;
    const cut=(s,r)=>strain(V(x,-.05,s),r,6.1,true);
    const tick=seconds=>{
      for(let i=0;i<round(seconds*40);i++) {now+=.025;simulate(.025);}
    };
    const level=currentAt(x,z).h;
    expect(isRiver(x,z)&&level<groundAt(x,z-10)-.3,'D4 river must sit below its bank');
    expect(!BankFlow.at(x,inlet),'Initial water in intact terrain');
    cut(sealed,5.22);cut(inlet,7.35);tick(.46);
    expect(!BankFlow.at(x,sealed)&&!BankFlow.at(x,inlet),'Water crossed a sealed bank');
    cut(z-3,5.83);
    const floor=Peak.ground(x,inlet);
    Object.assign(player,{x,z:inlet,fly:false,ground:false,y:floor+.35,vx:0,vy:0,vz:0});
    tick(.6);
    const initial=currentAt(x,inlet).h;
    expect(initial>floor+.2&&initial<level-.1&&currentAt(x,inlet).bank,'First inflow must be visible');
    tick(1.3);
    const raised=currentAt(x,inlet).h;
    expect(raised>initial&&raised<=level+.04,'Water must rise gradually');
    tick(5);
    const wet=currentAt(x,inlet);
    expect(abs(wet.h-level)<.055&&wet.depth>2&&overWater(x,inlet),'Pit failed to settle at the river surface');
    expect(!BankFlow.at(x,sealed)&&!overWater(x,sealed),'Water leaked between two disconnected holes');
    const contact=waterContact(V(x,9,inlet),V(0,-1,0),27);
    expect(contact&&abs(contact.p.y-wet.h)<.035,'Placement plane differs from the visible pool');
    expect(player.swim&&abs(player.y+.79-wet.h)<.23,'Swimmer did not rise with the water');
    const before=player.y;
    pressed.add('KeyC');tick(.66);pressed.clear();
    expect(player.swim&&player.y<before-1,'Cannot dive inside the flooded pit');
    pressed.add('Space');tick(1.72);pressed.clear();
    expect(player.y>before-.4,'Cannot return to the surface');
    Object.assign(player,{x,z:sealed,y:Peak.ground(x,sealed)+.12,vy:0});
    const c=addCar(x,inlet,0,Motor.spec[4].color,4,false,false);
    c.y=3;c.grounded=false;
    tick(1.6);
    expect(!player.swim&&player.y<level-.6,'Dry excavation acted like water');
    expect(carWater(c)&&hullInWater(c)&&abs(c.y-(wet.h-.25))<.35,'Car support did not track water level');
    draw();
    const result={level,initial,raised,final:wet.h,car:c.y};
    beginGame();
    expect(!BankFlow.at(x,inlet)&&!overWater(x,inlet)&&paved(x,inlet),'Reset left a submerged bank');
    Object.assign(player,{x,z:300,y:level-.75,a:0,ground:false,fly:false,vx:0,vy:0,vz:0,depth:null});
    pressed.add('KeyW');tick(1.12);
    expect(player.swim&&isRiver(player.x,player.z),'Unexpected river-bank walk-through');
    pressed.add('Space');tick(1.38);pressed.clear();
    expect(!player.swim&&player.ground&&!isRiver(player.x,player.z)&&player.y>level+.44,'Cannot climb the lowered river bank');
    const launch=327,h=currentAt(x,launch).h;
    Object.assign(player,{x,z:launch-1,y:h-.15});
    takeParked(parkAt({id:15,x,y:h,z:launch,theta:PI}));
    expect(vehicle?.support===1&&abs(vehicle.y-h)<.22,'Launch above water');
    pressed.add('KeyW');tick(.98);pressed.clear();draw();
    expect(vehicle?.z>launch+5&&abs(vehicle.y-currentAt(vehicle.x,vehicle.z).h)<.27,'Boat drifted off the lowered waterline');
    beginGame();
    return result;
  }

  function campus() {
    beginGame(false,0,true); closeSheet(false); leaveLook(false);
    const g=guard;
    for (const i of [11,15,28,17,22,0]) {
      tap('Escape');
      action('page-travel'); click($('sheet').querySelector('[data-district="'+i+'"]'));
      expect(!gate && !hudPause && lastArrival===i && Number.isFinite(player.y), 'Travel '+i);
    }
    tap('KeyI'); action('bag-plan-1');
    expect(!gate && g.slot===5 && g.planPick===1, 'Select the campus plan');
    warpDistrict(32);
    const preview = () => {viewCamera(.016);return placeSpot(g,placementRay(g))};
    const site=preview(), count=playerSites.length, total=stat.size;
    expect(!site.err && site.id===1 && !site.remove.some(o=>o.dead), 'D4 preview');
    const checkBuilding = b => {
      const stops=parkLifts.filter(p=>p.b===b), parked=cars.filter(c=>c.homeGarage===b && !c.dead);
      expect(b.placed && b.active===5 && parked.length===16 && parked.every(c=>c.y< -4),'Basement');
      expect(stops.length===29 && stops.every(p=>!parkLiftFault(p)),'D4 lift service');
      expect(parkStops.filter(p=>p.b===b && !p.o.dead).length>=65,'D4 amenities');
      for(const [u,v,t] of [[-47.3,-27.45,0],[-24,-27.45,-4.125],[-34,0,.775],[-34,18,0],[-34,-18,0]]){
        const [x,z]=worldPair(b,u,v);
        expect(abs(D4Access.surface(x,z,u>=-32 && v< -24?-2:1)-t)<.07,'Ramp '+u+'/'+v);
      }
    };
    expect(playerSites.length===count && stat.size===total && buildSite(site),'Commit campus');
    const first=playerSites.at(-1);
    checkBuilding(first);
    const slots=stat.size, active=playerSites.length, cars0=cars.length;
    const replacement=emptySlot(first.x,first.z,site,HPI);
    expect(!replacement.err && replacement.whole.has(first) && first.active===5 &&
      !first.all.some(o=>o.dead),'Rotation must not remove an occupied lot during preview');
    expect(buildSite(replacement) && first.all.every(o=>o.dead),'Replace campus');
    const second=playerSites.at(-1);
    expect(second!==first && playerSites.length===active && abs(second.si-1)<.01 &&
      cars.length===cars0 && stat.size<=slots+12,'Recycling on rebuild');
    checkBuilding(second);
    return {levels:second.levels,garage:second.parking.length,stops:parkLifts.filter(p=>p.b===second).length};
  }

  function angling() {
    beginGame(false,0,true); closeSheet(false); leaveLook(false);
    const g=guard;
    stand(-242,.05,340,0);
    expect(!Angling.near(),'Inland casts');
    player.a=PI;
    expect(Angling.near()?.kind==='fish','Unmarked shore cast');
    tap('Escape'); action('page-travel'); click($('sheet').querySelector('[data-district="22"]'));
    const p=Angling.near();
    expect(p?.westView && p.x<player.x && abs(p.z-player.z)<.1,'Bridge sight line');
    const button = pressed => window.dispatchEvent(new KeyboardEvent(pressed?'keydown':'keyup',{code:'Space',bubbles:true,cancelable:true}));
    // Read only the public HUD. Simulate a real hold/release based on bar speed.
    function reel() {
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
    cool=0; draw(); tap('KeyE');
    expect(gate==='angling' && $('fishHold'),'Start fishing');
    reel();
    expect($('fishTitle').textContent==='恭喜获得麻将桌' && g.mahjong===1 &&
      g.packCells.includes('plan-2'),'Table award');
    click($('fishLeave'));
    expect(!gate && g.slot===5 && g.planPick===2 && !placeSpot(g,placementRay(g)).err,'Usable table preview');
    cool=0; placeLatch=false; placeItem(placementRay(g));
    expect(g.mahjong===0 && Angling.near()?.kind==='table','Place on bridge');
    cool=0; tap('KeyE');
    expect(g.mahjong===1,'Retrieve table');
    stand(-242,.05,340,PI); g.hp=40; cool=0; draw(); tap('KeyE');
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
    return {species:g.creel.size,hp:g.hp,table:g.mahjong};
  }

  function cup() {
    beginGame(false,0,true); closeSheet(false); leaveLook(false);
    function advance(n) {
      for(let i=0;i<n && !paused;i++)simulate(1/60);
      draw();
    }
    const choose=what=>click(document.querySelector('[data-cup="'+what+'"]'));
    expect(GrandPrix.pinId>42 && districts[GrandPrix.pinId]?.short==='环球飞环','Append map pin after earlier destinations');
    warpDistrict(GrandPrix.pinId);advance(10);tap('KeyF');advance(10);
    expect(vehicle && GrandPrix.near(),'Driver in pit lane');
    tap('KeyE');expect(gate==='cup','Open race from car');
    choose('ride20');choose('start');
    expect(vehicle.style===20 && race.cup && race.riders.length===9 && cars.filter(c=>c.cupBot).length===8,'Start a full grid on a sports bike');
    pressed.add('KeyW');pressed.add('ShiftLeft');advance(100);
    expect(race.countdown>0 && race.riders.every(p=>p.speed===0),'Hold grid during countdown');
    advance(330);
    expect(race.riders.every(p=>p.progress>0) && race.lap===1,'Eight opponents cross the line');
    advance(60*155);
    pressed.clear();
    expect(race.finished && race.lap===2 && race.lastLap>0 && race.me.progress>=GlobalTrack.length*2 && gate==='cup','Two complete laps to results');
    const result={place:race.place,time:race.time,length:GlobalTrack.length};
    expect(result.place>0 && result.place<=9 && result.time>race.lastLap,'Race classification');
    choose('leave'); advance(10);
    expect(!race && vehicle && !gate && !cars.some(c=>c.cupBot),'Resume free drive without duplicate cars');
    return result;
  }
  function companions() {
    beginGame(false,0,true); closeSheet(false); leaveLook(false);
    function advance(n) {
      for(let i=0;i<n && !paused;i++)simulate(1/60);
      draw();
    }
    expect(OrbTeam.count===10 && OrbTeam.slots.length===3 && OrbTeam.slots.every(p=>!p),'Ten balls and three empty slots');
    tap('Digit3');advance(20);
    expect(OrbTeam.held(),'Select the capsule from the third belt slot');
    const c=cars.find(c=>c.cupPit===1);
    stand(c.x,c.y,c.z+5.5);player.p=-.161;modeCam=0;followBack=false;cool=0;viewCamera(.02);draw();
    useAt(W/2,H/2);advance(60);
    expect(OrbTeam.count===9 && OrbTeam.slots[0]?.id==='bike' && !cars.includes(c),'Pick up bike into a slot');
    tap('KeyI');expect(gate==='pack','Backpack with passenger slot');tap('KeyI');
    OrbTeam.select(0);advance(14);
    expect(OrbTeam.selection===0 && OrbTeam.held(),'Select captured bike');
    useAt(W/2,H/2);advance(60);
    expect(OrbTeam.count===9 && !OrbTeam.slots[0] && cars.filter(k=>k===c).length===1,'Restore original vehicle without duplication');
    const s=OrbTeam.supply.find(p=>!p.prize);
    stand(s.x,s.y-.69,s.z);advance(20);
    expect(OrbTeam.count===19,'Pick up ten on foot');
    return {remaining:OrbTeam.count,slots:OrbTeam.slots.length};
  }

  function trafficShadows(){
    // Exercise the real draws. A camera moving at 50 m/s covers 1.67 m each
    // 30 Hz frame, much farther than a texel in either map.
    const oldTier=budget.tier,original=renderer.render,oldPlayer={...player};
    let statics=0,mobiles=0;
    const canSee=(b,lens)=>{const mesh=b.drawn||b.mesh;return mesh.visible&&lens.layers.test(mesh.layers)};
    renderer.render=function(stage,lens){
      if(stage===scene&&lens===sunCam){
        statics++;
        expect(renderer.getRenderTarget()===shadows&&canSee(stat,lens),'Missing static shadow geometry');
        expect(!moving.some(b=>canSee(b,lens)),'Moving traffic leaked into a cached shadow frame')
      }
      if(stage===scene&&lens===motionCam){
        mobiles++;
        expect(renderer.getRenderTarget()===motionShadows,'Wrong dynamic shadow target');
        expect(groups.every(b=>canSee(b,lens)===!!(b.dynamic&&b.cast)),'Wrong live caster set');
        expect(uniforms.motionSize.value===motionShadows.width&&motionShadows.depthTexture===uniforms.motionMap.value,'Wrong depth map after resize');
        const e=motionM.elements;
        expect([e[12],e[13]].every(x=>abs(x*motionShadows.width*.5-round(x*motionShadows.width*.5))<1e-5),'Sub-texel camera jitter')
      }
      return original.call(this,stage,lens)
    };
    try {
      for(const tier of [0,6]){
        adjustBudget(tier,'test',true);
        shadowDirty=true;
        for(let i=0;i<5;i++){
          const z=155-i*50/30;
          stand(RoadReal.avenueX(z)+7.935,.1,z);
          draw()
        }
        expect(renderer.getContext().getError()===0,'WebGL error on shadow tier '+tier)
      }
      expect(mobiles===10&&statics>=2&&statics<10,'Shadow cadence is coupled');
      return {statics,mobiles}
    } finally {
      renderer.render=original;
      Object.assign(player,oldPlayer);adjustBudget(oldTier,'test',true);shadowDirty=reflectDirty=true
    }
  }
  const cases = {
    trafficShadows, orbcitizen:()=>checkOrbCitizen({draw,expect,stand,tap}),
    crashimpact:()=>checkCrashImpact({draw,expect,stand}),
    fallimpact:()=>checkFallImpact({draw,expect}),
    cup, companions, campus, angling, water, clock, pack, drops, courtyard, cockpit:()=>checkCockpit({draw,expect,stand,tap}), occlusion, controls, touch, startup, entrance, camera:cameraMode, metro, street, placement, structure, challenge};
  return name => {
    checks = 0;
    try {
      if(name!=='startup')startTestPage();
      const summary = cases[name]();
      draw();
      const gl = renderer.getContext();
      expect(!gl.isContextLost() && gl.getError() === gl.NO_ERROR, 'WebGL error');
      return {name, checks, summary};
    } catch (error) {
      return {name, failure:String(error.message || error)};
    } finally {
      pressed.clear();
    }
  };
})();
