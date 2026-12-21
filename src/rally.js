// Routes are splines sampled on the actual drivable deck. An upper ramp has a separate height test.
const medals=['完赛','银牌','金牌'];
const rallyRecords=new Map();
const rallyBorrowed=new Map();
const raceColors=['#50e7e3','#ffaf44','#aec1ff','#e0efff','#f59676','#71ecac'];
const racePrize=row=>row.ride===4?9:row.ride;
const courseHints=['全速直线','街巷转弯','双层立交','发卡弯','连续下坡','滨海飞坡'];
let raceResult=null;
function raceDistance(row){
 if(row.mark)return;
 const guide=row.guide,mark=row.mark=[0],steps=row.steps=[];
 let n=0;
 for(let i=1;i<guide.length;i++){
    const a=guide[i-1],b=guide[i];n+=hypot(a[0]-b[0],a[1]-b[1]);mark.push(n)
 }
 row.length=n;
 let idx=0;
 for(const p of row.points){
    let best=Infinity,k=idx;
    for(let i=idx;i<guide.length;i++){
       let d=(guide[i][0]-p[0])**2+(guide[i][1]-p[1])**2;
       if(d<best){best=d;k=i}if(best<1e-3)break
    }
    idx=k;steps.push(k)
 }
}
rallyRoutes.forEach(raceDistance);
function raceSketch(row,i){
 const v=row.guide,X=v.map(a=>a[0]),Z=v.map(a=>a[1]),x=min(...X),z=min(...Z);
 let zx=max(...X)-x,zz=max(...Z)-z,k=min(116/max(zx,1),64/max(zz,1));
 const grid=p=>[+(68+(p[0]-x-zx*.5)*k).toFixed(1),+(41+(p[1]-z-zz*.5)*k).toFixed(1)];
 const a=grid(v[0]),b=grid(v.at(-1)),d=v.filter((_,k)=>k%3===0||k===v.length-1).map(p=>grid(p).join(',')).join(' ');
 return '<svg aria-hidden="true" viewBox="0 0 136 82"><path d="M13 21h111M13 41h111M13 61h111M22 9v64M46 9v64M70 9v64M94 9v64M118 9v64" stroke="#5a819640" stroke-width=".86"/><polyline points="'+d+'" fill="none" stroke="#040f1e" stroke-linejoin="round" stroke-width="7"/><polyline points="'+d+'" fill="none" stroke="'+raceColors[i]+'" stroke-width="3.6" stroke-linejoin="round"/><circle cx="'+a[0]+'" cy="'+a[1]+'" r="4.1" fill="#111c29" stroke="white" stroke-width="2"/><path d="M'+b[0]+' '+b[1]+' l0 -9 7 0 -1 3 1 3 -6 0" fill="#ffbd48" stroke="#ffc456" stroke-width="1.3"/></svg>'
}
function startRace(){
 if(typeof Online!=='undefined'&&Online.active)return ActivityNet.open('race');
 if(race?.cup||GrandPrix.near())return GrandPrix.menu();
 if(!guard){
    runRace(0);return
 }
 if(playing(guard)||guard.phase==='loot'){toast('先完成本轮挑战并收下奖励');return}
 const back=race?'<button data-go="race-retry">回到检查点　R</button><button data-go="race-out">退出竞速</button>':'';
 const cards=rallyRoutes.map((row,i)=>{
    const prev=rallyRecords.get(row.id);
    return '<button data-go="course'+i+'" class="course" style="--track:'+raceColors[i]+'"><span class="courseText"><small>0'+(i+1)+'　'+courseHints[i]+'</small><strong>'+row.name+'</strong><span class="km">'+round(row.length)+' 米  ·  '+row.points.length+' 门</span></span>'+raceSketch(row,i)+'<p>'+row.desc+'</p><div><span>'+rideName(row.ride)+'</span><b>'+(prev?medals[prev.medal]+' '+prev.time.toFixed(2)+'s':'金牌 '+row.gold+'s')+'</b></div></button>'
 }).join('');
 openSheet('race','<div class="window rallyWindow"><div class="eyebrow">天府街头赛　/　TIME TRIAL</div><h2>城市计时赛</h2><p class="trackIntro">'+(touchUI?'点选路线':'按 1 到 6 选路线')+'，起步计时。首通送同款车钥匙，西岭追雪送挖掘机。'+(rallyRecords.size?'重跑可对比最佳分段。':'')+'</p><div class="courses">'+cards+'</div><div class="otherModes">'+back+(!race?'<button data-cup="trial">环球飞环 · 9 人赛</button>':'')+'<button data-go="resume">'+(race?'继续比赛':'返回街区')+'</button></div></div>')
}
function raceGate(goal,ref,tall=true){
 const [x,z]=goal;
 const deck=terrainDeck(x,z,(ref??100)+1.35);
 return tall&&ref!=null&&abs(deck-ref)>1.12?ref:deck
}
function gateAzimuth(r,k){
 const m=r.guide,a=m[max(0,k-2)],b=m[min(m.length-1,k+2)];
 return atan2(b[0]-a[0],a[1]-b[1])
}
function handBackRace(){
 if(vehicle?.rig)returnRig();
 else if(vehicle)board();
}
function raceVehicle(row,here){
 let c=rallyBorrowed.get(row.id);
 if(c&&!c.dead&&cars.includes(c)&&!c.passenger&&c!==guard?.newRide)return c;
 if(c?.dead){const i=cars.indexOf(c);if(i>=0)cars.splice(i,1)}
 c=addCar(here[0],here[1],here[2],Motor.spec[row.ride].color,row.ride,false,false);c.trackCar=true;
 rallyBorrowed.set(row.id,c);
 return c
}
function runRace(index){
 if(race?.cup)GrandPrix.quit(false);
 const row=rallyRoutes[index];if(!row||guard&&playing(guard))return;
 if(gate)closeSheet(true);
 handBackRace();
 if(guard?.free){guard.free=false;$('hud').classList.remove('cruising');put('modeButton','街区')}
 let car=raceVehicle(row,row.start);pin=-1;
 route=row.points;
 race={row,index:0,stage:index,time:0,splits:[],lastSplit:0,ghost:[],compare:0,started:false,k:0,nearest:0,car,miss:0,off:0,slow:0,delay:0,rewinds:0,split:0,sign:0,tip:'',drift:0,
    best:0,air:0,airTime:0,start:row.start.slice(),lastSpeed:0,blink:0,stop:0,slip:0,wasAir:false};
 raceResult=null;slow=false;$('slow').classList.remove('active');bestTime=rallyRecords.get(row.id)?.time||0;
 recoverRace(true);RaceProtection.start(race);
 if(guard){guard.front=-1;guard.tipLeft=0;guard.pickFor=0}
 toast(row.name+'　·　起步开始计时',2.31);
 sfx('chime',.73);syncUI();display(.016)
}
function recoverRace(initial=false){
 if(race?.cup)return GrandPrix.recover();
 const r=race;if(!r)return;
 if(gate)closeSheet(true);
 const row=r.row,j=r.index-1,guide=row.guide;
 let base=j>=0?row.steps[j]:0,goal=j>=0?row.points[j]:row.start,ref=j>=0?goal[3]:terrainDeck(goal[0],goal[1]);
 let c=r.car;
 if(!c||c.dead||!cars.includes(c)){
   c=r.car=raceVehicle(row,row.start)
 }
 if(vehicle&&vehicle!==c)handBackRace();
 const test=(k,s=0)=>{
   const a=gateAzimuth(row,k),x=guide[k][0]+cos(a)*s,z=guide[k][1]+sin(a)*s,y=terrainDeck(x,z,ref+1.95);
   if(!isFinite(y)||abs(ref-y)>1.92||overWater(x,z)&&y<.3&&z<coast)return null;
   for(let n of [-1.42,0,1.42]){
      const px=x+sin(a)*n,pz=z-cos(a)*n;
      if(obAt(px,y+.11,pz,c.def.w*.51,c.def.h,.51))return null
   }
   if(cars.some(v=>v!==c&&!v.dead&&abs(v.y-y)<2.61&&(v.x-x)**2+(v.z-z)**2<((v.def.d+c.def.d)*.5+.21)**2))return null;
   return [x,y,z,k===0?row.start[2]:a,k]
 };
 let slot=null;
 for(const s of [0,1.17,-1.17,2.34,-2.34]){
   for(let q of [0,-1,-2,1,2,-3,3,-4,4,-5,5,-6,6,-7,7,-9,9]){
      let k=clamp(base+q,0,guide.length-1);
      if(k>=row.steps[r.index]-3)continue;
      slot=test(k,s);if(slot)break
   }
   if(slot)break
 }
 // If the player dug up a whole junction, let them land at the nearest intact stretch instead of in mid-air.
 if(!slot){
    for(let q=1;q<86&&base+q<guide.length-1;q++){
       const k=base+q,place=guide[k];
       ref=terrainDeck(...place);
       if(ref<-.21)continue;
       slot=test(k);
       if(slot&&k>row.steps[r.index]){
          r.index=clamp(row.steps.findIndex(v=>v>k),0,route.length-1);r.rewinds+=3;r.time+=9
       }
       if(slot)break
    }
 }
 const [x,y,z,a,k]=slot||[goal[0],ref,goal[1],row.start[2],base];
 Object.assign(c,{x,y:y+.047,z,a,sp:0,vx:0,vy:0,vz:0,steer:0,trip:0,turn:0,slip:0,spin:0,roll:0,pitch:0,dmg:0,locked:0,bot:false,wobble:0,grounded:true,roadAngle:0,sliding:0,drift:0,ptrail:null,brakePitch:0,brake:0,lastTaken:sim,tyrePhase:0});
 c.susp.fill(0);c.hull=c.hullMax;
 Object.assign(player,{x,y:y+.13,z,a,p:-.22,fly:false,swim:false,vy:0,vx:0,vz:0,ground:true});
 restorePerspective(c);
 vehicle=c;driveCam=a;lookFree=0;slow=false;shaking=0;cool=.28;
 if(guard){guard.safe=1.92;guard.reload=0;if(guard.slot!==2)guard.slot=0;tool=0}
 r.k=k;r.nearest=k;r.off=r.miss=r.slow=0;r.split=.89;r.tip='';r.wasAir=false;
 if(!initial){
   if(r.started){r.time+=2;r.rewinds++}
   toast(r.started?'已回到赛道　+2 秒':'准备起步',1.39);sfx('place')
 }
 viewCamera(.15);syncUI()
}
function endRace(say=true){
 if(race?.cup)return GrandPrix.quit(say);
 if(race&&say)toast('已退出计时赛，车辆可继续驾驶');
 RaceProtection.leave(race);
 race=null;raceResult=null;
 if($('battle'))$('battle').classList.remove('racing')
}
function stopSport(){endRace(false)}
function finishRace(){
 let r=race,row=r.row,t=r.time,medal=t<=row.gold?2:t<=row.silver?1:0,prev=rallyRecords.get(row.id);
 const first=!prev,faster=first||prev.time>t;
 if(faster)rallyRecords.set(row.id,{time:t,medal,splits:r.splits,ghost:r.ghost});
 bestTime=rallyRecords.get(row.id).time;
 stats.races++;award(4100+medal*1350,'城市冲线');
 let key=false;
 if(!guard?.rushMode&&guard&&!guard.free&&!guard.paid.includes('race:'+row.id)){
    creditRide(guard,racePrize(row));guard.paid.push('race:'+row.id);key=true
 }
 raceResult={...r,medal,faster,key,showUntil:sim+5.26,coast:.84};
 if(vehicle)vehicle.brake=.68;
 RaceProtection.leave(r,true);
 race=null;
 tone(524,589,.24,.079);tone(658,698,.25,.075,'triangle',.127);tone(780,977,.38,.081,'sine',.278);
 syncUI();toast((key?rideName(racePrize(row))+' 钥匙 +1　'+Pack.shortcut(guard,'car-'+racePrize(row),'放置'):touchUI?'点计时赛再来一场':'U 再来一场'),3.42)
}
function raceHud(){
 if(GrandPrix.hud())return;
 const g=guard,r=race;
 $('battle').classList.toggle('racing',!!r);
 const stuck=rescuePrompt();
 $('lapOps').hidden=!(r||stuck);
 $('lapSelect').hidden=!r;
 if(r||stuck)put('lapBack',stuck?(touchUI?'':'R  ')+stuck:touchUI?'复位':'R 复位');
 if(r)put('lapSelect',touchUI?'选路':'U 选路');
 $('lapOps').classList.toggle('rescue',!!stuck);
 if(!r)return;
 const pt=route[r.index],name=pt[4]||'穿过光门',s=r.row;
 const short=touchUI&&(W<760||H<358);
 const next=r.started&&vehicle?bendAhead(r):'';
 put('roundLabel',short?r.time.toFixed(1)+'s  /  '+s.name:'计时赛　/　'+s.name);put('roundName',next||name);
 put('killcount',(r.index+1)+' / '+s.points.length);
 fillID('waveProgress',r.index/s.points.length);
 put('runTime',r.time.toFixed(2)+'s');put('record',bestTime?'最佳 '+bestTime.toFixed(2):'金牌 '+s.gold+'s');
 put('speedBox',vehicle?speedKmh(vehicleSpeed(vehicle))+' km/h'+(r.slip>.51?'　漂移 '+floor(r.drift)+' m':r.air>.3?'　腾空 '+r.air.toFixed(1)+' s':''):'');
 const miss=r.off>1.15||r.miss>.87||r.slow>4.5;
 put('promptBar',!vehicle?'F 重新上车　R 回上个检查点':miss?'R 回到赛道　计时增加 2 秒':!r.started?touchUI?'按油门起步':'W / ↑ 加速起步　空格 手刹':touchUI?'通过光门，点复位回上一个检查点':'W / ↑ 加速　空格 手刹　R 复位　U 路线');
 if(r.split>0&&r.tip)put('centerTip',r.tip);
 else if(r.started&&r.slow>4.6)put('centerTip',touchUI?'点复位回到赛道':'按 R 回到赛道');
 else if(!r.started&&touchUI&&r.split<=0)put('centerTip','按油门出发');
 if(raceResult)raceResult=null
}
function circuit(t){
 if(race?.cup)return;
 const r=race;
 if(!r){
    if(raceResult&&raceResult.coast>0&&raceResult.car===vehicle){
      const m=raceResult;m.coast-=t;
      if(isDown('KeyS')||abs(inputX())>.48)m.coast=0;
      else vehicle.sp*=exp(-5.15*t)
    }
    return
 }
 const c=vehicle,row=r.row;
 if(r.started)r.time+=t;
 r.split=max(0,r.split-t);
 if(!c||c.rig)return;
 if(!r.started&&abs(c.sp)>.82){r.started=true;sfx('click')}
 if(!r.started)return;
 r.best=max(r.best,vehicleSpeed(c));
 if(r.time<360&&r.ghost.length<=r.time*5){const tick=floor(r.time*5);r.ghost[tick]=[c.x,c.z];}
 r.slip=c.sliding||0;r.drift=max(r.drift,c.drift||0);
 if(!c.grounded&&c.vy>-13){r.air+=t;r.airTime+=t;if(r.air>.264)r.wasAir=true}
 else{
    if(r.wasAir&&r.split<.1){r.tip='飞跃  '+r.air.toFixed(2)+' 秒';r.split=.96}
    r.wasAir=false;r.air=0
 }
 const pt=route[r.index],s=row.steps[r.index],vertical=abs(c.y-pt[3]);
 let d=hypot(c.x-pt[0],c.z-pt[1]),dist=1e6;
 for(let i=max(0,r.k-12);i<=min(r.k+25,s+9,row.guide.length-1);i++){
    const p=row.guide[i],ds=(p[0]-c.x)**2+(p[1]-c.z)**2;
    if(ds<dist){dist=ds;r.nearest=i}
 }
 r.k=r.nearest;r.off=dist>134?r.off+t:0;
 r.miss=r.k>s+3&&d>pt[2]?r.miss+t:0;r.slow=abs(c.sp)<1.2?r.slow+t:0;
 if(d<=pt[2]&&vertical<=2.72){
   const other=rallyRecords.get(row.id)?.splits?.[r.index];
   r.splits[r.index]=r.time;
   r.compare=other!=null?other-r.time:0;
   r.tip=(r.index+1)+' / '+route.length+'  ·  '+(other!=null?(abs(r.compare)<.005?'并驾齐驱':(r.compare>0?'领先 ':'落后 ')+abs(r.compare).toFixed(2)+' s'):r.time.toFixed(2)+' s');
   r.index++;r.split=other!=null?1.32:.76;r.miss=0;
   tone(588+(r.index%5)*63,852,.137,.042,'triangle');
   if(r.index>=route.length){
      for(let i=0;i<62;i++)spark(V(c.x,c.y+2.38,c.z),rr(2.2,10.2),i%3?0x4bf7dc:0xffdb68);
      finishRace();return
   }
   award(390,'穿过光门')
 }
}

