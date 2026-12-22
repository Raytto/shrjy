// Keep the original activity and its sheet mounted. Each activity owns
// its cancellation rules and the single callback that actually leaves.
const MiniExit=(()=>{
 const games=new Map();
 let dialog,stay,quit,title,detail,pending=null;
 const words=t=>Array.isArray(t)?t[window.parkLanguage?.en?1:0]:t;
 const available=()=>typeof document!=='undefined'&&document.body&&document.querySelector&&!document.querySelector('dialog[open]');
 const valid=p=>p.gate===gate&&(!p.owner||p.owner===guard&&!p.owner.ended)&&(!p.valid||p.valid());
 function close(exit=false){
   const p=pending;if(!p)return;
   pending=null;
   if(p.frame)cancelAnimationFrame(p.frame);
   const current=valid(p);
   if(dialog.open)dialog.close();
   if(!current)return;
   if(exit)p.leave();
   else p.resume?.()
 }
 function active(name=gate){
   if(pending&&!valid(pending))close();
   return !!pending&&pending.gate===name
 }
 function build(){
   const css=document.createElement('style');
   css.textContent=`
   #miniExit{box-sizing:border-box;width:min(368px,91vw);max-height:88vh;overflow:auto;
    color:#f5f9ff;background:#11263b;border:1px solid #688097;border-radius:18px;
    text-align:center;padding:24px 20px 20px;box-shadow:0 16px 60px #040b1573;
    font:600 15px/1.45 system-ui,sans-serif;pointer-events:auto;user-select:none;cursor:auto}
   #miniExit::backdrop{background:#030b177a}
   #miniExit h2{font-size:21px;line-height:1.35;font-weight:800;margin:0;text-wrap:balance}
   #miniExit p{margin:10px 0 0;color:#c3d5e5;text-wrap:balance;font-size:14px}
   #miniExit p:empty{display:none}
   #miniExit div{display:flex;gap:12px;margin-top:20px}
   #miniExit button{flex:1;min-width:0;min-height:46px;padding:8px 6px;border-radius:11px;
    border:1px solid #73899e;background:#20374e;color:#ffb6a2;font:inherit;font-weight:750;
    cursor:pointer;touch-action:manipulation}
   #miniExit #miniStay{background:#ffcf51;border-color:#ffdf81;color:#14283c;box-shadow:inset 0 -3px #db921b}
   #miniExit button:focus-visible,#miniExit button:focus{outline:2px solid #e8f8ff;outline-offset:3px}
   #miniExit button:active{transform:translateY(1px)}
   @media(max-height:360px){#miniExit{padding:16px}#miniExit div{margin-top:14px}}
   `;
   document.head.append(css);
   dialog=document.createElement('dialog');dialog.id='miniExit';dialog.translate=false;
   dialog.setAttribute('aria-labelledby','miniExitTitle');
   dialog.setAttribute('aria-describedby','miniExitDetail');
   dialog.innerHTML='<h2 id="miniExitTitle"></h2><p id="miniExitDetail"></p><div>'+
     '<button id="miniStay" type="button" autofocus></button><button id="miniQuit" type="button"></button></div>';
   document.body.append(dialog);
   title=dialog.querySelector('h2');detail=dialog.querySelector('p');
   stay=dialog.querySelector('#miniStay');quit=dialog.querySelector('#miniQuit');
   dialog.oncancel=e=>e.preventDefault();
   dialog.onpointerdown=e=>e.stopPropagation();
   dialog.onclick=e=>{
     e.preventDefault();e.stopPropagation();
     if(e.target===stay||e.target===quit)close(e.target===quit)
   }
 }
 function ask(options){
   if(active())return true;
   if(!options||!available())return false;
   if(!dialog)build();
   const p={...options,gate,owner:typeof guard==='undefined'?null:guard};
   if(!valid(p))return false;
   title.textContent=words(p.title);
   detail.textContent=words(p.detail)||'';
   stay.textContent=words(p.stay||['继续游戏','Keep playing']);
   quit.textContent=words(p.quit||['退出','Leave']);
   pending=p;
   p.pause?.();
   dialog.showModal();stay.focus({preventScroll:true});
   // A forced death, disconnect or room change retires this exact offer.
   // Never forward an old confirmation to the next session of a game.
   function watch(){
     if(pending!==p)return;
     if(!dialog.open||!valid(p)){close();return}
     p.frame=requestAnimationFrame(watch)
   }
   watch();
   return true
 }
 function key(e){
   if(!pending&&(e.code!=='Escape'||!games.size))return;
   if(e.isComposing||e.keyCode===229)return;
   if(!pending){
     if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.scenePad||
       e.target?.isContentEditable||/^(TEXTAREA|SELECT)$/.test(e.target?.tagName)||
       e.target?.tagName==='INPUT'&&e.target.type!=='range')return;
     const make=games.get(gate);
     if(!make||!available())return;
     const options=make();if(!options)return;
     e.preventDefault();e.stopImmediatePropagation();
     if(!e.repeat&&(typeof repeatUnlockEscape!=='function'||!repeatUnlockEscape(e)))ask(options);
     return
   }
   e.preventDefault();e.stopImmediatePropagation();
   if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||!active())return;
   const k=e.code;
   if(k==='Escape'){
     if(typeof repeatUnlockEscape!=='function'||!repeatUnlockEscape(e))close()
   }else if(k==='Tab')(document.activeElement===stay?quit:stay).focus();
   else if(k==='ArrowLeft'||k==='ArrowUp')stay.focus();
   else if(k==='ArrowRight'||k==='ArrowDown')quit.focus();
   else if(k==='Enter'||k==='NumpadEnter'||k==='Space')close(document.activeElement===quit)
 }
 function pad(tap){
   if(!pending||!active())return false;
   if(tap(1))close();
   else if(tap(14)||tap(12))stay.focus();
   else if(tap(15)||tap(13))quit.focus();
   else if(tap(0))close(document.activeElement===quit);
   return true
 }
 if(typeof addEventListener==='function')addEventListener('keydown',key,true);
 return {bind:(name,make)=>games.set(name,make),ask,active,pad}
})();
