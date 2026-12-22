// Line 1 uses the same world, camera, player, gait and street controls.
// Local metres below are station collision and rolling stock coordinates.
const Subway=(()=>{
 const span=20,dwell=9,mid=14.5,half=5.5,keys=pressed;
 const dirName=d=>MetroMap.stops.at(d===1?-1:0).name;
 const soft=v=>{const t=clamp(v);return t*t*(3-2*t)};
 let s=null,panel=null,tag;
 function index(south=false){
  // Append south of the existing stamp book so old save IDs remain stable.
  MetroMap.stops.forEach(({x,z,a,name,exits,south:extension},i)=>{
   if(!!extension!==south||districts.some(d=>d.metro===i))return;
   const id=districts.length,sx=sin(a),sz=-cos(a),u=invU(x),v=invV(z);
   districts.push({id,metro:i,name:name+'站 · '+exits[0].code+'口',short:name+'站',x,z,h:2.27,a:x-sx*3.16,b:z-sz*3.16,side:i%2?1:-1,u,v,shot:[x-sx*18+sz*7,z-sz*18-sx*7,5.5,x+sx*3,z+sz*3,2,49],hint:'地铁 1 号线 · 走入蓝色站口，或按提示进站'})
  })
 }
 function near(){
   if(!guard||vehicle||player.stool||s||player.fly&&player.y>3||abs(player.y)>3.9)return null;
   const e=MetroMap.nearest(player);if(e.i<0||e.d>4.26)return null;
   const r=MetroMap.stops[e.i];return {...e,name:r.name+'站 '+r.exits[e.j].code+'口'}
 }
 function choose(d){
   if(!s||s.ride||s.auto)return;
   if(!s.names[s.i+d])d=-d;
   s.focus=d;s.aim=false;s.wish=0;s.note='';s.guide=false;s.headed=false;
 }
 /* @include city/metro/concourse.js */
 /* @include city/metro/seat-guess.js */
 /* @include city/metro/world-step.js */
 function mountUI(){
   if(panel)return;
   panel=document.createElement('aside');panel.id='metroPanel';
   panel.innerHTML='<header><small id="metroLevel"></small><strong id="metroName"></strong></header>'+
     '<div id="metroTrace"></div><span id="metroHint"></span>'+
     '<div id="metroWays"><button id="metroNorth"></button><button id="metroSouth"></button></div>'+
     '<div id="metroAct"><button id="metroExit"></button><button id="metroGate"></button><button id="metroGo"></button></div>';
   $('hud').appendChild(panel);
   tag=document.createElement('button');tag.id='metroCatch';tag.hidden=true;tag.onclick=toss;$('hud').appendChild(tag);
   $('metroGate').onclick=nextGate;$('metroExit').onclick=exit;$('metroNorth').onclick=()=>choose(-1);$('metroSouth').onclick=()=>choose(1);$('metroGo').onclick=act;
   // The existing HUD buttons remain the only touch controls. Street
   // weapons and vehicle actions cannot fire through a station wall.
   for(const id of ['mobBoard','interact','mobTalk','talk','fireTouch','aimTouch','leap','descend']){
     const el=$(id);if(!el)continue;
     for(const type of ['click','pointerdown'])el.addEventListener(type,e=>{
       if(!s||gate)return;
       e.preventDefault();e.stopImmediatePropagation();
       if(type==='click'&&['mobBoard','interact','mobTalk','talk'].includes(id))act();
       if(type==='pointerdown'&&id==='fireTouch'&&s.target)toss()
     },true)
   }
 }
 function boardTime(train){return train.q>.79&&train.q<dwell-1.08}
 function enter(){
   const e=near();if(!e)return false;
   if(race){toast('计时赛结束后可搭乘地铁');return true}
   if(Online.active)return TransitNet.enter(e);
   return startAt(e)
 }
 function walk(x,z){
   if(s||gate||!guard||guard.ended||race||director||viewer||player.fly||abs(player.y)>1.05||
      Online.active&&(Online.arena||Online.me.activity||!Online.connected||!Online.me.hp))return;
   const e=MetroMap.walkIn(player,x,z);
   if(e){if(Online.active)TransitNet.enter(e);else startAt(e)}
 }
 // One timetable for the whole line. A train in either direction
 // continues with the same phase at the next stop, even when players
 // selected different entrances or arrived at different times.
 function serviceTime(){
   return Online.active&&Number.isFinite(Online.serverNow)?Online.serverNow%20000/1000:null
 }
 function startAt(e){
   const pose=entryPose(e);
   clearButtons();mountUI();
   const focus=e.i===MetroMap.stops.length-1||e.i>=3&&!MetroMap.stops[e.i].south?-1:1;
   const service=serviceTime();
   s={names:MetroMap.stops.map(v=>v.name),t:service??8.46,i:e.i,j:e.j,world:frameAt(e.i,e.j),...pose,ride:null,auto:null,focus,aim:false,wish:0,elapsed:0,actors:[],trains:[focus,-focus].map((dir,k)=>({dir,q:0,old:-1,z:0,open:0,offset:service==null?k*10:dir<0?10:0})),note:'',mark:''};
   document.body.classList.add('underground');panel.hidden=false;tag.hidden=true;
   placeWalker(s,0);
   tone(783,790,.12,.052);tone(1046,1046,.19,.04,'sine',.13);
   sync(0);status();return true
 }
 function reset(walking=false){
   if(!s)return;
   s=null;panel.hidden=tag.hidden=true;
   document.body.classList.remove('underground');
   if(!walking)cancelInput();
   if(player)player.gait=null;
   uniforms.metroMouth.value.set(0,0,0,0)
 }
 function nextGate(){
   if(!s||s.ride||s.auto||s.pending)return;
   if(s.z< -56.6){tell('到站厅后可切换出口');return}
   const {exits}=MetroMap.stops[s.i];
   for(let n=1;n<=exits.length;n++){
     const j=(s.j+n)%exits.length;
     if(MetroMap.live(s.i,j)){s.j=j;status();return}
   }
 }
 function exit(){
   if(!s)return;
   if(s.ride){act();return}
   if(s.auto)return;
   if(s.z> -67.01){
     if(s.ball&&!s.ball.done)s.ball=null;
     route(true);status();return
   }
   if(Online.active){if(!s.auto)TransitNet.exit(s.i,s.j);return}
   const st=MetroMap.stops[s.i],j=MetroMap.live(s.i,s.j)?s.j:st.exits.findIndex((e,k)=>MetroMap.live(s.i,k)),e=st.exits[max(0,j)];
   let x=e.x-sin(e.a)*1.11,z=e.z+cos(e.a)*1.11;
   if(obAt(x,terrainDeck(x,z)+.05,z,.42,1.78))[x,z]=clearSpot(x,z,.43);
   const step=surfaceStep(s.i,j);
   Object.assign(player,{x,z,a:e.a+PI,p:.025,fly:false,swim:false,y:terrainDeck(x,z)+.042,vx:0,vy:0,vz:0,ground:true});
   for(let v of districts)if(v.metro===s.i)atlasLog.add(v.id);
   reset(!!step);step?.();syncUI();shadowDirty=reflectDirty=true;
   tone(985,1318,.19,.043);toast(st.name+'站　'+e.code+' 口　·　已出站',2.4)
 }
 function sync(dt){
  for(let tr of s.trains){
    const d=tr.dir,q=(s.t+tr.offset)%span,old=tr.old;
    tr.q=tr.old=q;
    tr.open=soft((q-.26)/.64)*soft((dwell-.22-q)/.7);
    tr.z=q<dwell?0:q<mid?d*123*(1-cos((q-dwell)*HPI/half)):-d*123*(1-cos((span-q)*HPI/half));
    if(old<0)continue;
    const own=s.ride===tr,vol=own?.05:.024;
    if(old<.79&&q>=.79&&!s.friend&&!OrbTeam.metCoder&&(s.ride?own:d===s.focus&&zoneAt(s)==='platform')){
      const door=clamp(round(s.z/8),-2,2)*8;
      s.friend={id:102,coder:true,door,d,start:s.elapsed,head:V(),feet:V(),size:1,hit:{}}
    }
    if(q<old){tone(523,523,.24,vol);tone(784,784,.3,vol,'sine',.21);hiss(920,330,.83,vol*.53,.25,true);
      if(own){s.leave=!!s.skip||!s.names[s.i+d];s.skip=false;s.note='';s.arrived=true}}
    if(old<7.12&&q>=7.12)for(let l=0;l<3;l++)tone(1120,1120,.118,vol*.6,'sine',.24*l);
    if(old<dwell&&q>=dwell){hiss(159,440,2,vol*.85);tone(78,189,2.4,vol*.71,'triangle');if(own){s.arrived=false;s.note=''}}
    if(old<mid&&q>=mid&&own){
       s.friend=s.ball=s.target=null;s.message='';
       s.i=clamp(s.i+d,0,s.names.length-1);s.j=0;
       if(!MetroMap.live(s.i,0))s.j=max(0,MetroMap.stops[s.i].exits.findIndex((e,k)=>MetroMap.live(s.i,k)));
       s.arriving=true;s.note=''
    }
    if(old<17.25&&q>=17.25){hiss(480,159,2.9,vol);tone(183,48,2.63,vol*.82,'triangle')}
  }
 }
 function act(){
   if(!s||s.auto)return;
   if(s.ride){
     if(boardTime(s.ride))beginWalk(false,s.ride);else{s.skip=!s.skip;s.note=s.skip?'到站自动下车':'继续乘车'}
     return
   }
   if(zoneAt(s)!=='platform'){
     if(s.ticket||!issue(s))route(false);
     status();return
   }
   const tr=s.trains.find(r=>r.dir===s.focus);
   if(!boardReady(s,tr.dir)){
     s.guide=false;
     const z=s.z< -22.7&&abs(s.x)>1.54?-16:doorAt(s.z);
     aimAt(tr.dir*4.51,z);tell('请走到对应的站台门前');return
   }
   if(boardTime(tr))beginWalk(true,tr);
   else{s.wish=s.wish?0:tr.dir;s.note=s.wish?'已候车 · 开门自动上车':'自行候车'}
 }
 // Door centres coincide with both meshes, including the end pairs
 // at ±24 m. Crossing the threshold is possible only for an open, aligned
 // train. Use the same boarding ticket and acknowledgement as the button.
 const doorAt=z=>clamp(round(z/8),-3,3)*8;
 function doorway(tr,z){
   return boardTime(tr)&&tr.open>.92&&abs(tr.z)<.02&&abs(z-doorAt(z))<.79
 }
 function beginWalk(on,tr,walking=false){
   if(on&&Online.active&&!TransitNet.board(s.i,tr.dir))return;
   s.wish=0;s.skip=false;s.leave=false;s.note='';s.aim=false;
   if(s.ball?.won)s.friend=null;
   s.ball=s.target=null;s.message='';tag.hidden=true;
   const d=tr.dir,door=doorAt(on?s.z:s.local);
   s.guide=false;
   if(walking){
     // A real walk through an open doorway stays under player control.
     // Keep both horizontal coordinates and the camera exactly where the
     // player's foot crossed the sill. Only the reference frame changes.
     s.ride=on?tr:null;s.local=s.z-tr.z;s.arriving=s.arrived=false;
     if(!on){if(Online.active)TransitNet.alight(s.i);s.focus=s.names[s.i+d]?d:-d}
     return
   }
   s.auto={on,d,door,x:s.x,z:s.z,a:s.a,p:s.p,t:0,walking,
     duration:min(walking?.43:on?1.22:.94,max(.31,8.68-tr.q)),tr}
 }
 function tell(message){
    s.message=message;s.until=s.elapsed+3.3
 }
 function toss(){
    if(!s?.target||s.auto||s.ride||s.ball||!s.friend)return;
    const block=OrbTeam.stationBlock();
    if(block){tell(block);return}
    s.ball={a:s.x+sin(s.a)*.57+cos(s.a)*.19,b:s.y-.34,c:s.z-cos(s.a)*.57+sin(s.a)*.19,t:0};
    s.target=null;s.message='';tag.hidden=true;sfx('swing',.6)
 }
 function encounter(t){
    if(s.message&&s.elapsed>s.until)s.message='';
    const n=s.friend;if(!n)return;
    const age=s.elapsed-n.start,u=soft(age/2.52),d=n.d;
    n.x=d*mix(6.34,2.93,u);n.z=n.door-.33-1.72*soft((age-.96)/1.56);n.y=0;
    n.a=-d*HPI+ang(-d*HPI,atan2(s.x-n.x,n.z-s.z))*soft((age-1.22)/1.3);
    n.walk=age<2.52?age*8.72:0;
    const wave=(age-2.48)%7;
    n.wave=s.ride||s.ball?0:soft(wave/.34)*soft((1.86-wave)/.46)*(2.13+.24*sin(wave*11));
    const q=s.ball;if(!q)return;
    q.t+=t;
    const f=clamp(q.t/.38);
    q.x=mix(q.a,n.x,f);q.y=mix(q.b,1,f)+sin(PI*f)*.28;q.z=mix(q.c,n.z,f);
    if(f===1&&!q.done){
      q.done=true;
      q.pending=true;
      OrbTeam.stationCatch(slot=>{
        if(!s||s.ball!==q)return;
        q.pending=false;q.t=.38;q.won=slot>0;
        tell(q.won?'程序员加入啦！出站后从快捷栏投出':slot===0?'差点就住进球里了！再试一次吧':'这次投球已取消');
        sfx(q.won?'chime':'click',.66)
      })
    }
    if(q.won){n.size=1-soft((q.t-.38)/.36);n.y=1-n.size}
    if(q.pending){q.t=.38;return}
    if(q.t>.8){s.ball=null;if(q.won)s.friend=null}
 }
 function advance(t){
   const m=s;if(!m||document.hidden&&!capturing||Online.active&&!Online.connected)return;
   if(!m.ride||m.auto)m.seatGame=null;
   m.elapsed+=t;m.t+=t;
   const clock=serviceTime();
   if(clock!=null){
     // Absorb jitter without ever playing travel or door events backwards.
     const delta=(clock-m.t%span+span*1.5)%span-span*.5;
     if(abs(delta)>1.5&&!m.ride&&!m.auto){
       m.t=clock;for(const train of m.trains)train.old=-1
     }else m.t+=clamp(delta,-t*.24,t*.24)
   }
   sync(t);encounter(t);scan(t,m);
   let tr=m.ride||m.trains.find(r=>r.dir===m.focus),d=tr.dir;
   if(!m.auto&&m.wish===d&&!boardReady(m,d))m.wish=0;
   if(!m.auto&&m.wish===d&&boardTime(tr))beginWalk(true,tr);
   if(!m.auto&&m.ride&&m.leave&&tr.q>1.42&&boardTime(tr))beginWalk(false,tr);
   if(m.auto){
      const b=m.auto,u=clamp((b.t+=t)/b.duration),e=soft(u),f=b.on?1:-1;
      m.x=mix(b.x,d*(b.on?6.46:3.61),e);m.z=mix(b.z,b.door,soft(u*1.66));
      m.a=b.walking?b.a:b.a+ang(b.a,d*f*HPI)*soft(u*2.5)+ang(d*f*HPI,b.on?(b.door<=0?PI-.094*d:.094*d):-d*HPI)*soft((u-.69)/.31);
      m.p=b.walking?b.p:mix(b.p,-.02,e);m.y=1.65;
      if(u>=1){m.auto=null;m.ride=b.on?tr:null;m.local=b.door;m.aim=false;m.arriving=false;m.arrived=false;
        if(!m.ride){
           if(Online.active)TransitNet.alight(m.i);
           m.focus=m.names[m.i+d]?d:-d;m.note=m.names[m.i]+(padActive?'站 · B 指向出口':'站 · Q 指向出口')
        }
        else m.note='已上车 · '+dirName(d)+'方向'}
      return
   }
   const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b)),walk=!gate&&!paused&&!hudPause&&!s.leaving&&!cursorPanel;
   const f=walk?inputY()||axis('ArrowUp','ArrowDown'):0,r=walk?inputX():0;
   const running=footRun(keys,pad),v=t*footPace(running)/max(1,hypot(r,f));
   player.walking=!running;
   const turn=walk?axis('ArrowRight','ArrowLeft'):0;
   if(turn||f||r)m.aim=false;m.a+=turn*1.86*t;
   const dx=(sin(m.a)*f+cos(m.a)*r)*v,dz=(-cos(m.a)*f+sin(m.a)*r)*v;
   if(m.ride){
      const open=doorway(tr,m.local),z=clamp(m.local+dz,-26.8,26.8);
      if(abs(m.x)>=5.66||!open||doorway(tr,z))m.local=z;
      m.x=d*clamp((m.x+dx)*d,doorway(tr,m.local)?5.16:5.66,7.44);
      m.z=m.local+tr.z;
      if(dx*d<0&&m.x*d<=5.161&&doorway(tr,m.local))return beginWalk(false,tr,true);
      m.y=1.66+.014*sin(m.t*20)*min(1,abs(tr.z)/25);
      SeatGuess.step(m,t,!!(f||r))
   }else{
     const before=m.z,z=clamp(m.z+dz,m.outside-.09,m.pending?-58:31.4);
     const x=m.x+dx,side=Math.sign(x),next=m.trains.find(r=>r.dir===side);
     const open=abs(x)>4.51&&m.z>=-25&&m.names[m.i+side]&&doorway(next,m.z);
     const edge=m.z< -33.31?6.69:open?5.16:4.51;
     const lateral=clamp(x,-edge,edge);
     if(open||!hallWall(lateral,m.z))m.x=lateral;
     if(!hallWall(m.x,z)&&(abs(m.x)<=4.51||m.z< -33.31||open&&doorway(next,z)))m.z=z;
     if((dx||dz)&&!m.wish)m.note='';
     if(m.z>=-25&&abs(m.x)>3.21&&!m.wish&&m.names[m.i+Math.sign(m.x)]&&(dx||dz))m.focus=Math.sign(m.x);
     m.y=1.65+levelAt(m.x,m.z);
     const pitch=m.z< -56.6&&m.z> -67||m.z> -33&&m.z< -21&&abs(m.x)<1.88;
     m.slope=damp(m.slope,pitch?.218*cos(m.a):0,7.1,t);
     if(abs(m.x)>=5.159&&open&&m.x*dx>0){
       m.focus=side;return beginWalk(true,next,true)
     }
     crossHall(m,before)
   }
 }
 function actors(){
   const a=s.actors;a.length=0;
   hallWalkers(s,a);
   if(!s.ride&&s.z< -41)return;
   for(const tr of s.trains){
     const d=tr.dir,q=tr.q;
     const add=(id,x,z,yaw,move)=>(z> -20.85||abs(x)>1.89)&&hypot(x*d-s.x,z-s.z)>.84&&a.push({id:id+(d<0?43:0),x:x*d,z,y:0,a:yaw,walk:move?s.t*8.4+id:0});
     for(let j=0;j<7;j++){
       const door=j*8-24;
       if(abs(tr.z)<70){
          add(7+j,7.22,door+tr.z+1.85,-d*HPI,false);
          if(j%2===1)add(24+j,6.06,door+tr.z-1.52,d*HPI,false)
       }
       add(30+j,3.34,door+1.64+j%2,d*HPI+.12*j,false);
       const u=soft((q-2.33-j%3*.24)/2.91),leave=soft((q-.82)/2.68);
       // Funnel incoming passengers along one edge of the doorway. The pair
       // getting off beside the stairs heads down the platform, past the camera.
       const queue=j%2?1.14*max(0,1-u*2.62):0,way=j===1?1:-1;
       if(u<1||abs(tr.z)<70)add(j,mix(3.71,6.89,u),door-.44-queue+tr.z*u,d*HPI-u*1.23,u>0&&u<1);
       if(leave>0||abs(tr.z)<70)add(15+j,mix(6.36,1.36,leave),door+.35+tr.z*(1-leave)+way*max(0,q-3.51)*1.93,-d*HPI*(1+way*leave),q>.82);
       if(j%2&&q>1.09){
         const v=soft((q-1.09)/3.19),z=door+.31+soft((q-2.52)/1.76)*.77+way*max(0,q-4.28)*2.07;
         if(z>-31)add(96+j,mix(7.37,.52,v),z,-d*HPI*(1+way*v),true)
       }
     }
   }
 }
 // The companion is projected by the main walking camera.
 function locate(){
   const n=s.friend;s.target=null;
   if(!n||s.ride||s.auto||s.ball||abs(n.x)>4.16||s.y>2.4||n.head.z>=1||n.head.z<=-1)return false;
   const dx=n.x-s.x,dz=n.z-s.z,l=dx*dx+dz*dz;
   if(l<.49||l>100||abs(n.head.x)>.974||n.head.y<-.79||n.feet.y>.82)return false;
   for(let x of [-2.36,2.36])for(let z=-20;z<=20;z+=8){
     const u=clamp(((x-s.x)*dx+(z-s.z)*dz)/l);
     if((s.x+dx*u-x)**2+(s.z+dz*u-z)**2<.175)return false
   }
   const x=round((n.head.x+1)*W*.5),y=round((1-n.head.y)*H*.5),bottom=(1-n.feet.y)*H*.5;
   if(y>H-(H<=480&&W>=580?99:W<=575||H<=520?138:180))return false;
   const hit=s.target=n.hit;hit.x=x;hit.y=y;hit.bottom=bottom;hit.r=max(24,(bottom-y)*.215);
   const action=!OrbTeam.free()?'背包已满':!OrbTeam.count?'球已用完':(padActive?'X ':touchUI?'点按':'V ')+'投球　余'+OrbTeam.count;
   put('metroCatch','程序员　'+action);
   if(tag.cx!==x||tag.cy!==y){
     tag.cx=hit.x;tag.cy=hit.y;
     tag.style.transform='translate('+clamp(x,91,W-91)+'px,'+max(103,y-6)+'px) translate(-50%,-100%)'
   }
   return true
 }
 function status(){
   const m=s,ride=m.ride,tr=ride||m.trains.find(v=>v.dir===m.focus),d=tr.dir,q=tr.q;
   const zone=zoneAt(m),platform=zone==='platform',reached=boardReady(m,d);
   const ni=ride&&q>dwell&&q<mid?m.i+d:m.i;
   const onboard=ride&&q>dwell;
   const atGap=abs(m.z-doorAt(m.z))<.79&&!(m.z< -23&&abs(m.x)<1.88);
   const crossing=doorway(tr,ride?m.local:m.z)&&!!(ride||atGap);
   const stamp=[zone,m.guide,abs(m.x)<=1.35,vending(m),!!m.ticket,reached,atGap,crossing,m.i,m.j,m.focus,!!ride,ni,onboard,m.wish,m.auto?.on,!!m.skip,!!m.leave,round(q*6),m.note,m.message].join('/');
   if(stamp===m.mark)return;m.mark=stamp;
   $('metroName').textContent=(onboard?'下一站　':'')+m.names[ni];
   if(m.trace!==ni){
     m.trace=ni;
     const start=clamp(ni-2,0,m.names.length-5);
     $('metroTrace').innerHTML=m.names.slice(start,start+5).map((name,j)=>'<span class="'+(start+j===ni?'here':'')+'">'+name+'</span>').join('')
   }
   const gate=$('metroGate'),e=MetroMap.stops[m.i].exits[m.j];
   gate.hidden=!!ride;gate.disabled=!!m.auto;
   put('metroGate',e.code+'口'+(e.label?' · '+e.label:'')+'　⇄');
   $('metroWays').hidden=!platform;$('metroExit').hidden=!!ride;
   floorUI(m,zone,platform);
   for(let r of m.trains){
      const b=$(r.dir>0?'metroSouth':'metroNorth'),yes=!!m.names[m.i+r.dir];
      b.disabled=!yes;b.classList.toggle('picked',r.dir===m.focus);
      b.textContent=(r.dir<0?'← ':'')+dirName(r.dir)+(r.dir>0?' →':'')+'　'+(!yes?'区间终点':boardTime(r)?'已开门':r.q<.8?'到站':r.q<dwell?'关门中':ceil(span-r.q)+' 秒')
   }
   if(!platform&&!ride)return;
   $('metroGo').textContent=m.auto?(m.auto.on?'上车中':'下车中'):(padActive?'A　':touchUI?'':'E　')+(ride?boardTime(tr)?'下车':m.skip?'取消下车':'到站下车':!reached?'看向车门':boardTime(tr)?'上车':m.wish?'取消候车':'候车');
   $('metroGo').disabled=!!m.auto;
   const help=crossing?'车门已开 · 走进车厢或按上车':atGap?'对准车门 · 请等候开门':padActive?'左摇杆移动　右摇杆环顾　LB / RB 选方向　X 投球':touchUI?'左侧移动　·　拖动环顾':'WASD 移动　·　拖动环顾　·　1 / 2 选方向';
   $('metroHint').textContent=m.message||(ride?(m.leave?'终点到了，请下车':m.skip?'到站自动下车':crossing?'车门已开 · 走回站台或按下车':'开往 '+dirName(d)+(padActive?'　·　右摇杆环顾车厢':'　·　拖动环顾车厢')):m.wish?'开往 '+dirName(d)+' · 开门后自动上车':m.guide?abs(m.x)>1.35?'走到站台中央 · 再看向出口':'沿中央楼梯上楼出站':m.note||help)
 }
 function paint(){
   if(!s)return;
   status();
   const seat=SeatGuess.hint(s);
   if(seat&&!s.message)$('metroHint').textContent=seat;
   panel.hidden=!!gate||!!mutedUI;
   const visible=!panel.hidden&&locate();if(tag.hidden===visible)tag.hidden=!visible;
   const name=$('metroName').textContent+' · '+$('metroLevel').textContent;
   put('streetPlace',name);put('zone',name);
   put('promptBar','');
   const action=$('metroGo').textContent.replace(/^[EAF]　/,'');
   if(touchUI){put('mobBoard',action);put('mobTalk',action)}
 }
 for(const type of ['keydown','keyup'])window.addEventListener(type,e=>{
   if(!s||type==='keydown'&&(e.ctrlKey||e.metaKey||e.altKey))return;
   const k=e.code;
   if(gate||Online.writingChat||['Escape','KeyH','KeyX','KeyL','KeyO'].includes(k))return;
   if(type==='keydown'&&(cursorPanel||hudPause)&&walkingKeys.includes(k))return;
   e.preventDefault();e.stopImmediatePropagation();
   if(type==='keyup'){keys.delete(k);return}
   if(e.repeat)return;
   keys.add(k);
   if(k==='KeyV')toss();
   if(k==='KeyE'||k==='Enter'||k==='KeyF')act();
   if(k==='Tab')nextGate();
   if(k==='Digit1')choose(-1);if(k==='Digit2')choose(1);
   if(k==='KeyQ'){
      if(!s.ride)exit();else if(boardTime(s.ride))act();else{s.skip=true;s.note='到站自动下车'}
   }
 },true);
 addEventListener('blur',()=>{if(s)keys.clear()});
 function control(t,r,tap){
   if(!s||s.auto)return;
   if(r.x||r.y){
     const {look,invert}=Controller.settings;
     s.aim=false;s.a+=t*r.x*2.8*look;s.p=clamp(s.p-t*r.y*1.85*look*(invert?-1:1),-1.18,1.2)
   }
   if(tap(4)||tap(14))choose(-1);
   if(tap(5)||tap(15))choose(1);
   if(tap(2)||tap(7))toss();
   if(tap(12))nextGate();
   if(tap(0)||tap(3))act();
   else if(tap(1)||tap(9)){
     if(!s.ride)exit();else if(boardTime(s.ride))act();else{s.skip=true;s.note='到站自动下车'}
   }
 }
 return {active:()=>!!s,index,near,enter,walk,exit,startAt,reset,act,step,paint,control,locateFloor,surfaceStep,
   prepare,interior,renderInside,frameAt,peerPosition,panView,fitBoom,cameraSpace,interactPointer,floor:floorWorld,
   area:()=>s,releasePad(){if(s)keys.clear()}}
})();
