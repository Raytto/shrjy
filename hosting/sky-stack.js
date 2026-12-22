// Host-only, local bests. Never part of street accounts, rewards or room
// commands. Solo and online profiles use disjoint keys, like the camera.
function createSkyStackRecords(){
 const zero=()=>({score:0,height:0,combo:0});
 const valid=v=>Number.isSafeInteger(v)&&v>=0?v:0;
 function best(a,b){
   return {score:Math.max(valid(a?.score),valid(b?.score)),
     height:Math.max(valid(a?.height),valid(b?.height)),combo:Math.max(valid(a?.combo),valid(b?.combo))}
 }
 function update(owner,value){
   if(owner!=='solo'&&!(typeof owner==='string'&&/^player:[\w-]{1,100}$/.test(owner)))return null;
   try{
     const key='shrjy.skystack.v1.'+owner;
     let old;
     try{old=JSON.parse(localStorage.getItem(key))}catch{old=zero()}
     const result=best(old,value);
     if(value!=null&&(result.score!==old?.score||result.height!==old?.height||result.combo!==old?.combo))
       localStorage.setItem(key,JSON.stringify(result));
     return result
   }catch{return null}
 }
 return Object.freeze({read:owner=>update(owner),save:(owner,value)=>update(owner,value)})
}
