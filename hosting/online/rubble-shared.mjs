// The room owns the write lease, durable receipt and deadline. It does
// not run the fragment solver, height field, collisions or a pile tick.
import {createHash} from 'node:crypto';
import {sceneDamage} from './scene-damage.mjs';
import {sameBuildings} from './old-footprints.mjs';
import courtyardPrior from './courtyard-prior.mjs';
import buildings from './rubble-map.mjs';
const PART=16384,MAX_PARTS=16,MAX_PENDING=384;
const CATALOG='chengdu-south-3';
// Keep the catalog and structural handles stable. Only the hit location
// and cached pile of a moved home are spatial, not its wall or deck IDs.
function earlier(k){
  return k?.[0]==='b'?courtyardPrior.get(Number(k.slice(1))):null
}
function shiftImpact(k,old,x,z){
  const b=buildings[Number(k.slice(1))];
  const [X,Z,r,,,,w,d,c,s]=old;
  const u=((x-X)*c-(z-Z)*s)*b[6]/w,v=((z-Z)*c+(x-X)*s)*b[7]/d;
  const cap=Math.min(1,(b[2]-.1)/Math.max(.1,Math.hypot(u,v)));
  const at=(q,h)=>Math.round((q+cap*h)*20)/20;
  return [at(b[0],u*b[8]+v*b[9]),at(b[1],v*b[8]-u*b[9])]
}
function moveBuilding(k){
  const index=Number(k.slice(1));
  if(!Number.isInteger(index)||k!=='b'+index)return null;
  const span=sameBuildings.find(([l,h])=>l<=index&&index<=h);
  return span?'b'+(index+span[2]):null
}
// A changed wall layout cannot reuse another building's component numbers.
// Keep the other sites and their remaining repair deadlines, including
// the pre-2.5 unversioned transition below, without renumbering twice.
function convert(k,x,z,anchor,legacy){
  if(typeof k!=='string')return null;
  if(legacy)k=migrated(k,x,z,s=>anchor(moveBuilding(s)));
  if(!k)return null;
  if(k[0]==='b'){
    const id=moveBuilding(k),previous=earlier(id);
    const b=previous?{x:previous[0],z:previous[1],r:previous[2]}:anchor(id);
    return b&&Math.hypot(x-b.x,z-b.z)<=b.r+1.05?id:null
  }
  if(k[0]==='a')return Number(k.slice(1))<3000?k:null;
  if((z>=1800&&x>=-2650&&x<1120)||(z>=-4880&&x>=21600)||
     (x>4310&&x<6130&&z> -1790))return null;
  if(k[0]==='l'&&(z>1800||x>1080&&z>-4850))return null;
  return k
}
// Two decommissioned pavilions were removed between b1756 and b1759.
// An unversioned transition save may already use the new IDs: compare
// impact coordinates against both real footprints before moving a row.
function migrated(k,x,z,anchor){
  if(typeof k!=='string')return null;
  if(k[0]==='b'){
    const index=Number(k.slice(1));
    if(index<1757||index>1782||!Number.isInteger(index))return k;
    const matches=key=>{const a=anchor(key);return a&&Math.hypot(x-a.x,z-a.z)<=a.r+1.05};
    if(matches(k))return k;
    const key='b'+(index-2);
    return index>=1759&&matches(key)?key:null
  }
  // Furniture indices inside the retired footprint no longer identify
  // the same objects. A fresh visit will rebuild those few cells.
  if(k[0]==='s'&&x>=-117&&x<=112&&z>=-4982&&z<=-4718)return null;
  return k
}
const range=(v,lo,hi)=>Number.isSafeInteger(v)&&v>=lo&&v<=hi;
const BASE64=/^[a-zA-Z0-9+/]+={0,2}$/;

