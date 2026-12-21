import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import field from '../hosting/online/field.mjs';
import {patrol} from '../hosting/online/patrol.mjs';

const source=readFileSync(new URL('../src/online/patrol.js',import.meta.url),'utf8');
const start=1800000000000,kinds={web:[55,2.55,1.12,10]};
const actor=(slot,x=4,z=5)=>({slot,id:slot+1,x,y:0,z,a:0,hp:80,cash:0,started:true,ws:true,nextSpawn:Infinity,
  data:{field:{ammo:{pulse:0},armor:0,hp:80}},invuln:0});
const monster=()=>({id:8100,kind:'web',x:4,y:0,z:4,hp:55,hit:0,at:start,until:start+120000,swing:start});
function client({me=actor(0),peer,nodeHits=true,arena=false,blocked=()=>false,send=()=>{}}={}){
 const peers=new Map(peer?[[peer.id,peer]]:[]),cell={mine:true,epoch:9,members:[]};
 const Online={me,peers,arena,cityLink:!arena,nodeHits,connected:true,serverNow:start};
 const unit={id:8100,kind:'web',owner:0,epoch:9,tx:4,ground:0,tz:4,stop:0};
 const moves=[],clock=()=>Online.serverNow-start;
 const make=runInNewContext(source+'\ncreateHunt',{
   ...Object.fromEntries(['abs','round','hypot','min','max','sin','cos','atan2'].map(k=>[k,Math[k]])),
   clamp:(x,a,b)=>Math.max(a,Math.min(x,b)),performance:{now:clock},Online,obAt:blocked,
   ZoneNet:{ready:true,lease:()=>cell},floorAt:()=>0
 });
 const hunt=make(()=>[unit],(type,m)=>{
   const row=JSON.parse(JSON.stringify({t:'field.'+type,...m}));moves.push(row);send(row);return true
 });
 hunt.setup({kinds});hunt.update(1);
 return {unit,cell,moves,hunt,tick(ms){Online.serverNow=start+ms;hunt.tick()}}
}

// Actual browser patrol logic, field handlers, attack settlement and view
// fanout. The fixture supplies a fixed lease, synthetic clock and sockets.
function street({nodeHits=true,other=false,count=60}={}){
 const players=new Map(Array.from({length:count},(_,i)=>[i+1,actor(i,42+i,4)]));
 const owner=players.get(1),target=players.get(other?count:1);
 Object.assign(target,{x:4,z:5});Object.assign(owner,{nodeHits,meshCity:true});
 let at=start,packets=0,bytes=0;
 const cell={owner,epoch:9},hurts=[],views=[];
 const ctx={players,clock:()=>at,save(){},notice(){},broadcast(){},modules:{zone:{authority:()=>cell}},
   send(p,m){
     if(m.t==='field.hurt')hurts.push([at-start,p.slot,m.amount,m.hp]);
     if(m.t!=='field.s')return;
     packets++;bytes+=Buffer.byteLength(JSON.stringify(m));
     if(p===owner){views.push([at-start,m]);pilot.hunt.update(m.targets,m.targetsHi)}
   }};
 const api=ctx.modules.field=field(ctx),n=monster();
 api.creatures.set(n.id,n);
 const pilot=client({me:{...owner},peer:other?{...target}:null,nodeHits,send:m=>api.handle(owner,m)});
 function advance(ms){at=start+ms}
 function frame(ms){advance(ms);api.tick(.1,at)}
 function move(ms){advance(ms);pilot.tick(ms)}
 return {api,ctx,players,cell,n,owner,target,pilot,views,hurts,frame,move,stats:()=>({packets,bytes})}
}

test('stationary contact preserves every client attempt and actual wound, while 60 nearby views stay quiet',t=>{
 function run(nodeHits){
   const s=street({nodeHits});
   for(let ms=0;ms<=8000;ms+=4){
     if(ms%100===0)s.frame(ms);
     if(ms%156===0)s.move(ms)
   }
   assert.equal(s.owner.huntSeq,52);
   assert.equal(s.n.at,start+51*156);
   assert(s.views.every(([at,m],i)=>!i||at-s.views[i-1][0]<=1000));
   return s
 }
 const legacy=run(false),modern=run(true);
 assert.deepEqual(modern.pilot.moves,legacy.pilot.moves);
 assert.deepEqual(modern.hurts,legacy.hurts);
 assert.deepEqual(modern.hurts,Array.from({length:5},(_,i)=>[i*1716,0,14,80-14*(i+1)]));
 assert.equal(modern.n.credit,legacy.n.credit);
 assert.equal(modern.n.swing,legacy.n.swing);
 assert.equal(legacy.stats().packets,41*60);
 assert(modern.stats().bytes<legacy.stats().bytes*.35);
 t.diagnostic(JSON.stringify({fieldSnapshots:{legacy:legacy.stats(),delegated:modern.stats()}}))
});

