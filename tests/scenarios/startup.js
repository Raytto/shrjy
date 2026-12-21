  function startup() {
    draw();
    expect($('splash').hidden&&gate==='pause'&&paused&&freeCursor&&guard.awaitStart,'Desktop must wait for a start gesture');
    expect($('playNow').textContent.includes('点击开始游戏'),'Missing desktop start');
    const signature='powered by GPT6.3<br>designed by PP, DM, WH, 海盗, LYH, Dafei, Alan';
    expect(document.querySelector('#splash .loadCredit')?.innerHTML===signature,'Missing loading credits');
    function credits(){
       const lines=$('sheet').querySelectorAll('.pausePanel .loadCredit');
       expect(lines.length===1&&lines[0].innerHTML===signature,'Wrong signature or duplicate in pause menu');
       const r=lines[0].getBoundingClientRect();
       expect(r.height>20&&r.bottom<=innerHeight&&r.width>160,'Credits clipped or missing line break')
    }
    credits();
    expect(!$('sheet').querySelector('[data-district],.controlList,#ideaForm,#musicRange'),'Keep submenus closed');
    const surface=getComputedStyle($('sheet'));
    expect(surface.backdropFilter==='none'&&surface.backgroundImage==='none'&&parseFloat(surface.backgroundColor.split(',')[3])<=.2,'Initial view must remain visible');
    const outside=()=>click(document.elementFromPoint(5,5));
    click($('pauseTitle'));expect(paused&&guard.awaitStart,'The panel itself is not the backdrop');
    for(const el of $('sheet').querySelectorAll('button'))point(el);
    const first={time:guard.time,clock:guard.nextIn,trial:guard.trial,angle:player.a};
    tap('KeyW');tap('KeyJ');tap('Escape');simulate(.5,33);
    expect(guard.time===first.time && guard.nextIn===first.clock&&guard.phase==='ready'&&gate==='pause','Do not play before click');
    action('page-travel');
    expect(gate==='map'&&$('atlasCanvas')&&quickStops.every(([id])=>$('sheet').querySelector('[data-site="'+id+'"]')),'Fast travel opens the full map with the original stops and circuits');
    outside();expect(paused&&gate==='map'&&!requesting,'Do not start on the map backdrop');
    exitDockedMap();
    expect(gate==='pause'&&pausePage==='main'&&guard.awaitStart,'Fast travel cancel returns to initial pause');
    action('page-controls');expect(!!$('sheet').querySelector('.controlList')&&pausePage==='controls','Help page');
    action('page-main');click($('sheet').querySelector('[data-idea]'));expect(gate==='ideas','Feedback form');
    tap('Escape');action('page-settings');
    expect($('musicRange')&&$('ssRange')&&pausePage==='settings','Settings subpage');
    action('sound');expect(pausePage==='settings','Keep settings open');action('sound');tap('Escape');
    action('page-street');action('bag');tap('Escape');
    expect(pausePage==='street' && gate==='pause' && guard.awaitStart,'Nested inventory must not start the game');
    tap('Escape');tap('KeyM');exitDockedMap();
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
      expect(cursorPanel&&!gate&&!paused&&freeCursor&&!armed&&!guard.awaitStart,'Esc opens a live cursor card');
      expect(getComputedStyle($('sheet')).pointerEvents==='none'&&getComputedStyle($('playNow')).pointerEvents==='auto','Card backdrop must pass HUD clicks');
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
    const nav=$('raidNav').getBoundingClientRect(),district=$('waveBadge').getBoundingClientRect();
    if(W>640)expect(button.right+4<=nav.left&&district.right+4<=button.left,'Top HUD overlap');
    return {building: target.b.name, rounds: guard.trial};
  }
