import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {maltSites} from '../hosting/online/malt-sites.mjs';
import {malt} from '../hosting/online/malt.mjs';
import {boardSite,onBoardRoad} from '../hosting/online/boards-site.mjs';
import {fishingWater} from '../hosting/online/fishing-water.mjs';
import createRubble from '../hosting/online/rubble.mjs';

const source=readFileSync(new URL('../src/gameplay/malt-motion.js',import.meta.url),'utf8');
const motion=Function(source+'\nreturn MaltMotion')(),{sites,price}=maltSites();
const run=(q,op,seconds=1,hz=60)=>{
 for(let i=0;i<Math.round(seconds*hz);i++)motion.tick(q,op,1/hz);
 return q
};
test('seeded park carts agree on the map, on the wire and off the road',()=>{
 assert.equal(price,5);
 const packed=Function('return ('+maltSites.toString()+')()')();
 assert.deepEqual(packed,maltSites());
 assert.ok(sites.length>=5);
 assert.equal(sites.length,new Set(sites.map(q=>q.id)).size);
 for(const p of sites){
   assert.equal(Math.hypot(p.s,p.c),1);
   for(let i=0;i<=8;i++){
     const a=i*Math.PI*.25,r=i===8?0:3,x=p.x+r*Math.sin(a),z=p.z+r*Math.cos(a);
     const site=boardSite({x,z:z+1.85,y:0,a:0},{x,z,y:0});
     assert.equal(site.error,'ground','cart not reserved '+p.id);
     assert(!onBoardRoad(x,z)&&!fishingWater(x,z),'wet or on a road '+p.id)
   }
 }
});
test('viscosity falls, spans lengthen and repeated folds return to a compact ball',()=>{
 const q=motion.create();
 run(q,'twist',.55);const first=q.speed;
 run(q,'pull',.7);const gap=q.gap,load=q.load,slack=q.excess;
 run(q,'');assert(q.gap<gap&&q.gap>.15&&q.excess>slack);
 for(let i=0;i<12;i++){
   run(q,'twist',1);assert(q.gap<.049&&q.speed>first&&q.pulls===i+1);
   run(q,'pull',.7);assert(q.gap>gap&&q.load<load&&q.gap<.5)
 }
 assert(q.angle>95&&q.turns>14);run(q,'eat');assert.equal(q.bite,1)
});
test('idle syrup never kneads itself and spring motion is stable at low FPS',()=>{
 const a=run(motion.create(),'',10,10),b=run(motion.create(),'',10,120);
 assert.equal(a.work,0);assert.equal(a.pulls,0);
 for(const op of ['pull','twist','pull','','twist','pull']){
   run(a,op,1,20);run(b,op,1,120);
   for(const k of ['gap','excess','work','speed'])assert(Math.abs(a[k]-b[k])<1e-6,k)
 }
});
test('the curve stays attached and obeys the specified length, even on uneven sticks',()=>{
 const curve=Array.from({length:65},()=>({}));
 for(const span of [.016,.041,.25,.481])for(const dy of [-.052,0,.045])for(const extra of [0,.002,.016,.07]){
   motion.sag(curve,span,dy,extra);
   assert.deepEqual(curve[0],{u:0,y:0});assert.deepEqual(curve.at(-1),{u:1,y:dy});
   let sum=0;
   for(let i=1;i<curve.length;i++){
     const a=curve[i-1],b=curve[i];
     assert(b.u>a.u&&b.y<=b.u*dy+.00001);
     sum+=Math.hypot((b.u-a.u)*span,b.y-a.y)
   }
   assert(Math.abs(sum-Math.hypot(span,dy)-extra)<.00038);
   if(extra&&dy===0)assert(curve[32].y<0)
 }
});
function fixture(){
 let clock=17000000,req=0,expense=0,issue;
 const sent=[],players=new Map(),location=sites[0];
 const add=(id=1)=>{
   const p={id,started:1,hp:100,x:location.x+location.s*2,z:location.z+location.c*2,y:0,cash:11,data:{}};
   players.set(p.id,p);return p
 };
 const ctx={players,modules:{},clock:()=>clock,send:(p,m)=>sent.push(m),save(){},broadcast(){},
   buyMalt(p,cost,next){
     assert.equal(cost,5);
     if(issue)return issue;
     if(p.cash<cost)return 'funds';
     expense++;p.cash-=cost;p.data.malt=next
   }};
 let api=malt(ctx);
 const call=(p,t,fields={})=>{
   const n=sent.length;
   api.handle(p,{t:'malt.'+t,site:location.id,req:++req,flavor:'green',...fields});
   return sent.length>n?sent.at(-1):null
 };
 return {ctx,add,call,expense:()=>expense,wait:(ms=700)=>{clock+=ms},error:s=>{issue=s},
   disconnect:p=>api.disconnect(p),reload:()=>{api=malt(ctx)}}
}
test('a private ticket charges exactly once, even on a lost reply and a server restart',()=>{
 const f=fixture(),p=f.add(),peer=f.add(2),{ticket}=f.call(p,'quote');
 assert(ticket);
 assert.equal(f.call(peer,'buy',{ticket}).why,'expired');
 assert.equal(f.call(p,'buy',{ticket,flavor:'silver'}).why,'flavor');
 assert.equal(f.call(p,'buy',{ticket,price:-50,amount:-50,id:peer.id}).cash,6);
 for(let i=0;i<9;i++)assert.equal(f.call(p,'buy',{ticket,flavor:'red'}).flavor,'green');
 assert.equal(f.expense(),1);assert.equal(peer.cash,11);
 f.disconnect(p);f.reload();
 assert.equal(f.call(p,'quote').ticket,ticket);
 f.call(p,'end',{ticket});assert.equal(f.call(p,'buy',{ticket}).why,'expired');
 f.wait();
 const next=f.call(p,'quote');
 assert(next.ticket!==ticket);
 assert.equal(f.call(p,'buy',{ticket:next.ticket}).cash,1);
 f.call(p,'end',{ticket});assert(!p.data.malt.done);
 f.call(p,'end',{ticket:next.ticket});f.wait();
 assert.equal(f.call(p,'buy',{ticket:f.call(p,'quote').ticket}).why,'funds');
 assert.equal(f.expense(),2)
});
test('stale sockets, invalid approach, outstanding rides and expired orders cannot pay',()=>{
 const f=fixture(),p=f.add();
 for(const bad of [{x:p.x+6},{z:NaN},{y:4},{ride:{}},{hp:0},{started:0},{activity:'mahjong'},{hidden:10},{transit:true}]){
   const orig={...p};Object.assign(p,bad);
   assert.equal(f.call(p,'quote').why,'away');
   for(const k of Object.keys(bad))p[k]=orig[k]
 }
 assert.equal(f.call(p,'quote',{site:0}).why,'away');
 let {ticket}=f.call(p,'quote');
 assert.equal(f.call(p,'quote').why,'slow');
 f.wait(91000);assert.equal(f.call(p,'buy',{ticket}).why,'expired');
 ticket=f.call(p,'quote').ticket;f.error('storage');
 assert.equal(f.call(p,'buy',{ticket}).why,'storage');
 f.error();assert.equal(f.call(p,'buy',{ticket}).why,'expired');
 f.wait();ticket=f.call(p,'quote').ticket;
 const other=f.add();
 assert.equal(f.call(p,'buy',{ticket}),null);
 assert.equal(f.call(other,'buy',{ticket}).why,'expired');
 assert.equal(f.expense(),0)
});
test('damage after the quote blocks only that cart until the street repair deadline',()=>{
 const f=fixture(),p=f.add(),rubble=f.ctx.modules.rubble=createRubble(f.ctx);
 const a=sites[0],next=sites[1],k='s'+Math.floor(a.x/12)+'.'+Math.floor(a.z/12);
 const hit=id=>{
   p.ride={id:'van',seat:0};
   rubble.handle(p,{t:'rubble.break',k,x:a.x,z:a.z,d:[id]});p.ride=null
 };
 hit(65);
 assert(rubble.streetPieceDown(a.x,a.z,1));
 assert(!rubble.streetPieceDown(a.x,a.z,0));
 const {ticket}=f.call(p,'quote');assert(ticket);
 f.wait(1000);hit(0);
 assert.equal(f.call(p,'buy',{ticket}).why,'damaged');
 assert.equal(f.call(p,'quote').why,'damaged');
 assert.equal(f.expense(),0);assert.equal(p.cash,11);
 assert(!rubble.streetPieceDown(next.x,next.z,0));
 const b=f.add(2);
 b.x=next.x+next.s*2;b.z=next.z+next.c*2;
 const other=f.call(b,'quote',{site:next.id});
 assert.equal(f.call(b,'buy',{site:next.id,ticket:other.ticket}).cash,6);
 f.wait(59999);assert.equal(f.call(p,'buy',{ticket}).why,'damaged');
 f.wait(1);assert(!rubble.streetPieceDown(a.x,a.z,0));
 rubble.tick(.1,f.ctx.clock());
 const refreshed=f.call(p,'quote');
 assert.equal(f.call(p,'buy',{ticket:refreshed.ticket}).cash,6)
});
