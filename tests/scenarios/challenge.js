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
    for (let i=1; i<=20; i++) {
      g.novaTime=cool=0; useAt(W/2,H/2);
      expect(g.shots-shots === min(i,20) && g.trial === max(0,20-i), 'Trial shot ' + i);
      if (i===19) expect(!g.switchGuide && $('switchGuide').hidden && !$('learn').hidden, 'Premature switch prompt');
    }
    expect(flying.length-pending === 20, 'Extra or missing trial projectile');
    flying.length=pending;
    syncBelt(g);
    expect(!$('learn').hidden && $('switchGuide').hidden && g.slot===0 && tool===0 && !g.switchGuide &&
      !g.packCells.includes('slot-2') && !$('belt').children[2].dataset.item &&
      $('belt').children[1].getAttribute('aria-pressed')==='true','Trial must clear the spent key and equip the sidearm');
    useAt(W/2,H/2);
    expect(g.shots===shots+20 && !handFire && !fireKey,'Depleting the cannon must not fire the next weapon');
    challengeHint();
    $('learn').click();
    expect(g.phase==='ready','Clicking a read-only hint fired the challenge');
    click($('nextWave'));
    expect(g.phase==='swarm' && g.slot===0 && !g.switchGuide && $('learn').hidden && $('switchGuide').hidden,
      'Starting the challenge must preserve the automatic switch');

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
    expect(bosses.size===6 && alarms.size>=6 && breath && !g.emberPact && !Firefriend.ready(g), 'No dragon mount on wave 5');
    expect(!OrbTeam.slots.some(o=>o?.id==='dragon'), 'No dragon token in companion slots');
    tap('KeyG');
    expect(gate==='fleet' && $('sheet').querySelector('[data-go="ride4"]:disabled'), 'Defeating the dragon keeps summon locked');
    tap('Escape');
    // Exercise legacy ownership separately from the wave rewards above.
    g.emberPact=true;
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
    closestActors();draw();tap('Key'+SceneKeys.label('ride','F'));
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
        dragon.sp>120 && dragon.sp<=138.01 && dragon.y>high-8,'No shallow glide after climbing');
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
