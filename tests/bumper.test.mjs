import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bumperRules} from '../hosting/online/bumper-rules.mjs';
import bumper from '../hosting/online/bumper.mjs';
import createMotor from '../hosting/online/motor.mjs';
import {byStyle} from '../hosting/online/motor-market.mjs';

const R=bumperRules();
test('single and room physics use the same eight cars, fixed bounds and timed score',()=>{
 const s=R.create(),c=s.cars[0];
 assert.equal(s.cars.length,8);
 R.seat(c,'one','乘客');
 assert.equal(c.time,60);
 for(let i=0;i<3600;i++){
   R.input(c,i%169<37?1:0,1);
   R.step(s,1/60);
   for(const a of s.cars){
     assert.ok(Math.abs(a.x)<=R.width-R.r&&Math.abs(a.z)<=R.depth-R.r);
     assert.ok(Number.isFinite(a.a)&&Math.hypot(a.vx,a.vz)<22)
   }
 }
 assert.ok(c.hit>0&&s.cars.every(a=>a.hit));
 assert.ok(c.time<1e-6&&s.clock>59.9999);
 assert.equal(R.reward(c),Math.min(4,Math.floor(c.points/4)))
});
test('head-on collisions repel both players, award once, walls repel without score',()=>{
 const s=R.create(),[a,b]=s.cars;
 R.seat(a,'a','A');R.seat(b,'b','B');
 Object.assign(a,{x:0,z:1.012,vz:-6,a:0,gas:1});
 Object.assign(b,{x:0,z:-1.012,vz:6,a:Math.PI,gas:1});
 R.step(s,.01);
 assert.ok(a.vz>4&&b.vz< -4);
 assert.deepEqual([a.points,b.points],[2,2]);
 assert.equal(R.reward(a),0);
 Object.assign(a,{x:0,z:R.depth-R.r,vz:8,w:0});
 R.step(s,.01);
 assert.ok(a.vz< -5);assert.equal(a.points,2);
 assert.ok(!R.input(a,0,Infinity));assert.ok(R.input(a,-20,400));assert.deepEqual([a.steer,a.gas],[-1,1])
});
function session(){
 let time=1000;
 const players=new Map(),receipts=[],out=[];
 const ctx={
   clock:()=>time,players,modules:{},
   earn(p,n){receipts.push([p.id,n]);p.cash+=n;return true},
   pay(p,n){if(p.cash<n)return false;receipts.push([p.id,-n]);p.cash-=n;return true},
   send(p,m){out.push({id:p.id,...typeof m==='string'?JSON.parse(m):m})},save(){}
 };
 const park=bumper(ctx);
 function member(n){
   const p={id:n,name:'朋友'+n,x:R.X,z:R.gate,y:.04,cash:15,started:1,hp:80,shift:1};
   players.set(n,p);return p
 }
 const join=(p,ticket=1)=>park.handle(p,{t:'bumper.join',ticket});
 const step=dt=>{time+=dt;park.tick(dt/1000,time)};
 const get=(p,t)=>out.findLast(q=>q.id===p.id&&q.t===t);
 return {park,out,member,join,step,get,receipts}
}
test('rejects remote, busy, poor and full admissions without charging; no double debit or forged rewards',()=>{
 const {park,member,join,get,receipts}=session();
 const p=member('1');
 p.x+=8;join(p);p.x=R.X;
 p.activity='race';join(p);p.activity=null;
 p.cash=4;join(p);
 assert.equal(park.playing(p),false);assert.deepEqual(receipts,[]);
 p.cash=20;
 join(p);join(p);join(p,2);assert.equal(p.cash,15);
 for(let i=2;i<=9;i++)join(member(String(i)));
 assert.equal(receipts.length,8);
 park.handle(p,{t:'bumper.leave',score:5000,gain:20,end:true});
 assert.deepEqual(get(p,'bumper.done').gain,0);
 assert.ok(!p.activity&&!park.playing(p));join(p);assert.equal(p.cash,15)
});
test('two humans share the same arena and spectator stream, each receives an entire minute',()=>{
 const {park,member,join,step,get,receipts}=session();
 const a=member('A'),b=member('B'),watcher=member('watch'),far=member('far');far.z+=120;
 join(a);step(8000);join(b);
 for(let i=0;i<660;i++){
   const p=i%2===0?a:b;
   park.handle(p,{t:'bumper.move',x:i%89<27?1:0,y:1});
   step(75)
 }
 assert.ok(park.playing(a)&&park.playing(b));
 const frame=get(a,'bumper.state').cars;
 assert.deepEqual(frame,get(b,'bumper.state').cars);
 assert.deepEqual(frame.slice(0,2).map(n=>n[0]),['A','B']);
 assert.ok(frame[0][9]>0&&frame[1][9]>0);
 assert.equal(get(watcher,'bumper.state').cars.length,8);assert.ok(!get(far,'bumper.state'));
 step(2500);
 assert.ok(get(a,'bumper.done').end&&!park.playing(a)&&park.playing(b));
 assert.equal(get(a,'bumper.done').gain,Math.min(4,Math.floor(get(a,'bumper.done').score/4)));
 assert.equal(a.cash,10+get(a,'bumper.done').gain);
 step(7999);assert.ok(park.playing(b));step(1);assert.ok(!park.playing(b));
 assert.equal(get(watcher,'bumper.clear').id,'watch');
 assert.equal(receipts.filter(a=>a[1]<0).length,2);
 assert.deepEqual([a.x,a.z],[R.X,R.gate])
});
test('connection loss and authoritative relocation release the seat and leave no orphan',()=>{
 const {park,member,join,step,get}=session();
 const p=member('1'),q=member('2');join(p);join(q);
 park.disconnect(p);assert.ok(!park.playing(p)&&!p.activity);
 q.shift++;step(30);assert.ok(!q.activity&&!get(q,'bumper.done').end);
 assert.deepEqual([p.cash,q.cash],[10,10])
});

test('a rare side parking car can be claimed online but is never a park ticket or a second seat',()=>{
 const cp='cp.h.3.0',x=1124.95,z=234.14,players=new Map(),messages=[];
 let row=[cp,x,0,z,0,38,0x18ccd4,98,87,0,0,0,0,0,0,0,0,0,0];
 const zone={
    get:id=>id===cp?row:null,take:id=>{assert.equal(id,cp);row=null},
    park:r=>{row=r;return true}
 };
 const motor=createMotor({players,modules:{zone},clock:()=>20000,save(){},broadcast(){},notice(){},
   send:(p,m)=>messages.push(m),pay:()=>{throw Error('unexpected charge')},teleport:(p,x,y,z,a)=>Object.assign(p,{x,y,z,a})});
 const user=id=>{const p={id,data:{},cash:15,x:x+1,y:0,z,a:0,zones:true,hp:80};players.set(id,p);motor.join(p);return p};
 const p=user(1),b=user(2);
 assert.equal(byStyle.get(38).seats,1);
 motor.handle(p,{t:'motor.claim',street:cp,seq:1,style:38,hp:98,x,y:0,z,a:0});
 assert.equal(p.ride.seat,0);assert.equal(row,null);
 assert.equal(messages.findLast(m=>m.t==='motor.car').car.style,38);
 motor.handle(b,{t:'motor.board',id:cp,seq:1});assert.ok(!b.ride);
 motor.handle(p,{t:'motor.exit',id:cp,seq:2});
 assert.ok(!p.ride&&p.cash===15&&!p.activity)
});
