// SHRJY_FIXTURE=tests/racket-online.mjs node tests/online-game.mjs fixture
// Two unmodified clients per court on this run's isolated WebSocket room.
// Observe public snapshots and drive only keyboard + ordinary lobby buttons.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {racketRules} from '../hosting/online/racket-rules.mjs';
function observe(){
  if(location.hostname!=='127.0.0.1')throw Error('local fixture only');
  const q=window.rallyQA={i:-1,state:'',seq:0,points:[],alts:[],max:0,returns:0,moves:0,done:false,release:'',cpu:false};
  const key=(code,on)=>window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
  const hit=()=>{key('Space',true);key('Space',false)};
  let last='',swing=0;
  window.WebSocket=class extends window.WebSocket{
    constructor(...args){
      super(...args);
      this.addEventListener('message',e=>{
        if(typeof e.data!=='string'||!e.data.startsWith('{"t":"racket.'))return;
        const {t,s,i,why}=JSON.parse(e.data);
        if(t==='racket.exit'){q.release=why;return}
        if(t==='racket.play')q.i=i;
        if(!s||q.i===-1)return;
        q.cpu=s.cpu;q.state=s.phase;q.seq=s.seq;q.points=s.score;q.games=s.games;q.n=s.n;q.max=Math.max(q.max,s.hits);
        const a=s.p[q.i],b=s.b;
        if(s.phase==='over'){q.done=true;return}
        if(s.phase==='ready'&&s.serve===a.side&&s.delay<.56&&last!=='ready')hit();
        if(s.phase==='live'&&b?.last===-a.side&&b.bounces&&s.hits===1&&q.i===1&&!swing){
          const t=(a.side*(s.table?1.455:11.63)-b.z)/b.vz;
          if(t<=(s.table?.161:.184)&&t>0){hit();swing=1;q.returns++}
        }
        if(s.phase==='point'&&last!==s.phase)q.alts.push(s.last);
        last=s.phase==='ready'&&s.delay>=.56?'':s.phase
      })
    }
  };
  return true
}
export default async function run({srv,work,auth,launch,wait,snap,until,at,click,key,sheet,faults,exit}){
  const r=racketRules(),{ctx}=srv.r,srvMotor=ctx.modules.motor,old=srvMotor.join;
  let site;
  srvMotor.join=p=>{
    old(p);p.nextSpawn=ctx.clock()+150000;
    assert.ok(ctx.teleport(p,site.x+(p.name.endsWith('1')||p.name.endsWith('3')?-.16:.16),0,site.z+(site.table?2.361:9.1),0))
  };
  for(const [slot,first,n] of [[9,1,2],[11,3,1]]){
    site=r.sites[slot];
    const bot=k=>{
      const id=first+k,name=(site.table?'ping':'tennis')+'-'+id;
      const enter=[key('E'),key('E').replace('keydown','keyup')];
      const select=k===0?[until(at('#tcWait')),click('[data-count="'+n+'"]'),click('#tcWait'),
        until(at('#tcMenu')+'.innerText.includes("正在等玩家加入")'),sheet,snap(name+'-waiting')]:
        [until(at('#tcJoin')),sheet,'({solo:!!'+at('#tcSolo')+',wait:!!'+at('#tcWait')+',join:!!'+at('#tcJoin')+'})',
         snap(name+'-join'),wait(330),click('#tcJoin')];
      const finish=site.table?[until('rallyQA.max>=2||rallyQA.alts.length>0'),wait(290),snap(name+'-play'),
        ...(k===1?[wait(350),click('#tcExit')]:[until('rallyQA.release!==""')])]:
        [until('rallyQA.max>=1'),snap(name+'-play'),...Array.from({length:10},(_,i)=>until('rallyQA.done||rallyQA.alts.length>='+Math.min(7,i+1))),
         until('rallyQA.done'),wait(220),sheet,snap(name+'-over'),click('#tcExit')];
      return launch(name,['('+observe.toString().replace(/\r?\n/g,' ')+')()',...auth(id),wait(k===0?220:940),
        snap(name+'-arrival'),...enter,...select,until('rallyQA.i!==-1'),wait(120),sheet,snap(name+'-ready'),
        ...finish,until('!'+at('#tennisCourt')),wait(440),'window.rallyQA',snap(name+'-exit'),faults,...exit],k===0?1260:920,k===0?710:530)
    };
    const logs=await Promise.all([bot(0),bot(1)]);
    assert.ok(logs[0].includes('正在等玩家加入'));
    assert.ok(logs[1].includes('"solo":false')&&logs[1].includes('"wait":false')&&logs[1].includes('"join":true'));
    const rows=logs.map(log=>log.split(/\r?\n/).filter(a=>a.startsWith('{')&&a.includes('"returns":')).map(JSON.parse).at(-1));
    writeFileSync(join(work,'racket-'+slot+'.json'),JSON.stringify(rows,null,2));
    for(const [i,a] of rows.entries()){
      assert.equal(a.i,i);assert.equal(a.n,n);assert.equal(a.cpu,false);
      if(!site.table){assert.ok(a.done);assert.deepEqual(a.games,[1,1]);assert.ok(a.alts.length>=6)}
    }
    if(site.table)assert.equal(rows[0].release,'peer');
    else {assert.deepEqual(rows[0].alts,rows[1].alts);assert.ok(rows[1].returns>0)}
    assert.equal(srv.r.players.size,0);
    console.log('RACKET PASS',slot,JSON.stringify(rows))
  }
}
