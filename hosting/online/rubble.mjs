// Transient public works, shared by the entire lobby. Only the stable addresses
// of damaged components cross the wire. There is no physics loop per shard.
import {sceneDamage} from './scene-damage.mjs';
import buildings from './rubble-map.mjs';
import shared from './rubble-shared.mjs';
import avenue from './rubble-avenue.mjs';
import footprintCenter from './rubble-footprints.mjs';

// Keep late projectile and knock-on collapse budgets explicit. Movement
// validation and ammunition accounting live in room.mjs and field.mjs.
const SHOT_WINDOW=15_000, DRIVING_GRACE=3_000, CASCADE_WINDOW=18_000;
const SHOT_REACH=280, CONTACT_REACH=52, CASCADE_REACH=96;
const SITE = /^([spev])(-?\d{1,4})\.(-?\d{1,4})$/;
const wing=k=>typeof k==='string'&&Object.hasOwn(avenue,k)?avenue[k]:null;
const INFILL=/^l(-?\d{1,4})\.(-?\d{1,4})$/;
// Old journals use an unsuffixed grid address. A measured building never
// reuses it, even where a new outline sits on the former plot centre.
const SURVEY=/^l-?\d{1,3}\.-?\d{1,3}\.[a-z0-9]{2}$/;
function lotAddress(k,x,z,hit){
  if(typeof k!=='string'||k.length>13||!metre(x)||!metre(z)||!Number.isInteger(hit)||hit<0)return false;
  const w=wing(k);
  if(w)return x===w[0]&&z===w[1]&&hit<w[3]*1048576;
  if(hit>=5120)return false;
  if(SURVEY.test(k)){
    const b=footprintCenter(k);
    return !!b&&x===b[0]&&z===b[1]
  }
  const a=INFILL.exec(k);
  return !!a&&k==='l'+Number(a[1])+'.'+Number(a[2])&&x>=-17200&&x<=37800&&z>=-30500&&z<=20500&&
    Math.abs(x-Number(a[1])*32-16)<=2.06&&Math.abs(z-Number(a[2])*32-16)<=2.06
}
const LOT_DAMAGE=sceneDamage.lotPower,MAX_DAMAGE=Math.max(...Object.values(LOT_DAMAGE));
const BLOCK = /^b(\d{1,4})$/;
const MAX_SITES = 384, MAX_IDS = 40000, MAX_BATCH = 320;
const failures = 511; // Interior cell detached as a unit
const metre = n => Number.isFinite(n) && Math.abs(n) <= 37806;
const dist = (x,z,p) => Math.hypot(x-p.x,z-p.z);
const round = n => Math.round(n*20)/20;

function address(k) {
  if(typeof k!=='string'||k.length>13)return;
  const named=BLOCK.exec(k);
  if(named){
    const i=Number(named[1]),b=buildings[i];
    if(!b||k!=='b'+i)return;
    const [x,z,r,levels,n,cells]=b;
    return {x,z,r,n:n*65,levels,cells,h:b[10],life:180};
  }
  const a=SITE.exec(k);
  if(!a)return;
  const i=Number(a[2]),j=Number(a[3]);
  if(k!==a[1]+i+'.'+j)return;
  const x=i*12+6,z=j*12+6;
  if(a[1]==='p'){
    if(x< -2126||x>1086||z< -4886||z>1886)return;
    return {x,z,r:10,n:144,life:105};
  }
  if(a[1]==='e'||a[1]==='v'){
    // Only 12 m sites overlapping the playable city. A verge address
    // is a stable 28-bit prop key. Earth uses 36 cells per layer, four
    // courses at grade and in each of two bores, plus four bridge decks.
    if(x+6<=-17200||x-6>=37800||z+6<=-30500||z-6>=20500)return;
    return a[1]==='v'?{x,z,r:10,n:2**28,life:60}:{x,z,r:10,n:576,life:105};
  }
  return {x,z,r:10,n:128*65,life:60};
}
function anchor(k) {
  if(typeof k!=='string'||k.length>13)return;
  const a=wing(k);
  if(a)return {x:a[0],z:a[1],r:a[4],loss:a[2],volume:a[5]};
  if(SURVEY.test(k)){
    const b=footprintCenter(k);
    return b?{x:b[0],z:b[1],r:b[2],survey:true}:undefined
  }
  const m=INFILL.exec(k);
  if(!m)return address(k);
  if(k!=='l'+Number(m[1])+'.'+Number(m[2]))return;
  return {x:Number(m[1])*32+16,z:Number(m[2])*32+16,r:24}
}
function validId(id,b) {
  if(!Number.isSafeInteger(id))return false;
  if(id>=0)return id<b.n;
  if(!b.cells||-id>b.cells*512)return false;
  const uid=(-1-id)%512;
  return uid<=318||uid===failures;
}
function fall(f,b) {
  if(!Array.isArray(f)||f.length!==4||!b.levels)return;
  const [level,angle,speed,secondary]=f;
  if(!Number.isInteger(level)||level<0||level>=b.levels||
    !Number.isFinite(angle)||Math.abs(angle)>3.16||
    !Number.isFinite(speed)||speed<.92||speed>1.08||
    !(secondary===1||secondary===0))return;
  return [level,angle,speed,secondary];
}

