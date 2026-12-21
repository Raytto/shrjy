  function entrance() {
    const door = parkEstate.spinners.find(d => d.o.b?.name.includes('D4'));
    expect(door && !door.o.dead, 'Missing D4 revolving door');
    function walk(frames) {
      let crossed = false, peak = 0;
      pressed.add('KeyW');pressed.add('ShiftLeft');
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
    // Walking the route advances controlHero without a camera pass.
    // Present the live action to the player before dispatching an input.
    const station=()=>{
      closestActors();draw();
      const key=SceneKeys.label('main','E');
      expect(/^[EFRTG]$/.test(key),'No visible station key '+nearestStop()?.title);
      tap('Key'+key)
    };
    const snack = parkStops.find(p => p.kind === 'snack' && p.title.includes('D4'));
    expect(liveStop(snack) && !civicSigns[536], 'D4 snack shelf must work without its former sign');
    stand(snack.px, floorAt(snack.px,.25,snack.pz), snack.pz, atan2(snack.x-snack.px,snack.pz-snack.z));
    guard.hp = guard.maxHP - 23;
    guard.ward = guard.maxWard - 10;
    closestActors();
    expect(nearestStop() === snack, 'Snack shelf must be reachable');
    station();
    expect(guard.hp === guard.maxHP - 7 && guard.ward === guard.maxWard - 2 &&
      guard.pocketSnack === 1 && stationCD(snack) > 0, 'D4 snack pickup, healing and cooldown');
    draw();tap('KeyE');
    expect(guard.hp === guard.maxHP - 7, 'Extra pickup during restock');
    // Walk both wings from the centre of the gallery. The return flight
    // on each stair is offset in X and has to clear the 2F floor opening.
    controlHero(1/60);
    expect(player.walking,'Use walking pace for precise stair landings');
    const b=door.o.b;
    for(const side of [-1,1]) {
      const go=(x,z,level)=>{
        x+=b.x;z=b.z+z*side;
        pressed.add('KeyW');
        for(let f=0; f<ceil(60*16/footPace(false)) && hypot(x-player.x,z-player.z)>.135; f++) {
          player.a=atan2(x-player.x,player.z-z);
          controlHero(1/60);parkEstate.stairHint()
        }
        pressed.clear();
        for(let f=0;f<24;f++)controlHero(1/60);
        expect(hypot(x-player.x,z-player.z)<.27 && (level==null||abs(player.y-level*b.step)<.15),
          'D4 walking route blocked at '+[x,z,level,player.x,player.y,player.z])
      };
      if(side<0){
        // Turn north from the lobby and walk up to a treadmill. Do not
        // teleport through either of the two interior glass partitions.
        stand(b.x-34,.775,b.z-.9,HPI);
        go(-23,.9,0);go(-15.29,1.26,0);go(-15.27,4.61,0);go(-16.224,6.33,0);
        go(-16.224,12.54,0);go(-15.71,23.389,0);go(-9.18,23.389,0);
        go(-6.947,24.4,0);go(-6.947,29.111,0);
        player.a=0;player.p=-.14;cool=0;viewCamera(.18);
        const treadmill=nearestStop();
        expect(treadmill?.kind==='tread','Interior walk to D4 staff gym');
        station();stepGame(.12);
        expect(player.stool?.p===treadmill,'Staff gym inaccessible');
        station();expect(!player.stool,'Dismount treadmill');
      }
      stand(b.x-20.9,.038,b.z-.18,side===1?PI:0);
      if(side>0){
        go(-20.9,4.77,0);go(-24.06,4.77,0);go(-24.06,8.658,0);
      }
      go(-20.9,side>0?8.658:8.08,0);go(-20.9,14.576);go(-18.51,14.576);go(-18.51,8.079,1);
      go(-15.765,8.079,1);go(-15.765,17.011,1);go(-19.7,17.011,1);
      go(-19.7,20.568,1);
      player.a=side>0?PI:0;station();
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
