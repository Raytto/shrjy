// Auxiliary desktop actions that have their own visible button, such as
// a workshop visit or a boat sharing the bank with fishing. Read the key
// again on dispatch. Do not send an old key after the prompt disappears.
export function promptSteps(until,selector,alternative){
 function button(selector,send){
   const el=document.querySelector(selector);
   const label=el?.querySelector('kbd')?.innerText.trim()||el?.innerText.trim().match(/^([EFRTG])\s*·/)?.[1];
   if(!el?.offsetWidth||!el.offsetHeight||el.disabled||!/^[EFRTG]$/.test(label)){
     if(send)throw Error('Action unavailable: '+selector);
     return false
   }
   if(!send)return true;
   for(const type of ['keydown','keyup'])document.body.dispatchEvent(new KeyboardEvent(type,
     {code:'Key'+label,key:label.toLowerCase(),bubbles:true,cancelable:true}));
   return [selector,label]
 }
 const source='('+button.toString().replace(/\r?\n/g,' ')+')('+JSON.stringify(selector)+',';
 const ready=source+'false)',send=source+'true)';
 if(!alternative)return [until(ready),send];
 const [also,other]=alternative(s=>s);
 return [until('('+ready+'||'+also+')'),'('+ready+'?'+send+':'+other+')']
}
