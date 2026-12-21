// Simulate gamepad -> pointer handoff. The pointerdown that deactivates
// the controller must not remove its target before pointerup fires.
// $env:SHRJY_FIXTURE=(Resolve-Path 'tests/street-handoff.mjs').Path
// node tests/online-game.mjs custom
import assert from 'node:assert/strict';
export default async function({srv,launch,wait,snap,until,at,click,auth,key,sheet,faults}){
 const pad='(()=>{const p=window._pad={connected:true,index:0,mapping:"standard",axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};Object.defineProperty(document,"hasFocus",{configurable:true,value:()=>true});Object.defineProperty(navigator,"getGamepads",{configurable:true,value:()=>{window._seen=(window._seen||0)+1;return [p]}});return true})()';
 const start=['window._seen=0',until('window._seen>=3'),'window._pad.axes[2]=.62',until('document.body.classList.contains("padMode")'),'window._pad.axes[2]=0',wait(245)];
 const pointer=(s,type)=>[until(at(s)),'(()=>{const e='+at(s)+';e.scrollIntoView({block:"center",behavior:"instant"});const r=e.getBoundingClientRect();const i={pointerType:"'+type+'",pointerId:1,isPrimary:true,bubbles:true,cancelable:true,clientX:r.x+r.width/2,clientY:r.y+r.height/2};e.dispatchEvent(new PointerEvent("pointerdown",i));const kept=e.isConnected&&e.contains(document.elementFromPoint(i.clientX,i.clientY));e.dispatchEvent(new PointerEvent("pointerup",i));if(kept)e.click();return (kept?"kept":"removed")+":"+(e.id||e.dataset.go)})()',wait(150),until('!document.body.classList.contains("padMode")')];
 const seat=auth(2),tail=seat.slice(seat.indexOf(click('#joinOnline'))+1);
 let cut=false;
 function interrupt(req){
   const p=[...srv.r.players.values()][0];
   if(!cut&&req.url==='/online/status'&&p?.started&&p.ws){cut=true;p.ws.terminate()}
 }
 const reconnect=['(()=>{window.parkOnline.request("status");return true})()',until(at('#onAlert')+'.textContent.includes("正在重新连接")'),
   sheet,snap('mobile-reconnecting'),until(at('#onAlert')+'.textContent.includes("已重连")'),sheet,snap('mobile-resumed')];
 const script=[until(at('#joinOnline')),pad,...start,...pointer('#joinOnline','mouse'),until(at('#onTel')),click('#onBack'),
    until(at('#joinOnline')),...start,...pointer('[data-go="page-settings"]','touch'),sheet,snap('mixed-settings'),
    ...start,...pointer('[data-go="page-main"]','mouse'),sheet,until(at('#joinOnline')),click('#joinOnline'),...tail,
    key('H'),wait(380),...start,...pointer('[data-go="phone"]','touch'),until(at('#onContent')),sheet,snap('mixed-phone'),...reconnect,click('#onHang'),wait(300),
    key('H'),wait(380),...start,...pointer('[data-go="disconnect"]','mouse'),until(at('#joinOnline')),sheet,faults];
 let log;
 srv.http.on('request',interrupt);
 try{log=await launch('handoff',script,972,575)}finally{srv.http.off('request',interrupt)}
 assert(cut&&log.includes('正在重新连接')&&log.includes('已重连'));
 assert(log.includes('游戏设置')&&log.includes('单人爽打')&&log.includes('天府通'));assert(!log.includes('removed:'));assert.equal(log.match(/kept:/g)?.length,5);
 assert.equal(srv.r.players.size,0)
}
