// Short steps keep the fastest ball from crossing a thin street railing.
// Coordinates and velocity use metres and seconds. No gameplay RNG consumed.
const KickMotion=(()=>{
 const {hypot,cos,sin,abs,min,max,atan2,sqrt,exp,ceil,PI}=Math;
 const clamp=(v,a,b)=>min(b,max(a,v)),g=10.28;
 const radius=b=>b.ball?.151:b.flat?.022:.064;
 // Ground-only toe contact. Leaving some drink inside shortens the
 // roll and damps the sideways spin. This never changes the fill.
 function nudge(b,a,speed,edge){
   const wet=b.fill>0;
   const dir=a+clamp(edge,-1,1)*(wet?.13:.326);
   const v=(.51+1.89*clamp(speed,.11,6))*(wet?.143:1);
   b.vx=v*sin(dir);b.vz=-v*cos(dir);b.vy=0;b.yaw=dir;b.spin=edge*2.1;
   b.rest=false;b.bounces=0;b.age=0;b.skipNPC=.093
 }
 function shoot(b,a,pitch,vx,vz,j1,j2){
   const ahead=clamp((vx*sin(a)-vz*cos(a))/6,-1,1);
   const lateral=clamp(abs(vx*cos(a)+vz*sin(a))/6,0,1);
   const pace=1+.41*ahead+.096*lateral;
   const speed=(b.ball?b.pitch?(b.pitch.L<26?18.89:25.9):15.7:b.flat?6.9:11.5-.83*b.fill)*pace;
   const dir=a+j1*(b.ball?.049:.112);
   const loft=clamp(.162+pitch*.54+.16*max(0,ahead)+.026*j2,0,.83);
   const low=loft<.045||b.flat&&pitch<.16;
   b.vx=sin(dir)*speed*cos(loft);b.vz=-cos(dir)*speed*cos(loft);
   b.vy=low?0:speed*sin(loft);
   b.spin=0;b.yaw=atan2(sin(dir),cos(dir));b.angle=0;b.rest=false;b.bounces=0;b.age=0;
   b.skipNPC=.11;b.car=false;b.ox=b.x;b.oz=b.z
 }
 // Send a light chip to the vicinity of the player's feet. Aim errors
 // affect both direction and range. Keep close exchanges low and playable.
 function pass(b,x,z,j1,j2){
   const dx=x-b.x,dz=z-b.z,d=hypot(dx,dz),r=min(1.45,.18+d*.061);
   const tx=dx+j1*r,tz=dz+j2*r;
   const time=clamp(sqrt(d*.087),.38,1.62),drag=air(b);
   const k=min(drag/(1-exp(-drag*time)),(b.ball?21:15)/max(.1,hypot(tx,tz)));
   b.vx=tx*k;b.vz=tz*k;b.vy=time*g*.465;
   b.yaw=atan2(tx,-tz);b.rest=false;b.skipNPC=.54;b.age=0;b.bounces=0
 }
 const air=b=>b.ball?.195:b.flat?.89:.69-b.fill*.097;
 function step(b,t,world){
   if(b.rest||!(t>0))return;
   const r=radius(b),v=hypot(b.vx,b.vy,b.vz);
   const n=max(1,ceil(t*90),ceil(t*v/(b.ball?.153:.079)));
   const dt=t/n;
   for(let i=0;i<n&&!b.rest;i++){
     b.age+=dt;b.skipNPC=max(0,b.skipNPC-dt);
     b.vy-=g*dt;
     const x=b.x+b.vx*dt,z=b.z+b.vz*dt,py=b.y;
     let y=b.y+b.vy*dt;
     const base=world.floor(x,z,py,r);
     if(!Number.isFinite(base)||base< -2.8||b.age>22||y< -3){b.lost=true;return}
     const wall=(X,Z)=>world.blocked(X,max(y,py),Z,r);
     if(base>py+r*.36||wall(x,z)){
       const nx=world.floor(x,b.z,py,r)>py+r*.36||wall(x,b.z);
       const nz=world.floor(b.x,z,py,r)>py+r*.36||wall(b.x,z);
       const e=b.ball?.742:b.flat?.32:.61-b.fill*.062;
       b.vx*=nx||!nz?-e:.84;b.vz*=nz||!nx?-e:.84;
       b.bounces++;world.sound?.('wall',b)
     }else{b.x=x;b.z=z}
     const floor=world.floor(b.x,b.z,py,r);
     const bottom=floor+r;
     if(b.vy>0&&world.blocked(b.x,y,b.z,r)&&!world.blocked(b.x,py,b.z,r)){
       b.vy*=-.56;y=py
     }
     let drag=air(b);
     if(y<=bottom){
       const hit=-b.vy;
       y=bottom;
       if(hit>1.36)world.sound?.('ground',b);
       b.vy=hit>.92?hit*(b.ball?.536:b.flat?.14:.359-.047*b.fill):0;
       if(b.vy<.12)b.vy=0;
       drag=b.vy>0?drag+.22:b.ball?.69:b.flat?3.67:1.07+b.fill*.36
     }
     b.y=y;
     const slow=exp(-drag*dt);
     b.vx*=slow;b.vz*=slow;
     const run=hypot(b.vx,b.vz);
     if(run>.14)b.yaw=atan2(b.vx,-b.vz);
     b.spin=(b.spin+run*dt/max(.06,r))%(PI*2);
     if(!b.ball){
       const goal=b.flat?0:PI/2;
       b.angle=y<=bottom+.002?goal:(b.angle+run*dt*3.88)%(PI*2)
     }
     if(y<=bottom+.001&&run<.175&&b.vy===0){b.rest=true;b.vx=b.vz=0}
   }
 }
 const pack=b=>[b.x,b.y,b.z,b.vx,b.vy,b.vz,b.spin,b.angle,b.yaw,+!!b.flat,+!!b.rest].map(v=>Math.round(v*1000)/1000);
 function unpack(b,a){
   [b.x,b.y,b.z,b.vx,b.vy,b.vz,b.spin,b.angle,b.yaw]=a;
   b.flat=!!a[9];b.rest=!!a[10];return b
 }
 return {shoot,pass,nudge,step,pack,unpack,radius}
})();
