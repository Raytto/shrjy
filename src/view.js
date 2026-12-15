function plotEnemies(g,x,z,scale){
 const b=guard;
 const dot=(x1,z1,r,c)=>{
   let size=r/scale,dx=x1-x,dz=z1-z,fac=max(1,hypot(dx,dz)*scale/152);
   g.beginPath();g.arc(x+dx/fac,z+dz/fac,size,0,TAU);g.fillStyle=c;g.fill();g.strokeStyle='#111d2d';g.lineWidth=1.43/scale;g.stroke()
 };
 if(!b.free){
   if(typeof RideEvents!=='undefined')RideEvents.map(dot);
   for(let n of monsters)if(!n.dead)dot(n.x,n.z,n.kind==='king'?11:n.elite?8:5.7,n.kind==='king'?'#ffae39':'#ff4b54');
   if(buddy&&!buddy.seated)dot(buddy.x,buddy.z,6,'#67fca9');
   for(let p of cargo)if(p.k!=='xp'&&(!p.local||(p.x-x)**2+(p.z-z)**2<38*38))dot(p.x,p.z,4,hexColor(items[p.k][1]));
   if(b.phase==='alarm'&&b.rest>0&&b.bossPos)dot(...b.bossPos,10,'#ff9e4a')
 }else{
   if(z>coast-44&&pin<0)for(let i=b.ringIndex;i<oceanPath.length;i++)dot(...oceanPath[i],i===b.ringIndex?9:3.4,i===b.ringIndex?'#ffba31':'#bac7db')
 }
}
const markers=$('marks'),pen=markers.getContext('2d');
function minute(t){return String(floor(t/60)).padStart(2,'0')+':'+String(floor(t%60)).padStart(2,'0')}
function fillID(id,p){$(id).style.width=(clamp(p)*100).toFixed(2)+'%'}
function syncGuard(){
 const g=guard;if(!g)return;
 $('hud').classList.add('combat');$('battle').classList.toggle('handheld',touchUI);
 $('battle').classList.toggle('onFootFollow',!!modeCam&&!vehicle);
 const label=vehicle&&!vehicle.wyrm?(followBack?(vehicle.rig?'座舱':'车内'):'跟车'):(followBack?'第一人称':'第三人称');
 $('camToggle').hidden=false;put('camToggle',(touchUI?'':'X  ')+label);
 $('camToggle').setAttribute('aria-label','切换到'+label+'视角');
 $('camToggle').title='切换到'+label+'视角'+(touchUI?'':' (X)');
 $('battle').hidden=mutedUI;$('marks').hidden=mutedUI;
 put('driveNow',touchUI?'计时赛':'U 计时赛');put('mobTalk',stationLabel());$('mobBoard').textContent=vehicle?'离开':nearCar?.wyrm?'骑乘':nearCar?.support===1?'上艇':nearCar?.support>=2?'登机':nearCar?.style===15?'骑车':nearCar?'上车':'载具';
 $('leap').innerHTML=vehicle&&!vehicle.rig?'手刹':vehicle?.support===1?'刹停':'<svg><use href="#i-up"/></svg>';
 $('descend').hidden=!(vehicle?.support>=2||!vehicle&&(player.swim||player.fly));$('frameHP').hidden=!vehicle;
 $('push').hidden=g.free;$('swapBuild').hidden=!!vehicle;
 $('boss').hidden=!g.boss||g.boss.dead;
 $('pilot').hidden=g.free;
 $('rest').hidden=g.phase!=='ready'||!!race;
 $('respond').hidden=!!race||!(g.front>=0&&g.phase==='ready'&&!g.free);
 if(!$('respond').hidden)put('respond',(touchUI?'':'V  ')+'前往'+districts[g.front].short);
 $('battle').classList.toggle('onSea',g.free);
 syncBelt(g)
}
// A compact speed strip belongs with vehicle condition. The in-cab cluster replaces it.
const tripStrip=document.createElement("div");
tripStrip.id="tripStrip";
tripStrip.innerHTML='<em id="tripGear"></em><b id="tripVelocity"></b><small>km/h</small><span id="tripMode"></span><div id="tripPower"><i></i></div>';
$('frameHP').prepend(tripStrip);
const tripPower=$('tripPower').firstElementChild;
function carInstruments(c,active,cab,flying){
 const deck=$('battle');
 deck.classList.toggle('driving',active);deck.classList.toggle('cab',!!cab);
 if(!active)return;
 const m=hypot(c.sp,c.slip||0),v=round(m*3.6);
 const jet=c.support===3?RigRide.read(c):null;
 const limit=c.def?.speed||[1,20,33,67][c.support]||30;
 const f=clamp(m/limit/1.34),gear=f*6.91;
 const reverse=c.sp<-.231,skid=c.sliding>.18;
 const letter=flying?'▲':c.rig?'≈':reverse?'R':m<.14?'P':c.style===15?'B':'D'+(floor(gear)+1);
 const fwd=inputY()>.4,boost=fwd&&isDown('ShiftLeft','ShiftRight','turbo');
 let message=flying?round(c.y)+' m':c.rig?'航行':skid?'漂移 '+round(c.sliding*10)/10+'s':c.grounded===false?'腾空':isDown('Space','handbrake')?'手刹':reverse?'倒车':c.brake>.06?'制动':boost?'加速':c.siren?'出勤':v>1?'行驶':'驻车';
 const q=m<.152?.056:c.rig||c.style===15||flying?f:mix(.15+f*.68,.255+.566*(gear-floor(gear)),clamp(gear))+.145*clamp(c.engineLoad||0);
 if(jet)message+='\n'+jetPower(jet);
 tripStrip.classList.toggle('throttle',!!jet);
 put('tripGear',letter);put('tripVelocity',v+'');put('tripMode',message);
 tripStrip.classList.toggle('fast',jet?!!jet.boosting:skid||boost);tripStrip.classList.toggle('stop',!c.rig&&(reverse||!skid&&c.brake>.06));
 tripPower.style.transform='scaleX('+clamp(jet?jet.throttle||0:q).toFixed(2)+')'
}
function jetPower(s){
 return s?.auto?'自动降落':(s?.boosting?'加速 ':'油门 ')+round(clamp(s?.throttle||0)*100)+'%'
}
const impactStrip=$('impactStrip'),impactTime=$('impactTime');
function impactReadout(g){
 const left=comboUntil-sim;
 const show=left>0&&left<=3.22&&streakSum&&W>=1000&&H>=540&&!g.free&&g.phase==='ready'&&!race&&!shootout&&!g.boss&&!touchUI&&g.alarmTime<=0&&!gate;
 if(!show){if(!impactStrip.hidden)impactStrip.hidden=true;return}
 impactStrip.hidden=false;
 const age=max(0,sim-streakMoment);
 const elapsed=max(.001,sim-streakFrame);streakFrame=sim;
 streakSeen=age>.285?streakSum:min(streakSum,streakSeen+ceil((streakSum-streakSeen)*clamp(elapsed*21,.082,1)));
 put('impactCount','+'+streakSeen.toLocaleString('en-US'));
 put('impactFactor',combo>1.05?'×'+combo.toFixed(1):'');put('impactEvent',streakCaption);
 impactTime.style.transform='scaleX('+min(1,left/3.21).toFixed(3)+')';
 impactStrip.style.opacity=clamp(left*2.6).toFixed(2);
 impactStrip.style.transform='translateX(-50%) scale('+(1+.11*clamp(1-age*5)).toFixed(3)+')';
}
function drawBattleHUD(){
 const g=guard;if(!g||mutedUI)return;
 OrbView.paint();if(race?.cup){raceHud();return}
 $('battle').classList.toggle('tipoff',typeof courtHint==='function'&&!!shootout);
 const c=vehicle||player,sea=g.free;
 if(frame%4===1||frame<3){closestActors();syncUI()}
 const flying=vehicle?.support>=2;
 const stat=sea?g.ringIndex:g.waveKills,calm=g.phase==='ready',waiting=g.phase==='loot';
 put('zone',placeName(c));
 if(!touchUI&&frame%2===0)mapHUD(c.x,c.z,vehicle?driveCam:player.a);
 $('cross').classList.toggle('confirm',hitTick>now);
 $('cross').style.opacity=aiming?'.65':'1';
 actorSpeech();
 put('roundLabel',sea?'SOUTH BAY   /   环湾巡航':g.phase==='infinite'?'∞ 无尽挑战　 /　 '+minute(g.stage):calm?(touchUI&&W<381?'天府漫游':StreetNav.insight(vehicle)||'天府漫游　 /　 '+g.setting.title):g.setting.title+'   /   '+(waiting?'战利品':'挑战 '+(g.done+1)+' 级'));
 put('roundName',sea?(g.ringIndex===12?'环湾完成':'环湾巡航'):g.phase==='infinite'?'危机 '+g.siegePressure+' 阶':calm?placeName(c):waiting?'领取首领武器箱':g.dragonWave?'最终战 · 天火':chapters[g.wave-1][0]);
 put('killcount',sea?stat+' / 12':g.phase==='infinite'?'× '+stat:calm?'♛ '+g.done:waiting?'★':g.boss?'首领':Math.min(stat,g.quota)+' / '+g.quota);
 fillID('waveProgress',sea?stat/12:g.phase==='infinite'?min(1,(g.stage%46)/46):calm?g.done/5:g.boss?1-g.boss.hp/g.boss.top:1-(g.queue.length+monsters.length)/max(1,g.quota));
 put('runTime',minute(sea?g.seaTime:g.playTime));
 put('record',sea?(isFinite(g.seaBest)?'最佳 '+g.seaBest.toFixed(1)+' s':'环湾计时'):'击退 '+g.kills);
 put('hpNumber','生命  '+g.hp+' / '+g.maxHP);put('shieldNumber','护盾  '+ceil(g.ward));
 fillID('hpFill',g.hp/g.maxHP);fillID('wardFill',g.ward/g.maxWard);fillID('xpFill',g.xp/needXP(g.level));
 $('pilot').classList.toggle('critical',g.hp/g.maxHP<=.28);$('rank').classList.toggle('gain',g.xpFlash>0);
 put('levelText','LV '+String(g.level).padStart(2,'0'));put('xpNumber',g.xp+' / '+needXP(g.level)+' XP');
 if(vehicle){
  let ratio=hullRatio(vehicle),k=c.support;
  put('hullName',(c.wyrm?'烬羽 · 天龙':touchUI&&k===2?'阿帕奇':touchUI&&k===3?'隼翼':k===2&&W<1280?'阿帕奇直升机':rigs[k]?.name||carNames[c.style])+(hullInWater(c)&&!c.rig?' · 浮航':''));
  put('hullValue',(ratio<.29?'严重受损  ':ratio<.6?'受损  ':'耐久  ')+ceil(c.hull||0)+' / '+c.hullMax);
  fillID('hullFill',ratio);$('hullFill').style.background=ratio<.3?'#ff5e55':ratio<.6?'#ffac36':'#6bdaff';
  put('speedBox',round(hypot(c.sp,c.slip||0)*3.6)+' km/h'+(flying?'    '+round(c.y)+' m':'')+(k===3?'   '+jetPower(RigRide.read(c)):''))
 }else put('speedBox','');
 if(g.boss){
   put('bossValue',ceil(g.boss.hp)+' / '+g.boss.top);
   fillID('bossBar',g.boss.hp/g.boss.top);put('bossTitle',(g.boss.name||'渊冠 · 沉钟')+(g.boss.phase>1?'   狂暴':''))
 }
 const kit=tool===2;toolReadout(g);
 const dashboard=vehicle&&!vehicle.wyrm&&modeCam===1&&typeof drawCab==='function';
 carInstruments(vehicle,!!vehicle,dashboard,flying);
 const showPower=dashboard&&vehicle.support===3;
 $('cockpitPower').hidden=!showPower;
 if(showPower){
   const a=RigRide.read(vehicle);
   put('cockpitPower',jetPower(a));$('cockpitPower').classList.toggle('pushed',!!a?.boosting);
   $('cockpitPower').style.setProperty('--fraction',round(100*clamp(a?.throttle||0))+'%')
 }
 $('speedBox').style.visibility=dashboard?'hidden':'';if(dashboard)$('toolTag').hidden=true;
  put('pushLabel',g.pulse>0?g.pulse.toFixed(1)+'s':'震退');
 $('push').classList.toggle('ready',g.pulse===0);put('buildLabel',touchUI&&kit?g.slot===1?'拆除':'旋转':g.slot===1?'武器':'搭建');
 const preview=g.rest>0&&g.phase==='alarm';
 $('warning').hidden=!(g.alarmTime>0||preview);$('warning').classList.toggle('red',preview||!!g.boss);
 put('warningName',preview?g.activeChampion[1]+' 即将出现  '+ceil(g.rest):g.alarm||'');
 put('warningDetail',preview?(g.dragonWave?'沉钟倒下 · 抬头看  ':'首领预警  /  ')+bearing(...g.bossPos)+' · '+round(hypot(c.x-g.bossPos[0],c.z-g.bossPos[1]))+' 米':g.alarmDetail||'');
 if(calm){
   put('nextWave',challengeLabel(g));
   $('nextWave').classList.toggle('imminent',g.nextIn!=null&&g.nextIn<=5);
 }
 let line='';
 if(freeCursor)line='鼠标已释放';
 else if(kit)line=touchUI?'点地面搭建 · 点缺口修坝':'左键搭建或补坝　右键拆除　1 返回武器';
 else if(vehicle?.rig&&vehicle.support===3)line=touchUI?'推拉摇杆调油门　↑ / 降 升降':'W / S 调油门　松手保持　Shift 加速　A / D 转向　空格 / C 升降　F 降落';
 else if(vehicle?.rig&&vehicle.support===2&&!vehicle.wyrm)line=touchUI?'摇杆飞行　松手悬停　↑ / 降 控制高度':'W 起飞前进　Shift 加速　松手悬停　空格 / C 升降　F 降落';
 else if(vehicle)line=touchUI?flying?'摇杆驾驶　↑ / 降 控制高度':'摇杆驾驶 · 右侧按键离开':flying?'W / S 加减速　A / D 转向　空格 / C 升降　X 视角　F 离开':'WASD 驾驶　Shift 加速　X '+(modeCam?'车外':'车内')+'视角　F 离开';
 else if(sea)line='G 调度载具　N 返回外港　M 城市地图';
 else if(calm&&g.done===0)line=touchUI?'点挑战提前开战':'WASD 移动　F 上车　M 地图　J 提前开战';
 else if(g.stage<8)line=touchUI?'左侧摇杆移动，拖动转向 · 按住准星攻击':'WASD 移动　按住左键攻击　R 装填　Q 震退';
 else if(neighbor?.rescuedDown>0)line='E 救援 '+neighbor.name;
 else if(buddy)line='同行援护 · '+buddy.name+'　E 道别';
 else if(nearCar)line='F 接管车辆';
 else if(neighbor)line='E 邀请 '+neighbor.name+' 同行';
 else if(g.rides.some(Boolean))line='G 载具调度　T 大坝　N 外港　H 操作';
 else line='Shift 冲刺　E 邀请同行　H 操作';
 if(!freeCursor&&vehicle&&typeof FlightPark!=='undefined')line=FlightPark.hint?.(vehicle)||line;
 let prompt=promptText(g,line);
 if(touchUI&&nearCar&&!vehicle&&/^F (驾驶|接管)　/.test(prompt)){
    prompt='点'+$('mobBoard').textContent+'　'+prompt.slice(prompt.indexOf('　')+1)
 }
 if(touchUI&&innerWidth<390&&prompt==='摇杆飞行　松手悬停　↑ / 降 控制高度')prompt='松手悬停　↑ 升　降落';
 put('promptBar',prompt);
 put('centerTip',now<until?notice:g.pickFor>0?g.pickup:g.streak>=3&&g.chainEnd>now?g.streak+' 连击':'');
 put('supportNews',g.tipLeft>0?g.lastSupport:'');
 put('rarity',g.buff>0?'强化弹  +45%   '+ceil(g.buff)+'s':g.espresso>0?'咖啡 +28%　'+ceil(g.espresso)+'s':'');
 put('surge',touchUI&&!playing(g)?'':floodLabel(c));
 raceHud();if(typeof RideEvents!=='undefined')RideEvents.hud();
 put('legendHint',!sea&&g.time<20?'● 敌对　◆ 同伴　● 市民':'');
 fitActionPrompt();
 impactReadout(g);drawMarkers()
}
// Format the final line, including overrides from activities. Recalculate
// only on a text or layout change; the pulse runs entirely on the compositor.
function fitActionPrompt(){
 const box=$('promptBar'),battle=$('battle'),belt=$('belt'),text=box.textContent;
 const key=[text,$('packToggle')?.classList.contains('packExtra'),innerWidth,innerHeight,touchUI,!!vehicle,modeCam,!!race,paused,hudPause,freeCursor,!!$('centerTip').textContent].join('|');
 if(key===box.hintLayout&&(!text||box.firstElementChild||!box.classList.contains('actionHint')))return;
 box.hintLayout=key;
 box.classList.remove('actionHint','hintHidden','hintStill');
 box.style.removeProperty('left');
 if(!text||battle.classList.contains('racing'))return;
 if(touchUI&&/(?:^|\s)(?:[A-Z]{1,4}\d?|Shift|空格|鼠标|左键|右键)(?:\s|$)/.test(text)){
   box.classList.add('hintHidden');return
 }
 const rect=belt.getBoundingClientRect();
 if(!rect.height){box.hintLayout='';return}
 // A landscape cockpit has a narrow clear strip between the reticle and
 // the instruments. Leave approach prompts and the exterior HUD at full size.
 const compactCab=vehicle?.rig&&modeCam===1&&!vehicle.wyrm&&innerHeight<=540&&innerWidth>innerHeight;
 const short=!compactCab&&text.length<=15,cx=(rect.left+rect.right)*.5;
 const h=compactCab?clamp(round(innerHeight*.067),19,29):round(rect.height*(short?.76:2/3));
 const base=compactCab?round(innerHeight*.552):rect.top-(touchUI?7:11)-h;
 // Consider only rows adjacent to HUD panels. A phone can fit a short
 // instruction alongside a control even if the centred position is blocked.
 const panels=[],rows=[base];
 if(!touchUI&&innerWidth<740&&!short)rows.push(innerHeight*.5-h-20);
 for(const id of ['heroTray','armory','stick','fireTouch','leap','descend','mobBoard','mobTalk','centerTip','packToggle']){
    const el=$(id);if(!el||el.hidden||id==='packToggle'&&!el.classList.contains('packExtra'))continue;
    const r=el.getBoundingClientRect();
    if(!r.width||!r.height||r.top>=base+h+4)continue;
    panels.push(r);rows.push(r.top-h-7)
 }
 let top=base,room=0,left=cx,best=-Infinity;
 const wanted=min(rect.width,h*(short?6.6:touchUI?9.2:13.5));
 for(const y of rows){
    if(y>base||y<innerHeight*.535&&(touchUI||y+h>innerHeight*.5-18))continue;
    let a=9,b=innerWidth-9;
    for(const r of panels){
       if(r.bottom<=y-3||r.top>=y+h+3)continue;
       if(r.left<cx&&r.right>cx){a=b;break}
       if(r.right<=cx)a=max(a,r.right+6);else b=min(b,r.left-6)
    }
    const w=min(rect.width,b-a);
    if(w<94)continue;
    const x=clamp(cx,a+min(w,wanted)/2,b-min(w,wanted)/2);
    const value=min(w,wanted)-(base-y)*.26-abs(x-cx)*.33;
    if(value>best){best=value;top=y;left=x;room=min(w,2*min(x-a,b-x))}
 }
 if(!room){box.classList.add('hintHidden');return}
 const span=document.createElement('span');
 let end=0;
 for(const m of text.matchAll(/(?:^|\s)([A-Z]{1,4}\d?|Shift|空格|左键|右键)(?=\s|$)/g)){
    const i=m.index+m[0].length-m[1].length;
    span.append(text.slice(end,i));
    const tag=document.createElement('strong');tag.textContent=m[1];
    if(short&&!i)tag.className='actionKey';
    span.append(tag);end=i+m[1].length
 }
 span.append(text.slice(end));box.replaceChildren(span);
 battle.style.setProperty('--hintHeight',h+'px');
 battle.style.setProperty('--hintLift',round(rect.bottom-top-h)+'px');
 box.style.left=round(left)+'px';
 box.style.setProperty('--hintWidth',floor(room*.956)+'px');
 const size=compactCab?clamp(round(h*.555),12,15):clamp(floor(h*(short ? .64 : .467)),12,short?32:21);
 box.style.setProperty('--hintSize',size+'px');
 box.classList.add('actionHint');
 box.classList.toggle('hintStill',paused||hudPause||freeCursor);
 const width=box.clientWidth-2*parseFloat(getComputedStyle(box).paddingLeft)-2;
 const fit=floor(size*width/max(1,span.scrollWidth)*10)/10;
 if(fit<size){
    if(fit<10.5&&touchUI){box.classList.add('hintHidden');return}
    box.style.setProperty('--hintSize',fit+'px')
 }
}

