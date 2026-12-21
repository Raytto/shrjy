// Run under tests/online-game.mjs with SHRJY_FIXTURE set to this module.
// Both peers use the hosted build, its normal controls and a local socket.
// Server warps position the two cameras and make the two district changes.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
export default async function({srv,work,launch,auth,wait,snap,until,at,key,faults,exit}){
 const {ctx,players}=srv.r,zone=ctx.modules.zone,handle=zone.handle;
 const used=new Map(),events=[],samples=[],writers=new Set(),counts=[0,0,0];
 const anchor='nsfriend0';
 let start=0,writer=null,reader=null,steps=0,pulses=0,fallen=false,rising=false;
 let crossing=false,downtown=false,returned=false,takeover=false,collision=false,received=0;
 const up=k=>'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Key'+k+'",key:"'+k.toLowerCase()+'",bubbles:true,cancelable:true}))';
 const record=(...detail)=>{events.push([Date.now()-start,...detail]);console.log(...detail)};
 const advance=(p,x,z,a)=>{p.nextSpawn=Date.now()+55000;ctx.teleport(p,x,.03,z,a)};
 zone.handle=(p,m,...rest)=>{
    handle(p,m,...rest);
    if(m.t==='zone.ask')record('ask',p.name,m.id,m.nums);
    if(m.t==='zone.commit'&&m.n.endsWith('car-same-impact')){
       received++;collision=(m.out?.[11]&2047)===124
    }
    if(m.t==='zone.commit')record('commit',p.name,m.out?.[0]||'-',m.out?.[11]&2047);
    if(m.t!=='zone.push')return;
    for(const [, ,row] of m.d){
      const id=Array.isArray(row)?row[0]:row;
      if(typeof id!=='string'||id[0]!=='n')continue;
      const r=zone.get(id);
      if(!r||zone.authority(r[1],r[3])?.owner!==p)continue;
      if(!used.has(id))used.set(id,{kind:r[5],writes:0});
      used.get(id).writes++;
      if(id===anchor){writers.add(p.name);if(!writer){writer=p}}
    }
 };
 let stage=0,request=false;
 const timer=setInterval(()=>{
    const west=zone.get(anchor);
    if(!writer||!west)return;
    if(!start){
       reader=[...players.values()].find(p=>p!==writer&&p.started&&p.zones);
       if(!reader)return;
       start=Date.now();record('D4',writer.name,reader.name,west.slice(0,5));
       advance(writer,west[1]-5.2,west[3]+3.8,1.01);
       advance(reader,west[1]-3.5,west[3],Math.PI/2);
       for(const p of [writer,reader])p.ws.on('message',(data,binary)=>{
          if(binary)return;
          const m=JSON.parse(data);
          if(m.t==='field.shot'){pulses++;record('fired',p.name,m.gun,m.x,m.y,m.z)}
       });
       return
    }
    const t=Date.now()-start;
    const rows=[...used.keys()].map(id=>zone.get(id)).filter(Boolean);
    for(const i of [0,1,2])counts[i]=Math.max(counts[i],rows.filter(r=>r[5]===i).length);
    const down=west[11]&2047;
    if(down){if(!fallen)record('fall',down);fallen=true}
    if(fallen&&!down&&!rising){rising=true;record('up',west.slice(0,4))}
    if(!stage&&t>5700&&rising&&!(west[11]>>>21)){
       stage=1;advance(writer,-643.03,-2227.14,0);record('leaving')
    }
    // Some machines finish the visitor's loading screen well after the
    // server allocates a seat. Wait for the first impact's stun to expire
    // and for the new writer to be elected before probing deduplication.
    if(stage===1&&zone.authority(west[1],west[3])?.owner===reader&&!request){
       request=true;
       // Replay one synthetic vehicle contact twice, alongside the real key-driven shot above.
       const a={t:'zone.ask',id:anchor,n:'car-same-impact',nums:[1,8,0]};
       handle(reader,a);handle(reader,a);
    }
    if(stage===1&&collision&&zone.authority(west[1],west[3])?.owner===reader&&writers.has(reader.name)){
       stage=2;takeover=true;record('takeover',reader.name,west.slice(1,5));
    }
    if(stage===2&&t>8000){stage=3;advance(reader,-642.12,-2226.1,0);record('crossing')}
    if(stage>=3&&stage<=4&&rows.some(r=>r[5]===2&&Math.abs(r[3]+2227)<95))crossing=true;
    if(stage===3&&t>12000){stage=4;advance(writer,-507,-12956,1.54);advance(reader,-509,-12956,1.54);record('second district')}
    if(stage===4&&rows.some(r=>r[5]===1&&Math.abs(r[3]+12956)<165))downtown=true;
    if(stage===4&&t>17800){stage=5;advance(reader,-165.18,191.8,1.58);advance(writer,-165.3,194,1.58);record('returning')}
    if(stage===5&&t>18400&&zone.authority(west[1],west[3]))returned=true;
    if(++steps%7===0)samples.push({t,stage,down,pos:west.slice(1,5),counts:counts.slice(),stats:zone.stats()})
 },65);
 try{
   const running=launch('steward',[...auth(1),until(at('#roundLabel')+'.innerText.includes("2 人在线")'),wait(2750),snap('from-owner'),wait(6300),snap('crosswalk'),wait(5800),snap('city'),wait(6700),faults,...exit],1060,618);
   await Promise.all([running,launch('visitor',[wait(3900),...auth(2),wait(940),key('E'),wait(560),snap('greet'),key('K'),wait(89),up('K'),wait(298),snap('from-visitor'),wait(4000),snap('continued'),wait(4730),snap('crosswalk-2'),wait(4220),snap('city-2'),wait(5910),faults,...exit],1050,602)]);
   const report={counts,actors:used.size,writers:[...writers],pulses,fallen,rising,takeover,crossing,downtown,returned,collision,received};
   console.log('NPC',JSON.stringify(report));
   assert.ok(pulses>=1&&fallen&&rising);
   assert.ok(takeover&&crossing&&downtown&&returned);assert.ok(collision&&received===1);
   assert.ok(events.some(e=>e[1]==='ask'&&e[3]===anchor&&e[4][0]===2));
   assert.equal(players.size,0);
 } finally {
   clearInterval(timer);
   zone.handle=handle;
   writeFileSync(join(work,'walks.json'),JSON.stringify({events,samples,used:[...used]}))
 }
}
