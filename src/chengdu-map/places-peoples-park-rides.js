 // A single nine-car, two-abreast electric family train. The helixes share
 // their own columns but never the swept envelope of the lower-level cars.
 const coaster=(()=>{
   const X=-173,Z=19,A=9.22,R=7.55,start=2*A,arc=3*PI*R;
   const halfLap=start+arc,length=2*halfLap,ton=26,wait=8,period=ton+wait;
   const coral=0xc3442b,trim=0xf4c85b,paint=0x44ac9d,deck=.55,top=7.81;
   let lot,frame;
   function rail(d){
     d=(d%length+length)%length;
     const sign=d<halfLap?1:-1;
     if(sign<0)d-=halfLap;
     if(d<start)return {x:X+sign*(d-A),z:Z-sign*R,y:sign>0?deck:top,face:sign*half,pitch:0,bank:0};
     const t=(d-start)/arc,b=3*PI*t-sign*half,x=A*sign+R*cos(b),z=R*sin(b);
     const h=t-sin(t*twice)/twice,rate=(top-deck)*(1-cos(t*twice))/arc;
     return {x:X+x,z:Z+z,y:deck+(top-deck)*(sign>0?h:1-h),face:-b,
       pitch:-atan2(sign*rate,1),bank:.133*min(1,sin(PI*t)*4)}
   }
   function lateral(q,a,y=0){
     const s=cos(q.bank)*a;
     return [q.x+s*cos(q.face),q.y+a*sin(q.bank)+y,q.z-s*sin(q.face)]
   }
   function track(){
     let prev=rail(0);
     for(let i=1;i<=176;i++){
       const p=rail(length*i/176);
       for(const side of [-.572,.572]){
         rod(lateral(prev,side),lateral(p,side),.077,coral,0,5);
         fine(()=>rod(lateral(prev,side,.064),lateral(p,side,.064),.032,0xb7bdaf,bronze))
       }
       rod(lateral(prev,0,-.21),lateral(p,0,-.21),.132,0xa64229);
       rod(lateral(p,-.686,-.081),lateral(p,.686,-.081),.08,coral);
       if(i%2===0){
         const a=rail(length*(i-2)/176),u=atan2(p.z-a.z,p.x-a.x);
         hit(prev.x,prev.z,hypot(p.z-a.z,p.x-a.x)+.07,1.36,prev.y-.34,prev.y+.113,u)
       }
       prev=p
     }
     for(const sign of [-1,1]){
       const from=sign===1?0:halfLap;
       for(let j=0;j<16;j++){
         const angle=j*PI/8,off=angle+(j<=8?PI*2:0);
         // At the tangency the return track passes beneath the outside
         // of the helix. Cantilever from inside so no post cuts a seat.
         const p=rail(from+start+R*off),side=j===9||j===15?-1:1;
         const a=lateral(p,side*1.42,-.34),b=lateral(p,-side*.79,-.31);
         const [x,y,z]=a;
         block(x,z,.252,.252,.04,y,0x9d4129);
         box(x,z,.59,.59,0,.18,0xb9aa91);
         rod(a,b,.126,coral);
         if(y>1.76)rod([x,y-1.42,z],lateral(p,.19,-.32),.088,0xc45534);
         if(j<=8){
           const lo=rail(from+start+angle*R);
           rod(lateral(lo,1.42,-.32),lateral(lo,-.8,-.32),.122,coral)
         }
       }
       for(let j=-3;j<=3;j++){
         const x=X+j*1.57,z=Z-sign*R,h=(sign>0?deck:top)-.18;
         block(x,z,.25,.25,.03,h,0xb3472e);
         if(sign<0&&j<3)rod([x,.41,z],[x+1.57,h-.49,z],.068,coral);
         if(sign<0&&abs(j)===3)rod([x,5.51,z],[X+2.93*j,h-.16,z],.096,coral)
       }
     }
   }
   function build(){
     section(()=>{
       // Entry path, loading apron and a pair of solid ticket kiosks.
       walk(X,Z,37.91,19.74,0xbeb191);
       for(const sign of [-1,1]){
         const x=X+sign*11.32;
         block(x,6.24,3.69,2.82,0,3.13,0xe5b860);
         box(x,4.8,2.89,.1,1.08,2.47,0x255467,pane);
         box(x,4.54,3.19,.69,1,1.13,coral);
         box(x,6.24,4.01,3.27,3.13,3.47,0x2e8d85);
         ring(X+sign*A,Z,.069,0,R-.84,paint,paver,32);
         ring(X+sign*A,Z,.071,R-1.8,R-1.6,0xfce4ac,paver,32)
       }
       block(X,8.91,18.38,3.31,.021,.29,0x72bcb0);
       block(X,7.04,18.4,.43,.012,.144,0xcdaa72);
       box(X,10.29,18.2,.16,.29,.306,trim);
       for(const x of [-8.91,-4.78,4.78,8.91])for(const z of [7.62,13.02]){
         block(X+x,z,.24,.24,.1,4.14,0x439b91);
         fine(()=>{
           for(let j=0;j<7;j++)box(X+x,z,.25,.25,.45+j*.51,.53+j*.51,0xf4cd71)
         })
       }
       block(X,10.17,19.37,6.8,4.04,4.33,trim);
       box(X,10.17,19.56,6.94,4.33,4.5,coral);
       box(X,6.67,6.26,.222,3.18,4.67,0x197f72);
       sign('小龙滑车',X,3.89,6.53,4.91,1.27,0xffe6a1,PI);
       fine(()=>{
         for(let j=-8;j<=8;j++)box(X+j,6.72,.76,.19,4.13,4.29,0xfff1ae,whiteLight)
       });
       // Electrical / brake house under the elevated straight. Its walls,
       // supports and both kiosks all belong to the same repairable track.
       const back=Z+R;
       block(X,back,5.32,3.09,0,6.24,0xe6c77d);
       box(X,back,5.53,3.31,6.24,6.54,paint);
       for(const side of [-1,1]){
         const wall=back+side*1.56;
         box(X,wall,5.2,.08,.04,.61,paint);
         box(X-1.25,wall,2.22,.125,.04,2.69,0x396264);
         box(X,wall,4.41,.125,3.57,5.04,0x31586a,pane);
         fine(()=>{
           for(let j=0;j<10;j++)box(X-1.25,wall,2.23,.143,.32+j*.23,.37+j*.23,0x618989);
           for(let j=-2;j<=2;j++)box(X+j*1.07,wall,.078,.153,3.5,5.11,cream)
         })
       }
       track();
       // Railings follow the boundary. Two clear station aisles remain.
       for(const [x,z,w,a] of [[X,29.18,38,0],[X-18.89,19.52,19.4,half],[X+18.89,19.52,19.4,half]]){
         const p=basis(x,z,a);
         hit(x,z,w,.127,0,1.16,a);
         for(let y of [.25,1.11])box(x,z,w,.081,y,y+.078,coral,0,a);
         for(let i=0,n=ceil(w/2.4);i<=n;i++)box(...p((i/n-.5)*w,0),.095,.095,.05,1.2,coral);
         fine(()=>{for(let i=-w*.5;i<w*.5;i+=.355)box(...p(i,0),.035,.035,.26,1.16,0xd7aa64)})
       }
     });
     lot=site.plots.at(-1).lots[0]
   }
   function map(g){
     if(!lot||lot.down)return;
     g.beginPath();
     for(let j=0;j<=152;j++){
       const v=rail(length*j/152);
       g[j?'lineTo':'moveTo'](v.x,v.z)
     }
     g.strokeStyle='#ffae68';g.lineWidth=1.08;g.stroke()
   }
   // A shared network clock, independent of local frame rate and LOD.
   // Integrate a trapezoidal velocity curve so both ends stop on the mark.
   function progress(time){
     const t=max(0,min(ton,time-wait)),a=2.8;
     return (t<a?t*t/(2*a):t>ton-a?ton-a-(ton-t)**2/(2*a):t-a*.5)/(ton-a)
   }
   function elapsed(q){
     return Online.active?Online.serverNow*.001:q?.p?.parkTrain?q.age+wait-1.41:0
   }
   const car=(i,seconds)=>rail((4-i)*1.72+A+progress(seconds%period)*length);
   function seat(i,t){
     const p=car(i>>1,t),[x,y,z]=lateral(p,i%2?.412:-.412,.28);
     return {x:site.x+x,y,z:site.z+z,a:p.face,pitch:p.pitch,bank:p.bank}
   }
   function operational(){return lot&&!lot.down&&!lot.falling}
   function near(extend=0){
     if(!operational()||Online.arena||abs(player.x+1848)>8.86+extend||
       abs(player.z+12806.4)>2.5+extend||abs(player.y)>.89)return null;
     const x=min(-1840.77,max(-1855.23,player.x)),z=-12805.42;
     return {parkTrain:true,kind:'bench',x,y:1,z,o:{x,y:.3,z,h:.5},a:0,
       title:window.parkLanguage.en?'Dragon train':'小龙滑车',seatOffset:0,seatY:.29,verb:window.parkLanguage.en?'Ride':'坐过山车'}
   }
   function use(p){
     if(!near(.4)||gate||player.stool||vehicle||race||shootout||playing(guard)||Online.me?.activity)return;
     sitDown(p);
     const q=player.stool;
     q.next=Infinity;q.orbit={a:PI-.52,pitch:.417};q.heading=PI;
     advance(q);viewCamera(.033)
   }
   function advance(q){
     if(!operational()||Online.arena||Online.me?.activity||race||shootout||playing(guard))return false;
     const t=elapsed(q),phase=t%period,cycle=Math.floor(t/period),en=window.parkLanguage.en;
     if(q.trip!=null&&q.trip!==cycle){sfx('chime',.41);return false}
     // More visitors than seats can pick the same free row before a peer
     // report arrives. The smaller room slot keeps it. Never change cars
     // in motion or occupy a second player's seat for the entire trip.
     if(Online.active&&q.trip!=null&&t>=(q.recheck||0)){
       q.recheck=t+.18;
       for(const v of Online.peers.values())if(v.slot<Online.me.slot&&v.hp&&!v.ride&&!v.activity&&v.pose===8304+q.parkSeat){
         if(phase>=wait-.36)return false;
         const yaw=PI-q.heading;
         player.a+=yaw;q.yaw+=yaw;q.heading=PI;
         if(q.views)for(const view of q.views)view.a+=yaw;
         q.parkSeat=q.trip=null;q.face=q.trainBank=q.trainPitch=0;
         q.x=player.x=q.p.o.x;q.z=player.z=q.p.o.z+.088;q.base=player.y=q.p.seatY;
         break
       }
     }
     if(q.trip==null&&phase<wait-.36){
       let i=Online.active?(Online.me.slot%18):0;
       if(Online.active){
         const seats=new Set();
         for(const v of Online.peers.values())if(v.hp&&!v.ride&&!v.activity)seats.add(v.pose-8304);
         for(let n=0;n<18&&seats.has(i);n++)i=(i+1)%18;
         if(seats.has(i)){q.line=en?'Train full · Waiting':'本班已满 · 候车';return true}
       }
       q.parkSeat=i;q.trip=cycle;sfx('click')
     }
     if(q.trip==null){
       q.line=en?'Arriving in '+ceil(period-phase)+'s':'候车 · '+ceil(period-phase)+' 秒到站';return true
     }
     const p=seat(q.parkSeat,t);
     // Follow the tangent while preserving both first and third-person
     // offsets. A full circuit must never introduce a head-angle snap.
     const yaw=PI-p.a,delta=atan2(sin(yaw-q.heading),cos(yaw-q.heading));
     player.a+=delta;q.yaw+=delta;q.heading=yaw;
     if(q.views)for(const view of q.views)view.a+=delta;
     q.x=player.x=p.x;q.z=player.z=p.z;q.base=player.y=p.y;
     q.face=p.a;q.trainPitch=p.pitch;q.trainBank=p.bank;
     q.progress=progress(phase);
     q.line=phase<wait?'压杆已扣 · '+ceil(wait-phase)+' 秒发车':
      (1+(q.parkSeat>>1))+' 号车厢 · '+ceil(period-phase)+' 秒回站';
     if(en)q.line=phase<wait?'Departing in '+ceil(wait-phase)+'s':'Car '+(1+(q.parkSeat>>1))+' · '+ceil(period-phase)+'s left';
     return true
   }
   function peer(p){
     if(!operational()||!Online.active||p.pose<8304||p.pose>=8322)return null;
     const s=seat(p.pose-8304,elapsed());
     return hypot(s.x-p.x,s.y-p.y,s.z-p.z)<8.4?s:null
   }
   function eye(q,first){
     const a=player.a,p=player.p+.044;
     if(first){
       camera.position.set(q.x+.11*sin(a),q.base+1.417,q.z-.11*cos(a));
       camera.rotation.set(p-q.trainPitch-.051,-a,-q.trainBank*.52,'YXZ')
     }else{
       // The camera follows a point on the same track. A straight boom
       // would cut through a column and the next coach on the helix.
       const s=(4-(q.parkSeat>>1))*1.72+A+q.progress*length;
       const tail=rail(s-4.12),front=rail(s+1.56),d=a-q.yaw;
       const dx=tail.x+site.x-q.x,dz=tail.z+site.z-q.z;
       const at=V(site.x+front.x,front.y+1.19,site.z+front.z);
       const eye=V(q.x+dx*cos(d)-dz*sin(d),tail.y+max(1.56,min(3.04,2.694-2.1*p)),q.z+dz*cos(d)+dx*sin(d));
       if(abs(d)>.09){
         at.set(q.x,q.base+1.03,q.z);
         const v=eye.clone().sub(at),dist=v.length(),hit=scanRay(at,v.normalize(),dist+.15,false,true).d;
         if(hit<dist+.14)eye.copy(at).addScaledVector(v,max(.48,hit-.14))
       }
       camera.position.copy(eye);camera.lookAt(at)
     }
     camera.fov=first?71:65;camera.updateProjectionMatrix();camera.updateMatrixWorld();viewChanged=false
   }
   function draw(part){
     if(!operational()||abs(camera.position.x+1848)>224||abs(camera.position.z+12795)>224)return;
     frame??=new T.Matrix4();
     const t=elapsed(player?.stool);
     const fine=hypot(camera.position.x+1848,camera.position.z+12795)<88;
     for(let i=0;i<9;i++){
       const q=car(i,t),color=i?paint:0xe04446;
       trs(frame,site.x+q.x,q.y,site.z+q.z,1,1,1,q.face,q.pitch,q.bank);
       const add=(x,y,z,w,h,d,c,b=0,r=0)=>part(frame,x,y,z,w,h,d,c,0,0,b,r);
       add(0,.256,0,1.66,.263,1.39,color);
       add(0,.53,-.18,1.58,.34,.63,0x704638);
       add(0,.706,-.19,1.59,.11,.67,0xf9c56d);
       add(0,1.01,-.584,1.59,.82,.173,0x943932,-.11);
       add(0,1.105,.374,1.61,.093,.113,iron);
       for(const s of [-1,1]){
         const a=s*.816;
         add(a,.555,0,.113,.44,1.33,color);
         add(a,.83,-.16,.138,.096,1.11,trim);
         if(fine){
           add(a,.937,.361,.072,.31,.072,iron);
           add(a*1.077,.52,0,.034,.184,.492,cream,.3);
           add(s*.571,.118,0,.19,.19,1.1,iron);
           add(s*.404,1.086,.36,.599,.159,.162,0x352c29)
         }
       }
       if(i===0){
         // Original spiral-horned river dragon on the leading carriage.
         add(0,.564,.987,1.19,.65,.732,0xea5a44,-.21);
         add(0,.917,1.176,1.252,.714,.91,0xef654e,.13);
         add(0,.702,1.716,1.37,.405,.61,0xf18d63);
         add(0,.496,1.781,1.128,.106,.399,0xf9c769);
         for(const s of [-1,1]){
           add(s*.51,1.245,1,.172,.611,.21,trim,-.56,-s*.57);
           add(s*.361,1.196,1.572,.306,.301,.219,cream);
           add(s*.354,1.235,1.69,.151,.145,.056,iron);
           add(s*.406,.926,1.89,.155,.079,.17,0xb04a30);
           add(s*.661,.973,1.016,.352,.31,.45,paint,.51,s*.223)
         }
       }else if(i===8){
         for(let j=0;j<4;j++)add(0,.88+.15*j,-.87-.235*j,.91-.161*j,.41-.052*j,.35,paint,.52)
       }
     }
   }
   return {build,map,draw,near,use,advance,peer,seat,eye}
 })();
