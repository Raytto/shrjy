// Optional, non-modal directions. Only a real click on the current control
// advances. The game remains in charge of every purchase, call and job.
const mailGuide=(()=>{
 let active=null;
 const endings={
   sell:'#lifeDialNext,#lifeBatch',cake:'#cakeStart',dev:'#workRide',
   driver:'[data-mn="accept"],[data-mn="continue"]',
   takeout:'[data-field^="job-"],[data-field="route"]',
   jobs:'[data-field^="job-"],[data-field="route"]',
   boss:'[data-hunt].primary',buyHome:'[data-estate="view"]'
 };
 const target=(id,folder)=>folder?'#iosDrawer[data-folder="'+folder+'"] [data-app="'+id+'"]':
   '.ios-home [data-app="'+id+'"]';
 function plan(id){
   const folder=id==='buyHome'?'mall':id==='weekend'?'':'work';
   const steps=[target(folder||id)];
   if(folder)steps.push(target(id,folder));
   if(endings[id]&&(id!=='boss'||!me))steps.push(endings[id]);
   return {steps,icon:folder||id}
 }
 function releaseTarget(s){
   clearTimeout(s.timer);
   if(s.zoomFrame!=null)cancelAnimationFrame(s.zoomFrame);
   s.zoomFrame=null;
   s.target?.removeAttribute('data-sms-target');
   s.overlay?.remove();
   s.target=s.overlay=null
 }
 function clear(s){
   if(!s)return;
   s.abort.abort();cancelAnimationFrame(s.raf);
   releaseTarget(s);
   if(s===active)active=null
 }
 function stop(){clear(active)}
 function place(s){
   const b=s.target.getBoundingClientRect();
   if(!b.width||!b.height||b.bottom<0||b.top>innerHeight||b.right<0||b.left>innerWidth)return false;
   const x=b.left+b.width/2,y=b.top+b.height/2;
   const r=s.overlay,side=b.top>=42?'above':'below';
   const bounds=[b.left,b.top,b.width,b.height,innerWidth,innerHeight].join(',');
   if(bounds===s.bounds)return true;
   s.bounds=bounds;
   Object.assign(r.style,{left:b.left-4+'px',top:b.top-4+'px',width:b.width+8+'px',height:b.height+8+'px'});
   r.dataset.side=side;
   r.style.setProperty('--sms-x',innerWidth/2-x+'px');
   r.style.setProperty('--sms-y',innerHeight/2-y+'px');
   r.style.setProperty('--sms-zoom',Math.max(innerWidth,innerHeight)/78);
   return true
 }
 // A folder scales up from 82%. Follow its real animation clock: timers
 // can fire several times before a slow renderer presents the next frame.
 function followFolder(s,t){
   const folder=t.closest('.ios-folder-grid');
   const motion=folder?.getAnimations?.().find(a=>a.animationName==='ios-zoom');
   if(!motion)return;
   function frame(){
     if(active!==s||s.target!==t||!t.isConnected)return;
     s.zoomFrame=null;
     if(!place(s))return stop();
     if(motion.pending||motion.playState==='running')s.zoomFrame=requestAnimationFrame(frame)
   }
   s.zoomFrame=requestAnimationFrame(frame)
 }
 function track(s,first){
   if(active!==s||s.raf!=null)return;
   const now=performance.now();
   if(gate!=='phone'||document.hidden||now>s.expires)return stop();
   const t=s.target?.isConnected?s.target:$('onContent')?.querySelector(s.steps[s.i]);
   if(!t||t.disabled||t.closest('[inert]')){
     if(!first||now>s.lookup)return stop();
     s.timer=setTimeout(()=>track(s,true),65);return
   }
   if(s.target!==t){
     s.target?.removeAttribute('data-sms-target');s.target=t;
     t.setAttribute('data-sms-target','');
     if(padActive)t.focus({preventScroll:true});
     t.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
     if(!s.overlay){
       const el=document.createElement('div');s.overlay=el;
       el.id='smsFocus';el.dataset.step=s.i+1;el.setAttribute('aria-hidden','true');
       el.innerHTML='<i></i><b></b><span></span>';
       document.body.append(el)
     }
     followFolder(s,t)
   }
   if(!place(s))return stop();
   s.timer=setTimeout(()=>track(s,false),180)
 }
 function step(s,i){
   const abort=new AbortController(),opts={capture:true,signal:abort.signal};
   clear(s);
   if(i>=s.steps.length)return;
   const t=active={steps:s.steps,i,abort,lookup:performance.now()+4000,expires:performance.now()+45000};
   const hit=e=>t.target?.contains(e.target);
   const on=(type,fn)=>window.addEventListener(type,fn,opts);
   on('pointerdown',e=>{if(!hit(e)||e.button!==0)stop()});
   on('click',e=>{
     if(!hit(e))return stop();
     if(i===t.steps.length-1)return stop();
     // A folder immediately makes the old tile inert. Retire its marker
     // and timer now, while keeping cancellation live until the next frame.
     releaseTarget(t);
     t.raf=requestAnimationFrame(()=>{if(active===t)step(t,i+1)})
   });
   on('keydown',e=>{if(!['Enter',' ','Tab','Shift','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.key))stop()});
   on('blur',e=>{if(e.target===window)stop()});
   on('pointercancel',stop);
   on('wheel',stop);
   on('resize',()=>{if(t.target&&!place(t))stop()});
   on('scroll',()=>{if(t.target&&!place(t))stop()});
   track(t,true)
 }
 function start(id){
   stop();
   const {steps,icon}=plan(id);
   if(!showPhoneApp(icon))return;
   step({steps,abort:new AbortController()},0)
 }
 return {start,stop}
})();
