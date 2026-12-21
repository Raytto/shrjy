// Two real hosted game clients. Only SMS delivery, the initial facing,
// starter funds and background spawns are controlled in this test.
import {strict as assert} from 'node:assert';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {nearestHospital} from '../hosting/online/vitals.mjs';
export default async function({srv,work,auth,launch,wait,snap,until,at,click,key,sheet,exit}){
 const events=[];
 const fallback=process.argv.includes('--no-rtc');
 if(fallback){
   const z=srv.r.ctx.modules.zone,accept=z.join;
   z.join=p=>{p.mesh=false;accept(p)}
 }
 const {players,ctx}=srv.r;
 let attacker,patient,near,started=0,fallenAt=0,disconnect=false,reconnected=false;
 const watcher=setInterval(()=>{
  const group=[...players.values()];
  if(!started){
    const a=group.find(p=>p.name==='街坊1'),b=group.find(p=>p.name==='街坊2');
    if(!a?.started||!b?.started)return;
    started=Date.now();attacker=a;patient=b;
    assert.ok(a.nodeHits&&b.nodeHits);
    ctx.teleport(b,a.x+Math.sin(a.a)*8,a.y,a.z-Math.cos(a.a)*8,-1.58);
    near=nearestHospital(b);
    a.nextSpawn=b.nextSpawn=started+60000;
    ctx.earn(b,1000,'测试奖励');ctx.earn(a,1000,'测试奖励');
    for(const p of [a,b])p.ws.on('message',(s,binary)=>{
      if(binary)return;
      const {t,kind,gun,x,y,z,rival,traceLo=0,contacts,v}=JSON.parse(s);
      if(b.data.field.lastFall&&!fallenAt)fallenAt=Date.now();
      if(t.startsWith('field.'))events.push({ms:Date.now()-started,t,kind,gun,hit:rival===b.id,marked:contacts?.length,rtc:!!(traceLo&(1<<b.slot)),decision:v?.[9],x,y,z,hp:b.hp,armor:b.data.field.armor,cash:b.cash});
    });
  }
  if(fallenAt&&!disconnect&&patient.ws&&Date.now()>fallenAt+2600){
    disconnect=true;patient.ws.terminate()
  }
  if(disconnect&&patient.ws&&!patient.disconnected)reconnected=true
 },30);
 const up=k=>'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Key'+k+'",key:"'+k.toLowerCase()+'",bubbles:true,cancelable:true}))';
 const peer=until(at('#onNames span:not([hidden])'));
 const box=k=>'[data-field="'+k+'"]';
 const buy=k=>[click(box(k)),wait(210),sheet,click(box('pay')),wait(560),sheet];
 try{
  await Promise.all([
   launch('shooter',[...auth(1),peer,wait(850),key('P'),until(at('[data-app="mall"]')),click('[data-app="mall"]'),click('[data-app="kit"]'),until(at(box('tab-guns'))),click(box('tab-guns')),wait(350),snap('guns'),
    ...buy('gun-rapid'),snap('purchased'),click('#onHang'),wait(14400),snap('before-fire'),key('K'),
    until(at('#onNames .streetName[data-hp]:not([hidden])')),up('K'),snap('hit'),
    wait(650),key('K'),until('!'+at('#onNames .streetName[data-hp]:not([hidden])')),up('K'),
    wait(460),snap('down'),wait(2490),snap('ambulance'),wait(860),snap('stretcher'),wait(4370),snap('memorial'),'window.faults',...exit],1440,810),
   launch('medic',[...auth(2),peer,wait(980),key('P'),click('[data-app="mall"]'),click('[data-app="kit"]'),wait(200),click(box('tab-armor')),wait(300),snap('armor'),
    ...buy('vest-0'),snap('armored'),click('#onHang'),wait(11800),snap('health'),
    until(at('#onToasts')+'.textContent.includes("保护 15 秒")'),wait(350),snap('hospital'),
    wait(5300),snap('network'),key('P'),click('[data-app="wallet"]'),wait(320),sheet,snap('receipt'),click('#onHang'),...exit])
  ]);
  assert.ok(disconnect&&reconnected);
  assert.equal(patient.hp,80);assert.ok([0,10].includes(patient.data.field.armor));
  assert.equal(patient.cash,728);assert.equal(attacker.cash,370);
  assert.equal(attacker.data.field.ammo.rapid,36);
  assert.equal(patient.data.field.rescue,undefined);
  assert.ok(Math.hypot(patient.x-near.x,patient.z-near.z)<1.5);
  assert.equal(events.filter(e=>e.hit).length,7);
  const shots=events.filter(o=>o.hit),votes=events.filter(o=>o.t==='field.decision'&&o.decision===1000);
  console.log('Node receipts',votes.length,'RTC offers',shots.filter(o=>o.rtc).length,'expected fallback',fallback);
  assert.ok(shots.every(o=>o.marked===1));
  assert.ok(votes.length>=7);
  if(fallback)assert.ok(shots.every(o=>!o.rtc));
  else assert.ok(shots.some(o=>o.rtc));
  console.log('PASSED',near.name,attacker.cash,patient.cash,patient.hp,patient.data.field.armor);
 }finally{
  clearInterval(watcher);
  writeFileSync(join(work,'pvp.json'),JSON.stringify({events,near,disconnect,reconnected,end:patient&&{hp:patient.hp,cash:patient.cash,x:patient.x,z:patient.z}},null,2))
 }
}
