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
  ['coder',-161.6,-27.2,-1.99],['courier',-158.2,17.4,-.75],
  ['vendor',-64.43,175.26,-1.13],['walker',-53.1,145.9,-2.12],
  ['vendor',-862,-1597.93,PI],['walker',-66.68,168.12,-.58]
 ];
 let caption=null,drawn=-1;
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
  clear();caption=null;drawn=-1;
  cast.length=0;
  for(const n of crowd)if(n.partner)cast.push(n);
  const keep=seed;
  for(const [i,[id,x,z,a]] of starts.entries()){
   if(cast.some(n=>n.partner.homeX===x&&n.partner.homeZ===z))continue;
   const n=civilian(x,z);
   Object.assign(n,{a,heading:a,life:64,vital:64,rescuedDown:0,skin:0xf5b57e});
   enlist(n,id);
   n.partner.homeX=x;n.partner.homeZ=z;
   n.walkFriend=true;n.walkHome='nsfriend'+i
  }
  seed=keep
 }
 function title(n){
  if(n.orbTitle)return n.orbTitle;
  if(n.partner&&!n.partner.native)return n.name;
  return (bossAtWork(n)?'老板':n.work?professions[n.role]:n.courier?'骑手':'市民')+' '+NeighTalk.nickname(n)
 }
 /* @include gameplay/pedestrians/orb-residents.js */
 function speak(n,text,d=2.35){
  const p=n.partner;
  for(const o of cast)if(o!==n&&o.partner.ttl&&abs(o.y-n.y)<1.7&&blip(o,n)<2.1)o.partner.ttl=0;
  p.line=text;p.ttl=d*1.5;p.serial=++call;n.stayQuiet=sim+d+.45;
  if(sayWho===n)talkEnd=now
 }
 // Only create the street citizen after a successful station encounter.
 function commuter(){
  const keep=seed,n=civilian(player.x,player.z);
  seed=keep;
  Object.assign(n,{life:64,vital:64,rescuedDown:0,skin:0xf5b57e,work:true,role:0});
  enlist(n,'coder');
  n.orbKey=walkKey(n);
  return capture(n,true)
 }
 function tick(t){
  recycleStandins();
  for(const n of cast){
   const p=n.partner;
   p.ttl=max(0,p.ttl-t);
   if(n.walkId&&!ZoneNet.local(n.walkId)){p.clock+=t;continue}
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
   if(!n.panic&&(!p.out||p.clock<2.73))n.wait=max(n.wait,.32);
   if(p.rise>0){
    p.rise=max(0,p.rise-t);p.scale=1-(p.rise/.27)**2;
    continue
   }
   if(p.out&&p.clock<2.45&&!n.panic)n.a=n.heading+sin(p.clock*4.7)*clamp(1-p.clock*.39)*.32
  }
 }
 // Align the hands with the parcel or serving board.
 function pose(n,m,w,y,z){
  for(const q of [-1,1]){
   const x=q*.355,ex=q*(w+.081),ey=(y+.36)*.5-.115,ez=z*.38;
   People.art.arm(People.of(n),m,q,V(x,.36,0),V(ex,ey,ez),V(q*w,y,z))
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
 function accessories(n,m,h){
  const p=n.partner,id=p.id,far=abs(n.x-camera.position.x)+abs(n.z-camera.position.z)>31;
  if(p.native)return false;
  if(far){model(m,0,.2,-.287,.49,.52,.265,id==='courier'?amber:ink);return false}
  const busy=n.down||n.panic||n.swim||n.angry||n.follow||n.strike>0||n.overtime>sim;
  if(id==='coder'){
   backpack(m,false);
   model(m,0,.175,.189,.237,.339,.047,n.palette);
   emblem(m,.16,.216,light,1.09);
  }else if(id==='courier'){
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
   for(const q of [-1,1])model(m,q*.098,.309,.222,.026,.308,.024,ink,0,0,0,-.34*q);
   model(m,0,.123,.249,.289,.177,.119,ink);
   model(m,.038,.123,.326,.126,.126,.053,0x5ccde1,5);
   model(m,-.09,.161,.313,.054,.029,.017,light)
  }
  return false
 }
 // Share the same screen-space caption as bystanders. Select the newest
 // visible remark while the citizen's folding mesh still follows the orb.
 function speaker(){return drawn===frame?caption:null}
 function draw(){
  caption=null;drawn=frame;
  for(const n of cast){
   const p=n.partner;
   if((!p.ttl&&!p.fold)||n.seated&&!n.captured||n.down||n.rescuedDown>0)continue;
   const d=hypot(camera.position.x-n.x,camera.position.y-n.y-2,camera.position.z-n.z);
   if(d>22)continue;
   if(n.captured&&p.fold>0)personMesh(n);
   if(!p.ttl||caption&&p.serial<caption.partner.serial||!projected(n.x,n.y+1.49,n.z).in)continue;
   const ray=V(n.x,n.y+1.49,n.z).sub(camera.position),depth=ray.length();
   if(depth>.41&&scanRay(camera.position,ray.normalize(),depth-.19,false).o)continue;
   caption=n
  }
 }
 return {setup,tick,draw,speaker,capture,release,describe,title,accessories,commuter,hide,restore,bind,unbind,clear,playerEcho}
})();
