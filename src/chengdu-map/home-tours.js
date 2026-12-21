// A private guide uses the live street wardrobe and the usual third-person camera.
let guided=null;
const touring=()=>!!guided;
function endTour(){guided?.panel?.remove();guided=null}
const tourOpen={
 fuqin:'抚琴这套位置巴适！楼下买个锅盔，转过身就能开饭。',
 xiangnian:'香年这间讲究一步到位。闹钟一响，三步洗脸，五步到冰箱。',
 yuanda:'远大这面窗把锦江借来当壁画，水费还不用您掏。',
 yintai:'嚯哟，这个客厅开卡丁车都没问题！记到哈，过弯莫刮花茶几。',
 luhu:'这套麓湖的风景不收门票。早上看湖，晚上数倒影。',
 parkc:'园区 C 区，通勤靠两条腿。再也找不到堵车迟到的借口咯！',
 xidun:'希顿这间窗子正对城景，晚上天府大道给您点一排氛围灯。',
 royal:'皇庭这套最安逸，钟楼当手表，皇庭里当自家食堂。'
};
const pitches={
 客厅:['这沙发往下一陷，老板喊您加班都弹不起来！','电视摆到这个距离，看球您就是主教练。'],
 观景厅:['光这面窗，成都的晚霞就够演一季连续剧。','客厅摆四桌麻将还有过道。邻居喊小点声要听哈。'],
 厨房:['这儿一口锅炒回锅肉，隔壁提前三分钟摆好碗。','灶台离冰箱近，菜还没想好，手已经拿到二荆条。'],
 卧室:['这床一躺，周五眨个眼就到周一，睡眠质量相当可以。','把手机放远点，早起还顺便健个身。'],
 主卧:['大床两边都留了过道，半夜偷吃锅盔不用跨栏。','主卧带套卫，早上再也不用拿号排队。'],
 客卧:['亲戚住这间，怕就怕过了年还舍不得走。','客卧旁边就是卫生间，起夜省两百步。'],
 卫生间:['洗完澡对镜一笑，今天又是春熙路最靓的仔。','莫看这间不大，淋浴声一响，这就是个人演唱会。'],
 书房:['这边适合安静读书，那边适合假装安静读书。','书房有两间，开会一间，打游戏换一间。'],
 餐厅:['这桌子整顿火锅，鸳鸯锅和九宫格都坐得下。','过年摆一桌，最后上桌的总算不用端碗坐门口。'],
 露台:['把盖碗茶泡起，这个位置可以坐到太阳下班。','这儿晒被子，被子都要发朋友圈。'],
 过道:['这条动线巴适，朋友来了不用穿过卧室找客厅。','跟我慢慢走，走到哪儿介绍到哪儿，不收步数费。'],
 储物间:['行李箱都能在这儿排排坐，换季莫得压力。','这间拿来收快递纸箱，收满之前记得卖哈。']
};
function roomName(h,p){
 const x=p.x-h.x,z=p.z-h.z,u=x*h.c+z*h.s,v=z*h.c-x*h.s;
 if(u>2)return '过道';
 if(h.id==='xiangnian'){
   const X=3.83-v,Z=u+3.33;
   return X<0?'过道':Z>3.42&&X<4.75?X<2.47?'卫生间':'厨房':X>4.92?'卧室':'客厅'
 }
 if(h.id==='yintai'){
   const X=910+86*v,Z=384+86*(1.94-u);
   if(Z<942){
     if(X<790)return '客卧';
     if(X<940)return Z<796?'卫生间':'过道';
     if(Z<554||Z<618&&X<1135)return '露台';
     if(X<1135)return '厨房';
     return Z<746?'储物间':'卫生间'
   }
   if(X<788&&Z<1204)return '书房';
   if(X<727&&Z<1494)return '卫生间';
   if(X<776&&Z>=1494&&Z<1965)return '主卧';
   if(X<750&&Z>=1965)return '书房';
   if(Z>1934)return '观景厅';
   return Z>1104&&Z<1612?'餐厅':'过道'
 }
 return v>4.57?'露台':u< -6.81&&v>1.55?'卫生间':u< -4.27?'卧室':v< -2.31?'厨房':'客厅'
}
function guideClear(h,x,z){
 return !blocked(x,h.y+.046,z,.247,1.72,.25)&&abs(floor(x,h.y+.046,z,.246)-h.y)<.1
}
function makeGuide(h,p){
 const n={id:97741,styleId:97741,type:'citizen',x:p.x,y:h.y+.045,z:p.z,a:0,
   jobStyle:0,step:0,tilt:0,speed:0,wave:1,down:0,look:0,phase:1.26,variant:1,palette:0x1c6578};
 // In the studio, a wide offset puts the agent behind the galley jamb.
 // Keep the bedroom vista clear and leave the agent beside the sofa.
 const offsets=h.id==='xiangnian'?[-.245,.287,-.18,.19,-.38,.38]:[-.55,.55,-.36,.36,-.89,.89,1.25,-1.25,2.41,-2.41];
 for(const d of [2.88,2.53,2.19,1.71,1.14,.807]){
   for(const k of offsets){
     const a=p.yaw+k,x=p.x+d*sin(a),z=p.z-d*cos(a);
     if(!guideClear(h,x,z)||!guideClear(h,(p.x+x)*.5,(p.z+z)*.5))continue;
     n.x=x;n.z=z;n.a=Math.atan2(p.x-x,p.z-z);return n
   }
 }
 return n
}
function tour(id){
 endTour();
 const h=get(id),p=arrival(id);
 if(!h||down(h)||!p)return;
 const panel=document.createElement('aside'),body=document.createElement('div');
 const by=document.createElement('strong'),voice=document.createElement('div'),stop=document.createElement('button');
 panel.id='estateGuide';
 panel.style.cssText='position:fixed;left:50%;top:calc(env(safe-area-inset-top) + clamp(42px,8.6vh,81px));transform:translateX(-50%);display:flex;align-items:center;gap:10px;width:min(475px,66vw);padding:7px 11px;border-radius:15px;border:1px solid #ffe7b44d;background:#142734eb;box-shadow:0 4px 14px #00112340;box-sizing:border-box;color:#fff;line-height:1.42;font-size:clamp(11px,1.9vh,14px);z-index:14;pointer-events:none';
 by.style.cssText='color:#ffe1a3;font-size:.91em';
 voice.style.cssText='text-wrap:pretty';
 stop.style.cssText='background:#d3f7ea;color:#105947;border:none;flex-shrink:0;padding:8px;border-radius:10px;font-size:.93em;pointer-events:auto;cursor:pointer';
 stop.type='button';stop.textContent='结束带看';stop.onclick=endTour;
 stop.onpointerdown=e=>e.stopPropagation();
 by.textContent='房产中介 · 小谭　'+h.name;voice.textContent=tourOpen[id];
 body.append(by,voice);panel.append(body,stop);document.body.append(panel);
 guided={h,voice,panel,by,actor:makeGuide(h,p),room:roomName(h,p),time:0,next:6,changed:0,spoken:{},trail:[p],online:Online.active}
}
function visitStep(dt){
 if(player&&guard)checkGravity();
 if(!guided||!dt)return;
 const g=guided,h=g.h,n=g.actor;
 if(!player||!guard||guard.ended||vehicle||down(h)||g.online!==Online.active||
    abs(player.y-h.y)>2.4||hypot(player.x-h.x,player.z-h.z)>25){endTour();return}
 g.panel.style.display=gate||paused?'none':'flex';
 g.time+=dt;n.wave=max(0,n.wave-dt);
 const trail=g.trail,tail=trail[trail.length-1];
 if(hypot(tail.x-player.x,tail.z-player.z)>.19&&guideClear(h,player.x,player.z)){
   trail.push({x:player.x,z:player.z});if(trail.length>70)trail.shift()
 }
 let d=hypot(n.x-player.x,n.z-player.z);
 while(trail.length>1&&hypot(n.x-trail[0].x,n.z-trail[0].z)<.18)trail.shift();
 const t=trail[0],r=hypot(n.x-t.x,n.z-t.z);
 n.speed=0;
 if(trail.length>1&&d>2.06&&r>.04){
   const s=min(.175,r,dt*min(6.7,d*1.68));
   const x=n.x+(t.x-n.x)*s/r,z=n.z+(t.z-n.z)*s/r;
   if(guideClear(h,x,z)){
     n.a=Math.atan2(x-n.x,z-n.z);n.x=x;n.z=z;n.speed=s/dt;n.step+=s*3.13
   }else if(trail.length>1)trail.shift()
 }else n.a=Math.atan2(player.x-n.x,player.z-n.z);
 const room=roomName(h,player);
 if(room!==g.room){g.room=room;g.changed=g.time;g.next=min(g.next,g.time+1.21)}
 if(g.time<g.next||g.time-g.changed<.62)return;
 const i=g.spoken[room]||0;
 g.by.textContent='小谭带看 · '+room+'　'+h.name;g.voice.textContent=pitches[room][i%2];
 g.spoken[room]=i+1;g.next=g.time+9;n.wave=1.24
}
let supported=null,falling=null;
function checkGravity(){
 const p=player,g=guard;
 if(g.ended||vehicle||p.fly||p.swim||Online.arena){
   supported=falling=null;return
 }
 if(supported&&(supported.player!==p||supported.session!==g))supported=falling=null;
 if(supported&&down(supported.h)){
   const {h}=supported;
   if(p.stool?.p?.home===h.id)standUp(true);
   playingTV.delete(h.id);
   if(!Online.active&&abs(supported.y-p.y)<1.25)falling=supported;
   supported=null
 }
 if(falling){
   const f=falling;
   if(Online.active||f.player!==p||f.session!==g||sim-f.time>20||hypot(f.x-p.x,f.z-p.z)>37){falling=null;return}
   if(!p.ground||f.y-p.y<3.5)return;
   falling=null;
   const hit=min(320,Math.round((f.y-p.y-3)*2.45)),shield=min(hit,g.ward);
   g.ward-=shield;g.hp=max(0,g.hp-hit+shield);
   g.hurt=.62;g.lastHit=g.time;g.received+=hit;
   sfx('bonk',.64);shaking=max(shaking,.087);
   if(g.hp>0){toast('楼体倒塌 · 摔伤 −'+hit);return}
   const dist=h=>hypot(p.x-h.x,p.z-h.z);
   g.estateWard=HospitalNet.local.reduce((a,b)=>!a||dist(b)<dist(a)?b:a,null);
   g.from='collapse';g.ended='lost';return
 }
 if(p.y<3.5||p.y>175||!p.ground&&!p.stool){supported=null;return}
 for(const h of config){
   const dx=p.x-h.x,dz=p.z-h.z;
   if(abs(dx)>23||abs(dz)>23||p.y>h.y+5.5||down(h))continue;
   const u=dx*h.c+dz*h.s,v=dz*h.c-dx*h.s;
   if(u>9.51||u<(h.id==='yintai'?-22.47:-9.51)||abs(v)>7.69)continue;
   if(!supported||supported.h!==h)supported={h,player:p,session:g};
   supported.x=p.x;supported.y=p.y;supported.z=p.z;supported.time=sim;
   return
 }
 supported=null
}
function renderGuide(){
 if(guided&&guided.actor&&player&&!vehicle)personMesh(guided.actor)
}
