// Real hosted app with the local server. The standard Gamepad API is
// simulated with directional and A/B/Menu presses. Auth input uses a keyboard.
// $env:SHRJY_FIXTURE=(Resolve-Path 'tests/street-controls.mjs').Path
// node tests/online-game.mjs custom
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
export default async function({streetPhone,srv,work,auth,launch,wait,snap,until,at,click,key,sheet,faults,exit}){
 const ctx=srv.r.ctx;
 const audit={input:0,arrivals:[],distance:false};
 const tracked=new Set();
 const timer=setInterval(()=>{
   for(const p of ctx.players.values()){
      if(!p.started||tracked.has(p))continue;
      tracked.add(p);audit.arrivals.push(p.name);p.nextSpawn=Date.now()+60000;
      if(p.name==='街坊4')p.ws.on('message',(raw,binary)=>{
        if(binary)return;
        const m=JSON.parse(raw);
        if(m.t==='presence'&&m.input)audit.input++
      });
   }
 },40);
 // Synchronize only the two test webviews. Waiting a fixed number of seconds
 // races world construction on slower systems and misses a real neighbour.
 const gates=new Map(),canJoin=Promise.withResolvers();
 const listener=srv.http.listeners('request')[0];
 srv.http.removeListener('request',listener);
 const relay=(req,res)=>{
   const match=/^\/qa-controls\/(wait|open)\/(join|live|travel|depart)$/.exec(req.url);
   if(!match)return listener.call(srv.http,req,res);
   const [,op,k]=match;
   if(op==='open'&&k==='join')canJoin.resolve();
   if(op==='open'&&k==='travel'){
     const guest=[...ctx.players.values()].find(p=>p.name==='街坊5'&&p.started);
     if(guest&&!audit.distance)audit.distance=ctx.teleport(guest,-685.26,.08,-2203.2,Math.PI)
   }
   if(op==='open'){gates.get(k)?.end('ok');gates.set(k,true)}
   if(gates.get(k)===true)return res.end('ok');
   gates.set(k,res)
 };
 srv.http.on('request',relay);
 const signal=k=>'fetch("/qa-controls/open/'+k+'").then(()=>{}),true';
 // :until has a fixed deadline. Give the second renderer a distinct
 // startup window before measuring the protocol response.
 const barrier=k=>['fetch("/qa-controls/wait/'+k+'").then(r=>r.text()).then(t=>window._'+k+'=t),true',
    ...(k==='live'?[wait(11200)]:[]),until('window._'+k+'==="ok"')];
 const pad=[
   '(()=>{const p=window._pad={connected:true,index:0,mapping:"standard",axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};Object.defineProperty(document,"hasFocus",{configurable:true,value:()=>true});Object.defineProperty(navigator,"getGamepads",{configurable:true,value:()=>{window._seen=(window._seen||0)+1;return [p]}});return true})()',
   until('window._seen>=3'),'window._pad.axes[2]=.62',until('document.body.classList.contains("padMode")'),'window._pad.axes[2]=0',wait(245)
 ];
 const focus='document.activeElement?.id||document.activeElement?.getAttribute("data-app")||document.activeElement?.getAttribute("data-field")||document.activeElement?.tagName||"-"';
 const btn=i=>['window._pad.buttons['+i+']={pressed:true,value:1}',wait(119),'window._pad.buttons['+i+']={pressed:false,value:0}',wait(174),focus];
 const has=k=>until(at(k)),hot=k=>until('document.activeElement==='+at(k));
 const account=auth(4),login=account.slice(account.indexOf(has('#onTel'))+1,account.indexOf(click('#onGo')));
 const names=at('#onBuddies')+'.innerText';
 const mobile=until('!'+at('#onMobile')+'.hidden');
 const guard=[has('#joinOnline'),...pad,snap('choose'),focus,hot('#joinOnline'),...btn(13),hot('#playNow'),...btn(12),hot('#joinOnline'),...btn(0),
   has('#onTel'),hot('#onTel'),snap('login-pad'),...btn(1),has('#joinOnline'),hot('#joinOnline'),...btn(0),has('#onTel'),...login,
   hot('#onGo'),snap('welcome-pad'),...btn(0),...streetPhone({keepPhone:true}),...btn(9),mobile,wait(750),snap('street-pad'),
   ...btn(14),has('#onContent'),snap('phone-pad'),hot('[data-app="work"]'),
   ...['mall','garage','race','city','taxi','service','mahjong','friends']
     .flatMap(app=>[...btn(5),hot('[data-app="'+app+'"]')]),...btn(0),
   has('#onBuddies'),sheet,snap('alone'),signal('join'),...barrier('live'),until(names+'.includes("街坊5")'),sheet,snap('friends'),
   hot('[data-club="race"]'),...btn(4),hot('[data-track]'),'(()=>{window._peer=document.activeElement;return true})()',
   wait(980),'document.activeElement===window._peer?"kept":"lost"',sheet,signal('travel'),until('/[0-9]{4} m/.test('+names+')'),sheet,snap('moved'),signal('depart'),
   until('!'+names+'.includes("街坊5")'),until('!'+at('#onAlone')+'.hidden'),sheet,snap('departed'),
   ...btn(1),has('[data-app="work"]'),...btn(9),mobile,...btn(13),has('#packClose'),sheet,snap('inventory-pad'),
   ...btn(1),mobile,...btn(14),has('[data-app="mall"]'),click('[data-app="mall"]'),click('[data-app="kit"]'),has('[data-field="buy-pulse"]'),sheet,snap('kit-pad'),
   ...btn(1),has('[data-app="mall"]'),...btn(1),mobile,...btn(12),has('[data-mn]'),sheet,snap('garage-pad'),...btn(9),mobile,
   ...btn(9),has('[data-go="page-controls"]'),click('[data-go="page-controls"]'),sheet,snap('help-pad'),...btn(1),
   ...exit.slice(exit.indexOf(click('[data-go="disconnect"]'))),hot('#joinOnline'),...btn(0),hot('#onGo'),...btn(1),has('#joinOnline'),sheet,faults];
 const voice=[...auth(5),signal('live'),...barrier('depart'),faults,...exit];
 // Trigger travel from the focused buddy row rather than racing two
 // renderers against a three-second delay.
 try{
   const logs=await Promise.all([launch('controls',guard,752,398),canJoin.promise.then(()=>launch('neighbour',voice,384,656))]);
   assert(logs[0].includes('"kept"'));assert(!logs[0].includes('"lost"'));
   assert(logs[0].includes('暂时只有你'));assert(logs[0].includes('← / Menu'));
   assert(audit.distance&&audit.input>0);
   assert.equal(ctx.players.size,0)
 }finally{
   clearInterval(timer);
   for(const g of gates.values())if(g!==true)g.end('closed');
   srv.http.removeListener('request',relay);srv.http.on('request',listener);
   console.log('controls summary',JSON.stringify(audit));
   writeFileSync(join(work,'controls.json'),JSON.stringify(audit))
 }
}
