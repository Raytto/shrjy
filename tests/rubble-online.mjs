// Two local WebView2 instances and the shipped room module exchange real
// websocket frames over loopback. No accounts, SMS, hosted pages or saves.
// node tests/rubble-online.mjs <previewHost.exe> [--avenue|--legacy]
import {legacyClient,legacyRounds} from './legacy-peer-probe.mjs';
import {build,pack,unpack} from '../build.mjs';
import plots from '../hosting/online/rubble-avenue.mjs';
import create from '../hosting/online/rubble.mjs';
import fieldRoom from '../hosting/online/field.mjs';
import {createRequire} from 'node:module';
import {randomUUID} from 'node:crypto';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtempSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const {WebSocketServer}=createRequire(new URL('../hosting/online/package.json',import.meta.url))('ws');
const files=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'rubble');
mkdirSync(files,{recursive:true});
const dir=mkdtempSync(join(files,'live-'));
const token='/'+randomUUID();
const wss=new WebSocketServer({host:'127.0.0.1',port:0,path:token,maxPayload:65536});
await once(wss,'listening');
const endpoint='ws://127.0.0.1:'+wss.address().port+token;
const users=new Map(),trace=[],states={},runs=[];
let t=1800000,server,bytes=0,packets=0,finished=false,failure,ready=0;
const send=(p,m)=>p.sock.send(JSON.stringify(m));
const tell=(p,op,data={})=>send(p,{t:'probe',op,...data});
const each=(op,data)=>{for(const p of users.values())tell(p,op,data)};
const record=(p,m)=>{trace.push(m);send(p,m)};
server=create({clock:()=>t,players:users,send:record,broadcast(m){trace.push(m);for(const p of users.values())send(p,m)}});
// Stock is kept only in the two in-memory test avatars.
const field=fieldRoom({players:users,clock:()=>t,modules:{rubble:server},save(){},broadcast(m){trace.push(m)},notice(p,text){trace.push({t:"notice",text})},
  send(p,m){if(m.t==='field.ammo')send(p,m)}});