test('a remote slot 59 uses local contact, even if the last room checkpoint is outside melee range',()=>{
 for(const nodeHits of [false,true]){
   const s=street({other:true,nodeHits});
   s.target.z=17;s.target.y=4; // eligible for pursuit, too far for a legacy hit
   s.frame(0);s.move(0);
   assert.equal(s.views[0][1].targetsHi,1<<29);
   assert.equal(s.pilot.moves[0].list[0][6],59);
   assert.equal(s.target.hp,nodeHits?66:80)
 }
});

test('only negotiated street contacts sample close walls, endpoints and vertical clearance',()=>{
 for(const [nodeHits,arena,expect] of [[true,false,-1],[false,false,0],[true,true,0]]){
   for(const obstacle of ['wall','endpoint','height']){
     const me=actor(0);
     if(obstacle==='height')me.y=3.01;
     const pilot=client({me,nodeHits,arena,blocked:(x,y,z)=>obstacle==='wall'?z>4.2&&z<4.8:obstacle==='endpoint'&&z===5});
     pilot.tick(0);
     assert.equal(pilot.moves[0].list[0][6],expect,obstacle)
   }
 }
 const me=actor(0);me.y=3;
 const pilot=client({me});pilot.tick(0);
 assert.equal(pilot.moves[0].list[0][6],0)
});

test('pursuit, hit stun and loss of lease still give the same motion stream',()=>{
 const trace=nodeHits=>{
   const me=actor(0,4,14),pilot=client({me,nodeHits});
   for(let i=0;i<30;i++){
     if(i===2)pilot.unit.stop=start+5*156;
     if(i===6)pilot.cell.mine=false;
     if(i===8)pilot.cell.mine=true;
     if(i===12)me.x+=1.5;
     pilot.tick(i*156)
   }
   assert.equal(pilot.moves.length,25);
   assert.equal(pilot.moves[0].list[0][6],-1);
   assert.equal(pilot.moves.at(-1).list[0][6],0);
   return pilot.moves
 };
 assert.deepEqual(trace(true),trace(false))
});

test('slot reuse, revoked grants, hit flashes and monster removal refresh live views',()=>{
 const s=street({other:true,count:3}),replacement=actor(2);
 s.frame(0);
 s.players.set(3,replacement);
 s.move(0);
 assert.equal(replacement.hp,80);
 s.frame(200);s.move(312);
 assert.equal(replacement.hp,66);
 s.n.hp=35;s.n.hit=start+345;s.frame(400);
 assert.deepEqual(s.views.at(-1)[1].units[0].slice(6,8),[35,true]);
 replacement.z=80;
 s.frame(600);
 assert.equal(s.n.huntLo,0);
 assert.equal(s.views.at(-1)[1].units[0][7],false);
 s.frame(2020);
 s.api.handle(s.owner,{t:'field.move',seq:s.owner.huntSeq+1,list:[[s.n.id,9,4,0,4,0,2]]});
 assert.equal(replacement.hp,66);
 s.api.creatures.delete(s.n.id);s.frame(2220);
 assert.equal(s.views.at(-1)[1].units.length,0)
});

test('lethal contact settles once, then stale rows cannot remove hospital protection',()=>{
 for(const nodeHits of [false,true]){
   const s=street({nodeHits,other:true,count:3});
   let rescues=0;
   s.target.hp=s.target.data.field.hp=14;
   s.ctx.teleport=(p,x,y,z,a)=>{rescues++;Object.assign(p,{x,y,z,a});return true};
   s.frame(0);s.move(0);
   assert.deepEqual(s.hurts,[[0,2,14,0]]);
   assert.equal(rescues,1);
   assert.equal(s.target.hp,80);
   assert(s.target.invuln>start+1700);
   s.move(1716); // still holding the old target in the requesting client
   assert.equal(s.hurts.length,1);
   assert.equal(rescues,1);
   s.frame(1800);
   assert.equal(s.views.at(-1)[1].targets,0)
 }
});

