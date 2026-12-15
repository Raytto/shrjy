// A captured citizen keeps the same crowd identity, clothes and profession.
const Partners=(()=>{
 const cast=[],ink=0x18253c,light=0xf4f7e8,amber=0xffb63c,leaf=0x48e5b7;
 const types={
  coder:['程序员',0x28bf98,0x36263c,'代码还没存！','咦，我切到哪个分支了？'],
  courier:['快递员',0x5278e1,ink,'包裹也要带上！','嗯？收件地址又改了？'],
  vendor:['摊贩',0xf36d50,0x633321,'小心我的果盘！','咦？我摊子呢？'],
  walker:['背包游客',0xf8813e,0x6b3929,'这是观光专线？','这是哪一站？地图呢？']
 };
 const starts=[
  ['coder',-160.6,192.87,-1.99],['courier',-160.97,178.65,-.75],
  ['vendor',-64.43,175.26,-1.13],['walker',-53.1,145.9,-2.12],
  ['vendor',-862,-1597.93,PI],['walker',-66.68,168.12,-.58]
 ];
 const FX=new T.Scene(),labels=[];
 let call=0;
 function enlist(n,id,native=false){
  const [name,palette,hair]=types[id];
  if(!native)Object.assign(n,{name,palette,hair,variant:4,pants:id==='vendor'?0x783e34:id==='walker'?0x465a49:ink,
   carry:0,card:0,courier:id==='courier',work:id==='coder',role:id==='coder'?0:id==='courier'?6:8,
   rn:null,path:null,wait:.32});
  n.partner={id,native,fold:0,rise:0,scale:1,out:false,clock:0,arm:0,lift:0,rest:0,
    line:'',ttl:0,check:0,target:null,hit:false,turn:0};
  cast.push(n)
 }
 function setup(){
  if(!FX.parent){scene.add(FX);fxLayers.push(FX)}
  for(const o of labels)o.visible=false;
  cast.length=0;
  for(const n of crowd)if(n.partner)cast.push(n);
  const keep=seed;
  for(const [id,x,z,a] of starts){
   if(cast.some(n=>n.partner.homeX===x&&n.partner.homeZ===z))continue;
   const n=civilian(x,z);
   Object.assign(n,{a,heading:a,life:64,vital:64,rescuedDown:0,skin:0xf5b57e});
   enlist(n,id);
   n.partner.homeX=x;n.partner.homeZ=z
  }
  seed=keep
 }
 function title(n){
  if(n.partner&&!n.partner.native)return n.name;
  return (bossAtWork(n)?'老板':n.work?professions[n.role]:n.courier?'骑手':'市民')+' '+n.name
 }
 function describe(n){
  if(!n||n.type!=='citizen'||n.captured||n.dead||n.seated||n.pooled||n.vendor||n.guest||
      n.mate||n.streetTask||n.rescuedDown>0||n.down>0||n.overtime>sim)return null;
  const id=n.partner?.id||(n.courier?'courier':n.work&&n.role===0?'coder':'walker');
  return {id,name:title(n),color:n.palette,n}
 }
 function speak(n,text,d=2.35){
  const p=n.partner;
  for(const o of cast)if(o!==n&&o.partner.ttl&&abs(o.y-n.y)<1.7&&blip(o,n)<2.1)o.partner.ttl=0;
  p.line=text;p.ttl=d;p.serial=++call;n.stayQuiet=sim+d+.45;
  if(sayWho===n)talkEnd=now
 }
 // Only create the street citizen after a successful station encounter.
 function commuter(){
  const keep=seed,n=civilian(player.x,player.z);
  seed=keep;
  Object.assign(n,{life:64,vital:64,rescuedDown:0,skin:0xf5b57e,work:true,role:0});
  enlist(n,'coder');
  return capture(n,true)
 }
 function capture(n,underground=false){
  const info=describe(n);
  if(!info||!crowd.includes(n))return false;
  if(!n.partner)enlist(n,info.id,true);
  // The street can recycle an extra and dress it as a different person.
  // Transfer this actor to the party only after a successful throw.
  if(n.extra){
   const index=locals.people.indexOf(n);
   if(index>=0)locals.people.splice(index,1);
   n.extra=false
  }
  // The crossing and courtyard schedulers relinquish seated actors on
  // their next update. Never clear a crossing's path while it still owns it.
  n.path=null;n.courtSit=false;n.courtPass=false;
  if(buddy===n)buddy=null;
  if(neighbor===n)neighbor=null;
  Object.assign(n,{seated:true,captured:true,follow:false,look:0,wait:0,wave:0,speed:0,strike:0});
  Object.assign(n.partner,{fold:.37,rise:0,out:false,target:null,arm:0,lift:0,rest:0,check:0,scale:1});
  if(underground)n.partner.fold=n.partner.scale=0;
  else speak(n,types[info.id][3],1.22);
  return info
 }
 function release(item,x,y,z){
  const n=item?.n,p=n?.partner;
  if(!p||!n.captured||!cast.includes(n)||!crowd.includes(n)||![x,y,z].every(Number.isFinite)||obAt(x,y+.09,z,.34,1.78))return false;
  const a=atan2(player.x-x,player.z-z);
  Object.assign(n,{x,y,z,a,heading:a,seated:false,captured:false,look:0,panic:0,wait:.35,stay:sim+.76,stuck:0,angry:0,tilt:0,
   speed:0,vx:0,vy:0,vz:0,wave:0,step:0,sleep:0,swim:false});
  Object.assign(p,{out:true,rise:.27,fold:0,scale:.04,clock:0,turn:0,target:null,check:0,rest:0,arm:0,lift:0,hit:false});
  speak(n,types[p.id][4],2.57);
  return n
 }
 const spider=m=>m&&m.kind==='web'&&!m.dead&&!m.captured&&m.hp>0&&!(m.spawn>.24)&&!m.giant&&!m.captain;
 function clear(n,m){
  const start=V(n.x,n.y+1.16,n.z),v=V(m.x,m.y+m.height*.47,m.z).sub(start),d=v.length();
  return d<.42||!scanRay(start,v.normalize(),d-.18,false).o
 }
 function nearest(n){
  let best=null,range=11;
  function consider(m){
   if(!spider(m)||abs(m.y-n.y)>1.38)return;
   const d=blip(m,n);
   if(d<range&&clear(n,m)){best=m;range=d}
  }
  for(const m of monsters)consider(m);
  if(typeof OrbWild!=='undefined')for(const m of OrbWild.list)consider(m);
  return best
 }
 function contact(n,m){
  const p=n.partner;
  if(!spider(m)||blip(n,m)>1.24+m.radius||abs(n.y-m.y)>1.38||!clear(n,m))return;
  const pos=V(m.x,m.y+m.height*.54,m.z);
  if(m.wild)OrbWild.hurt(m,16);
  else wound(m,16,'partner',false,pos);
  sfx('bonk',.58);
  ring(pos,.96,leaf,.22);
  if(m.dead||m.hp<=0)speak(n,'修好了，先别上线！',2.5)
 }
 // A swing reaches contact once, on the downward arc. It cannot transfer
 // to a second target or hit a spider on the other side of a partition.
 function assist(n,t){
  const p=n.partner;
  p.rest=max(0,p.rest-t);
  if(p.arm<=0&&(p.check-=t)<=0){
   p.check=.19;
   const m=nearest(n);
   if(m&&m!==p.target){
    p.turn=0;
    speak(n,'这回真有 BUG！',2.25)
   }
   p.target=m
  }
  const m=p.target,live=spider(m);
  p.lift=clamp(p.lift+(live||p.arm>0?4.2:-2.6)*t);
  if(live){
   const dx=m.x-n.x,dz=m.z-n.z,d=hypot(dx,dz);
   n.panic=n.look=n.wave=0;
   if(d>.05)n.a=n.heading=atan2(dx,dz);
   const reach=m.radius+.64;
   // Keep space for both silhouettes when a moving spider runs toward
   // the player. Follow its retreat only as far as the walking speed allows.
   if(d>.01&&(d>reach+.16||d<reach-.08)){
    const step=clamp(d-reach,-3.5*t,(p.arm?3.25:3.95)*t);
    cross(n,dx*step/d,dz*step/d,.27,1.43);
    n.step+=step*3.4;
    p.jog=p.arm?1.81:3.3
   }else if(!p.arm&&!p.rest&&p.lift>.52){
    p.arm=.001;p.hit=false;
    p.turn++
   }
  }
  if(p.arm>0){
   p.arm+=t;
   if(p.arm>=.53&&!p.hit){p.hit=true;contact(n,m)}
   if(p.arm>=.96){
    p.arm=0;p.check=0;p.rest=.47;
    if(spider(m)&&p.hit&&p.turn%2)speak(n,'看我物理调试！',1.92)
   }
  }
 }
 function tick(t){
  for(const n of cast){
   const p=n.partner;
   p.ttl=max(0,p.ttl-t);
   if(n.captured){
    n.seated=true;
    p.fold=max(0,p.fold-t);p.scale=(p.fold/.37)**1.5;
    continue
   }
   p.jog=0;
   if(n.seated||n.down||n.rescuedDown>0||n.angry||n.follow||n.swim||n.overtime>sim){
    p.arm=p.lift=0;p.target=null;p.check=0;p.scale=1;p.rise=0;continue
   }
   p.clock+=t;
   if(!n.panic||p.target)n.wait=max(n.wait,.32);
   if(p.rise>0){
    p.rise=max(0,p.rise-t);p.scale=1-(p.rise/.27)**2;
    continue
   }
   if(p.out&&p.id==='coder')assist(n,t)
  }
 }
 // Align the hands with the parcel, serving board or computer handles.
 const laptop=M(),lid=M(),hinge=M();
 function bar(m,x,y,z,X,Y,Z,w,col){
  const dx=X-x,dy=Y-y,dz=Z-z,h=hypot(dx,dz);
  model(m,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,w,w,hypot(h,dy)+.042,col,0,atan2(dx,dz),-atan2(dy,h))
 }
 function pose(n,m,w,y,z){
  for(const q of [-1,1]){
   const x=q*.355,ex=q*(w+.081),ey=(y+.36)*.5-.115,ez=z*.38;
   bar(m,x,.36,0,ex,ey,ez,.192,n.palette);
   bar(m,ex,ey,ez,q*w,y,z,.141,n.skin);
   model(m,q*w,y,z,.14,.148,.147,n.skin)
  }
  return true
 }
 function emblem(m,y,z,col,size){
  for(const q of [-1,1])for(const k of [-1,1])model(m,.065*q*size,y+.029*k*size,z,.078*size,.021*size,.016,col,0,0,0,-q*k*.77)
 }
 function backpack(m,hiker){
  const shell=hiker?0x3d766e:0x243a55;
  model(m,0,.184,-.302,.494,.609,.282,shell);
  model(m,0,.097,-.47,.427,.286,.093,hiker?0x94bb74:0x365475);
  model(m,0,.204,-.521,.403,.027,.023,amber);
  for(const q of [-1,1]){
   model(m,q*.19,.218,.173,.068,.508,.054,ink,0,0,0,-q*.1);
   model(m,q*.19,.45,-.028,.07,.073,.422,ink);
   model(m,q*.19,.179,.208,.072,.05,.018,amber)
  }
  if(hiker){
   model(m,0,.551,-.322,.675,.183,.2,0xf4be62);
   for(const q of [-1,1])model(m,.205*q,.551,-.322,.052,.197,.214,0x814130);
   model(m,.279,.133,-.306,.096,.274,.105,0x2ebddd);
   model(m,.279,.294,-.306,.069,.05,.079,light)
  }else{
   emblem(m,.062,-.524,leaf,1.25);
   model(m,-.23,.297,-.462,.046,.074,.046,amber)
  }
 }
 function laptopPose(n,m){
  const p=n.partner,t=p.arm,u=p.lift;
  const ease=t=>(t=clamp(t))*t*(3-2*t);
  const high=ease(t/.37)-ease((t-.39)/.14);
  const strike=ease((t-.395)/.14)-ease((t-.64)/.32);
  const contactY=clamp((p.target?.height??1.15)-.84,-.18,.34);
  const y=.08+.92*high+contactY*strike+.018*sin(p.clock*5),z=.562-.236*high+.17*strike;
  const pitch=-.08-1.12*high+.21*strike;
  laptop.multiplyMatrices(m,trs(hinge,0,y,z,u,u,u,0,pitch,0));
  // Keyboard edge at the palms, hinge away from the wearer.
  model(laptop,0,0,0,.79,.055,.481,0xd7e5eb,5);
  model(laptop,0,-.031,0,.77,.02,.46,ink);
  model(laptop,0,.029,.045,.704,.009,.231,ink);
  for(let k=0;k<3;k++)model(laptop,0,.036,.127-k*.073,.66,.007,.013,0x798f9a);
  model(laptop,0,.033,-.143,.255,.008,.116,0x89a3b3);
  lid.multiplyMatrices(laptop,trs(hinge,0,.026,.211,1,1,1,0,.21+strike*.99));
  model(lid,0,.242,0,.789,.486,.039,ink);
  model(lid,0,.241,-.024,.722,.412,.017,0x143b4c,7);
  for(let j=0;j<6;j++){
   const w=.17+.077*(j*3%5);
   model(lid,-.326+w*.5+.043*(j%3),.402-j*.059,-.037,w,.021,.009,[leaf,0x84d6ff,amber][j%3],7)
  }
  model(lid,0,.242,.024,.759,.449,.026,0x365c86,5);
  emblem(lid,.238,.042,0xa4ffe5,2.26);
  return pose(n,m,.345,y-.048+.1*sin(pitch),z-.102*cos(pitch))
 }
 function accessories(n,m,h){
  const p=n.partner,id=p.id,far=abs(n.x-camera.position.x)+abs(n.z-camera.position.z)>31;
  if(p.native)return id==='coder'&&p.lift>.008&&!far&&laptopPose(n,m);
  if(far){model(m,0,.2,-.287,.49,.52,.265,id==='courier'?amber:ink);return false}
  const busy=n.down||n.panic||n.swim||n.angry||n.follow||n.strike>0||n.overtime>sim;
  if(id==='coder'){
   backpack(m,false);
   model(m,0,.175,.189,.237,.339,.047,n.palette);
   emblem(m,.16,.216,light,1.09);
   for(const q of [-1,1]){
    model(h,q*.225,.033,.099,.022,.032,.271,ink);
    for(const k of [-1,1]){
     model(h,q*.111,.017+.067*k,.233,.192,.023,.027,ink);
     model(h,q*.111+.085*k,.017,.233,.023,.137,.026,ink)
    }
    model(h,q*.163,.048,.24,.027,.025,.013,light)
   }
   model(h,0,.036,.234,.05,.024,.027,ink);
   model(h,.087,.278,-.028,.122,.103,.197,n.hair,0,0,0,.42);
   if(!busy&&p.lift>.008)return laptopPose(n,m)
  }else if(id==='courier'){
   model(h,0,.16,-.008,.51,.145,.513,amber);
   model(h,0,.27,-.026,.398,.139,.399,amber);
   model(h,0,.13,.204,.58,.056,.326,0xe06b25);
   model(h,0,.2,.251,.188,.043,.012,light);
   model(m,0,.179,-.348,.617,.573,.381,0xe58422);
   model(m,0,.436,-.348,.646,.114,.418,amber);
   model(m,0,.214,-.547,.629,.089,.023,light);
   for(const q of [-1,1])model(m,q*.181,.215,.17,.061,.521,.041,ink);
   if(!busy){
    model(m,0,.191,.441,.481,.342,.309,0xd78b41);
    model(m,0,.191,.443,.085,.348,.318,0xffda95);
    model(m,.144,.191,.601,.101,.091,.014,light);
    return pose(n,m,.282,.105,.424)
   }
  }else if(id==='vendor'){
   model(h,0,.266,0,.494,.14,.513,light);
   model(h,0,.182,.183,.581,.068,.311,light);
   for(let i=-1;i<=1;i++)model(h,i*.229,.202,.189,.098,.099,.312,0xf14b3f);
   model(m,0,.038,.185,.402,.465,.047,light);
   for(const q of [-1,1])model(m,q*.148,.35,.18,.045,.227,.035,light);
   model(m,0,.087,.217,.213,.137,.021,0xd95735);
   if(!busy){
    model(m,0,.127,.521,.769,.062,.387,0xae5731);
    for(let i=-1;i<=1;i++){
     model(m,i*.229,.253,.525,.199,.194,.195,[0xb7db43,0xea4336,0xffaa25][i+1],0,0,0,0,frag);
     model(m,i*.229+.029,.351,.521,.091,.048,.062,0x39934f,0,0,0,.49)
    }
    return pose(n,m,.34,.074,.447)
   }
  }else{
   backpack(m,true);
   model(h,0,.247,-.026,.466,.183,.457,0xffd17c);
   model(h,0,.184,-.026,.484,.074,.467,0x30765e);
   model(h,0,.141,0,.674,.053,.685,0xe2ab55);
   for(const q of [-1,1])model(m,q*.098,.309,.222,.026,.308,.024,ink,0,0,0,-.34*q);
   model(m,0,.123,.249,.289,.177,.119,ink);
   model(m,.038,.123,.326,.126,.126,.053,0x5ccde1,5);
   model(m,-.09,.161,.313,.054,.029,.017,light)
  }
  return false
 }
 // A small reusable set of world-space placards. The game already hides
 // fxLayers during reflection and shadow passes, so text never gets mirrored.
 function bubble(i){
  if(labels[i])return labels[i];
  const canvas=document.createElement('canvas');
  canvas.width=720;canvas.height=144;
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.NoColorSpace;
  const mat=new T.ShaderMaterial({uniforms:{badge:{value:map},fade:{value:1}},transparent:true,depthTest:false,depthWrite:false,
   vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 uv0;uniform sampler2D badge;uniform float fade;void main(){vec4 c=texture2D(badge,uv0);gl_FragColor=vec4(c.rgb,c.a*fade);}'});
  const mesh=new T.Mesh(new T.PlaneGeometry(1,1),mat);
  mesh.renderOrder=81;FX.add(mesh);labels.push(mesh);
  return mesh
 }
 function paint(mesh,p){
  const map=mesh.material.uniforms.badge.value,g=map.image.getContext('2d'),a='#'+types[p.id][1].toString(16).padStart(6,'0');
  g.clearRect(0,0,720,144);
  g.font='900 49px "Microsoft YaHei",sans-serif';
  const width=min(690,ceil(g.measureText(p.line).width)+82);
  g.fillStyle='#fff9e9';g.strokeStyle='#18253c';g.lineWidth=7;g.lineJoin='round';
  g.beginPath();g.roundRect(360-width/2,7,width,103,34);g.fill();g.stroke();
  g.beginPath();g.moveTo(329,106);g.lineTo(346,136);g.lineTo(385,106);g.fill();g.stroke();
  g.fillRect(332,98,51,12);
  g.fillStyle=a;g.beginPath();g.arc(386-width/2,59,10,0,TAU);g.fill();
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#14263b';
  g.fillText(p.line,369,60,width-67);
  map.needsUpdate=true;mesh.userData.note=p.serial
 }
 function draw(){
  let i=0;
  for(const n of cast){
   const p=n.partner;
   if((!p.ttl&&!p.fold)||n.seated&&!n.captured||n.down||n.rescuedDown>0)continue;
   const d=hypot(camera.position.x-n.x,camera.position.y-n.y-2,camera.position.z-n.z);
   if(d>22)continue;
   if(n.captured&&p.fold>0)personMesh(n);
   if(i>=3||!p.ttl)continue;
   // Hide the complete line behind a wall, never individual characters.
   const ray=V(n.x,n.y+1.49,n.z).sub(camera.position),depth=ray.length();
   if(depth>.41&&scanRay(camera.position,ray.normalize(),depth-.19,false).o)continue;
   const label=bubble(i++);
   if(label.userData.note!==p.serial)paint(label,p);
   const height=clamp(d*.115,.32,1.08);
   label.quaternion.copy(camera.quaternion);
   label.scale.set(5*height,height,1);label.visible=true;
   const raised=clamp((p.arm-.095)/.185)*clamp((.585-p.arm)/.165);
   label.position.set(n.x,n.y+2.055+raised*.31+height*.48+.028*sin(sim*6),n.z);
   label.material.uniforms.fade.value=clamp(p.ttl*5)
  }
  for(;i<labels.length;i++)labels[i].visible=false
 }
 return {setup,tick,draw,capture,release,describe,title,accessories,commuter}
})();
