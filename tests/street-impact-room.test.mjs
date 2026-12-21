// Real local game room, accounts, field module and message routing with two
// in-process sockets. Stage the driver's ride independently of the garage.
import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {mkdirSync,mkdtempSync,rmSync} from 'node:fs';
import {dirname,join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {openAccounts} from '../hosting/online/accounts.mjs';
import {room} from '../hosting/online/room.mjs';
import field from '../hosting/online/field.mjs';
import {laneMeal} from '../hosting/online/chengdu-checkout.mjs';

class Tab extends EventEmitter{
 constructor(r,ticket){
   super();this.readyState=1;this.bufferedAmount=0;this.events=[];
   r.socket(this);this.write('join',{ver:1,ticket});
   assert(this.player);this.write('presence',{playing:true,input:true})
 }
 send(raw){this.events.push(JSON.parse(raw))}
 write(t,m){this.emit('message',Buffer.from(JSON.stringify({t,...m})),false)}
 onTopic(t){return this.events.filter(e=>e.t===t)}
 ping(){this.emit('pong')}
 close(){if(this.readyState===1){this.readyState=3;this.emit('close')}}
 terminate(){this.close()}
}
test('a collision while the diner is eating cancels that meal and prevents charging or healing until the cart returns',async t=>{
 let now=1800000000000;
 const root=resolve(process.env.CWW_JOB_RUNTIME||tmpdir());
 mkdirSync(root,{recursive:true});
 const dir=mkdtempSync(join(root,'street-impact-room-')),clock=()=>now;
 const accounts=openAccounts(dir,{async send(){},async verify(_,code){return code==='756134'}},clock);
 const r=room(accounts,{field},{clock});
 t.after(()=>{
   r.close();
   assert.equal(dirname(resolve(dir)),root);
   rmSync(dir,{recursive:true,force:true,maxRetries:3})
 });
 const id=35930434,[x,z,a]=laneMeal(id);
 async function joinTab(i,name,d){
   const phone='1390000024'+i;
   await accounts.auth('send',{phone},'local'+i);
   const {proof}=await accounts.auth('verify',{phone,code:'756134'},'local'+i);
   const {ticket}=await accounts.auth('register',{proof,name,avatar:i},'local'+i);
   const tab=new Tab(r,ticket),p=tab.player;
   p.nextSpawn=Infinity;p.hp=p.data.field.hp=43;
   assert(r.ctx.teleport(p,x+Math.sin(a)*d,.05,z+Math.cos(a)*d,-a));
   return tab
 }
 function advance(ms){while(ms>0){const n=Math.min(2000,ms);now+=n;ms-=n;r.tick()}}
 const diner=await joinTab(1,'食客',2.31),driver=await joinTab(2,'驾驶员',3.3);
 const p=diner.player,f=p.data.field;
 const order=()=>{advance(408);diner.write('field.buy',{kind:'meal',id,order:f.order})};
 const finish=()=>{advance(2480);diner.write('field.mealAction',{order:f.order,finish:true})};
 order();assert.equal(f.order,1);
 const row=[0,id,'laneCart',x,z,0,-12,21,0,.4];
 driver.write('field.streetCrash',{row});
 assert.equal(diner.onTopic('field.streetCrash').length,0);
 driver.player.ride={id:201,seat:0};
 driver.write('field.streetCrash',{row});driver.write('field.streetCrash',{row});
 assert.equal(diner.onTopic('field.streetCrash').length,1);
 assert.equal(diner.onTopic('field.streetCrash')[0].ms,46000);
 driver.player.ride=null;advance(120);
 assert.equal(diner.onTopic('field.mealEnd').length,1);
 finish();order();finish();
 assert.deepEqual([p.hp,f.hp,p.cash,f.order],[43,43,50,1]);
 assert.equal(diner.onTopic('field.meal').length,0);
 advance(46000);order();finish();
 assert.deepEqual([p.hp,f.hp,p.cash,f.order],[67,67,41,2]);
 assert.equal(diner.onTopic('field.meal').length,1)
});
