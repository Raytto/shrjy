// Map artwork uses a fixed 348 px canvas. Transform positions once, but
// draw upright glyphs at a constant pixel size regardless of drive zoom.
const StreetHud=(()=>{
 const range=d=>d>=1000?(d/1000).toFixed(1)+' km':round(d)+' m';
 const clock=ms=>{
   const s=max(0,floor(ms/1000));
   return String(floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')
 };
 function marker(target,x,z,a,scale){
   const dx=(target.x-x)*scale,dz=(target.z-z)*scale;
   const u=dx*cos(a)+dz*sin(a),v=dz*cos(a)-dx*sin(a),d=hypot(u,v);
   // A 22 px icon fits up to 152 px from centre. Once it would cross the
   // clip, move its centre to the same bearing on the unmasked compass.
   const edge=d>152,k=edge?174/d:1;
   return {u:u*k,v:v*k,angle:edge?atan2(v,u):null}
 }
 function icon(g,u,v,target,size,angle=null){
   g.save();g.translate(u,v);g.scale(size,size);
   const dark='#102337',driver=target.task==='driver',gold=driver&&target.aboard?'#80f1ce':'#ffd258';
   g.lineJoin='round';g.lineCap='round';
   if(angle!==null){
     g.save();g.rotate(angle);
     g.fillStyle=gold;g.strokeStyle=dark;g.lineWidth=3.5;
     g.beginPath();g.moveTo(12,-13);g.lineTo(29,0);g.lineTo(12,13);g.closePath();g.stroke();g.fill();g.restore()
   }
   g.beginPath();g.arc(0,0,18,0,TAU);
   g.strokeStyle=dark;g.lineWidth=7;g.stroke();g.fillStyle=gold;g.fill();
   g.strokeStyle='#fff2bf';g.lineWidth=2;g.stroke();
   g.strokeStyle=dark;g.fillStyle=dark;g.lineWidth=2.7;
   if(driver){
     // Front view of the car with two contrasting lamps and a cut-out windscreen.
     g.beginPath();g.moveTo(-11,-1);g.lineTo(-7,-10);g.lineTo(7,-10);g.lineTo(11,-1);
     g.lineTo(11,8);g.lineTo(-11,8);g.closePath();g.fill();
     g.fillRect(-10,7,4,4);g.fillRect(6,7,4,4);g.fillStyle=gold;
     g.beginPath();g.moveTo(-7,-2);g.lineTo(-5,-7);g.lineTo(5,-7);g.lineTo(7,-2);g.closePath();g.fill();
     g.fillRect(-8,2,4,3);g.fillRect(4,2,4,3);
     g.restore();return
   }
   g.beginPath();g.moveTo(0,-10);g.lineTo(10,-5);g.lineTo(10,6);g.lineTo(0,11);g.lineTo(-10,6);g.lineTo(-10,-5);g.closePath();
   g.lineTo(0,0);g.lineTo(10,-5);g.moveTo(0,0);g.lineTo(0,11);g.moveTo(-5,-7.5);g.lineTo(5,-2.5);g.stroke();
   g.restore()
 }
 // A single transparent canvas turns with the compass. Its middle 348
 // pixels span the ring exactly, with room for a complete dot on its rim.
 let people=null;
 const rimPlayers=[],northBadge={};
 function sharedPlayer(badge,node,angle){
   const ink=rimPlayers.find(p=>cos(p.angle-angle)>.997)?.ink;
   if(ink===badge.neighbour)return;
   badge.neighbour=ink;
   node.style.setProperty('--neighbour',ink||'transparent');
   node.classList.toggle('nearPlayer',!!ink)
 }
 function edgePlayer(dx,dz,r,ink){
   if(!people){
     const layer=document.createElement('canvas');
     layer.className='mapPlayers';layer.width=layer.height=435;mapNorth.append(layer);
     people=layer.getContext('2d')
   }
   if(!rimPlayers.length)people.clearRect(0,0,435,435);
   rimPlayers.push({angle:atan2(dx,-dz),ink});
   const k=max(1,hypot(dx,dz)/174),u=217.5+dx/k,v=217.5+dz/k;
   people.beginPath();people.arc(u,v,r,0,TAU);
   people.fillStyle=ink;people.fill();people.strokeStyle='#111d2d';people.lineWidth=1.43;people.stroke();
   people.beginPath();people.arc(u,v,r+2.5,0,TAU);
   people.strokeStyle='#fff';people.lineWidth=1.65;people.stroke()
 }
 const bearings=new Map();
 function bearing(id,dx,dz,ink,target=null){
   if(!Number.isFinite(dx)||!Number.isFinite(dz)||!dx&&!dz)return;
   const azimuth=atan2(dx,-dz);
   let p=bearings.get(id);
   if(!p){
     const node=document.createElement('span'),canvas=document.createElement('canvas');
     node.className='mapBearing';node.dataset.way=id;
     node.style.zIndex=id==='job'?3:id==='fall'?2:1;
     canvas.width=canvas.height=48;node.append(canvas);mapNorth.append(node);
     p={node,g:canvas.getContext('2d')};bearings.set(id,p)
   }
   const stamp=ink+(target?.task||'');
   if(p.stamp!==stamp){
     const {g}=p;
     g.clearRect(0,0,48,48);
     if(target?.task)icon(g,24,24,target,1);
     else{
       g.beginPath();g.arc(24,24,id==='fall'?17:14,0,TAU);
       g.fillStyle=ink;g.fill();g.strokeStyle='#102337';g.lineWidth=4;g.stroke();
       if(id==='fall'){
         g.fillStyle='#102337';g.fillRect(21,14,6,20);g.fillRect(14,21,20,6)
       }
     }
     p.node.style.setProperty('--ink',ink);p.stamp=stamp
   }
   if(azimuth!==p.azimuth){
     p.node.style.setProperty('--azimuth',azimuth+'rad');p.azimuth=azimuth
   }
   let shared=cos(azimuth)>.97;
   for(const other of bearings.values())if(other.live&&cos(other.azimuth-azimuth)>.97)shared=true;
   if(shared!==p.shared){p.node.classList.toggle('shared',shared);p.shared=shared}
   if(p.node.hidden)p.node.hidden=false;
   p.live=true
 }
 function mini(g,x,z,a,scale,way){
   for(const p of bearings.values())p.live=false;
   const street=Online.active&&!Online.arena&&!guard?.free;
   if(people)people.canvas.hidden=!rimPlayers.length||!street;
   const target=street||!Online.active&&Online.solo?.workTarget?FieldNet.goal():null;
   if(target?.task){
     const q=marker(target,x,z,a,scale);
     if(q.angle===null)icon(g,q.u,q.v,target,1);
     else bearing('job',target.x-x,target.z-z,target.aboard?'#80f1ce':'#ffd258',target)
   }
   const fall=street&&FieldNet.lastFall;
   if(fall&&fall.until>Online.serverNow)bearing('fall',fall.x-x,fall.z-z,'#ffac55');
   if(target&&!target.task)bearing('home',target.x-x,target.z-z,'#ffd354');
   // An automatically selected driver or courier route also has a map pin.
   if(way&&(!target||hypot(way.x-target.x,way.z-target.z)>1))
     bearing('route',way.x-x,way.z-z,way.ink);
   // A marker directly behind north or a route icon retains its colour
   // around that glyph. The dot itself never moves off its true bearing.
   sharedPlayer(northBadge,mapNorth,0);
   for(const p of bearings.values()){
     if(p.live)sharedPlayer(p,p.node,p.azimuth);
     else if(!p.node.hidden)p.node.hidden=true
   }
   rimPlayers.length=0
 }
 function task(target){
   const el=$('streetTask'),hide=!target?.task||!!gate||!!race||!!Online.me?.activity||!!viewer||mutedUI;
   if(el.hidden!==hide)el.hidden=hide;
   if(hide)return;
   const d=hypot(target.x-(vehicle||player).x,target.z-(vehicle||player).z);
   const ride=target.task==='driver'?(target.aboard?'drop':'pickup'):'';
   if((el.dataset.ride||'')!==ride){
     const path=el.querySelector('svg path');
     if(ride){
       el.dataset.ride=ride;
       path.dataset.parcel??=path.getAttribute('d');
       path.setAttribute('d','M3 17V10l3-6h12l3 6v7H3M3 10h18M5 17v3M19 17v3M6 13h2m8 0h2')
     }else{delete el.dataset.ride;path.setAttribute('d',path.dataset.parcel)}
   }
   put('streetGoal',target.label);
   put('streetIncome',Online.money(target.fee));
   const tip=ride&&MotorNet.driver.message();
   put('streetProgress',tip||target.stage+'　'+range(d)+'　·　'+clock(Online.serverNow-(target.start||Online.serverNow)));
 }
 // A letter can point to a different action as the player moves. Keep the
 // interaction identity separate from its current keyboard or pad label.
 const mapped=()=>!padActive&&!touchUI&&typeof SceneKeys!=='undefined'&&SceneKeys.enabled?.()!==false;
 function keyFor(id,dynamic=mapped()){
   const fallback=id==='ride'?'F':'E';
   return dynamic?SceneKeys.label(id,fallback):fallback
 }
 function shortcut(id,verb,separator=''){
   const key=keyFor(id);
   return key?separator+key+' '+verb:''
 }
 let activeTarget=null,activeVerb='';
 // Only for actions whose reach and availability have already been checked.
 // Projection flips behind the eye. Keep that case steady below the reticle.
 // Coordinates are the bottom centre of the rendered, translated button.
 function actionPoint(p,width=0,height=0){
   const side=min(W*.5,max(.23*W,width*.5+10));
   const top=min(H-10,max(.265*H+height*.5,64+height));
   const bottom=max(top,min(.715*H+height*.5,H-76));
   const back=p.behind||!Number.isFinite(p.x)||!Number.isFinite(p.y);
   return {x:round(clamp(back?W*.5:p.x,side,W-side)),y:round(clamp(back?H*.64:p.y,top,bottom))}
 }
 function showsBasket(c){return !!activeTarget?.hoops&&(!c||activeTarget===c)}
 function action(g){
   const node=$('streetAction');
   const hide=(shore=false)=>{
     activeTarget=null;activeVerb='';
     if(!node.hidden){node.hidden=true;delete node.dataset.key;delete node.dataset.action}
     if(!shore)Angling.stones.offer(null);
     return shore
   };
   if(gate||!g||g.ended||vehicle||player.stool||race||Online.arena||Subway.active()||
      (typeof shootout!=='undefined'&&shootout)||
      Takeover.active()||!!viewer||mutedUI||director||isPlacing(g)||(player.swim&&nearCar?.jinjiang))return hide();
   let best,rank=Infinity;
   function offer(t,y,id,verb){
     if(!t||!Number.isFinite(t.x)||!Number.isFinite(t.z))return;
     const p=projected(t.x,y,t.z),pos=actionPoint(p);
     // Prefer a visible candidate. Clamping cannot win priority over a
     // different target already under the crosshair.
     const score=p.in?hypot((p.x/W-.5)*1.25,p.y/H-.5):
       1+hypot((pos.x/W-.5)*1.25,pos.y/H-.5);
     if(score>rank)return;
     const key=keyFor(id,dynamic);if(!key)return;
     best={...pos,id,key,verb};rank=score
   }
   const dynamic=mapped(),river=typeof RiverSport!=='undefined'&&RiverSport.near();
   const projects=(kind,target)=>!dynamic||!SceneKeys.projects||SceneKeys.projects(kind,target);
   const boardButton=(padActive||touchUI)&&typeof SceneKeys!=='undefined'&&SceneKeys.canBoard?.();
   if(!dynamic&&!boardButton&&(river||typeof StreetPlay!=='undefined'&&StreetPlay.active('e')))return hide();
   const e=!river&&Subway.near(),court=!river&&!e&&Tennis.near();
   const area=!river&&!e&&!court&&!g.awaitStart&&!player.down&&!Online.boards?.placing&&
     typeof activeCourt==='function'&&activeCourt(.47);
   const basket=area&&projects('basket',area)&&!nearPitchBall()&&area;
   const stop=!river&&!e&&!court&&!basket&&nearestStop();
   const shore=Angling.stones.offer(stop);
   if(shore&&(!dynamic||nearCar?.parkId))return hide(true);
   const eventKey=!dynamic&&!padActive&&!touchUI&&Saturday.usesE();
   const watching=stop&&(CityLife.watching(stop.streetScene)||stop.kind==='bankUncle'&&CityLife.anglers.talking());
   if(eventKey||river||shore){/* This activity already has its own prompt. */}
   else if(e){
     if(projects('metro',e))offer(MetroMap.stops[e.i].exits[e.j],player.y+2.26,'main','进站 · '+e.name)
   }
   else if(court){
     // The key works anywhere inside the fence, including when facing away
     // from the net. Keep the prompt anchored even if a peer walks past.
     const key=projects('tennis',court)&&keyFor('main',dynamic);
     if(key){
       best={x:round(W*.5),y:round(H*.735),id:'main',key,verb:window.parkLanguage.en?'Play tennis':'打网球'};
       rank=-1
     }
   }
   else if(basket){
     // At centre court the ball is often below the first-person camera.
     // Keep the same action reachable when standing over it or facing a rim.
     const key=keyFor('main',dynamic);
     if(key){
       const y=(basket.courtY??groundAt(basket.x,basket.z,.48))+.76;
       const p=projected(basket.x,y,basket.z),on=p.in&&p.x>24&&p.x<W-24&&p.y>65;
       best={x:round(on?p.x:W*.5),y:round(clamp(on?p.y:H*.69,74,max(74,H-110))),
         id:'main',key,verb:basketVerb()};
       rank=-1
     }
   }
   else if(stop?.kind==='classSeat'){
     const key=keyFor('classSeat',dynamic),verb=stop.verb+' · '+stop.title;
     // Looking straight over a low seat can put the cushion below the
     // viewport. Keep its prompt reachable while it is still the target.
     offer(stop,stop.y+clamp(1+sin(player.p)*blip(player,stop),.18,1.06),'classSeat',verb);
     if(key&&!best){best={x:round(W*.5),y:round(H*.675),id:'classSeat',key,verb};rank=-1}
   }
   else if(stop){
     if(!watching&&(stop.kind!=='food'||stationCD(stop)<=0)&&projects('stop',stop)){
       const detail=stop.heji?' · '+Daylife.heji.offer(stop):
         stop.laneSite&&stop.kind==='food'?' · '+ChengduStalls.offer(stop):
         stop.kind==='food'?' · '+stop.title+' '+(Online.active?'¥'+stop.price:stop.price+' 金币'):
         stop.kind==='vending'?' · '+stop.title+' '+Leisure.cost+' 金币':stop.title&&stop.kind!=='bench'?' · '+stop.title:'';
       const dy=stop.laneSite?(stop.kind==='food'?-.29:.27):stop.streetScene?.reserveSeat?-.36:stop.streetScene?.kind==='cake'?.26:stop.streetScene?.13:stop.kind==='flip'?.38:stop.kind==='ear'?-.12:stop.kind==='pebble'?clamp(1.55+sin(player.p)*blip(stop,player),.24,1.38):.82;
       // On a tall phone the counter is directly behind the thumb buttons.
       // Use the vendor's hat as the anchor, keeping the face in view.
       if(stop.laneSite&&stop.host&&touchUI&&H>W)
         offer(stop.host,stop.host.y+1.96,'main',Leisure.verb(stop)+detail);
       if(stop.parkTrain){
         const key=keyFor('main',dynamic),verb=Leisure.verb(stop);
         offer(stop,stop.y+1.18,'main',verb);
         if(!best&&key){best={x:round(W*.5),y:round(H*.61),id:'main',key,verb};rank=.45}
       }else if(stop.kind==='clothes'||stop.heji){
         // At arm's length the awning is often above the camera.
         const verb=Leisure.verb(stop)+detail;
         offer(stop,stop.y-.12,'main',verb);
         if(!best&&keyFor('main',dynamic)){
           best={x:round(W*.5),y:round(H*.59),id:'main',key:keyFor('main',dynamic),verb};rank=.54
         }
       }else if(!best)offer(stop,stop.y+dy,'main',Leisure.verb(stop)+detail);
       // The vacant stool can be below the camera while the player is
       // still looking directly at the tabletop from the near edge.
       if(!best&&stop.streetScene?.tiles)
         offer(stop.streetScene,stop.streetScene.y+1.16,'main',Leisure.verb(stop)+detail)
     }
   }else if(neighbor&&!g.free&&!buddy&&!neighbor.panic&&projects('person',neighbor)&&
       (aidNow()||!neighbor.down&&(!Online.active||CityLife.canGreet(neighbor))&&
        (!nearCar||blip(player,neighbor)<blip(player,nearCar)+.75)&&blip(player,neighbor)<4.2)){
     offer(neighbor,neighbor.y+(aidNow()?1.12:2.42),'main',(aidNow()?'救援':Online.active?'打招呼':'邀请同行')+' · '+NeighTalk.nickname(neighbor))
   }
   const c=boardingTarget(),ride=boardingVerb(c);
   if(ride&&(dynamic||boardButton||!StreetKick.near()&&!(typeof StreetPlay!=='undefined'&&StreetPlay.active('f')))){
     if(c.jinjiang||boardButton&&StreetPlay.active('e'))rank=Infinity;
     offer(c,c.y+max(1.7,(c.def?.h||1.5)+.52),'ride',c.jinjiang?ride+' · '+c.name:ride);
   }
   if(!best)return hide(shore)||eventKey||!!watching;
   let {x,y,id,key,verb}=best;
   const main=id==='main'||id==='classSeat';
   // Bunks are decoded afresh for each query. Compare their stable
   // address on touch too, so a turn to another bed invalidates a tap.
   activeTarget=id==='classSeat'?stop.o:main?(basket||(stop?.kind==='flatSeat'?(stop.id??stop):null)):c;
   activeVerb=verb;
   if(node.hidden)node.hidden=false;
   if(node.dataset.key!==key)node.dataset.key=key;
   if(node.dataset.action!==id)node.dataset.action=id;
   $('streetButton').hidden=touchUI&&!padActive;
   put('streetButton',padActive?(main?'→':'Y'):key);
   ItemPrice.stall('streetVerb',verb,main&&stop,g);
   const street=main&&!!(stop?.streetScene||stop?.laneSite);
   if(node.classList.contains('cityOffer')!==street)node.classList.toggle('cityOffer',street);
   {
     // English strings wrap on a narrow device. Clamp against the *actual*
     // button and not just the minimum width used for short stock actions.
     const label=verb+'|'+W+'|'+H+'|'+touchUI+'|'+padActive+'|'+window.parkLanguage.en+'|'+id+'|'+key;
     if(node.streetMeasure!==label){
       node.streetMeasure=label;node.streetWidth=node.offsetWidth;node.streetHeight=node.offsetHeight;
     }
     const half=min(W*.5,node.streetWidth/2+7);
     const h=node.streetHeight||40;
     ({x,y}=actionPoint({x,y},node.streetWidth,h));
     // Leave room for the two independent curb buttons below the taxi.
     if(dynamic&&!main&&ride==='坐车'){
       const curb=$('streetRide');
       if(curb&&!curb.hidden&&curb.dataset.mode==='near'){
         const r=curb.getBoundingClientRect();
         if(r.width&&x+half>r.left&&x-half<r.right)y=min(y,floor(r.top)-11)
       }
     }
     // The first street tip can land directly on the downward-looking
     // prompt. Keep room for its real line height on short phone screens.
     if(main&&(stop?.kind==='pebble'||stop?.kind==='hotpot'||stop?.kind==='malt'||stop?.kind==='ear'||stop?.kind==='clothes'||stop?.heji)&&$('onToasts')?.childElementCount)
       y=max(y,min(H-80,ceil(H*.4)+node.offsetHeight+7));
     // Keep both the projected action and the independent thumb controls
     // usable on short portrait screens, including a wrapped translation.
     if(touchUI&&y>H*.38){
       // Work upwards. Moving above the fire control can otherwise leave
       // the offer on top of a previously checked Talk button.
       const controls=['mobTalk','mobBoard','fireTouch','aimTouch','leap','descend','stick']
         .map(id=>$(id)?.getBoundingClientRect()).filter(r=>r?.width&&r.height&&x+half>r.left&&x-half<r.right);
       for(const r of controls.sort((a,b)=>b.top-a.top)){
         if(y+10>r.top&&y-h-4<r.bottom)y=min(y,floor(r.top)-11)
       }
       y=max(h+5,y)
     }
     y=round(clamp(y,min(H-8,h+9),H-8))
   }
   const position='translate('+x+'px,'+y+'px) translate(-50%,-100%)';
   if(node.style.transform!==position)node.style.transform=position;
   return true
 }
 $('streetAction').onclick=()=>{
   const node=$('streetAction'),id=node.dataset.action,target=activeTarget,verb=activeVerb;
   if(gate||!guard||node.hidden||!action(guard)||node.hidden)return;
   // Revalidate the car, seat action and price before dispatching a click.
   if(node.dataset.action!==id||target!==activeTarget||verb!==activeVerb)return;
   if(mapped()){
     if(!SceneKeys.invoke(id))return
   }else if(id==='ride'){
     if(typeof SceneKeys==='undefined'||!SceneKeys.boardInput?.())rideKey()
   }else if(showsBasket()){
     if(startBasket(target,true)){node.hidden=true;syncUI()}
   }else streetKey();
   if(!gate&&freeCursor&&!touchUI)playMouse(true)
 };
 function locationLine(g,c,trial,streetName){
   // The road projection is local to the game. No device geolocation.
   const roaming=!Online.arena&&!race&&!trial&&!g.free&&(Online.active||g.phase==='ready');
   const deck=$('battle'),line=$('streetLocation');
   if(deck.classList.contains('roaming')!==roaming)deck.classList.toggle('roaming',roaming);
   const hidden=!roaming||touchUI;
   if(line.hidden!==hidden)line.hidden=hidden;
   if(hidden)return;
   put('streetPlace',streetName);
   const [lon,lat]=CDData.lonlat(c.x,c.z);
   put('streetGeo','≈ '+lat.toFixed(4)+'°N  '+lon.toFixed(4)+'°E')
 }
 return {clock,marker,mini,edgePlayer,icon,task,action,actionPoint,showsBasket,shortcut,location:locationLine}
})();
