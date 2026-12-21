// Host plays on a phone, guest accepts invitations with a gamepad.
// Exercise paid kart driving and leaving, then a free two-player table
// with two AI seats. Only the SMS provider and input devices are simulated.
// $env:SHRJY_FIXTURE=(Resolve-Path 'tests/activity-mixed.mjs').Path
// node tests/online-game.mjs custom
import assert from 'node:assert/strict';
import B from '../hosting/online/mahjong-rules.mjs';
import {DatabaseSync} from 'node:sqlite';
import {join as path} from 'node:path';
export default async function({srv,work,launch,auth,wait,snap,until,at,key,sheet,faults,exit}){
 const ctx=srv.r.ctx,mod=ctx.modules.activity,handle=mod.handle,send=ctx.send;
 const seat={};
 const a={moves:[],speed:{},reset:{},balance:[],leave:[],dual:0};
 ctx.send=(p,m,...rest)=>{
    if(m.t==='activity.tiles'&&m.s.ps.filter(q=>q.bot).length===2)a.dual++;
    if(m.t==='activity.race')seat[p.id]=m.members.findIndex(q=>q.id===p.id);
    if(m.t==='activity.field')a.speed[p.name]=Math.max(Math.abs(m.rows[seat[p.id]][4]),a.speed[p.name]||0);
    if(m.t==='activity.exit')a.leave.push([p.name,p.cash]);
    if(m.t==='activity.reset')a.reset[p.name]=(a.reset[p.name]||0)+1;
    return send(p,m,...rest)
 };
 mod.handle=(p,m)=>{
   if(m.t==='activity.play')a.moves.push([p.name,m.op]);
   return handle(p,m)
 };
 const btn=i=>['window.pad.buttons['+i+']={pressed:true,value:1}',wait(150),'window.pad.buttons['+i+']={pressed:false,value:0}',wait(160),focus];
 const pad=['(()=>{window.pad={connected:true,index:0,mapping:"standard",axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};Object.defineProperty(document,"hasFocus",{configurable:true,value:()=>true});Object.defineProperty(navigator,"getGamepads",{configurable:true,value:()=>{window._seen=(window._seen||0)+1;return [window.pad]}});return true})()',
   until('window._seen>=3'),'window.pad.axes[2]=.62',until('document.body.classList.contains("padMode")'),'window.pad.axes[2]=0',wait(290)];
 const focus='(()=>{const e=document.activeElement;return e.id||Object.keys(e.dataset).map(k=>k+":"+e.dataset[k]).join(",")||e.tagName})()';
 const touch='(()=>{for(const type of ["pointerdown","pointercancel"])document.querySelector("#world").dispatchEvent(new PointerEvent(type,{pointerType:"touch",pointerId:9,isPrimary:true,clientX:innerWidth/2,clientY:innerHeight/2,bubbles:true,cancelable:true}));return true})()';
 const point=(s,action='tap')=>'(()=>{const e='+at(s)+';if(!e)return "missing";e.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"});const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,hit=document.elementFromPoint(x,y),tag=e.dataset.ma||e.dataset.act||e.id||e.dataset.ref||e.tagName;if(!e.contains(hit)||e.disabled)return "blocked:"+tag+" by "+(hit?.id||hit?.className||"-");for(const type of '+JSON.stringify(action==='tap'?['pointerdown','pointerup']:['pointer'+action])+')e.dispatchEvent(new PointerEvent(type,{pointerType:"touch",pointerId:11,isPrimary:true,bubbles:true,cancelable:true,clientX:x,clientY:y}));'+(action==='tap'?'e.click();':'')+'return "touch:"+tag})()';
 const click=s=>[until(at(s)),point(s)];
 const act=k=>'[data-act="'+k+'"]',ma=k=>'[data-ma="'+k+'"]';
 const tap=k=>click(act(k)),tile=k=>click(ma(k)),on=k=>until(at(k));
 const press=k=>until('document.activeElement==='+at(k)),ready=k=>until(at(k)+'&&!'+at(k)+'.disabled');
 const join=k=>[until(at('#onMobile[data-club-badge]')),...btn(14),on('[data-club-open]'),snap(k+'-invite'),focus,press('[data-club-open]'),...btn(0),on(act('join')),press(act('join')),...btn(0),on(act('ready')),press(act('ready')),...btn(0),sheet,snap(k+'-guest-ready')];
 const host=(k,sel)=>[until('!'+at('#onMobile')+'.hidden'),...click('#onMobile'),...click('[data-app="'+k+'"]'),...(k==='race'?tap('team'):[]),...tap(sel),...(k==='race'?tap('lap1'):tap('free')),...tap('pals'),...tap('create'),...click('[data-act^="invite"]'),...tap('ready'),until(at(act('start'))+'.disabled&&'+at(act('start'))+'.innerText.includes("回应")'),snap(k+'-pending'),ready(act('start')),sheet,snap(k+'-host-ready'),...tap('start')];
 const street=until(at('#sheet')+'.hidden');
 const start=until(at('#cupView')+'&&!'+at('#cupView')+'.hidden');
 // A missing suit changes the hint, and a legal kong or win is a suggestion
 // rather than an auto-selected discard. Wait for our actual turn and tap
 // a legal tile only in those two cases. Verify the discard at the server.
 const legal='#teaTiles [data-tile]:not(:disabled)';
 const live=until(at(ma('out'))+'&&'+at(legal));
 const choose='(()=>{if(!'+at(ma('out'))+'.disabled)return "suggested discard";'+
   'const h='+at('#teaHint')+'.innerText;const opt=h.includes("可以开杠")?"kong":h.includes("可以胡牌")?"hu":"";'+
   'if(!opt||!document.querySelector("[data-ma^="+opt+"]"))return "blocked:invalid advice";return "advice "+opt+" "+'+point(legal)+'})()';
 const owner=[...auth(1),touch,wait(450),...host('race','trackkart'),start,wait(3900),snap('race-touch'),
   point('#cupGas','down'),wait(1320),snap('race-gas'),point('#cupGas','up'),point('#cupBrake','down'),wait(570),point('#cupBrake','up'),
   ...click('#cupView [data-ref="reset"]'),wait(520),...click('#cupView [data-ref="menu"]'),on('#clubStandings'),sheet,snap('race-touch-menu'),
   ...click('[data-netrace="go"]'),wait(1400),...click('#cupView [data-ref="menu"]'),...click('[data-netrace="leave"]'),street,wait(2900),
   ...host('mahjong','table0'),on('#teaRoom'),on(ma('suggest')),snap('tea-touch'),...tile('suggest'),ready(ma('swap')),...tile('swap'),
   on(ma('lack0')),snap('tea-deficient'),...tile('lack0'),live,wait(500),...tile('suggest'),choose,ready(ma('out')),...tile('out'),snap('tea-played'),wait(2800),
   ...tile('exit'),snap('touch-cancel'),...tile('settle'),street,wait(480),faults,...exit];
 const guest=[...auth(2),...pad,...join('race'),start,wait(3900),snap('race-pad'),
   'window.pad.buttons[7]={value:1,pressed:true}',wait(1300),'window.pad.buttons[7]={value:0,pressed:false}',wait(240),snap('race-drive'),
   ...btn(2),wait(440),...btn(9),on('#clubStandings'),snap('race-pad-menu'),sheet,...btn(1),street,...btn(9),on('#clubStandings'),
   ...btn(5),press('[data-netrace="leave"]'),...btn(0),street,wait(480),
   ...join('tea'),on('#teaRoom'),on(ma('suggest')),wait(310),snap('tea-pad'),focus,
   ...btn(2),ready(ma('swap')),...btn(3),on(ma('lack0')),wait(210),snap('tea-pad-lack'),focus,...btn(0),wait(550),sheet,snap('tea-pad-play'),
   ...btn(1),on(ma('settle')),snap('tea-pad-cancel'),...btn(5),press(ma('settle')),...btn(0),street,wait(490),faults,...exit];
 // Optional reproducible hands. Seed 1 forces a missing-suit discard.
 // Seed 89 has an available kong after exchanging the suggested tiles.
 const deal=B.newRound,scenario=process.argv[3];
 if(scenario==='kong'||scenario==='forced'){
    let state=scenario==='kong'?89:1;
    B.newRound=unit=>deal(unit,()=>((state=Math.imul(1664525,state)+1013904223>>>0)/2**32))
 }
 try{
   const [o,g]=await Promise.all([launch('owner',owner,360,648),launch('guest',guest,730,390)]);
   assert.ok(!o.includes('blocked:')&&!o.includes('missing'));
   if(scenario==='kong')assert.match(o,/"advice kong touch:BUTTON"/);
   if(scenario==='forced')assert.match(o,/"suggested discard"/);
   const db=new DatabaseSync(path(work,'players.sqlite'),{readOnly:true});
   try{a.balance=db.prepare('SELECT delta,balance FROM balance_log ORDER BY seq').all()}finally{db.close()}
   assert.equal(a.moves.filter(([name,op])=>name==='街坊1'&&op==='out').length,1);
   assert.equal(a.balance.length,2);assert.ok(a.balance.every(row=>row.delta===-20&&row.balance===30));
   assert.equal(a.leave.length,4);assert(a.dual>2);
   assert.equal(Object.keys(a.reset).length,2);
   assert.equal(Object.keys(a.speed).length,2);
   for(const [name,speed] of Object.entries(a.speed)){
     assert(speed>4);for(const op of ['swap','missing'])assert(a.moves.some(r=>r[0]===name&&r[1]===op))
   }
   assert.equal(srv.r.players.size,0)
 }finally{B.newRound=deal;ctx.send=send;mod.handle=handle;console.log('mixed activity',JSON.stringify(a))}
}
