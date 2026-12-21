// Three-wheelers live at market stalls and taxi ranks, never in a shop
// or a random-traffic pool. The zone lease owns the same driver and cargo
// that a pedestrian sees at the kerb. Borrowing moves that car to MotorNet.
const StreetTrikes=(()=>{
 const taxi=c=>c?.style===37,cargo=c=>c?.style===36;
 const payload=id=>Number(/^ctv\.([1-4])\./.exec(id)?.[1])||4;
 const owned=new Map(),pause=new Map();
 let next=0,sim=0;
 const distance2=(p,x,z)=>(p.x-x)**2+(p.z-z)**2;
 const stands=[
   // Legacy local roads. Each address is a point on a traffic lane.
   ['远大购物中心 A 馆',-404.75,1131.84,-2.41304],
   ['远大购物中心 B 馆',-513.41,1249.72,1.54013],
   ['成都 SKP 南街',-474.39,-2890.38,-1.55434],
   ['软件园南路',-98,240,-1.67489],
   // City extension. Snap to a low-speed road, outside the driving lane.
   ['三利广场爱琴海',-658,5330],
   ['天府和悦广场',1027,5791],
   ['天府大悦城',1206,11697],
   ['华阳正北中街',-1334,2983]
 ].map(([title,x,z,a],i)=>({title,x,z,a,i}));
 const moving=r=>r.kind===2||r.kind===3;
 function reset(){next=sim=0;owned.clear();pause.clear()}
 function clear(x,z,a,style,driver=null){
   const f=drivingProfiles[style],si=sin(a),co=cos(a);
   if(!f||!Number.isFinite(x+z+a))return false;
   const r=f.w*.514;
   for(const off of [0,f.d*.49-r,r-f.d*.49]){
     const X=x+off*si,Z=z-off*co;
     if(abs(contactY(X,Z,0))>.19||overWater(X,Z)||obAt(X,.012,Z,r,f.h,.19))return false
   }
   for(const b of cars){
     if(b.dead||abs(b.y)>2.6||distance2(b,x,z)>81)continue;
     const dx=b.x-x,dz=b.z-z,skew=abs(sin(b.a-a));
     if(abs(dx*co+dz*si)<(f.w+b.def.w+skew*b.def.d)*.5+.21&&
       abs(dx*si-dz*co)<(f.d+b.def.d+skew*b.def.w)*.5+.31)return false
   }
   if(!vehicle&&abs(player.y)<2.5&&distance2(player,x,z)<(f.d*.5+.46)**2)return false;
   if(Online.active)for(const p of Online.peers.values())
     if(abs(p.y)<2.5&&distance2(p,x,z)<(f.d*.5+.46)**2)return false;
   for(const n of crowd)if(n!==driver&&!n.seated&&abs(n.y)<2.3&&distance2(n,x,z)<(f.d*.5+.19)**2)return false;
   for(const v of parkedRigs)if(!v.dead&&abs(v.y)<4.2&&distance2(v,x,z)<(1.94+(v.def?.d??8)*.5)**2)return false;
   return true
 }
 function release(c){
   if(c===vehicle||c.motorId||c.motorHold||c.motorRemote||c.streetMirror||c.passenger||Takeover.involves(c))return false;
   if(c.streetId)FleetNet.retire(c);
   if(nearCar===c)nearCar=null;
   if(c.driver?.seated){const n=crowd.indexOf(c.driver);if(n!==-1)crowd.splice(n,1)}
   const i=cars.indexOf(c);if(i!==-1)cars.splice(i,1);
   c.driver=null;c.dead=true;owned.delete(c.trikeID);
   return true
 }
 function available(id){
   return !owned.has(id)&&!pause.has(id)&&(!Online.active||Online.connected&&ZoneNet.ready&&FleetNet.bayOpen(id))
 }
 function driverLook(c,source){
   const d=c.driver;if(!d)return;
   const seed=Array.from(c.trikeID).reduce((n,v)=>(n*31+v.charCodeAt(0))%10000001,17);
   Object.assign(d,{x:c.x,y:c.y,z:c.z,a:c.a,seated:true,variant:seed%6,styleId:seed,
    jobStyle:cargo(c)?3:1,skin:0xf3c18f,hair:0x261c19,pants:0x293342,
    palette:[0x336488,0x44805f,0xd59b4e,0x607196,0x739ec0][seed%5]});
   if(source){
     for(const k of ['name','jobStyle','palette','skin','hair','pants','variant','role','folk','vendor','lookStyle'])
       if(source[k]!=null)d[k]=source[k];
     d.styleId=source.styleId??source.walkId??source.id??seed
   }
 }
 function spawn(id,x,z,a,style,color,r,actor=null){
   if(!available(id)||Online.active&&!ZoneNet.owns(x,z)||!clear(x,z,a,style,actor))return null;
   const c=addCar(x,z,a,color,style,moving(r),r.kind!==1);
   c.y=contactY(x,z,0);c.sp=c.bot?4.6:0;
   c.trikeID=id;c.trikeRoute=r;
   if(style===36){c.cargo=payload(id);c.cargoLevel=r.kind===1?0:1}
   driverLook(c);
   if(Online.active&&!FleetNet.spawn(c,id)){release(c);return null}
   owned.set(id,c);
   return c
 }
 function vendor({id,x,z,a,driver,cargo}){
   if(!Number.isSafeInteger(id)||id<=0||Online.arena)return null;
   const kind=[1,2,3].includes(cargo)?cargo:4,key='ctv.'+kind+'.'+id.toString(36);
   const old=owned.get(key);
   if(old)return old.trikeRoute?.kind===1&&!old.dead&&!old.streetMirror?old:null;
   return spawn(key,x,z,a,36,[0,0x3883a4,0x3a9494,0x3471a9,0xa94d43][kind],{kind:1,x,z},driver)
 }
 function cancel(c){
   return !!c&&c.trikeRoute?.kind===1&&!c.dead&&c.lastTaken==null&&release(c)
 }
 function depart(c,source){
   if(!c||c.dead||c.streetMirror||c.motorId||c===vehicle||c.lastTaken!=null||c.trikeRoute?.kind!==1||Takeover.involves(c))return false;
   // The market actor may be destroyed as soon as this returns. Copy only
   // his appearance, never his pedestrian id, walking path or stall AI.
   c.driver=civilian(c.x,c.z,null,true);driverLook(c,source);
   c.cargoLevel=1;c.bot=true;c.sp=0;
   let best=0,target={kind:2,x:c.x+sin(c.a)*2,z:c.z-cos(c.a)*2};
   for(const turn of [0,.19,-.19,.39,-.39,.69,-.69]){
     const a=c.a+turn;
     for(let i=1;i<=49;i++){
       const x=c.x+sin(a)*i,z=c.z-cos(a)*i;
       if(overWater(x,z)||abs(contactY(x,z,0))>.25||obAt(x,.02,z,.75,1.74,.19))break;
       if(i>3&&i-abs(turn)*10>best){
         best=i-abs(turn)*10;
         target={kind:2,x:x-sin(a)*1.62,z:z+cos(a)*1.62}
       }
     }
   }
   c.trikeRoute=target;
   return true
 }
 // Route subtype 3 uses at most nine numbers, even during a lease handover.
 // Cargo type survives a public-car takeover in its stable street id.
 function row(c){
   const r=c.trikeRoute,d=c.driver;
   if(!r||r.kind!==1&&!d?.seated)return [0];
   return [3,r.kind,round(100*clamp(c.cargoLevel??1)),round(r.x*100)/100,round(r.z*100)/100,
      d?.palette||0,d?.skin||0,d?.variant||0,Number.isSafeInteger(d?.styleId)&&abs(d.styleId)<1e10?d.styleId:0]
 }
 function sync(c,m){
   const id=m[0];if(cargo(c))c.cargo=payload(id);
   if(m[17]!==3||m.length!==27||![1,2,3,4].includes(m[18])||!/^ct[vqr]\./.test(id)){
     owned.delete(id);c.trikeRoute=null;
     if(cargo(c))c.cargoLevel=1;
     return
   }
   c.trikeID=id;c.trikeRoute={kind:m[18],x:m[20],z:m[21]};
   if(cargo(c))c.cargoLevel=clamp(m[19]/100);
   if(c.driver){
     driverLook(c);
     Object.assign(c.driver,{palette:m[22],skin:m[23],variant:m[24],styleId:m[25]})
   }
 }
 function resume(c){
   if(!c.trikeRoute)return;
   owned.set(c.trikeID,c);
   c.bot=!!c.driver?.seated&&moving(c.trikeRoute)
 }
 function drive(c,t){
   const r=c.trikeRoute;
   if(!c.driver?.seated||!moving(r)){c.bot=false;return true}
   const service=r.kind===3&&!r.z,side=Math.sign(r.x);
   const z=service?c.z-side*7:r.z,x=service?avenueX(z)+side*27.9:r.x;
   const dx=x-c.x,dz=z-c.z,dist=hypot(dx,dz);
   if(service?z<north+13||z>coast-13:dist<1.5||dx*sin(c.a)-dz*cos(c.a)<.1){
     r.kind=4;c.bot=false;c.brake=.4;c.sp=0;return true
   }
   const yaw=ang(c.a,atan2(dx,-dz));
   c.a+=clamp(yaw,-1.18*t,1.18*t);
   c.turn=clamp(yaw,-.47,.47);
   r.speed=min(cargo(c)?5.89:8.92,service?9:sqrt(6*max(0,dist-1)));
   const reach=1.6+c.sp*.62,X=c.x+sin(c.a)*reach,Z=c.z-cos(c.a)*reach;
   if(overWater(X,Z)||abs(contactY(X,Z,c.y)-c.y)>.31||obAt(X,c.y,Z,.695,1.61,.26))return true;
   return Junctions.stop(c,t)
 }
 const road=s=>s.k>=4&&s.k<=6&&!s.inside&&!s.r.link&&!s.taper&&!s.y&&!s.dy&&
   s.len>24&&s.r.kind!=='pedestrian'&&s.half>=1.96&&!s.r.name.includes('公交');
 function rank(b){
   const n=b.a==null?CDRoads.nearest(b.x,b.z,0,34,road):null;
   if(!n&&b.a==null)return;
   const s=n?.s,a=n?n.a:b.a,si=sin(a),co=cos(a);
   const u=n?(n.x-s.a[0])*si-(n.z-s.a[1])*co:0;
   const shifts=n?[s.half+1.66,s.half+3.31]:[2.41,3.72,1.52,-2.46];
   for(let j=0;j<3;j++){
     const id='ctq.'+b.i+'.'+j;
     if(!available(id))continue;
     const style=j===2?1:37;
     let ready=false;
     for(const shift of shifts){
       for(const offset of [0,12,-12,23,-23]){
         const v=(1-j)*4.8+offset;
         if(n&&(u+v<3.7||u+v>s.len-3.7))continue;
         const x=(n?.x??b.x)+si*v+co*shift,z=(n?.z??b.z)-co*v+si*shift;
         if(spawn(id,x,z,a,style,[0xaf2c33,0xf0eee2,0x549a6d][j],{kind:4,x,z})){ready=true;break}
       }
       if(ready)break
     }
   }
 }
 function cruise(p){
   if(p.z>north+50&&p.z<coast-50&&abs(p.x-avenueX(p.z))<144){
     for(const side of [-1,1]){
       const block=round(p.z/248),id='ctr.a'+block+'.'+side;
       if(!available(id)||Array.from(owned.values()).some(c=>taxi(c)&&c.trikeRoute?.kind===3&&!c.trikeRoute.z&&
          c.trikeRoute.x===side&&distance2(p,c.x,c.z)<210**2))continue;
       const z=p.z+side*(side===1?62:88),x=avenueX(z)+side*27.9;
       if(z>north+15&&z<coast-15)spawn(id,x,z,atan2(avenueX(z-6*side)-avenueX(z),6*side),37,side===1?0xb72e32:0xe6e3d8,{kind:3,x:side,z:0})
     }
     return
   }
   const n=CDRoads.nearest(p.x,p.z,0,83,s=>road(s)&&s.len>69&&s.half>=2.5&&s.half<=5.6);
   if(!n)return;
   const {s}=n,id='ctr.s'+s.netIndex;
   if(!available(id))return;
   const u=(n.x-s.a[0])*s.co+(n.z-s.a[1])*s.si;
   const side=s.r.oneway||u>s.len*.5?1:-1;
   const start=side>0?max(5,u-73):min(s.len-5,u+73),end=side>0?s.len-6:6;
   if(abs(u-start)<18||abs(end-start)<40)return;
   const at=t=>({x:s.a[0]+s.co*t-s.si*side*(s.half-1.14),z:s.a[1]+s.si*t+s.co*side*(s.half-1.14)});
   const q=at(start);
   spawn(id,q.x,q.z,atan2(s.co*side,-s.si*side),37,s.netIndex%2?0xaf2c33:0xf0eee2,{kind:3,...at(end)})
 }
 function tick(dt){
   sim+=dt;
   if((next-=dt)>0||!player||Online.arena||!CDRoads.active)return;
   next=.51;
   const p=vehicle||player;
   for(const [id,t] of pause)if(t<sim)pause.delete(id);
   for(const [id,c] of owned){
     if(!c.trikeRoute||c.dead||!cars.includes(c)||c.streetMirror||c.motorId||c===vehicle||c.lastTaken!=null||c.motorRemote){
       owned.delete(id);pause.set(id,sim+127);continue
     }
     if(distance2(p,c.x,c.z)<224**2||c.trikeRoute.kind===1||c.hull<c.hullMax||c.tagged||c.passenger||Takeover.involves(c))continue;
     if(Online.active&&(!ZoneNet.local(id)||Array.from(Online.peers.values()).some(o=>distance2(o,c.x,c.z)<224**2)))continue;
     if(release(c))pause.set(id,sim+44)
   }
   if(Online.active&&(!ZoneNet.ready||!Online.connected)||race)return;
   for(const b of stands)if(distance2(p,b.x,b.z)<153**2)rank(b);
   cruise(p)
 }
 return {cargo,taxi,payload,stands,vendor,depart,cancel,row,sync,resume,tick,reset,drive}
})();
