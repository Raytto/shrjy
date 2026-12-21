// Node 24 + the same WebView2 harness as tests/rubble-online.mjs.
// The packaged clients use real loopback websockets, the live cell election
// code, the repair / destruction handler and a fresh temporary WAL database.
// Only time, the local test players and coordination messages are synthetic.
import {build,pack,unpack} from '../build.mjs';
import create from '../hosting/online/rubble.mjs';
import zoneModule from '../hosting/online/zone.mjs';
import {openAccounts} from '../hosting/online/accounts.mjs';
import {createRequire} from 'node:module';
import {randomUUID} from 'node:crypto';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtempSync,writeFileSync,mkdirSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const {WebSocketServer}=createRequire(new URL('../hosting/online/package.json',import.meta.url))('ws');
const files=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'rubble');
mkdirSync(files,{recursive:true});
const dir=mkdtempSync(join(files,'zone-'));
console.log(dir);
const token='/'+randomUUID();
const wss=new WebSocketServer({host:'127.0.0.1',port:0,path:token,maxPayload:32768});
await once(wss,'listening');
const endpoint='ws://127.0.0.1:'+wss.address().port+token;
let t=1_800_000,accounts,ctx,zone,server,seq=0,fault;
const trace=[],events=[],clients=new Map(),pending=new Map(),players=new Map();
const ready=[Promise.withResolvers(),Promise.withResolvers()];
const game=unpack(build()),storage=readFileSync(new URL('../hosting/archive.js',import.meta.url),'utf8');
function save(step,details){
  events.push({step,t,details,room:server.stats(),lease:server.sharedStats()})
}
function fail(err){
  if(fault)return;
  fault=err;
  for(const q of [...pending.values(),...ready])q.reject(err)
}
function start(){
  accounts?.close();
  accounts=openAccounts(join(dir,'test-db'),{},()=>t);
  const send=(p,packet)=>{
    // Room broadcasts may already be JSON-encoded once for all peers.
    const m=typeof packet==='string'?JSON.parse(packet):packet;
    trace.push([t,p.id,'<',m.t,m.k,m.e,m.g,m.i,m.n,m.data?.length]);
    if(p.ws?.readyState===1)p.ws.send(typeof packet==='string'?packet:JSON.stringify(packet))
  };
  ctx={clock:()=>t,players,modules:{},saveWorld:accounts.saveWorld,loadWorld:accounts.loadWorld,
    send,broadcast(m){for(const p of players.values())send(p,m)}};
  zone=ctx.modules.zone=zoneModule(ctx);server=ctx.modules.rubble=create(ctx)
}
function attach(id){
  const p={id,slot:+'ab'.indexOf(id),x:-574,z:-59,y:1,a:0,hp:100,ws:clients.get(id),zones:1,started:true};
  players.set(id,p);zone.join(p);server.join(p);
  return p
}
wss.on('connection',sock=>{
  let id;
  sock.on('message',(raw,isBinary)=>{
    if(isBinary)return;
    try{
      const m=JSON.parse(raw);
      if(m.t==='hello'){
        id=m.id;clients.set(id,sock);ready['ab'.indexOf(id)].resolve();return
      }
      if(m.t==='error')throw Error(id+': '+m.note);
      if(m.t==='return'){
        pending.get(m.n)?.resolve(m.result);pending.delete(m.n);return
      }
      const p=players.get(id);
      if(!p||p.ws!==sock||p.disconnected)return;
      trace.push([t,id,'>',m.t,m.k,m.e,m.g,m.i,m.n,m.data?.length]);
      if(m.t.startsWith('zone.'))zone.handle(p,m);
      else if(m.t.startsWith('rubble.'))server.handle(p,m);
    }catch(e){fail(e)}
  })
});
function run(id,op,x={}){
  if(fault)throw fault;
  const q=Promise.withResolvers(),n=++seq;
  pending.set(n,q);clients.get(id).send(JSON.stringify({t:'probe',n,op,now:t,...x}));
  return q.promise
}
async function sever(p){
  const sock=p.ws;
  ready[p.slot]=Promise.withResolvers();
  p.ws=null;p.disconnected=t;zone.disconnect(p);server.disconnect(p);
  sock.terminate();await ready[p.slot].promise
}
function reconnect(p){
  p.ws=clients.get(p.id);p.disconnected=0;zone.resume(p);server.resume(p)
}
const both=(op,x)=>Promise.all(['a','b'].map(id=>run(id,op,x)));
const live=(op,x)=>Promise.all([...players.values()].filter(p=>!p.disconnected).map(p=>run(p.id,op,x)));
const record=()=>accounts.loadWorld('rubble');
async function frames(n,dt=125,done=()=>false){
  for(let i=0;i<n;i++){
    t+=dt;zone.tick(dt/1000,t);server.tick(dt/1000,t);
    await live('frame',{dt});
    if(done())break
  }
}
function browser(id,url){
  capturing=true;soundOn=false;
  const slot='ab'.indexOf(id),rn=RubbleNet;
  const before=Object.getOwnPropertyDescriptors(Online);
  let ws,ending=false,baseline,view,lot;
  const send=m=>{ws.send(JSON.stringify(m));return true};
  function setup(){
    Object.defineProperties(Online,before);
    beginGame(false,0,true);closeSheet(false);leaveLook(false);setHour(13,true);BasinRain.choose(1);
    Online.send=send;
    Object.defineProperties(Online,{
      hosted:{value:true,configurable:true},active:{value:true,configurable:true},connected:{value:true,configurable:true},
      me:{value:{id,slot,hp:100,cash:50,gun:'pulse'},configurable:true}
    });
    ZoneNet.join();rn.join();baseline=paving.size;lot=null;
    Object.assign(player,{x:-574,y:3,z:-51,fly:true,ground:false});
    view={cam:V(-575,3,-48),tar:V(-573,.3,-59),fov:62};
    paint()
  }
  function paint(){director=view;try{display(1/60)}finally{director=null}}
  function step(dt){
    let count=ceil(dt/.025);
    while(count--){
      sim+=.025;Interior.flush();updateFalls(.025);runDebris(.025);runEffects(.025);Streetscape.tick(.025);
      rn.tick(.025)
    }
    ZoneNet.tick()
  }
  function state(){
    paint();
    const a=rn.stats(),p=a.peak;
    const street=[-573,-571,-569].map(x=>{
      const z=-59,ax=west+floor((x-west)/32)*32,az=north+floor((z-north)/32)*32;
      let n=slabRoot.get(cellID(ax,az));
      while(n.sub){const r=n.s/2;n=n.sub[(x>=n.x+r?1:0)+(z>=n.z+r?2:0)]}
      return [paved(x,z),n.i>=0,groundAt(x,z)]
    });
    const earth=Peak.report(),probe=Peak.ray(V(-573,4,-59),V(0,-1,0),11);
    return {...a,street,hole:paving.size-baseline,lease:ZoneNet.lease(-570,-54),
      soil:[earth.removed,earth.touched,probe?.y,Peak.occupied(-573,-3.3,-59)],
      stance:[player.x,player.y,player.z,!!obAt(player.x,player.y,player.z,.31,1.72)],
      floor:p?floorAt(p[0],p[1],p[2]):0,wheel:p?contactY(p[0],p[2],p[1],true):0,
      support:p?rn.surface(p[0],p[2],p[1],Peak.floorY):0,gl:renderer.getContext().getError()}
  }
  function outside(){
    // Same ordinary generated block as tests/rubble-online.mjs. The old
    // l-33.-407 tile now carries measured outlines instead of seeded plots.
    const x=-9744,z=-5936;
    CDRoads.update(x,z,4);
    const tile=CDRoads.tiles.get(CDRoads.id(floor(x/448),floor(z/448)));
    lot=tile.lots.find(b=>!b.survey&&floor(b.x/32)===-305&&floor(b.z/32)===-186);
    if(!lot)throw Error('missing seeded high-rise l-305.-186');
    view={cam:V(lot.x-31,5,lot.z),tar:V(lot.x,3,lot.z),fov:64};
    Object.assign(player,{x:lot.x-31,y:4,z:lot.z});paint();
    return [lot.x,lot.z]
  }
  let streetSign,original;
  function findSign(){
    streetSign=parts.filter(o=>o.streetTag?.kind==='sign'&&!o.dead&&!o.b&&o.draw.length)
      .sort((a,b)=>hypot(a.x+573,a.z+59)-hypot(b.x+573,b.z+59))[0];
    const {x,z}=streetSign;
    original=streetSign.draw[0].m.clone();
    view={cam:V(x+6,3.8,z+9),tar:V(x,1.22,z),fov:59};
    Object.assign(player,{x:x+5,y:2,z:z+7,fly:true});
    paint();
    return {x,z,k:'s'+floor(x/12)+'.'+floor(z/12)}
  }
  function signState(){
    paint();
    const q=rn.stats(),o=streetSign,ref=o.draw[0],mat=M();
    ref.B.mesh.getMatrixAt(ref.k,mat);
    const change=max(...mat.elements.map((v,i)=>abs(v-original.elements[i])));
    return {dead:o.dead,live:!!o.streetTag.live,change,crew:q.crew,orders:q.orders,gl:renderer.getContext().getError()}
  }
  let tower,wingPoint;
  function wing(){
    tower=CDPlaces.frontages.get('a2101');
    const b=tower.lots[0],x=b.x-44*b.co,z=b.z-44*b.si;
    CDRoads.update(x,z,4);
    // Raffles now has working doors and a walkable atrium. Use a real
    // wall beside the door and keep that same point through reconstruction.
    const dir=V(b.co,0,b.si);
    for(const v of [11,8,14,6,16,-11,-8,-14]){
      const start=V(b.x-(b.w+4)*b.co-v*b.si,3.42,b.z-(b.w+4)*b.si+v*b.co);
      const q=scanRay(start,dir,12,false);
      if(q?.o?.parcel!==b)continue;
      const point=q.p.clone().addScaledVector(dir,.125);
      if(!CDPlaces.blocked(point.x,.08,point.z,.34,1.82,.36)||
         !CDPlaces.blocked(point.x,7.1,point.z,.34,1.82,.36))continue;
      wingPoint={start,dir,x:point.x,z:point.z};break
    }
    if(!wingPoint)throw Error('a2101 no exterior wall at the lower floors');
    view={cam:V(x,6.3,z),tar:V(b.x,13.2,b.z),fov:69};
    Object.assign(player,{x,y:4,z});paint();return wingState()
  }
  function wingRay(){
    return scanRay(wingPoint.start,wingPoint.dir,12,false)
  }
  function wingState(){
    const b=tower.lots[0],parts=[],other=[];
    for(const [mesh,span] of [[tower.mesh,b],[tower.close,b.near]]){
      let own=53,rest=79;
      const a=mesh.geometry.attributes.position.array,v=new Uint32Array(a.buffer,a.byteOffset,a.length);
      for(let i=0;i<a.length;i++){
        if(i>=span.begin&&i<span.end)own=Math.imul(own^v[i],16777619)>>>0;
        else rest=Math.imul(rest^v[i],16777619)>>>0
      }
      parts.push(own);other.push(rest)
    }
    return {...state(),parts,other,area:b.area,key:b.key,x:b.x,z:b.z,limit:b.limit,
       wall:[wingPoint.x,wingPoint.z],target:wingRay()?.o?.parcel?.key,blocked:CDPlaces.blocked(wingPoint.x,.08,wingPoint.z,.34,1.82,.36)}
  }
  async function act(m){
    window.__rubbleTime=m.now*.001;
    if(m.op==='setup'){await window.parkOnline.archive.read('rubble');setup()}
    if(m.op==='site'||m.op==='earth'){
      const {x,y,z,tree}=m;
      const pick=()=>CityProps.find('v-268.-553',6295071);
      if(m.op==='site'){
        Object.assign(player,{x:x+5,y:y+1.5,z:z+5,fly:true,ground:false});
        view={cam:V(x+4,y+2.4,z+4),tar:V(x,y,z),fov:66};paint();
        Online.me.gun='shell'
      }
      if(m.hit){
        if(tree){
          const q=pick();
          if(!q)throw Error('missing city tree');
          smallHit(q,V(q.x,q.y,q.z))
        }else cutStone(V(x,y,z),m.hit,9,false);
        rn.tick(.025)
      }
      if(m.sit)Object.assign(player,{x,y:groundAt(x,z,y+.3)+.03,z,fly:false,ground:true});
      paint();
      const e=rn.stats();
      return {x,y,z,standing:player.y,tree:tree&&pick()?.dead,order:tree&&rn.propBroken('v-268.-553',6295071),
        sites:e.sites,mass:e.sourceVolume,volume:e.volume,peak:e.peak,hash:e.cells,crew:e.crew,
        y0:groundAt(x,z,y+.3),rim:bridgeTop(x,z,y+.3),wheel:contactY(x,z,y,true),
        earth:CDRoads.earth.stats(),gl:renderer.getContext().getError()}
    }
    if(m.op==='hit'){
      const results=m.xs.map(x=>smallHit(pavementAt(x,-59),V(x,.05,-59)));
      rn.tick(.025);return results
    }
    if(m.op==='cacheWrite'||m.op==='cacheBad'){
      const db=window.parkOnline.archive;
      const wrote=m.op==='cacheWrite'&&await rn.saveCache(true);
      const data=await db.read('rubble');
      if(!data?.list?.length)return [wrote,data?.format,data?.list?.length,rn.stats().archive];
      const row=data.list[0];
      if(m.op==='cacheBad'){
        row[4]='*'+row[4].slice(1);
        return await db.write('rubble',data)
      }
      return [data.list.length,...row.slice(0,4),row[4].length]
    }
    if(m.op==='cutBed'){
      const rows=[];
      for(const x of m.xs){
        const q=Peak.ray(V(x,4,-59),V(0,-1,0),11);
        const target=scanRay(V(x,1.5,-59),V(0,-1,0),11,false);
        rows.push([q?.y,paved(x,-59)?cutStone(V(x,q.y,-59),.81,3.04,true):target?.o?.terrain?smallHit(target.o,target.p,.81):null,target?.o?.type])
      }
      rn.tick(.025);return rows
    }
    if(m.op==='sparse'){
      if(m.away){
        const old=view;
        Object.assign(player,{x:-112,z:15});
        view={cam:V(-110,7,12),tar:V(-112,1,8),fov:62};
        paint();step(.77);paint();
        const far=rn.stats().sparse;
        Object.assign(player,{x:-574,z:-51});view=old;
        if(far.count)throw Error('remote small site was still drawn')
      }
      const s=state(),mat=M(),p=V(),u=V(),v=V(),w=V(),cross=V();
      let displayed=0,error=0,tall=0,instances=0;
      for(const part of SourceCut.courses(2,2,true)){
        const a=part.g.attributes.position;
        let volume=0;
        for(let i=0;i<a.count;i+=3){
          u.fromBufferAttribute(a,i);v.fromBufferAttribute(a,i+1);w.fromBufferAttribute(a,i+2);
          volume+=u.dot(cross.crossVectors(v,w))/6
        }
        for(const b of part.batches)for(let i=0;i<b.mesh.count;i++){
          b.mesh.getMatrixAt(i,mat);p.copy(part.center).applyMatrix4(mat);
          if(hypot(p.x+573,p.z+59)>13)continue;
          const y=floorAt(p.x,.08,p.z,.13);
          let low=Infinity,high=-Infinity;
          for(const c of part.corners){
            w.copy(c).applyMatrix4(mat);low=min(low,w.y);high=max(high,w.y)
          }
          error=max(error,abs(y-low));tall=max(tall,high-low);
          displayed+=abs(volume*mat.determinant());instances++
        }
      }
      return {stats:s.sparse,gl:s.gl,base:s.volume,displayed,error,tall,instances,
        originals:rubble.filter(b=>b.rigid&&b.workSite?.small&&b.life>.02).length}
    }
    if(m.op==='sit'){
      Object.assign(player,{x:-573,z:-59,y:-3.96,fly:false,ground:true});
      return state()
    }
    if(m.op==='sign')return findSign();
    if(m.op==='signState')return signState();
    if(m.op==='breakSign'){
      const o=streetSign;
      const hit=smallHit(o,V(o.x,o.y,o.z),1);
      rn.tick(.025);return hit
    }
    if(m.op==='scare'){
      const q=signState(),order=q.orders.find(r=>r[0]===m.k);
      if(!order)return false;
      const [,,,,,x,z]=order,y=groundAt(x,z,1.78);
      return rn.shoot(V(x,y+.93,z+4),V(0,0,-1),6)
    }
    if(m.op==='d6'){
      view={cam:V(-69,7,18),tar:V(-23,4,38),fov:56};
      Object.assign(player,{x:-69,y:5.3,z:18,fly:true,ground:false});paint();
      return houses[4].active
    }
    if(m.op==='punchWall'){
      const wall=houses[4].all.find(o=>o.type==='wall'&&!o.dead&&!o.interior&&o.w>2.4&&o.h>2);
      const hit=smallHit(wall,V(wall.x,wall.y,wall.z));
      rn.tick(.025);return hit
    }
    if(m.op==='d6Blast'){
      const hit=strain(V(-23,3.8,38),14,12.34);
      rn.tick(.025);return hit
    }
    if(m.op==='d6State')return {...state(),active:houses[4].active};
    if(m.op==='outside')return outside();
    if(m.op==='wing')return wing();
    if(m.op==='wingState')return wingState();
    if(m.op==='climb'){
      const s=rn.stats(),b=m.wall&&wingPoint;
      const x=b?b.x:s.peak[0],z=b?b.z:s.peak[2],floor=rn.surface(x,z,1e3,groundAt(x,z));
      Object.assign(player,{x,y:floor+.03,z,fly:false,ground:true});
      return state().stance
    }
    if(m.op==='wingShot'){
      const b=tower.lots[0],dir=wingPoint.dir;
      Online.me.gun='shell';
      // A repaired room reopens the doors and an earlier hit opens a
      // genuine hole. The next round must hit a still-solid piece of wall.
      for(const y of [3.42,1.1,8.45,14.52,21.63])for(const v of [11,6,16,-6,-11,-16]){
        const start=V(b.x-(b.w+4)*b.co-v*b.si,y,b.z-(b.w+4)*b.si+v*b.co);
        const q=scanRay(start,dir,12,false);
        if(q?.o?.parcel===b)return rn.lotHit(b,q.p,8)
      }
      return 0
    }
    if(m.op==='lot'){
      Online.me.gun='shell';return rn.lotHit(lot,V(lot.x-lot.w*lot.co,3.1,lot.z-lot.w*lot.si),8)
    }
    if(m.op==='frame')step(m.dt*.001);
    if(m.op==='state')return state();
    if(m.op==='finish'){
      ending=true;window.rubbleResult=m.ok;document.getElementById('splash').hidden=true
    }
  }
  function open(){
    ws=new WebSocket(url);
    ws.binaryType='arraybuffer';
    ws.onopen=()=>send({t:'hello',id});
    ws.onclose=()=>{if(!ending)open()};
    ws.onmessage=async e=>{
      try{
        const m=typeof e.data==='string'?JSON.parse(e.data):window.parkOnline?.motion?.readPacket?.(e.data);
        if(!m?.t)return;
        if(m.t==='probe')send({t:'return',n:m.n,result:await act(m)});
        else if(m.t.startsWith('zone.'))ZoneNet.receive(m);
        else if(m.t.startsWith('rubble.'))rn.receive(m)
      }catch(err){send({t:'error',note:err.stack||String(err)})}
    }
  }
  open();document.getElementById('splash').hidden=false
}
function client(id){
  const begin=game.indexOf('const RubbleNet='),end=game.indexOf('shoot:Crew.shoot}',begin);
  assert.ok(begin>=0&&end>begin);
  const source=game.slice(begin,end).replaceAll('performance.now()*.001','window.__rubbleTime');
  const fixture=(game.slice(0,begin)+source+game.slice(end)).replace('\n})();</script>',()=>'\n'+storage+';window.parkOnline={archive:createParkArchive()};\n('+browser+')('+JSON.stringify(id)+','+JSON.stringify(endpoint)+');\n})();</script>');
  const s=fixture.indexOf('const ZoneNet='),e=fixture.indexOf('get cells(){return cells}',s);
  assert.ok(s>=0&&e>s);
  const timed=fixture.slice(0,s)+fixture.slice(s,e).replaceAll('performance.now()','(window.__rubbleTime*1000)')+fixture.slice(e);
  const file=join(dir,id+'.html'),steps=join(dir,id+'.txt');
  writeFileSync(file,pack(timed));writeFileSync(steps,'window.rubbleResult');
  const child=spawn(process.argv[2],[file,steps,'1024','576',join(dir,'profile-'+id)],{windowsHide:true,timeout:185000});
  let out='';
  child.stdout.setEncoding('utf8');child.stdout.on('data',v=>out+=v);
  child.stderr.on('data',v=>out+=v);
  return once(child,'close').then(([code])=>{
    writeFileSync(join(dir,id+'.log'),out);
    if(code!==0||!out.includes('Check [[],0]')||!out.includes('\ntrue'))fail(Error('WebView '+id+' '+code+' '+out.slice(-360)));
    return code
  })
}
function geometry(s,n){
  assert.equal(s.gl,0);
  assert.equal(s.hole,n);
  assert.ok(Math.abs(s.sourceVolume-n*4.44)<1e-5);
  assert.ok(Math.abs(s.volume-s.sourceVolume)<.001);
  assert.ok(s.faces>0&&s.cells>0&&s.height>.1);
  for(let i=0;i<3;i++){
    const [paved,visible,y]=s.street[i];
    assert.equal(paved,i>=n);assert.equal(visible,paved);
    if(i<n)assert.ok(y<0)
  }
  assert.ok(Math.abs(s.support-s.peak[1])<.001);
  assert.ok(Math.abs(s.floor-s.wheel)<.001);
}
function equivalent(a,b){
  for(const key of ['peak','cells','height','volume','sourceVolume','street','floor','wheel','support','faces'])assert.deepEqual(a[key],b[key],key)
}
start();
const runs=['a','b'].map(client);
try{
  await Promise.all(ready.map(q=>q.promise));
  await both('setup');attach('a');attach('b');
  for(const p of players.values())Object.assign(p,{firedAt:t,firedGun:'pulse'});
  assert.deepEqual(await both('hit',{xs:[-573,-571]}),[[1,1],[1,1]]);
  assert.equal(server.sharedStats().pending,2);
  assert.equal(server.stats().sites,0);
  save('Both sent before zone.ready');
  await frames(50,125,()=>server.sharedStats().heaps===1);await frames(2);
  const initial=await both('state');
  save('Shared first contact',initial);
  assert.equal(server.sharedStats().heaps,1);
  assert.equal(server.sharedStats().approval,2);
  assert.equal(server.stats().pieces,2);
  assert.deepEqual(initial.map(s=>s.sharing.calculated).sort(),[0,1]);
  for(const s of initial)geometry(s,2);
  equivalent(...initial);
  const cell=zone.authority(-570,-54),old=cell.owner,oldEpoch=cell.epoch,other=cell.backup;
  assert.ok(old&&other&&old!==other);
  await sever(old);
  await frames(4);
  assert.equal(zone.authority(-570,-54).owner.id,old.id);
  other.firedAt=t;
  assert.deepEqual(await run(other.id,'hit',{xs:[-569]}),[1]);
  assert.equal(server.sharedStats().pending,1);
  await frames(25,125,()=>zone.authority(-570,-54)?.owner===other);
  assert.equal(zone.authority(-570,-54).owner.id,other.id);
  assert.notEqual(zone.authority(-570,-54).epoch,oldEpoch);
  const original=record().rows[0];
  server.handle(old,{t:'rubble.heap',k:original.k,s:original.s,g:original.g,e:oldEpoch,n:1,i:0,data:'AQAAAA=='});
  assert.equal(server.sharedStats().stale,1);
  await frames(40,125,()=>record().rows[0].d.length===3&&record().rows[0].mesh);await frames(2);
  const taken=await run(other.id,'state');
  save('Successor accepts third leaf',taken);
  geometry(taken,3);assert.equal(taken.sharing.calculated,1);
  await run(old.id,'setup');attach(old.id);await frames(8);
  const late=await run(old.id,'state');
  save('Late entry',late);equivalent(taken,late);assert.equal(late.sharing.calculated,0);
  t=record().rows[0].end-34000;
  other.firedAt=t;
  server.handle(other,{t:'rubble.scare',k:original.k,s:original.s});
  const paused=record().rows[0];
  assert.equal(paused.resume-t,25000);assert.equal(paused.end-t,59000);
  const diskMesh=paused.mesh;
  const written=await both('cacheWrite');
  save('Both devices saved latest confirmed geometry',written);
  for(const row of written)assert.deepEqual(row,[1,paused.k,paused.s,paused.v,paused.g,diskMesh.length]);
  assert.ok(await run('b','cacheBad'));
  const from=trace.length;
  // Close SQLite, create a new room instance and rehydrate fresh game worlds.
  t+=9000;players.clear();start();await both('setup');attach('a');attach('b');await frames(7);
  const restored=await both('state');
  save('Reopened database and room',restored);
  assert.equal(record().rows[0].mesh,diskMesh);assert.equal(record().rows[0].resume,paused.resume);
  assert.deepEqual(restored.map(q=>q.archive.hits),[1,0]);
  assert.equal(restored[0].archive.bytes,diskMesh.length);
  assert.deepEqual(trace.slice(from).filter(r=>r[3]==='rubble.pull').map(r=>r[1]),['b']);
  for(const s of restored){
    geometry(s,3);equivalent(taken,s);assert.equal(s.sharing.calculated,0);
    assert.ok(Math.abs(s.orders[0][4]-50)<2)
  }
  t=paused.end+1;await frames(3);
  const repaired=await both('state');
  save('Repaired after server restart',repaired);
  for(const s of repaired)assert.ok(!s.hole&&!s.cells&&!s.volume&&s.street.every(([a,b])=>a&&b));
  assert.equal(record().rows.length,0);
  // Below the 7.8 m³ joining threshold the physical pieces stay local.
  // A fresh client gets static cuts only. Check its actual GPU matrices,
  // not just the volume carried by the snapshot.
  const cutter=zone.authority(-570,-54).owner;
  const watcher=players.get(cutter.id==='a'?'b':'a');
  cutter.firedAt=t;cutter.firedGun='pulse';
  assert.deepEqual(await run(cutter.id,'hit',{xs:[-573]}),[1]);
  await frames(25);
  assert.ok(record().rows[0]?.mesh);
  const active=await run(cutter.id,'sparse');
  save('Sparse original physical pieces',active);
  assert.ok(active.originals>0&&!active.stats.count&&active.stats.suppressed&&!active.base);
  await sever(watcher);
  await run(watcher.id,'setup');attach(watcher.id);await frames(9);
  const visible=await run(watcher.id,'sparse');
  save('Late arrival sees sparse closed cuts',visible);
  const back=await run(cutter.id,'sparse',{away:true});
  save('Original player leaves the detail radius and returns',back);
  for(const s of [visible,back]){
    assert.ok(!s.gl&&!s.originals&&!s.base&&s.instances===s.stats.count&&s.instances>4&&s.instances<=24,JSON.stringify(s));
    assert.ok(s.error<.002&&s.tall<.291&&Math.abs(s.displayed-4.44)<.001,JSON.stringify(s))
  }
  cutter.firedAt=t;
  assert.deepEqual(await run(cutter.id,'hit',{xs:[-571]}),[1]);await frames(31);
  const joined=await both('state');save('Second hole folds sparse cuts into one shared mound',joined);
  for(const s of joined){
    geometry(s,2);assert.ok(!s.sparse.sites&&!s.sparse.count&&!s.sparse.represented)
  }
  equivalent(...joined);
  t=record().rows[0].end+1;await frames(3);
  for(const s of await both('state'))assert.ok(!s.sparse.sites&&!s.sparse.count&&!s.volume&&!s.cells&&!s.hole);
  // A second experiment removes the underlying courses, not just the
  // paving. The two clients fire into the very same cell each time.
  const xs=[-573,-571];
  for(const p of players.values())Object.assign(p,{firedAt:t,firedGun:'pulse'});
  assert.deepEqual((await both('cutBed',{xs})).flat().map(q=>q[1]),[0,0,0,0]);
  assert.deepEqual(await both('hit',{xs}),[[1,1],[1,1]]);
  await frames(4);
  for(let n=1;n<=3;n++){
    for(const p of players.values())p.firedAt=t;
    const tests=await both('cutBed',{xs});
    save('Two simultaneous soil strikes '+n,tests);
    assert.deepEqual(tests.flat().map(q=>q[1]),[1,1,1,1]);
    await frames(4)
  }
  assert.deepEqual((await both('cutBed',{xs})).flat().map(q=>q[1]),[0,0,0,0]);
  await frames(80,125,()=>record().rows[0]?.mesh);await frames(4);
  const bed=await both('state'),disk=record().rows[0];
  save('Flat paving plus 3 soil courses per cell',bed);
  equivalent(...bed);
  assert.equal(disk.d.length,8);assert.equal(disk.life,150);
  for(const s of bed){
    assert.deepEqual(s.soil,[6,2,-4,false]);assert.equal(s.hole,2);
    assert.ok(Math.abs(s.sourceVolume-32)<.001&&Math.abs(s.volume-32)<.001&&!s.gl);
    assert.equal(s.street[0][2],-4);assert.equal(s.street[1][2],-4);
    assert.ok(Math.abs(s.support-s.peak[1])<.002&&Math.abs(s.floor-s.wheel)<.001)
  }
  await both('cacheWrite');players.clear();start();await both('setup');attach('a');attach('b');
  await frames(9);const excavated=await both('sit');
  save('Two reloaded clients stand in the excavation',excavated);
  for(const s of excavated){
    equivalent(s,bed[0]);assert.deepEqual(s.soil,bed[0].soil);
    assert.ok(!s.stance[3]&&s.stance[1]<-3.8&&!s.gl);
  }
  t=disk.end+1;await frames(4);
  const filled=await both('state');
  save('Work crew restored subsurface and cleared the players',filled);
  for(const s of filled)assert.ok(s.soil[0]===0&&s.soil[1]===0&&!s.hole&&!s.volume&&!s.cells&&
    s.stance[1]>=0&&!s.stance[3]&&s.soil[3]&&!s.gl);
  assert.equal(record().rows.length,0);
  // Destruction, worker arrival, the interrupted visit and the second
  // visit all run through the actual rendered street sign and its GPU slot.
  for(const interrupt of [false,true]){
    const [sign,peer]=await both('sign');
    assert.deepEqual(sign,peer);
    for(const p of players.values())Object.assign(p,{x:sign.x+5,z:sign.z+7,firedGun:'pulse'});
    await frames(6);
    const shooter=zone.authority(sign.x,sign.z).owner;
    shooter.firedAt=t;
    assert.ok(await run(shooter.id,'breakSign'));
    await frames(4);
    const site=record().rows.find(q=>q.k===sign.k);
    assert.equal(site.end-site.born,60000);
    assert.equal(site.life,60);
    async function after(ms){
      t=site.born+ms-125;
      await frames(1);
      const states=await both('signState');
      save((interrupt?'Interrupted':'Normal')+' sign T+'+ms,states);
      for(const q of states)assert.equal(q.gl,0);
      return states
    }
    for(const q of await after(32000))assert.ok(q.dead&&!q.crew);
    for(const q of await after(43400))assert.ok(q.dead&&q.crew>0);
    if(interrupt){
      shooter.firedAt=t;
      assert.ok(await run(shooter.id,'scare',{k:sign.k}));
      const paused=record().rows.find(q=>q.k===sign.k);
      assert.equal(paused.end-site.end,25000);
      for(const q of await after(47100))assert.ok(q.dead&&!q.crew);
      for(const q of await after(61200))assert.ok(q.dead&&!q.crew);
      for(const q of await after(72700))assert.ok(q.dead&&q.crew>0)
    }
    const delay=interrupt?25000:0;
    for(const q of await after(59500+delay))assert.ok(q.dead&&q.crew);
    for(const q of await after(60050+delay))assert.ok(!q.dead&&!q.live&&!q.crew&&q.change<.001);
    assert.equal(record().rows.length,0)
  }
  assert.deepEqual(await both('d6'),[17,17]);
  for(const p of players.values())Object.assign(p,{x:-69,z:18,firedGun:'shell'});
  await frames(7);
  const team=zone.authority(-23,38);
  assert.ok(team?.backup&&team.owner!==team.backup);
  team.backup.firedAt=t;
  assert.equal(await run(team.backup.id,'punchWall'),1);
  await frames(3);
  team.backup.firedAt=t;
  assert.ok(await run(team.backup.id,'d6Blast'));
  await frames(125);await frames(6);
  const park=await both('d6State');
  const target=record().rows.find(r=>r.k==='b4');
  save('D6 office cascade initiated by observer and settled by owner',{park,missing:record().rows.filter(r=>r.k[0]!=='s'&&!r.mesh).map(r=>r.k)});
  assert.ok(target?.mesh&&server.down(4));
  for(const s of park){
    assert.ok(s.volume>500&&s.faces>500&&s.blocks>150&&!s.active&&!s.gl);
    assert.ok(Math.abs(s.floor-s.wheel)<.002&&Math.abs(s.floor-s.peak[1])<.002)
  }
  equivalent(...park);
  assert.ok(record().rows.every(q=>q.k[0]==='s'||q.mesh));
  const onOffice=await both('climb');
  save('Both stand on office rubble',onOffice);
  t=Math.max(...record().rows.map(q=>q.end))+1;
  await frames(4);
  const fixedOffice=await both('d6State');
  save('D6 all works completed',fixedOffice);
  for(const s of fixedOffice)assert.ok(!s.sites&&!s.panels&&!s.hole&&!s.volume&&!s.cells&&!s.soil[0]&&s.active===17&&!s.stance[3]&&!s.gl);
  assert.equal(record().rows.length,0);
  const [[x,z]]=await both('outside');
  for(const p of players.values())Object.assign(p,{x,z,firedGun:'shell'});
  await frames(6);
  const a=zone.authority(x,z);
  assert.ok(a?.backup);
  for(const p of [a.backup,a.owner,a.backup]){
    p.firedAt=t;
    assert.equal(await run(p.id,'lot'),1);await frames(2)
  }
  await frames(65,125,()=>record().rows[0]?.score===18&&record().rows[0]?.mesh);await frames(3);
  const outer=await both('state');
  save('Streamed parcel',outer);equivalent(...outer);
  for(const s of outer)assert.ok(s.volume>100&&s.lots.down&&s.faces>100&&!s.gl);
  t=record().rows[0].end+1;await frames(3);
  const before=await both('wing');
  save('Avenue real facade before',before);
  const b=before[0];
  assert.equal(b.key,b.target);assert.ok(b.blocked);
  for(const p of players.values())Object.assign(p,{x:b.x-44,z:b.z,firedGun:'shell'});
  await frames(6);
  const current=zone.authority(b.x,b.z);
  assert.ok(current?.backup);
  for(let i=0;i<Math.ceil(b.limit/8);i++){
    const p=i%2?current.owner:current.backup;p.firedAt=t;
    assert.equal(await run(p.id,'wingShot'),1);
    await frames(2)
  }
  await frames(7);
  const flight=await both('wingState');
  save('Cut from marked mesh spans',flight);
  for(const s of flight)assert.ok(s.lots.sheets>100&&s.lots.animationBytes>0&&s.lots.falling===1&&!s.gl);
  // Leave with a partially solved mound and hundreds of panels still in flight.
  // The backup must finish this generation before the old client returns.
  const outgoing=current.owner,backup=current.backup;
  const unfinished=record().rows[0];
  assert.ok(unfinished.score===b.limit&&!unfinished.mesh);
  await sever(outgoing);
  await frames(76,125,()=>record().rows[0]?.score===b.limit&&record().rows[0]?.mesh);await frames(3);
  assert.equal(zone.authority(b.x,b.z).owner.id,backup.id);
  const landed=record().rows[0];
  assert.ok(landed.mesh&&landed.s===unfinished.s&&landed.g===unfinished.g&&landed.end===unfinished.end);
  const afterTakeover=await run(backup.id,'wingState');
  save('In-flight wing completed by successor',{old:outgoing.id,next:backup.id,end:landed.end,afterTakeover});
  reconnect(outgoing);await frames(8);
  const collapsed=await both('wingState');
  save('Avenue landed',collapsed);
  equivalent(...collapsed);equivalent(afterTakeover,collapsed[0]);
  for(const s of collapsed){
    assert.ok(!s.target&&!s.blocked&&!s.lots.falling&&!s.lots.animationBytes&&!s.gl);
    assert.deepEqual(s.other,b.other);assert.notDeepEqual(s.parts,b.parts);
    assert.ok(Math.abs(s.sourceVolume-b.area*.193)<.01,'volume '+s.sourceVolume+' area '+b.area)
  }
  const onWing=await Promise.all([run('a','climb'),run('b','climb',{wall:true})]);
  save('Standing on street-facing tower',onWing);
  for(const s of onWing)assert.ok(!s[3]);
  // Drop a real connection one second before repairs complete, then
  // resume without resetting its local damaged wing. A sync with no
  // active site must also move the absent player outside the facade.
  const returning=players.get('b');
  t=record().rows[0].end-1000;
  await sever(returning);
  t+=1001;await frames(3);
  reconnect(returning);await frames(2);
  const rebuilt=await both('wingState');
  save('Avenue restored',rebuilt);
  for(const s of rebuilt){
    assert.equal(s.target,b.target);assert.equal(s.blocked,true);assert.ok(!s.stance[3],JSON.stringify(s.stance));
    assert.deepEqual(s.parts,b.parts);assert.deepEqual(s.other,b.other);
    assert.ok(!s.lots.bytes&&!s.lots.animationBytes&&!s.volume&&!s.cells&&!s.gl)
  }
  const moved=rebuilt.map((s,i)=>Math.hypot(s.stance[0]-onWing[i][0],s.stance[2]-onWing[i][2]));
  assert.ok(moved[1]>0&&moved.every(d=>d<51));
  // The sector host and its observer may stream the same city tile in
  // different frames. Confirm cut depth and mound volume, reload a client
  // while a hole exists and restore without lifting anyone through a deck.
  for(const [x,z,y,hit] of [[-5629.3,-8295.3,0,6.7],[-5808.8,-8446.75,6.35,5.6],
    [-4340.65,-8412.75,-6.625,2.75],[-3213.15,-6632.82,0,0]]){
    const q={x,y,z,tree:!hit};
    const before=await both('site',q);
    for(const p of players.values())Object.assign(p,{x:x+5,z:z+5,y:y+1.5,firedGun:'shell'});
    await frames(7);
    const lead=zone.authority(x,z);
    assert(lead?.backup&&lead?.owner);
    lead.backup.firedAt=t;
    await run(lead.backup.id,'earth',{...q,hit:hit||1});
    await frames(63);
    const active=await both('earth',q),jobs=record().rows;
    save('City damage on observer and owner',{q,before,active,jobs:jobs.map(j=>[j.k,j.d.length,j.life,j.mesh?.length])});
    assert(jobs.length>0&&jobs.every(j=>hit?j.k[0]==='e'&&j.mesh:j.k[0]==='v'&&j.life===60&&!j.mesh));
    const values=s=>[s.earth.columns,s.earth.drawn,s.y0,s.rim,s.wheel,s.peak,s.volume,s.mass,s.hash,s.tree,s.order];
    assert.deepEqual(values(active[0]),values(active[1]));
    for(const s of active){
      assert.equal(s.gl,0);
      if(hit){
        assert(s.earth.columns>2&&s.earth.drawn&&s.mass>7.8&&Math.abs(s.mass-s.volume)<.002);
        if(y>0)assert(s.rim==null||s.rim<y-2);
        else assert(s.y0<y-1)
      }else assert(s.tree&&s.order)
    }
    await sever(lead.backup);
    await run(lead.backup.id,'setup');
    const late=attach(lead.backup.id);
    Object.assign(late,{x:x+5,z:z+5,y:y+1.5,firedGun:'shell'});
    await run(late.id,'site',q);await frames(10);
    const loaded=await run(late.id,'earth',q);
    save('City rejoined',loaded);assert.deepEqual(values(loaded),values(active[0]));
    t=Math.min(...jobs.map(j=>j.end))-3200;await frames(3);
    const crew=await both('earth',{...q,sit:!!hit});
    for(const s of crew)assert(s.crew>0);
    t=Math.max(...jobs.map(j=>j.end))+1;await frames(4);
    const fixed=await both('earth',q);
    save('City repairs complete',{q,crew,fixed});
    assert(!record().rows.length);
    for(const s of fixed){
      assert(!s.sites&&!s.earth.columns&&!s.earth.drawn&&!s.volume&&!s.mass&&!s.gl&&!s.tree&&!s.order);
      assert.equal(s.y0,before[0].y0);
      assert.equal(s.rim,before[0].rim);
      if(hit)assert(Math.abs(s.standing-s.y0)<.11)
    }
  }
  assert.ok(!trace.some(r=>r[3]==='rubble.undo'));
  console.log('PASS simultaneous impacts before handshake, lease takeover with stale rejection, rejoin, SQLite restart, device archive hit + corruption fallback, worker pause, streamed building',
    JSON.stringify({first:initial[0].volume,third:taken.volume,meshBytes:diskMesh.length,ownerChange:[old.id,other.id],sign:[60,85],pause:25,bed:bed[0].volume,d6:park[0].volume,parcel:outer[0].volume,avenue:collapsed[0].volume,panels:flight[0].lots.sheets,moved}));
}catch(err){fail(err)}
finally{
  writeFileSync(join(dir,'evidence.json'),JSON.stringify({events,trace},null,1));
  await Promise.allSettled([...clients.keys()].map(id=>{
    const ws=clients.get(id);
    if(ws.readyState===1)ws.send(JSON.stringify({t:'probe',n:++seq,op:'finish',now:t,ok:!fault}))
  }));
  await Promise.all(runs);
  for(const ws of wss.clients)ws.terminate();wss.close();accounts?.close()
}
if(fault)throw fault;
