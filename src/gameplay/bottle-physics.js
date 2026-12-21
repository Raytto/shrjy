// A planar rigid-body flip in a vertical plane of the street. Local units
// are metres and seconds. The two axial water columns share one conserved
// mass, even when the trailing end catches up with the leading end.
const FlipPhysics=(()=>{
 const {sin,cos,min,max,hypot,PI,abs,exp,round}=Math;
 const dt=1/240,tau=PI*2,gravity=9.81;
 const shape=(h,r,shell,drink,can=false,wide=false)=>{
   // The moulded foot is narrower than the widest part of the body.
   // Contact tests and the resting stability barrier use the same radius.
   const foot=can?.716:.715,neck=wide?.57:.43;
   const profile=can?
     [[0,foot],[.054,.91],[.093,1],[.89,1],[.95,.88],[.98,.9],[1,.9]]:
     [[0,foot],[.027,.927],[.064,1],[.61,1],[.712,.96],[.805,.72],[.884,neck],[1,neck]];
   const hull=[];
   for(const [y,w] of profile)for(const sx of [-1,1])hull.push([sx*w*r,h*y]);
   return {h,r,shell,drink,can,foot,neck,hull}
 };
 // Slightly larger than life to match the street characters' hands.
 const types={water:shape(.369,.047,.033,.55),lime:shape(.326,.067,.036,.50,false,true),
   cola:shape(.337,.056,.039,.50),can:shape(.225,.064,.021,.33,true)};
 // The same profile drives the mesh and the horizontal waterline. For a
 // bottle on its side, integrate partially filled circular cross-sections,
 // including the shoulder and neck. Cache by shape and amount, not by prop.
 function profile(can){
   return can?[[0,types.can.foot],[.029,.838],[.054,.91],[.093,1],[.891,1],[.948,.872],[.961,.905],[1,.904],[1,.817],[.977,.813]]:
     [[0,types.water.foot],[.027,.927],[.064,1],[.094,.995],[.106,.94],[.12,1],[.144,1],[.157,.945],[.172,1],[.194,1],[.208,.946],[.222,1],
      [.244,.991],[.26,.946],[.274,.974],[.4,.965],[.432,.998],[.672,.998],[.691,.946],[.706,.969],[.758,.879],[.811,.708],[.872,.4],
      [.885,.392],[.887,.533],[.9,.533],[.904,.386],[.921,.382],[.921,.449],[.982,.449],[1,.4]]
 }
 const levels=new Map();
 function sideLevel(kind,quarters){
   if(!quarters)return -1;
   const key=kind+quarters;
   if(levels.has(key))return levels.get(key);
   const {can}=types[kind],points=profile(can),radii=[];
   const top=can?.977:.92,fill=can?.957:.839;
   let capacity=0;
   for(let j=0,k=1;j<96;j++){
     const t=.048+(top-.048)*(j+.5)/96;
     while(points[k][0]<t)k++;
     const [y,r]=points[k-1],[Y,R]=points[k],u=max(0,min(1,(t-.805)/.079));
     const w=(r+(R-r)*(t-y)/(Y-y))*(kind==='lime'?1+.32558*u*u*(3-2*u):1);
     radii.push(w);
     if(t<fill)capacity+=PI*w*w
   }
   let l=-1,h=1;
   for(let i=0;i<17;i++){
     const d=(l+h)/2;
     let volume=0;
     for(const r of radii)if(d>-r)
       volume+=d>=r?PI*r*r:r*r*Math.acos(-d/r)+d*Math.sqrt(max(0,r*r-d*d));
     if(volume<capacity*quarters/4)l=d;else h=d
   }
   const level=(l+h)/2;
   levels.set(key,level);return level
 }
 function mass(kind,quarters,spread=0){
   const {h,r,shell,drink,can}=types[kind],f=max(0,min(4,quarters))/4;
   const total=shell+drink*f,dry=shell/total;
   const range=h*(can?.909:.791),L=range*f,fill=h*.048;
   // At rest the water fills only the bottom. In flight, some of it
   // migrates axially. The parallel-axis terms change spin and balance.
   const u=.32*spread,lo=L*(1-u),hi=L*u;
   const c1=fill+lo/2,c2=fill+range-hi/2,liq=c1*(1-u)+c2*u;
   const body=h*(can?.507:.466),com=body*dry+(1-dry)*liq;
   const water=(lo*lo/12+(c1-liq)**2)*(1-u)+(hi*hi/12+(c2-liq)**2)*u+r*r/4;
   const I=(h*h/12+r*r/2+(body-com)**2)*dry+(water+(liq-com)**2)*(1-dry);
   return {com,I,total}
 }
 function launch(kind,quarters,strength){
   const {h,can,shell,drink}=types[kind],base=mass(kind,quarters),wet=mass(kind,quarters,1);
   const p=max(0,min(1,strength)),load=(base.total-shell)/drink;
   const speed=1.17-.17*load;
   // A higher arc gives the wrist longer to turn the bottle. Ease the
   // vertical speed near full power and keep the throw inside the lane.
   const w=(1.65+13.34*p)*speed*(can?1.008:1)*(1+.39*(wet.I/base.I-1));
   const vx=.255+p*.264,vy=(1.12+5.86*p-1.58*p*p)*(.96+.09*(1-load));
   return {kind,quarters,p,base,com:base.com,I:base.I,x:-.231,y:.548+base.com,
     a:-.092,w,vx,vy,t:0,rest:0,spread:0,hit:null,settled:false,stood:false,
     contacts:0,peak:.548+base.com,impact:0,bank:0,height:h}
 }
 function lowest(b){
   const c=cos(b.a),s=sin(b.a);
   let rx=0,ry=Infinity;
   for(const [u,v] of types[b.kind].hull){
     const y=(v-b.com)*c-u*s;
     if(y<ry){ry=y;rx=u*c+(v-b.com)*s}
   }
   return {rx,ry}
 }
 // Once chatter at a rim has died away, integrate rotation around the
 // contacting edge. A low speed alone cannot support a leaning bottle.
 function roll(b){
   const r=b.roll,old=lowest(b),a=b.a,y=b.y;
   const left=abs(r.target-a),dir=Math.sign(r.target-a)||r.incoming||0;
   // Account for the parallel-axis term about the current contact. A
   // marginal cap strike rolls away. A balanced one rocks to vertical.
   const radius=max(.003,-dir*old.rx,r.cap?.012:0);
   const alpha=gravity*radius/(b.I+old.rx**2+old.ry**2);
   r.speed=(r.speed+alpha*dt)*exp(-dt*2.1);
   const turn=min(left,r.speed*dt);
   b.a=turn===left?r.target:a+dir*turn;
   const contact=lowest(b);
   b.y=-contact.ry;
   b.w=(b.a-a)/dt;b.vx=-(old.ry+contact.ry)*.5*b.w;
   b.x+=b.vx*dt;b.vy=(b.y-y)/dt;
   if(turn<left)return;
   // The other rim contacting the ground absorbs most of the energy.
   // Show a small return rock on a hard landing before declaring rest.
   if(!r.incoming&&r.speed>2.5&&dir){
     r.incoming=dir;
     r.speed=-min(1.41,r.speed*.105);
     return
   }
   b.w=b.vx=b.vy=0;b.inverted=!!r.inverted;b.stood=r.base||b.inverted;b.roll=null;b.settled=true
 }
 function step(b){
   if(b.settled)return;
   b.t+=dt;
   if(b.roll){roll(b);return}
   const g=types[b.kind];
   if(b.quarters>0&&b.quarters<4){
     const drift=b.hit?0:1,rate=b.hit?15:1.6+.15*abs(b.w);
     b.spread=drift+(b.spread-drift)*exp(-dt*rate);
     const m=mass(b.kind,b.quarters,b.spread);
     if(!b.hit)b.w*=b.I/m.I;
     b.com=m.com;b.I=m.I;
   }
   b.vy-=gravity*dt;b.y+=b.vy*dt;b.x+=b.vx*dt;b.a+=b.w*dt;
   b.peak=max(b.peak,b.y);
   const {rx,ry}=lowest(b);
   if(b.y+ry>0){b.rest=0;return}
   b.y=-ry;
   const first=!b.hit;
   const wet=b.quarters*.25,damping=4*wet*(1-wet);
   if(first)b.hit={t:b.t,x:b.x,a:b.a,w:b.w,vy:b.vy};
   const vn=b.vy-b.w*rx;
   if(vn<0){
     if(-vn>.59){b.impact=-vn;b.contacts++}
     const bounce=-vn<.45?0:(g.can?.262:.229)*(1-.36*damping);
     const j=-(1+bounce)*vn/(1+rx*rx/b.I);
     b.vy+=j;b.w-=rx*j/b.I;
     const slip=-(b.vx+b.w*ry)/(1+ry*ry/b.I);
     const grip=max(-j*.53,min(j*.53,slip));
     b.vx+=grip;b.w+=ry*grip/b.I;
     // The flexible base and the moving liquid absorb residual angular
     // impulse. Apply contact loss to both left and right landings.
     const axial=max(0,cos(b.a))**6;
     const k=exp(-min(7,-vn)*(.171+.027*damping+axial*(.214-.061*damping)));
     b.w*=k;b.vx*=k
   }
   if(abs(b.w)<.93&&abs(b.vy)<.18&&abs(b.vx)<.14)b.rest+=dt;
   else b.rest=0;
   if(b.rest<.089&&b.t-b.hit.t<2.22)return;
   const vertical=round(b.a/tau)*tau,angle=b.a-vertical;
   const side=Math.sign(angle||b.w||1),rim=g.r*g.foot;
   const barrier=gravity*max(0,hypot(rim,b.com)-b.y);
   const ke=.5*(b.I+rx*rx+ry*ry)*max(0,b.w*side)**2;
   const base=b.hit.a>PI&&abs(angle)<Math.atan2(rim,b.com)&&ke<barrier;
   const error=PI-abs(angle),neck=g.r*g.neck,head=g.h-b.com;
   const topBarrier=gravity*max(0,hypot(neck,head)-b.y);
   const tipEnergy=.5*(b.I+rx*rx+ry*ry)*max(0,-side*b.w)**2;
   // A cap balance needs a crown-first impact AND a centre of mass that
   // has settled inside its actual small support disc. Cans have no cap.
   const inverted=!g.can&&cos(b.hit.a)<-.974&&error<min(.099,Math.atan2(neck,head))&&tipEnergy<topBarrier;
   const target=vertical+(base?0:inverted?side*PI:side*PI/2);
   b.capTouch=error<.1;
   b.roll={target,base,inverted,cap:b.capTouch,speed:max(0,Math.sign(target-b.a)*b.w)};
   roll(b)
 }
 function advance(b,seconds){
   b.bank+=max(0,seconds);
   while(b.bank+1e-10>=dt&&!b.settled){
     b.bank-=dt;step(b)
   }
   return b
 }
 // A longer sweep across the middle makes small adjustments possible
 // with a thumb. The derivative stays positive throughout the charge.
 const strength=seconds=>{
   const x=min(1,max(0,seconds/1.32));
   return x+.084*sin(tau*x)
 };
 return {types,dt,strength,launch,mass,advance,lowest,profile,sideLevel}
})();
