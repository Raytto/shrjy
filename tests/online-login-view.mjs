// Two independent local WebViews use the normal sign-in and character flow.
// Only the test SMS adapter is allowed. No account or message is sent outside.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {setTimeout as pause} from 'node:timers/promises';

function observe(){
 const report=window.signInView={states:{},draws:0,capacity:false,queue:false,overflow:false};
 function inspect(){
   const sheet=document.querySelector('#sheet'),auth=sheet?.querySelector('.onAuth');
   if(!auth||sheet.hidden)return;
   const state=auth.querySelector('#onEdit')?'welcome':auth.querySelector('#bMount')?'editor':auth.querySelector('#onTel')?'form':
       auth.querySelector('#onNick')?'character':auth.querySelector('#onQueuePosition')?'queue':'entry';
   const title=auth.querySelector('#onTitle')?.innerText||'';
   const label=auth.querySelector('.onProfile b')?.innerText||'';
   const note=auth.querySelector('.onNote')?.innerText||'';
   const text=auth.innerText;
   const round=document.querySelector('#roundLabel');
   const backdrop=round?.getClientRects().length?round.innerText:'';
   report.draws++;
   report.capacity||=!!auth.querySelector('#onWelcomeCount')||
     /\d+\s*\/\s*60\b|在线人数|当前在线|人在线|[0-9]\s+online\b|spot reserved|已为你留位|online players/i.test(text+' '+backdrop);
   report.queue||=state==='queue';
   if(auth.clientWidth)report.overflow||=auth.scrollWidth>auth.clientWidth+2;
   report.states[state]={label,local:!![...auth.querySelectorAll('.onNote')].find(n=>/[一-龥]/.test(n.innerText)),caption:state==='form'?note:'',connected:/已连接|Connected/i.test(label),
     field:!!auth.querySelector('#onCode'),go:!!auth.querySelector('#onGo'),title:state==='form'?title:''}
 }
 new MutationObserver(inspect).observe(document.getElementById('sheet'),{subtree:true,childList:true,characterData:true});
 window.checkSignIn=inspect;
 return true
}
export default async function({srv,work,origin,sms,launch,wait,snap,until,at,click,fill,streetPhone,exit}){
 assert.match(origin,/^http:\/\/127\.0\.0\.1:\d+$/);
 assert.equal(srv.r.players.size,0);
 const start='('+String(observe).replace(/\s*\n\s*/g,' ')+')()';
 const steps=(i,en)=>[until(at('#joinOnline')),start,
    ...(en?[click('#sheet [data-language]'),wait(400),until(at('#joinOnline'))]:[]),
    click('#joinOnline'),until(at('#onTel')),wait(350),'checkSignIn()||true',snap('sign-in-'+i),
    fill('#onTel','1390000000'+i),click('#onSend'),until('/已发送|Code sent/i.test('+at('#onStatus')+'.innerText)'),
    fill('#onCode','198642'),click('#onVerify'),until(at('#onNick')),wait(180),
    click('[data-avatar="'+i+'"]'),fill('#onNick','街坊'+i),click('#onCreate'),
    until(at('#onGo')),wait(850),'checkSignIn()||true',snap('profile-ready-'+i),
    click('#onGo'),...streetPhone(),...(en?[]:[until('/2\\s*人在线/.test('+at('#roundLabel')+'.textContent)')]),
    wait(1000),...exit,until(at('#profileBadge')),click('#joinOnline'),until(at('#onEdit')),
    wait(650),'checkSignIn()||true','window.signInView',snap('welcome-back-'+i),
    click('#onGo'),...streetPhone(),wait(540),...exit];
 // Start the English sign-in only once the first pilot has actually joined.
 const a=launch('empty',steps(1,false),1100,670);
 const pending=(async()=>{
   const end=Date.now()+60000;
   while(!srv.r.players.size&&Date.now()<end)await pause(80);
   assert.equal(srv.r.players.size,1);
   return launch('occupied',steps(2,true),960,540)
 })();
 const logs=await Promise.all([a,pending]);
 const reports=logs.map((log,i)=>{
   const row=log.split(/\r?\n/).filter(l=>l.startsWith('{')).map(JSON.parse).find(s=>s.states&&s.draws);
   assert(row,'Missing live sign-in evidence');
   const {states:s}=row;
   assert(!row.capacity&&!row.queue&&!row.overflow,JSON.stringify(row));
   assert(s.entry&&s.form?.field&&s.character&&s.editor?.go&&s.welcome?.go&&s.welcome.connected);
   assert.equal(s.form.caption,i?'Request a code within 2 min.':'请在 2 分钟内获取验证码');
   assert.equal(s.welcome.label,i?'Connected':'已连接');
   assert.equal(s.welcome.local,!i,'Localized welcome instructions');
   return row
 });
 assert.equal(sms.sent,2);
 writeFileSync(join(work,'login-view.json'),JSON.stringify(reports,null,2));
 console.log('PASS empty and occupied sign-in, no headcount or reservation UI, both profiles entered',reports.map(x=>x.draws),work)
}
