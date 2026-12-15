
// A purely in-engine art setup for a still, separate from the movie or gameplay.
window.poster=(()=>{
 let live=false;const seen=[];
 // Staged still. Use the game's instances, materials and rigid hinge transforms.
 function collapse(x,z,level,dx,dz,angle,drop,rough=.043){
   const b=houses.find(o=>Math.abs(x-o.x)<.52&&Math.abs(z-o.z)<.52);
   if(!b){seen.push(['missing',x,z]);return}
   const v=V(dx,0,dz).normalize(),axis=V(v.z,0,-v.x);
   const p=V(b.x+v.x*b.w*.25,b.H*level/b.levels+.1,b.z+v.z*b.d*.25);
   const mat=M().makeTranslation(p.x,p.y-drop,p.z).multiply(M().makeRotationAxis(axis,angle)).multiply(M().makeTranslation(-p.x,-p.y,-p.z));
   const t=M(),h=M(),m=M();let num=0;
   for(const o of b.all){
      if(o.dead||o.falling||o.l<level)continue;
      const fractured=Math.abs(o.y-p.y)<5.5||rnd()<rough*.28;
      const a=fractured?rough:0;
      const pos=V(o.x,o.y,o.z).applyMatrix4(mat);
      if(pos.y<-.2&&o.h<3)pos.y=rr(.49,2.67);
      h.makeTranslation(pos.x,pos.y,pos.z);
      if(fractured)h.multiply(M().makeRotationX(rr(-1,1)*a*4.1)).multiply(M().makeRotationZ(rr(-1,1)*a*3.74));
      h.multiply(M().makeRotationAxis(axis,angle)).multiply(m.makeTranslation(-o.x,-o.y,-o.z));
      o.init=V(o.x,o.y,o.z);o.falling=true;o.x=pos.x;o.y=pos.y;o.z=pos.z;
      for(const g of o.draw){g.B.mesh.setMatrixAt(g.k,t.multiplyMatrices(h,g.m));g.B.dirty=true}
      num++;
   }
   b.active=level;seen.push([b.name,num]);
 }
 const torches=[];
 function plume(x,y,z,r,drift=1){
   const radius=r*rr(.78,1.21);
   torches.push([x,y,z,radius]);
   for(let j=0;j<10;j++){
      const u=(j+.5)/10;
      smoke(x+(rr(-.36,.36)+u*u*drift*1.84)*radius,y+(.68+u*3.41)*radius,z+(rr(-.28,.28)-.45*u)*radius,0,0,0,radius*(1.48+2.84*u),1.1,j%2?0x22212c:0x463b43,.79-.15*u,0);
      fumes.at(-1).life=rr(.33,.81)
   }
 }
 const fleet=[];
 function debris(){
   const saved=seed;seed=2627419;
   for(const [x,y,z,r0] of torches){
      const r=live?r0*(.84+.123*sin(x+sim*8)+.111*cos(z+sim*12)):r0;
      if(live){
         for(let j=0;j<6;j++){
           const u=(sim*.42+j*.1666667+.15*sin(x))%1;
           const w=(1.2+1.26*u)*r;
           billboard(x+u*r*1.33+sin(6.1*u+j)*.27*r,y+r*(.79+3.05*u),z-r*u*.43,w,0x463d46,.49*(1-u),0,j*4.133,u);
         }
      }
      billboard(x,y+r*.37,z,3.2*r,0xff630d,.69,3);
      for(let j=0;j<6;j++){
        const u=sin(j*2.399),v=cos(j*2.399),w=r*rr(.31,.71);
        const X=x+r*.51*u,Y=y+rr(.07,.35)*r,Z=z+r*.42*v;
        billboard(X,Y,Z,w*1.84,0xff8f12,.91,6,rr(1,38),rr(.04,.65),rr(1.25,2.15));
        billboard(X,Y-.21*w,Z+.07,w*.83,0xff8f12,.81,7,rr(1,38),rr(2.1,13),rr(1.41,2.85));
        for(let k=0;k<4;k++){
          const span=w*(1-k*.173)*rr(.28,.63);
          frag.add(trs(m1,X+.13*w*k,Y+w*.36*k,Z,span,span*rr(1.4,2.2),span,rr(-.5,.72),.24,.3),k===0?0xffed98:k<3?0xff8d17:0xff4d13,7);
        }
      }
      for(let j=0;j<27;j++){
        const d=rr(.08,.43);
        drops.add(trs(m1,x+rr(-.77,1.28)*r,y+rr(.22,2.2)*r,z+rr(-.87,.85)*r,d,d*rr(1.48,3.9),d,.41,-.28,rr(-.87,.32)),j%3===2?0xffc22b:0xff7931,7)
      }
   }
   for(const [x,y,z,r] of [[-499,40,360,29],[-494,39,355,35],[-642,20,419,26],[-647,13,344,21],[-467,11,238,25]]){
      for(let j=0;j<89;j++){
         const w=rr(.28,2.21),k=rr(.16,1.23),X=x+r*rr(-k,k),Y=y+rr(-.58,.45)*r,Z=z+r*rr(-.32,1);
         loose.add(trs(m1,X,Y,Z,w,.478*w,1.34*w,rr(-2,2),rr(-1,1),rr(-2,2)),j%4===0?0x52647b:j%3===2?0xb8b1a8:0x423940,5)
      }
   }
   for(const c of fleet){
      const d=sin(c.a),q=cos(c.a);
      for(const side of [-1,1]){
        const x=c.x+d*2.38+q*side*.67,z=c.z-q*2.38+d*side*.67;
        billboard(x,c.y+.87,z,2.56,0xfff4a1,.81,3);
        drops.add(trs(m1,x,c.y+.67,z,.58,.26,.36,-c.a),0xffe592,7);
        const X=c.x-d*2.38+q*side*.67,Z=c.z+q*2.38+d*side*.67;
        billboard(X,c.y+.87,Z,2.81,0xff2112,.98,3);
        drops.add(trs(m1,X,c.y+.74,Z,.51,.29,.5,-c.a),0xff3628,7)
      }
   }
   seed=saved
 }

 function enemy(k,x,y,z,h,face,wind=0){
    const n=spawnMob(k,x,z,h/fauna[k][3],false,true);
    return Object.assign(n,{x,y,z,a:face,spawn:0,walk:rr(0,6.2),wind,windTotal:1,age:rr(1.26,4.1)})
 }
 function panorama(live=false){
   seed=271984;monsters.length=fires.length=rubble.length=fumes.length=0;
   budget.carRange=397;budget.liveDistance=476;budget.dust=1800;
   if(live)launchFall();else collapse(-486.4,340.8,5,-1,-.28,.331,2.1,.11);
   collapse(-648,402.4,1,.63,-.77,.815,5.5,.24);
   collapse(-686.8,426.4,1,-1,.27,.43,2.8);
   collapse(-656.4,331.2,0,.43,-.79,1.52,10.5,.31);
   collapse(-655.6,284.8,0,.93,.51,1.21,10.1,.32);
   collapse(-653.6,210.4,0,.87,.09,.55,1.6);
   collapse(-657.6,-8.8,0,-1,.31,.91,3);
   collapse(-470,-65.9,0,-.2,.75,.75,1.5);
   collapse(-461.6,244,0,.47,.78,1.49,8.1,.37);
   collapse(-257.6,217.6,1,.4,.63,.49,1.45);
   for(const a of [
     [-495,42,356,14],[-484,46,361,9],[-504,17,340,15],[-520,.6,355,13],[-465,2,300,17],
     [-646,18,419,13],[-639,3,435,8],[-686,30,432,13],[-697,36,434,15],[-618,4,397,9],
     [-635,13,331,12],[-677,26,356,16],[-643,22,281,11],[-652,11,296,13],[-608,5,279,11],
     [-466,8,241,16],[-489,28,149,11],[-624,20,179,18],[-642,34,133,12],[-578,2,122,14],[-587,3,335,5],
     [-561,1,399,7],[-596,1,426,7],[-601,1,360,7],[-555,1,443,5],[-574,1,459,5],
     [-519,1,213,15],[-508,23,-23,17],[-608,1,-56,18],[-688,33,90,19],[-649,21,-3,19]
   ])plume(...a);
   for(const a of [
     ['king',-624,0,397,40,.51],['shell',-553,0,362,23,-.56],
     ['seer',-538,25,393,13,-.54],['seer',-647,40,336,15,.73],
     ['moth',-475,98,436,5,-.64],['moth',-430,117,356,8.5,-.37],['moth',-446,75,424,8,-.88],
     ['moth',-718,97,399,5,.49],['moth',-676,104,401,7.5,.52],['moth',-668,89,420,9,.84],
     ['ram',-592,0,269,22,.28,.5],['glob',-536,1,279,18,.31],['web',-563,0,413,11,-.67],
     ['pup',-588,0,449,7,.58],['shell',-618,1,248,34,.34],['seer',-646,41,198,15,.11]
   ])enemy(...a);
   for(let j=0;j<12;j++)enemy(['web','pup','ram'][j%3],-579+rr(-19,22),0,176+j*12,rr(4,11),rr(-1.5,1.5));
   const lot=cars.filter(c=>!c.dead&&!c.rig&&c.style!==16).slice(0,88);
   fleet.push(...lot);seen.push(['cars',lot.length]);for(const [i,o]of lot.entries()){
      let lane=i%7,z=287+floor(i/7)*19.17+rr(-5,7),x=RoadReal.avenueX(z)+(lane-3.0)*6.32+rr(-1.25,1.25);
      const spin=i%10===2,run=i%13===3;
      Object.assign(o,{x,y:spin?rr(1.7,7.1):.31,z,a:rr(-.41,.41)+(lane<4?Math.PI:0)+(run?.88:0),sp:run?7:15,roll:spin?rr(.7,2.74):0,pitch:spin?rr(-.67,.83):0,brake:.9,light:1})
   }
 }


 // Presets 0-5, 6-11 and 12-17 use the same city and different poses and lenses.
 const places=[
    [-583,108,584,-530,30,220,60,-582,104,546,0.68,0.24,17.49,0.06,0],
    [-579,99,564,-558,27,208,61,-585,94,529,1.02,-0.6,17.23,-0.12,1],
    [-562,111,554,-591,22,175,56,-566,105,518,0.52,0.35,17.77,0.24,1],
    [-601,109,561,-535,10,174,60,-599,103,528,0.89,-0.52,18.08,0.03,1],
    [-574,109,543,-539,25,237,61,-577,104,507,-0.65,0.69,17.92,0.1,2],
    [-603,105,523,-536,34,185,54,-602,103,482,0.28,0.09,18.38,0.02,0],
    [-572,106,559,-554,23,183,58,-573,98,522,-0.41,-0.22,17.45,0.21,2],
    [-572,104,566,-573,24,180,58,-571,99,528,-0.63,0.37,17.48,0.18,2],
    [-563,112,567,-590,28,166,57,-564,104,529,-0.35,-0.3,17.99,0.26,2],
    [-577,104,572,-520,18,158,57,-578,99,537,-0.42,0.4,18.14,0.08,2],
    [-588,107,565,-522,20,194,60,-585,101,532,-0.4,-0.22,17.86,0.14,2],
    [-590,109,568,-548,20,169,62,-589,103,528,0.44,0.22,17.79,0.28,1],
    [-578,110,562,-612,25,178,57,-579,104,525,0.52,0.35,17.73,0.24,1],
    [-586,111,575,-638,23,184,56,-587,105,539,0.52,0.35,17.83,0.24,1],
    [-580,111,577,-631,22,197,57,-583,105,540,0.54,0.32,17.63,0.24,1],
    [-573,101,596,-618,30,203,57,-574,95,562,0.52,0.35,17.76,0.24,1],
    [-584,109,576,-615,29,209,58,-583,103,540,-0.41,-0.25,17.78,0.23,2],
    [-591,105,586,-633,26,214,56,-593,99,548,0.47,0.23,18.04,0.18,1],
    [-582,110,578,-559,26,183,55,-574,104,542,-2.78,-0.3,17.67,0.092,2]
 ];
 function start(){
   ShiftFilm.start(35);ShiftFilm.frame(133);
   const d=vehicle;if(!d?.wyrm)throw Error('Rider not mounted');
   mutedUI=true;syncUI();modeCam=0;capturing=true;adjustBudget(6,'film');budget.pixels=innerWidth*innerHeight;renderer.setPixelRatio(1);renderer.setSize(innerWidth,innerHeight,false);
   let style=document.createElement('style');style.textContent='body * { visibility:hidden!important } body #world { visibility:visible!important; opacity:1!important }';document.head.append(style);
   panorama();drawFires=debris;
   return {tilted:seen,monsters:monsters.length,width:canvas.width,height:canvas.height}
 }
 function pose(i){
   if(!places[i])throw Error("Unknown preset "+i);
   const [x,y,z,X,Y,Z,fov,a,b,c,yaw,roll,hour,beat,fire]=places[i];sim=22.142+beat;
   setHour(hour,true);BasinRain.choose(1);
   Object.assign(vehicle,{x:a,y:b,z:c,a:yaw,roll,pitch:-.14});
   const d=vehicle;const ride=RigRide.read(d);if(ride)ride.bank=roll;
   // Capture a reproducible stroke even when arriving here from an ascending ride.
   Object.assign(d,{sp:27,airMix:1,vy:-2});
   d.body.flight={at:1.17+beat*6.28,rise:-.14,glide:.146,bank:roll,trail:roll*.81,cruise:.9};
   d.fireEnd=-1;d.end=null;d.fireTurn=d.fireTilt=0;
   if(fire){
      d.end=fire===1?V(-493,45,353):V(-622,32,397);
      const delta=d.end.clone().sub(V(a,b+5,c));
      d.fireTurn=clamp(ang(PI-yaw,atan2(delta.x,delta.z)),-.92,.92);d.fireTilt=atan2(delta.y,hypot(delta.x,delta.z));
      d.fireEnd=sim+.17
   }
   Object.assign(player,{x:a,y:b,z:c,a:yaw});
   director={cam:V(x,y,z),tar:V(X,Y,Z),fov,t:0,cinema:true};
   camera.fov=fov;shadowDirty=reflectDirty=true;
   display(.016);display(.016);
   return [i,canvas.width,canvas.height,renderer.getContext().getError(),camera.position.toArray()]
 }
 let mast=null;
 function launchFall(){
   const b=houses.find(o=>o.name==='中国—欧洲中心 · 云端塔');
   if(!b||b.fall)throw Error("The designated high-rise is unavailable");
   const l=5,v=V(-1,0,-.28).normalize();
   const pivot=V(b.x+v.x*b.w*.32,l*(b.step||storey)+.14,b.z+v.z*b.d*.32);
   const a={b,l,pivot,v,secondary:false,axis:V(v.z,0,-v.x),t:.67,list:[],landed:false,speed:.48};
   for(const o of b.all)if(!o.dead&&!o.falling&&o.l>=l){
      o.falling=true;o.init=V(o.x,o.y,o.z);a.list.push(o)
   }
   if(!a.list.length)throw Error("No live tower sections");
   buckle(a,pivot.clone());b.fall=a;b.active=l;cascades.push(a);stats.toppled++;
   mast=a;shadowDirty=true;reflectDirty=true;
 }
 function prepareFlight(){
   torches.length=0;fleet.length=0;seen.length=0;
   live=true;panorama(true);
 }
 function fallState(){return [+(mast?.angle||0).toFixed(3),stats.toppled,mast?.landed||false]}
 function filming(){if(live&&vehicle?.wyrm)debris()}
 // Keep a clear sightline from the camera to the rider. Four smaller
 // challengers share the background. The fifth would fill the left side.
 function portrait(){
   guard.awaitStart=false;pauseParent='';closeSheet(false);leaveLook(false);
   capturing=true;mutedUI=true;soundOn=false;paused=false;syncUI();
   adjustBudget(6,'film');budget.pixels=innerWidth*innerHeight;
   renderer.setPixelRatio(1);renderer.setSize(innerWidth,innerHeight,false);
   const css=document.createElement('style');
   css.textContent='body *{visibility:hidden!important}body #world{visibility:visible!important;opacity:1!important}';
   document.head.append(css);
   torches.length=fleet.length=seen.length=0;panorama();
   monsters.length=0;seed=173323;
   const points=[[-582,0,420,-.015],[-614,68,398,.1],[-564,0,394,-.28],[-605,0,409,.23]];
   points.forEach(([x,y,z,a],i)=>{
     const [kind,,size]=captains[i],giant=GiantArt.profile(kind,size);
     monsters.push({id:128+i,kind,x,y,z,a,walk:.8,phase:1,age:1.4,spawn:0,hurt:0,wind:0,windTotal:1,height:giant.height,giant})
   });
   const x=-586,y=60,z=532,yaw=-.018,pitch=-.14,side=4.9,back=22.8;
   const X=x+cos(yaw)*side+sin(yaw)*back,Y=y-10,Z=z+sin(yaw)*side-cos(yaw)*back;
   sim=17.95;Object.assign(player,{x:X,y:Y,z:Z,a:yaw,p:pitch});
   setHour(17.65,true);BasinRain.choose(1);modeCam=0;
   const ride={x:X,y:Y,z:Z,a:-1.175-yaw,age:sim,fireYaw:.275,firePitch:.245,breath:.54,phase:2,
     height:DragonArt.flightSize,mount:true,ridden:true,airborne:1,clearance:89,speed:.91,first:false,
     flight:{at:1.28,rise:-.02,glide:.13,bank:.236,trail:.236*.78,cruise:.9}};
   drawFires=()=>{debris();DragonArt.draw(ride)};
   director={cam:V(x,y,z),tar:V(x+sin(yaw)*100,y+Math.tan(pitch)*100,z-cos(yaw)*100),fov:49,t:0,cinema:true};
   window.posterCamera=director;camera.fov=director.fov;shadowDirty=reflectDirty=true;
   display(.016);display(.016);
   const screen=p=>p.clone().project(camera).toArray().slice(0,2).map(v=>+v.toFixed(2));
   return {cast:monsters.length,rider:screen(V(X,Y+10.67,Z)),head:screen(DragonArt.features(ride).a),gl:renderer.getContext().getError()}
 }
 return {portrait,start,pose,prepareFlight,fallState,filming}

})();
