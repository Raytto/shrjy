// SHRJY_FIXTURE=.../tests/price-surfaces.mjs node tests/online-game.mjs fixture
// Uses the isolated site and real UI. Does not place orders or make payments.
import assert from 'node:assert/strict';

function check(selector,state,total){
 const nodes=Array.from(document.querySelectorAll(selector));
 if(!nodes.length)window.faults.push('missing price '+selector);
 for(const node of nodes){
   const ink=getComputedStyle(node).color;
   if(node.dataset.costState!==state||total&&+node.dataset.cost!==total||
       !(state==='ok'?['rgb(154, 239, 209)','rgb(7, 74, 52)']:['rgb(255, 138, 145)','rgb(126, 23, 36)']).includes(ink))
     window.faults.push([selector,node.dataset.costState,node.dataset.cost,ink]);
 }
 return nodes.map(node=>node.textContent)
}
export default async function({work,auth,launch,wait,snap,click,key,until,at,exit,sheet}){
 const tap=s=>[until(at(s)),click(s),wait(190)],app=k=>tap('[data-app="'+k+'"]');
 const act=k=>tap('[data-act="'+k+'"]'),home=()=>tap('.ios-homebar');
 const price=(selector,state,total=0)=>'priceCheck('+JSON.stringify(selector+' [data-cost-state]')+',"'+state+'",'+total+')';
 const neutral=selector=>'(()=>{if('+at(selector+' [data-cost-state]')+')window.faults.push("expected neutral");return true})()';
 console.log('Price fixture',work);
 const trace=await launch('expenses',[
    ...auth(1,true,{keepPhone:true}),'(()=>{window.priceCheck=('+check.toString().replace(/\r?\n/g,' ')+');return true})()',
    ...app('mall'),...app('homes'),...tap('[data-estate="market"]'),
    until(at('[data-estate="view"]')),price('#onContent .life-card','low'),neutral('#onWallet'),snap('market'),
    ...tap('[data-estate="view"]'),price('#onContent .life-card','low'),snap('estimate'),...home(),
    ...app('work'),...app('dev'),until(at('#workRide')),wait(220),neutral('.life-job'),sheet,snap('work'),
    '(()=>{const b=document.querySelector("#workRide");return priceCheck("#workRide [data-cost-state]",b.disabled?"low":"ok")})()',...home(),
    ...app('mahjong'),...act('table0'),price('[data-act="ai"]','ok',20),...act('free'),neutral('[data-act="ai"]'),snap('tea'),...home(),
    ...app('race'),...act('single'),...act('trackkart'),wait(320),sheet,snap('race'),
    price('.heatCar','low',120),price('.heatCourse','low',120),price('.heatDock','low',120),neutral('.clubPrizes'),
    ...tap('#onHang'),wait(350),'window.faults',...exit
 ],1180,760);
 assert.match(trace,/房款|开赛|租车/)
}
