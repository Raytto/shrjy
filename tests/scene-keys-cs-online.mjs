// One local street user, no payment. Run as the SHRJY_FIXTURE for
// tests/online-game.mjs campus with the frozen SHRJY_PACKAGE.
import assert from 'node:assert/strict';
export default async function({srv,auth,launch,wait,snap,until,at,click,faults,exit}){
  const {ctx}=srv.r;
  const campus=ctx.modules.campus,handle=campus.handle,orders=[];
  let who,cash;
  campus.handle=(p,m)=>{orders.push(m.t);return handle(p,m)};
  const timer=setInterval(()=>{
    if(who)return;
    who=[...ctx.players.values()].find(p=>p.started);
    if(!who)return;
    cash=who.cash;who.nextSpawn=Date.now()+120000;
    ctx.teleport(who,-542,.04,-997,Math.PI/2,true)
  },45);
  function action(){
    const hint=document.querySelector('#csEnter span').textContent;
    const letter=hint.match(/(?:按|Press)\s+([EFRTG])$/)?.[1];
    if(!letter)throw Error('unknown registration hint '+hint);
    function tap(code,key){
      for(const type of ['keydown','keyup'])document.body.dispatchEvent(new KeyboardEvent(type,
        {code,key,bubbles:true,cancelable:true}))
    }
    tap('Backquote','~');
    if(document.querySelector('#csSignup'))throw Error('old registration shortcut still active');
    tap('Key'+letter,letter.toLowerCase());return {letter,hint}
  }
  try{
    const gate=at('#csEnter:not([hidden])'),sign=at('#csSignup');
    const script=[...auth(1),until(gate+'&&/(?:按|Press)\\s+[EFRTG]/.test('+gate+'.innerText)'),snap('cs-key'),
      '('+action.toString().replaceAll('\n',' ')+')()',
      until(sign+'&&!!'+sign+'.dataset.cash'),wait(280),snap('cs-registration'),
      click('#onHang'),until(at('#sheet')+'.hidden'),wait(360),faults,...exit];
    const log=await launch('cs-key',script,1280,720);
    assert.match(log,/"letter":"[EFRTG]"/);
    assert(orders.includes('campus.info'));
    assert(!orders.includes('campus.join')&&!orders.includes('campus.cancel'));
    assert.equal(who.cash,cash);assert(!who.data.campusEntry);
    console.log('PASS CS signup key, phone only')
  }finally{clearInterval(timer);campus.handle=handle}
}
