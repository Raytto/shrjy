// Distances are metres, time is seconds. Pulling stretches a viscous bridge
// between two much thicker caps. A fold winds the slack back onto both sticks.
const MaltMotion=(()=>{
 const sat=x=>Math.max(0,Math.min(1,x)),tau=Math.PI*2;
 const approach=(a,b,w,t)=>b+(a-b)*Math.exp(-t*w);
 function create(){
   return {time:0,angle:0,speed:0,gap:.045,rest:.045,velocity:0,work:0,pulls:0,wound:false,
     excess:.002,load:0,turns:0,lift:0,bite:0,shiver:0,span:0,stretch:0}
 }
 function tick(q,action,dt){
   let left=Math.min(.125,Math.max(0,dt));
   // Bound the spring integrator independently of painting and frame rate.
   while(left>1e-8){
     const t=Math.min(left,1/120);left-=t;q.time+=t;
     const fold=action==='twist',pull=action==='pull',bite=action==='eat';
     const soft=1-Math.exp(-q.work*.39);
     const maxGap=.275+.205*soft;
     const demand=pull?maxGap:fold||bite?.039:q.rest;
     const resistance=1-soft;
     q.load=approach(q.load,fold||pull?resistance:0,7,t);
     const k=bite?24:fold?11+8*soft:pull?4.2+6.2*soft:8.7;
     q.velocity+=((demand-q.gap)*k*k-q.velocity*k*(pull?1.97:1.59))*t;
     q.gap=Math.max(.032,Math.min(.497,q.gap+q.velocity*t));
     if(fold||bite)q.rest=Math.max(.039,q.gap*.91);
     else if(pull)q.rest=Math.max(.039,q.gap*(.78+.09*soft));
     const gather=sat((.159-q.gap)/.112);
     const speed=fold?(3.15+7.55*soft)*(.22+.78*gather):0;
     q.speed=approach(q.speed,speed,fold?5+6*soft:9,t);
     q.angle+=q.speed*t;
     q.turns=Math.floor(q.angle/tau);
     q.lift=approach(q.lift,fold?gather:0,11,t);
     q.work+=t*((fold?.36+q.speed*.097:0)+(pull?Math.max(0,q.velocity)*1.93:0));
     q.work=Math.min(48,q.work);
     q.stretch=sat((q.gap-.05)/.355);
     if(q.gap>.18&&pull)q.wound=true;
     if(q.gap<.077&&q.wound&&fold){q.pulls++;q.wound=false}
     q.span=Math.max(q.span,q.gap);
     // While pulling the bridge is taut. Once hands stop, creep and gravity
     // lower the centre, then the spring in the syrup pulls both tips in.
     const stretch=sat((q.gap-.027)/.19);
     const hang=(.008+.055*stretch)*(.89+.24*soft);
     const creep=fold?.2:pull?.7-.51*sat(q.velocity*3.5):1.1;
     q.excess=Math.min(.072,.33*q.gap,approach(q.excess,hang*creep,fold?12:3.7,t));
     q.shiver=approach(q.shiver,Math.max(-1,Math.min(1,q.velocity*1.7)),9,t);
     if(bite)q.bite=Math.min(1,q.bite+t/.81)
   }
   return q
 }
 // Equal arc-length samples of y=a cosh((x-x0)/a)+c. D is horizontal
 // separation, dy the difference of the two attachment heights. Solve
 // sinh(u)/u=sqrt(L²-dy²)/D and invert the arc integral analytically.
 function sag(curve,D,dy,slack){
   D=Math.max(.001,D);
   const length=Math.hypot(D,dy)+Math.max(0,slack);
   const n=curve.length-1;
   if(slack<1e-6){
     for(let i=0;i<=n;i++){const o=curve[i];o.u=i/n;o.y=i?dy*o.u:0}
     return
   }
   const target=Math.sqrt(Math.max(0,length*length-dy*dy))/D;
   let lo=0,hi=12;
   for(let i=0;i<21;i++){
     const m=(lo+hi)/2;
     if(Math.sinh(m)>target*m)hi=m;
     else lo=m
   }
   const a=D/(lo+hi),v0=Math.atanh(dy/length)-D/(2*a);
   const s0=Math.sinh(v0),c0=Math.cosh(v0);
   for(let i=1;i<n;i++){
     const s=s0+(length/a)*(i/n),v=curve[i];
     v.u=a*(Math.asinh(s)-v0)/D;
     v.y=a*(Math.sqrt(1+s*s)-c0)
   }
   curve[0].u=curve[0].y=0;curve[n].u=1;curve[n].y=dy
 }
 function tips(q,l,r){
   const w=q.lift,t=q.time,a=q.angle;
   const y=.273+.017*q.stretch+.004*Math.sin(t*2.15);
   const tilt=.003*Math.sin(2*t)+w*.022*Math.sin(a);
   const depth=.003*Math.cos(1.7*t)+w*(.013*(1-Math.cos(a))-.005*Math.sin(a));
   const span=q.gap*(1-w)+.042*w*Math.cos(a);
   const lift=q.bite<.75?(q.bite/.75)**2:1-2.4*(q.bite-.75);
   const z=.022+.55*lift+.007*Math.sin(t*1.21);
   l.set(-span*.5,y-tilt+.26*lift,z-depth);
   r.set( span*.5,y+tilt+.26*lift,z+depth)
 }
 return {create,tick,sag,tips}
})();
