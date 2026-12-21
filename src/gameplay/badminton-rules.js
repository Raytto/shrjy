// A short practice game on a full court. The shuttle has no bounce.
// Its velocity loses the same fraction per second on every axis. Solve
// for the intended strike point, then fly on until a real contact occurs.
function badmintonRules(){
 const {abs,min,max,hypot,exp}=Math;
 const bound=(x,a,b)=>min(b,max(a,x));
 const gravity=10.6,drag=1.36,terminal=gravity/drag;
 const ground=.192,cork=.035,net=1.718;
 const base=4.12,reach=.575;
 function side(i){
   return {side:i,x:.38*i,z:base*i,v:0,vz:0,step:0,swing:0,wind:0,hit:null}
 }
 function create(){
   return {phase:'ready',p:[side(1),side(-1)],score:[0,0],serve:1,last:0,best:0,
     b:null,hits:0,delay:0,clock:0,result:0,reason:'',returns:0}
 }
 function ready(s){
   s.phase='ready';s.hits=0;s.reason='';s.b=null;s.delay=s.serve<0?.86:0;
   for(const p of s.p)p.hit=null
 }
 function point(s,winner,reason){
   s.last=s.serve=winner;s.reason=reason;
   s.phase=++s.score[winner===1?0:1]===5?'over':'point';
   if(s.phase==='over')s.result=winner;
   s.delay=1.32;
   for(const p of s.p)p.wind=0
 }
 function onHand(p){
   return {x:p.x-.11*p.side,y:1.28,z:p.z-.47*p.side}
 }
 // The cue, arm animation and physical contact use the same receiving zone.
 function zone(p,x,y,z){
   const dx=(x-p.x)*p.side,dz=(p.z-z)*p.side;
   return dx>-.93&&dx<1.19&&dz>-.015&&dz<1.23&&y>=.61&&y<=2.42&&
     (dx-.31)**2+(y-1.39)**2+(dz+.04)**2<1.17**2
 }
 function cue(s){
   const b=s.b;
   if(!b||s.phase!=='live'||b.from===1)return null;
   const t=b.time-b.age,p=s.p[0];
   return {t,x:b.tx,y:b.ty,z:b.tz,reachable:zone(p,b.tx,b.ty,t>.33?p.z-reach:b.tz),
     close:t<=.33&&t>=-.137,delta:b.tx-p.x,armed:p.wind>0}
 }
 function drive(p,x,z,dt,speed){
   const dx=x-p.x,dz=z-p.z,mag=hypot(dx,dz),v=min(speed,mag/dt);
   const step=mag>1e-6?v/mag:0;
   p.v=dx*step;p.vz=dz*step;p.x+=p.v*dt;p.z+=p.vz*dt;p.step+=v*dt*3.2
 }
 function launch(s,p,x,y){
   const i=p.side,serve=s.phase==='ready',start=serve?onHand(p):s.b;
   const index=s.score[0]+s.score[1]+s.returns*2+s.hits;
   const pace=min(1,s.hits*.083),cross=abs(x)>.16;
   // Aim with the direction keys or a swipe. A centred stroke naturally
   // clears towards the open sideline. The first return comes within reach.
   const lane=i>0?(cross?x:s.p[1].x>0?-1:1):s.hits<2?.41:[.86,-.78,.17,-.68,.73,-.31,.58][index%7];
   const tx=serve?-(p.x>=0?1:-1)*(i>0?1.12:.68):lane*(i>0?2.14:2.36);
   const tz=-i*(serve?3.82:[4.13,3.14,3.88,2.92,4.61][index%5]);
   const ty=serve?1.62:[1.72,1.96,1.32,1.55][index%4];
   const time=serve?1.28:max(.86,1.38-.34*pace-(i>0&&cross?.21:0)+(1-y)*.079);
   const distance=(1-exp(-drag*time))/drag;
   const vx=(tx-start.x)/distance,vz=(tz-start.z)/distance;
   const vy=(ty-start.y+terminal*time)/distance-terminal;
   s.b={x:start.x,y:start.y,z:start.z,vx,vy:y<-.36?-.35:vy,vz,tx,ty,tz,time,age:0,from:i};
   s.phase='live';s.best=max(s.best,++s.hits);
   if(i>0&&!serve)s.returns++;
   p.hit={x:start.x,y:start.y,z:start.z,serve};p.swing=.32;p.wind=0
 }
 function stroke(s,x=0,y=1){
   const p=s.p[0];
   if(s.phase==='ready'&&s.serve===1){launch(s,p,0,1);return true}
   if(s.phase!=='live'||p.swing>0||p.wind>0)return false;
   const q=cue(s);
   if(q&&q.t<=.39&&q.t>=-.137){
     p.wind=.42;p.aim=bound(x,-1,1);p.lift=bound(y,-1,1)
   }else{p.hit=null;p.swing=.24}
   return true
 }
 function frame(s,dt,dir){
   s.clock+=dt;
   if(s.reason==='net')s.b.y=max(ground+cork,s.b.y-5*dt);
   if(s.phase==='over'){
     for(const p of s.p){p.v=p.vz=0;p.swing=max(0,p.swing-dt)}
     return
   }
   s.delay-=dt;
   const b=s.b,ai=s.p[1];
   for(const p of s.p){
     p.swing=max(0,p.swing-dt);p.wind=max(0,p.wind-dt);
     const receive=s.phase==='live'&&b.from!==p.side;
     const target=receive?b.tz+reach*p.side:base*p.side;
     if(p.side===1){
       const dx=s.phase==='point'?(.38-p.x):dir*.95;
       drive(p,bound(p.x+dx,-2.55,2.55),target,dt,4.23)
     }else{
       // The partner takes a moment to read the shot and has to cover
       // the diagonal on foot. A fast change of direction can beat them.
       const wait=.16+min(.32,s.hits*.034);
       const running=receive&&b.age>wait;
       const aim=running?b.tx+.18:receive?p.x:s.phase==='live'?0:-.38;
       drive(p,aim,running?target:receive?p.z:-base,dt,receive?max(1.8,3.45-s.hits*.19):1.25)
     }
   }
   if(s.phase==='point'){if(s.delay<=0)ready(s);return}
   if(s.phase==='ready'){if(s.serve<0&&s.delay<=0)launch(s,ai,0,1);return}
   const z=b.z,h=b.y,f=exp(-drag*dt),d=(1-f)/drag;
   b.x+=b.vx*d;b.z+=b.vz*d;b.y+=(b.vy+terminal)*d-terminal*dt;
   b.vx*=f;b.vz*=f;b.vy=(b.vy+terminal)*f-terminal;b.age+=dt;
   if(z*b.from>=0&&b.z*b.from<0&&h+(b.y-h)*z/(z-b.z)<=net+cork){
     b.y=max(ground+cork,b.y);b.z=0;point(s,-b.from,'net');return
   }
   if(b.y<=ground+cork){
     b.y=ground+cork;
     const out=abs(b.x)>2.625||abs(b.z)>6.735||b.z*b.from>=0;
     point(s,out?-b.from:b.from,out?'out':'floor');return
   }
   const p=b.from===1?ai:s.p[0],t=b.time-b.age;
   if(t<=0&&t>=-.142&&(p===ai||p.wind>0)&&zone(p,b.x,b.y,b.z)){
     launch(s,p,p===ai?0:p.aim,p===ai?1:p.lift)
   }else if(p.wind>0&&t<-.142){
     p.wind=0;p.hit=null;p.swing=.23
   }
 }
 function tick(s,dt,dir=0){
   if(!(dt>0&&Number.isFinite(dt)))return;
   const steps=Math.ceil(min(dt,3)*120);
   for(let n=0;n<steps;n++)frame(s,min(dt,3)/steps,bound(dir,-1,1))
 }
 return {create,onHand,stroke,tick,cue}
}