// All timing is computed from the server clock. A new player receives relative
// seconds, so a different wall clock or a suspended tab cannot prolong a job.
export default function create(ctx){
  const jobs=new Map(),limits=new WeakMap(),chain=new WeakMap(),driving=new WeakMap(),scared=new WeakMap();
  const clock=ctx.clock||Date.now,lotShots=new WeakMap();
  let revision=0,total=0,checkAt=0;
  const world=shared(ctx,jobs,anchor,accepted,reject);
  revision=world.restore();
  for(const j of jobs.values()){
    total+=j.d.size;
    ctx.school?.observe(j,anchor(j.k),j.d)
  }
  function stamp(j,now){
    return {...world.stamp(j),k:j.k,s:j.s,v:j.v,x:j.x,z:j.z,life:j.life,left:Math.max(0,(j.end-now)/1000),
      pause:Math.max(0,(j.resume-now)/1000)};
  }
  function snapshot(p,j,now){
    const head={t:'rubble.break',...stamp(j,now),initial:1};
    if(j.cuts?.length)head.cuts=j.cuts;
    let d=[];
    for(const id of j.d){
      d.push(id);
      if(d.length===MAX_BATCH){ctx.send(p,{...head,d});d=[]}
    }
    if(d.length)ctx.send(p,{...head,d});
    // Later failures can bring down a lower storey. Keep their directions
    // separate so the upper rubble doesn't move for a late arrival.
    for(const f of j.f)ctx.send(p,{...head,f});
    world.spread(p,j,true);
  }
  // Restore the normal walking balance once if a rebuilt wing would
  // overlap the player's capsule. Keep the room's movement cap, timestamp,
  // direction checks, driver rules and correction path unchanged.
  function clearCredit(k,score){
    const w=wing(k);
    if(!w||jobs.has(k)||score!==w[2])return;
    for(const p of ctx.players.values()){
      if(!p.started||p.ws?.readyState!==1||p.disconnected||p.hidden||!(p.hp>0)||p.ride||
         p.transit||p.activity||!Number.isFinite(p.allow)||p.allow>=52.5||
         !Number.isFinite(p.y)||dist(w[0],w[1],p)>w[4])continue;
      for(const [x,z,rx,rz,c,s,base,top,disk] of w[6]){
        if(p.y+.39>=top||p.y+1.66<=base)continue;
        const u=p.x-x,v=p.z-z;
        const dx=Math.max(0,Math.abs(u*c+v*s)-rx),dz=Math.max(0,Math.abs(v*c-u*s)-rz);
        if(disk?u*u+v*v<(rx+.32)**2:dx*dx+dz*dz<.32**2){
          p.allow=52.5;break
        }
      }
    }
  }
  function finish(j){
    const {k,s,score}=j;
    total-=j.d.size;jobs.delete(k);
    world.publish(revision,{t:'rubble.done',k,s},k[0]==='a'?()=>clearCredit(k,score):undefined);
  }
  function chainSource(p,x,z,now){
    const records=chain.get(p);
    return !!records?.some(q=>now<q.until&&dist(x,z,q)<=q.r);
  }
  function contact(p,now){
    if(p.ride?.seat===0)driving.set(p,now);
    return now-(driving.get(p)??-Infinity)<=DRIVING_GRACE;
  }
  function admit(p,now,count){
    let lim=limits.get(p);
    if(!lim){lim={at:now,budget:5600,denied:-Infinity};limits.set(p,lim)}
    lim.budget=Math.min(5600,lim.budget+Math.max(0,now-lim.at)*1.5);
    lim.at=now;
    const cost=65+count;
    if(lim.budget<cost)return false;
    lim.budget-=cost;
    return true;
  }
  function reject(p,k,now){
    const j=jobs.get(k);
    const lim=limits.get(p);
    if(j&&lim&&now-lim.denied<600)return;
    ctx.send(p,{t:'rubble.undo',k,s:j?.s??0});
    if(j){if(lim)lim.denied=now;snapshot(p,j,now)}
  }
  function breakAt(p,m,now,proof){
    const {k,x,z,d=[],f}=m,b=address(k);
    if(!b||!metre(x)||!metre(z)||!Array.isArray(d)||d.length>MAX_BATCH||!d.length&&!f)return;
    const newFall=f?fall(f,b):null;
    let j0=jobs.get(k);
    if(j0&&j0.end<=now){finish(j0);j0=null}
    const near=dist(x,z,proof);
    const shot=proof.at-proof.shot>=0&&proof.at-proof.shot<=SHOT_WINDOW;
    const cascade=proof.chain||chainSource(p,x,z,now);
    const allowed=cascade||(shot&&near<=SHOT_REACH)||(proof.car&&near<=CONTACT_REACH);
    // A circular reach check alone accepts coordinates from an adjacent
    // square. Only allow the half-step used by the 5 cm wire quantizer.
    if((k[0]==='e'||k[0]==='v')&&Math.max(Math.abs(x-b.x),Math.abs(z-b.z))>6.026)
      return reject(p,k,now);
    if(!admit(p,now,d.length)||!allowed||dist(x,z,b)>b.r+1||f&&!newFall||
      (newFall&&(d.length||!cascade&&!j0?.d.size))||d.some(id=>!validId(id,b)))return reject(p,k,now);
    let j=jobs.get(k);
    if(!j){
      if(jobs.size>=MAX_SITES)return reject(p,k,now);
      j={s:++revision,v:0,k,x:round(x),z:round(z),life:b.life,end:now+b.life*1000,
        born:now,resume:0,interruptions:0,d:new Set(),f:[]};
    }
    const ids=[...new Set(d.filter(id=>!j.d.has(id)))];
    if(k[0]==='p'||k[0]==='e'){
      const seen=new Set(j.d);
      for(const id of ids){
        if(id<432&&id%144>=36&&!seen.has(id-36))return reject(p,k,now);
        seen.add(id)
      }
    }
    const lower=newFall&&(!j.f.length||j.f.at(-1)[0]>newFall[0]);
    if(total+ids.length>MAX_IDS||j.d.size+ids.length>12000)return reject(p,k,now);
    if(newFall&&!lower){
      // Resolve concurrent predictions using the first accepted fall.
      return reject(p,k,now);
    }
    if(!ids.length&&!lower){
      // Explicit receipt closes the sender's prediction without rebroadcasting.
      world.receipt(p,{t:'rubble.break',...stamp(j,now),same:1,rid:m.rid});
      return;
    }
    if(lower){
      j.f.push(newFall);j.life=360;
      const list=(chain.get(p)||[]).filter(q=>q.until>now).slice(-15);
      const height=buildings[Number(k.slice(1))][10]||0;
      list.push({x:b.x,z:b.z,r:b.r+Math.max(CASCADE_REACH,height+36),until:now+CASCADE_WINDOW});
      chain.set(p,list)
    }
    if((k[0]==='p'||k[0]==='e')&&ids.some(id=>id<432&&id%144>=36))j.life=150;
    j.g=++j.v;j.mesh=j.upload=null;
    for(const id of ids)j.d.add(id);
    total+=ids.length;
    // Each fresh impact buys time for work. A chronic troublemaker cannot
    // keep a site out of service indefinitely by grazing it once per minute.
    j.end=Math.max(j.end,Math.min(now+j.life*1000,j.born+j.life*2000));
    jobs.set(k,j);
    ctx.school?.observe(j,b,ids,now);
    world.publish(revision,{t:'rubble.break',...stamp(j,now),d:ids,f:lower?newFall:undefined,by:p.id,rid:m.rid});
  }
  // Validate again after zone review. A 32 m cell can now contain several
  // independent footprints, each with a centre fixed by the published data.
  function lot(p,m,now,proof,power){
    const {k,x,z,hit}=m;
    if(!lotAddress(k,x,z,hit))return;
    const w=wing(k),limit=w?w[2]:sceneDamage.lotLimit,unit=w?536870912:8192;
    const {gun,shot,at}=proof;
    if(!Object.hasOwn(LOT_DAMAGE,gun)||!(at-shot>=0&&at-shot<2500)||
      (lotShots.get(p)??-Infinity)>=shot||!(proof.edge||dist(x,z,proof)<=SHOT_REACH)||!admit(p,now,1))return;
    const credit=power??m.power??LOT_DAMAGE[gun];
    if(!Number.isSafeInteger(credit)||credit<1||credit>MAX_DAMAGE)return;
    let j=jobs.get(k);
    if(j&&j.end<=now){finish(j);j=null}
    if((j?.score??0)>=limit||total>=MAX_IDS)return;
    if(!j){
      if(jobs.size>=MAX_SITES)return;
      j={s:++revision,v:0,k,x:round(x),z:round(z),life:180,born:now,
         score:0,resume:0,interruptions:0,d:new Set(),f:[]};
      jobs.set(k,j)
    }
    lotShots.set(p,shot);
    // All rooms use whole damage points above the intact face address.
    j.score=Math.min(limit,j.score+Math.min(credit,LOT_DAMAGE[gun]));
    const id=j.score*unit+hit;
    // A façade UV cannot distinguish two rooms behind each other. Keep
    // the original address for old readers and attach only the in-bounds
    // point of an accepted field action (never client supplied cut data).
    let cuts;
    const q=proof.point;
    if(q&&q.shot===shot&&Number.isFinite(q.y)&&q.y>=-60&&q.y<1400&&
       dist(x,z,q)<=anchor(k).r+4){
      const cut=[j.score,Math.round(q.x*50),Math.round(q.y*50),Math.round(q.z*50)];
      (j.cuts??=[]).push(cut);cuts=[cut]
    }
    j.d.add(id);j.g=++j.v;j.mesh=j.upload=null;total++;
    if(j.score===limit){
      j.life=360;
      if(w)ctx.modules?.life?.collapse?.(k,w[6])
    }
    j.end=Math.max(j.end??0,Math.min(now+j.life*1000,j.born+j.life*2000));
    ctx.school?.observe(j,anchor(k),[id],now);
    world.publish(revision,{t:'rubble.break',...stamp(j,now),d:[id],...(cuts&&{cuts}),by:p.id,rid:m.rid})
  }
  function scare(p,m,now){
    const j=jobs.get(m.k);
    if(!j||m.s!==j.s||now<j.resume||now>=j.end||
      j.end-now>j.life*340||j.interruptions>=5||
      p.absorbed||ctx.ward?.inside(p)||ctx.school?.inside(p)||!(now-p.firedAt>=0&&now-p.firedAt<=3500)||!(dist(j.x,j.z,p)<=360))return;
    if(scared.get(p)===p.firedAt)return;
    scared.set(p,p.firedAt);j.v++;
    const delay=j.life>=180?40000:25000;
    j.resume=now+delay;j.interruptions++;j.end+=delay;
    ctx.school?.observe(j,anchor(j.k),j.d,now);
    world.publish(revision,{t:'rubble.scare',...stamp(j,now),by:p.id});
  }
  function warded(p,m,now){
    if(!ctx.school?.damage(p,m,anchor(m.k))&&!(ctx.ward?.active&&ctx.ward.damage(p,m,anchor(m.k))))return false;
    reject(p,m.k,now);return true
  }
  function accepted(p,m,proof,now,power){
    // Zone receipts may have been in flight when the grid was locked.
    if(warded(p,m,now))return;
    if(m.t==='rubble.break')breakAt(p,m,now,proof);
    else lot(p,m,now,proof,power)
  }
  function clean(now){
    for(const j of jobs.values())if(j.end<=now)finish(j);
    world.flush(now,revision,true)
  }
  return {
    join(p){
      const now=clock();clean(now);
      for(const j of jobs.values())if(j.end>now)snapshot(p,j,now);
    },
    resume(p){
      const now=clock();clean(now);
      const live=[...jobs.values()].filter(j=>j.end>now);
      ctx.send(p,{t:'rubble.sync',live:live.map(j=>[j.k,j.s,j.v])});
      for(const j of live)snapshot(p,j,now);
    },
    // With no observers only process elapsed repair deadlines and
    // outstanding transactions. No worker, vehicle or terrain ticks.
    idle(t){
      if(t<checkAt)return;
      checkAt=t+1000;
      world.tick(t,revision);clean(t)
    },
    leave(){world.flush(clock(),revision,true)},
    disconnect(){world.flush(clock(),revision,true)},
    tick(dt,now){
      world.tick(now,revision);
      if(now<checkAt)return;
      checkAt=now+250;
      for(const p of ctx.players.values())if(p.ride?.seat===0)driving.set(p,now);
      for(const j of jobs.values())if(now>=j.end)finish(j);
    },
    handle(p,m){
      if(!p||p.hp<=0)return;
      const now=clock();
      if(m?.t==='rubble.break'||m?.t==='rubble.lot'){
        const {k,x,z,d,f,hit}=m;
        if(m.rid!=null&&!Number.isSafeInteger(m.rid))return;
        const centre=anchor(k);
        if(!metre(x)||!metre(z)||!centre)return;
        if(m.t==='rubble.break'){
          const b=address(k);
          if(!b)return;
          if(d!=null&&(!Array.isArray(d)||d.length>MAX_BATCH||d.some(id=>!validId(id,b)))||
             f&&!fall(f,b)||!d?.length&&!f)return reject(p,k,now)
        }else if(!lotAddress(k,x,z,hit))return;
        if(warded(p,m,now))return;
        // A warehouse's centroid can be >280 m away even at point-blank
        // range. Keep its canonical address for zone routing and journals.
        // The only alternate proof is field.fire's range-checked impact,
        // inside this lot's published envelope, never a client override.
        const q=p.firedPoint;
        const edge=m.t==='rubble.lot'&&centre.r>40&&dist(x,z,p)>SHOT_REACH&&
          !!q&&q.shot===p.firedAt&&!p.absorbed&&dist(q.x,q.z,p)<=240&&dist(x,z,q)<=centre.r;
        world.submit(p,m,{edge,point:m.t==='rubble.lot'?q:null,at:now,x:p.x,z:p.z,shot:p.absorbed?undefined:p.firedAt,gun:p.firedGun,
          car:contact(p,now),chain:chainSource(p,x,z,now)},now)
      }else if(m?.t==='rubble.scare')scare(p,m,now);
      else if(m?.t?.startsWith?.('rubble.'))world.handle(p,m,now,revision);
    },
    levels(index){
      return Number.isInteger(index)?(jobs.get('b'+index)?.f.at(-1)?.[0]??buildings[index]?.[3]):undefined
    },
    wingDown(k){const w=wing(k),j=w&&jobs.get(k);return !!j&&j.score>=w[2]&&j.end>clock()},
    // Query a whole legacy street object, not its neighbours or a chip.
    // Client street grids reserve 65 addresses per member of a 12 m cell.
    streetPieceDown(x,z,index){
      if(!metre(x)||!metre(z)||!Number.isInteger(index)||index<0||index>=128)return false;
      const j=jobs.get('s'+Math.floor(x/12)+'.'+Math.floor(z/12));
      return !!j&&j.end>clock()&&j.d.has(65*index)
    },
    down(index){return jobs.get('b'+index)?.f.at(-1)?.[0]===0},
    sharedStats:world.metrics,
    stats(){return {sites:jobs.size,pieces:total}}
  };
}
