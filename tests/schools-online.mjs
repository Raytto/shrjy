// Two local WebView2 instances, a real loopback websocket and the room's
// rubble handlers. Controller and login are deliberately out of scope here.
// We call smallHit on the actual ray, with a simulated recent-shot timestamp.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {once} from 'node:events';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {build,pack,unpack} from '../build.mjs';
import create from '../hosting/online/rubble.mjs';
const cases=process.argv.includes('--shuhua-yard')?[
  ['high',68,[88.02,15.79,4.1],[88.02,15.79,2.12]],
  ['parallel',68,[88,19.85,3.4],[88,19.85,1.27]],
  ['ladder',68,[93.234,16.28,4.8],[93.234,16.28,2.13]],
  ['table',68,[18.42,12.3,3.1],[18.42,12.3,.88]],
  ['stage',68,[52.3,12.33,2.1],[52.3,12.33,.52]],
  ['willow',68,[-24.64,-7.2,1.47],[-23.71,-7.2,1.47]],
  ['planter',68,[-5.86,9.92,1.9],[-5.86,9.92,.43]],
  ['history',68,[-15.82,15.25,1.48],[-15.82,17.8,1.48]],
  ['hoop',68,[36.42,.2,3.72],[36.42,1.41,3.72]],
  ['bamboo',68,[16.235,15.12,1.24],[16.235,16.61,1.24]],
  ['pergola',68,[.26,10.94,6.7],[.26,10.94,2.8]],
  ['board',68,[54.4,9.7,3.6],[54.4,14.67,3.6]],
  ['cover',68,[78.92,12.4,6.7],[78.92,12.4,3.41]]
]:[
  ['flag-cloth',69,[46.11,4.92,11.97],[40.57,4.92,11.97]],
  ['basket-board',69,[86.19,33.32,3.46],[86.19,26.82,3.46]],
  ['net-centre',69,[57.93,31.72,1.96],[57.93,26.46,1.96]],
  ['north-gate',69,[-110.68,-133.57,2.62],[-110.68,-130.19,2.62]],
  ['north-office',69,[-105.26,-132.38,1.51],[-105.26,-126.23,1.51]],
  ['stone',69,[41.3,78.26,1.35],[41.3,73.05,1.35]],
  ['portal-tree',69,[34.66,100.05,1.66],[35.19,97.29,1.66]],
  ['shuttle-net',69,[-57.98,-71.84,1.36],[-57.98,-66.44,1.36]],
  ['shuttle-barrier',69,[-57.22,-77.64,.37],[-57.22,-74.72,.37]],
  ['bronze',69,[5.2,76.34,3.26],[1.66,76.34,3.26]],
  ['portico',69,[-8.33,75.34,6.42],[-13.23,75.34,6.42]],
  ['pergola',68,[.26,10.94,6.7],[.26,10.94,2.8]],
  ['board',68,[54.4,9.7,3.6],[54.4,14.67,3.6]],
  ['cover',68,[78.92,12.4,6.7],[78.92,12.4,3.41]]
];
const host=process.argv[2]||process.env.SHRJY_QA_HOST?.replace(/qaHost\.exe$/i,'previewHost.exe');
assert(host,'Pass previewHost.exe or configure SHRJY_QA_HOST');
const root=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'campus');
mkdirSync(root,{recursive:true});
const dir=mkdtempSync(join(root,'props-'));
// Drive the shipped online clock with the same artificial timestamps on
// the two clients. Restore the complete local state before damage checks.
const game=unpack(build()).replace('const netNow=()=>performance.now()+offset;',
  'let testClock;const netNow=()=>testClock??(performance.now()+offset);')
  .replace('get arena(){return inArena},get hour()',`
  testChoir(now,start,render){
    const day=sunriseAt,saved=me;
    testClock=now;sunriseAt=start;me={id:'test'};
    try{return render()}finally{sunriseAt=day;me=saved;testClock=undefined}
  },get arena(){return inArena},get hour()`);
