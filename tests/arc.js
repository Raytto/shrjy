// Hold/release through the same event paths as normal play, even in a wave.
function checkArc({draw,expect,stand,tap,mockLock}){
 beginGame(false,0,true);closeSheet(false);leaveLook(false);
 const c=courts[0],h=c.hoops[1];
 stand(c.x-.9,.012,c.z,HPI);acceptChallenge(true);
 // A new round changes the prompt. Read it only after painting, and keep
 // the original physical key for release even if the prompt changes again.
 const offer=()=>{
   closestActors();draw();
   const letter=SceneKeys.label('main','E');
   expect(SceneKeys.enabled()&&/^[EFRTG]$/.test(letter),'Desktop basketball offer');
   return 'Key'+letter
 };
 const send=(down,code)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 let press=null;
 function key(down){
   if(!down){send(false,press.code);press=null;return}
   const code=offer();
   expect(!press&&!shootout?.hold&&!shootout?.b,'No charge before '+code);
   const handled=!send(true,code);
   press={code,round:shootout,source:shootout?.hold};
   expect(handled&&press.source&&shootout.c===c&&shootout.clock===0,'Start charging on '+code)
 }
 function stillCharging(q){
   // A different key's release must leave this exact press in control.
   send(false,press.code==='KeyF'?'KeyE':'KeyF');
   return q===press.round&&q===shootout&&q.hold===press.source&&
     abs(q.clock-.63)<1e-6&&!q.b&&!q.tries
 }
 const wait=t=>{while(t>1e-7){const dt=min(t,1/60);courtTick(dt);t-=dt}};
 const mouse=down=>(down?canvas:window).dispatchEvent(new MouseEvent(down?'mousedown':'mouseup',{button:0,bubbles:true,cancelable:true}));
 expect(playing(guard)&&monsters.length>=1,'Live wave');
 tap(offer());const q=shootout;
 expect(q?.c===c&&!q.b&&!q.hold&&courtHint().includes('瞄准'),'Enter court in wave');
 key(true);wait(.74);
 const one=courtLaunch(q);wait(1.43);
 const two=courtLaunch(q);
 expect(two.value>.999&&two.vy>one.vy&&two.vx>one.vx,'Hold to charge');
 wait(2.17);expect(courtLaunch(q).value<.001,'Return to low');
 wait(.62);expect(courtLaunch(q).value>.09,'Repeat');
 pan(125,-35);const miss=courtLaunch(q);draw();
 expect(miss.vz>1&&miss.elevation>one.elevation,'Manual yaw and elevation');
 key(false);
 const predicted=arcPoint(miss,.36);wait(.36);
 expect(q.tries===1&&!q.hold&&hypot(q.b.x-predicted.x,q.b.y-predicted.y,q.b.z-predicted.z)<1e-6,'Arc equals real flight');
 wait(4);expect(!q.b&&!q.hits,'Wrong angle really misses');
 // Find a release by intersecting the preview with the hoop plane.
 player.a=HPI;player.p=.245;
 mockLock(()=>{
    playMouse(true);
    if(usingHud||freeCursor||cursorPanel){
      // A released HUD cursor needs a separate click to resume play.
      mouse(true);mouse(false);
      expect(!q.hold&&!freeCursor&&!usingHud,'Resume without throwing')
    }
    mouse(true);expect(q.hold==='mouse','Mouse hold');
    let elapsed=0;
    while(elapsed<2.168){
       const a=courtLaunch(q),p=arcPoint(a,(h.x-a.x)/a.vx);
       if(p.y>=h.y-.018)break;
       wait(.001);elapsed+=.001
    }
    draw();mouse(false);expect(q.tries===2&&q.b&&elapsed<2.16,'Mouse release');
    wait(4);expect(q.hits===1&&q.score===3&&guard.baskets===1,'Swish');
    key(true);wait(.7);cancelInput();key(false);
    expect(!q.b&&!q.hold&&q.tries===2,'Pause cancels charge');
    for(const type of ['pointerdown','pointerup']){
      $('mobTalk').dispatchEvent(new PointerEvent(type,{pointerId:18,pointerType:'touch',bubbles:true,cancelable:true}));
      if(type==='pointerdown'){expect(q.hold==='pad18','Touch hold');wait(.55)}
    }
    expect(q.tries===3&&q.b&&!q.hold,'Touch release');
    wait(4);
    for(let i=0;i<2;i++){key(true);wait(.7);key(false);wait(4)}
    expect(!shootout&&guard.hoopReward,'Five throws end normally')
 });
 // A held shot must not turn into a throw or a tool use on cancellation.
 const ammo=guard.trial,shots=guard.shots;
 key(true);wait(.63);const swapped=shootout;
 expect(swapped!==q&&stillCharging(swapped),'New challenge holds on the first key press');
 const cannon=guard.packCells.indexOf('slot-2');
 expect(cannon>0&&cannon<9&&$('belt').children[cannon].dataset.item==='slot-2','Find the heavy weapon on the live belt');
 tap('Digit'+(cannon+1));key(false);draw();
 expect(!shootout&&!basketModel.held.visible&&guard.slot===2&&!swapped.b&&!swapped.tries&&
   guard.trial===ammo&&guard.shots===shots,'Switching tools cancels the shot');
 key(true);wait(.63);const left=shootout;
 expect(left!==swapped&&stillCharging(left),'Restart while a wave is active');
 player.z=c.z+9.6;wait(.033);key(false);draw();
 expect(!shootout&&!left.b&&!left.tries&&!basketModel.held.visible&&
   guard.trial===ammo&&guard.shots===shots,'Leaving the court cancels the shot');
 return {trials:q.tries,points:q.score,monsters:monsters.length,cancellations:2}
}
