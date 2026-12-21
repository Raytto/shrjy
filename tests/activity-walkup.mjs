// One placement outside the gate. All visits, delays and cancellation below
// are real game controls. Never force the character onto an active grid.
import assert from 'node:assert/strict';
export default async function({srv,auth,launch,wait,snap,until,at,click,key,faults,exit}){
 // Local fixture funds one full rental. The production starter wallet stays at ¥50.
 const activityFixture=srv.r.ctx.modules.activity,joinFixture=activityFixture.join;
 activityFixture.join=p=>{srv.r.ctx.earn(p,100,'本地租车测试');joinFixture(p)};

 const ctx=srv.r.ctx,base=ctx.send;
 const rooms=[],charges=[],starts=[],pay=ctx.pay;
 let user;
 const timer=setInterval(()=>{
   for(const p of ctx.players.values()){
     if(!p.started||user)continue;
     user=p;p.nextSpawn=Date.now()+180000;ctx.teleport(p,8155,.07,-11749,Math.PI)
   }
 },40);
 ctx.send=(p,m,...more)=>{
   if(m.t==='activity.rooms'){
     const r=m.rooms[0];
     if(r&&!r.playing)rooms.push([r.id,r.left,r.extended,r.members[0].local,p.z,Date.now()])
   }
   if(m.t==='activity.race')starts.push([m.track,m.members.length,m.elapsed,m.members.filter(v=>v.ai).length]);
   return base(p,m,...more)
 };
 ctx.pay=(p,fee,...more)=>{charges.push([fee,Date.now()]);return pay(p,fee,...more)};
 const up=k=>key(k).replace('keydown','keyup'),hud=at('#heatCountdown'),button=at('[data-heatextend]'),count=at('#heatCountdown b');
 const approach=[key('W'),until(hud+'&&!'+hud+'.hidden&&Number('+count+'.textContent)>0'),up('W'),wait(280)];
 const retreat=[key('S'),until(hud+'.hidden'),wait(150),up('S'),wait(650)];
 try{
   const result=await launch('walkup',[...auth(1),wait(1000),snap('approach'),
     ...approach,snap('spotted'),key('T'),up('T'),
     until(button+'.disabled&&Number('+count+'.textContent)>=60'),until(button+'.hidden&&'+at('#heatCountdown output')+'.innerText.includes("已延长")&&'+at('[data-heatleave]')+'.offsetWidth>0'),snap('added-time'),...retreat,snap('withdrawn'),
     ...approach,until('!'+button+'.disabled&&Number('+count+'.textContent)<=10'),snap('rearmed'),
     until(at('.cp-start [data-ref=count]')+'?.textContent==="3"'),snap('lined-up'),
     until(at('.cp-start [data-ref=count]')+'.textContent==="GO!"'),wait(350),key('U'),until(at('#clubStandings')),
     click('[data-netrace="leave"]'),until(at('#sheet')+'.hidden'),wait(1620),hud+'.hidden?"left once":"rejoined"',faults,...exit],1280,750);
   assert(result.includes('left once'));assert.equal(rooms.length,3);
   const [first,extended,fresh]=rooms;
   assert.equal(first[0],extended[0]);assert.notEqual(first[0],fresh[0]);
   assert(first[1]>=9850&&!first[2]&&first[3]);assert(extended[2]&&extended[1]>60000&&extended[1]<=70000);
   assert(fresh[1]>=9850&&fresh[1]<=10000&&!fresh[2]&&fresh[3]);
   assert.equal(starts.length,1);
   const [[track,seats,elapsed,bots]]=starts;
   assert.deepEqual([track,seats,bots],['kart',7,6]);
   // The race clock starts before the AI rows are assembled and sent.
   assert(elapsed>=-3000&&elapsed< -2780);
   assert.deepEqual(charges.map(x=>x[0]),[120]);assert(Math.abs(charges[0][1]-fresh[5]-10000)<550)
 }finally{
   console.log('Walk-up',JSON.stringify({rooms,charges,starts,z:user?.z}));
   clearInterval(timer);ctx.send=base;ctx.pay=pay
 }
}
