// The free-roaming pets stop while sin(.427 * t) is negative. Use their
// existing clock and seed, leaving time to turn, settle and start walking.
const PetMotions=(()=>{
 const lap=2*Math.PI/.427;
 function ease(a,b,t){
   const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
   return u*u*(3-2*u)
 }
 const beat=(t,peak,width)=>1-ease(0,width,Math.abs(t-peak));
 function pose(id,t,speed,sit,near,pet,action){
   if(!Number.isInteger(id)||id<0||id>=8||!action||typeof action!=='object'||pet||
      !Number.isFinite(t)||!Number.isFinite(speed)||Math.abs(speed)>=.067||sit!==0&&sit!==1||
      action.mode||action.carried||action.fetch||action.returning||action.alarm||action.petKey||
      action.fleeing||action.alarmFall||
      action.turning||action.vehicle||action.paw||action.sniff||action.shake||action.call)return null;
   const cycle=Math.floor(t/lap),u=t-cycle*lap;
   if(u<=8.8||u>=14.36)return null;
   const cat=id>=4,first=u<11.92;
   if(cat&&first&&!sit||!cat&&!first&&sit)return null;
   // Interaction deadlines use local simulation seconds even in a room
   // where the walking phase is based on a server timestamp.
   const now=typeof sim==='number'?sim:t;
   const busy=Math.max(action.patUntil||0,action.meow||0);
   let gain=(busy>0?ease(busy,busy+.28,now):1)*(1-ease(.012,.067,Math.abs(speed)));
   if(!gain)return null;
   // A shy pet steps back from its original anchor and faces the visitor.
   // Its final heading can still lag behind after the feet have stopped.
   if(Number.isFinite(action.A)&&Number.isFinite(action.a)){
     const dx=action.x-action.X,dz=action.z-action.Z;
     const facing=!sit&&dx*dx+dz*dz>.081**2?Math.atan2(dx,dz):action.a;
     gain*=ease(.93,.995,Math.cos(action.A-facing))
   }
   const side=(cycle+id)&1?-1:1;
   const kind=cat?(first?'wash':'knead'):(first?'listen':'bow');
   const w=gain*(first?ease(8.8,9.32,u)*(1-ease(11.27,11.84,u)):
     ease(11.96,12.43,u)*(1-ease(13.82,14.36,u)));
   if(!w)return null;
   // Position deltas are local metres before breed scaling. All values
   // include the envelope. The caller only attenuates the ordinary look.
   const m={kind,weight:w,side,headX:0,headY:0,headZ:0,yaw:0,pitch:0,roll:0,
     blink:0,lick:0,pawX:0,pawY:0,pawZ:0,rub:0,left:0,right:0,bow:0};
   if(kind==='wash'){
     // Wet the paw twice, reach past the cheek to the ear, wipe down
     // and lick again. The other forepaw supports the seated cat.
     const lick=beat(u,9.44,.133)+beat(u,9.78,.139)+beat(u,11.15,.152);
     const rub=ease(9.97,10.39,u)*(1-ease(10.48,10.99,u));
     const arc=beat(u,10.18,.21);
     m.lick=w*lick;m.rub=w*rub;m.blink=w*(.47+.48*rub+.14*lick);
     m.headX=side*w*(.014+.005*rub);m.headY=-w*(.086+.006*lick+.026*rub);
     m.headZ=w*(.006+.007*rub);m.yaw=side*w*(.163-.107*rub);
     m.pitch=w*(.384+.052*lick-.102*rub);m.roll=-side*w*(.063+.147*rub);
     m.pawX=side*w*(-.031+.158*rub+.022*arc);
     m.pawY=w*(.306+.005*lick+.269*rub);m.pawZ=w*(.111-.065*rub+.024*arc)
   }else if(kind==='knead'){
     // Press one paw into the ground before the opposite paw lifts.
     const sway=Math.cos((u-12.64)*Math.PI/.34);
     m.left=w*ease(0,1,sway);m.right=w*ease(0,1,-sway);
     m.headX=.017*w*sway;m.headY=-w*(.05+.013*sway*sway);m.headZ=.023*w;
     m.pitch=w*(.149+.061*sway*sway);m.roll=-.064*w*sway;m.blink=.71*w
   }else if(kind==='listen'){
     const interest=Math.min(1,Math.max(0,near||0));
     const tilt=w*(1-.26*ease(9.96,10.47,u)+.12*ease(10.56,10.91,u));
     m.headX=-side*.016*tilt;m.headY=.025*w;m.headZ=.017*w;
     m.roll=side*(.308+.116*interest)*tilt;m.yaw=.059*side*w;
     m.pitch=-(.042+.115*interest)*w
   }else{
     // A brief rebound keeps the play bow distinct from lying down.
     m.bow=w*(1-.16*beat(u,12.96,.276));
     m.headX=.012*w*Math.sin((u-12.36)*6.2);
     m.headY=-(id===0?.158:.248)*m.bow;m.headZ=(id===0?.122:.158)*m.bow;
     m.pitch=.064*m.bow;m.roll=side*.073*w
   }
   return m
 }
 return {pose}
})();
