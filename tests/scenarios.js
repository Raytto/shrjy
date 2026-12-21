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
  function click(button, label = button?.id) {
    expect(button && !button.disabled, 'Unavailable button ' + label);
    button.click();
  }
  const action = id => click($('sheet').querySelector('[data-go="' + id + '"]'), id);
  // Desktop opens with the guide docked. First Escape keeps the same map
  // and destination, the next leaves the map and restores its caller.
  function exitDockedMap() {
    const chart = $('atlasCanvas'), guide = $('atlasGuide'), button = $('guideOpen'), site = atlasChoice;
    expect(gate==='map' && chart && guide?.getClientRects().length && button?.hidden &&
      button.getAttribute('aria-expanded')==='true', 'Desktop map should open with the guide visible');
    const width = chart.getBoundingClientRect().width;
    tap('Escape');
    expect(gate==='map' && $('atlasCanvas')===chart && atlasChoice===site && guide.hidden &&
      !guide.getClientRects().length && !button.hidden && button.getAttribute('aria-expanded')==='false' &&
      chart.getBoundingClientRect().width>width, 'First Escape must collapse only the guide and expand the map');
    point(button);
    tap('Escape');
    expect(gate!=='map','Second Escape must close the map');
  }
  const stand = (x, y, z, a = 0) => Object.assign(player, {
    x, y, z, a, p: 0, vx: 0, vy: 0, vz: 0, ground: true, swim: false,
    fly: false, stool: null, step: 0, speed: 0, doorPass: null,
  });
  const near = (a, b) => hypot(a.x-b.x, a.z-b.z) < .01;
  const lot = () => districts.find(d => d.name.includes('滨河空地'));
  function challengeHint() {
    const tip=$('learn'), text=tip.textContent.replace(/\s/g,'');
    const {y,width,height}=tip.getBoundingClientRect();
    const trigger=point($('nextWave'));
    expect(width && height && trigger.y<y && !tip.matches('button,[tabindex]') &&
      getComputedStyle(tip).pointerEvents==='none','Challenge hint competes with its button');
    expect(!tip.hidden && y<H/2 && text.includes('赢取武器和载具') && !text.includes('巨龙') &&
      (touchUI || text.includes('按J开启挑战')), 'Missing persistent challenge prompt: '+text);
  }
  // Only the regression page supplies synchronous outcomes. The actual Chrome
  // walkthrough checks the real gesture and native lock.
  function mockLock(run) {
    // A trusted gesture from the previous panel won't arrive on a scripted page.
    if(requesting)leaveLook(false);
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
  /* @include scenarios/startup.js */

  /* @include scenarios/entrance-and-camera.js */
  /* @include scenarios/ride-jobs.js */

  /* @include scenarios/courtyard-and-metro.js */

  /* @include scenarios/street-and-construction.js */

  /* @include scenarios/inventory.js */

  /* @include scenarios/orb-input.js */

  /* @include scenarios/challenge.js */

  /* @include scenarios/controls-and-occlusion.js */

  /* @include scenarios/touch.js */

  /* @include scenarios/time-and-water.js */

  /* @include scenarios/campus.js */

  /* @include scenarios/fishing-and-tiles.js */

  /* @include scenarios/races-and-companions.js */

  /* @include scenarios/traffic-shadows.js */
  /* @include scenarios/reflections.js */
  /* @include scenarios/slopes.js */
  /* @include scenarios/gait-slope.js */
  /* @include scenarios/pebble-spots.js */
  /* @include scenarios/motion-comfort.js */
  /* @include scenarios/leisure.js */
  /* @include scenarios/languages.js */
  /* @include scenarios/road-load.js */
  /* @include scenarios/city-map.js */
  /* @include scenarios/ball-venues.js */
  /* @include scenarios/chengdu-roads.js */
  /* @include scenarios/traffic-ahead.js */
  /* @include scenarios/jinjiang.js */
  const cases = {
    jinjiang, streetMeal, pebblespots, ridejobs,
    ahead,
    roadload, citymap, chengdu, citydrive, cityclear,
    reflections, slopes, comfort, leisure, languages,
    padactivities:()=>checkPadActivities({draw,expect,stand,tap,reelByHud}),
    padride:()=>checkPadRide({draw,expect,stand,tap}),
    gamepad:()=>checkGamepad({draw,expect,stand,tap,mockLock}),
    trafficShadows, orbcitizen:()=>checkOrbCitizen({draw,expect,stand,tap,equipTestOrb,loadTestOrbBag}),
    arc:()=>checkArc({draw,expect,stand,tap,mockLock}),
    takeover:()=>checkTakeover({draw,expect,stand,tap}),
    characters:()=>checkCharacters({draw,expect}),
    gait:()=>checkGait({draw,expect,stand,tap,checkRampGait}),
    venueaccess:()=>checkVenueAccess({draw,expect,tap,click}),
    motorsport:()=>checkMotorsport({draw,expect,tap,click}),
    wheelpad:()=>checkWheelPad({draw,expect,stand,tap,click}),
    tyreforces:()=>checkPatchForces({draw,expect,click,tap}),
    planters:()=>checkPlanters({draw,expect}),
    pitgarage:()=>checkGarage({draw,expect,tap,click}),
    racedrive:()=>checkRaceDrive({draw,expect,stand,tap,click}),
    routecup:()=>checkRouteCup({draw,expect,tap,click}),
    teahouse:()=>checkTeaHouse({draw,expect,tap,click,point}),
    retailwest:()=>checkRetailWest({draw,expect,tap,click,point}),
    bodies:()=>checkBodies({draw,expect,stand}),
    sourcecut:()=>checkSourceCut({draw,expect,stand}),
    landscape:()=>checkLandscape({draw,expect,stand}),
    fracture:()=>checkFracture({draw,expect,stand}),
    solidroad:()=>checkSolidRoad({draw,expect,stand,tap}),
    southernRenewal:()=>checkSouthernRenewal({draw,expect,stand}),
    vehiclepieces:()=>checkVehiclePieces({draw,expect,stand}),
    scenery:()=>checkScenery({draw,expect,stand}),
    wingfall:()=>checkWingFall({draw,expect,stand}),
    crashimpact:()=>checkCrashImpact({draw,expect,stand}),
    fallimpact:()=>checkFallImpact({draw,expect}),
    cup, companions, campus, angling, water, clock, pack, drops, courtyard, cockpit:()=>checkCockpit({draw,expect,stand,tap}), occlusion, controls, touch, startup, entrance, camera:cameraMode, metro, street, placement, structure, challenge};
  return name => {
    checks = 0;
    try {
      if(name!=='startup')startTestPage();
      // Synthetic key presses have no browser activation. Model synchronous
      // capture for gameplay only. Input scenarios supply their own outcomes.
      let summary;
      if(/^(startup|languages|controls|touch|gamepad|arc|cup|companions|reflections|padride|padactivities|wheelpad)$/.test(name))summary=cases[name]();
      else mockLock(()=>{if(!gate&&!touchUI&&!padActive)playMouse(true);summary=cases[name]()});
      draw();
      const gl = renderer.getContext();
      expect(!gl.isContextLost() && gl.getError() === gl.NO_ERROR, 'WebGL error');
      return {name, checks, summary};
    } catch (error) {
      return {name, failure:String(error.message || error)+' '+JSON.stringify({locked,denied,armed,gate,freeCursor,requesting,unlockedChoice,usingHud,cp:!!cursorPanel,paused,mouseMode})};
    } finally {
      pressed.clear();
    }
  };
})();
