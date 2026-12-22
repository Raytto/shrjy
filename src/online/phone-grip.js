// The phone screen is interactive DOM. The one right hand is rendered by
// the same camera and instance pools as the player's equipment. Follow the
// live screen (including the shrink-to-pocket animation), never its shadow.
let loweringPhone=null,phoneRepaintUntil=0,phoneViewportW=0,phoneViewportH=0;
let phoneExitStyle=null;
function phonePanel(){
  if(gate!=='phone')return null;
  const node=$('onContent')?.parentElement;
  return node&&!node.classList.contains('raceSignup')?node:null
}
function phoneHeld(){return !!phonePanel()}
function phoneFrame(){
  if(gate&&loweringPhone)clearLoweringPhone();
  const el=phonePanel()||(!gate&&loweringPhone?.isConnected?loweringPhone:null);
  if(!el)return null;
  const rect=el.getBoundingClientRect();
  return rect.width&&rect.height?rect:null
}
function clearLoweringPhone(){
  if(!loweringPhone)return;
  loweringPhone.remove();loweringPhone=null
}
function settlePhone(item){
  item.remove();if(loweringPhone===item)loweringPhone=null
}
// The desktop, messages and camera all use rules scoped to #sheet. Keep
// that hierarchy inside an inert shadow tree during the exit. Its IDs
// (including SVG paint servers) stay local and the live sheet can be
// emptied immediately. Clone the bundled inline style verbatim so the
// browser can share its parsed rules instead of copying computed styles.
function exitPhone(el,r){
  if(!el.attachShadow)return null;
  phoneExitStyle??=Array.from(document.querySelectorAll('style')).find(n=>n.textContent.includes('.onExitShell'));
  if(!phoneExitStyle)return null;
  const item=document.createElement('div'),stage=document.createElement('div');
  item.className='onExitShell';item.inert=true;item.setAttribute('aria-hidden','true');
  Object.assign(item.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
  stage.id='sheet';stage.className='phone';stage.style.display='contents';
  const copy=el.cloneNode(true);
  Object.assign(copy.style,{position:'absolute',inset:'0',width:'100%',height:'100%'});
  const scroll=[];
  for(const selector of ['#onContent','.ios-feed','#iosDrawer']){
    const n=el.querySelector(selector);
    if(n&&(n.scrollTop||n.scrollLeft))scroll.push([copy.querySelector(selector),n.scrollLeft,n.scrollTop])
  }
  const paging=el.querySelector('.onApps.paging .ds-grid');
  if(paging?.getAnimations().length){
    const shift=getComputedStyle(paging).transform;
    for(const n of copy.querySelectorAll('.onApps .ds-grid'))Object.assign(n.style,{transition:'none',transform:shift})
  }
  // cloneNode does not carry canvas pixels. The stopped finder can move
  // intact, without a GPU readback or a second copy of the picture.
  const finder=el.querySelector('#iosFinder');
  if(finder)copy.querySelector('#iosFinder').replaceWith(finder);
  stage.append(copy);
  item.attachShadow({mode:'open'}).append(phoneExitStyle.cloneNode(true),stage);
  document.body.append(item);
  for(const [node,x,y] of scroll)node.scrollTo({left:x,top:y,behavior:'instant'});
  loweringPhone=item;
  return item
}
// Some solo panels stop the clock. Animate the hand without ticking play.
function phoneRepaint(){
  if(phoneViewportW!==innerWidth||phoneViewportH!==innerHeight){
    phoneViewportW=innerWidth;phoneViewportH=innerHeight;
    return true
  }
  return performance.now()<=phoneRepaintUntil
}
