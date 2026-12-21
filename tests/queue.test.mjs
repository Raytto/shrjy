import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {room,cap} from '../hosting/online/room.mjs';

function street(t){
 let now=1800000000000,seq=0;
 const accounts={enter:id=>({id,cash:50,name:'街坊'+id,avatar:1,data:{}}),history:()=>[],clean(){},flush(){},close(){}};
 const r=room(accounts,{}, {clock:()=>now});
 t.after(()=>r.close());
 const step=ms=>{while(ms>5000){now+=5000;ms-=5000;r.tick()}now+=ms;r.tick()};
 class Tab extends EventEmitter{
   constructor(){super();this.readyState=1;this.bufferedAmount=0;this.events=[];r.socket(this)}
   send(data){this.events.push(JSON.parse(data))}
   last(kind){return this.events.findLast(x=>x.t===kind)}
   ping(){this.emit('pong')}
   write(t,v={}){this.emit('message',Buffer.from(JSON.stringify({t,...v})),false);return this}
   close(n=1000){if(this.readyState!==3){this.readyState=3;this.emit('close',n)}}
   terminate(){this.close(1006)}
   join(){
     this.write('join',{ver:1,ticket:String(++seq)});
     if(this.player)assert.equal(this.last('welcome')?.me.id,this.player.id);
     return this
   }
   wait(key){return this.write('queue',{key})}
 }
 assert.equal(cap,60);
 const full=()=>Array.from({length:cap},()=>new Tab().join());
 return {r,Tab,step,full}
}

test('60 seated, FIFO 61/62/63, cancellation, reserved slot and real socket consumption',t=>{
 const {r,Tab,step,full}=street(t),people=full();
 const a=new Tab().wait(),b=new Tab().wait(),c=new Tab().wait();
 assert.deepEqual([a,b,c].map(w=>w.last('queue').ahead),[0,1,2]);
 assert.equal(r.queue.count,3);assert.equal(r.players.size,60);
 b.write('quit');assert.equal(c.last('queue').ahead,1);
 people[9].write('quit');step(510);
 assert.ok(a.last('queue').ready);assert.ok(!c.last('queue').ready);
 assert.equal(c.last('queue').ahead,0);
 assert.equal(r.queue.open(a.last('queue').key),true);
 assert.equal(r.queue.open(c.last('queue').key),false);
 assert.equal(r.queue.open(),false);
 const intruder=new Tab().join();
 assert.ok(intruder.last('bye'));assert.equal(r.players.size,59);
 a.join();assert.equal(a.player.slot,9);assert.equal(r.players.size,60);
 assert.equal(r.queue.open(a.last('queue').key),false);
 people[29].write('quit');step(510);assert.ok(c.last('queue').ready);
 c.join();assert.equal(c.player.slot,29);assert.equal(r.queue.count,0);
 assert.equal(r.players.size,60);
});

test('queue survives signal loss and rejects late closes and expired positions',t=>{
 const {r,Tab,step,full}=street(t),people=full();
 const a=new Tab().wait(),b=new Tab().wait(),first=a.last('queue').key;
 a.terminate();step(13000);assert.equal(b.last('queue').ahead,1);
 const c=new Tab().wait(first);
 assert.equal(c.last('queue').ahead,0);
 const other=new Tab().wait(first);assert.equal(c.readyState,3);
 assert.equal(r.queue.count,2);
 people[4].write('quit');step(550);assert.ok(other.last('queue').ready);
 other.terminate();step(16100);assert.ok(b.last('queue').ready);
 assert.equal(r.queue.open(first),false);
 assert.ok(new Tab().wait(first).last('bye'));
 b.join();assert.equal(r.players.size,60);
});

test('auth does not starve the queue, SMS extends the offer once, background releases early',t=>{
 const {r,Tab,step,full}=street(t),people=full();
 people[3].write('quit');
 const a=new Tab().wait(),b=new Tab().wait(),c=new Tab().wait(),key=a.last('queue').key;
 assert.ok(a.last('queue').ready);
 step(61000);r.queue.extend(key,300);
 step(61000);assert.ok(r.queue.open(key));r.queue.extend(key,300);
 b.write('queue.pulse',{hidden:true});step(120500);
 assert.match(b.last('bye').why,/后台/);assert.equal(c.last('queue').ahead,0);
 step(164000);assert.match(a.last('bye').why,/超时/);assert.ok(c.last('queue').ready);
 step(120500);assert.equal(r.queue.count,0);assert.equal(r.players.size,59)
});

test('several simultaneous vacancies grant distinct seats and never broadcast queue secrets',t=>{
 const {r,Tab,step,full}=street(t),people=full();
 const many=Array.from({length:18},()=>new Tab().wait());
 for(const tab of people.slice(0,12))tab.write('quit');
 step(550);assert.equal(many.filter(w=>w.last('queue').ready).length,12);
 const keys=many.map(w=>w.last('queue').key);
 assert.equal(new Set(keys).size,18);assert.ok(keys.every(k=>k.length===43));
 for(const w of many.slice(0,12).reverse())w.join();
 assert.equal(r.queue.count,6);assert.equal(r.players.size,60);
 assert.equal(new Set([...r.players.values()].map(p=>p.slot)).size,60);
 assert.ok(keys.every(k=>!JSON.stringify(people[20].events).includes(k)));
 assert.deepEqual(many.slice(12).map(w=>w.last('queue').ahead),[0,1,2,3,4,5])
});