// Bounded wire validation only. The block is a sorted list of local grid
// addresses, solid volume and the owner's resolved contact heights.
function validPack(body,j,c){
  if(typeof body!=='string'||body.length%4||body.length>PART*MAX_PARTS||!BASE64.test(body))return false;
  const kind=j.k[0];
  if(kind==='s'||kind==='v'||!c)return false;
  const building=kind==='b',road=kind==='p'||kind==='e';
  const reach=c.r+(building?c.h+64:road?14:18);
  // The -1 m tag denotes a terrain-following deposit inside a low road.
  const inside=(dx,dz,deck)=>(range(deck,building?1908:2048,building?2048+(c.h+19)*10:2048)||
    kind==='e'&&deck===2038)&&
    Number.isFinite(dx+dz)&&dx*dx+dz*dz<=reach*reach;
  const b=Buffer.from(body,'base64');
  if(b.toString('base64')!==body)return false;
  let loose=0,solid=0,height=0;
  let i=0;
  const read=()=>{
    let n=0,k=1;
    while(i<b.length&&k<=2**42){
      const v=b[i++];n+=k*(v&127);
      if(v<128)return n;
      k*=128
    }
    return NaN
  };
  if(read()!==1||!range(read(),0,1))return false;
  const small=read();
  if(!range(small,0,160))return false;
  for(let q=0;q<small;q++){
    const x=read()/1000-33000-c.x,z=read()/1000-33000-c.z,deck=read(),w=read();
    if(!inside(x,z,deck)||!range(w,1,8000000))return false;
    loose+=w
  }
  const count=read();
  if(!range(count,0,20000))return false;
  let at=0;
  for(let q=0;q<count;q++){
    const step=read();at+=step;
    const x=at%1024-512,z=Math.floor(at/1024)%1024-512,deck=Math.floor(at/1048576);
    const w=read(),h=read();
    if(!range(step,q?1:0,2**34)||!inside(x*1.55,z*1.55,deck)||
       !range(w,1,2**40)||!range(h,0,(building?256:road?16:64)*1e6))return false;
    solid+=w;height+=h
  }
  // The centimetre payload and resolved micrometre heights must account
  // for the same mass, allowing half a unit of rounding per vertex.
  if(i!==b.length||Math.abs(height*1.55**2-solid)>2*count+2||loose>7800200)return false;
  if(road){
    let amount=0;
    for(const id of j.d){
      const layer=id>=432?0:id%144;
      amount+=layer<36?4440000:layer<72?3560000:4000000
    }
    if(amount!==solid+loose)return false
  }
  if(kind==='a'&&j.score===c.loss&&Math.abs(c.volume-(solid+loose)/1e6)>.09)return false;
  if((kind==='l'&&j.score<sceneDamage.lotLimit||kind==='a'&&j.score<c.loss)&&solid+loose>j.score*63000+100)return false;
  return true
}

