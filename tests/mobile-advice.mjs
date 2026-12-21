// Run through tests/online-game.mjs on its isolated 127.0.0.1 site.
// Inject only device signals and observers into the shell before boot.
// The application JS, game services and sign-in UI are unmodified.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';

const ios='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 Version/17.5 Mobile/15E148 Safari/604.1';
const mac='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15 Version/17.5 Safari/605.1.15';
const android='Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/129.0 Mobile Safari/537.36';
const win='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/129.0 Safari/537.36';
const devices={
 iphone:[ios,'iPhone',5,393,852,0],android:[android,'Linux armv8l',5,844,390,1],
 ipad:[mac,'MacIntel',5,1024,768,1],windows:[win,'Win32',10,720,392,-1],
 mac:[mac,'MacIntel',0,1152,648,-1],english:[ios,'iPhone',5,320,568,0],
 online:[ios,'iPhone',5,844,390,1],arena:[android,'Linux armv8l',5,844,390,0]
};

function signals(ua,platform,touch){
 for(const [key,value] of Object.entries({userAgent:ua,platform,maxTouchPoints:touch,userAgentData:undefined})){
   Object.defineProperty(navigator,key,{value,configurable:true})
 }
 const native=window.matchMedia.bind(window);
 window.matchMedia=s=>{
   const v=native(s);
   if(s==='(pointer:coarse)')Object.defineProperty(v,'matches',{value:!!touch});
   return v
 };
 const audit=window.adviceTrace={entries:[],sockets:[],arrivals:0,homes:0};
 new MutationObserver(records=>{
   for(const r of records)for(const v of r.addedNodes){
     if(v.nodeType===1&&v.parentElement?.id==='sheet'&&v.matches('.onPhone.ds-desktop'))audit.homes++;
     if(v.nodeType===1&&v.matches('section')&&v.querySelector('#mobileTitle')){
       audit.entries.push({stage:document.querySelector('#splash')?.dataset.stage,
         percent:document.getElementById('loadPct')?.textContent,
         hidden:document.getElementById('splash')?.hidden,
         auth:!!document.querySelector('#onGo,#onTel,#bMount,#arStart')})
     }
   }
 }).observe(document,{childList:true,subtree:true});
 const Native=window.WebSocket;
 window.WebSocket=class extends Native{
   constructor(...args){
     super(...args);audit.sockets.push(this);
     this.addEventListener('message',e=>{
       if(typeof e.data==='string'&&e.data.startsWith('{')&&JSON.parse(e.data).t==='welcome')audit.arrivals++
     })
   }
 };
}
export default async function fixture({srv,work,auth,streetPhone,launch,wait,snap,until,at,click,key,exit,sms}){
 const left=process.argv[3]==='online-left',name=left?'online':process.argv[3]||'iphone';
 const [ua,platform,points,width,height,choice]=left?[android,'Linux armv8l',5,393,852,0]:devices[name];
 const portrait=height>=width;
 const seed='<'+'script>('+signals.toString()+')('+JSON.stringify([ua,platform,points]).slice(1,-1)+');</'+'script>';
 const [serve]=srv.http.listeners('request');
 srv.http.removeListener('request',serve);
 srv.http.on('request',(req,res)=>{
   if(req.url.split('?')[0]==='/'){
     const head=res.writeHead.bind(res),end=res.end.bind(res);
     res.writeHead=(status,headers)=>{
       const fields={...headers};delete fields['Content-Length'];
       return head(status,fields)
     };
     res.end=html=>end(String(html).replace(/<head[^>]*>/i,s=>s+seed))
   }
   return serve(req,res)
 });
 const seen='adviceTrace.entries.length',street=at('#splash')+'.dataset.stage==="street"';
 const done='!'+at('#mobileTitle')+'&&'+at('#sheet')+'.hidden';
 const check=(expr,label)=>'('+expr+'?"PASS-'+label+'":"FAIL-'+label+'")';
 const first=[until(at('#playNow')),snap(name+'-picker'),check(seen+'===0','initial'),check('navigator.maxTouchPoints==='+points,'device')];
 const gate=at('#landscapeGate'),rotated=at('#landscapeGate:not([hidden])');
 const scripts=[...first,check(gate+'.hidden==='+!portrait,'initialOrientation')];
 if(portrait)scripts.push(until(rotated),snap(name+'-portrait'),':viewport '+height+' '+width,until(gate+'.hidden'));
 if(name==='online'||name==='arena'){
   const login=auth(3),go=login.indexOf(click('#onGo'));
   if(name==='online'){
     scripts.push(...login.slice(0,go),check(seen+'===0&&!!'+at('#bMount'),'beforeAvatar'),click('#onGo'))
   }else{
     scripts.push(...login.slice(0,login.indexOf(until(at('#onGo')))).map(v=>v.replaceAll('#joinOnline','#joinArena')),
       until(at('#arStart')),check(seen+'===0','beforeMatch'),click('#arStart'),wait(4200))
   }
 }else{
   if(name==='english')scripts.push(click('#sheet [data-language]'),wait(300),snap('english-mode'));
   scripts.push(click('#playNow'))
 }
 // Use real loading milestones. Each host wait has its own timeout,
 // including on cold WebView2 profiles rebuilding the texture atlas.
 for(const stage of [82,93,96,100])scripts.push(until('Number('+at('#loadTrack')+'.getAttribute("aria-valuenow"))>='+stage));
 scripts.push(until(street),wait(260));
 const w=Math.max(width,height),h=Math.min(width,height);
 if(name==='online')scripts.push(...streetPhone({keepPhone:true}),check('adviceTrace.homes===1','openedOnce'),
   snap('online-phone'),click('#sheet.phone .ios-homebar'),until(done));
 scripts.push(':viewport '+h+' '+w,until(rotated),check(at('#landscapeTitle')+'.textContent==="'+(name==='english'?'Please use landscape':'请用横屏')+'"','message'),
   snap(name+'-prompt'),':viewport '+w+' '+h,until(gate+'.hidden'),wait(330),snap(name+'-continue'));
 if(name==='online'){
   scripts.push('(()=>{const a=adviceTrace.sockets.at(-1);if(!a.url.startsWith("ws://127.0.0.1:"))throw Error("expected loopback");a.close();return "replay"})()',
     until('adviceTrace.arrivals>1'),wait(510),check(done+'&&'+seen+'==='+0+'&&adviceTrace.homes===1','rejoined'),snap('online-reconnected'),
     '(()=>{Object.defineProperty(document,"hidden",{value:true,configurable:true});document.dispatchEvent(new Event("visibilitychange"));delete document.hidden;document.dispatchEvent(new Event("visibilitychange"));return true})()',
     wait(330),check(done+'&&adviceTrace.homes===1','foreground'),...exit,wait(300),
     click('#joinOnline'),until(at('#onEdit')),check(seen+'==='+0,'returning'),click('#onGo'),...streetPhone({keepPhone:true}),
     snap('online-return'),check('adviceTrace.homes===2','secondEntry'),key('P'),until(done),wait(350),check(done,'ready'),...exit)
 }else if(name==='arena'){
   scripts.push(until('document.body.classList.contains("arWaiting")'),check(done,'rooftop'),snap('arena-roof'),...exit)
 }else if(points>0){
   scripts.push(key('H'),until(at('[data-go="mode-pick"]')),click('[data-go="mode-pick"]'),until(at('[data-go="mode-confirm"]')),
     click('[data-go="mode-confirm"]'),until(at('#playNow')),click('#playNow'),until(street),wait(350),check(done,'repeat'))
   if(name==='android')scripts.push(check(at('#nextWave')+'.textContent.includes("漫游")','roaming'),check('(()=>{const b=document.getElementById("nextWave"),r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))})()','challengeHit'),click('#nextWave'),wait(250),
     check(at('#roundName')+'.textContent.includes("危机")','manualTouch'),snap('touch-challenge'))
 }
 scripts.push(check(seen+'==='+0,'count'),check('adviceTrace.homes==='+Number(name==='online'?2:0),'phoneCount'),
   '({name:"'+name+'",entries:adviceTrace.entries,arrivals:adviceTrace.arrivals,homes:adviceTrace.homes})');
 const log=await launch(name,scripts,width,height);
 assert.ok(!log.includes('FAIL-'),name);
 assert.ok(log.includes('PASS-count'));
 assert.equal(sms.sent,Number(name==='online'||name==='arena'));
 console.log('MOBILE OK',name,width,height);
}
