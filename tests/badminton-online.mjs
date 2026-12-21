// SHRJY_FIXTURE=tests/badminton-online.mjs node tests/online-game.mjs custom
// Only the initial position is supplied by the isolated loopback room.
// Follow the public on-screen cue in the unmodified hosted client.
import assert from 'node:assert/strict';
export default async function run({srv,origin,auth,launch,wait,snap,until,at,click,key,sheet,faults,exit}){
  assert.equal(new URL(origin).hostname,'127.0.0.1');
  const {ctx}=srv.r,{motor}=ctx.modules,join=motor.join;
  let player,cash,rev,ledger;
  motor.join=p=>{
    join(p);p.nextSpawn=ctx.clock()+125000;
    player=p;cash=p.cash;rev=p.data.field.kit.rev;ledger=p.ledger.length;
    const a=.654;
    assert(ctx.teleport(p,-1662.057-4.78*Math.sin(a),.025,-12401.648+4.78*Math.cos(a),a))
  };
  const tap=[key('E'),key('E').replace('keydown','keyup')];
  const ready=until(at('#streetPlay:not([hidden])')+'?.textContent.includes("打羽毛球")');
  const play=await launch('shuttle',[
    ...auth(2),ready,snap('shuttle-arrive'),...tap,
    until(at('#tcGames')+'?.innerText.includes("羽毛球")'),sheet,snap('shuttle-open'),click('#tcHit'),
    until(at('#tcRing.tcNow:not([hidden])')),click('#tcHit'),
    until(at('#tcTip')+'?.innerText.includes("第 3 拍")'),sheet,snap('shuttle-return'),
    click('#tcReset'),until(at('#tcTip')+'?.textContent.includes("发球")'),click('#tcExit'),
    until('!'+at('#tennisCourt')),wait(450),ready,snap('shuttle-exit'),faults,...exit
  ],1280,720);
  assert(play.includes('四中羽毛球')&&play.includes('第 3 拍'));
  assert.equal(player.cash,cash);assert.equal(player.data.field.kit.rev,rev);
  assert.equal(player.ledger.length,ledger);assert.equal(srv.r.players.size,0);
  console.log('PASS Online badminton: held kit and balance, third shot, restart, exit, logout')
}
