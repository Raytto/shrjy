  function cup() {
    beginGame(false,0,true); closeSheet(false); leaveLook(false);
    function advance(n) {
      for(let i=0;i<n && !paused;i++)simulate(1/60);
      draw();
    }
    const choose=what=>click(document.querySelector('[data-cup="'+what+'"]'));
    expect(GrandPrix.pinId>42 && districts[GrandPrix.pinId]?.short==='环球飞环','Append map pin after earlier destinations');
    warpDistrict(GrandPrix.pinId);advance(10);tap('Key'+SceneKeys.label('ride','F'));advance(10);
    expect(vehicle && GrandPrix.near(),'Driver in pit lane');
    tap('KeyE');expect(gate==='cup','Open race from car');
    choose('ride20');choose('start');
    expect(vehicle.style===20 && race.cup && race.riders.length===9 && cars.filter(c=>c.cupBot).length===8,'Start a full grid on a sports bike');
    function checkRaceInput(stage){
      const shots=guard.shots,clip=guard.clip;
      cool=0;syncLook();
      expect($('cross').hidden,stage+' has no reticle');
      mockLock(()=>{
        playMouse(true);
        for(const button of [0,2])canvas.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,cancelable:true,button}));
        quickKey('KeyK');useAt(W/2,H/2);fireGuard(W/2,H/2);
        expect(!aiming&&!handFire&&!fireKey,stage+' blocks mouse aim, click and K');
        // A trigger might already be down as the grid appears. It must not
        // become an automatic shot when the player returns to the street.
        handFire=fireKey=aiming=true;tickInput(1/60);
        expect(!aiming&&!handFire&&!fireKey&&guard.shots===shots&&guard.clip===clip,stage+' clears held triggers without charging ammo');
      });
    }
    checkRaceInput('Grid');
    pressed.add('KeyW');advance(100);
    expect(race.countdown>0 && race.riders.every(p=>p.speed===0),'Hold grid during countdown');
    pressed.clear();
    driveCupLaps(330);
    checkRaceInput('Driving');
    expect(race.riders.every(p=>p.progress>0) && race.lap===1,'Eight opponents cross the line');
    driveCupLaps();
    expect(race.finished && race.lap===2 && race.lastLap>0 && race.me.progress>=GlobalTrack.length*2 && gate==='cup','Two complete laps to results');
    const result={place:race.place,time:race.time,length:GlobalTrack.length};
    expect(result.place>0 && result.place<=9 && result.time>race.lastLap,'Race classification');
    choose('leave'); advance(10);
    expect(!race && vehicle && !gate && !cars.some(c=>c.cupBot),'Resume free drive without duplicate cars');
    syncLook();
    expect($('cross').hidden&&!handFire&&!fireKey&&!aiming,'No queued trigger or reticle when returning to the street');
    mockLock(()=>{
      playMouse(true);
      const mouse=type=>canvas.dispatchEvent(new MouseEvent(type,{bubbles:true,cancelable:true,button:2}));
      const normal=camera.fov;
      mouse('mousedown');viewCamera(.22);
      expect(aiming&&!$('cross').hidden&&camera.fov<normal-5,'Hold RMB to aim in road vehicles '+[aiming,$('cross').hidden,normal,camera.fov,locked,denied,armed,freeCursor,usingHud,requesting]);
      mouse('mouseup');viewCamera(.22);
      expect(!aiming&&$('cross').hidden&&camera.fov>57,'Dropping aim restores the road view')
    });
    return result;
  }
  function companions() {
    beginGame(false,0,true); closeSheet(false); leaveLook(false);
    function advance(n) {
      for(let i=0;i<n && !paused;i++)simulate(1/60);
      draw();
    }
    expect(OrbTeam.count===10 && OrbTeam.slots.length===3 && OrbTeam.slots.every(p=>!p),'Ten balls and three empty slots');
    draw();
    const empty=equipTestOrb();advance(20);
    expect(OrbTeam.held()&&!OrbTeam.selected(),'Select the empty capsule from its current item slot');
    const c=cars.find(c=>c.cupPit===1);
    expect(c&&c.def.motorbike,'Real motorcycle at the first pit');
    stand(c.x,c.y,c.z+5.5);player.p=-.161;modeCam=0;followBack=false;viewCamera(.02);draw();
    const aim=camera.getWorldDirection(new T.Vector3()),origin=camera.position.clone();
    const wall=scanRay(origin,aim,31,false),bike=StreetDamage.carRay(c,origin,aim,31,.154);
    useAt(W/2,H/2);advance(48);
    expect(OrbTeam.roll&&OrbTeam.roll.end==null&&OrbTeam.count===10&&cars.includes(c),'Motorcycle still in the world during the capture roll');
    for(let i=0;i<110&&OrbTeam.roll&&OrbTeam.roll.t<1.355;i++)simulate(1/60);
    const random=Math.random;
    try{
      Math.random=()=>.12;
      for(let i=0;i<4&&OrbTeam.roll?.end==null;i++)simulate(1/60)
    }finally{Math.random=random}
    expect(OrbTeam.roll?.end===100&&OrbTeam.selected()?.c===c&&Pack.selected(guard)==='orb-0','Successful roll selects this motorcycle');
    advance(46);
    expect(OrbTeam.count===9 && OrbTeam.slots[0]?.id==='bike' && !cars.includes(c),'Pick up bike into a slot '+JSON.stringify({count:OrbTeam.count,slot:OrbTeam.slots[0]?.id,origin,aim,wall:[wall.d,wall.o?.type],bike:bike?.d,gate,paused}));
    tap('KeyI');expect(gate==='pack','Backpack with passenger slot');tap('KeyI');
    tap('Digit1');expect(!OrbTeam.held(),'Switch to fists without releasing the vehicle');
    const filled=equipTestOrb('orb-0');advance(14);
    expect(filled.key>=2&&filled.key<=9&&OrbTeam.selection===0&&OrbTeam.held(),'Select captured bike by its new shortcut');
    useAt(W/2,H/2);advance(60);
    expect(OrbTeam.count===9 && !OrbTeam.slots[0] && cars.filter(k=>k===c).length===1,'Restore original vehicle without duplication');
    const s=OrbTeam.supply.filter(p=>!p.prize).sort((a,b)=>blip(a,player)-blip(b,player))[0];
    expect(s,'A naturally spawned orb supply exists');
    stand(s.x,s.y-.69,s.z);advance(20);
    expect(OrbTeam.count===19&&!OrbTeam.supply.includes(s)&&Pack.selected(guard)==='orb-empty'&&
      guard.packCells.indexOf('orb-empty')>0&&guard.packCells.indexOf('orb-empty')<9,'Pick up ten on foot and select the moved stack');
    advance(36);expect(OrbTeam.count===19,'One pickup cannot be processed twice');
    return {remaining:OrbTeam.count,slots:OrbTeam.slots.length,empty,filled};
  }
