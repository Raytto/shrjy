// City services. Fires use a destructible surface, an optional wreck or a piece of the street as their anchor.
const cityLife={serial:0,serviceId:0,next:0,engines:[],clearT:0,doused:0,assists:0,viaAI:0,waterRuns:0,sirenAt:0,lastReport:-50};
function clearActivities(){
 if(typeof RideEvents!=='undefined')RideEvents.clear();
 Object.assign(cityLife,{serial:0,next:0,serviceId:0,clearT:0,doused:0,assists:0,viaAI:0,waterRuns:0,sirenAt:0,lastReport:-50});
 cityLife.engines.length=0;
 if(typeof streetClear==='function')streetClear();
 if(typeof endRace==='function'){endRace(false);rallyBorrowed.clear()}
}
function startActivities(g){
 if(typeof streetStart==='function')streetStart(g)
}
// Only the city and the Xiling pass have local fire-response routes.
// A truck needs room on its own side of each terrain boundary.
function fireDistrict(x,z,margin=0){
 if(z>=coast-margin)return false;
 if(x>=worldLeft+margin&&x<=east-margin&&z>=north+margin)return true;
 return CDTerrain.xiling(x,z)&&x>=CDTerrain.xilingLeft+margin&&
   x<CDTerrain.xilingFoot-margin&&z>=CDTerrain.westJoin+margin
}
function drySurface(x,y,z){
 if(!fireDistrict(x,z))return null;
 const deck=terrainDeck(x,z,y+2.21);
 if(deck<-.67||deck>y+3||currentAt(x,z).h>deck+.04||deck<.3&&overWater(x,z))return null;
 return V(x,deck+.094,z)
}
function makeFire(p,o=null,rad=1,hot=true){
 if(SchoolGuard.target(o,p))return null;
 if(!guard||!fireDistrict(p.x,p.z)||p.y<-.71||p.y>109||currentAt(p.x,p.z).h>p.y+.04||p.y<.4&&overWater(p.x,p.z))return null;
 for(let i=0;i<fires.length;i++){
   const f=fires[i];if(f.out||p.distanceToSquared(f.p)>5.4)continue;
   f.life=min(50,max(f.life,hot?24:7));f.rad=max(f.rad,rad);f.hot=f.hot||hot;return f
 }
 if(fires.length>=22){
    let i=fires.findIndex(f=>!f.hot||f.out);if(i<0)i=fires.findIndex(f=>!f.truck);if(i<0)return null;
    fires[i].out=true;fires.splice(i,1)
 }
 const f={p:p.clone(),o,rad,hot,seed:rnd()*83,life:hot?rr(24,42):rr(5.7,11.4),age:0,heat:1,out:false,truck:null,wet:0,tries:0,id:++cityLife.serial};
 fires.push(f);
 if(hot)cityLife.next=min(cityLife.next,now+1.5);
 return f
}
function kindle(p,low=false){
 if(!guard||p.z>=coast||p.z<north)return;
 // Keep one durable ground fire close to a large blast, even if the facade subsequently gives way.
 let main=null;
 if(p.y<=22){
   for(let i=0;i<11&&!main;i++){
      const k=2.4*i+.42,r=i?2+.36*i:0;
      let q=drySurface(p.x+r*cos(k),p.y,p.z+r*sin(k));
      if(!q||q.y>p.y+1.46||obAt(q.x,q.y,q.z,.34,1.52,.11))continue;
      main=makeFire(q,null,low?.92:1.46,true)
   }
 }
 const n=low?1:4;
 for(let i=0;i<n;i++){
    let k=i*HPI+.17;
    const origin=V(p.x+cos(k)*(2.71+i*.36),max(1,p.y+rr(-1.77,1.6)),p.z+sin(k)*(2.71+i*.36));
    let h=scanRay(origin,V(0,-1,0),9.6,false);
    if(!h.o||h.o.falling)continue;
    let q=h.p;q.y+=.061;
    const hot=!main&&q.y<19;
    let f=makeFire(q,h.o.terrain?null:h.o,rr(.67,1.22),hot);if(hot)main=f
 }
 return main
}
function quench(f,c=null){
 if(!f||f.out)return;
 f.out=true;f.life=.21;f.heat=0;const p=f.p;
 for(let i=0;i<6;i++)smoke(p.x+rr(-.44,.44),p.y+.41,p.z+rr(-.41,.41),rr(-1,1),rr(1.34,2.2),rr(-1,1),rr(1.21,2.42),rr(.66,1.58),0xc4e2ea,.42);
 if(!c)return;
 cityLife.doused++;
 if(c===vehicle){
   cityLife.assists++;
   ring(p,3.24,0x71f9ed);award(670,'扑灭火点');sfx('chime',.61);floatLabel({x:p.x,z:p.z,y:p.y+.94},'火已扑灭　+670','#89ffdd',1.61,true);
   if(guard)repairCar(c,8)
 }else{
   cityLife.viaAI++;
   if(blip(p,vehicle||player)<34&&now-cityLife.lastReport>5&&!playing(guard)){
      floatLabel({x:p.x,z:p.z,y:p.y+1.47},'明火已扑灭','#97f9ed',1.75,true);cityLife.lastReport=now
   }
 }
}
function burn(t){
 const who=vehicle||player;
 for(let i=fires.length-1;i>=0;i--){
   let f=fires[i],p=f.p;f.life-=t;f.age+=t;
   if(f.life<=0){f.out=true;fires.splice(i,1);continue}
   if(f.out)continue;
   if(SchoolGuard.target(f.o,p)){quench(f);continue}
   if(f.o?.dead||f.o?.falling){
      const ground=drySurface(p.x,p.y,p.z);
      if(!ground||!f.hot&&p.y-ground.y>2.3){quench(f);continue}
      p.copy(ground);f.o=null
   }
   if(!f.o){
      const y=terrainDeck(p.x,p.z,p.y+.73);
      if(y<-.78||y<.2&&overWater(p.x,p.z)){quench(f);continue}
      p.y=y+.094
   }
   if(currentAt(p.x,p.z).h>p.y+.021){quench(f);continue}
   if(abs(who.x-p.x)>165||abs(who.z-p.z)>165)continue;
   if(rnd()<t*(f.hot?7.2:3.6)){
     const soot=f.wet<=now;
     smoke(p.x,p.y+.65,p.z,rr(.19,.83),rr(1.59,3.63),rr(-.5,.22),rr(1.09,2.96)*f.rad,rr(1.76,3.75),soot?0x41434e:0xc2e3f3,soot?.53:.44)
   }
   if(rnd()<t*3)spark(p,rr(1.1,3.7),0xffbc47)
 }
}
// A response segment must have space for the entire truck. Prefer a parked engine and never relocate a vehicle in sight.
function fireSight(x,y,z,f){
 const a=V(x,y+3.52,z),b=f.p.clone();b.y+=.57;
 const d=b.distanceTo(a);if(d>37)return false;
 const block=scanRay(a,b.sub(a).normalize(),d,false);
 return !block.o||d-block.d<2.23||block.o===f.o
}
function engineBay(x,z,a,held=null){
 const vx=sin(a),vz=-cos(a);
 let y0=terrainDeck(x,z);
 if(y0<-.16||y0>4.31||!fireDistrict(x,z,4))return false;
 for(let k=-1;k<=1;k++){
    const xx=x+vx*k*2.26,zz=z+vz*k*2.26;
    if(overWater(xx,zz)&&y0<.4||abs(y0-terrainDeck(xx,zz,y0+1.4))>.56||obAt(xx,y0,zz,1.44,3.72,.27))return false
 }
 if(cars.some(c=>c!==held&&!c.dead&&(x-c.x)**2+(z-c.z)**2<((c.def.d+7.1)*.44)**2))return false;
 return true
}
function serviceLane(f){
 const p=f.p,who=vehicle||player;
 let route=null,sample=0;
 for(const c of cars)if(!c.dead&&c.style===14&&c!==vehicle&&!c.response&&c.hull>c.hullMax*.39&&abs(c.sp)<.7&&abs(c.vy)<.4&&sim-(c.lastTaken??-300)>35){
   let d=blip(c,p);if(d>34||d<5||!fireSight(c.x,c.y,c.z,f))continue;
   const vx=sin(c.a),vz=-cos(c.a);let reach=0;
   if(vx*(p.x-c.x)+vz*(p.z-c.z)>12){
     while(reach<min(12,d-10)&&engineBay(c.x+vx*(reach+2),c.z+vz*(reach+2),c.a,c))reach+=2
   }
   if(reach<1.3&&d>21)continue;
   return {truck:c,reach}
 }
 // Search outwards from a visible stopping place along likely street directions.
 for(let j=0;j<52;j++){
    let a=(j%4)*HPI+(floor(j/4)%3===0?-.032:(floor(j/4)%3===1?.367:-.585))+floor(j/12)*.264;
    const vx=sin(a),vz=-cos(a),offset=j<8?2.52:6.24+(j%4)*1.45;
    const back=13+j%5;
    const x=p.x-back*vx+vz*offset*(j%8<4?1:-1),z=p.z-back*vz-vx*offset*(j%8<4?1:-1);
    if(!engineBay(x,z,a))continue;
    const y=terrainDeck(x,z);
    if(!fireSight(x,y,z,f))continue;
    let reach=0;
    while(reach<22&&engineBay(x-(reach+2)*vx,z-(reach+2)*vz,a))reach+=2;
    if(reach<5)continue;
    const X=x-reach*vx,Z=z-reach*vz,d=hypot(who.x-X,who.z-Z);
    if(d<12||crowd.some(n=>!n.seated&&abs(n.x-X)<2&&abs(n.z-Z)<3.7))continue;
    const side=(X-camera.position.x)*sin(player.a)-(Z-camera.position.z)*cos(player.a);
    const value=reach+(side<0?9:0)+min(13,d*.27)-abs(y)*4;
    if(!route||value>route.value)route={x:X,z:Z,a,reach,value};
    if(++sample>=4||value>39)break
 }
 return route
}
function dispatchFire(f){
 const q=serviceLane(f);if(!q){f.tries++;return false}
 const life=cityLife;
 let c=q.truck;
 if(!c){
    c=life.engines.find(a=>!a.dead&&a!==vehicle&&!a.response&&a.dispatched&&blip(a,vehicle||player)>166&&!a.passenger);
    if(c){
       Object.assign(c,{x:q.x,z:q.z,a:q.a,sp:0,spray:0,vx:0,vy:0,vz:0,spin:0,trip:0,jetYaw:q.a,pitch:0,roll:0});prepareCar(c)
    }else{
       if(life.engines.filter(a=>!a.dead&&a.dispatched).length>=4)return false;
       c=addCar(q.x,q.z,q.a,Motor.spec[14].color,14,false,false);c.dispatched=true
    }
 }
 if(!life.engines.includes(c))life.engines.push(c);
 life.serviceId++;c.siren=true;c.bot=false;c.sp=q.reach?5:0;
 c.response={f,run:q.reach,x:c.x,z:c.z,t:0,stuck:0,wait:.4,water:0};
 f.truck=c;c.brake=0;return true
}
function idleEngine(c){
 c.response=null;c.siren=false;c.brake=.91;c.action=0;c.light=.73;c.sp*=.25
}
function responseDrive(c,t){
 const r=c.response;if(!r)return;
 const d=blip(r,c),left=r.run-d;
 r.t+=t;
 if(r.f.out||r.t>12.3){
   const f=fires.find(f=>!f.out&&f.life>1.3&&blip(f.p,c)<31&&(!f.truck||f.truck===c)&&fireSight(c.x,c.y,c.z,f));
   if(f){r.f=f;f.truck=c;r.t=0;r.wait=.47;r.run=d}
   else{idleEngine(c);return}
 }
 if(left>.46&&r.t<6&&r.stuck<.92){
    const p=vehicle||player,a=c.a,dx=p.x-c.x,dz=p.z-c.z;
    const ahead=dx*sin(a)-dz*cos(a),side=dx*cos(a)+dz*sin(a);
    const stop=ahead>0&&ahead<6.34&&abs(side)<2.22&&abs(p.y-c.y)<2.64;
    const speed=stop?0:min(8.91,max(2.1,left*1.36));
    c.sp=damp(c.sp,speed,stop?19:6.37,t);
    if(abs((r.last??0)-d)<.01)r.stuck+=t;else r.stuck=0;
    r.last=d;
    if(!stop)return
 }
 c.brake=.72;c.sp=damp(c.sp,0,10,t);r.wait-=t;
 if(r.wait>0)return;
 let p=r.f.p.clone();p.y+=.73;
 const a=Motor.pivot(c);const dir=p.clone().sub(a);
 c.jetYaw+=ang(c.jetYaw,atan2(dir.x,-dir.z))*min(1,7*t);
 c.jetPitch=damp(c.jetPitch,atan2(dir.y,hypot(dir.x,dir.z))+.17,8,t);
 if(abs(ang(c.jetYaw,atan2(dir.x,-dir.z)))<.13){
    r.water-=t;
    if(r.water<=0){sprayAt(c,p,r.f);r.water=.062}
 }
}
function sprayAt(c,dest,target=null){
 const pivot=Motor.pivot(c),to=dest.clone().sub(pivot);
 const len=to.length();if(len<.244)return;
 const end=pivot.clone().addScaledVector(to,min(1,37.2/len)),d=pivot.distanceTo(end);
 const height=clamp(d*.089,0,3.46);
 c.jetYaw=atan2(to.x,-to.z);
 c.jetPitch=atan2(end.y-pivot.y+height*4,hypot(end.x-pivot.x,end.z-pivot.z));
 const start=Motor.nozzle(c),dir=end.clone().sub(start),dist=dir.length();
 const wall=scanRay(start,dir.normalize(),dist,false);
 if(wall.o&&wall.d<dist-2.46&&wall.o!==target?.o)end.copy(wall.p);
 if(c.spray<.05){sfx('splash',.51);cityLife.waterRuns++}
 c.spray=1;c.jet={end,h:height,at:sim};
 if(now>(c.hissAt||0)){hiss(2830,1110,.423,.057);c.hissAt=now+.244}
 let hot=false;
 for(const f of fires){
    if(f.out)continue;
    const gap=f.p.distanceTo(end);
    if(gap>3.63)continue;
    f.heat-=.068*(c===vehicle?1.26:.55)*(1-.5*clamp((gap-1)/2.45));f.wet=now+.5;hot=true;
    if(f.heat<=0)quench(f,c)
 }
 for(const n of monsters)if(!n.dead&&blip(n,end)<1.5+n.radius&&abs(n.y-end.y)<n.height+1&&!n.captain){
    n.kx+=sin(c.jetYaw)*2.76;n.kz-=cos(c.jetYaw)*2.76;n.frozen=.161
 }
 if(rnd()<.62)smoke(end.x,end.y,end.z,rr(-.22,.22),1.16,rr(-.29,.29),hot?1.72:1.17,.631,0xbfeeff,.41,2)
}
function drawServices(){
 if(!guard)return;
 for(const c of cars){
   if(c.dead||c.style!==14||!c.jet||c.spray<.016)continue;
   const start=Motor.nozzle(c),end=c.jet.end,d=start.distanceTo(end),h=c.jet.h;
   const count=clamp(ceil(d/.6),10,77),time=sim*33.27;
   for(let i=0;i<count;i++){
      let u=(i+time%1)/count;
      const l=sin(u*22.41-time)*u*.13,dx=end.x-start.x,dz=end.z-start.z;
      const x=mix(start.x,end.x,u)+l,y=mix(start.y,end.y,u)+4*u*(1-u)*h,z=mix(start.z,end.z,u)-l;
      const w=(.152+.245*u)*c.spray,r=atan2(dx,dz),a=atan2(hypot(dx,dz),end.y-start.y+(4-8*u)*h);
      drops.add(trs(m1,x,y,z,w,d/count*1.41+.07,w,r,a),i%3?0x7cd0ff:0xd7f8ff,7);
      const b=(.12+.19*u)*c.spray;
      if(i%2===1||budget.tier>3)drops.add(trs(m1,x+cos(time+i*31)*u*.47,y+.27*sin(time+i*3.29),z+sin(time+i*41)*u*.47,b,b,b,i,time),0xc5edff,7)
   }
   for(let k=0;k<25;k++){
     let t=(sim*1.78+k*.14)%1,r=1.27*t,a=k*3.7,m=(.163-.079*t)*c.spray;
     drops.add(trs(m1,end.x+sin(a)*r,end.y+t*(1-t)*(k%3+2.31),end.z+cos(a)*r,m,m*1.54,m),k%3?0x8fcaff:0xe7ffff,7)
   }
 }
 if(typeof drawLocal==='function')drawLocal()
}
function serviceTags(){
 if(!guard||director||viewer)return;
 let who=vehicle||player,help=who.style===14;
 for(const c of cityLife.engines)if(!c.dead&&c.response&&abs(c.y-who.y)<31&&blip(c,who)<61){
    const p=projected(c.x,c.y+4.63,c.z);
    if(p.in)worldText(c.spray>.1?'消防 · 正在灭火':'消防 · 出勤中',p.x,p.y,'#a3f4ff',13)
 }
 if(help||guard.serviceTalk>0)for(let f of fires){
    if(f.out||hypot(who.x-f.p.x,who.z-f.p.z,who.y-f.p.y)>53)continue;
    const p=projected(f.p.x,f.p.y+2.45*f.rad,f.p.z);
    if(p.in)healthMark(p.x,p.y,58,f.heat,'#ff8a43',round(blip(who,f.p))+' m',true)
 }
 if(typeof localTags==='function')localTags()
}

