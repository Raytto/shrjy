function drawBattleHUD(){
 const g=guard;if(!g||mutedUI)return;
 if(race?.cup){RoadTouch.sync();$('streetAction').hidden=true;raceHud();return}
 $('battle').classList.toggle('tipoff',typeof courtHint==='function'&&!!shootout);
 const c=vehicle||player,sea=g.free,trial=Circuits.practice();
 document.body.classList.toggle('circuit-trial',!!trial);
 if(frame%4===1||frame<3){closestActors();syncUI()}
 const flying=vehicle?.support>=2;
 const stat=sea?g.ringIndex:g.waveKills,calm=g.phase==='ready',waiting=g.phase==='loot';
 const streetName=trial?trial.name:placeName(c);
 put('zone',streetName);
 if(frame%(touchUI?3:2)===0)mapHUD(c.x,c.z,vehicle?driveCam:player.a);
 $('cross').classList.toggle('confirm',hitTick>now);
 put('roundLabel',trial?(window.parkLanguage.en?'TEST DRIVE':'赛道试驾')+'　/　'+c.def.layout:sea?'SOUTH BAY   /   环湾巡航':g.phase==='infinite'?'∞ 无尽挑战　 /　 '+minute(g.stage):calm?(touchUI&&W<381?'天府漫游':StreetNav.insight(vehicle)||'天府漫游　 /　 '+g.setting.title):g.setting.title+'   /   '+(waiting?'战利品':'挑战 '+(g.done+1)+' 级'));
 put('roundName',trial?trial.name:sea?(g.ringIndex===12?'环湾完成':'环湾巡航'):g.phase==='infinite'?'危机 '+g.siegePressure+' 阶':calm?streetName:waiting?'领取首领武器箱':g.dragonWave?'最终战 · 天火':chapters[g.wave-1][0]);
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
  put('hullName',(c.jinjiang?c.name:c.style===35?(touchUI||W<960?(window.parkLanguage?.en?'Van':'蓉光'):carNames[35]):c.wyrm?'烬羽 · 天龙':touchUI&&k===2?'阿帕奇':touchUI&&k===3?'隼翼':k===2&&W<1280?'阿帕奇直升机':rigs[k]?.name||carNames[c.style])+(hullInWater(c)&&!c.rig?' · 浮航':''));
  put('hullValue',(ratio<.29?'严重受损  ':ratio<.6?'受损  ':'耐久  ')+ceil(c.hull||0)+' / '+c.hullMax);
  fillID('hullFill',ratio);$('hullFill').style.background=ratio<.3?'#ff5e55':ratio<.6?'#ffac36':'#6bdaff';
  put('speedBox',speedKmh(vehicleSpeed(c))+' km/h'+(flying?'    '+round(c.y)+' m':'')+(k===3?'   '+jetPower(RigRide.read(c)):''))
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
 // The mobile tool belt can hide the physical dashboard, especially in a kart.
 $('speedBox').style.visibility=dashboard&&!RoadTouch.wheel?'hidden':'';if(dashboard)$('toolTag').hidden=true;
  put('pushLabel',g.pulse>0?g.pulse.toFixed(1)+'s':'震退');
 $('push').classList.toggle('ready',g.pulse===0);put('buildLabel',touchUI&&kit?g.slot===1?'拆除':'旋转':g.slot===1?'武器':'搭建');
 const preview=g.rest>0&&g.phase==='alarm';
 $('warning').hidden=!(g.alarmTime>0||preview);$('warning').classList.toggle('red',preview||!!g.boss);
 put('warningName',preview?g.activeChampion[1]+' 即将出现  '+ceil(g.rest):g.alarm||'');
 put('warningDetail',preview?(g.dragonWave?'沉钟倒下 · 抬头看  ':'首领预警  /  ')+bearing(...g.bossPos)+' · '+round(hypot(c.x-g.bossPos[0],c.z-g.bossPos[1]))+' 米':g.alarmDetail||'');
 if(calm){
   put('nextWave',challengeLabel(g));
   $('nextWave').classList.toggle('imminent',!g.touring&&g.nextIn!=null&&g.nextIn<=5);
 }
 const shortcut=StreetHud.shortcut;
 let line='';
 if(freeCursor)line='鼠标已释放';
 else if(kit)line=touchUI?'点地面搭建 · 可叠放':'左键搭建　右键拆除　1 返回武器';
 else if(vehicle?.rig&&vehicle.support===3)line=touchUI?'推拉摇杆调油门　↑ / 降 升降':'W / ↑ 加速　S 减速　松手保持　A / D 转向　空格 / C 升降'+shortcut('ride','降落','　');
 else if(vehicle?.rig&&vehicle.support===2&&!vehicle.wyrm)line=touchUI?'摇杆飞行　松手悬停　↑ / 降 控制高度':'W / ↑ 起飞加速　松手悬停　空格 / C 升降'+shortcut('ride','降落','　');
 else if(vehicle)line=touchUI?flying?'摇杆驾驶　↑ / 降 控制高度':vehicle.rig?'摇杆驾驶 · 右侧按键离开':'':(flying?'W / ↑ 加速　S 减速　A / D 转向　空格 / C 升降　X 视角':'W / ↑ 加速　A / D 转向　X '+(vehicle.jinjiang?(modeCam?'跟船':'船上'):(modeCam?'车外':'车内'))+'视角')+shortcut('ride','离开','　');
 else if(sea)line='G 调度载具　N 返回外港　M 城市地图';
 else if(Online.active)line=padActive||Online.arena&&!touchUI?'P 手机'+shortcut('ride',boardingVerb(boardingTarget())||'上车','　')+'　M 地图　I 装备':'';
 else if(calm&&g.touring)line=window.parkLanguage.en&&(touchUI||padActive)?'Map · Choose a street to drive':touchUI?'点地图选路 · 自驾漫游':'M 地图选路'+shortcut('ride','上车',' · ')+' · Z 漫游飞行';
 else if(calm&&g.done===0)line=touchUI?'点挑战提前开战':'WASD 移动'+shortcut('ride','上车','　')+'　M 地图　J 提前开战';
 else if(g.stage<8)line=touchUI?$('aimTouch').hidden?'左侧摇杆移动，拖动转向 · 按住准星攻击':'左侧摇杆移动 · 拖动瞄准 · 右手开火':'WASD 移动　按住左键攻击　R 装填　Q 震退';
 else if(neighbor?.rescuedDown>0)line=shortcut('main','救援 '+NeighTalk.nickname(neighbor));
 else if(buddy)line='同行援护 · '+buddy.name+shortcut('main','道别','　');
 else if(nearCar)line=shortcut('ride',boardingVerb(boardingTarget())||'上车');
 else if(neighbor)line=shortcut('main','邀请 '+NeighTalk.nickname(neighbor)+' 同行');
 else if(g.rides.some(Boolean))line='G 载具调度　T 龙泉山　N 外港　H 操作';
 else line='按住 Shift 跑步'+shortcut('main','邀请同行','　')+'　H 操作';
 if(!freeCursor&&vehicle&&typeof FlightPark!=='undefined')line=FlightPark.hint?.(vehicle)||line;
 let prompt=promptText(g,line);
 // The basketball score panel includes its own aim and release controls.
 if(shootout&&prompt===courtHint())prompt='';
 if(touchUI&&vehicle?.parkId&&prompt===line&&!freeCursor)prompt='';
 if(touchUI&&nearCar&&!vehicle&&/^F (驾驶|接管|抢车|坐车|骑车)　/.test(prompt)){
    prompt='点'+UI.original($('mobBoard'))+'　'+prompt.slice(prompt.indexOf('　')+1)
 }
 if(touchUI&&innerWidth<390&&prompt==='摇杆飞行　松手悬停　↑ / 降 控制高度')prompt='松手悬停　↑ 升　降落';
 const anchored=StreetHud.action(g);
 // Keep time-critical instructions, including takeover, rescue and sports.
 // Permanent key references live on the actual HUD controls.
 if(!Online.arena&&!race&&!padActive&&(!touchUI||!vehicle)&&!player.stool&&!Takeover.active()&&!inBreak(player)&&
    !isPlacing(g)&&!player.swim&&!player.fly&&!shootout&&
    (anchored||freeCursor||prompt===line||g.slot===4&&!g.orbMode||/^(左键试射重炮|左键制造漩涡|火力全开　I|木方块　左键|点地面放置木块|点准星制造漩涡)/.test(prompt)||/^[EFRTG] (接管|驾驶|抢车|坐车|骑车|邀请|打招呼)/.test(prompt)))prompt='';
 // Station hints live in the contextual panel. Clear a street action
 // before laying out the belt so its empty background never survives.
 if(anchored&&touchUI||typeof Subway!=='undefined'&&Subway.active()||typeof RiverSport!=='undefined'&&RiverSport.active())prompt='';
 // At the pot the projected button already shows the D-pad direction.
 // Keep the belt available for other actions and for off-screen tables.
 if(anchored&&padActive&&prompt?.startsWith(shortcut('main',useVerb.hotpot)+'　')&&
    !$('streetAction').hidden&&$('streetAction').dataset.action==='main')prompt='';
 if(prompt&&!player.stool&&/¥|金币|coins/.test(prompt))ItemPrice.stall('promptBar',prompt,nearestStop(),g);
 else put('promptBar',prompt);
 actorSpeech();
 put('centerTip',now<until?(timedHint?notice:''):g.pickFor>0?g.pickup:g.streak>=3&&g.chainEnd>now?g.streak+' 连击':'');
 put('supportNews',g.tipLeft>0?g.lastSupport:'');
 put('rarity',g.buff>0?'强化弹  +45%   '+ceil(g.buff)+'s':g.espresso>0?'咖啡 +28%　'+ceil(g.espresso)+'s':'');
 put('surge',touchUI&&!playing(g)?'':floodLabel(c));
 raceHud();if(typeof RideEvents!=='undefined')RideEvents.hud();
 put('legendHint',!sea&&g.time<20?'● 敌对　◆ 同伴　● 市民':'');
 Leisure.card();fitActionPrompt();
 if(Online.active)FieldNet.hud(g);
 StreetHud.location(g,c,trial,streetName);
 impactReadout(g);drawMarkers()
}
