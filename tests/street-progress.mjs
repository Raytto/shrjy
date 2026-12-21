// Exercises the compiled, hosted page without altering the production asset.
// An optional test-only delay before the first join separates network stages.
// Timing comparisons use street-timing.mjs without this delay or screenshots.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';

function watch(tag,lag){
 if(location.hostname!=='127.0.0.1')throw Error('local only');
 const q=window.progressQA={tag,lag,first:performance.now(),events:[],packets:[],joins:[],backs:0};
 const now=()=>Math.round(performance.now()-q.first);
 const $=s=>document.querySelector(s);
 window.WebSocket=class extends window.WebSocket{
   constructor(...args){
    super(...args);
    this.addEventListener('message',e=>{
     if(typeof e.data!=='string'||!e.data.startsWith('{"t":"welcome"'))return;
     const {me}=JSON.parse(e.data);
     q.packets.push({ms:now(),x:me.x,y:me.y,z:me.z})
    })
   }
   send(data){
    if(typeof data==='string'&&data.startsWith('{"t":"join"')){
      q.joins.push(now());
      if(lag&&q.joins.length===1){
        setTimeout(()=>{if(this.readyState===1)super.send(data)},lag);
        return
      }
    }
    return super.send(data)
   }
 };
 document.addEventListener('click',e=>{if(e.target.closest('#onBack'))q.backs++},true);
 new MutationObserver(()=>{
   if(!q.welcome&&$('#onEdit'))q.welcome=now();
   const r=$('#onProgress');
   if(!r)return;
   const title=$('#onStage'),bar=$('#onCityBar'),net=$('#onNetwork');
   const frame=title.getBoundingClientRect(),size=r.getBoundingClientRect();
   const s={step:+r.dataset.step,net:+r.dataset.network,caption:net.textContent,title:title.textContent,
       max:+bar.getAttribute('aria-valuemax'),value:+bar.getAttribute('aria-valuenow'),
       clipped:size.left<0||size.right>innerWidth+1||size.top<0||size.bottom>innerHeight+1||frame.right>$('#onCount').getBoundingClientRect().left+1,
       back:q.backs};
   const a=q.events.at(-1);
   if(!a||a.net!==s.net||a.title!==s.title||a.step!==s.step||a.back!==s.back)q.events.push({ms:now(),...s})
 }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-step','data-network']});
 return true
}
export default async function test({srv,work,auth,launch,wait,snap,until,at,click,streetPhone,exit}){
 const {ctx}=srv.r,motor=ctx.modules.motor,start=motor.join;
 let fresh=true;
 motor.join=p=>{
   start(p);
   if(fresh){
     fresh=false;
     // Use the ordinary room landing and persistence path for the next visit.
     assert.ok(ctx.teleport(p,521.288,0,-1424.729,.29887,true))
   }
 };
 const opt=process.argv[3]||'cn',small=opt==='en',ready=until(at('#joinOnline'));
 const monitor=(tag,ms)=>'('+watch.toString().replace(/\r?\n/g,' ')+')("'+tag+'",'+ms+')';
 const reload=['location.reload()||true',wait(690),until('!window.progressQA&&'+at('#joinOnline'))];
 const language=small?['window.parkLanguage.set(true)||true',wait(360)]:[];
 const first=at('#onProgress');
 const log=await launch('progress',[
   ...auth(7),...exit,wait(450),...reload,...language,
   monitor('live',1250),click('#joinOnline'),
   until(first+'?.dataset.network==="1"'),snap('network'),
   until(first+'?.dataset.network==="2"'),snap('city'),
   until('Number('+first+'?.dataset.step)>=9'),snap('collision'),
   until('Number('+first+'?.dataset.step)>=13'),snap('first-frame'),
   until(at('#onEdit')),snap('welcome'),'window.progressQA',
   click('#onGo'),...streetPhone(),wait(550),snap('remembered'),...exit,wait(460),
   ...reload,...language,monitor('cancel',0),click('#joinOnline'),until(first+'?.dataset.network==="2"'),
   click('#onBack'),ready,wait(550),snap('cancel'),click('#joinOnline'),until(at('#onEdit')),
   'window.progressQA',click('#onGo'),...streetPhone(),...exit,wait(390)
 ],small?844:1280,small?390:720);
 const rows=log.split(/\r?\n/).filter(s=>s.startsWith('{')&&s.includes('"packets":')).map(JSON.parse);
 writeFileSync(join(work,'events.json'),JSON.stringify(rows,null,2));
 const [q,c]=rows;
 assert.equal(q.joins.length,1);assert.equal(q.packets.length,1);
 assert.ok(q.events.some(e=>e.net===1&&e.ms<q.packets[0].ms));
 assert.ok(q.events.some(e=>e.net===2&&e.step<11&&e.ms>=q.packets[0].ms-1));
 assert.ok(q.events.some(e=>e.step===9)&&q.events.some(e=>e.step===12));
 assert.ok(q.events.some(e=>e.step===13)&&q.events.some(e=>e.step===15));
 let last=-1;
 for(const e of q.events){
    assert.ok(e.step>=last&&e.step===e.value&&e.value<=e.max,JSON.stringify(e));last=e.step;
    assert.ok(!e.clipped,JSON.stringify(e));
    assert.ok(!e.title.includes('同步角色、车辆与城市变化')&&e.title.length&&e.caption.length);
    if(small)assert.ok(!/[一-龥]/.test(e.title+e.caption),e.title+' '+e.caption)
 }
 assert.ok(q.welcome>=q.events.at(-1).ms&&q.welcome>=q.packets[0].ms);
 assert.ok(Math.hypot(q.packets[0].x-521.288,q.packets[0].z+1424.729)<2,JSON.stringify(q.packets[0]));
 assert.equal(c.joins.length,2);assert.equal(c.backs,1);assert.equal(c.packets.length,2);assert.ok(c.welcome>c.packets[1].ms);
 assert.equal(srv.r.players.size,0);
 console.log('STREET PROGRESS PASS',opt,q.events.length,q.packets,q.welcome,c.packets,c.welcome)
}
