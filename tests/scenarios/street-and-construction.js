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
    expect(!player.fly&&player.ground,'Descent must return to on-foot movement without Z');
    fall(120);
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