// The persisted record remains explicit. Only the already-confirmed downlink
// uses the negotiated short form, including signed, ordered address runs.
// Do not sort IDs: the local collapse replay uses the original strike order.
export function compactBreak(m){
  if(m.t!=='rubble.break'||!m.shared||!m.d?.length||m.initial||m.same||m.cuts)return m;
  const ids=m.d,runs=[];
  for(let i=0;i<ids.length;){
    let end=i+1;
    const step=ids[end]-ids[i];
    if(Math.abs(step)===1)while(end<ids.length&&ids[end]-ids[end-1]===step)end++;
    if(end-i>=4){runs.push([ids[i],step*(end-i)]);i=end}
    else runs.push(ids[i++])
  }
  return {t:m.t,b:[m.k,m.s,m.v,m.x,m.z,m.life,m.left,m.pause,m.g,m.has,m.by,m.rid,m.f,runs]}
}
function commitToPeers(ctx,m){
  if(!m)return;
  if(m.t!=='rubble.break'||!m.d?.length||!m.shared||!ctx.players?.size)return ctx.broadcast(m);
  let compact,legacy;
  for(const p of ctx.players.values()){
    if(p.zVersion===2)ctx.send(p,compact??=JSON.stringify(compactBreak(m)));
    else ctx.send(p,legacy??=JSON.stringify(m))
  }
}
export default function shared(ctx,jobs,anchor,accepted,deny){
  const clock=ctx.clock||Date.now,pending=new Map(),commits=[],asks=new WeakMap();
  const zone=()=>ctx.modules?.zone;
  const area=k=>{const c=anchor(k);return c&&zone()?.authority(c.x,c.z)};
  let seq=0,next=0,dirty=false,retry=0,saved=0,approval=0,stale=0;
  function restore(){
    const data=ctx.loadWorld?.('rubble');
    if(!data||data.format!==2||!Array.isArray(data.rows))return 0;
    const now=clock(),legacy=!data.catalog,old=legacy||data.catalog==='chengdu-north-2';
    if(old)dirty=true;
    let total=0;
    for(const row of data.rows){
      if(!row||typeof row!=='object')continue;
      const {s,v,g,x,z,end,born,life,resume,interruptions,d,f,score,mesh}=row;
      const k=old?convert(row.k,x,z,anchor,legacy):row.k;
      if(end<=now){dirty=true;continue}
      const centre=anchor(k);
      if(!centre||!Number.isFinite(x+z+end+born+life+resume)||!Array.isArray(d)||!Array.isArray(f)||
        d.length>12000||total+d.length>40000||jobs.size>=384||jobs.has(k))continue;
      // No transfer of legacy cracks or cached piles to a different address.
      if(centre.survey&&(x!==centre.x||z!==centre.z||!range(score,1,sceneDamage.lotLimit)||
         f.length||!d.length||d.some(id=>!range(id,8192,score*8192+5119)||id%8192>=5120))){
        dirty=true;continue
      }
      const j={k,s,v,g,x,z,end,born,life,resume,interruptions,d:new Set(d),f,score,mesh:null};
      const prior=!data.yardLayout&&earlier(k);
      // Legacy rows have only face IDs. Do not move a world-space aperture
      // when a survey is replaced or a home moves to another courtyard.
      if(!old&&!prior&&(k[0]==='l'||k[0]==='a')&&Array.isArray(row.cuts)&&row.cuts.length<=d.length){
        const step=k[0]==='a'?536870912:8192;
        const hits=new Set(d.map(id=>Math.floor(id/step)));
        j.cuts=row.cuts.filter(c=>Array.isArray(c)&&c.length===4&&c.every(Number.isSafeInteger)&&
          range(c[0],1,score)&&range(c[2],-3000,70000)&&
          Math.hypot(c[1]/50-x,c[3]/50-z)<=centre.r+4.05&&hits.delete(c[0]))
      }
      if(prior){
        [j.x,j.z]=shiftImpact(k,prior,x,z);
        dirty=true
      }else if(mesh&&validPack(mesh,j,centre))j.mesh=mesh;
      else if(mesh)dirty=true;
      jobs.set(k,j);total+=j.d.size
    }
    return data.revision||0
  }
  // A single small transaction covers the burst from a blast. No confirmed
  // public change is sent until SQLite has synchronously saved the journal.
  function flush(now,revision,force=false){
    if(!dirty)return true;
    if((now<next&&!force)||now<retry)return false;
    const rows=[];
    for(const j of jobs.values()){
      const {k,s,v,g,x,z,end,born,life,resume,interruptions,d,f,score,mesh}=j;
      if(j.record?.v!==v||j.record?.mesh!==mesh){
        const falls=Object.freeze(f.map(a=>Object.freeze([...a])));
        j.record=Object.freeze({k,s,v,g,x,z,end,born,life,resume,interruptions,
          d:Object.freeze([...d]),f:falls,score,mesh,
          ...(j.cuts?.length&&{cuts:Object.freeze([...j.cuts])})})
      }
      rows.push(j.record)
    }
    if(ctx.saveWorld){
      try{ctx.saveWorld('rubble',{format:2,catalog:CATALOG,yardLayout:1,revision,rows});saved++}
      catch{retry=now+750;console.warn('rubble checkpoint delayed');return false}
    }
    next=now+66;dirty=false;
    for(const fn of commits.splice(0))fn();
    return true
  }
  function publish(revision,m,after){
    if(!ctx.saveWorld){
      commitToPeers(ctx,m);
      after?.();return
    }
    dirty=true;
    commits.push(()=>{commitToPeers(ctx,m);after?.()});
    flush(clock(),revision)
  }
  function receipt(p,m){
    if(dirty&&ctx.saveWorld)commits.push(()=>ctx.send(p,m));
    else ctx.send(p,m)
  }
  function stamp(j){
    return zone()?{shared:1,g:j.g||0,has:j.mesh?1:0}:{}
  }
  function spread(p,j,check=false){
    if(!j.mesh)return;
    const head={t:'rubble.heap',k:j.k,s:j.s,g:j.g};
    if(check&&p.zones){
      if(j.hashAt!==j.v){
        j.hashAt=j.v;
        j.hash=createHash('sha256').update(JSON.stringify([CATALOG,j.k,j.s,j.v,j.g,j.mesh])).digest('hex')
      }
      return ctx.send(p,{...head,v:j.v,has:1,ver:CATALOG,hash:j.hash,bytes:j.mesh.length,via:p.wire?1:0})
    }
    const c=anchor(j.k),near=Math.hypot(p.x-c.x,p.z-c.z)<(c.r||0)+395;
    if(!near&&area(j.k)?.owner!==p)return ctx.send(p,{...head,has:1});
    const n=Math.ceil(j.mesh.length/PART);
    for(let i=0;i<n;i++)ctx.send(p,{...head,i,n,data:j.mesh.slice(i*PART,(i+1)*PART)})
  }
  function ingest(p,m,j,now,revision){
    if(!j||j.end<=now||j.s!==m.s||j.g!==m.g)return;
    if(m.t==='rubble.pull'){
      if(!j.mesh||dirty)return;
      const last=asks.get(p)||0;
      if(now-last<35)return;
      asks.set(p,now);spread(p,j);return
    }
    const a=area(m.k);
    if(!a||a.owner!==p||a.epoch!==m.e||p.disconnected||p.hidden){stale++;return}
    if(j.mesh)return;
    if(!range(m.n,1,MAX_PARTS)||!range(m.i,0,m.n-1)||typeof m.data!=='string'||m.data.length>PART)return;
    if(!m.i)j.upload={e:m.e,g:m.g,parts:m.n,at:now,rows:[]};
    const u=j.upload;
    if(!u||u.g!==m.g||u.e!==m.e||u.rows.length!==m.i||m.n!==u.parts||now-u.at>9000)return;
    u.rows.push(m.data);
    if(u.rows.length!==m.n)return;
    j.upload=null;
    const data=u.rows.join('');
    if(!validPack(data,j,anchor(j.k)))return;
    j.mesh=data;
    publish(revision,null,()=>{
      if(jobs.get(j.k)===j&&j.mesh===data)for(const q of ctx.players.values())spread(q,j,!!q.wire)
    })
  }
  function route(task,now){
    const {m,n}=task,a=area(m.k);
    if(!a?.owner||a.owner.disconnected||a.owner.hidden)return;
    if(task.e===a.epoch&&task.owner===a.owner&&now-task.last<730)return;
    task.e=a.epoch;task.owner=a.owner;task.last=now;
    ctx.send(a.owner,{t:'rubble.review',n,e:a.epoch,key:a.key,k:m.k,x:m.x,z:m.z,
      d:m.d,f:m.f,hit:m.hit,gun:task.proof.gun})
  }
  function submit(p,m,proof,now){
    if(!zone())return accepted(p,m,proof,now);
    const c=anchor(m.k);
    if(!c||!Number.isFinite(m.x)||!Number.isFinite(m.z)||
       Math.hypot(m.x-c.x,m.z-c.z)>(c.r||0)+3||
       !proof.chain&&!proof.edge&&Math.hypot(m.x-p.x,m.z-p.z)>283||
       !proof.chain&&!proof.car&&!(now-proof.shot>=0&&now-proof.shot<=15000))return deny(p,m.k,now);
    const a=area(m.k);
    if(m.e!=null){
      if(!a||a.owner!==p||a.epoch!==m.e||p.hidden||p.disconnected){
        stale++;return deny(p,m.k,now)
      }
      return accepted(p,m,proof,now)
    }
    // A very long building may extend out of every player's centre cell
    // subscription. Only a room-proven impact may be credited here, at
    // the room's damage value. The first owner still projects the heap.
    if(!a&&proof.edge&&!p.hidden&&!p.disconnected)
      return accepted(p,m,proof,now,sceneDamage.lotPower[proof.gun]);
    if(pending.size>=MAX_PENDING)return deny(p,m.k,now);
    const task={p,m,n:++seq,proof,started:now,last:0};
    pending.set(task.n,task);route(task,now)
  }
  function review(p,m,now){
    const q=pending.get(m.n);
    if(!q)return;
    const a=area(q.m.k);
    if(a?.owner!==p||p!==q.owner||m.e!==q.e||m.e!==a.epoch||p.hidden||p.disconnected){
      stale++;return
    }
    pending.delete(m.n);
    if(m.ok!==1)return deny(q.p,q.m.k,now);
    approval++;
    accepted(q.p,q.m,q.proof,now,m.power)
  }
  function tick(now,revision){
    for(const [id,q] of pending){
      if(now-q.started>3600){
        pending.delete(id);deny(q.p,q.m.k,now)
      }else route(q,now)
    }
    flush(now,revision)
  }
  function handle(p,m,now,revision){
    if(m.t==='rubble.reviewed')review(p,m,now);
    else if(m.t==='rubble.heap'||m.t==='rubble.pull')ingest(p,m,jobs.get(m.k),now,revision)
  }
  return {restore,flush,publish,receipt,spread,stamp,submit,handle,tick,
    metrics(){return {pending:pending.size,saved,approval,stale,heaps:[...jobs.values()].filter(j=>j.mesh).length}}}
}
