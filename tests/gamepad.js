// Only injected by tests/run.mjs. Feed standard browser snapshots at frame
// boundaries. The production controller, UI handlers and city simulation run.
function withPad(ops,check){
 const {expect,draw}=ops;
 let focus=true,hidden=false,denied=false,requests=0,devices=[];
 const device=index=>({connected:true,index,mapping:'standard',axes:[0,0,0,0],
   buttons:Array.from({length:17},()=>({pressed:false,value:0}))});
 const a=device(0),b=device(1);
 function set(p,held=[],axes=[]){
   p.axes=[0,1,2,3].map(i=>axes[i]||0);
   p.buttons.forEach((btn,i)=>{
     btn.value=Array.isArray(held)?Number(held.includes(i)):held[i]||0;
     btn.pressed=btn.value>.5
   })
 }
 const packet=(held=[],axes=[],n=1,simulated=false,dt=1/60)=>{
    set(a,held,axes);
    for(let i=0;i<n;i++){
      Controller.poll(dt);
      if(simulated){
        if(gate==='club')Club.step(dt);
        else if(gate==='angling')Angling.step(dt);
        else if(gate==='mahjong')Mahjong.step(dt);
        else if(gate==='landlord')Landlord.step(dt);
        else if(gate==='tennis')Tennis.step(dt);
        else if(!gate)simulate(dt)
      }
    }
 };
 const btn=(...seq)=>{for(const k of seq){packet([k]);packet()}};
 const reset=(entry=false)=>{
    if(gate)closeSheet(true);
    beginGame(false,0,true);closeSheet(false);leaveLook(false);
    mouseMode=true;touchUI=touchPinned=false;hudPause=false;
    if(entry)entryMenu();else if(padActive)Controller.resume();
    packet();draw()
 };
 const fields=[[document,'hasFocus',()=>focus],[document,'hidden',()=>hidden],
    [navigator,'getGamepads',()=>{if(denied)throw Error('unavailable');return devices}],
    [canvas,'requestPointerLock',()=>{requests++}]];
 const initial=fields.map(([o,k])=>Object.getOwnPropertyDescriptor(o,k));
 try{
   fields.forEach(([o,k,v])=>Object.defineProperty(o,k,k==='hidden'?{configurable:true,get:v}:{configurable:true,writable:true,value:v}));
   devices=[a];reset(true);
   return check({...ops,a,b,set,packet,btn,reset,devices,focus:v=>focus=v,hidden:v=>hidden=v,denied:v=>denied=v,locks:()=>requests})
 }finally{
    denied=false;focus=true;hidden=false;devices.length=0;
    Controller.poll(1/60);
    fields.forEach(([o,k],i)=>{if(initial[i])Object.defineProperty(o,k,initial[i]);else delete o[k]});
    if(Subway.active())Subway.exit();
    if(gate)closeSheet(false);
    beginGame(false,0,true);closeSheet(false);leaveLook(false);
    mouseMode=true;touchUI=touchPinned=false;syncUI();draw()
 }
}
function checkGamepad(ops){
 return withPad(ops,({a,b,set,packet,btn,reset,devices,focus,hidden,denied,locks,expect,draw,stand,tap,mockLock})=>{
    expect(guard.awaitStart&&gate==='pause'&&!padActive,'Connecting is not input');
    packet({7:.06},[.08,-.07,.11,.04],12);
    expect(!padActive&&guard.awaitStart,'Ignore hovering trigger and drift');
    focus(false);packet([0],[],6);focus(true);packet([0]);
    expect(!padActive&&guard.awaitStart,'A held on return must not start');
    packet();btn(0);draw();
    expect(padActive&&!guard.awaitStart&&!gate&&!freeCursor&&!hudPause&&!armed&&!locks(),'First A must start without pointer lock');
    expect($('escapeText').textContent.includes('手柄')&&$('promptBar').textContent.includes('RT'),'Gameplay labels');
    const start=guard.time;
    packet([],[],4,true);
    expect(guard.time>start,'Clock resumes');
    const c=courts[0],move=(speed,run)=>{
       stand(c.x-7,.02,c.z,HPI);player.gait=null;
       packet(run?[0]:[],[0,-speed]);const x=player.x;
       for(let j=0;j<45;j++)controlHero(1/60);
       packet();return player.x-x
    };
    const creep=move(.45,false),walk=move(1,false),run=move(1,true);
    expect(creep>.25&&creep<walk*.6&&abs(walk-1.24)<.07&&abs(run-walk*8.52/1.8)<.08,'Analogue walk/run '+[creep,walk,run]);
    const yaw=player.a;packet([],[0,0,.095,.064],45);
    expect(abs(player.a-yaw)<.00001,'Right dead zone');
    const p=player.p;packet([],[0,0,1,-.58],24);packet();
    const change=player.a-yaw;
    expect(change>.8&&player.p>p+.05,'Yaw/pitch');
    const y=player.a;packet([],[0,0,1,-.58],12,false,1/30);
    expect(abs(player.a-y-change)<.0001,'Yaw independent of frame rate');
    packet([6],[0,0,1,-.58],12);
    expect(aiming&&!$('cross').hidden&&player.a-y-change<change*.4,'Focused turn speed and LT reticle');
    packet();expect(!aiming&&$('cross').hidden,'Release focus');
    const view=modeCam;packet([11],[],15);
    expect(modeCam!==view,'Hold R3 fires once');packet();btn(11);
    expect(modeCam===view,'Second R3 switches back');
    stand(c.x-4,.02,c.z,HPI);packet([2]);
    expect(player.vy>0&&isDown('Space'),'Jump');packet();expect(!isDown('Space'),'Release jump');
    btn(9);expect(gate==='pause'&&paused&&document.activeElement===$('playNow'),'Menu focuses resume');
    expect($('sheet').querySelector('[data-go=page-controls]').textContent==='手柄操作','Gamepad help is discoverable');
    $('playNow').dispatchEvent(new FocusEvent('blur',{relatedTarget:$('sheet').querySelector('[data-go=page-travel]')}));
    expect(padActive&&gate==='pause','Changing focus inside the page keeps controller ownership');
    btn(13,15,0);expect(pausePage==='controls'&&$('sheet').textContent.includes('手柄操作')&&$('sheet').textContent.includes('RT / LT'),'Controller instructions');
    btn(1);expect(pausePage==='main','Back one page');
    const nextTo=id=>{
       for(let i=0;i<32&&document.activeElement.id!==id;i++)btn(5);
       expect(document.activeElement.id===id,'Reach '+id)
    };
    const settings=()=>{openMenu('settings');packet();nextTo('padLook')};
    const orig=sensitivity;settings();
    btn(15);expect(Controller.settings.look===1.1&&sensitivity===orig,'Independent pad sensitivity');
    nextTo('padDead');btn(15);expect(Controller.settings.dead===.20,'Dead zone range');
    nextTo('padFeedback');btn(0);expect(!Controller.settings.feedback&&$('padFeedback').matches('[aria-pressed=false]'),'Disable rumble');btn(0);
    nextTo('padInvert');btn(0);expect(Controller.settings.invert&&$('padInvert').matches('[aria-pressed=true]'),'Invert pitch');
    btn(1,1);expect(!gate&&!paused&&!locks(),'Continue with B');
    const basePitch=player.p,baseYaw=player.a;
    packet([],[.196,0,1,0],10);
    expect(abs(player.a-baseYaw-1120*.0028*1.1/6)<.0001&&!inputX(),'Apply gain and dead zone');
    packet([],[0,0,0,1],6);packet();expect(player.p>basePitch,'Pitch inversion applies only to camera');
    btn(9);settings();
    expect($('padDeadValue').textContent==='20%'&&$('padLookValue').textContent==='1.1 ×','Retain session settings');
    btn(14,5,14,5,0,1,1);expect(!gate&&Controller.settings.dead===.18&&Controller.settings.look===1&&!Controller.settings.invert,'Adjust and restore preferences');
    btn(8);expect(gate==='map'&&!$('padGuide').hidden,'View opens atlas');
    const old=atlasChoice;btn(13);expect(atlasChoice!==old,'Map D-pad pick');
    btn(5);expect($('atlasTabs').children[1].getAttribute('aria-pressed')==='true','Map filter');
    btn(3);expect(gate==='photo'&&viewer,'Map preview');btn(1);expect(gate==='map','Back from preview');
    btn(0);expect(!gate&&!viewer&&!freeCursor,'Fast travel');
    btn(13);expect(gate==='pack'&&document.activeElement.dataset.cell!=null,'Bag focus');
    if(+document.activeElement.dataset.cell===0)btn(15);
    const at=+document.activeElement.dataset.cell,item=guard.packCells[at];
    btn(2,13);expect(+document.activeElement.dataset.cell===at+10,'Cross-row navigation');
    btn(2);expect(guard.packCells[at+10]===item,'Exchange with X');
    btn(2,12,2);expect(guard.packCells[at]===item,'Exchange back');
    btn(2,1);expect(gate==='pack'&&!$('packGrid').querySelector('.arrive'),'Cancel exchange');
    btn(1);expect(!gate,'Close bag');
    const camera=player.a;
    packet([4],[0,0,.59,-.81],18);
    expect(!$('padWheel').hidden&&$('padChoice').textContent.includes('手枪')&&player.a===camera,'Quick selector');
    packet();expect($('padWheel').hidden&&guard.slot===0,'Equip on release');
    packet([0,4],[0,-1,1,0],15);
    const heldAngle=player.a;
    packet([0,7],[0,-1,1,0],5);
    expect(inputY()>.95&&Controller.drive.sprint&&!handFire&&player.a===heldAngle,'Moving wheel release guards aim only');
    packet([0],[0,-1,0,0]);packet([0],[0,-1,1,0]);
    expect(player.a>heldAngle,'Recenter right without stopping left');
    packet();packet([4],[0,0,0,-1],18);packet();
    expect(guard.slot===4&&!guard.orbMode,'Straight up selects the fixed fists');
    packet([4],[0,0,.59,-.81],18);packet();
    expect(guard.slot===0&&guard.path==='pulse','Second spoke selects the pistol');
    btn(5);expect(guard.slot===2,'Next usable slot');
    btn(4);expect(guard.slot===0&&guard.path==='pulse','Previous usable slot');
    cool=0;const clip=guard.clip;packet([7]);
    expect(guard.clip===clip-1&&handFire,'RT acts immediately');packet();expect(!handFire,'RT release');
    packet([0,2,7],[.5,-.53]);hidden(true);packet([7]);hidden(false);packet([7]);
    expect(!padActive&&paused&&!handFire&&!aiming&&!pressed.size&&!inputX()&&!inputY(),'Visibility release');
    packet();btn(0);expect(padActive&&!paused,'Resume on fresh input');
    packet([],[0,-.95]);tap('KeyX');
    expect(!padActive&&!inputY()&&!document.body.classList.contains('padMode'),'Keyboard recovery');
    packet([],[0,-.95]);expect(!padActive,'Still-held stick cannot steal focus');
    packet();packet([],[.8,0]);expect(padActive,'Fresh stick resumes');
    packet([7]);tap('KeyX');packet([7]);packet([7,11]);
    expect(padActive&&!handFire,'Previously held RT cannot reactivate with a fresh button');packet();
    canvas.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'mouse',bubbles:true}));
    expect(!padActive&&!inputX(),'Mouse recovery');
    packet();mockLock(()=>{
      playMouse(true);expect(document.pointerLockElement===canvas,'Mock trusted pointer lock');
      packet([],[.83,0]);expect(padActive&&!locked&&!paused&&!gate&&!document.pointerLockElement,'Clean release of existing lock')
    });packet();
    packet([],[.83,0]);devices.push(null,b);set(b,[],[-1,0]);packet([],[.83,0]);
    expect(inputX()<-.9,'Second active pad wins');
    devices[2]=null;packet();
    expect(!padActive&&paused&&gate==='pause'&&!inputX(),'Unplug owner pauses');
    expect($('sheet').querySelector('[data-go=page-controls]').textContent==='按键说明','Keyboard help restored');
    packet();btn(0);expect(!paused,'Resume remaining controller');
    denied(true);packet();
    expect(!padActive&&paused,'Unavailable API releases controls');
    denied(false);packet();btn(0);
    canvas.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch',pointerId:77,bubbles:true,cancelable:true}));
    expect(!padActive&&touchUI&&!mouseMode,'Touch recovery');
    canvas.dispatchEvent(new PointerEvent('pointercancel',{pointerType:'touch',pointerId:77,bubbles:true}));
    packet();btn(9);expect(padActive&&!touchUI&&gate==='pause','Touch to pad');
    return {creep,walk,run,yaw:change,layout:document.body.classList.contains('padMode')}
 })
}

