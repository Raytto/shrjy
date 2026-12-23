 // The selected offer and every seat are confirmed by the room. The app can
 // disappear during a reply (P, Esc, reconnect) without losing the order.
 const DriverDesk=(()=>{
   const routeId=902,title='网约车司机';
   let offers=[],job=null,target=null,route=null,resumePin=-1,request=null,confirm=false;
   let nextPaint=0,issue='';
   const live=()=>Online.page===title&&$('driverPage');
   const driving=()=>!!(vehicle&&rideInfo?.seat===0&&mine()&&!mine().data.cab);
   const canCarry=()=>driving()&&(Online.active?mine().data.people.length>1:
     catalog.get(vehicle.style)?.seats>1&&!vehicle.motorRemote&&!vehicle.rig&&!vehicle.passenger&&!mine().data.weekend);
   const met=d=>StreetNav.metres(d);
   function syncRoute(before){
     if(before?.id===job?.id&&before?.stage===job?.stage)return;
     if(!job){
       target=route=null;
       // Only restore the suspended pin if the player hasn't chosen another.
       if(pin===routeId){pin=resumePin;RouteLine.reset()}
       resumePin=-1;
       if(gate==='map'&&atlasChoice===routeId)atlasView?.refreshTarget();
       return
     }
     const aboard=job.stage==='ride',p=aboard?job.to:job.from;
     const label=(aboard?'送达':'接人')+' · '+p.name;
     target={x:p.x,y:p.y,z:p.z,label,task:'driver',aboard,
       stage:aboard?'2 / 2':'1 / 2',start:job.accepted,fee:job.fee};
     const {x,y,z}=p;
     const d={id:routeId,custom:true,local:true,driver:true,name:label,short:label,
       x,z,a:x,b:z,h:y+1.5,feet:y,yaw:p.a,shot:[x+18,z+24,y+23,x,z,y+.4,54],
       hint:aboard?'驶入绿色停车区，停稳后乘客自动下车。':'开到乘客身边，停稳后乘客自动上车。'};
     route={d,x,z,kind:'custom'};
     if(before?.id!==job.id){resumePin=pin;pin=routeId}
     if(pin===routeId)RouteLine.reset();
     if(gate==='map'&&atlasChoice===routeId)atlasView?.refreshTarget(routeId)
   }
   function goals(){
     return job?target:null
   }
   function message(){
     if(!job)return '';
     if(!driving())return '请先坐上驾驶位';
     if(!canCarry())return '换一辆有乘客座的车';
     if(job.stage==='pickup'&&mine().data.fuel<=0)return '请先给车辆补能';
     if(Online.active&&job.stage==='pickup'&&!mine().data.people.slice(1).includes(null))return '客满 · 需要一个空座';
     if(blip(actor(),target)>12)return '';
     if(abs(actor().y-target.y)>3.5)return '请开到地面接送区';
     if(abs(actor().sp)>1.6)return '请靠边刹车';
     return target.aboard?'乘客下车中…':'乘客上车中…'
   }
   function ask(action,id){
     if(request)return;
     issue='';
     if(Online.solo&&!Online.active){
       request={action,id,at:performance.now()};
       return update(Online.solo.takeDriver(action,id))
     }
     if(!Online.send({t:'motor.driver',action,id}))issue='街区正在重连，请稍后重试';
     else request={action,id,at:performance.now()};
     render()
   }
   function update(m,rejoin=false){
     const before=job,cmd=request?.action;
     job=m?.job||null;offers=m?.offers||[];issue=m?.error||'';request=null;confirm=false;
     if(m?.expiredFare&&window.parkLanguage.en)
       issue='Ride cancelled after disconnect. Unpaid fare '+money(m.expiredFare)+'.';
     syncRoute(before);
     if(!rejoin&&job&&before?.stage!==job.stage){
       if(job.stage==='ride'){note(job.name+'已上车 · 送往'+job.to.name);sfx('chime')}
       else if(!driving()||blip(actor(),target)>12||abs(vehicle.sp)>1.6)note(driving()?'已接单 · 靠边停稳接人':'已接单 · 找辆有空座的车去接人');
     }
     if(!live()){if(issue)note(issue);return}
     if(!issue&&(cmd==='accept'&&job||cmd==='cancel'&&!job||before&&!job)){
       Online.close();return
     }
     render()
   }
   function stop(label,place,phase){
     return '<div class="driverStop '+phase+'"><span>'+label+'</span><b>'+safe(place.name)+'</b></div>'
   }
   function order(q,i){
     const ride=q.stage==='ride',p=ride?q.to:q.from;
     const range=met(blip(actor(),p));
     const routeLength=met(blip(q.from,q.to));
     const line=job?'<small>'+(ride?'送客中':'去接乘客')+'</small>':'';
     const head='<div class="driverWho">'+Online.icons(q.avatar)+'<div><b>'+safe(q.name)+'</b>'+line+
       '</div><strong>'+money(q.fee)+'</strong></div>'+
       '<div class="driverLengths"><span>'+(ride?'剩余':'距我')+' <b data-pickup-gap>'+range+'</b></span>'+
       '<span>行程 <b>'+routeLength+'</b></span></div>';
     const stops=stop('上车点',q.from,ride?'finished':'')+stop('目的地',q.to,'drop');
     const action=job?'<p id="driverHint" role="status"></p><div class="onGrid">'+
       btn('continue','继续行程',true)+btn('locate','查看路线')+'</div>'+
       (confirm?'<div class="driverConfirm"><p>取消后本单没有收入。</p><div class="onGrid">'+
          btn('keep','保留订单')+btn('cancel','确定取消',false,'',!!request)+'</div></div>':
          '<button type="button" data-mn="confirm" class="driverEnd">取消订单</button>'):
       btn('accept','接这单',i===0,i,!!request);
     return '<article class="driverOrder'+(ride?' riding':'')+'">'+head+'<div class="driverStops">'+stops+'</div>'+action+'</article>'
   }
   function render(){
     const root=live();if(!root)return;
     const head=job?(job.stage==='ride'?'送乘客到目的地':'前往上车点'):'附近订单';
     const refresh=job?'':'<button data-mn="refresh" class="driverRefresh"'+(request?' disabled':'')+'>'+
       (request?.action==='list'?'刷新中…':'刷新订单')+'</button>';
     const intro=job?'':tip((driving()?'在标记 12 米内停稳接送。载客后下车会取消订单。':'可先接单，再找有空座的街车或私家车。')+' 距离按直线估算。');
     const content=job?order(job):offers.map(order).join('');
     root.innerHTML='<div class="driverHeading"><strong>'+head+'</strong>'+refresh+'</div>'+intro+
       (issue?'<div class="driverIssue" role="alert">'+safe(issue)+'</div>':'')+
       (content||(!request&&!issue?tip('附近暂时没有订单，稍后再试。'):''));
     paint()
   }
   function act(e){
     const b=e.target.closest('[data-mn]');if(!b||b.disabled||request)return;
     const cmd=b.dataset.mn;
     if(cmd==='refresh')return ask('list');
     if(cmd==='accept'){
       const q=offers[+b.dataset.ref];if(q&&!job)ask('accept',q.id);return
     }
     if(!job)return;
     if(cmd==='continue'){
       if(pin!==routeId){resumePin=pin;pin=routeId;RouteLine.reset()}
       Online.close();return
     }
     if(cmd==='locate'){Online.close();openAtlas(routeId);return}
     if(cmd==='cancel'&&confirm)return ask('cancel',job.id);
     confirm=cmd==='confirm';render();
     if(confirm)$('driverPage').querySelector('.driverConfirm')?.scrollIntoView({block:'nearest'})
   }
   function openDesk(){
     confirm=false;issue='';
     const shell=Online.phone(title,'<div class="mn-app" id="driverPage"></div>');
     shell.onclick=act;
     if(job||request)render();else{offers=[];ask('list')}
   }
   function paint(){
     $('driverPage')?.querySelectorAll('[data-pickup-gap]').forEach((value,i)=>{
       const p=target||offers[i]?.from;
       if(!p)return;
       const range=met(blip(actor(),p));
       if(value.textContent!==range)value.textContent=range
     });
     const hint=$('driverHint');if(!hint||!target)return;
     const text=message()||'距'+(target.aboard?'下车':'上车')+'点 '+met(blip(actor(),target))+' · 进入 12 米内停稳';
     if(hint.textContent!==text)hint.textContent=text
   }
   function tick(at){
     if(request&&at-request.at>8000){
       request=null;issue='订单同步超时，请重新查看订单。';
       if(live()){offers=[];render()}
     }
     if(at>nextPaint&&live()){paint();nextPaint=at+280}
   }
   function reset(){
     const before=job;job=null;offers=[];request=null;confirm=false;issue='';
     syncRoute(before);DriverBeacon.reset()
   }
   function passenger(c,avatar){
     if(!c)return;
     c.motorPeople=avatar==null?null:[player,human('rider:'+avatar)];
     c.door=1
   }
   return {open:openDesk,update,tick,reset,goals,message,canCarry,passenger,drawJob(){DriverBeacon.draw(job)},
     giftBike(){return !!Online.solo&&Solo.riderBike(riderPoint())},
     get job(){return job},get route(){return route}}
 })();
