// B7-B8 campus court & three courts in the riverside recreation grounds.
const extraCourts=[],extraGoalEnds=[],guiGoalEnds=[],courts=[],courtSites=[
 [35,1204,983,'软件园 B 区',0],
 [35,1553,1059,'桂龙公园 · 北场',1],
 [35,1553,1087,'桂龙公园 · 中场',1],
 [35,1553,1115,'桂龙公园 · 南场',1],
 [27,310,507,'菁蓉汇 · 北场',0],
 [27,310,535,'菁蓉汇 · 南场',0],
 [27,628,491,'天府街坊',1],
 [27,604,644,'五街运动场',0]
];
const hoopRadius=.285;
function pitchDesign([ref,U,V,title,orange]){
 const r=refPoints[ref][2];
 plantYard(ref,U-24,V-14,U+24,V+14,({box,circle,path,g,v,radar})=>{
   const px=x=>U+x/r,pz=z=>V+z/r;
   const panel=(x,z,w,d,c)=>box(px(x),pz(z),w/r,d/r,c);
   const ring=(x,z,R,c,pen=0)=>circle(px(x),pz(z),R/r,R/r,c,0,pen/r);
   const white='#f2ecdc',surface=orange?'#46494b':'#48796f',co=orange?'#e78638':'#b56a56';
   panel(0,0,33.49,19.88,radar?'#a87b53':surface);
   if(radar)return;
   const line=(x,z,X,Z,w=.1)=>path(white,w/r,[px(x),pz(z)],[px(X),pz(Z)]);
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
        arc.push([px(s*(12.443-cos(a)*6.73)),pz(sin(a)*6.73)])
     }
     path(white,.106/r,[px(14*s),pz(6.73)],...arc,[px(14*s),pz(-6.73)]);
     line(s*12.68,-.92,s*12.68,.92);
     for(let a of [-1,1])for(let j=0;j<4;j++)line(s*(9.2+j*1.13),a*2.45,s*(9.2+j*1.13),a*2.75,.079)
   }
 },2)
}
for(let c of courtSites)pitchDesign(c);
function attachHoop(c,s){
 const x=c.x+12.407*s,z=c.z,y=3.05,u=x+s*2.746;
 const pole=piece(null,'hoop',u,1.729,z,.333,3.458,.47,0x25282a,4,0,0,1,1,1,street);
 const B=(X,Y,Z,W,H,D,c,t=4,a=0,p=0,j=0)=>form(pole,X,Y,Z,W,H,D,c,t,a,p,j,1,1,1,street);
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
 return {x,y,z,s,pole,back}
}
function hangCourts(){
 courts.length=0;
 for(const [ref,U,V,title,orange] of courtSites){
   const [x,z]=gp(ref,U,V);
   const c={x,z,title,orange,high:0,hoops:[]};
   c.hoops=[attachHoop(c,-1),attachHoop(c,1)];courts.push(c)
 }
 courts.push(...extraCourts);
 if(typeof startPitchPlay==='function')startPitchPlay();
 if(typeof shotReset==='function')shotReset()
}
// Five throws. A shot is an actual ballistic arc, with a damped backboard and rim rebound.
// The power window is wider on a short jumper. A perfect release targets the hoop centre.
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
function activeCourt(extra=0){
 if(!guard||vehicle||player.fly||player.swim||player.stool||player.y>2.443||player.y<-.75||race||playing(guard))return null;
 for(const c of courts)if(abs(player.x-c.x)<14.23+extra&&abs(player.z-c.z)<7.82+extra&&c.hoops.some(k=>!k.pole.dead))return c;
 return null
}
function hoopChoice(c){
 const h=c.hoops,look=sin(player.a),xx=player.x-c.x;
 const side=abs(look)>.37?(look>0?1:0):xx>0?1:0;
 return h[side].pole.dead?h[1-side]:h[side]
}
function hoopFace(c){
 const h=hoopChoice(c),x=h.x-player.x,z=h.z-player.z,d=max(1,hypot(x,z));
 player.a=atan2(x,-z);player.p=clamp(atan2(h.y+1.24-player.y-1.67,d),-.11,.49);
 viewChanged=true
}
function pitchWindow(q){
 let h=hoopChoice(q.c),dist=hypot(h.x-player.x,h.z-player.z);
 const speed=1.98+.119*min(3,q.tries)+.0124*dist;
 const value=(1-cos(q.clock*speed))*.5;
 const width=clamp(.178-.0046*dist,.087,.164);
 return {h,dist,width,value}
}
function courtKey(){
 if(typeof RiverSport!=='undefined'&&RiverSport.serve())return true;
 if(typeof nearPitchBall==='function'&&nearPitchBall())return shootFootball();
 if(shootout){releaseBall();return true}
 const c=activeCourt(.47);if(!c)return false;
 shootout={c,clock:0,age:0,tries:0,hits:0,score:0,chain:0,report:'',msg:0,b:null};
 hoopFace(c);sfx('chime',.49);handFire=false;fireKey=false;
 return true
}
function releaseBall(){
 const q=shootout;
 if(!q)return;
 handFire=false;fireKey=false;
 if(q.b||gate||paused||!guard||freeCursor)return;
 const {h,dist:d,width,value}=pitchWindow(q);
 const near=d<1.69;
 if(near){toast('退后两步再投',1.2);return}
 const dx=(h.x-player.x)/d,dz=(h.z-player.z)/d;
 if(dx*sin(player.a)-dz*cos(player.a)<.66){hoopFace(q.c);q.clock=0;return}
 const s=sin(player.a),c=cos(player.a);
 const p=V(player.x+s*.53+c*.202,player.y+1.816,player.z-c*.53+s*.202);
 const miss=abs(value-.5)/width;
 const error=miss<=1?.132*miss:.218+min(2.447,(miss-1)*.772);
 const e=(value<.5?-1:1)*error,ls=sin(q.tries*7.521+1.472)*e*.43;
 const aim=V(h.x+dx*e-dz*ls,h.y,h.z+dz*e+dx*ls);
 const t=clamp(.827+.059*d,.92,2.31),G=10.74;
 q.b={x:p.x,y:p.y,z:p.z,vx:(aim.x-p.x)/t,vy:(aim.y-p.y)/t+.5*G*t,vz:(aim.z-p.z)/t,dist:d,
      g:G,elapsed:0,h,target:t,rim:0,board:0,hit:false,resolved:false};
 q.tries++;q.clock=0;q.report=miss<.33?'完美出手':miss<=1?'出手稳了':value<.5?'力量偏小':'用力过猛';q.msg=.772;
 cool=.25;sfx('swing',.381)
}
function judgeThrow(q,b,ok){
 if(b.resolved)return;
 b.resolved=true;b.hit=ok;q.msg=1.3;
 if(ok){
   const pts=b.dist>=6.73?3:2;
   q.hits++;q.chain++;q.score+=pts;
   q.report=(b.board?'擦板':b.rim?'颠进了':'空心')+'　+'+pts+' 分';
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
function courtTick(t){
 if(typeof RiverSport!=='undefined')RiverSport.tick(t);
 if(typeof stepPitchBall==='function')stepPitchBall(t);
 const q=shootout;if(!q)return;
 q.age+=t;q.msg-=t;
 if(activeCourt(1.36)!==q.c||director||guard.hp<=0){
   shootout=null;cool=.19;handFire=false;
   if(!director)toast(q.tries?'离开球场　'+q.score+' 分':'已收起篮球',1.3);
   return
 }
 const b=q.b;
 if(!b){q.clock+=t;return}
 b.elapsed+=t;
 const h=b.h;
 const count=max(1,ceil(t/.00751)),step=t/count;
 for(let k=0;k<count;k++){
   const old=b.y;
   b.x+=b.vx*step;b.z+=b.vz*step;b.y+=b.vy*step-b.g*step*step*.5;b.vy-=b.g*step;
   const dx=b.x-h.x,dz=b.z-h.z,d=hypot(dx,dz);
   if(!b.resolved&&old>=h.y&&b.y<h.y&&d<hoopRadius-.074&&!h.pole.dead)judgeThrow(q,b,true);
   if(!b.hit&&!h.pole.dead){
     if(abs(b.x-h.back)<.176&&b.vx*h.s>0&&abs(dz)<1&&b.y>2.974&&b.y<4.182){
       b.vx*=-.586;b.vy*=.887;b.board++;sfx('bonk',.27)
     }
     const edge=d-hoopRadius,dy=b.y-h.y,r=hypot(edge,dy);
     if(r<.128&&d>.01&&(!b.rim||b.elapsed-b.rim>.179)){
       const nx=dx/d*edge/max(.01,r),ny=dy/max(.01,r),nz=dz/d*edge/max(.01,r),dp=nx*b.vx+ny*b.vy+nz*b.vz;
       if(dp<0){b.vx-=1.535*dp*nx;b.vy-=1.535*dp*ny;b.vz-=1.535*dp*nz;b.rim=b.elapsed;sfx('bonk',.302)}
     }
   }
   const gy=max(-.39,groundAt(b.x,b.z,b.y+.41))+.135;
   if(b.y<gy&&b.vy<0){
     if(!b.resolved)judgeThrow(q,b,false);
     b.y=gy;b.vy*=-.578;b.vx*=.748;b.vz*=.748;
     if(abs(b.vy)>.73)sfx('bonk',.175)
   }
 }
 if(!b.resolved&&b.elapsed>b.target+.82)judgeThrow(q,b,false);
 if(b.elapsed>b.target+1.03){
    q.b=null;q.clock=0;q.msg=0;
    if(q.tries>=5){
       const first=q.score>0&&guard&&!guard.hoopReward;
       if(first){guard.hoopReward=true;guard.maxWard+=5;guard.ward=min(guard.maxWard,guard.ward+20)}
       toast('五球结束　'+q.hits+' / 5 命中　'+q.score+' 分'+(first?'　护盾上限 +5':'　最佳 '+q.c.high+' 分'),3.04);
       shootout=null;sfx('chime',.67);cool=.23;handFire=fireKey=false
    }
 }
}
function drawBalls(){
 if(typeof RiverSport!=='undefined')RiverSport.draw();
 basketModel.fit(courts.length);
 if(typeof drawPitchBall==='function')drawPitchBall();
 for(let i=0;i<courts.length;i++){
    const c=courts[i],m=basketModel.loose[i];
    m.visible=false;
    if(blip(camera.position,c)>110||!c.hoops.some(h=>!h.pole.dead))continue;
    const b=shootout?.c===c?shootout.b:null;
    if(shootout?.c===c&&!b)continue;
    const x=b?b.x:c.x,z=b?b.z:c.z,y=b?b.y:groundAt(x,z,.48)+.158;
    m.position.set(x,y,z);m.scale.setScalar(.144);m.rotation.set(.426,b?b.elapsed*3.15:1,b?b.elapsed*8.86:.17);
    m.visible=true;
    if(!b&&blip(player,c)<42&&guard&&!playing(guard))ringFloorCross(c)
 }
}
function ringFloorCross(c){
 for(let k=0;k<18;k++){
    const a=(k+sim*1.027)*TAU/18,r=.59+.061*sin(3.62*sim);
    drops.add(trs(m1,c.x+sin(a)*r,.043,c.z+cos(a)*r,.135,.035,.045,a),k%2?0xffb23b:0xffebbd,7)
 }
}
function courtHint(){
 if(typeof RiverSport!=='undefined'&&RiverSport.near())return RiverSport.hint();
 if(typeof nearPitchBall==='function'&&nearPitchBall())return touchUI?'瞄准球门　点射门':'瞄准球门　E 射门，抬头挑射';
 if(shootout)return touchUI?'点投篮　离场结束':'换工具或走出边线结束';
 return activeCourt(.47)?(touchUI?'点开球':'按 E 开球')+'　五球挑战':''
}
function courtHud(){
 if(typeof RiverSport!=='undefined')RiverSport.hud();
 const q=shootout;
 if(!q){
   if(vehicle||race||player.fly||playing(guard))return;
   let n=0;
   for(const c of courts)if(blip(player,c)<38&&c.hoops.some(h=>!h.pole.dead)&&abs(c.z-player.z)<25){
     const p=projected(c.x,1.08,c.z);
     if(p.in&&(!n||blip(player,c)<11)){worldText('五球挑战',p.x,p.y,'#ffcd6b',13);n++}
   }
   return
 }
 const d=pen,w=min(284,W*.59),h=66,x=(W-w)*.5,y=max(67,min(H-151,H*.668));
 d.save();
 d.fillStyle='#0d1829e6';d.beginPath();d.roundRect(x,y,w,h,10);d.fill();
 const {h:hoop,dist,width,value}=pitchWindow(q);
 const p=projected(hoop.x,hoop.y+.979,hoop.z);
 if(p.in&&dist<32)worldText((dist>=6.73?'三分':'两分')+'  '+dist.toFixed(1)+' m',p.x,p.y-8,'#ffe598',13);
 d.lineWidth=1;d.textBaseline='middle';
 d.textAlign='left';d.fillStyle='#ffcb47';
 d.font='800 14px "Microsoft YaHei UI",Arial,sans-serif';
 d.fillText('第 '+min(5,q.tries+(q.b?0:1))+' / 5 球',x+13,y+17);
 d.textAlign='right';d.fillStyle='#fff8ed';
 d.fillText(q.score+' 分　'+q.hits+' 中',x+w-13,y+17);
 const u=x+14,L=w-28,v=y+30;
 if(!q.b){
   d.fillStyle='#536078';d.fillRect(u,v,L,7);
   d.fillStyle='#55dda3';d.fillRect(u+L*(.5-width),v,L*width*2,7);
   d.fillStyle='#f6f3c9';d.fillRect(u+L*.469,v,L*.062,7);
   d.fillStyle='#ffcb37';d.fillRect(u+L*value-2.5,v-4,5,15)
 }else{
   for(let k=1;k<=5;k++){d.fillStyle=k>q.tries?'#435268':'#ffbb3f';d.fillRect(u+(k-1)*L/5,v,L/5-3.1,5.24)}
 }
 d.textAlign='center';d.fillStyle=q.msg>0?'#ffcd65':'#e3ecf9';d.font='700 13px "Microsoft YaHei UI",Arial,sans-serif';
 const str=q.msg>0?q.report:q.b?'球在空中':(touchUI?'指针到绿区点投篮':'指针到绿区按 E 或左键');
 d.fillText(str,x+w*.5,y+51);d.restore()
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
// These two pitches use the same ball physics rotated 90 degrees. Posts and grounds are part of the destructible scene.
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
const fieldMeshes=Array.from({length:3},()=>{let m=new T.Mesh(new T.SphereGeometry(.151,20,14),ballMaterial);m.visible=false;scene.add(m);return m});
function startPitchPlay(){
 fieldPlay.length=0;
 const add=(ends,horiz,w,tag)=>{
   const x=(ends[0].x+ends[1].x)/2,z=(ends[0].z+ends[1].z)/2;
   const L=max(.1,hypot(ends[0].x-x,ends[0].z-z)),u=ends[0].s*(ends[0].x-x)/L,v=ends[0].s*(ends[0].z-z)/L;
   fieldPlay.push({x,z,u,v,L,ends,horiz,w,tag,scored:0,tries:0,dist:0,b:{x,z,y:.151,vx:0,vy:0,vz:0,spin:0,reset:0,cool:0,live:false}})
 };
 if(typeof sportsGrounds!=='undefined'&&sportsGrounds.length)add(sportsGrounds[0].ends,false,31.19,'天府五街');
 if(extraGoalEnds.length===2)add(extraGoalEnds,true,11.84,'菁蓉运动场');
 if(guiGoalEnds.length===2)add(guiGoalEnds,true,21.5,'桂溪运动场')
}
function nearPitchBall(){
 if(!guard||shootout||player.fly||player.stool||player.swim||vehicle||race||playing(guard))return;
 for(let p of fieldPlay){
   const b=p.b;
   if(!b.reset&&b.cool<.192&&abs(player.x-b.x)<2.14&&abs(b.z-player.z)<2.14&&abs(b.y-player.y-.256)<1.223&&blip(player,b)<2.134)return p
 }
}
function ballImpulse(p,x,z,speed,up,motor){
 const b=p.b;
 b.vx=x*speed;b.vz=z*speed;b.vy=up;b.cool=.477;b.car=motor;b.live=true;b.age=0;b.ox=b.x;b.oz=b.z;p.tries++;
 sfx('bonk',.577)
}
function shootFootball(){
 const p=nearPitchBall();
 if(!p)return false;
 const speed=clamp((p.L<26?18.89:26.6)+player.speed*.409,15,31);
 ballImpulse(p,sin(player.a),-cos(player.a),speed,2.304+clamp(player.p*1.66)*10.666,false);
 kick=.081;player.wave=.58;handFire=fireKey=false;
 return true
}
function stepPitchBall(t){
 for(let p of fieldPlay){
  const b=p.b,c=vehicle||player;
  if(b.reset>0){
     b.reset-=t;
     if(b.reset<=0)Object.assign(b,{x:p.x,z:p.z,y:.151,vx:0,vy:0,vz:0,spin:0,reset:0,cool:.353,age:0,live:false});
     continue
  }
  if(!b.live&&(abs(c.x-b.x)>86||abs(c.z-b.z)>86))continue;
  b.cool=max(0,b.cool-t);
  if(c===vehicle&&!vehicle.rig&&abs(vehicle.sp)>2.18&&b.cool<=0&&abs(c.y-b.y)<1.384&&blip(c,b)<4.43){
     const dx=b.x-c.x,dz=b.z-c.z,v=sin(c.a),u=cos(c.a),side=u*dx+v*dz,front=(v*dx-u*dz)*Math.sign(c.sp);
     if(abs(side)<1.38&&front>-.09&&front<2.49){
        const a=c.a+side*.171+(c.sp<0?PI:0);
        ballImpulse(p,sin(a),-cos(a),min(49,11+abs(c.sp)*1.106),1.755+min(4.63,abs(c.sp)*.09),true)
     }
  }
  if(!b.live)continue;
  const ox=b.x,oz=b.z;
  b.age+=t;b.vy-=10.281*t;b.x+=b.vx*t;b.z+=b.vz*t;b.y+=b.vy*t;
  const base=groundAt(b.x,b.z,b.y+.4)+.151;
  let drag=.191;
  if(b.y<=base){
     b.y=base;b.vy=b.vy<-.768?-b.vy*.526:0;
     drag=b.vy<.1?.589:.31;
     if(b.vy>1.08&&blip(c,b)<40)sfx('bonk',.167)
  }
  const f=exp(-drag*t);b.vx*=f;b.vz*=f;b.spin+=hypot(b.vx,b.vz)*t*3.75;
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
         const d=round(hypot(b.ox-b.x,b.oz-b.z));p.dist=max(p.dist,d);p.scored++;b.reset=1.643;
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
 }
}
function drawPitchBall(){
 for(let i=0;i<fieldMeshes.length;i++){
   const p=fieldPlay[i],m=fieldMeshes[i];
   if(!p||blip(camera.position,p)>154){m.visible=false;continue}
   const b=p.b;
   m.visible=true;m.position.set(b.x,b.y,b.z);m.rotation.set(b.spin*.63,b.spin*.42,b.spin);
   if(!b.reset&&b.y<.4&&guard&&blip(player,b)<34&&!playing(guard))ringFloorCross(b)
 }
}
