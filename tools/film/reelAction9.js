
// Deterministic private portrait camera tracks. Never part of the game release.
const ShiftFilm=(()=>{
 const smooth=(u,a=0,b=1)=>{let d=clamp((u-a)/(b-a));return d*d*(3-2*d)};
 const spline=(a,b,u)=>a.map((x,j)=>mix(x,b[j],u));
 const tick=(dt=1/60)=>{simulate(dt);viewCamera(dt)};
 const still=(l,dt=1/30)=>{
    const old=director;director={t:0,cinema:true,label:'',cam:V(...l.slice(0,3)),tar:V(...l.slice(3,6)),fov:l[6]};
    camera.fov=l[6];
    try{display(dt)}finally{director=old}
 };
 let take,which,k,last,kind,day=13,npc,dialog,opened,hand=false,subject,acts,finale,target;
 const lens=(a,b,k0,k1)=>spline(a,b,.66*smooth(k,k0,k1)+.34*clamp((k-k0)/(k1-k0)));
 function mark(type,...rest){acts.push([k,type,...rest])}
 function selectSlot(id,fallback){
    const p=guard.packCells?.indexOf(id)??-1;
    if(p>=0&&typeof Pack!=='undefined')Pack.pick(p);
    else beltPick(fallback)
 }
 function init(t){
   qa.start(false,1);cancelInput();freeCursor=false;armed=true;mouseMode=true;gate='';paused=false;touchUI=false;modeCam=0;director=viewer=null;mutedUI=true;
   adjustBudget(6,'portrait');setHour(t,true);BasinRain.choose(1);guard.roll=833;
   syncUI();qa.run(.14,false);viewCamera(.1);display(.03)
 }
 function base(x,y,z,a,p,swim=false){
    Object.assign(player,{x,y,z,a,p,swim,fly:false,speed:0,step:0,vy:0,vx:0,vz:0,ground:!swim,depth:null});driveCam=a;
    viewCamera(.035);shadowDirty=reflectDirty=true;
 }
 function facing(x,y,z){
   const dx=x-player.x,dz=z-player.z;
   player.a=atan2(dx,-dz);player.p=atan2(y-(player.y+1.67),hypot(dx,dz));viewCamera(.02)
 }
 const spot=key=>parkStops.find(n=>n.kind===key&&(key!=='coffee'||n.title.includes('续命')));
 function visit(key){
   const t=spot(key);
   if(!t)throw Error('missing '+key);
   base(t.px,floorAt(t.px,.25,t.pz),t.pz,atan2(t.x-t.px,t.pz-t.z),0);
   facing(t.x,t.y,t.z);qa.run(.19,false);closestActors();mark('visit',t.title,nearestStop()?.title);
   return t
 }
 function use(){
   mark('key',stationLabel());qa.tap('KeyE');mark('gate',gate,notice)
 }
 function start(i){
    if(typeof followBack!=='undefined')followBack=false;
    if(Subway.active())Subway.exit();window.subcam=null;which=i;k=-1;last=-1;take=ReelTable[i];kind=take[0];hand=false;opened=false;npc=null;dialog=[];subject=null;target=null;acts=[];finale=0;
    fireKey=handFire=false;capturing=true;denied=true;pressed.clear();director=viewer=null;
    if(gate==='club')qa.tap('Escape');
    const [m,n,d]=take;
    if(m==='rider'){
      boss9shots.start(5);boss9shots.frame(389);qa.run(8,false);
      if(gate||guard.phase!=='ready'||!guard.emberPact)throw Error('dragon reward incomplete');qa.run(.42,false);
      setHour(17.02,true);BasinRain.choose(1);base(-74.1,.04,154,0,.1);
      mutedUI=true;syncUI();qa.tap('KeyG');qa.click('[data-go=ride4]');mutedUI=true;syncUI();qa.run(.036,false);
      subject=parkedRigs.find(v=>v.wyrm);if(!subject)throw Error('no wyrm reward');
      mark('won',subject.invOrigin,subject.x,subject.z,subject.initial)
    }
    else if(m==='subway'){
       init(11);warpDistrict(districts.find(o=>o.metro===2).id);qa.run(.26,false);mutedUI=true;syncUI();qa.tap('KeyE');
       if(!Subway.active())throw Error('not in metro');mark('transport','世纪城')
    }
    else if(m==='boss')boss9shots.start(n);
    else if(m==='stage')stageSet.start(n);
    else if(m==='air')air9shots.start(n,{hud:false});
    else if(m==='drive')drive9shots.start(n);
    else if(m==='fly')rdxFlyVertical.start(n,{hud:false,tier:6});
    else if(m==='tease'){boss9shots.start(5);boss9shots.frame(0)}
    else if(m==='reward'){boss9shots.start(0);boss9shots.frame(299);
       subject=cargo.find(p=>p.k==='crown');if(!subject)throw Error('missing gold drop');
       mutedUI=true;syncUI();mark('drop',guard.phase,guard.killBoss,subject.path)}
    else{
      init(({map:9.21,entry:10.7,arcade:15.21,pool:13.56,snack:14.12,ping:14.2,chatter:12.29,depart:17.17,under:12.56,land:17.17,small:11.39,big:11.39,build:8.77,challenge:14.18})[m]||12);
      if(m==='entry'){
        base(-161.41,.04,191.48,HPI,.182);if(!modeCam)qa.tap('KeyX');pressed.add('KeyW');
      }
      if(m==='depart'){base(-175.86,0,193.9,-2.531,-.156);qa.run(.24,false);closestActors();mark('car',nearCar?.style)}
      if(m==='chatter'){mutedUI=false;syncUI();player.a=1.085;player.p=.051;qa.run(1.94,false)}
      if(m==='under'){
         base(54,-.8,2022,-.194,-.081,true);qa.run(.32,false);
         target=diveState.fish.filter(f=>!f.dead&&blip(f,player)<12).sort((a,b)=>abs(blip(a,player)-5)-abs(blip(b,player)-5))[0];mark('fish',diveState.fish.length,target?.x,target?.z)
      }
      if(m==='small'||m==='big'){
        selectSlot('path-pulse',0);mutedUI=m==='big';syncUI();player.a=1.587;player.p=.295;qa.run(.39,false);
        if(m==='big'){selectSlot('slot-2',2);qa.run(.22,false)}
        subject=houses.find(b=>b.kind==='campusCourt'&&b.x< -98&&abs(b.z-191)<20);mark('site',subject?.name)
      }
      if(m==='build'){
        warpDistrict(32);qa.run(.22,false);selectSlot('slot-5',5);
        const d=districts[32];facing(d.x,3,d.z);qa.run(.21,false);mark('build',guard.placeHint,player.x,player.z);
      }
      if(m==='challenge'){
        base(-80.9,.01,181.05,-.016,.015);selectSlot('path-pulse',0);mutedUI=false;syncUI();qa.run(.38,false);viewCamera(.016)
      }
    }
    return [i,kind,d,gate,guard?.phase]
 }
 function advance(){
   const i=k,t=i/30;
   switch(kind){
   case 'subway':{
     if(i===178){qa.tap('KeyE');mark('board',$('metroName').innerText)}
     if(i===238)qa.run(6.72,false);
     if(i===292)qa.run(8.03,false);
     if(i<40)window.subcam={x:0,y:4.5-2.85*smooth(i,0,46),z:-30+9*smooth(i,0,39),a:PI-.113*smooth(i,10,51),p:-.199+.26*smooth(i,0,51)};
     else if(i<97)window.subcam={x:4.18,y:1.65,z:4.3,a:.45+.63*smooth(i,56,96),p:0};
     else if(i<238)window.subcam={x:1.11+5.25*smooth(i,175,219),y:1.65,z:-16.11,a:1.56+1.474*smooth(i,197,236),p:.075-.112*smooth(i,126,191)};
     else if(i<292)window.subcam={a:3.03-1.379*smooth(i,239,286),p:-.041};
     else window.subcam={a:-1.52,p:.088};
     if(i===340)mark('arrived',$('metroName').innerText);
     break
   }
   case 'rider':{
     if(i===55){qa.tap('KeyF');if(!vehicle?.wyrm)throw Error('no dragon mounted');if(modeCam)qa.tap('KeyX');pressed.add('Space');mark('mount',subject.a,modeCam)}
     if(i===113)pressed.add('KeyW');if(i===154)pressed.delete('Space');
     if(i>140){player.p=-.19-.589*smooth(i,163,229)+.19*smooth(i,285,333);driveCam=player.a=vehicle.a+.265*smooth(i,157,245)}
     if(i===180){
       // Match cut from earning the mount to a staged convoy using the same live rig.
       const d=vehicle;
       if(!d?.wyrm)throw Error('No flying mount at city entrance');
       Object.assign(d,{x:-557,y:90,z:522,a:-.051,vy:0,roll:0,pitch:-.12});
       Object.assign(player,{x:d.x,y:d.y,z:d.z,a:d.a,p:-.49});
       driveCam=d.a;setHour(17.91,true);BasinRain.choose(1);
       poster.prepareFlight();mark('avenue',d.x,d.y,d.z,monsters.length)
     }
     if(i>=180){
       const d=vehicle,t=smooth(i,185,328);
       const x=mix(-625,-524,smooth(i,250,306)),z=mix(392,332,t),y=mix(27,14,t);
       const dx=x-d.x,dz=z-d.z;
       driveCam=player.a=atan2(dx,-dz);
       player.p=atan2(y-d.y,hypot(dx,dz));
       if(i===204||i===238||i===284||i===336)mark('field',...poster.fallState(),round(d.x),round(d.y),round(d.z),d.burst,monsters.length)
     }
     fireKey=i>=208&&i<=321;

     if(i%60===0||i===337)mark('arc',i,round(subject.x),round(subject.y),round(subject.z),subject.burst,stats.broken);
     break
   }
   case 'entry':{
     // Walk up the real ramp under the D4 arcade. The revolving door faces north.
     if(i===66&&modeCam)qa.tap('KeyX');
     if(i===0||i===66)mark('pov',modeCam);
     const turn=smooth(i,118,150);
     player.a=HPI*(1+turn)-.29*smooth(i,182,194);
     player.p=.177-.19*smooth(i,0,59)+.051*smooth(i,64,92)-.025*smooth(i,116,143)+.077*smooth(i,172,194);
     if(i===121)pressed.delete('KeyW');
     if(i===151)pressed.add('KeyW');
     if(i===190)pressed.delete('KeyW');
     if([0,40,82,117,141,153,166,177,194].includes(i))mark('walk',+player.x.toFixed(2),+player.z.toFixed(2),+player.y.toFixed(2),!!player.doorPass);
     break
   }
   case 'chatter':
     if(i===0){npc=crowd.find(o=>o.id===0);mark('meet',npc?.name)}
     if(npc){
       const dx=npc.x-player.x,dz=npc.z-player.z;
       player.a+=ang(player.a,atan2(dx,-dz))*.091;
       player.p=damp(player.p,.016,2.3,1/30);
     }
     if(now<talkEnd&&talkLine&&dialog.at(-1)?.[1]!==talkLine)dialog.push([i,talkLine,sayWho?.name]);
     break;
   case 'depart':
     if(i===0){player.a=-2.531;player.p=-.156}
     if(i===39){closestActors();qa.tap('KeyF');mark('board',vehicle?.style,vehicle?.x,vehicle?.z);pressed.add('KeyW')}
     if(i===116)mark('merge',vehicle?.x,vehicle?.z,vehicle?.sp);
     if(i===161)mark('drive',vehicle?.x,vehicle?.z,vehicle?.sp);
     break;
   case 'pool':case 'arcade':case 'ping':{
     const sel=kind==='pool'?'billiard':kind;
     const cut=kind==='pool'?48:kind==='arcade'?42:45;
     if(k===cut){
       visit(sel);use();opened=true;
       if(gate!=='club')throw Error('no club '+sel);
     }
     if(k>=cut){
       const j=k-cut;
       if(j===10)qa.tap('Space');
       if(sel==='arcade'){if(j===54)qa.tap('KeyA');if(j===80)qa.tap('KeyD')}
       if(sel==='ping'){
         const cv=$('clubCanvas'),r=cv.getBoundingClientRect();
         cv.dispatchEvent(new PointerEvent('pointermove',{clientX:r.left+r.width*(.52+.18*smooth(j,33,54)),clientY:r.top+r.height*.6,pointerType:'mouse'}))
       }
       Club.step(1/30);if(k===take[2]-1)mark('score',$('clubScore').textContent,$('clubTip').textContent);return
     }
     break
   }
   case 'snack':
     if(k===0){visit('snack');guard.hp=75;guard.ward=5}
     if(k===29||k===90)use();
     if(k===67)visit('coffee');
     break;
   case 'small':
     player.a=1.59-.057*smooth(k,0,140);player.p=.145+.025*smooth(k,0,129);
     if([11,30,49,68,88,108].includes(i)){viewCamera(.016);qa.press();mark('ping',guard.shots,stats.broken)}
     break;
   case 'big':{
     player.a=1.58-.413*smooth(i,18,39)+.831*smooth(i,47,69)-.46*smooth(i,78,95);player.p=.222+.03*sin(t*1.65);
     if([14,42,70].includes(i)){viewCamera(.016);qa.press();mark('nova',guard.shots,stats.broken,stats.toppled)}
     break
   }
   case 'build':
     if(i===50){qa.press();mark('tower',guard.placements,guard.placeHint,playerSites.length,notice)}
     break;
   case 'challenge':{
      if(i===13){qa.tap('KeyJ');mark('j',guard.phase)}
      if(i===100){if(!modeCam)qa.tap('KeyX');if(notice.includes('已切换'))until=now;pressed.add('KeyD');mark('switch',modeCam,guard.phase)}
      if(i===137){pressed.delete('KeyD');pressed.add('KeyW')}
      if(i===172)pressed.delete('KeyW');
      if(i<20)break;
      if(!target||target.dead||target.spawn>.2){
         target=monsters.filter(n=>!n.dead&&n.spawn<.2).sort((a,b)=>blip(a,player)-blip(b,player))[0]
      }
      if(target){
         const delta=enemyCenter(target).sub(camera.position),l=delta.length();
         const dx=ang(player.a,atan2(delta.x,-delta.z)),dy=atan2(delta.y,hypot(delta.x,delta.z))-player.p;
         player.a+=clamp(dx,-.106,.106);player.p+=clamp(dy,-.072,.072);if(i>140)player.p=max(player.p,-.39);viewCamera(.016);
         fireKey=abs(dx)<.095&&abs(dy)<.09&&l<42
      }else fireKey=false;
      break
   }
   case 'reward':{
     if(k<43){tick(1/180);tick(1/180);return}
     if(k===43){mutedUI=false;syncUI()}
     if(!opened&&guard.crowns){
        opened=k;mark('picked',guard.earned.at(-1)?.[1],guard.phase,guard.crowns)
     }
     if(guard.phase==='loot'){
        const q=cargo.find(m=>m.kind==='crown'||m.type==='crown'||m.k==='crown');
        if(q){facing(q.x,q.y,q.z);if(blip(player,q)>1.7)pressed.add('KeyW');else pressed.delete('KeyW')}
     }else{pressed.clear();player.p=damp(player.p,.047,5,1/30)}
     break
   }
   }
   tick();tick()
 }
 function track(){
   const m=kind,i=k;
   if(m==='rider'){
     const c=subject,h=c.body.height||3.75,w=smooth(i,55,108);
     if(i>=180){
       const t=smooth(i,180,265),u=smooth(i,264,338),vertical=innerHeight>innerWidth;
       const yaw=mix(-.13,.83,t)-1.52*u;
       const distance=vertical?43.4+4.2*t-4*u:37.2-8.3*t+3*u;
       const h=vertical?10.5:8.8;
       let X=c.x-sin(yaw)*distance,Z=c.z+cos(yaw)*distance;
       const dx=sin(yaw),dz=-cos(yaw);
       const lead=vertical?18.6:22.5;
       return [X,c.y+h+t*2.6,Z,c.x+dx*lead,c.y-5.7-8.1*t+2.8*u,c.z+dz*lead,vertical?73:56+4*t];
     }

     const yaw=i<55?player.a-.36+.47*smooth(i,0,54):c.a-.64+.79*smooth(i,57,172)-.56*smooth(i,183,224)+.77*smooth(i,226,314);
     const dist=i<55?12.6-2.46*smooth(i,0,54):h*(4.53-1.32*(1-smooth(i,55,95))+.83*smooth(i,166,263));
     const z=h*(i<55?.62:.88),u=smooth(i,169,246);
     return [c.x-sin(yaw)*dist,c.y+h*(i<55?.68:1.51+2.03*u+1.68*(1-smooth(i,55,94))),c.z+cos(yaw)*dist,c.x+sin(c.a+.31)*u*14,c.y+z-16*u,c.z-cos(c.a+.31)*u*14,i<55?53:68]
   }
   if(m==='reward'&&i<43){
     const c=subject,v=innerHeight>innerWidth,d=v?6.07:5.86,t=smooth(i,0,42),a=player.a+(v?-.39+.42*t:.73-.57*t);
     return [c.x-sin(a)*d,c.y+(v?2.52:3.23)-.79*t,c.z+cos(a)*d,c.x,c.y+.37,c.z,v?59:46]
   }
   if(m==='map'){
     if(i<45){
       if(innerHeight>innerWidth)return lens([-478.8,200.4,344.8,-486.68,195.17,332.49,74.6],[-486.5,206.4,344.7,-487.18,194.65,332.7,66],0,44);
       return lens([-480,197,342,-488.65,193.69,334.2,59],[-486.5,206.8,344.3,-491.1,193.36,332.5,56],0,44)
     }
     if(i<105)return lens([-286,435,320,-416,6,74,57],[-214,467,111,-376,3,72,66],45,104);
     return lens([-221,163,322,-131,7,193,67],[-225,41,208,-138,12,191,57],105,215)
   }
   if(m==='pool'&&i<48)return lens([-141.08,1.63,188.28,-143.2,1.36,184.97,70],[-141.49,2.11,187.07,-142.94,.84,184.51,65],0,47);
   if(m==='arcade'&&i<42)return lens([-143.56,1.53,184.35,-146.11,1.24,184.68,84],[-143.94,1.5,184.86,-146.04,1.31,184.98,75],0,41);
   if(m==='snack')return i<67?lens([-142.1,1.62,197.14,-145.85,1.44,196.43,69],[-143.42,1.56,196.17,-145.88,1.32,196.52,70],0,66):
    lens([-141.59,1.71,199.12,-145.86,1.73,199.91,66],[-142.55,1.52,200.66,-145.91,1.62,200.04,67],67,128);
   if(m==='ping'&&i<45)return lens([-129.1,1.7,188.5,-127.81,.97,184.34,71],[-127.61,1.58,187.29,-127.86,.91,184.14,62],0,44);
   if(m==='depart'&&i<39)return lens([-174.36,1.16,194,-178.72,.89,197.92,70],[-176.12,1.46,193.58,-178.55,.98,197.83,64],0,38);
   if(m==='under'){
     let x=target?.x||53,y=target?.y||-2,z=target?.z||2022;
     return [x-2.28+.36*sin(i*.051),min(y-.83,-2.48)+i*.005,z+2.57-i*.006,x,y+.19+.42*smooth(i,84,125),z,66]
   }
   if(m==='land'){
     if(k<94)return lens([-447,52,-2824,-519,15,-2942,58],[-469,22,-2869,-517,17,-2943,63],0,93);
     if(k<135)return lens([-533,209,-2883,-1033,59,-3085,66],[-465,227,-3011,-988,57,-3154,65],94,134);
     return lens([196,447,-1517,-1,14,-1838,64],[260,405,-1606,-45,25,-1887,69],135,182)
   }
   if(m==='small'&&i>=72){
     if(!mutedUI){mutedUI=true;syncUI()}
     // Through the hole opened by the player's real shots, up to the second floor.
     const t=clamp((i-72)/71),v=.32*t+.68*smooth(t),turn=smooth(t,.44,1);
     return [mix(-159.7,-140.96,v),4.08+1.86*smooth(t,0,.53)-.17*turn,191.2-.44*turn,
             -138.9+5*t,5.93-.58*turn,191.26-7.8*turn,60+13*smooth(t,0,.72)]
   }
   if(m==='big'&&k>=87){
     if(i<162)return lens([-194,26,210,-130,13,190,68],[-205,42,235,-123,10,190,64],87,161);
     if(i<210)return lens([-180,6.1,189,-132,8,193,72],[-153,5.3,185,-124,5.1,190,66],162,209);
     return lens([-193,85,243,-115,11,191,58],[-219,116,212,-121,2,191,52],210,254)
   }
   if(m==='build'){
     if(i<50)return lens([-123,82,1177,-27,21,1134,68],[-110,74,1184,-26,40,1132,69],0,49);
     return lens([-163,67,1230,-20,102,1132,76],[-88,164,1297,-20,113,1132,73],50,194)
   }
 }
 function frame(n){
    const m=kind;
    if(n<k||n>=take[2]||n<0)throw Error('outside shot');
    let extra=null;
    if(m==='boss'||m==='stage'||m==='drive'||m==='air'||m==='fly'){
      const q=m==='boss'?boss9shots:m==='stage'?stageSet:m==='drive'?drive9shots:m==='air'?air9shots:rdxFlyVertical;
      q.frame(m==='air'&&take[1]===1?(n<94?n:n<212?n+404:n+794):n);k=n;
      extra=q.report?.()||{};hand=!!extra.hand;
    }else if(m==='tease'){
       if(n<45)boss9shots.frame(n);
       else{if(k<45){DragonShot.arm('global',true);shadowDirty=reflectDirty=true}
         DragonShot.shot(.19+.78*(n-45)/30)
       }
       k=n
    }else{
       while(k<n){k++;advance()}
       hand=m==='big'&&k<87;
       if(gate==='club'){}
       else{
         const lens=track();
         if(lens){still(lens)}
         else{
           const talking=m==='chatter';
           if(talking)mutedUI=true;
           display(1/30);
           if(talking)mutedUI=false;
           if(hand){mutedUI=false;drawHand();mutedUI=true}
         }
       }
    }
    if(gate==='club')document.body.classList.add('onClub');else document.body.classList.remove('onClub');
    last=n;
    return {i:which,k,name:kind,hand,extra,dialog,acts,gate,shots:guard.shots,hp:guard.hp,kills:guard.kills,items:guard.crowns,breaks:stats.broken,toppled:stats.toppled,slot:guard.slot,clock:inGameTime(),trial:guard.trial,gear:guard.gear?.name,car:vehicle?.style,kmh:round((vehicle?.sp||0)*3.6),q:guard.phase}
 }
 return {start,frame}
})();