// The major role of a vehicle is available on the same action as the handheld tool.
const onboard={
 9:['液压挖斗','按住开挖','挖掘前方道路和土层',.99],
 10:['救援脉冲','充能','推出周围异兽，给车身补强',2.67],
 11:['雷阵重击','充能','冲击准星附近的怪群和建筑',1.08],
 12:['警示灯','切换','开关声光提示，附近来车避让',.74],
 13:['急救站','冷却','治疗自己和受伤市民',4.81],
 14:['车顶水炮','按住喷水','对准火点持续喷水',.063]
};
function vehicleHint(c){
 if(c.rig)return '';
 const v=onboard[c.style];if(!v)return '';
 return (touchUI?'按准星':c.style===14||c.style===9?'按住左键':'左键')+' · '+v[2]+(touchUI?'':typeof SceneKeys==='undefined'?'　F 下车':SceneKeys.label('ride','F')?'　'+SceneKeys.label('ride','F')+' 下车':'')
}
function serviceReadout(c){
 if(!c||c.rig||!onboard[c.style])return false;
 const v=onboard[c.style],t=max(0,(c.specialReady||0)-sim);
 put('kitName',v[0]);put('ammo',t>.17?t.toFixed(1)+'s':c.style===12?c.siren?'开':'关':'∞');
 put('clipMax',t>.17?'冷却':v[1]);fillID('roundFill',clamp(1-t/v[3]));$('toolTag').hidden=true;
 return true
}
function waterAim(x,y){
 const o=camera.position,v=V(x/W*2-1,1-y/H*2,.15).unproject(camera).sub(o).normalize(),q=scanRay(o,v,53,false);
 let best=null,top=1;
 for(const f of fires){
    if(f.out)continue;
    const d=f.p.clone().sub(o);d.y+=.98;
    const a=d.dot(v);if(a<0||a>q.d+2.63||a>48)continue;
    const rank=d.addScaledVector(v,-a).length()/(1.2+a*(touchUI?.072:.044));
    if(rank<top){top=rank;best=f}
 }
 if(best){
    const p=best.p.clone();p.y+=.63;return [p,best]
 }
 return [q.p,null]
}
function emergencyMedic(c){
 const g=guard;
 c.siren=true;c.silentAt=sim+2.4;
 let n=0;
 for(const npc of crowd){
    if(npc.streetDown?.alarmed||npc.seated||blip(c,npc)>12||abs(c.y-npc.y)>5||npc.vital>=npc.life&&!npc.rescuedDown&&!npc.down)continue;
    npc.rescuedDown=0;npc.vital=npc.life;npc.down=0;npc.look=2;npc.wave=1.41;npc.panic=0;npc.vy=0;
    floatLabel(npc,'已救援','#80ffb8',1.35);n++
 }
 if(n){g.aided+=n;if(typeof cityFeat==='function')cityFeat('rescue',n);award(450*n,'紧急救护')}
 const healed=plusLife(g,27,'急救');
 ring(V(c.x,c.y+.76,c.z),14.67,0x62eece,.78);
 for(let k=0;k<18;k++){
    let a=TAU*k/18,p=V(c.x+5*cos(a),c.y+.76,c.z+5*sin(a));glow(p,1.38,0x6affbf,.75)
 }
 toast((n?'救助 '+n+' 名市民　':'')+(healed?'恢复 '+healed+' 生命':n?'抢救完成':'附近市民平安'),1.75);sfx('chime',.67)
}
function specialAction(x,y){
 const c=vehicle;
 if(!c||c.rig||!onboard[c.style])return false;
 if((c.style===9||c.style===10||c.style===11)&&SchoolGuard.banned(c))return true;
 if(c.specialReady>sim){cool=min(.054,c.specialReady-sim);return true}
 const v=onboard[c.style];cool=v[3];c.specialReady=sim+cool;c.action=1;
 const g=guard;
 if(c.style===14){
    const [p,f]=waterAim(x,y);sprayAt(c,p,f);return true
 }
 if(c.style===13){emergencyMedic(c);return true}
 if(c.style===12){
    c.siren=!c.siren;if(!c.siren)c.light=0;
    toast(c.siren?'警示灯已开启 · 车辆让行':'警示灯已关闭',1.31);sfx('click');return true
 }
 if(c.style===9){
    c.scoopT=.938;c.hasDug=false;tone(148,275,.371,.054,'sawtooth');return true
 }
 if(c.style===10){
    const p=V(c.x,c.y+1,c.z);
    blastAt(p,62+g.level*5.1,8.72,0x74eeff,'pulse');
    ring(p,16,0x7efcff,.661);ring(p,5,0xe8fbff,.482);
    for(let n of monsters)if(!n.dead&&blip(n,c)<9.45+n.radius&&!n.captain&&!SchoolGuard.target(n)){
       let d=max(.24,blip(c,n));n.kx=19*(n.x-c.x)/d;n.kz=19*(n.z-c.z)/d;n.frozen=.7;n.timer=max(n.timer,1)
    }
    for(let n of crowd)if(!n.streetDown?.alarmed&&!n.seated&&blip(c,n)<9&&n.rescuedDown<=0){n.vital=n.life;n.wave=1}
    for(let b of cars)if(!b.dead&&blip(c,b)<9)repairCar(b,14);
    g.safe=max(g.safe,1.42);sfx('vortex',.83);shaking=.067;return true
 }
 if(c.style===11){
    const o=camera.position,v=V(x/W*2-1,1-y/H*2,.15).unproject(camera).sub(o).normalize();
    const weight=5.2,{wall:ray,hits,alarm}=gameCast(o,v,194,weight,.33,false,false,false,c),hit=hits[0];
    const p=hit?hit.p:ray.p;
    const start=V(c.x+sin(c.a)*1.92,c.y+2.08,c.z-cos(c.a)*1.92);
    const time=clamp(start.distanceTo(p)/99,.165,.694);
    const edge=SchoolGuard.intercept(start,p,hit?.n||ray.o,c);
    if(!edge&&alarm)CityLife.alarmHit(alarm,c);
    if(edge)trace(edge.from,edge.p,0x74ecff,.135,.042);
    else if(!hit&&!ray.o)fadeCast(start,p,0x74ecff,weight,ray.d,time);
    else podShots.push({local:true,start,p:start.clone(),end:p.clone(),time,life:time,h:0,weight,span:hit?.d??ray.d,tgt:hit?.n,hit:hit?.n||ray.o,heavy:true,shot:streetShot('shell'),dmg:g.rushMode?618:182+g.level*9,r:g.rushMode?10.2:7.3,c:0x74ecff});
    glow(start,3.6,0x56faff,.27);sfx('pulse');shaking=.071;g.shots++;
    if(typeof CityLife!=='undefined')CityLife.alarmNoise?.(c,'gun',true);
    return true
 }
 return false
}
function digAction(c,t){
 if(!c.scoopT)return;
 c.scoopT=max(0,c.scoopT-t);
 const u=clamp(1-c.scoopT/.938);c.boom=(1-cos(TAU*u))*.5;
 if(!c.hasDug&&u>.478){
    c.hasDug=true;
    const p=Motor.tip(c);p.y+=.036;
    if(SchoolGuard.intercept(c,p,null,null,c===vehicle))return;
    const n=strain(p,1.86,4.2,true);
    if(n){
      award(min(750,n*14),'挖掘');smoke(p.x,p.y+.41,p.z,0,1.06,0,2.54,1.13,0xcdaf8d,.51)
    }
    sfx('bonk',.65);shaking=max(shaking,.039);
    for(let i=0;i<8;i++)spark(p,rr(1.2,5.54),i%2?0xff8643:0xffeac4)
 }
}
function serviceSiren(c,t){
 const dist=blip(c,vehicle||player);
 if(dist>45)return;
 if(c.siren&&now>cityLife.sirenAt&&(c===vehicle||c.response)){
    cityLife.sirenAt=now+1.51;
    const amp=(c===vehicle?.018:.045)*(1-clamp(dist/50));
    tone(613,932,.661,amp,'sine');tone(941,621,.71,amp,'sine',.652)
 }
 if(c.style!==12&&c.style!==13)return;
 if(c!==vehicle||sim<(c.signalAt||0))return;
 c.signalAt=sim+.278;
 const si=sin(c.a),co=cos(c.a);
 for(let b of cars)if(b.bot&&!b.dead){
    let dx=b.x-c.x,dz=b.z-c.z,q=dx*si-dz*co,lateral=dx*co+dz*si;
    if(q>1&&q<18&&abs(lateral)<5&&abs(c.y-b.y)<1.98){
       if(abs(ang(c.a,b.a))>1){b.stop=.94;b.brake=.65}
       else{b.vx+=(lateral>0?1:-1)*co*1.87;b.vz+=(lateral>0?1:-1)*si*1.87}
    }
 }
}
function streetTick(t){
 const s=cityLife,c=vehicle||player;
 for(let b of cars){
    if(b.dead)continue;
    if(b.style===14&&b.spray>0&&sim-b.jet.at>.094)b.spray=max(0,b.spray-6*t);
    if(b.style===9&&b.scoopT>0)digAction(b,t);
    if(b.style===13&&b.silentAt&&b.silentAt<sim)b.siren=false;
    if(b.siren&&(b===vehicle||b.response))serviceSiren(b,t)
 }
 if(now>=s.next&&fires.length&&guard&&!guard.free){
    s.next=now+1.21;
    if(s.engines.filter(b=>!b.dead&&b.response).length<2){
       let f=fires.find(f=>f.hot&&!f.out&&f.tries<3&&(!f.truck||f.truck.dead||!f.truck.response)&&f.life>6.9&&f.age>1.62&&blip(c,f.p)<83&&f.p.y<21&&
          !(c.style===14&&blip(c,f.p)<37)&&!s.engines.some(v=>!v.dead&&v.response&&blip(v.response.f.p,f.p)<24));
       if(f)dispatchFire(f)
    }
 }
 if(typeof cityEncounters==='function')cityEncounters(t)
}

