// One set of eight physical pieces. Indices, not counters, move between
// floor, palm, scoop, flight and bouncing pieces. Distances are in metres.
const PebbleRules=(()=>{
 const {hypot,abs,sin,cos,sqrt,min,max,PI}=Math;
 const bound=(x,b=1)=>max(-b,min(b,x)),unit=x=>max(0,min(1,x));
 const smooth=v=>{const t=unit(v);return t*t*(3-2*t)};
 const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 const throwFrom={x:.036,z:.041},height=.125,g=9.81;
 const speed=n=>1.03/(1+.097*max(0,n-1));
 const reach=n=>.071-.002*max(0,n-1);
 const available=s=>s.floor.filter(p=>!s.drops.some(d=>p.id===d.id));
 const inFlight=s=>s.phase==='seek'||s.phase==='catch';
 const stoneAt=(s,id)=>s.floor.find(p=>p.id===id);
 const signal=(s,event)=>s.events.push(event);
 function phase(s,id){s.phase=id;s.time=0}
 function closest(s,p){
   return available(s).reduce((best,r)=>!best||gap(r,p)<gap(best,p)?r:best,null)
 }
 function create(random=Math.random){
   const s={random,phase:'kneel',clock:0,time:0,tries:0,held:[],floor:[],drops:[],events:[],
     hand:{x:.27,z:.183},goal:{x:.27,z:.183},moving:false,target:null,heldAtThrow:0,air:null,
     scooped:null,graspTime:0,grabbed:false,slips:0,miss:false,success:false};
   // A few close neighbours around an open patch, not a uniform grid.
   const flip=random()<.5?1:-1;
   for(const [i,[x,z]] of [[.09,.078],[.232,-.054],[.12,-.112],[-.069,-.036],[-.221,.078],
        [-.118,.124],[-.258,-.109],[.009,-.148]].entries()){
     let candidate;
     for(let j=0;j<12;j++){
       const c={x:flip*(x+(random()-.5)*.062),z:z+(random()-.5)*.053};
       if(s.floor.every(p=>gap(p,c)>.092)){candidate=c;break}
     }
     s.floor.push({id:i,...(candidate||{x:flip*x,z}),angle:random()*PI*2})
   }
   s.hint=closest(s,s.hand).id;
   return s
 }
 function loss(count,u){
   // Ramp in only after the opening pair. The toss itself is never lost
   // to a slip, and the eighth catch wins before rolling for a slip.
   const weight=[0,0,0,.23,.48,.73,1,1,0][count]||0;
   return u<weight/5?2:u<weight*(1/5+1/3)?1:0
 }
 function aim(s,x,z){
   if(!Number.isFinite(x)||!Number.isFinite(z)||!(inFlight(s)||s.phase==='choose'))return false;
   s.goal={x:bound(x,.372),z:bound(z,.227)};s.moving=true;return true
 }
 function pick(s,id){
   if(!['choose','windup','seek'].includes(s.phase)||s.target!=null)return false;
   const p=available(s).find(q=>q.id===id);
   if(!p)return false;
   s.target=id;s.goal={x:p.x,z:p.z};s.moving=false;return true
 }
 function predict(b){
   const t=unit(b.elapsed/b.duration),left=b.duration-b.elapsed;
   // A cubic drift plus two independent, decaying wobbles. Give the last
   // 200 ms to the player: the target no longer moves, the rim still closes.
   const q=unit((left-.2)/(b.duration-.2)),k=q*q*(3-2*q);
   const curve=(a,c,d)=>q*(q*q*a+3*(1-q)*(q*c+(1-q)*d));
   let x=curve(b.vx,b.bx,b.cx)+.031*k*sin(t*17+b.wave);
   let z=curve(b.vz,b.bz,b.cz)+.024*k*cos(t*23+b.wave);
   const radius=.017+(.167+.012*sin(19*t+b.wave))*(1-t)**1.18;
   const factor=min(1,(radius-.008)/max(.0001,hypot(x,z)));
   return {x:b.x+x*factor,z:b.z+z*factor,radius,locked:left<=.2}
 }
 function toss(s){
   const n=s.held.length;if(!n||n>=8||s.drops.length||!['ready','result'].includes(s.phase))return false;
   const r=s.random,dest=available(s);
   s.heldAtThrow=n;s.hint=closest(s,throwFrom).id;
   // Keep at least one feasible outward-and-back path even on the last throw.
   // Never aim underneath a floor stone: a hand left on it cannot win.
   let at,score=-Infinity;
   for(let i=0;i<42;i++){
     const p={x:(r()-.5)*.464,z:(r()-.5)*.254};
     const distance=gap(p,stoneAt(s,s.hint)),d=min(...dest.map(q=>gap(q,p)));
     const rank=min(d,.123)-max(0,distance-.305)-max(0,.12-gap(throwFrom,p))*.48;
     if(rank>score){score=rank;at=p}
     if(d>.121&&distance<.305&&gap(throwFrom,p)>.12)break
   }
   const angle=r()*PI*2,shift=.076+.07*r(),direction=r()<.5?1:-1;
   const peak=.282+.057*r(),natural=2*sqrt(2*peak/g);
   // Slow only the throw's physical clock. The hand moves in real time.
   const duration=1.38-.04*(n-1)+.045*r();
   s.air={...at,id:s.held.pop(),elapsed:0,duration,natural,v:g*natural/2,
     vx:cos(angle)*shift,vz:sin(angle)*shift,bx:sin(angle)*direction*.166,bz:-cos(angle)*direction*.166,
     cx:-cos(angle+.32)*.082,cz:-sin(angle+.32)*.082,wave:r()*PI*2,spin:direction*(1.3+r()*1.1)};
   s.tries++;s.grabbed=false;s.scooped=null;s.target=null;s.moving=false;
   s.slips=0;s.success=false;s.miss=false;s.graspTime=0;
   phase(s,'windup');signal(s,'swing');return true
 }
 function airborne(b){
   const t=unit(b.elapsed/b.duration),u=t*b.natural;
   return {x:throwFrom.x+(b.x-throwFrom.x)*t,z:throwFrom.z+(b.z-throwFrom.z)*t,
     y:height+b.v*u-.5*g*u*u,spin:b.spin*t*PI*2}
 }
 function release(s,id,origin,miss=false){
   const r=s.random;
   let p,score=-Infinity;
   for(let i=0;i<48;i++){
     const a=r()*2*PI,d=miss?.045+r()*.068:.105+r()*.157;
     const q={x:bound(origin.x+cos(a)*d,.294),z:bound(origin.z+sin(a)*d,.173)};
     const space=min(...s.floor.map(o=>gap(q,o)));
     if(space>score){p=q;score=space}
     if(space>.103)break
   }
   if(score<.078){
     for(let x=-.285;x<.29;x+=.095)for(let z=-.16;z<.19;z+=.102){
       const space=min(...s.floor.map(o=>gap({x,z},o)));
       if(space>score){p={x,z};score=space}
     }
   }
   const rock={...p,id,angle:r()*2*PI};
   s.floor.push(rock);s.drops.push({id,from:{x:origin.x,z:origin.z},p:rock,age:0,miss})
 }
 function bounce(d){
   const t=min(1,d.age/.54),k=1-(1-t)**2;
   const y=t<.33?.114*(1-(t/.33)**2):t<.72?.047*sin(PI*(t-.33)/.39):.014*sin(PI*(t-.72)/.28);
   return {x:d.from.x+(d.p.x-d.from.x)*k,z:d.from.z+(d.p.z-d.from.z)*k,y:y+.018,spin:PI*2*k}
 }
 function resolve(s){
   const b=s.air,caught=gap(s.hand,b)<=reach(s.heldAtThrow);
   s.success=caught&&s.grabbed;s.miss=!caught;s.target=null;s.air=null;s.moving=false;
   if(s.grabbed)s.held.push(s.scooped);
   s.scooped=null;
   if(caught)s.held.push(b.id);else release(s,b.id,b,true);
   if(s.held.length===8){
     phase(s,'won');signal(s,'won');return
   }
   if(s.success){
     s.slips=loss(s.held.length,s.random());
     for(let i=0;i<s.slips;i++)release(s,s.held.shift(),s.hand);
   }
   phase(s,'result');
   signal(s,s.success?'good':s.miss?'miss':'empty');
   if(s.slips)signal(s,'slip')
 }
 function act(s){
   if(s.phase==='result'&&!s.held.length){
     if(s.drops.length)return false;
     s.hint=closest(s,s.hand).id;s.target=null;phase(s,'choose');return true
   }
   if(s.phase==='choose'||s.phase==='seek'||s.phase==='windup'){
      const p=closest(s,s.hand);
      return pick(s,p&&gap(p,s.hand)<.074?p.id:s.hint)
   }
   return toss(s)
 }
 function move(s,dt){
   if(s.phase!=='choose'&&!inFlight(s))return;
   const h=s.hand,p=s.target==null?s.goal:stoneAt(s,s.target),d=gap(p,h);
   if(!s.moving&&s.target==null)return;
   const step=min(1,speed(s.heldAtThrow)*dt/max(.00001,d));
   h.x+=(p.x-h.x)*step;h.z+=(p.z-h.z)*step;
   if(s.target==null||step<1)return;
   s.graspTime+=dt;
   if(s.graspTime<.068)return;
   s.floor.splice(s.floor.indexOf(p),1);s.target=null;s.graspTime=0;
   signal(s,'take');
   if(s.phase==='choose'){
     s.held.push(p.id);phase(s,'ready')
   }else{
     s.grabbed=true;s.scooped=p.id;s.liftAt=s.clock;phase(s,'catch')
   }
 }
 function tick(s,t){
   // Sub-step the hand, and sample it exactly when the stone crosses palm
   // height. A late pointer move or a slow frame cannot grant a second chance.
   let left=t;
   while(left>1e-8){
     const dt=min(left,1/120,inFlight(s)?s.air.duration-s.air.elapsed:1);
     s.clock+=dt;s.time+=dt;left-=dt;
     if(s.drops.length){
       for(const d of s.drops){
         d.age+=dt;
         if(!d.hit&&d.age>=.178){d.hit=true;signal(s,'clink')}
       }
       s.drops=s.drops.filter(d=>d.age<.54)
     }
     if(s.phase==='kneel'&&s.time>.62)phase(s,'choose');
     if(s.phase==='windup'&&s.time>=.34){
       s.hand={...throwFrom};s.goal={...throwFrom};phase(s,'seek');signal(s,'throw')
     }
     move(s,dt);
     if(inFlight(s)){
       s.air.elapsed+=dt;
       if(s.air.elapsed+1e-8>=s.air.duration)resolve(s)
     }
   }
 }
 return {create,aim,pick,act,tick,predict,airborne,bounce,reach,speed,loss,throwFrom,inFlight,available,gap,smooth}
})();
