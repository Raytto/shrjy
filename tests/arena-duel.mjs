// Isolated scripted final two, using real UI, WebSockets, all items and journal.
// Set SHRJY_REAL_WAIT=1 to keep the full public countdown on the same host.
import assert from 'node:assert/strict';
import {makeItem} from '../hosting/online/arena-kit.mjs';
import {lagChannel,watchShots,reportShots} from './lag-channel.mjs';
const weak=process.argv.includes('--weak'),airCut=process.argv.includes('--aircut');
export default async function({srv,sms,auth,streetPhone,launch,wait,snap,until,at,click,key,sheet,faults}){
 const logs=[],res={},t0=Date.now();
 const fire='(()=>{for(const type of ["mousedown","mouseup"]) document.getElementById("world").dispatchEvent(new MouseEvent(type,{bubbles:true,button:0,clientX:innerWidth/2,clientY:innerHeight/2,cancelable:true}));return true})()';
 const script=i=>{
   const a=auth(i),begin=a.slice(0,a.indexOf(until(at('#onGo')))).map(k=>k.replaceAll('#joinOnline','#joinArena'));
   const forget=i===2&&process.argv.includes('--forget');
   if(forget)begin.splice(begin.indexOf(click('#onVerify')),0,click('#onRemember'));
   const on=name=>'document.body.classList.contains("'+name+'")';
   const start=[...begin,until(at('#arStart')),click('[data-look="trunk"]'),click('[data-look="sport"]'),click('#arStart'),until(on('arWaiting')),
     until(at('#arRoof')+'.textContent.includes("2 / 30")'),wait(700),at('#cityTime')+'.innerText',snap('roof'+i),at('#arRoof')+'.innerText',
     ...(process.env.SHRJY_REAL_WAIT?[wait(110000)]:[]),until(on('parkAir')),wait(2000),snap('takeoff'+i),click('#pfJump'),wait(14300),
     until('!'+on('parkAir')),faults];
   const clean='["parkFlight","alCue","akBelt","onToasts","battle"].every(id=>!document.getElementById(id)?.getClientRects().length)';
   const duel=i===1?[until(at('#alCue')+'.textContent.includes("激光枪")'),snap('clash'),key('E'),
     until(at('#akAmmo')+'.textContent.includes("激光枪")'),wait(280),key('R'),wait(370),at('#akAmmo')+'.innerText',snap('empty'),
     wait(580),key('E'),wait(420),key('R'),until('!'+at('#akLoading')+'.hidden'),wait(540),snap('reload'),wait(1170),at('#akAmmo')+'.innerText',snap('ready'),
     ...(weak?[watchShots]:[]),...Array.from({length:12},()=>[fire,wait(270)]).flat(),...(weak?[reportShots]:[])]:[wait(3900),snap('opponent'),wait(2900)];
   return [...start,...duel,wait(230),sheet,snap('check'+i),until(at('#arScores')),until(clean),sheet,snap('score'+i),click('#arRecord'),until(at('#arHistory')),until(clean),sheet,wait(810),'document.querySelector("#onLink").hidden?"podium settled":"podium stalled"',snap('standings'+i),click('#arBack'),
     until(at('#arAgain')),wait(i===1?470:920),
     ...(forget?[until(at('#sheet')+'.innerText.includes("重新短信登录")'),click('#arAgain'),until(at('#onTel')),sheet,snap('sms-return'),faults]:[
     ...(i===1?[click('#arAgain'),until(at('#arStart')),sheet,snap('repeat'),click('#arBack')]:[click('#arReturn')]),
     until(at('#joinOnline')),faults,wait(450),click('#joinOnline'),until(at('#onGo')),sheet,click('#onGo'),...streetPhone({keepPhone:true}),at('#onWallet')+'.textContent',click('.ios-homebar'),wait(1300),at('#cityTime')+'.innerText',snap('online'+i),faults,key('H'),wait(180),click('[data-go="disconnect"]'),until(at('#joinArena'))])]
 };
 let stage=0,duelAt=0,a,b,wire;
 const track=setInterval(()=>{
   const r=[...srv.arena.rooms][0];if(!r)return;
   const g=r.ctx.modules.arena;
   const pp=[...r.players.values()].filter(p=>!p.bot);
   if(airCut&&!res.air&&pp.length===2&&g.stats.phase==='playing'){
     const air=res.air={cut:0,dropped:0},base=g.air.handle;
     const two=pp.find(p=>p.name.endsWith('2')),w=two.ws,original=w.send.bind(w);
     w.send=(v,...args)=>{
       if(!air.dropped&&typeof v==='string'&&v.includes('"arena.flight.jump"')&&JSON.parse(v).slot===two.slot){
         air.dropped=Date.now()-t0;return
       }
       return original(v,...args)
     };
     g.air.handle=(p,m,t)=>{
       if(m.op==='jump'&&!p.bot){
         if(p.name.endsWith('1')){
           if(!air.cut){air.cut=Date.now()-t0;p.ws.terminate();return}
           if(!air.retry1&&m.retry===1)air.retry1=Date.now()-t0-air.cut
         }else if(!air.retry2&&m.retry===1)air.retry2=Date.now()-t0-air.dropped
       }
       return base(p,m,t)
     }
   }
   if(!stage&&pp.length===2&&g.stats.phase==='playing'&&pp.every(v=>!v.arenaPlane)){
     const bots=[...g.bots.bots.values()];
     res.bots=bots.length;
     // Exclude outside damage in this last-two fixture. Bots and mixed PvE
     // are measured separately after their assigned landing deadlines.
     g.creatures.clear();for(const p of pp)p.nextSpawn=Infinity;
     for(const n of bots){n.hp=0;n.eliminated=true}
     a=pp.find(p=>p.name.endsWith('1'));b=pp.find(p=>p!==a);
     r.ctx.teleport(a,-166.86,.07,191,0);r.ctx.teleport(b,-166.86,.07,186.7,Math.PI);
     stage=1;duelAt=Date.now()
   }
   if(stage===1&&Date.now()-duelAt>700){
     g.loot.drop({x:a.x,y:a.y,z:a.z-.8},{...makeItem('rail'),loaded:0});
     stage=2
   }
   if(stage===2&&a.kit.slots.some(i=>i?.id==='rail')){
     res.looted=true;stage=3;duelAt=Date.now()
   }
   if(stage===3&&Date.now()-duelAt>640){
     g.loot.drop({x:a.x,y:a.y,z:a.z-.77},makeItem('cell',3,20));stage=4
   }
   if(stage){
     const gun=a.kit.slots.find(v=>v?.id==='rail');
     if(a.kit.reload)res.reload=true;
     if(gun?.loaded===20){
       res.charged=true;
       if(weak&&!wire)wire=lagChannel(a.ws)
     }
     if(weak&&a.result)res.spent=20-gun.loaded;
     if(b.hp<100&&b.hp>0)res.damage=true;
     if(a.result&&b.result){res.places=[a.result.row.place,b.result.row.place];res.knockouts=a.result.row.kills;res.real=a.result.row.humanKills;res.win=a.result.row.won;res.second=b.result.row.won;res.wins=a.result.history.wins;res.points=a.result.row.points}
   }
   const info=JSON.stringify([g.stats.phase,...pp.map(p=>[p.hp,p.arenaPlane,p.firedSeq,Math.round(p.y),p.kit.slots.filter(Boolean).map(v=>[v.id,v.loaded]),!!p.kit.reload])]);
   if(info!==logs.at(-1)){logs.push(info);console.log('DUEL',Date.now()-t0,info)}
 },80);
 try{
   const outputs=await Promise.all([launch('a',script(1)),launch('b',script(2),...(process.argv.includes('--forget')?[844,390]:[1100,650]))]);
   if(weak){
     const parts=outputs[0].match(/(-?\d+),(-?\d+),(-?\d+),(\d+)@IMPACT/);
     assert.ok(parts);
     const [cast,paint,confirmed,notice]=parts.slice(1).map(Number);
     wire.close();res.weak={...wire.stats,cast,paint,confirmed,notice};
     console.log('WEAK',JSON.stringify(res.weak));
     assert.ok(cast>=0&&cast<150&&paint>0&&paint<280);
     assert.ok(confirmed>=790&&confirmed<1950&&notice===1);
     assert.equal(res.spent,wire.stats.hits);assert.equal(wire.stats.duplicates,1);
     wire=null
   }
   console.log('VERIFIED',JSON.stringify(res));
   if(airCut){
     const {cut,dropped,retry1,retry2}=res.air;
     assert.ok(cut&&dropped&&retry1>0&&retry1<5100&&retry2>=720&&retry2<3800)
   }
   assert.equal(res.bots,28);assert.equal(res.knockouts,1);assert.equal(res.real,1);assert.equal(res.win,true);assert.equal(res.second,false);
   assert.ok(res.looted&&res.reload&&res.charged&&res.damage);
   assert.deepEqual(res.places,[1,2]);assert.equal(res.wins,1);assert.equal(res.points,98);assert.equal(sms.sent,2);
   for(const s of outputs){assert.ok(s.includes('08:0'));if(s===outputs[0]||!process.argv.includes('--forget'))assert.ok(s.includes('¥50'));assert.ok(s.includes('podium settled'))}
   assert.ok(outputs[0].includes('已吃鸡')&&outputs[0].includes('真人 1 · AI 0')&&outputs[1].includes('未吃鸡'))
 }finally{wire?.close();clearInterval(track);console.log('SUMMARY',JSON.stringify(res))}
}
