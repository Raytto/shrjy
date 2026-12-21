import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=name=>readFileSync(new URL('../src/'+name,import.meta.url),'utf8');
test('touch race HUD distinguishes target, stalled gas and reverse',()=>{
 const code=read('cupview.js');
 const fragment=code.slice(code.indexOf('   if(r.course){',code.indexOf('text(ui.split,')),code.indexOf('   text(ui.best,'));
 const ui={turn:{},goal:{},model:{},brake:{},nav:{classList:{toggle(){}}}};
 const r={online:true,started:true,circuit:{at:()=>({a:0})},car:{sp:0,a:0,def:{layout:'RWD'},style:0}};
 const ctx={r,ui,me:{progress:0,speed:0},window:{parkLanguage:{}},hand:true,pressed:new Set(['gas']),
  Circuits:{profile:()=>({guide:()=>({target:31,bend:1,dist:56})})},ang:()=>0,abs:Math.abs,carNames:['小旋风'],
  text:(el,v)=>el.txt=v};
 function frame(time){ctx.time=time;runInNewContext(fragment,ctx)}
 frame(2);assert.match(ui.goal.txt,/建议 31 km/);assert.equal(ui.model.txt,'小旋风');
 frame(3);assert.match(ui.turn.txt,/长按刹车倒车/);assert.match(ui.goal.txt,/复位/);
 ctx.pressed.clear();r.car.sp=-2;frame(4);assert.equal(ui.brake.txt,'倒车');assert.doesNotMatch(ui.turn.txt,/长按/);
 r.car.sp=5;frame(5);assert.equal(ui.brake.txt,'刹车')
});
test('timeout shows markers and breaks progress ties with distances only',()=>{
 const code=read('online/activity-race.js'),list={},extra={};
 const CupView=runInNewContext(read('cupview.js')+';CupView');
 const r={stations:12,laps:1,over:true,riders:[5,3,3].map((marker,i)=>({marker,rank:i+4,gap:11+i,name:'p'+i}))};
 runInNewContext(code.slice(code.indexOf('function updateBoard'),code.indexOf('function score('))+';updateBoard(r)',{r,CupView,$:id=>id==='clubStandings'?list:extra,esc:s=>s});
 assert.match(list.innerHTML,/未完赛 5\/12</);assert.match(list.innerHTML,/未完赛 3\/12 · 距门 12 m/);
 assert.match(list.innerHTML,/距门 13 m/)
});
