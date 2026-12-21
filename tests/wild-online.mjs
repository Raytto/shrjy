// Test the same near beach and ray as an ordinary Online player. The room
// provides test accounts with eleven rail shots, ordinary cadence and life.
import {inspectedRoom} from './homes-hosted.mjs';
import orbs from '../hosting/online/orbs.mjs';
import {join} from 'node:path';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
function inspect(){
 let input;
 const bee=()=>OrbWild.list.find(n=>n.kind==='moth'&&hypot(n.homeX-542,n.homeZ+1448)<20);
 const visitor=()=>OrbWild.qaVisitors?.values().next().value;
 function state(tag){
   const n=bee(),ray=camera.getWorldDirection(V()),cast=gameCast(camera.position,ray,220,0,.088,true,false,true);
   return {tag,active:Online.active,avatar:[player.x,player.y,player.z],hp:guard.hp,rounds:FieldNet.ammo('rail'),
     gun:guard.path,clip:guard.clip,others:Online.peers.size,kills:guard.kills,
     orb:OrbTeam.count,held:OrbTeam.slots.find(o=>o?.kind==='moth')?.id||null,ally:OrbWild.allies[0]?.kind||null,
     bound:OrbWild.allies[0]?.item.allyId,patrol:FieldNet.units.find(o=>o.id===930022)?.hp,
     guest:visitor()?.kind||null,guestId:OrbWild.qaVisitors?.keys().next().value,guestHit:visitor()?.strike,
     roller:OrbTeam.roll?.t,verdict:OrbTeam.roll?.end,input,equipped:Pack.selected(guard),holdingBee:OrbTeam.selected()?.kind==='moth',
     slime:OrbWild.list.find(o=>o.kind==='slime'&&abs(o.homeX-478)<5)?.hp,
     first:cast.hits[0]?.n?.name||null,wall:cast.wall.o?.type||null,wallAt:cast.wall.d,
     target:n?[n.x,n.y,n.z,n.hp,n.alert,n.wind]:null,gl:renderer.getContext().getError()}
 }
 function start(orb=false){
   modeCam=0;aiming=true;aimBlend=1;BasinRain.choose(2);
   if(!orb)input=equipTestItem('path-rail');
   return {tag:'start',dens:OrbWild.list.map(n=>[n.kind,n.homeX,n.y,n.homeZ,n.hp])}
 }
 function look(away=false){
   const n=bee();if(!n)throw Error('missing wild bee');
   const dx=n.x-player.x,dz=n.z-player.z;
   player.a=atan2(dx,-dz)+(away?1.29:0);
   player.p=away?.36:atan2(n.y+n.height*.437-player.y-1.727,hypot(dx,dz));
   aiming=true;aimBlend=1;display(.016);
   return state(away?'miss-aim':'aim')
 }
 function shoot(away=false){
   look(away);const shot=state(away?'miss':'cast');
   fireGuard(W*.5,H*.5);
   return shot
 }
 function select(release=false){
   input=equipTestOrb(release?'orb-'+OrbTeam.slots.findIndex(o=>o?.kind==='moth'):'orb-empty');
   return state(release?'release-aim':'orb-aim')
 }
 function cast(release=false){
   if(release){player.a=-1.49;player.p=-.29;display(.016)}
   else look();
   useAt(W*.5,H*.5);
   return state(release?'release':'throw')
 }
 function watch(){
   const n=visitor(),dx=n.x-player.x,dz=n.z-player.z;
   player.a=atan2(dx,-dz);
   player.p=atan2(n.y+n.height*.47-player.y-1.727,hypot(dx,dz));
   aiming=false;aimBlend=0;display(.016);
   if(OrbWild.describe(n)||OrbWild.allies.includes(n)||OrbWild.list.includes(n)||OrbWild.capture(n))
     throw Error('remote ally entered an interactable list');
   return state('peer-ally')
 }
 window.parkWildTest={state,start,look,shoot,select,cast,watch,away:()=>Online.send({t:'field.qaWildAway'})}
}
const orbUI=readFileSync(new URL('./scenarios/orb-input.js',import.meta.url),'utf8');
await inspectedRoom(import.meta.url,'()=>{'+orbUI+'\n('+inspect+')()}',body=>body.includes('function watchPeers(dt)')?
  body.replace('return {list,allies,setup,tick,draw,hud,hurt,describe','return {qaVisitors:visitors,list,allies,setup,tick,draw,hud,hurt,describe'):body);
