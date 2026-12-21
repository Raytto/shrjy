import {test} from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {room} from '../hosting/online/room.mjs';

function setup(t,arena=false){
 const observed=[];
 const accounts={enter:id=>({id,name:id,avatar:0,pos:{x:4,z:4,y:0,a:0},data:{},cash:50}),
   history:()=>[],flush(){},close(){}};
 const r=room(accounts,{observer:()=>({
   join:p=>observed.push(['join',p.id,p.nodeHits]),
   resume:p=>observed.push(['resume',p.id,p.nodeHits])
 })},{arena,clock:()=>1800000000000});
 t.after(()=>r.close());
 function connect(args){
   const events=[],tab=new EventEmitter();
   Object.assign(tab,{readyState:1,bufferedAmount:0,
     send:s=>events.push(JSON.parse(s)),close(){this.readyState=3;this.emit('close')},terminate(){this.close()}});
   r.socket(tab);
   tab.emit('message',Buffer.from(JSON.stringify({t:'join',ver:1,...args})),false);
   tab.last=t=>events.findLast(e=>e.t===t);
   tab.welcome=tab.last('welcome');assert(tab.welcome);
   return tab
 }
 return {connect,observed}
}
function capability(row,active){
 assert.equal(row.hits,active?1:undefined);assert.equal(Object.hasOwn(row,'hits'),active);
 assert(!Object.hasOwn(row,'nodeHits'))
}
function verify(tab,active){
 const welcome=tab.welcome;
 assert.equal(tab.player.nodeHits,active);
 capability(welcome,active);capability(welcome.me,active);
 capability(welcome.roster.find(v=>v.id===tab.player.id),active)
}
const modern={zones:1,city:1,hits:1};
test('only explicitly negotiated street nodes advertise hits; mixed rosters retain each individual choice',t=>{
 const {connect,observed}=setup(t);
 const a=connect({ticket:'a',...modern});verify(a,true);
 for(const [i,decl] of [{zones:1,city:1},{zones:1,hits:1},{city:1,hits:1},{...modern,hits:true},{...modern,hits:'1'},{}].entries()){
   const b=connect({ticket:'b'+i,...decl});verify(b,false);
   capability(b.welcome.roster.find(v=>v.id==='a'),true);
   capability(a.last('arrived').p,false)
 }
 const c=connect({ticket:'c',...modern});verify(c,true);
 assert.deepEqual(c.welcome.roster.filter(v=>v.hits===1).map(v=>v.id),['a','c']);
 assert.deepEqual(observed[0],['join','a',true]);capability(a.last('arrived').p,true)
});
test('a resumed seat negotiates before notifications, including a capability downgrade and upgrade',t=>{
 const {connect,observed}=setup(t);
 const b=connect({ticket:'b',...modern}),a=connect({ticket:'a',...modern});
 const slot=a.player.slot;a.close();
 const old=connect({resume:a.welcome.resume,zones:1,city:1});
 assert(old.welcome.rejoin);verify(old,false);assert.equal(old.player.slot,slot);
 capability(b.last('arrived').p,false);
 old.close();
 const next=connect({resume:old.welcome.resume,...modern});
 verify(next,true);assert.equal(next.player.slot,slot);
 capability(b.last('arrived').p,true);
 assert.deepEqual(observed.slice(-2),[['resume','a',false],['resume','a',true]])
});
test('arena never advertises the street hit protocol',t=>{
 const {connect}=setup(t,true);verify(connect({ticket:'a',...modern}),false)
});
