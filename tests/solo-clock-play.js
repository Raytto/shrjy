// Installed in the isolated copy of the frozen game, never in production.
// Capturing pauses the ordinary simulation loop. A single setup time and
// player staging are the only shortcuts. All time edits use the phone UI.
function installClockPlay({touch,en}){
 let failed=false,checks=0,wheels=0,site,avatar,order,baseline,damage,held=null;
 const need=(ok,why)=>{checks++;if(!ok)throw Error(why)};
 const same=(a,b,why)=>need(JSON.stringify(a)===JSON.stringify(b),why+' '+JSON.stringify([a,b]));
 const find=s=>{const e=document.querySelector(s);need(e,'Missing '+s);return e};
 const value=e=>Number(e.getAttribute('aria-valuenow'));
 const num=v=>String(v).padStart(2,'0');
 const time=t=>num(Math.floor(t/60))+':'+num(t%60);
 const view=()=>[innerWidth,innerHeight];
 const clock=()=>[skyTime.start,skyTime.offset,skyTime.frozen,SoloClock.minute()];
 function state(){
   const u=Online.solo,w=window.clockShift(),j=w?.job,t=u?.workTarget;
   return {sim,cash:u?.cash,ledger:u?.book?.length,phase:guard.phase,countdown:guard.nextIn,
     played:guard.time,stage:guard.stage,battle:guard.playTime,order:w?.kind,id:j?.id,
     accepted:j?.accepted,started:j?.started,step:u?.deliveryStep,to:t&&[t.x,t.z]}
 }
 function unchanged(){
   need(avatar===Online.solo&&(!order||window.clockShift()?.job===order),'Player or job was replaced');
   same(state(),baseline,'Wallet, job or game timer changed')
 }
 function center(el){
   if(el.closest('#onContent'))el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
   const r=el.getBoundingClientRect(),x=r.x+r.width*.5,y=r.y+r.height*.5;
   const hit=document.elementFromPoint(x,y);
   need(r.width>0&&r.height>0&&hit&&el.contains(hit)&&!el.closest('[inert]'),
      'Blocked '+(el.id||el.dataset.app||el.dataset.field||el.dataset.go)+' by '+(hit?.id||hit?.className)+' at '+[x,y]);
   return [x,y]
 }
 function pointer(el,kind,x,y){
   el.dispatchEvent(new PointerEvent('pointer'+kind,{bubbles:true,cancelable:true,pointerType:touch?'touch':'mouse',
      isPrimary:true,pointerId:17,button:0,buttons:kind==='up'?0:1,clientX:x,clientY:y}))
 }
 function tap(selector){
   const el=find(selector),[x,y]=center(el);
   need(!el.disabled,'Disabled '+selector);
   pointer(el,'down',x,y);pointer(el,'up',x,y);el.click()
 }
 function key(el,code,k=code){
   for(const type of ['keydown','keyup'])el.dispatchEvent(new KeyboardEvent(type,{code,key:k,bubbles:true,cancelable:true}))
 }
 function spin(el,n){
   const count=+el.getAttribute('aria-valuemax')+1;
   need(el.getAttribute('role')==='spinbutton'&&el.hasAttribute('aria-valuenow')&&[24,60].includes(count),'Invalid wheel');
   const [x,y]=center(el),step=el.firstElementChild?.offsetHeight;
   need(step>0,'Invisible wheel');
   let delta=(n-value(el)+count)%count;
   if(delta>count/2)delta-=count;
   const dir=Math.sign(delta);
   for(let i=0;i<Math.abs(delta);i++){
     const expected=(value(el)+count+dir)%count;
     if(touch){
       pointer(el,'down',x,y);pointer(el,'move',x,y-step*dir);pointer(el,'up',x,y-step*dir)
     }else{
       el.dispatchEvent(new WheelEvent('wheel',{deltaY:dir*step,bubbles:true,cancelable:true,clientX:x,clientY:y}))
     }
     wheels++;same(value(el),expected,el.id+' one step')
   }
   const selected=el.querySelector('.selected'),r=el.getBoundingClientRect(),s=selected?.getBoundingClientRect();
   need(value(el)===n&&selected?.textContent===num(n)&&Math.abs(s.y+s.height/2-r.y-r.height/2)<2,'Off-centre '+el.id+' '+n)
 }
 function preview(t,day){
   const hint=$('soloClockPreview'),panel=$('soloClockPanel'),apply=$('soloClockApply');
   same([value($('soloClockHour')),value($('soloClockMinute')),hint.dataset.day,apply.disabled],
     [Math.floor(t/60),t%60,day,day==='now'],'Wrong draft');
   const today=en?'Today':'今天',tomorrow=en?'Tomorrow':'次日';
   if(day!=='now')same(hint.textContent.trim(),(day==='today'?today:tomorrow)+' '+time(t),'Preview');
   need(!panel.hidden&&$('soloClockOpen').getAttribute('aria-expanded')==='true','Panel not expanded');
   need(en?!/[一-鿿]/.test(panel.innerText):/[一-鿿]/.test(panel.innerText),'Panel language');
   panel.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
   const outer=$('onContent').getBoundingClientRect(),r=panel.getBoundingClientRect();
   need(r.left>=outer.left-1&&r.right<=outer.right+1&&$('onContent').scrollWidth<=$('onContent').clientWidth+2,'Panel horizontal clipping');
   for(const el of [apply,$('soloClockCancel'),hint]){
     need(el.clientWidth>0&&el.scrollWidth<=el.clientWidth+2&&el.scrollHeight<=el.clientHeight+2,'Text overflow '+el.id)
   }
   return hint.textContent
 }
 function open(){
   const now=SoloClock.minute();
   tap('#soloClockOpen');preview(now,'now');
   need($('soloClockApply').disabled,'Same minute enabled')
 }
 function select(t,day){
   const before=clock();
   open();spin($('soloClockHour'),Math.floor(t/60));spin($('soloClockMinute'),t%60);
   const text=preview(t,day);
   same(clock(),before,'Draft applied early');unchanged();
   return {text,day,target:time(t)}
 }
 function showTime(t,frozen){
   Online.tick(.016);
   const label=time(t),hud=$('cityTime').textContent;
   same([SoloClock.minute(),skyTime.frozen],[t,frozen],'Wrong minute / freeze state');
   need(hud.includes(label),'HUD '+hud+' instead of '+label);
   const bar=gate==='phone'?'#sheet .onPhone':'#onMobile';
   same(find(bar+' [data-ios-time]').textContent,label,'Phone clock');
   unchanged()
 }
 function draw(){
   syncUI();display(.016);
   same(renderer.getContext().getError(),0,'WebGL')
 }
 function point(u,v,y){
   return V(site.x+site.c*u-site.t*v,y,site.z+site.c*v+site.t*u)
 }
 function crowd(){
   const units=scene.children.filter(m=>m.isInstancedMesh&&m.visible&&m.name.startsWith('成都 · 石室 · '));
   const count=tag=>units.reduce((n,m)=>n+(m.name.endsWith(' · '+tag)?m.count:0),0);
   return {students:count('吼楼'),arms:count('挥臂'),pages:count('书页'),batches:units.length}
 }
 function event(on){
   draw();
   const present=SchoolSafety.active(),c=crowd();
   same([present,c.students,c.arms,c.batches],[on,on?320:0,on?640:0,on?6:0],'Campus activity');
   need(on?c.pages>0:c.pages===0,'Book pages');
   unchanged();
   return {present,...c,damaged:!!damage?.dead}
 }
 // Real campus flag and facade probes also used by schools-views.mjs.
 function probe(from,to){
   const a=point(...from),b=point(...to);
   return scanRay(a,b.clone().sub(a).normalize(),a.distanceTo(b)+.39,false)
 }
 function flag(){
   const hit=probe([46.11,4.92,11.97],[40.57,4.92,11.97]);
   need(hit?.o?.cityProp&&hit.o.roadPiece==='sign'&&SchoolSafety.protectedTarget(hit.o),'Campus flag missing');
   return hit
 }
 function buildings(){
   const lots=site.plots.flatMap(t=>t.lots);
   return {sites:RubbleNet.stats().sites,lots:lots.length,
     down:lots.filter(b=>b.down||b.collapse).length,cuts:lots.reduce((n,b)=>n+(b.ruptures?.length||0),0),
     revisions:lots.reduce((n,b)=>n+(b.cutRev||0),0)}
 }
 const actions={
   init(){
     capturing=true;soundOn=false;
     // A background WebView cannot grant trusted pointer lock to scripted mouse presses.
     const lock=target=>{held=target;document.dispatchEvent(new Event('pointerlockchange'))};
     Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>held});
     document.exitPointerLock=()=>lock(null);canvas.requestPointerLock=()=>lock(canvas);
     window.parkLanguage.set(en);
     beginGame(false,0,true);closeSheet(false);leaveLook(false);
     guard.touring=guard.awaitStart=guard.learn=false;guard.tipLeft=0;guard.teaChips=500;
     touchPinned=touchUI=touch;mouseMode=!touch;modeCam=0;
     Object.assign(player,{x:-169.6,y:.08,z:191.8,vx:0,vy:0,vz:0,ground:true});
     setHour(10.25,false);BasinRain.choose(1);equip('pulse');
     draw();Online.tick(.016);
     avatar=Online.solo;baseline=state();
     need(!Online.active&&!Online.arena&&SoloClock.available()&&avatar?.cash===500,'No local street');
     need(guard.phase==='ready'&&!guard.touring&&guard.nextIn>0,'Challenge countdown not armed');
     need(!!window.parkLanguage.en===en&&touchUI===touch&&!window.parkViewport?.blocked,'Wrong language or device');
     showTime(615,false);
     return {touch,en,screen:view(),initial:state()}
   },
   phone(){
     need(!gate&&!paused,'Street unavailable '+gate);
     Online.tick(.016);
     if(touch)tap('#onMobile');else key(document.activeElement,'KeyP','p');
     need(gate==='phone'&&find('.onApps [data-app=settings]'),'Phone did not open')
   },
   tap,
   settings(){
     tap('.onApps [data-app=settings]');
     const widget=find('#phoneSettings #soloClock'),group=widget.closest('section');
     need(group?.querySelector('[data-go=rain]')&&group.querySelector('[data-go=sun4]'),'Wrong settings section');
     need(!widget.hidden&&$('soloClockPanel').hidden&&$('soloClockOpen').getAttribute('aria-expanded')==='false','Panel not collapsed');
     same($('soloClockOpen').firstElementChild.textContent,en?'Fast-forward':'快进时间','Clock label');
     same($('soloClockValue').textContent,time(SoloClock.minute()),'Current minute')
   },
   cancel(){
     const before=clock();
     open();
     const h=$('soloClockHour'),m=$('soloClockMinute');
     spin(m,16);spin(m,15);preview(615,'now');$('soloClockApply').click();
     need(!$('soloClockPanel').hidden,'Disabled confirm closed panel');
     same(clock(),before,'Same minute changed calendar');
     if(!touch){
       h.focus({preventScroll:true});key(h,'End');same(value(h),23,'End key');
       key(h,'ArrowDown');same(value(h),0,'Hour wrap');
       key(h,'ArrowRight');need(document.activeElement===m,'Keyboard wheel focus');
       key(m,'Home');key(m,'ArrowUp');same(value(m),59,'Minute wrap')
     }
     spin(h,9);spin(m,16);const text=preview(556,'tomorrow');
     tap('#soloClockCancel');
     need($('soloClockPanel').hidden,'Cancel did not close');
     same(clock(),before,'Cancellation changed calendar');
     showTime(615,false);
     return {sameMinuteDisabled:true,cancelled:text}
   },
   freeze(frozen){
     const before=SoloClock.minute();
     need(skyTime.frozen!==frozen,'No freeze transition');
     tap('#phoneSettings [data-go=sun4]');
     need(gate==='phone'&&$('phoneSettings')&&$('soloClockPanel').hidden,'Freeze left settings');
     showTime(before,frozen)
   },
   select,
   apply(t,frozen){
     need(!$('soloClockApply').disabled&&skyTime.frozen===frozen,'Apply state');
     const day=$('soloClockPreview').dataset.day;
     tap('#soloClockApply');
     need($('soloClockPanel').hidden&&$('soloClockOpen').getAttribute('aria-expanded')==='false','Panel stayed open');
     same($('soloClockValue').textContent,(en?'Set ':'已设 ')+time(t),'Applied label');
     showTime(t,frozen);
     return {day,checkpoint:state()}
   },
   close(){
     tap('#onHang');
     need(!paused&&!gate,'Cannot leave settings');
     Online.tick(.016);draw();unchanged()
   },
   parcel(){
     tap('[data-field="job-0"]');
     need(!gate&&!paused&&avatar.deliveryStep==='collect','Courier offer not accepted');
     Online.tick(.016);
     order=window.clockShift()?.job;
     need(order?.id===0&&order.started&&avatar.deliveryStep==='drop'&&avatar.workTarget?.task==='courier','No active parcel');
     need(avatar.cash===baseline.cash&&guard.nextIn===baseline.countdown,'Order changed cash or challenge countdown');
     baseline=state();return {inTransit:baseline}
   },
   campus(){
     site=CDPlaces.sites.find(s=>s.avenue===69);
     need(site?.school?.ink,'Missing campus');
     const a=point(-5.48,5.99,.14),b=point(-3.68,-16.11,8.39);
     Object.assign(player,{x:a.x,z:a.z,y:a.y,a:atan2(b.x-a.x,a.z-b.z),p:.32,ground:true,swim:false,fly:false,vx:0,vy:0,vz:0,speed:0});
     for(let i=0;i<180;i++){CDRoads.update(a.x,a.z,a.y);if(!CDRoads.stats().queued)break}
     CDPlaces.update(a.x,a.z,a.y);closestActors();GameTips.reset();
     need(SchoolSafety.inside(a.x,a.z),'Staging is off campus');
     const check=event(false);showTime(689,true);flag();
     return check
   },
   event,
   protect(){
     const before=buildings(),clip=guard.clip,shots=guard.shots;
     need(before.lots>=45&&!before.down&&!before.cuts&&!before.sites,'School is already damaged');
     need(SchoolSafety.active()&&SchoolSafety.inside(player.x,player.z)&&!paused&&!gate,'No active campus protection');
     need(guard.slot===0&&tool===0&&clip>0&&!cool&&!guard.reload&&!guard.rushMode,'Weapon not ready');
     GameTips.reset();
     if(touch){
       const el=find('#fireTouch'),[x,y]=center(el);
       pointer(el,'down',x,y);pointer(el,'up',x,y)
     }else{
       playMouse(true);
       const opts={button:0,bubbles:true,cancelable:true,clientX:W/2,clientY:H/2};
       canvas.dispatchEvent(new MouseEvent('mousedown',{...opts,buttons:1}));
       window.dispatchEvent(new MouseEvent('mouseup',opts))
     }
     const tip=[...$('onToasts').children].find(el=>el.raw?.includes('神秘力量正在保护学生'));
     need(tip?.getBoundingClientRect().width&&getComputedStyle(tip).visibility!=='hidden','No student protection hint');
     need(en?/mysterious force.*protect.*students/i.test(tip.textContent):tip.textContent.includes('神秘力量正在保护学生'),'Wrong hint language');
     same([guard.clip,guard.shots],[clip,shots],'Shot consumed ammunition');
     const facade=probe([42.02,91.29,14],[42.02,91.29,7]),f=flag();
     need(facade?.o?.parcel?.key==='a6901','Wenmiao gate roof missing');
     need(!smallHit(facade.o,facade.p,1)&&!smallHit(f.o,f.p,1)&&!f.o.dead,'Campus impact accepted');
     const present=event(true);
     same(buildings(),before,'Damage penetrated campus shield');
     return {tip:tip.textContent,clipBefore:clip,clipAfter:guard.clip,shotsBefore:shots,shotsAfter:guard.shots,buildings:before,...present}
   },
   damage(){
     showTime(840,true);
     const hit=flag();
     damage=hit.o;
     need(!SchoolSafety.active()&&smallHit(damage,hit.p,1),'14:00 damage was not accepted');
     RubbleNet.tick(.001);
     need(damage.dead&&RubbleNet.propBroken(damage.k,damage.uid),'Missing damage record');
     return {prop:damage.k+'#'+damage.uid}
   },
   repair(){
     need(damage.dead&&!SchoolSafety.active(),'Damaged campus ran at the next bell');
     // Solo has no automatic repairs. Use the real local rebuild routine as
     // a fixture intervention. Do not reset SchoolSafety or rewind the sun.
     RubbleNet.reset();RubbleNet.tick(.001);
     need(!damage.dead&&!RubbleNet.propBroken(damage.k,damage.uid)&&flag().o===damage,'Failed local repair');
     return {fixtureRepair:'RubbleNet.reset',...event(false)}
   },
   photo(photo){
     need(renderer.getContext().getError()===0,'WebGL capture error');
     const hint=$('soloClockPreview');
     return {photo,screen:view(),preview:hint&&!$('soloClockPanel').hidden?hint.textContent:null,...crowd()}
   },
   finish(){
     need(wheels>0&&!gate&&!paused&&!!order,'Incomplete run');
     showTime(690,false);
     return {final:state(),wheels,...event(true)}
   }
 };
 return function run(step,...args){
   if(failed)return null;
   try{
     const extra=actions[step](...args);
     need(touchUI===touch&&!!window.parkLanguage.en===en,'Input mode or language changed');
     return {step,time:time(SoloClock.minute()),frozen:skyTime.frozen,checks,...extra}
   }catch(e){
     failed=true;
     return {step,args,error:e.message,where:e.stack?.split('\n').slice(1,4),gate,checks,
       touch:touchUI,en:window.parkLanguage.en,minute:SoloClock.minute(),frozen:skyTime.frozen}
   }
 }
}
