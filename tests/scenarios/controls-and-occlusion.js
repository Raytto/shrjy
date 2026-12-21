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
      mockLock(()=>{
        playMouse(true);
        const mouse=type=>canvas.dispatchEvent(new MouseEvent(type,{bubbles:true,cancelable:true,button:2}));
        syncLook();expect(!aiming&&$('cross').hidden,'No foot reticle before aiming');
        const idle=HeroLook.arm(player,-1,0,0);
        mouse('mousedown');viewCamera(.2);
        expect(aiming&&!$('cross').hidden&&camera.fov<49&&HeroLook.arm(player,-1,0,0)<idle-.2,'RMB raises arms and narrows view');
        mouse('mouseup');viewCamera(.22);
        expect(!aiming&&$('cross').hidden&&camera.fov>58,'Release RMB to lower sight');
        const grab=canvas.requestPointerLock;
        // Losing the lock without the DOM event must still release throttle
        // and fire. The first click back must never fire a stray round.
        pressed.add('KeyW');handFire=true;
        Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>null});
        reconcileCapture();
        expect(cursorPanel&&freeCursor&&!armed&&!locked&&!pressed.size&&!handFire,'Silent unlock did not cancel controls');
        const a=player.a,x=player.x;
        canvas.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,clientX:50,clientY:70,movementX:23}));
        tap('KeyW');reconcileCapture();
        expect(player.a===a&&player.x===x&&!pressed.size&&!$('sheet').hidden,'Unlocked input leaked');
        canvas.requestPointerLock=()=>{throw Error('blocked')};action('resume');
        expect(cursorPanel&&guard.lockRetry&&!armed&&!handFire,'Denied lock needs retry card');
        action('unlocked');reconcileCapture();
        expect(!cursorPanel&&unlockedChoice&&armed,'Explicit compatibility control');
        tap('KeyI');expect(gate==='pack','Unlock inventory');
        tap('Escape');reconcileCapture();
        expect(!cursorPanel&&!gate&&unlockedChoice&&armed&&!requesting,'Keep explicit compatibility after inventory');
        expect($('releaseGuide').dataset.captured==='compatible'&&$('escapeText').textContent.includes('兼容控制'),'Show the selected mouse mode');
        openSheet('phone','<div>Phone</div>');openSheet('cup','<div>Lobby</div>');closeSheet(true);
        leaveLook(false);playMouse(true);reconcileCapture();
        expect(!cursorPanel&&!guard.lockRetry&&!gate&&unlockedChoice&&armed&&!requesting,'No lock retry at event start');
        leaveLook(false);reconcileCapture();
        expect(unlockedChoice&&armed&&!freeCursor,'Restore explicit compatibility after a passive handoff');
        leaveLook(false);
        const savedTouch=touchUI,savedPad=padActive;
        touchUI=true;reconcileCapture();expect(!cursorPanel,'Touch left open');
        touchUI=false;padActive=true;reconcileCapture();expect(!cursorPanel,'Pad left open');
        touchUI=savedTouch;padActive=savedPad;
        let held=null;
        Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>held});
        canvas.requestPointerLock=()=>{held=canvas;grab()};
        lockView();
        expect(!guard.compatibleLook&&!unlockedChoice,'Manual lock retry resets compatibility');
        expect(locked&&!guard.lockRetry&&!handFire&&!cursorPanel,'Failed to relock after stale flag')
      });
      tap('Escape');
      expect(!gate && !paused && freeCursor && cursorPanel && advances(), 'Esc card keeps the world live');
      expect(getComputedStyle($('hud')).visibility==='visible','Esc keeps HUD interactive');
      $('camToggle').click();
      expect(!cursorPanel&&!gate&&freeCursor&&!armed&&usingHud&&advances(), 'First HUD click must dismiss the card only');
      $('atlasQuick').click();
      expect(gate==='map'&&!cursorPanel,'Open HUD map without stacking card');
      exitDockedMap();
      expect(!gate&&freeCursor&&!armed&&advances(),'Map close keeps cursor');
      tap('KeyI');tap('Escape');
      expect(!gate&&freeCursor&&!armed&&advances(),'Bag close keeps cursor');
      reconcileCapture();expect(cursorPanel&&freeCursor&&!armed,'Esc card missing after HUD closes');
      mockLock(()=>{
      sceneClick();
      expect(!usingHud&&armed&&!freeCursor&&!handFire,'Only a scene click resumes camera after HUD input');
      tap('Escape');action('resume');
      expect(!gate && !hudPause && !freeCursor && advances(), 'Continue returns camera');
      for (const [key, sheet] of [['KeyI','pack'], ['KeyM','map']]) {
        tap('KeyL');
        expect(freeCursor && !armed && advances(), 'L must release without pausing');
        tap(key);
        expect(gate === sheet, 'Missing ' + sheet);
        if(sheet==='map')exitDockedMap();else tap('Escape');
        expect(!gate && freeCursor && !armed, 'Lost release state after ' + sheet);
        sceneClick();
        expect(armed && !freeCursor && !handFire && g.trial === trial, 'Resume click fired after ' + sheet);
      }
      });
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