export default async function({srv,work,auth,launch,wait,snap,until,click,at:element,streetPhone,exit}){
  const baseline=process.env.WILD_BEFORE==='1',ctx=srv.r.ctx,{field,motor}=ctx.modules;
  const capture=process.env.WILD_CAPTURE==='1';
  const joinField=field.join,joinMotor=motor.join,handle=field.handle;
  const wire=[];let patrol;
  field.join=p=>{p.data.field.ammo.rail??=11;joinField(p)};
  motor.join=p=>{
    joinMotor(p);p.nextSpawn=ctx.clock()+120000;
    const origin=p.name==='街坊2'?[549,0,-1449,-1.82]:[545.2,0,-1450.6,-2.39];
    assert(ctx.teleport(p,...origin))
  };
  field.handle=(p,m)=>{
    if(capture&&m.t==='field.qaWildAway')return ctx.teleport(p,545.2,0,-1450.6,-2.39);
    if(m.t==='field.shot'||m.t.startsWith('field.wild'))wire.push({who:p.name,...m});
    const r=handle(p,m);
    if(capture&&m.t==='field.wildAssist'&&m.type==='wild'&&!patrol){
      // Spawn a regular patrol beside the bee after the wild strike.
      // The same released companion must change targets by itself.
      const t=ctx.clock();
      patrol={kind:'pup',id:930022,hp:88,x:m.ax+.33,y:0,z:m.az+.23,until:t+120000,swing:t+90000,hit:0,at:t};
      field.creatures.set(patrol.id,patrol)
    }
    return r
  };
  if(capture){
    const service=orbs(ctx,()=>.052),action=service.handle;
    Object.assign(ctx.modules.orbs,service);
    ctx.modules.orbs.handle=(p,m)=>{
      wire.push({who:p.name,...m});
      if(m.t!=='orbs.capture')return action(p,m);
      // Control only the success roll. Move both test players to the next
      // actual den after the throw. Release uses the ordinary aiming path.
      const r=action(p,m);
      for(const q of ctx.players.values())assert(ctx.teleport(q,q===p?482.2:481.5,.01,q===p?-1372.6:-1376.5,-1.49));
      return r
    }
  }
  const q='parkWildTest.',see=tag=>q+'state("'+tag+'")',pair=until('parkWildTest.state("probe").others>0');
  const pilot=capture?launch('catcher',[...auth(1),q+'start(true)',pair,wait(470),q+'select()',wait(371),
    q+'cast()',wait(760),see('rolling'),snap('bee-rolling'),until(see('progress')+'.held==="bee"'),see('captured'),snap('bee-caught'),
    wait(740),q+'select(true)',wait(371),q+'cast(true)',until(see('progress')+'.ally==="moth"'),see('ally'),
    snap('bee-ally'),until(see('sample')+'.slime===24'),see('assist-wild'),snap('bee-assist-wild'),
    until(see('sample')+'.patrol===80'),see('assist-patrol'),snap('bee-assist-patrol'),
    q+'away()',until(see('sample')+'.ally===null'),see('away'),wait(1040),...exit],1240,718):launch('shooter',[...auth(1),q+'start()',wait(470),...(baseline?[]:[pair]),
    q+'shoot(true)',wait(540),see('after-miss'),q+'look()',wait(310),snap('bee-aim'),
    q+'shoot()',...(baseline?[wait(220)]:[until(see('sample')+'.target?.[3]===18')]),see('hit'),snap('bee-hit'),
    ...(baseline?[wait(1660)]:[until(see('sample')+'.hp<80')]),see('retaliated'),snap('bee-reply'),
    ...(!baseline?[q+'shoot()',wait(600),see('removed'),snap('bee-cleared'),
      ...exit,wait(300),click('#joinOnline'),until(element('#onGo')),click('#onGo'),
      ...streetPhone(),see('rejoined')]:[]),...exit],1240,718);
  const jobs=[pilot];
  if(!baseline)jobs.push(launch('witness',[...auth(2),pair,q+'start()',q+'look()',
    ...(capture?[]:[until(see('sample')+'.target?.[3]===18'),see('peer'),snap('bee-peer')]),
    until(see('sample')+'.target===null'),see('peer-end'),
    ...(capture?[until(see('sample')+'.guest==="moth"'),wait(430),q+'watch()',snap('peer-ally'),
      until(see('sample')+'.slime===24'),until(see('sample')+'.guestHit>0'),see('peer-wild'),
      until(see('sample')+'.patrol===80'),see('peer-patrol'),until(see('sample')+'.guest===null'),see('peer-clear')]:[]),...exit],844,390));
  const finished=await Promise.allSettled(jobs);
  const rows=finished.flatMap(({value})=>value?value.trim().split(/\r?\n/).filter(s=>s.startsWith('{')).map(JSON.parse):[]);
  writeFileSync(join(work,'wild.json'),JSON.stringify({wire,rows}));
  for(const job of finished)if(job.status==='rejected')throw job.reason;
  const at=key=>rows.find(a=>a.tag===key);
  assert(rows.every(r=>!r.gl));
  if(capture){
    assert.equal(at('orb-aim').equipped,'orb-empty');assert(at('captured').holdingBee,'new bee is held automatically');
    assert(at('release-aim').input.key>1&&at('release-aim').input.key<10,'bee orb has a real hotkey');
    assert.equal(at('captured').held,'bee');assert.equal(at('captured').orb,9);
    assert.equal(at('captured').target,null);assert.equal(at('peer-end').target,null);
    assert.equal(at('ally').ally,'moth');assert.equal(at('ally').held,null);
    assert.equal(at('ally').hp,80);assert.equal(at('peer-end').hp,80);
    assert.equal(wire.filter(m=>m.t==='orbs.capture').length,1);
    assert.equal(wire.filter(m=>m.t==='orbs.release').length,1);
    assert.ok(at('ally').bound>0);
    assert(at('rolling').roller>0);assert.equal(at('captured').verdict,100);
    assert.equal(at('peer-ally').guestId,at('ally').bound);
    assert.equal(at('peer-ally').ally,null);assert.equal(at('peer-clear').guest,null);
    assert.equal(at('away').ally,null);assert(at('away').avatar[0]>535);
    assert(wire.some(m=>m.t==='field.wildPose'&&m.gone===at('ally').bound));
    assert(wire.every(m=>!['field.wildAssist','field.wildPose'].includes(m.t)||m.who===wire.find(v=>v.t==='orbs.release').who));
    assert(wire.filter(m=>m.t==='field.wildAssist').every(m=>m.allyId===at('ally').bound));
    assert.equal(at('assist-wild').slime,24);assert.equal(at('peer-wild').slime,24);
    assert.equal(at('assist-patrol').patrol,80);assert.equal(at('peer-patrol').patrol,80);
    assert.equal(patrol.hp,80);
    console.log('PASS shared capture, receipt, release and both wildlife / patrol strikes');return
  }
  assert.equal(at('miss').input.id,'path-rail');assert.equal(at('miss').equipped,'path-rail');
  assert.equal(at('after-miss').rounds,10);
  assert.equal(at('after-miss').target[3],41);assert.equal(at('hit').rounds,9);
  if(baseline){
    assert.equal(at('hit').target[3],41);assert.equal(at('cast').first,null);
    console.log('REPRODUCED Online cast missed the wild bee');return
  }
  assert.equal(at('cast').first,'电翅蜂');assert.equal(at('hit').target[3],18);
  assert.equal(at('peer').target[3],18);assert.equal(at('peer').hp,80);
  assert.equal(at('retaliated').hp,73);assert.equal(at('removed').target,null);
  assert.equal(at('peer-end').target,null);assert.equal(at('removed').kills,0);
  assert.equal(at('rejoined').target,null);assert.equal(at('rejoined').rounds,8);
  console.log('PASS Online wild contact, shared HP, retaliation, defeat and rejoin')
}
