// One local disc per checked pet patch. A throw moves that same disc
// through the hand, air, a dog's mouth and back. No inventory or rewards.
;(()=>{
 const {arm,disk,hand,oval}=ParkBits,ground={x:0,y:0,z:0};
 const px=h=>h.headX??h.X??h.x,pz=h=>h.headZ??h.Z??h.z,py=h=>h.up??h.y;
 const gap=(h,p)=>hypot(px(h)-p.x,pz(h)-p.z);
 const activePet=(q,h)=>!h.alarm&&q.pets.some(v=>v.h===h);
 function floorOf(x,y,z,r=.18){
   const b=floorAt(x,y+.19,z,r);
   if(!Number.isFinite(b)||abs(b-y)>.225||overWater(x,z)||obAt(x,b+.047,z,r,.634,.13))return null;
   return b
 }
 function patch(o){
   if(o.disc)return o.disc;
   if(o.discCheck>sim)return null;
   o.discCheck=sim+1.38;
   // Keep the loose disc beside the resting animal, outside its paws.
   // Its anchor stays put while a pet wanders or retrieves a throw.
   const a=o.a||0,c=cos(a),s=sin(a),r=o.cat?.49:.64;
   for(const [u,v] of [[r,.11],[-r,.11],[.12,-.79],[-.15,.81]]){
     const x=o.x+c*u+s*v,z=o.z-s*u+c*v,y=floorOf(x,o.y,z,.249);
     if(y!=null)return o.disc={x,y:y+.046,z,spin:o.a||0,tilt:.02}
   }
 }
 function home(c){
   const h=c.h,n=c.n;
   if(!n)return {x:h.x,y:h.y,z:h.z};
   const s=sin(n.a),a=cos(n.a);
   return {x:n.x+.77*a+.816*s,y:n.y,z:n.z-.77*s+.816*a}
 }
 function freeDog(q){
   const c=q.chase;
   if(!c)return;
   if(c.h.fetch===c){
     c.h.fetch=null;c.h.speed=0;c.h.sniff=0
   }
   q.chase=null
 }
 function resetPets(q){
   freeDog(q);q.pet=q.invite=q.pick=q.patch=q.beacon=null;
   hideDisc();
   if(badge){badge.pet=null;badge.hidden=true}receiver=null;
   q.offerAt=null;q.pat=null;q.lock=null;q.disc=null;
   q.flying=q.focusWho=q.lastFoot=null;q.lift=0;q.followThrough=0;q.touching=0;
   q.pets.length=q.discs.length=0
 }
 function alarm(q,h,o){
   const touched=q.pet===h||q.pat===h||q.invite===h||q.lock?.pet===h||q.focusWho===h;
   const lost=q.offerAt===o||q.chase?.h===h||q.pick===o||q.lock?.pick===o;
   if(o.disc){
     const i=q.discs.indexOf(o.disc);
     if(i>=0)q.discs.splice(i,1);
     o.disc=null;o.discCheck=sim+9
   }
   const i=q.pets.findIndex(v=>v.h===h);
   if(i>=0)q.pets.splice(i,1);
   if(!touched&&!lost)return;
   if(pressedKey?.q===q)pressedKey=null;
   if(framed===q)framed=framing=null;
   if(current?.q===q)current=null;
   if(q.offerAt===o||q.chase?.h===h){
     if(q.offerAt){q.offerAt.disc=null;q.offerAt.discCheck=sim+9}
     freeDog(q);q.disc=q.flying=q.offerAt=q.lastFoot=null;
     q.lift=q.followThrough=0
   }
   if(badge){badge.pet=null;badge.hidden=true}
   hideDisc();q.beacon=null;
   receiver=null;q.pet=q.invite=q.pat=q.lock=q.pick=q.patch=q.focusWho=null;
   q.touching=0;q._until=-1
 }
 function homeward(c){
   c.phase='home';c.retrace=!corridor(c,home(c));c.retry=0
 }
 function rest(q,at){
   const d=q.disc;
   if(d){
     const y=floorOf(at.x,at.y,at.z,.157),o=q.offerAt;
     if(y==null&&o){o.disc=null;o.discCheck=0}
     else if(y!=null)Object.assign(d,{x:at.x,y:y+.046,z:at.z,tilt:.02});
   }
   q.disc=q.flying=q.offerAt=q.lastFoot=null;q.lift=q.followThrough=0;q.lock=null;
   if(q.chase)homeward(q.chase)
 }
 function putDown(q,p){
   if(q.flying)return rest(q,q.flying.last);
   if(q.chase?.phase==='back')return rest(q,q.chase);
   if(q.chase?.phase==='out')return rest(q,q.disc);
   const at={x:p.x+sin(p.a)*.91,y:p.y,z:p.z-cos(p.a)*.91};
   rest(q,blip(q.offerAt,at)>12.19||!corridor(p,at)?p:at)
 }
 // Test the whole short reach, also on release. Looking around a corner
 // or holding the action while moving cannot pull a prop through a thin fence.
 function armClear(p,x,z,r=.127){
   const d=hypot(x-p.x,z-p.z),steps=ceil(d/.221);
   for(let j=1;j<=steps;j++){
     const k=j/steps;
     if(obAt(mix(p.x,x,k),p.y+.087,mix(p.z,z,k),r,1.29,.056))return false
   }
   return true
 }
 // A hand reaches over a seat, but not through a wall or another block.
 function clearToPet(p,h){
   if(!h.bench)return armClear(p,px(h),pz(h));
   const eye=V(p.x,p.y+1.24,p.z),ray=V(px(h),py(h)+.31,pz(h)).sub(eye);
   const d=ray.length();
   return d<.01||scanRay(eye,ray.normalize(),d,false).d>d-.08
 }
 function reach(q,p,h,o){
   const d=gap(h,p);
   if(d>2.6||abs(py(h)-p.y)>.64||h.fetch)return;
   const dot=((px(h)-p.x)*sin(p.a)-(pz(h)-p.z)*cos(p.a))/max(.01,d);
   if(d>1.1&&dot<.06||!clearToPet(p,h))return;
   const rank=d-.39*dot;
   if(d<=1.9){
     if(rank<q.petRank){q.petRank=rank;q.pet=h;q.patch=o}
   }else if(rank<q.inviteRank){q.inviteRank=rank;q.invite=h}
 }
 function survey(q,p){
   q.pets.length=q.discs.length=0;
   q.invite=q.pick=q.pet=q.patch=null;q.petRank=q.inviteRank=Infinity;
   let closest=4.6;q.beacon=null;
   CityLife.pet.each((h,n,o)=>{
     if(gap(h,p)>19||abs(p.y-py(h))>4)return;
     q.pets.push({h,n,o});
     reach(q,p,h,o);
     if(h.carried||h.bench||blip(o,p)>15)return;
     const d=patch(o);
     if(!d||q.discs.includes(d))return;
     q.discs.push(d);
     if(d===q.disc||abs(d.y-p.y)>.63)return;
     const dx=d.x-p.x,dz=d.z-p.z,r=hypot(dx,dz);
     if(r>=closest||r>.62&&(dx*sin(p.a)-dz*cos(p.a))<.14*r)return;
     if(!armClear(p,d.x,d.z))return;
     q.beacon=d;closest=r;q.pick=r<1.87?o:null
   });
   if(!q.pets.length)q.focusWho=null;
   if(q.chase&&!activePet(q,q.chase.h)){
     if(q.disc&&!q.flying&&q.chase.phase==='back')rest(q,q.chase);
     else if(q.disc&&!q.flying&&q.chase.phase==='out')rest(q,q.disc);
     freeDog(q)
   }
   if(q.disc&&(!q.pets.some(v=>v.o===q.offerAt)||vehicle||p.stool||p.fly||p.swim||!free()||blip(q.offerAt,p)>12.4)){
     // Leaving, opening the map or losing a room connection drops the
     // prop at the last safe patch. Nothing is thrown on key cancellation.
     putDown(q,q.lastFoot||p);q._until=-1
   }else if(q.disc&&inHand(q)){
     q.lastFoot??={};Object.assign(q.lastFoot,{x:p.x,y:p.y,z:p.z,a:p.a})
   }
   if(q.pat&&(!free()||p.stool||!activePet(q,q.pat)||gap(q.pat,p)>2.68||
     q.pet!==q.pat&&!clearToPet(p,q.pat))){q.pat=null;q.touching=0}
   // Do not let a loose disc win over another activity. A real pet or
   // a prop already in hand keeps its prompt as the group walks past.
   q.priority=q.disc||q.touching?2:q.pet?0.51:-.69;
   if(q.pet&&!q.disc&&!q.lock){q.x=px(q.pet);q.z=pz(q.pet);q.y=py(q.pet)}
   else if(q.pick&&!q.lock&&!q.disc){q.x=q.pick.disc.x;q.z=q.pick.disc.z;q.y=q.pick.disc.y}
   else {q.x=p.x;q.z=p.z;q.y=p.y}
 }
 function inHand(q){
   return !!q.disc&&!q.flying&&q.chase?.phase!=='back'&&q.chase?.phase!=='out'
 }
 const campusCopy=new Map((typeof swunCats==='function'?swunCats():[]).map(home=>[home.key,home]));
 const petName=h=>campusCopy.get(h.campusKey)?.name||(h.id>=4?['摸摸猫','Pet cat']:['摸摸狗','Pet dog']);
 let badge,receiver,discBadge,pressedDisc;
 function hideDisc(){
   pressedDisc=null;
   if(discBadge){discBadge.hidden=true;discBadge.disc=null}
 }
 function visibleDisc(q){
   return q.beacon&&!q.disc&&!q.touching&&!q.lock&&free()&&!player.stool&&!pressedKey&&
     (!current||current.q===q)&&(!q.pick||current?.q===q&&active('f'))
 }
 function hotkey(){
   return padActive?(typeof SceneKeys!=='undefined'&&SceneKeys.padSecondary?.()||'Y'):touchUI?'':mapped()?SceneKeys.label('play-f',''):'F'
 }
 function discHint(q){
   if(!visibleDisc(q))return hideDisc();
   const d=q.beacon,mark=projected(d.x,d.y+.167,d.z);
   if(!mark.in&&!q.pick)return hideDisc();
   if(!discBadge){
     const b=discBadge=document.createElement('button');
     b.type='button';b.id='discHello';b.translate=false;
     b.append(document.createElement('span'));
     b.onpointerdown=e=>{e.stopPropagation();pressedDisc=e.button===0?b.disc:null};
     b.onpointercancel=()=>{pressedDisc=null};
     b.onclick=e=>{
       e.preventDefault();e.stopPropagation();
       const live=site('pet');
       // Revalidate the same disc on both edges. Targeting its own
       // button leaves a nearby pet's tap/hold shortcut untouched.
       if(live&&visibleDisc(live)&&!b.hidden&&!b.disabled&&live.pick?.disc===b.disc&&
          (!e.detail||pressedDisc===b.disc)&&down('f','disc'))up('f','disc');
       pressedDisc=null
     };
     $('battle').appendChild(b)
   }
   const code=hotkey(),hold=q.pet&&code;
   const caption=!q.pick?lang(['靠近捡飞盘','Move closer · Disc']):
     hold?lang(['长按 '+code+' 捡飞盘','Hold '+code+' · Pick up disc']):
     (code?code+' ':'')+lang(['捡飞盘','Pick up disc']);
   discBadge.disc=d;if(discBadge.disabled!==!q.pick)discBadge.disabled=!q.pick;
   write(discBadge.firstElementChild,caption);
   const edge=window.parkLanguage.en?96:65;
   const pos=StreetHud.actionPoint({...mark,y:mark.y-10},edge*2,44),x=pos.x;
   let y=pos.y;
   if(badge&&!badge.hidden&&abs(x-parseInt(badge.style.left,10))<edge+76){
     const at=parseInt(badge.style.top,10);
     if(abs(y-at)<48){
       if(y>111)badge.style.top=round(y-49)+'px';
       else y=at+49
     }
   }
   discBadge.style.left=round(x)+'px';discBadge.style.top=round(y)+'px';if(discBadge.hidden)discBadge.hidden=false
 }
 function hint(q){petHint(q);discHint(q)}
 function petHint(q){
   const h=q.pet||q.invite;
   if(!h||q.disc||q.touching||q.lock||!free()||player.stool||pressedKey||
      q.pet&&(current?.q!==q||!active('f'))||!q.pet&&current&&current.q!==q){
     if(badge)badge.hidden=true;return
   }
   const mark=projected(px(h),py(h)+(h.carried?1.48:h.cat?.92:1.09),pz(h));
   // Only a usable action follows an animal outside the viewport.
   if(!mark.in&&!q.pet){if(badge)badge.hidden=true;return}
   if(!badge){
     badge=document.createElement('button');badge.type='button';
     badge.id='petHello';badge.translate=false;
     badge.append(document.createElement('span'));
     // The button survives a trip to the main menu. Look up the new
     // site after every reset instead of keeping a previous game alive.
     badge.onpointerdown=e=>{e.stopPropagation();receiver=e.button===0?badge.pet:null};
     badge.onpointercancel=()=>{receiver=null};
     badge.onclick=e=>{
       e.preventDefault();e.stopPropagation();
       const live=site('pet');
       if(!badge.hidden&&live?.pet&&live.pet===badge.pet&&(!e.detail||receiver===live.pet)&&
         current?.q===live&&active('f')&&!pressedKey)tap('f');
       receiver=null
     };
     $('battle').appendChild(badge)
   }
   const name=lang(petName(h));
   const code=hotkey();
   const caption=q.pet?(code?code+' ':'')+name:lang(['靠近','Move closer · '])+name;
   badge.pet=h;if(badge.disabled!==!q.pet)badge.disabled=!q.pet;
   write(badge.firstElementChild,caption);
   // Leave clear space for the reticle, owner dialogue and action bar.
   const edge=window.parkLanguage.en?91:54;
   const pos=StreetHud.actionPoint({...mark,y:mark.y-7},edge*2,44),x=pos.x;
   const bottom=max(105,min(H*.75,H-(touchUI?124:136)));
   let y=min(bottom,pos.y);
   const feed=$('onToasts');
   if(feed?.childElementCount&&abs(x-W*.5)<edge+165){
     const at=H*.4;
     if(y<at+48&&y>at-42*feed.childElementCount)y=min(bottom,at+48)
   }
   badge.style.left=round(x)+'px';badge.style.top=round(y)+'px';
   if(badge.hidden)badge.hidden=false
 }
 function offer(q,p){
   if(q.disc){
     if(!inHand(q))return {e:['收手','Stop'],hands:true,hint:q.chase?.phase==='back'?['叼回来啦！','Here it comes!']:
       q.chase?['追上飞盘啦','After the disc!']:['飞盘落地后可以再捡','Pick it up after it lands']};
     const t=held(q,'f');
     return {e:['放地上','Put down'],f:t>=0?['松手抛出','Release']:['扔飞盘','Throw disc'],
       hands:true,hint:t<0?['朝空地抛，按住扔远点','Aim at open ground. Hold for distance.']:
         t<.39?['抛近点','Short toss']:t<.81?['往前扔','A little farther']:['瞄准啦，松手！','Ready! Let go!']}
   }
   const h=q.lock?.pet||q.pet,d=q.lock?.pick||q.pick;
   if(!h&&!d&&!q.touching)return;
   if(!h&&!d)return {hint:q.title,hands:true};
   const cat=h?.id>=4;
   const label=h?petName(h):['捡飞盘','Pick up disc'];
   const extra=h&&d,ready=extra&&held(q,'f')>=.44;
   const owner=q.patch?.petSpeaker;
   const nativeE=owner&&CityLife.near?.()===q.patch.stop?['搭话','Chat']:null;
   return {f:ready?['松手拿飞盘','Release for disc']:label,nativeE,hands:q.touching>0,
     hint:campusCopy.get(h?.campusKey)?.offer||(extra?['轻碰摸摸，长按捡飞盘','Tap to pet. Hold for the disc.']:
       h?(cat?['喵，耳朵动了一下','A little ear twitch']:['它正摇尾巴','Look at that tail!']):
       ['草地上有个飞盘','A disc on the ground'])}
 }
 function pet(q,h){
   q.pat=h;q.touching=.83;h.patUntil=sim+.94;h.greet=sim;
   if(h.id>=4)h.callAt=sim+.076;
   const owner=q.pets.find(v=>v.h===h)?.n;
   const lines=campusCopy.get(h.campusKey)?.pet;
   const words=lines?lines[Math.floor(Math.random()*lines.length)]:
     h.mode==='dogPack'?['它探出头来蹭了蹭你的手。','A little nose nuzzles your hand.']:h.id>=4?['它把脑壳往手心里拱了拱。','A soft head bump.']:['给你搭了个爪爪。','A paw in your hand.'];
   if(!owner||!say(q,owner,words))note(q,words,1.52);
   hiss(972,476,.125,.038)
 }
 // Carry the disc through the first part of the swing instead of
 // teleporting it from the back of the wind-up to the launch point.
 const sweep=.108;
 function grip(q,eye=false){
   const t=held(q,'f'),u=clamp((.36-q.followThrough)/sweep),out=u*u*(3-2*u);
   const wind=inHand(q)&&t>0?clamp(t/.63):q.followThrough>0?q.castWind*(1-out):0;
   const cast=out*clamp(q.followThrough/(.36-sweep)),pat=q.touching/.83;
   if(pat>0)return [.212,(q.pat?.carried?.246:-.165)-.09*sin(PI*pat),.496+.071*sin(6*PI*pat)];
   if(eye){
     const a=clamp((player.p||0)-.328+.134*wind+.192*cast,-1.23,-.194);
     const span=.782-.137*wind+.151*cast;
     const side=(.263+.125*wind-.157*cast)*clamp((camera.aspect||1.62)*.795,.42,1);
     return [side,.878+span*sin(a)-q.lift*.211,span*cos(a)]
   }
   return [.29+.183*wind-.106*cast,.106+.159*wind+.138*cast-.156*q.lift,.465-.293*wind+.247*cast]
 }
 function pose(q){
   if(!inHand(q)&&!q.followThrough&&!q.touching)return null;
   return (s,m,body,style,lod)=>s===1&&arm(s,m,body,style,lod,...grip(q),.128)
 }
 function palm(q){
   const point=hand(ground,player,...grip(q,!modeCam));
   if(!q.disc)return point;
   for(let j=0;j<4&&!armClear(player,point[0],point[2],.18);j++){
     point[0]=mix(player.x,point[0],.57);
     point[2]=mix(player.z,point[2],.57)
   }
   return point
 }
 function sleeve(x,y,z,touch){
   const a=player.a,s=sin(a),c=cos(a);
   if(!touch){x-=.087*c+.111*s;y-=.034;z+=.111*c-.087*s}
   const elbow=hand(ground,player,.377,.107,.037);
   const wrist=[mix(x,elbow[0],.178),mix(y,elbow[1],.178),mix(z,elbow[2],.178)];
   const coat=sleeveColor();
   rod(ground,elbow,wrist,.123,coat);
   rod(ground,wrist,[x,y,z],.114,0x263b4d);
   oval(ground,x,y,z,.141,.079,.143,0x1b2f41,-a,-.14);
   box(ground,x,y+.04,z,.094,.012,.046,0xe4e2cd,-a);
   for(let j=-1;j<=1;j++){
     const u=.041*j,v=touch?.082:.058;
     oval(ground,x+c*u+s*v,y+(touch?-.006:.025),z+s*u-c*v,.038,.045,touch?.093:.061,0x314758,-a,touch?-.33:.51)
   }
   oval(ground,x+.069*c+.029*s,y+.017,z+.069*s-.029*c,.053,.044,.084,0x263b4d,-a-.44,.23)
 }
 function pointer(q,k,p){
   q._until=-1;
   if(k==='e'&&q.disc){putDown(q,p);return}
   if(k!=='f')return;
   if(inHand(q)){q.lock={throwing:true};return}
   // All the animals share one interaction site. A different animal
   // gets its own first look, with a lower sightline for a small cat.
   // Looking around manually still cancels the same encounter's ease.
   if(pressedKey?.source==='disc'){
     q.lock={pet:null,pick:q.pick};focus(q,-.94);return
   }
   const who=q.pet||q.pick?.disc;
   if(q.focusWho!==who&&framed===q)framed=framing=null;
   q.focusWho=who;
   const angle=q.pet?.carried?-clamp(atan2(.7,max(.36,gap(q.pet,p)))+(q.pet.mode==='hug'?.247:.085),.36,.986):
     q.pet?.bench?-clamp(atan2(p.y+1.62-q.pet.y-.5,max(.4,gap(q.pet,p))),.22,.66):
     q.pet?.cat?-clamp(atan2(1.29,max(.32,gap(q.pet,p)-.22))+.115,.81,1.19):q.pet?-.988:-.94;
   focus(q,angle);q.lock={pet:q.pet,pick:q.pick}
 }
 function corridor(a,b){
   const d=hypot(b.x-a.x,b.z-a.z),n=max(1,ceil(d/.38));
   let y=a.y;
   for(let i=1;i<=n;i++){
     y=floorOf(mix(a.x,b.x,i/n),y,mix(a.z,b.z,i/n),.244);
     if(y==null)return false
   }
   return abs(y-b.y)<.19
 }
 function runTo(q,dest){
   let chosen=null,near=7.7;
   for(const v of q.pets){
     const {h}=v;
     if(h.id>=4||h.carried||h.fetch&&h.fetch!==q.chase||q.chase&&q.chase.h!==h)continue;
     const foot={x:px(h),y:py(h),z:pz(h)},d=blip(foot,dest);
     if(d>=near||abs(foot.y-dest.y)>1.05||!corridor(foot,dest))continue;
     chosen=v;near=d
   }
   if(!chosen)return;
   const {h}=chosen;
   const c=q.chase??={...chosen,mouth:V(),trail:[{x:px(h),y:py(h),z:pz(h)}]};
   c.x=px(h);c.z=pz(h);c.y=py(h);c.until=sim+6.2;c.phase='out';
   h.fetch=c;h.sniff=h.paw=h.sit=h.shake=0;h.patUntil=0
 }
 function toss(q,p,t){
   const maxD=3.34+3.04*clamp(t/.84),sx=sin(p.a),sz=-cos(p.a);
   let end={x:p.x,y:p.y,z:p.z};
   for(let i=.27;i<maxD;i+=.27){
     const x=p.x+sx*i,z=p.z+sz*i,b=floorOf(x,end.y,z,.23);
     if(b==null||hypot(q.offerAt.x-x,q.offerAt.z-z)>12.17||obAt(x,b+.31,z,.167,1.68,.064))break;
     end={x,y:b,z}
   }
   if(blip(p,end)<1.32){note(q,['前面挡到了，换个方向','Blocked. Try another direction.'],1.5);return}
   q.castWind=clamp(t/.63);q.followThrough=.36;q.lift=q.touching=0;
   const [x,y,z]=palm(q);
   q.flying={x,y,z,end,last:{x:p.x,y:p.y,z:p.z},t:0,
     total:.613+.374*clamp(t/.81),rise:.495+.264*clamp(p.p+.7)};
   runTo(q,end);hiss(2663,747,.262,.119);
   q.throws++
 }
 function release(q,k,p,t){
   const lock=q.lock;q.lock=null;
   if(!lock||t<0||k!=='f')return;
   if(lock.throwing){if(inHand(q))toss(q,p,t);return}
   const h=lock.pet,o=lock.pick;
   if(o?.disc&&q.discs.includes(o.disc)&&blip(o.disc,p)<1.94&&(!h||t>=.44)&&armClear(p,o.disc.x,o.disc.z)){
     q.offerAt=o;q.disc=o.disc;q.lift=1;q.touching=0;
     sfx('swing',.13,p);return
   }
   if(h&&activePet(q,h)&&!h.fetch&&gap(h,p)<2.12&&abs(py(h)-p.y)<=.64&&clearToPet(p,h))pet(q,h)
 }
 function chase(q,dt,p){
   const c=q.chase,h=c.h,back=c.phase==='back';
   if(c.phase==='wait'){
     if(sim>c.until||gap(h,p)>2.7)homeward(c);
     else{h.sit=1;h.speed=0;h.paw=.43+.35*sin(sim*8);return}
   }
   const returning=c.phase==='home';
   if(returning&&sim<c.retry)return;
   const waypoint=returning&&c.retrace&&c.trail.at(-1);
   const target=returning?waypoint||home(c):back?{x:p.x+sin(p.a)*.97,y:p.y,z:p.z-cos(p.a)*.97}:q.flying?.end||q.disc;
   if(!target){freeDog(q);return}
   const dx=target.x-c.x,dz=target.z-c.z,d=hypot(dx,dz);
   const step=min(d,dt*(back?4.12:4.86),.315),k=step/max(.001,d);
   const x=c.x+k*dx,z=c.z+k*dz,y=floorOf(x,c.y,z,.22);
   if(y==null||!returning&&(sim>c.until||blip(c,p)>12.5||c.trail.length>96)){
     if(returning){
       h.speed=0;h.sit=1;c.retry=sim+.36;c.retrace=!corridor(c,home(c));return
     }
     if(back){rest(q,c);note(q,['路挡住了，飞盘放这儿啦','Blocked. The disc is here.'])}
     else if(c.phase==='out'&&!q.flying)rest(q,q.disc);
     else homeward(c);
     return
   }
   c.x=x;c.y=y;c.z=z;
   // Keep only corners the dog actually rounded. If the player moved
   // behind a fence, the dog can retrace its steps instead of snapping
   // straight onto a leash on the other side.
   if(!returning&&(!c.trail.length||blip(c,c.trail.at(-1))>.34)){
     if(c.trail.length>1&&corridor(c,c.trail.at(-2)))c.trail.pop();
     c.trail.push({x,y,z})
   }
   const targetA=d>.08?atan2(dx,dz):atan2(p.x-x,p.z-z);
   const a=(h.A??h.a)+ang(h.A??h.a,targetA)*min(1,dt*14);
   if(c.n){h.x=x;h.up=y;h.z=z;h.a=a}
   else{h.X=x;h.Z=z;h.A=a}
   h.speed=min(4.86,step/max(.001,dt));h.sit=0;
   if(d>.154)return;
   if(waypoint){c.trail.pop();return}
   if(returning){freeDog(q);return}
   if(q.flying)return;
   if(!back){c.phase='back';c.until=sim+5.8;h.sniff=.56;return}
   if(!armClear(p,x,z,.18)){
     rest(q,c);note(q,['隔着栏杆，飞盘放下啦','The disc is beside the fence.']);return
   }
   c.phase='wait';c.until=sim+3.4;h.sniff=0;
   q.returns++;q.lift=.76;
   note(q,q.returns===1?['叼回来交到你手上了','Right back to your hand.']:['尾巴又摇起来了，再来！','Tail wagging. Again!'],1.61);
   sfx('swing',.16,p)
 }
 function openFlight(f,x,z){
   const from=f.last,n=ceil(hypot(x-from.x,z-from.z)/.222);
   let y=from.y;
   for(let j=1;j<=n;j++){
     const u=mix(from.x,x,j/n),v=mix(from.z,z,j/n);
     y=floorOf(u,y,v,.18);
     if(y==null||obAt(u,y+.237,v,.173,1.75,.051))return false
   }
   from.x=x;from.z=z;from.y=y;
   return true
 }
 function step(q,dt,p){
   q.lift=max(0,q.lift-dt*3.6);q.followThrough=max(0,q.followThrough-dt);
   q.touching=max(0,q.touching-dt);
   if(!q.touching)q.pat=null;
   const f=q.flying,d=q.disc;
   if(f){
     f.t+=dt;
     if(f.t<sweep)[f.x,f.y,f.z]=palm(q);
     const u=clamp((f.t-sweep)/f.total);
     const x=mix(f.x,f.end.x,u),z=mix(f.z,f.end.z,u);
     if(!openFlight(f,x,z)){
       rest(q,f.last);
       note(q,['碰到东西了，飞盘就在旁边','Blocked. The disc landed close by.'],1.71);
       return
     }
     d.x=x;d.z=z;
     // Looking down to pick the disc up lowers the near hand. Keep the
     // middle of the throw at least 1.21 m above the target patch.
     const rise=max(f.rise,1.21-.5*(f.y-f.end.y+.046));
     d.y=mix(f.y,f.end.y+.046,u)+4*u*(1-u)*rise;
     d.spin+=dt*13;d.tilt=.171*sin(u*TAU);
     if(u===1){
       q.flying=null;
       if(!q.chase||q.chase.phase!=='out'){rest(q,f.end);note(q,['飞盘落地了，走过去捡','It landed. Walk over to pick it up.'],1.52)}
     }
   }
   if(q.chase)chase(q,dt,p)
 }
 function disc(x,y,z,a,tilt,d){
   disk(ground,x,y,z,.338,.041,.338,0xe55626,a,tilt);
   disk(ground,x,y+.016,z,.284,.022,.284,0xffc854,a,tilt);
   if(d>7)return;
   disk(ground,x,y+.025,z,.179,.021,.179,0x1a7283,a,tilt);
   for(let i=0;i<3;i++){
     const b=a+i*TAU/3;
     box(ground,x+.117*sin(b),y+.031,z+.117*cos(b),.035,.011,.034,0xfff1c8,b)
   }
 }
 function draw(q){
   if(visibleDisc(q)){
     const d=q.beacon,y=d.y+.123+.012*sin(sim*3.2);
     AnglingArt.ring(d.x,y,d.z,.264+.019*sin(sim*3.2),q.pick?0xffe380:0x79eed6,16,true)
   }
   for(const d of q.discs)if(d!==q.disc)disc(d.x,d.y,d.z,d.spin,d.tilt,blip(player,d));
   if(q.disc){
     const d=q.disc;
     if(inHand(q)){
       const [x,y,z]=palm(q);d.x=x;d.y=y;d.z=z;d.tilt=-.136;
       d.spin=player.a+.32
     }else if(q.chase?.phase==='back'){
       const c=q.chase,m=c.mouth;
       if(c.mouthAt===sim){d.x=m.x;d.y=m.y;d.z=m.z}
       else{d.x=c.x;d.y=c.y+.32;d.z=c.z}
       d.tilt=.148*sin(sim*5)
     }
     disc(d.x,d.y,d.z,d.spin,d.tilt,blip(d,player))
   }
   if(!modeCam&&inHand(q))sleeve(q.disc.x,q.disc.y,q.disc.z,false);
   else if(!modeCam&&q.followThrough>0)sleeve(...palm(q),false);
   if(q.touching&&q.pat){
     const h=q.pat,b=h.crown,k=1-q.touching/.83;
     const x=b?.x??px(h),y=b?.y??py(h)+.49,z=b?.z??pz(h);
     if(!modeCam){
       const [u,v,w]=palm(q);
       const t=sin(PI*clamp(k*1.32));
       const X=mix(u,x+.07*sin(PI*6*k),t),Y=mix(v,y+.039,t),Z=mix(w,z,t);
       sleeve(X,Y,Z,true)
     }
     for(let i=-1;i<=1;i++){
       const a=player.a+i*.72;
       box(ground,x+.167*sin(a),y+.165+.21*k,z+.16*cos(a),.029,.087*(1-k),.026,0xffcc4e,a,-i*.36)
     }
   }
 }
 onReady(()=>{
   if(typeof CityLife==='undefined'||!CityLife.pet)return;
   const site=register({id:'pet',x:0,y:0,z:0,r:2.32,range:22,priority:-.69,pets:[],discs:[],throws:0,returns:0,
     title:['公园里的新朋友','A new park friend'],touching:0,lift:0,followThrough:0,
     hint,follow:survey,enabled:q=>q.pets.length>0||!!q.disc,near:offer,act:pointer,release,pose,
     reset:resetPets,draw,update:step})
   CityLife.pet.onAlarm=(h,o)=>alarm(site,h,o)
 })
})();
