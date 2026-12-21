// Temporary props use the normal low-poly character and object batches.
// Only the short, finite set of diegetic signs needs separate textures.
const frameSat=M(),peopleArt=[],plates=new Map();
function hideSigns(){for(const mesh of plates.values())mesh.visible=false}
function sign(key,p,h,text,bg,ink,w=2,d=.8,vertical=false){
 let face=plates.get(key);
 if(!face){
  const c=document.createElement('canvas');c.width=vertical?128:clamp(round(128*w/d),112,352);c.height=vertical?272:128;
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.NoColorSpace;
  face=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex,toneMapped:false}));
  plates.set(key,face);scene.add(face)
 }
 const data=text+bg+ink;
 if(face.userData.sat!==data){
  face.userData.sat=data;
  const tex=face.material.map,c=tex.image,g=c.getContext('2d');
  g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);
  g.lineWidth=4;g.strokeStyle=ink;g.strokeRect(6,6,c.width-12,c.height-12);
  g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';
  g.font='900 '+(vertical?98:text.length===1?104:text.length===2?90:69)+'px "Microsoft YaHei",sans-serif';
  if(vertical){g.fillText(text[0],64,76);g.fillText(text[1]||'',64,199)}
  else g.fillText(text,c.width*.5,c.height*.5+2,c.width-22);
  tex.needsUpdate=true
 }
 face.visible=true;face.position.set(p.x,p.y+h,p.z);face.scale.set(w,d,1);
 face.quaternion.copy(camera.quaternion)
}
const visibleAt=(p,limit=145)=>abs(camera.position.x-p.x)+abs(camera.position.z-p.z)<limit;
const base=(p,h=0)=>trs(frameSat,p.x,p.y+h,p.z,1,1,1,-p.a);
const piece=(x,y,z,w,h,d,c,a=0,tilt=0,bank=0,B=dyn)=>model(frameSat,x,y,z,w,h,d,c,0,a,tilt,bank,B);
function employee(i,p,mode,boogie=false){
 if(!visibleAt(p,105))return;
 const o=peopleArt[i]??={type:'citizen',id:52830+i,styleId:52830+i,variant:i%6,jobStyle:'office',
  palette:[0xf2d492,0x86bbc9,0xe6babc,0x477a99,0xe2ebea][i%5],step:0,tilt:0,down:0,look:0};
 Object.assign(o,{x:p.x,y:p.y+(mode==='bike'?.18:0),z:p.z,a:PI-p.a,step:sim*10+i*3.27,
  wave:boogie?1:0,speed:p.walk?4:0,courtSit:mode==='sit'});
 personMesh(o);
 base(p);
 piece(.09,1.28,-.21,.029,.25,.024,0x2773c7);
 piece(.09,1.13,-.216,.14,.18,.032,0xf6f9ea);
 if(mode==='walk'){
  if(i===0){
   piece(.32,1.16,-.24,.49,.35,.078,0x263944,0,-.12,-.18);
   piece(.32,1.16,-.285,.11,.11,.02,0x8bebdc)
  }else if(i===1){
   piece(-.31,1.05,-.25,.26,.35,.049,0xfff5d2,0,-.28,-.2);
   piece(-.34,1.18,-.31,.15,.05,.049,0x353941)
  }else if(i===2){
   for(const a of [-1,1])piece(a*.19,.93,.35,.04,.92,.06,0x5f6c78,0,-.13);
   piece(0,1.26,.32,.42,.22,.075,0xd1864e);
   piece(0,.86,.33,.42,.46,.066,0xde9b56)
  }
 }
 if(mode==='bike'){
  for(const a of [-1,1]){
   piece(0,.33,a*.61,.63,.077,.63,0x172938,0,0,HPI,wheel);
   piece(0,.33,a*.61,.42,.086,.42,0x97a9b4,0,0,HPI,wheel);
   piece(0,.57,a*.33,.05,.072,.85,0xffc34b,0,a*.49)
  }
  piece(0,.77,-.43,.068,.82,.068,0x49a9af,0,.22);
  piece(0,1.13,-.41,.64,.046,.056,0x2f4356)
 }
}
function propCar(p,shade,kind,key){
 if(!visibleAt(p,214))return;
 const truck=kind==='truck',van=kind==='van';
 base(p);
 const len=truck?5.65:van?4.2:2.8,w=truck?2.25:van?1.86:1.5;
 piece(0,.57,0,w,.68,len,shade);
 piece(0,.28,0,w*.96,.15,len+.12,0x202e3c);
 const cab=truck?-1.82:0;
 piece(0,1.31,cab,w*.88,.94,truck?1.74:len*.78,shade);
 piece(0,1.39,cab,w*.903,.53,truck?1.76:len*.79,0x35576c);
 piece(0,1.89,cab,w*.93,.15,truck?1.9:len*.82,shade);
 for(const side of [-1,1]){
  piece(side*w*.35,.72,-len*.506,.34,.17,.058,0xffebac);
  piece(side*w*.35,.71,len*.506,.29,.15,.06,0xff5838);
  piece(side*w*.44,1.4,cab,.1,.82,.12,shade);
  if(truck)piece(side*w*.46,1.17,1,.14,.63,3.68,0x9f3c2f);
  for(const end of [-1,1]){
   piece(side*w*.48,.38,end*len*.33,.78,.22,.78,0x172331,0,0,HPI,wheel);
   piece(side*w*.54,.38,end*len*.33,.42,.08,.42,0xb5b9b7,0,0,HPI,wheel)
  }
 }
 if(truck&&s.paper.mode==='truck'){
  piece(0,1.82,.66,.12,2.2,.12,0x8e3333);
  const q=R.offset(p,0,-.66);
  sign(key,q,2.91,'六','#fff0cb','#be302c',2.47,2.36);
  if(visibleAt(q,84)){
   for(let i=0;i<9;i++){
    const a=i*TAU/9;
    piece(.31*sin(a),4.33+.31*cos(a),.66,.19,.08,.09,0xeeca84,0,0,-a)
   }
  }
  if(p.reason){
   employee(32,R.offset(p,2.6,1),'talk',true);
   if(p.reason==='复盘'){
    base(R.offset(p,2.75,-.53));
    piece(0,.88,0,1.88,.098,.98,0xdaa875);
    for(const side of [-1,1])piece(.66*side,.44,0,.038,.88,.89,0x474e57,0,0,side*.23);
    piece(.34,.95,0,.29,.07,.36,0xf1efd4)
   }
   if(p.reason==='合影'){
    base(R.offset(p,2.6,1));
    for(const side of [-1,1])piece(.54+side*.08,1.89,.12,.056,.32,.09,0xedbb9f,0,0,-.33*side)
   }
   sign('driver',R.offset(p,2.6,1),2.28,p.reason==='合影'?'茄子！':p.reason,'#8b392c','#fff2b9',1.88,.71)
  }
 }else if(!van&&!truck)sign(key,p,2.46,kind,'#b3282d','#fff2d2',1.05,1.04)
}
function table(q,party){
 base(q);
 piece(0,.76,0,1.65,.11,1.65,0xc37040,0,0,0,wheel);
 piece(0,.36,0,.29,.72,.29,0x774132);
 piece(0,.83,0,.91,.064,.91,0x482f2a,0,0,0,wheel);
 for(let i=0;i<5;i++){
  const a=i*TAU/5,h=cos(a),v=sin(a);
  piece(.642*h,.864,.642*v,.22,.062,.22,0xfff4e1,0,0,0,wheel);
  if(party)piece(.79*h,1.017,.79*v,.022,.02,.55,0x642618,HPI-a)
 }
}
function drawPan(p){
 const k=s.pot,own=k.holder===id(),now=sim;
 if(visibleAt(R.lunch,69))table(R.lunch,k.mode==='meal');
 if(!s.driver&&visibleAt(s.shuttle,90)){
  propCar(s.shuttle,0x43a79b,'van','van');
  if(k.mode==='hand'||k.mode==='flying'){
   base(s.shuttle);
   for(let i=0;i<13;i++)piece(.54*sin(i*TAU/13),2,.54*cos(i*TAU/13),.18,.035,.19,0xffda76)
  }
 }
 if(k.mode==='hand'&&k.holder===p.id&&p.style>=0)for(const ramp of R.ramps)if(visibleAt(ramp,54)){
  base(ramp);
  for(let j=-7;j<=7;j++)piece(j*.397,2.07,.02,.305,.87,.054,j%2?0xffdf72:0x374654,0,.12*sin(sim*5+j*.55));
  sign('curtain'+ramp.x,ramp,3.26,'限高 · 收锅','#453323','#ffd974',2.36,.67)
 }
 if(visibleAt(k,107)){
  const onCar=k.mode==='van'||k.mode==='truck',user=own?p:k;
  const held=k.mode==='hand'&&(own?p.style<0:k.onFoot);
  const height=k.mode==='dragon'?1.44:k.mode==='meal'?1.04:onCar?2.18:k.mode==='hand'?(held?1.16:2.18):.23+(k.lift||0);
  const body=k.mode==='hand'?R.offset(user,0,held?-.32:0):user;
  const spin=k.mode==='floor'&&s.time-k.since<1.2?(s.time-k.since)*5*PI:0;
  base(spin?{...body,a:body.a+spin}:body,height);
  const toss=k.mode==='flying'||k.mode==='rolling',bank=toss?now*10:held?HPI:0;
  if(k.mode==='van')sign('agenda',k,2.93,'议题二','#266662','#fff3ce',1.8,.65);
  piece(0,0,0,.79,.24,.79,0x162430,0,bank,0,wheel);
  piece(0,.12,0,.84,.068,.84,0x424c52,0,bank,0,wheel);
  piece(0,.159,0,.72,.019,.72,k.mode==='meal'?0xc94531:0x101820,0,bank,0,wheel);
  piece(.58,.04,0,.5,.085,.126,0x996035,0,0,.22);
  if(!own&&gapSat(k,p)>2.55&&gapSat(k,p)<34&&k.mode!=='truck')
   sign('pan',k,height+(k.mode==='dragon'?1.22:.72),k.mode==='dragon'?'项目负责人':k.mode==='meal'?'开席':k.mode==='meeting'?'复盘会':'黑锅','#132636','#ffcf7c',k.mode==='dragon'?2.32:1.08,.54)
 }
 const chased=k.mode==='hand'?s.time-k.since:0;
 for(const n of s.crew){
  const sitting=!!s.driver||k.mode==='meal'&&s.time-k.since<4||k.mode==='meeting'||k.mode==='van';
  employee(n.i,n,sitting?'sit':k.mode==='dragon'&&k.roar?'talk':chased>15&&n.walk?'bike':'walk',k.mode==='floor'&&s.time<1.1);
  if(sitting&&visibleAt(n,75)){
   base(n);
   piece(0,.44,0,.5,.05,.5,0xbd7452);
   piece(0,.83,.26,.51,.19,.06,0xe78e53);
   for(const side of [-1,1])for(const k of [-1,1])piece(side*.216,.22,0,.04,.61,.04,0xb1c2c8,0,k*.77);
   if(k.mode==='meeting'||k.mode==='van'||s.driver){
    piece(0,.94,-.41,.53,.04,.32,0xc5d0d3);
    piece(0,1.12,-.56,.53,.35,.04,0x2b4357,0,.15);
    piece(0,1.12,-.533,.45,.28,.02,0x82dbec,0,.15)
   }
  }
 }
 if(chased>26&&!s.driver&&s.crew[2].walk&&visibleAt(s.crew[2],89)){
  const q=R.offset(s.crew[2],1.2,-3.6);
  propCar(q,0x806a86,'van','meeting');sign('mobile',q,2.5,'流动会议室','#514157','#f8e9d2',2.45,.7)
 }
 if(visibleAt(R.angler,88)){
  const fishing=k.mode==='fish',done=s.mouseUntil>s.time;
  employee(37,R.angler,'talk',fishing||done);base(R.angler);
  piece(.26,1.84,-.98,.054,.063,2.4,0x875c40,0,fishing?.69:.47);
  if(fishing||done){
   const q=fishing?k:R.landing;
   for(let i=0;i<23;i++){
    const t=i/22;
    const x=mix(R.angler.x+.26,q.x,t),z=mix(R.angler.z-2,q.z,t);
    base({x,z,a:0,y:mix(2.54,q.y+.13,t)});
    piece(0,0,0,.044,.055,.06,0xd0e2d8)
   }
   base(R.landing);
   piece(0,.24+sin(sim*5)*.05,0,.28,.16,.44,0xd1e2eb);
   piece(0,.32+sin(sim*5)*.05,-.08,.046,.06,.12,0x374d60);
   sign('mouse',R.landing,1.04,'附件','#18314c','#e4fff4',1.27,.62)
  }
 }
 if(held?.a==='throw'){
  const q=R.aim(p,(performance.now()-held.start)/1000);
  for(let i=0;i<10;i++){
   const f=(i+1)/10;
   base({x:mix(p.x,q.x,f),y:p.y+1.25*(1-f)+3.8*sin(PI*f),z:mix(p.z,q.z,f),a:0});
   piece(0,.18,0,.11,.11,.11,0xffde78)
  }
  base(q);piece(0,.09,0,1.3,.04,1.3,0xfcbd42,0,0,0,wheel)
 }
}
const gapSat=R.gap;
function paperAndClaw(p){
 const f=s.paper,m=mine(),t=s.truck;
 if(f.mode==='carried'||f.mode==='loose'){
  const own=f.holder===p.id,o=own?p:f,lost=f.mode==='loose';
  if(visibleAt(o)){
   const foot=own?p.style<0:f.onFoot;
   const q=R.offset(o,0,lost?0:foot?-.32:-1.58);
   const h=lost?.83:foot?1.49:3.12-clamp((own?abs(vehicle?.sp||0):8)/48)*.57;
   base(q);piece(0,h-.52,0,.09,lost?.45:1.66,.09,0xc38d55);
   const size=f.fold?.42:lost?1.12:foot?.96:1.84;
   sign('paper',q,h,f.stamp?'班':f.fold?'六':'星期六',f.stamp?'#b13235':'#ffefcb',f.stamp?'#fff3ce':'#ba3135',size,size*.84);
   if(!lost&&!foot&&!f.fold)plates.get('paper').rotateX(-clamp((own?abs(vehicle?.sp||0):8)/42)*.88)
  }
 }
 for(const q of s.chase)propCar(q,q.sign<0?0xfebc41:0xe98155,q.sign<0?'调':'休','chase'+q.sign);
 if(m?.monday&&p.style===35)sign('monday',R.offset(p,-1,-1.3),2.31,'星期一','#435370','#fff3cb',1,.5);
 if(!m||p.style!==35||f.mode!=='truck'||!visibleAt(t,44))return;
 const lock=m.align>=1,color=lock?0x55dfae:0xffbe42;
 const target=R.offset(t,0,-.66),distance=min(8,gapSat(p,target)),bearing=atan2(target.x-p.x,p.z-target.z);
 base({...p,a:bearing});
 piece(0,3.36,0,.24,3.03,.24,color);
 piece(0,4.9,-distance*.5,.2,.22,distance,color);
 for(const i of [-1,1]){
  piece(i*(lock?.23:.55),4.35,-distance,.15,1.09,.16,color,0,0,i*(lock?.11:.39))
 }
}
function festival(p){
 if(!visibleAt(R.tower,213))return;
 const yes=s.result==='全员放假',team=s.result==='全员团建',night=s.result==='老板值班';
 const time=s.time+(Online.active?clamp((performance.now()-lastState)/1000,0,.3):0);
 for(const [i,q] of R.frames.entries()){
  const hue=i?0xf79c41:0x63cdf0,chief=i?'#a5421e':'#095879',ink=i?'#ffed99':'#d3faff';
  const word=R.word(s,i,time);
  base(q);
  for(const side of [-1,1]){
   piece(4.6*side,.052,0,.21,.106,12.6,hue);
   piece(0,.052,6.2*side,9.4,.106,.21,hue);
   for(let j=0;j<7;j++)piece(side*1.21,.05,8.6+j*2.3,.38,.1,1.48,hue)
  }
  for(const side of [-1,1]){
   piece(side*1.83,2.6,-8,.19,5.24,.19,0x4b5966);
   piece(side*1.83,5.33,-8,.42,.42,.42,s.locks[i]?0x6be8b8:hue);
  }
  const terminal=R.offset(q,0,8);
  sign('slot'+i,terminal,4.34,word,s.locks[i]?'#1c644a':chief,s.locks[i]?'#c7ffda':ink,4.28,1.83);
  const [x,z]=gp(93,267.57,190.02+(i?1:-1)*14.483);
  const a=atan2(p.x-x,z-p.z),front=R.offset({x,y:0,z,a},0,23);
  sign('tower'+i,front,53,word,chief,ink,15.8,34.4,true);
  if(yes||night){
   base(front);
   for(let j=0;j<6;j++)piece(0,30-j*2.5,0,15,.95,.21,j<floor((s.time-s.resultAt)*3)?0x202e3f:0xffc873,a)
  }
 }
 base(R.box);
 piece(0,1.05,0,2.3,2.1,.61,0x293c4c);
 sign('lightbox',R.offset(R.box,0,-.36),1.5,s.paper.mode==='installed'?'放假':s.paper.stamp?'刮板':'日历灯箱','#ffefcb','#a94730',2.05,.98);
 for(let i=0;i<9;i++){
  const q=R.offset(R.box,(i%2?1:-1)*(12.8+(team?i%2:sin(i))),1+(team?i:i*1.28));
  q.a=atan2(R.box.x-q.x,q.z-R.box.z);
  employee(20+i,q,yes&&s.time-s.resultAt>.8?'sit':'talk',!!s.result&&!night)
 }
 if(yes){
  const q=R.offset(R.tower,-15,1);
  propCar(q,0xc73b2d,'van','heCar');
  if(!s.chauffeur){
   const h=R.offset(q,2.7,0);employee(31,h,'talk',true);
   sign('he',h,2.48,'何师傅','#853932','#ffebc9',1.73,.66)
  }
  if(s.time-s.resultAt<6){
   base(R.box);
   for(let i=0;i<25;i++)piece(14*sin(i*2.97),1+(8+i-(s.time-s.resultAt)*2)%7,cos(i)*6,.17,.29,.08,[0xffc869,0xda6574,0x5eeac8][i%3],s.time+i)
  }
 }
}
function draw(){
 hideSigns();
 if(!guard||guard.awaitStart||Online.arena||director||gate==='home'||Subway.active())return;
 external()?.draw?.();
 const p=actor();
 drawPan(p);
 if(!s.chauffeur)propCar(s.truck,0xc63c34,'truck','truck');
 if(s.chauffeur){
  const rider=R.member(s,s.chauffeur);
  if(rider?.driving&&!rider.home&&visibleAt(rider.prev,70)){
   const q=R.offset(s.chauffeur===p.id?p:rider.prev,.52,.26);
   base(q);
   piece(0,1.23,0,.29,.29,.29,0xe7ad82);
   piece(0,1.39,0,.34,.12,.37,0xeb6146);
   sign('he-aboard',q,2.26,'何师傅','#853932','#ffebc9',1.3,.5)
  }
 }
 if(visibleAt(R.station,58)){
  sign('bikeStation',R.station,2.37,'领骑 · 还车','#23526a','#ffedb4',2.64,.81);
  base(R.station);for(let i=0;i<5;i++)piece(i-2,.07,0,.095,.11,2.53,0xf8c442)
 }
 if(s.catering)for(const [i,p] of [R.snack,R.noodles].entries())if(visibleAt(p,56)){
  const open=i?s.catering.noodles:s.catering.bread;
  base(p);piece(0,.52,0,1.69,1,.76,0x857253);
  for(const side of [-1,1])piece(side*.76,1.4,0,.076,1.38,.076,0x4f525a);
  for(let j=-3;j<=3;j++)piece(j*.312,2.2,0,.313,.19,1.22,j%2?0xf9dfb0:0xc24b39);
  sign('stall'+i,p,1.53,open?i?'肥肠粉':'军屯锅盔':'夜宵摊','#98382b','#fff9d9',1.87,.68)
 }
 for(const [i,b] of s.bikes.entries())employee(i+3,b,'bike');
 paperAndClaw(p);festival(p)
}
