// Original Tianfu fleet. Local -Z is forward. Body templates are baked once per style.
// Distances in scene units, angles in radians. All animation is evaluated from the simulation.
const Motor=(()=>{
 const spec=[];
 function define(id,name,color,w,h,d,axle,track,speed,accel,steer,hull,mass,r,tyre,smokeX,smokeY,smokeZ,accent){
   spec[id]={name,color,w,h,d,axle,track,speed,accel,steer,hull,mass,r,tyre,smokeX,smokeY,smokeZ,accent};
 }
 define(4,'山雀越野',0xfab339,1.989,2.059,4.91,2.96,1.661,23.7,14.3,1.03,141,1.26,0.424,0.307,.66,1.27,-1.38,0x172b39);
 define(5,'楔光 GT',0xf15b28,1.994,1.247,4.679,2.713,1.672,34.5,19.8,1.08,79,.87,0.358,0.282,.57,.97,1.55,0x242631);
 define(6,'澜影 V',0x078fed,2.002,1.295,4.787,2.757,1.674,37.5,18.8,.99,91,.97,0.366,0.287,.53,1.03,1.53,0x12245d);
 define(7,'云岭 SUV',0xd6dfdf,1.993,1.754,5.032,2.984,1.667,25.4,12.9,.94,137,1.38,0.396,0.266,.71,1.28,-1.48,0x283544);
 define(8,'天府公交',0x13b391,2.61,3.28,8.12,4.56,2.13,16.4,8.9,.704,207,2.74,.491,.346,.75,2.76,3.57,0x164858);
 define(9,'岩爪挖掘机',0xfcb11b,2.71,3.93,5.91,3.21,2.02,10.7,8.7,1.04,205,2.63,.423,.635,-.705,1.91,1.14,0x373d43);
 define(10,'护川救援车',0x607a50,2.79,2.68,6.14,4.43,2.31,21.7,12.1,.85,256,2.48,.498,.395,.74,2.02,1.99,0x2f503d);
 define(11,'雷阵履带战车',0x476384,3.08,2.57,5.67,4.31,2.33,16.3,11.5,.911,312,3.11,.464,.71,.81,1.52,1.86,0x21334b);
 define(12,'锦川警车',0xf2f5f2,1.938,1.712,4.971,2.911,1.631,30.1,16.9,1.062,132,1.14,0.358,0.251,.56,.976,-1.667,0x16385f);
 define(13,'青禾救护车',0xf2f6ed,2.32,2.831,5.91,3.42,1.986,24.4,12.575,.919,158,1.54,.437,.308,.598,1.222,-2.314,0x078a96);
 define(14,'赤岸消防车',0xe13730,2.72,3.796,7.172,4.25,2.271,18.1,10.5,.764,237,2.84,.523,.397,.794,2.735,-1.784,0xffcf47);
 const P=-1,ACC=-2,HL=-3,TL=-4,BEACON=-5;
 const ink=0x17232f,coal=0x0c161e,rubber=0x24303a,glass=0x172f45,silver=0xa9bdc9,steel=0x556676,white=0xf4f5eb,
       amber=0xffb13a,brick=0xdd4834,cyan=0x48e7ff,gold=0xf5a134;
 const root=M(),aux=M(),tmp=M(),tread=M(),part=M(),cache=[],both=[-1,1];
 // Sorted by distance tier. Nobody else shares the scratch matrices.
 let target;
 function start(id){target=cache[id]=[[],[],[]]}
 function bake(l,x,y,z,w,h,d,c,id=5,a=0,p=0,r=0,cyl=false){
   const record={m:trs(M(),x,y,z,w,h,d,a,p,r),c,id,cyl};
   for(let i=0;i<=l;i++)target[i].push(record)
 }
 function core(...v){bake(2,...v)}
 function cut(...v){bake(1,...v)}
 function pin(...v){bake(0,...v)}
 function disc(x,y,z,w,h,d,c,id=5,a=0,p=0,r=0,l=1){bake(l,x,y,z,w,h,d,c,id,a,p,r,true)}
 function plate(y,z,face=1,wide=.48){
   pin(0,y,z,wide+.082,.202,.051,coal);
   pin(0,y,z+.031*face,wide,.148,.019,0x2163a1);
   pin(-.15*face,y,z+.045*face,.076,.071,.015,0xf4efcb);
   pin(.047*face,y,z+.045*face,wide*.462,.042,.015,0xe4f4ff)
 }
 function light(x,y,z,w,h,d,rear=false,ang=0,roll=0){
   cut(x,y,z,w,h,d,rear?TL:HL,7,ang,0,roll)
 }
 function vents(x,y,z,w,h,d,count,col=ink){
   for(let i=0;i<count;i++)pin(x,y,z+d*((i+.5)/count-.5),w,h,d*.48/count,col)
 }
 /* @include vehicles/models/passenger-cars.js */
 /* @include vehicles/models/utility.js */
 /* @include vehicles/models/emergency.js */
 /* @include vehicles/models/animation.js */
 function draw(c,lod=-1){
    const id=c.style,s=spec[id];if(!s||c.dead)return;
    const eye=camera.position;
    const d=(eye.x-c.x)**2+(eye.y-c.y)**2+(eye.z-c.z)**2;
    const level=lod>=0?min(2,floor(lod)):c===vehicle||d<60*60?0:d<162*162?1:2;
    pose(c);
    const hp=StreetDamage.mask(c)?1:(c.hullMax||c.dmg!=null)?hullRatio(c):1;
    const k=hp<.29?.59:hp<.53?.78:hp<.77?.915:1;
    const paint=tint(c.color??s.color,k),accent=tint(s.accent,k);
    const pieces=cache[id][level];
    const h=typeof GaragePlus!=='undefined'?GaragePlus.skin(id,level,pieces):null;
    const blink=id>=12&&hp>.21&&c.siren!==false?floor(sim*4.12)%2:-1;
    for(let i=0;i<pieces.length;i++){
      if(h&&h.remove[i])continue;
      const p=pieces[i],col=p.c,tex=p.id;
      let color=col;
      if(col===P)color=paint;
      else if(col===ACC)color=accent;
      else if(col===HL)color=hp<.33&&p.m.elements[12]>.03?0x474442:c.light>0?0xffcd6e:0xfffae2;
      else if(col===TL)color=c.brake>0?0xff5034:hp<.29?0x822b24:0xdd2833;
      else if(col===BEACON)color=sin(sim*9)>.12?0xffc331:0xbf581e;
      else if(col===guardRed)color=blink===0?0xff482d:0x872333;
      else if(col===guardBlue)color=blink===1?0x379fff:0x143c87;
      else if(col===signal)color=blink===0?0xffffd2:0x883c24;
      (p.cyl?wheel:dyn).add(part.multiplyMatrices(root,p.m),color,tex)
    }
    if(id===9||id===11){for(let side of both)trackAt(c,s,side,level,id,hp)}
    else if(!h){
      if(id===14)for(let side of both)wheelAt(c,s,side,.439,.7195,level,id,hp);
      const n=id===10?4:2;
      for(let side of both)for(let i=0;i<n;i++)wheelAt(c,s,side,i*2/(n-1)-1,i/(n-1),level,id,hp)
    }
    if(id===14)sprayHead(c,level,paint);
    if(id===8&&!h)busDoors(c,level,hp);
    if(id===9)armPose(c,paint,level,true);
    if(id===10||id===11||id===5)flash(c,id,level,hp);
    if(h)GaragePlus.heavyMotion(c,h,level,hp);else rider(c,id,level);
    door(c,id,paint,level);
    scars(c,s,id,hp,level)
 }
 return {draw,spec,tip,nozzle,pivot}
})();

