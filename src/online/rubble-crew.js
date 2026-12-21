// Construction crews are visual actors, not permanent pedestrians or replicated
// rigid bodies. Their schedule is the same authoritative repair clock as the site.
const Crew=(()=>{
 const shown=[],painted=new Set();
 let lastHint=-1e5;
 function reset(){shown.length=0;painted.clear();lastHint=-1e5}
 function position(j){
   let a=HeapAngle(j),x=j.x,z=j.z;
   const b=j.b||j.lot?.frame;
   if(b){
     // Stand on the nearest street-facing side even if a hit originated
     // in an internal office. Avoid moving to the centre of a large tower.
     const c=b.co??1,s=b.si||0;
     let u=(x-b.x)*c-(z-b.z)*s,v=(z-b.z)*c+(x-b.x)*s;
     const side=b.w*.5-abs(u)<b.d*.5-abs(v);
     if(side)u=(u<0?-1:1)*(b.w*.5+1.89);else v=(v<0?-1:1)*(b.d*.5+1.89);
     x=b.x+u*c+v*s;z=b.z+v*c-u*s;
     a=atan2(x-b.x,z-b.z)
   }else{x+=sin(a)*1.91;z+=cos(a)*1.91}
   j.pos={x,z,a:a+PI,walk:0,y:0,signal:0,left:-1};
 }
 function HeapAngle(j){
   return ((round(j.x*31)+round(j.z*43)+3611)&255)*TAU/256
 }
 function run(j){
   if(!j.pos)position(j);
   j.pos.signal=clock;j.pos.fled=false;
 }
 function tick(j,dt){
   if(!j.pos||!j.s)return;
   const w=j.pos,left=j.end-clock,atWork=left<=j.life*.34;
   const p=vehicle||player||camera.position;
   const close=(w.x-p.x)**2+(w.z-p.z)**2<13*13;
   w.left=left;
   if(!atWork&&clock>=j.resume||!close&&(w.x-camera.position.x)**2+(w.z-camera.position.z)**2>138*138){
     w.on=false;return
   }
   const pause=j.resume>clock;
   const age=pause?clock-w.signal:j.life*.34-left;
   w.on=pause?w.signal>0&&age<2.8:age>=0;
   if(!w.on)return;
   w.fled=pause;
   w.walk=pause?clamp(age*.48):1-clamp(age*.37);
   const a=w.a+1.12,steps=w.walk*(pause?6.28:4.53);
   w.cx=w.x-sin(a)*steps;w.cz=w.z-cos(a)*steps;
   // Use the affected layer, even at a stacked interchange. Look for
   // the intact shoulder when the middle of a viaduct has been removed.
   const work=j.cuts?.values().next().value;
   if(work?.open&&!pause&&w.walk<.01&&!w.shoulder){
     for(let i=0;i<42;i++){
       const d=1.71+i*.24,b=a+2.4*i,x=work.x+sin(b)*d,z=work.z+cos(b)*d;
       if(CDRoads.support(x,z,work.h,1.25)!=null){
         w.x=w.cx=x;w.z=w.cz=z;w.shoulder=true;break
       }
     }
   }
   let y=groundAt(w.cx,w.cz,work?.h<0?work.h:1.78);
   const deck=bridgeTop(w.cx,w.cz,work?work.h+1.19:10);
   if(deck>0)y=max(y,deck);
   w.cy=Heap.surface(w.cx,w.cz,y,y)+.025;
   if(!pause&&close&&clock-lastHint>9&&w.walk<.1){
      lastHint=clock;floatLabel({x:w.cx,y:w.cy+2.12,z:w.cz},'街区抢修 · '+Math.ceil(left)+' 秒','#ffd889',1.94,true)
   }
 }
 function centers(j,fn){
   const p=j.pos;if(!p||!p.on)return;
   fn(p.cx,p.cy,p.cz,p.a,p);
   if(j.life>=180){
     const a=p.a+1.46,x=p.cx+sin(a)*2.35,z=p.cz+cos(a)*2.35;
     const g=groundAt(x,z,p.cy+.92);
     fn(x,Heap.surface(x,z,p.cy,g)+.025,z,p.a-.64,p)
   }
 }
 function shoot(origin,dir,limit,blastRadius=0){
   if(!network||!origin||!dir||!Number.isFinite(limit)&&limit!==Infinity)return false;
   let best=null,distance=limit;
   const blast=clamp(blastRadius,0,24);
   for(const j of shown){
     if(jobs.get(j.k)!==j||j.resume>clock||j.pos?.fled||j.pos?.sent>clock)continue;
     centers(j,(x,y,z)=>{
       const dx=x-origin.x,dy=y+.91-origin.y,dz=z-origin.z;
       const t=dx*dir.x+dy*dir.y+dz*dir.z;
       if(t<0||t>distance+blast+.16)return;
       const d=min(distance,t);
       const r=.43+(blast>0&&abs(t-limit)<blast?blast:0);
       if((dx-d*dir.x)**2+(max(0,abs(dy-d*dir.y)-.51))**2+(dz-d*dir.z)**2<r*r){
         distance=d;best=j
       }
     })
   }
   if(!best)return false;
   if(!Online.send({t:'rubble.scare',k:best.k,s:best.s}))return false;
   best.pos.sent=clock+.45;
   return true
 }
 function worker(x,y,z,a,w){
   const eye=camera.position,dist=(x-eye.x)**2+(z-eye.z)**2;
   if(dist>115*115)return;
   const walking=w.walk>.018,ang=walking?a+(w.fled?PI+1.12:1.12):a;
   const C=cos(ang),S=sin(ang),cycle=clock*(w.fled?14:8)+x*.07;
   const stride=walking?sin(cycle)*(w.fled?.82:.53):0;
   const bob=walking?abs(sin(cycle))*.055:.014*sin(clock*12.52);
   const lemon=0xe8eea5,navy=0x1f3046,ink=0x222d34;
   const box=(u,h,v,b,c,d,col,tilt=0,roll=0,B=dyn)=>B.add(
     trs(m1,x+u*C+v*S,y+h,z+v*C-u*S,b,c,d,ang,tilt,roll),col,0);
   const art=People.art,lod=dist<16*16?0:dist<41*41?1:2;
   const staff=w.staff??=new Map();
   const key=abs(w.a-a)>.32?1:0;
   if(!staff.has(key)){
     const spec=WardrobeB.generate('repair:'+w.x+'/'+w.z+'/'+key,7);
     staff.set(key,BModel.style({...spec,hat:0,hair:2,glasses:3},{coat:0xff7820,glove:true}))
   }
   const style=staff.get(key),root=BModel.origin(x*1000,y*1000,z*1000,ang);
   const hip=BModel.frame(root,0,819+bob*1000);
   const chest=BModel.frame(hip,0,0,0,walking?.136:.196,stride*.044);
   const head=BModel.frame(chest,0,695,0,walking?-.115:.137,0,w.fled?.26:0);
   art.torso(style,chest,hip,lod);art.head(style,head,clock,{lod,covered:true,cap:0,expression:w.fled?'panic':''});
   const hardhat=art.put(head),vest=art.put(chest);
   hardhat(0,223,1,544,162,509,0xffb925,2);
   hardhat(0,156,66,551,48,608,0xffca35);
   if(lod<2){
     hardhat(0,309,0,79,28,321,0xffda68);
     vest(0,108,196,561,53,33,lemon);
     vest(-249,-71,112,111,152,177,0x91643e)
   }
   const thump=sin(clock*38)*.018;
   for(const q of [-1,1]){
     const u=q*.134,v=.34*stride*q+(walking?0:.097*q);
     const h=.121+max(0,-q*stride)*.21,k=.43+bob*.5+.071*max(0,-q*stride);
     const ankle=V(u*1.16,h,v);
     art.leg(style,root,q,V(u,.703+bob,0),V(u*1.1,k,.071+.63*v),ankle,BModel.frame(root,u*1160,h*1000,v*1000),lod);
     if(lod<2)vest(153*q,274,199,54,397,29,lemon);
     const z=walking?-.213*q*stride:.156;
     const hand=walking?V(.345*q,.762+bob,z+.132):V(q*.172,.94+bob+thump,.398);
     art.arm(style,root,q,V(q*.343,1.174+bob,.062),V(q*.363,1.002+bob,z),hand,lod)
   }
   if(walking)return;
   box(0,.943+bob+thump,.399,.576,.056,.074,ink);
   box(0,.695+thump,.419,.191,.45,.186,0xffad30);
   box(0,.456+thump,.414,.148,.116,.143,navy);
   box(0,.22+thump,.415,.056,.428,.056,0x626767);
   if(dist<35*35&&sin(clock*20)>.53)box(.043,.037,.449,.069,.049,.058,0xffd784)
 }
 function signs(j){
   const p=j.pos;
   if(!p||!j.s||p.left<0||p.left>j.life*.34&&j.resume<=clock)return;
   const d=(camera.position.x-p.x)**2+(camera.position.z-p.z)**2;
   if(d>84*84)return;
   const cell=cellID(round(p.x/4),round(p.z/4));
   if(painted.has(cell))return;
   painted.add(cell);
   const c=cos(p.a),s=sin(p.a),orange=0xf67b2b,white=0xfff3d9,ink=0x35393c;
   const box=(x,y,z,w,h,l,color,rz=0)=>dyn.add(trs(m1,x,y,z,w,h,l,p.a,0,rz),color,0);
   for(let side of [-1,1]){
     const x=p.x+c*side*1.28-s*.74,z=p.z-s*side*1.28-c*.74;
     const a=groundAt(x,z,3),y=Heap.surface(x,z,a,a)+.02;
     box(x,y+.046,z,.38,.081,.38,ink);
     for(let n=0;n<5;n++){
       const size=.284-.042*n;
       box(x,y+.137+n*.094,z,size,.102,size,n===2||n===4?white:orange)
     }
     if(side===1||d>44*44)continue;
     const u=x+c*.52,v=z-s*.52;
     box(u,y+.16,v,.489,.289,.32,0xe59a22);
     box(u,y+.307,v,.51,.071,.338,ink);
     box(u,y+.364,v,.215,.061,.042,ink)
   }
 }
 function draw(){
   painted.clear();shown.length=0;
   for(const j of jobs.values()){
     if(!j.pos)continue;
     const p=j.pos;
     p.d=(camera.position.x-p.x)**2+(camera.position.z-p.z)**2;
     if(p.d>115*115)continue;
     if(p.on)shown.push(j);
     else if(j.resume>clock)signs(j)
   }
   // Several dozen nearby pavement cells can need work at once. Keep
   // the closest crews, and test shots only against the workers we drew.
   const cap=12+3*budget.tier;
   if(shown.length>cap){
     shown.sort((a,b)=>a.pos.d-b.pos.d);
     shown.length=cap
   }
   for(const j of shown){signs(j);centers(j,worker)}
 }
 return {tick,draw,shoot,position,run,reset,count:()=>shown.length}
})();
