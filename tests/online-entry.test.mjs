import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {test} from 'node:test';
import assert from 'node:assert/strict';

const text=file=>readFileSync(new URL('../src/'+file,import.meta.url),'utf8');
function part(file,start,end){
 const s=text(file),i=s.indexOf(start),j=end?s.indexOf(end,i+1):s.length;
 assert.ok(i>=0&&j>i,file+' changed shape');
 return s.slice(i,j)
}

// Run the shipping entry functions with only their surrounding services as
// test doubles. The separate loopback suite checks real page transitions.
function scenario({mobile=false,receipt=false}={}){
 const log=[],dom={mobileTip:{hidden:!mobile},splash:{dataset:{stage:'options'}},sheet:{removeAttribute(){}}};
 const v={log,innerWidth:mobile?393:1280,innerHeight:mobile?852:720,me:{id:32,hp:80},gate:'auth',paused:true,connected:true,inArena:false,
   fitting:null,race:null,vehicle:null,viewer:null,director:null,Subway:{active:()=>false},
   document:{hidden:false,querySelector:()=>null},guard:{awaitStart:true},pauseParent:'main',hudPause:false,canvas:{focus(){}},
   padActive:false,touchUI:mobile,mouseMode:!mobile,hasControl:false,sheetWasReleased:false,sheetUnlocked:false,
   usingHud:false,cancelInput(){},closeCityView(){},syncUI(){},updateSound(){},performance,prev:0,
   playMouse(){log.push('lock')},leaveLook(){},recoverLanding(){log.push('land')},presence(){},
   $:id=>dom[id],StreetStart:{ready:true},hosted:true,cover(stage){dom.splash.dataset.stage=stage},queueMicrotask,
   receipts:{tick(){log.push('receipt-check');if(receipt)v.gate='receipt'}},
   home(){v.gate='phone';log.push('home')},
   openSheet(name){v.gate=name;v.paused=true;log.push(name)}};
 const script=part('ui/launch.js',' function game(entered)',' const api=')+
   part('panels.js','function closeSheet(','function resumeGame(')+
   part('online/character.js',' function goStreet(');
 vm.runInNewContext(script,v);
 v.StreetStart.game=v.game;
 return v
}

test('explicit login opens once and never requests pointer lock first',async()=>{
 const v=scenario();
 v.goStreet();await Promise.resolve();
 assert.deepEqual(v.log,['land','receipt-check','home']);
 v.closeSheet();v.goStreet();await Promise.resolve();
 assert.equal(v.gate,'');
 v.gate='auth';v.goStreet();await Promise.resolve();
 assert.equal(v.log.filter(t=>t==='home').length,2);
});
test('a mobile visit lands directly in the phone without a second portrait prompt',async()=>{
 const v=scenario({mobile:true});
 v.goStreet();await Promise.resolve();
 assert.equal(v.gate,'phone');
 assert.deepEqual(v.log,['land','receipt-check','home']);
 v.closeSheet();v.closeSheet();
 assert.equal(v.gate,'');
 v.gate='auth';v.goStreet();await Promise.resolve();
 assert.deepEqual(v.log,['land','receipt-check','home','land','receipt-check','home']);
});
test('other panels, activities, rescue, rides and reconnect retain priority',async()=>{
 const cases=[
   {gate:'map'},{gate:'deskPC'},{gate:'phone'},{gate:'receipt'},{paused:true},{inArena:true},
   {me:{id:32,hp:0}},{me:{id:32,hp:70,activity:'race'}},{me:{id:32,hp:70,ride:{seat:0}}},
   {me:null},{me:{id:33,hp:70}},{connected:false},{race:{}},{vehicle:{}},
   {Subway:{active:()=>true}},{viewer:{}},{director:{}},{document:{hidden:true}},
   {document:{hidden:false,querySelector:s=>s==='dialog[open]'?{open:true}:null}}
 ];
 for(const state of cases){
   const v=scenario();v.goStreet();Object.assign(v,state);await Promise.resolve();
   assert.ok(!v.log.includes('home'),JSON.stringify(state));
   v.closeSheet();await Promise.resolve();
   assert.ok(!v.log.includes('home'),'no deferred reopen')
 }
});
test('mandatory settlement takes the first applicable screen on desktop and mobile',async()=>{
 for(const mobile of [false,true]){
   const v=scenario({receipt:true,mobile});
   v.goStreet();await Promise.resolve();
   assert.equal(v.gate,'receipt');v.closeSheet();assert.equal(v.gate,'');
   assert.ok(!v.log.includes('home'))
 }
});
test('a phone continuation is discarded if the session ends before entry commits',async()=>{
 const v=scenario({mobile:true});v.goStreet();
 v.connected=false;await Promise.resolve();v.closeSheet();
 v.connected=true;await Promise.resolve();v.closeSheet();
 assert.ok(!v.log.includes('home'))
});
test('the mobile device signal ignores narrow desktop windows and touch alone',()=>{
 const signal=part('boot.js',' const ua=navigator.userAgent',' tip.hidden=!small;')+'small';
 const detect=navigator=>vm.runInNewContext(signal,{navigator,innerWidth:345});
 for(const ua of ['Android 13','iPhone','iPad','iPod','IEMobile']){
   assert.equal(detect({userAgent:ua,maxTouchPoints:0}),true)
 }
 assert.equal(detect({userAgent:'Macintosh',platform:'MacIntel',maxTouchPoints:5}),true);
 assert.equal(detect({userAgent:'Mozilla',platform:'MacIntel',maxTouchPoints:2}),true);
 assert.equal(detect({userAgent:'Macintosh',platform:'MacIntel',maxTouchPoints:0}),false);
 assert.equal(detect({userAgent:'Windows NT',platform:'Win32',maxTouchPoints:10}),false);
 assert.equal(detect({userAgent:'Linux',maxTouchPoints:3,userAgentData:{mobile:false}}),false);
 assert.equal(detect({userAgent:'Chrome',userAgentData:{mobile:true}}),true);
 assert.equal(detect({userAgent:'Chrome',userAgentData:{mobile:false,platform:'Android'}}),true)
});