function bearing(x,z){
 const who=vehicle||player;
 return ['北面','东北','东面','东南','南面','西南','西面','西北'][((round(atan2(x-who.x,-(z-who.z))*4/PI)%8)+8)%8]
}
function projected(x,y,z){
 const p=V(x,y,z).project(camera);
 return {x:(1+p.x)*W*.5,y:(1-p.y)*H*.5,in:p.z<1&&p.z>0&&abs(p.x)<.97&&abs(p.y)<.978}
}
function worldText(s,x,y,c,size=13){
 const a=pen;
 a.font='800 '+size+'px "Microsoft YaHei UI",Arial,sans-serif';a.lineWidth=3.06;a.strokeStyle='#111928ce';a.lineJoin='round';a.textAlign='center';a.strokeText(s,x,y);a.fillStyle=c;a.fillText(s,x,y)
}
function healthMark(x,y,l,pc,col,name,em=false){
 const d=pen,f=em?6:4;
 d.fillStyle='#071222e5';d.fillRect(x-l/2-2,y-2,l+4,f+4);d.fillStyle='#384158';d.fillRect(x-l/2,y,l,f);
 d.fillStyle=col;d.fillRect(x-l/2,y,l*clamp(pc),f);
 if(name)worldText(name,x,y-6,col,em?13:11)
}
function offPin(n,c,col,r=1,caption=''){
 const desired=atan2(n.x-c.x,-(n.z-c.z));
 let a=desired-(vehicle?driveCam:player.a);
 const x=W/2+sin(a)*min(W*.406,H*.46)*r,y=H/2-cos(a)*H*.309*r;
 pen.save();pen.translate(x,y);pen.rotate(a);pen.fillStyle=col;pen.strokeStyle='#10102e';pen.lineWidth=2;
 pen.beginPath();pen.moveTo(0,-11);pen.lineTo(-7,6);pen.lineTo(0,2);pen.lineTo(7,6);pen.closePath();pen.stroke();pen.fill();pen.restore();
 if(caption)worldText(caption,clamp(x,55,W-55),y+21,col,12)
}
function floodLabel(c){
 if(gatePreview)return '坝面还缺 '+gatePreview.holes.length+' 块';
 if(tide.value.x>.053)return '水下  '+tide.value.x.toFixed(1)+' m';
 return out>.1&&bySpillway(c)?'泄洪  '+round(out)+' m³/s':''
}
function gateMarks(c,g){
 const a=gatePreview;
 if(touchUI&&!playing(g)){
   const readout=floodLabel(c);
   if(readout&&!a)worldText(readout,W*.5,min(122,H*.223),'#89ffed',12)
 }
 if(!a)return;
 const d=pen,z=DZ-59.7;
 d.save();d.lineJoin='round';
 if(a.count)for(let o of a.holes){
   if(!inSeal(o,a.p))continue;
   const x=o.x,y=o.y;if(!projected(x,y,z).in)continue;
   const A=projected(x-1.67,y-1,z),B=projected(x+1.67,y-1,z);
   const C=projected(x+1.67,y+1,z),D=projected(x-1.67,y+1,z);
   d.beginPath();d.moveTo(A.x,A.y);d.lineTo(B.x,B.y);d.lineTo(C.x,C.y);d.lineTo(D.x,D.y);d.closePath();
   d.fillStyle='#15eed849';d.fill();
   d.lineWidth=3.2;d.strokeStyle='#043c4fa8';d.stroke();
   d.lineWidth=1.44;d.strokeStyle='#94ffed';d.stroke();
 }
 a.pins.length=0;
 for(const o of a.targets){
   const v=projected(o.x,o.y,z);
   if(!v.in)continue;
   let x=v.x,y=v.y,r=clamp(190/(camera.position.z-z),4.7,touchUI?8:6.5);
   if(touchUI){
      x=clamp(x,19,W-19);
      // Keep low repair points above the stick, fire, dive and interact pads.
      const side=x<138||x>W-177;
      y=clamp(y,min(123,H*.227),side?H*.547:H*.612);
      if(hypot(x-W*.5,y-H*.5)<33||a.pins.some(p=>(p.x-x)**2+(p.y-y)**2<32*32))continue;
      if(hypot(x-v.x,y-v.y)>6){
        d.beginPath();d.moveTo(v.x,v.y);d.lineTo(x,y);
        d.strokeStyle='#45291288';d.lineWidth=3;d.stroke();
        d.strokeStyle='#ffdf88';d.lineWidth=1.2;d.stroke()
      }
      a.pins.push({x,y,o});r=9.4
   }
   d.beginPath();d.moveTo(x,y-r);d.lineTo(x+r,y);d.lineTo(x,y+r);d.lineTo(x-r,y);d.closePath();
   d.fillStyle='#ffb924';d.fill();d.strokeStyle='#422e13';d.lineWidth=1.8;d.stroke()
 }
 if(touchUI){
    let text=a.count?'点准星补 '+a.count+' 块':'点黄标补坝';
    if(!a.count&&!a.pins.length&&a.targets.length){
       const o=a.targets[0],v=camera.position,d=ang(player.a,atan2(o.x-v.x,v.z-z));
       const e=atan2(o.y-v.y,hypot(o.x-v.x,v.z-z))-player.p;
       text=(abs(d)>abs(e)?d<0?'向左转':'向右转':e>0?'向上看':'向下看')+'找缺口'
    }
    const label='缺 '+a.holes.length+' 块　'+text,x=W*.5,y=min(H*.256,158);
    d.font='bold 12px "Microsoft YaHei UI",sans-serif';
    const w=d.measureText(label).width;
    d.fillStyle='#062034e8';d.beginPath();d.roundRect(x-w*.5-8,y-12,w+16,23,6);d.fill();
    d.textAlign='center';d.textBaseline='middle';d.fillStyle=a.count?'#89ffec':'#ffcf55';d.fillText(label,x,y)
 }
 d.restore()
}
function harborMarks(){
 if(vehicle||abs(abs(player.x)-15)>4.5||player.z<coast-11||player.z>coast+23||abs(player.x)>31||player.y>5||player.y< -1.1||isPlacing(guard)||playing(guard))return;
 const sign=player.x>0?1:-1,r=nearCar?.rig&&nearCar.support===1?nearCar:parkedRigs.find(c=>c.support===1&&!c.dead&&c.hull>0&&abs(c.x-sign*20)<1.3&&abs(c.z-coast-16)<3.5);
 if(!r)return;
 const dist=blip(player,r);
 if(dist>28)return;
 const q=projected(r.x,r.y+2.07,r.z);
 if(nearCar===r&&(!q.in||q.y<91||q.y>H*.64)){
    const right=ang(player.a,atan2(r.x-player.x,player.z-r.z))>0;
    worldText((right?'':'← ')+(touchUI?'快艇':'F 上艇')+(right?' →':''),right?W-71:71,H*.39,'#99ffef',13)
 }else if(q.in&&q.y>92&&q.y<H*.64)worldText(nearCar===r?(touchUI?'点上艇':'F 上艇'):'◆ 快艇 '+round(dist)+' m',clamp(q.x,56,W-56),q.y-(W<H&&!nearCar?22:5),'#99ffef',13)
}
function drawMarkers(){
 const d=pen,g=guard,c=vehicle||player;
 const ratio=min(devicePixelRatio||1,1.4);
 if(markers.width!==round(W*ratio)||markers.height!==round(H*ratio)){markers.width=round(W*ratio);markers.height=round(H*ratio);d.setTransform(ratio,0,0,ratio,0,0)}
 d.clearRect(0,0,W,H);
 if(g.hurt>0||g.bloom>0||g.hp<g.maxHP*.25){
  const red=g.hurt>0||g.hp<g.maxHP*.25,bg=d.createRadialGradient(W/2,H/2,H*.175,W/2,H/2,max(W,H)*.57);
  bg.addColorStop(0,'transparent');bg.addColorStop(1,red?'#ff2439':'#40ffae');
  d.globalAlpha=max(.17,g.hurt*1.06,g.bloom);d.fillStyle=bg;d.fillRect(0,0,W,H);d.globalAlpha=1
 }
 if(g.hurt>0){
   let a=g.hurtAngle-(vehicle?driveCam:player.a);
   d.beginPath();d.arc(W*.5,H*.5,min(63,H*.128),a-HPI-.63,a-HPI+.63);d.strokeStyle='#ff533e';d.lineWidth=4;d.stroke()
 }
 if(g.free&&g.ringIndex<12&&c.z>coast-44&&pin<0){
   const [x,z]=oceanPath[g.ringIndex],p=projected(x,9.33,z),title='航标 '+(g.ringIndex+1)+'  ·  '+round(hypot(x-c.x,z-c.z))+' m';
   if(p.in)worldText(title,clamp(p.x,62,W-62),max(78,p.y-7),'#ffe178',14);else offPin({x,z},c,'#ffbc36',.8,title)
 }
 if(g.rest>0&&g.phase==='alarm'){
   const [x,z]=g.bossPos,p=projected(x,g.dragonWave?max(c.y,terrainDeck(x,z))+25:terrainDeck(x,z)+5.31,z);
   if(p.in)worldText('▼ '+g.activeChampion[1]+' · 入侵点',p.x,p.y,'#ff8573',14);else offPin({x,z},c,'#ff8465',.86,g.activeChampion[1])
 }
 Firefriend.mark();serviceTags();
 gateMarks(c,g);OrbWild.hud();if(!gatePreview&&lastArrival===18)harborMarks();
 let near=[];
 for(let n of monsters){
  if(n.dead||n.spawn>.73)continue;
  const dist=hypot(c.x-n.x,c.z-n.z,c.y-(n.y+n.height*.43)),boss=n.kind==='king'||n.captain,target=dist<14||g.lastTarget===n&&g.tag>0;
  const p=projected(n.x,n.y+n.height*1.09+.26,n.z);
  const face=projected(n.x,n.y+n.height*.48,n.z);
  if(!p.in&&!face.in){near.push(n);continue}
  if(n.spawn>.31&&p.in){worldText('!',p.x,p.y,'#ffcf52',22);continue}
  if(boss)continue;
  const w=clamp(H*1.3/(dist+3),36,touchUI?69:86);
  const X=clamp(p.x,w*.5+3,W-w*.5-3),Y=clamp(p.y,44,H-19);
  const tail=lastHunters(g),name=(n.elite?'精英 · ':'')+fauna[n.kind][0]+(tail&&dist>9?'  '+round(dist)+' m':'');
  healthMark(X,Y,w,n.hp/n.top,n.frozen>0?'#91ebff':n.elite?'#ffc15d':n.wind>0?'#ff7941':'#ff5b60',target||tail||dist<28&&monsters.length<6?(n.wind>0?'！':'')+name+(g.lastTarget===n&&g.tag>0?'  '+n.hp:''):'',target)
 }
 near.sort((a,b)=>a.kind==='king'?-1:b.kind==='king'?1:blip(a,c)-blip(b,c));
 let shown=[];
 for(let n of near){
  const a=atan2(n.x-c.x,c.z-n.z);
  if(shown.some(b=>abs(ang(a,b))<.29))continue;
  shown.push(a);
  offPin(n,c,n.kind==='king'?'#ffc451':'#ff665f',.88,n.captain?n.name:lastHunters(g)?fauna[n.kind][0]+' '+round(blip(n,c))+' m':shown.length===1?round(blip(n,c))+'m':'');
  if(shown.length>=4)break
 }
 for(let n of crowd){
  if(n.seated||g.free)continue;
  if(abs(c.y-n.y)>3.42&&n!==buddy)continue;
   let dist=hypot(c.x-n.x,c.z-n.z,c.y-n.y),aid=n.rescuedDown>0;
  if(dist>(n===buddy?31:aid?16:9.81))continue;
  const talking=n.partner?.ttl>0&&!aid&&n!==buddy;
  if(talking&&n.vital>=n.life)continue;
  const p=projected(n.x,n.y+(aid?1.07:talking?1.975:2.23),n.z);
  if(!p.in)continue;
  const label=aid?(touchUI?'救援':'救援 · E'):n===buddy?'◆ '+n.name:dist<5.87&&!playing(g)&&!talking?n.partner?n.name:(bossAtWork(n)?'老板':n.work?professions[n.role]:n.courier?'骑手':'市民')+' '+n.name:'';
  d.globalAlpha=n===buddy||aid?1:.86;
  healthMark(p.x,p.y,n===buddy?61:42,n.vital/n.life,aid?'#ffd964':n===buddy?'#76ffbb':'#91ccfa',label);
  d.globalAlpha=1
 }
 for(let v of cars){
  if(v===vehicle||v.dead||abs(v.y-c.y)>5.21||blip(v,c)>15||hullRatio(v)>.77)continue;
  const q=projected(v.x,v.y+2.34,v.z);if(q.in)healthMark(q.x,q.y,45,hullRatio(v),'#f7ae57','')
 }
 for(let v of cargo){
   if(v.k==='xp'||v.moving)continue;
   const groundDrop=hypot(c.x-v.x,c.z-v.z,c.y+.88-v.y);
   if(v.k!=='crown'&&(v.local?(abs(c.y-v.y)>(vehicle?.rig?7.61:3.57)||groundDrop>(playing(g)?5.5:12.87)):groundDrop>(v.k==='planV'?38:21)))continue;
   if(v.k==='crown'){const q=projected(v.x,v.y+1.77,v.z);if(q.in)worldText('♛ 拾取首领武器箱',q.x,q.y,'#ffca3a',15);else offPin(v,c,'#ffbc36',.81,'武器箱');continue}
   const q=projected(v.x,v.y+1.33,v.z);if(q.in)worldText(v.k==='planV'?rideName(v.val)+' · 钥匙':items[v.k][0],q.x,q.y,hexColor(items[v.k][1]),12)
 }
 if(typeof courtHud==='function')courtHud();
 awardMarkers(c);
 raceTags();if(typeof RideEvents!=='undefined')RideEvents.tags();
 if(typeof FlightPark!=='undefined')FlightPark.tags?.();
 for(let h of hazards)if(h.left<h.life&&blip(h,c)<h.r+.31&&h.kind!=='bite'){
   d.beginPath();d.arc(W*.5,H*.5,36,-HPI,-HPI+TAU*clamp(1-h.left/h.life));d.strokeStyle='#ff6a3d';d.lineWidth=3;d.stroke();worldText('闪避',W/2,H/2+55,'#ffd575',14);break
 }
 for(const l of labels){
   const p=projected(l.x+l.drift*l.age,l.y+l.age*1.71,l.z);
   if(!p.in)continue;
   d.globalAlpha=clamp((l.life-l.age)*4);
   worldText(l.text,p.x+10+l.drift*41,p.y-14-l.age*39,l.c,l.em?22:15)
 }
 d.globalAlpha=1
}

