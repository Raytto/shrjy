function exploreKeys(e,k){
 if(!gate&&typeof player!=='undefined'&&player?.skate){
   if(k==='Space'){e.preventDefault();pressed.add(k);return true}
   if(k==='KeyF'){e.preventDefault();if(!e.repeat)SkateStreet.off();return true}
   if(/^(Key[EJKZ]|F2)$/.test(k)){e.preventDefault();return true}
 }
 if(vehicle?.bumperRide&&!gate&&!/^(Key[WASDOL]|Arrow(Up|Down|Left|Right)|Escape|F3)$/.test(k)){
   e.preventDefault();if(!e.repeat&&k==='KeyF')BumperPark.leave();return true
 }
 if(gate==='pause'&&guard?.awaitStart&&!StreetStart.ready)return false;
 // Arena.key has already had first refusal via the capture listener (or
 // Online.padKey). Keep the normal furniture controls, never street hotkeys.
 if(Online.arena){
   if(gate==='club')return Club.key(e,k);
   if(gate==='tennis')return Tennis.key(e,k);
   if(gate==='mahjong')return Mahjong.key(e,k);
   if(gate==='landlord')return Landlord.key(e,k);
   return false
 }
 if(gate==='deskPC'){
   if(k==='Escape'||k==='KeyE'||k==='KeyH'){e.preventDefault();if(!e.repeat)Workday.leave()}
   return true
 }
 if(gate==='tennis')return Tennis.key(e,k);

 if(gate==='clothes')return ClothesShop.key(e,k);
 if(Ideas.key(e,k)||GrandPrix.key(e,k)||OrbTeam.key(e,k))return true;
 if(gate==='angling')return Angling.key(e,k);
 if(gate==='mahjong')return Mahjong.key(e,k);
 if(gate==='landlord')return Landlord.key(e,k);
 if(gate==='club')return Club.key(e,k);
 if(typeof StreetTrophy!=='undefined'&&StreetTrophy.key(e,k))return true;
 if(e.repeat&&(gate==='photo'||gate==='map'||['Tab','KeyM','KeyY'].includes(k))){e.preventDefault();return true}
 if(tourNav(k)){e.preventDefault();return true}
 if(gate==='map'){
    if(k==='KeyM'||k==='Tab'||k==='Escape'){
      e.preventDefault();
      if(k!=='Escape'||!atlasView?.guide?.fold())exitAtlas(false)
    }
    else if(['Equal','NumpadAdd','Minus','NumpadSubtract','Digit0','Home'].includes(k)){
      e.preventDefault();
      if(k==='Home')atlasView.center();else if(k==='Digit0')atlasView.fitAll();
      else atlasView.zoom(k==='Equal'||k==='NumpadAdd'?1.75:1/1.75)
    }
    else if(k==='ArrowDown'||k==='ArrowUp'){
      e.preventDefault();
      const items=Array.from($('siteRows').querySelectorAll('[data-site]:not([hidden])')),i=items.findIndex(b=>b.classList.contains('picked'));
      const pick=items[(i+items.length+(k==='ArrowUp'?-1:1))%items.length];
      if(pick){pick.click();pick.scrollIntoView({block:'nearest'})}
    }else if(k==='ArrowRight'||k==='ArrowLeft'){
      e.preventDefault();
      atlasView?.guide?.browse();
      // The food and boss lists temporarily collapse neighbouring filters.
      // Read the normal row order while retaining viewport and disabled rules.
      const guide=$('atlasGuide'),compact=guide.classList.contains('foodMode')?'foodMode':guide.classList.contains('bossMode')?'bossMode':'';
      if(compact)guide.classList.remove(compact);
      const filters=Array.from(document.querySelectorAll('#atlasTabs button:not(:disabled),#mapKinds button:not(:disabled)'))
        .filter(b=>b.getClientRects().length&&!b.closest('[hidden],[inert],[aria-hidden="true"]'));
      if(compact)guide.classList.add(compact);
      const i=filters.findIndex(b=>b.getAttribute('aria-pressed')==='true');
      filters[(i+filters.length+(k==='ArrowLeft'?-1:1))%filters.length]?.click()
    }
    else if(k==='Enter'){
      e.preventDefault();
      if(atlasView?.fare?.shown)$('atlasFare').click();
      else if(atlasView?.fare)$('siteRows').querySelector('.picked:not([hidden])')?.click();
      else if(['map','list'].includes(atlasView?.guide?.mode))atlasView.guide.detail();
      else $('travelBtn').click()
    }
    return true
 }
 if(!director&&(k==='KeyM'||k==='Tab'&&gate!=='pause')&&(!gate&&!paused||gate==='pause'||gate==='home'&&k==='KeyM')){
   e.preventDefault();openAtlas();return true
 }
 if(!gate&&!director&&!paused&&k==='KeyY'&&(!guard||!vehicle||vehicle.rig)){e.preventDefault();openFleet();return true}
 return false
}
function modeKey(e,k){
 if(pauseKeys(e,k))return true;
 if(Online.arena){
   if(gate||paused)return true;
   if(/^(Key[WASDCLK]|Arrow(Up|Down|Left|Right)|Shift(Left|Right)|Escape|Space)$/.test(k))return false;
   if(!/^(Key[A-Z]|Digit[0-9]|Numpad[0-9]|F[234]|Tab|Enter|NumpadEnter|BracketLeft|BracketRight)$/.test(k))return false;
   e.preventDefault();
   if(!e.repeat){
     if(k==='KeyE'&&Arena.live)streetKey();
     else if(k==='KeyH')openMenu();
     else if(k==='KeyX')cycleCamera();
     else if(k==='KeyO')audioToggle();
     else if(k==='F3')flipMeter()
   }
   return true
 }
 if(!guard&&!gate)return false;
 const enter=k==='Enter'||k==='NumpadEnter',num=/^Digit[1-4]$/.test(k)?+k.slice(-1):0;
 if(gate){
  if(gate==='race'&&!e.repeat){
    if(/^Digit[1-6]$/.test(k)){e.preventDefault();runRace(Number(k.at(-1))-1);return true}
    if(k==='KeyU'){e.preventDefault();closeSheet();return true}
    if(k==='KeyR'&&race){e.preventDefault();recoverRace();return true}
  }
  if(e.target?.tagName==='INPUT'&&!['Escape','KeyH','KeyP'].includes(k)&&!['KeyM','KeyO'].includes(k))return true;
  if(k==='Tab'||k==='Enter'&&e.target?.tagName==='BUTTON')return true;
  if(!e.repeat){
   if(gate==='pack'&&k==='F2')toggleRampage();
   else if(gate==='pack'&&liveOverlay()&&/^(Digit|Numpad)[0-9]$/.test(k))Pack.pick((+k.slice(-1)+9)%10);
   else if(gate==='pack'&&(k==='KeyI'||k==='Digit0'))closeSheet();
   else if(gate==='home'&&enter){bootSound();beginGame()}
   else if(gate==='home'&&num&&num<=3){difficulty=num-1;homeScreen()}
   else if(gate==='desk'&&num)officeChoice(num-1);
   else if(gate==='fleet'&&k==='Digit5')deploy(4);
   else if(gate==='fleet'&&(k==='Digit6'||k==='Numpad6'))deploy(5);
   else if(gate==='fleet'&&num)deploy(num-1);
   else if(gate==='result'&&enter){if(guard.ended==='won')again();else rescuePlayer()}
   else if((k==='Escape'||k==='KeyH'||k==='KeyP'||k==='KeyG'&&gate==='fleet')&&['fleet','ask','pack','race','desk','parkLift'].includes(gate))closeSheet()
  }
  if(!e.metaKey&&!e.ctrlKey)e.preventDefault();return true
 }
 if(!guard)return false;
 if(/^Digit[0-9]$/.test(k)){e.preventDefault();if(!e.repeat){bootSound();Pack.pick((+k.slice(-1)+9)%10)}return true}
 const actions={
  F3:flipMeter,KeyR:()=>race?recoverRace():rescuePrompt()?VehicleAssist.recover():magKey(),KeyH:openMenu,KeyP:openMenu,KeyQ:pulseGuard,KeyF:()=>StreetKick.kick('foot')||rideKey(),KeyG:openFleet,KeyE:()=>streetKey(),KeyI:()=>openBag(),F2:toggleRampage,KeyU:()=>{if(!playing(guard))startRace();else toast('这波结束后即可竞速')},KeyY:()=>vehicle&&!vehicle.rig?greet():openFleet(),
  KeyT:()=>movePoint(1),KeyB:()=>movePoint(0),KeyN:()=>movePoint(2),KeyJ:acceptChallenge,
  KeyV:()=>{if(typeof RideEvents==='undefined'||!RideEvents.key())toNextSite()},KeyZ:toggleFlight,KeyX:cycleCamera,KeyO:audioToggle,
  Enter:advanceGuard,NumpadEnter:advanceGuard
 };
 if(!actions[k])return false;
 e.preventDefault();if(!e.repeat){bootSound();actions[k]()}return true
}
