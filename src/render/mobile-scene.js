// Tile and landmark budgets are independent of the frame-rate presets.
// Even the smallest view retains a distant skyline and every local contact.
const MobileScene=(()=>{
 if(!window.parkMobileDevice)return null;
 const memory=Number(navigator.deviceMemory)||0,light=!!window.parkMemorySaver;
 // Skyline radius in 448 m tiles. Other distances are in metres, measured
 // from the tile centre or from the landmark's own close-up boundary.
 const profiles=[
   {radius:12,roads:1350,blocks:830,prepare:110,retain:340},
   {radius:14,roads:1568,blocks:980,prepare:250,retain:580},
   {radius:16,roads:1830,blocks:1150,prepare:510,retain:890},
   {radius:18,roads:2240,blocks:1280,prepare:850,retain:1370}
 ];
 const maximum=light||memory>0&&memory<=3?1:!memory||memory<=4?2:3;
 let level=maximum-1,slow=0,clear=0;
 // A native host may supply fresh system headroom. A browser heap limit
 // covers only part of the page; never interpret it as free system RAM.
 function sample(q,steady){
   const m=q.mem;
   let cap=maximum;
   if(m&&performance.now()-m.when<12500){
     const free=m.availableMiB;
     cap=Math.min(cap,free<640?0:free<1160?1:free<1880?2:3)
   }
   const h=performance.memory;
   if(h?.jsHeapSizeLimit>0&&h.usedJSHeapSize>0){
     const left=(h.jsHeapSizeLimit-h.usedJSHeapSize)/1048576,ratio=h.usedJSHeapSize/h.jsHeapSizeLimit;
     cap=Math.min(cap,left<160||ratio>.84?0:left<300||ratio>.72?1:left<480||ratio>.62?2:3)
   }
   const busy=!steady&&(q.fps<29||q.p90>45||q.cost>28);
   slow=busy?slow+1:0;
   clear=!busy&&cap>level&&(steady||q.fps>=50&&q.p90<24&&q.cost<16&&q.dips<.08)?clear+1:0;
   if(cap<level||slow>=2&&level>0){
     level=Math.min(cap,level-1);slow=clear=0
   }else if(clear>=6){
     level++;clear=slow=0
   }
 }
 return {sample,get view(){return profiles[level]},stats:()=>({level,maximum,...profiles[level]})}
})();
