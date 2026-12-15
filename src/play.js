// ─── play.js ───
const blockSet=[['木方块',51,0xffdfad]];
let blockID=0,zone='town',startTime=0,pulseTick=0,hitTick=0,tipTime=0,plusUntil=0,coachIndex=0,allDone=false,placeHint=null;
const tasks=[
 ['打穿园区外墙','对准左前方 D 区办公楼',()=>houses[0]?.all.some(o=>o.type==='wall'&&o.dead)],
 ['卷起街头碎块','用漩涡击中楼体或路面',()=>stats.swirls>0],
 ['推倒一栋楼','连续破坏同一层的承重结构',()=>stats.toppled>0],
 ['打开泄洪缺口','前往大坝，击穿闸门中下部',()=>stats.holes>0&&flowPeak>0],
 ['抢车驶过长街','抢一辆有司机的车，行驶 60 米',()=>stats.jacked>0&&stats.meters>=60],
 ['近身击退行人','靠近行人，使用拳击',()=>stats.punch>0],
 ['搭建临时掩体','在任意表面放置 5 块方块',()=>stats.placed>=5],
 ['送同伴一程','招呼同伴上车，行驶 12 米后下车',()=>stats.rides>0],
 ['修补泄洪坝','选搭建，对准水流源头修补闸门',()=>stats.fixed>=1&&out<.05]
];
const badgeDone=new Set();
function toast(text,life=2.2){
 notice=text;until=now+life;
}
// One rolling readout for a chain. Simulation time keeps the gauge in sync through slow motion.
let streakSum=0,streakSeen=0,streakFrame=0,streakMoment=-99,streakCaption='',streakLabelTill=-1;
function award(base,desc){
 combo=sim<comboUntil?min(9.9,combo+.13):1;comboUntil=sim+3.21;
 const n=round(base*combo);score+=n;high=max(high,score);
 if(guard){
  if(combo===1){streakSum=streakSeen=0;streakLabelTill=-1}
  streakSum+=n;streakMoment=sim;
  const structure=desc.includes('失稳')||desc.includes('坍塌');
  if(structure||sim>streakLabelTill){
   streakCaption=desc;if(structure)streakLabelTill=sim+1.34;
  }
 }
 $('plus').textContent=desc+'  +'+n.toLocaleString('en-US');plusUntil=now+1.62;
}
function checkGoals(){
 if(guard)return;

 let count=0;
 tasks.forEach(([name,tip,check],i)=>{
   if(!check())return;count++;
   if(badgeDone.has(i))return;
   badgeDone.add(i);score+=1000;sfx('chime');toast('达成 · '+name+'  +1,000');
 });
 let i=tasks.findIndex(a=>!a[2]());
 if(zone==='dam'&&!badgeDone.has(3))i=3;
 if(zone==='dam'&&badgeDone.has(3)&&!badgeDone.has(8))i=8;
 if(zone==='tower'&&!badgeDone.has(2))i=2;
 if(vehicle&&!badgeDone.has(4)&&stats.jacked>0)i=4;
 if(!vehicle&&tool===2&&!badgeDone.has(6)&&i!==8)i=6;
 if(!vehicle&&tool===3&&!badgeDone.has(5))i=5;
 if(race){
  put('goalIndex','环城挑战  '+(race.index+1)+' / '+route.length);
  put('goalTitle',vehicle?'穿过金色光环':'上车继续挑战');
  put('goalTip',vehicle?((race.started?race.time.toFixed(1)+' 秒  ·  ':'')+'距下一个光环 '+round(hypot(vehicle.x-route[race.index][0],vehicle.z-route[race.index][1]))+' 米'):'靠近车辆，接管驾驶');return;
 }
 put('goalIndex','街区挑战   '+count+' / '+tasks.length);
 put('goalTitle',i<0?'全项达成':tasks[i][0]);put('goalTip',i<0?'打开挑战，试试环城计时':tasks[i][1]);
}
function choose(id){
 if(guard){beltPick([0,3,1,4][id]);return}

 if(vehicle)return;
 lifting=.78;tool=id;cool=0;sfx('click');tipTime=now+4;syncUI()
}
function put(k,t){let a=$(k);if(a.textContent!==t)a.textContent=t}
// Vehicle telemetry is in metres per second. Sideways motion counts in a slide.
function vehicleSpeed(c){return c.rig?abs(c.sp||0):hypot(c.sp||0,c.slip||0)}
function speedKmh(mps){return round(mps*3.6)}
function reverseGear(c){return c.sp<=-.5/3.6}
function syncUI(){
 $('hud').classList.toggle('touch',touchUI);
 $('hud').hidden=!!director||mutedUI;
 $('demoBar').hidden=!director||!!director?.cinema;
 $('tools').hidden=!!vehicle;$('drive').hidden=!vehicle;
 syncLook();
 $('interact').hidden=!vehicle&&!nearCar;
 $('talk').hidden=!neighbor&&!buddy&&!vehicle;
 $('context').hidden=$('talk').hidden&&$('interact').hidden;
 const action=vehicle?'下车':nearCar?.driver?'抢车':'上车';
 if(touchUI){let f=vehicle&&!guard?'冲刺':'<svg><use href="#i-aim"/></svg>';if($('fireTouch').dataset.typ!==String(!!vehicle)){$('fireTouch').dataset.typ=String(!!vehicle);$('fireTouch').innerHTML=f;$('leap').innerHTML=vehicle?'手刹':'<svg><use href="#i-up"/></svg>'}}
 const talk=vehicle?(neighbor&&!vehicle.passenger&&abs(vehicle.sp)<5.5?'接人':'鸣笛'):buddy?'道别':'招呼';
 for(const k of ['actionText','mobBoard'])put(k,action);
 for(const k of ['talkText','mobTalk'])put(k,talk);
 put('blockname',tool===2?blockSet[blockID][0]:'搭建');
 document.querySelectorAll('[data-tool]').forEach((b,i)=>b.classList.toggle('on',tool===i));
 $('descend').hidden=vehicle?!(vehicle.rig&&vehicle.support>=2):!player.fly;
 for(let s of ['town','dam','tower'])$(s).classList.toggle('active',s===zone);if(guard)syncGuard();
}
function drawHUD(){
 if(viewer||gate==='home')return;if(guard)return drawBattleHUD();

 if(director){
   put('chapter',director.label);$('demoProgress').style.width=min(100,director.t/demoLength*100)+'%';return;
 }
 if(mutedUI)return;
 const c=vehicle||player,ax=c.x,az=c.z;
 const lookout=abs(az+115)<26&&abs(ax+120)<40;
 zone=lookout?'tower':az<DZ-16&&abs(ax)<48?'dam':abs(ax)<29&&abs(az)<30?'town':'';
 if(frame%5===1||frame<3){checkGoals();closestActors();syncUI()}
 let message='';
 if(vehicle){
   const v=speedKmh(vehicleSpeed(vehicle));
   put('speed',String(v).padStart(3,'0'));put('gear',reverseGear(vehicle)?'R':v>0?'D':'P');$('rpm').style.width=min(100,v/1.19)+'%';
   message=touchUI&&vehicle.rig&&typeof RigRide!=='undefined'?RigRide.hint(vehicle):vehicle.rig?(rigs[vehicle.support].name+' · 耐久 '+ceil(vehicle.hull)+(vehicle.support>=2?'　空格上升 / C 下降':'')+'　E 离开'):vehicle.passenger?vehicle.passenger.name+(vehicle.trip>12?'  ·  下车完成接送':'  ·  再开 '+ceil(12-vehicle.trip)+' 米'):touchUI?'摇杆转向 · 向上推过边缘加速':'W / S 加减速　空格 手刹　点击破坏　X 视角';
   if(typeof FlightPark!=='undefined')message=FlightPark.hint?.(vehicle)||message;
 }else if(tool===2&&zone==='dam'&&out>0)message='对准缺口修补坝面 · 也可在下游筑墙';
 else if(tool===2)message=touchUI?'点按叠放木块 · 缺口可补坝':'左键搭建　右键拆除　准星瞄准缺口补坝';
 else if(tool===3)message=touchUI?'靠近行人点击出拳':'靠近行人按 F 或点击出拳';
 else if(player.fly)message=touchUI?'上升或下降 · 双击上升键着陆':'空格 上升　C 下降　Z 退出飞行';
 else if(player.swim)message='水流会把你推走 · 可以游向岸边';
 else if(tool===1)message=touchUI?'点击目标 · 卷起碎块再释放':'瞄准后按左键 · 卷起碎块再释放';
 else if(now-startTime<16||now<tipTime)message=touchUI?'拖动转向 · 点按破坏':'WASD 移动　鼠标转向　左键破坏　H 操作';
 else if(zone==='dam'&&out>0)message='来水 '+round(out)+' m³/s  ·  库水位 '+pool.toFixed(1)+' m';
 else if(mouseMode&&armed)message='左键破坏　右键聚焦　H 操作';
 if(freeCursor&&mouseMode)message='可以点击界面按钮';
 put('teach',message);put('score',String(score).padStart(6,'0').replace(/\B(?=(\d{3})+(?!\d))/g,','));
 put('combo',combo>1.05&&comboUntil>sim?'× '+combo.toFixed(1)+'  连锁':'');
 if(now>plusUntil)put('plus','');
 put('announce',now<until?notice:'');
 const depth=currentAt(ax,az).h;
 $('gauge').hidden=zone!=='dam'&&!(depth>.27&&out>0);
 if($('gauge').hidden){put('weirText','');put('surgeText','')}else{put('weirText',out>=1?'流量 '+round(out)+' m³/s':pool<.6?'水库见底':stats.holes?'来水已截断':'闸门完好');put('surgeText','库水位 '+pool.toFixed(1)+' m');$('poolBar').style.width=(pool/17.94*100)+'%'}
 put('modes',[slow?'慢动作 ×0.26':'',player.fly?'飞行':'',depth>.26?'水深 '+depth.toFixed(1)+' m':''].filter(Boolean).join('   /   '));
 put('zone',placeName(c));
 $('cross').classList.toggle('confirm',hitTick>now);
 $('cross').style.opacity=aiming?'.63':'1';
 actorSpeech();if(!touchUI)mapHUD(ax,az,vehicle?driveCam:player.a);
}
const mapC=$('map').getContext('2d');
function mapHUD(x,z,a){
 const g=mapC;g.clearRect(0,0,348,348);g.save();g.translate(174,174);
 let scale=guard?(vehicle?(vehicle.rig?.77:1.32):2.07):vehicle||race?1.46:2.18;
 g.scale(scale,scale);g.rotate(-a);g.translate(-x,-z);
 g.fillStyle='#163d56';g.fillRect(x-380,z-380,760,760);
 g.drawImage(chartTexture,west,north,mapW,mapH);if(x<west+180/scale)Peak.radar(g);g.fillStyle='#c1cfcb';g.fillRect(-36,DZ-61,72,2.5);
 g.fillStyle='#194d60';g.fillRect(-39,DZ-119,78,57);
 drawCityRadar(g,x,z,scale);
 if(getMapPin()&&!StreetNav.blocked())RouteLine.stroke(g,scale,RouteLine.update(),false);
 if(flooding){g.fillStyle='#4eccf488';for(let i=0;i<NX;i+=3)for(let j=0;j<NZ;j+=3)if(H2O[i+j*NX]>.13)g.fillRect(i-99,j+DZ-61,3.16,3.16)}
 g.fillStyle='#f3e5ca';
 for(let c of cars)if(!c.dead&&c!==vehicle){g.save();g.translate(c.x,c.z);g.rotate(-c.a);g.fillStyle=c===nearCar?'#ffbd33':'#e3f0ef';g.fillRect(-.94,-1.86,1.88,3.72);g.restore()}
 for(let n of crowd)if(!n.seated){g.fillStyle=n.follow?'#51ffd2':'#c5d9d3';g.beginPath();g.arc(n.x,n.z,n.follow?1.46:.68,0,TAU);g.fill()}
 const pin=(ix,iz,c)=>{
  const d=max(1,hypot(ix-x,iz-z)*scale/146);
  g.save();g.translate(x+(ix-x)/d,z+(iz-z)/d);g.rotate(a+PI/4);g.fillStyle=c;g.fillRect(-2.28,-2.28,4.56,4.56);g.strokeStyle='#fff8';g.lineWidth=.51;g.strokeRect(-2.28,-2.28,4.56,4.56);g.restore()
 };
 if(race)mapRace(g,scale,pin);else if(getMapPin()&&!StreetNav.blocked())pin(getMapPin().a,getMapPin().b,'#ffcb35');else if(z<DZ+45)pin(0,DZ-59,'#49edff');
 if(guard)plotEnemies(g,x,z,scale);g.restore();g.save();g.translate(174,174);
 g.font='bold 23px Arial';g.fillStyle='white';g.textAlign='center';g.fillText('N',-149*sin(a),-149*cos(a)+7);
 g.beginPath();g.moveTo(0,-22);g.lineTo(15.5,15);g.lineTo(0,9);g.lineTo(-15.5,15);g.closePath();g.lineWidth=4;g.strokeStyle='#162531';g.stroke();g.fillStyle='#ffbf37';g.fill();g.restore();
}
function centerSight(){return sight(W*.5,H*.5)}
function sight(x,y){
 const p=V(x/W*2-1,1-y/H*2,.15).unproject(camera).sub(camera.position).normalize();
 return scanRay(camera.position,p,153)
}
const blockUnit=1;
function adjacent(hit){
 const o=hit.o;if(!o?.draw||hit.d>44||o.type==='car'||o.type==='citizen')return null;
 const n=hit.n,g=blockUnit,half=g*.5,p=hit.p;
 let x=round(p.x),z=round(p.z),y=floor(p.y)+half;
 if(o.type==='block'){x=o.x+g*n.x;y=o.y+g*n.y;z=o.z+g*n.z}
 else if(n.y>.86||o.type==='pave')y=(o.type==='pave'||o.terrain?groundAt(x,z,p.y+.128):p.y)+half;
 else if(n.y<-.86)y=p.y-half;
 else if(abs(n.x)>.7)x=p.x+Math.sign(n.x)*half;
 else if(abs(n.z)>.7)z=p.z+Math.sign(n.z)*half;
 if(x<worldLeft||x>east||z<north||z>south||y>530||y<Peak.floorY+.49)return null;
 if(abs(player.x-x)<.83&&abs(player.z-z)<.83&&player.y<y+.494&&player.y+1.65>y-.495)return null;
 if(obAt(x,y-.487,z,.484,.979,.014))return null;
 for(const c of cars)if(!c.dead&&abs(c.y+c.def.h*.5-y)<c.def.h*.5+.49&&abs(c.x-x)<(abs(cos(c.a))*c.def.w+abs(sin(c.a))*c.def.d)*.5+.43&&abs(c.z-z)<(abs(sin(c.a))*c.def.w+abs(cos(c.a))*c.def.d)*.5+.43)return null;
 return V(x,y,z);
}
function recycleWood(){
 if(blocks.length<144&&stat.mesh.count<stat.cap-744)return;
 const torn=new Set(blocks.filter(o=>o.dead));if(!torn.size)return;
 for(const b of torn)for(const r of b.draw)if(r.B===stat&&r.k>=0){
    stat.epoch[r.k]++;stat.returned.push(r.k);r.k=-1
 }
 const prune=arr=>{let n=0;for(let o of arr)if(!torn.has(o))arr[n++]=o;arr.length=n};
 const touched=new Set();
 for(let b of torn)for(let x=floor((b.x-.5)*.25);x<=floor((b.x+.5)*.25);x++)for(let z=floor((b.z-.5)*.25);z<=floor((b.z+.5)*.25);z++)touched.add(cellID(x,z));
 for(let k of touched)if(grid.has(k)){let arr=grid.get(k);prune(arr);if(!arr.length)grid.delete(k)}
 prune(parts);prune(blocks);stat.changed=true
}
function makeBlock(hit,remove=false){
 if(remove){
   const o=hit.o;if(!o||!o.draw)return;
   if(o.type==='block')explodePiece(o,hit.p,2.71,false,true);else strain(hit.p,.81,3.2,true);
   bedDirty=shadowDirty=true;sfx('bonk');return;
 }
 const p=adjacent(hit);
 if(!p){toast('对准地面或方块的空闲一侧',1.15);return}
 if(blocks.length%48===0||stat.mesh.count>=stat.cap-480)recycleWood();
 if(!roomForBuild(1)){toast('本区空间已满 · 拆掉一些后可继续');return}
 let [,t,c]=blockSet[blockID];
 const o=piece(null,'block',p.x,p.y,p.z,blockUnit-.003,blockUnit-.003,blockUnit-.003,c,t);blocks.push(o);bedDirty=shadowDirty=true;
 stats.placed++;award(51,'搭建');sfx('place');ring(p,1.39,0xffcd83,.24);lifting=.46;
}
function useAt(x,y,alt=false){
 if(race?.cup)return;
 if(Subway.active())return;
 if(typeof courtKey==='function'&&shootout&&!alt)return releaseBall();
 if(guard&&!paused&&!director&&!gate&&cool<=0){
   if(vehicle?.wyrm)return Firefriend.breathe(vehicle,x,y);
   if(vehicle&&typeof specialAction==='function'&&specialAction(x,y))return;
   if(!vehicle&&isPlacing(guard))return placeItem(placementRay(guard),alt);
   if(OrbTeam.held())return OrbTeam.cast(x,y);
   if(!vehicle&&!alt&&Angling.click(x,y))return;
   if(guard.slot===2)return novaFire(x,y);
   if(tool===0||vehicle)return fireGuard(x,y)
 }

 if(cool>0||paused||director)return;
 if(vehicle){const ray=sight(x,y);castPulse(ray.p,0,5.25,!ray.o);cool=.61;return}
 const r=sight(x,y);
 if(tool===3){bop(r.o?.type==='citizen'?r.o:null);cool=.32;return}
 if(tool===2){if(!alt&&patchDam(x,y,r)){cool=.24;return}makeBlock(r,alt);cool=.19;return}
 // The vortex can also be cast into empty space. Only an actual contact
 // in the game world creates the pull, including in third person.
 castPulse(r.p.clone(),tool,5.25,!r.o||!inPlaySpace(r.p));
 cool=tool===0?.42:guard&&!guard.rushMode?3.02:.95;
}
function inPlaySpace(p){
 return p.y<=525&&p.y>=Peak.floorY-.12&&p.x>=worldLeft-6&&p.x<=east+8&&p.z>=north-6&&p.z<=south+8
}
// The first stretch is exactly on the cursor. Only distant game effects
// bend. Sample the same curve for the voxel contacts and for the trail.
function fallFX(d,weight){
 const q=max(0,d-82)/140;
 return q*q*weight
}
function curveFX(d,u,weight){return fallFX(d,weight)*u-fallFX(d*u,weight)}
function gameCast(o,dir,limit,weight=0,size=0,actors=true,multi=false){
 const hits=[],seen=new Set();
 let offset=0,start=o,wall;
 do{
    const end=weight?min(limit,offset?offset+29:82):limit;
    const goal=o.clone().addScaledVector(dir,end);
    goal.y-=fallFX(end,weight);
    const segment=goal.clone().sub(start),length=segment.length();
    if(length<=.0001)break;
    segment.multiplyScalar(1/length);
    wall=scanRay(start,segment,length,actors);
    for(const h of hitRay(start,segment,wall.d,size)){
       if(h.d>wall.d||seen.has(h.n))continue;
       h.d=offset+h.d/length*(end-offset);
       if(h.d>limit||!inPlaySpace(h.p))continue;
       seen.add(h.n);hits.push(h)
    }
    wall.d=offset+wall.d/length*(end-offset);
    if(wall.o&&!inPlaySpace(wall.p))wall.o=null;
    if(wall.o||hits.length&&!multi||end===limit)break;
    start=goal;offset=end
 }while(offset<limit);
 return {wall,hits}
}
function fadeCast(origin,p,color,weight,span,travel=.5){
 // Never dispatch impact callbacks for scenery beyond the action radius.
 flying.push({origin:origin.clone(),p:p.clone(),t:travel,travel,pure:true,color,weight,span});
}
function castPulse(p,kind=0,radius=5.25,pure=false){
 const origin=V(.36,-.28,.15).unproject(camera).sub(camera.position).normalize().multiplyScalar(.72).add(camera.position);
 const span=p.distanceTo(origin),travel=clamp(span/95,.041,.615);
 if(pure)fadeCast(origin,p,toolColors[kind],0,span,travel);
 else flying.push({origin,p,t:travel,travel,kind,radius});
 sfx('pulse');kick=.95
}
function flyEffects(t){
 for(let i=flying.length-1;i>=0;i--){
   const a=flying[i];a.t-=t;
   if(a.pure){
      if(a.t<=-.21)flying.splice(i,1);
      continue
   }
   if(a.t>0)continue;
   flying.splice(i,1);if(a.nova)novaImpact(a);else if(a.kind===1)singularity(a.p);else detonate(a.p,a.radius);
   hitTick=now+.245
 }
}
function drawPulses(){
 for(const a of flying){
   const r=clamp(1-a.t/a.travel),l=max(.001,a.p.distanceTo(a.origin)),span=a.span??l,weight=a.weight||0;
   const fade=clamp((a.t+.21)/.123),color=a.color??toolColors[a.kind];
   const count=min(22,ceil(r*l/.127));
   for(let i=0;i<count;i++){
      const u=max(0,r-.118*i/l),k=.19*(1-i/count)*fade;
      vw.lerpVectors(a.origin,a.p,u);vw.y+=curveFX(span,u,weight);
      frag.add(trs(m1,vw.x,vw.y,vw.z,k,k,k),i===0?0xf8feff:color,7)
   }
   vw.lerpVectors(a.origin,a.p,r);vw.y+=curveFX(span,r,weight);
   billboard(vw.x,vw.y,vw.z,(a.pure?1.82:1.21)*fade,color,.81*fade,3)
 }
}
function travel(key,quiet=false){
 if(director)endDemo();if(vehicle)board();cancelInput();
 if(race?.cup)GrandPrix.quit(false);
 if(race){race=null;toast('离开赛道 · 环城挑战已结束')}
 if(buddy){buddy.follow=false;buddy=null}
 const spots={town:[courtStart.x,.06,courtStart.z,courtStart.a,courtStart.p],dam:[-11.25,5.02,DZ-35.71,.441,.081],tower:[gx(35,878),0,gz(35,354),-1.116,.484]};
 let [x,y,z,a,p]=spots[key];
 
 const o=player;Object.assign(o,{x,z,a,p,fly:false,y:max(y,floorAt(x,.1,z),currentAt(x,z).h),vy:0,vx:0,vz:0,swim:false,ground:false});
 if(key!=='town')o.y=max(.08,y,currentAt(x,z).h+.18);
 if(key==='dam'){o.y=5.02;o.fly=true}
 if(key!=='town'&&tool>1){tool=0;lifting=.81}
 o.speed=o.step=0;restorePerspective(null);zone=key;cool=0;shaking=0;kick=0;mutedUI=false;
 driveCam=o.a;reflectDirty=true;tipTime=now+3;viewCamera(.076);checkGoals();
 if(!quiet){toast(key==='town'?'软件园 D 区':key==='dam'?'都江堰 · 已悬停，瞄准闸门':'希顿国际广场 · 拆除底部支撑');sfx('click')}
 closestActors();syncUI();
}
// Home only animates the camera and mascots. Admit the first player into the
// untouched district instead of building the whole city again on a click.
let initialTownSeed=null;
function restart(silent=false,fromLobby=false){
 pin=-1;atlasTime=-1;lastArrival=0;RouteLine.reset();libre.ready.fill(0);

 PlazaFlocks.reset();Shatter.reset();BrokenRim.reset();resetDiving();cancelInput();director=null;GrandPrix.reset();race=null;mutedUI=false;now=max(0,now);sim=0;frame=0;slow=false;cool=0;shaking=kick=0;blockID=0;tool=0;
 combo=1;score=0;comboUntil=until=plusUntil=hitTick=-1;zone='town';startTime=now;
 fires.length=0;sayWho=null;talkEnd=-1;badgeDone.clear();for(let a of allEffects)a.length=0;clearPiles();
 stats={fixed:0,broken:0,holes:0,toppled:0,swirls:0,jacked:0,entered:0,punch:0,greet:0,placed:0,meters:0,races:0,rides:0,crash:0,maxSpeed:0};
 if(typeof StreetTrophy!=='undefined')StreetTrophy.reset();
 uniforms.fire.value.w=uniforms.blue.value.w=0;
 if(fromLobby&&initialTownSeed!==null){
  seed=initialTownSeed;shadowDirty=reflectDirty=true;
  for(const batch of groups)if(batch.drawn)batch.changed=true
 }else{
  resetWorld();initialTownSeed=seed
 }
 clearFlow();initPlayer();initActors();GrandPrix.park();closestActors();
 $('slow').classList.remove('active');put('gear','P');put('speed','000');$('gauge').hidden=true;put('weirText','');put('surgeText','');viewCamera(.076);syncUI();checkGoals();
 if(!silent){toast('街区已重建',1.47);sfx('click')}
}

