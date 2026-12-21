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
   function available(){
     return !gate&&!paused&&!hudPause&&!player.stool&&!Takeover.active()&&!guard?.awaitStart&&
       !Online.page&&!Online.arena&&!director&&!guard?.ended&&!race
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
     c.bot=false;c.motorRemote=true;c.motorSeat=2;c.motorPeople=[c.driver,null,player];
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
     const free=!!ticket.street,price=free?0:Solo.fare(length);
     ticket.local={name,path,left:length,i:0,into:0,price,expires:performance.now()+90000};
     ticket.cb({price,token:ticket.ref,street:free,free,distance:round(length)})
   }
   function start(ticket,cb){
     const route=ticket.local,at=route.path[0];
     if(performance.now()>route.expires)return cb({error:'行程报价已失效，请重新选点'});
     if(!ticket.street){
       if(solo||!Online.solo||blip(actor(),at)>18||vehicle&&vehicle!==ticket.park)
         return cb({error:'上车位置已变化，请重新选点'});
       if(!Online.spendSolo(route.price,'地图打车 · '+route.name))return cb({error:'余额不足，请核对费用'});
       if(vehicle){board();Solo.current()}
       const c=addCar(at.x,at.z,at.a,0x32a690,1,false,false);
       c.y=at.y;c.driver=cabDriver('solo-map-'+ticket.ref);c.driver.seated=true;
       c.bot=false;c.motorRemote=true;c.motorSeat=2;c.motorPeople=[c.driver,null,player];
       c.sp=c.vx=c.vy=c.vz=c.spin=c.turn=0;solo={c,hired:true};
       enterRoadVehicle(c,false,true,false);
       if(guard)rideReady();else syncUI()
     }
     mapStop(ticket);
     solo.route=ticket.local;ticket.quote=null;
     resumeGame();cb({ok:true});
     toast(text('出发 · ','Off to ')+solo.route.name);
   }
   function finish(skip){
     const {c,route}=solo,p=route.path.at(-1),angle=route.path.at(-2).a;
     if(skip){
       if(Solo.occupied({...p,a:angle},c,true)){
         toast(text('落客点正被占用，请稍后再试','Drop-off occupied. Try again shortly.'));
         return
       }
       if(solo.hired&&!Online.spendSolo(skipFee,'跳过行驶过程 · '+route.name))return;
       Object.assign(c,{x:p.x,y:p.y,z:p.z,a:angle})
     }
     c.sp=c.vx=c.vz=0;
     board();if(guard)rideReady();else syncUI();
     toast(text('已到达 ','Arrived at ')+route.name)
   }
   function drive(dt,trip=solo,arrive=finish){
     const {c,route:r}=trip;
     c.door=max(0,c.door-4*dt);
     player.x=c.x;player.y=c.y;player.z=c.z;
     if(!r)return;
     const angle=c.a;
     const cap=c.style===37?10:22;
     const q=r.path[r.i],next=r.path[r.i+1],ahead=q.d-r.into;
     const corner=next.a==null?0:cos(next.a-q.a)<.76?5:cap;
     let speed=min(cap,max(2,Math.sqrt(corner*corner+12*ahead)));
     if((r.check??0)<=sim){
       r.check=sim+.1;
       r.wait=carAhead(c,q.a,trip===solo)
     }
     if(r.wait){
       // Keep the valet handoff unchanged. Passenger cabs wait for the
       // queue to move before unloading a little short on the same deck.
       if(trip!==solo&&c.sp<.1&&r.left<10){arrive(false);return}
       if(trip===solo&&c.sp<.1&&r.left<=20&&abs(c.y-r.path.at(-1).y)<1.8){
         r.held=(r.held||0)+dt;
         if(r.held>=1.8){arrive(false);return}
       }
       speed=0
     }else r.held=0;
     c.sp=max(0,c.sp+clamp(speed-c.sp,-12*dt,5*dt));
     let d=c.sp*dt;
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
       tags=button('skip',(padActive?'→  ':touchUI?'':'K · ')+text('跳过行程','Skip trip')+(solo.hired?' +'+quoteCost(skipFee):''))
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
       const ride=button('ride',hint('ride','F','Y')+text('坐车','Ride'));
       const rob=button('rob',hint('rob','R','L3 + Y')+text('抢车','Take over'));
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
     shell.dataset.mode=target?'near':local?'local':'wait';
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
       #streetRide:not([hidden])[data-mode=local]>span{flex:initial;padding:0 4px}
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
   return {enable:x=>{enabled=x===1},eligible,waiting,boardCar,take:()=>choose(true),sceneKeys,leave,quote,start,ask,action,
     init,tick,reset,hide,drive}
 })();
