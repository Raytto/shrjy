// Real-time initial delivery on a disposable street. The stepped
// interval and pause behaviour are covered separately in nearby-mail.test.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
export default async function({srv,work,auth,launch,wait,snap,until,at,click,key,sheet,exit,streetPhone,faults}){
 const events=[],life=srv.r.ctx.modules.life,receive=life.handle;
 life.handle=(p,m)=>{
  const ok=receive(p,m);
  if(['life.inbox','life.read'].includes(m.t))events.push({op:m.t,i:m.i,pin:m.pin,x:p.x,z:p.z,read:p.data.life.read,post:structuredClone(p.data.life.post),ms:Math.round(performance.now())});
  return ok
 };
 const peek=`(()=>{const el=document.getElementById("streetMessage"),r=el?.getBoundingClientRect(),btn=q=>{const b=el?.querySelector(q),c=b?.getBoundingClientRect();return !!c&&b.contains(document.elementFromPoint(c.x+c.width/2,c.y+c.height/2))},colour=q=>el?getComputedStyle(el.querySelector(q)).backgroundColor:"";return {stamp:Math.round(performance.now()-window.onStreetAt),text:el?.innerText||"",preview:el?.querySelector(".sms-text")?.textContent||"",visible:!!(r&&r.x>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&btn(".sms-open")),close:btn(".sms-close"),view:btn(".sms-read"),red:colour(".sms-close"),blue:colour(".sms-read"),threads:[...document.querySelectorAll("[data-thread]")].map(i=>i.dataset.thread),unread:document.querySelectorAll(".ios-thread .ios-new:not([hidden])").length}})()`;
 const idle=[wait(380),at('.quickCursor [data-go="resume"]')+'?.click()||true',wait(300),at('.quickCursor [data-go="unlocked"]')+'?.click()||true',until('!'+at('#onMobile')+'.hidden')];
 const open=[key('P'),until(at('#onContent')),wait(410),click('[data-app="messages"]'),wait(320)];
 const rejoin=[...exit,click('#joinOnline'),until(at('#onGo')),click('#onGo'),...streetPhone(),'window.onStreetAt=performance.now()'];
 const bubble=[until(at('#streetMessage')),wait(400),peek];
 const log=await launch('nearby',[
   ...auth(4),'window.onStreetAt=performance.now()',...open,peek,snap('empty'),key('P'),...idle,wait(3200),peek,
   ...bubble,snap('bubble'),wait(11400),peek,key('P'),wait(640),peek,key('P'),...idle,wait(400),peek,
   click('.sms-close'),wait(230),peek,...open,
   peek,snap('unread'),click('[data-thread]'),wait(400),sheet,snap('thread'),
   click('#iosLink'),until(at('#atlasCanvas')),wait(750),snap('map'),click('#atlasClose'),...idle,
   ...rejoin,...open,peek,snap('persisted'),
   // Browsing an undelivered event must neither mark a message read nor claim a second race invite.
   click('.sms-catalog'),until(at('[data-thread="legou"]')),
   '({catalog:[...document.querySelectorAll("[data-thread]")].map(b=>b.dataset.thread),club:document.querySelector("[data-thread=legou]").textContent})',
   click('[data-thread="legou"]'),until(at('#iosLink[data-link="legou"]')),wait(300),snap('legou-thread'),
   click('#iosLink'),until(at('#mapRaceSignup[data-race-signup="legou"]')),wait(500),snap('legou-map'),
   '({clubMarker:document.getElementById("mapRaceSignup").dataset.raceSignup})',click('#atlasClose'),...idle,
   ...bubble,snap('second'),click('.sms-read'),until(at('#iosLink')),wait(350),sheet,snap('link'),
   '({link:document.getElementById("iosLink").dataset.link})',key('P'),...idle,wait(500),peek,
   ...rejoin,':viewport 844 390',...bubble,snap('small'),click('.sms-open'),until(at('#iosLink')),wait(430),
   '({link:document.getElementById("iosLink").dataset.link})',key('P'),...idle,peek,faults,...exit
 ],1440,810);
 const notes=log.split(/\r?\n/).filter(s=>s.startsWith('{')).map(s=>JSON.parse(s));
 const rows=notes.filter(s=>'stamp' in s||s.link);
 const directory=notes.find(s=>s.catalog),marker=notes.find(s=>s.clubMarker);
 writeFileSync(join(work,'messages.json'),JSON.stringify({events,rows,directory,marker},null,2));
 assert.equal(directory.catalog.length,39);assert.equal(new Set(directory.catalog).size,39);
 for(const [i,id] of [[0,'kart'],[8,'rush'],[37,'regatta'],[38,'legou']])assert.equal(directory.catalog[i],id);
 assert.match(directory.club,/乐狗卡丁车场/);assert.equal(marker.clubMarker,'legou');
 const [empty,early,first,later,hidden,resume,off,unread,back,second,link,read,third,thirdLink,done]=rows;
 assert.deepEqual(empty.threads,[]);assert(!early.text&&!hidden.text&&!off.text&&!read.text&&!done.text);
 assert.deepEqual(unread.threads,['rush']);assert.equal(unread.unread,1);
 assert.deepEqual(back.threads,['rush']);assert.equal(back.unread,0);
 assert.equal(first.text,later.text);assert.equal(resume.text,first.text);
 assert.notEqual(link.link,thirdLink.link);assert.notEqual(second.text,third.text);
 for(const s of [first,later,resume,second,third]){
   assert.match(s.text,/您有新短信/);assert(s.close&&s.view&&s.visible,JSON.stringify(s));assert(Array.from(s.preview).length<=27);
   const channel=c=>c.match(/\d+/g).map(Number);
   assert(channel(s.blue)[2]>channel(s.blue)[0]&&channel(s.red)[0]>channel(s.red)[2])
 }
 const got=events.filter(s=>s.op==='life.inbox');
 assert.deepEqual(got.map(s=>s.i),[8,37,31]);
 assert.deepEqual([link.link,thirdLink.link],['regatta','hotpot']);
 assert.deepEqual(events.filter(s=>s.op==='life.read').map(s=>s.i),[8,37,31]);
 assert(first.stamp>=6200&&first.stamp<12200);
 console.log('PASS inbox after login, view/body/close, map, pause without timeout, persistent reads and short screen',got.map(s=>s.i),first.stamp,work)
}
