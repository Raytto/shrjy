// A floor is one unit wide. Coordinates point up. No wall clock, room
// state, shared RNG or frame-rate assumptions enter the physical model.
const SkyPhysics=(()=>{
 const H=.76,G=13.6,step=1/120;
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(v,b));
 const square=x=>x*x;
 function create(emit=()=>{}){
   const game={emit,phase:'swing',blocks:[],score:0,height:0,combo:0,peak:0,
     clock:0,elapsed:0,remainder:0,camX:0,camY:0,fall:[],last:null};
   arm(game);return game
 }
 // Solve each joint's centre-of-mass inequality for the *next* floor.
 // This is computed once per hook. A red aim marker is therefore a real
 // warning about the whole stack, even when the top roof looks wide.
 function limits(blocks,base){
   const n=blocks.length,r=n?.5:.79;
   let lo=base-r+1e-7,hi=base+r-1e-7,sum=0;
   for(let i=n-1;i>=0;i--){
     const x=blocks[i].x,b=blocks[i-1]?.x||0,w=i?.5:.79,count=n-i+1;
     sum+=x;
     lo=Math.max(lo,(Math.max(x-.5,b-w)+1e-7)*count-sum);
     hi=Math.min(hi,(Math.min(x+.5,b+w)-1e-7)*count-sum)
   }
   return {lo,hi,correct:base<=lo?1:base>=hi?-1:0}
 }
 function arm(g){
   const n=g.height,d=1-Math.exp(-n/23),early=clamp(n/7);
   const length=1.69-.48*d,span=n===0?.69:.493+early*.19+d*.432;
   const angle=Math.asin(span/length)*(n%2?1:-1);
   const base=g.blocks.at(-1)?.x||0;
   g.hook={base,...limits(g.blocks,base),length,angle,omega:0,gap:1.035+.32*d,drag:9.45-3.95*d,
     tolerance:.145-.038*early-.038*d};
   g.phase='swing';g.elapsed=0;
   swing(g,0)
 }
 function swing(g,dt){
   const h=g.hook,k=G/h.length;
   // Velocity Verlet keeps a free pendulum's energy bounded even when
   // someone leaves it swinging for several minutes before tapping.
   h.omega-=.5*dt*k*Math.sin(h.angle);h.angle+=h.omega*dt;
   h.omega-=.5*dt*k*Math.sin(h.angle);
   const s=Math.sin(h.angle),c=Math.cos(h.angle),l=h.length;
   h.x=h.base+l*s;h.vx=l*c*h.omega;h.vy=l*s*h.omega;
   h.bottom=g.height*H;h.goal=h.bottom+H*.5;
   h.y=h.goal+h.gap+l*(1-c);h.anchor=h.goal+h.gap+l+H*.5+.12;
   const t=(h.vy+Math.sqrt(h.vy*h.vy+2*G*(h.y-h.goal)))/G;
   h.duration=t;
   h.landing=h.x+h.vx*-Math.expm1(-h.drag*t)/h.drag;
   const contactSpeed=h.vx*Math.exp(-h.drag*t);
   h.perfect=Math.abs(h.landing-h.base)<=h.tolerance;
   h.rest=h.perfect?h.base:h.landing+Math.sign(contactSpeed)*square(contactSpeed)/(2*G*.73);
   h.safe=h.rest>h.lo&&h.rest<h.hi
 }
 function release(g){
   if(g.phase!=='swing'||g.paused)return false;
   const h=g.hook;
   g.payload={n:g.height,x:h.x,y:h.y,vx:h.vx,vy:h.vy,angle:0};
   g.phase='fall';g.elapsed=0;g.emit('drop');return true
 }
 // Every joint is supported only by the intersection of those two
 // slabs. Test the mass of *all* floors above each joint, top down.
 function support(blocks){
   let sum=0,worst=Infinity;
   for(let i=blocks.length-1;i>=0;--i){
     const below=blocks[i-1],x=blocks[i].x,b=below?.x||0,r=below?.5:.79;
     const left=Math.max(x-.5,b-r),right=Math.min(x+.5,b+r);
     const count=blocks.length-i,center=(sum+=x)/count;
     const margin=Math.min(center-left,right-center);
     if(margin<=1e-7){
       const side=center>=right?1:-1;
       return {joint:i,center,edge:side>0?right:left,side,miss:right<=left,margin}
     }
     worst=Math.min(worst,margin)
   }
   return {joint:-1,margin:worst}
 }
 function startTip(g,slabs,fault){
   const {joint,side,edge,miss}=fault;
   g.fault=fault;g.reason=miss?'miss':joint===g.height?'edge':'weight';
   g.blocks=slabs.slice(0,joint);
   const pivotY=joint*H;
   let inertia=0,sx=0,sy=0;
   const body=slabs.slice(joint).map(b=>{
     const dx=b.x-edge,dy=b.y-pivotY;
     sx+=dx;sy+=dy;inertia+=square(dx)+square(dy)+(1+H*H)/12;
     return {...b,dx,dy}
   });
   const q=g.payload,speed=((q.y-pivotY)*q.vx-(q.x-edge)*q.vy)/inertia;
   g.tip={x:edge,y:pivotY,angle:0,omega:side*clamp(side*speed,.23,3.25),inertia,sx,sy};
   g.fall=body;g.elapsed=0;g.phase=miss?'debris':'tip';
   if(miss)for(const b of body){b.vx=q.vx;b.vy=q.vy;b.omega=side*.44}
   g.emit('tilt',fault)
 }
 function touch(g){
   const h=g.hook,b=g.payload,t=h.duration;
   b.y=h.goal;b.x=h.rest;
   b.vx=h.vx*Math.exp(-h.drag*t);b.vy=h.vy-G*t;
   const perfect=h.perfect;
   const result=support([...g.blocks,b]);
   if(result.joint>=0){startTip(g,[...g.blocks,b],result);return}
   const n=++g.height;
   g.combo=perfect?g.combo+1:0;g.peak=Math.max(g.peak,g.combo);
   const bonus=perfect?75+25*Math.min(11,g.combo-1):0;
   const points=100+Math.min(n-1,60)*4+bonus;
   g.blocks.push({x:b.x,y:b.y,n:b.n});
   g.phase='settle';g.elapsed=0;g.score+=points;
   g.last={at:g.clock,x:b.x,y:n*H,perfect,bonus,points,combo:g.combo,margin:result.margin};
   g.emit('land',g.last)
 }
 function tip(g,dt){
   const p=g.tip,c=Math.cos(p.angle),s=Math.sin(p.angle);
   // Gravitational torque about the slipping edge, then free flight
   // with each piece inheriting its own tangential velocity.
   p.omega+=G*(p.sx*c+p.sy*s)*dt/p.inertia;p.angle+=p.omega*dt;
   for(const b of g.fall){
     b.x=p.x+b.dx*c+b.dy*s;b.y=p.y+b.dy*c-b.dx*s;
     b.angle=p.angle;b.vx=(b.y-p.y)*p.omega;b.vy=-(b.x-p.x)*p.omega;
     b.omega=p.omega*(.87+.18*Math.sin(b.n*4.12))
   }
   if(Math.abs(p.angle)>.76||g.elapsed>1.47){g.phase='debris';g.elapsed=0}
 }
 function debris(g,dt){
   let visible=false;
   for(const b of g.fall){
     b.vy-=G*dt;b.y+=b.vy*dt;b.x+=b.vx*dt;b.angle+=b.omega*dt;
     // The pavement is solid, not an endless void through the city.
     const foot=-.54+.5*(Math.abs(Math.sin(b.angle))+H*Math.abs(Math.cos(b.angle)));
     if(b.y<foot&&b.vy<0){
       b.y=foot;b.vy*=-.23;b.vx*=.7;b.omega*=.52;
       if(b.vy>.52)g.emit('thud')
     }
     if(b.y>g.camY-3&&Math.abs(b.x-g.camX)<3.85)visible=true
   }
   if(g.elapsed>1.12||!visible&&g.elapsed>.34){
      g.phase='over';g.elapsed=0;g.emit('over')
   }
 }
 function integrate(g,dt){
   g.clock+=dt;g.elapsed+=dt;
   if(g.phase==='swing')swing(g,dt);
   else if(g.phase==='fall'){
      const h=g.hook,b=g.payload,t=g.elapsed;
      if(t>=h.duration)touch(g);
      else{
        b.x=h.x+h.vx*-Math.expm1(-h.drag*t)/h.drag;b.y=h.y+h.vy*t-G*.5*t*t
      }
   }else if(g.phase==='settle'){
      if(g.elapsed>=.30)arm(g)
   }else if(g.phase==='tip')tip(g,dt);
   else if(g.phase==='debris')debris(g,dt);
   if(g.phase==='swing'||g.phase==='settle'||g.phase==='fall'){
     const k=-Math.expm1(-10.5*dt);
     g.camY+=(g.height*H-g.camY)*k;g.camX+=((g.blocks.at(-1)?.x||0)-g.camX)*k
   }
 }
 function advance(g,dt){
   if(g.paused||g.phase==='over'||!Number.isFinite(dt)||dt<=0)return;
   g.remainder+=Math.min(.12,dt);
   while(g.remainder+1e-10>=step&&g.phase!=='over'){integrate(g,step);g.remainder-=step}
 }
 return {create,release,advance,support,H,G}
})();
