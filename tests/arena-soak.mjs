// Keep two physically separate WebViews through all 28 bot landings.
// We terminate one room socket twice to exercise owner loss at two points.
// Controlled actors survive until observations finish. The bots are unaltered.
import assert from 'node:assert/strict';
export default async function({srv,sms,auth,launch,wait,snap,until,at,click,key,sheet,faults}){
 const events={},tracks=new Map(),groups=new Set(),seen=new Set();
 const on=name=>'document.body.classList.contains("'+name+'")';
 const script=i=>{
   const a=auth(i),begin=a.slice(0,a.indexOf(until(at('#onGo')))).map(k=>k.replaceAll('#joinOnline','#joinArena'));
   return [...begin,until(at('#arStart')),click('[data-look="chair"]'),click('#arStart'),until(on('arWaiting')),
     until(at('#arRoof')+'.textContent.includes("2 / 30")'),wait(1500),snap('roof'+i),
     until(on('parkAir')),wait(i===1?2100:7000),click('#pfJump'),wait(9800),faults,snap('midair'+i),
     wait(12100),until('!'+on('parkAir')),wait(1100),faults,snap('zone'+i),wait(26000),snap('hunt'+i),
     wait(21000),faults,snap('bots'+i),key('H'),wait(550),sheet,
     until(at('[data-go="disconnect"], #arReturn')),click('[data-go="disconnect"], #arReturn'),until(at('#joinArena'))]
 };
 const track=setInterval(()=>{
   const r=[...srv.arena.rooms][0];if(!r)return;
   const g=r.ctx.modules.arena;
   const pp=[...r.players.values()].filter(p=>!p.bot);
   if(g.stats.phase!=='playing')return;
   // Jump times deliberately differ. After the first leaves, keep the
   // remaining observer alive until its own final snapshot.
   for(const p of pp)if(!p.result){p.hp=100;if(p.huntSeq>0)seen.add(p.slot)}
   if(pp.length!==2)return;
   const t=Date.now()-g.stats.start;
   const human=pp.find(p=>p.name.endsWith('1'));
   if(t>6200&&!events.air&&human?.arenaPlane){events.air=true;events.first=human.ws;human.ws.terminate()}
   if(events.air&&!events.recovered&&human?.ws&&human.ws!==events.first){events.recovered=human.arenaPlane?'airborne':'landed';delete events.first}
   if(t>45100&&!events.land&&human?.ws&&!human.arenaPlane){events.land=true;events.last=human.ws;human.ws.terminate()}
   if(events.land&&!events.synced&&human?.ws&&human.ws!==events.last){events.synced=true;delete events.last}
   for(const n of g.bots.bots.values()){
     if(n.arenaPlane)continue;
     if(!tracks.has(n.slot))tracks.set(n.slot,{x:n.x,z:n.z,d:0,t,loot:0,walk:0,owners:new Set()});
     const b=tracks.get(n.slot);
     if(n.botOwner){b.owners.add(n.botOwner.slot);groups.add(n.botOwner.slot)}
     b.d+=Math.hypot(n.x-b.x,n.z-b.z);b.x=n.x;b.z=n.z;
     b.walk=Math.max(b.walk,n.botSeq||0);
     b.loot=Math.max(b.loot,n.kit.slots.filter(Boolean).length-1);
     b.fire=n.firedSeq||0
   }
   events.monsters=Math.max(events.monsters||0,g.creatures.size);
   if(!events.next||events.next<t){
     events.next=t+5000;
     console.log('Flight progress',Math.round(t/1000),g.stats.alive,tracks.size,[...tracks.values()].filter(b=>b.walk).length,g.creatures.size)
   }
 },140);
 try{
   await Promise.all([launch('one',script(1),1024,608),launch('two',script(2),1000,590)]);
   assert.equal(sms.sent,2)
 }finally{
   clearInterval(track);
   const all=[...tracks.values()];
   const stats={landed:all.length,moved:all.filter(b=>b.d>1).length,walk:all.filter(b=>b.walk>0).length,
    far:all.filter(b=>b.d>8).length,pickup:all.filter(b=>b.loot>0).length,fired:all.filter(b=>b.fire>0).length,
    distributed:groups.size,change:all.filter(b=>b.owners.size>1).length,monsters:events.monsters,hunters:seen.size,
    rejoined:events.recovered,restored:!!events.synced};
   console.log('BOTS',JSON.stringify(stats))
 }
 assert.equal(events.recovered,'airborne');assert.ok(events.synced);
 assert.equal(tracks.size,28);assert.ok(seen.size>0);assert.equal(groups.size,2);
 assert.ok([...tracks.values()].filter(b=>b.d>1).length>=20);
 assert.ok([...tracks.values()].some(b=>b.loot>0));
}
