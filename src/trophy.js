// STREET TROPHY BEGIN
// A local, per-run collection. The city and its challenges own all gameplay
// counters. The album reads those counters and listens to successful actions.
const StreetTrophy=(()=>{
 const groups=[
   ['全部','all'],['日常','sun'],['足迹','pin'],['改造','block'],
   ['街头','court'],['驾驶','wheel'],['守城','shield'],['隐藏','secret']
 ];
 /* @include gameplay/achievements/catalogue.js */

 /* @include gameplay/achievements/progress.js */

 /* @include gameplay/achievements/icons.js */

 /* @include gameplay/achievements/styles.js */

 /* @include gameplay/achievements/album.js */

 /* @include gameplay/achievements/notifications.js */
 function checkpoint(data){
   if(!data)return {cards:cards.filter(a=>a.value).map(a=>[a.id,a.value,a.ord,a.at,a.minute]),seen:[...seen],views:[...views],meters:[...meters]};
   reset();
   for(const [id,value,ord,at,minute] of data.cards){
     const a=index[id];if(!a||!Number.isFinite(value))continue;
     a.value=clamp(value,0,a.maxVal);
     if(a.value===a.maxVal&&ord>0){a.ord=ord;a.at=at;a.minute=minute;count=max(count,ord)}
   }
   for(const id of data.seen)seen.add(id);
   for(const id of data.views)views.add(id);
   data.meters.forEach((m,i)=>{if(i<3&&Number.isFinite(m))meters[i]=m});
   openedAt=count
 }
 return {key,open,event,tick,reset,checkpoint}
})();
function cityFeat(kind,value=1){StreetTrophy.event(kind,value)}
// STREET TROPHY END

