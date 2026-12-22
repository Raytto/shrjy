// Single-player workshop and driver service. Only the public price lists
// and car models are shared with Online. Nothing here can mint a room car.
const Solo=(()=>{
 const washes=new Map();
 // Each single-player loadout owns its own garage, including the reserve
 // while rampage is active. Never apply a local row to a network vehicle.
 const garages=new WeakMap();
 function checkpoint(g,rows){
   if(Online.active||!g)return;
   if(rows){
     const table={};
     for(const [style,s] of Object.entries(rows)){
       if(!/^\d{1,3}$/.test(style)||!Number.isFinite(s?.hp)||!Number.isFinite(s.fuel)||!Number.isFinite(s.color))continue;
       table[style]={hp:clamp(s.hp,0,100),fuel:clamp(s.fuel,0,100),color:s.color,revision:s.revision||0,mods:s.mods}
     }
     garages.set(g,table);
     if(g===guard&&customer&&customer===Online.solo)garage=table
   }
   if(owned&&garages.get(g)===garage)save(owned);
   return garages.get(g)||{}
 }
 // Street kits stay on the actual vehicle, separate from both the local
 // garage and every other car of this style. Do not retain despawned cars.
 let temporary=new WeakMap();
 let customer=null,book=null,active=null,trip=null,owned=null,visit=null,quoted=null,clockMs=0,serial=0;
 const clock=()=>clockMs;
 const busy=()=>!!trip;
 const byId=id=>active?.data.id===id?active:null;
 const booked=()=>trip&&active?.data.cab?active:null;
 function reset(){
   if(!customer)return;
   Valet.reset();Roadside.reset();
   for(const c of cars){
     const prior=temporary.get(c);
     if(!prior)continue;
     c.color=prior.data.baseColor;c.tuneRevision=0;Tyres.mount(c,null)
   }
   temporary=new WeakMap();
   clearDriver();washes.clear();customer=active=owned=trip=quoted=visit=null;
   ready=false;pending=rideInfo=null;catalog.clear();sites=[];garage={};clearDashboard()
 }
 function prepare(){
   const user=Online.solo;
   if(!user||Online.active)return false;
   if(customer!==user){
     reset();
     customer=user;book??=soloMotorMenu();
     catalog.clear();
     for(const s of book.catalog)catalog.set(s.style,s);
     sites=book.stops.map(([kind,name,x,z,a,ref,bay],id)=>{
       const s={kind,name,x,z,a,ref,bay,id,pin:86000+id,y:0};
       if(kind==='shop'||kind==='wash')s.front=book.front(s);
       return s
     });
     WorkshopFront.configure(sites);
     garage={};
     if(globalThis.parkDesktop){
       garage=garages.get(guard)||garage;
       garages.set(guard,garage)
     }
     skipFee=book.skipFee;ready=true
   }
   current();return true
 }
 function current(){
   const c=vehicle;
   if(!active&&!c)return null;
   if(active&&(active.c!==c||c?.dead)){
     if(active===owned)save(active);
     if(trip&&!trip.data.cab)note('已取消代驾，未扣款');
     clearDriver();active=null;rideInfo=null;visit=null;
     if(!c||c.dead)clearDashboard()
   }
   if(!c||c.dead||!catalog.has(c.style)||c.rig||c.motorId||c.motorRemote&&!trip)return null;
   if(!active){
     const style=c.style,id='solo-'+(++serial);
     active=owned?.c===c?owned:temporary.get(c)||{c,data:{id,style,owner:null,baseColor:c.color,fuel:100,people:[]}};
     rideInfo={style,id:active.data.id,seat:0}
   }
   const d=active.data;
   if(!trip){
     d.x=c.x;d.y=c.y;d.z=c.z;d.a=c.a;
     d.hp=hpOf(c);d.color=c.color;d.fuel=c.motorEnergy??d.fuel;
     d.people[0]=self();if(c.passenger)d.people[1]='passenger';else d.people.length=1;
     d.weekend=!!(c.weekend||c.trackCar||c.onlineRace||c.cupBot||race);
     if(owned===active)save(active);
   }
   return active
 }
 function clearDriver(){
   if(!trip)return;
   const {c,data:d}=trip;
   d.cab=d.valet=null;d.people=[self()];
   c.motorRemote=c.motorHold=false;c.motorPeople=null;c.motorSeat=-1;
   c.sp=c.slip=c.vx=c.vy=c.vz=c.turn=c.spin=0;
   Roadside.observe(d);trip=null;quoted=null;
   if(rideInfo)rideInfo.seat=0;
   if(!c.dead)Tyres.reset(c,true)
 }
 function send(cmd,m){
   if(!customer||Online.active)return false;
   const user=customer;
   Promise.resolve().then(()=>{
     if(user===customer&&user===Online.solo&&!Online.active)handle(cmd,m)
   });return true
 }
 const fail=text=>receive({t:'motor.error',text});
 const ok=text=>receive({t:'motor.ok',text});
 const pay=(cost,label)=>cost===0||customer.cash>=cost&&Online.spendSolo(cost,label)!==false;
 const poor=()=>fail('余额不足，请核对费用');
 const nearest=()=>sites.filter(s=>s.kind==='shop').sort(nearby)[0];
 // Racks alongside a door are close to the centre of a bay but outside
 // the swept body. Use the receiving car's real footprint at the stop.
 function occupied(q,c,unload=false){
   const co=cos(q.a),si=sin(q.a),width=(c?.def?.w??2)*.5+(unload?1.2:.23),length=(c?.def?.d??4.8)*.5+.29;
   return cars.some(o=>{
     const dx=o.x-q.x,dz=o.z-q.z;
     if(o===c||o.dead||abs(o.y-q.y)>2.2||abs(dx)>14||abs(dz)>14)return false;
     const a=(o.a??0)-q.a,u=abs(cos(a)),v=abs(sin(a));
     const x=dx*co+dz*si,z=dz*co-dx*si,w=(o.def?.w??2)*.5,l=(o.def?.d??4.8)*.5;
     if(abs(x)>=width+u*w+v*l||abs(z)>=length+v*w+u*l)return false;
     return abs(dx*cos(o.a??0)+dz*sin(o.a??0))<w+width*u+length*v&&
       abs(dz*cos(o.a??0)-dx*sin(o.a??0))<l+width*v+length*u
   })
 }
 function save(s){
   const c=s.c,d=s.data;
   if(d.owner!==customer.id)return;
   d.hp=c.dead?0:hpOf(c);
   const row=garage[d.style]??={};
   row.hp=d.hp;row.fuel=d.fuel;row.color=d.color;row.revision=d.revision||0;row.mods=d.mods
 }
 function retire(){
   if(!owned)return;
   const c=owned.c;
   if(nearCar===c)nearCar=null;
   const i=cars.indexOf(c);if(i!==-1)cars.splice(i,1);
   washes.delete(owned.data.id);owned=null
 }
 function deliver(style,q,first){
   const spec=catalog.get(style),saved=garage[style];
   if(first)garage[style]={hp:100,fuel:100,color:spec.color,revision:0};
   // Move a parked same-model car instead of making a second physical copy.
   if(!first&&owned?.data.style===style&&!owned.c.dead&&cars.includes(owned.c)){
     const c=owned.c;
     Object.assign(c,poseOf(q),{sp:0,vx:0,vy:0,vz:0,turn:0,spin:0,slip:0,roll:0,pitch:0});
     Tyres.reset(c,true);return c
   }
   retire();
   const data={...garage[style],style,id:'solo-'+(++serial),owner:customer.id,people:[]};
   const c=addCar(q.x,q.z,q.a,data.color,style,false,false);
   c.y=q.y||0;c.motorEnergy=data.fuel;c.motorElectric=spec.power==='ev';
   c.tuneRevision=data.revision||0;c.lastTaken=sim;
   if(saved?.mods)Tyres.mount(c,saved.mods);
   updateHull(c,data.hp);Tyres.reset(c,true);
   owned={c,data};return c
 }
 function order(kind,m,s){
   if(blocked()||trip||owned?.c.passenger)return fail('请先下车并等乘客离开');
   if(owned)save(owned);
   const buy=kind==='buy',row=garage[s.style];
   if(buy?!s.price||row:!row?.hp)return fail('车辆不可用，请检查车库和车况');
   if(![m.x,m.y,m.z,m.a].every(Number.isFinite)||blip(m,player)>14)return fail('送车地址已变化');
   const price=buy?s.price:s.delivery;
   if(!pay(price,buy?'单人购车':'单人送车'))return poor();
   deliver(s.style,m,buy);ok('车辆已送达 · '+titleOf(s)+' · ¥'+price)
 }
 function stopped(s,fromMap=false){
   const c=s?.c;
   return c&&!c.dead&&!s.data.weekend&&!c.passenger&&!c.motorRemote&&!trip&&
     (fromMap&&gate==='map'||abs(c.sp)<=1.6)&&abs(c.roll||0)<1
 }
 function quoteDriver(m){
   const map=m.site===null&&Number.isSafeInteger(m.mapRef)&&m.mapRef>0;
   const s=current(),site=map?null:nearest();
   if(!stopped(s,map)||s.data.id!==m.id||!map&&site?.id!==m.site||!s.data.hp)return fail('请停稳当前车辆，结束其他订单后再试');
   const d=s.data,spec=catalog.get(d.style),path=[];
   if(!spec||spec.flight||!Array.isArray(m.route)||m.route.length<2)return fail('请重新选择路线');
   const stops=map?[]:book.waypoints(site),target=stops.at(-1);
   if(!map&&occupied(target,s.c))return fail('附近工位有车，稍后再试或自行前往');
   let length=0;
   for(const [x,y,z] of [...m.route,...stops.slice(1).map(q=>[q.x,q.y,q.z])]){
     const q={x,y,z},prev=path.at(-1);
     if(prev){
       const len=blip(prev,q);if(len<.35)continue;
       prev.a=atan2(x-prev.x,prev.z-z);prev.d=len;length+=len
     }
     path.push(q)
   }
   if(!Number.isFinite(length)||length<4||blip(s.c,path[0])>.8||!map&&blip(target,path.at(-1))>.6)
     return fail('未找到可通行的路线');
   path.at(-1).a=map?path.at(-2).a:target.a;
   if(map&&occupied(path.at(-1),s.c))return fail('落客点已有车辆，请重新选点');
   const cost=spec.range?100*length/spec.range:0;
   if(cost&&cost+.03>d.fuel)return fail('续航不足，请先补能');
   const fee=book.fare(0,length),escort=spec.seats===1;
   const receipt={at:clock(),token:++serial,id:d.id,site:m.site,name:map?m.name:site.name,fee,distance:Math.round(length),escort,
     ...(map?{mapRef:m.mapRef,stop:poseOf(path.at(-1))}:{})};
   quoted={...receipt,path,initial:d.fuel,length,cost};
   receive({t:'motor.valetQuote',...receipt})
 }
 function call(m){
   const s=current(),q=quoted;
   if(!q||m.token!==q.token||m.price!==q.fee||m.site!==q.site||m.mapRef!==q.mapRef||
      !stopped(s,q.site===null)||m.id!==s.data.id||q.cost&&s.data.fuel<q.cost+.03||
      s.data.id!==q.id||clock()-q.at>90000||blip(s.c,q.path[0])>.8)return fail('代驾报价已失效，请重新预约');
   if(customer.cash<q.fee)return poor();
   s.data.valet={...poseOf(s.c),name:q.name,fee:q.fee,take:clock()+3800,at:clock()};
   trip={...s,plan:q,route:{path:q.path,left:q.length,i:0,into:0}};
   quoted=null;s.c.motorHold=true;s.c.sp=s.c.vx=s.c.vz=s.c.turn=s.c.spin=s.c.slip=0;
   Roadside.observe(s.data);ok('代驾师傅已接单，骑电动车赶来。上车后扣款。')
 }
 function take(){
   const {c,data:d,plan:q}=trip,r=d.valet;
   if(c.passenger||blip(c,r)>1||occupied(q.path.at(-1),c)||abs(c.roll||0)>1||!pay(q.fee,(q.site===null?'地图代驾 · ':'改装店代驾 · ')+q.name)){
     clearDriver();note('代驾已取消，未扣款 · 请确认余额、车辆和落客点');return
   }
   d.valet=null;
   d.cab={for:customer.id,paid:true,valet:true,site:q.site,escort:q.escort,name:q.name+(q.site===null?'':'改装店'),remaining:q.length};
   d.people=[null,self()];rideInfo.seat=1;trip.start=clock()+520;
   Roadside.observe(d);populate(active);
   note((q.escort?'您乘电动车随行':'您已坐在副驾驶')+' · 代驾费 ¥'+q.fee)
 }
 function consume(){
   const {c,data:d,plan:q,route}=trip;
   d.cab.remaining=route.left;
   c.motorEnergy=d.fuel=trim(max(0,q.initial-q.cost*(1-route.left/q.length)))
 }
 function finish(skip){
   const {c,data:d,plan:q,route}=trip,bay=q.path.at(-1),clear=!occupied(bay,c);
   if(skip&&!clear)return fail(q.site===null?'落客点正被占用，请稍后再试':'工位正被占用，请稍后再试');
   if(skip&&!pay(skipFee,'跳过代驾过程 · '+q.name))return poor();
   const arrived=clear&&(skip||blip(c,bay)<.65);
   if(arrived){Object.assign(c,poseOf(bay),{pitch:0,roll:0});route.left=0}
   consume();clearDriver();save(active);
   Object.assign(player,poseOf(c));driveCam=c.a;
   receive({t:'motor.valetEnd',id:d.id,site:q.site,ready:arrived,style:d.style,skip:!!skip})
 }
 function ride(dt){
   const {data:d}=trip;
   if(downed()||race||trip.c.dead){clearDriver();return}
   if(d.valet){if(clock()>=d.valet.take)take();return}
   if(clock()>=trip.start){
     Curb.drive(dt,trip,finish);
     if(trip)consume()
   }
 }
 function workshop(m,spec){
   const style=spec.style,driveIn=m.site!=null,site=driveIn?sites[m.site]:nearest();
   let s=current();
   if(!site||site.kind!=='shop'||trip||!driveIn&&owned?.c.passenger||vehicle&&!stopped(s))
     return fail('请停稳并等乘客下车后进店');
   if(owned)save(owned);
   const row=garage[style];
   if(driveIn){
     if(!s||s.data.id!==m.id||s.data.style!==style||blip(s.c,site)>24||abs(s.c.y-site.y)>4||!s.data.hp)
       return fail('请驾驶当前车辆靠近工位')
   }else{
     const park=site.front||site;
     if(!row?.hp||vehicle&&(s!==owned||s.data.style!==style))return fail('请先下车，再选择车库中可用的车辆');
     if(occupied(park,owned?.c))return fail('最近的工位有车，请稍后再试');
     const c=deliver(style,park,false);
     Object.assign(player,poseOf(c));
     if(c!==vehicle)enterRoadVehicle(c,false,true,false);
     driveCam=c.a;s=current()
   }
   const d=s.data,street=s!==owned;
   if(street&&style===11)return fail('试驾战车不支持改装，请在车市购车后改装');
   visit={id:d.id,site:site.id,style,street,revision:d.revision||0,...(street?{baseColor:d.baseColor}:{})};
   WorkshopFront.suppress();
   receive({t:'motor.workshop',...visit,hp:d.hp,fuel:d.fuel,color:d.color,existing:!!row,
     mods:{...d.mods},parts:book.books[style],repair:book.repairFee(spec,d.hp),finishes:book.finishes})
 }
 function tune(m,spec){
   const s=current(),v=visit;
   if(!v||gate!=='workshop'||!stopped(s)||v.street!==(s!==owned)||v.id!==s.data.id||m.site!==v.site||
     m.style!==v.style||m.id!==v.id||v.revision!==m.revision||blip(s.c,sites[m.site])>24)
     return fail('车辆或报价有变，请重新进店');
   const d=s.data,c=s.c,row=garage[m.style];
   const parts=book.books[m.style],mods=book.fitParts(parts,m.mods);
   if(!mods||typeof m.repair!=='boolean'||(d.revision||0)!==m.revision||
     !v.street&&(!row||(row.revision||0)!==m.revision))return fail('请核对车型与配件');
   const bill=book.partBill(parts,d.mods,mods),fee=m.repair?book.repairFee(spec,d.hp):0,price=bill.price+fee;
   if(!bill.count&&!fee||m.price!==price)return fail('请核对配件和报价');
   if(!pay(price,'车辆改装与维修'))return poor();
   const revision=m.revision+1;
   d.mods=mods;d.color=book.finishes[mods.paint]??d.baseColor??spec.color;d.revision=revision;
   if(m.repair){updateHull(c,100);d.hp=100}
   Tyres.mount(c,mods);c.tuneRevision=revision;c.color=d.color;
   if(v.street)temporary.set(c,s);else save(s);
   visit={...v,revision};
   receive({t:'motor.fitted',...visit,mods,color:d.color,hp:d.hp,repair:book.repairFee(spec,d.hp),price})
 }
 function service(cmd,m,spec){
   const remote=m.site===null,site=sites[m.site],style=spec.style;
   if(owned)save(owned);
   const s=remote?owned?.data.style===style?owned:null:current(),d=s?.data||garage[style];
   if(!d||trip||s&&s.c===vehicle&&!stopped(s)||!remote&&(!s||!site||s.data.style!==style||blip(s.c,site)>24))
     return fail('请在车库选择车辆，或驾车靠近服务点');
   const kind=remote?spec.power==='ev'?'charge':'fuel':site.kind;
   const fuel=n=>book.refill(spec,d.fuel,kind,n),cost=n=>{const fill=fuel(n);return fill?fill.cost+(remote?35:0):0};
   const rates={site:m.site,id:s?.data.id,style,kind,hp:d.hp,color:d.color,fuel:d.fuel,
     repair:book.repairFee(spec,d.hp),fill:cost(100),top:d.fuel<75?cost(25):0};
   if(kind==='wash'){
     if(!d.hp||d.wash&&clock()-d.wash.at<30000)return fail('请稍后再来洗车');
     rates.wash=30
   }
   if(cmd==='rates')return receive({t:'motor.rates',...rates});
   const action=m.action,price=rates[action];
   if(!['repair','fill','top','wash'].includes(action)||!price||m.price!==price)return fail('费用有变，请再次核对');
   if(!pay(price,action==='wash'?'自助洗车':'车辆养护'))return poor();
   if(action==='wash'){
     d.wash={...poseOf(s.c),at:clock()};washes.set(d.id,s);
     return ok('正在洗车 · 已付 ¥'+price)
   }
   if(action==='repair'){
     d.hp=100;
     if(s?.c.dead){
       garage[style].hp=100;retire()
     }else if(s)updateHull(s.c,100)
   }else{
     d.fuel=trim(d.fuel+fuel(action==='fill'?100:25).add);
     if(s)s.c.motorEnergy=d.fuel
   }
   if(owned)save(owned);ok('养护完成 · 已付 ¥'+price)
 }
 function tick(dt){
   if(!Online.solo){reset();return}
   dt=clamp(dt,0,.12);clockMs+=dt*1000;
   // Reserve doors before the first ambient bike or side-parking pass.
   // Idle walkers reuse the station list without running vehicle logic.
   if(!vehicle&&customer===Online.solo&&!active&&!washes.size)return;
   if(!prepare())return;
   if(trip){ride(dt);Roadside.tick()}
   for(const [id,s] of washes)if(clock()-s.data.wash.at>5000)washes.delete(id);
   if(vehicle)workshopDoor(dt);
   dashboard(performance.now())
 }
 function handle(cmd,m){
   if(downed()||race||gate&&gate!=='phone'&&gate!=='workshop'&&
      !(gate==='map'&&m.site===null&&(cmd==='valetPlan'||cmd==='valet')))return fail('请先返回街区');
   if(cmd==='valetPlan')return quoteDriver(m);
   if(cmd==='valet')return call(m);
   if(cmd==='skip')return booked()?finish(true):fail('行程已结束');
   const s=catalog.get(m.style);if(!s)return fail('当前车型不可用');
   if(cmd==='deliver'||cmd==='buy')return order(cmd,m,s);
   if(cmd==='workshop')return workshop(m,s);
   if(cmd==='tune')return tune(m,s);
   if(cmd==='rates'||cmd==='service')return service(cmd,m,s);
   fail('单人模式暂不提供此服务')
 }
 function riderBike(q){
   if(!q||!prepare()||trip||blocked()||owned?.c.passenger||blip(player,q)>14||
      ![q.x,q.y,q.z,q.a].every(Number.isFinite))return false;
   if(owned)save(owned);
   if(garage[16]&&!garage[16].hp)return false;
   const c=deliver(16,q,!garage[16]);
   c.foodBox=true;return true
 }
 return {clock,busy,current,byId,booked,tick,prepare,reset,send,washes,riderBike,occupied,checkpoint,
   fare:length=>book.fare(0,length),
   parked:()=>owned&&stopped(owned)&&owned.c!==vehicle?owned:null}
})();
