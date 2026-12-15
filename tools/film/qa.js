// Test harness only. The release excludes this entire module.
window.qa=(()=>{
 const run=(dur,paint=true)=>{
  capturing=true;
  let count=ceil(dur*60);
  for(let i=0;i<count;i++){if(paused)break;simulate(1/60);if((i&1)===1)viewCamera(1/30)}
  if(paint){viewCamera(.016);display(.016)}
 };
 function click(sel){const x=document.querySelector(sel);if(!x)throw Error('missing '+sel);x.click()}
 function key(code,down){document.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{bubbles:true,cancelable:true,code}))}
 function tap(code){key(code,true);key(code,false)}
 function start(free=false,i=1){capturing=true;denied=true;mouseMode=true;touchUI=false;difficulty=i;
  if(gate!=='home')showHome();click(free?'[data-go=sea]':'[data-go=start]');guard.roll=833;run(.016)}
 const press=()=>tap('KeyK');
 return {run,click,key,tap,start,press};
})();
