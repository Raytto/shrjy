// The seated driver calls from the current-vehicle tab. The service shares the taxi
// route renderer, but never spawns a duplicate of the customer's car.
const Valet=(()=>{
 let returning=0;
 const txt=(cn,en)=>window.parkLanguage.en?en:cn;
 const available=d=>!!d&&!d.weekend&&!catalog.get(d.style)?.fixedSpec&&(d.owner==null||d.owner===self())&&d.id===(vehicle?.motorId??mine()?.data.id)&&
   rideInfo?.seat===0&&d.people[0]===self()&&!d.cab&&!d.valet;
 function locked(){
   const d=mine()?.data;
   return !!(d?.valet||d?.cab?.valet||performance.now()<returning||
     pending?.cmd==='valet'||pending?.cmd==='valetPlan'||pending?.cmd==='workshop')
 }
 function entry(s){
   return {x:s.front?.x0??s.x,z:s.front?.z0??s.z,y:s.y||0,a:s.a}
 }
 function actions(d,s,site){
   if(!site||!available(d))return '';
   const close=blip(actor(),site)<19&&abs(actor().y-site.y)<3;
   const off=!!(d.people.slice(1).some(Boolean)||!d.hp||!d.fuel&&s.range||d.rescue&&!d.rescue.done);
   const parked=close&&blip(actor(),site.front||site)<3;
   return (parked?'':btn('valetPlan',txt('代驾到改装店','Driver to workshop')+' · '+safe(site.name),true,site.id,off))+
      (close?btn('atShop',txt('进入改装店','Enter workshop'),parked,site.id):'')+
      (off?tip('请等乘客下车并确认车辆完好、续航充足。'):'')
 }
 function call(d,site){
   if(!site||!available(d))return showIssue('请在当前载具的驾驶位呼叫代驾');
   if(abs(vehicle.sp)>1.6)return showIssue('请先停稳车辆');
   if(DriverDesk.job||FieldNet.streetOrder)return showIssue('请先完成当前订单');
   const to=entry(site);
   destination({a:to.x,b:to.z,feet:to.y,name:site.name},{street:vehicle,valet:site,cb:r=>showIssue(r.error)})
 }
 // Join the signed-off driveway on its forward tangent. End the proposed
 // route at the threshold. Only the server can add the actual workshop bay.
 function driveway(points,site){
   const p=entry(site),tail=points.at(-1);
   if(!tail||blip(tail,p)>80||abs(tail.y-p.y)>2.5)return false;
   while(points.length>1&&blip(points.at(-1),p)<7)points.pop();
   const q={x:p.x-sin(p.a)*6,z:p.z+cos(p.a)*6,y:p.y};
   if(blip(points.at(-1),q)>1&&!obAt(q.x,q.y+.1,q.z,.94,1.7))points.push(q);
   points.push(p);
   return true
 }
 function quoted(m){
   if(pending?.cmd!=='valetPlan')return;
   pending=null;
   const d=mine()?.data,s=d&&catalog.get(d.style);
   if(!body?.isConnected||!Online.page||!s||d.id!==m.id||!available(d))return;
   const seat=m.escort?txt('单座车由师傅驾驶，您乘随行电动车同程到店。','Your driver takes the single-seater. Follow along on the accompanying scooter.'):
     txt('师傅骑电动车过来，接手您的车。您坐副驾驶，到店后换回驾驶位。','Your driver arrives on a scooter. Ride in the passenger seat until arrival.');
   page(txt('改装店代驾','Workshop driver'),account()+card(carName(s)+item(txt('目的地','Destination'),safe(m.name))+
     item(txt('沿路','Distance'),StreetNav.metres(m.distance))+item(txt('代驾费','Driver fee'),quote(m.fee)))+
     tip(seat)+tip(txt('按路线计费，师傅接手时扣款，此前下车可免费取消。途中跳过另付 ','Route-based fare. Pay at handover. Cancel pickup free by exiting. Optional skip ')+quote(skipFee)+'。')+
     btn('valet',txt('呼叫代驾','Call driver')+' · '+quote(m.fee),true,m.site,false,m.fee)+btn('current',txt('返回当前载具','Back to vehicle')),cmd=>{
       if(cmd==='valet'&&available(mine()?.data))wait('valet',{id:d.id,token:m.token,price:m.fee,site:m.site})
     })
 }
 function end(m){
   if((vehicle?.motorId??mine()?.data.id)!==m.id||rideInfo?.seat!==0)return;
   if(Online.me&&Number.isSafeInteger(m.cash)&&m.cash>=0)Online.me.cash=m.cash;
   returning=performance.now()+2500;
   if(pending?.cmd==='skip')pending=null;
   if(Online.page&&body?.isConnected)Online.close();
   if(m.site===null){
     const c=mine()?.c;
     if(typeof ValetScene!=='undefined'&&c)ValetScene.depart(c,{driver:cabDriver(m.id)});
     note(m.ready?txt('已到达落客点，驾驶位已交还给您','Arrived at the stop. You have the wheel.'):
       txt('落客点有车，已在附近停稳并交还驾驶位','Stop occupied. Parked nearby and returned control.'));
     return
   }
   if(!m.ready||pending||gate||Online.page||busy()){
     note('已交还驾驶位，请在工位停稳后进店');return
   }
   note('已到达改装店，驾驶位已交还给您');
   if(typeof WorkshopFront!=='undefined'){
     WorkshopFront.step(0,vehicle,vehicle);
     WorkshopFront.suppress()
   }
   wait('workshop',{style:m.style,id:m.id,site:m.site})
 }
 function hint(d){
   const r=d.valet;
   if(!r)return '';
   const left=r.take-motorTime();
   const phase=left>2100?txt('师傅骑车赶来','Scooter arriving')+' '+max(1,ceil(left/1000))+' s':
     left>1200?txt('师傅下车','Driver dismounting'):left>750?txt('师傅正在收车','Folding scooter'):txt('师傅入座','Driver getting in');
   return txt('代驾','Driver')+' · '+safe(r.name)+'　'+phase
 }
 // For a one-seat vehicle the ride record links the customer to the
 // service. Keep the original vehicle single-seat and render the customer
 // on the driver's scooter, separate from claimable traffic.
 const escorts=new Map();
 function escort(s,rider){
   const c=s.c;
   c.motorPeople.length=1;
   if(!rider)return;
   const e=escorts.get(s.data.id)||{bike:buildCar(c.x,c.z,c.a,0x32c9a8,16),check:0};
   e.bike.motorPeople=[rider];e.bike.light=1;
   escorts.set(s.data.id,e)
 }
 function drawEscort(){
   if(!escorts.size)return;
   const now=performance.now();
   for(const [id,e] of escorts){
     const s=Online.active?fleet.get(id):Solo.byId(id),c=s?.c;
     if(!c||!s.data.cab?.escort){escorts.delete(id);continue}
     if(blip(actor(),c)>126)continue;
     const b=e.bike,si=sin(c.a),co=cos(c.a);
     const place=(x,z)=>{b.x=c.x+co*x-si*z;b.z=c.z+si*x+co*z};
     if(now>=e.check){
       e.check=now+128;
       const side=(c.def.w+b.def.w)*.5+.91,behind=(c.def.d+b.def.d)*.5+.99;
       const spots=[[side,1.1],[-side,1.1],[0,behind]];
       e.free=null;
       for(const [x,z] of spots){
         place(x,z);
         const slot=VehicleAssist.serviceBay(b,c,b.x,b.z,c.a,c.y);
         if(!slot)continue;
         e.free={x,z,h:slot.y-c.y,pitch:slot.pitch,roll:slot.roll};break
       }
     }
     if(!e.free)continue;
     const {x,z,h,pitch,roll}=e.free;
     place(x,z);b.y=c.y+h;b.a=c.a;b.pitch=pitch;b.roll=roll;b.sp=c.sp;
     b.tyrePhase=c.tyrePhase||0;b.brake=c.brake||0;
     if(abs(camera.position.y-b.y)<b.def.h+.12&&blip(camera.position,b)<b.def.d*.52)continue;
     carMesh(b)
   }
 }
 function reset(){escorts.clear();returning=0;if(typeof ValetScene!=='undefined')ValetScene.reset()}
 return {available,actions,call,locked,quoted,end,hint,driveway,escort,drawEscort,reset}
})();
