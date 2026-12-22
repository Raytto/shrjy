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
 return {key,open,event,tick,reset}
})();
function cityFeat(kind,value=1){StreetTrophy.event(kind,value)}
// STREET TROPHY END

