// Injected into a disposable preview only. Use the public map, venue menu
// and the same analogue stick as a player. No pose, timer or race writes.
function legouLaps({draw,click,tap,expect,mockLock,startTestPage,program}){
 const q=Circuits.legou,dt=1/60,results=[],trail=[];
 let run,stage='startup',failed=false,steps=0,initial=null;
 const num=v=>Number.isFinite(v)?+v.toFixed(4):null;
 const point=c=>c&&[num(c.x),num(c.y),num(c.z)];
 const field=r=>r.riders.map(p=>({bib:p.bib,name:p.name,me:p.me,style:p.car.style,
   position:point(p.car),metres:num(p.progress),finish:num(p.finish)}));
 const neutral=()=>{pad.x=pad.y=0};
 const button=k=>$('sheet').querySelector('[data-cup="'+k+'"]');
 const act=k=>click(button(k),k);
 const hud=k=>$('cupView')?.querySelector('[data-ref="'+k+'"]')?.textContent;
 function state(){
   const c=vehicle||player,h=c&&q?.near(c.x,c.y,c.z,true);
   return {stage,steps,sim:num(sim),gate,paused,position:point(c),style:vehicle?.style,
     notices:Array.from($('onToasts')?.children||[],o=>o.innerText),
     kph:num((c?.sp||0)*3.6),time:num(race?.time),place:race?.place,lap:race?.lap,
     metres:num(race?.me?.progress),off:race?.me?.offRoute,track:num(h?.s),lateral:num(h?.d),
     heading:num(c?.a),input:[num(pad.x),num(pad.y)]}
 }
 function remember(){
   trail.push(state());
   if(trail.length>18)trail.shift()
 }
 function step(){
   simulate(dt);steps++;
   if(steps%6===0)viewCamera(.1);
   if(steps%30===0)remember()
 }
 function photo(tag,extra={}){
   stage=tag;draw();
   const gl=renderer.getContext();
   expect(!gl.isContextLost()&&gl.getError()===gl.NO_ERROR,'WebGL error at '+tag);
   return {photo:tag,...state(),screen:[W,H],...extra}
 }
 function walk(x,z){
   stage='walk to '+[x,z];
   const before=sim;
   while(hypot(player.x-x,player.z-z)>.22){
     if(sim-before>18||steps>2400||vehicle||player.swim||gate||paused)throw Error('Blocked footpath');
     const dx=x-player.x,dz=z-player.z,scale=1/max(1.35,hypot(dx,dz));
     pad.x=(dx*cos(player.a)+dz*sin(player.a))*scale;
     pad.y=(dz*cos(player.a)-dx*sin(player.a))*scale;
     step()
   }
   neutral();for(let i=0;i<15;i++)step();
   expect(hypot(player.x-x,player.z-z)<.72&&!player.swim&&player.ground,'Missed dry footpath '+[x,z])
 }
 function shortcut(id){
   closestActors();draw();
   const key=SceneKeys.label(id,id==='ride'?'F':'E');
   expect(/^[EFRTG]$/.test(key),'No active shortcut for '+id);
   tap('Key'+key)
 }
 function signup(){
   stage='register';
   draw();
   expect(!race&&Circuits.near()===q&&!$('cupInvite').hidden,'Missing Legou invitation');
   shortcut('race');
   expect(gate==='cup'&&button('start')&&button('try')&&$('sheet').textContent.includes(q.name),'Wrong paddock');
   expect([23,32,33].every(id=>button('ride'+id))&&!button('class-formula'),'Expected three kart choices')
 }
 function select(id,level){
   act('ride'+id);
   const label=['入门','俱乐部','职业'][level];
   for(let i=0;i<2&&button('level').textContent!==label;i++)act('level');
   expect(button('level').textContent===label&&button('ride'+id).classList.contains('picked')&&
     /^3\s*圈/.test(button('laps').textContent),'Wrong selected class, laps or difficulty')
 }
 // Follow a parallel line 45 cm to the right, leaving room to pass.
 // The same speed envelope and steering gains apply in all three classes.
 function drive(c,guide){
   const v=abs(c.sp),h=q.near(c.x,c.y,c.z),look=2.3+v*.34,aim=q.at(h.s+look);
   const err=ang(c.a,atan2(aim.x+.45*cos(aim.a)-c.x,c.z-aim.z-.45*sin(aim.a)));
   const rate=clamp(2.082-.031*v,.91,2.096)*c.def.steer;
   pad.x=clamp(2*max(6,v)/look*sin(err)/rate,-1,1);
   const target=min(16,guide.speed(h.s+1.5)*.75);
   pad.y=-clamp(.092+(target-v)*.218,-1,1)
 }
 function standings(r){
   const order=[...r.riders].sort((a,b)=>(a.finish??Infinity)-(b.finish??Infinity)||b.progress-a.progress||a.bib-b.bib);
   const rows=[...$('sheet').querySelectorAll('.cupRows div')];
   expect(gate==='cup'&&rows.length===7&&$('sheet').textContent.includes('PB')&&button('leave'),'Missing seven-driver finish panel');
   expect(r.place===order.indexOf(r.me)+1,'Race place disagrees with elapsed time');
   return rows.map((row,i)=>{
     const p=order[i],stamp=row.querySelector('em').textContent;
     const expected=p.finish==null?ceil(max(0,r.laps*q.length-p.progress))+' m':CupView.resultTime(p.finish);
     expect(row.querySelector('b').textContent===String(i+1).padStart(2,'0')&&
       row.querySelector('strong').textContent===p.name&&row.classList.contains('mine')===p.me&&stamp===expected,
       'Incorrect leaderboard row '+[i+1,p.name,stamp,expected]);
     return {bib:p.bib,name:p.name,stamp,me:p.me}
   })
 }
 function* event(id,level){
   const tag='kart-'+id+'-',L=q.length;
   stage=tag+'select';select(id,level);act('start');
   const r=race,c=vehicle,m=r?.me;
   expect(r?.cup&&r.circuit===q&&r.laps===3&&r.lap===1&&c===r.car&&c.style===id&&m.car===c,'Wrong race or player kart');
   expect(r.riders.length===7&&new Set(r.riders.map(p=>p.car)).size===7&&
     r.riders.every(p=>p.car.style===id&&p.car.def.kart&&cars.includes(p.car))&&
     r.riders.filter(p=>p.car.cupBot).length===6,'Expected six one-make opponents');
   expect(r.time===0&&!r.started&&r.countdown===3&&!r.finished&&!r.times.length,'Clock was not reset');
   const guide=Circuits.profile(q,c.def),grid=field(r),lights=[],begin=steps;
   initial={id,level,length:L,grid};
   const start=grid.map(row=>row.position);
   for(const number of [3,2,1]){
     for(let i=0;i<(number===3?45:60);i++){drive(c,guide);step()}
     draw();lights.push(hud('count'));
     expect(hud('count')===String(number)&&ceil(r.countdown)===number&&!r.started&&r.time===0&&
       r.riders.every((p,i)=>num(p.progress)===grid[i].metres&&point(p.car).join()===start[i].join()),
       'Movement or timing error under red lights '+number);
     if(number===3){
       expect(!$('onToasts')?.childElementCount,'An arrival or vehicle notice covers the grid');
       yield photo(tag+'grid',{grid,level,length:L})
     }
   }
   while(!r.started&&steps-begin<185){drive(c,guide);step()}
   draw();lights.push(hud('count'));
   expect(r.started&&r.countdown===0&&hud('count')==='GO!'&&hud('total')==='/ 7'&&hud('limit')==='/ 3'&&
     steps-begin>=180&&steps-begin<=182,'Incorrect lights or lap display '+lights);
   let peak=0,worst=0,widest=0,last=m.progress,anchor=last,progressAt=steps,lap=0;
   const marks=[.135*L,1.56*L,3*L-7],splits=[];
   while(!r.finished){
     stage=tag+'drive-'+r.lap;
     drive(c,guide);step();
     const gap=abs(last-m.progress);last=m.progress;
     peak=max(peak,abs(c.sp));worst=max(worst,gap);widest=max(widest,abs(m.d));
     if(!Number.isFinite(m.progress+c.x+c.y+c.z+c.sp+gap)||gap>=2.7||m.offRoute||!c.grounded||
        vehicle!==c||race!==r||carWater(c)||hullInWater(c)||abs(c.y-q.level)>.15)
       throw Error('Lost physical track or timing gate at '+[m.progress,gap,c.y,m.offRoute,c.grounded]);
     if(m.progress>anchor+2){anchor=m.progress;progressAt=steps}
     if(steps-progressAt>300||steps-begin>60*200)throw Error('No forward progress or time limit');
     if(steps%30===0){
       if(c.wheels.length!==4||c.wheels[2].omega!==c.wheels[3].omega)throw Error('Broken kart axle');
       for(const w of c.wheels){
         const ratio=w.cap?hypot(w.fx,w.fy)/w.cap:0;
         if(!Number.isFinite(ratio)||ratio>1.0001)throw Error('Invalid tyre force')
       }
     }
     if(m.progress>=marks[lap]){
       draw();lap++;
       expect(!r.finished&&r.lap===lap&&hud('lap')===String(lap),'Lap sensor or HUD jumped');
       const at=state();splits.push(at);
       yield photo(tag+'lap-'+lap,{field:field(r)})
     }
   }
   neutral();
   expect(lap===3&&peak>13&&r.times.length===3&&r.times.every(n=>Number.isFinite(n)&&n>0)&&m.finish===r.time&&
     abs(r.times.reduce((a,b)=>a+b,0)-r.time)<.001&&m.progress>=3*L,'Incorrect lap or finish timing');
   const ai=r.riders.filter(p=>!p.me);
   expect(ai.every(p=>p.progress>=L&&Number.isFinite(p.progress)&&
     (p.finish===null?p.progress<3*L:p.car.cupDone&&p.progress>=3*L&&p.finish>0&&p.finish<=r.time+dt)),
     'Inconsistent rival position or time');
   const result={id,level,place:r.place,seconds:num(r.time),laps:r.times.map(num),lights,
     aiFinished:ai.filter(p=>p.finish!==null).length,rows:standings(r),field:field(r),splits,
     peakKph:num(peak*3.6),maxStep:num(worst),lateral:num(widest),physicsSteps:steps-begin};
   results.push(result);
   yield photo(tag+'finish',{result});
   stage=tag+'exit';act('leave');draw();
   expect(!race&&!gate&&vehicle===c&&!cars.some(b=>b.cupBot)&&Circuits.practice()===q,'Race cleanup or free drive failed')
 }
 function* journey(){
   expect(q&&q!==Circuits.kart&&q.key==='legou'&&q.name==='乐狗卡丁车场'&&q.ox===-200&&q.oz===353&&
     q.field===7&&q.laps===3&&q.length>320&&q.length<350&&new Set(Circuits.venues.map(v=>v.pin)).size===3,
     'Missing distinct Legou, Shiling and Tianfu venues');
   expect(!Online.active&&!touchUI&&!padActive&&!vehicle&&!race&&!gate,'Expected desktop on foot');
   setHour(12,true);BasinRain.choose(1);draw();
   stage='atlas';tap('KeyM');
   expect(gate==='map'&&$('atlasCanvas'),'Map did not open');
   const site=id=>document.querySelector('[data-site="'+id+'"]');
   for(const venue of [Circuits.kart,Circuits.gp,q]){
     const d=AtlasPlaces.site(venue.pin);
     expect(d?.venue===venue.key&&site(venue.pin)?.textContent.includes(venue.name),'Missing distinct atlas entry '+venue.key)
   }
   const row=site(q.pin);row.scrollIntoView({block:'center',behavior:'instant'});click(row);
   expect(atlasChoice===q.pin&&$('placeTitle').textContent===q.name&&$('travelBtn').offsetWidth,'Wrong atlas destination');
   yield photo('map',{pin:q.pin,arrival:q.arrival});
   stage='travel';click($('travelBtn'));draw();
   expect(!gate&&!vehicle&&abs(player.x-q.arrival[0])<.2&&abs(player.z-q.arrival[1])<.2&&
     abs(player.y-q.level)<.18&&!player.swim&&Circuits.near()===q,'Incorrect or wet arrival');
   const rentals=cars.filter(c=>!c.dead&&c.circuitPit===q.key);
   expect(rentals.length===5&&q.choices.every(id=>rentals.includes(q.rental.get(id)))&&
     rentals.every(c=>!carWater(c)&&!hullInWater(c)),'Unavailable or submerged loan karts');
   yield photo('arrival',{rentals:rentals.map(c=>[c.style,...point(c)])});
   const [x,z]=q.entry;
   walk(x,q.arrival[1]);walk(x,q.shore-10);draw();
   expect(!Circuits.near(),'Still inside paddock on the public street');
   yield photo('outside');
   walk(x,z);draw();
   expect(Circuits.near()===q&&!$('cupInvite').hidden&&$('cupInvite').textContent.includes(q.name),'No walk-up registration');
   yield photo('bridge',{prompt:$('cupInvite').textContent});
   for(const [id,level] of program){
     signup();
     if(!results.length)yield photo('paddock');
     yield* event(id,level)
   }
   // Reopen the menu after leaving the final results and drive on city time.
   signup();act('ride32');act('try');draw();
   const c=vehicle,clock=guard.time,from=point(c);
   expect(!race&&c===q.rental.get(32)&&c.circuitTest===q.key&&Circuits.practice()===q,'Rental unavailable outside race');
   stage='trial';pad.y=-1;for(let i=0;i<75;i++)step();neutral();
   expect(!race&&vehicle===c&&c.sp>3&&hypot(c.x-from[0],c.z-from[2])>2&&guard.time===clock&&
     Circuits.practice()===q&&!carWater(c),'Free drive failed or advanced city clock');
   yield photo('trial',{from});
   pad.y=1;for(let i=0;i<100&&c.sp>.36;i++)step();neutral();
   shortcut('ride');step();draw();
   expect(!vehicle&&!race&&!Circuits.practice()&&guard.time>clock&&!player.swim,'Free drive did not restore city time');
   signup();act('leave');draw();
   expect(!gate&&!race&&!vehicle&&!cars.some(b=>b.cupBot),'Failed to cancel fresh registration on foot');
   yield photo('return');
   return {length:q.length,steps,results}
 }
 return ()=>{
   if(failed)return {stopped:true};
   try{
     if(!run){startTestPage();run=journey()}
     let next;
     mockLock(()=>{
       if(!gate&&!touchUI&&!padActive)playMouse(true);
       next=run.next()
     });
     return next.done?{summary:next.value}:next.value
   }catch(error){
     failed=true;
     const failure={error:String(error.message||error),stack:String(error.stack||'').slice(0,700),
       at:state(),initial,field:race?.riders&&field(race),trail,results};
     neutral();try{draw()}catch{}
     return failure
   }
 }
}
