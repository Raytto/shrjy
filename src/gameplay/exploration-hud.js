// Vehicle telemetry is in metres per second. Sideways motion counts in a slide.
function vehicleSpeed(c){return c.rig?abs(c.sp||0):hypot(c.sp||0,c.slip||0)}
function speedKmh(mps){return round(mps*3.6)}
function reverseGear(c){return c.sp<=-.5/3.6}
function syncUI(){
 if(typeof SceneKeys!=='undefined')SceneKeys.invalidate();
 $('hud').classList.toggle('touch',touchUI);
 RoadTouch.sync();
 $('hud').hidden=!!director||mutedUI;
 $('demoBar').hidden=!director||!!director?.cinema;
 $('tools').hidden=!!vehicle;$('drive').hidden=!vehicle;
 syncLook();
 $('interact').hidden=!vehicle&&!nearCar;
 $('talk').hidden=!neighbor&&!buddy&&!vehicle;
 $('context').hidden=$('talk').hidden&&$('interact').hidden;
 const action=vehicle?'下车':boardingVerb(boardingTarget())||'载具';
 if(touchUI){let f=vehicle&&(!guard||raceDriving())?'油门':'<svg><use href="#i-aim"/></svg>';const status=vehicle?f:'foot';if($('fireTouch').dataset.typ!==status){$('fireTouch').dataset.typ=status;$('fireTouch').innerHTML=f;$('leap').innerHTML=vehicle?'手刹':'<svg><use href="#i-up"/></svg>'}}
 const talk=vehicle?(neighbor&&!vehicle.passenger&&abs(vehicle.sp)<5.5?'接人':'鸣笛'):buddy?'道别':'招呼';
 for(const k of ['actionText','mobBoard'])put(k,action);
 for(const k of ['talkText','mobTalk'])put(k,talk);
 put('blockname',tool===2?blockSet[blockID][0]:'搭建');
 document.querySelectorAll('[data-tool]').forEach((b,i)=>b.classList.toggle('on',tool===i));
 $('descend').hidden=vehicle?!(vehicle.rig&&vehicle.support>=2):!player.fly&&!player.swim;
 for(let s of ['town','ridge','tower'])$(s).classList.toggle('active',s===zone);if(guard)syncGuard();
}
function drawHUD(){
 if(viewer||gate==='home')return;if(guard&&!director)return drawBattleHUD();

 if(director){
   put('chapter',director.label);$('demoProgress').style.width=min(100,director.t/demoLength*100)+'%';return;
 }
 if(mutedUI)return;
 const c=vehicle||player,ax=c.x,az=c.z;
 const lookout=abs(az+115)<26&&abs(ax+120)<40;
 zone=lookout?'tower':atLongquanView(c)?'ridge':abs(ax)<29&&abs(az)<30?'town':'';
 if(frame%5===1||frame<3){checkGoals();closestActors();syncUI()}
 let message='';
 if(vehicle){
   const v=speedKmh(vehicleSpeed(vehicle));
   put('speed',String(v).padStart(3,'0'));put('gear',reverseGear(vehicle)?'R':v>0?'D':'P');$('rpm').style.width=min(100,v/1.19)+'%';
   message=touchUI&&vehicle.rig&&typeof RigRide!=='undefined'?RigRide.hint(vehicle):vehicle.rig?(rigs[vehicle.support].name+' · 耐久 '+ceil(vehicle.hull)+(vehicle.support>=2?'　空格上升 / C 下降':'')+'　E 离开'):vehicle.passenger?vehicle.passenger.name+(vehicle.trip>12?'  ·  下车完成接送':'  ·  再开 '+ceil(12-vehicle.trip)+' 米'):touchUI?'':'W 加速　S / ↓ 脚刹，停稳倒车　空格 手刹　点击破坏　X 视角';
   if(typeof FlightPark!=='undefined')message=FlightPark.hint?.(vehicle)||message;
 } else if(tool===2)message=touchUI?'点地面搭建 · 可叠放':'左键搭建　右键拆除　可叠放木块';
 else if(tool===3)message=touchUI?'靠近行人点击出拳':'靠近行人按 F 或点击出拳';
 else if(player.fly)message=touchUI?'上升或下降 · 双击上升键着陆':'空格 上升　C 下降　Z 退出飞行';
 else if(player.swim)message=swimmingHint();
 else if(tool===1)message=touchUI?'点击目标 · 卷起碎块再释放':'瞄准后按左键 · 卷起碎块再释放';
 else if(now-startTime<16||now<tipTime)message=touchUI?'拖动转向 · 点按破坏':'WASD 移动　鼠标转向　左键破坏　H 操作';
 else if(zone==='ridge')message='龙泉山 · G318 观景台';
 else if(mouseMode&&armed)message='左键破坏　右键聚焦　H 操作';
 if(freeCursor&&mouseMode)message='可以点击界面按钮';
 put('teach',message);put('score',String(score).padStart(6,'0').replace(/\B(?=(\d{3})+(?!\d))/g,','));
 put('combo',combo>1.05&&comboUntil>sim?'× '+combo.toFixed(1)+'  连锁':'');
 if(now>plusUntil)put('plus','');
 put('announce',timedHint&&now<until?notice:'');
 const depth=currentAt(ax,az).h;
 put('modes',[slow?'慢动作 ×0.26':'',player.fly?'飞行':'',depth>.26?'水深 '+depth.toFixed(1)+' m':''].filter(Boolean).join('   /   '));
 put('zone',placeName(c));
 $('cross').classList.toggle('confirm',hitTick>now);
 actorSpeech();if(!touchUI||frame%3===0)mapHUD(ax,az,vehicle?driveCam:player.a);
}
const mapC=UI.canvas($('map').getContext('2d')),mapNorth=$('mapNorth');
function mapBase(g,x,z,scale){
 g.fillStyle='#263f43';g.fillRect(x-460,z-460,920,920);
 g.fillStyle='#245273';g.fillRect(CDTerrain.left,seaStart,CDTerrain.right-CDTerrain.left,south-seaStart);
 CityChart.draw(g,x,z,250/scale,250/scale,scale);
 SouthLakes.draw(g,x,z,scale,500,500);CDRoads.drawMap(g,x,z,scale,500,500);
 if(x<west+250/scale)Peak.radar(g,x,z,250/scale,250/scale);
 Longquan.radar(g,x,z,250/scale);
 drawCityRadar(g,x,z,scale);
 SportsHalls.drawMap(g,x,z,scale,500,500);
 Circuits.radar(g,x,z,scale);
}
// Build only the local terrain and street paths while the renderer links
// the scene. Routes, actors, markers and the live compass stay untouched.
function warmMapBase(){
 const {x,z}=StreetStart.spawn||player;
 if(!CDTerrain.inBounds(x,z)||document.hidden)return;
 const canvas=document.createElement('canvas');canvas.height=canvas.width=348;
 const g=canvas.getContext('2d');if(!g)return;
 const saved=seed;
 try{g.translate(174-x,174-z);mapBase(g,x,z,1)}finally{seed=saved;canvas.width=0}
}
function mapHUD(x,z,a){
 const g=mapC;g.clearRect(0,0,348,348);g.save();g.translate(174,174);
 let scale=guard?(vehicle?(vehicle.rig?.77:1.32):2.07):vehicle||race?1.46:2.18;
 const practice=Circuits.practice();
 if(!race&&!practice&&(!guard||!playing(guard)))scale=vehicle?(vehicle.rig?.64:.82):1.09;
 if(practice)scale=practice===Circuits.kart?2.88:clamp(1.29-abs(vehicle.sp)*.008,.657,1.29);
 g.scale(scale,scale);g.rotate(-a);g.translate(-x,-z);
 mapBase(g,x,z,scale);
 const dst=getMapPin(),guided=dst&&!StreetNav.blocked();
 if(guided)RouteLine.stroke(g,scale,RouteLine.update(),false);
 g.fillStyle='#f3e5ca';
 for(let c of cars)if(!c.dead&&c!==vehicle){g.save();g.translate(c.x,c.z);g.rotate(-c.a);g.fillStyle=c===nearCar?'#ffbd33':'#e3f0ef';g.fillRect(-.94,-1.86,1.88,3.72);g.restore()}
 for(const n of crowd)if(!n.seated){
   const p=n.streetDown?.alarmed?n.streetDown:n;
   if(p.hidden)continue;
   g.fillStyle=n.follow?'#51ffd2':'#c5d9d3';g.beginPath();g.arc(p.x,p.z,n.follow?1.46:.68,0,TAU);g.fill()
 }
 let way=null;
 const pin=(ix,iz,c)=>{
  const range=hypot(ix-x,iz-z)*scale;
  // Only a destination goes on the compass. Keep the race ghost on
  // the original canvas along with the route and nearby landmarks.
  const ghost=c==='#b1a6ff';
  if(!ghost&&range>152){way={x:ix,z:iz,ink:c};return}
  const d=ghost?max(1,range/146):1;
  g.save();g.translate(x+(ix-x)/d,z+(iz-z)/d);g.rotate(a+PI/4);g.fillStyle=c;g.fillRect(-2.28,-2.28,4.56,4.56);g.strokeStyle='#fff8';g.lineWidth=.51;g.strokeRect(-2.28,-2.28,4.56,4.56);g.restore()
 };
 if(race)mapRace(g,scale,pin);else if(guided)pin(dst.a,dst.b,'#ffcb35');
 g.restore();g.save();g.translate(174,174);
 AtlasMarks.mini(g,x,z,a,scale);
 if(guard){
   g.save();g.scale(scale,scale);g.rotate(-a);g.translate(-x,-z);
   plotEnemies(g,x,z,scale);g.restore()
 }
 StreetHud.mini(g,x,z,a,scale,way);
 mapNorth.style.setProperty('--bearing',a+'rad');
 g.beginPath();g.moveTo(0,-22);g.lineTo(15.5,15);g.lineTo(0,9);g.lineTo(-15.5,15);g.closePath();g.lineWidth=4;g.strokeStyle='#162531';g.stroke();g.fillStyle=Online.active&&!Online.arena?'#77fa97':'#ffbf37';g.fill();
 // Mask the completed map once. Clipping the live canvas with a rounded
 // DOM parent makes some compositors stall when the HUD first appears.
 g.globalCompositeOperation='destination-in';
 g.beginPath();g.arc(0,0,174,0,TAU);g.fillStyle='#fff';g.fill();g.restore();
}
