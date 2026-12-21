// Navigate the same buttons as mouse/keyboard. Skip hidden, disabled and
// background controls, especially while a card-table confirmation is open.
const PadMenu=(()=>{
 let current=null,sig='',last='',lastRoot=null,side='',tableReady=false;
 const act=(s)=>{const el=root().querySelector(s);if(available(el))el.click()};
 const key=k=>Controller.command(k);
 const root=()=>{
   if(!gate)return $('panel');
   const sheet=$('sheet');
   if(gate==='mahjong')return sheet.querySelector('#teaModal:not([hidden]) .teaPanel')||sheet;
   if(gate==='landlord')return sheet.querySelector('.ddPanel')||sheet;
   if(gate==='phone')return $('iosDrawer')||sheet;
   if(gate==='angling')return sheet.querySelector('#fishPages:not([hidden])')||sheet;
   return sheet
 };
 const available=el=>!!el&&!el.disabled&&!el.closest('[hidden],[inert],[aria-hidden="true"]')&&!!el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden';
 const items=()=>Array.from(root().querySelectorAll('button,input[type=range],.onAuth input,[tabindex="0"]:not(canvas)')).filter(available);
 function identify(el){
   if(!el)return '';
   if(el.id)return '#'+el.id;
   if(el.dataset.part)return 'outfit='+el.dataset.part+':'+el.dataset.look;
   for(const key of ['akSlot','akTake','akDo'])if(el.dataset[key]!=null)return key+'='+el.dataset[key];
   if(el.dataset.mn)return 'mn='+el.dataset.mn+':'+(el.dataset.ref||'');
   for(const k of ['tile','card','cell','ma','dd','go','cup','stage','district','st','orb','view',
     'act','app','netrace','field','avatar','motor','garage','near','track','club','clubOpen']){
     if(el.dataset[k]!=null)return k+'='+el.dataset[k]
   }
   return ''
 }
 function focus(el){
   current?.classList.remove('padFocus');current=el||null;
   if(!current)return;
   sig=identify(el);el.classList.add('padFocus');
   el.focus({preventScroll:true});
   el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
 }
 function ready(force=false){
   const host=root(),id=gate==='pause'?'pause-'+pausePage:gate==='phone'?'phone-'+Online.page:
     gate==='auth'?'auth-'+($('arLocker')?'outfit':$('arHistory')?'results':$('arScores')?'finish':$('onGo')?'ready':$('onTel')?'sms':$('onNick')?'profile':'loading'):gate||'panel';
   if(id!==last||host!==lastRoot){
     focus(null);last=id;lastRoot=host;sig='';tableReady=false
   }
   const table=gate==='mahjong'||gate==='landlord';
   if(!force&&current?.isConnected&&!current.disabled&&(tableReady||!table)&&
      (gate!=='arenaKit'&&gate!=='phone'||!current.closest('[inert]')))return;
   const nodes=items();
   const prefer=selector=>nodes.find(el=>el.matches(selector));
   const cards=table&&(prefer('[data-tile],[data-card]')||prefer('.ddActions button,[data-ma^=lack],[data-ma=pass]'));
   const defaultNode=()=>{
     if(gate==='home')return prefer('[data-go=start]');
     if(gate==='pause'&&guard?.awaitStart&&pausePage==='main'&&$('joinOnline'))return prefer('#joinOnline');
     if(gate==='pack')return prefer('[data-cell][aria-pressed=true]')||prefer('[data-cell]');
     if(gate==='cup')return prefer('.cupGo');
     if(gate==='auth')return prefer('#arStart,#arAgain,#arHistory #arBack')||prefer('#onGo,#onTel,[data-avatar][aria-pressed=true]')||prefer('[data-avatar]');
     if(gate==='arenaKit')return prefer('[data-ak-slot].akFocus')||prefer('#akClose');
     if(gate==='deskPC')return prefer('.pc-needed,.pc-inbox:has(i)')||prefer('[data-pc=order],[data-pc=wage],[data-pc=again],[data-pc=agent]')||prefer('[data-pc=inbox],[data-pc=side]');
     if(gate==='phone'){
       if(nodes.includes(document.activeElement)&&document.activeElement.matches('[data-app]'))return document.activeElement;
       if($('iosDrawer'))return prefer('[data-app]');
       if($('csState'))return prefer('#csSignup,#csCancel')||prefer('#csState');
       if(Online.page==='天府通')return prefer('.onApps .ds-grid [data-app]');
       const primary=prefer('[data-act=join],[data-act=ready],[data-club-open]');
       return primary||prefer('.raceSignup .heatCar.active,.raceSignup [data-act=remind]')||prefer('.primary[data-field="buy-pulse"]')||prefer('#onContent button')
     }
     if(gate==='angling')return prefer('#fishAgain');
     if(gate==='mahjong')return prefer('[data-ma=go],[data-ma=back]')||cards;
     if(gate==='landlord')return prefer('[data-dd=back],[data-dd=again]')||prefer('.ddActions [data-dd^=bid]')||cards;
     if(gate==='ideas')return prefer('[data-go=page-main],#ideaBack');
     if(gate==='ask')return nodes[0];
     if(nodes.includes(document.activeElement))return document.activeElement;
     return prefer('[data-go=resume]')
   };
   const target=(sig&&nodes.find(n=>identify(n)===sig))||defaultNode()||nodes[0];
   if(table&&!tableReady&&cards&&host===$('sheet')){
      const playable=prefer('.ddActions [data-dd^=bid]')||cards;
      focus(playable);tableReady=true;return
   }
   if(target!==current)focus(target)
 }
 // Use the same buttons as touch and mouse. Shoulder buttons keep the
 // current position. Move across a row edge to that row on the next page.
 function phoneTurn(sign,edge=false){
   if(gate!=='phone'||Online.page!=='天府通'||$('iosDrawer'))return false;
   const dot=root().querySelector('.ios-pages [aria-current=true]');
   const next=sign>0?dot?.nextElementSibling:dot?.previousElementSibling;
   const page=()=>root().querySelector('.onApps .ds-grid:not([inert])');
   const from=page();if(!from)return false;
   const index=[...from.children].indexOf(current);
   const boundary=sign>0?index%4===3||index===from.children.length-1:index%4===0;
   if(edge&&(index<0||!boundary))return false;
   if(!next)return !edge;
   next.click();
   const tiles=page().children;
   const target=edge?Math.floor(index/4)*4+(sign>0?0:3):Math.max(0,index);
   focus(tiles[Math.min(tiles.length-1,target)]);
   return true
 }
 function move(dir,order=0){
   const all=items(),at=all.indexOf(current);
   if(!all.length)return;
   if(at<0)return focus(all[0]);
   if(order)return focus(all[(at+order+all.length)%all.length]);
   const horiz=dir==='Left'||dir==='Right',sign=dir==='Up'||dir==='Left'?-1:1;
   if(horiz&&current.matches('input[type=range]')){
     if(sign===1)current.stepUp();else current.stepDown();
     current.dispatchEvent(new Event('input',{bubbles:true}));return
   }
   if(horiz&&current.matches('[data-card],[data-tile]')){
      const row=all.filter(el=>el.matches('[data-card],[data-tile]'));
      return focus(row[(row.indexOf(current)+sign+row.length)%row.length])
   }
   const a=current.getBoundingClientRect(),cx=a.left+a.width/2,cy=a.top+a.height/2;
   let best=Infinity,goal;
   for(const el of all){
     if(el===current)continue;
     const b=el.getBoundingClientRect(),x=b.left+b.width/2-cx,y=b.top+b.height/2-cy;
     const distance=sign*(horiz?x:y),drift=abs(horiz?y:x);
     if(distance<4)continue;
     const shared=horiz?min(a.bottom,b.bottom)-max(a.top,b.top):min(a.right,b.right)-max(a.left,b.left);
     const cost=distance+drift*(shared>4?.42:2.55);
     if(cost<best){best=cost;goal=el}
   }
   if(goal)focus(goal)
 }
 function sport({h,tap,dir,step,l}){
   const club=gate==='club',next=dir==='Right'||dir==='Left'?dir:'';
   Controller.drive.x=h(14)?-1:h(15)?1:l.x;
   if(side!==next){
      if(club)Club.releasePad();else Tennis.releasePad();
      side=next;if(next)key('Arrow'+next)
   }
   if(club&&(step==='Up'||step==='Down'))key('Arrow'+step);
   if(tap(1)||tap(9)){side='';key('Escape')}
   else if(tap(2))key('KeyR');
   else if(tap(0)||tap(7))key('Space')
 }
 function frame(s){
   const {h,tap,r,step,dt}=s,table=gate==='mahjong'||gate==='landlord';
   // A native modal owns focus. Leave the default (server only) intact
   // until a deliberate direction press, never confirm on the same frame.
   const dialog=document.querySelector('dialog[open]');
   if(dialog){
     if(dialog.id!=='pkgChoice')return;
     if(tap(1)||tap(9)){
       if(dialog.requestClose)dialog.requestClose();else dialog.close();
       Controller.requireNeutral()
     }else if(step&&s.fresh){
       dialog.querySelector(step==='Right'||step==='Down'?'[data-package-allow]':'[autofocus]')?.focus()
     }else if(!s.dir&&tap(0)&&dialog.contains(document.activeElement)&&document.activeElement.matches('button')){
       document.activeElement.click();Controller.requireNeutral()
     }
     return
   }
   const matchMenu=gate==='auth'&&Online.arena&&($('arLocker')||$('arHistory')||$('arScores'));
   if(matchMenu||gate==='arenaKit')PadHud.hide();else PadHud.menuHint();
   if(matchMenu){
     if(tap(9)&&$('arStart')){act('#arStart');return}
     if(tap(3)&&$('arRecord')){act('#arRecord');return}
     if($('arHistory')&&(tap(4)||tap(5))){act(tap(4)?'#arPrev':'#arNext');return}
   }
   if(gate==='club'||gate==='tennis'){sport(s);return}
   side='';
   if(tap(1)||tap(9)){
     if(gate==='phone'){key(tap(9)?'KeyP':'Escape');return}
     if(gate==='auth'){key('Escape');return}
     if(gate==='pack'&&Pack.swapCell(current,true))return;
     if(gate==='pause'&&tap(9)&&pausePage==='main'&&guard.awaitStart){
       const b=['joinOnline','playNow','joinArena'].includes(current?.id)&&available(current)?current:$('joinOnline')||$('playNow');
       b?.click();return
     }
     if(gate==='ask'){act('[data-go=page-settings],[data-go=page-main]');return}
     if(!gate){panel();return}
     if(gate==='result'||gate==='home')return;
     if(gate==='landlord'&&root()!==$('sheet')){if(root().querySelector('[data-dd=back]'))act('[data-dd=back]');else act('[data-dd=leave]');return}
     key('Escape');return
   }
   if(gate==='map'||gate==='photo'){
     if(tap(8))key('Escape');
     // A keeps the free solo travel action. R3 selects the ride quote or accepts
     // a visible one. Online maps keep A, where fast travel isn't available.
     else if(gate==='map'&&tap(0)&&!$('travelBtn').hidden&&!atlasView?.fare?.busy)$('travelBtn').click();
     else if(gate==='map'&&tap(11)&&atlasView?.fare&&!$('travelBtn').hidden)key('Enter');
     else if(tap(0))key('Enter');
     else if((tap(6)||tap(7))&&gate==='map')key(tap(7)?'Equal':'Minus');
     else if((tap(2)||tap(3))&&gate==='map'){
       if(['map','list'].includes(atlasView?.guide?.mode))atlasView.guide.detail();
       else $(tap(2)?'pinBtn':'canFly').click()
     }
     else if(tap(4)||tap(5))key(tap(4)?'ArrowLeft':'ArrowRight');
     else if(step)key('Arrow'+step);
     return
   }
   if(gate==='angling'&&Angling.stones.pad(s))return;
   if(gate==='angling'&&!$('fishPages').hidden){
     if(tap(0))$('fishReturn').click();
     else if(step==='Left'||step==='Right')key('Arrow'+step);
     return
   }
   if(gate==='angling'&&$('fishActions').hidden){
     if(tap(0)||tap(7))key('Space');
     if(!h(0)&&!h(7))Angling.up('Space');
     return
   }
   if(gate==='race'&&race&&tap(2)){key('KeyR');return}
   if(gate==='pause'&&tap(8)){key('KeyM');return}
   if(gate==='ideas')return; // Text and submission stay under direct user control.
   ready();
   if(abs(r.y)>.12){
      const scroller=[current?.parentElement,...root().querySelectorAll('#onContent,.bScroll,.onAuth,.arPanel,.akInner,.controlList,.stList,.teaPanel,.ddPanel,.pausePanel,.window'),root()]
       .find(el=>el&&el.scrollHeight>el.clientHeight+2&&/(auto|scroll)/.test(getComputedStyle(el).overflowY));
     if(scroller)scroller.scrollTop+=r.y*dt*590
   }
   if(tap(4)||tap(5)){
     const dir=tap(5)?1:-1;
     if(!phoneTurn(dir))move('',dir);
     return
   }
   if(table&&root()===$('sheet')){
      if(tap(2)){act('[data-dd=hint],[data-ma=suggest]');return}
      if(tap(3)){act('[data-dd=play],[data-ma=out],[data-ma=swap]');return}
      if(tap(7)){act('[data-dd=pass],[data-ma=pass]');return}
      if(tap(6)){act('[data-dd=clear],[data-ma=clear]');return}
   }
   if(gate==='pack'&&tap(2)){Pack.swapCell(current);ready(true);return}
   if((step==='Left'||step==='Right')&&phoneTurn(step==='Right'?1:-1,true))return;
   if(step)move(step);
   if(tap(0)&&available(current)){
     const before=gate;current.click();
     if(gate===before&&gate&&gate!=='map'&&gate!=='photo'&&gate!=='ideas'&&!document.querySelector('dialog[open]'))ready(true)
   }
 }
 function reset(){last='';sig='';side='';tableReady=false;lastRoot=null;focus(null)}
 function switchLayout(on){
   reset();
   if(gate==='pause'&&!document.querySelector('dialog[open]')){
     if(on)openMenu(pausePage,document.activeElement?.dataset.go||'');
     else PadHud.restorePause()
   }
 }
 return {frame,switchLayout,reset}
})();
