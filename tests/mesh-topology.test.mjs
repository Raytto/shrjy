import test from 'node:test';
import assert from 'node:assert/strict';
import {exchange} from '../hosting/online/exchange.mjs';
import {districts,splitAt} from '../hosting/online/mesh-topology.mjs';

function street(rows){
 let now=100000,sent=0;
 const players=new Map(),last=new Map();
 const book=exchange({players,clock:()=>now,send(p,m){
   assert.equal(m.t,'zone.links');last.set(p,m);sent++
 }});
 const all=rows.map(([x,z,slot,meshCity=true],i)=>{
   const p={slot:slot??i,x,z,meshCity,mesh:true,zones:true,wire:true,ws:{},started:1,hp:80,zReady:new Set([i])};
   players.set(p.slot,p);book.fresh(p);return p
 });
 function tick(){
   const before=sent;
   book.tick(now+=600);return sent-before
 }
 function audit(){
   const keys=new Set();
   for(const p of all){
     if(!p.ws||!p.meshTag)continue;
     const msg=last.get(p);
     assert.equal(msg.self,p.meshTag);assert.equal(msg.city,p.meshCity?1:undefined);
     assert.ok(msg.list.length<=6);assert.equal(msg.list.length,p.meshLinks.size);
     for(const row of msg.list){
       const [slot,tag,key,watch,compact]=row,q=players.get(slot);
       assert.notEqual(q,p);assert.equal(row.length,5);assert.equal(tag,q.meshTag);
       assert.equal(p.meshLinks.get(slot),q);assert.equal(q.meshLinks.get(p.slot),p);
       assert.equal(compact,Number(p.wire&&q.wire));assert.ok(watch===1||watch===0);
       const other=last.get(q).list.find(r=>r[0]===p.slot);
       assert.ok(other[2]===key&&other[3]===watch);
       if(slot>p.slot){assert.ok(!keys.has(key));keys.add(key)}
     }
   }
   return keys.size
 }
 function connected(){
   const seen=new Set([all[0]]);
   for(const p of seen)for(const q of p.meshLinks.values())seen.add(q);
   assert.equal(seen.size,all.length)
 }
 return {all,tick,audit,connected,book,last}
}

test('1024 m 起，超阈值两级细分，稀疏跨负轴与原点合并至全图',()=>{
 assert.equal(splitAt,4);
 const width=points=>districts(points.map(([x,z])=>({x,z}))).map(a=>a.width);
 assert.deepEqual(width([[1,2],[1000,1000]]),[1024]);
 assert.deepEqual(width([[1,2],[300,10],[480,140],[800,760],[999,999]]),[512,512]);
 assert.deepEqual(width([[-1,-1],[-2,-8],[-3,-6],[-4,-5],[-5,-2]]),[256]);
 assert.deepEqual(width([[-1024,-1024],[-1,-1]]),[1024]);
 assert.deepEqual(width([[-1,-1],[1,1]]),[2048]);
 assert.deepEqual(width([[-17200,-30500],[22520,20500],[0,0]]),[65536]);
 assert.ok(width([[-1,-1],[2**30,2**30]])[0]>2**30)
});

