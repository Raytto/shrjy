// One quiet fisherman per broad bank. Seat offsets are relative to the
// atlas landing and its view of the water. Leave both narrow piers clear.
const RiverUncle=(()=>{
 const offsets=[
   [],[[-2.45,2.85],[-3.52,2.85],[-5.1,4.85]],
   [[2.45,6.47],[2.88,6.87],[-3.52,.47]],
   [[2.88,5.47],[3.52,6.07],[-3.52,-.93]],
   [[-3.52,-1.05],[-4.22,-1.05],[-6,-2.73]],
   [[2.88,7.85],[3.52,7.85],[-2.88,-3.89]],
   [[2.88,3.85],[3.52,3.85],[-3.52,3.85]]
 ];
 const notes={
   1:[['园区的鱼，到点了比你先下班。','The fish clock out before you do.'],
      ['你们等电梯，我等它点头。','You wait for the lift. I wait for a nod.']],
   2:[['绕锦城湖一圈，你又碰到我了哇。','One lap of Jincheng Lake and here I am again.'],
      ['锦城湖的风，把鱼漂吹去耍了。','That lake breeze took my float sightseeing.']],
   3:[['世纪城开会哇？鱼都在底下听。','Meeting at Century City? The fish are listening.'],
      ['会展中心人挤人，我这儿还有空位子。','Packed expo hall? Plenty of seats over here.']],
   4:[['江滩那边扣个球，我这漂都抖。','One spike on the beach and my float jumps.'],
      ['排球过网了，我这网还没开张。','They cleared the volleyball net. Mine is empty.']],
   5:[['远大这个弯弯，水一转，鱼就来。','Watch the bend. Fish come with the eddy.'],
      ['往回水沱沱下竿，鱼在那儿歇脚。','Cast in that eddy. The fish rest there.']],
   6:[['灯塔一亮，我就晓得该收竿了。','When the beacon comes on, I pack up.'],
      ['码头风大，帽子比鱼先下水。','Windy pier. My hat went swimming first.']],
   ask:[['咋个没鱼？它们在底下商量。','No bites? They are discussing it down there.'],
        ['今天钓了好多？两壶茶，一下午。','My haul? Two pots of tea and an afternoon.'],
        ['钓得到算加菜，钓不到算散心。','A catch means dinner. A miss means a day off.'],
        ['我才坐下。啥子，都这个点了？','I just sat down. What time is it already?'],
        ['上回那条有好大？你站远点，我比划。','How big was it? Step back so I can show you.'],
        ['漂没动，莫慌。等它先沉不住气。','Be patient. Let the fish get restless first.']],
   sun:[['太阳晒得我跟鱼都翻面了。','The fish and I are both tanning on the other side.'],
        ['鱼躲树荫底下，我咋没想到喃？','The fish found shade. Why did I not think of that?']],
   rain:[['雨点点打在漂上，白高兴一场。','A raindrop on my float. False alarm!'],
         ['下雨好钓鱼。主要是没人催我回去。','Fishing in rain? Nobody comes to fetch me.']],
   snow:[['手都冻麻了，鱼竿倒是拿得稳。','Frozen fingers make for a steady rod.']],
   night:[['莫拿灯照它，鱼也有瞌睡。','Easy with the light. Fish sleep too.'],
          ['看那个红点点，动了就喊我哈。','Watch that red dot. Wake me if it moves.']],
   skip:[['你石头都过河了，我鱼漂还没动。','Your stone crossed the river. My float is still here.'],
         ['你刚刚漂几下，我的鱼就换了几个窝。','My fish moved house on every bounce.']],
   sink:[['你这一声扑通，鱼都以为开饭了。','The fish heard that plop and thought it was dinner.']],
   catch:[['你才来就钓到啦？来，换个座。','A catch already? Trade seats with me.'],
          ['你用的啥子饵？小声点，莫让鱼听到。','What bait did you use? Whisper it. Fish have ears.']],
   table:[['钓张麻将桌？我去喊人，莫收竿！','A mahjong table? Save me a seat!']],
   lost:[['跑了那条，肯定是今天最大的。','The one that got away was the biggest for sure.'],
         ['算了嘛，它也赶到回切吃饭。','Let it go. It’s hurrying home for supper too.']]
 };
 let seat=null,lastCheck=-1,lastX=0,lastZ=0,pending=null;
 const used=new Map();
 function dismiss(){
   if(seat){
     if(typeof StreetImpacts!=='undefined')StreetImpacts.unmount(seat.gathering);
     if(voice?.n===seat){voice=null;voices.hidden=true}
     seat.dead=true;heard.delete(seat);seat=null
   }
   pending=null
 }
 function reset(){dismiss();lastCheck=-1;used.clear()}
 // The broad bank survey finds water up to 30 m away. A cast needs a
 // clear span of open water ahead, including the space around the float.
 function cast(x,y,z,s,c){
   const wet=(u,v)=>{
     if(!overWater(u,v))return null;
     const h=currentAt(u,v).h;
     return bridgeTop(u,v)>h+.08||groundAt(u,v)>h+.06?null:h
   };
   const h=wet(x+s*5.68,z+c*5.68);
   if(h===null||y-h>3||h-y>.12)return null;
   for(let d=.83;d<5.76;d+=.67){
     const X=x+s*d,Z=z+c*d;
     if(ranStep(X,Z)===2||CDRoads.onRoad(X,Z)||obAt(X,y+.58+d*.35,Z,.14,.56,.08))return null
   }
   for(const reach of [7.88,7.12,6.49]){
     const fx=x+s*reach,fz=z+c*reach;
     const clear=(X,Z)=>{
       const v=wet(X,Z);
       return v!==null&&abs(v-h)<.29&&!obAt(X,v+.085,Z,.14,.58,.06)
     };
     if(!clear(fx,fz)||!clear(fx+.67*c,fz-.67*s)||!clear(fx-.67*c,fz+.67*s)||
        !clear(fx+.67*s,fz+.67*c))continue;
     let open=true;
     for(let d=5.68;d<reach;d+=.47)if(!clear(x+s*d,z+c*d)){open=false;break}
     if(open)return {fx,fz}
   }
   return null
 }
 // Project the table toward the bank, keeping a dry strip in front of
 // the pail for walkers. The left stool faces down the casting lane.
 // Use permanent geometry first, then defer this cell if it is occupied.
 function table(at){
   for(const delta of [0,PI/8,-PI/8,PI/4,-PI/4]){
     const a=at.a+delta,s=sin(a),c=cos(a);
     let edge=0;
     for(let d=.5;d<=30.5;d++){
       const u=at.x+s*d,v=at.z+c*d;
       if(overWater(u,v)){edge=d-.5;break}
       if(ranStep(u,v)===2||CDRoads.onRoad(u,v))break
     }
     if(!edge)continue;
     for(const margin of [3.38,4.04,4.64]){
       const shift=max(0,edge-margin),x=at.x+s*shift,z=at.z+c*shift,r=2.43;
       const y=baseAt(x,z,r,true);
       if(y==null)continue;
       const p={...at,x,y,z,r,a,s,c,kind:'river'};
       if(!seatsInSun(p))continue;
       const chair=local(p,-1,-.7),line=cast(chair.x,y,chair.z,s,c);
       if(!line)continue;
       // Reserve marked player casts, stone-skipping starts and the
       // individual anglers who sit beside the atlas landing points.
       if(AtlasPlaces.fishingBanks.some(([,,X,Z])=>(X-x)**2+(Z-z)**2<10**2))continue;
       p.fishingLine=line;return p
     }
   }
   return null
 }
 function occupied(o){
   const close=(p,r)=>spotDistance(p,o)<r*r;
   return occupiedPatch(o.x,o.z,o.r)||close(vehicle||player,o.r+1.4)||
     groups.some(g=>close(g,max(10.4,o.r+g.r+1)))||seat&&close(seat,4.6)||
     crowd.some(n=>!n.dead&&!n.seated&&close(n,o.r+.53))||
     PebbleSpots.around().some(p=>close(p,o.r+1.2))
 }
 function place(index,site){
   const [,,x,z,k]=site,X=sin(k*PI/4),Z=-cos(k*PI/4);
   for(const [side,front] of offsets[index]){
     const u=x+X*front+Z*side,v=z+Z*front-X*side;
     const y=floorAt(u,.34,v,.25);
     if(!Number.isFinite(y)||abs(y)>.24||overWater(u,v)||CDRoads.onRoad(u,v)||
        obAt(u,y+.045,v,1.08,2.23,.068))continue;
     const spot={x:u,z:v},at=(o,r)=>spotDistance(o,spot)<r*r;
     if(groups.some(o=>!o.gone&&at(o,o.r+1.36))||drinks.some(o=>at(o,1.22))||
        crowd.some(n=>!n.dead&&!n.seated&&at(n,1.12))||
        cars.some(c=>!c.dead&&abs(c.y-y)<1.7&&at(c,3.12))||
        PebbleSpots.around().some(p=>at(p,1.42)))continue;
     const line=cast(u,y,v,X,Z);
     if(!line)continue;
     const id=107000+index*13;
     const n={x:u,z:v,y,type:'citizen',name:'钓鱼大爷',folk:'uncle',id,styleId:id,variant:id%6,jobStyle:0,
       a:atan2(X,Z),palette:tints[id%tints.length],step:0,speed:0,phase:unit(id)*TAU,tilt:0,wave:0,
       down:0,look:0,pose:'angler',index:0,courtSit:true,gathering:{kind:'angler',people:[]},
       ...line,site:index,side:Math.sign(side),next:sim+.32,hello:-2,asked:0,watch:0,visits:0};
     n.gathering.people.push(n);
     n.stop={x:u,z:v,y:y+.84,kind:'bankUncle',reach:3.65,o:n,verb:'摆龙门阵',title:'钓鱼大爷'};
     Object.assign(n.gathering,{key:index,x:u,y,z:v,a:n.a,s:X,c:Z,stop:n.stop});
     if(typeof StreetImpacts!=='undefined')StreetImpacts.mount(n.gathering,3,furniture,dismiss);
     return n
   }
   return null
 }
 function active(p){
   if(seat&&spotDistance(seat,p)>53**2)dismiss();
   if(seat||sim<lastCheck&&abs(lastX-p.x)+abs(lastZ-p.z)<22)return;
   lastCheck=sim+.46;lastX=p.x;lastZ=p.z;
   for(let i=1;i<offsets.length;i++){
     const site=AtlasPlaces.fishingBanks[i];
     if(!site||(p.x-site[2])**2+(p.z-site[3])**2>40**2)continue;
     if(typeof StreetImpacts!=='undefined'&&StreetImpacts.waits(3,i))continue;
     seat=place(i,site);return
   }
 }
 function line(n,key,ask=false){
   const rows=notes[key],idx=used.get(key)||0;
   const [cn,en]=rows[idx%rows.length];
   const text=english()?en:NeighTalk.toPlayer(cn,n);
   if(!speak(n,[text,en],'fisher',ask?2:1))return false;
   used.set(key,idx+1);n.next=sim+24+unit(n.id+idx)*11;
   n.hello=sim;n.watch=voice.end;n.visits++;
   return true
 }
 function topical(){
   const h=inGameTime(),storm=uniforms.shower.value;
   if(storm.z>.5&&storm.x>.032)return 'snow';
   if(storm.x>.032||BasinRain.mode()===2)return 'rain';
   if(h<6||h>20)return 'night';
   return isBright()?'sun':'ask'
 }
 function respond(game){
   if(!seat||spotDistance(player,seat)>11**2)return;
   const stone=game.stone;
   const key=stone?stone.phase==='done'?(stone.ball.count>=3?'skip':'sink'):null:
      game.phase==='landed'?game.id?'catch':'table':game.phase==='lost'?'lost':null;
   if(key)pending={key,at:sim+.79,until:sim+8}
 }
 function update(p){
   active(p);const n=seat;
   if(!n||n.captured||vehicle||abs(n.y-p.y)>1.8||spotDistance(n,p)>11**2||player.stool)return;
   if(pending&&sim>pending.until)pending=null;
   if(!pending&&sim<n.next||StreetTalk.primary()||voice&&sim<voice.end||monsterTopic(p)||!visibleFrom(p,n))return;
   if(pending){
     if(sim>pending.at&&sim-n.hello>3.6&&line(n,pending.key))pending=null;
     return
   }
   if(sim<nextLine||!projected(n.x,n.y+1.43,n.z).in&&spotDistance(n,p)>5.4**2)return;
   const key=n.visits===0?n.site:n.visits%2?topical():'ask';
   line(n,key)
 }
 function near(extra){
   const n=seat;
   if(!n||n.captured||extra||gate||paused||vehicle||!alive()||race||aiming||player.stool||player.fly||player.swim||player.down||
      abs(n.y-player.y)>1.12||aidNow()||spotDistance(player,n)>n.stop.reach**2)return null;
   const dx=n.x-player.x,dz=n.z-player.z;
   if(dx*sin(player.a)-dz*cos(player.a)<.72*hypot(dx,dz)||!visibleFrom(player,n))return null;
   const card=n.stop;card.verb=english()?'Chat':'摆龙门阵';card.title=english()?'Old angler':'钓鱼大爷';
   return card
 }
 function use(p){
   if(p!==seat?.stop||!near()||sim-seat.hello<1.45)return;
   if(voice&&sim<voice.end&&voice.priority>=3)return;
   const n=seat;
   const key=pending?.key??(n.asked%3===1?topical():n.asked%3===2?n.site:'ask');
   if(line(n,key,true)){n.asked++;pending=null}
 }
 // The rod bends in the same frame as the hands. A dipping float leads
 // each little tug. Only the seat and pail need collision bodies.
 const basis=M(),piece=M(),copper=0xe9a74b,teal=0x267478,handle=0x263e46;
 function pose(n,f,head){
   const cycle=(sim+n.phase)%9.3;
   const dip=smooth((cycle-4.26)*3)*smooth((5.01-cycle)*4);
   const lift=smooth((cycle-4.73)*3.48)*smooth((7.55-cycle)*.75);
   const chat=clamp(min(sim-n.hello,n.watch-sim)*3.7),sway=sin(sim*2+n.id);
   const side=clamp(ang(n.a,atan2(player.x-n.x,player.z-n.z)),-1.22,1.22);
   head.multiply(trs(piece,0,0,0,1,1,1,side*chat,mix(.27-.31*lift,.025,chat)+sway*.031,chat*.055));
   const style=People.of(n),lod=People.detail(n);
   const hand=V(.18,.164+lift*.225,.461-.118*lift),guide=V(.056,.124+.126*lift,.384-.102*lift);
   People.art.arm(style,f,1,V(.354,.358,0),V(.397,.088+.16*lift,.158),hand,lod);
   People.art.arm(style,f,-1,V(-.354,.358,0),V(-.368,.076+.07*lift,.205),guide,lod);
   const angle=.428+lift*.394+sway*.014,forward=cos(angle),up=sin(angle);
   const at=d=>V(hand.x-.029*d,hand.y+d*up-(.42+.14*dip)*(d/6.14)**2,hand.z+d*forward).applyMatrix4(f);
   const beam=AnglingArt.beam;
   beam(at(-.33),at(.18),.051,handle);
   beam(at(.12),at(.17),.055,copper);
   beam(at(.16),at(1.31),.037,0xa73422);
   beam(at(1.28),at(1.36),.041,copper);
   beam(at(1.34),at(3.18),.034,handle);
   beam(at(3.13),at(3.23),.039,copper);
   beam(at(3.2),at(4.83),.03,0x903b26);
   const tip=at(6.14);
   beam(at(4.83),tip,.023,handle);
   beam(at(6.05),tip,.026,copper);
   if(lod<=1)model(f,.112,guide.y+.012,guide.z,.122,.139,.092,0xe9c887,0,0,0,HPI,wheel);
   const h=currentAt(n.fx,n.fz).h,y=h+.026-.062*dip+.012*sin(sim*3.84+n.phase);
   beam(tip,V(n.fx,y+.225,n.fz),.017,0xfff2cf,7);
   frag.add(trs(piece,n.fx,y,n.fz,.141,.172,.141),0xff6144,7);
   dyn.add(trs(piece,n.fx,y+.142,n.fz,.038,.173,.038),0xffc75d,7);
   if(lod<=1&&cycle>4.3&&cycle<5.32){
     const u=cycle-4.3;AnglingArt.ring(n.fx,h+.018,n.fz,.133+.452*u,u<.5?0xafdadf:0x719b9d,15)
   }
   return 2
 }
 function smooth(t){t=clamp(t);return t*t*(3-2*t)}
 function draw(){
   const n=seat;if(!n||spotDistance(n,camera.position)>36**2||!projected(n.x,n.y+.86,n.z).in&&spotDistance(n,camera.position)>9**2)return;
   furniture(n.gathering);if(!n.captured)personMesh(n)
 }
 function furniture(o,distance,emit=model){
   const n=o.people[0];
   const f=trs(basis,n.x,n.y,n.z,1,1,1,n.a);
   emit(f,0,.433,0,.641,.106,.513,teal);
   emit(f,0,.464,-.244,.562,.496,.049,handle);
   emit(f,0,.689,-.247,.582,.095,.061,teal);
   for(const q of [-1,1]){
     emit(f,0,.222,q*.169,.664,.049,.047,0x587571,0,0,0,q*.652);
     emit(f,q*.233,.044,0,.106,.067,.428,handle)
   }
   const u=.71*n.side;
   emit(f,u,.183,.218,.404,.337,.404,0xb8442a,0,0,0,0,wheel);
   emit(f,u,.358,.218,.426,.049,.426,0xffd994,0,0,0,0,wheel);
   emit(f,u,.381,.218,.348,.018,.348,0x23646f,0,0,0,0,wheel);
   emit(f,u,.433,.218,.037,.039,.412,handle);
   emit(f,u,.221,-.162,.153,.437,.153,0xd6e0d5,0,0,0,0,wheel);
   emit(f,u,.446,-.162,.147,.087,.147,teal,0,0,0,0,wheel);
 }
 function shadow(blob){
   const n=seat;
   if(!n||spotDistance(n,camera.position)>36**2)return;
   blob(n.x,n.y,n.z,1.06,1.12,-n.a);
   blob(n.x+.71*n.side*cos(n.a),n.y,n.z-.71*n.side*sin(n.a),.55,.88,-n.a)
 }
 function replace(n,held){if(seat===n){seat=held;seat.stop.o=held}}
 return {reset,update,respond,pose,table,occupied,near,use,draw,shadow,replace,person:()=>seat,talking:()=>!!seat&&voice?.n===seat&&sim<voice.end}
})();
