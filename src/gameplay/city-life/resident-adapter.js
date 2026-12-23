// Public street appearances are separate from the pedestrian lease. The
// key survives a trip outside the draw radius and a rebuilt market group.
const StreetActors=(()=>{
 const costume=new Set(['','moth','bamboo','opera','flight','grocery','fan','practice','photo','guide','teaCup','hauler']);
 const kinds=new Set(['sun','tent','river','tea','cake','lunch','plant','d5','rain','late','sugar','mat','work',
   'parcel','maps','stroll','cosplay','grocery','fitness','outing','laneCart','angler','clothes']);
 const names={bamboo:'竹海伞客',opera:'锦狐花旦',flight:'橘子星航员',moth:'流萤机匠',practice:'晨练大爷',
   grocery:'买菜嬢嬢',photo:'摄影大爷',guide:'街拍大姐',fan:'扇舞嬢嬢'};
 const vanished=new Set(),loose=new Map();
 function reset(){
   vanished.clear();loose.clear();StreetResponse.reset();StreetAlarmPeople.reset()
 }
 function bind(o){
   if(!o?.people?.length)return;
   const area=o.kind==='laneCart'?0:o.kind==='angler'?3:o.kind==='clothes'?4:2;
   const id=area===0?o.id:o.key;
   for(const n of o.people){
     n.streetKey='street:'+area+':'+id+':'+o.kind+':'+n.index;
     if(vanished.has(n.streetKey))n.captured=true
   }
 }
 function original(fn){
   if(typeof StreetImpacts!=='undefined'&&StreetImpacts.forPeople)StreetImpacts.forPeople(fn);
   else for(const o of groups)for(const n of o.people)fn(n)
 }
 function each(fn){
   const show=n=>{
     if(!n.dead&&!n.captured&&!n.streetDown&&!n.onTrike&&!n.pooled&&!n.down&&!n.gathering?.gone&&!n.gathering?.entry)fn(n)
   };
   original(show);for(const n of loose.values())show(n)
   if(typeof StreetPlay!=='undefined')StreetPlay.forPeople(show)
 }
 function owns(n){
   if(!n?.streetKey||n.dead||n.down||n.captured||n.streetDown||n.onTrike||n.pooled)return false;
   if(loose.get(n.streetKey)===n)return true;
   const o=n.gathering;
   return !!o&&!o.gone&&!o.pack&&!o.entry&&!o.stop?.o?.dead&&!vanished.has(n.streetKey)&&
     o.people[n.index]===n&&!!o.impactSet&&!loose.has(n.streetKey)
 }
 function describe(n){
   if(!owns(n))return null;
   const folk=NeighTalk.role(n),look=n.streetLook||'';
   const name=n.name||names[look]||NeighTalk.nickname(n)||(
     n.jobStyle===3?'街边摊主':n.gathering?.tiles?'牌友':n.gathering?.kind==='tent'?'露营客':'街坊');
   const id=n.jobStyle===3?'vendor':n.courier?'courier':n.work?'coder':'walker';
   const g=n.gathering;
   const echo=n.orbEcho||n.streetTask||g&&(g.tiles||g.tableInUse||g.vendor&&n.jobStyle===3||
      player?.stool?.p===g.stop||busy(g));
   return {id,name,color:n.palette??0x468c9e,key:n.streetKey,street:true,n,...(echo?{echo:true}:{}),look:[
      n.styleId??n.id,n.variant??0,n.jobStyle??-1,n.skin??null,n.hair??null,n.pants??null,look,folk]}
 }
 function valid(d){
   if(!d?.street||!['walker','coder','courier','vendor'].includes(d.id)||typeof d.key!=='string'||
      !Array.isArray(d.look)||d.look.length!==8)return false;
   const m=/^street:(0|2|3|4):(-?\d{1,9}):([A-Za-z0-9]+):[0-3]$/.exec(d.key);
   const number=(v,l,h)=>Number.isInteger(v)&&v>=l&&v<=h;
   const [style,variant,job,skin,hair,pants,look,folk]=d.look;
   return !!m&&kinds.has(m[3])&&(m[1]==='0')===(m[3]==='laneCart')&&(m[1]==='3')===(m[3]==='angler')&&
     (m[1]==='4')===(m[3]==='clothes')&&(m[1]!=='4'||d.echo===true&&d.id==='vendor')&&
     typeof d.name==='string'&&d.name.length<=12&&number(d.color,0,0xffffff)&&
     number(style,0,1e7)&&number(variant,0,5)&&number(job,-1,11)&&[skin,hair,pants].every(v=>v===null||number(v,0,0xffffff))&&
     costume.has(look)&&['','uncle','aunt','sis'].includes(folk)
 }
 function hydrate(d){
   if(!valid(d))return null;
   const [styleId,variant,jobStyle,skin,hair,pants,streetLook,folk]=d.look;
   const n={type:'citizen',id:styleId,name:d.name,styleId,variant,jobStyle,palette:d.color,
     skin:skin??undefined,hair:hair??undefined,pants:pants??undefined,streetLook,folk,
     streetKey:d.key,orbEcho:!!d.echo,captured:true,phase:TAU*unit(styleId),speed:0,step:0,down:0,tilt:0,wave:0,panic:0,look:0,strike:0};
   return {id:d.id,name:d.name,color:d.color,key:d.key,street:true,...(d.echo?{echo:true}:{}),look:d.look.slice(),n}
 }
 function silence(n){
   if(voice?.n===n){voice=answer=null;voices.hidden=true}
   if(answer?.mate===n)answer=null;
   if(n.gathering?.callout?.n===n)MarketTalk.forget(n.gathering)
 }
 function hide(d){
   if(!valid(d))return false;
   const released=loose.get(d.key);
   if(released){silence(released);released.captured=true;loose.delete(d.key)}
   // A game in progress, order or mission keeps its original participants.
   if(d.echo)return true;
   vanished.add(d.key);
   original(n=>{
     if(n.streetKey!==d.key)return;
     n.captured=true;
     silence(n)
   });
   return true
 }
 function capture(n){
   const d=describe(n);if(!d||!hide(d))return false;
   // Keep the actual object for the orb. The scene owns a hidden stand-in
   // so that its chair, lead index and teardown logic remain well-defined.
   const o=n.gathering;
   if(o&&!d.echo){
     const held={...n};o.people[n.index]=held;
     if(o.host===n)o.host=held;
     if(o.stop?.host===n)o.stop.host=held;
     if(o.kind==='angler')RiverUncle.replace(n,held);
     n.gathering=null;n.courtSit=n.lie=false;n.pose=''
   }
   return d
 }
 function release(item,x,y,z){
   const data=hydrate(item);
   if(!data||![x,y,z].every(Number.isFinite)||obAt(x,y+.09,z,.34,1.78))return false;
   if(loose.has(item.key))return false;
   const {n:model,...record}=data;
   const n=item.n?.streetKey===item.key&&item.n.captured&&!item.n.gathering?item.n:model;
   hide(data);
   const a=atan2(player.x-x,player.z-z);
   Object.assign(n,model,{x,y,z,a,x0:x,z0:z,rest:a,heading:a,orbRecord:record,dead:false,captured:false,pooled:false,
     seated:false,courtSit:false,lie:false,pose:'',gathering:null,bringStool:false,streetDown:null,
     backAt:sim,backLine:false,stayQuiet:sim+6.3,walkAway:sim+3.28,vy:0,vx:0,vz:0});
   loose.set(item.key,n);if(!Object.isFrozen(item))item.n=n;
   return n
 }
 function restore(d,x,y,z){
   if(!valid(d))return false;
   if(x!=null)return loose.get(d.key)||release(hydrate(d),x,y,z);
   const n=loose.get(d.key);
   if(n){silence(n);n.dead=true}
   loose.delete(d.key);
   if(d.echo)return true;
   vanished.delete(d.key);
   original(n=>{if(n.streetKey===d.key)n.captured=false});
   return true
 }
 const back=[
   ['哎哟，我啷个走到这儿来了？','Hang on, how did I get here?'],
   ['咦，刚才那条街喃？','Where did the street go?'],
   ['哪个把灯关了一哈？我有点晕。','Who turned the lights out? My head is spinning.'],
   ['等一哈，我的方向感还没出来。','Give me a second. My bearings are still in there.']
 ];
 function tick(dt,p){
   StreetAlarmPeople.recover(p);
   for(const n of loose.values()){
     if(n.dead||spotDistance(n,p)>145**2){
       // A downed actor cannot be targeted. Keep its original descriptor
       // so crossing a stream boundary during a fall still restores it.
       restore(n.orbRecord);
       continue
     }
     if(n.streetDown||n.captured)continue;
     const t=sim-n.backAt;
     if(!n.backLine&&t>.19&&t<4.8&&spotDistance(n,p)<22**2&&
        !(voice&&sim<voice.end&&(voice.k==='recipient'||voice.priority>=3))){
       const words=n.streetLook==='flight'?['哎，落地了？这又是哪个星球？','Touchdown? Which planet is this?']:
         n.jobStyle===3?['啊？我的摊摊还在原地不？','Huh? Is my stall still back there?']:back[n.id%back.length];
       n.backLine=speak(n,words,'streetReturn',2)
     }
     n.tilt=t<1.05?.135*(1-t/1.05):0;
     if(sim<n.walkAway){n.a=n.rest+.34*sin(t*5.4)*clamp(1.48-t*.36);continue}
     const speed=1.17,dx=sin(n.a)*speed*dt,dz=cos(n.a)*speed*dt;
     const y=floorAt(n.x+dx,n.y+.26,n.z+dz,.22);
     if(abs(y-n.y)>.32||obAt(n.x+dx,y+.08,n.z+dz,.31,1.71)||overWater(n.x+dx,n.z+dz)||
        (n.x-n.x0)**2+(n.z-n.z0)**2>14**2&&dx*(n.x-n.x0)+dz*(n.z-n.z0)>0){
       n.heading=n.a+PI*.83;n.a=n.heading;n.speed=0
     }else{n.x+=dx;n.z+=dz;n.y=y;n.speed=speed;n.step+=dt*5.7}
   }
 }
 function draw(){
   StreetAlarmPeople.draw();
   for(const n of loose.values())if(!n.streetDown&&!n.captured&&spotDistance(n,camera.position)<65**2)personMesh(n)
 }
 function shadows(blob){
   StreetAlarmPeople.shadows(blob);
   for(const n of loose.values())if(!n.streetDown&&spotDistance(n,camera.position)<37**2)blob(n.x,n.y,n.z,.81,.72,-n.a);
   if(typeof StreetPlay!=='undefined')StreetPlay.forPeople(n=>{
     if(!n.streetDown)blob(n.x,n.y,n.z,.81*(n.playScale||1),.72*(n.playScale||1),-n.a)
   })
 }
 function released(fn){for(const n of loose.values())fn(n)}
 function near(x,y,z,r){
   for(const n of loose.values())if(!n.streetDown&&abs(n.y-y)<1.77&&(n.x-x)**2+(n.z-z)**2<(r+.34)**2)return true;
   return StreetAlarmPeople.near(x,y,z,r)
 }
 return {each,owns,describe,capture,release,hydrate,hide,restore,bind,reset,tick,draw,shadows,near,released,silence,
   react:StreetResponse.react,leg:StreetResponse.leg,canKick:StreetResponse.canKick}
})();
