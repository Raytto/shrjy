// Render real result and receipt text around rollover of seconds and minutes.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=file=>readFileSync(new URL('../src/'+file,import.meta.url),'utf8');
const CupView=runInNewContext(read('cupview.js')+';CupView');
test('centiseconds carry to the next second and minute',()=>{
 for(const [time,display] of [[0,'0′00.00″'],[59.994,'0′59.99″'],[59.995,'1′00.00″'],
    [114.996,'1′55.00″'],[121.984,'2′01.98″'],[1199.999,'20′00.00″']])
   assert.equal(CupView.resultTime(time),display)
});
function harness(){
 const ui={},money=n=>'¥'+n;
 const env={CupView,gate:'',inArena:false,connected:true,me:{hp:3},stats:{races:0},race:null,document:{hidden:false},
   performance:{now:()=>180},StreetHud:{clock:n=>'normal-'+n},money,Subway:{active:()=>false},HeatNodes:{sync(){},keep:()=>false},
   Online:{close(){},money},$:key=>ui[key]??={querySelectorAll:()=>[],focus(){},getBoundingClientRect:()=>({})},
   openSheet:(name,html)=>{ui.name=name;ui.page=html},esc:s=>s,sfx(){},mix:(a,b,u)=>a+u*(b-a),
   abs:Math.abs,round:Math.round,ceil:Math.ceil,floor:Math.floor,min:Math.min,max:Math.max};
 const svc=runInNewContext(read('online/activity-race.js')+read('online/receipts.js')+';({field,receipts})',env);
 return {ui,svc}
}
test('server splits agree with final lap list and leaderboard after reconnect',()=>{
 const {ui,svc}=harness();
 const me={bib:1,me:true,name:'Test',marker:0};
 const r={online:true,riders:[me],me,laps:3,lap:1,stations:113,started:true,fee:120,best:20,revision:0};
 svc.field(r,{elapsed:299995,left:0,over:true,rows:[[0,0,0,0,0,0,0,false,339,0,1,299995,500,false,0,false]],splits:[[59995,174991,299995]]});
 assert.equal(r.finished,true);assert.equal(r.place,1);assert.equal(r.lap,3);
 assert.deepEqual(Array.from(r.times),[59.995,114.996,125.004]);
 assert.match(ui.page,/本次用时　5′00.00″/);
 assert.match(ui.page,/L1　1′00.00″　·　L2　1′55.00″　·　L3　2′05.00″/);
 assert.match(ui.clubStandings.innerHTML,/5′00.00″/);
 assert.match(ui.page,/实际收支 \+380 元/)
});
test('queued race payout preserves the same clock without changing other receipts',()=>{
 for(const [kind,label] of [['race','1′55.00″'],['driver','normal-114996']]){
   const {ui,svc}=harness();
   svc.receipts.rejoin([{id:1,kind,elapsed:114996,amount:300,title:'A'}]);svc.receipts.tick();
   assert.equal(ui.name,'receipt');assert.ok(ui.page.includes(label))
 }
});
