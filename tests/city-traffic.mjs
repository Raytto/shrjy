// Local steady-motion comparison: node tests/city-traffic.mjs [--seconds=20]
// [--cases=mixed,groups,crowd,offline] [--reverse]. No Internet or browser.
// The production room, accounts, codec and all street modules run in the
// child. Only the client's 60 Hz clock, walking path and established RTC
// outcomes are simulated. The CPU sample excludes all client work.
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {fork} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {monitorEventLoopDelay} from 'node:perf_hooks';
import {setTimeout as wait} from 'node:timers/promises';
import {mkdirSync,mkdtempSync,readFileSync,writeFileSync,rmSync,realpathSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {WebSocket,WebSocketServer} from '../hosting/online/node_modules/ws/wrapper.mjs';
import {openAccounts} from '../hosting/online/accounts.mjs';
import {cap,room} from '../hosting/online/room.mjs';
import {motionCodec} from '../hosting/online/motion.mjs';
import zone from '../hosting/online/zone.mjs';
import life from '../hosting/online/life.mjs';
import field from '../hosting/online/field.mjs';
import motor from '../hosting/online/motor.mjs';
import activity from '../hosting/online/activity.mjs';
import rubble from '../hosting/online/rubble.mjs';
import transit from '../hosting/online/transit.mjs';
import {reporting} from './city-motion.mjs';

const script=fileURLToPath(import.meta.url),codec=motionCodec(),f=x=>+x.toFixed(4);
const scenarios=['mixed','groups','crowd','offline'],size=name=>name==='mixed'?3:60;
const group=(slot,name)=>name==='crowd'?0:name==='mixed'?+(slot===2):slot<36?Math.floor(slot/4):9+Math.floor((slot-36)/3);
function point(slot,name,t=0){
  const g=group(slot,name),i=name==='crowd'?slot:slot<36?slot%4:slot%3;
  const a=t*.625+slot*.17;
  // 17 districts at least 2.56 km apart; 9 quartets and 8 trios.
  return {x:-13440+128+g%5*(name==='mixed'?5120:2560)+(i%10)*4+4*Math.sin(a),
    y:.08,z:-21760+128+Math.floor(g/5)*2560+Math.floor(i/10)*4-4*Math.cos(a),a}
}
function sourceId(){
  const hash=createHash('sha256');
  for(const path of ['src/online/session.js','hosting/mesh.js',...['room','zone','exchange','mesh-topology','motion','field','motor'].map(n=>'hosting/online/'+n+'.mjs')]){
    hash.update(readFileSync(new URL('../'+path,import.meta.url)))
  }
  return hash.digest('hex')
}

async function service(name,city,dir){
  const count=size(name),state=mkdtempSync(join(dir,'state-'));
  const db=openAccounts(state,{send:async()=>{},verify:async()=>true});
  assert.equal(db.journal,'wal');assert.equal(cap,60);
  const r=room(db,{zone,life,field,motor,activity,rubble,transit},{requireZones:true});
  const host=new WebSocketServer({host:'127.0.0.1',port:0,perMessageDeflate:false,maxPayload:32768});
  host.on('connection',ws=>r.socket(ws));
  const timer=setInterval(r.tick,50),lag=monitorEventLoopDelay({resolution:10});
  let done=false;
  const clean=()=>{
    if(done)return;
    done=true;clearInterval(timer);r.close();host.close();
    assert.equal(dirname(realpathSync(state)),realpathSync(dir));
    rmSync(state,{recursive:true,force:true,maxRetries:4})
  };
  process.once('disconnect',clean);
  await once(host,'listening');
  const tickets=[];
  for(let i=0;i<count;i++){
    const phone='1391111'+String(i).padStart(4,'0'),ip='bench'+i;
    await db.auth('send',{phone},ip);
    const {proof}=await db.auth('verify',{phone,code:'121212'},ip);
    tickets.push((await db.auth('register',{name:'走街测量'+i,avatar:i%8,proof},ip)).ticket)
  }
  let before,start,cpu,utilization;
  const bytes=()=>{
    let up=0,down=0;
    for(const p of r.players.values()){
      assert(p.ws&&p.ws.readyState===1&&p.meshCity===city&&p.started&&p.hp>0);
      up+=p.ws._socket.bytesRead;down+=p.ws._socket.bytesWritten
    }
    return {up,down}
  };
  process.on('message',event=>{
    assert.equal(r.players.size,count);
    if(event==='stand'){
      for(const p of r.players.values()){
        const {x,y,z,a}=point(p.slot,name);
        assert(r.ctx.teleport(p,x,y,z,a))
      }
      return process.send({placed:true})
    }
    if(event==='sample'){
      for(const p of r.players.values())assert(p.zVersion===2&&p.moveN>0&&p.meshLinks.size<=6);
      assert.equal(r.queue.count,0);
      before=bytes();lag.enable();utilization=performance.eventLoopUtilization();start=performance.now();cpu=process.cpuUsage();
      return process.send({ready:true})
    }
    assert.equal(event,'stop');
    const ms=performance.now()-start,used=process.cpuUsage(cpu),load=performance.eventLoopUtilization(utilization),after=bytes();
    lag.disable();
    const frames=[...r.players.values()].sort((a,b)=>a.slot-b.slot).map(p=>p.moveN);
    const result={name,city,count:r.players.size,cap,seconds:f(ms/1000),cpuMs:f((used.user+used.system)/1000),
      corePct:f((used.user+used.system)/(ms*10)),busyPct:f(load.utilization*100),loopP99ms:f(lag.percentile(99)/1e6),up:after.up-before.up,
      down:after.down-before.down,frames,zone:r.ctx.modules.zone.stats(),monsters:r.ctx.modules.field.creatures.size};
    clean();process.send(result,()=>process.disconnect())
  });
  process.send({port:host.address().port,tickets,id:sourceId()})
}

// A real, symmetric destination grant is mandatory even to relay. Each
// available common intermediary carries at most two undirected pairs.
function plan(readers,name){
  let grants=0,primary=0,open=0,relays=0,near=0,remote=0,failed=0;
  const via=new Map(),taken=new Map(),direct=new Set();
  const key=(a,b)=>Math.min(a,b)*60+Math.max(a,b);
  for(const a of readers)for(const [slot,v] of a.links){
    if(slot<=a.slot)continue;
    const b=readers[slot],back=b.links.get(a.slot);
    if(!back||back[1]!==a.self||v[1]!==b.self||v[2]!==back[2])continue;
    grants++;
    const k=key(a.slot,slot),same=group(a.slot,name)===group(slot,name);
    // Model a blocked first pair in each 3/4-person group. The mixed
    // trio keeps its local pair open and exercises two distant grants.
    const first=a.slot<36?a.slot%4===0:a.slot%3===0;
    const blocked=name==='offline'||name==='groups'&&same&&first&&slot===a.slot+1;
    if(!blocked){direct.add(k);open++}
    if(!v[3]||!back[3])continue;
    primary++;
    if(same)near++;else remote++;
    if(!blocked)via.set(k,1)
  }
  for(const a of readers)for(const [slot,v] of a.links){
    if(slot<=a.slot||!v[3]||via.has(key(a.slot,slot)))continue;
    const b=readers[slot],back=b.links.get(a.slot);
    if(!back?.[3]||v[1]!==b.self||back[1]!==a.self||v[2]!==back[2])continue;
    const mid=readers.find(h=>h!==a&&h!==b&&direct.has(key(a.slot,h.slot))&&direct.has(key(h.slot,slot))&&(taken.get(h.slot)||0)<2);
    if(!mid){failed++;continue}
    taken.set(mid.slot,(taken.get(mid.slot)||0)+1);via.set(key(a.slot,slot),2);relays++
  }
  return {get:(a,b)=>via.get(key(a,b)),stats:{grants,primary,open,relays,near,remote,failed}}
}

async function run(name,city,dir,seconds,id){
  const worker=fork(script,['--room',name,+city,dir],{windowsHide:true}),exit=once(worker,'exit');
  const receive=()=>Promise.race([once(worker,'message').then(([v])=>v),exit.then(([c])=>{throw Error('room exit '+c)})]);
  const request=op=>{const value=receive();worker.send(op);return value};
  const readers=[],all=[],count=size(name),clock=()=>10000+tick*1000/60;
  const byType={up:{},down:{}},maps={rows:0,add:0,gone:0,unchanged:0,owner:0,backup:0,members:0,memberBytes:0,wide:0,slot59:0};
  function record(table,type,bytes){
    const row=table[type]??={messages:0,bytes:0};
    row.messages++;row.bytes+=bytes
  }
  function layout(r,m){
    const previous=r.layout||new Map(),now=new Map();
    for(const [k,epoch,owner,backup,list,hi] of m.list){
      const wide=hi!==undefined;
      if(wide){
        assert(city&&Number.isInteger(list)&&list>=0&&list<2**30&&Number.isInteger(hi)&&hi>0&&hi<2**30);
        maps.wide++;
        if(hi&(1<<29))maps.slot59++
      }else if(Array.isArray(list)&&list.includes(59))maps.slot59++;
      const members=wide?list+','+hi:JSON.stringify(list),old=previous.get(k);
      now.set(k,{epoch,owner,backup,members});
      if(!active)continue;
      maps.rows++;maps.memberBytes+=members.length;
      if(!old){maps.add++;continue}
      const take=epoch!==old.epoch||owner!==old.owner;
      if(take)maps.owner++;
      if(backup!==old.backup)maps.backup++;
      if(members!==old.members)maps.members++;
      if(!take&&backup===old.backup&&members===old.members)maps.unchanged++
    }
    if(active)for(const k of previous.keys())if(!now.has(k))maps.gone++;
    r.layout=now
  }
  let tick=0,graph=null,active=false,changed=true,extra=null,queue=null;
  let direct=0,relay=0,fallback=0,remote=0,pos=0,posBytes=0,save=0,frames=0,frameBytes=0,rows=0,high=0,drift=0;
  try{
    const {port,tickets,id:revision}=await receive();
    assert.equal(revision,id,'room inputs changed during benchmark');
    const url='ws://127.0.0.1:'+port;
    await Promise.all(tickets.map(ticket=>new Promise((resolve,reject)=>{
      const ws=new WebSocket(url),r={ws,links:new Map(),sent:0};
      all.push(ws);ws.on('error',reject);
      r.send=m=>{
        const text=JSON.stringify(m);ws.send(text);
        if(active)record(byType.up,m.t,Buffer.byteLength(text));
        if(m.t==='pos'){
          r.sent=m.n;
          if(active){pos++;posBytes+=Buffer.byteLength(text);if(m.save)save++;if(m.fastHi)high++}
        }
        return true
      };
      const deliver=(slot,row)=>{
        if(active&&group(slot,name)!==group(r.slot,name))remote++;
        const path=graph.get(r.slot,slot);
        if(active){if(path===1)direct++;else if(path===2)relay++;else fallback++}
        return !!path
      };
      r.env=reporting(clock,r.send,deliver,city,city);
      ws.on('open',()=>r.send({t:'join',ver:1,ticket,zones:1,wire:1,mesh:1,motion:1,...(city?{city:1,hits:1}:{})}));
      ws.on('message',(v,binary)=>{
        const m=binary?codec.readPacket(v):JSON.parse(v);
        assert(m);
        if(active)record(byType.down,m.t,v.byteLength);
        if(m.t==='zone.map')layout(r,m);
        if(m.t==='welcome'){
          assert.equal(m.wire,1);assert.equal(!!m.city,city);assert.equal(!!m.hits,city);
          Object.assign(r.env.me,m.me);
          r.slot=m.me.slot;readers[r.slot]=r;r.env.shift=m.shift;resolve()
        }
        if(m.t==='warp'){
          assert(!m.correct);Object.assign(r.env.player,point(r.slot,name));r.env.shift=m.shift;r.placed=true
        }
        if(m.t==='zone.links'){
          assert(m.list.length<=6);r.self=m.self;r.links=new Map(m.list.map(v=>[v[0],v]));changed=true
        }
        if(m.t==='zone.sync')r.send({t:'zone.ready',keys:m.keys,head:m.head,rowsVersion:2,...(city?{city:1}:{})});
        if(active&&m.t==='frame'){frames++;frameBytes+=v.byteLength;rows+=m.list.length}
        if(m.t==='bye'&&!r.finished)throw Error('unexpected disconnect')
      })
    })));
    assert.equal(readers.length,count);
    if(count===60){
      extra=new WebSocket(url);await once(extra,'open');
      const first=once(extra,'message');extra.send('{"t":"queue"}');
      const m=JSON.parse((await first)[0]);
      queue={cap:m.cap,players:m.players,position:m.position,waiting:m.waiting,ready:m.ready};
      assert.deepEqual(queue,{cap:60,players:60,position:1,waiting:1,ready:false});
      const closed=once(extra,'close');extra.close(1000);await closed
    }
    function pulse(r){r.send({t:'presence',hidden:false,input:true,reading:false,phone:false,playing:true,ping:Date.now()})}
    for(const r of readers){
      pulse(r);
      for(const q of readers)if(r!==q)r.env.peers.set(q.slot,q.env.me)
    }
    await request('stand');await wait(800);
    assert(readers.every(r=>r.placed&&r.env.shift));
    const drive=async frames=>{
      const start=performance.now();
      for(let k=0;k<frames;k++,tick++){
        const due=start+k*1000/60;
        if(performance.now()<due)await wait(Math.max(0,due-performance.now()));
        if(active)drift=Math.max(drift,performance.now()-due);
        if(changed){graph=plan(readers,name);changed=false}
        for(const r of readers){
          if(tick%59===0)r.send({t:'zone.beat'});
          if(tick%216===215)pulse(r);
          Object.assign(r.env.player,point(r.slot,name,tick/60));r.env.position()
        }
      }
    };
    await drive(120);await wait(25);await request('sample');
    active=true;await drive(seconds*60);await wait(27);active=false;
    for(const r of readers)r.finished=true;
    const value=await request('stop');
    assert.deepEqual(value.frames,readers.map(r=>r.sent),'latest reports accepted in every slot');
    delete value.frames;
    const [code]=await exit;assert.equal(code,0);
    assert.equal(value.count,count);assert.equal(remote,0);
    assert(pos>0&&frames>0&&frameBytes<=value.down&&posBytes<=value.up);
    assert(graph.stats.grants>0&&graph.stats.grants<=count*3);
    if(count===60)assert(maps.slot59>0&&(!city||name!=='crowd'||maps.wide>0));
    if(name==='mixed'){assert.equal(graph.stats.grants,city?3:1);assert(direct>0&&fallback===0)}
    if(name==='groups')assert(relay>0&&direct>0&&fallback===0);
    if(name==='offline')assert(direct===0&&relay===0&&fallback>0);
    if(name==='crowd')assert(direct>0&&fallback>0);
    if(name!=='offline'&&count===60)assert(high>0);
    const rate=n=>f(n/value.seconds),hz=n=>f(n/count/value.seconds);
    return {...value,queue,graph:graph.stats,direct,relay,fallback,remote,high,pos,posBytes,save,frames,frameBytes,rows,byType,maps,
      posHz:hz(pos),framesHz:hz(frames),upBps:rate(value.up),downBps:rate(value.down),totalBps:rate(value.up+value.down),
      posBps:rate(posBytes),frameBps:rate(frameBytes),driftMs:f(drift)}
  }finally{
    extra?.terminate();for(const w of all)w.terminate();
    if(worker.connected)worker.disconnect();
    await exit
  }
}

if(process.argv[2]==='--room')await service(process.argv[3],process.argv[4]==='1',process.argv[5]);
else{
  const option=k=>process.argv.find(a=>a.startsWith('--'+k+'='))?.split('=')[1];
  const seconds=Number(option('seconds')||20),cases=option('cases')?.split(',')||scenarios;
  assert(Number.isInteger(seconds)&&seconds>=5&&seconds<=120&&cases.every(c=>scenarios.includes(c)));
  const base=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'city-traffic');mkdirSync(base,{recursive:true});
  const dir=mkdtempSync(join(base,'sample-')),id=sourceId();
  const result={id,node:process.version,seconds,records:[],comparison:[]};
  console.log(dir);
  for(const [i,name] of cases.entries()){
    const reverse=!!(i%2)!==process.argv.includes('--reverse');
    for(const city of reverse?[true,false]:[false,true]){
      const r=await run(name,city,dir,seconds,id);
      console.log(name,city?'city':'legacy',r.seconds,r.corePct,r.posHz,r.upBps,r.downBps,r.graph,r.driftMs);
      result.records.push(r);writeFileSync(join(dir,'measure.json'),JSON.stringify(result,null,2))
    }
    const by=city=>result.records.find(r=>r.name===name&&r.city===city);
    const legacy=by(false),current=by(true),drop={};
    for(const k of ['upBps','downBps','totalBps','posHz','posBps','frameBps','corePct','busyPct'])drop[k]=legacy[k]?f(100*(1-current[k]/legacy[k])):null;
    console.log('reduction %',drop);
    result.comparison.push({name,drop});writeFileSync(join(dir,'measure.json'),JSON.stringify(result,null,2))
  }
}