// Exercise exact cooldown boundaries and hostile or stale rows separately
// from the browser's 156 ms cadence. The test never supplies damage values.
function fixture({city=true,nodeHits=true}={}){
 const n=Object.assign(monster(),{huntEpoch:9,huntLo:7,huntHi:0});
 const a=Object.assign(actor(0),{nodeHits}),b=actor(1),c=Object.assign(actor(2),{nodeHits});
 const cell={owner:a,epoch:9},players=new Map([a,b,c].map(p=>[p.id,p])),hits=[],checks=[];
 const ctx={players,modules:{zone:{authority:()=>cell},field:{huntTarget:()=>true}},
   ward:{hit:()=>false}};
 const api=patrol(ctx,{city,kinds,creatures:new Map([[n.id,n]]),free:p=>p.hp>0&&!p.activity,
   life:{protectedNow:p=>p.safe,hurt:(q,amt,from,at)=>hits.push([at-start,q.slot,amt])},
   street:{blocked:()=>{checks.push('blocked');return false},visible:()=>{checks.push('visible');return true}}});
 function move(ms,{owner=cell.owner,seq=(owner.huntSeq||0)+1,slot=1,e=cell.epoch,x=n.x,y=n.y,z=n.z,a=0}={}){
   api.update(owner,{seq,list:[[n.id,e,x,y,z,a,slot]]},start+ms)
 }
 return {n,a,b,c,move,hits,checks,cell,ctx}
}
test('duplicate poses still spend command numbers; new targets, turns, movement, leases and due hits advance',()=>{
 const {n,a,c,move,hits,checks,cell}=fixture();
 move(0);assert.equal(n.seq,1);
 move(156);assert.equal(n.seq,1);assert.equal(a.huntSeq,2);
 move(200,{seq:2,x:4.1});assert.equal(n.x,4);
 move(312,{slot:2});assert.equal(n.seq,3);
 move(468,{slot:2,a:.001});assert.equal(n.seq,4);
 move(624,{slot:2,a:.001,x:4.001});assert.equal(n.seq,5);
 cell.owner=c;cell.epoch++;
 move(780,{owner:a,e:9,slot:2,x:4.05});assert.equal(n.x,4.001);
 move(936,{slot:2,a:.001});assert.equal(n.seq,1);assert.equal(n.from,10);
 move(1700);assert.equal(hits.length,1); // still the old epoch's mask
 n.huntEpoch=10;
 move(1701);move(3400);move(3401);
 assert.deepEqual(hits,[[0,1,14],[1701,1,14],[3401,1,14]]);
 assert.deepEqual(checks,[])
});
test('no delegation for legacy streets or arena, even when a player advertises support',()=>{
 for(const mode of [{city:false},{nodeHits:false}]){
   const {move,n,b,checks,hits}=fixture(mode);
   b.z=15;move(0);assert.equal(hits.length,0);
   b.z=5;move(156);move(312);
   assert.equal(n.seq,3);
   assert.deepEqual(checks,['blocked','visible']);
   assert.deepEqual(hits,[[156,1,14]])
 }
});
test('a contact never overrides eligibility, protection, anti-replay or motion limits',()=>{
 const {move,n,a,b,ctx,hits}=fixture();
 move(0,{owner:b});move(1,{e:8});move(2,{x:30});move(3,{y:10});
 move(4,{slot:1.5});move(5,{slot:60});move(6,{slot:-1});
 n.huntLo=1;move(7);n.huntLo=7;
 b.ride={id:2};move(8);b.ride=null;
 b.activity='race';move(9);b.activity=null;
 b.hp=0;move(10);b.hp=80;
 b.safe=true;move(11);b.safe=false;
 b.mobGrace=start+13;move(12);
 ctx.ward.hit=()=>true;move(13);ctx.ward.hit=()=>false;
 n.stop=start+15;move(14);move(15,{seq:a.huntSeq});
 assert.equal(hits.length,0);
 move(15);move(1714);move(1715);
 assert.deepEqual(hits,[[15,1,14],[1715,1,14]])
});
