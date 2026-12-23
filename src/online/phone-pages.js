// One button per app. Keep the selected page throughout a trip into an app.
let homePage=0,disposePages=null,homePager=null;
// Match the two phone shells in phone.css. Scale within an aspect ratio,
// keeping all four columns and a full bottom row on every complete page.
const pageSize=()=>innerHeight>570?20:12;
// Used by message hints. Select a real visible tile, never launch the app.
// Prefer a direct icon (e.g. boss) unless a specific folder was requested.
function showPhoneApp(id,folder=''){
 // Old reminders may refer to the former second racing shortcut.
 if(id==='playRace')id='race';
 const {grid,dock}=phoneShelf();
 if(!folder&&!grid.includes(id)&&!dock.includes(id)&&id!=='wallet'){
   folder=grid.find(k=>folderApps(k)?.includes(id));
   if(!folder)return null
 }
 if(folder&&(!grid.includes(folder)||!folderApps(folder)?.includes(id)))return null;
 if(gate!=='phone'||title!=='天府通')home();
 if(gate!=='phone'||title!=='天府通'||!homePager)return null;
 if(drawer&&drawer!==folder)hideFolder();
 let tile=homePager.reveal(folder||id);
 if(!tile)return null;
 if(folder){
   if(!drawer)showFolder(folder);
   tile=[...$('iosDrawer').querySelectorAll('[data-app]')].find(el=>el.dataset.app===id)
 }
 if(!tile)return null;
 if(padActive)PadMenu.reset();
 tile.focus({preventScroll:true});
 tile.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
 return tile
}
function pageLayout(grid){
 const pages=[];
 const n=pageSize();
 for(let i=0;i<grid.length;i+=n)pages.push(grid.slice(i,i+n));
 return '<div class="onApps">'+pages.map(row=>'<div class="ds-grid">'+row.map(id=>tile(id)).join('')+'</div>').join('')+'</div>'
}
function pageControls(content){
 homePager?.dispose();
 const desk=content.querySelector('.ios-home'),feed=desk.querySelector('.ios-feed');
 const grid=feed.querySelector('.onApps'),pages=[...grid.children],dots=desk.querySelector('.ios-pages');
 let capacity=pageSize();
 function labels(){
   const en=window.parkLanguage.en;
   dots.dataset.hint=pages.length>1?(en?'(Swipe)':'（左右滑）'):'';
   [...dots.children].forEach((button,i)=>{
     button.setAttribute('aria-label',en?'Page '+(i+1)+' of '+pages.length:'桌面第'+(i+1)+'页，共'+pages.length+'页')
   })
 }
 dots.innerHTML=pages.map(()=>'<button type="button"><i></i></button>').join('');
 labels();
 let last=pages.length-1;
 function paint(px=0,slide=true){
   grid.classList.toggle('paging',slide);
   grid.style.setProperty('--offset','calc('+(-100*homePage)+'% + '+px+'px)')
 }
 function go(n,animate=true){
   homePage=clamp(n,0,last);
   pages.forEach((p,i)=>{
     p.inert=i!==homePage;
     dots.children[i].setAttribute('aria-current',String(i===homePage))
   });
   paint(0,animate);
   if(animate)feed.scrollTop=0
 }
 go(homePage,false);
 [...dots.children].forEach((b,i)=>b.onclick=()=>go(i));
 let drag=null,block=false;
 function cancelDrag(){
   if(!drag)return;
   drag=null;block=true;paint()
 }
 // Move the existing tiles on orientation changes. Keep badge data, order
 // and the open folder's focus. No cloned or off-screen duplicate apps.
 function resize(){
   if(!content.isConnected){dispose();return}
   cancelDrag();
   const n=pageSize();if(capacity===n)return;
   const apps=pages.flatMap(p=>[...p.children]);
   const focused=apps.indexOf(document.activeElement);
   const marked=apps.findIndex(a=>a.hasAttribute('data-sms-target')||a.dataset.app===drawer);
   const anchor=focused>=0?focused:marked>=0?marked:homePage*capacity;
   capacity=n;last=Math.ceil(apps.length/n)-1;
   while(pages.length<=last){
     const p=grid.appendChild(document.createElement('div'));p.className='ds-grid';
     const button=dots.appendChild(dots.firstElementChild.cloneNode(true)),i=pages.length;
     button.onclick=()=>go(i);pages.push(p)
   }
   apps.forEach((a,i)=>pages[Math.floor(i/n)].append(a));
   while(pages.length>last+1){pages.pop().remove();dots.lastElementChild.remove()}
   labels();go(Math.floor(anchor/n),false);
   if(focused>=0)apps[focused].focus({preventScroll:true});
   feed.scrollTop=0
 }
 addEventListener('resize',resize);
 addEventListener('park-language',labels);
 function dispose(){
   removeEventListener('resize',resize);
   removeEventListener('park-language',labels);
   if(homePager?.dispose===dispose)homePager=null;
   if(disposePages===dispose)disposePages=null
 }
 disposePages=dispose;
 homePager={
   dispose,
   reveal(id){
     cancelDrag();
     const tile=[...desk.querySelectorAll('[data-app]')].find(el=>el.dataset.app===id&&el.getClientRects().length);
     if(!tile)return id==='wallet'?$('onQuickCash'):null;
     const i=pages.findIndex(p=>p.contains(tile));
     if(i!==-1){go(i,false);feed.scrollTop=0}
     return tile
   },
   key(e){
     const code=e.code||e.key;
     if(drawer||e.isComposing||!['ArrowLeft','ArrowRight','PageUp','PageDown'].includes(code))return false;
     const next=homePage+(['ArrowLeft','PageUp'].includes(code)?-1:1);
     if(!e.repeat&&next>=0&&next<=last){
       cancelDrag();go(next);dots.children[next].focus({preventScroll:true})
     }
     return true
   }
 };
 desk.onpointerdown=e=>{
   if(!e.isPrimary){cancelDrag();return}
   if(e.button!==0||drawer)return;
   block=false;
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,held:false}
 };
 desk.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(!drag.held){
     if(Math.max(Math.abs(dx),Math.abs(dy))<7)return;
     if(Math.abs(dx)<Math.abs(dy)*1.15){cancelDrag();return}
     if(e.isTrusted)desk.setPointerCapture?.(e.pointerId);
     drag.held=block=true
   }
   const edge=homePage===0&&dx>0||homePage===last&&dx<0;
   paint(clamp(dx,-grid.clientWidth,grid.clientWidth)*(edge?.18:1),false)
 };
 function finish(e){
   if(drag?.id!==e.pointerId)return;
   const {held,x,y,t}=drag;drag=null;
   const dx=e.clientX-x,dy=e.clientY-y;
   if(!held&&e.type==='pointerup'&&Math.max(Math.abs(dx),Math.abs(dy))<7)return;
   block=true;
   if(e.type==='pointerup'&&Math.abs(dx)>Math.abs(dy)*1.15&&
      Math.abs(dx)>Math.min(grid.clientWidth*.19,e.timeStamp-t<220?23:80))go(homePage-Math.sign(dx));
   else paint()
 }
 desk.onpointerup=desk.onpointercancel=finish;
 // Ignore loss of a tile's implicit capture when the desktop takes over.
 desk.onlostpointercapture=e=>{if(e.target===desk)finish(e)};
 desk.addEventListener('click',e=>{
   if(block&&e.detail){e.preventDefault();e.stopPropagation();block=false}
 },true);
 let delta=0,when=-1000;
 desk.addEventListener('wheel',e=>{
   const dx=e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX;
   if(!dx||!e.shiftKey&&Math.abs(dx)<=Math.abs(e.deltaY))return;
   e.preventDefault();e.stopPropagation();
   if(e.timeStamp-when>180)delta=0;
   when=e.timeStamp;
   if(delta===null)return;
   delta+=dx*(e.deltaMode?20:1);
   if(Math.abs(delta)>32){go(homePage+Math.sign(delta));delta=null}
 },{passive:false});
}
