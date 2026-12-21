// Used verbatim by the CPU fixture and by the native WebView. Start once
// on the west blue court. Every other position is reached by walking.
import assert from 'node:assert/strict';

export function walkShuttleWing(){
  const s=CDPlaces.sites.find(d=>d.avenue===69);
  const a=Math.PI/2-1.525,c=Math.cos(a),t=Math.sin(a);
  function point(x,z){
    const u=-83.91+c*x-t*z,v=-82.66+c*z+t*x;
    return {x:s.x+s.c*u-s.t*v,z:s.z+s.c*v+s.t*u}
  }
  const key=down=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',
    {code:'KeyW',key:'w',bubbles:true,cancelable:true}));
  if(guard.rushMode)toggleRampage(false);
  guard.touring=true;guard.nextIn=null;guard.learn=false;
  const entry=point(17,20);
  Object.assign(player,entry,{y:0,p:0,ground:true,swim:false,fly:false,vx:0,vy:0,vz:0,speed:0});
  CDRoads.update(entry.x,entry.z,0);CDPlaces.update(entry.x,entry.z,0);
  const up=-4.805,down=-6.728,mid=-17.525,way=4.4,turn=-2.83;
  const route=[[8.2,20,0],[8.2,up,0],[way,up,.17]];
  const height=k=>.17+3.65*k;
  for(let k=1;k<=3;k++){
    const h=height(k);
    route.push([turn,up,h-1.825],[turn,down,h-1.825],[way,down,h],
      [way,mid,h],[35.5,mid,h],[way,mid,h],[way,down,h]);
    if(k<3)route.push([way,up,h])
  }
  for(let k=2;k>=0;k--){
    const h=height(k);
    route.push([turn,down,h+1.825],[turn,up,h+1.825],[way,up,h]);
    if(k>0)route.push([way,down,h])
  }
  route.push([7.78,-8,0],[7.78,-27.5,0],[11.74,-27.5,0],[11.74,-8,0],
    [15.69,-8,0],[15.69,-27.5,0],[7.78,-27.5,0],[7.78,-8,0],[8.2,20,0],[17,20,0]);
  const path=[];
  let peak=0,step=0,miss=0,frames=0,distance=0,stalled=false;
  const tick=()=>{
    const {x,y,z}=player;
    controlHero(1/60);
    frames++;
    distance+=Math.hypot(x-player.x,z-player.z);
    peak=Math.max(peak,player.y);
    step=Math.max(step,Math.abs(y-player.y))
  };
  for(const [x,z,h] of route){
    const end=point(x,z),dx=end.x-player.x,dz=end.z-player.z;
    player.a=Math.atan2(dx,-dz);
    // Walk at 1.8 m/s, then release and let the normal damping finish.
    const n=Math.round(Math.hypot(dx,dz)/.03);
    key(true);
    try{
      if(!pressed.has('KeyW'))throw Error('walk input was not accepted');
      for(let i=0;i<n;i++)tick()
    }finally{key(false)}
    for(let i=0;i<24;i++)tick();
    const error=Math.hypot(end.x-player.x,end.z-player.z,h-player.y);
    path.push([x,z,h,+player.y.toFixed(3),+error.toFixed(3)]);
    miss=Math.max(miss,error);
    if(error>.22||player.fly||player.swim||!player.ground||pressed.has('KeyW')){stalled=true;break}
  }
  return {tag:'walk',path,peak,step,miss,frames,distance,stalled,gl:renderer.getContext().getError()}
}

export function checkShuttleWalk(q){
  assert(q,'walk report');
  assert(!q.stalled,'missed [x, z, target height, reached height, error] '+q.path.at(-1));
  assert.equal(q.path.length,47);
  assert(Math.abs(q.peak-11.12)<.01&&q.step<.24&&q.miss<=.22,'walk continuity '+[q.peak,q.step,q.miss]);
  assert.equal(q.gl,0);
  assert(q.distance>400&&q.frames>13000,'short route');
  return {waypoints:q.path.length,distance:+q.distance.toFixed(2),frames:q.frames,
    peak:+q.peak.toFixed(3),step:+q.step.toFixed(3),miss:+q.miss.toFixed(3)}
}
