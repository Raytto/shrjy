// Included only in a temporary offline build. The production camera, station
// arbitration, controls, labels, physics and WebGL renderer remain in charge.
window.streetCheck=(()=>{
 capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);
 guard.touring=true;guard.nextIn=null;guard.learn=false;guard.slot=0;
 modeCam=0;mutedUI=false;mouseMode=false;clearButtons();BasinRain.choose(1);setHour(13,true);
 const visible=el=>!!el&&!!el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden';
 const box=el=>{
   if(!visible(el))return null;
   const r=el.getBoundingClientRect();
   return [r.left,r.top,r.right,r.bottom].map(n=>Math.round(n*10)/10)
 };
 const bounds=(a,b)=>a&&b?[min(a[2],b[2])-max(a[0],b[0]),min(a[3],b[3])-max(a[1],b[1])]:[0,0];
 const xy=()=>[player.x,player.y,player.z,player.a,player.p];
 const takeText=el=>visible(el)?el.textContent.trim():'';
 const bench=parkStops.find(p=>p.b===houses[2]&&p.title==='D4 · 摸鱼专座'&&p.kind==='bench');
 const gym=parkStops.filter(p=>p.b===houses[2]&&p.title==='D4 · 跑步机'&&p.kind==='tread');
 const names={bench:/软件园 D4.*1F/,tread:/软件园 D4.*1F/,parkB:/软件园 B 区/,square:/天府广场/,south:/兴隆湖/};
 let mode,chosen,before,expected,labels=[],failures=[];
 const test=(ok,label)=>{if(!ok)failures.push(label)};
 function paint(n=1){
   for(let i=0;i<n;i++)simulate(1/60);
   closestActors();syncUI();viewCamera(.04);labels=[];
   // Observe text reaching the world pass, including the old green verb.
   // The original painter is always called and restored after the frame.
   const draw=worldText;
   worldText=(s,...args)=>{labels.push(s);return draw(s,...args)};
   try{display(.016)}finally{worldText=draw}
 }
 function pose(x,y,z,a,p){
   Object.assign(player,{x,y,z,a,p,ground:true,vx:0,vy:0,vz:0,speed:0,fly:false,swim:false,depth:null});
   Interior.prime(player,0);closestActors()
 }
 function prop(){
   const seated=mode==='bench';
   const targets=seated?[bench]:[gym[2],...gym];
   for(const p of targets){
     if(!p||!liveStop(p))continue;
     const si=sin(p.a),co=cos(p.a);
     // Approach from the aisle. The slight oblique offset leaves the lift,
     // stained glass and exterior door in view beside the green bench.
     for(const [d,u] of seated?[[1.71,-.24],[1.61,.19],[1.41,0],[1.1,0]]:[[1.45,0],[1.02,0],[1.22,.09]]){
       const x=p.x+si*d+co*u,z=p.z+co*d-si*u;
       pose(x,p.py??.06,z,atan2(p.x-x,z-p.z)+(seated?.116:.056),seated?-.433:-.289);
       if(nearestStop()!==p)continue;
       paint(5);
       if(nearestStop()===p)return p
     }
   }
   throw Error('No reachable '+mode+' from the D4 aisle, count '+[!!bench,gym.length])
 }
 function district(){
   const spots=[];
   if(mode==='parkB'){
     // Surveyed B district approach plus pedestrian paths off the arterial.
     for(const [x,z] of [[-436,-547],[-423,-520],[-487,-548],[-366,-430],[-431,-429],[-451,-500],[-398,-340]]){
       spots.push([x,.13,z,.60,-.058])
     }
   }else{
     const mark=CDPlaces.marks.find(m=>m.short===(mode==='square'?'天府广场':'兴隆湖站东广场'));
     if(!mark)throw Error('Missing landmark '+mode);
     for(const [u,v] of [[0,0],[5,0],[0,-4],[-4,3],[0,7],[-11,1]]){
       const x=mark.a+u,z=mark.b+v;
       spots.push([x,mark.feet??.17,z,atan2(mark.x-x,z-mark.z),-.063])
     }
   }
   for(const [x,y,z,a,p] of spots){
     if(!names[mode].test(placeName({x,y,z})))continue;
     if(obAt(x,y+.06,z,.26,1.65))continue;
     pose(x,y,z,a,p);paint(8);
     if(names[mode].test(placeName(player)))return
   }
   throw Error('No walkable approach '+mode+' '+spots.map(([x,y,z])=>placeName({x,y,z})).join(','))
 }
 function show(which,touch,en){
   mode=which;chosen=null;failures=[];
   if(player.stool)throw Error('Previous station was not released');
   touchUI=touchPinned=touch;mouseMode=false;clearButtons();
   if(window.parkLanguage.en!==en)window.parkLanguage.set(en);
   if(W!==innerWidth||H!==innerHeight)resize();
   if(which==='bench'||which==='tread')chosen=prop();else district();
   paint(2);before=xy();expected=placeName(player);
   return true
 }
 function sampleHit(el,invoke=false){
   if(!visible(el))return ['hidden'];
   const b=el.getBoundingClientRect(),blocked=[];
   for(const [u,v] of [[.5,.5],[.18,.5],[.82,.5],[.5,.2],[.5,.8]]){
     const x=b.left+b.width*u,y=b.top+b.height*v,target=document.elementFromPoint(x,y);
     if(!el.contains(target))blocked.push([u,v,target?.id||target?.tagName||'outside'])
   }
   if(invoke&&!blocked.length){
     const x=b.left+b.width*.5,y=b.top+b.height*.5,target=document.elementFromPoint(x,y);
     for(const type of ['pointerdown','pointerup','click']){
       target.dispatchEvent(new PointerEvent(type,{pointerId:7,pointerType:touchUI?'touch':'mouse',
         clientX:x,clientY:y,button:0,buttons:type==='pointerdown'?1:0,bubbles:true,cancelable:true,isPrimary:true}))
     }
   }
   return blocked
 }
 function audit(){
   const name=$('streetPlace'),geo=$('streetGeo'),line=$('streetLocation'),badge=$('waveBadge');
   const mini=$('atlasQuick'),ring=mini?.querySelector('.mapRing')||mini;
   const action=$('streetAction'),label=$('streetVerb'),prompt=$('promptBar');
   const ids=['streetAction','streetLocation','waveBadge','atlasQuick','rest','mobTalk','mobBoard','leap','fireTouch','stick',
     'belt','armory','heroTray','packToggle','onMobile','onWalletHud','streetTask','camToggle','modeButton','menu','raidNav','promptBar'];
   const boxes=Object.fromEntries(ids.map(k=>[k,box($(k))]).filter(([,b])=>b));
   const [lon,lat]=CDData.lonlat(player.x,player.z),[x,z]=CDData.xy(lon,lat);
   const coordinate='≈ '+lat.toFixed(4)+'°N  '+lon.toFixed(4)+'°E';
   const blocked=chosen?sampleHit(action):[],mirror=labels.filter(s=>/坐下|跑步机|摸鱼专座|\bSit\b|Treadmill/.test(s));
   test(!gate&&guard.phase==='ready'&&$('battle').classList.contains('roaming'),'not roaming');
   test(!visible(badge),'legacy wave badge');
   test(names[mode].test(expected),'wrong district '+expected);
   test(hypot(x-player.x,z-player.z)<.001,'coordinate round trip');
   test(abs(lat-(30.5425-player.z/109600))<1e-9&&abs(lon-(104.073+player.x/95540))<1e-9,'coordinate sign or axis');
   test(visible(line)!==touchUI,'location visibility');
   if(!touchUI){
     test(takeText(name)===expected,'district text');
     test(visible(geo)===(W>1090),'coordinate breakpoint');
     test(geo.textContent===coordinate,'coordinate text')
   }else{
     const r=box(ring);
     test(r&&r[0]>=-1&&r[0]<42&&r[1]>=-1&&r[1]<42,'map not at upper left '+JSON.stringify(r));
     test(!visible(geo)&&!visible(name),'mobile duplicate location');
     test(!sampleHit(mini).length,'map hit')
   }
   if(chosen){
     const r=action.getBoundingClientRect(),style=getComputedStyle(action);
     test(nearestStop()===chosen,'wrong station');
     test(!style.transitionProperty.split(/,\s*/).some(k=>k==='all'||k==='transform'),'lagging action projection');
     test(visible(action)&&action.dataset.key==='E','action not shown');
     test(!blocked.length,'action hit '+JSON.stringify(blocked));
     test(r.width>=(touchUI?75:73)&&r.height>=(touchUI?44:40)&&parseFloat(style.borderTopLeftRadius)>=8,'small touch target');
     test(takeText(label)===UI.text(mode==='bench'?'坐下':'跑步 · D4 · 跑步机'),'action text '+takeText(label));
     test(!mirror.length,'green verb repeated '+mirror.join('/'));
     test(!takeText(prompt).match(/坐下|跑步机|摸鱼专座|\bSit\b|Treadmill/),'duplicate prompt '+takeText(prompt));
     if(touchUI)test(visible($('mobTalk')),'thumb action missing')
   }
   const overlapping=[];
   for(const id of ['streetAction','streetLocation',...(touchUI?['atlasQuick']:[])]){
     if(!boxes[id])continue;
     const b=boxes[id];
     test(b[0]>=-1&&b[1]>=-1&&b[2]<=W+1&&b[3]<=H+1,id+' clipped');
     for(const [other,a] of Object.entries(boxes)){
       if(other===id)continue;
       const [w,h]=bounds(b,a);
       if(w>1&&h>1)overlapping.push([id,other,round(w),round(h)])
     }
   }
   test(!overlapping.length,'overlap '+JSON.stringify(overlapping));
   test(!renderer.getContext().getError(),'WebGL error');
   return {kind:'layout',mode,size:[W,H],touch:touchUI,en:parkLanguage.en,phase:guard.phase,station:chosen?.title,
     pose:before,location:expected,coordinate,hud:[takeText(name),takeText(geo)],action:takeText(label),prompt:takeText(prompt),
     thumb:takeText($('mobTalk')),blocked,mirror,boxes,overlapping,failures:failures.slice()}
 }
 function enter(){
   failures=[];
   const blocked=sampleHit($('streetAction'),true);paint(12);
   test(!blocked.length,'blocked '+JSON.stringify(blocked));
   test(player.stool?.mode===mode&&player.stool?.p===chosen,'activation failed');
   test(!visible($('streetAction')),'stale action');
   test(visible($('leisureCard')),'activity not shown');
   if(touchUI)test(takeText($('mobTalk'))===UI.text(mode==='bench'?'起身':'结束'),'missing leave button');
   return {kind:'enter',mode,touch:touchUI,size:[W,H],current:player.stool?.mode,pose:xy(),leave:takeText($('mobTalk')),failures:failures.slice()}
 }
 function leave(){
   failures=[];
   if(touchUI){
     const blocked=sampleHit($('mobTalk'),true);
     test(!blocked.length,'leave hit '+JSON.stringify(blocked))
   }else for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{key:'e',code:'KeyE',bubbles:true,cancelable:true}));
   paint(8);
   const distance=hypot(before[0]-player.x,before[2]-player.z);
   test(!player.stool&&!visible($('leisureCard')),'station still occupied');
   test(distance<.63,'unexpected relocation '+distance);
   test(visible($('streetAction'))&&nearestStop()===chosen,'station not usable after leaving');
   test(!renderer.getContext().getError(),'WebGL after leaving');
   return {kind:'leave',mode,touch:touchUI,size:[W,H],pose:xy(),distance,failures:failures.slice()}
 }
 function challenge(){
   show('parkB',false,false);
   const was=visible($('streetLocation'))&&!visible($('waveBadge'));
   acceptChallenge(true);paint(10);
   test(was&&playing(guard),'did not start challenge');
   test(!$('battle').classList.contains('roaming')&&!visible($('streetLocation'))&&visible($('waveBadge')),'challenge HUD not restored');
   return {kind:'challenge',mode,phase:guard.phase,size:[W,H],failures:failures.slice()}
 }
 return {show,audit,enter,leave,challenge}
})();
