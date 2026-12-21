// SHRJY_FIXTURE=tests/mail-activities.mjs node tests/online-game.mjs custom
// Use two isolated game instances and only the in-game line. No real SMS
// or orders are sent. The player still has to choose each highlighted app.
import assert from 'node:assert/strict';
export default async function({auth,launch,wait,snap,until,at,click,key,exit,sheet,faults}){
 const hit=q=>[until(at(q)),at(q)+'.scrollIntoView({block:"nearest",behavior:"instant"})',wait(130),
   until('(()=>{const b='+at(q)+',r=b.getBoundingClientRect();return r.width&&r.height&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()'),click(q),wait(160)];
 const glow=(step,sel)=>[until(at('#smsFocus[data-step="'+step+'"]')+'&&'+at(sel+'[data-sms-target]')),
   until('(()=>{const a='+at('#smsFocus')+',b='+at('[data-sms-target]')+';if(!a||!b)return false;const r=b.getBoundingClientRect(),c=a.getBoundingClientRect();return getComputedStyle(a).pointerEvents==="none"&&getComputedStyle(a.firstChild).animationDuration==="0.5s"&&Math.abs(c.left+4-r.x)<2&&Math.abs(c.top+4-r.y)<2&&c.top>-4&&c.bottom<innerHeight+4&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()')];
 const cards={hire:'sell',deskJob:'dev',cakeJob:'cake',rideJob:'driver',mealJob:'takeout',parcelJob:'jobs',hunt:'boss',hotpot:null};
 const idle=[wait(420),at('.quickCursor [data-go="resume"]')+'?.click()||true',wait(200),at('.quickCursor [data-go="unlocked"]')+'?.click()||true',until('!'+at('#onMobile')+'.hidden&&!'+at('#onContent'))];
 const read=id=>[key('P'),until(at('.ios-home')),wait(460),...hit('[data-app="messages"]'),...hit('.sms-catalog'),
    ...hit('[data-thread="'+id+'"]'),until(at('#iosLink')+'.dataset.link==="'+id+'"'),...hit('#iosLink')];
 const work='[data-app="work"]',sales='#iosDrawer [data-app="sell"]';
 for(const solo of process.env.SHRJY_ADS_ONLINE?[false]:[true,false]){
   const tag=solo?'solo-ads':'online-ads';
   const steps=solo?[until(at('#playNow')),click('#playNow'),until(at('#splash')+'.dataset.stage==="street"'),wait(1050),...idle]:[...auth(4)];
   steps.push(...read('hire'),...glow(1,work),...hit('[data-app="mall"]'),until('!'+at('#smsFocus')+'&&!!'+at('#iosDrawer[data-folder="mall"]')),key('P'),...idle);
   steps.push(...read('hire'),...glow(1,work),...hit(work),...glow(2,sales),...hit('#iosDrawer [data-app="cake"]'),until('!'+at('#smsFocus')+'&&!!'+at('#cakeStart')),key('P'),...idle);
   for(const [id,app] of Object.entries(cards)){
     steps.push(...read(id));
     if(app){
       const tile='#iosDrawer [data-app="'+app+'"]';
       steps.push(...glow(1,work),...(id==='hire'?[wait(385),snap(tag+'-work')]:[]),...hit(work),wait(135),'({app:"'+app+'",drawer:document.querySelector("#iosDrawer")?.dataset.folder,focus:document.querySelector("#smsFocus")?.dataset.step??"",target:document.querySelector("[data-sms-target]")?.dataset.app??"",text:document.getElementById("sheet").innerText.slice(0,97),hidden:document.hidden})',...glow(2,tile),
         ...(id==='hire'?[wait(385),snap(tag+'-sell')]:[]),...hit(tile));
       if(app!=='boss'||solo)steps.push(...glow(3,'#onContent '));
     }
     const map=!app||app==='boss'&&!solo;
     if(map)steps.push(until(at('#atlasCanvas')),until('!'+at('#smsFocus')));
     steps.push(wait(380),'({id:"'+id+'",title:document.querySelector(".onPhone header strong")?.innerText||"",map:!!document.querySelector("#atlasCanvas"),target:document.querySelector("[data-sms-target]")?.innerText||"",link:!!document.getElementById("iosLink")})');
     if(id==='hire')steps.push(snap(tag+'-dial'),...hit('#lifeDialNext'),until(at('#lifeHang')),until('!'+at('#smsFocus')),...hit('#lifeHang'),wait(450));
     if(id==='hotpot')steps.push(snap(tag+'-location'));
     steps.push(map?click('#atlasClose'):key('P'),...idle,until('!'+at('#smsFocus')+'&&!'+at('[data-sms-target]')));
   }
   const log=await launch(tag,[...steps,faults,...(solo?[]:exit)],solo?1440:844,solo?810:390);
   const rows=log.split(/\r?\n/).filter(s=>s.startsWith('{"id":')).map(s=>JSON.parse(s)).filter(d=>Object.hasOwn(cards,d.id));
   console.log(tag,rows.map(d=>[d.id,d.title,d.map,d.target]));
   assert.deepEqual(rows.map(d=>d.id),Object.keys(cards));
   for(const r of rows){
     assert.ok(!r.link,JSON.stringify(r));
     if(r.id==='hotpot'||r.id==='hunt'&&!solo)assert.ok(r.map,JSON.stringify(r));
     else {assert.match(r.title,/电话|销售|开发|蛋烘糕|网约|司机|外卖|跑腿|Boss/i,JSON.stringify(r));assert.ok(r.target,JSON.stringify(r))}
   }
 }
}
