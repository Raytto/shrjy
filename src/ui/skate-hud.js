// A board is often below the first-person camera. Keep its actions in
// reach and remember the painted board through the entire pointer gesture.
const SkateHud=(()=>{
 let root,offer,ride,readout,guide,brake,off,pick,mount,shown=null,rider=null;
 let layout='',labels='',lastSpeed=-1,held=null,press=null,active=false;
 const deck='<svg viewBox="0 0 32 18" aria-hidden="true"><path d="M2 5l4 3h20l4-3" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="13" r="2.5"/><circle cx="23" cy="13" r="2.5"/></svg>';
 const key=s=>s?'<kbd>'+s+'</kbd>':'';
 const live=()=>!!guard&&!guard.awaitStart&&!guard.ended&&!gate&&!paused&&!hudPause&&!director&&!viewer&&!mutedUI&&!cursorPanel&&
   !document.hidden&&!window.parkViewport?.blocked&&!vehicle&&!race&&!Online.writingChat&&!Online.arena&&
   (!Online.active||Online.connected&&Online.me?.hp>0);
 function release(e){
   if(held===null||e&&e.pointerId!==held)return;
   held=null;brake.setAttribute('aria-pressed','false');SkateStreet.brake(false)
 }
 function clear(){
   release();press=shown=rider=null;layout='';
   if(root&&!root.hidden)root.hidden=true
 }
 function skating(on){
   if(on===active)return;
   active=on;document.body.classList.toggle('skating',on)
 }
 function reset(){skating(false);clear()}
 function click(e){
   e.stopPropagation();const b=e.currentTarget;
   const was=press;press=null;
   if(!live()||root.hidden||b.disabled||SkateStreet.busy())return;
   const leave=b===off,target=leave?rider:shown;
   if(was&&(was.node!==b||was.target!==target)||!was&&e.detail>0)return;
   if(leave){
     if(!rider||rider!==player.skate||ride.hidden)return;
     release()
   }else if(player.skate||offer.hidden||shown==null||SkateStreet.near()?.id!==shown)return;
   bootSound();
   if(SceneKeys.enabled())SceneKeys.invoke('skate-'+b.dataset.skate);
   else if(leave)SkateStreet.off();
   else if(b===pick)SkateStreet.take(shown);
   else SkateStreet.ride(shown);
   b.blur()
 }
 function init(){
   root=document.createElement('div');root.id='skateHud';root.hidden=true;
   root.setAttribute('translate','no');
   root.innerHTML='<div id="skateOffer" hidden><button type="button" data-skate="pick"></button><button type="button" data-skate="ride"></button></div>'+
     '<div id="skateRide" hidden><div class="skateGauge">'+deck+'<span><strong id="skateSpeed"></strong> km/h</span><span id="skateGuide"></span></div>'+
     '<button type="button" data-skate="brake" aria-pressed="false"></button><button type="button" data-skate="off"></button></div>';
   $('battle').append(root);
   offer=$('skateOffer');ride=$('skateRide');readout=$('skateSpeed');guide=$('skateGuide');
   [pick,mount,brake,off]=root.querySelectorAll('[data-skate]');
   for(const b of [pick,mount,off]){
     b.onpointerdown=e=>{
       e.stopPropagation();press={node:b,target:b===off?rider:shown}
     };
     b.onpointercancel=()=>{press=null};b.onclick=click
   }
   brake.onpointerdown=e=>{
     e.preventDefault();e.stopPropagation();
     if(held!==null||e.button!==0||!live()||root.hidden||ride.hidden||!rider||rider!==player.skate)return;
     held=e.pointerId;
     try{brake.setPointerCapture(held)}catch{}
     bootSound();SkateStreet.brake(true);brake.setAttribute('aria-pressed','true')
   };
   brake.onlostpointercapture=release;
   for(const event of ['pointerup','pointercancel'])window.addEventListener(event,release,true);
   window.addEventListener('blur',reset);
   document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()})
 }
 function words(on,scheme){
   const en=window.parkLanguage.en,pad=scheme==='pad',touch=scheme==='touch';
   const L=(cn,us)=>en?us:cn;
   const k=(id,fallback,alt)=>key(touch?'':pad?alt:SceneKeys.label('skate-'+id,fallback));
   const a=on?'':k('pick','E','D-pad →'),b=on?k('off','F','Y'):k('ride','F','Y');
   const stamp=scheme+en+on+a+b;
   if(labels===stamp)return;
   labels=stamp;layout='';root.dataset.scheme=scheme;
   if(!on){
     pick.innerHTML=a+deck+L('收进背包','Pack board');
     mount.innerHTML=b+L('上板','Ride');
     return
   }
   guide.innerHTML=touch?L('摇杆蹬地、转向','Stick to push & turn'):
     pad?key('LS')+L('蹬地、转向','Push & turn'):
     key('W')+L('蹬地','Push')+key('A/D')+L('转向','Steer');
   brake.innerHTML=touch?L('按住刹车','Hold brake'):key(pad?'X':L('S / 空格','S / Space'))+L('刹车','Brake');
   off.innerHTML=b+L('下板','Get off')
 }
 // Only remeasure after a layout change. The target itself can move every
 // frame. Score alternate rows against actual touch and street controls.
 const blocks=['streetAction','streetRide','nearbyActions','streetPlay','belt','heroTray','armory','promptBar',
   'onMobile','streetMessage','onToasts','stick','aimTouch','fireTouch','leap','mobTalk','mobBoard','raidNav','streetTask','nextWave'];
 let rects=[],w=0,h=0;
 function position(o){
   const street=$('streetAction'),near=$('nearbyActions'),msg=$('streetMessage');
   const stamp=[W,H,street?.hidden,street?.style.transform,near?.hidden,msg?.hidden,$('onToasts')?.childElementCount,
     $('mobile')?.className,$('aimTouch')?.hidden,$('streetPlay')?.hidden,$('promptBar')?.textContent].join('|');
   if(layout!==stamp){
     layout=stamp;w=offer.offsetWidth;h=offer.offsetHeight;rects=[];
     for(const id of blocks){
       const el=$(id);if(!el||el.hidden||id==='onToasts'&&!el.childElementCount)continue;
       const r=el.getBoundingClientRect();if(r.width&&r.height)rects.push(r)
     }
   }
   const p=projected(o.x,o.y+.33,o.z),half=w*.5;
   const x0=round(clamp(p.in?p.x:W*.5,half+6,max(half+6,W-half-6)));
   const y0=round(clamp((p.in?p.y:H*.69)-h-9,10,max(10,H-h-12)));
   let avatar;
   if(typeof modeCam!=='undefined'&&modeCam===1){
     const head=projected(player.x,player.y+1.95,player.z),feet=projected(player.x,player.y,player.z);
     if(head.in)avatar={top:head.y-9,bottom:feet.in?feet.y+3:H,left:head.x-H*.085,right:head.x+H*.085}
   }
   let x=x0,y=y0,score=Infinity;
   function column(cx){
     const rows=rects.filter(r=>cx+half>r.left-5&&cx-half<r.right+5);
     if(avatar&&cx+half>avatar.left-5&&cx-half<avatar.right+5)rows.push(avatar);
     function consider(t){
       if(t<6||t+h>H-6)return;
       let cost=abs(t-y0)+abs(cx-x0)*.65;
       for(const r of rows)if(t+h+5>r.top&&t<r.bottom+5)cost+=r===avatar?H:H*2;
       if(cost<score){x=cx;y=t;score=cost}
     }
     consider(y0);
     if(score)for(const r of rows){consider(floor(r.top)-h-6);consider(ceil(r.bottom)+6)}
   }
   column(x0);
   if(avatar&&score>H*.38){
     if(avatar.right+w+12<=W)column(ceil(avatar.right+half+6));
     if(avatar.left-w-12>=0)column(floor(avatar.left-half-6))
   }
   const pos='translate('+x+'px, '+y+'px) translateX(-50%)';
   if(offer.style.transform!==pos)offer.style.transform=pos;
   offer.classList.toggle('atBoard',p.in&&abs(x-p.x)<28&&abs(y+h+9-p.y)<18)
 }
 function paint(){
   const state=player?.skate;
   if(!live()||typeof SkateStreet==='undefined'){if(active||root&&!root.hidden)reset();return}
   const o=state?null:SkateStreet.near();
   if(!state&&!o){if(active||root&&!root.hidden)reset();return}
   if(!root)init();
   const scheme=padActive?'pad':touchUI?'touch':'keys',on=!!state;
   if(rider!==state||scheme!==root.dataset.scheme)release();
   rider=state;shown=o?.id??null;
   skating(on);words(on,scheme);
   if(root.hidden||offer.hidden!==on){
     root.hidden=false;offer.hidden=on;ride.hidden=!on;layout=''
   }
   const busy=!!SkateStreet.busy();
   if(off.disabled!==busy)pick.disabled=mount.disabled=off.disabled=busy;
   if(!on)return position(o);
   const kmh=speedKmh(abs(state.speed)||0);
   if(lastSpeed!==kmh){readout.textContent=String(kmh);lastSpeed=kmh}
 }
 return {paint,reset,offered:id=>shown===id&&!!root&&!root.hidden&&!offer.hidden}
})();
