// Two isolated WebViews, real game code, disposable local profiles, mock
// verification codes and loopback WebSocket rooms.
// The fixture in online-game shortens the pre-flight countdown to 11 s.
import assert from 'node:assert/strict';
export default async function({srv,origin,sms,auth,launch,wait,snap,until,at,click,key,sheet,faults}){
 assert.equal(new URL(origin).hostname,'127.0.0.1');
 const logs=[],stats={};
 const script=i=>{
   const a=auth(i),begin=a.slice(0,a.indexOf(until(at('#onGo')))).map(k=>k.replaceAll('#joinOnline','#joinArena'));
   const on=name=>'document.body.classList.contains("'+name+'")';
   return [...begin,until(at('#arStart')),sheet,click('[data-look="'+(i===1?'laptop':'chair')+'"]'),click('[data-look="bucket"]'),wait(280),snap('locker'+i),
     click('#arRecord'),until(at('#arHistory')),sheet,'document.querySelectorAll(".arTiers .arCup").length',snap('history'+i),click('#arBack'),
     until(at('#arStart')),click('#arStart'),until(on('arWaiting')),wait(1300),faults,snap('roof'+i),
     until(at('#arRoof')+'.textContent.includes("2 / 30")'),at('#arRoof')+'.innerText',until(on('parkAir')),
     wait(430),snap('plane'+i),key('M'),wait(600),snap('route'+i),key('M'),wait(300),click('#pfJump'),wait(1850),snap('jump'+i),
     ...(i===1?[click('#pfJump')]:[]),wait(4000),snap('chute'+i),wait(i===1?18400:9500),until('!'+on('parkAir')),
     faults,wait(800),snap('land'+i),click('#akBagKey'),until(at('#akWindow')),snap('bag'+i),click('#akCloseKey'),wait(970),key('G'),wait(500),snap('drop'+i),
     key('E'),wait(850),snap('pick'+i),faults, key('H'),wait(480),sheet,click('[data-go="disconnect"]'),until(at('#joinArena')),sheet,snap('back'+i)]
 };
 const track=setInterval(()=>{
   const r=[...srv.arena.rooms][0];if(!r)return;
   const a=r.ctx.modules.arena,s=a.stats;
   const pp=[...r.players.values()].filter(p=>!p.bot);
   stats[s.phase]=true;
   if(s.total===30)stats.botCount=a.bots.bots.size;
   if(s.phase==='playing')stats.ground=(stats.ground||0)+pp.filter(p=>!p.arenaPlane).length;
   const info=JSON.stringify([s.phase,s.alive,a.bots.bots.size,...pp.map(p=>[p.slot,p.hp,!!p.arenaPlane,Math.round(p.y),p.kit.slots.filter(Boolean).map(v=>v.id)])]);
   if(info!==logs.at(-1)){logs.push(info);console.log('PLAY',info)}
 },480);
 try{
   await Promise.all([launch('p1',script(1)),launch('p2',script(2),1140,640)]);
   assert.equal(sms.sent,2);assert.ok(stats.countdown&&stats.playing&&stats.ground>1);
   assert.equal(stats.botCount,28);
   for(const room of srv.arena.rooms)assert.equal([...room.players.values()].filter(p=>!p.bot&&p.ws).length,0);
   console.log('arena UI',stats)
 }finally{clearInterval(track)}
}
