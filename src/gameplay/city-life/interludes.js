// Short voluntary actions. The player can walk away without accepting a
// mission. No ownership or save fields depend on an actor from this visit.
function canShuffle(o){
 return !!o&&!o.gone&&(o.kind==='sun'||o.kind==='work')
}
function watching(o){
 return o&&((o.kind==='plant'&&o.showUntil>sim&&!o.reserveSeat)||(o.kind==='d5'&&o.offer?.until>sim+1.5)||
   (o.kind==='sugar'&&Sugar.watch(o))||(o.kind==='cake'&&o.done>sim-1.8&&!busyScene))
}
function lowerHands(){
 if(!alive()||aiming||gate||freeCursor||punchTime>0||handFire||fireKey||shootout||player.fly||
    guard.alarmTime>0||playing(guard)||isPlacing(guard)||guard.reload>0)return false;
 if(ChengduStalls.lowerHands()||typeof ClothesMarket!=='undefined'&&ClothesMarket.lowerHands())return true;
 for(const o of groups){
   if(o.gone||abs(o.y-player.y)>.6||!o.saying&&!o.vendor&&o.kind!=='d5'&&o.kind!=='plant')continue;
   const dx=o.x-player.x,dz=o.z-player.z;
   const dot=dx*sin(player.a)-dz*cos(player.a),sq=dx*dx+dz*dz;
   if(sq<3.98**2&&dot>0&&dot*dot>sq*.65)return true
 }
 return false
}
function shuffle(q,dt,x){
 const p=q.p,o=p.streetScene;
 if(!canShuffle(o))return false;
 // Stick left/right refers to the current orbit, not the original camera.
 // The stool slides within the flat circle checked when the table was set.
 const m=camera.matrixWorld.elements;
 const dir=m[0]*o.c-m[2]*o.s<0?-1:1;
 const prev=o.slide||0,target=clamp(prev+dir*x*.79*dt,-.52,.52),dx=target-prev;
 if(abs(dx)<.0001)return true;
 const px=p.x+o.c*dx,pz=p.z-o.s*dx;
 if(obAt(px,o.y+.04,pz,.416,1.65,.117)||abs(floorAt(px,.29,pz,.23)-o.y)>.127||
    cars.some(c=>!c.dead&&abs(c.y-o.y)<2.3&&(px-c.x)**2+(pz-c.z)**2<2.39**2))return true;
 o.slide=target;p.x=p.o.x=px;p.z=p.o.z=pz;
 p.px+=dx*o.c;p.pz-=dx*o.s;
 player.x=q.x+=dx*o.c;player.z=q.z-=dx*o.s;
 q.scoot=sim+.17;q.scootPhase=(q.scootPhase||0)+abs(dx)*17;
 if(abs(target)>.32&&sim>(o.nudgeAgain||0)){
   o.nudgeAgain=sim+6.7;
   const n=o.people[target<0?0:2];
   if(n)exchange(n,'shuffle',2);
   tone(202,116,.138,.03,'triangle')
 }
 return true
}
function shuffleAlong(n,o){
 if(o.slide==null||!canShuffle(o))return;
 // Stagger the response instead of translating a whole table as one prop.
 if(n.oldU==null){n.oldU=n.u;n.oldV=n.v}
 const amount=o.slide*(n.index===1?.78:.29);
 const f=1-exp(-max(0,min(.1,sim-(n.slideAt??sim-.01)))*(n.index===1?2.8:6.1));
 n.u=mix(n.u,n.oldU+amount,f);
 n.v=mix(n.v,n.oldV+amount*(n.index===0?-.74:n.index===2?.74:0),f);
 n.slideAt=sim
}
function menuChoice(o){
 const f=player.a,dx=player.x-o.x,dz=player.z-o.z;
 // Intersect gaze with the two boards, even when standing off centre.
 const u=dx*o.c-dz*o.s,v=dx*o.s+dz*o.c,a=f+o.a;
 const t=clamp((v-.531)/max(.18,cos(a)),0,2.8);
 return u+sin(a)*t<0?0:1
}
function labelD5(o){
 const which=menuChoice(o),en=english();
 o.stop.title=en?(which?'To the cat finder':'To the pitch team'):(which?'给找大猫的顾客':'给路演的同事');
 o.stop.verb=en?'Hand over menu':'递菜单'
}
function passMenu(o){
 if(sim<(o.offer?.until||0)-1.5)return;
 const which=menuChoice(o),n=o.people[which],mate=o.people[1-which];
 o.offer={at:sim,which,until:sim+8.3};
 const k=which?'order':'pitch',pair=bestLine(k);
 if(speak(n,pair,k,2))answer={mate,pair,k,at:voice.end+.19};
 reaction(n,player,false);
 tone(467,which?742:355,.129,.039,'triangle');
 tone(568,which?924:298,.127,.033,'triangle',.126)
}
function admirePlant(o){
 const [owner,peer]=o.people;
 if(o.reserveSeat&&peer){
   o.reserveSeat=false;o.plantAt=sim;o.showUntil=sim+8.7;
   const pair=bestLine('plantSeat');
   if(speak(owner,pair,'plantSeat',2))answer={mate:peer,pair,k:'plantSeat',at:voice.end+.22};
   tone(369,739,.16,.042,'triangle');tone(493,989,.12,.026,'triangle',.17);
   return
 }
 if(o.showUntil>sim)return;
 o.showUntil=sim+(peer?15.4:5);
 if(!peer){exchange(owner,'plant',2);reaction(owner,player,false);return}
 const pair=bestLine('rumor');
 peer.pose='measure';o.measureAt=sim;o.plantAt=null;
 if(speak(peer,pair,'rumor',2))answer={mate:owner,pair,k:'rumor',at:voice.end+.2};
 tone(818,928,.142,.038,'triangle')
}
// A second, optional punch line. The chair stays local even if its owner
// walks out of streaming range, a storm hits or the player turns away.
function plantAct(o){
 if(o.measureAt==null)return;
 const peer=o.people[1],owner=o.people[0],t=sim-o.measureAt,remain=o.showUntil-sim;
 const placing=o.plantAt!=null,after=placing?sim-o.plantAt:-1;
 const curve=t=>{t=clamp(t);return t*t*(3-2*t)};
 const end=o.gone||remain<=0;
 const approach=end?0:curve((t-2.61)/.93)*(placing?1-curve(after/.65):curve(remain/.81));
 const leaning=placing&&!end?curve((after-.13)/.68)*curve(remain/.77):0;
 o.planted=placing&&!end?curve((after-.44)/.66)*curve((remain-.19)/.76):0;
 o.turn=end?0:curve((t-2.11)/1.32)*curve(remain/.81);
 peer.u=.72-(.72-.016)*approach;
 peer.v=.09+(.697-.09)*approach;
 peer.rest=o.a+mix(-1.3,-.216,approach);
 peer.pose=end||t>2.59?'phone':'measure';
 peer.onChair=approach>.86;
 owner.u=-.72+.126*leaning;
 owner.v=.411*leaning;
 owner.rest=o.a+1.19-.091*leaning;
 o.reserveSeat=!end&&!placing&&t>6.57&&remain>1.24;
 const en=english();
 o.stop.verb=o.reserveSeat?(en?'Save the seat':'给绿萝占座'):(en?'Chat':'搭话');
 o.stop.title=o.reserveSeat?'':titles.plant[en?1:0];
 if(end)o.measureAt=null
}
function streetProps(o,detail,mid,box,disc,emit=model){
 if(o.kind==='plant'&&!o.solo){
   // The second colleague pulls out a ruler *before* the seat is free.
   const yaw=(PI-.216)*(o.turn||0),dx=sin(yaw),dz=cos(yaw);
   box(.016,.453,.697,.528,.103,.484,0x297a79,yaw);
   box(.016+.232*dx,.813,.697+.232*dz,.528,.265,.064,0x326f77,yaw,.13);
   box(.016+.213*dx,.587,.697+.213*dz,.074,.374,.054,bar,yaw);
   box(.016,.224,.683,.089,.393,.089,bar);
   for(const j of [-1,1])box(.016,.055,.683,.64,.06,.06,bar,j*.79);
   if(o.planted>=1&&emit===model)pottedPlant(frame,.016,.638,.697,sin(sim*3.12+o.people[0].id));
   return
 }
 if(o.kind!=='d5')return;
 for(let j=0;j<2;j++){
   const x=(j-.5)*1.482,a=o.offer;
   const menu=a&&a.until>sim&&a.which===j;
   const lift=menu?.18*sin(clamp((sim-a.at)/.56)*PI):0;
   const color=menu?0xb4391a:j?0xf7a722:0x176875;
   for(const k of [-1,1]){
     box(x+.245*k,.481,.583,.043,.981,.043,walnut,0,.084);
     box(x+.245*k,.296,.434,.045,.672,.045,walnut,0,.45)
   }
   box(x,.784+lift,.68,.66,.661,.039,canvas);
   box(x,.779+lift,.706,.587,.582,.019,color);
   if(!mid)continue;
   if(menu){
     // Red menu, rice bowl and chopsticks.
     for(let h=0;h<4;h++)box(x,.654+lift+h*.043,.739,.246+.044*h,.045,.035,canvas);
     box(x,.808+lift,.74,.414,.023,.053,bar);
     for(const k of [-1,1])box(x+.079+.055*k,.938+lift,.742,.018,.231,.018,canvas,0,0,-.46);
     if(detail)for(let i=0;i<3;i++)box(x-.14+i*.056,.861+lift,.736,.048,.052,.023,0xffcf47,0,0,.36)
   }else if(j){
     // Two ears, a nose and whiskers identify the shopping centre.
     for(const k of [-1,1]){
       box(x+k*.139,.921,.725,.158,.158,.021,canvas,0,0,PI*.25);
       box(x+k*.085,.804,.757,.037,.069,.017,bar);
       if(detail)for(let h=-1;h<=1;h++)box(x+.176*k,.729+h*.047,.751,.146,.011,.016,bar,0,0,k*h*.19)
     }
     box(x,.779,.739,.392,.284,.017,canvas);
     box(x,.731,.756,.046,.046,.02,0xbf4d37,0,0,.785)
   }else{
     // Rising bar chart for the presentation.
     box(x,.578,.734,.473,.031,.016,canvas);
     for(let i=0;i<3;i++){
       const h=.146+.11*i;
       box(x+(i-1)*.141,.606+h/2,.731,.095,h,.017,i===2?0xffd26a:canvas)
     }
   }
 }
}
