// Exercise the same icons, slots, pointer capture and context menu as a player.
import assert from 'node:assert/strict';
export default async function gearUI({srv,auth,launch,wait,snap,until,at,click,key,sheet,faults,exit}){
 const visible=s=>'(()=>{const b='+at(s)+';if(!b)return false;const r=b.getBoundingClientRect();return r.width>0&&r.height>0&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()';
 const hit=s=>[until(visible(s)),click(s)];
 const ctx=s=>at(s)+'.dispatchEvent(new MouseEvent("contextmenu",{bubbles:true,cancelable:true,button:2}))';
 const drag=(from,to)=>'(()=>{const a='+at(from)+',b='+at(to)+';for(const name of ["pointerdown","pointermove","pointerup"]){const r=(name==="pointerdown"?a:b).getBoundingClientRect();a.dispatchEvent(new PointerEvent(name,{pointerId:7,clientX:r.x+r.width/2,clientY:r.y+r.height/2,pointerType:"mouse",button:0,isPrimary:true,bubbles:true,cancelable:true}))}return true})()';
 const slot=k=>'[data-wear="'+k+'"]',item=k=>'[data-go="bag-wear-'+k+'"]',act=k=>'#gearMenu [data-act="'+k+'"]';
 const icon='document.querySelectorAll("#packGrid [data-cell]").length===40';
 const tier=(id,part='#belt')=>{
   const sel=part==='#belt'?'[data-item="'+id+'"]':'[data-go="bag-'+id+'"]';
   return 'getComputedStyle('+at(part+' '+sel)+').backgroundImage'
 };
 const quality=['slot-4','path-pulse','slot-5','slot-3'];
 const fixed=at('[data-cell="0"][data-go="bag-slot-4"].fixed')+'&&'+at('[data-cell="9"][data-go="resume"].fixed');
 const state='[document.querySelector("#wearOpen").outerHTML.slice(0,95),document.querySelector("#sheet").className]';
 if(process.env.GEAR_MODE==='peer'){
   const {ctx,players}=srv.r,field=ctx.modules.field,join=field.join;
   const gear={bag:'trail',head:'cap',body:'blossom',feet:'lemon'};
   field.join=p=>{
     if(p.name==='街坊2')p.data.field.kit={rev:0,wear:{},items:Object.fromEntries(Object.values(gear).map(k=>[k,1]))};
     join(p)
   };
   let moved=false,shown=false;
   const tracker=setInterval(()=>{
     const people=Array.from(players.values()),a=people.find(p=>p.name==='街坊1'),b=people.find(p=>p.name==='街坊2');
     if(!a?.started||!b?.started||ctx.clock()-Math.max(a.started,b.started)<3700)return;
     if(!moved){
       moved=true;a.nextSpawn=b.nextSpawn=Date.now()+60000;
       ctx.teleport(b,a.x+Math.sin(a.a)*4.2,a.y,a.z-Math.cos(a.a)*4.2,a.a);
       ctx.notice(b,'准备换装')
     }
     if(!shown&&b.data.field.kit.wear.feet){ctx.notice(a,'换装完成');shown=true}
   },70);
   const see=s=>until(at('#onToasts')+'.innerText.includes("'+s+'")');
   const donor=[...auth(2),see('准备换装'),...hit('#wearOpen'),until(icon),
     ...Object.entries(gear).flatMap(([k,v])=>[drag(item(v),slot(k)),until(at(slot(k)+'.filled'))]),
     ...hit('#packClose'),wait(4400),faults,...exit];
   const observer=[...auth(1),see('换装完成'),wait(900),snap('peer-back'),faults,...exit];
   try{
     await Promise.all([launch('wardrobe-view',observer),launch('wardrobe-wear',donor)]);
     assert.ok(shown);assert.equal(players.size,0)
   }finally{clearInterval(tracker);field.join=join}
   return
 }
 const compact=process.env.GEAR_MODE==='compact';
 const street=until(at('#splash')+'.dataset.stage==="street"');
 const personal=[until(at('#playNow')),click('#playNow'),street,wait(410),state,snap('free-hud'),
  ...hit('#wearOpen'),until(icon),sheet,snap('free-bag'),
  until(fixed),drag('[data-cell="0"]','[data-cell="1"]'),until(fixed),
  drag('[data-cell="1"]','[data-cell="9"]'),until(fixed),
  until('new Set(['+quality.map(k=>tier(k,'#packGrid')).join(',')+']).size===4'),
  drag(item('aqua'),slot('body')),until(at(slot('body')+'.filled')),
  drag(item('lemon'),slot('feet')),until(at(slot('feet')+'.filled')),drag(item('trail'),slot('bag')),until(at(slot('bag')+'.filled')),
  ctx(item('cap')),...hit(act('wear')),until(at(slot('head')+'.filled')),snap('free-dressed'),
  drag(slot('feet'),'[data-cell="27"]'),until(at(slot('feet')+'.free')),until(at('[data-cell="27"]'+item('lemon'))),
  ...hit('#packClose'),wait(300),snap('free-model'),
  at('.quickCursor [data-go="resume"]')+'?.click()||true',wait(300),
  at('.quickCursor [data-go="unlocked"]')+'?.click()||true',wait(120),...hit('#packToggle'),until(icon),key('I'),wait(200),faults];
 if(compact){
   for(const [w,h] of [[390,844],[740,360]]){
     const orient=h>w?[until(at('#landscapeGate:not([hidden])')),snap('gear-rotate'),
       ':viewport '+h+' '+w,until(at('#landscapeGate[hidden]'))]:[];
     await launch('gear-'+w,[...orient,...personal.map(s=>s.replace('free-',w+'-'))],w,h)
   }
   return
 }
 if(!['online','kit'].includes(process.env.GEAR_MODE))await launch('gear-free',personal,1280,720);
 const issue=k=>[at('[data-field="gear-'+k+'"]')+'.scrollIntoView({block:"center",behavior:"instant"})',wait(200),...hit('[data-field="gear-'+k+'"]'),...hit('[data-field="pay"]'),until(at('[data-field="gear-'+k+'"]')),wait(440)];
 if(process.env.GEAR_MODE==='kit'){
   // Use a disposable funded character and a second gun. All inventory
   // mutations below still go through the normal server purchase handlers.
   const {ctx}=srv.r,field=ctx.modules.field,join=field.join;
   field.join=p=>{ctx.earn(p,320,'test');p.data.field.ammo.rapid=36;join(p)};
   const test=[...auth(4),snap('kit-hud'),...hit('#wearOpen'),until(icon),
    drag('[data-go="bag-path-rapid"]',slot('gun')),
    until(at('[data-go="bag-path-rapid"]')+'.getAttribute("aria-pressed")==="true"'),
    ...hit('#wearShop'),until(at('[data-field="gear-canvas"]')),wait(650),
    ...issue('canvas'),...issue('trail'),...issue('aqua'),...issue('lemon'),
    ...hit('#onHang'),wait(500),...hit('#packToggle'),until(at(slot('bag')+'.filled')),
    until(at('#packCount')+'.innerText.includes("28")'),snap('kit-first'),
    drag(item('trail'),slot('bag')),until(at('#packCount')+'.innerText.includes("40")'),
    until(at(item('canvas'))),drag(item('aqua'),slot('body')),until(at(slot('body')+'.filled')),
    drag(item('lemon'),slot('feet')),until(at(slot('feet')+'.filled')),sheet,snap('kit-second'),
    drag(slot('bag'),'[data-cell="33"]'),until(at(slot('bag')+'.free')),
    until(at('#packCount')+'.innerText.includes("16")'),until(at('[data-cell="33"]'+item('trail'))),
    drag(item('canvas'),slot('bag')),until(at('#packCount')+'.innerText.includes("28")'),
    ...hit('#packClose'),wait(400),snap('kit-player'),key('X'),wait(500),snap('kit-back'),faults,...exit];
   try{await launch('gear-kit',test,1280,720);assert.equal(srv.r.players.size,0)}
   finally{field.join=join}
   return
 }
 const online=[...auth(2),state,snap('online-hud'),...hit('#wearOpen'),until(icon),snap('online-bag'),sheet,
    ...hit('#wearShop'),until(at('[data-field="gear-cap"]')),wait(580),snap('online-shop'),...issue('cap'),...issue('lemon'),
    ...hit('#onHang'),wait(380),key('I'),until(at(item('cap'))),drag(item('cap'),slot('head')),until(at(slot('head')+'.filled')),
    ctx(item('lemon')),...hit(act('wear')),until(at(slot('feet')+'.filled')),snap('online-dressed'),
    ctx(slot('feet')),until(at(act('sell'))),sheet,snap('online-menu'),...hit(act('sell')),...hit(act('sell')),
    until(at(slot('feet')+'.free')),until(at('#packMoney')+'.innerText.includes("20")'),
    ctx(slot('head')),...hit(act('drop')),...hit(act('drop')),until(at(slot('head')+'.free')),sheet,
    ...hit('#packClose'),wait(890),snap('online-drop'),...hit('#packToggle'),until(icon),key('I'),wait(230),faults,...exit];
 const log=await launch('gear-online',online,1280,720);
 assert.match(log,/卖出/);assert.equal(srv.r.players.size,0)
}
