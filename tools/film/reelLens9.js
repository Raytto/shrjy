window.pv=(()=>{
 let id=0,k=-1,v=null,record=false,sounds=[],seen=new Map();
 window.mix9=(type,...data)=>{
   if(!record||k<0)return;
   let key=type+data[0],gap=type==='fx'?2:type==='sfx'?1:0;
   if((seen.get(key)??-10)+gap>k)return;
   seen.set(key,k);sounds.push([k,type,...data])
 };
 function start(i){id=i;k=-1;record=false;sounds=[];seen.clear();const a=ShiftFilm.start(i);record=true;return a}
 function frame(n){
   k=n;v=ShiftFilm.frame(n);
   if(typeof TrailerLook!=='undefined')TrailerLook.draw(v,ReelTable[id]);
   if(k%3===0&&vehicle)window.mix9('motor',vehicle.style,vehicle.support??-1,+vehicle.sp.toFixed(2),vehicle.grounded??true);
   const gl=renderer.getContext().getError();if(gl)throw Error('WebGL '+gl);
   return [id,n,v.name,v.gate,v.shots,v.kills,v.breaks,v.toppled,v.q,sounds.length]
 }
 function report(){return [v.i,v.acts,v.dialog,v.extra?.hand,v.extra?.hp,v.car,v.kmh,v.slot,v.items]}
 return {start,frame,report,audio:()=>sounds}
})();
