function checkGait({expect,draw,stand,tap,checkRampGait}){
 beginGame(false,0,true);closeSheet(false);leaveLook(false);
 const c=courts[0];
 modeCam=1;
 function trial(axis,walk,rate){
    stand(c.x-7,floorAt(c.x-7,.02,c.z),c.z,HPI);
    const o=player;o.gait=null;
    pressed.clear();pressed.add(axis);if(!walk)pressed.add('ShiftLeft');
    let slip=0,phase=0,steps=0,delta=0,total=0,oldFeet=[];
    for(let j=0;j<rate*.98;j++){
       const x=o.x,z=o.z,d=o.step;
       controlHero(1/rate);
       const dist=hypot(x-o.x,z-o.z);total+=dist;
       if(!o.gait?.speed)continue;
       const feet=o.gait.feet;
       phase+=dist/Footwork.stride(dist*rate);
       steps+=(o.step-d)/PI;
       for(let k=0;k<2;k++){
          const before=oldFeet[k],after=feet[k];
          if(after.planted&&before?.planted){slip=max(slip,hypot(before.x-after.x,before.z-after.z));delta++}
       }
       oldFeet=feet.map(f=>({...f}));
       if(j===floor(.53*rate))draw()
    }
    // Sum the damped velocity at the end of each frame, including launch.
    const frames=ceil(.98*rate),decay=exp(-15/rate);
    const duration=(frames-decay*(1-decay**frames)/(1-decay))/rate;
    expect(abs(total-(walk?1.8:8.52)*duration)<.06&&delta>1,'Forward stride: '+[walk,rate,total,delta]);
    expect(slip<.0001&&abs(steps-phase)<.0001,'Foot slips '+slip);
    pressed.clear();for(let i=0;i<65;i++)controlHero(1/60);
    const rest=o.step;controlHero(1/60);
    expect(o.speed===0&&o.step===rest&&o.gait.speed===0,'Stationary');
    return {steps,total,slip,delta}
 }
 const walk=trial('KeyW',true,60),run=trial('KeyW',false,60),fine=trial('KeyW',false,120);
 expect(run.steps>walk.steps&&abs(run.steps-fine.steps)<.15,'Stable real-time cadence');
 stand(c.x,.01,c.z-4,HPI);
 const wall=piece(null,'wall',player.x+.6,1,player.z,.4,2,3,0x455566);
 pressed.add('KeyW');for(let i=0;i<70;i++)controlHero(1/60);
 const still=player.step;for(let i=0;i<15;i++)controlHero(1/60);
 expect(still===player.step&&!player.gait.speed,'No running at an obstacle');
 pressed.clear();setHidden(wall);
 const n={x:2,y:0,z:0,a:0,step:0};
 for(let i=0;i<60;i++){n.z+=.02;Footwork.advance(n,2,n.z-.02,1/60)}
 expect(abs(n.step/PI-1.2/Footwork.stride(1.2))<.001,'NPC cadence');
 return {walk,run,fine,ramps:checkRampGait({expect,stand,draw})}
}
