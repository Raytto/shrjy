// Hold ordered WebSocket data in both directions. The peer link and UI are
// left alone. One duplicate simulates an application-level repeated input.
// Used only from the isolated, authenticated two-window match fixture.
export function lagChannel(ws){
 const emit=ws.emit.bind(ws),send=ws.send.bind(ws),started=Date.now();
 const stats={up:0,down:0,shots:0,hits:0,duplicates:0,first:0,ack:0};
 const timers=new Set();
 let up=0,down=0;
 function later(deadline,fn){
   const h=setTimeout(()=>{timers.delete(h);if(ws.readyState===1)fn()},Math.max(0,deadline-Date.now()));
   timers.add(h)
 }
 ws.emit=(type,...args)=>{
   if(type!=='message')return emit(type,...args);
   const shot=!args[1]&&args[0].includes('"arena.shot"');
   if(shot){stats.shots++;stats.first||=Date.now()}
   const repeat=shot&&stats.shots===2;
   up=Math.max(up+1,Date.now()+[65,110,40,230,55,95,72][stats.up++%7]);
   later(up,()=>{emit(type,...args);if(repeat){emit(type,...args);stats.duplicates++}});
   return true
 };
 ws.send=(data,...args)=>{
   const hit=typeof data==='string'&&data.includes('"field.hit"');
   if(hit)stats.hits++;
   const delay=[105,38,170,44,230,70][stats.down++%6];
   down=Math.max(down+1,Date.now()+delay,stats.first?stats.first+870:0);
   later(down,()=>{if(hit)stats.ack||=Date.now();send(data,...args)})
 };
 return {stats,close(){
   ws.send=send;ws.emit=emit;
   for(const t of timers)clearTimeout(t);
   if(stats.first&&stats.ack)stats.gap=stats.ack-stats.first;
   delete stats.first;delete stats.ack;stats.ms=Date.now()-started
 }}
}
export const watchShots=`(()=>{
 const el=document.querySelector('#cross'),link=document.querySelector('#onLink');
 const stats=window.qaShot={fire:0,cast:0,paint:0,hit:0,slow:0};
 document.addEventListener('mousedown',()=>{stats.fire||=performance.now()},true);
 const report=()=>{
   const t=performance.now();
   if(el.dataset.shot==='cast'&&!stats.cast){
     stats.cast=t;requestAnimationFrame(()=>{stats.paint=performance.now()})
   }
   if(el.dataset.shot==='hit'&&!stats.hit)stats.hit=t;
   if(!link.hidden&&link.innerText.includes('延迟'))stats.slow=1
 };
 const o=new MutationObserver(report);
 o.observe(el,{attributes:true,attributeFilter:['data-shot']});
 o.observe(link,{attributes:true,childList:true,subtree:true});return true
})()`.replaceAll('\n',' ');
export const reportShots=`(()=>{
 const {fire,cast,paint,hit,slow}=window.qaShot;
 return [Math.round(cast-fire),Math.round(paint-fire),Math.round(hit-fire),slow].join(',')+'@IMPACT'
})()`.replaceAll('\n',' ');
