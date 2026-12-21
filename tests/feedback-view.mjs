// Local OTP & WS, real client DOM. No shared accounts or production origin.
export default async function({srv,auth,launch,wait,snap,until,at,click,key,sheet,exit}){
 const hit=q=>[until(at(q)),click(q)];
 const visible=q=>until('((b)=>{if(!b)return false;const r=b.getBoundingClientRect();return r.x>=0&&r.right<=innerWidth&&r.y>=0&&r.bottom<innerHeight&&[.15,.85].every(y=>b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height*y)))})('+at(q)+')');
 const app=k=>hit('[data-app="'+k+'"]'),act=k=>hit('[data-act="'+k+'"]');
 const test=(q,s)=>until(at(q)+'?.innerText.includes('+JSON.stringify(s)+')');
 const mode=process.argv[3]||'friends';
 const start=i=>auth(i,true,{keepPhone:true});
 const close=[click('#onHang'),until(at('#sheet')+'.hidden'),wait(600)];
 if(mode==='wallet'){
   const {players,ctx}=srv.r;let t,paid=false,credited=false;
   const tick=setInterval(()=>{
     const p=[...players.values()][0];if(!p?.phone||!p.started)return;
     t??=Date.now();
     if(!paid&&Date.now()-t>3800)paid=ctx.pay(p,50,'隔离测试扣费');
     if(!credited&&Date.now()-t>6500)credited=ctx.earn(p,100,'隔离测试入账')
   },150);
   try{
     await launch('balance',[...start(3),test('#onQuickCash','¥0'),visible('#onQuickCash'),snap('zero'),test('#onQuickCash','¥100'),until(at('#onWallet')+'.textContent.includes("¥100")'),snap('income'),click('#onQuickCash'),test('#onContent','¥100'),sheet],844,390)
   }finally{clearInterval(tick)}
   return
 }
 if(mode==='logout'){
   const a=auth(1),begin=a.slice(0,a.indexOf(until(at('#onGo')))).map(s=>s.replaceAll('#joinOnline','#joinArena'));
   begin.splice(begin.indexOf(click('#onVerify')),0,click('#onRemember'));
   await launch('cancel',[...begin,...hit('#arStart'),until('document.body.classList.contains("arWaiting")'),wait(350),key('H'),test('#sheet','重新短信登录'),snap('cancel'),...hit('[data-go="disconnect"]'),...hit('#joinArena'),until(at('#onTel')),snap('relogin')],393,852);return
 }
 if(mode==='tea'){
   const ma=k=>hit('[data-ma="'+k+'"]');
   await launch('rules',[...start(2),...app('mahjong'),...act('table0'),...act('ai'),...ma('suggest'),...ma('swap'),...ma('lack0'),wait(700),sheet,...ma('rules'),test('#teaUrgent','轮到你了'),visible('.teaReturn button'),snap('urgent'),at('#teaUrgent')+'.innerText',wait(1500),at('#teaUrgent')+'.innerText',wait(7000),snap('time'),test('#teaUrgent','电脑代打'),at('#teaUrgent')+'.innerText',snap('auto'),...ma('back'),wait(250),snap('return')],844,390);return
 }
 if(mode==='public'){
   await Promise.all([launch('host',[...start(1),...app('mahjong'),...act('table0'),wait(3200),...act('create'),test('#onContent','单独邀请'),snap('public'),wait(4000)],393,852),
     launch('peer',[...start(2),...app('mahjong'),test('#onContent','正在招募牌友'),wait(380),sheet,snap('found'),until(at('.active[data-act^="room"]'))],844,390)]);return
 }
 if(mode==='quick'||mode==='team'){
   const mod=srv.r.ctx.modules.activity,join=mod.join;
   mod.join=p=>{srv.r.ctx.earn(p,150,'QA');join(p)};
   const quick=mode==='quick',plan=i=>[...start(i),...app('race'),...act('team'),...act('trackkart'),...(i===1?[...act(quick?'quick':'all'),wait(3700),...act(quick?'scheduled':'create'),wait(8000)]:[
    'document.querySelector("#onContent").scrollTop=85',until(at('.heatDock [data-act="join"]')),visible('.heatDock [data-act="join"]'),snap('join'),at('#onContent')+'.scrollTop',sheet,
    ...(quick?[test('.heatDock','加入匹配')]:[]),...act('join'),...(quick?[wait(700),snap('queued')]:[test('.heatDock','还差一步'),visible('.heatDock [data-act="ready"]'),snap('ready'),...act('ready'),test('.heatDock','取消准备')])])];
   await Promise.all([launch('lead',plan(1),1366,768),launch('guest',plan(2),quick?393:844,quick?852:390)]);return
 }
 if(mode==='friends'){
   await Promise.all([launch('jobs',[...start(2),...app('work'),...app('jobs'),wait(13900),...close,wait(6000)],393,852),
   launch('watch',[...start(1),visible('#onQuickCash'),snap('cash'),...hit('#onQuickCash'),sheet,...hit('#onHome'),...app('friends'),test('[data-place]','在看手机'),
    '(()=>{const b=document.querySelector("[data-place]");window.qaPlaces=[b.innerText];new MutationObserver(()=>window.qaPlaces.push(b.innerText)).observe(b,{childList:true,subtree:true,characterData:true});return b.innerText})()',
    wait(3600),'(window.samples=window.qaPlaces.slice())',sheet,visible('[data-near]'),visible('[data-track]'),snap('buttons'),until('!window.samples.some(x=>x.includes("在街上"))'),test('[data-place]','在街上'),click('[data-near]'),wait(550),sheet,snap('marked'),test('#sheet','约定地点')],844,390)]);
   return
 }
 if(mode==='funds'){
   await launch('fees',[...start(3),...app('race'),...act('team'),test('[data-act="trackkart"]','120'),snap('cost'),...act('trackkart'),...act('lap1'),wait(350),snap('short'),visible('.heatDock [data-act="earn"]'),...act('earn'),until(at('[data-field="job-0"]')),click('#onHome'),wait(350),sheet,snap('resume'),until(at('[data-act="lap1"].active'))],393,852);return
 }
 if(mode==='stairs'){
   const {ctx,players}=srv.r;
   let t;
   const tick=setInterval(()=>{
     const p=[...players.values()][0];if(!p?.data?.field?.job)return;
     t??=Date.now();
     if(t>0&&Date.now()-t>5500){ctx.teleport(p,-166.86,.07,191,0);t=-1}
   },150);
   try{
     await launch('walk',[...start(1),...app('work'),...app('dev'),...hit('#workRide'),until(at('#pcMonitor')),...hit('[data-pc="leave"]'),wait(500),key('X'),wait(700),snap('outsidePC'),key('P'),...app('work'),...app('jobs'),...hit('[data-field="job-0"]'),wait(800),snap('guide'),at('#streetGoal')+'.innerText',test('#streetGoal','下到一楼'),wait(6100),snap('street'),at('#streetGoal')+'.innerText',until('!'+at('#streetGoal')+'.innerText.includes("下到一楼")')],393,852)
   }finally{clearInterval(tick)}
 }
}
