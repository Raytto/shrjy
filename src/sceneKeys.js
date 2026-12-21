// All desktop street prompts share one read-only snapshot per draw. The
// input path probes the live world again before committing any interaction.
const SceneKeys=(()=>{
 /* @include input/scene-list.js */
 function enabled(){
   return !!guard&&!touchUI&&!padActive&&!gate&&!paused&&!hudPause&&!director&&!viewer&&
     !guard.awaitStart&&!guard.ended&&!Online.arena&&!race&&!Subway.active()&&!CampusCS.active()&&
     (!Online.active||Online.connected&&Online.me?.hp>0)
 }
 function stationId(p){
   if(p.kind==='fish')return 'bank';
   if(p.streetScene?.petSpeaker)return p.streetScene.petSpeaker;
   if(p.streetScene?.walk)return p.o?.people?.[0]||p.streetScene;
   // Some stops (such as public signs and food stands) are rebuilt by
   // their proximity queries. Include the price in a purchase's identity.
   return [p.kind,p.id??p.title,p.x,p.z,p.price,p.verb].join('|')
 }
 function primary(add,ctx){
   const {stop:p,car}=ctx,focus=StreetPlay.nativeAction();
   if(StreetPlay.active('e'))return;
   if(focus){
     const target=StreetPlay.nativeStop();
     if(target&&(target===p||CityLife.near()===target)){
       add('main',9,()=>useStation(target),stationId(target),null,focus);return
     }
   }
   const main=(title,id,fn)=>add('main',25,fn,id,null,title);
   const home=ChengduHomes.prompt();
   if(home)return main(home.replace(/^E /,''),home,()=>ChengduHomes.interact());
   const entry=Subway.near();
   if(entry)return main('进站','metro:'+entry.i+'/'+entry.j,()=>Subway.enter());
   const tennis=Tennis.near();
   if(tennis)return main('打网球',tennis,()=>Tennis.open(tennis));
   const river=RiverSport.near();
   if(river)return main(RiverSport.label(),river,()=>RiverSport.serve());
   const pitch=nearPitchBall();
   if(pitch)return main('射门',pitch,()=>shootFootball());
   const court=activeCourt(.47);
   if(court)return basketball(add,court);
   if(p){
     if(p.kind==='food'&&stationCD(p)>0)return;
     return main(Leisure.verb(p),stationId(p),()=>p.kind==='board'?Online.boards.read(p):useStation(p))
   }
   if(!guard.free){
     if(aidNow())return main('救援',neighbor,()=>relief());
     if(buddy)return add('main',75,()=>relief(),buddy,null,'道别');
     // A passer-by beside the taxi must not claim the driver's door.
     // Facing the pedestrian or stepping away restores the invitation.
     if(car&&ctx.verb){
       const facing=o=>((o.x-player.x)*Math.sin(player.a)-(o.z-player.z)*Math.cos(player.a))/Math.max(.1,blip(player,o));
       if(!neighbor||facing(car)>=facing(neighbor)-.03)return
     }
     if(neighbor&&!neighbor.panic&&!neighbor.down&&(!Online.active||CityLife.canGreet(neighbor))&&
        blip(player,neighbor)<4.2&&(!car||focus||blip(player,neighbor)<blip(player,car)+.75))
       return add('main',car?72:45,()=>relief(),neighbor,null,Online.active?'打招呼':'邀请同行')
   }
 }
 function basketball(add,court){
   const source={};
   add('main',5,()=>courtKey(false,source),court,e=>{
     if(shootout?.hold!==source)return;
     if(e)releaseBall(source);else cancelCourtCharge()
   },shootout?'投篮':'开球')
 }
 let built=-1;
 function provide(add){
   built=frame;
   if(Online.boards?.placing){add('main',0,()=>Online.boards.place(),'board',null,'插牌');return}
   if(Takeover.active()){add('ride',0,()=>Takeover.cancel(true),'cancel',null,'取消接管');return}
   if(shootout){basketball(add,shootout.c);return}
   if(RiverSport.active()){add('main',0,()=>RiverSport.serve(),RiverSport.near(),null,RiverSport.label());return}
   if(player.stool){
     const chair=player.stool;
     StreetPlay.sceneKeys(add,{vehicle,guard,car:null,verb:'',stop:null});
     const native=StreetPlay.nativeAction();
     if(!StreetPlay.active('e'))
       add('main',native?9:25,()=>{if(chair.mode!=='food'||chair.age>=.38)standUp()},chair,null,native||stationLabel());
     return
   }
   if(vehicle?.bumperRide){add('ride',0,()=>BumperPark.leave(),vehicle,null,'下车');return}
   const car=vehicle?null:boardingTarget(),verb=boardingVerb(car),stop=vehicle?null:nearestStop();
   const ctx={vehicle,guard,car,verb,stop};
   const activity=Online.active&&ActivityNet.nearAction();
   const route=RouteCup.near();
   if(route||GrandPrix.near()){
     const raceId=route?.id||Circuits.near()?.key||'global';
     add('race',18,()=>GrandPrix.signup(),raceId,null,route?.water?'快艇报名':'赛车报名')
   }
   // Waiting is not a physical venue. Keep the bench, food stand, metro
   // or court under the player's feet available while a room fills up.
   if(activity?.open&&activity.room!=null)
     add('waiting',100,()=>ActivityNet.interact(),activity.open+'|'+activity.room,null,'查看活动');
   StreetPlay.sceneKeys(add,ctx);
   Saturday.sceneKeys(add,ctx);
   CampusCS.sceneKeys(add,ctx);
   MotorNet.sceneKeys(add,ctx);
   if(!vehicle){
     primary(add,ctx);
     Angling.stones.sceneKeys(add,ctx);
     BottleFlip.sceneKeys(add,ctx);
     const kick=StreetKick.near();
     if(kick&&(!kick.pitch||kick.pitch!==nearPitchBall()))
       add('kick',40,()=>StreetKick.kick('foot',kick),kick.id??kick,null,kick.ball?'踢足球':'踢罐子')
   }
   if(vehicle||verb){
     const title=vehicle?(vehicle.wyrm?'落地':vehicle.support>=2&&vehicle.rig?'降落':vehicle.jinjiang?'下船':'下车'):verb;
     add('ride',60,()=>rideKey(true,car),vehicle||car,null,title);
     if(vehicle&&typeof RideEvents!=='undefined')RideEvents.sceneKeys(add)
   }
 }
 const keys=sceneList(provide,enabled,()=>bootSound());
 // Most actions already have an anchored prompt. A second stop or ride can
 // be outside that one slot. Keep it clickable without duplicating its key.
 let strip=null,last='';
 function paint(){
   if(built!==frame)keys.invalidate();
   const rows=keys.painted();
   if(Online.active)ActivityNet.hintKeys?.(rows);
   if(!rows.length||mutedUI||cursorPanel){if(strip)strip.hidden=true;return}
   const panel=$('streetAction'),anchored=!panel?.hidden&&panel?.dataset.action;
   const taxi=$('streetRide'),bank=$('shoreChoices');
   const extra=rows.filter(a=>{
     if(a.id==='waiting')return true;
     if(a.id!=='main'&&a.id!=='ride')return false;
     if(anchored===a.id||bank&&!bank.hidden||a.id==='ride'&&taxi&&!taxi.hidden)return false;
     if(!a.key)return true;
     if(a.id==='ride'&&vehicle){
       const dash=$('mn-dash');
       if(dash&&!dash.hidden&&dash.textContent.includes(a.key+' '+a.title))return false;
       const hint=$('promptBar');
       if(hint&&!hint.hidden&&hint.textContent.includes(a.key+' '+a.title))return false;
       return true
     }
     if(rows.length<2)return false;
     if(a.id==='main'&&StreetPlay.nativeAction())return false;
     return a.id==='ride'||!!anchored||StreetPlay.active('f')
   });
   if(!extra.length){if(strip)strip.hidden=true;return}
   if(!strip){
     strip=document.createElement('div');strip.id='nearbyActions';
     strip.addEventListener('pointerdown',e=>e.stopPropagation());
     strip.addEventListener('click',e=>{
       e.stopPropagation();const b=e.target.closest('button');
       if(!strip.hidden&&b)keys.invoke(b.dataset.action)
     });
     document.body.append(strip)
   }
   const stamp=extra.map(a=>a.id+a.key+a.title).join('|')+window.parkLanguage.en;
   if(last!==stamp){
     last=stamp;strip.replaceChildren();
     for(const a of extra){
       const b=document.createElement('button');b.type='button';b.dataset.action=a.id;
       if(a.key){const k=document.createElement('kbd');k.textContent=a.key;b.append(k)}
       const s=document.createElement('span');s.textContent=a.title;b.append(s);strip.append(b)
     }
   }
   strip.hidden=false;
   // On short screens the projected marker can sit directly over the
   // spare button. Move the latter beside it only while they overlap.
   const slot=anchored?panel.style.transform:'';
   const layout=slot+'|'+stamp+'|'+W+'x'+H;
   if(layout!==strip.layout){
     strip.layout=layout;strip.style.removeProperty('left');
     if(anchored){
       const box=panel.getBoundingClientRect(),pad=strip.getBoundingClientRect();
       if(box.bottom>pad.top-7&&box.top<pad.bottom+7&&box.left<pad.right+7&&box.right>pad.left-7){
         const x=box.right+pad.width+10<W?box.right+pad.width*.5+9:Math.max(pad.width*.5+5,box.left-pad.width*.5-9);
         strip.style.left=Math.round(x)+'px'
       }
     }
   }
 }
 function key(e){
   if(!/^Key[EFRTG]$/.test(e.code)||e.scenePad||!enabled())return false;
   // Never spend a press on a HUD that has just lost pointer lock.
   if((cursorPanel||locked||requesting||denied)&&mouseDetached())return false;
   if(e.isComposing||e.keyCode===229||e.target?.isContentEditable||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName))return false;
   if(!e.repeat&&!e.altKey&&!e.metaKey&&!e.ctrlKey)closestActors();
   return keys.handle(e)
 }
 function label(id,fallback){
   if(built!==frame)keys.invalidate();
   return keys.label(id,fallback)
 }
 function projects(kind,target){
   if(!enabled())return true;
   if(!target)return false;
   if(Online.boards?.placing)return kind==='stop'&&target.kind==='board'&&target.preview;
   if(built!==frame)keys.invalidate();
   const item=keys.current().find(a=>a.id==='main');
   return !!item&&item.identity===(kind==='metro'?'metro:'+target.i+'/'+target.j:kind==='stop'?stationId(target):target)
 }
 return {...keys,paint,key,label,projects}
})();
