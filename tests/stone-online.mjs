// Run with SHRJY_FIXTURE=tests/stone-online.mjs node tests/online-game.mjs fixture.
// The local room supplies one arrival. No client state or timers are overridden.
import assert from 'node:assert/strict';
export default async function({srv,auth,launch,wait,snap,until,at,click,faults,exit}){
 const ctx=srv.r.ctx;
 let user;
 const timer=setInterval(()=>{
   for(const p of ctx.players.values()){
     if(!p.started||user)continue;
     user=p;p.nextSpawn=Date.now()+180000;ctx.teleport(p,-242,.08,340,Math.PI)
   }
 },40);
 const pair=at('#shoreChoices:not([hidden]) button#shoreSkip');
 function throwStone(){
   const space=type=>window.dispatchEvent(new KeyboardEvent(type,{code:'Space',bubbles:true,cancelable:true}));
   const watch=()=>{
     const tilt=parseFloat(document.querySelector('#stoneAngle')?.textContent);
     if(tilt>=15){space('keyup');return}
     requestAnimationFrame(watch)
   };
   space('keydown');watch();return true
 }
 try{
   const result=await launch('stones',[...auth(1),wait(510),snap('online-bank'),until(pair),click('#shoreSkip'),
    until(at('#stoneHold:not([hidden])')),snap('online-ready'),
    '('+throwStone.toString().replaceAll('\n',' ')+')()',until(at('#stoneSummary:not([hidden])')),wait(2450),
    snap('online-cheer'),'({skips:'+at('#stoneCount')+'.textContent,d:'+at('#stoneDistance')+'.textContent,line:'+at('#streetVoice')+'.textContent,visible:!!'+at('#streetVoice:not([hidden])')+'})',
    click('#stoneBack'),until(pair),click('#shoreFish'),until(at('#fishHold')),wait(330),snap('online-fishing'),
    click('#fishBack'),until(pair),wait(140),faults,...exit],1160,700);
   const row=result.split(/\r?\n/).find(l=>l.includes('"skips"'));
   assert.ok(row,result.slice(-350));
   const data=JSON.parse(row);
   assert.ok(+data.skips>=3&&+data.d>6&&data.visible&&data.line,JSON.stringify(data));
   console.log('STONE_ONLINE_PASS',data)
 }finally{clearInterval(timer)}
}
