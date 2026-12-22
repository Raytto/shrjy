// STREET RELATIONS BEGIN
// Small social cues belong to people on the existing walkways. No new actors,
// paths or timers outside the simulation. A returned commuter gets a fresh state.
const StreetRelations=(()=>{
 const nearby=[],incidents=[],injured=[],localCars=[];
 const tones=['quiet','open','curious','exact','caring','open','quick','kind','easy'];
 const casual=['stretch','chat','photo','notes','call','call','route','sip','watch'];
 const staff=[1,3,0,6,4,5,0,2,2,6,0,3,6,8,2,5];
 const coats=[0x33728b,0xe27b29,0x3d9580,0x664b89,0xa34666,0x33716c,0xffbc37,0x48736c,0x656b9a];
 const moods=[0x23adc6,0xe5514d,0xd6944b,0x68bde9,0x8aa84c,0x448fd3,0,0xd88b47,0];
 const hand=[1,2,3,2,1,4,0,4,2];
 let delay=0,resetAt=0,chatAt=0,story=0,stamp=0,reply=null;
 const square=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2;
 function reset(){
   delay=story=stamp=0;phase=0;resetAt=0;chatAt=2.56;
   reply=null;
   nearby.length=incidents.length=injured.length=localCars.length=0;
 }
 /* @include gameplay/pedestrians/state.js */
 /* @include gameplay/pedestrians/avoidance.js */
 /* @include gameplay/pedestrians/dialogue.js */
 /* @include gameplay/pedestrians/assistance.js */
 let stands=0,phase=0;
 function tick(t){
    const mode=vehicle?2:playing(guard)?1:0;
    if((delay-=t)>0&&phase===mode)return;
    if(phase!==mode){
       phase=mode;
       const r=sayWho?.rn;
       if(mode&&r?.ownUntil>=now&&r.said===talkLine)talkEnd=now;
       if(mode)reply=null
    }
    while(incidents.length&&incidents[0].time<sim-1.32)incidents.shift();
    if(!guard||guard.free||director||guard.ended)return;
    const c=vehicle||player;
    const hot=!!(monsters.length||hazards.length||fires.some(f=>!f.out&&square(c,f.p)<53**2)||cascades.some(a=>square(c,a.breakAt||a.b)<57**2));
    delay=hot||incidents.length?.142:.218;
    nearby.length=injured.length=localCars.length=0;
    for(const n of crowd)if(n.rn&&!n.pooled&&!n.seated&&!n.streetDown&&abs(n.y-c.y)<14&&square(n,c)<37**2&&(!n.walkId||ZoneNet.local(n.walkId)))nearby.push(n);
    if(nearby.length){
       for(const car of cars)if(!car.dead&&abs(car.y-c.y)<8&&square(car,c)<45**2)localCars.push(car);
       stands=0;for(const n of nearby)if(n.rn.act&&n.rn.end>sim)stands++;
       for(const n of nearby){
          if(hot||incidents.length)danger(n,hot);
          // At a crosswalk look one reaction ahead of a fast car, including
          // the time between two neighbourhood checks. Use the same sidestep.
          if(vehicle&&n.roadWalk?.walk&&abs(c.sp)>6.1&&square(n,c)<(8.54+min(6.8,.29*abs(c.sp)))**2)dodge(n,c);
          notice(n)
       }
       assist();exchange();background(hot)
    }else reply=null;
 }
 /* @include gameplay/pedestrians/gestures.js */
 function report(g,loud=false){
    if(g&&typeof CityLife!=='undefined')CityLife.shot?.(vehicle||player,loud);
    if(!g||g.free||g.time<(g.heardShot||0))return;
    g.heardShot=g.time+.39;
    const p=vehicle||player;
    alarm(p,loud?5.1:3.3,loud?10:6,loud);
    if(sim-locals.lead>4){
       locals.news=max(locals.news,2.62);locals.talk=min(locals.talk,.36)
    }
 }
 return {tick,reset,draw,dress,alarm,dodge,report}
})();
function meetingsTick(t){StreetRelations.tick(t)}
function resetMeetings(){StreetRelations.reset()}
// STREET RELATIONS END
