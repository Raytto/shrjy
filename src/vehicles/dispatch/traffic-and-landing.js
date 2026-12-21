 // A berth is solved only on a low, slow descent. Fast passes keep full
 // steering, and nothing moves or removes an already parked craft.
 // Moving vehicles are outside the static terrain grid. Test the height and
 // four horizontal separating axes of their bodies, excluding rotor blur.
 const bodies=[null,{w:2.47,d:5.48,h:1.68},{w:2.76,d:7.56,h:2.52},{w:6.68,d:7.94,h:1.97}];
 const body=c=>c.jinjiang?c:c.rig?bodies[c.support]:c.def;
 function trafficAt(c,x,y,z,si,co){
    const a=body(c),bottom=y-(c.rig?heel(c.support):0);
    const test=o=>{
       if(o===c||o.dead||o.wyrm)return false;
       const dx=o.x-x,dz=o.z-z;
       if(abs(dx)>14||abs(dz)>14)return false;
       const b=body(o),base=o.y-(o.rig?heel(o.support):0);
       if(!b||bottom>=base+b.h-.045||bottom+a.h<=base+.045)return false;
       const C=cos(o.a),S=sin(o.a),p=abs(co*C+si*S),q=abs(co*S-si*C);
       const overlap=(u,v)=>abs(u*co+v*si)<(a.w+b.w*p+b.d*q)*.49&&abs(u*si-v*co)<(a.d+b.d*p+b.w*q)*.49&&
          abs(u*C+v*S)<(b.w+a.w*p+a.d*q)*.49&&abs(u*S-v*C)<(b.d+a.d*p+a.w*q)*.49;
       if(!overlap(dx,dz))return false;
       // A newly delivered vehicle can already touch a moving neighbour.
       // Never trap it when the player backs away or pulls up.
       const oldX=o.x-c.x,oldZ=o.z-c.z;
       if(!overlap(oldX,oldZ)||bottom+c.y-y>=base+b.h-.045)return true;
       return dx*dx+dz*dz<=oldX*oldX+oldZ*oldZ+1e-6&&!(c.rig&&c.support>1&&y>c.y+.001)
    };
    for(const o of parkedRigs)if(test(o))return o;
    if(c.rig)for(const o of cars)if(test(o))return o;
    return null
 }
 const radius=c=>c.jinjiang?hypot(c.w,c.d)*.5:!c.rig?hypot(c.def.w,c.def.d)*.5:c.support===1?2.55:c.support===2?4.83:4.28;
 function occupied(c,x,y,z){
    for(const list of [parkedRigs,cars])for(const other of list){
       if(other===c||other.dead||abs(other.y-y)>2.6||abs(other.sp)>1.4||
          abs(other.x-x)>14||abs(other.z-z)>14)continue;
       const d=radius(c)+radius(other),dx=x-other.x,dz=z-other.z;
       if(dx*dx+dz*dz<d*d)return other
    }
 }
 function berth(c,near,x,z){
    const dx=x-near.x,dz=z-near.z,dir=hypot(dx,dz)<.14?c.a:atan2(dz,dx);
    const d=radius(c)+radius(near)+.592;
    const onWater=overWater(near.x,near.z)&&!CDRoads.inTube(near.x,near.y,near.z);
    let best=null,score=1e4;
    for(let j=0;j<20;j++){
       const a=dir+(j%2?1:-1)*ceil(j*.5)*PI*.1;
       const X=near.x+d*cos(a),Z=near.z+d*sin(a);
       if(X<CDTerrain.left+5||X>CDTerrain.right-5||Z<CDTerrain.top+5||Z>CDTerrain.bottom-5)continue;
       const h=support(X,Z,near.y+1.3);
       if(abs(h-near.y)>1.734||occupied(c,X,h,Z)||obAt(X,h+.13,Z,3.26,2.47,.231))continue;
       const weight=hypot(X-x,Z-z)+abs(h-near.y)*.39+(surface.wet!==onWater?7.24:0);
       if(weight<score){score=weight;best={x:X,z:Z,y:near.y+max(2.984,body(near).h+heel(c.support)+.28),time:0}}
    }
    return best
 }
 // Street aircraft must come to rest before the pilot can get out. When
 // a tree crown or overhang blocks descent, try one small, collision-checked
 // sidestep. No teleporting through a roof, even if no valid pad is found.
 function clearLanding(c){
    const jet=c.support===3,si=sin(c.a),co=cos(c.a),height=heel(c.support);
    const y=min(510,c.y+1.64),hit={};
    for(const r of [4.3,6.8,9.25])for(let i=0;i<12;i++){
       const a=c.a+(i%2?1:-1)*ceil(i*.5)*PI/6;
       const x=c.x+r*sin(a),z=c.z-r*cos(a);
       if(!CDTerrain.inBounds(x,z,5))continue;
       const h=support(x,z,c.y+.12,hit);
       if(hit.wet||h+height>c.y+.18||occupied(c,x,h,z)||
          obAt(x,h+.18,z,jet?3.52:2.95,y-h+2.55,.13))continue;
       let free=true;
       for(const u of [.25,.5,.75,1])if(conflict(c,mix(c.x,x,u),y,mix(c.z,z,u),jet,si,co,true)){
          free=false;break
       }
       if(free)return {x,y,z,time:0,lift:true}
    }
 }
 function guideToPad(c,s,x,z,t,down,up){
    if(s.ground||up||!s.auto&&!down){s.pad=null;return}
    if(c.motorId&&s.auto&&!s.tried&&s.blocked>.15&&!s.pad?.hold){
       s.tried=true;
       const next=clearLanding(c);
       if(next){s.pad=next;toast('下方有障碍 · 正在就近降落',1.48)}
    }
    if(!s.pad&&(s.agl>10.5||abs(c.sp)>17&&!s.auto))return;
    if(!s.pad){
       const neighbor=occupied(c,x,s.floor,z);
       if(!neighbor)return;
       s.pad=berth(c,neighbor,x,z);
       if(!s.pad){s.pad={x:c.x,z:c.z,y:c.y,time:0,crowded:true};toast('停机位已满 · 移到旁边的空地',1.48)}
       else if(!s.auto)toast('停机位有车 · 正在靠边',1.23)
    }
    const p=s.pad;p.time+=t;c.sp=damp(c.sp,0,13,t);s.slide=0;
    if(p.lift&&c.y<p.y-.25){
       p.X=c.x;p.Z=c.z;p.hold=true;return p
    }
    p.lift=false;
    const d=hypot(p.x-c.x,p.z-c.z);
    const rate=clamp((d*.084+.294)*p.time*10)*min(8.52,1.73+d*3.54);
    const u=d<.006?1:min(1,rate*t/d);
    p.X=mix(c.x,p.x,u);p.Z=mix(c.z,p.z,u);
    p.hold=d>.139||p.crowded;
    if(p.crowded&&s.auto){s.auto=0;s.pad=null;return}
    return p
 }
 function motion(c,s,t,gas,up,down,boost,jet){
    const old=c.sp,air=!s.ground;
    if(!down&&abs(gas)<.1)s.lock=false;
    if(up)s.lock=false;
    if(!down&&up)s.raise=-1;
    const skim=gas>.06&&s.wet&&!s.ground;
    const brake=s.auto||down&&s.agl<4.82&&!skim;
    // The jet remembers throttle between inputs. A full forward input
    // engages extra thrust. Assisted stops clear the saved setting.
    if(jet){
       if(s.auto||s.lock||s.ground&&down)s.throttle=0;
       else if(abs(gas)>.035)s.throttle=clamp(s.throttle+t*gas*(gas<0?1.24:.81));
       s.boosting=!!(boost&&!down&&!s.auto&&!s.lock&&s.throttle>.035)
    }
    if(s.auto)c.sp=damp(old,0,6.17,t);
    else if(jet&&s.ground){
       // Holding reverse after a brake works on both a stick and the keyboard.
       if(gas>=-.06||old>.16||down||s.lock)s.rev=0;
       else s.rev+=t;
       const back=gas<-.06&&s.rev>.42&&!down;
       const taxi=down||s.lock?0:back?5.28*gas:s.throttle*(s.boosting?72:53);
       c.sp=ease(old,taxi,(back?7:down||s.lock?33:gas<0?24:s.boosting?27:20)*t)
    }else if(jet){
       const approach=down&&!skim&&s.agl<20;
       let goal=9+s.throttle*(s.boosting?79:58);
       if(approach)goal=min(goal,1.3+s.agl*1.85);
       const pull=approach?4.28:gas<-.035?2.32:s.boosting?2.01:gas>.035?1.88:1.14;
       c.sp=damp(max(0,old),goal,pull,t)
    }else if(!c.wyrm){
       // Ease directly off a roof before accelerating. Short stick movements
       // still allow fine positioning, while a full push reaches cruise speed.
       const stick=abs(gas)<.035?0:gas*(.34+.66*abs(gas));
       const landing=down&&!skim&&s.agl<9;
       const launch=s.ground?0:1-.82*clamp((s.liftTime||0)/.32);
       const limit=landing?clamp((s.agl-.53)/8.47):launch;
       const goal=stick*(gas<0?12:boost?45:33)*limit;
       const reverse=old*goal<0,braking=landing||!goal||reverse;
       const accel=reverse?126:braking?98:boost?49:41;
       c.sp=ease(old,damp(old,goal,reverse?12.2:braking?9.3:3.63,t),accel*t);
       s.liftTime=max(0,(s.liftTime||0)-t);
       if(!goal&&abs(c.sp)<.09)c.sp=0
    }else{
       const scale=brake?clamp((s.agl-.27)*.29):(s.ground||s.raise>0)&&!down?mix(.15,1,clamp(s.agl/23)):1;
       const powered=!s.ground||up||abs(gas)>.06&&!down&&!s.lock;
       // Turn height into speed on a forward glide. Leave room to flare
       // near roofs, and keep hover, the steep dive and landing unchanged.
       const sail=air&&down&&!up&&!s.lock&&gas>.06&&!isDown('ShiftLeft','ShiftRight','turbo')?
           clamp((s.agl-6)/18)*clamp((old-4)/14):0;
       const goal=powered?gas*((boost?78:56)+60*sail)*(gas<0?.58:1)*scale:0;
       c.sp=damp(old,goal,brake?5.23:2.76,t)
    }
    if(abs(c.sp)<.019)c.sp=0;
    s.load=damp(s.load,clamp((c.sp-old)/(t*25),-1,1),6.5,t);
    const takeoff=up||!s.lock&&(jet?c.sp>17.15&&s.throttle>.27&&gas>=0:abs(gas)>.055);
    if(!air&&takeoff&&!down){
       s.ground=false;s.lock=false;s.raise=s.floor+heel(c.support)+(up?1.6:jet?11.72:c.wyrm?38.5:8.4);
       if(helicopter(c))s.liftTime=.32;
       s.stage='lift'
    }
    s.spin=damp(s.spin,s.ground?.31:1,s.ground?2.43:helicopter(c)?11.63:6.34,t);
    const thrust=jet?clamp(abs(c.sp)/88)*.46+.44*s.throttle+(s.boosting?.1:0):s.spin;
    s.thrust=damp(s.thrust,thrust,7,t)
 }
