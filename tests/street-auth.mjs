// Two small WebView2 windows. The game's provider doubles as a local SMS
// stub. All HTTP, validation, login cookies and room cleanup are real.
// $env:SHRJY_FIXTURE=(Resolve-Path 'tests/street-auth.mjs').Path
// node tests/online-game.mjs custom
import assert from 'node:assert/strict';
export default async function({streetPhone,srv,launch,wait,snap,until,at,fill,key,sheet,faults}){
 const stats={send:0,verify:0,register:0,forget:0},observe=req=>{
   const route=req.url.split('/')[2];if(Object.hasOwn(stats,route))stats[route]++
 };
 srv.http.on('request',observe);
 const touch='(()=>{for(const type of ["pointerdown","pointercancel"])document.querySelector("#world").dispatchEvent(new PointerEvent(type,{pointerType:"touch",pointerId:9,isPrimary:true,clientX:innerWidth/2,clientY:innerHeight/2,bubbles:true,cancelable:true}));return true})()';
 const visible=s=>'(()=>{const e='+at(s)+',r=e.getBoundingClientRect(),a=e.closest(".onAuth")?.getBoundingClientRect();let n=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!n&&e.contains(n)&&r.top>=0&&r.bottom<=innerHeight&&(!a||r.top>=a.top&&r.bottom<=a.bottom)})()';
 const tap=(s,twice=false)=>[until(at(s)),'(()=>{const e='+at(s)+';e.scrollIntoView({block:"center",behavior:"instant"});if(e.disabled||!'+visible(s)+')return "blocked:"+e.id;const label=e.id||e.tagName;e.click();'+(twice?'e.click();':'')+'return "hit:"+label})()'];
 const msg=(v,n)=>[until(at('#onStatus')+'.textContent.includes('+JSON.stringify(v)+')'),wait(100),visible('#onStatus')+'?"shown:'+n+'":"clipped:'+n+'"'];
 const enter=[...tap('#joinOnline'),until(at('#onTel'))];
 const verify=code=>[fill('#onCode',code),...tap('#onVerify')];
 const idle=until(at('#joinOnline'));
 const dismiss=[...tap('#onBack'),idle];
 const device=async(i,w,h,remember)=>{
   const name='auth'+i;
   const watch=(s,n)=>visible(s)+'?"visible:'+n+'":"clipped:'+n+'"';
   const act=[idle,touch,...enter,watch('#onVerify','verify'),snap(name+'-phone'),fill('#onTel','13'),...tap('#onSend'),...msg('11 位','phone'),snap(name+'-badphone'),
     fill('#onTel','1390000000'+i),...tap('#onSend',true),...msg('已发送','sent'),until(at('#onSend')+'.disabled&&'+at('#onSend')+'.textContent.includes("秒后重发")'),snap(name+'-sent'),
     ...verify('123'),...msg('6 位','short'),...verify('123456'),...msg('有误','wrong'),snap(name+'-badcode'),
     ...(remember?[]:tap('#onRemember')),...verify('198642'),until(at('#onNick')),watch('#onCreate','profile'),snap(name+'-profile'),
     ...tap('#onCreate'),...msg('选择一个头像','avatar'),snap(name+'-no-avatar'),
     ...tap('[data-avatar="'+i+'"]'),fill('#onNick','蓉'),...tap('#onCreate'),...msg('至少两个','name'),
     fill('#onNick','锦江边上最会送快递的小哥'),...tap('#onCreate',true),
     ...(remember?[...msg('已有人使用','duplicate'),fill('#onNick','锦江边上最会送快递的车手'),...tap('#onCreate')]:[]),
     until(at('#onGo')),watch('#onGo','welcome'),sheet,snap(name+'-welcome'),...tap('#onGo'),...streetPhone(),wait(950),faults,key('H'),wait(290),
     ...tap('[data-go="disconnect"]'),idle,...tap('#joinOnline'),
     ...(remember?[until(at('#onGo')),sheet,snap(name+'-return'),...tap('#onBack'),idle,...tap('#profileBadge'),...tap('[data-account=leave]'),until('!'+at('#profileBadge')),...enter]:[]),
     until(at('#onTel')),sheet,snap(name+'-cleared'),...dismiss,faults];
   const log=await launch(name,act,w,h);
   assert(!log.includes('blocked:'));
   console.log(name,'hidden messages',log.split('\n').filter(a=>a.includes('clipped:')));
   return log
 };
 try{
   const a=await device(6,320,480,false),b=await device(7,660,326,true);
   assert.deepEqual(stats,{send:2,verify:4,register:3,forget:1});
   assert(!a.includes('clipped:')&&!b.includes('clipped:'));
   assert.equal(srv.r.players.size,0)
 }finally{srv.http.off('request',observe);console.log('auth endpoints',JSON.stringify(stats))}
}
