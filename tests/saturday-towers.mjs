// SHRJY_FIXTURE=tests/saturday-towers.mjs node tests/online-game.mjs saturday
// Bring two real clients to the station, tailgate and pads with local room
// warps. All actions, bike/van seating and the lock timers use game code.
import assert from 'node:assert/strict';
export default async function({srv,auth,launch,wait,snap,until,at,click,faults,exit}){
 const {ctx}=srv.r,people=[],counts=[],loans=[],wires=[{},{}];
 let stage=0,scene;
 const observe=(p,i)=>{
  const ws=p.ws,forward=ws.send.bind(ws);
  ws.send=(v,...args)=>{
   if(typeof v==='string'&&v.startsWith('{"t":"saturday.')){
    const msg=JSON.parse(v),s=msg.scene,u=wires[i];
    if(!s)u.cleared=true;
    else {
     scene=s;
     if(s.bikes.length>=3)u.bikes=true;
     if(s.truck.reason==='合影')u.pose=true;
     if(s.paper.mode==='carried')u.carry=s.paper.holder;
     if(s.paper.mode==='installed')u.installed=true;
     if(s.result)u.result=s.result
    }
   }
   return forward(v,...args)
  }
 };
 const timer=setInterval(()=>{
  if(!stage){
   const pp=[...ctx.players.values()].filter(p=>p.started).sort((a,b)=>a.name.localeCompare(b.name));
   if(pp.length!==2)return;
   for(const [i,p] of pp.entries()){
    people.push({id:p.id,before:p.cash,p});
    p.nextSpawn=Date.now()+180000;observe(p,i);
    ctx.teleport(p,-539.3-i*4.4,.02,-744.6,0,true)
   }
   stage=1
  }
  const [a,b]=people.map(q=>q.p),styles=[a.ride?.style,b.ride?.style].join(',');
  if(loans.at(-1)!==styles)loans.push(styles);
  if(!scene)return;
  const convoy=[a,b].map(p=>scene.bikes.filter(v=>v.id===p.id).length).join(',');
  if(counts.at(-1)!==convoy)counts.push(convoy);
  if(stage===1&&scene.truck.reason==='合影'&&wires.every(q=>q.pose)){
   ctx.modules.motor.weekendDrop(a);ctx.modules.motor.weekendDrop(b);
   ctx.teleport(a,-536.3,.02,-751,0,true);
   stage=2
  }
  if(stage===2&&wires.every(q=>q.carry===a.id)){
   ctx.teleport(a,-1050,.02,-4556,0,true);ctx.teleport(b,-1037,.02,-4556,0,true);
   stage=3
  }
 },55);
 const hud=at('#satHud'),shown=word=>until('!'+hud+'.hidden&&'+hud+'.innerText.includes('+JSON.stringify(word)+')');
 const press=word=>'Array.from('+hud+'.querySelectorAll("button")).find(b=>!b.hidden&&b.innerText.includes('+JSON.stringify(word)+')).click()';
 const both=until('/✓.*✓/.test('+hud+'.innerText)'),installed=until(hud+'.dataset.paper==="installed"');
 const phone=[...auth(1,true,{keepPhone:true}),click('[data-app="events"]'),until(at('[data-saturday]')),
   click('[data-saturday]'),until('document.querySelectorAll("[data-weekend]").length===12'),snap('events'),
   click('#onHang'),until(at('#sheet')+'.hidden')];
 const finish=i=>[shown('借开奖车'),press('借开奖车'),both,wait(470),hud+'.innerText',snap('tower'+i),wait(580),
   press('退出'),until(at('[data-sat=leave]')+'.hidden'),wait(500),faults,...exit];
 const leader=[...phone,shown('借单车领骑'),press('借单车领骑'),shown('按铃领骑'),wait(1400),
   press('按铃领骑'),shown('跟骑 2'),wait(660),press('按铃领骑'),shown('按铃拦车合影'),wait(700),snap('line'),
   press('按铃拦车合影'),shown('揭下星期六'),snap('strike'),press('揭下星期六'),shown('日历放进灯箱'),
   wait(450),press('日历放进灯箱'),installed,...finish(1)];
 const friend=[...auth(2),shown('借单车领骑'),press('借单车领骑'),shown('按铃领骑'),shown('叮铃'),
   wait(390),press('按铃领骑'),shown('跟骑 1'),snap('fork'),installed,...finish(2)];
 try{
  await Promise.all([launch('leader',leader,1152,648),launch('friend',friend,844,390)]);
  assert.equal(stage,3);
  assert(counts.includes('2,1')&&counts.includes('5,1'));
  assert(loans.includes('15,15')&&loans.includes('35,35'));
  for(const q of wires)assert(q.bikes&&q.pose&&q.carry===people[0].id&&q.installed&&q.result&&q.cleared);
  assert.equal(wires[0].result,wires[1].result);
  for(const {p,before} of people){assert(!p.ride);assert.equal(p.cash,before)}
 }finally{
  clearInterval(timer);
  console.log('Saturday towers',JSON.stringify({stage,counts,loans,wires,last:scene?.line,positions:people.map(({p})=>[p.x,p.y,p.z,p.ride?.style])}))
 }
}
