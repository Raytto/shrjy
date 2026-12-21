  function ridejobs(){
    // Use live route planning and the actual keyboard/HUD, including the
    // overlap with a pending district shortcut on V.
    beginGame();
    const results=[];
    const call=$('rideCall');
    for(const [style,title] of [[1,'打表接单'],[8,'跑公交']]){
      const c=addCar(courtStart.x-1.2,courtStart.z,1.03,0xe5bd35,style,false,false);
      try{
        stand(c.x+1.3,c.y,c.z,-HPI);
        closestActors();draw();
        tap('Key'+SceneKeys.label('ride'));
        expect(vehicle===c,'Board job vehicle '+style);
        guard.front=1;draw();
        const prompt=expected=>{
          expect(!call.hidden&&call.textContent==='F '+expected,'Driver prompt '+[style,call.textContent,expected,guard.phase,guard.free]);
          expect(SceneKeys.label('ride')==='E'&&SceneKeys.label('ride-job')==='F','Driver actions should be adjacent');
          expect(!/Shift/.test(call.textContent+$('promptBar').textContent),'Unexpected modifier in driver HUD')
        };
        prompt(title);
        tap('KeyF');draw();
        expect(RideEvents.busy(c)&&guard.front===1,'Start a real route with F');
        prompt('收车');
        tap('KeyF');draw();prompt('确认收车');
        window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyF',repeat:true,bubbles:true,cancelable:true}));
        expect(RideEvents.busy(c),'Auto-repeat must not confirm');
        sim+=3;
        tap('KeyF');draw();
        expect(RideEvents.busy(c),'Expired confirmation must not act on an old label');
        prompt('收车');
        click(call);draw();prompt('确认收车');
        tap('KeyF');draw();prompt(title);
        expect(!RideEvents.busy(c)&&vehicle===c,'Confirm without exiting or restarting');
        guard.front=-1;draw();prompt(title);
        tap('KeyE');draw();
        expect(!vehicle&&call.hidden,'Exit using primary key');
        results.push({style,title})
      }finally{
        RideEvents.clear();
        if(vehicle===c)board();
        if(cars.includes(c))cars.splice(cars.indexOf(c),1);
        guard.front=-1
      }
    }
    beginGame();
    return results
  }