function checkPadRide(ops){
 return withPad(ops,({packet,btn,reset,expect,draw,stand,focus,locks})=>{
   btn(0);
   const q=RouteCup.courses.find(q=>q.mountain&&q.name.includes('下山'));
   const pin=districts.find(d=>d.short.includes(q.name)).id;
   const enter=idx=>{
     warpDistrict(idx);packet([],[],10,true);draw();
     const car=nearCar;btn(3);packet([],[],9,true);draw();
     expect(car&&car===vehicle,'Y boards the nearest car');
     return car
   };
   const car=enter(pin),initial=guard.trial;
   expect(RouteCup.near()===q&&$('cupInvite').textContent.includes('→'),'D-pad race invite');
   const beforeAim=guard.shots;
   packet([0],[],8,true);packet([0,6],[],6,true);
   expect(aiming&&!$('cross').hidden&&!handFire&&guard.shots===beforeAim,'A + LT sights while stopped without firing');
   packet([6],[],5,true);
   expect(!aiming&&!inputY()&&!Controller.drive.brake&&abs(car.sp)<.3,'Releasing A first does not start reversing');
   packet();
   const oldMe=Object.getOwnPropertyDescriptor(Online,'me'),peer={ride:{seat:1}};
   try{
     Object.defineProperty(Online,'me',{configurable:true,value:peer});
     packet([6]);
     expect(aiming&&!$('cross').hidden&&!handFire&&!inputY()&&!Controller.drive.brake,'Passenger LT only aims');
     packet([6,7],[1,0]);
     expect(!handFire&&guard.shots===beforeAim&&!inputX()&&!inputY()&&!Controller.drive.throttle,'Passenger has no pedals');
     peer.ride.seat=0;packet([6,7]);
     expect(!aiming&&!inputY()&&!Controller.drive.brake&&!Controller.drive.throttle,'Seat change requires fresh pedals')
   }finally{Object.defineProperty(Online,'me',oldMe)}
   packet();
   packet({7:.46},[],1,true);const part=inputY();
   expect(part>.36&&part<.52&&!fullThrottle(part),'Partial analog throttle');
   packet([7],[0,0,.81,0],28,true);
   const sp=car.sp,turned=abs(ang(car.a,driveCam));
   expect(sp>3&&inputY()>.95&&turned>.2&&guard.trial===initial,'RT drives without using equipment, free camera');
   packet([0,6]);
   expect(!aiming&&$('cross').hidden&&!handFire&&Controller.drive.brake>.95,'Moving handbrake and LT brake do not zoom or fire');
   packet([0],[],12,true);
   expect(abs(car.sp)<sp*.8&&car.brake>0,'A handbrake');
   packet([0],[],126,true);
   expect(car.dynamics.hand&&car.dynamics.handPressure===1&&car.wheels.some(w=>w.clamped),'Held A lost mechanical handbrake');
   packet([6],[],54,true);
   expect(!car.dynamics.hand&&!car.dynamics.handPressure&&car.wheels.every(w=>!w.clamped),'A release');
   expect(inputY()<-.95&&car.sp<-.5&&$('cross').hidden,'LT brakes then reverses without a sight');
   packet([6,5]);expect(aiming&&!$('cross').hidden,'LT + RB aims in road vehicles');
   packet([6]);expect(!aiming&&$('cross').hidden,'Releasing RB returns to braking');
   packet();btn(3);expect(!vehicle,'Y exits');
   reset();const staged=enter(pin),course=RouteCup.near();
   expect(course.id===q.id&&course.name===q.name,'New run uses the same downhill route');
   btn(15);expect(gate==='cup'&&document.activeElement.dataset.stage==='start','Enroll');
   expect($('sheet').querySelector('.cupHint').textContent.includes('RT'),'Race controls');
   btn(0);packet([7],[],228,true);draw();
   const startKph=speedKmh(vehicleSpeed(staged));
   expect(race?.course===course&&vehicle===staged&&race.started&&startKph>20,'Race launches using RT '+[race?.course===course,race?.course?.name,vehicle===staged,race?.started,startKph,staged.sp,inputY(),gate,paused,race?.countdown]);
   expect(Array.from(document.querySelectorAll('.cp-keys kbd'),e=>e.textContent).join()==='RT,R3,X,Menu','Racing UI');
   const shots=guard.shots,clip=guard.clip;
   packet([5,7],[.68,0],11,true);expect(staged.steer>.1&&inputX()<.76,'Analog steering');
   expect($('cross').hidden&&!handFire&&!aiming&&guard.shots===shots&&guard.clip===clip,'RB cannot fire during a race, RT still drives');
   const time=race.time;
   packet([7,9],[],4,true);
   expect(gate==='cup'&&document.activeElement.dataset.stage==='continue'&&time===race.time,'Menu pauses on Continue');
   packet([7]);packet([7,0]);packet([7],[],3);
   expect(race.car===staged&&race.time===time&&!gate&&!inputY(),'Resume without restarting or stale throttle');
   packet();btn(2);expect(abs(staged.sp)<.01,'X recovers at a checkpoint');
   packet([7],[],22,true);
   focus(false);packet([7]);focus(true);packet([7]);
   expect(!padActive&&gate==='cup'&&!inputY()&&!handFire,'Focus loss stops racing input');
   packet();btn(0);
   expect(!gate&&race.time>=time&&vehicle===staged,'Reacquire and continue');
   btn(9,15,15,0);expect(!race&&!gate,'Choose Leave on race menu');
   reset();enter(GrandPrix.pinId);btn(15);
   expect(gate==='cup'&&document.activeElement.dataset.cup==='start','Global Ring sign-up');
   btn(0);packet([7],[],233,true);draw();
   expect(race?.cup&&race.riders.length===9&&vehicle.sp>4,'Nine-car race');
   btn(9,15,15,0);expect(!race,'Leave ring');
   reset();btn(0);packet([4,13]);packet();
   expect(player.fly&&!gate,'LB + Down toggles free flight');
   const y=player.y;packet([2],[0,-.5],35,true);
   expect(player.y>y+2&&player.vy>0,'Free flight climbs');
   packet([1],[],30,true);expect(player.vy<0,'Free flight descends');packet();
   reset();guard.emberPact=true;btn(12);
   expect(gate==='fleet'&&$('sheet').querySelector('[data-go="ride4"]:enabled'),'Fleet opens and shows unlocked mount');
   for(let i=0;i<8&&document.activeElement?.dataset.go!=='ride4';i++)btn(4);
   btn(0);const dragon=guard.newRide;
   expect(!gate&&dragon?.wyrm,'Summon from fleet using A');
   stand(dragon.x,terrainDeck(dragon.x,dragon.z+1.4),dragon.z+1.4);closestActors();btn(3);
   expect(vehicle===dragon,'Y mount');
   const base=dragon.y;packet([2],[0,-1],135,true);draw();
   expect(dragon.y>base+4&&dragon.sp>10,'Left stick forward and X climb');
   cool=0;packet([7],[0,-1],1,true);
   expect(dragon.fireEnd>sim&&dragon.burst>0,'RT while flying');
   packet([1],[0,-1],62,true);draw();
   expect(dragon.vy<0&&dragon.body.flight.glide>.8,'Forward + B glides');
   expect(locks()===0,'Never requested mouse lock');
   return {part,startKph,turned,dragonHeight:dragon.y,profile:'RT/LT'}
 })
}

