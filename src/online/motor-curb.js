 // Passenger trips start in an existing street vehicle. In Online only
 // the server may reserve it, price the trip, move the car or take money.
 const Curb=(()=>{
   let enabled=false,solo=null,asking=null,shell=null,target=null,last='',refresh=0;
   const en=()=>window.parkLanguage.en;
   const text=(cn,english)=>en()?english:cn;
   function passengerCab(c){
     if(!c||c.dead||c.motorId||c.rig||!c.driver?.seated||(c.style!==1&&c.style!==37)||
        c.trackCar||c.onlineRace||c.cupBot||c.response||c.passenger||c.hull<=0||c.motorEnergy===0||
        player.swim||abs(c.y-player.y)>1.27||abs(c.vy)>2.5||abs(c.roll||0)>1.25||race||director)return false;
     if(Online.active&&(!enabled||!ready||Online.arena||!c.streetId||busy()||Online.me?.activity||
       DriverDesk.job||booked()))return false;
     return true
   }
   function eligible(c){return passengerCab(c)&&takeoverReady(c)}
   // Booked cabs expose one door at a time. A private car with a free
   // passenger seat uses the usual vehicle key instead.
   function taxiSeat(c){return c?.motorId?!!fleet.get(c.motorId)?.data.cab:passengerCab(c)}
   function waiting(){
     if(!vehicle)return null;
     if(!Online.active)return solo?.c===vehicle&&!solo.route?vehicle:null;
     const s=mine(),v=s?.data.cab;
     return s?.c===vehicle&&v?.street&&!v.paid&&v.for===self()?vehicle:null
   }
   function paid(){
     if(!vehicle)return null;
     if(!Online.active)return solo?.hired&&solo.c===vehicle?vehicle:null;
     const s=mine(),v=s?.data.cab;
     return s?.c===vehicle&&v?.street&&v.paid&&v.for===self()?vehicle:null
   }
   function changing(){
     if(Online.active||!solo?.route||vehicle!==solo.c)return null;
     const r=solo.route;
     return {c:solo.c,previous:r,fee:r.price,free:!solo.hired,left:r.left,name:r.name}
   }
   function available(){
     return !gate&&!paused&&!hudPause&&!player.stool&&!Takeover.active()&&!guard?.awaitStart&&
       !Online.page&&!Online.arena&&!director&&!guard?.ended&&!race
   }
   // Project the rider's heading onto the near side of the cab. If the
   // player faces away or past the car, use the row they stand next to.
   // The three-wheeler has only a two-place bench behind its driver.
   function taxiDoorSeat(p,c){
     if(c.style===37)return 2;
     const x=p.x-c.x,z=p.z-c.z,s=Math.sin(c.a),k=Math.cos(c.a);
     const side=x*k+z*s,row=z*k-x*s;
     const inward=-Math.sign(side)*Math.sin(p.a-c.a);
     const hit=inward>.2?row-Math.cos(p.a-c.a)*Math.max(0,Math.abs(side)-.95)/inward:row;
     const door=Math.abs(hit)<=2?hit:row;
     return door>.5?(side>0?3:2):1
   }
   function seatPassenger(c){
     c.bot=false;c.motorRemote=true;c.motorSeat=taxiDoorSeat(player,c);
     c.motorPeople=[c.driver,null,null];
     c.motorPeople[c.motorSeat]=player
   }
   function boardCar(c){
     if(vehicle||!eligible(c)||!available()||blip(c,player)>6.71)return false;
     if(Online.active){
       if(pending||rideInfo)return false;
       ZoneNet.flush();wait('hail',{street:c.streetId,style:c.style},c);
       return true
     }
     if(c.metroLane)CDRoads.traffic.untrack(c);
     if(c.autoFlow)AutoFlow.untrack(c);
     seatPassenger(c);
     c.sp=c.vx=c.vy=c.vz=c.spin=c.turn=0;
     solo={c,route:null};
     enterRoadVehicle(c,false,true,false);
     return true
   }
   function choose(rob,expected=null){
     if(!available()||vehicle||pending)return false;
     closestActors();
     const c=boardingTarget();
     if(!eligible(c)||expected&&c!==expected||blip(c,player)>6.71)return false;
     if(rob)Takeover.begin(c);
     else if(boardCar(c)){if(!Online.active){if(guard)rideReady();else syncUI()}}
     else return false;
     hide();return true
   }
   // The shared boarding verb already checked the water and door. Do not
   // rescan actors while collecting keys, or switch to a new taxi on press.
   function sceneKeys(add,c,verb){
     if(verb!=='坐车'||vehicle||pending||!passengerCab(c)||!available()||blip(c,player)>6.71)return;
     add('rob',61,()=>choose(true,c),c,null,'抢车')
   }
   function leave(c){
     if(!solo||c!==solo.c)return;
     c.motorRemote=false;c.motorPeople=null;c.motorSeat=-1;
     c.sp=c.vx=c.vz=c.vy=c.turn=c.spin=0;
     if(solo.hired){
       if(nearCar===c)nearCar=null;
       const i=cars.indexOf(c);if(i>=0)cars.splice(i,1);
       c.driver=null
     }
     solo=null;hide()
   }
   function quote(ticket,points,name){
     const path=[];
     let length=0;
     for(const [x,y,z] of points){
       const prev=path.at(-1),p={x,y,z};
       if(prev){
         const dist=blip(p,prev);
         if(dist<.35)continue;
         prev.d=dist;prev.a=atan2(p.x-prev.x,prev.z-p.z);length+=dist
       }
       path.push(p)
     }
     if(length<22||path.length<2)return ticket.cb({error:'就在附近，步行更方便'});
     const prior=ticket.change?.previous;
     const free=prior?ticket.change.free:!!ticket.street;
     const meter=length+(prior?max(0,prior.meter-prior.left):0),price=free?0:Solo.fare(meter);
     ticket.local={name,path,left:length,meter,i:0,into:0,price,expires:performance.now()+90000};
     ticket.cb({price,token:ticket.ref,street:free,free,distance:round(length)})
   }
   function start(ticket,cb){
     const route=ticket.local,at=route.path[0];
     if(performance.now()>route.expires)return cb({error:'行程报价已失效，请重新选点'});
     if(ticket.change){
       if(!solo||solo.c!==vehicle||solo.route!==ticket.change.previous||blip(solo.c,at)>.25||
          abs(solo.c.y-at.y)>.25||abs(solo.route.left-ticket.change.left)>.25)
         return cb({error:'车辆位置已变化，请重新选点'});
       const diff=route.price-solo.route.price;
       if(diff&&!Online.spendSolo(diff,(diff>0?'改终点补款 · ':'改终点退款 · ')+route.name))
         return cb({error:diff>0?'余额不足，请核对费用':'余额已达上限，无法退款'});
     }else if(!ticket.street){
       if(solo||!Online.solo||blip(actor(),at)>18||vehicle&&vehicle!==ticket.park)
         return cb({error:'上车位置已变化，请重新选点'});
       if(!Online.spendSolo(route.price,'地图打车 · '+route.name))return cb({error:'余额不足，请核对费用'});
       if(vehicle){board();Solo.current()}
       const c=addCar(at.x,at.z,at.a,0x32a690,1,false,false);
       c.y=at.y;c.driver=cabDriver('solo-map-'+ticket.ref);c.driver.seated=true;
       seatPassenger(c);
       c.sp=c.vx=c.vy=c.vz=c.spin=c.turn=0;solo={c,hired:true};
       enterRoadVehicle(c,false,true,false);
       if(guard)rideReady();else syncUI()
     }
     mapStop(ticket);
     solo.route=ticket.local;ticket.quote=null;
     resumeGame();cb({ok:true});
     toast((ticket.change?text('改往 ','Now heading to '):text('出发 · ','Off to '))+solo.route.name);
   }
   // Match the room's final 20 m search, with the local street geometry
   // available here for parked traffic, bollards and low riverbanks.
   function clearKerb(c,p){
     return !Solo.occupied(p,c,true)&&!obAt(p.x,p.y+.11,p.z,1.02,1.96,.38)&&
       !(p.y<.08&&overWater(p.x,p.z)&&!CDRoads.inTube(p.x,p.y,p.z))
   }
   function landing(c,path){
     const end=path.at(-1);
     let back=0,used=0;
     for(let i=path.length-2;i>=0&&back<=20;i--){
       const a=path[i],b=path[i+1];
       while(back<=20&&back<=used+a.d){
         const k=(back-used)/a.d;
         const p={x:mix(b.x,a.x,k),y:mix(b.y,a.y,k),z:mix(b.z,a.z,k),a:a.a,back};
         if(abs(p.y-end.y)<2.45&&clearKerb(c,p))return p;
         back+=back?2:4
       }
       used+=a.d
     }
     return null
   }
   function waitKerb(r,manual){
     if(manual||!r.waitingKerb)toast(text('附近暂无安全落客点，司机会靠边等候','No safe drop-off nearby. Your driver will wait.'));
     r.waitingKerb=true
   }
   function finish(skip){
     const {c,route}=solo,p=!skip&&clearKerb(c,c)?c:landing(c,route.path);
     if(!p){waitKerb(route,skip);return}
     if(skip&&solo.hired&&!Online.spendSolo(skipFee,'跳过行驶过程 · '+route.name))return;
     if(p!==c)Object.assign(c,{x:p.x,y:p.y,z:p.z,a:p.a});
     const nearby=blip(c,route.path.at(-1))>1;
     c.sp=c.vx=c.vz=0;
     board();if(guard)rideReady();else syncUI();
     toast(nearby?text('目的地附近已安全靠边','Pulled over safely near your destination.'):text('已到达 ','Arrived at ')+route.name)
   }
   function drive(dt,trip=solo,arrive=finish){
     const {c,route:r}=trip;
     c.door=max(0,c.door-4*dt);
     player.x=c.x;player.y=c.y;player.z=c.z;
     if(!r)return;
     if(trip===solo&&r.i===r.path.length-1){arrive(false);return}
     const angle=c.a;
     const cap=c.style===37?10:22;
     const q=r.path[r.i],next=r.path[r.i+1],ahead=q.d-r.into;
     const corner=next.a==null?0:cos(next.a-q.a)<.76?5:cap;
     let speed=min(cap,max(2,Math.sqrt(corner*corner+12*ahead)));
     if((r.check??0)<=sim){
       r.check=sim+.1;
       r.wait=carAhead(c,q.a,trip===solo);
       if(trip===solo&&r.left<=36){
         r.stop=landing(c,r.path);
         if(r.stop)r.waitingKerb=false
       }
     }
     let room=Infinity;
     if(trip===solo&&(r.stop===null||r.stop?.back)){
       room=max(0,r.left-(r.stop?.back??22));
       speed=min(speed,Math.sqrt(12*room));
       if(room<.001){
         c.sp=c.vx=c.vz=0;
         if(!r.stop){waitKerb(r,false);return}
         r.wait=true
       }
     }
     if(r.wait){
       // Keep the valet handoff unchanged. Passenger cabs wait for the
       // queue to move before unloading a little short on the same deck.
       if(trip!==solo&&c.sp<.1&&r.left<10){arrive(false);return}
       if(trip===solo&&c.sp<.1&&r.stop===null){waitKerb(r,false);return}
       if(trip===solo&&c.sp<.1&&r.left<=20.001&&abs(c.y-r.path.at(-1).y)<2.45){
         r.held=(r.held||0)+dt;
         if(r.held>=1.8){arrive(false);return}
       }
       speed=0
     }else r.held=0;
     c.sp=max(0,c.sp+clamp(speed-c.sp,-12*dt,5*dt));
     let d=min(room,c.sp*dt);
     r.left=max(0,r.left-d);
     while(d>0){
       const from=r.path[r.i],to=r.path[r.i+1],left=from.d-r.into;
       const step=min(left,d),u=(r.into+step)/from.d;
       c.x=mix(from.x,to.x,u);c.y=mix(from.y,to.y,u);c.z=mix(from.z,to.z,u);
       c.a+=clamp(atan2(sin(from.a-c.a),cos(from.a-c.a)),-2.6*dt,2.6*dt);
       c.roadAngle=clamp(atan2(to.y-from.y,from.d),-.25,.25);
       if(d<left){r.into+=d;break}
       d-=left;r.into=0;
       if(++r.i===r.path.length-1){arrive(false);return}
     }
     c.vx=c.sp*sin(c.a);c.vz=-c.sp*cos(c.a);
     player.x=c.x;player.y=c.y;player.z=c.z;
     const da=ang(angle,c.a);
     if(modeCam===1){driveCam+=da;player.a+=da}
     c.turn=damp(c.turn,clamp(da*2.4,-.4,.4),7,dt);
     c.pitch=c.roadAngle||0;c.trip+=c.sp*dt;
     c.tyrePhase=((c.tyrePhase||0)-c.sp*dt/(c.def.r||.34))%TAU;
     for(const wheel of c.wheels||[]){wheel.phase=c.tyrePhase;wheel.turn=wheel.front?-c.turn:0}
     if(c.driver)Object.assign(c.driver,{x:c.x,y:c.y,z:c.z,a:c.a})
   }
   function carAhead(c,a,passenger){
     const u=sin(a),v=cos(a),braking=c.sp*c.sp/21,range=braking+(passenger?15:7);
     for(const other of cars){
       if(c===other||other.dead||abs(c.y-other.y)>2.1)continue;
       const dx=other.x-c.x,dz=other.z-c.z;
       if(abs(dx)>range||abs(dz)>range)continue;
       const forward=dx*u-dz*v;
       if(forward<=1||abs(dx*v+dz*u)>=1.85)continue;
       let gap=5;
       if(passenger){
         // Reserve both bumpers and the 100 ms between traffic checks.
         const da=(other.a??0)-a;
         const body=((c.def?.d??4.8)+(other.def?.d??4.8)*abs(cos(da))+(other.def?.w??2)*abs(sin(da)))*.5;
         gap=body+1.2+.1*c.sp
       }
       if(forward<braking+gap)return true
     }
     return false
   }
   function ask(){
     const c=paid();
     if(!c||!available())return false;
     asking=c;refresh=0;show();
     return true
   }
   function action(){
     if(!available()||pending)return false;
     if(vehicle&&booked()?.data.cab?.valet){confirmSkip();return true}
     if(waiting()){hide();openAtlas();return true}
     if(solo?.route&&vehicle===solo.c){if(solo.hired)return ask();finish(true);return true}
     if(paid())return ask();
     return false
   }
   function hide(){
     if(shell)shell.hidden=true;
     asking=null;target=null
   }
   function show(){
     const now=performance.now();
     if(!shell||!available()){hide();return}
     if(now<refresh)return;
     refresh=now+100;
     const waitingHere=waiting(),ride=paid(),local=solo?.route;
     if(asking&&asking!==ride)asking=null;
     const candidate=!vehicle&&nearCar&&boardingTarget();
     let title='',tags='',amount='';
     const button=(id,caption,off=false)=>'<button type="button" data-curb="'+id+'"'+(off?' disabled':'')+'>'+caption+'</button>';
     target=null;
     if(waitingHere){
       title=text('师傅问，去哪儿？','Driver · Where to?');
       tags=button('map',(padActive?'→  ':touchUI?'':'M · ')+text('打开地图选点','Choose on map'))
     }else if(local&&vehicle===solo.c&&!asking){
       title=StreetNav.metres(local.left)+' · '+(solo.hired?text('已付 ','Paid ')+money(local.price):text('单机免费','Free ride'));
       tags=button('change',(padActive||touchUI?'':'M · ')+text('改终点','Change stop'))+
         button('skip',(padActive?'<kbd>→</kbd> ':touchUI?'':'<kbd>K</kbd> ')+text('跳过行程','Skip ride')+(solo.hired?' +'+quoteCost(skipFee):''))
     }else if(asking){
       const enough=(Online.me||Online.solo).cash>=skipFee;
       title=text(enough?'跳过行程，额外支付':'余额不足，跳过需支付',enough?'Skip for an extra':'Need');
       amount=' '+quoteCost(skipFee);
       tags=button('back',text('继续坐车','Keep riding'))+button('pay',text('确认跳过','Confirm'),!enough||pending)
     }else if(eligible(candidate)&&blip(candidate,player)<=6.71&&!pending){
       target=candidate;
       const hint=(id,fallback,pad)=>{
         if(padActive)return pad+' · ';
         if(touchUI)return '';
         const key=typeof SceneKeys==='undefined'?fallback:SceneKeys.label(id,fallback);
         return key?key+' · ':''
       };
       const ride=button('ride',hint('ride','E','Y')+text('坐车','Ride'));
       const rob=button('rob',hint('rob','F','L3 + Y')+text('抢车','Take over'));
       tags=touchUI||padActive?rob+ride:ride+rob
     }else{hide();return}
     // Waiting for a destination and a local passenger trip both hide
     // the ordinary dashboard. Keep the same dismount key in this panel.
     if(!asking&&!touchUI&&!padActive&&(waitingHere||local&&vehicle===solo.c)){
       const key=typeof SceneKeys==='undefined'?'F':SceneKeys.label('ride','F');
       if(key)title+=' · '+key+' '+text('下车','Get out')
     }
     const html=(title?'<span>'+title+amount+'</span>':'')+tags;
     if(last!==html){shell.innerHTML=html;last=html}
     shell.dataset.mode=target?'near':asking?'confirm':local?'local':'wait';
     shell.hidden=false
   }
   function quoteCost(fee){
     return ItemPrice.tag(fee,(Online.me||Online.solo).cash,n=>'¥'+n.toLocaleString('zh-CN'))
   }
   function init(){
     if(shell)return;
     shell=document.createElement('div');shell.id='streetRide';shell.className='priceArea';shell.hidden=true;
     shell.setAttribute('translate','no');
     shell.addEventListener('pointerdown',e=>e.stopPropagation());
     shell.addEventListener('click',e=>{
       e.stopPropagation();
       if(!available()||shell.hidden)return;
       const op=e.target.closest('[data-curb]')?.dataset.curb;
       if((op==='ride'||op==='rob')&&target)choose(op==='rob',target);
       if(op==='map'||op==='skip')action();
       if(op==='change'&&changing()&&!pending){hide();openAtlas(null,false,false,true)}
       if(op==='back')hide();
       if(op==='pay'&&asking&&paid()===asking&&!pending&&(Online.me||Online.solo).cash>=skipFee){
         hide();
         if(!Online.active){
           if(solo?.hired)finish(true);
           return
         }
         wait('skip')
       }
     });
     const css=document.createElement('style');
     css.textContent=`
       #streetRide:not([hidden]){
         position:fixed;z-index:18;top:50%;left:50%;transform:translate(-50%,-50%);
         display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:7px;
         background:#0c1c2be8;color:#f6faff;border:1px solid #577287;
         border-radius:17px;box-shadow:0 4px 18px #02081344;
         padding:10px;max-width:92vw;width:max-content;font:700 14px/1.35 system-ui;
       }
       #streetRide:not([hidden])>span{flex-basis:100%;text-align:center}
       #streetRide:not([hidden])[data-mode=near],#streetRide:not([hidden])[data-mode=local]{
         top:65%;padding:5px 6px;border-radius:14px;font-size:12px;
       }
       #streetRide:not([hidden])[data-mode=local]{
         top:auto;bottom:calc(88px + env(safe-area-inset-bottom));transform:translateX(-50%)
       }
       #streetRide:not([hidden])[data-mode=local]>span{flex:initial;padding:0 4px}
       @media(max-width:700px),(max-height:530px){
         #streetRide:not([hidden])[data-mode=local]{bottom:calc(76px + env(safe-area-inset-bottom))}
       }
       @media(max-width:470px) and (orientation:portrait){
         #streetRide:not([hidden])[data-mode=local]{bottom:calc(193px + env(safe-area-inset-bottom))}
       }
       #streetRide button{padding:7px 16px;border-radius:11px;min-height:40px;
         background:#20384c;color:white;border:1px solid #63819b;font:inherit;cursor:pointer;touch-action:manipulation}
       #streetRide button:last-child:not([data-curb=rob]),#streetRide button[data-curb=ride]{color:#132334;background:linear-gradient(150deg,#ffdc84,#f7ba54);border-color:#ffe9ae}
       #streetRide button:disabled{opacity:.48}
       body:has(#sheet:not([hidden])) #streetRide:not([hidden]){display:none}
     `;
     document.head.append(css);document.body.append(shell)
   }
   function tick(dt){
     if(solo){
       if(Online.active||vehicle!==solo.c||vehicle.dead||!vehicle.driver?.seated)leave(solo.c);
       else drive(dt)
     }
     if(!vehicle&&!nearCar&&!target&&shell?.hidden)return;
     show()
   }
   function reset(){
     if(solo)leave(solo.c);
     enabled=false;refresh=0;hide()
   }
   return {enable:x=>{enabled=x===1},eligible,taxiSeat,waiting,changing,boardCar,take:c=>choose(true,c),sceneKeys,leave,quote,start,ask,action,
     init,tick,reset,hide,drive}
 })();
