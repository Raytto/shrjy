// Two independent WebViews share the same room and damage stream.
import {inspectedRoom} from './homes-hosted.mjs';
import {join} from 'node:path';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
function inspect(){
  const key='l-46.-265.1c',R=CDRoads;
  function context(){
    const a=R.footprintCenter(key);if(!a)return {};
    const t=R.tiles.get(R.id(floor(a[0]/R.tileSpan),floor(a[1]/R.tileSpan)));
    const b=t?.lots?.find(q=>q.key===key);
    if(!b)return {};
    const A=R.homeQA,p=A.plan(b);
    const drawn=text=>!!t.mesh?.children.some(m=>m.name.startsWith(text+' '+key));
    return {b,p,A,drawn}
  }
  function stats(tag){
    const {b,p,A,drawn}=context();if(!b||!p)return {tag,ready:false};
    const room=R.walkUps.room(player)?.tag||'outside';
    const peers=[...Online.peers.values()].map(o=>R.walkUps.room(o)?.tag||'outside');
    const floors=R.lotFloor(player.x,p.h,player.z,.319);
    const q=V(...A.point(p,3.01,p.h,1.17));
    const solid=abs(R.lotFloor(q.x,p.h,q.z,.319)-p.h)<.01;
    const detail=drawn('住宅陈设'),entry=drawn('单元门'),base=drawn('住宅');
    return {tag,room,peers,key,down:!!b.down,solid,entry,base,detail,ready:Online.connected,
      y:player.y,feet:floorAt(player.x,player.y,player.z),floor:Number.isFinite(floors)?floors:null,
      gl:renderer.getContext().getError(),attempts,
      signature:tag==='intact'?JSON.stringify(A.level(p,1).boxes):''}
  }
  let attempts=0;
  function fire(){
    const {b,p,A}=context();
    if(!b||b.down||attempts>=20)return;
    const hit=V(...A.point(p,1.023,p.h+1.23,.038));
    if(FieldNet.fire('pulse',hit)){
      attempts++;RubbleNet.lotHit(b,hit,1)
    }
    setTimeout(fire,378)
  }
  function together(){
    const v=stats('probe');
    return v.ready&&v.solid&&v.entry&&v.detail&&v.base&&v.room.includes('201')&&v.peers.includes(v.room)
  }
  function down(){
    const v=stats('down');
    return v.down&&!v.solid&&!v.base&&!v.detail&&!v.entry
  }
  window.residenceCheck={stats,together,down,fire}
}
await inspectedRoom(import.meta.url,inspect,s=>s.replace('return {init,nearLots,segments,','return {homeQA:WalkUpPlan,init,nearLots,segments,'));
export default async function({srv,work,auth,launch,wait,snap,until,click,at,streetPhone,exit}){
  const ctx=srv.r.ctx,{motor,rubble,field}=ctx.modules;
  const joinMotor=motor.join,handleField=field.handle;
  let joins=0,shots=0;
  motor.join=p=>{
    joinMotor(p);p.nextSpawn=ctx.clock()+130000;
    const home=[[-1446.31447,3.15,-8451.08265,-1.60148],[-1447.88174,3.15,-8451.03455,1.54011]];
    const point=home[joins++]||[-1443.17,0,-8446.81,3.11];
    assert(ctx.teleport(p,...point))
  };
  field.handle=(p,m)=>{
    const before=p.data.field?.ammo?.pulse,res=handleField(p,m);
    if(m.t==='field.shot'&&p.data.field.ammo.pulse===before-1)shots++;
    return res
  };
  const page='residenceCheck.',state=tag=>page+'stats("'+tag+'")';
  const run=(id,shooter)=>launch('home'+id,[...auth(id),
    state('arrival'),until(page+'together()'),state('intact'),snap('home'+id+'-up'),
    ...(shooter?[wait(1360),page+'fire()||true']:[]),until(page+'down()'),wait(1320),
    state('down'),snap('home'+id+'-down'),
    ...(shooter?[]:[...exit,wait(220),click('#joinOnline'),until(at('#onGo')),click('#onGo'),
      ...streetPhone(),until(page+'down()'),state('returned'),snap('home'+id+'-return')]),
    ...exit],shooter?1024:844,shooter?576:390);
  const logs=await Promise.all([run(1,true),run(2,false)]);
  const rows=logs.flatMap(log=>log.trim().split(/\r?\n/).filter(s=>s.startsWith('{')).map(JSON.parse).filter(v=>v.tag));
  const intact=rows.filter(r=>r.tag==='intact'),down=rows.filter(r=>['down','returned'].includes(r.tag));
  assert.equal(intact.length,2);assert.equal(down.length,3);
  assert(intact.every(v=>!v.gl&&v.ready&&v.solid&&v.entry&&v.base&&v.detail&&v.room.includes('201')&&v.peers.includes(v.room)));
  assert(intact[0].signature&&intact[0].signature===intact[1].signature);
  assert(down.every(v=>v.down&&v.ready&&!v.gl&&!v.solid&&!v.entry&&!v.base&&!v.detail));
  assert(shots>=18&&shots<=20);
  const result={joins,shots,stats:rubble.stats(),rows};
  writeFileSync(join(work,'homes-online.json'),JSON.stringify(result));
  console.log('PASS shared layout, current floors, collapse and rejoin',joins,shots,result.stats)
}
