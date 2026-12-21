// Metres, seconds, radians. The disk's pitch (set by the player) is
// separate from its velocity. The arm compensates for the height of the
// bank. The launch, every impact and the last splash use the same plane.
const StoneFlight=(()=>{
 const gravity=9.81,step=1/180,radius=.078;
 const limit=(n,l=0,h=1)=>Math.max(l,Math.min(n,h));
 const dial=t=>2+50*(.5-.5*Math.cos(t*Math.PI/1.39));
 // Start from the verified fishing patch and walk in both directions.
 // A disconnected second pond or the far side of a pier is never usable.
 function lane(target,feet,water,solid){
   const h=water(target);
   if(!Number.isFinite(h))return null;
   const connected=d=>{
     const q=water(d);
     return Number.isFinite(q)&&Math.abs(h-q)<.49
   };
   let start=target,end=target;
   while(start>.17&&connected(start-.16))start-=.16;
   while(end<53&&connected(end+.16))end+=.16;
   const width=end-start;
   const hand=.35,speed=limit(9.92+width*.245,10.6,18.4);
   const cap=limit(.54+width*.049,.74,1.89);
   const contact=feet+1.28-h;
   const aim=limit(contact*4.2+1.48,start+.24*width,start+width*limit(.32+contact*.028,.4,.68));
   let launch=null;
   // Move a release up to shoulder height when a low fence obstructs
   // the throw. A solid wall still stops the stone, even if the rod clears it.
   for(const extra of [0,.24,.49,.67]){
     for(const shift of [0,.12,.25]){
       const meet=Math.min(end-.45,aim+shift*width),duration=(meet-hand)/speed;
       const y=feet+1.24+extra;
       const up=(water(meet)+.041-y)/duration+gravity*duration/2;
       const path={hand,y,up,meet};
       if(!launch)launch=path;
       let clear=true;
       for(let d=hand;d<meet;d+=.21){
         const t=(d-hand)/speed,q=y+t*(up-gravity*t/2);
         if(solid(d,q)){clear=false;break}
       }
       if(clear)return {water,solid,start,end,cap,speed,...path}
     }
   }
   return {water,solid,start,end,cap,speed,...launch}
 }
 function toss(track,angle){
   const tilt=angle*Math.PI/180;
   return {track,angle,tilt,quality:limit(1-((angle-18)/19)**2),
     distance:track.hand,y:track.y,forward:track.speed,rise:track.up,
     phase:0,spin:81-.34*angle,time:0,count:0,carry:0,stop:'',hits:[]}
 }
 function finish(s,reason){
   s.stop=reason;
   s.forward=s.rise=s.spin=0
 }
 function sample(s){
   const l=s.track,d=s.distance,x=d+s.forward*step;
   const y=s.y+step*(s.rise-gravity*step/2),down=s.rise-gravity*step;
   s.phase+=s.spin*step;s.time+=step;
   const level=l.water(x);
   const wet=Number.isFinite(level);
   if(x>l.end+.16||x>=l.start&&!wet||l.solid(x,y)){
     finish(s,x>=l.start?'bank':'blocked');return
   }
   // The lower lip touches first. Split at the contact, never let the
   // centre of the rock tunnel through the surface on a slow frame.
   const bottom=.018+radius*Math.sin(s.tilt);
   if(wet&&x>=l.start&&down<0&&y<=level+bottom){
     const u=limit((s.y-level-bottom)/Math.max(1e-6,s.y-y));
     const at=d+(x-d)*u;
     s.distance=at;s.y=level+bottom;
     const vertical=-(s.rise-gravity*step*u);
     const q=s.quality,impact=vertical/s.forward;
     const loss=limit((impact-.34)*.54,0,.38);
     const forward=s.forward*(.69+.19*q-loss);
     const spin=s.spin*(.8+.095*q);
     const rise=Math.min(vertical*(.52+.25*q),l.cap)*(.56+.44*q);
     const skim=q>.20&&forward>4.38&&spin>24&&rise>.424&&impact<1.22;
     if(skim)s.count++;
     s.hits.push({distance:at,y:level,skim,count:s.count,time:s.time});
     if(!skim){finish(s,'sink');return}
     s.forward=forward;s.spin=spin;s.rise=rise;
     s.tilt*=.91;
     return
   }
   s.distance=x;s.y=y;s.rise=down;
   if(s.time>6||y<l.y-18)finish(s,'bank')
 }
 function tick(s,dt){
   if(s.stop)return;
   s.carry+=dt;
   while(s.carry+1e-10>=step&&!s.stop){s.carry-=step;sample(s)}
 }
 return {lane,toss,tick,dial}
})();
