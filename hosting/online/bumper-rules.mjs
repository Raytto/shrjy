// Shared fixed-step amusement ride. The server supplies all online timers,
// contact scores and refunds. Clients can send only steering and throttle.
export function bumperRules(){
 const {abs,max,min,cos,sin,hypot,atan2,ceil}=Math;
 const X=-1880,Z=-12824,gate=Z+13.55,fee=5,seconds=60,width=15.6,depth=10.6,r=.99;
 const clamp=(x,a=-1,b=1)=>max(a,min(b,x));
 function create(){
   return {clock:0,cars:Array.from({length:8},(_,i)=>({
     i,x:(i%4-1.5)*6.55,z:i<4?6:-6,a:i<4?0:Math.PI,
     vx:0,vz:0,w:0,id:null,name:'',time:0,points:0,gas:0,steer:0,blink:0,hit:0,think:0,target:0
   })),pairs:{}}
 }
 function seat(c,id,name){
   Object.assign(c,{id,name,time:id?seconds:0,points:0,steer:0,gas:0,think:0,vx:0,vz:0,w:0,hit:0,blink:0})
 }
 function input(c,x,y){
   if(!Number.isFinite(x)||!Number.isFinite(y))return false;
   c.steer=clamp(x);c.gas=clamp(y);return true
 }
 function bot(s,c){
   const t=s.clock;
   if(t>=c.think){
     c.think=t+.57+.47*abs(sin(c.i+2*t));
     let best=Infinity;
     for(const b of s.cars){
       if(c===b)continue;
       const x=b.x-c.x,z=b.z-c.z,d=hypot(x,z);
       const cost=d*(b.id?.9:1)+3.1*sin(b.i*6.17+c.i+t)+
         (d<2.8?7:0)-.6*(x*sin(c.a)-z*cos(c.a));
       if(cost<best){best=cost;c.target=b.i}
     }
   }
   const q=s.cars[c.target],ph=c.i*1.47+t*.62;
   const roam=(t+c.i*2)%9<2.6;
   const x=(roam?11*sin(ph):q.x+q.vx*.3)-c.x,z=(roam?6*cos(ph):q.z+q.vz*.3)-c.z;
   const a=atan2(x,-z)-c.a,d=atan2(sin(a),cos(a));
   c.steer=clamp(d*1.53);
   c.gas=abs(d)>2.34?-.38:clamp((1.1-abs(d)*.4)*(.82+.13*sin(ph)),.14,.92)
 }
 function lamp(c,h){
   if(h>1.6&&c.blink<.08){c.blink=.26;c.hit++}
 }
 function move(s,c,h){
   if(!c.id)bot(s,c);
   else c.time=max(0,c.time-h);
   c.blink=max(0,c.blink-h);
   const turn=c.steer*2.91;
   c.w+=(turn-c.w)*min(1,8*h);c.a+=c.w*h;
   const u=sin(c.a),v=cos(c.a),speed=u*c.vx-v*c.vz,side=v*c.vx+u*c.vz;
   const thrust=clamp((c.gas*(c.gas<0?5:8.6)-speed)*2.05,-12,12);
   const grip=side*min(1,h*(c.blink>.02?1.48:5.47));
   c.vx+=u*thrust*h-v*grip;c.vz-=v*thrust*h+u*grip;
   c.x+=c.vx*h;c.z+=c.vz*h
 }
 function wall(c){
   const x=width-r,z=depth-r;
   if(abs(c.x)>x){
     if(c.x*c.vx>0){lamp(c,abs(c.vx));c.vx*=-.79;c.w=clamp(c.w+c.vz*.13,-3,3)}
     c.x=clamp(c.x,-x,x)
   }
   if(abs(c.z)>z){
     if(c.z*c.vz>0){lamp(c,abs(c.vz));c.vz*=-.79;c.w=clamp(c.w-c.vx*.13,-3,3)}
     c.z=clamp(c.z,-z,z)
   }
 }
 function contact(s,a,b){
   const dx=b.x-a.x,dz=b.z-a.z;
   if(abs(dx)>=r*2||abs(dz)>=r*2)return;
   const d=hypot(dx,dz);if(d>=r*2)return;
   const u=d?dx/d:1,v=d?dz/d:0,k=(2*r-d)*.5;
   a.x-=k*u;a.z-=k*v;b.x+=k*u;b.z+=k*v;
   const av=a.vx*u+a.vz*v,bv=-(b.vx*u+b.vz*v),hit=av+bv;
   if(hit<=0)return;
   const kick=hit*.94;
   a.vx-=kick*u;a.vz-=kick*v;b.vx+=kick*u;b.vz+=kick*v;
   const twist=clamp(((a.vz-b.vz)*u-(a.vx-b.vx)*v)*.144);
   a.w+=twist;b.w-=twist;lamp(a,hit);lamp(b,hit);
   const key=a.i*8+b.i;
   if(hit<2.6||s.pairs[key]>s.clock)return;
   s.pairs[key]=s.clock+.68;
   if(av>1.72&&a.gas*av>0)a.points+=av>5?2:1;
   if(bv>1.72&&b.gas*bv>0)b.points+=bv>5?2:1
 }
 function step(s,dt){
   if(!(dt>0&&Number.isFinite(dt)))return;
   const n=ceil(dt*90),h=dt/n;
   for(let i=0;i<n;i++){
     s.clock+=h;
     for(const a of s.cars)move(s,a,h);
     for(let k=0;k<2;k++){
       for(let j=0;j<8;j++)for(let l=j+1;l<8;l++)contact(s,s.cars[j],s.cars[l]);
       for(const a of s.cars)wall(a)
     }
   }
 }
 const reward=c=>c.time>.000001?0:min(4,Math.floor(c.points/4));
 const at=p=>abs(p.y)<1.25&&hypot(p.x-X,p.z-gate)<=3.5;
 return {X,Z,gate,width,depth,r,fee,seconds,create,seat,input,step,reward,at}
}
