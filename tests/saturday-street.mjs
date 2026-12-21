// SHRJY_FIXTURE=tests/saturday-street.mjs node tests/online-game.mjs saturday
// Place both players and move the carrier from D5 to D3. The rest uses the real button bindings,
// hosted build, street socket, server timers and vehicle ownership rules.
import assert from 'node:assert/strict';
export default async function({srv,auth,launch,wait,snap,until,at,faults,exit}){
 const {ctx}=srv.r,arrivals=[],states=[new Set(),new Set()],actions=[],receipts=[];
 let placed=false,team=false;
 const watch=(p,i)=>{
  const ws=p.ws,send=ws.send.bind(ws);
  ws.send=(value,...args)=>{
   if(typeof value==='string'&&value.startsWith('{"t":"saturday.')){
    const {scene:s}=JSON.parse(value);
    const stage=!s?'clear':s.paper.mode==='carried'?'carried '+s.paper.holder:
      s.paper.mode==='loose'?'loose':s.truck.reason||s.pot.mode;
    states[i].add(stage);
    if(s?.members.length===2)team=true
   }
   return send(value,...args)
  }
 };
 const module=ctx.modules.saturday,handle=module.handle;
 module.handle=(p,m)=>{actions.push([p.id,m.a||m.t]);const r=handle(p,m);if(m.a==='pick')ctx.teleport(p,-164.5,.04,72,-Math.PI/2);return r};
 const pay=ctx.pay;
 ctx.pay=(p,n,...args)=>{receipts.push([p.id,n]);return pay(p,n,...args)};
 const timer=setInterval(()=>{
  if(placed)return;
  const users=[...ctx.players.values()].filter(p=>p.started).sort((a,b)=>a.name.localeCompare(b.name));
  if(users.length!==2)return;
  placed=true;
  for(const [i,p] of users.entries()){
   arrivals.push({id:p.id,cash:p.cash,player:p});
   p.nextSpawn=Date.now()+180000;
   watch(p,i);
   ctx.teleport(p,i?-168.1:-58,.04,i?74.6:-73.5,i?0:-Math.PI/2)
  }
 },50);
 const hud=at('#satHud'),shown=word=>until('!'+hud+'.hidden&&'+hud+'.innerText.includes('+JSON.stringify(word)+')');
 const press=word=>'Array.from('+hud+'.querySelectorAll("button")).find(b=>!b.hidden&&b.innerText.includes('+JSON.stringify(word)+')).click()';
 const button=at('#satHud [data-sat="0"]');
 const shortcut=word=>until('!'+hud+'.hidden&&!'+button+'.hidden&&/^[EFRTG] /.test('+button+
  '.innerText)&&'+button+'.innerText.includes('+JSON.stringify(word)+')');
 // A fresh room snapshot can move the next shortcut before keyup arrives.
 const send=down=>'(()=>{const b='+button+';'+(down?'b.keyHeld=b.innerText[0];':'')+
  'const k=b.keyHeld;document.body.dispatchEvent(new KeyboardEvent("'+(down?'keydown':'keyup')+
  '",{code:"Key"+k,key:k.toLowerCase(),bubbles:true,cancelable:true}))})()';
 const primary=send(true),up=send(false);
 const done=[until(at('[data-sat=leave]')+'.hidden'),wait(280),faults,...exit];
 const first=[...auth(1),shortcut('捡锅'),wait(1200),snap('d5'),primary,up,shortcut('按住甩锅'),
   wait(340),primary,wait(545),up,shown('复盘'),snap('pot'),
   shortcut('拾回星期六'),primary,up,shown('折好日历'),press('折好日历'),shown('展开星期六'),
   snap('handover'),wait(650),press('借抓手车'),shown('放下日历'),wait(970),snap('van'),press('退出'),...done];
 const second=[...auth(2),shown('加入抢星期六'),press('加入抢星期六'),shown('退出'),
   shortcut('揭下星期六'),wait(440),snap('tail'),primary,up,shown('放下日历'),wait(500),
   press('放下日历'),shown('拾回星期六'),wait(2100),press('退出'),...done];
 try{
  await Promise.all([launch('cook',first,1080,620),launch('rider',second,844,390)]);
  assert.equal(arrivals.length,2);
  const [a,b]=arrivals;
  assert(team);
  for(const row of states){
   for(const k of ['hand','flying','复盘','carried '+b.id,'loose','carried '+a.id,'clear'])assert(row.has(k),k)
  }
  assert(actions.some(([id,k])=>id===a.id&&k==='van'));
  assert.deepEqual(receipts,[]);
  for(const {cash,player} of arrivals){assert(!player.ride);assert.equal(player.cash,cash)}
 }finally{
  clearInterval(timer);ctx.pay=pay;module.handle=handle;
  console.log('Saturday street',JSON.stringify({team,states:states.map(q=>[...q]),actions,receipts,loans:arrivals.map(v=>v.player.ride?.style??null)}))
 }
}
