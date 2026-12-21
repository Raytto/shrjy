// In-page simulation only. The production bundle never imports test code.
function checkTakeover({draw,expect,stand,tap}){
  // A completed cup deliberately leaves its rider mounted on the grid.
  // Moving the walking actor alone does not dismount the previous vehicle.
  if(vehicle)board();
  expect(!vehicle&&!Takeover.active(),'Takeover trial must start on foot');
  const original={...player},pref=followBack,before={...stats},created=[],actors=[];
  const advance=seconds=>{for(let k=0;k<round(seconds*60);k++)simulate(1/60)};
  function takeKey(c,isolated=false){
    // A real player sees the new target before pressing a key. The shortcut
    // router deliberately consumes a press if its last painted target changed.
    closestActors();draw();
    expect(boardingTarget()===c,'Other vehicle selected '+c.style);
    const ride=SceneKeys.label('ride','F');
    const taxi=c.style===1||c.style===37;
    expect(/^[EFRTG]$/.test(ride),'Missing boarding shortcut '+c.style);
    if(isolated)expect(ride==='E','Expected E for primary vehicle action, got '+ride);
    if(!taxi)return tap('Key'+ride);
    expect(MotorNet.curb.eligible(c)&&boardingVerb(c)==='坐车','Expected a taxi with a free passenger seat');
    const rob=SceneKeys.label('rob','R');
    expect(isolated?rob==='F':/^[FRTG]$/.test(rob)&&rob!==ride,'Invalid taxi shortcuts '+[ride,rob]);
    tap('Key'+rob)
  }
  function make(id,occupied=true,side=-1,z=.36){
    const x=RoadReal.avenueX(155)+7.935;
    const car=addCar(x,155,.08,0x1b9dd5,id,false,occupied);
    created.push(car);if(car.driver)actors.push(car.driver);
    const dx=side*(car.def.w*.5+1.16);
    stand(x+cos(car.a)*dx-sin(car.a)*z,car.y,155+sin(car.a)*dx+cos(car.a)*z,car.a-side*HPI);
    viewCamera(.04);return car
  }
  function drop(c){
    if(Takeover.active())Takeover.cancel();
    if(vehicle===c)board();
    const i=cars.indexOf(c);if(i>=0)cars.splice(i,1)
  }
  try{
    const empty=make(4,false);
    takeKey(empty,true);expect(vehicle===empty&&!Takeover.active(),'Empty vehicles must keep immediate boarding');
    expect(stats.jacked===before.jacked,'Empty vehicle counted as an occupied takeover');
    drop(empty);
    let count=0;
    for(const [id,third,side,z] of [[2,true,-1,.2],[1,true,-1,.2],[0,false,1,.3],[8,true,1,-2.4],[20,false,-1,.12],[21,true,-1,.1],[15,true,-1,.2],[22,true,1,.22],[23,true,-1,.17],[32,true,1,.11],[33,true,-1,.08]]){
      followBack=third;restorePerspective(null);
      const c=make(id,true,side,z),driver=c.driver,score0=stats.jacked;
      if(id===1||id===2)takeKey(c,true);else board(c);
      expect(!vehicle&&Takeover.involves(c)&&driver.seated,'Occupied board skipped approach '+id);
      let open=0,moved=0,frames=0,observed=0;
      const start={...player};
      while(Takeover.active()&&frames<310){
        advance(1/60);frames++;
        open=max(open,c.door);moved=max(moved,blip(start,player));
        if(frames%17===0){
          viewCamera(1/60);
          expect(camera.position.toArray().every(Number.isFinite),'Invalid takeover camera '+id);
          if(third)expect(blip(c,camera.position)>2.1,'Third-person view clipped through target '+id)
        }
        if(Takeover.leaving(c)&&frames%9===0){
          const previous=People.art.leg,legs=[];
          People.art.leg=(style,body,side,hip,knee,ankle,boot,...rest)=>{
            const joints=[hip,knee,ankle].flatMap(v=>v.toArray());
            expect([...joints,...boot.elements,...body.elements].every(Number.isFinite),'Invisible leg on '+id+' frame '+frames);
            expect(knee.distanceTo(hip)>.22&&knee.distanceTo(ankle)>.22,'Collapsed leg');
            legs.push(side);
            previous(style,body,side,hip,knee,ankle,boot,...rest)
          };
          try{Takeover.draw()}finally{People.art.leg=previous}
          expect(legs.join(',')===(third?'-1,1,-1,1':'-1,1'),'Expected both legs for each visible actor');
          observed++
        }
        if(frames===36)draw()
      }
      expect(observed>2,'Missing mid-transition rig samples '+id);
      expect(vehicle===c&&!Takeover.active(),'Driver exchange did not finish '+id);
      expect(c.driver===null&&!driver.seated&&crowd.filter(n=>n===driver).length===1,'Original driver missing or duplicated '+id);
      expect(stats.jacked===score0+1&&moved>.32,'Boarding statistics or approach '+id);
      expect(c.door===0&&(id>=15?open===0:open>1),'Door motion wrong for '+id);
      expect(followBack===third&&modeCam===Number(!third),'Camera preference lost '+id);
      expect(!c.bot&&c.lastTaken!=null&&driver.look>0,'Driver response missing '+id);
      draw();drop(c);crowd.splice(crowd.indexOf(driver),1);count++;
    }
    // A kart boxed in on the driver's left has no door. Enter from the
    // player's side and let the original driver step out clear of both cars.
    for(const id of [22,23]){
      for(const side of [-1,1]){
        followBack=true;restorePerspective(null);
        const open=make(id,true,side,.16),pilot=open.driver;
        const offset=-side*(open.def.w*.5+1.13);
        const adj=addCar(open.x+cos(open.a)*offset,open.z+sin(open.a)*offset,open.a,0xe8812a,2,false,false);
        created.push(adj);
        board(open);
        expect(Takeover.involves(open),'No side entry '+[id,side]);
        advance(3.1);
        expect(vehicle===open&&!pilot.seated&&blip(pilot,adj)>1.4,'Failed open cockpit transfer '+[id,side]);
        drop(open);drop(adj);crowd.splice(crowd.indexOf(pilot),1)
      }
    }
    const c=make(1),n=c.driver,j=stats.jacked;
    takeKey(c);advance(.96);
    expect(Takeover.leaving(c)&&c.door>1,'Cancellation test should reach an open door');
    const door=c.door,at={...player};
    paused=true;try{advance(.32)}finally{paused=false}
    expect(Takeover.active()&&door===c.door&&blip(player,at)<.0001,'Pause advanced the exchange');
    draw();
    const cancel=SceneKeys.label('ride','F');
    expect(cancel==='E','Expected E to cancel the exchange, got '+cancel);
    tap('Key'+cancel);
    expect(!Takeover.active()&&!vehicle&&c.driver===n&&n.seated&&stats.jacked===j,'E cancellation must retain the original driver');
    takeKey(c);advance(.09);jump();
    expect(!Takeover.active()&&!vehicle&&player.vy>0&&c.driver===n,'Jump failed to interrupt');
    player.ground=true;player.vy=0;player.y=c.y;
    takeKey(c);advance(.68);pressed.add('KeyS');
    try{advance(.04)}finally{pressed.delete('KeyS')}
    expect(!Takeover.active()&&c.driver===n&&n.seated&&!c.door,'Backing away left a door or driver behind');
    takeKey(c);advance(1.38);player.x+=21;viewCamera(.034);
    expect(!Takeover.active()&&c.driver===n&&blip(player,c)>15,'Travel must not snap the player back');
    drop(c);
    const moving=cars.find(b=>AutoFlow.owns(b)&&b.driver?.seated&&b.style<8&&b.sp>3&&abs(b.y)<.3&&
      !cars.some(o=>o!==b&&blip(o,b)<8)&&!obAt(b.x-2*cos(b.a),b.y+.02,b.z-2*sin(b.a),.61,1.7));
    expect(moving,'No isolated through-traffic for the moving trial');
    const old={...moving},person=moving.driver;
    stand(moving.x-2*cos(moving.a),moving.y,moving.z-2*sin(moving.a),moving.a+HPI);
    takeKey(moving);
    expect(Takeover.involves(moving),'Boarding key did not engage moving traffic');
    advance(.35);
    expect(Takeover.involves(moving)&&!moving.sp&&blip(old,moving)>.02,'Car did not brake along its lane');
    const parked={...moving};
    advance(.67);
    expect(blip(parked,moving)<.002&&moving.driver===person,'Lane manager advanced a held car');
    advance(1.84);
    expect(vehicle===moving&&!AutoFlow.owns(moving)&&!person.seated,'Failed handoff from traffic simulation');
    board();person.angry=0;
    return {occupied:count,empty:1,moving:1,interruptions:4};
  }finally{
    Takeover.cancel();
    for(const c of created)drop(c);
    for(const n of actors){const at=crowd.indexOf(n);if(at>=0)crowd.splice(at,1)}
    followBack=pref;restorePerspective(null);Object.assign(player,original);Object.assign(stats,before);
    syncUI()
  }
}

