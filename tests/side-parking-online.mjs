// Launch with tests/online-game.mjs custom [van|sedan|ev], one WebView2.
// Only the arrival pose and incoming challenge are fixed. Parked cars,
// lease, ride, physics and dismount all come from the production build.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {writeFileSync} from 'node:fs';

// The live build is opaque. Wait for a visible ride prompt, then send the
// displayed key down and up together. A swim prompt lives on the belt,
// a dismount can appear there, on the dash, or in the extra-action strip.
export function rideSteps(until,verb){
 function shownRide(verb,send){
   const get=s=>document.querySelector(s),shown=b=>b?.offsetWidth&&b.offsetHeight;
   const marker=get('#streetAction[data-action="ride"]'),extra=get('#nearbyActions [data-action="ride"]');
   let key='';
   if(shown(marker)&&get('#streetVerb').innerText.startsWith(verb))key=get('#streetButton').innerText.trim();
   if(shown(extra)&&extra.querySelector('span')?.innerText.startsWith(verb))key=extra.querySelector('kbd')?.innerText.trim();
   for(const selector of ['#promptBar','#mn-dash']){
     const bar=get(selector);
     if(!key&&shown(bar))key=bar.innerText.match(new RegExp('(?:^|\\s|·)([EFRTG])\\s+'+verb))?.[1];
   }
   if(!/^[EFRTG]$/.test(key)){
     if(send)throw Error('Ride prompt changed: '+verb);
     return false;
   }
   if(!send)return true;
   for(const type of ['keydown','keyup'])document.body.dispatchEvent(new KeyboardEvent(type,{code:'Key'+key,key:key.toLowerCase(),bubbles:true,cancelable:true}));
   return [verb,key];
 }
 const code='('+shownRide.toString().replace(/\r?\n/g,' ')+')('+JSON.stringify(verb)+',';
 return [until(code+'false)'),code+'true)']
}

