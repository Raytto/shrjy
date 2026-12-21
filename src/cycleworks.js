// CYCLEWORKS START — ground styles 15 and 16. Forward is -Z, right is +X.
// The two colourways share the rack bike's dimensions and accents.
const cycleSpec={
 name:'锦江共享单车',color:0x1aced3,w:.674,h:1.446,d:1.702,axle:1.052,track:.167,
 speed:7.78,accel:4.92,steer:1.213,hull:48,mass:.386,r:.32,tyre:.062,
 smokeX:-.114,smokeY:.44,smokeZ:.381,accent:0xffb634
};
const scooterSpec={
 name:'桔风电动踏板车',color:0xf15d43,w:.818,h:1.478,d:1.953,axle:1.302,track:.244,
 speed:14.22,accel:8.73,steer:1.137,hull:73,mass:.614,r:.266,tyre:.151,
 smokeX:-.16,smokeY:.58,smokeZ:.502,accent:0xffefd5
};
const CycleWorks=(()=>{
 const coal=0x192939,ink=0x101925,iron=0x293b46,rubber=0x242e37,grip=0x172128,
   steel=0x5a6d78,alloy=0x93adba,ice=0xc2d2d5,cream=0xffefd5,white=0xf6fbf8,
   red=0xf24c35,aqua=0x65e9ef,gold=0xffb634,brick=0xbb3f2e,mint=0x1aced3,
   navy=0x143554,slate=0x304c5f,lens=0x2a536b,reflector=0xfff5cd,
   P=-1,ACC=-2,BRAKE=-3,BEAM=-4,DISPLAY=-5;
 const root=M(),bar=M(),rotor=M(),torso=M(),head=M(),aux=M(),part=M(),posture=M();
 const local=V(),sides=[-1,1],plan=[[],[]],state=new WeakMap();
 let tread=null,records=[],branch=0,pivot=0;
 const cover=(c,k)=>((k*(c>>16)|0)<<16)|((k*((c>>8)&255)|0)<<8)|(k*(c&255)|0);
 function block(l,x,y,z,w,h,d,col,id=5,a=0,p=0,r=0,disk=false){
    const m=trs(M(),x,y,z-pivot,w,h,d,a,p,r);
    records.push({l,m,col,id,branch,disk})
 }
 const near=(...a)=>block(0,...a),mid=(...a)=>block(1,...a),core=(...a)=>block(2,...a);
 function beam(l,x,y,z,X,Y,Z,w,h,col,id=5){
    const u=X-x,v=Y-y,t=Z-z,d=hypot(u,v,t);
    block(l,x+u*.5,y+v*.5,z+t*.5,w,h,d+.004,col,id,atan2(u,t),-atan2(v,hypot(u,t)))
 }
 function span(m,x,y,z,X,Y,Z,w,h,col,id=5,overlap=.009){
    const u=X-x,v=Y-y,t=Z-z;
    model(m,x+u*.5,y+v*.5,z+t*.5,w,h,hypot(u,v,t)+overlap,col,id,atan2(u,t),-atan2(v,hypot(u,t)))
 }
 function mount(which,z=0){branch=which;pivot=z}
 function initialize(){
    // A single open 22-sided ring mesh serves every near tyre and every rim. Its
    // aperture, bevelled shoulder and flat normals keep the spokes and frame readable.
    const g=new T.BufferGeometry(),pos=[],norm=[],uv=[],idx=[];
    const sides=22,section=[[-.5,.849],[-.5,.952],[-.354,1],[.354,1],[.5,.952],[.5,.849]];
    const point=(s,a)=>[s[0],s[1]*cos(a),s[1]*sin(a)];
    const n=V(),u=V(),v=V();
    for(let i=0;i<sides;i++){
       const a=(i-.5)*TAU/sides,b=(i+.5)*TAU/sides;
       for(let j=0;j<section.length;j++){
          const p=section[j],q=section[(j+1)%section.length];
          const A=point(p,a),B=point(p,b),C=point(q,b),D=point(q,a);
          u.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]);
          v.set(D[0]-A[0],D[1]-A[1],D[2]-A[2]);
          n.crossVectors(u,v).normalize();
          const k=pos.length/3;
          pos.push(...A,...B,...C,...D);
          for(let j=0;j<4;j++)norm.push(n.x,n.y,n.z);
          uv.push(0,0,0,1,1,1,1,0);idx.push(k,k+1,k+2,k+2,k+3,k)
       }
    }
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));
    g.setAttribute('normal',new T.BufferAttribute(new Float32Array(norm),3));
    g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
    g.setIndex(idx);tread=new Batch(g,384,true);
    records=plan[0];mount(0);bicycle();
    records=plan[1];mount(0);moped();
    records=insulated;mount(0);deliveryCase();
    for(const a of plan)a.sort((u,v)=>v.l-u.l);
    records=null
 }
 const bikePivot=-.347,scootPivot=-.476;

 /* @include vehicles/cycles/bicycle.js */

 /* @include vehicles/cycles/moped.js */
 /* @include vehicles/cycles/food-box.js */

 /* @include vehicles/cycles/wheels-and-pedals.js */
 /* @include vehicles/cycles/rider.js */

 function draw(c){
    if(!c||c.style!==15&&c.style!==16)return false;
    if(c.dead)return true;
    if(!tread)initialize();
    const e=c.style===16,hero=c===vehicle,first=hero&&modeCam;
    // In a one-seat pickup the camera still tracks the customer's bike,
    // but the customer followed on a separate scooter after handing it over.
    const driver=c.motorPeople?.[0],hired=driver?.paidCab&&c.motorSeat>0;
    const rider=hired?driver:hero?player:Takeover.leaving(c)?null:driver||c.driver,back=e?c.passenger:null;
    const eye=camera.position,d=(eye.x-c.x)**2+(eye.y-c.y)**2+(eye.z-c.z)**2;
    const level=hero?0:d>59*59||dyn.mesh.count>dyn.cap-460||wheel.mesh.count>wheel.cap-52||tread.mesh.count>tread.cap-10?2:d>20*20?1:0;
    const speed=abs(c.sp||0),park=!rider&&speed<.451;
    const travel=Number.isFinite(c.tyrePhase)?c.tyrePhase:-(c.trip||0)/(e?scooterSpec.r:cycleSpec.r);
    const brake=clamp((c.brake||0)*6.11);
    const load=!e&&rider&&!brake?(c.engineLoad??1):0;
    const rest=c.grounded===false?0:clamp(1-speed*1.337);
    let s=state.get(c);
    if(!s){
       s={last:sim,angle:.965-.328*travel,travel,rest,load};
       state.set(c,s)
    }
    const t=sim-s.last;
    if(t<0||t>.59){s.rest=rest;s.load=load;s.angle=.965-.328*travel}
    else if(t>0){
      s.rest=damp(s.rest,rest,13.4,t);
      s.load=damp(s.load,load,9,t);
      // Freewheel: when coasting the cranks settle while the rims keep rolling.
      const driven=((!hero||hired)&&rider||c.bot)&&!brake?1:s.load;
      s.angle=(s.angle-.328*(travel-s.travel)*driven)%TAU;
      if(s.load<.11&&hero&&speed>1.24)s.angle+=ang(s.angle,sin(s.angle)>0?HPI:-HPI)*min(1,t*4.1)
    }
    s.last=sim;s.travel=travel;
    const turn=clamp(c.turn||0,-.534,.534)*(park?.374:1);
    const carve=turn*clamp(speed/(e?9.6:6.02))*(e?.589:.494);
    const roll=clamp((c.roll||0)*.562+carve+(park?.072:!rider?0:.037*s.rest),-.379,.379);
    const pitch=c.pitch||0;
    trs(root,c.x,c.y,c.z,1,1,1,-(c.a||0),pitch,roll);
    if(c.valetScale!=null)root.scale(sc.setScalar(c.valetScale*(1-.54*c.valetFold)));
    bar.multiplyMatrices(root,trs(aux,0,0,e?scootPivot:bikePivot,1,1,1,turn));
    const hp=c.hullMax>0?clamp(c.hull/c.hullMax):clamp(1-(c.dmg||0)/26),shade=hp<.29?.54:hp<.53?.747:hp<.77?.877:1;
    const f=e?scooterSpec:cycleSpec;
    const paint=cover(c.color??f.color,shade);
    const lights=hp>.29&&(!!rider||uniforms.cycle.value.z>.277);
    const rows=plan[+e];
    const detail=!level&&typeof GaragePlus!=='undefined'?GaragePlus.cyclePlan(e,rows):null;
    for(let j=0;j<rows.length;j++){
       const p=rows[j];if(level>p.l)break;
       if(detail&&detail.masked[j])continue;
       let color=p.col,id=p.id;
       if(color===P)color=paint;
       else if(color===ACC)color=cover(f.accent,shade);
       else if(color===BEAM){color=lights?reflector:hp>.29?ice:steel;id=lights?7:5}
       else if(color===BRAKE){color=brake>.2?0xff321c:lights?red:brick;id=lights||brake>.2?7:5}
       else if(color===DISPLAY){color=rider&&hp>.24?aqua:ink;id=rider&&hp>.24?7:5}
       (p.disk?wheel:dyn).add(part.multiplyMatrices(p.branch?bar:root,p.m),color,id)
    }
    if(detail)GaragePlus.cycleParts(detail,root,bar,c,hp,paint);
    if(c.mods?.stripe&&level<2)for(const k of sides){
       const accent=c.mods.stripe===1?0xfff1ca:0x182231;
       if(e){
          model(root,k*.261,.63,.361,.014,.07,.686,accent,5,0,-.049);
          model(root,k*.261,.558,.36,.013,.019,.648,accent,5,0,-.049)
       }else{
          model(root,k*.048,.53,-.184,.012,.063,.465,accent,5,0,.774);
          model(root,k*.034,.742,-.065,.009,.035,.338,accent,5,0,.045)
       }
    }
    if(e&&c.foodBox===true)showDeliveryCase(level,hp,brake,back);
    wheelSet(c,e,false,level,paint,travel);wheelSet(c,e,true,level,paint,travel);
    if(!e)cranks(s.angle,level);
    if(level<2){
       if(park){
          const x=e?-.295:-.242,z=e?.361:.367;
          span(root,e?-.129:-.053,e?.258:.312,e?.247:.204,x,.036,z,.028,.037,ink);
          model(root,x,.033,z,.066,.029,.101,iron)
       }
       if(brake>.19&&rider&&hp>.27){
          if(e)model(root,0,.693,.955,.373,.021,.021,0xffb153,7);
          else model(root,0,.651,.774,.123,.026,.021,0xff9934,7)
       }
       if(e){
          for(let k of sides){
             const active=turn*k<-.083&&sin(sim*9.411)>0&&hp>.22;
             if(active){
                model(bar,k*.214,.988,-.151,.083,.054,.041,gold,7);
                model(root,k*.243,.677,.911,.08,.06,.054,gold,7)
             }
          }
       }
       if(hp<.77){
          if(e)model(root,.278,.614,.313,.048,.041,.252,ink,4,0,-.243);
          else model(bar,-.177,.827,-.223,.028,.038,.219,iron,4,0,.347);
          if(hp<.53)model(root,e?.259:.086,e?.504:.664,e?.319:.562,.081,.072,.213,steel,4,0,.294);
          if(hp<.29)model(bar,0,e?1.047:.854,e?-.236:-.463,e?.256:.118,e?.116:.064,.027,coal,4,0,0,.073)
       }
    }
    if(rider)cyclist(rider,e,false,level,s,s.angle,turn,speed,first,park,brake);
    if(back&&!first)cyclist(back,true,true,level,s,s.angle,turn,speed,false,false,brake);
    return true
 }
 return {draw}
})();
function drawCycle(c){return CycleWorks.draw(c)}
// CYCLEWORKS END
