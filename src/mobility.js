// Manual vehicle recovery. No world edits or AI teleports. Remembered positions
// and search results are hints only: all surfaces and occupants can change.
const VehicleAssist=(()=>{
 const LAND=1,HILL=2,DECK=3,TUNNEL=4,BOAT=5,METRO=6;
 const hull={w:2.84,d:5.74,h:1.94,track:1.95,axle:3.6};
 const trail=[];
 let car=null,anchorX=0,anchorZ=0,delay=0,hold=0,dir=1,scan=null,spot=null,age=0,check=0,latest=0;
 const active=c=>!!(c&&!race&&!c.dead&&!c.motorRemote&&c.motorEnergy!==0&&c.hull>0&&(c.rig?c.support===1:c.def));
 const dist=(p,q)=>hypot(p.x-q.x,p.z-q.z);
 function forget(c=null){
   car=c;trail.length=0;delay=hold=age=check=latest=0;scan=spot=null;
   if(c){anchorX=c.x;anchorZ=c.z}
 }
 // Locate the current road layer, avoiding the roofs of parallel lanes.
 function layer(c){
   if(c.rig)return BOAT;
   if(CDTerrain.metro(c.x,c.y,c.z))return METRO;
   if(c.x<west||c.x>=east)return HILL;
   if(c.z<coast){
      const bore=c.y<-.12?tunnelLevel(c.x,c.z):null;
      if(bore!=null&&abs(bore-c.y)<1.48)return TUNNEL;
      if(c.y>.11&&abs((deckBrowser(c.x,c.z,c.y+1.25)??-20)-c.y)<.79)return DECK
   }
   return LAND
 }
 function deck(x,z,y,under){
    const blocks=viaCells.get(dkHash(x,z));if(!blocks)return null;
    let valid=false;
    for(const b of blocks){
       if(b.below!==under||b.width<7.5)continue;
       const px=x-b.x,pz=z-b.z,k=px*b.co+pz*b.si,v=abs(pz*b.co-px*b.si);
       if(abs(k)>b.half+b.ext||v>b.width*.5-.94||abs(y-b.y-k*b.grade)>.21)continue;
       if(b.panels[0]?.via==='tianfu'){
          if(v<2.52||v>29.8||abs(v-19.42)<2.55)continue
       }else if(b.width>20&&v<(under?2.49:.62))continue;
       valid=true;break
    }
    return valid
 }
 function road(x,z,k,ref){
    if(x<CDTerrain.left+1||x>CDTerrain.right-1||z<CDTerrain.top+1||z>CDTerrain.bottom-1)return null;
    const w=currentAt(x,z).h;
    if(k===BOAT)return overWater(x,z)||w>.32?w+.024:null;
    let y;
    if(k===METRO){
       const cap=ref+1.31;
       y=CDRoads.support(x,z,ref,1.31)??CDRoads.deck(x,z,cap)??CDRoads.ground(x,z,cap);
       if(y==null||abs(y-ref)>1.31||!CDRoads.onRoad(x,z,y)&&!CDRoads.inTube(x,y,z))return null
    }else if(k===HILL){
       if(!Peak.roadAt(x,z))return null;
       y=groundAt(x,z);
    }else if(k===DECK||k===TUNNEL){
       const under=k===TUNNEL;
       y=deckBrowser(x,z,ref+1.31,under);
       if(y===null||!deck(x,z,y,under)||abs(y-ref)>1.31)return null
    }else{
       if(z>=coast){
          if(overWater(x,z))return null;
          y=groundAt(x,z)
       }else{
          if(!paved(x,z))return null;
          y=0
       }
    }
    // Avoid flood water, jump ramps, rubble and newly missing panels.
    if(!Number.isFinite(y)||y<=Peak.floorY+.02||w>.23&&w>y+.14||abs(contactY(x,z,y)-y)>.094)return null;
    return y
 }
 function remember(c,t){
    delay-=t;
    if(delay>0||c.grounded===false||abs(c.vy)>.88)return;
    delay=.208;
    const p=trail.at(-1);if(p&&dist(c,p)<3.35)return;
    const k=layer(c),y=road(c.x,c.z,k,c.y);
    if(y===null||abs(y-c.y)>.26)return;
    if(trail.length>=14)trail.shift();
    trail.push({x:c.x,z:c.z,y,a:c.a,k})
 }
 // Conservative swept clearance for the original car plus the short pull-away.
 function occupied(c,f,x,y,z,si,co,run){
    const side=f.w*.5+.32,length=f.d*.5+.28;
    const test=(o,w,d,h,move)=>{
       if(o===c||o.dead||o.seated||o===c.passenger||o===c.driver||o.y>y+f.h+.52||o.y+h<y-.38)return false;
       const dx=o.x-x,dz=o.z-z;
       if(abs(dx)>length+run+19||abs(dz)>length+run+19)return false;
       const a=o.a||0,ca=cos(a),sa=sin(a),u=abs(co*ca+si*sa),v=abs(co*sa-si*ca);
       let r=dx*co+dz*si,l=(dx*si-dz*co)*dir;
       let sx=0,sz=0;
       if(move){
          const vx=sa*(o.sp||0)+(o.vx||0),vz=-ca*(o.sp||0)+(o.vz||0);
          sx=(vx*co+vz*si)*.19;sz=(vx*si-vz*co)*.19*dir
       }
       return abs(r+sx)<side+(w*u+d*v)*.5+abs(sx)&&abs(l+sz-run*.5)<length+(d*u+w*v+run)*.5+abs(sz)
    };
    for(const o of cars)if(test(o,o.def.w,o.def.d,o.def.h,true))return true;
    for(const o of parkedRigs)if(o.jinjiang?test(o,o.w,o.d,o.h,false):test(o,o.support===1?2.86:8.14,o.support===1?5.77:9.34,3.2,false))return true;
    for(const n of crowd)if(test(n,.75,.75,1.8,false))return true;
    for(const n of monsters){
       const d=max(1,(n.radius||.65)*2);
       if(test(n,d,d,d*1.85,false))return true
    }
    return false
 }
 function clear(c,p,parked=false){
    const f=c.jinjiang?c:c.rig?hull:c.def,{x,z,a,k}=p,si=sin(a),co=cos(a);
    // A stationary overturned car can be righted off-road. Keep both the
    // horizontal position and layer and recheck occupants on confirmation.
    if(p.upright&&(abs(c.dynamics?.tilt||0)<PI*.5||hypot(c.sp,c.slip,c.vx,c.vz)>.25||
       carWater(c)||dist(c,p)>.05||abs(ang(c.a,a))>.04))return false;
    const sample=(u,v,ref)=>p.upright?contactY(u,v,ref,true):road(u,v,k,ref);
    const y=sample(x,z,p.y);
    if(y===null||abs(y-p.y)>.72)return false;
    const width=f.w*.5+.14,len=f.d*.5+.11,run=parked||p.upright?0:c.rig?4.45:4.89;
    const point=(u,v)=>sample(x+si*u+co*v,z-co*u+si*v,y);
    const front=point(f.axle*.5,0),rear=point(-f.axle*.5,0),left=point(0,-f.track*.5),right=point(0,f.track*.5);
    if(front===null||rear===null||left===null||right===null)return false;
    const grade=(front-rear)/f.axle,bank=(right-left)/f.track;
    if(abs(grade)>.223||abs(bank)>.143)return false;
    // Span the chassis, wheel lines and exit lane at intervals narrower than a terrain cell.
    const n=ceil((2*len+run)/1.04),r=width+.071;
    for(let i=0;i<=n;i++){
       const u=(-len+(2*len+run)*i/n)*dir,U=x+si*u,V=z-co*u;
       const g=point(u,0),l=point(u,-width),h=point(u,width);
       if(g===null||l===null||h===null||abs(g-y-u*grade)>.298||abs(h-g-width*bank)>.198||abs(l-g+width*bank)>.198)return false;
       if(obAt(U,g+.043,V,r,f.h+.25,.36))return false
    }
    if(occupied(c,f,x,y,z,si,co,run))return false;
    p.y=y;p.pitch=Math.atan(grade);p.roll=Math.atan(bank);return true
 }
 // This iterator runs only on sustained lack of progress. Preserve the last
 // reliable approach or slide one lane to the side before widening the search.
 function* places(c){
    const x=c.x,z=c.z,a=c.a,f=c.jinjiang?c:c.rig?hull:c.def,w=max(3.14,f.w+.86);
    const last=trail.at(-1),k0=layer(c);
    if(!c.rig&&abs(c.dynamics?.tilt||0)>=PI*.5)
       yield {x,y:c.y,z,a,k:k0,upright:true};
    let k=k0,ref=c.y;
    if(!c.rig&&last&&dist(last,c)<17.5){
       if(k0===LAND&&((last.k===TUNNEL&&c.y<-.23)||(last.k===DECK&&(carWater(c)||c.y>.42)))){
           k=last.k;ref=last.y
       }
    }
    function target(X,Z,A,k0=k,Y=ref){
       const r=hypot(X-x,Z-z);
       if(r<2.08||r>55)return null;
       const y=road(X,Z,k0,Y);
       if(y===null||k0===HILL&&(y>max(c.y,last?.y??0)+min(15,4.3+r*.31)&&c.y>3&&Peak.roadAt(c.x,c.z)))return null;
       return {x:X,z:Z,a:A,k:k0,y}
    }
    for(let j=trail.length-1;j>=0;j--){
       const p=trail[j],r=dist(p,c);
       if(r>10||p.k!==k||r<max(3.6,f.d*.5+2.1))continue;
       if(abs((p.x-x)*cos(p.a)+(p.z-z)*sin(p.a))<f.w+.56)continue;
       yield target(p.x,p.z,p.a,k,p.y)
    }
    if(k===HILL){
       let best=56,id=-1;
       for(let i=0;i<Peak.road.length;i++){
          const p=Peak.road[i],d=hypot(p[0]-x,p[1]-z);
          if(d<best){best=d;id=i}
       }
       if(id>=0){
          for(let j of [0,-2,2,-4,4,-6,6,-8,8,-10,10,-14,14,-19,19,-25,25]){
             const i=id+j;if(i<1||i>=Peak.road.length-1)continue;
             const m=Peak.road[i],p=Peak.road[i-1],q=Peak.road[i+1],t=atan2(q[0]-p[0],p[1]-q[1]);
             const b=cos(t-a)<0?t+PI:t;
             for(const s of [2.21,-2.21,0])yield target(m[0]+s*cos(b),m[1]+s*sin(b),b,HILL,m[2])
          }
       }
    }
    const arr=k===BOAT?[0]:k===LAND?[0,1,2]:[0,1];
    for(const pass of arr){
       for(let radius of [w,5.62,8.42,11.88,16.4,22.7,30.4,40.1,52.2]){
          if(k===LAND&&(pass===2?radius<=11.88:radius>11.88))continue;
          for(let j of [4,-4,8,6,-6,2,-2,0,5,-5,3,-3,7,-7,1,-1]){
             const t=a+j*PI/8,X=x+sin(t)*radius,Z=z-cos(t)*radius;
             if(pass===0&&k===LAND&&Z<coast&&ranStep(X,Z)!==2){yield null;continue}
             if(pass===1&&k!==LAND){
                if(k===HILL&&X>=west&&c.y<4.3||k===DECK&&ref<1.6||k===TUNNEL&&ref>-.8)yield target(X,Z,a,LAND,0);
                else yield target(X,Z,a+PI);
                continue
             }
             if(pass===1&&k===LAND&&Z<coast&&ranStep(X,Z)===2){yield null;continue}
             yield target(X,Z,a);
             if(j===4||j===-4||j===8||radius>16){
                const turn=dir<0?t+PI:t;
                if(abs(ang(a,turn))>.32)yield target(X,Z,turn)
             }
          }
       }
    }
    for(let i=trail.length-1;i>=0;i--){
       const p=trail[i];
       if(p.k===k)yield target(p.x,p.z,p.a,k,p.y)
    }
 }
 function find(c){
    if(!scan)scan=places(c);
    // At most 16 cheap surface rejections or 4 full checks per physics step.
    let n=0;
    for(let i=0;i<16&&n<4;i++){
       const q=scan.next();
       if(q.done){age=.81;scan=null;break}
       if(!q.value)continue;
       n++;
       if(clear(c,q.value)){spot=q.value;check=.32;scan=null;break}
    }
 }
 function tick(t){
    const c=vehicle;
    if(!active(c)){if(car)forget();return}
    if(c!==car||sim<latest||sim-latest>1.13||hypot(c.x-anchorX,c.z-anchorZ)>46)forget(c);
    latest=sim;
    const tipped=abs(c.dynamics?.tilt||0)>=PI*.5;
    if(!tipped)remember(c,t);
    else if(hypot(c.sp,c.slip,c.vx,c.vz)>.25){spot=scan=null;age=0;return}
    if(hypot(c.x-anchorX,c.z-anchorZ)>.59||c.grounded===false){
       anchorX=c.x;anchorZ=c.z;spot=scan=null;age=hold=0;return
    }
    if(spot){
       if((check-=t)<=0){
          if(!clear(c,spot))spot=null;
          check=.36
       }
       return
    }
    const power=inputY();
    if(!tipped&&hold<1.37){
       if(abs(power)<.34||isDown('Space','handbrake')){hold=max(0,hold-3*t);return}
       hold+=t;dir=power<0?-1:1;
       if(hold<1.37)return
    }
    if((age-=t)<=0)find(c)
 }
 function eligible(){
    return !!(spot&&car===vehicle&&active(car)&&!gate&&!paused&&car.grounded!==false&&hypot(car.x-anchorX,car.z-anchorZ)<.64)
 }
 function offer(){
    if(!eligible())return '';
    if(spot.upright)return '车辆侧翻 · 原地扶正';
    return car.rig?(car.jinjiang?car.name:'快艇')+'受困 · 退回水面':carWater(car)?'车辆受困 · 返回陆地':'车辆受困 · 移至附近通路'
 }
 function recover(){
    if(!eligible())return false;
    const c=car,p=spot;
    if(!clear(c,p)){spot=null;age=0;return false}
    const {x,y,z,a,pitch,roll}=p;
    // Reuse the actual object to retain body wear, passengers, trip and inventory.
    Object.assign(c,{x,y,z,a,sp:0,slip:0,turn:0,steer:0,spin:0,spinSteer:0,vx:0,vy:0,vz:0,
       pitch,roll,roadAngle:pitch,brakePitch:0,brake:.14,wobble:0,soak:0,grounded:true,
       sliding:0,drift:0,ptrail:null,airParkStamp:-10,nearLens:false});
    if(c.susp)c.susp.fill(0);
    if(!c.rig&&c.def?.kg)Tyres.reset(c);
    if(c.jinjiang){c.paddle=0;RigRide.mount(c)}
    Object.assign(player,{x,y:y+.11,z,a,p:c.rig?-.136:-.214,vx:0,vy:0,vz:0,fly:false,ground:true,swim:false});
    driveCam=a;lookFree=0;rush=0;reflectDirty=true;
    forget();toast(c.rig?'已脱困 · '+(c.jinjiang?c.name:'快艇')+'已回到水面':p.upright?'已脱困 · 车辆已扶正':'已脱困 · 车辆已回到通路',1.48);
    return true
 }
 // Check a visual service vehicle at each step of its own approach path,
 // including both wheel lines, deck edge, roof clearance and bystanders.
 function serviceBay(truck,origin,x,z,a,y){
   const p={x,z,a,y,k:layer(origin)};
   return clear(truck,p,true)?p:null
 }
 return {tick,offer,recover,serviceBay}
})();
