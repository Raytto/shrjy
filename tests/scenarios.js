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
  function startup() {
    draw();
    expect($('splash').hidden && !gate && !paused && guard.phase === 'ready', 'Direct entry');
    expect(guard.trial === 20 && guard.slot === 2 && !guard.rushMode, 'Initial 20 rounds');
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
    stand(courtStart.x, .045, courtStart.z);
    return {passages: 6, peak: ramp.peak};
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
    board(); draw();
    expect(!vehicle && !followBack && modeCam === 0, 'Leave vehicle in first person');
    tap('KeyX');
    expect(followBack && modeCam === 1, 'X did not toggle the camera');
    tap('KeyX');
    return {button: toggle.textContent};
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
    return {exits: exits.length, journeys: 2};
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
    expect(g.stock[16] === 1 && belt.children[8].dataset.icon === 'heli', 'Initial helicopter');
    click(belt.children[8]);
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
    tap('Digit8'); tap('KeyX');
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

  function challenge() {
    // Fresh world: earlier damage and placements must not affect progression.
    beginGame(false,0,true); closeSheet(false); leaveLook(false);
    const g = guard;
    g.roll = 833;
    expect(g.trial === 20 && g.slot === 2 && !hasNova(g), 'Trial setup');
    draw();
    // Keep the real charge/guide logic, skip cooldowns and discard queued
    // projectiles before impact so the spawn remains usable for all five waves.
    const shots = g.shots, pending = flying.length;
    for (let i=1; i<=21; i++) {
      g.novaTime=cool=0; useAt(W/2,H/2);
      expect(g.shots-shots === min(i,20) && g.trial === max(0,20-i), 'Trial shot ' + i);
      if (i===19) expect(!g.trialGuide && !g.switchGuide, 'Premature guide');
    }
    expect(flying.length-pending === 20, 'Extra or missing trial projectile');
    flying.length=pending;
    syncBelt(g);
    expect(!$('learn').hidden && !$('switchGuide').hidden, 'Trial exhausted without guidance');
    click($('learn')); click($('switchGuide'));
    expect(g.phase === 'swarm' && g.slot === 0 && $('switchGuide').hidden, 'Guide button actions');

    // Advance the real director, loot, upgrades and boss transitions.
    // Force damage only; never assign completion, crowns or dragon ownership.
    const bosses = new Set(), alarms = new Set();
    let breath = false;
    for (let i=0; i<5000 && !g.ended; i++) {
      if (gate === 'level') { action('pick0'); continue; }
      if (gate || paused) break;
      if (g.phase === 'ready') click($('nextWave'));
      sim += .065; now += .065; battleTick(.065);
      if (g.phase === 'alarm') alarms.add(g.alarm);
      for (const n of monsters.slice()) {
        if (n.dead || n.spawn>.24) continue;
        if (n.captain) bosses.add(n.name);
        if (n.kind === 'king' && n.phase === 1) { wound(n,n.top*.7); continue; }
        if (n.dragon) {
          breath ||= hazards.some(h => h.kind === 'breath');
          if (!breath && n.age<10) continue;
        }
        wound(n,n.top*10);
      }
    }
    expect(g.ended === 'won' && g.done === 5 && g.crowns === 5, 'Five waves and five rewards');
    expect(bosses.size === 6 && alarms.size >= 6 && breath && g.emberPact, 'Final boss transition');
    action('again'); tap('KeyG');
    expect(gate === 'fleet' && $('sheet').querySelector('[data-go="ride4"]:enabled'), 'Dragon unavailable');
    action('ride4');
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
    return {kills:g.kills, bosses:bosses.size, rewards:g.crowns, mounted:true};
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
      expect(hudPause && freeCursor && !advances(), 'Esc must pause and release');
      tap('KeyI'); tap('Escape');
      expect(!gate && hudPause && freeCursor && !advances(), 'Closing a bag must keep the HUD paused');
      click($('helpGuard')); action('resume');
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
    const target = id => {
      const el=$(id), box=el.getBoundingClientRect();
      const x=round(box.left+box.width/2), y=round(box.top+box.height/2);
      const node=document.elementFromPoint(x,y);
      expect(box.width && box.height && el.contains(node), id + ' covered by ' + (node?.id || node?.tagName));
      return {el,x,y};
    };
    const press = id => {
      const {el,x,y}=target(id);
      pointer(el,'pointerdown',x,y); pointer(el,'pointerup',x,y);
    };
    pointer(canvas,'pointerdown',W/2,H/2); pointer(canvas,'pointercancel',W/2,H/2);
    draw();
    expect(touchUI && !mouseMode, 'Did not switch to touch');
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

  const cases = {occlusion, controls, touch, startup, entrance, camera:cameraMode, metro, street, placement, structure, challenge};
  return name => {
    checks = 0;
    try {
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
