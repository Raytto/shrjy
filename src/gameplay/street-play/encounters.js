const sites=[],starts=[],byId=new Map(),matrix=M();
let current=null,engaged=null;
function register(q){
 if(byId.has(q.id))throw Error('Duplicate street activity '+q.id);
 byId.set(q.id,q);sites.push(q);if(q.reserve&&!q.indoor)reserves.push(q);return q
}
const site=id=>byId.get(id);
const onReady=fn=>starts.push(fn);
const lang=pair=>typeof pair==='string'?pair:pair?.[window.parkLanguage.en?1:0]||pair?.[0]||'';
function local(q,x=0,y=0,z=0){
 const c=cos(q.a||0),s=sin(q.a||0);
 return {x:q.x+x*c+z*s,y:(q.y||0)+y,z:q.z-x*s+z*c}
}
function box(q,x,y,z,w,h,d,color,yaw=0,pitch=0,roll=0,batch=dyn){
 model(trs(matrix,q.x,q.y||0,q.z,1,1,1,q.a||0),x,y,z,w,h,d,color,0,yaw,pitch,roll,batch)
}
function rod(q,[x,y,z],[X,Y,Z],width,color){
 const a=X-x,b=Y-y,c=Z-z,l=hypot(a,b,c);
 if(l>.001)box(q,(X+x)*.5,(Y+y)*.5,(Z+z)*.5,width,width,l,color,atan2(a,c),-atan2(b,hypot(a,c)))
}
function npc(q,x,z,angle,styleId=0,coat=0x6b9470,job=4){
 const id=styleId||70311+(sites.length*1747+(q._cast?.length||0)*23)%67531;
 const n={...local(q,x,0,z),type:'citizen',id,styleId:id,palette:coat,jobStyle:job,variant:id%6,
   a:(q.a||0)+angle,step:0,speed:0,tilt:0,down:0,wave:0,look:0,phase:id%91*.13,playExtra:true,
   playBusy:()=>q.indoor||q.playing||q.ride||q.held||pressedKey?.q===q||q.motion>0||q.borrow>0||
     q.roundAt>0||q.move>0||q.wipe>0||q.swipe>0};
 (q._cast??=[]).push(n);return n
}
function say(q,n,pair){return CityLife.encounter?.(n,pair)}
function note(q,pair,seconds=2.4){q._note=pair;q._until=sim+seconds}
const held=(q,key)=>pressedKey?.q===q&&pressedKey.key===key?pressedKey.age:-1;
let started=false,baseCount=0,pressedKey=null,hud=null,hudMask=0,wetTime=-1e4,rainId=0,raining=false;
const nearby=[],reserves=[];
// Opt in only from the first deliberate action at a low prop. Keep the
// player's yaw and camera mode, and give manual look absolute precedence.
let framing=null,framed=null;
function focus(q,targetPitch){
 if(modeCam!==0||q!==current?.q||q===framed||!Number.isFinite(targetPitch))return;
 framed=q;
 const from=player.p,to=clamp(targetPitch,-1.25,-.10);
 if(!Number.isFinite(from)||from<to+.14)return;
 framing={q,from,to,last:from,a:player.a,elapsed:0}
}
function align(dt){
 if(framed&&(!free()||!playable(framed)||current&&current.q!==framed))framed=null;
 const r=framing;
 if(!r)return;
 if(modeCam!==0||framed!==r.q||player.p!==r.last||player.a!==r.a){
   framing=null;return
 }
 r.elapsed+=dt;
 const t=clamp(r.elapsed/.31);
 player.p=r.last=mix(r.from,r.to,t*t*(3-2*t));
 if(t>=1)framing=null
}
function reserved(x,z,r){
 for(const q of reserves)if((x-q.x)**2+(z-q.z)**2<(q.reserve+r)**2)return true;
 return false
}
function reset(){
 cancel();current=engaged=framed=framing=null;
 if(started){
   for(const q of sites){q.reset?.(q);q._note=null;q._until=-1}
   for(const q of sites.splice(baseCount)){byId.delete(q.id);const i=reserves.indexOf(q);if(i>=0)reserves.splice(i,1)}
 }
 nearby.length=0;started=false;wetTime=-1e4;rainId=0;raining=false;hide()
}
function roaming(){
 return guard&&player&&!guard.awaitStart&&!guard.ended&&!Online.arena&&!viewer&&!director&&!race&&
   !Subway.active()&&!gate&&!paused&&!hudPause&&!mutedUI&&!isPlacing(guard)&&!Takeover.active()
}
function free(){
 return roaming()&&!vehicle&&!player.swim&&!player.fly&&!cursorPanel&&
   !(typeof shootout!=='undefined'&&shootout)&&
   (!Online.active||Online.connected)&&!OrbTeam.held()&&!CampusCS.active?.()&&
   !(typeof RiverSport!=='undefined'&&RiverSport.active())
}
function playable(q){
 return (!player.stool||player.stool===q.ride)&&!q._cast?.some(n=>n.streetDown?.alarmed)&&abs((q.y||0)-player.y)<(q.height||2.05)&&
   (q.x-player.x)**2+(q.z-player.z)**2<=(q.r||2.7)**2
}
function tick(dt){
 if(typeof MiniExit!=='undefined'&&MiniExit.active(''))return;
 nearby.length=0;current=null;
 if(!guard||guard.awaitStart||guard.ended||!player||Online.arena||viewer||director||race||Subway.active()){
   engaged=null;cancel();return
 }
 if(!started){started=true;baseCount=sites.length;for(const fn of starts)fn()}
 const drops=ParkBits.rain();
 if(drops){if(!raining&&sim-wetTime>9)rainId++;wetTime=sim}
 raining=drops;
 const p=player,choose=free(),sx=sin(p.a),sz=-cos(p.a);
 if(pressedKey)pressedKey.age+=dt;
 let score=Infinity;
 for(const q of sites){
   q.follow?.(q,p);
   const dx=q.x-p.x,dz=q.z-p.z,dy=(q.y||0)-p.y,d2=dx*dx+dz*dz;
   if(!(d2<(q.range||48)**2)||abs(dy)>(q.altitude||19)||q.enabled&&!q.enabled(q))continue;
   nearby.push(q);q.update?.(q,dt,p);
   if(!choose||!playable(q))continue;
   const d=Math.sqrt(d2),f=(dx*sx+dz*sz)/max(.05,d);
   // The rider and a held action stay attached while the camera turns.
   const attached=pressedKey?.q===q||q.ride&&p.stool===q.ride;
   if(!attached&&d>1.12&&f<-.24&&!q.allSides)continue;
   const rank=attached?-10:d*(1.05-.44*f)+abs(dy)*.8-(q.priority||0);
   if(rank>=score)continue;
   const offer=q.near(q,p);
   if(!offer||!offer.e&&!offer.f&&!offer.hint)continue;
   score=rank;current={q,offer}
 }
 if(engaged&&(!playable(engaged)||current&&current.q!==engaged||vehicle||player.fly||player.swim))engaged=null;
 if(pressedKey&&current?.q!==pressedKey.q)cancel();
 if(framed)align(dt)
}
function draw(){
 if(!guard||!player||guard.ended||Online.arena||gate==='home'||race||Subway.active())return;
 for(const q of nearby)q.draw?.(q,hypot(q.x-player.x,q.z-player.z))
}
function active(k){
 if(!current||!free()||!playable(current.q))return false;
 return k?!!current.offer[k]:true
}
function hands(){return current&&(current.offer.hands??current.q.hands)&&active()}
function pose(){return current&&current.q.pose&&hands()?current.q.pose(current.q):null}
function forPeople(fn){
 for(const q of nearby)if(q._cast)for(const n of q._cast)if(!n.playAway)fn(n)
}
function down(k,source='keys'){
 if(!active(k))return false;
 if(pressedKey)return true;
 const q=current.q;
 if(q.enabled&&!q.enabled(q))return false;
 engaged=q;pressedKey={q,key:k,source,age:0};
 q.act(q,k,player);
 return true
}
function finish(heldToEnd){
 const press=pressedKey;
 if(!press)return;
 pressedKey=null;
 const {q,key,age}=press;
 q.release?.(q,key,player,heldToEnd&&current?.q===q&&free()&&playable(q)?age:-1)
}
function up(k,source='keys'){
 if(pressedKey?.key!==k||pressedKey.source!==source)return false;
 finish(true);return true
}
function tap(k){
 if(!down(k,'tap'))return false;
 up(k,'tap');return true
}
function cancel(source){
 if(source===undefined)framing=null;
 if(pressedKey&&(source===undefined||pressedKey.source===source))finish(false)
}
// Street activities have no sheet of their own. Merely walking past
// their prompt must still leave Escape available to the street.
function exitMini(){
 const q=engaged;
 if(typeof MiniExit==='undefined'||!q||q!==current?.q||!active()||!q.inRound?.(q))return false;
 const owner=guard,actor=player,target=sceneTarget(q);
   const capture=mouseMode&&!touchUI&&!padActive&&armed&&!freeCursor;
 const restore=()=>{if(capture&&!gate&&!paused&&!document.hidden)playMouse(true)};
 return MiniExit.ask({
   title:['退出当前小游戏？','Leave this activity?'],detail:q.title,
   valid:()=>owner===guard&&actor===player&&q===engaged&&target===sceneTarget(q)&&
       !vehicle&&!guard.ended&&!player.down&&(!Online.active||Online.connected)&&
       playable(q)&&(!q.enabled||q.enabled(q))&&q.inRound(q),
   pause(){cancelInput();if(capture)leaveLook()},
   resume:restore,
   leave(){q.endRound(q);engaged=null;q._until=-1;restore()}
 })
}
function nativeAction(){
 return current?.offer.nativeE&&!current.offer.e&&active()?lang(current.offer.nativeE):''
}
function nativeStop(){
 if(!nativeAction())return null;
 const q=current.q;
 return q.patch?.stop||q.bench||q.stop||null
}
function sceneTarget(q){
 // The same encounter can be reused for another dog or a nearby stall.
 if(q.id==='pet')return q.disc||q.lock?.pet||q.pet||q.lock?.pick?.disc||q.pick?.disc||q;
 return q.object||q.ride||q
}
function mapped(){return typeof SceneKeys!=='undefined'&&SceneKeys.enabled()}
function invokeNative(){
 if(mapped())SceneKeys.invoke('main');else streetKey(true)
}
function sceneKeys(add,ctx){
 if(!active())return;
 const {q,offer}=current,target=sceneTarget(q);
 for(const k of ['e','f']){
   if(!offer[k])continue;
   // Keep the logical activity key even if its physical key moves. A late
   // keyup from another device or a previous visit must not end this hold.
   const source={};
   add('play-'+k,k==='e'?10:11,e=>!e.repeat&&current?.q===q&&sceneTarget(q)===target&&down(k,source),target,
     e=>e?up(k,source):cancel(source),lang(offer[k]))
 }
}
// Only a selected, playable prop can borrow Jump. The activity still sees
// an ordinary E hold, with a distinct owner for release and cancellation.
function spaceAction(){
 return !!current?.offer.space&&current.q===engaged&&active('e')&&
   (!engaged.enabled||engaged.enabled(engaged))&&
   !(typeof shootout!=='undefined'&&shootout)&&!Online.boards?.placing
}
function key(e){
 if(e.code==='Space'){
   if(e.scenePad||e.isComposing||e.keyCode===229||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||
      e.target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)||!spaceAction())return false;
   e.preventDefault();
   if(!e.repeat&&!pressedKey){
     const {q,offer}=current,live=q.near(q,player);
     if(live?.space&&lang(live.e)===lang(offer.e))down('e','space')
   }
   return true
 }
 if(mapped())return false;
 const k=e.code==='KeyE'?'e':e.code==='KeyF'?'f':null;
 if(!k||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.target?.isContentEditable||
    /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName))return false;
 if(e.repeat?!active(k):!down(k))return false;
 e.preventDefault();return true
}
function controls(){
 const el=document.createElement('section');
 el.id='streetPlay';el.translate=false;el.hidden=true;
 el.innerHTML='<p></p><div></div>';
 const row=el.lastElementChild,actions=[];
 for(const k of ['e','f']){
   const b=document.createElement('button');
   b.type='button';b.dataset.action=k;
   b.appendChild(document.createElement('b'));
   if(k==='e'){
     const alt=document.createElement('span');
     alt.hidden=true;alt.innerHTML='/ <b></b>';b.appendChild(alt)
   }
   b.appendChild(document.createElement('span'));
   b.onpointerdown=e=>{
     e.preventDefault();e.stopPropagation();
     if(mapped()&&(e.ctrlKey||e.altKey||e.metaKey))return;
     if(k==='e'&&current?.offer.nativeE&&!current.offer.e&&active()&&e.button===0){
       invokeNative();return
     }
     if(e.button!==0||pressedKey||!active(k))return;
     if(e.isTrusted)b.setPointerCapture?.(e.pointerId);
     down(k,e.pointerId)
   };
   b.onpointerup=e=>{e.preventDefault();e.stopPropagation();up(k,e.pointerId)};
   b.onpointercancel=b.onlostpointercapture=e=>cancel(e.pointerId);
   b.onclick=e=>{
     e.preventDefault();e.stopPropagation();
     if(mapped()&&(e.ctrlKey||e.altKey||e.metaKey))return;
     if(!e.detail&&!e.pointerType){
       if(k==='e'&&current?.offer.nativeE&&!current.offer.e&&active())invokeNative();
       else tap(k)
     }
   };
   row.appendChild(b);actions.push(b)
 }
 $('battle').appendChild(el);
 hud={el,actions,tip:el.firstElementChild}
}
function mask(bits){
 if(bits===hudMask)return;
 hudMask=bits;
 document.body.classList.toggle('playE',!!(bits&1));
 document.body.classList.toggle('playF',!!(bits&2))
}
function hide(){mask(0);if(hud&&!hud.el.hidden)hud.el.hidden=true}
function write(node,str){if(node.textContent!==str)node.textContent=str}
function paint(){
 const pets=site('pet');pets?.hint?.(pets);
 if(typeof DanceHall!=='undefined')DanceHall.greet?.(current?.q.hallPartner&&active()?current.q:null);
 if(!active()){cancel();hide();return}
 if(!hud)controls();
 const {q,offer}=current,{el,tip,actions}=hud;
 const str=lang(q._until>sim?q._note:offer.hint||q.title);
 let bits=0,stamp=str;
 for(let i=0;i<2;i++){
   const k=i?'f':'e',b=actions[i],label=lang(offer[k]||(!i&&offer.nativeE));
   if(!label&&held(q,k)<0){if(!b.hidden)b.hidden=true;continue}
   const id=!i&&!offer.e&&offer.nativeE?'main':'play-'+k;
   const old=padActive?(i?'Y':'→'):k.toUpperCase();
   const letter=typeof SceneKeys==='undefined'?old:SceneKeys.label(id,old);
   if(!i){
     const alt=b.children[1],show=!!letter&&!padActive&&!touchUI&&spaceAction();
     if(alt.hidden===show)alt.hidden=!show;
     if(show){const space=lang(['空格','Space']);write(alt.lastElementChild,space);stamp+=space}
   }
   bits|=1<<i;stamp+=letter+label;
   if(b.hidden)b.hidden=false;
   b.classList.toggle('held',held(q,k)>=0);
   if(b.firstElementChild.hidden!==!letter)b.firstElementChild.hidden=!letter;
   write(b.firstElementChild,letter||'');
   if(label)write(b.lastElementChild,label)
 }
 mask(bits);
 write(tip,str);el.streetMeasure=stamp;if(el.hidden)el.hidden=false
}
