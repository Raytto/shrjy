import {test} from 'node:test';
import assert from 'node:assert/strict';
import {patrol} from '../hosting/online/patrol.mjs';

function city(seed=0,count=1){
 const players=new Map(),messages=[],creatures=new Map(),wounds=[];
 let id=0;
 for(let i=0;i<count;i++)players.set(i,{x:5+(i%4)*1.1,z:8+Math.floor(i/4),id:i,y:0,a:seed*i,slot:i,hp:80,ws:true,nextSpawn:0});
 const owner=players.get(0),cell={owner,epoch:14};
 const life={protectedNow:()=>false,hurt:(p,n)=>wounds.push([p.id,n])};
 const kinds=Object.fromEntries(['ram','web','pup','moth','glob'].map(k=>[k,[45,4,1.5]]));
 const ctx={players,send:(p,m)=>messages.push(m),modules:{zone:{authority:()=>cell}}};
 const api=patrol(ctx,{city:true,kinds,creatures,serial:()=>++id,life,
    free:p=>p.hp>0,street:{blocked:()=>false,visible:()=>true},pick:v=>v[seed%v.length]});
 const settle=(m,t,choices=[[m.x,m.y,m.z]])=>api.spawn(owner,{...m,choices},t);
 return {api,players,owner,cell,messages,creatures,wounds,settle}
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const start=1797504000000;
test('map anchors follow time and district, independent of camera yaw or arrival order',()=>{
 const a=city(),b=city();
 b.owner.a=Math.PI;
 a.api.invite(a.owner,start);b.api.invite(b.owner,start);
 assert.equal(a.messages.length,1);
 assert.deepEqual(a.messages,b.messages);
 const m=a.messages[0];
 assert.equal(m.patch,13);assert(dist(m,a.owner)>=59);
 a.settle(m,start+100);
 const n=a.creatures.get(m.id);
 assert.equal(n.x,m.x);assert.equal(n.z,m.z);
 a.settle(m,start+200);assert.equal(a.creatures.size,1)
});
test('thirty neighbors share one placement and cannot crowd a district',()=>{
 const {players,messages,api,settle,creatures}=city(3,30);
 for(let n=0;n<185;n++){
   const t=start+n*1000;
   for(const p of players.values())api.invite(p,t);
   if(n===0)assert.equal(messages.length,1);
   for(const m of messages.splice(0))settle(m,t+10);
   api.trim(t,[...players.values()]);
   if(n<65)assert.equal(creatures.size,1);
   assert(creatures.size<=2)
 }
 assert.equal(creatures.size,2);
 const [a,b]=creatures.values();assert(dist(a,b)>=72)
});
test('invalid locations, expired grants, changed owner, and a player walking into a patch cancel a ticket',()=>{
 for(const cause of ['near','stale','foreign','tamper','height','owner']){
    const {api,owner,cell,messages,creatures,settle,players}=city(3,2);
    api.invite(owner,start);
    const [m]=messages;
    if(cause==='near')Object.assign(owner,{x:m.x,z:m.z});
    if(cause==='owner')cell.owner=players.get(1);
    if(cause==='foreign')cell.epoch++;
    const x=m.x+(cause==='tamper'?14:0);
    settle(m,start+(cause==='stale'?3500:110),[[x,cause==='height'?7:0,m.z]]);
    assert.equal(creatures.size,0,cause)
 }
});
test('bosses are rare, far from everyone and cannot spawn in pairs nearby',()=>{
 let boss=0,placed=0;
 for(let i=0;i<450;i++){
   const {api,players,owner,messages,creatures,settle}=city(i,3),t=start+240000*i;
   api.invite(owner,t);
   for(const m of messages.splice(0))settle(m,t+5);
   for(const n of creatures.values()){
     placed++;
     if(n.kind==='ram')boss++;
     for(const p of players.values())assert(dist(p,n)>=(n.kind==='ram'?102:42))
   }
   api.invite(owner,t+66000);
   for(const m of messages.splice(0))settle(m,t+66005);
   assert([...creatures.values()].filter(n=>n.kind==='ram').length<=1)
 }
 assert(placed>400&&boss>0&&boss<placed*.14,{placed,boss})
});
test('unattended sites expire, and reading, passengers or a full world create no tickets',()=>{
 const {api,owner,messages,creatures,settle}=city();
 owner.reading=true;api.invite(owner,start);owner.reading=false;
 owner.ride={};api.invite(owner,start);owner.ride=null;
 assert.equal(messages.length,0);
 api.invite(owner,start);settle(messages[0],start+10);
 assert.equal(creatures.size,1);
 api.trim(start+151000,[]);assert.equal(creatures.size,0);
 for(let i=0;i<30;i++)creatures.set(i,{id:i,x:-800-i,z:300});
 api.invite(owner,start+420000);
 assert.equal(messages.length,1)
});
