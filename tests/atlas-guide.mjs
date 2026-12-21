// SHRJY_FIXTURE=.../tests/atlas-guide.mjs node tests/online-game.mjs fixture
// Exercises the built site against the isolated street room in online-game.mjs.
import assert from 'node:assert/strict';

function install(){
 const q=s=>document.querySelector(s);
 const check=(yes,label)=>{if(!yes)window.faults.push('atlas: '+label)};
 function gesture(selector,kind){
   const root=q(selector),r=root.getBoundingClientRect();
   const x=r.left+r.width*(selector==='#sheet'?.08:.42),y=r.top+r.height*.48;
   const pt=(type,id,u=0,v=0)=>root.dispatchEvent(new PointerEvent('pointer'+type,
    {pointerId:id,bubbles:true,cancelable:true,clientX:x+u,clientY:y+v,isPrimary:id===1,pointerType:'touch',button:0}));
   pt('down',1);
   if(kind==='pinch'){pt('down',2,65);pt('move',2,106);pt('up',2,106)}
   if(kind==='drag'){pt('move',1,42);pt('move',1,1)}
   pt('up',1);
   if(selector==='#sheet')root.dispatchEvent(new MouseEvent('click',{detail:1,bubbles:true}))
 }
 function inspect(mode){
   const box=q('.citySheet'),chart=q('.chart'),panel=q('#atlasGuide'),list=q('#siteRows');
   const actual=box.dataset.guide,ratio=chart.clientWidth*chart.clientHeight/(box.clientWidth*box.clientHeight);
   check(actual===mode,mode+' got '+actual);
   check(panel.hidden===(mode==='map'),'panel visibility');
   check(chart.clientWidth>0&&chart.clientHeight>0,'chart size');
   check(mode!=='map'||ratio>.98,'map fills sheet');
   check(mode!=='dock'||ratio>=.696,'wide map width');
   check(mode==='map'||panel.scrollWidth<=panel.clientWidth+2,'guide overflow');
   if(mode==='list'||mode==='dock')check(list.clientHeight>=50,'list viewport');
   check(q('#travelBtn').hidden,'street guide cannot book');
   for(const id of ['#atlasClose','#guideOpen','#guideFold','#guideList','#mapPlus','#mapMinus','#mapLocate','#atlasFare']){
     const b=q(id),r=b.getBoundingClientRect();
     if(!r.width)continue;
     const hit=document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5);
     check(b===hit||b.contains(hit),id+' covered by '+(hit?.id||hit?.className))
   }
   return [actual,innerWidth,innerHeight,chart.clientWidth,chart.clientHeight,list.clientHeight,panel.scrollWidth,panel.clientWidth]
 }
 function phone(){
   const sheet=q('#sheet'),device=q('.onPhone'),style=getComputedStyle(sheet);
   check(sheet.classList.contains('phone')&&!sheet.hidden,'open phone');
   check(style.backgroundColor.includes('0.24'),'scene tint '+style.backgroundColor);
   check(getComputedStyle(device).opacity==='1','phone brightness');
   gesture('#sheet','drag');check(sheet.classList.contains('phone')&&!sheet.hidden,'drag suppressed');
   gesture('#sheet','tap');check(sheet.hidden||!sheet.classList.contains('phone'),'tap to dismiss');
   return 'phone checked'
 }
 function watch(){
   const tracker=q('#loadTrack'),events=[];
   new MutationObserver(()=>{events.push(+tracker.getAttribute('aria-valuenow'))})
    .observe(tracker,{attributes:true,attributeFilter:['aria-valuenow']});
   window.readySteps=()=>{
     const seen=[...new Set(events)];
     check(seen.includes(82)&&seen.includes(91)&&seen.includes(95)&&seen.includes(99)&&seen.at(-1)===100,'loading milestones '+seen);
     return seen
   }
 }
 window.mapTest={gesture,phone,inspect,check};watch()
}

export default async function({work,auth,launch,wait,snap,click,key,until,at,exit}){
 const cases={wide:[1280,800],phone:[568,320],landscape:[844,390],tablet:[852,568],limit:[960,520]};
 console.log('Atlas fixture',work);
 const sizes=process.argv.slice(3);
 for(const name of sizes.length?sizes:Object.keys(cases)){
   const [w,h]=cases[name],big=w>=960&&h>=520,initial=big?'dock':'map';
   const state=m=>'mapTest.inspect("'+m+'")';
   const opening=key('M'),esc='document.body.dispatchEvent(new KeyboardEvent("keydown",{code:"Escape",key:"Escape",bubbles:true,cancelable:true}))';
   const mode=at('.citySheet'),show=until(mode);
   const run=[until(at('#joinOnline')),'('+install.toString().replace(/\r?\n/g,' ')+')()',
    ...auth(Object.keys(cases).indexOf(name)+1,true,{keepPhone:true}),'readySteps()',snap('phone-'+name),
    'mapTest.phone()',wait(410),opening,show,wait(180),state(initial),snap('start-'+name),
    'mapTest.gesture("#atlasCanvas","drag")','mapTest.gesture("#atlasCanvas","pinch")',click('#mapLocate'),wait(170),state(initial),
    ...(big?[click('#guideFold'),state('map')]:[]),
    click('#guideOpen'),wait(170),state(big?'dock':'list'),snap('list-'+name),click('[data-filter="1"]'),click('#siteRows [data-site]:not([hidden])'),
    wait(180),state(big?'dock':'detail'),snap('detail-'+name),
    ...(!big?[click('#guideList'),wait(120),state('list'),'mapTest.check(document.querySelector("[data-filter=\'1\']").getAttribute("aria-pressed")==="true","filter restored")']:[]),
    esc,wait(130),state('map'),click('#mapLocate'),wait(170),click('#mapPick'),'mapTest.gesture("#atlasCanvas","tap")',
    wait(170),state('map'),'mapTest.check(!document.querySelector("#atlasFare").hidden,"pin quote")',
    click('#mapSearch'),click('#roadMatches button'),
    until(at('#roadMatches button span')),click('#roadMatches button'),wait(200),state(big?'dock':'detail'),
    click('#atlasClose'),until('!'+mode),opening,show,wait(170),state(initial),opening,until('!'+mode),'window.faults',...exit];
   const result=await launch('atlas-'+name,run,w,h);
   assert.match(result,/phone checked/)
 }
}
