// One set of parts for parked boards, passers-by and both player views.
// The board's local +Z is the nose. +X points to the rider's left.
const SkateArt=(()=>{
 const {PI,sin,cos,sqrt,abs,min,max}=Math;
 const {frame:joint,origin}=BModel;
 const pair=[-1,1],half=PI/2,kick=.345,deckY=104;
 const honey=0xe7b264,grip=0x202b39,ink=0x122234,metal=0xa3b6bb,cream=0xfff1c9;
 const trim=[[0x137887,0x71ffcc,0xfda844],[0xae3438,0xffd05c,0xf9f2da],
   [0x393c93,0x6edff9,0xfc7856],[0x126451,0xffd484,0xff9458]];
 const limit=(x,a=0,b=1)=>max(a,min(b,x));
 const mix=(a,b,t)=>a+(b-a)*t;
 function ease(a,b,x){const u=limit((x-a)/(b-a));return u*u*(3-2*u)}
 const arch=(a,b,x)=>sin(PI*limit((x-a)/(b-a)));
 const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 const root=(x,y,z,a)=>origin(x*1000,y*1000,z*1000,PI-a);
 // Roll the deck on the bushings while the axles stay on the ground.
 // A wall display pivots about the middle of the grip. The lowest point
 // can move from a wheel to the tail, even at a shallow angle.
 function plank(base,lean,bank,seed,lod){
   const tilt=abs(lean),t=tilt-kick;
   const height=max(68*cos(tilt)+253*sin(tilt)+36,
     318*sin(tilt)+26*cos(t)+max(0,160*sin(t)),318*sin(tilt)+26*cos(tilt));
   const axle=joint(base,0,height,0,-lean);
   const surface=bank?joint(axle,0,0,0,0,bank):axle;
   const {put}=People.art,deck=put(surface),truck=put(axle);
   const [colour,flash,rubber]=trim[(seed|0)&3];
   if(lod>1){
     deck(0,-17,0,274,34,822,colour,0);
     for(const s of pair)truck(0,-68,s*253,271,72,72,cream,1);
     return surface
   }
   deck(0,-12.5,0,276,15,636,honey,0);
   deck(0,-2.5,0,278,5,636,grip,0);
   deck(0,-23,0,278,6,636,colour,0);
   // Tapered kicktails. Adjacent bands share the same inclined plane.
   for(const s of pair){
     const cap=put(joint(surface,0,0,s*318,-s*kick));
     if(lod)cap(0,-13,s*80,232,26,160,colour,0);
     else{
       for(const [z,d,w] of [[32,64,272],[87,46,245],[124,28,203],[149,22,130]]){
         cap(0,-12.5,z*s,w,15,d,honey,0);
         cap(0,-2.5,z*s,w+1,5,d,grip,0);
         cap(0,-23,z*s,w+1,6,d,colour,0)
       }
       cap(0,.85,s*112,141,1.7,14,s>0?flash:rubber,0);
       if(s>0)cap(0,.85,86,168,1.7,7,flash,0)
     }
     const z=s*253;
     truck(0,-43,z,94,33,70,ink,1);
     truck(0,-64,z,237,22,24,metal,1);
     for(const side of pair){
       const x=side*114;
       truck(x,-68,z,72,45,72,rubber,lod?1:3,half);
       if(lod)continue;
       truck(side*137,-68,z,47,5,47,cream,3,half);
       truck(side*141,-68,z,27,5,27,metal,3,half);
       truck(side*145,-68,z,14,5,14,ink,3,half);
       for(const end of pair)deck(side*43,.8,z+end*26,10,1.6,10,metal,0)
     }
     if(lod)continue;
     // Twin sweeps around a centre chevron, visible on either face.
     deck(s*42,.81,2,18,1.62,103,flash,0,0,0,-s*.95);
     deck(s*43,-27.1,-18,33,2.2,159,flash,0,0,0,-s*.53);
     deck(s*58,-27.1,132,26,2.2,144,rubber,0,0,0,s*.66);
     deck(s*58,-27.1,-166,26,2.2,144,cream,0,0,0,s*.66)
   }
   return surface
 }
 // Queue stamps until the ordinary contact pass has reset its instance
 // count. Reuse the existing material and buffer, also for distant peers.
 const stamps=[];
 let used=0;
 function stamp(x,y,z,a,lean){
   if(abs(camera.position.x-x)+abs(camera.position.z-z)>47||used>=80)return;
   const q=stamps[used]??={};used++;
   q.x=x;q.y=y;q.z=z;q.a=a;q.span=.41+.79*cos(lean)
 }
 function shadows(){
   if(!used)return;
   for(let i=0;i<used&&contact.count<contact.instanceMatrix.count;i++){
     const {x,y,z,a,span}=stamps[i],h=floorAt(x,y-.12,z,.09);
     if(!Number.isFinite(h)||abs(y-h)>.23)continue;
     const matrix=joint(root(x,groundPrint(x,z,h,.027),z,a),0,0,0,-half);
     contact.setMatrixAt(contact.count++,matrix.scale(v(.52,span,.66)))
   }
   contact.instanceMatrix.needsUpdate=true;used=0
 }
 function board(x,y,z,a,lean=0,seed=0){
   const distance=(camera.position.x-x)**2+(camera.position.z-z)**2+(camera.position.y-y)**2;
   const tilt=limit(lean,-half,half);
   plank(root(x,y,z,a),tilt,0,seed,distance<23**2?0:distance<52**2?1:2);
   stamp(x,y,z,a,tilt)
 }
 // Solve in the board's local metre frame. Feet have independent targets:
 // the leading shoe pivots over the front bolts, the trailing shoe clears
 // the board edge before it reaches the ground.
 function bend(a,b,pole,length){
   const line=v().subVectors(b,a),d=max(.0001,line.length());
   line.multiplyScalar(1/d);
   pole.addScaledVector(line,-pole.dot(line)).normalize();
   return v().lerpVectors(a,b,.5).addScaledVector(pole,sqrt(max(.0009,length*length-d*d*.25)))
 }
 function rider(o,hero=false){
   if(o.alarmed||o.alarm||o.down||o.streetDown||o.captured||o.panic>0||o.stool||o.seated||
      o.swim||o.fly||o.courtSit||o.playSlide||o.racket||o.volley||o.partner)return false;
   const state=o.skate,seed=state.seed|0,side=seed&1?-1:1;
   const a=Number.isFinite(state.a)?state.a:hero?o.a:PI-o.a;
   const speed=limit(abs(state.speed||0)/9),turn=limit(state.turn||0,-1,1),brake=limit(state.brake||0);
   const fall=limit(state.fall||0),p=limit(state.push||0);
   const loss=ease(.035,.38,fall)*(1-ease(.64,.965,fall));
   const slip=ease(.11,.48,fall)*(1-ease(.57,.9,fall));
   const spill=arch(.025,.38,fall),rise=arch(.59,.98,fall);
   const out=ease(0,.24,p)*(1-ease(.74,1,p)),strike=ease(.30,.69,p);
   const pedal=ease(.21,.30,p)*(1-ease(.69,.78,p));
   const brakeOut=ease(0,.58,brake),brakeDown=ease(.58,.95,brake);
   const reach=max(out,brakeOut),plant=max(pedal,brakeDown);
   const lift=max(arch(0,.30,p),arch(.69,1,p),sin(PI*brake));
   const power=arch(.13,.83,p),bank=turn*(.017+.025*speed)*(1-loss);
   const base=root(o.x,o.y,o.z,a),art=People.art,lod=People.detail(o,hero);
   const boardFrame=joint(base,side*207*slip,0,918*slip,0,0,side*.38*slip);
   plank(boardFrame,0,bank,seed,lod);
   const e=boardFrame.elements;stamp(e[12],o.y,e[14],a-side*.38*slip,0);
   const style=People.of(o,hero),time=sim,breath=sin(time*2.4+seed);
   const pitch=mix(.107+speed*.121+power*.165-.22*brake,-.52,loss)+rise*.41;
   const roll=turn*(.067+.185*speed)*(1-loss)-side*(.084*reach+.21*spill);
   const waist=side*(1.393-.38*reach)*(1-loss);
   const twist=(side*(1.02-.21*reach+.095*power)-.17*turn)*(1-loss);
   const x=mix(-.012*side-.048*turn,.079*side,reach)*(1-loss);
   const y=mix(.866-.034*speed-.026*abs(turn)-.076*reach-.021*power+.004*breath,.241,loss);
   const z=mix(.012+.042*power-.018*brake,-.233,loss);
   const belt=origin(x*1000,y*1000,z*1000,waist);
   const tilt=joint(origin(x*1000,y*1000,z*1000),0,0,0,pitch,roll);
   const chest=joint(tilt,0,0,0,0,0,twist);
   const pelvis=base.clone().multiply(belt),upper=base.clone().multiply(chest);
   const head=joint(base.clone().multiply(tilt),0,695,0,-pitch*.77+.07*spill+.012*breath,
      -roll*.56,side*.15-turn*.24);
   art.torso(style,upper,pelvis,lod,loss>.28,time);
   if(style.bag)art.backpack(style,upper,lod);
   art.head(style,head,time,{lod,offset:seed*.317,expression:loss>.3?'hurt':''});
   for(const q of pair){
     const front=q===-side,f=front?1:-1;
     const shoeYaw=side*(front?1.157-.644*reach:mix(1.58,.038,reach));
     const fx=front?-.044*side:mix(-.054*side,.335*side,reach);
     const fz=front?.166:mix(-.193,mix(.01,-.293,max(strike,brakeOut)),reach);
     const touch=front?0:plant;
     const pivot=mix(bank,0,touch)*(1-slip);
     const fy=.1215+deckY*.001*(1-touch)+fx*sin(pivot)+(front?0:.073*lift);
     const ankle=v(mix(fx,q*.178,slip),mix(fy,.1215,ease(.55,.91,slip))+.113*sin(PI*slip),
       mix(fz,front?.241:.124,slip));
     const angle=mix(shoeYaw,q*.21,slip);
     const boot=joint(base,ankle.x*1000,ankle.y*1000,ankle.z*1000,0,pivot);
     const sole=joint(boot,0,0,0,front?0:(p<.5?-.16:.20)*lift*(1-slip),0,angle);
     const hip=v(q*.134,-.116,0).applyMatrix4(belt);
     const pole=v(sin(angle),loss*1.74,cos(angle));
     const knee=bend(hip,ankle,pole,.31);
     art.leg(style,base,q,hip,knee,ankle,sole,lod,angle);
     const shoulder=v(q*.351,.358,0).applyMatrix4(chest);
     const spread=.61+.31*speed+.22*abs(turn)+q*.29*turn+.17*f*power+.33*spill;
     const swing=.15*side+.21*side*power;
     const wrist=shoulder.clone().addScaledVector(v(q*cos(twist)*sin(spread)+swing,
       -cos(spread),-q*sin(twist)*sin(spread)+.12*power).normalize(),.484);
     wrist.lerp(v(q*.402,.086,-.61),loss);
     const brace=shoulder.distanceTo(wrist);
     if(brace>.511)wrist.lerp(shoulder,1-.511/brace);
     const elbow=bend(shoulder,wrist,v(q*.32,-1,-.47),.259);
     art.arm(style,base,q,shoulder,elbow,wrist,lod,true,twist)
   }
   return true
 }
 return {board,rider,shadows}
})();
