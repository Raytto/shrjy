import test from 'node:test';
import assert from 'node:assert/strict';
import flight,{makeFlight,interpolateRing,altitude,overPark,landingSites,parkCircle} from '../hosting/online/arena-flight.mjs';
const d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function simulation(n=30){
 let now=1937000000000;
 const players=new Map(),calls=[],events=[],hits=[];
 for(let i=0;i<n;i++)players.set(i+1,{id:i+1,slot:i,x:0,z:0,y:0,a:0,hp:100});
 const ctx={players,clock:()=>now,
   teleport(p,x,y,z,a){Object.assign(p,{x,y,z,a})},
   send(p,m){events.push([p.slot,m])},broadcast(m){events.push([-1,m])}
 };
 const game=flight(ctx,{alive:p=>p.hp>0,damage:(p,n)=>{p.hp-=n;hits.push([p.slot,n])},landed:p=>calls.push(p.slot)});
 const tick=ms=>{now+=ms;game.tick(ms/1000,now)};
 const send=(p,op,props={})=>game.handle(p,{t:'arena.flight',op,...props},now);
 game.start('夜航 03',now);
 return {players:[...players.values()],calls,events,hits,game,tick,send,clock:ctx.clock}
}
test('lost jump / open acknowledgements are recovered privately without advancing or restarting a fall',()=>{
 const {players,events,send,clock,tick}=simulation(2);
 const p=players[1];
 tick(2200);send(p,'jump');const jump=clock();tick(870);
 const before={...p};
 send(p,'jump',{retry:1});
 const [to,m]=events.at(-1);
 assert.equal(to,p.slot);assert.equal(m.jump,jump);assert.equal(m.y,before.y);
 assert.deepEqual(p,before);
 for(let i=0;i<30;i++)send(p,'jump',{retry:1});
 tick(700);send(p,'open');const open=clock();tick(900);
 send(p,'open',{retry:1});
 const ack=events.at(-1);
 assert.equal(ack[0],p.slot);assert.equal(ack[1].open,open);
 for(const k of ['jump','open']){
   const replies=events.filter(([,e])=>e.t==='arena.flight.'+k);
   assert.deepEqual(replies.map(([to])=>to),[-1,p.slot])
 }
});
test('1,000 seeded flights stay inside the park, safe circles nest and permit outrunning the wall',()=>{
 const targets=new Set();
 for(let i=0;i<1000;i++){
   const {route,zones}=makeFlight(i,40000);
   for(const t of [route.start,route.until])assert.ok(d(overPark(route,t),parkCircle)<parkCircle.r);
   for(const phase of zones){
     const {from,to,begin,end}=phase,travel=d(from,to);assert.equal(phase.dmg,2);
     assert.ok(travel+to.r<=from.r+1e-6);
     assert.ok((travel+from.r-to.r)/((end-begin)/1000)<5.67);
     assert.ok(d(interpolateRing(phase,begin),from)<.001);
     assert.ok(d(interpolateRing(phase,end),to)<.001)
   }
   const final=zones.at(-2);
   assert.equal(final.end-40000,20*60*1000);
   assert.equal(final.to.r,20);
   const a=landingSites.findIndex(p=>d(p,final.to)<.01);
   assert.notEqual(a,-1);targets.add(a);
   assert.equal(zones.at(-1).to.r,0)
 }
 assert.equal(targets.size,landingSites.length);
 assert.deepEqual(makeFlight('west',45),makeFlight('west',45));
});
test('airliner route, manual jumps, canopy deployment, midair sync and forced landing recover all 30',()=>{
 const {players,calls,events,hits,game,tick,send,clock}=simulation();
 const a=players[0],b=players.at(-1),oldX=a.x;
 assert.ok(players.every(p=>game.airborne(p)&&p.arenaPlane));
 const plan=events[0][1];
 assert.equal(plan.crew.length,30);
 tick(10000);assert.notEqual(a.x,oldX);
 send(a,'jump');send(a,'jump');tick(3200);
 assert.ok(a.y<b.y&&a.y>200);
 send(a,'open');tick(300);send(a,'open');
 assert.equal(events.filter(([,m])=>m.t==='arena.flight.open').length,1);
 const x=a.x,z=a.z;
 send(a,'drift',{x:x-2,z,a:1});assert.equal(a.x,x-2);
 send(a,'drift',{x:x-200,z,a:1});assert.equal(a.x,x-2);
 send(a,'drift',{x:NaN,z,a:0});send(a,'land',{x,z,a:0,y:0});assert.equal(calls.length,0);
 game.sync(a);
 const state=events.at(-1)[1];
 assert.equal(state.crew.length,30);
 assert.equal(state.crew[0].jump,clock()-3500);
 assert.equal(state.self.y,a.y);
 while(a.y>1)tick(100);
 send(a,'land',{x:a.x,z:a.z,a:0,y:.08});send(a,'land',{x:a.x,z:a.z,a:0,y:.08});
 assert.deepEqual(calls,[0]);assert.ok(!a.arenaPlane);
 tick(42000);assert.equal(calls.length,30);assert.equal(new Set(calls).size,30);
 assert.ok(players.every(p=>!game.airborne(p)&&!p.arenaPlane));
 assert.equal(events.filter(([,m])=>m.t==='arena.flight.jump').length,30);
 assert.equal(hits.length,0);
 game.clear();assert.deepEqual(game.circle(clock()),parkCircle)
});
test('descent is continuous, deterministic and bounded when a client stops streaming',()=>{
 const {route}=makeFlight(0,5000);
 for(const t of [.35,2.8,4.1,5.65,8,18]){
   let prev=316;
   for(let i=0;i<380;i++){
     const y=altitude(route,5000,5000+t*1000,5000+i*100);
     assert.ok(y<=prev&&prev-y<6.1);prev=y
   }
   assert.ok(prev<0)
 }
});
test('outside damage is bounded by the match clock and ignores eliminated players',()=>{
 const {players:[a,b,c],hits,game,tick,clock}=simulation(3);
 tick(81000);
 a.x=6000;c.x=6000;c.hp=0;b.x=parkCircle.x;b.z=parkCircle.z;
 tick(1000);tick(50);tick(50);
 assert.deepEqual(hits,[[0,2]]);
 tick(1000);
 assert.deepEqual(hits,[[0,2],[0,2]]);
 tick(1200000-83100);assert.equal(game.circle(clock()).r,20);
 Object.assign(b,game.circle(clock()));
 const hp=b.hp;
 tick(1000);assert.equal(hp,b.hp);
 tick(59000);assert.equal(game.circle(clock()).r,0);
 assert.equal(b.hp,hp-2);
 game.clear();tick(1000);assert.equal(b.hp,hp-2)
});
test('old sockets cannot land a replaced slot, and clear resets a match in midair',()=>{
 const {players:[a,b],calls,game,tick,send}=simulation(2);
 send({...a},'jump');tick(1800);assert.equal(a.y,b.y);
 b.hp=0;tick(500);assert.equal(b.arenaPlane,false);
 send(b,'jump');game.clear();
 assert.equal(a.arenaPlane,false);tick(100000);
 assert.deepEqual(calls,[])
});
test('29 bot participants fan out from a northbound jet to distinct safe spots with bounded glide speeds',()=>{
 const {players,events,calls,game,tick,send,clock}=simulation(30);
 for(const p of players.slice(1))p.bot=true;
 game.start(3434,clock());
 const {route}=events.at(-1)[1];
 assert.ok(overPark(route,route.start).z>overPark(route,route.until).z);
 const positions=players.map(p=>({...p}));
 for(let i=0;i<780;i++){
   if(i===100)send(players[0],'jump');
   tick(100);
   for(const p of players.slice(1)){
     const prior=positions[p.slot];
     assert.ok(d(p,prior)<=4.05,'bot movement exceeded flight speed');
     assert.ok(p.y<=prior.y+.1);
     Object.assign(prior,p)
   }
 }
 assert.equal(calls.length,30);
 assert.equal(new Set(players.slice(1).map(p=>p.x+'_'+p.z)).size,29);
 assert.ok(players.every(p=>!game.airborne(p)&&!p.arenaPlane));
 assert.equal(events.filter(([,m])=>m.t==='arena.flight.jump').length,30)
});
