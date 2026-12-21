// A single live region for action feedback in both street modes. Existing
// phone views observe this feed, including its guide and pickup annotations.
const GameTips=(()=>{
 function feed(){
   let box=$('onToasts');
   if(!box){
     box=document.createElement('div');box.id='onToasts';
     box.setAttribute('role','status');box.setAttribute('aria-live','polite');
     box.setAttribute('aria-relevant','additions');document.body.append(box)
   }
   return box
 }
 let moving=null;
 function clearHeadroom(rows){
   const box=moving||rows?.length&&$('onToasts');
   if(!box)return;
   const bottom=innerHeight*.4;
   if(rows?.length&&box.childElementCount){
     const top=rows.reduce((v,r)=>abs(r.x-innerWidth*.5)<r.half+min(285,innerWidth*.46)?
       min(v,r.y-r.size):v,bottom);
     if(top<bottom){
       // Keep the digit anchored to the actual head. Move the stack up
       // a step only if it would otherwise hide the hit.
       const limit=max(box.offsetHeight+6,Math.floor(top/20)*20);
       if(limit<bottom){
         box.style.setProperty('--tip-y',limit+'px');moving=box;return
       }
     }
   }
   if(moving){moving.style.removeProperty('--tip-y');moving=null}
 }
 function reset(){clearHeadroom();$('onToasts')?.replaceChildren()}
 function post(message,seconds){
   if(message==null)return;
   const text=String(message).trim();
   if(!text)return;
   const box=feed(),prev=box.lastElementChild,t=performance.now();
   // Automatic fire can trigger the same denial every simulation step.
   // One held key is one reminder. A different action always gets a row.
   if(prev?.raw===text&&t-prev.stamp<280){prev.stamp=t;return}
   const node=document.createElement('div');
   node.raw=text;node.stamp=t;
   UI.write(node,padActive?PadHud.format('centerTip',text):text);
   const hold=Math.max(3000,Math.round(seconds*1000)||0);
   node.style.setProperty('--tip-hold',hold+'ms');
   box.append(node);
   // Only layout when adding a row. Use its real wrapped height so an
   // English translation or a narrow phone screen doesn't overlap its peers.
   if(prev){
     const rise=node.offsetHeight+6;
     while(box.childElementCount>1&&(box.childElementCount>6||
       box.offsetHeight>innerHeight*.355))box.firstElementChild.remove();
     if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
       for(const old of box.children)if(old!==node)
         old.animate?.([{transform:'translateY('+rise+'px)'},{transform:'none'}],
           {duration:176,easing:'cubic-bezier(.2,.8,.3,1)'})
   }
   setTimeout(()=>node.remove(),hold+560)
 }
 return {feed,post,reset,clearHeadroom}
})();
function tip(message){GameTips.post(message,3)}
window.tip=tip;
