// Stage entry uses the actual district placement, displayed boarding and signup keys and menu.
// Production never gets an autopilot. The full runs below only push the pad.
function checkRouteCup({draw,expect,tap,click}){
 beginGame(false,0,true);closeSheet(false);leaveLook(false);setHour(12.25,true);
 const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 const act=k=>click(document.querySelector('[data-stage="'+k+'"]'));
 const hud=k=>$('cupView').querySelector('[data-ref="'+k+'"]');
 const steps=n=>{for(let i=0;i<n;i++)simulate(1/60)};
 const courses=RouteCup.courses,results=[];
 expect(courses.length>=4&&courses.filter(q=>q.mountain).length===2,'Two street sprints and both mountain directions');
 for(const q of courses){
   const idx=q.pin??districts.find(d=>d.short.includes(q.name))?.id;
   expect(idx>GrandPrix.pinId&&q.starter&&q.turns.length>=2,'Missing map pin, starter or turns for '+q.name);
   if(vehicle)board();
   warpDistrict(idx);stepGame(.15);
   if(q.ring){
     expect(abs(player.y)<.35&&RouteCup.near()?.ring,'Did not land under the flyover');
     expect(!RouteCup.near({...player,y:13.7}),'Cannot register from the deck above')
   }
   const walk=q.ring&&q.id!==q.stageId;
   if(!walk){
     expect(nearCar?.stageCar===(q.stageId||q.id)&&blip(nearCar,player)<3.1,'Warp did not reach the staged vehicle at '+q.name);
     draw();tap('Key'+SceneKeys.label('ride','F'));stepGame(.13)
   }
   draw();
   const prior=vehicle,view=followBack;
   expect((walk||prior)&&(q.ring?RouteCup.near()?.ring:RouteCup.near()===q)&&!$('cupInvite').hidden&&
     $('cupInvite').textContent.includes(q.label||q.name),'Missing roadside sign-up');
   tap('Key'+SceneKeys.label('race','E'));
   expect(gate==='cup'&&$('sheet').textContent.includes(q.name),'Route menu');
   if(q.ring){
      act(q.id);
      expect($('sheet').querySelector('[data-stage="'+q.id+'"].picked')&&$('sheet').textContent.includes(q.caption),'Wrong ring selection')
   }
   act('start');draw();
   const car=prior||vehicle;
   expect(race?.course===q&&race.car===car&&race.riders.length===5&&race.place===3&&race.countdown===3,'Start on the same chassis');
   expect(hud('unit').textContent==='过门'&&hud('limit').textContent==='/ '+q.gates.length&&
     !hud('nav').hidden&&hud('goal').textContent.includes('第 1 门'),'Initial route HUD');
   if(q===courses[0]){
     const pos={...car};
     steps(55);tap('Escape');const stopped=race.countdown;
     steps(60);
     expect(gate==='cup'&&stopped===race.countdown&&blip(car,pos)<.0001,'Pause on starting grid');
     expect($('sheet').querySelector('.cupPage .loadCredit')?.innerHTML===document.querySelector('#splash .loadCredit').innerHTML,'Race pause credits');
     act('continue');steps(128);
     const a=car.a;
     key('ArrowDown',true);steps(70);key('ArrowDown',false);
     expect(car.sp< -1&&abs(car.a-a)<.001&&race.me.next===0,'Reverse freely before the first gate');
     // Isolate crossing rejection from the following four full runs.
     const skip=(g,side,y,dir=1)=>{
        const s=sin(g.a),c=cos(g.a);
        Object.assign(car,{x:g.x+c*side-s*.11*dir,y:g.y+y,z:g.z+s*side+c*.11*dir,
          a:g.a,sp:18*dir,slip:0,vx:0,vy:0,vz:0,spin:0,grounded:false});
        simulate(1/60);
        expect(!race.me.next&&!race.finished,'Counted a skipped, sideways, wrong-height or reverse crossing')
     };
     const g=q.gates[0];
     skip(q.gates[1],0,0);skip(g,q.width+.54,0);skip(g,0,5);skip(g,0,0,-1);
     tap('KeyR');
     expect(car.sp===0&&blip(car,q.origin)<10&&race.me.next===0,'Manual recovery must not award a gate');
     tap('KeyU');act('start');
     expect(cars.filter(c=>c.cupBot).length===4&&race.countdown===3,'Restart duplicated rival cars');
   }
   const r=race,p=r.me,firstY=car.y;
   const places=new Set(),turns=new Set(),seen=new Map(),traffic=new Set();
   let prev=0,off=0,frames=0,checks=0,air=0,samples=0,gap=0,tyre=0;
   const limit=ceil((q.length/13+50)*60);
   try{
    while(!r.finished&&!paused&&frames++<limit){
      const v=abs(car.sp),look=3.8+v*.45,aim=q.at(p.s+look);
      const lane=q.ring?-3.18:0;
      const err=ang(car.a,atan2(aim.x+lane*cos(aim.a)-car.x,car.z-aim.z-lane*sin(aim.a)));
      const rate=clamp(2.082-.031*v,.91,2.096)*car.def.steer;
      pad.x=clamp(2*max(6,v)/look*sin(err)/rate,-1,1);
      const target=q.ring?min(29,q.at(p.s+5).cap*.88):min(19,q.at(p.s+5).cap*.83);
      const feed=(.095*v+7*sin(car.roadAngle))/(car.def.accel*(1-.23*clamp(v/car.def.speed)));
      pad.y=-clamp(feed+(target-v)*.23,-1,1);
      simulate(1/60);
      if(p.offRoute)off++;
      places.add(r.place);
      if(frames%10===0){
        const cue=RouteCup.nav(r).cue;
        if(cue.includes('左'))turns.add('左');
        if(cue.includes('右'))turns.add('右')
      }
      if(q.ring&&r.started&&frames%15===0)for(const c of cars){
        if(c===car||!c.bot||c.cupBot||!c.driver?.seated||c.metroLane?.s.r.name!=='二环高架路'||
          abs(c.y-car.y)>3.4||blip(c,car)>130||abs(ang(car.a,c.a))>.78)continue;
        if(!seen.has(c))seen.set(c,{x:c.x,z:c.z});
        else if(blip(seen.get(c),c)>3)traffic.add(c)
      }
      if(q.mountain&&r.started&&frames%6===0){
        // Compare every running chassis and its four suspension points
        // with the actual terrain, including the off-centre rival lanes.
        for(const {car:c,finish} of r.riders){
           if(finish!=null)continue;
           samples++;if(!c.grounded)air++;
           gap=max(gap,abs(c.y-contactY(c.x,c.z,c.y)));
           const si=sin(c.a),co=cos(c.a);
           for(let j=0;j<4;j++){
              const a=(j<2?.5:-.5)*c.def.axle,b=(j%2?.5:-.5)*c.def.track;
              const h=contactY(c.x+si*a+co*b,c.z-co*a+si*b,c.y);
              tyre=max(tyre,abs(c.y+sin(c.pitch)*a+sin(c.roll)*b+c.susp[j]-h))
           }
        }
      }
      if(prev!==p.next){
        expect(p.next===prev+1&&blip(car,q.gates[prev])<q.width+.9,'Unordered advancement at '+q.name+' / '+p.next);
        prev=p.next;
        if(prev===1||prev===floor(q.gates.length/2)){
          draw();
          expect(+hud('rank').textContent===r.place&&+hud('lap').textContent===prev&&
            hud('goal').textContent.includes('第 '+(prev+1)+' 门')&&hud('nav').classList.contains('good')&&
            +hud('speed').textContent===speedKmh(vehicleSpeed(car)),'Gate and ranking HUD out of sync');
          checks++
        }
      }
      if(p.noProgress>7)throw Error(q.name+' stopped at '+[p.next,p.s,car.x,car.y,car.z,car.sp])
    }
   }finally{pad.x=pad.y=0}
   expect(r.finished&&r.me.next===q.gates.length&&r.me.finish===r.time&&!off&&checks===2,
      q.name+' failed real drive '+[p.next,q.gates.length,off,r.time]);
   if(q.ring)expect(traffic.size>=5,'Too few moving through cars on '+q.id+' '+[traffic.size,seen.size]);
   expect(places.size>1&&(q.ring?turns.size>=1:turns.size===2)&&r.riders.some(a=>!a.me&&a.finish!=null)&&
      r.riders.every(a=>a.next>0),'Missing rival progress, live rank changes or turn cues at '+q.name+' '+
      JSON.stringify({places:[...places],turns:[...turns],rivals:r.riders.map(p=>[p.next,p.finish])}));
   expect(gate==='cup'&&document.querySelectorAll('.cupRows div').length===5&&
     document.querySelector('.cupRows .mine b').textContent==='0'+r.place,'Final classification');
   if(q.mountain){
     expect((car.y-firstY)*(q.id==='up'?1:-1)>290,'Wrong mountain direction');
     expect(samples>8000&&!air&&gap<.089&&tyre<.105,'Lost ground contact '+[q.id,samples,air,gap,tyre])
   }
   results.push({course:q.name,metres:round(q.length),gates:p.next,place:r.place,seconds:+r.time.toFixed(2),off,elevation:round(car.y-firstY),
     ...(q.ring?{throughCars:traffic.size,finishers:r.riders.filter(v=>v.finish!=null).length}:{}),
     ...(q.mountain?{samples,air,maxChassisMm:round(gap*1000),maxWheelMm:round(tyre*1000)}:{})});
   act('leave');draw();
   expect(!race&&vehicle===car&&followBack===view&&!gate&&!cars.some(c=>c.cupBot)&&
      !document.body.classList.contains('cup-driving'),'Race exit failed');
 }
 return results
}
