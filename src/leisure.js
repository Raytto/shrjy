// Walk-up activities live in the world. The same stool slot owns the pose,
// input and exit point, so a camera switch or pause cannot duplicate rewards.
const Leisure=(()=>{
 const machines=['tread','spin','curl','yoga','gym'];
 const names={tread:'跑步机',spin:'动感单车',curl:'哑铃弯举',yoga:'坐姿压腿',bench:'休息',vending:'饮用水'};
 const current=()=>player?.stool?.mode?player.stool:null;
 const exercise=k=>machines.includes(k);
 const stats=g=>'心情 '+(g.mood||0)+'　健康 '+(g.fitness||0)+'　精力 '+(g.energy||0);
 const task=q=>q.p.gym?CityGym.task(q):q.mode==='yoga'?'压腿':q.mode==='curl'?'弯举':'加速';
 const cost=2;
 /* @include gameplay/leisure/bottles.js */
 /* @include gameplay/leisure/activities.js */
 /* @include gameplay/leisure/body.js */
 /* @include gameplay/leisure/closeup.js */
 /* @include gameplay/leisure/status.js */
 return {current,exercise,begin,settle,step,leave,press,release,card,stats,hint,verb,body,limbs,eye,seatFirst,seatLook,cost,
   nearestBottle,pick,recycle,drawBottles,stepBottles,reset,loose:()=>looseBottles.length}
})();