test('两三人相距数十公里仍两两建链，近区订阅变化不重建，退出和重连更换授权',()=>{
 const {all:[a,b,c],tick,audit,last,book}=street([[-17200,-30500,0],[22520,20500,59],[0,0,31]]);
 c.started=0;tick();assert.equal(audit(),1);
 const token=last.get(a).list[0][2];
 c.started=1;tick();assert.equal(audit(),3);
 for(const p of [a,b,c])assert.ok(last.get(p).list.every(row=>row[3]===1));
 a.zReady.clear();b.zReady=new Set([100]);c.zReady.add(100);
 assert.equal(tick(),0);
 assert.ok(last.get(a).list.find(v=>v[0]===59)[2]===token);
 for(const [key,value,back] of [['hidden',1,0],['disconnected',1,0],['transit',{},null],['hp',0,80]]){
   b[key]=value;tick();assert.equal(audit(),1);assert.equal(b.meshLinks.size,0);
   b[key]=back;tick();assert.equal(audit(),3)
 }
 const oldTag=b.meshTag;
 book.fresh(b);tick();assert.equal(audit(),3);assert.notEqual(b.meshTag,oldTag);
 assert.ok(last.get(a).list.find(v=>v[0]===59)[2]!==token);
 book.handle(a,{t:'zone.assist',to:59,tag:oldTag});assert.equal(a.meshHelp.size,0);
 book.handle(a,{t:'zone.assist',to:59,tag:b.meshTag});assert.ok(a.meshHelp.has(b));
 book.handle(b,{t:'zone.mesh',on:false});tick();assert.equal(audit(),1);
 book.handle(b,{t:'zone.mesh',on:true});tick();assert.equal(audit(),3)
});

test('旧客户端无远程主干授权，仅辅助桥为零，撤销和超时清除桥',()=>{
 const {all:[a,b,c,d],book,tick,audit,last}=street([[0,0,0,false],[4,0,1,false],[300,0,2,false],[20000,0,3]]);
 a.zReady=new Set([0,1,2]);tick();assert.equal(audit(),2);
 assert.equal(d.meshLinks.size,0);assert.equal(b.meshLinks.size,1);
 book.handle(a,{t:'zone.assist',to:b.slot,tag:b.meshTag});tick();assert.equal(audit(),3);
 assert.equal(last.get(b).list.find(row=>row[0]===c.slot)[3],0);
 assert.equal(last.get(b).list.find(row=>row[0]===a.slot)[3],1);
 for(let i=0;i<24;i++)tick();
 assert.equal(audit(),2);b.zReady.clear();tick();assert.equal(audit(),1);
 c.meshCity=true;tick();assert.equal(audit(),2);assert.ok(c.meshLinks.has(d.slot))
});

test('60 人同点聚集恰有 180 条双向候选，含两条以上可选单跳，四人稀疏组保持全连',()=>{
 const lab=street(Array.from({length:60},()=>[0,0]));
 lab.tick();lab.connected();assert.equal(lab.audit(),180);
 for(const p of lab.all)for(const q of p.meshLinks.values()){
   const shared=[...p.meshLinks.keys()].filter(slot=>q.meshLinks.has(slot));
   assert.ok(shared.length>=2)
 }
 const groups=street(Array.from({length:60},(_,i)=>[Math.floor(i/4)*1024-8192+130,50+i%4]));
 groups.tick();groups.connected();groups.audit();
 for(const p of groups.all)for(const q of groups.all){
   if(p!==q&&Math.floor(p.slot/4)===Math.floor(q.slot/4))assert.ok(p.meshLinks.has(q.slot))
 }
});

test('60 人边界振荡不反复换线，快速穿越后优先恢复跨格近邻，始终成对且不超预算',()=>{
 const lab=street(Array.from({length:60},(_,i)=>[(i%5-2)*1024,Math.floor(i/5)*66-360]));
 lab.tick();lab.tick();lab.connected();
 for(let k=0;k<100;k++){
   for(const p of lab.all)p.x=(p.slot%5-2)*1024+3*Math.sin(k+p.slot);
   assert.equal(lab.tick(),0)
 }
 for(let k=0;k<60;k++){
   for(const p of lab.all){
     p.x+=Math.sin(p.slot)*18;p.z+=Math.cos(p.slot)*20
   }
   lab.tick();lab.audit();lab.connected()
 }
 Object.assign(lab.all[0],{x:-.1,z:-256.1});
 Object.assign(lab.all[59],{x:.1,z:-255.9});
 lab.tick();lab.audit();lab.connected();assert.ok(lab.all[0].meshLinks.has(59))
});