function checkPadActivities(ops){
 return withPad(ops,({packet,btn,reset,expect,draw,stand,focus,locks,reelByHud})=>{
   btn(0);setHour(13,true);
   const c=courts.find(c=>c.vertical);
   stand(c.x,.02,c.z-4,PI);draw();
   btn(15);expect(shootout?.c===c&&!shootout.hold&&!shootout.b,'Enter basketball without also throwing');
   const q=shootout;
   packet([7],[0,0,.34,-.37],24,true);
   expect(q.clock>.3&&q.hold==='controller'&&!q.b,'Charge with analog trigger');
   focus(false);packet([7]);focus(true);packet([7]);
   expect(q.tries===0&&!q.hold&&!q.b&&paused,'No throw on focus loss');
   packet();btn(0);
   packet([7],[],38,true);
   expect(q.clock>.5&&q.tries===0,'Fresh basketball hold');
   packet();
   expect(q.tries===1&&q.b&&q.b.vy>0,'Release exactly one basketball');
   shotReset();reset();setHour(13,true);
   const court=Tennis.courts[0];
   stand(court.x+12.87*court.S,.015,court.z+12.87*court.C,-court.a);closestActors();draw();
   btn(15);expect(gate==='tennis'&&Tennis.state(),'Start tennis from the court');
   expect(!!$('tcSolo')&&!$('clubCanvas'),'3D singles offer');
   btn(2);expect(Tennis.state().n===2,'Choose two tennis games');
   btn(0);const x0=Tennis.state().you.x;
   packet([],[.72],14,true);const tx=Tennis.state().you.x-x0;
   expect(tx>.1&&tx<1.56,'Analog side step');
   btn(0);packet([],[],48,true);expect(Tennis.state().s.hits>=1,'Tennis serve');btn(1);
   expect(!gate&&!Tennis.state(),'Tennis back');
   for(const [kind,label] of [['ping','对打中'],['arcade','奔跑中'],['billiard','走球中']]){
     const stop=parkStops.find(p=>p.kind===kind&&liveStop(p));
     expect(!!stop,'Find a real venue '+kind);
     stand(stop.px,.024,stop.pz,atan2(stop.x-stop.px,stop.pz-stop.z));closestActors();draw();
     expect(nearestStop()?.kind===kind,'Reach '+kind+' at '+stop.title+' got '+nearestStop()?.kind);
     btn(15);packet();
     if(kind==='ping'){
       expect(gate==='tennis'&&$('tcSolo')&&!$('clubCanvas'),'Three-dimensional ping court');
       btn(0);btn(0);packet([],[.82,0],32,true);
       expect(Tennis.state().s.table&&Tennis.state().s.hits===1&&Tennis.state().you.x>.1,'Serve and move paddle');
       btn(1);expect(!gate&&!paused,'Leave ping');continue
     }
     expect(gate==='club'&&!/空格|鼠标|Esc/.test($('sheet').textContent),'Club layout '+kind);
     if(kind==='billiard'){
       btn(13);expect(+$('clubPower').value===95,'Cue power');
     }
     btn(0);packet([],[.82,0],9,true);
     expect($('clubGo').textContent===label,'Club action '+kind);
     btn(2,1);expect(!gate&&!paused,'Leave '+kind)
   }
   reset();warpDistrict(districts.find(d=>d.metro===3).id);draw();
   const walker=player,view=camera,hud=$('hud'),follow=modeCam;
   btn(15);packet([],[],3,true);draw();expect(Subway.active()&&$('metroExit').textContent.includes('B'),'Enter subway');
   packet([],[0,-1],86,true);draw();
   expect(Controller.drive.y>.8&&$('metroPanel').dataset.zone==='stairs','Left stick walks down the steps');
   // At an ordinary 1.8 m/s walk the platform is over 1,700 ticks away.
   for(let i=0;i<2550&&Subway.area()?.z< -16.3;i++)packet([],[0,-1],1,true);
   draw();
   expect($('metroPanel').dataset.zone==='platform'&&Subway.area()?.checked,'Pass security and gate on foot '+[$('metroPanel').dataset.zone,Subway.area()?.z]);
   btn(5);packet([],[],2,true);draw();
   expect($('metroSouth').classList.contains('picked'),'RB selects southbound');
   btn(4);packet([],[.18,-.97,.48,-.56],8,true);draw();
   expect(Controller.drive.y>.8&&$('metroNorth').classList.contains('picked'),'Platform control and direction');
   btn(1);expect(Subway.active()&&Subway.area()?.guide,'B faces the exit without switching scenes');
   for(let i=0;i<2550&&Subway.active();i++)packet([],[0,-1],1,true);
   packet();draw();
   expect(!Subway.active()&&!gate&&!freeCursor,'Walk back to the pavement');
   expect(walker===player&&view===camera&&hud===$('hud')&&modeCam===follow,'Same person, camera and HUD');
   reset();warpDistrict(22);packet([],[],10,true);draw();
   btn(15);expect(gate==='angling'&&$('fishHold').textContent.includes('RT'),'Cast and controller prompt');
   reelByHud(held=>packet(held?[7]:[]));packet();
   expect(guard.mahjong===1&&$('fishLeave').textContent.includes('摆放'),'Reel with RT');
   expect(document.activeElement.id==='fishAgain','Result focus');
   btn(15,0);
   expect(!gate&&guard.planPick===2&&guard.slot===5,'Take the catch to place it');
   cool=0;packet([7]);packet();draw();
   expect(!guard.mahjong&&Angling.near()?.kind==='table','Place the table using RT');
   const y=player.y;btn(15);expect(gate==='mahjong','Sit at placed table');btn(1);
   expect(!gate&&abs(player.y-y)<.1,'Stand up');
   reset();warpDistrict(districts.find(d=>d.short==='浣溪茶府').id);packet([],[],9,true);
   const ts=Angling.tables.filter(t=>t.houseTable),z=(min(...ts.map(t=>t.z))+max(...ts.map(t=>t.z)))/2;
   function sit(kind){
      const t=ts.find(t=>t[kind]);
      stand(t.x,player.y,z,t.z>z?PI:0);closestActors();draw();
      expect(nearestStop()?.o===t,'Approach '+kind);
      btn(15)
   }
   sit('cards');
   expect(gate==='landlord'&&document.activeElement.dataset.dd==='bid0','Bid focus');
   btn(15,15,15,0);
   expect(Landlord.state().owner===0&&document.activeElement.dataset.card!=null,'Win bid and focus hand');
   btn(15,0);expect(Landlord.state().selected===1,'Select card with A');
   btn(6);expect(!Landlord.state().selected,'Clear selection');
   btn(2);expect(Landlord.state().selected>0,'Hint selects cards');
   btn(6,0,3);
   expect(Landlord.state().played===1&&Landlord.state().turn===1,'Y plays selected card');
   Landlord.step(2);expect(Landlord.state().turn!==1,'Opponent replies');
   btn(1);expect(document.activeElement.dataset.dd==='back','Safe exit prompt');
   btn(1);expect(gate==='landlord'&&!$('ddRoom').querySelector('.ddPanel'),'B cancels exit');
   btn(1,14,0);expect(!gate,'Choose leave');
   sit('mahjong');
   expect(gate==='mahjong'&&document.activeElement.dataset.ma==='go','Mahjong ready');
   btn(0);Mahjong.step(1.85);packet();
   expect(Mahjong.state()?.stage==='swap'&&document.activeElement.dataset.tile!=null,'Tile focus');
   btn(0);packet();
   expect(document.querySelectorAll('[data-tile][aria-pressed=true]').length===1,'Select a real tile');
   btn(2);expect(document.querySelectorAll('[data-tile][aria-pressed=true]').length===3,'Suggest three');
   btn(3);expect(Mahjong.state().stage==='missing','Confirm exchange');
   btn(0);packet();expect(!['missing','swap'].includes(Mahjong.state().stage),'Choose suit');
   btn(1);expect(document.activeElement.dataset.ma==='back','Cancel stays default');
   btn(15,0);expect(Mahjong.state()?.stage==='end','Settle with the bot');
   btn(1);expect(!gate&&!paused,'Leave Mahjong');
   expect(locks()===0,'No pointer lock while playing');
   return {basket:q.tries,tennisStep:tx,rooms:3,teahouse:2}
 })
}