// Checkpoint pylons, racing line and map all derive from the same points.
function rallyArrow(x,y,z,a,w,c){
 for(const s of [-1,1]){
   const p=a+s*.872;
   drops.add(trs(m1,x-sin(p)*w*.41,y,z+cos(p)*w*.41,w*.21,.076,w,-p),c,7)
 }
}
function raceView(){
 Circuits.beacon();
 if(!race||race.cup)return RouteCup.draw();
 const r=race,row=r.row,goal=r.index,c=vehicle||player;
 for(let i=goal;i<=min(route.length-1,goal+1);i++){
    const [x,z,range,y]=route[i],a=gateAzimuth(row,row.steps[i]),co=cos(a),si=sin(a);
    if(hypot(c.x-x,c.z-z)>124)continue;
    const current=i===goal,win=i===route.length-1,width=clamp(range*.78,2.97,5.94);
    const line=win?0xff7042:current?0xffae1f:0x4cb8a3;
    if(current){
      const yaw=-a;
      drops.add(trs(m1,x,y+.15,z,2*width,.06,.32,yaw),line,7);
      for(let k=-6;k<=6;k++){
        const b=k*width/6,v=sin(sim*4+k)*.06;
        drops.add(trs(m1,x+co*b,y+.21+v*.52,z+si*b,.28,.13,.157,yaw),k%2===0?0xffffff:line,7)
      }
    }
    for(let sign of [-1,1]){
      const cx=x+width*co*sign,cz=z+width*si*sign;
      drops.add(trs(m1,cx,y+2.62,cz,.116,5.18,.12,-a),line,7);
      for(let j=0;j<6;j++){
         let d=j/6,v=clamp((d-.55)*1.54)*sign;
         drops.add(trs(m1,cx+v*co,y+.56+4.91*d,cz+v*si,.438,.716,.248,-a,0,-.16*sign),j%2?line:current?0xfffccf:0xcafbf8,7)
      }
      if(current){
        const b=y+5.23+sin(sim*3)*.18;
        for(let t of [-1,1])drops.add(trs(m1,cx-.42*co*sign,b+t*.35,cz-.42*si*sign,1.01,.274,.334,-a,0,sign*t*.748),line,7)
      }
    }
    if(win)for(let j=-7;j<7;j++)for(let n=0;n<2;n++){
       let X=(j+.5)*width/7;
       drops.add(trs(m1,x+X*co,y+5.26+n*.62,z+X*si,width/7+.01,.632,.1,-a),((j+n)&1)?0xffffff:0x131826,7)
    }
 }
 const k=r.k;
 for(let j=k+2;j<min(row.guide.length-1,k+68);j++)if(j%4===0){
    const p=row.guide[j],a=gateAzimuth(row,j),next=row.steps.findIndex(b=>b>=j);
    if(next<0)break;
    const A=next===0?0:row.steps[next-1],B=row.steps[next];
    const ah=next===0?terrainDeck(row.start[0],row.start[1]):row.points[next-1][3],bh=row.points[next][3];
    const ref=mix(ah,bh,(j-A)/max(1,B-A));
    let y=terrainDeck(p[0],p[1],ref+3.3);
    if(abs(y-ref)>5.1&&ref>3&&p[0]>west)y=ref;
    const d=blip({x:p[0],z:p[1]},c);
    if(d<3.1||d>65)continue;
    if(y< -1.6||ref< -1.6){
      const level=tunnelLevel(p[0],p[1]);
      if(level==null){if(y< -1.6)continue}
      else if(ref< -1.6||portalSlot(p[0],p[1]))y=level
    }
    rallyArrow(p[0],y+.161+.02*sin(sim*6-j),p[1],a,.835,(floor(sim*8)-j/4)%4===0?0xe1fff7:next===goal?0x4dfcde:0x319f9f)
 }
}
// Measure the racing line in metres so even steep switchbacks can warn in advance.
function bendAhead(r){
  const row=r.row,at=r.k;if(at===r.bendAt)return r.bendAtText||'';
  const mark=row.mark,guide=row.guide,end=mark.length-1;
  r.bendAt=at;r.bendAtText='';
  const limit=mark[at]+clamp(abs(vehicle.sp)*2.83,33,101);
  let k=at,m=at;
  for(let j=at+1;j<end&&mark[j]<limit;j++){
     while(k<j-1&&mark[k+1]<mark[j]-11)k++;
     m=max(m,j+1);while(m<end&&mark[m]<mark[j]+14)m++;
     if(mark[j]-mark[k]<4||mark[m]-mark[j]<4)continue;
     const [x,z]=guide[j],p=guide[k],q=guide[m];
     const a=ang(atan2(x-p[0],p[1]-z),atan2(q[0]-x,z-q[1]));
     if(abs(a)<.52)continue;
     let d=mark[j]-mark[at];
     return r.bendAtText=(d<16?'':round(d/5)*5+' m　')+(a>0?'↱ 右弯':'↰ 左弯')
  }
  return ''
}
function mapRace(g,s,pin){
 if(race?.cup)return;
 const r=race;let start=max(r.k-3,0),end=min(r.row.guide.length-1,start+132);
 g.save();g.lineCap='round';g.lineJoin='round';g.beginPath();
 for(let i=start;i<=end;i++){
    const v=r.row.guide[i];if(i===start)g.moveTo(v[0],v[1]);else g.lineTo(v[0],v[1])
 }
 g.lineWidth=9/s;g.strokeStyle='#163344';g.stroke();g.strokeStyle='#61ffe4';g.lineWidth=5.6/s;g.stroke();g.restore();
 const a=route[r.index];pin(a[0],a[1],'#ffbc34');
 const ghost=rallyRecords.get(r.row.id)?.ghost?.[floor(r.time*5)];
 if(ghost&&vehicle&&hypot(ghost[0]-vehicle.x,ghost[1]-vehicle.z)>9)pin(ghost[0],ghost[1],'#b1a6ff')
}
function raceTags(){
 if(race?.cup)return;
 if(!race){
    const r=raceResult;
    if(!r||r.showUntil<sim||!guard||playing(guard))return;
    const a=pen,center=W/2,y0=H*(W>740?.143:.215);
    a.save();a.globalAlpha=clamp((r.showUntil-sim)*2);
    const w=min(W-28,365),x=center-w*.5;
    a.fillStyle='#071d2de3';a.beginPath();a.roundRect(x,y0,w,85,13);a.fill();
    a.fillStyle=r.medal===2?'#ffca52':'#7af4d8';a.beginPath();a.roundRect(x+14,y0+10,5,65,3);a.fill();
    worldText(r.row.name+'　'+medals[r.medal]+'　 '+r.time.toFixed(2)+' s',center+4,y0+33,'#ffe582',W<420?17:20);
    worldText('极速 '+speedKmh(r.best)+' km/h　漂移 '+floor(r.drift)+' m　'+(r.faster?'本场最佳':'最佳 '+bestTime.toFixed(2)+'s'),center+5,y0+61,'#a6f5f6',13);
    a.restore();return
 }
 const r=race,c=vehicle||player;
 const [x,z,rad,y,name]=route[r.index],p=projected(x,y+6.95,z),meters=round(hypot(c.x-x,c.z-z)),caption=(r.index===route.length-1?'终点　':'')+meters+' m';
 if(p.in&&p.y>H*.11&&p.y<H*.84&&meters>rad*.86){
   worldText('▼  '+caption,p.x,p.y-2,'#ffdc71',touchUI?15:17)
 }else if(!p.in&&meters>rad)offPin({x,z},c,'#ffbc36',.82,caption)
}