const end=game.lastIndexOf('})();</script>');
assert(end>0&&game.includes('let testClock;')&&game.includes('testChoir(now,start'));
const {WebSocketServer}=createRequire(new URL('../hosting/online/package.json',import.meta.url))('ws');
const path='/'+randomUUID(),wss=new WebSocketServer({host:'127.0.0.1',port:0,path,maxPayload:65536});
await once(wss,'listening');
const url='ws://127.0.0.1:'+wss.address().port+path;
let time=1800000,stage=0,done=false,failure,shots=0;
const peers=new Map(),log=[];
// Server clock starts at game hour 8. Include both edges of the noon event,
// each distinct throw and a late join. Millisecond resolution, no time fudge.
const samples={},ages=[52499,52500,54540,61000,70000,79100,89999,90000,150000];
const send=(p,m)=>p.sock.send(JSON.stringify(m));
const each=m=>{for(const p of peers.values())send(p,m)};
const server=create({players:peers,clock:()=>time,send,broadcast:each});
const probe=(op,args={})=>({t:'probe',op,...args});
function stop(e){
  if(done)return;
  done=true;failure=e;
  for(const p of peers.values())if(p.sock.readyState===1)send(p,probe('end',{ok:!e}))
}
function next(){
  log.push({name:cases[stage][0]});each(probe('prepare',{c:cases[stage]}))
}
function handle(p,m){
  if(m.t==='rubble.break'){
    assert.equal(p.id,'a');
    assert.equal(m.k+'#'+m.d[0],log.at(-1).address);
    server.handle(p,m);
    assert.deepEqual(server.stats(),{sites:1,pieces:1});
    shots++;each(probe('broken'));return
  }
  if(m.t!=='probe')return;
  if(m.op==='fail')throw Error(m.error);
  if(m.op==='ready'){
    peers.set(m.id,p);p.id=m.id;server.join(p);
    if(peers.size===2)each(probe('show',{start:time,ages}));
    return
  }
  if(m.op==='show'){
    samples[p.id]=m.takes;
    if(!samples.a||!samples.b)return;
    const a=samples.a;
    assert.equal(a.length,ages.length);
    assert.deepEqual(samples.b,a.slice(2),'late observer sees the same full matrix stream');
    assert.equal(a[0].n,0);assert.equal(a.at(-1).n,0);
    for(const [i,k] of [[1,1606],[2,1606],[3,2246],[4,2886],[5,3526],[6,3526],[7,0]])assert.equal(a[i].n,k);
    for(const [i,t] of a.entries()){
      assert(Math.abs(t.hour-(8+ages[i]/15000))<1e-7);
      assert.equal(t.gl,0)
    }
    writeFileSync(join(dir,'choir.json'),JSON.stringify(samples,null,1));
    next();return
  }
  const row=log.at(-1);
  assert.equal(m.name,row.name);
  assert.equal(m.gl,0,m.name+' GL');
  const group=row[m.op]??={};
  assert(!group[p.id]);group[p.id]=m;
  if(m.op==='late'){
    assert.equal(p.id,'b');
    assert(m.hidden&&!m.cast&&m.seen,m.name+' snapshot');
    time+=65000;server.tick(65,time);
    assert.deepEqual(server.stats(),{sites:0,pieces:0});
    each(probe('repair'));return
  }
  if(m.op==='reload'){
    assert.equal(p.id,'b');assert(!m.hidden&&m.cast&&!m.seen,m.name+' reload');
    server.join(p);send(p,probe('late'));return
  }
  if(!group.a||!group.b)return;
  assert.equal(group.a.address,group.b.address,m.name+' peer address');
  if(m.op==='prepare'){
    row.address=m.address;
    for(const [id,r] of Object.entries(group)){
      assert(r.cast&&!r.hidden&&!r.seen,m.name+' initial');
      Object.assign(peers.get(id),{x:r.x,y:r.y,z:r.z,started:true,firedAt:time})
    }
    send(peers.get('a'),probe('shoot'))
  }else if(m.op==='broken'){
    for(const r of Object.values(group))assert(r.hidden&&!r.cast&&r.seen,m.name+' live damage');
    send(peers.get('b'),probe('reload'))
  }else if(m.op==='repair'){
    for(const r of Object.values(group))assert(!r.hidden&&r.cast&&!r.seen,m.name+' restore');
    if(++stage===cases.length)stop();else next()
  }
}
wss.on('connection',sock=>{
  const p={sock,hp:100,data:{}};
  sock.on('message',(raw,binary)=>{
    if(done||binary)return;
    try{handle(p,JSON.parse(raw))}catch(e){stop(e)}
  })
});
function browser(id,url){
  capturing=true;soundOn=false;
  const ws=new WebSocket(url),rn=RubbleNet;
  const tell=(op,m={})=>ws.send(JSON.stringify({t:'probe',op,id,...m}));
  const fail=e=>tell('fail',{error:e.stack||String(e)});
  let name,o,scan;
  document.getElementById('splash').hidden=false;
  ws.onopen=()=>{
    try{
      Online.send=m=>{ws.send(JSON.stringify(m));return true};
      // The two-client destruction and repair probes run after the event.
      // testChoir below temporarily substitutes the shared noon clock.
      beginGame(false,0,true);closeSheet(false);leaveLook(false);setHour(15,true);
      if(id==='b')adjustBudget(1,'test',true);
      rn.join();tell('ready')
    }catch(e){fail(e)}
  };
  ws.onmessage=e=>{
    try{
      const m=JSON.parse(e.data);
      if(m.t!=='probe'){rn.receive(m);return}
      if(m.op==='end'){
        window.testOK=m.ok;document.getElementById('splash').hidden=true;ws.close();return
      }
      if(m.op==='show'){
        const site=CDPlaces.sites.find(s=>s.avenue===69),takes=[];
        SchoolSafety.online(true);
        for(const age of m.ages.slice(id==='a'?0:2)){
          Online.testChoir(m.start+age,m.start,()=>{
            CDPlaces.update(site.x,site.z,2);
            let n=0,signature=0;
            for(const q of scene.children){
              if(!q.isInstancedMesh||!q.name.startsWith('成都 · 石室 · '))continue;
              n+=q.count;
              const a=new Uint32Array(q.instanceMatrix.array.buffer,0,q.count*16);
              for(const w of a)signature=(Math.imul(signature,16777619)^w)>>>0
            }
            takes.push({hour:inGameTime(),n,signature,gl:renderer.getContext().getError()})
          })
        }
        Online.testChoir(m.start+70000,m.start,()=>{
          SchoolSafety.online(false);CDPlaces.update(site.x,site.z,2);
          if(SchoolSafety.active()||scene.children.some(q=>q.isInstancedMesh&&q.name.startsWith('成都 · 石室 · ')))
            throw Error('cancelled school day');
          SchoolSafety.online(true);CDPlaces.update(site.x,site.z,2);
          if(!SchoolSafety.active())throw Error('room reopening');
          SchoolSafety.online(null)
        });
        tell('show',{takes});return
      }
      if(m.op==='prepare'){
        name=m.c[0];
        const site=CDPlaces.sites.find(s=>s.avenue===m.c[1]);
        const point=(u,v,h)=>V(site.x+site.c*u-site.t*v,h,site.z+site.t*u+site.c*v);
        const a=point(...m.c[2]),b=point(...m.c[3]),d=b.clone().sub(a).normalize();
        Object.assign(player,{x:a.x,y:a.y-1.62,z:a.z,fly:true,ground:false});
        CDRoads.update(a.x,a.z,a.y);CDPlaces.update(a.x,a.z,a.y);
        camera.position.copy(a);camera.lookAt(b);
        scan=()=>scanRay(a,d,b.distanceTo(a)+.39,false);
        o=scan().o;
        if(!o?.cityProp||o.dead||CityProps.find(o.k,o.uid)!==o)throw Error(name+' missing');
      }
      if(m.op==='shoot'){
        const q=scan();
        if(q.o!==o||!smallHit(q.o,q.p,1))throw Error(name+' miss');
        rn.tick(.18);return
      }
      if(m.op==='reload')rn.join();
      rn.tick(.024);display(.016);
      const hidden=o.indices.array.subarray(o.first,o.first+o.length).every(x=>x===o.indices.array[o.first]);
      if(hidden!==o.dead)throw Error(name+' partial mesh');
      tell(m.op,{name,x:player.x,y:player.y,z:player.z,address:o.k+'#'+o.uid,
        cast:scan().o===o,hidden,seen:rn.propBroken(o.k,o.uid),gl:renderer.getContext().getError()})
    }catch(e){fail(e)}
  }
}
async function run(id){
  const file=join(dir,id+'.html'),script=join(dir,id+'.txt');
  const inject='('+browser+')('+JSON.stringify(id)+','+JSON.stringify(url)+');\n';
  writeFileSync(file,pack(game.slice(0,end)+inject+game.slice(end)));
  writeFileSync(script,'window.testOK');
  const child=spawn(host,[file,script,'1024','576',join(dir,'profile-'+id)],{windowsHide:true,timeout:140000});
  let out='';
  for(const io of [child.stdout,child.stderr])io.on('data',buf=>out+=buf.toString());
  const [code]=await once(child,'close');
  writeFileSync(join(dir,id+'.log'),out);
  if(code||!out.includes('Check [[],0]')||!out.includes('\ntrue')){
    const error=Error(id+' exited '+code+' '+out.slice(-450));
    stop(error);throw error
  }
}
try{
  const result=await Promise.allSettled([run('a'),run('b')]);
  if(failure)throw failure;
  for(const q of result)if(q.status==='rejected')throw q.reason;
  assert(done&&shots===cases.length&&stage===cases.length);
  assert.equal(new Set(log.map(r=>r.address)).size,cases.length);
  console.log('PASS school fixtures, two local clients, live + observer rejoin + repair',{shots,dir})
}finally{
  writeFileSync(join(dir,'report.json'),JSON.stringify(log,null,1));
  for(const ws of wss.clients)ws.terminate();wss.close()
}
