// SHRJY_FIXTURE=tests/phone-settings.mjs node tests/online-game.mjs custom
// WebView2 against an isolated loopback street. Check the live controls,
// their hit targets, and both paths back out of the same settings app.
import {strict as assert} from 'node:assert';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
export default async function({work,auth,launch,until,wait,at,click,snap,key,exit,faults,srv}){
 const has=s=>until(at(s)),idle=until(at('#sheet')+'.hidden');
 const down=k=>'document.body.dispatchEvent(new KeyboardEvent("keydown",{code:"'+k+'",key:"'+k+'",bubbles:true,cancelable:true}))';
 const back=down('Escape'),gear='.onApps [data-app="settings"]',menu='[data-go="page-settings"]';
 const hit=s=>[has(s),at(s)+'.scrollIntoView({block:"center",behavior:"instant"})',wait(60),
   until('(()=>{const b='+at(s)+',r=b.getBoundingClientRect();return r.width&&r.height&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()'),click(s),wait(110)];
 const fact=(tag,expr)=>'({test:'+JSON.stringify(tag)+',pass:!!('+expr+')})';
 const app=['quality','renderScale','antiAlias','sound','cam','aids','rain','track'].map(a=>'[data-go="'+a+'"]')
   .concat(['#musicRange','#padConfig','#ssRange','#padLook','#padDead','#padInvert','#padFeedback']);
 function check(){
   const panel=document.querySelector('#phoneSettings'),content=panel.parentElement;
   const box=content.getBoundingClientRect(),bad=[];
   for(const el of panel.querySelectorAll('button,label,input,.lockTip,h3,output')){
     const r=el.getBoundingClientRect();
     if(!r.width)continue;
     if(r.left<box.left-1||r.right>box.right+1||el.scrollWidth>el.clientWidth+2)bad.push(el.id||el.textContent)
   }
   return {view:[innerWidth,innerHeight],en:window.parkLanguage.en,bad,overflow:content.scrollWidth-content.clientWidth,
     blocked:!document.getElementById('landscapeGate').hidden,
     untranslated:window.parkLanguage.en?panel.innerText.replace('简体中文','').match(/[一-鿿]+/g)||[]:[]}
 }
 const detail='('+String(check).replace(/\s*\n\s*/g,' ')+')()';
 function pad(){
   const p={connected:true,index:0,mapping:'standard',axes:[0,0,0,0],
     buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
   window.pressQA=(...buttons)=>{
     window.padFrames=0;
     p.buttons.forEach((b,i)=>{b.pressed=buttons.includes(i);b.value=Number(b.pressed)})
   };
   Object.defineProperty(document,'hasFocus',{configurable:true,value:()=>true});
   Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>{window.padFrames++;return [p]}});
   window.pressQA()
 }
 const input=(...buttons)=>['window.pressQA('+buttons.join(',')+')',until('window.padFrames>=3')];
 const controls=app.map(s=>has('#phoneSettings '+s));
 const steps=[...auth(3),has('#streetChat:not([hidden])'),
   fact('talk-key',at('#streetChat')+'.innerText.includes("说话")&&'+at('#streetChat')+'.innerText.includes("回车")'),
   ...hit('#streetChat'),has('#nearChat:not([hidden])'),back,has('#nearChat[hidden]'),
   down('Enter'),has('#nearChat:not([hidden])'),back,has('#nearChat[hidden]'),
   key('P'),has(gear),wait(460),snap('phone-dock'),...hit(gear),...controls,
   fact('street',at('#sheet.phone #phoneSettings')+'&&!'+at('[data-go=solo-boost]')),snap('phone-settings'),
   ...hit('#phoneSettings .pkgToggle[aria-pressed=false]'),snap('peer-choice'),
   ...hit('#pkgChoice[open] [autofocus]'),snap('peer-settings-off'),
   ...hit('#phoneSettings .pkgToggle[aria-pressed=false]'),until('document.activeElement==='+at('#pkgChoice[open] [autofocus]')),
   '('+String(pad).replace(/\s*\n\s*/g,' ')+')()',...input(),...input(15,0),...input(),
   until('document.activeElement==='+at('#pkgChoice[open] [data-package-allow]')),...input(1),...input(),
   'delete navigator.getGamepads&&delete document.hasFocus',wait(240),
   fact('pad-cancel',at('#phoneSettings .pkgToggle[aria-pressed=false]')+'&&!'+at('#pkgChoice')),
   ...hit('#phoneSettings .pkgToggle[aria-pressed=false]'),...hit('#pkgChoice[open] [data-package-allow]'),snap('peer-settings-on'),
   ...hit('#phoneSettings .pkgToggle[aria-pressed=true]'),
   fact('revoke',at('#phoneSettings .pkgToggle[aria-pressed=false]')+'&&'+at('#splash .pkgToggle[aria-pressed=false]')+'&&!'+at('#pkgChoice')),
   ...hit('[data-go=sound]'),fact('sound-stays',at('#phoneSettings')+'&&document.activeElement.dataset.go==="sound"'),
   key('O'),...hit('[data-go=cam]'),has('#phoneSettings'),key('X'),...hit('#padConfig'),has('#padOptions:not([hidden])'),
   ...hit('#padInvert'),...hit('#padFeedback'),...hit('[data-go=aids]'),has('#padOptions:not([hidden])'),
   '(()=>{for(const [id,v] of [["ssRange",1.5],["padLook",1.6],["padDead",24],["musicRange",47]]){const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}))}return true})()',
   ...hit('[data-go=rain]'),...hit('[data-go=quality]'),...hit('[data-go=renderScale]'),...hit('[data-go=antiAlias]'),...hit('[data-go=track]'),
   fact('values',['ssRange','padLook','padDead','musicRange'].map((id,i)=>at('#'+id)+'.value==='+JSON.stringify(['1.5','1.6','24','47'][i])).join('&&')),
   back,has(gear),...hit(gear),fact('reopen',at('#musicRange')+'.value==="47"&&'+at('#padDead')+'.value==="24"'),...hit('#padConfig')];
 const sizes=[[1440,810],[375,730],[414,830],[568,320],[780,360],[1152,648]];
 for(const en of [false,true]){
   if(en)steps.push(...hit('#phoneSettings [data-language]'),wait(200),
     fact('language','window.parkLanguage.en&&'+at('#phoneSettings [data-language]')+'.innerText.trim()==="简体中文"'));
   for(const [w,h] of sizes)steps.push(':viewport '+w+' '+h,wait(180),detail);
 }
 steps.push(snap('settings-en'),back,has(gear),key('P'),idle,wait(400),
   at('.quickCursor [data-go=unlocked]')+'?.click()||true',wait(280),
   back,has(menu),...hit(menu),wait(440),...controls,back,has('#sheet.pause [data-go=page-settings]'),
   fact('esc-return','!'+at('#phoneSettings')+'&&'+at('#sheet.pause [data-go=resume]')),key('H'),idle,wait(350),
   ...exit,faults);
 const log=await launch('phone-settings',steps,1280,720);
 const rows=log.split(/\r?\n/).filter(s=>s.startsWith('{')).map(JSON.parse);
 const views=rows.filter(r=>r.view),facts=rows.filter(r=>r.test);
 writeFileSync(join(work,'settings.json'),JSON.stringify({views,facts},null,2));
 assert.equal(views.length,sizes.length*2);assert.equal(facts.length,9);
 for(const item of facts)assert.equal(item.pass,true,item.test);
 for(const v of views){
   assert.equal(v.blocked,v.view[0]<560||v.view[0]<=v.view[1]);
   assert.deepEqual(v.bad,[],v.view.join('x'));assert.equal(v.overflow,0);
   assert.deepEqual(v.untranslated,[],v.view.join('x'))
 }
 assert.equal(srv.r.players.size,0);
 console.log('SETTINGS PASS',views.length,'layouts,',facts.length,'interaction checks')
}
