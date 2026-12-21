 // A nearby call is a timed server service, not a second traffic vehicle.
 // Reconstruct the approaching truck locally. It cannot be claimed, damaged
 // or copied back into the shared fleet by a cell owner.
 const Roadside=(()=>{
   const nearby=new Map(),flash=M();
   let panel=null,last='',next=0,held=null;
   const txt=(cn,en)=>window.parkLanguage.en?en:cn;
   const active=d=>!!d?.rescue&&!d.rescue.done;
   const owner=d=>!!d&&d.people[0]===self()&&vehicle?.motorId===d.id&&rideInfo?.seat===0&&!busy();
   const envelope=(a,b,t)=>a+(b-a)*t;
   function *approach(r,style){
     if(r.valet)return yield* ValetScene.plan(r,style);
     const original=drivingProfiles[style];
     for(const model of [10,35,16]){
       const truck=buildCar(r.x,r.z,r.a,model===10?0xf48e30:0xf4b332,model);
       const side=(original.w+truck.def.w)*.5+.92,behind=(original.d+truck.def.d)*.5+1;
       const load=model===16?'bike':model===35?'van':'truck';
       let best=null,score=0;
       // A narrow tunnel can fit a truck behind the car even if it cannot
       // park alongside. Check both shoulders before queuing in that lane.
       for(const [dx,dz,turn] of [[side,1,0],[-side,1,0],[0,-behind,0],[0,behind,0],
           [side+1.1,0,0],[-side-1.1,0,0],[side,-4,0],[-side,-4,0],
           [behind,0,HPI],[-behind,0,HPI],[0,behind,HPI],[0,-behind,HPI]]){
         const x=r.x+cos(r.a)*dx+sin(r.a)*dz,z=r.z+sin(r.a)*dx-cos(r.a)*dz,a=r.a+turn;
         const probe=(s,y)=>VehicleAssist.serviceBay(truck,r,x+sin(a)*s,z-cos(a)*s,a,y);
         const center=probe(0,r.y);
         yield;
         if(!center)continue;
         const entry=[center],exit=[center];
         for(const path of [entry,exit]){
           for(let i=1;i<=11;i++){
             const p=probe((path===entry?-i:i)*1.38,path.at(-1).y);
             if(!p)break;
             path.push(p);yield
           }
         }
         if(max(entry.length,exit.length)<4)continue;
         const value=entry.length+exit.length+min(entry.length,exit.length);
         if(value>score){
           const back=entry.length<4;
           const arrival=back?exit:entry,departure=exit.length<4?entry:exit;
           best={truck,load,arrival,departure,back,reverse:arrival===departure};score=value;
           if(value>=20)break
         }
       }
       if(best){
         const who=cabDriver('rescue'+r.at);
         who.palette=0xffb748;
         who.paidCab=false;
         truck.motorPeople=[who];truck.light=1;truck.siren=true;
         return best
       }
     }
     return null
   }
   function observe(d){
     const r=d.valet?{...d.valet,valet:true,id:d.id,pump:d.valet.take-650,end:d.valet.take,away:d.valet.take}:d.rescue;
     const scene=nearby.get(d.id);
     if(!r){if(scene)ValetScene.release(scene);nearby.delete(d.id);return}
     if(scene&&scene.at===r.at)scene.r=r;
     else{
       if(scene)ValetScene.release(scene);
       nearby.set(d.id,{r,at:r.at,style:d.style})
     }
   }
   function update(time){
     if(!nearby.size)return;
     const start=performance.now();
     for(const [id,s] of nearby){
       const r=s.r,host=Online.active?fleet.get(id):Solo.byId(id);
       if(!host||time>r.away+1200||r.valet&&Online.active&&!Online.connected){
         ValetScene.release(s);nearby.delete(id);continue
       }
       if(r.valet)s.c=host.c;
       if(blip(r,actor())>120||s.lane!==undefined||time>r.end)continue;
       s.plan??=approach(r,s.style);
       while(performance.now()-start<1.75){
         const probe=s.plan.next();
         if(probe.done){s.lane=probe.value;s.plan=null;break}
       }
     }
   }
   function handoff(c){ValetScene.handoff(c,nearby.size&&rideInfo?nearby.get(rideInfo.id):null)}
   function draw(){
     ValetScene.driveOff();
     if(!nearby.size)return;
     const time=motorTime();
     for(const s of nearby.values()){
       const r=s.r,lane=s.lane;
       if(!lane||time<r.at||time>r.away||blip(actor(),r)>120)continue;
       if(r.valet){ValetScene.draw(s,time);continue}
       const {truck,arrival,departure,reverse,back}=lane;
       const going=r.done&&time>=r.end;
       const path=going?departure:arrival;
       const delta=going?max(0,(time-r.end)/(r.away-r.end)):max(0,(r.pump-time)/(r.pump-r.at));
       const u=clamp(delta)**2*(path.length-1),i=min(floor(u),path.length-2),p=path[i],q=path[i+1],t=u-i;
       const f=k=>envelope(p[k],q[k],t);
       truck.x=f('x');truck.z=f('z');truck.y=f('y');truck.a=p.a+(back?PI:0);
       truck.pitch=f('pitch')*(back?-1:1);truck.roll=f('roll')*(back?-1:1);
       // As the local traffic around the scene changes, never draw a truck
       // through a passing car or through the camera itself.
       if(time>=(s.checkAt||0)){
         s.checkAt=time+145;
         s.free=!!VehicleAssist.serviceBay(truck,r,truck.x,truck.z,truck.a,truck.y)
       }
       if(!s.free||abs(camera.position.y-truck.y)<truck.def.h+.08&&blip(camera.position,truck)<truck.def.d*.54)continue;
       truck.sp=(going&&reverse?-1:1)*delta*(path.length-1)*.9;
       truck.tyrePhase=(going&&!reverse?-1:1)*u*1.38/truck.def.r;
       truck.brake=delta<.2?1:0;
       carMesh(truck);
       if(truck.style===16)continue;
       trs(flash,truck.x,truck.y+.04,truck.z,1,1,1,-truck.a,truck.pitch,truck.roll);
       const side=floor(time/260)%2;
       for(let j=0;j<2;j++)model(flash,j?.29:-.29,truck.def.h+.08,-.2,.56,.136,.21,
         j===side?0xffce64:0xe77820,j===side?7:5)
     }
   }
   function cost(d){
     return txt('补能 ','Energy ')+money(d.roadPrice-d.roadFee)+' + '+txt('救援 ','Call-out ')+money(d.roadFee)
   }
   function phone(d){
     if(!owner(d))return '';
     if(active(d))return tip('道路救援中 · 完成后自动补满，下车将取消');
     if(!d.roadPrice)return '';
     const moving=d.coasting||abs(vehicle.sp)>1.6;
     const label=catalog.get(d.style)?.power==='ev'?'在路充电服务':'在路加油服务';
     return card(tip(cost(d))+btn('rescue',label+' · '+quote(d.roadPrice),true,'',moving,d.roadPrice)+
       tip(moving?'停稳后可呼叫救援。':'补能约 5 秒，完成后扣款。提前下车不收费。'))
   }
   function call(price){
     const d=mine()?.data;
     if(!owner(d)||!d.roadPrice||active(d)||!ready||!Online.connected||pending)return false;
     if(price!==d.roadPrice){note('费用有变，请核对后重试');if(Online.page)showService();return true}
     if(d.coasting||abs(vehicle.sp)>1.6){note('请停稳后呼叫道路救援');return true}
     if(d.roadPrice>Online.me.cash){note('道路救援余额不足');return true}
     wait('rescue',{id:d.id,price:d.roadPrice});
     refresh();return true
   }
   function action(){
     if(!panel||panel.hidden||gate||paused||Online.page||busy()||!held?.price||held.id!==vehicle?.motorId)return false;
     return call(held.price)
   }
   // Bind the shortcut to the same visible, actionable offer as the
   // button. A different vehicle or a new quote needs a fresh keypress.
   function offer(){
     if(!Online.active||!Online.connected||!ready||!panel||panel.hidden||panel.disabled||
        panel.dataset.stage!=='offer'||!held?.price||pending||gate||paused||hudPause||Online.page)return;
     const d=mine()?.data;
     if(!owner(d)||held.id!==d.id||held.price!==d.roadPrice||d.rescue||d.coasting||
        abs(vehicle.sp)>1.6||d.fuel!==0&&d.hp!==0||d.roadPrice>Online.me.cash)return;
     return d.id+'@'+d.roadPrice
   }
   function sceneKeys(add){
     const key=offer(),car=vehicle;
     if(key)add('rescue',30,()=>car===vehicle&&offer()===key&&action(),key,null,'道路救援')
   }
   function paint(d,time){
     const r=d.rescue,service=active(d),scene=nearby.get(d.id);
     const stage=service?(time<r.pump?'arriving':'service'):r?.done?'departing':'offer';
     const costNow=d.roadPrice||r?.price;
     const poor=Online.me.cash<costNow,stopped=!d.coasting&&abs(vehicle.sp)<=1.6;
     const title=txt('道路救援','Roadside assistance');
     panel.disabled=stage!=='offer'||poor||!stopped||!!pending;
     panel.dataset.stage=stage;panel.dataset.unit=scene?.lane?.load||'';
     held={id:d.id,price:d.roadPrice};
     panel.hidden=false;
     let value='',label='',command='',progress=-1;
     if(stage==='offer'){
       value=' · '+quote(costNow);
       const key=padActive||touchUI||panel.disabled?'':typeof SceneKeys==='undefined'?'E':SceneKeys.label('rescue','E');
       const hint=padActive?'→ · ':key?key+' · ':'';
       command=hint+title;
       label=pending?.cmd==='rescue'?txt('正在联系救援车…','Requesting assistance…'):
         !stopped?txt('请停稳后呼叫','Stop before requesting'):
         poor?txt('余额不足，还差 ','Need ')+money(costNow-Online.me.cash):cost(d);
     }else if(stage==='arriving'){
       command=txt('救援车正在驶近','Assistance on the way');
       label=txt('请留在驾驶位 · 约 ','Stay in the car · ')+max(1,ceil((r.pump-time)/1000))+' s'
     }else if(stage==='service'){
       const ev=vehicle.motorElectric;
       progress=min(99,floor(envelope(r.from,100,clamp((time-r.pump)/(r.end-r.pump)))));
       command=ev?txt('正在充电','Charging'):txt('正在加油','Refuelling');
       label=txt('完成后支付 ','Due on completion ')+money(costNow)
     }else{
       command=txt('救援完成','Service complete');progress=100;
       label=txt('已支付 ','Paid ')+money(costNow)
     }
     const signature=stage+command+value+label;
     if(last!==signature){
       panel.innerHTML='<strong>'+command+value+'</strong>'+(progress<0?'':'<output></output><i><b></b></i>')+
         '<small>'+label+'</small>';
       last=signature
     }
     if(progress>=0){
       panel.querySelector('output').textContent=progress+'%';
       panel.querySelector('b').style.width=progress+'%'
     }
   }
   function refresh(){next=0}
   function tick(){
     const time=motorTime();
     update(time);
     if(!panel||time<next)return;
     next=time+48;
     const s=mine(),d=s?.data,r=d?.rescue;
     if(s?.c){
       s.c.roadSupply=active(d)&&time>=r.pump?
         min(99,floor(envelope(r.from,100,clamp((time-r.pump)/(r.end-r.pump))))):null
     }
     // A phone quote is available below 15%. Reserve the driving overlay for a stranded car or an agreed service.
     const stranded=d?.fuel===0||d?.hp===0;
     if(!owner(d)||!r&&(!stranded||!d.roadPrice)||!Online.connected||Online.page||gate||paused||hudPause){
       panel.hidden=true;held=null;return
     }
     paint(d,time)
   }
   function init(){
     if(panel)return;
     panel=document.createElement('button');panel.id='roadside';panel.type='button';
     panel.className='priceArea';panel.hidden=true;panel.setAttribute('translate','no');
     panel.addEventListener('pointerdown',e=>e.stopPropagation());
     panel.onclick=e=>{e.stopPropagation();if(held?.id===vehicle?.motorId)action()};
     const css=document.createElement('style');
     css.textContent=`
       #roadside:not([hidden]){
         position:fixed;left:50%;top:38%;transform:translate(-50%,-50%);z-index:18;
         background:linear-gradient(165deg,#25435bf7,#102335f7);color:#ffe5ab;
         border:2px solid #ffcd70;border-radius:16px;box-shadow:0 7px 22px #071a2a66;
         display:grid;grid-template-columns:auto auto;gap:4px 9px;align-items:center;
         padding:11px 19px;max-width:min(80vw,390px);font:700 16px/1.35 system-ui;
         text-align:center;cursor:pointer;touch-action:manipulation;white-space:normal
       }
       #roadside[disabled]{opacity:1;cursor:default}
       #roadside:not([hidden]) small{font:500 12px/1.4 system-ui;grid-column:1/-1;color:#d7e0eb}
       #roadside:not(:has(output)) strong{grid-column:1/-1}
       #roadside:is([data-stage=service],[data-stage=departing]){color:#a3f5db;border-color:#88dbcb;top:28%}
       #roadside[data-stage=arriving]{top:28%}
       #roadside i{grid-column:1/-1;display:block;height:5px;overflow:hidden;border-radius:6px;background:#091623}
       #roadside b{display:block;height:100%;background:#89efd2;transition:width 55ms linear}
       body:has(#sheet:not([hidden])) #roadside:not([hidden]){display:none}
       @media(max-height:450px){#roadside:not([hidden]){padding:8px 11px;font-size:13px}#roadside:not([hidden]) small{font-size:11px}}
     `;
     document.head.append(css);document.body.append(panel)
   }
   function reset(){
     for(const s of nearby.values())ValetScene.release(s);
     ValetScene.reset();nearby.clear();held=null;last='';refresh();if(panel)panel.hidden=true
   }
   return {init,observe,call,phone,action,sceneKeys,refresh,tick,draw,handoff,reset,unit:id=>nearby.get(id)?.lane?.load||''}
 })();
