import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {readFileSync} from 'node:fs';
import {sourceReader} from '../tools/sources.mjs';
import {createKit,makeItem,current,advanceIfEmpty,fireKit,kitAction,addItem,takeItem} from '../hosting/online/arena-kit.mjs';
const {read}=sourceReader(new URL('../src/',import.meta.url));
const source=read('inventory.js')+'\n'+read('orbteam.js')+'\n'+readFileSync(new URL('../src/online/encounters.js',import.meta.url),'utf8')+'\n;[FieldNet,OrbTeam,AutoEquip,beltPick]';
const noop=()=>{};
function street(){
 const notices=[],labels=[],sent=[],signals=[],player={x:0,y:0,z:0};
 const g={hp:80,slot:0,clip:1,gear:{name:'手枪',cap:5},path:'pulse',unlocked:{pulse:1},
  packOrder:0,packCells:['path-pulse','slot-4','path-storm','path-rapid']};
 const Online={active:true,connected:true,arena:false,me:{hp:80},send:m=>{sent.push(m);return true},notice:t=>notices.push(t)};
 const e={guard:g,player,Online,items:{},vehicle:null,gate:'',director:null,race:null,paused:false,cool:0,freeCursor:false,
  handFire:true,fireKey:true,now:0,tool:0,tipTime:0,lifting:0,window:{},M:noop,TAU:Math.PI*2,
  createHunt:()=>({tick:noop}),BossAtlas:{inventory:noop},OrbView:{paint:noop},Pack:{syncKit:noop,canGain:()=>true,gained(g,id){
    if(id==='orb-empty')return ctl.hand(true);
    if(!id.startsWith('path-'))return false;
    net.select(id.slice(5),true);ctl.release();return true
  }},syncUI:noop,sfx:noop,
  mix:(a,b,t)=>a+(b-a)*t,max:Math.max,min:Math.min,exp:Math.exp,hypot:Math.hypot,abs:Math.abs,performance,
  V:()=>({normalize:noop}),scanRay:()=>({}),Partners:{tick:noop},OrbWild:{tick:noop},
  arsenal:{pulse:{lo:1,names:['手枪']},rapid:{lo:1,names:['冲锋枪']},storm:{lo:1,names:['步枪']}},
  equip(k){Object.assign(g,{path:k,gear:{cap:5,name:e.arsenal[k].names[0]},slot:0,clip:5,reload:0});e.tool=0},
  refill(){g.reload=1},CityLife:{signal:s=>signals.push(s)},ItemGrade:{of:k=>k,hud:k=>k+' color'},
  worldText:(...line)=>labels.push(line),projected:()=>({in:true,x:21,y:22})};
 const [net,orb,ctl,pick]=runInNewContext(source,e);
 const bag=(ammo,ack=0)=>net.receive({t:'field.bag',ammo,ack,hp:80,kills:0});
 const fire=()=>{g.clip--;assert.ok(net.fire(g.path,player));return sent.at(-1).seq};
 const ack=(seq,left,refused=0)=>net.receive({t:'field.ammo',k:sent.find(m=>m.seq===seq).gun,ack:seq,left,refused});
 const take=(id,key,kind='ammo',stored=false)=>{ctl.request(id,1);net.receive({t:'field.taken',id,key,kind,qty:3,stored})};
 return {g,e,net,orb,sent,pick,bag,fire,ack,take,notices,signals,labels,tick:()=>net.tick(.016)}
}
test('street decisions wait for the last ack, respect reserves and refuse phantom shots',()=>{
 const a=street();a.bag({pulse:2,storm:1,rapid:0});
 const seq=a.fire();a.tick();assert.equal(a.g.path,'pulse');
 a.ack(seq,1);a.tick();assert.equal(a.g.path,'pulse');
 a.g.clip=1;const last=a.fire();a.tick();assert.equal(a.g.path,'pulse');
 a.ack(last,1,1);a.tick();assert.equal(a.g.clip,1);assert.equal(a.g.path,'pulse');
 const ok=a.fire();a.ack(ok,0);a.tick();assert.equal(a.g.path,'storm');
 assert.match(a.notices.at(-1),/手枪子弹耗尽/);assert.equal(a.e.handFire,false);
 const final=a.fire();a.ack(final,0);a.tick();assert.equal(a.g.slot,4);assert.equal(a.g.orbMode,false);
 assert.deepEqual(a.signals,['fists']);assert.match(a.notices.at(-1),/拳头/);
 a.take(4,'rapid');assert.equal(a.g.slot,4);
 a.bag({pulse:0,storm:0,rapid:3},final);a.tick();assert.equal(a.g.path,'rapid');assert.equal(a.g.clip,3)
});
test('late inventory does not override a manual choice, stored ammo or an unclaimed drop',()=>{
 const a=street();a.bag({pulse:1,storm:2});
 const seq=a.fire();a.pick(4);a.ack(seq,0);a.tick();assert.equal(a.g.slot,4);assert.deepEqual(a.signals,[]);
 a.take(3,'pulse');a.net.select('storm');a.bag({pulse:3,storm:2},seq);a.tick();assert.equal(a.g.path,'storm');
 a.take(4,'rapid','ammo',true);a.bag({pulse:3,storm:2},seq);a.tick();assert.equal(a.g.path,'storm');
 a.take(5,'pulse');a.bag({pulse:6,storm:2},seq);a.tick();assert.equal(a.g.path,'storm');
 a.net.receive({t:'field.taken',id:6,key:'rapid',qty:4});a.bag({pulse:3,storm:2,rapid:4},seq);a.tick();
 assert.equal(a.g.path,'storm')
});
test('orb label, collection, capture tip, explicit return to fists, no passive auto-throw',()=>{
 const a=street();a.orb.reset();
 const grant=(count,rev)=>a.orb.importData({count,rev,slots:[]},a.g);
 grant(10,0);
 const receipt=(count,rev)=>{
   const m=a.sent.at(-1);assert.equal(m.t,'orbs.supply');
   assert.equal(a.orb.count,count-10);grant(count,rev);
   const ack={t:'orbs.result',op:'supply',result:'stock',seq:m.seq,rev};
   a.orb.receive(ack);a.orb.receive(ack)
 };
 const place=prize=>a.orb.supply.push({x:1,y:.7,z:0,phase:0,age:.27,prize});
 place(false);a.orb.marks(a.e.player);assert.deepEqual(a.labels[0],['精灵球 ×10',21,22,'orb color',13]);
 a.orb.tick(.01);receipt(20,1);assert.equal(a.orb.count,20);assert.ok(a.orb.held());assert.match(a.notices.at(-1),/路人.*收服/);
 assert.equal(a.e.fireKey,false);assert.deepEqual(a.signals,['orb']);a.pick(4);assert.ok(!a.orb.held());
 place(true);a.orb.tick(.41);receipt(30,2);assert.equal(a.orb.count,30);assert.ok(a.orb.held());a.pick(4);
 a.pick(4);assert.ok(a.orb.held())
});
test('arena keeps manual reload, switches on empty and revives only matching empty guns',()=>{
 const k=createKit(),gun=(id,n)=>({...makeItem(id),loaded:n});
 assert.ok(addItem(k,gun('rapid',1)));assert.ok(addItem(k,gun('pulse',1)));assert.ok(addItem(k,makeItem('light')));
 assert.equal(fireKit(k,0),null);assert.equal(advanceIfEmpty(k,0),false);
 assert.equal(current(k).id,'pulse');assert.equal(kitAction(k,{action:'reload'},30).error,undefined);
 assert.equal(fireKit(k,2000),null);assert.equal(advanceIfEmpty(k,2000),true);assert.equal(current(k).id,'rapid');
 assert.equal(fireKit(k,4000),null);assert.equal(advanceIfEmpty(k,4000),true);assert.equal(current(k),null);
 assert.ok(takeItem(k,makeItem('heavy'),5000));assert.equal(current(k).id,'rapid');assert.equal(current(k).loaded,0);
 assert.ok(takeItem(k,gun('rail',3),5050));assert.equal(current(k).id,'rapid');
 assert.ok(takeItem(k,makeItem('light'),5100));assert.equal(current(k).id,'rapid');
 assert.equal(kitAction(k,{action:'reload'},5200).error,undefined);assert.equal(fireKit(k,7500),null);
 assert.equal(advanceIfEmpty(k,7500),true);assert.equal(current(k).id,'rail')
});