export default async function({srv,origin,work,auth,launch,wait,until,snap,faults,exit}){
 assert.equal(new URL(origin).hostname,'127.0.0.1');
 const poses={
   van:['cp.-w.-64.0',35,-2001.00,-14028.06,-1.06,'蓉光'],
   sedan:['cp.-x.-63.0',0,-2087.80,-13982.84,2.07,'旅行轿车'],
   ev:['cp.-h.-45.0',28,-1054.22,-9528.82,1.56,'海湾 SU']
 };
 const kind=process.argv[3]||'sedan';
 assert.ok(poses[kind]);
 const [id,style,x,z,a,name]=poses[kind];
 const ctx=srv.r.ctx,motor=ctx.modules.motor,zone=ctx.modules.zone;
 const joinMotor=motor.join,handle=motor.handle,tick=motor.tick;
 const samples=[],commands=[];
 let owner,initial,record;
 const state=p=>({cash:p.cash,ledger:p.ledger.length,ride:p.ride?.id||null,
       garage:JSON.stringify(p.data?.motor?.garage??null)});
 motor.join=p=>{
   joinMotor(p);
   owner=p;p.nextSpawn=ctx.clock()+125000;
   const X=x-Math.sin(a)*5.25-Math.cos(a)*2.21,Z=z+Math.cos(a)*5.25-Math.sin(a)*2.21;
   assert.ok(ctx.teleport(p,X,.035,Z,Math.atan2(x-X,Z-z)));
   initial=state(p)
 };
 motor.handle=(p,m)=>{
   const key=m.street||m.id;
   const before=key&&zone?.get(key);
   // A quiet city street checkpoints every five seconds. The client sends
   // a fresh position immediately before claiming, and sit() then replaces
   // it with the car pose in this same handler, often between two ticks.
   // Likewise the stop report can arrive just after the brake screenshot.
   // Capture the forced driver update before exit moves them to the kerb.
   const pose=()=>({time:Date.now(),x:p.x,z:p.z,ride:p.ride?.id??null,seat:p.ride?.seat,moveN:p.moveN});
   const beforeClaim=m.t==='motor.claim'?pose():undefined,beforeExit=m.t==='motor.exit'?pose():undefined;
   const out=handle(p,m);
   if(/^motor\./.test(m.t))commands.push({time:Date.now(),t:m.t,key,style:m.style,hp:m.hp,
      ride:p.ride?.id??null,street:before?.[0],park:before?.slice(1,9),beforeClaim,beforeExit});
   return out
 };
 motor.tick=(dt,t)=>{
   tick(dt,t);
   if(owner?.started){
     const c=zone?.get(id);
     samples.push([Date.now(),owner.x,owner.z,owner.ride?.id??null,owner.cash,owner.hp,c?.[5]??null])
   }
 };
 const event=(code,on)=>'document.body.dispatchEvent(new KeyboardEvent("'+(on?'keydown':'keyup')+
    '",{code:"'+code+'",bubbles:true,cancelable:true}))';
 const board=rideSteps(until,'驾驶'),leave=rideSteps(until,'下车');
 const hold=(k,t)=>[event(k,true),wait(t),event(k,false)];
 const mark=stage=>['window.pkSteps.push({stage:"'+stage+'",time:Date.now(),name:document.getElementById("hullName").innerText,visible:!!document.getElementById("hullName").offsetWidth,dash:document.getElementById("mn-dash")?.innerText||"",action:document.getElementById("streetVerb").innerText})',snap(kind+'-'+stage)];
 // A cold district may still be streaming cars when the phone closes.
 // Use the same prompt a pedestrian sees, then require the real HUD
 // transition before sending any driver controls or another interaction.
 const present=until('document.getElementById("streetAction").offsetWidth>0&&document.getElementById("streetVerb").innerText==="驾驶"');
 const driving=until('document.getElementById("hullName").offsetWidth>0');
 const walking=until('document.getElementById("hullName").offsetWidth===0');
 const run=[...auth(4).filter(s=>!s.startsWith(':grab ')),'window.pkSteps=[]',present,wait(770),...mark('sidewalk'),
   ...hold('KeyW',308),wait(322),...mark('door'),...board,driving,wait(990),...mark('board'),
   event('KeyW',true),...hold('KeyA',620),wait(435),...hold('KeyD',275),event('KeyW',false),
   ...hold('Space',1530),...mark('brake'),
   // The driver gets out on the left, looking down the traffic lane.
   // Turn back to the parked car before boarding so a passing car in front
   // of the pedestrian cannot take priority in the ordinary aim test.
   ...leave,walking,wait(260),...hold('ArrowRight',1200),present,wait(175),
   ...mark('exit'),...board,driving,wait(860),...mark('again'),
   ...leave,walking,wait(830),...mark('outside'),'({parking:true,steps:window.pkSteps})',faults,...exit];
 try{
   const log=await launch('street',run,1600,900);
   record=log.split(/\r?\n/).filter(l=>l.includes('"parking":true')).map(l=>JSON.parse(l))[0];
   assert.equal(record?.steps?.length,7);
   const pos=k=>samples.filter(r=>r[0]<=record.steps.find(s=>s.stage===k).time).at(-1);
   const delta=(i,j)=>Math.hypot(pos(i)[1]-pos(j)[1],pos(i)[2]-pos(j)[2]);
   const actions=commands.filter(c=>c.t!=='motor.wear');
   const foot=actions[0]?.beforeClaim,sidewalk=pos('sidewalk');
   assert.ok(foot&&foot.time>=record.steps[1].time&&foot.time<=record.steps[2].time,'first claim after door and before driving');
   assert.equal(foot.ride,null,'still on foot before claiming');
   const walk=Math.hypot(foot.x-sidewalk[1],foot.z-sidewalk[2]);
   const stop=actions[1]?.beforeExit;
   assert.ok(stop&&stop.time>=record.steps[3].time&&stop.time<=record.steps[4].time,'first exit after braking');
   assert.equal(stop.ride,id,'still in the claimed car before exit');
   assert.equal(stop.seat,0,'still driving before exit');
   const fromStop=k=>Math.hypot(stop.x-pos(k)[1],stop.z-pos(k)[2]);
   console.log('parking check',kind,'street',pos('sidewalk')?.[6],'actions',actions.map(c=>[c.t,c.key,c.ride]),
     'walk',walk.toFixed(2),'walk at tick',delta('sidewalk','door').toFixed(2),
     'drive',fromStop('board').toFixed(2),'drive at tick',delta('board','brake').toFixed(2));
   assert.equal(pos('sidewalk')[6],style);
   assert.ok(walk>.28,'walk to the car before boarding');
   assert.ok(Math.hypot(foot.x-actions[0].park[0],foot.z-actions[0].park[2])>1,'walk must end outside the car');
   for(const s of record.steps){
      const here=['board','brake','again'].includes(s.stage);
      assert.equal(s.visible,here,s.stage+' vehicle HUD');
      assert.equal(pos(s.stage)[3],here?id:null,s.stage+' same street car');
      if(here)assert.ok(s.name.includes(name),s.stage+' vehicle name '+s.name)
   }
   assert.ok(fromStop('board')>1.2,'travel under power');
   assert.ok(fromStop('exit')<4,'nearby dismount');
   // A stopped public car is handed back to zone.park on exit. Prove
   // that re-entry claimed that same row at its new pose, not its old bay.
   assert.deepEqual(actions.map(c=>c.t),['motor.claim','motor.exit','motor.claim','motor.exit']);
   assert.ok(Math.hypot(actions[0].park[0]-actions[2].park[0],actions[0].park[2]-actions[2].park[2])>1.2);
   assert.ok(Math.hypot(actions[2].park[0]-stop.x,actions[2].park[2]-stop.z)<.25,'same parking position on re-entry');
   assert.ok(actions[2].park[7]<=actions[0].park[7]);
   assert.deepEqual(actions[2].park.slice(4,7),actions[0].park.slice(4,7));
   assert.equal(actions[2].street,id);
   assert.equal(actions.filter(c=>c.t==='motor.exit').length,2);
   assert.ok(actions.every(c=>c.key===id));
   assert.equal(actions[0].street,id);
   assert.equal(actions[0].style,style);
   assert.ok(samples.every(s=>s[4]===initial.cash&&!(s[3]&&s[6]!=null)));
   assert.deepEqual(state(owner),initial);
   console.log('PASS isolated kerb claim, drive, exit and same-id reboard without duplicate or purchase')
 }finally{
   writeFileSync(join(work,'parking.json'),JSON.stringify({kind,id,style,initial,final:owner&&state(owner),record,samples,commands},null,2))
 }
}
