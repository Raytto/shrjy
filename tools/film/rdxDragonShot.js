// Private QA camera only. Use from the game closure with qa enabled. Times in seconds after spawn.
const DragonShot=(()=>{
 const spots={
    global:[-751,.03,-3113,-1.632,15.64],
    d4:[-68.15,.03,166.26,-.09,15.82]
 };
 let n,global;
 function arm(place='global',mute=false){
    const [x,y,z,a,hour]=spots[place]||place;
    qa.start(false);BasinRain.choose(1);qa.run(.4,false);
    setHour(hour,true);
    Object.assign(player,{x,y,z,a,p:.52,vx:0,vy:0,vz:0,ground:true,fly:false,swim:false});
    driveCam=a;modeCam=0;mutedUI=mute;syncUI();
    guard.wave=5;guard.done=4;guard.activeChampion=Emberwing.def;guard.dragonWave=true;
    n=Emberwing.spawn(guard);
    global=z<0;
    return shot(0)
 }
 function shot(sec){
    let steps=Math.round(sec*60)-Math.round(n.age*60);
    if(steps>0)qa.run((steps-.0001)/60,false);
    const ramp=(a,b)=>{let t=clamp((sec-a)/(b-a));return t*t*(3-2*t)};
    const f=(global?.498:.577)+(global?.146:.067)*ramp(.41,1.51)-.076*ramp(3.34,3.87);
    const x=n.x-player.x,z=player.z-n.z;
    player.a=atan2(x,z);player.p=atan2(n.y+n.height*f-player.y-1.72,hypot(x,z));
    viewCamera(.023);display(.016);
    return [n.age,player.a,player.p]
 }
 return {arm,shot}
})();
