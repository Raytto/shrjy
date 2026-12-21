 const nearSites=[0,1,3,5,8,15,16,28],seen=new Set(),pending=[],views=new Set();
 const total=cards.length;
 let settle=0,count=0,openedAt=0,fresh=0,tab=0,filter=0,fromPause=false,step=0,
     nextFlash=0,flashEnd=0,flashAt=0,flash=null,hold=null,
     lastCar=null,tx=0,tz=0,reverse=0,cycling=0;
 const meters=[0,0,0];
 function reset(){
   for(const a of cards)a.value=a.ord=a.at=a.minute=0;
   count=settle=openedAt=fresh=tab=filter=step=flashEnd=flashAt=reverse=cycling=0;
   nextFlash=now+2.95;fromPause=false;hold=lastCar=null;
   seen.clear();pending.length=0;views.clear();meters.fill(0);
   if(flash){flash.hidden=true;flash.textContent=''}
 }
 function record(id,n=1){
   const a=index[id];
   if(!a||a.ord||!(n>a.value)||!Number.isFinite(n))return;
   a.value=min(a.maxVal,n);
   if(a.value<a.maxVal)return;
   a.ord=++count;a.at=now;a.minute=floor(inGameTime()*60+1e-9)%1440;
   if(!pending.length)flashAt=now+.39;
   pending.push(a)
 }
 function event(kind,n){
   if(!guard||director||viewer)return;
   if(kind==='air')record('air',floor(n*100+.0001));
   else if(kind==='rescue'&&n>0)record('aid');
   else if(['angler','species','tableFind','tableSet'].includes(kind))record(kind,n);
   else if(kind==='rally5'||kind==='pot'||kind==='clockout'||kind==='cookie')record(kind);
    else if(kind==='desk')record('ship');
   else if(kind==='service'){
      if(n==='medic')record('aid');
      record('post')
   }
 }
 function rolling(c,dt){
   if(c!==lastCar){
      lastCar=c;reverse=0;settle=now+.42;
      if(c){tx=c.x;tz=c.z}
      return
   }
   if(!c||c.dead)return;
   const x=c.x-tx,z=c.z-tz;
   tx=c.x;tz=c.z;
   if(x*x+z*z>(138*dt+.36)**2){reverse=0;return}
   if(c.rig){
      const leg=c.support===1?1:2;
      if(meters[leg]<40)meters[leg]+=hypot(x,z)
   }else{
      const car=c.style!==15&&c.style!==16;
      if(!car){
         if(c.style===15&&c.originRack&&cycling<50){
            cycling+=hypot(x,z);record('pedal',floor(cycling))
         }
         return
      }
      if(!c.grounded){reverse=0;return}
      if(meters[0]<40)meters[0]+=hypot(x,z);
      const shift=x*sin(c.a)-z*cos(c.a);
      if(c.sp<-.36&&shift<0){
         reverse-=shift;
         record('back',floor(reverse))
      }else reverse=0;
      if(shift>0)record('speed',floor(c.sp*3.6))
   }
   if(!index.ports.ord)record('ports',(meters[0]>=40?1:0)+(meters[1]>=40?1:0)+(meters[2]>=40?1:0))
 }
 // Do not borrow the guidebook's lifetime passport. A new game starts with
 // empty pages even when the map itself already remembers these landmarks.
 function roam(p){
   const {x,y,z}=p;
   if(!vehicle&&!p.fly&&!p.swim){
      if(p.stool?.p?.sunset){
         const h=inGameTime();
         if(h>=16.75&&h<19.5)record('dusk')
      }
      if(y>=.76&&x>117&&x<181&&z>336&&z<420&&p.ground&&bridgeTop(x,z,y+.61)>.65)record('lily');
      if(y>12&&(p.ground||p.stool)&&(!index.floor.ord||!index.cloud.ord||!index.own.ord)){
         const q=occupiedRoom(p);
         if(q){
            if(q.b.name==='软件园 D4'&&q.l===4)record('floor');
            if(q.b.hosts&&q.l>=q.b.levels)record('cloud');
            if(q.b.placed&&q.b.kind==='royal'&&q.l===40)record('own')
         }
      }
   }
   if(seen.size===nearSites.length||y< -2.4||p.fly||vehicle?.rig&&vehicle.support>1)return;
   for(const i of nearSites){
      if(seen.has(i))continue;
      const d=districts[i];
      if(!d||abs(z-d.b)>191||i===28&&(y<62||y>88)||i!==28&&y>20)continue;
      if((x-d.a)**2+(z-d.b)**2>16**2&&(x-d.x)**2+(z-d.z)**2>(i===15?48:22)**2)continue;
      seen.add(i);
      if(i===28)record('peak');
      else if(i>=15)record('twin',Number(seen.has(15))+Number(seen.has(16)));
      else record('parks',seen.size-Number(seen.has(15))-Number(seen.has(16))-Number(seen.has(28)))
   }
 }
 function sample(g){
   roam(vehicle||player);
   if(g.stamps)record('stamp');
   if(g.paidLeave>0)record('bean');
   if(g.tasted){
      const n=g.tasted;
      record('eat',(n&1)+(n>>1&1)+(n>>2&1));
      if(n&4&&index.bean.ord)record('pair')
   }
   if(g.hotelWake)record('hotel');
   if(stats.greet)record('mate');
   if(blocks.length)record('brick',blocks.length);
   if(playerSites.some(b=>b.kind==='royal'))record('home');
   if(playerSites.some(b=>b.parking))record('builtD4');
   if(stats.swirls)record('wind');
   if(stats.toppled)record('fall');
   if(onMountainRoad(vehicle||player))record('flow');
   if(atLongquanView(vehicle||player))record('mend');
   if(g.baskets)record('basket');
   if(g.basketChain)record('chain',g.basketChain);
   if(g.goals)record('goal');
   if(g.carGoals)record('four');
   if(g.serves)record('serve');
   if(stats.rides)record('ride');
   if(stats.races)record('race');
   // Temporary equipment sets done=5 and crowns=5. Only count the real run.
   if(!g.rushMode&&!g.free){
      if(g.earned?.length)record('crown');
      record('combo',g.best);
      record('mid',g.done);
      record('win',g.done);
      record('wave',max(g.siegeRecord||0,g.phase==='infinite'?g.waveKills:0))
   }
 }
 function tick(dt){
    if(!guard||director||viewer)return;
    if(vehicle||lastCar)rolling(vehicle,dt);
    if((step-=dt)<=0||guard.ended){
       step=.126;
       sample(guard)
    }
    if(hold||pending.length)notifyHUD()
 }