function stop(err){
  if(finished)return;
  finished=true;failure=err;
  if(err)console.error(err.message);
  for(const p of users.values())if(p.sock.readyState===1)tell(p,'finish',{ok:!err})
}
// Additional mode uses identical websocket and weapons, but the three
// phases focus on the shared southern meshes and the matching hit tables.
const selected=process.argv.includes('--avenue')?['a3001','a3304','a3501','a4001','a4201']:null;
let wingId=0,roundsLeft=220;
function wingStage(p,m){
  const key=selected[wingId],limit=plots[key][2],row=states[key]||={};
  function recordStage(){
    const r=row[m.op]||={};
    assert.equal(m.key,key);assert.equal(m.gl,0);
    assert.equal(r[p.id],undefined);r[p.id]=m;
    return r.a&&r.b
  }
  if(m.op==='wingBefore'){
    Object.assign(p,{x:m.x,y:m.y,z:m.z,started:true});
    if(!wingId){
      field.join(p);
      p.data.field.ammo.pulse=roundsLeft;
      send(p,{t:'field.ammo',k:'pulse',left:roundsLeft,ack:0})
    }
    assert(m.solid&&m.cast&&m.view);
    if(recordStage()){
      assert.equal(row.wingBefore.a.self,row.wingBefore.b.self);
      tell(users.get('a'),'wingFire',{limit,key})
    }
  }else if(m.op==='wingFire'){
    assert.equal(m.shots,limit,key+' fire');
    roundsLeft-=limit;
    assert.equal(p.data.field.ammo.pulse,roundsLeft,key+' ammunition');
    assert.equal(server.stats().pieces,limit,key+' contacts');
    assert.equal(trace.filter(q=>q.t==='rubble.undo').length,0,key+' real hits refused');
    each('wingDown',{key})
  }else if(m.op==='wingDown'){
    const initial=row.wingBefore[p.id];
    assert(!m.solid&&!m.cast&&m.sheets>0&&m.volume>0&&m.faces>10,key+' collapse '+JSON.stringify(m));
    assert.notEqual(initial.self,m.self);
    assert.equal(initial.other,m.other);
    assert(Math.abs(m.volume-plots[key][5])<.04,key+' mass');
    if(recordStage()){
      assert.deepEqual(row.wingDown.a.peak,row.wingDown.b.peak);
      assert.equal(row.wingDown.a.volume,row.wingDown.b.volume);
      t+=373000;server.tick(373,t);each('wingAfter',{key})
    }
  }else if(m.op==='wingAfter'){
    const initial=row.wingBefore[p.id];
    assert(m.solid&&m.cast&&!m.volume&&!m.cells&&!m.bytes,key+' incomplete repair');
    assert.equal(initial.self,m.self);assert.equal(initial.other,m.other);
    if(recordStage()){
      assert.deepEqual(server.stats(),{sites:0,pieces:0});
      console.log('Restored',key,limit,'rounds',row.wingDown.a.volume,'m3, panels',row.wingDown.a.sheets,row.wingDown.b.sheets);
      if(++wingId===selected.length)stop();
      else each('wingBefore',{key:selected[wingId]})
    }
  }
}
const legacy=process.argv.includes('--legacy')&&legacyRounds({
  users,states,server,field,trace,tell,send,each,stop,advance(){t+=373000;server.tick(373,t)}
});
let sign,clicked=false;
function probe(p,m){
  if(m.op==='failure')throw Error(m.message);
  if(legacy&&m.op.startsWith('legacy'))return legacy.handle(p,m);
  if(selected&&m.op.startsWith('wing'))return wingStage(p,m);
  if(m.op==='ready'){
    users.set(p.id,p);server.join(p);
    if(++ready===2)legacy?legacy.next():selected?each('wingBefore',{key:selected[0]}):tell(users.get('a'),'blast');
  }else if(m.op==='blast'){
    sign=m.sign;
    assert.ok(server.down(4),'natural D6 collapse was accepted');
    assert.ok(!trace.some(v=>v.t==='rubble.undo'),'room rejected a legitimate hit');
    each('settle')
  }else if(m.op==='settle'){
    states[p.id]=m.state;
    if(states.a&&states.b){
      t+=41000;server.tick(41,t);p.firedAt=t;
      for(const u of users.values())server.resume(u);
      tell(users.get('a'),'crew',{sign})
    }
  }else if(m.op==='crew'){
    clicked=m.clicked;assert.ok(m.visible>=1,'not displaying a crew at the sign');
    assert.ok(clicked,'aimed shot did not hit a worker');
    assert.equal(trace.filter(q=>q.t==='rubble.scare').at(-1)?.pause,25,'server interruption');
    t+=20100;server.tick(20.1,t);
    assert.ok(!trace.some(q=>q.t==='rubble.done'&&q.k===sign),'site repaired despite interruption');
    tell(users.get('b'),'reload')
  }else if(m.op==='reload'){
    server.join(p);tell(p,'late')
  }else if(m.op==='late'){
    states.late=m.state;
    t+=25000;server.tick(25,t);
    assert.ok(trace.some(q=>q.t==='rubble.done'&&q.k===sign),'missing sign repair');
    t+=300000;server.tick(300,t);each('restored')
  }else if(m.op==='restored'){
    states[p.id+'End']=m.state;
    if(!states.aEnd||!states.bEnd)return;
    assert.deepEqual(server.stats(),{sites:0,pieces:0});
    for(const a of [states.a,states.b,states.late]){
      assert.equal(a.active,0);
      assert.ok(a.volume>500&&a.faces>500&&a.blocks>200);
      assert.ok(Math.abs(a.volume-states.a.volume)<.001,'different volume '+a.volume+' / '+states.a.volume);
      assert.ok(Math.abs(a.walk-a.wheel)<.001&&Math.abs(a.walk-a.peak[1])<.001);
      assert.equal(a.gl,0)
    }
    for(const a of [states.aEnd,states.bEnd]){
      assert.ok(a.intact&&a.repaired&&a.active===17,'incomplete local repair');
      assert.equal(a.cells,0);assert.equal(a.panels,0);assert.equal(a.sites,0);assert.equal(a.gl,0)
    }
    each('outside')
  }else if(m.op==='outside'){
    Object.assign(p,{x:m.state.x,z:m.state.z,y:2,started:true});
    field.join(p);
    assert.equal(p.data.field.ammo.pulse,20);
    states[p.id+'LotBefore']=m.state;
    assert.ok(m.state.solid&&m.state.ray&&m.state.height>20,'missing streamed building');
    if(states.aLotBefore&&states.bLotBefore)tell(users.get('a'),'punch')
  }else if(m.op==='punch'){
    assert.equal(m.shots,18,'real client fire');
    assert.equal(p.data.field.ammo.pulse,2,'field service spent 18 initial rounds');
    states.ammoLeft=p.data.field.ammo.pulse;
    assert.equal(server.stats().pieces,18);
    each('outerDown')
  }else if(m.op==='outerDown'){
    states[p.id+'Shear']=m.shear;
    const [early,mid]=m.shear;
    assert.ok(early.sheets>50&&early.animationBytes<180000,'missing local panels');
    assert.ok(early.volume>0&&mid.volume>early.volume&&m.state.volume>mid.volume,'pile did not grow');
    assert.equal(m.state.animationBytes,0);assert.equal(m.state.sheets,0);
    states[p.id+'Lot']=m.state;
    assert.ok(!m.state.solid&&!m.state.ray&&m.state.faces>50&&m.state.down===1&&m.state.gl===0,'outer collapse');
    assert.equal(m.state.other,states[p.id+'LotBefore'].other,'another part of the tile changed');
    if(states.aLot&&states.bLot){
       tell(users.get('b'),'outerJoin')
    }
  }else if(m.op==='outerJoin'){
    server.join(p);tell(p,'outerLate')
  }else if(m.op==='outerLate'){
    const baseline=states.aLot;
    assert.deepEqual(m.state.peak,baseline.peak);
    assert.equal(m.state.volume,baseline.volume);
    assert.equal(m.state.down,1);
    states.lotCycles=m.cycles;
    for(const row of m.cycles){
      assert.equal(row.offBytes,0);assert.equal(row.offCells,0);assert.equal(row.loaded,0);
      assert.equal(row.bytes,baseline.bytes);assert.equal(row.cells,baseline.cells);
      assert.equal(row.geometry,baseline.geometry)
    }
    t+=365000;server.tick(365,t);each('outerFixed')
  }else if(m.op==='outerFixed'){
    const a=states[p.id+'LotBefore'],b=m.state;
    states[p.id+'LotAfter']=b;
    assert.equal(b.geometry,a.geometry);assert.equal(b.other,a.other);
    assert.ok(b.solid&&b.ray&&b.height===a.height,'outer collision not restored');
    assert.equal(b.bytes,0);assert.equal(b.cells,0);assert.equal(b.gl,0);
    if(p.id==='a')assert.ok(!b.trapped&&b.shift>5,'repair trapped the local player');
    if(states.aLotAfter&&states.bLotAfter){
      assert.deepEqual(server.stats(),{sites:0,pieces:0});
      tell(users.get('a'),'repeat')
    }
  }else if(m.op==='repeat'){
    assert.equal(m.rounds,40);
    assert.deepEqual(m.first,m.last,'static geometry grew during repeated repairs');
    assert.equal(m.last.invalid,0);
    assert.equal(m.last.waiting,0);
    assert.equal(m.last.cuts,0);
    states.repairCycles=m;stop()
  }
}
wss.on('connection',sock=>{
  const p={sock,data:{},hp:100,x:-23,y:1,z:38,firedAt:t};
  sock.on('message',(raw,isBinary)=>{
    if(isBinary)return;
    if(finished)return;
    try{
      const m=JSON.parse(raw);
      if(m.t==='probe'){if(!p.id)p.id=m.id;probe(p,m);return}
      if(m.t==='field.shot'){t+=310;field.handle(p,m);return}
      if(!m.t.startsWith('rubble.'))return;
      bytes+=raw.length;packets++;
      if(m.t==='rubble.scare')p.firedAt=t;
      server.handle(p,m)
    }catch(err){stop(err)}
  })
});
function browser(id,url,legacyProbe){
  capturing=true;soundOn=false;
  const rn=RubbleNet,ws=new WebSocket(url);
  ws.binaryType='arraybuffer';
  const probe=(op,details={})=>ws.send(JSON.stringify({t:'probe',op,id,...details}));
  let target,road,wall,baseline,initial,view,lastFrame=0;
  function paint(){
    const old=director;director=view;
    try{display(1/60)}finally{director=old}
  }
  function setup(){
    beginGame(false,0,true);closeSheet(false);leaveLook(false);setHour(13,true);BasinRain.choose(1);
    window.__rubbleTime=1;rn.join();
    target=houses[4];baseline=paving.size;
    road=parts.find(o=>o.streetTag&&o.streetTag.kind==='sign'&&!o.dead&&o.draw.length&&hypot(o.x+23,o.z-38)<180)
      ||parts.find(o=>o.streetTag&&!o.dead&&o.draw.length&&hypot(o.x+23,o.z-38)<180);
    wall=target.all.find(o=>o.type==='wall'&&!o.dead&&!o.interior&&o.w>2.4&&o.h>2);
    initial=wall.draw[0].m.clone();
    view={cam:V(-69,7,18),tar:V(-23,4,38),fov:56};
    Object.assign(player,{x:-69,y:5.3,z:18,fly:true,ground:false});
    paint()
  }
  function advance(count){
    const dt=.025;
    for(let i=0;i<count;i++){
      sim+=dt;window.__rubbleTime+=dt;
      Interior.flush();updateFalls(dt);runDebris(dt);runEffects(dt);Streetscape.tick(dt);rn.tick(dt)
    }
    paint()
  }
  function state(){
    const {height,peak,volume,faces,blocks,cells,panels,sites}=rn.stats();
    const rec=wall.draw[0],m=M();
    rec.B.mesh.getMatrixAt(rec.k,m);
    const delta=max(...m.elements.map((v,i)=>abs(v-initial.elements[i])));
    return {height,peak,volume,faces,blocks,cells,panels,sites,active:target.active,
      intact:!wall.dead&&!wall.falling&&delta<.001&&!road.dead&&!road.streetTag.live,
      repaired:paving.size===baseline,walk:peak?floorAt(peak[0],peak[1],peak[2]):0,
      wheel:peak?contactY(peak[0],peak[2],peak[1],true):0,gl:renderer.getContext().getError()}
  }
  let tile,building;
  function outside(){
    // The old l-33.-407 infill cell is now covered by surveyed outlines.
    // Keep the ordinary seeded high-rise path and its durable grid key.
    const x=-9744,z=-5936;
    CDRoads.update(x,z,4);
    tile=CDRoads.tiles.get(CDRoads.id(floor(x/448),floor(z/448)));
    building=tile.lots.find(b=>!b.survey&&floor(b.x/32)===-305&&floor(b.z/32)===-186);
    if(!building)throw Error('missing seeded high-rise l-305.-186 '+JSON.stringify(tile.lots.filter(b=>!b.survey&&b.office).slice(0,4).map(b=>[b.x,b.z,b.h])));
    const b=building,d=b.w+10;
    view={cam:V(b.x-d*b.co,4.7,b.z-d*b.si),tar:V(b.x,5.61,b.z),fov:71};
    Object.assign(player,{x:view.cam.x,y:3,z:view.cam.z});
    paint()
  }
  function aim(){
    const b=building,len=b.w+4;
    return scanRay(V(b.x-len*b.co,3.39,b.z-len*b.si),V(b.co,0,b.si),6,false)
  }
  function outerState(){
    const b=building,s=rn.stats(),pos=tile.mesh.geometry.attributes.position.array;
    const u=new Uint32Array(pos.buffer,pos.byteOffset,pos.length);
    let geometry=47,other=79;
    for(let i=0;i<u.length;i++){
      if(i>=b.begin&&i<b.end)geometry=Math.imul(geometry^u[i],16777619)>>>0;
      else other=Math.imul(other^u[i],16777619)>>>0
    }
    return {...s.lots,x:b.x,z:b.z,geometry,other,gl:renderer.getContext().getError(),
      trapped:!!obAt(player.x,player.y,player.z,.33,1.7),shift:hypot(player.x-b.x,player.z-b.z),
      cells:s.cells,peak:s.peak,volume:s.volume,faces:s.faces,solid:CDRoads.blocked(b.x,.11,b.z,.32,1.8,.4),
      ray:!!aim().o?.parcel,height:CDRoads.lotFloor(b.x,b.h+.12,b.z,.29)}
  }
  let muzzle,shotDir;
  const legacy=legacyProbe?.(id,(p,d)=>{
    muzzle=p;shotDir=d;view={cam:p.clone(),tar:p.clone().addScaledVector(d,5),fov:57};paint()
  });
  function frameWing(key){
    if(!muzzle){equip('pulse');FieldNet.join()}
    tile=CDPlaces.frontages.get(key);building=tile.lots[0];
    if(id==='b')budget.tier=1;
    CDRoads.update(building.x,building.z,3);
    for(const q of building.skins){
      if(q.y>2.4)continue;
      const h=max(1.71,q.y+1.22);
      for(const side of [1,-1])for(const u of [.5,.3,.7])for(const d of [4,8,12]){
        const v=V(-q.nx*side,0,-q.nz*side);
        const start=V(q.x+q.ux*q.w*u,h,q.z+q.uz*q.w*u).addScaledVector(v,-d);
        if(obAt(start.x,h-1.6,start.z,.33,1.79)||overWater(start.x,start.z))continue;
        const found=scanRay(start,v,d+.7,false);
        if(found?.o?.parcel!==building||found.d<1.3)continue;
        muzzle=start;shotDir=v;
        view={cam:start.clone(),tar:start.clone().addScaledVector(v,6),fov:57};
        Object.assign(player,{x:start.x,z:start.z,y:h-1.65});
        paint();return
      }
    }
    throw Error(key+' no clear shot')
  }
  function wingState(key){
    const a=rn.stats(),p=player;
    let self=13,other=19;
    for(const [mesh,part] of [[tile.mesh,building],[tile.close,building.near]]){
      if(!mesh)continue;
      const pos=mesh.geometry.attributes.position.array,f=new Uint32Array(pos.buffer,pos.byteOffset,pos.length);
      for(let j=0;j<f.length;j++){
        if(j>=part.begin&&j<part.end)self=Math.imul(self^f[j],16777619)>>>0;
        else other=Math.imul(other^f[j],16777619)>>>0
      }
    }
    const q=scanRay(muzzle,shotDir,16,false);
    return {key,self,other,x:p.x,y:p.y,z:p.z,gl:renderer.getContext().getError(),
      view:tile.mesh.visible,cast:q?.o?.parcel===building,solid:!building.down,
      faces:a.faces,peak:a.peak,volume:a.volume,cells:a.cells,bytes:a.lots.bytes}
  }
  function hitPlot(count=18,wing=false){
    // Exercise useAt -> fireGuard -> FieldNet.fire -> room -> rubble.lot.
    // Limit the synthetic connection to this scope. No production login.
    const before=Object.getOwnPropertyDescriptors(Online),b=building;
    if(!wing){equip('pulse');FieldNet.join()}
    const old={paused,gate,director};
    paused=false;gate='';director=null;
    try{
      Object.defineProperties(Online,{
        active:{value:true,configurable:true},connected:{value:true,configurable:true},
        // This isolated client uses ws instead of the login transport.
        // Apply its freshness and send-buffer checks to that same socket.
        canFire:{value:()=>ws.readyState===1&&ws.bufferedAmount<=65536&&performance.now()-lastFrame<=1700,configurable:true},
        me:{value:{id,hp:100,cash:50,activity:null},configurable:true}
      });
      if(wing){
        camera.position.copy(muzzle);camera.lookAt(view.tar)
      }else{
        camera.position.set(b.x-(b.w+4)*b.co,3.39,b.z-(b.w+4)*b.si);
        camera.lookAt(V(b.x,3.39,b.z))
      }
      camera.updateMatrixWorld();
      const shots=guard.shots;
      for(let i=0;i<count;i++){
        if(guard.reload>0){guard.reload=0;guard.clip=FieldNet.load(guard)}
        if(!wing){
          // Each shot starts on a different intact section of this wall.
          const u=(i%6-2.5)*1.36,y=3.39+floor(i/6)*1.26;
          camera.lookAt(V(b.x-b.w*b.co-u*b.si,y,b.z-b.w*b.si+u*b.co));
          camera.updateMatrixWorld();
          const hit=scanRay(camera.position,camera.getWorldDirection(V()),7,false);
          if(hit.o?.parcel!==b)throw Error('blocked infill shot '+i+' '+hit.o?.type)
        }
        guard.time+=.31;cool=0;useAt(W*.5,H*.5)
      }
      return guard.shots-shots
    }finally{
      Object.defineProperties(Online,before);
      paused=old.paused;gate=old.gate;director=old.director;
    }
  }
  function repeat(){
    // Rebuild the same wall and paving leaf, including the district
    // allocation index. Return them before the tick can send a local hit.
    setup();
    const rounds=40,measure=()=>{
      let invalid=0,slots=0;
      for(const batch of [stat,street])for(const cell of batch.cells.values())for(const ids of cell.tiers){
        slots+=ids.length/2;
        for(let i=0;i<ids.length;i+=2)if(batch.epoch[ids[i]]!==ids[i+1])invalid++
      }
      const s=rn.stats();
      return {slots,invalid,cuts:s.panels,waiting:s.waitingToSend,parts:parts.length,inside:target.all.length,
        holes:paving.size,buffers:[stat.size,street.size,stat.returned.length,street.returned.length]}
    };
    let first;
    for(let i=0;i<rounds;i++){
      const road=pavementAt(-72,134);
      if(!road||wall.dead)throw Error('failed to restore original hit targets');
      smallHit(wall,V(wall.x,wall.y,wall.z));smallHit(road,V(road.x,road.y,road.z));
      const sites=rn.stats();
      if(!sites.panels||sites.sites<2)throw Error('no temporary cuts');
      for(const [k] of sites.orders)rn.receive({t:'rubble.done',k,s:1});
      rn.tick(.15);
      if(!i){paint();first=measure()}
    }
    paint();return {first,last:measure(),rounds}
  }
  function fail(e){probe('failure',{message:e.stack||String(e)})}
  ws.onopen=()=>{
    try{Online.send=m=>{ws.send(JSON.stringify(m));return true};setup();probe('ready')}catch(e){fail(e)}
  };
  ws.onmessage=e=>{
    lastFrame=performance.now();
    try{
      const m=typeof e.data==='string'?JSON.parse(e.data):window.parkOnline?.motion?.readPacket?.(e.data);
      if(!m?.t)return;
      if(m.t==='field.ammo'){FieldNet.receive(m);return}
      if(m.t!=='probe'){rn.receive(m);return}
      const op=m.op;
      if(op==='legacyFrame'){
        legacy.frame(m.kind);probe(op,legacy.read())
      }else if(op==='legacyFire'){
        const shots=hitPlot(1,true);rn.tick(.05);probe(op,{shots})
      }else if(op==='legacyReturn'){
        setup();legacy.frame(m.kind,true);probe(op)
      }else if(op==='legacyCheck'||op==='legacyLate'||op==='legacyRepair'){
        advance(4);probe(op,legacy.read())
      }else if(op==='wingBefore'){
        frameWing(m.key);probe(op,wingState(m.key))
      }else if(op==='wingFire'){
        probe(op,{key:m.key,shots:hitPlot(m.limit,true)})
      }else if(op==='wingDown'){
        advance(22);const sheets=rn.stats().lots.sheets;
        advance(300);probe(op,{...wingState(m.key),sheets})
      }else if(op==='wingAfter'){
        advance(6);probe(op,wingState(m.key))
      }else if(op==='blast'){
        explodePiece(road,V(road.x+.4,road.y+.2,road.z+.14),5.9);
        smallHit(wall,V(wall.x,wall.y,wall.z));
        advance(12);strain(V(-23,3.8,38),14,12.34);advance(485);
        probe(op,{sign:'s'+floor(road.x/12)+'.'+floor(road.z/12)})
      }else if(op==='settle'){
        if(id==='b')advance(497);
        else advance(2);
        probe(op,{state:state()})
      }else if(op==='crew'){
        advance(141);
        const row=rn.stats().orders.find(q=>q[0]===m.sign);
        const x=row[5],z=row[6],y=groundAt(x,z,1.78);
        // This sign is farther than the crew rendering distance from D6.
        // Move the actual test camera and player to the worker before aiming.
        view={cam:V(x,y+1,z-3.21),tar:V(x,y+1,z),fov:55};
        Object.assign(player,{x,y,z:z-3.21});paint();advance(5);
        const clicked=rn.shoot(view.cam,V(0,0,1),3.8);
        probe(op,{clicked,visible:rn.stats().crew})
      }else if(op==='reload'){setup();probe(op)}
      else if(op==='late'||op==='restored'){advance(7);probe(op,{state:state()})}
      else if(op==='outside'){
        outside();probe(op,{state:outerState()})
      }else if(op==='punch'){
        probe(op,{shots:hitPlot()})
      }else if(op==='outerDown'){
        advance(32);const early=outerState();advance(27);const mid=outerState();advance(253);
        if(id==='a')Object.assign(player,{x:building.x,y:floorAt(building.x,2,building.z),z:building.z});
        probe(op,{state:outerState(),shear:[early,mid]})
      }else if(op==='outerJoin'){
        building=tile=null;setup();probe(op)
      }else if(op==='outerLate'){
        outside();advance(3);
        const state=outerState(),cycles=[];
        for(let i=0;i<5;i++){
          building=tile=null;CDRoads.update(-165,185,3);
          const s=rn.stats();outside();
          const a=outerState();
          cycles.push({offBytes:s.lots.bytes,offCells:s.cells,loaded:s.lots.loaded,bytes:a.bytes,cells:a.cells,geometry:a.geometry})
        }
        probe(op,{state,cycles})
      }else if(op==='outerFixed'){advance(3);probe(op,{state:outerState()})}
      else if(op==='repeat')probe(op,repeat());
      else if(op==='finish'){
        window.rubbleResult=m.ok;
        document.getElementById('splash').hidden=true;ws.close()
      }
    }catch(err){fail(err)}
  };
  // The preview host waits on this same splash flag and stops on a JS fault.
  document.getElementById('splash').hidden=false
}
const game=unpack(build());
const begin=game.indexOf('const RubbleNet='),end=game.indexOf('shoot:Crew.shoot}',begin);
assert.ok(begin>=0&&end>begin);
function client(id){
  const origin=game.slice(begin,end).replaceAll('performance.now()*.001','window.__rubbleTime').replaceAll('Online.me?.id',JSON.stringify(id));
  const fixture=(game.slice(0,begin)+origin+game.slice(end)).replace('\n})();</script>',()=> '\n('+browser+')('+JSON.stringify(id)+','+JSON.stringify(endpoint)+','+(legacy?legacyClient:'null')+');\n})();</script>');
  const file=join(dir,id+'.html'),steps=join(dir,id+'.txt');
  writeFileSync(file,pack(fixture));writeFileSync(steps,'window.rubbleResult');
  const child=spawn(process.argv[2],[file,steps,'1024','576',join(dir,'profile-'+id)],{windowsHide:true,timeout:170000});
  let out='';
  child.stdout.setEncoding('utf8');child.stdout.on('data',v=>out+=v);
  child.stderr.on('data',v=>out+=v);
  return once(child,'close').then(([code])=>{
    writeFileSync(join(dir,id+'.log'),out);
    if(code!==0||!out.includes('Check [[],0]')||!out.includes('\ntrue'))stop(Error('WebView '+id+' '+code+' '+out.slice(-360)));
    return {out,code}
  })
}
try{
  runs.push(client('a'),client('b'));
  const result=await Promise.all(runs);
  if(failure)throw failure;
  assert.ok(finished&&result.every(r=>r.code===0&&r.out.includes('Check [[],0]')&&r.out.includes('\ntrue')));
  if(legacy)console.log('PASS legacy street peers',JSON.stringify({packets,bytes,dir}));
  else if(selected)console.log('PASS southern landmark peers',JSON.stringify({packets,bytes,ammunition:220-roundsLeft,dir}));
  else console.log('PASS two-client real-time destruction, crew shot, late arrival and geometry repair',
    JSON.stringify({packets,bytes,faces:states.a.faces,volume:states.a.volume,peak:states.a.peak,parcelVolume:states.aLot.volume,ammoLeft:states.ammoLeft,tileReloads:states.lotCycles.length,repairCycles:states.repairCycles.rounds,dir}))
}finally{
  writeFileSync(join(dir,'evidence.json'),JSON.stringify({packets,bytes,states,trace},null,1));
  for(const ws of wss.clients)ws.terminate();wss.close()
}
