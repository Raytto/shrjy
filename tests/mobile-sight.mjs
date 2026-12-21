// WebView2 over loopback. Two fire-only taps retain the original timer test.
// A third shot follows a simultaneous left-thumb camera drag.
import {strict as assert} from 'node:assert';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {touchVisit} from './touch-visit.mjs';

// Optional current qaHost.exe with :viewport. The phone moves the online
// backpack up by 52px on short screens, unlike the solo overlay.
async function rotate(api){
 const {srv,work,launch,wait,until,at,snap,exit,faults}=api;
 const sizes=[[867,585],[740,360],[667,375],[775,374],[776,374],[728,344],[812,352],[844,390],
   [896,414],[932,430],[1024,768],[1280,720],[568,320],[540,360],[534,340],[500,470],[480,320],
   [640,360],[600,380],[600,800],[768,1024],[393,852],[360,780],[412,915],[320,568],[320,520],[320,480]];
 function checkAim(){
   const $=id=>document.getElementById(id),b=$('aimTouch'),rect=b.getBoundingClientRect(),hits=[],blocked=[];
   const box=r=>[r.left,r.top,r.width,r.height].map(Math.round);
   const anchors=['belt','orbSlots','heroTray','stick','leap','mobTalk','mobBoard','fireTouch','armory','onMobile','onPhoneHint','streetAction','promptBar','streetTask','packToggle'];
   for(const [x,y] of [[.5,.5],[.12,.5],[.88,.5],[.5,.12],[.5,.88]]){
     const top=document.elementFromPoint(rect.x+x*rect.width,rect.y+y*rect.height);
     if(!b.contains(top))hits.push(top?.closest('[id]')?.id||'?')
   }
   for(const id of anchors){
     const q=$(id);if(!q?.offsetWidth||!q.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue;
     const r=q.getBoundingClientRect();
     if(rect.left<r.right&&rect.right>r.left&&rect.top<r.bottom&&rect.bottom>r.top)blocked.push([id,box(r)])
   }
   for(const id of ['stick','fireTouch','leap','onMobile']){
     const target=$(id),bb=target.getBoundingClientRect();
     const top=document.elementFromPoint(bb.x+bb.width/2,bb.y+bb.height/2);
     if(!target.contains(top))hits.push(id+' blocked by '+(top?.closest('[id]')?.id||'?'))
   }
   const grip=$('onPhoneHint').getBoundingClientRect(),belt=$('belt').getBoundingClientRect();
   for(const [i,button] of [...$('belt').children].entries()){
     const r=button.getBoundingClientRect(),top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
     if(!button.contains(top))hits.push('slot'+(i+1)+' blocked by '+(top?.closest('[id]')?.id||'?'))
   }
   const phone=$('onMobile').getBoundingClientRect();
   if(phone.left<belt.right&&phone.right>belt.left&&phone.top<belt.bottom&&phone.bottom>belt.top)blocked.push(['phone-belt',box(phone)]);
   if(grip.left<belt.right&&grip.right>belt.left&&grip.top<belt.bottom&&grip.bottom>belt.top)blocked.push(['hint-belt',box(grip)]);
   const moved=$('stick').getBoundingClientRect(),wear=$('wearOpen').getBoundingClientRect();
   if(wear.left<moved.right&&wear.right>moved.left&&wear.top<moved.bottom&&wear.bottom>moved.top)blocked.push(['stick-gear',box(wear)]);
   const label=b.lastElementChild.getBoundingClientRect();
   const clipped=rect.left<0||rect.right>innerWidth||rect.top<0||rect.bottom>innerHeight||
     rect.width<44||label.left<rect.left+2||label.right>rect.right-2;
   return {viewport:[innerWidth,innerHeight],en:window.parkLanguage.en,text:b.innerText,
     aim:box(rect),belt:box($('belt').getBoundingClientRect()),hits,blocked,clipped}
 }
 const probe='('+String(checkAim).replace(/\r?\n/g,' ')+')()';
 const plan=touchVisit(api,4).filter(s=>!s.startsWith(':grab '));
 for(const en of [false,true]){
   if(en)plan.push('(()=>{window.parkLanguage.set(true);return true})()',wait(270));
   for(const [w,h] of sizes){
     plan.push(':viewport '+w+' '+h,until(at('#aimTouch')+'.offsetWidth>0'),wait(193),probe);
     if([740,667,776,540,480,320,393].includes(w))plan.push(snap('street-'+(en?'en':'zh')+'-'+w+'x'+h))
   }
 }
 const timer=setInterval(()=>{for(const p of srv.r.ctx.players.values())if(p.started)p.nextSpawn=Date.now()+90000},300);
 try{
   const out=await launch('sight-rotate',[...plan,faults,...exit],867,585);
   const records=out.split(/\r?\n/).filter(row=>row.startsWith('{')&&row.includes('"viewport":')).map(row=>JSON.parse(row));
   const bad=records.filter(r=>r.clipped||r.hits.length||r.blocked.length||r.text!==(r.en?'Aim':'瞄准'));
   writeFileSync(join(work,'rotate.json'),JSON.stringify({records,bad},null,2));
   assert.equal(records.length,sizes.length*2);
   for(const [i,r] of records.entries()){
     assert.deepEqual(r.viewport,sizes[i%sizes.length]);assert.equal(r.en,i>=sizes.length)
   }
   assert.equal(bad.length,0,JSON.stringify(bad.slice(0,3)));
   console.log('PASS online sight rotation',records.length,'layouts')
 }finally{clearInterval(timer)}
}

export default async function visit(api){
 if(process.argv[3]==='rotate')return rotate(api);
 const {srv,work,launch,wait,snap,until,at,exit,faults}=api;
 const ctx=srv.r.ctx,shots=[];
 let seen;
 const timer=setInterval(()=>{
  for(const p of ctx.players.values())if(p.started&&p!==seen){
   p.nextSpawn=Date.now()+90000;seen=p;
   p.ws.on('message',(raw,binary)=>{
     if(binary)return;
     const m=JSON.parse(raw);
     if(m.t==='field.shot'&&m.gun)
       shots.push({t:m.t,gun:m.gun,at:Date.now(),yaw:p.a,x:m.x,z:m.z})
   })
  }
 },35);
 function inspect(){
   const b=document.getElementById('fireTouch'),cross=document.getElementById('cross'),r=b.getBoundingClientRect();
   const x=r.x+r.width/2,y=r.y+r.height/2;
   if(!r.width||!b.contains(document.elementFromPoint(x,y)))throw Error('fire is blocked');
   const shown=()=>!cross.hidden&&cross.offsetWidth>0&&getComputedStyle(cross).opacity!=='0';
   const events=[];
   let base=performance.now();
   function record(kind){events.push({kind,on:shown(),dt:Math.round(performance.now()-base),time:Math.round(performance.now()),ammo:document.getElementById('armory').innerText})}
   new MutationObserver(()=>record('change')).observe(cross,{attributeFilter:['hidden']});
   record('initial');
   window.scope={
     visible:shown,read(){record('sample');return events},
     tap(){
       base=performance.now();
       for(const op of ['pointerdown','pointerup'])b.dispatchEvent(new PointerEvent(op,
        {pointerType:'touch',pointerId:29,bubbles:true,isPrimary:true,cancelable:true,clientX:x,clientY:y}));
       record('tap');return shown()
     }
   };
   const left=document.getElementById('aimTouch'),log=[];
   const send=(type,dx=0,dy=0,id=45)=>{
     const a=left.getBoundingClientRect(),u=a.x+a.width/2,v=a.y+a.height/2;
     if(type==='pointerdown'&&(!a.width||!left.contains(document.elementFromPoint(u,v))))throw Error('left sight blocked');
     left.dispatchEvent(new PointerEvent(type,{pointerType:'touch',pointerId:id,isPrimary:false,bubbles:true,cancelable:true,clientX:u+dx,clientY:v+dy}))
   };
   const check=name=>{
     const rect=left.getBoundingClientRect();
     const item={name,on:shown(),held:left.getAttribute('aria-pressed')==='true',text:left.innerText,visible:!!rect.width,
       time:Math.round(performance.now()),size:[rect.width,rect.height],ammo:document.getElementById('armory').innerText};
     log.push(item);return item
   };
   window.thumb={
     check,send,
     toggle(){send('pointerdown');send('pointerup');return check('toggle')},
     drag(){send('pointerdown');send('pointermove',2,-2);send('pointermove',63,-12);send('pointermove',152,-33);return check('drag')},
     release(){send('pointerup',152,-33);return check('release')},
     log
   };
   return 'ready'
 }
 const s='window.scope',read=s+'.read()',mount='('+String(inspect).replace(/\s+/g,' ')+')()';
 const help=name=>[
    api.click('#menu'),until(at('[data-go="page-controls"]')),api.click('[data-go="page-controls"]'),
    until(at('.controlList')),wait(261),
    '(()=>{const e=[...document.querySelectorAll(".controlList div")].find(q=>/左侧瞄准|Left aim button/.test(q.textContent));if(!e)return "no thumb help";e.scrollIntoView({block:"nearest"});return {thumbHelp:e.innerText,overflow:e.scrollWidth>e.clientWidth+1}})()',
    wait(183),snap(name),api.click('[data-go="page-main"]'),until(at('#playNow')),
    api.click('#playNow'),until(at('#sheet')+'.hidden'),wait(241)
 ];
 const guide=log=>JSON.parse(log.split(/\r?\n/).find(q=>q.startsWith('{')&&q.includes('"thumbHelp":')));
 try{
   const out=await launch('mobile-sight',[...touchVisit(api,2),wait(600),
     mount,read,snap('rest'),
     s+'.tap()',wait(530),read,snap('aim'),wait(1000),s+'.tap()',wait(1880),read,snap('extended'),
     until('!'+s+'.visible()'),read,snap('hidden'),
     'thumb.check("initial")','thumb.toggle()',wait(3270),'thumb.check("pinned")',snap('thumb-on'),
     'thumb.toggle()',wait(380),'thumb.check("off")','thumb.send("pointerdown")||true',wait(455),
     'thumb.send("pointerup")||true','thumb.check("held-only")','thumb.drag()',wait(511),snap('thumb-drag'),
     s+'.tap()',wait(280),'thumb.check("pair")',snap('thumb-pair'),'thumb.release()',wait(230),
     'thumb.check("aid")',snap('thumb-aid'),until('!'+s+'.visible()'),'thumb.check("expired")',
     '(()=>{window.parkLanguage.set(true);return true})()',wait(290),'thumb.toggle()',wait(291),'thumb.check("english")',
     snap('thumb-en'),api.click('#onMobile'),until(at('#onContent')),wait(256),'thumb.check("phone")',
     api.click('#sheet.phone .ios-homebar'),until(at('#sheet')+'.hidden&&!'+at('#onContent')),
     wait(255),'thumb.check("street")',...help('thumb-help-en'),
     '(()=>{window.parkLanguage.set(false);return true})()',wait(217),
     '({thumbLog:thumb.log})',faults,...exit],867,585);
   const rows=out.split(/\r?\n/).filter(r=>r.startsWith('[{')&&r.includes('"kind":"initial"')).map(r=>JSON.parse(r));
   assert.equal(rows.length,4);
   const events=rows.at(-1),stamps=events.filter(r=>r.kind==='tap');
   const elapsed=events.find(r=>r.kind==='change'&&!r.on&&r.time>=stamps[1].time)?.dt;
   console.log('sight visible',rows.map(r=>r.at(-1).on),'milliseconds',elapsed,'shots',shots.length);
   assert.deepEqual(rows.map(r=>r.at(-1).on),[false,true,true,false]);
   assert.ok(stamps.length===2&&stamps.every(r=>r.on));
   assert.ok(elapsed>=2988&&elapsed<3300);
   assert.ok(rows[2].at(-1).time>stamps[0].time+3000);
   assert.ok(events.filter(v=>v.time>=stamps[0].time&&v.time<stamps[1].time+2985&&v.kind!=='initial').every(v=>v.on));
   const thumb=JSON.parse(out.split(/\r?\n/).find(r=>r.startsWith('{"thumbLog":'))).thumbLog;
   writeFileSync(join(work,'left-sight.json'),JSON.stringify(thumb,null,2));
   const item=k=>thumb.find(q=>q.name===k),check=(name,on,held,visible=true)=>{
     const q=item(name);assert.ok(q,name);assert.deepEqual([q.on,q.held,q.visible],[on,held,visible],name)
   };
   check('initial',false,false);check('pinned',true,true);check('off',false,false);check('held-only',false,false);
   check('drag',true,true);check('pair',true,true);check('release',true,false);check('aid',true,false);
   check('expired',false,false);check('english',true,true);check('phone',false,false,false);check('street',false,false);
   assert.ok(item('pinned').time-item('initial').time>=3200);
   assert.equal(item('initial').ammo,item('off').ammo);
   assert.match(item('pinned').text,/瞄准中/);assert.match(item('english').text,/Aiming/);
   assert.equal(shots.length,3);assert.ok(shots[2].at-shots[1].at>6000);
   const turn=Math.atan2(Math.sin(shots[2].yaw-shots[1].yaw),Math.cos(shots[2].yaw-shots[1].yaw));
   assert.ok(turn>.16&&turn<1,'server heading did not follow drag '+turn);
   assert.match(guide(out).thumbHelp,/Left aim button/);assert.equal(guide(out).overflow,false);
   // The first touchVisit installed the platform simulation on this site.
   // Open a second WebView2 profile without wrapping the listener again.
   const portrait=api.auth(5);
   portrait.unshift(until(at('#landscapeGate:not([hidden])')),':viewport 852 393',until(at('#landscapeGate[hidden]')));
   const tall=await launch('thumb-portrait',[...portrait,wait(350),mount,'thumb.toggle()',wait(310),
     'thumb.check("portrait")',snap('thumb-portrait'),...help('thumb-help-zh'),
     'thumb.check("resumed")','({thumbLog:thumb.log})',faults,...exit],393,852);
   const probe=JSON.parse(tall.split(/\r?\n/).find(r=>r.startsWith('{"thumbLog":'))).thumbLog;
   assert.ok(probe.find(q=>q.name==='portrait')?.on&&probe.at(-1).visible&&!probe.at(-1).on&&!probe.at(-1).held);
   assert.match(guide(tall).thumbHelp,/左侧瞄准/);assert.equal(guide(tall).overflow,false);
   assert.equal(shots.length,3);
   console.log('PASS mobile sight',elapsed,'ms after second shot, paired turn',turn.toFixed(3),'rad')
 }finally{
   clearInterval(timer);
   writeFileSync(join(work,'shots.json'),JSON.stringify(shots,null,2))
 }
}
