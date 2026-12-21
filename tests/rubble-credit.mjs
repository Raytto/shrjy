// Exercise the live room movement limiter and the rubble worker together.
// Accounts and sockets are local doubles. No credentials or network calls.
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {room} from '../hosting/online/room.mjs';
import rubble from '../hosting/online/rubble.mjs';
import wings from '../hosting/online/rubble-avenue.mjs';
function scenario(partial=false,retry=false){
  let t=1e6,disk,interrupt=false;
  const k='a2501',[lotX,lotZ,limit,,,,boxes]=wings[k],y=1.21;
  // This wing's address is now open floor at walking height. Use a real
  // nearby solid for the trapped walker and retain the original centre as
  // an unobstructed bystander. Damage still routes to the canonical address.
  const solid=boxes.find(([u,v,,,,,base,top])=>
    Math.hypot(u-lotX,v-lotZ)<6&&base<y+1.66&&top>y+.39);
  assert.ok(solid,'a2501 must contain a solid at the test capsule height');
  const [x,z]=solid;
  const game=room({
    enter:id=>({id,name:id,avatar:0,cash:50,pos:{x,y,z,a:0},data:id==='inside'?{receipts:[[1]]}:undefined}),
    history:()=>[],saveWorld(key,data){
      assert.equal(key,'rubble');
      if(interrupt)throw Error('test disk pause');
      disk=structuredClone(data)
    },
    loadWorld:()=>structuredClone(disk),flush(){},clean(){},close(){}
  },{rubble},{clock:()=>t});
  const api=game.ctx.modules.rubble;
  function member(id,extras={}){
    const ws=new EventEmitter(),out=[];
    Object.assign(ws,{readyState:1,bufferedAmount:0,send(m){out.push(JSON.parse(m))},
      close(){ws.readyState=3;ws.emit('close')},terminate(){ws.close()},ping(){}});
    game.socket(ws);
    const send=m=>ws.emit('message',Buffer.from(JSON.stringify(m)),false);
    send({t:'join',ticket:id,ver:1});
    // A missing legacy receipt list must not abort the rest of join.
    assert.deepEqual(out.find(m=>m.t==='welcome')?.receipts,id==='inside'?[[1]]:[]);
    send({t:'presence',playing:true,input:true});
    return {p:Object.assign(ws.player,extras),out,send}
  }
  const hero=member('inside'),side=member('beside',{x:x+35,z:z-34});
  const rest=[side,member('above',{y:181}),member('unloaded',{started:0}),
    member('cab',{ride:{seat:1,id:7}}),member('absent'),member('hidden',{hidden:t}),
    member('mahjong',{activity:'mahjong'}),member('down',{hp:0}),member('metro',{transit:{}}),
    member('clear centre',{x:lotX,z:lotZ})];
  rest[4].p.ws.close();
  // Fire until the marked wing is down, or stop after one cosmetic hit.
  for(let i=0;i<(partial?1:Math.ceil(limit/8));i++){
    t+=900;hero.p.firedGun='shell';hero.p.firedAt=t;
    hero.send({t:'rubble.lot',k,x:lotX,z:lotZ,hit:0})
  }
  assert.equal(disk.rows[0].score,partial?8:limit);
  t=disk.rows[0].end-1;
  for(const {p} of [hero,...rest])Object.assign(p,{stamp:t,allow:1.75});
  api.tick(.05,t);
  assert.equal(hero.p.allow,1.75);
  t+=300;interrupt=retry;
  api.tick(.3,t);
  if(retry){
    assert.ok(!hero.out.some(m=>m.t==='rubble.done')&&disk.rows.length===1);
    assert.equal(hero.p.allow,1.75);
    interrupt=false;t+=751;api.tick(.75,t)
  }
  assert.equal(disk.rows.length,0);
  assert.equal(hero.out.filter(m=>m.t==='rubble.done').length,1);
  const bonus=partial?1.75:52.5;
  assert.equal(hero.p.allow,bonus);
  for(const {p} of rest)assert.equal(p.allow,1.75,p.name);
  if(!partial){
    function walk(user,n){user.send({t:'pos',x:x+n,y:.05,z,a:0,shift:0})}
    // No elapsed-time movement credit from the synthetic test clock.
    hero.p.stamp=t;
    walk(hero,55);
    assert.equal(hero.p.x,x);assert.equal(hero.p.allow,52.5);
    walk(hero,50);
    assert.equal(hero.p.x,x+50);assert.equal(hero.p.allow,2.5);
    walk(hero,0);
    assert.equal(hero.p.x,x+50);assert.equal(hero.p.allow,2.5);
    t+=400;api.tick(.4,t);
    assert.equal(hero.p.allow,2.5);
    assert.equal(hero.out.filter(m=>m.t==='rubble.done').length,1)
  }
  game.close()
}
scenario(true);scenario();scenario(false,true);
console.log('PASS real room movement, exact newly restored solid, no credit outside, no early grant during storage retry, capped 50 m exit and no second grant');
