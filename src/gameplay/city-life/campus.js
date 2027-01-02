// Local campus routines, away from the public traffic graph. A sample
// depends on the game clock and a stable address, never on frame rate or
// the shared RNG. Keep decorative people out of the passenger/seat pools.
const CampusLife=(()=>{
 const origin=[-14130.8629,-22637.3328,.63162426511],old=[2433.3701,-14706.98238,-.33134222127];
 const actors=new Map(),cycles=new Map(),autos=new Map(),outfits=[
   0x4e92b4,0xe19e35,0x9d3134,0xeee6d0,0x355271,0x84a86d,0x776286,0xd67b46,0x365e51,0x273349
 ];
 const prop=M(),arm=M(),elbow=M(),knee=M(),hand=V(),collar=V();
 let ox,oz,rot,c,s,eyeX,eyeZ,eyeY,reach,time,hour,scene,said=-1,observed=-1,number=0,avoiding=0;
 function use([x,z,a]){
   ox=x;oz=z;rot=a;c=cos(a);s=sin(a);
   const dx=camera.position.x-x,dz=camera.position.z-z;
   eyeX=dx*c+dz*s;eyeZ=dz*c-dx*s;eyeY=camera.position.y
 }
 const nearby=(x,z,r=reach)=>abs(eyeX-x)<=r&&abs(eyeZ-z)<=r;
 const xz=(x,z)=>[ox+c*x-s*z,oz+s*x+c*z];
 const tau=(a,d)=>a-d*floor(a/d);
 function actor(id){
   let n=actors.get(id);
   if(!n){
     n={type:'citizen',id:871000+id,styleId:871000+id,palette:outfits[(id*3+5)%outfits.length],
       pants:id%3===1?0x343434:0x304363,skin:id%3?0xedba89:0xcf9766,variant:1+id%5,speed:0,ground:true};
     actors.set(id,n)
   }
   return n
 }
 function say(n,cn,en){
   if(n&&!director&&!playing(guard)&&sim>said&&sim>nextLine&&(!voice||sim>voice.end)&&abs(n.y-player.y)<3.2&&
      blip(n,player)<12&&alive()&&visibleFrom(player,n)&&speak(n,[cn,en],'campus',1))said=sim+13
 }
 function frame(n){
   return trs(prop,n.x,n.y,n.z,1,1,1,n.a)
 }
 function posed(side,yaw,angle,bend,spread=0){
   return (f,m,art,style,lod)=>{
     if(f!==side&&side!==0)return false;
     arm.multiplyMatrices(m,trs(knee,f*.354,.358,0,1,1,1,yaw*f,angle,spread*f));
     elbow.multiplyMatrices(arm,trs(knee,0,-.263,0,1,1,1,0,bend));
     art.upper(style,arm,lod);art.lower(style,elbow,lod);art.palm(style,BModel.frame(elbow,0,-250,0),f,lod);
     return true
   }
 }
 const cameraArms=posed(0,-.41,-1.45,-1.21,-.24),cast=posed(0,-.32,-.75,-.77,-.29);
 const reading=posed(0,-.18,-.64,-1.06,-.09),phone=posed(-1,-.24,-.88,-1.44,-.27);
 function person(id,x,z,a,speed=0,y=.107,extra,aboard=false){
   if(!aboard&&(!nearby(x,z)||dyn.mesh.count>dyn.cap-372))return;
   const n=actor(id);
   Object.assign(n,{x:ox+c*x-s*z,z:oz+s*x+c*z,a:a-rot,y,speed,step:time*(speed>2?10.47:5.65)+id*.36,
      playArms:null,courtSit:false,playPitch:0,stool:null,wave:0},extra);
   if(!aboard&&!director&&abs(n.y-player.y)<1.9&&blip(n,player)<.81)return;
   personMesh(n);number++;
   return n
 }
 function bike(id,x,z,a,speed,paint=0x4dbedc,y=.116){
   if(!nearby(x,z,speed?reach:min(reach,76))||dyn.mesh.count>dyn.cap-645)return;
   let o=cycles.get(id);
   if(!o){
     o={style:15,grounded:true,color:paint,driver:speed?actor(400+id):null};
     cycles.set(id,o)
   }
   o.x=ox+c*x-s*z;o.z=oz+s*x+c*z;o.y=y;o.sp=speed;o.a=a+rot;o.trip=time*speed+id;
   if(o.driver)Object.assign(o.driver,{x:o.x,y:y+.02,z:o.z,a:PI-o.a});
   drawCycle(o);number++
 }
 function auto(id,x,z,a,col){
   if(!nearby(x,z,reach)||dyn.mesh.count>dyn.cap-875)return;
   let car=autos.get(id);
   if(!car){
     const [X,Z]=xz(x,z);car=buildCar(X,Z,a+rot,col,id%3?0:2,false,false);
     car.y=.12;autos.set(id,car)
   }
   carMesh(car)
 }
 function portrait(id,x,z,a,comment){
   if(!nearby(x,z))return;
   const dx=sin(a),dz=cos(a);
   const n=person(id,x,z,a,0,.122,{playArms:cameraArms,hair:0xb9b6ae,palette:0x315267});
   if(n){
     const m=frame(n);
     model(m,0,1.434,.345,.38,.196,.141,0x202932);
     model(m,.046,1.416,.442,.161,.152,.133,0x596378);
     model(m,.046,1.418,.518,.122,.113,.026,0x193f56,5);
     model(m,-.109,1.552,.368,.117,.056,.067,sin(time*2.47)>.955?0xfffddd:0xb1b6c6,7)
   }
   person(id+1,x+dx*3.21,z+dz*3.21,a+PI+.15*sin(time),0,.125,
     {palette:0xc13d3b,wave:1,hair:0x503728,variant:4});
   if(comment)comment(n);else say(n,'嬢嬢，莫动！这个角度银杏好漂亮哦。','Hold it! The ginkgos look lovely from here.')
 }
 function stroll(id,x,z,a,pace){
   const o=person(id,x,z,a,pace);
   if(!o||!nearby(x,z,41))return;
   const f=o.a+.56,dx=sin(f),dz=cos(f);
   hand.set(.371,.874,.103).applyMatrix4(frame(o));
   AnimalArt.one(1,o.x+1.29*dx,.12,o.z+1.29*dz,o.a+.11*sin(time*3),time,pace,0,collar);
   AnimalArt.line(hand,collar)
 }
 // Two straight runs and two semicircles. Advance in metres, never
 // interpolate through the pitch or clip the bends at low frame rates.
 function oval(r,h,t){
   const line=2*h,arc=PI*r,d=line+arc;
   t=tau(t,d*2);const f=t>=d?-1:1;if(f===-1)t-=d;
   if(t<line)return [f*r,f*(t-h),0,f];
   const b=(t-line)/r;
   return [f*r*cos(b),f*(h+r*sin(b)),-f*sin(b),f*cos(b)]
 }
 function track(x,z,a,r,h,id,comment){
   if(!nearby(x,z,reach+94))return;
   const q=cos(a),p=sin(a);
   for(let j=0;j<(budget.tier?11:5);j++){
     const speed=2.92+.411*(j%5),[u,v,X,Z]=oval(r+1.18*(.5+j%4),h,j*31.8+time*speed+(scene.track||0));
     const n=person(id+j,x+q*u-p*v,z+p*u+q*v,atan2(X,Z)-a,speed,.141);
     if(comment)comment(n);else if(j===0)say(n,'再跑一圈就去吃饭！','One more lap, then lunch!')
   }
 }
 function practice(){
   const turn=-.783,q=cos(turn),p=sin(turn);
   const at=(u,v)=>[505.34+q*u-p*v,20.13+p*u+q*v];
   // A pair warming up next to the bend. Leave all eight lanes open.
   const runner=person(380,...at(45.24,16.5),1.62-turn,0,.143,{wave:1});
   say(runner,'配速两分半？你又把手环戴狗腿上了？','Two and a half minutes per km? Is the dog wearing your watch again?');
   person(381,...at(45.39,-19.4),-HPI-turn,0,.115,
     {playPitch:.21+.14*sin(time*2.44),playArms:posed(0,0,-2.98,.05,.32+.24*sin(time*2.44))});
   person(382,...at(45.17,-17.78),-HPI-turn,0,.115,{playArms:phone});
   person(383,...at(30.14,54.32),-1.96-turn,0,.129,{wave:1});
   // Seat small groups on the actual tiers and keep the lower rows
   // empty while a player is on the adjacent court.
   for(const side of [-1,1]){
     if(CDPlaces.frontages.get(side>0?'a8314':'a8313')?.lots[0].down)continue;
     for(const [j,[k,v]] of [[0,33.05],[0,34.31],[2,37.2],[2,38.46],[1,27.1],[4,-3.2],[4,-1.84],[1,-30.7]].entries()){
       const u=side*((side>0?66.06:51.72)+k*2.97-1.31);
       if(!nearby(...at(u,v),min(reach,51)))continue;
       person(840+(side+1)*6+j,...at(u,v),-side*HPI-turn,0,3.1+.81*k,
         {courtSit:true,wave:j%3===2&&sin(time*1.71+j)>.3?1:0,playPitch:.08})
     }
   }
   for(let j=0;j<4;j++){
     const mid=(j-1.5)*29.04,side=j%2?-1:1;
     const [x,z]=at(54.46,mid);
     if(!nearby(x,z,reach+12))continue;
     // Use the idle ball mesh. Clear the court for real players, games and
     // damaged fixtures. Never put a decorative shot on the scoreboard.
     const idx=courts.findIndex(c=>c.uestc===35+j),court=courts[idx],ball=basketModel.loose[idx];
     if(!court||!ball?.visible||shootout?.c===court||!director&&blip(player,court)<14)continue;
     const rim=court.hoops[side<0?0:1];
     if(!liveHoop(rim))continue;
     const t=tau(time+j*.87+(scene.hoops||0),4.15),f=j<2?-1:1;
     const start=[54.46+f*1.7,mid+side*4.03],goal=[54.46,mid+side*10.48],other=[54.46-f*1.04,mid+side*11.08];
     const a=atan2(goal[0]-start[0],goal[1]-start[1]),load=clamp((t-.44)/.39)*clamp((1.48-t)/.31);
     const jump=max(0,.241-4.9*(t-.86)**2);
     person(390+2*j,...at(...start),a-turn,0,.18+jump,
       {playArms:posed(0,-.25,-.93-load*1.71,-.97+.94*load,-.23),palette:j%2?0x216ccc:0xe84122});
     person(391+2*j,...at(...other),PI+a-turn,0,.18,
       {playArms:posed(0,-.18,-.83-.27*cos(2.81*t),-1.04,-.27),palette:0xefe5d4});
     const hold=[start[0]+.37*sin(a),start[1]+.37*cos(a)];
     const pass=[other[0]-.45*sin(a),other[1]-.45*cos(a)];
     let X,Z,Y;
     const arc=(A,B,h,k,elapsed,duration)=>{
       const m=elapsed/duration;
       X=A[0]+(B[0]-A[0])*m;Z=A[1]+(B[1]-A[1])*m;
       Y=h+(k-h)*m+4.905*elapsed*(duration-elapsed)
     };
     if(t<.83){[X,Z]=hold;Y=1.34+load*.58+jump}
     else if(t<1.91)arc(hold,goal,2.157,3.16,t-.83,1.08);
     else if(t<2.38)arc(goal,pass,3.16,.325,t-1.91,.47);
     else if(t<2.84)arc(pass,pass,.325,1.28,t-2.38,.46);
     else if(t<3.34){[X,Z]=pass;Y=1.28}
     else arc(pass,hold,1.28,1.34,t-3.34,.81);
     const [wx,wz]=xz(...at(X,Z));
     ball.position.set(wx,Y,wz);ball.rotation.set(t*7.88,j,.17)
   }
 }
 function residences(){
   const wings=CDPlaces.extras.find(m=>m.dormitories)?.dormitories;
   if(!wings)return;
   for(let j=0;j<wings.length;j++){
     const d=wings[j];
     if(!nearby(d.x,d.z,d.w/2+15)||d.owner.parcel?.down)continue;
     const k=clamp(floor((eyeY-.15)/d.rise),0,5),l=d.w/2-1.7;
     // Pace along the transverse corridor, offset to the wall so the
     // return landing and the through route both stay free.
     const along=tau(time*1.39+19.31*j+(scene.dorm||0),4*l);
     const u=along<=2*l?along-l:3*l-along;
     const [x,z]=d.pos(u,-.68);
     if(nearby(x,z,28)){
       const n=person(1020+j,x,z,(along<=2*l?HPI:-HPI)-d.a,1.39,.15+k*d.rise);
       if(k>0)say(n,'风大得很，阳台的衣服收了没？','Windy today. Got your laundry in?')
     }
     if(k!==0||!nearby(d.x,d.z,31))continue;
     const v=d.d/2+1.5;
     for(const f of [-1,1]){
       const hall=f>0&&d.east||0;
       person(1130+2*j+(f>0?1:0),...d.pos(hall-.74*f,f*v),(f<0?PI:0)-d.a+.81,0,.111,
          {playPitch:.16,playArms:phone});
       bike(360+2*j+(f>0?1:0),...d.pos(hall+f*3.52,f*(v+.91)),.93+d.a+PI/2,0)
     }
   }
 }
 function entrance(){
   // Opposite lanes meet in turns so the people remain in view when
   // you wait at either end of the avenue. The centreline slopes west.
   const riders=budget.tier<2?6:14;
   for(let j=0;j<riders;j++){
     const [u,v,X,Z]=oval(3.36,64,j*(256+TAU*3.36)/riders+time*4.33);
     const z=256-v;
     bike(180+j,-5-(z-181)/71+u,z,atan2(X+Z/71,Z),4.33,j%4?0x4dbedc:0xf4ca36);
     const [x,w,A,B]=oval(8.71,64,(j+.486)*(256+TAU*8.71)/riders+time*1.32);
     person(44+j,-5+x,256+w,atan2(A,B),1.32)
   }
   // Two smooth circuits on the unplanted paving. The arcs keep clear
   // of the flag, the transverse road and the flower strips at either end.
   for(const f of [-1,1]){
     const count=budget.tier<2?1:3;
     for(let j=0;j<count;j++){
       const phase=time*.41+TAU*j/count+f*.62;
       const x=-4+f*(31.7+14.74*cos(phase)),z=122+11.52*sin(phase);
       const a=rot+atan2(-f*14.74*sin(phase),-11.52*cos(phase));
       const skate={a,speed:5.4,push:tau(time*.82+j*.45,1),turn:-f*.29,seed:6+j};
       person(1250+(f>0?3:0)+j,x,z,PI+rot-a,5.4,.119,{skate})
     }
     for(let j=0;j<7;j++){
       const phase=time*.084+TAU*(j+.51)/7,c=cos(phase),s=sin(phase);
       const dx=-f*18.14*s,dz=15.32*c;
       person(1260+(f>0?7:0)+j,-4+f*(31.7+18.14*c),122+15.32*s,
         atan2(dx,dz),hypot(dx,dz)*.084,.105)
     }
   }
   const across=budget.tier<2?6:14;
   for(let j=0;j<across;j++){
     const [u,v,X,Z]=oval(3.52,77,j*(308+TAU*3.52)/across+time*4.12);
     bike(213+j,-4+v,86+u,atan2(Z,-X),4.12)
   }
   person(60,-10.95,339.03,.48,0,.123,{palette:0x24364b,wave:1});
   person(61,5.23,348.45,-.82,0,.123,{palette:0x274459,wave:1});
   person(62,11.22,350.25,2.02,0,.135,{palette:0xd39b3c});
   portrait(64,26.38,354.97,2.97);
   for(let i=0;i<6;i++)person(67+i,-37+14*i,84+.65*i,i%2?PI:0,0,.12,{wave:i%2})
 }
 // At the mouths of the side paths, step back along the path when
 // a fast vehicle is bearing down. Each bystander has a short reaction
 // time, holds position while it passes and then returns to the kerb.
 function waiting(id,x,z,side){
   if(!nearby(x,z))return;
   const n=actor(id),car=vehicle;
   if(n.startle>time){n.startle=null;n.until=0}
   if(car&&!car.dead&&abs(car.sp)>5&&abs(car.y)<2.18&&!car.rig){
     const [X,Z]=xz(x,z),dx=X-car.x,dz=Z-car.z,d=sin(car.a),b=cos(car.a);
     const front=(dx*d-dz*b)*Math.sign(car.sp),across=abs(dx*b+dz*d);
     if(front>-.63&&front<min(22,abs(car.sp)*.62+1.4)&&across<3.55){
       if(n.startle==null||time>n.until)n.startle=time;
       n.until=time+.91
     }
   }
   const dt=n.startle==null?3:time-n.startle-(id%2)*.065;
   const back=clamp(dt/.313),returning=clamp((time-(n.until??-2))/.91);
   const f=back*back*(3-2*back)*(1-returning*returning*(3-2*returning));
   const amount=id%2?1.38:2.13,pace=back>0&&back<1?5.78:returning>0&&returning<1?1.61:0;
   if(f>0)avoiding++;
   person(id,x+side*f*amount,z+.36*f,-side*HPI-.38*f,pace,.107+.159*sin(PI*back),
     f>.08?{wave:1,playPitch:-.163,step:-time*13.7}:{playArms:id%2?null:phone})
 }
 function avenue(){
   waiting(118,91.91,-4.86,-1);waiting(119,90.51,-2.82,-1);
   waiting(127,102.61,-87.93,1);waiting(128,91.51,-85.47,-1);
   const n=budget.tier<1?12:26;
   for(let j=0;j<n;j++){
     const f=j%4===1?-1:1,v=3.86+(j%5)*.306;
     const t=tau(time*v+(scene.ride||0)+j*523/n,523);
     const z=f>0?17-t:t-506;
     const lane=3.096+.56*(j%3);
     bike(j,97+f*lane+.16*sin(.6*time+j),z,f>0?0:PI,v,j%5===1?0xf9b822:0x36bdd8);
     if(budget.tier>=2&&j%3===0&&z> -497&&z<9)
       bike(233+j,97+f*(lane+1.11),z+f*(2.12+.53*sin(time*.59+j)),f>0?0:PI,v,0x61d1dd)
   }
   for(let j=0;j<27;j++){
     const f=j%2?1:-1,z=-254+f*(tau(19.7*j+time*1.36,492)-246);
     person(80+j,97+10.51*f,z,f===1?0:PI,1.36)
   }
   for(const [j,z] of [-57,-143,-222,-457].entries()){
     const side=j%2?-1:1;
     portrait(110+2*j,97+side*5.34,z,side*.68);
     const phase=.0551*time+j*.79+(scene.walkDog||0);
     stroll(122+j,97-side*5.45,z-4.5+24.5*cos(phase),sin(phase)>0?PI:0,1.35);
     for(let k=0;k<4;k++)bike(40+4*j+k,97+side*6.03,z-7.36-k*.87,side*1.34,0);
     auto(j,97-side*6.08,z+29,side<0?0:PI,[0x9da6af,0x173645,0xe6dace,0x5c1921][j])
   }
 }
 function courtyard(){
   // Both racks run along the outside of the planted beds. Leave a gap
   // through the middle for the gallery entrances and the map route.
   const at=(u,v)=>[51.81+(u+59.574-v)*Math.SQRT1_2,-750.44+(u+59.574+v)*Math.SQRT1_2];
   for(const f of [-1,1]){
     for(let j=0;j<13;j++){
       bike((f>0?70:90)+j,...at(f*(12.2+.81*j),37.74+.15*sin(j*7.89)),PI/4+f*.38+.13*cos(j),0,j%4?0x48c6dc:0x6bd2e3,.135)
     }
     for(let j=0;j<4;j++){
       const v=28+tau(time*1.23+j*10.01,34);
       person(162+j+(f>0?4:0),...at(f*9.72,v),-PI/4,1.23,.141)
     }
   }
   portrait(148,...at(-6.3,48.67),1.74);
   person(173,...at(3.2,46.4),-2.45,0,.135,{playArms:phone})
 }
 function plaza(){
   portrait(151,-21,-379.46,2.52);
   portrait(153,-45.3,-396.12,.124);
   for(let i=0;i<7;i++){
     const z=-390+(i%2?1:-1)*(4.91+1.17*(i%3));
     person(175+i,11-tau(time*1.51+i*13.3,79),z,-HPI,1.51,.118)
   }
   const n=person(183,-10.32,-395.33,1.1,0,.121,{wave:1});
   person(184,-9.38,-394.7,-1.91,0,.121,{playArms:phone});
   say(n,'图书馆占座，鸽子比我早。','The pigeons got here before me.')
 }
 function library(){
   if(eyeY<1.5||eyeY>20)return;
   const site=CDPlaces.sites.find(t=>t.avenue===83),parcel=site?.plots.find(t=>t.lots[0].key==='a8308')?.lots[0];
   if(parcel?.down)return;
   for(const f of [-1,1])for(let j=0;j<4;j++)for(let n=-4;n<=4;n++){
     if(abs(n)<2&&j<2||abs(n)===3&&j===1)continue;
     const id=190+(f===1?40:0)+j*9+n+4;
     if(id%4>1&&!(n>=2&&j===0))continue;
     const side=(j+n+(f>0?1:0))%2?1:-1;
     const x=-144.5+8.55*n+.885*(id%5?1:-1),z=-389.46+f*(7.8+j*4.13)+side*.94;
     if(!nearby(x,z,49))continue;
     const a=person(id,x,z,side>0?PI:0,0,4.221,{courtSit:true,playArms:reading,playPitch:.192+.042*sin(time+id)});
     if(j===0&&n===3)say(a,'嘘……我才背到第一行。','Shh. I am only on the first line.')
   }
 }
 function lesson(){
   for(const r of SchoolRooms.lectures){
     const b=r.board,yy=r.y;
     if(abs(camera.position.x-r.x)>18||abs(camera.position.z-r.z)>18||eyeY<yy-.12||eyeY>yy+4.45)continue;
     if(!SchoolRooms.live(r,b))continue;
     const count=scene.students??(hour<8||hour>20?4:13);
     const i=r.k*2+r.j,roomId=r.id;
     if(count>6){
       const u=-9.39,v=-1.47+1.04*sin(.83*time);
       const n=actor(288+i);
       Object.assign(n,{x:r.x+b.nx*u-b.nz*v,z:r.z+b.nz*u+b.nx*v,y:yy+.166,a:atan2(b.nx,b.nz)+.22*sin(time*2),
         speed:abs(.817*cos(.83*time)),step:time*4.52,palette:0x43455d,hair:0x383637,wave:sin(2*time)>-.4?1:0});
       if(blip(n,player)>.68){
         personMesh(n);number++;say(n,'两份作业排成两行，秩是 1，挂了俩。','Two assignments, two rows, rank one. Two fails.')
       }
     }
     for(let j=0;j<count;j++){
       // The back row is free. A real player always takes precedence.
       const o=r.seats[(j*29+13+roomId%7)%72];
       if(!o||ClassroomSeats.occupied(o)||!SchoolRooms.live(r,o)||abs(player.y-o.y)<1.7&&blip(player,o)<.88)continue;
       const n=actor(540+j),kind=(j+i)%5;
       const face=PI-o.a;
       Object.assign(n,{x:o.x,y:o.y+.081,z:o.z,a:face,speed:0,courtSit:true,playPitch:kind===1?.27:.067+.087*sin(j+time),
         playArms:kind===1?phone:reading});
       personMesh(n);number++;
       if(kind>1||blip(camera.position,n)>23)continue;
       const m=frame(n);
       if(!kind){
         model(m,0,.771,.54,.5,.033,.32,0x343941);
         model(m,0,.951,.69,.503,.336,.026,0x536477,0,0,.156);
         model(m,0,.951,.675,.461,.292,.009,0x72cde2,7,0,.156);
         model(m,0,.785,.55,.402,.011,.161,0x293035);
         model(m,0,.952,.715,.069,.057,.012,0xadbcc1,0,0,.156)
       }else{
         model(m,-.184,.962,.37,.149,.243,.03,0x232732,0,0,.33);
         model(m,-.184,.962,.348,.123,.201,.014,0x9cdeef,7,0,.33)
       }
     }
   }
 }
 // Keep the hands and the two blades on the same moving shaft.
 function paddle(){
   const grip=V(),A=V(),B=V(),C=V();
   function arms(f,m,art,style,lod){
     A.set(.354*f,.358,0);
     C.set(f*grip.x,.489+f*grip.y,.32+f*grip.z);
     B.lerpVectors(A,C,.5);B.x+=f*.125;B.y-=.113;B.z-=.064;
     art.arm(style,m,f,A,B,C,lod);
     return true
   }
   return {grip,arms}
 }
 const paddles=[paddle(),paddle()];
 function tandem(){
   // Cull the crew and hull as one, including at the edge of the
   // mobile draw range and when a swimmer passes under a seat.
   const t=.18*time+(scene.kayak||0),x=185+10.3*sin(t),z=-356+5.81*cos(t);
   if(!nearby(x,z,reach+14)||dyn.mesh.count>dyn.cap-840)return;
   const a=atan2(10.3*cos(t),-5.81*sin(t)),h=seaDatum+.20+.024*sin(3*time);
   const [X,Z]=xz(x,z),m=trs(prop,X,h,Z,1,1,1,a-rot);
   model(m,0,-.042,0,.899,.286,3.72,0xf8831a);
   for(const f of [-1,1]){
     model(m,0,.048,2.045*f,.757,.242,.863,0xfca634,0,0,-f*.14);
     model(m,0,.127,2.587*f,.441,.215,.449,0xffca43,0,0,-f*.16);
     model(m,.411*f,.116,0,.091,.145,3.48,0xffc237);
     model(m,0,.121,.914*f,.703,.052,1.19,0x242e38);
     const b=3.67*time+f*.33,roll=.803*cos(b),yaw=.32*sin(b);
     const dx=cos(yaw)*cos(roll),dy=-sin(roll),dz=-sin(yaw)*cos(roll),seat=.914*f+.32;
     paddles[f>0?0:1].grip.set(.337*dx,.337*dy,.337*dz);
     model(m,0,.67,seat,2.6,.047,.048,0x414145,0,yaw,0,-roll);
     for(const g of [-1,1]){
       model(m,1.166*g*dx,.67+1.166*g*dy,seat+1.166*g*dz,.43,.059,.185,0x258dbb,0,yaw,0,-roll);
       model(m,.55*g,.012,-1.63*f,.061,.032,1.42,0xa4e2e8,0,-g*.21,0,0,drops)
     }
   }
   for(const f of [-1,1]){
     const v=.914*f;
     person(f>0?300:301,x+sin(a)*v,z+cos(a)*v,a,0,h-.407,
       {courtSit:true,palette:f<0?0xf54329:0xffb93a,playArms:paddles[f>0?0:1].arms,playPitch:.06*sin(3*time)},true)
   }
 }
 function lake(){
   tandem();
   const n=person(302,171.23,-373.99,.419,0,.107,{hair:0xd6d2c5,variant:3,playArms:cast,palette:0x794a30});
   if(n){
     const m=frame(n),pitch=1.31+.042*sin(time*2.23);
     model(m,0,1.034+1.41*cos(pitch),.34+1.41*sin(pitch),.043,3.32,.043,0x384b59,0,0,pitch);
     model(m,0,.56,3.263,.011,2.73,.012,0xced5cc);
     model(m,.629,.341,0,.42,.49,.386,0x3379a9);
     model(m,.629,.594,0,.449,.07,.417,0xf1ece2);
     say(n,'今天不钓鱼，钓个三缺一。','No fish today. One more for mahjong?')
   }
 }
 let trips;
 function footpaths(){
   if(eyeY>49)return;
   trips??=CDPlaces.extras.find(m=>m.campusTrips)?.campusTrips();
   if(!trips)return;
   for(let i=0;i<trips.length;i++){
     const q=trips[i];
     if(eyeX<q.x0-reach-2||eyeX>q.x1+reach+2||eyeZ<q.z0-reach-2||eyeZ>q.z1+reach+2)continue;
     const closed=d=>d.support?.down||d.support?.ruptures?.length;
     if(q.bridge==='wood'?CDData.qDecks.some(closed):q.bridge!=null&&closed(CDData.campusSpans[q.bridge]))continue;
     const n=budget.tier?q.count:ceil(q.count*.58);
     for(let k=0;k<n;k++){
       const ride=q.cycles&&k%2===0,speed=ride?4.16+.23*(i%3):1.29+.076*(i%4);
       const d=time*speed+(scene.commute||0)+(k+.21)*q.period/n+127.364*i;
       const [x,z,X,Z]=q.sample(d);
       if(!nearby(x,z))continue;
       const [u,v]=xz(x,z),y=CDData.campusTop(u,v)??.1;
       const id=2048+24*i+k;
       if(ride)bike(id,x,z,atan2(X,-Z),speed,id%3?0x49bddd:0xf3b437,y);
       else person(id,x,z,atan2(X,Z),speed,y)
     }
   }
 }
 function reset(){
   if(typeof WangjiangLife!=='undefined')WangjiangLife.reset();
   trips=null;actors.clear();cycles.clear();autos.clear();said=observed=-1;number=avoiding=0
 }
 function draw(options={}){
   number=avoiding=0;
   if(!guard||guard.awaitStart||Online.arena||camera.position.y>130)return;
   const a=camera.position,west=abs(a.x-origin[0])<1560&&abs(a.z-origin[1])<1620;
   const wangjiang=!west&&typeof WangjiangLife!=='undefined'&&WangjiangLife.near(a);
   const jiangan=!west&&typeof JianganLife!=='undefined'&&JianganLife.near(a);
   const swun=!west&&typeof SwunLife!=='undefined'&&SwunLife.near(a);
   if(!west&&!wangjiang&&!jiangan&&!swun&&(abs(a.x-old[0])>480||abs(a.z-old[1])>680))return;
   if(observed>sim)said=-1;
   observed=sim;scene=options;time=scene.time??sim;hour=inGameTime();
   const day=hour>=6&&hour<21.75;
   reach=scene.reach??(budget.tier<1?38:budget.tier<3?59:94);
   if(jiangan){
     JianganLife.draw({use,nearby,person,bike,track,portrait,oval,reading,phone,say},time,reach,day);
     return
   }
   if(swun){
     SwunLife.draw({use,nearby,person,bike,track,portrait,oval,reading,phone,say},time,reach,day);
     return
   }
   if(wangjiang){
     if(day||!director)WangjiangLife.draw({use,nearby,person,bike,track,portrait,oval,reading,phone,posed},time,reach,day);
     return
   }
   use(west?origin:old);
   if(!west){
     if(day&&nearby(0,81,reach+40)){
       for(let j=0;j<9;j++)person(360+j,-112+tau(27*j+1.28*time,224),81.7+j%3,HPI,1.28);
       portrait(372,4.61,58.71,1.91)
     }
     return
   }
   if(nearby(89,-718,155)){
     if(nearby(55,-673,reach+40))courtyard();
     if(hour>=6&&hour<=22&&eyeY<24)lesson()
   }
   if(nearby(-144,-389,57))library();
   if(!day)return;
   footpaths();
   if(nearby(0,240,reach+160))entrance();
   if(abs(eyeX-97)<reach+19&&eyeZ<reach+21&&eyeZ> -550-reach)avenue();
   if(nearby(-22,-389,reach+55))plaza();
   if(nearby(186,-361,reach+27))lake();
   if(nearby(505,20,reach+95))practice();
   track(505.34,20.13,-.783,34,39.5,320);
   track(427,-1010,-.67,33.86,39.22,334);
   if(eyeZ< -844&&eyeY<21&&reach>0)residences();
   if(nearby(117,-952,75)){
     const d=Daylife.heji?.burger;
     if(d&&!d.o.dead){
       const at=(u,v)=>[80+u*cos(.21)+v*sin(.21),-964-u*sin(.21)+v*cos(.21)];
       const staff=person(310,...at(34,18.09),.21,0,.132,{wave:1,palette:0xa6281c});
       say(staff,'404 号，你的汉堡找到了！','No. 404, your order is here!');
       person(311,...at(35.94,20.77),PI+.21,0,.124,{playArms:phone});
       person(312,...at(36.15,22.06),PI+.04,0,.125);
       person(313,...at(30.19,20.67),PI+.21,0,.114);
       for(let j=0;j<3;j++)bike(206+j,...at(27-j*.78,19.68),.41,0)
     }
   }
   if(nearby(-479,-772,178)){
     person(357,-563,-848,-2.21);
     person(358,-564,-849,.68)
   }
 }
 return {draw,reset,oval,shunt:(car,x,z)=>WangjiangLife.shunt(car,x,z),count:()=>number,avoiding:()=>avoiding,
   speaker:key=>typeof WangjiangLife!=='undefined'?WangjiangLife.speaker(key):null}
})();
