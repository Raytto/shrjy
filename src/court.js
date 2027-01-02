// B7-B8 campus court & three courts in the riverside recreation grounds.
const extraCourts=[],extraGoalEnds=[],guiGoalEnds=[],courts=[],courtSites=[
 [35,1204,983,'软件园 B 区',0],
 [35,1553,1059,'桂龙公园 · 北场',1],
 [35,1553,1087,'桂龙公园 · 中场',1],
 [35,1553,1115,'桂龙公园 · 南场',1],
 [27,310,507,'菁蓉汇 · 北场',0],
 [27,310,535,'菁蓉汇 · 南场',0],
 [27,628,491,'天府街坊',1],
 [27,604,644,'五街运动场',0],
 [27,1608,692,'软件园 D7 南侧球场',0,true],
 [48,1611,891,'桂溪东园 · 草坪球场',0]
];
const hoopRadius=.285;
function pitchDesign([ref,U,V,title,orange,vertical=false]){
 const r=refPoints[ref][2];
 const W=vertical?14:24,D=vertical?24:14;
 plantYard(ref,U-W,V-D,U+W,V+D,({box,circle,path,g,v,radar})=>{
   const uv=(x,z)=>vertical?[U-z/r,V+x/r]:[U+x/r,V+z/r];
   const panel=(x,z,w,d,c)=>box(...uv(x,z),(vertical?d:w)/r,(vertical?w:d)/r,c);
   const ring=(x,z,R,c,pen=0)=>circle(...uv(x,z),R/r,R/r,c,0,pen/r);
   const white='#f2ecdc',surface=vertical?'#2e8760':orange?'#46494b':'#48796f',co=vertical?'#cf573c':orange?'#e78638':'#b56a56';
   panel(0,0,33.49,19.88,radar?'#a87b53':surface);
   if(radar)return;
   const line=(x,z,X,Z,w=.1)=>path(white,w/r,uv(x,z),uv(X,Z));
   line(0,-7.5,0,7.5);ring(0,0,1.82,white,.096);
   for(let s of [-1,1]){
     panel(11.13*s,0,5.74,4.89,co);
     ring(8.215*s,0,1.81,white,.096);
     line(-14,7.5*s,14,7.5*s);
     line(s*14,-7.5,s*14,7.5);
     line(s*14,-2.45,s*8.21,-2.45);line(s*8.21,-2.45,s*8.21,2.45);
     line(s*14,2.45,s*8.21,2.45);
     const arc=[];
     for(let j=0;j<=48;j++){
        const a=HPI-PI*j/48;
        arc.push(uv(s*(12.443-cos(a)*6.73),sin(a)*6.73))
     }
     path(white,.106/r,uv(14*s,6.73),...arc,uv(14*s,-6.73));
     line(s*12.68,-.92,s*12.68,.92);
     for(let a of [-1,1])for(let j=0;j<4;j++)line(s*(9.2+j*1.13),a*2.45,s*(9.2+j*1.13),a*2.75,.079)
   }
 },2)
}
for(let c of courtSites)pitchDesign(c);
function attachHoop(c,s){
 const x=c.x+12.407*s,z=c.z,y=3.05,u=x+s*2.746;
 const turn=c.vertical?-HPI:0,pos=(x,z)=>turn?[c.x+c.z-z,c.z+x-c.x]:[x,z];
 const [px,pz]=pos(u,z);
 const pole=piece(null,'hoop',px,1.729,pz,.333,3.458,.47,0x25282a,4,0,turn,1,1,1,street);
 const B=(X,Y,Z,W,H,D,c,t=4,a=0,p=0,j=0)=>{
   const [xx,zz]=pos(X,Z);
   form(pole,xx,Y,zz,W,H,D,c,t,a+turn,p,j,1,1,1,street)
 };
 B(u,.146,z,.819,.271,.926,0x30393c);
 B(u,1.014,z,.478,1.864,.615,c.orange?0xcd632d:0x3e5479);
 B(u-s*1.049,3.515,z,2.381,.128,.136,0x20292c);
 B(u-s*.733,3.064,z,1.776,.105,.113,0x2a3436,4,0,0,-s*.537);
 const back=x+.39*s;
 B(back,3.481,z,.103,1.24,1.966,0x697f8b,6);
 for(let flip of [-1,1]){
   B(back,3.481+.62*flip,z,.175,.075,2.047,0x26333a);
   B(back,3.481,z+.98*flip,.174,1.299,.071,0x26333a);
   B(back-.069*s,3.306+.236*flip,z,.062,.047,.712,0xf6f5ef);
   B(back-.069*s,3.306,z+.337*flip,.062,.488,.054,0xf6f5ef)
 }
 B(back-.112*s,y,z,.231,.079,.163,0xc6441c);
 for(let k=0;k<14;k++){
    const a=k*TAU/14;
    B(x+sin(a)*hoopRadius,y,z+cos(a)*hoopRadius,.145,.046,.043,0xeb5326,4,a);
    if(k%2===0)B(x+sin(a)*.226,2.868,z+cos(a)*.226,.018,.39,.021,0xfafbf5,4,a,.354)
 }
 const [hx,hz]=pos(x,z);
 return {x:hx,y,z:hz,s,pole,back:turn?c.z+back-c.x:back,vertical:c.vertical}
}
function hangCourts(){
 courts.length=0;
 for(const [ref,U,V,title,orange,vertical] of courtSites){
   const [x,z]=gp(ref,U,V);
   const c={x,z,title,orange,vertical,high:0,hoops:[]};
   c.hoops=[attachHoop(c,-1),attachHoop(c,1)];courts.push(c)
 }
 courts.push(...extraCourts);
 for(const c of courts){c.axisX=c.vertical?0:1;c.axisZ=c.vertical?1:0}
 // The landmark is built once, before placeSteps clears the local courts.
 // Append it last to keep the existing atlas IDs and reset only the scores.
 if(typeof CDPlaces!=='undefined')for(const s of CDPlaces.sites)if(s.basketCourts){
   for(const c of s.basketCourts)courts.push({...c,high:0})
 }
 if(typeof CDPlaces!=='undefined'&&typeof Tennis!=='undefined')for(const s of CDPlaces.sites){
   for(const c of s.tennisCourts||[])Tennis.add(c.x,c.z,c.a,'电子科大清水河',c.net).floorY=.108
 }
 if(typeof startPitchPlay==='function')startPitchPlay();
 if(typeof shotReset==='function')shotReset()
}
// Five throws. A shot is an actual ballistic arc, with a damped backboard and rim rebound.
// Hold to build and release power. The shot direction follows the actual look angles.
let shootout=null;
const basketModel=(()=>{
 const node=document.createElement('canvas');node.width=512;node.height=256;
 const g=node.getContext('2d');
 g.fillStyle='#ee7929';g.fillRect(0,0,512,256);
 for(let y=4;y<256;y+=6)for(let x=2;x<512;x+=6){
   g.fillStyle=(x+y)%12?'#bf541b':'#f89744';g.beginPath();g.arc(x+(y%4),y,1.677,0,TAU);g.fill()
 }
 g.strokeStyle='#351f18';g.lineWidth=5.88;g.beginPath();
 for(let i=0;i<=4;i++)g.moveTo(128*i,0),g.lineTo(128*i,256);
 for(let s of [-1,1]){
   g.moveTo(0,128+43*s);
   for(let k=0;k<=512;k+=4)g.lineTo(k,128+s*(48+28*cos(k*PI/128)))
 }
 g.moveTo(0,128);g.lineTo(512,128);g.stroke();
 const surf=new T.CanvasTexture(node),geom=new T.SphereGeometry(1,18,12);
 const mats=new T.MeshStandardMaterial({map:surf,roughness:.78,metalness:0});
 const make=()=>{const m=new T.Mesh(geom,mats);m.visible=false;return m};
 const air=new T.ShaderMaterial({uniforms:{rubber:{value:surf}},
 vertexShader:'varying vec2 st;varying vec3 n;void main(){st=uv;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform sampler2D rubber;varying vec2 st;varying vec3 n;void main(){vec3 a=normalize(n);vec3 al=texture2D(rubber,st).rgb;float l=max(dot(a,normalize(vec3(-.5,.86,.42))),0.);gl_FragColor=vec4(al*(.69+.4*l)+vec3(.097,.045,.016)*pow(1.-max(.0,a.z),2.),1.);}'});
 const held=make(),loose=[];
 function fit(n){while(loose.length<n){const ball=new T.Mesh(geom,air);loose.push(ball);ball.visible=false;scene.add(ball)}}
 hands.add(held);
 return {held,loose,fit}
})();
function shotReset(){
 shootout=null;basketModel.held.visible=false;
 for(let m of basketModel.loose)m.visible=false
}
function liveHoop(h){return !h.pole.dead&&!h.pole.falling}
function onCourt(c,x,z,extra=0){
 const dx=x-c.x,dz=z-c.z;
 // The narrow gaps between the school courts are walkways. Only expand
 // the original street courts, which have clear run-off space.
 return abs(dx*c.axisX+dz*c.axisZ)<(c.halfLength??14.23+extra)&&
   abs(dz*c.axisX-dx*c.axisZ)<(c.halfWidth??7.82+extra)
}
function activeCourt(extra=0){
 if(!guard||vehicle||player.fly||player.swim||player.stool||player.y>2.443||player.y<-.75||race||guard.ended)return null;
 if(Online.active&&!Online.arena&&(!Online.connected||!Online.me?.hp||Online.me.activity))return null;
 for(const c of courts){
   if(!onCourt(c,player.x,player.z,extra)||!c.hoops.some(liveHoop))continue;
   if(c.courtY!=null&&Online.active&&Online.arena)continue;
   return c
 }
 return null
}
function hoopChoice(c){
 const h=c.hoops;
 if(h.length===1)return h[0];
 const look=c.axisX*sin(player.a)-c.axisZ*cos(player.a),xx=(player.x-c.x)*c.axisX+(player.z-c.z)*c.axisZ;
 const side=abs(look)>.37?(look>0?1:0):xx>0?1:0;
 return liveHoop(h[side])?h[side]:h[1-side]
}
function hoopFace(c){
 const h=hoopChoice(c),x=h.x-player.x,z=h.z-player.z,d=max(1,hypot(x,z));
 player.a=atan2(x,-z);player.p=clamp(atan2(h.y+1.24-player.y-1.67,d),-.11,.49);
 viewChanged=true
}
// Aim and release are world-space inputs. The hoop is a collision target only.
function courtLaunch(q){
 const h=hoopChoice(q.c),dist=hypot(h.x-player.x,h.z-player.z);
 const elevation=clamp(.694+player.p*.82,.25,1.38);
 const value=(1-cos(q.clock*PI/2.17))*.5, speed=4.1+14.6*value;
 const si=sin(player.a),co=cos(player.a),vx=sin(player.a)*speed*cos(elevation),vz=-co*speed*cos(elevation);
 const vy=sin(elevation)*speed, g=10.74, y=player.y+1.863;
 const target=(vy+sqrt(vy*vy+2*g*max(.14,y-player.y-.135)))/g;
 return {x:player.x+si*.49,y,z:player.z-co*.49,vx,vy,vz,g,h,target,dist,value,elevation,
   elapsed:0,rim:0,board:0,hit:false,resolved:false}
}
function arcPoint(b,t){
 return V(b.x+b.vx*t,b.y+(b.vy-.5*b.g*t)*t,b.z+b.vz*t)
}
function courtKey(mobile=false,source='KeyE'){
 if(shootout){if(!mobile)chargeBall(source);return true}
 if(Tennis.open())return true;
 if(typeof RiverSport!=='undefined'&&RiverSport.serve())return true;
 if(typeof nearPitchBall==='function'&&nearPitchBall())return shootFootball();
 return startBasket(activeCourt(.47),mobile,source)
}
function basketVerb(){return window.parkLanguage.en?'Shoot hoops':'开始投篮'}
function basketTouch(){
 const c=activeCourt(.47);
 if(!c||blip(player,c)>2.85||shootout)return;
 const ground=c.courtY??groundAt(c.x,c.z,.48);
 return {id:c,kind:'basket',points:[{x:c.x,y:ground+.158,z:c.z,r:.144,ringY:ground,ringR:.96}],
   act(){if(startBasket(c,true)){syncUI();return true}return false}}
}
// The ball at centre court is an invitation for each visitor. No shared
// seat, owner, claim or entry fee is attached to the court or the ball.
function startBasket(c,mobile=false,source='KeyE'){
 if(!c||shootout||gate||paused||hudPause||viewer||director||!guard||guard.awaitStart||
    guard.hp<=0||player.down||activeCourt(.47)!==c)return false;
 shootout={c,clock:0,age:0,tries:0,hits:0,score:0,chain:0,report:'',msg:0,b:null,hold:''};
 hoopFace(c);sfx('chime',.49);handFire=false;fireKey=false;
 if(!mobile&&!padActive)chargeBall(source);
 return true
}
function chargeBall(source){
 const q=shootout;
 if(!q||q.hold||q.b||gate||paused||hudPause||!guard||freeCursor||director)return;
 q.clock=0;q.hold=source;q.msg=0;handFire=fireKey=false
}
function cancelCourtCharge(){
 if(shootout){shootout.clock=0;shootout.hold=''}
}
function releaseBall(source){
 const q=shootout;
 if(!q||q.hold!==source)return;
 const b=courtLaunch(q),time=q.clock;
 cancelCourtCharge();
 if(time<.105||q.b||gate||paused||hudPause||!guard||freeCursor||director||activeCourt(1.36)!==q.c)return;
 q.b=b;q.tries++;q.msg=0;cool=.25;sfx('swing',.381);
 if(Online.active&&!Online.arena)Online.basket?.launch(q.c,b)
}
function drawCourtArc(q){
 if(!q||q.b||director||viewer||mutedUI)return;
 const b=courtLaunch(q),n=clamp(ceil(b.target*17),16,60);
 if(modeCam!==0){
    const m=basketModel.loose[courts.indexOf(q.c)];
    if(m){m.position.set(b.x,b.y-.27+.31*b.value,b.z);m.scale.setScalar(.144);m.rotation.set(.41,.2,q.clock);m.visible=true}
 }
 if(!q.hold)return;
 // 3D markers share the same integration as the ball until the first rebound.
 for(let i=1;i<=n;i++){
    const p=arcPoint(b,b.target*i/n);
    const size=i===n?.114:.046+.0044*min(i,12);
    drops.add(trs(m1,p.x,p.y,p.z,size,size,size,.3),i%5===0||i===n?0xffb126:0xfff5bd,7)
 }
}
function judgeThrow(q,b,ok){
 if(b.resolved)return;
 b.resolved=true;b.hit=ok;q.msg=1.3;
 if(ok){
   const pts=b.dist>=(q.c.three??6.73)?3:2;
   q.hits++;q.chain++;q.score+=pts;globalThis.parkTap?.unlock('basket');
   q.report=window.parkLanguage.en?(b.board?'Bank shot':b.rim?'Bounced in':'Swish')+'  +'+pts+' pts':
      (b.board?'擦板':b.rim?'颠进了':'空心')+'　+'+pts+' 分';
   if(guard){
      guard.baskets=(guard.baskets||0)+1;
      guard.basketBest=max(guard.basketBest||0,q.score);
      guard.basketChain=max(guard.basketChain||0,q.chain);
      if(pts===3)guard.threes=(guard.threes||0)+1
   }
   if(q.score>q.c.high)q.c.high=q.score;
   ring(V(b.h.x,b.h.y+.077,b.h.z),1.48,0xffbc43,.394);
   sfx('chime',.78);award(102*pts,'球场 · 进球')
 }else{q.report='差一点';q.chain=0}
}
// The owner and spectators integrate separate balls against the same rim.
// Only the local five-shot session can score, play sounds or award a bonus.
function stepBasket(c,b,t,q=null){
 function resolve(hit){
   if(q)judgeThrow(q,b,hit);
   else{b.resolved=true;b.hit=hit}
 }
 b.elapsed+=t;
 const h=b.h,radius=h.radius??hoopRadius,live=liveHoop(h);
 if(!live&&!b.resolved)resolve(false);
 const count=max(1,ceil(t/.00751)),step=t/count;
 for(let k=0;k<count;k++){
   const old=b.y;
   b.x+=b.vx*step;b.z+=b.vz*step;b.y+=b.vy*step-b.g*step*step*.5;b.vy-=b.g*step;
   const dx=b.x-h.x,dz=b.z-h.z,d=hypot(dx,dz);
   if(!b.resolved&&old>=h.y&&b.y<h.y&&d<radius-.074)resolve(true);
   if(!b.hit&&live){
     // Reflect only the velocity normal to the board, at any court angle.
     const speed=b.vx*c.axisX+b.vz*c.axisZ;
     if(abs(b.x*c.axisX+b.z*c.axisZ-h.back)<.176&&speed*h.s>0&&
        abs(dx*c.axisZ-dz*c.axisX)<1&&b.y>2.974&&b.y<4.182){
       b.vx-=1.586*speed*c.axisX;b.vz-=1.586*speed*c.axisZ;b.vy*=.887;b.board++;if(q)sfx('bonk',.27)
     }
     const edge=d-radius,dy=b.y-h.y,r=hypot(edge,dy);
     if(r<.128&&d>.01&&(!b.rim||b.elapsed-b.rim>.179)){
       const nx=dx/d*edge/max(.01,r),ny=dy/max(.01,r),nz=dz/d*edge/max(.01,r),dp=nx*b.vx+ny*b.vy+nz*b.vz;
       if(dp<0){b.vx-=1.535*dp*nx;b.vy-=1.535*dp*ny;b.vz-=1.535*dp*nz;b.rim=b.elapsed;if(q)sfx('bonk',.302)}
     }
   }
   const gy=(c.courtY!=null&&onCourt(c,b.x,b.z)?c.courtY:max(-.39,groundAt(b.x,b.z,b.y+.41)))+.135;
   if(b.y<gy&&b.vy<0){
     if(!b.resolved)resolve(false);
     b.y=gy;b.vy*=-.578;b.vx*=.748;b.vz*=.748;
     if(q&&abs(b.vy)>.73)sfx('bonk',.175)
   }
 }
 if(!b.resolved&&b.elapsed>b.target+.82)resolve(false);
}
function courtTick(t){
 if(typeof RiverSport!=='undefined')RiverSport.tick(t);
 if(typeof stepPitchBall==='function')stepPitchBall(t);
 const q=shootout;if(!q)return;
 q.age+=t;q.msg-=t;
 if(activeCourt(1.36)!==q.c||director||guard.hp<=0){
   shootout=null;cool=.19;handFire=false;
   if(!director)toast(q.tries?(window.parkLanguage.en?'Off court · '+q.score+' pts':'离开球场　'+q.score+' 分'):'已收起篮球',1.3);
   return
 }
 const b=q.b;
 if(!b){if(q.hold)q.clock+=t;return}
 stepBasket(q.c,b,t,q);
 if(b.elapsed>b.target+1.03){
    q.b=null;q.clock=0;q.msg=0;
    if(q.tries>=5){
       const first=q.score>0&&guard&&!guard.hoopReward;
       if(first){guard.hoopReward=true;guard.maxWard+=5;guard.ward=min(guard.maxWard,guard.ward+20)}
       toast(window.parkLanguage.en?q.hits+' / 5 made · '+q.score+' pts'+(first?' · Max shield +5':' · Best '+q.c.high+' pts'):
         '五球结束　'+q.hits+' / 5 命中　'+q.score+' 分'+(first?'　护盾上限 +5':'　最佳 '+q.c.high+' 分'),3.04);
       shootout=null;sfx('chime',.67);cool=.23;handFire=fireKey=false
    }
 }
}
function drawBalls(){
 Tennis.markers();
 if(typeof RiverSport!=='undefined')RiverSport.draw();
 basketModel.fit(courts.length);
 if(typeof drawPitchBall==='function')drawPitchBall();
 for(let i=0;i<courts.length;i++){
    const c=courts[i],m=basketModel.loose[i];
    m.visible=false;
    if(blip(camera.position,c)>110||!c.hoops.some(liveHoop))continue;
    const b=shootout?.c===c?shootout.b:null;
    if(shootout?.c===c&&!b)continue;
    const x=b?b.x:c.x,z=b?b.z:c.z,y=b?b.y:(c.courtY??groundAt(x,z,.48))+.158;
    m.position.set(x,y,z);m.scale.setScalar(.144);m.rotation.set(.426,b?b.elapsed*3.15:1,b?b.elapsed*8.86:.17);
    m.visible=true;
    if(!b&&blip(player,c)<42&&guard)ringFloorCross(c)
 }
 drawCourtArc(shootout)
}
function ringFloorCross(c){
 InteractFX.ball(c)
}
function courtHint(){
 const key=typeof SceneKeys==='undefined'?'E':SceneKeys.label('main','E');
 if(Tennis.near())return window.parkLanguage.en?(touchUI?'Tap Tennis':key+'  Play tennis'):(touchUI?'点网球':'按 '+key+' 打网球');
 if(typeof RiverSport!=='undefined'&&RiverSport.near())return RiverSport.hint();
 if(typeof nearPitchBall==='function'&&nearPitchBall()){
   if(!touchUI)return '瞄准球门　'+key+' 射门，抬头挑射';
   if(padActive)return '瞄准球门　点射门';
   if(typeof BallTouch!=='undefined'&&BallTouch.aiming())return '';
   return window.parkLanguage.en?'Tap ball · Drag to aim':'轻点踢球 · 拖动定向'
 }
 if(shootout)return touchUI?'拖动瞄准 · 长按投篮后松手':'移动鼠标瞄准 · 换工具或离场结束';
 const c=activeCourt(.47);
 if(!c||!key||guard.awaitStart||player.down)return '';
 const en=window.parkLanguage.en;
 return (padActive?'→ ':touchUI?(en?'Tap ':'点击'):(en?'Press ':'按 ')+key+' ')+basketVerb()+(en?' · Five shots':'　五球挑战')
}
function courtHud(){
 if(typeof RiverSport!=='undefined')RiverSport.hud();
 const q=shootout;
 if(!q){
   if(vehicle||race||player.fly||!guard||guard.ended)return;
   let n=0;
   const here=activeCourt(.47);
   for(const c of courts)if((c.courtY==null||!here||c===here)&&blip(player,c)<38&&c.hoops.some(liveHoop)&&abs(c.z-player.z)<25){
     if(here===c&&typeof StreetHud!=='undefined'&&StreetHud.showsBasket?.(c))continue;
     const p=projected(c.x,1.08,c.z);
     if(p.in&&(!n||blip(player,c)<11)){worldText('五球挑战',p.x,p.y,'#ffcd6b',13);n++}
   }
   return
 }
 const d=pen,en=window.parkLanguage.en,compact=H<=500,w=min(compact?clamp(W*.5-145,162,258):304,W-24),h=compact?54:66;
 // On a phone the rim can be only a few pixels above the equipment belt.
 const x=compact?max(10,W*.5-w-28):(W-w)*.5,y=compact?max(52,H*.2):min(H-142,H*.74);
 d.save();
 d.fillStyle='#0d1829e6';d.beginPath();d.roundRect(x,y,w,h,10);d.fill();
 const {h:hoop,dist,elevation,value}=q.b||courtLaunch(q);
 const p=projected(hoop.x,hoop.y+.979,hoop.z);
 if(p.in&&dist<32)worldText((dist>=(q.c.three??6.73)?'三分':'两分')+'  '+dist.toFixed(1)+' m',p.x,p.y-8,'#ffe598',13);
 d.lineWidth=1;d.textBaseline='middle';
 d.textAlign='left';d.fillStyle='#ffcb47';
 d.font='800 14px "Microsoft YaHei UI",Arial,sans-serif';
 const attempt=min(5,q.tries+(q.b?0:1));
 d.fillText(en?'Shot '+attempt+' / 5':'第 '+attempt+' / 5 球',x+13,y+(compact?13:17));
 d.textAlign='right';d.fillStyle='#fff8ed';
 d.fillText(en?q.score+' pts · '+q.hits+' made':q.score+' 分　'+q.hits+' 中',x+w-13,y+(compact?13:17));
 const u=x+14,L=w-28,v=y+(compact?24:30);
 if(!q.b){
   d.fillStyle='#536078';d.fillRect(u,v,L,7);
   if(q.hold){
     d.fillStyle='#ffbd43';d.fillRect(u,v,L*value,7);
     d.fillStyle='#fff2d2';d.fillRect(u+L*value-1.5,v-2,3,11)
   }
 }else{
   for(let k=1;k<=5;k++){d.fillStyle=k>q.tries?'#435268':'#ffbb3f';d.fillRect(u+(k-1)*L/5,v,L/5-3.1,5.24)}
 }
 d.textAlign='center';d.fillStyle=q.msg>0?'#ffcd65':'#e3ecf9';d.font='700 13px "Microsoft YaHei UI",Arial,sans-serif';
 const how=en?(padActive?'Aim with RS · Hold RT and release':touchUI?'Drag to aim · Hold Shoot and release':'Aim with mouse · Hold E or LMB and release'):
   padActive?'右摇杆瞄准　按住 RT 蓄力，松开投篮':touchUI?'拖动瞄准　长按投篮后松手':'移动鼠标瞄准　按住 E 或左键蓄力，松手投篮';
 const str=q.msg>0?q.report:q.b?'球在空中':q.hold?'仰角 '+Math.round(elevation*180/PI)+'°　力度 '+Math.round(value*100)+'%　松手投篮':how;
 d.fillText(str,x+w*.5,y+(compact?43:51),w-17);d.restore()
}
function handBall(){
 const q=shootout,ball=basketModel.held;
 const h=H/W,y=q.b?min(1,q.b.elapsed*3.23):0;
 if(q.b&&y>=.99)return;
 for(let k of handMeshes)k.count=0;
 hcam.aspect=W/H;hcam.updateProjectionMatrix();
 const swing=q.b?sin(y*PI):0,a=min(.23,.154/h+.047),v=-.154-.019*sin(q.clock*6.33)+swing*.135-y*.07;
 ball.visible=!q.b;
 ball.position.set(a,v,-.576);ball.rotation.set(.68,-.132,-.425+q.clock*.067);ball.scale.setScalar(.122);
 for(let i of [-1,1]){
    const x=a+i*.109;
    for(let [dx,dy,dz,w,H,D,c,t] of [[.074,-.083,.167,.102,.111,.273,0xffad21,.31],[.013,-.062,.045,.088,.083,.119,0x343541,.32],[.004,-.016,-.01,.057,.093,.052,0xedbf94,.36]]){
       hard.setMatrixAt(hard.count,trs(m1,x+i*dx,v+dy,-.536+dz,w,H,D,i*.334+swing,t,i*.31));
       hard.setColorAt(hard.count++,col.setHex(c))
    }
 }
 glowHand.intensity=0;hard.instanceMatrix.needsUpdate=true;if(hard.instanceColor)hard.instanceColor.needsUpdate=true;
 renderer.clearDepth();renderer.render(hands,hcam)
}
// All pitch directions and lengths come from their own goal contacts.
const fieldPlay=[],ballMaterial=new T.ShaderMaterial({
 vertexShader:'varying vec3 N;varying vec3 local;void main(){local=position;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 N;varying vec3 local;
 void main(){
 vec3 p=normalize(local);vec3 n=normalize(N);
 vec3 q=abs(p);vec2 v=vec2(.525731,.850651);
 float f=max(dot(q.xy,v),max(dot(q.yz,v),dot(q.zx,v)));
 float mark=smoothstep(.943,.964,f);
 float light=.69+.34*max(dot(n,normalize(vec3(-.31,.69,.32))),0.);
 gl_FragColor=vec4(mix(vec3(.99,.995,.939),vec3(.097,.153,.233),mark)*light,1.);
 }`
});
function pitchMesh(geometry){
 const m=new T.Mesh(geometry,ballMaterial);
 m.visible=false;scene.add(m);return m
}
// Street football also shares this geometry before the courts are hung.
const fieldMeshes=[pitchMesh(new T.SphereGeometry(.151,20,14))];
function startPitchPlay(){
 fieldPlay.length=0;
 const add=(ends,horiz,w,tag,turf=0)=>{
   const x=(ends[0].x+ends[1].x)/2,z=(ends[0].z+ends[1].z)/2;
   const L=max(.1,hypot(ends[0].x-x,ends[0].z-z)),u=ends[0].s*(ends[0].x-x)/L,v=ends[0].s*(ends[0].z-z)/L;
   fieldPlay.push({x,z,u,v,L,ends,horiz,w,tag,turf,scored:0,tries:0,dist:0,b:{x,z,y:.151+turf,vx:0,vy:0,vz:0,spin:0,reset:0,cool:0,live:false}})
 };
 if(typeof sportsGrounds!=='undefined'&&sportsGrounds.length)add(sportsGrounds[0].ends,false,31.19,'天府五街');
 if(extraGoalEnds.length===2)add(extraGoalEnds,true,11.84,'菁蓉运动场');
 if(guiGoalEnds.length===2)add(guiGoalEnds,true,21.5,'桂溪运动场');
 // Append after all original IDs so shared football addresses stay stable.
 if(typeof CDPlaces!=='undefined')for(const s of CDPlaces.sites)for(const [i,p] of (s.uestc?.pitches||[]).entries())
   add(p.ends,false,p.width,'清水河 · '+(i+1)+'号足球场',i<2?.145:.09);
 // Field 7 follows all four Qingshuihe pitches even if the site order changes.
 if(typeof CDPlaces!=='undefined')for(const s of CDPlaces.sites){
   const fp=s.ja?.football||s.swun?.football;
   if(fp)for(const p of Array.isArray(fp)?fp:[fp])add(p.ends,false,p.width,p.tag,p.turf)
 }
 while(fieldMeshes.length<fieldPlay.length)fieldMeshes.push(pitchMesh(fieldMeshes[0].geometry))
}
function nearPitchBall(){
 if(!guard||guard.ended||shootout||player.fly||player.stool||player.swim||vehicle||race)return;
 for(let p of fieldPlay){
   const b=StreetKick.activePitch(p)||p.b;
   if(!b.reset&&(b.cool??0)<.192&&abs(player.x-b.x)<2.14&&abs(b.z-player.z)<2.14&&abs(b.y-player.y-.256)<1.223&&blip(player,b)<2.134)return p
 }
}
function ballImpulse(p,x,z,speed,up,motor,b=p.b){
 b.rest=false;
 b.vx=x*speed;b.vz=z*speed;b.vy=up;b.cool=.477;b.car=motor;b.live=true;b.age=0;b.ox=b.x;b.oz=b.z;p.tries++;
 sfx('bonk',.577)
}
function shootFootball(){
 const p=nearPitchBall();
 if(!p)return false;
 if(StreetKick.fromPitch(p))return true;
 const speed=clamp((p.L<26?18.89:26.6)+player.speed*.409,15,31);
 ballImpulse(p,sin(player.a),-cos(player.a),speed,2.304+clamp(player.p*1.66)*10.666,false);
 kick=.081;player.wave=.58;handFire=fireKey=false;
 return true
}
function stepPitchBall(t){
 for(let p of fieldPlay){
  const active=StreetKick.activePitch(p);
  if(active&&(!vehicle||Online.active))continue;
  const b=active||p.b,c=vehicle||player;
  if(b.reset>0){
     b.reset-=t;
     if(b.reset<=0)Object.assign(b,{x:p.x,z:p.z,y:.151+p.turf,vx:0,vy:0,vz:0,spin:0,reset:0,cool:.353,age:0,live:false});
     continue
  }
  if(!b.live&&(abs(c.x-b.x)>86||abs(c.z-b.z)>86))continue;
  b.cool=max(0,(b.cool||0)-t);
  if(c===vehicle&&!vehicle.rig&&abs(vehicle.sp)>2.18&&b.cool<=0&&abs(c.y-b.y)<1.384&&blip(c,b)<4.43){
     const dx=b.x-c.x,dz=b.z-c.z,v=sin(c.a),u=cos(c.a),side=u*dx+v*dz,front=(v*dx-u*dz)*Math.sign(c.sp);
     if(abs(side)<1.38&&front>-.09&&front<2.49){
        const a=c.a+side*.171+(c.sp<0?PI:0);
        ballImpulse(p,sin(a),-cos(a),min(49,11+abs(c.sp)*1.106),1.755+min(4.63,abs(c.sp)*.09),true,b)
     }
  }
  if(active||!b.live)continue;
  const ox=b.x,oz=b.z;
  b.age+=t;b.vy-=10.281*t;b.x+=b.vx*t;b.z+=b.vz*t;b.y+=b.vy*t;
  const base=groundAt(b.x,b.z,b.y+.4)+.151+(p.turf||0);
  let drag=.191;
  if(b.y<=base){
     b.y=base;b.vy=b.vy<-.768?-b.vy*.526:0;
     drag=b.vy<.1?.589:.31;
     if(b.vy>1.08&&blip(c,b)<40)sfx('bonk',.167)
  }
  const f=exp(-drag*t);b.vx*=f;b.vz*=f;b.spin+=hypot(b.vx,b.vz)*t*3.75;
  scoreStreetPitch(p,b,ox,oz)
 }
}
function scoreStreetPitch(p,b,ox,oz){
  const c=vehicle||player;
  let dx=b.x-p.x,dz=b.z-p.z;
  const {u,v,L}=p,cross=abs(u*dz-v*dx),bd=L<26?3.5:3.66;
  for(let e of p.ends){
    const s=e.s,forward=s*((b.x-e.x)*u+(b.z-e.z)*v),before=s*((ox-e.x)*u+(oz-e.z)*v);
    if(forward>=0&&before<0&&cross<bd+.24&&b.y<=2.674&&e.poles.every(a=>!a.dead)){
      if(b.y>2.348||cross>bd-.09){
         const R=(u*b.vx+v*b.vz)*1.72;b.vx-=u*R;b.vz-=v*R;
         b.vy+=1.932;sfx('bonk',.656);toast('门框！补一脚',1.66);
         b.x=ox;b.z=oz;
      }else{
         // Measure distance at the goal line, even if this frame ends inside the net.
         const t=-before/(forward-before);
         const d=round(hypot(b.ox-mix(ox,b.x,t),b.oz-mix(oz,b.z,t)));
         p.dist=max(p.dist,d);p.scored++;b.reset=1.643;
         if(guard){
            guard.goals=(guard.goals||0)+1;guard.carGoals=(guard.carGoals||0)+(b.car?1:0);guard.longGoal=max(guard.longGoal||0,d);
            sfx('chime',.91);award(b.car?526:217,'球场 · 射门');
            toast((b.car?'四轮前锋！':d>37?'超远世界波！':'好球！')+'　'+d+' 米 · 本场 '+p.scored+' 球',2.24)
         }
      }
      break
    }
  }
  if(!b.reset&&(cross>p.w+1.23||abs(u*dx+v*dz)>L+2||b.age>17||b.y< -1)){
    b.reset=.916;if(guard&&blip(c,b)<79)toast('回到中圈　再来一脚',1.71)
  }
  if(b!==p.b&&b.reset)p.b.reset=b.reset;
  return !!b.reset
}
function drawPitchBall(){
 for(let i=0;i<fieldMeshes.length;i++){
   const p=fieldPlay[i],m=fieldMeshes[i];
   if(!p||StreetKick.activePitch(p)||blip(camera.position,p)>154){m.visible=false;continue}
   const b=p.b;
   m.visible=!b.reset;m.position.set(b.x,b.y,b.z);m.rotation.set(b.spin*.63,b.spin*.42,b.spin);
   if(!b.reset&&b.y<.4&&guard&&blip(player,b)<34)ringFloorCross(b)
 }
}
