// The provider and initial monster placement are controlled by the local test. All aiming, ammunition, pickup and rewards run in the game.
import {strict as assert} from 'node:assert';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
export default async function({srv,work,auth,launch,wait,snap,until,at,click,fill,key,sheet,faults,app,exit}){
 const events=[];
 const {creatures,loot}=srv.r.ctx.modules.field;
 let player;
 const ticker=setInterval(()=>{
  const p=[...srv.r.players.values()][0];
  if(!p||!p.started||player)return;
  player=p;p.nextSpawn=Date.now()+80000;
  const n={id:3307,kind:'web',x:p.x+Math.sin(p.a)*12,z:p.z-Math.cos(p.a)*12,y:p.y,a:0,hp:55,until:Date.now()+60000,swing:Date.now()+30000,hit:0,stop:Date.now()+30000};
  creatures.set(n.id,n);
  events.push({p:[p.x,p.y,p.z,p.a],n,ammo:p.data.field.ammo.pulse});
  p.ws.on('message',(s,binary)=>{
    if(binary)return;
    const {t,seq,gun,x,y,z,hit}=JSON.parse(s);
    if(t.startsWith('field.'))events.push({t,seq,gun,x,y,z,hit,hp:n.hp,drops:[...loot.values()].length,ammo:p.data.field.ammo.pulse});
  })
 },20);
 const up=k=>'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Key'+k+'",key:"'+k.toLowerCase()+'",bubbles:true,cancelable:true}))';
 try{
  await launch('field',[...auth(1),wait(1350),snap('sight'),key('K'),wait(1100),up('K'),wait(400),snap('shots'),key('X').replace('KeyX','ShiftRight'),key('W'),wait(2200),up('W'),up('X').replace('KeyX','ShiftRight'),wait(900),snap('pickup'),key('P'),until(at('[data-app="kit"]')),click('[data-app="kit"]'),wait(350),sheet,snap('acquired'),click('#onHome'),...app('wallet'),click('#onHang'),...exit]);
  events.push({end:[player.x,player.y,player.z],ammo:player.data.field.ammo,cash:player.cash,kills:player.data.field.kills});
  console.log('field summary',JSON.stringify(events).slice(0,960));
  writeFileSync(join(work,'results.json'),JSON.stringify(events,null,2));
  assert.equal(player.data.field.kills,1);
  assert.equal(loot.size,0);
  assert.equal(player.cash,60);
 }finally{clearInterval(ticker)}
}
