// Run via tests/online-game.mjs custom with SHRJY_FIXTURE set to this module.
// Exercise the visible phone UI, Gamepad API inputs and actual local websocket.
import {strict as assert} from 'node:assert';
export default async function({srv,launch,auth,wait,snap,until,at,click,key,sheet,faults,exit}){
 const act=k=>'[data-act="'+k+'"]',inv='[data-act^="invite"]';
 const hit=k=>[until(at(k)),click(k)],tap=k=>hit(act(k));
 const enter=k=>[key('P'),...hit('[data-app="'+k+'"]')];
 const btn=i=>['window.pad.buttons['+i+']={pressed:true,value:1}',wait(105),'window.pad.buttons['+i+']={pressed:false,value:0}',wait(156)];
 const activate=[
  '(()=>{window.pad={connected:true,index:0,mapping:"standard",axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};Object.defineProperty(document,"hasFocus",{configurable:true,value:()=>true});Object.defineProperty(navigator,"getGamepads",{configurable:true,value:()=>[window.pad]});return true})()',
  wait(100),'window.pad.axes[2]=.62',wait(100),'window.pad.axes[2]=0',wait(180)
 ];
 const letter='[data-club-open]';
 const request=[until(at('#onMobile[data-club-badge]')),key('P'),until(at(letter)),sheet];
 const host=[...auth(1),...enter('mahjong'),...tap('table0'),...tap('pals'),...tap('free'),...tap('create'),...hit(inv),
   until(at(inv)+'.disabled&&'+at(inv)+'.innerText.includes("这次不参加")'),snap('declined'),sheet,...tap('leave'),
   wait(1300),click('#onHang'),...enter('race'),...tap('team'),...tap('trackkart'),...tap('all'),...tap('create'),...hit(inv),...tap('ready'),
   until(at(act('start'))+'&&!'+at(act('start'))+'.disabled'),snap('race-ready'),sheet,...tap('leave'),wait(740),click('#onHang'),wait(280),faults,...exit];
 const guest=[...auth(2),...request,snap('inbox'),...activate,until('!!document.activeElement?.dataset.clubOpen'),
   ...btn(0),until(at(act('decline'))),snap('tea-invite'),...tap('decline'),wait(245),click('#onHang'),
   until('!'+at('#onMobile[data-club-badge]')),...request,snap('public-invite'),...hit(letter),
   until(at(act('join'))),...activate,until('document.activeElement?.dataset.act==="join"'),...btn(0),
   until(at(act('ready'))),until('document.activeElement?.dataset.act==="ready"'),snap('pad-ready'),...btn(0),
   until(at(act('ready'))+'.innerText.includes("取消准备")'),until(at(act('start'))),sheet,...tap('leave'),
   wait(380),click('#onHang'),wait(280),faults,...exit];
 const logs=await Promise.all([launch('owner',host,1068,548),launch('guest',guest,375,790)]);
 assert(logs[0].includes('这次不参加'));assert(logs[1].includes('查看邀请'));assert(logs[1].includes('房主')&&logs[1].includes('公开局'));
 for(const log of logs)assert(log.includes('¥50'));assert.equal(srv.r.players.size,0);
 console.log('PASS direct and public invites, decline, pad joins and readies, host migration, no debit')
}
