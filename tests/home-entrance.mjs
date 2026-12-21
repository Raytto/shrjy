import assert from 'node:assert/strict';
export default async function({auth,launch,wait,snap,until,at,click,key,sheet,exit,faults}){
 const hit=s=>[until('(()=>{const b='+at(s)+';if(!b||b.disabled)return false;const r=b.getBoundingClientRect();return !!r.width&&!!r.height&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()'),click(s),wait(340)], I=id=>hit('[data-app="'+id+'"]');
 const swipe=(dx,type)=>['(()=>{const el=document.querySelector(".onApps .ds-grid:not([inert]) button");for(const [t,x] of [["pointerdown",0],["pointermove",'+dx+'],["pointerup",'+dx+']])el.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerType:"'+type+'",isPrimary:true,pointerId:148,clientX:150+x,clientY:110}));el.dispatchEvent(new MouseEvent("click",{bubbles:true,detail:1}))})()',wait(380)];
 const atPage=n=>until(at('.ios-pages button:nth-child('+n+')[aria-current="true"]'));
 const stats='(()=>{const page=document.querySelector(".ds-grid:not([inert])"),buttons=[...page.querySelectorAll("[data-app]")];return {page:buttons.map(b=>b.dataset.app),bad:buttons.filter(b=>{const r=b.getBoundingClientRect();return !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}).map(b=>b.dataset.app)}})()';
 for(const solo of [true,false]){
  const tag=solo?'solo':'street';
  const steps=solo?[until(at('#playNow')),click('#playNow'),until(at('#splash')+'.dataset.stage==="street"'),wait(1280),at('[data-go=unlocked]')+'?.click()']:[...auth(4)];
  steps.push(wait(1600),snap(tag+'-start'),'({d4:document.getElementById("satHud")?.innerText||"",panel:!!document.querySelector("#satHud:not([hidden])")})',key('P'),until(at('#onContent')),wait(540),snap(tag+'-apps'),'({apps:[...document.querySelectorAll(".onApps [data-app]")].map(i=>i.innerText),pages:document.querySelectorAll(".ios-pages i").length})',stats);
  for(const [folder,sub] of [['work','cake'],['mall','kit'],['mall','buyHome']]){
    steps.push(...I(folder),until(at('#iosDrawer')),wait(230),snap(tag+'-'+folder+'-'+sub),'({title:document.querySelector("#iosDrawer h3").innerText,apps:[...document.querySelectorAll("#iosDrawer [data-app]")].map(i=>i.dataset.app)})',...I(sub),wait(200),sheet,snap(tag+'-'+sub));
    if(sub==='buyHome')steps.push(until(at('[data-estate=market].primary')),until(at('[data-estate=tour]')));
    steps.push(...hit('#onHome'),at('.ios-folder-back')+'?.click()',wait(300))
  }
  steps.push(...I('homes'),until(at('[data-estate=mine].primary')),snap(tag+'-mine'),...hit('#onHome'),...swipe(-140,'touch'),atPage(2),stats,snap(tag+'-next'),...I('tennis'),until(at('[data-venue]')),snap(tag+'-tennis'),...hit('#onHome'),atPage(2),...swipe(150,'mouse'),atPage(1),...hit('.ios-pages button:last-child'),atPage(2),...hit('.ios-pages button:first-child'),atPage(1),key('P'),wait(300),faults,...solo?[]:exit);
  const log=await launch(tag,steps,1440,810);
  const rows=log.split(/\r?\n/).filter(s=>s.startsWith('{')).map(s=>JSON.parse(s));
  const home=rows.find(q=>q.pages);
  assert(!rows.find(q=>q.panel));assert.equal(home.pages,2);
  assert.deepEqual(home.apps.slice(0,6),['赚钱','购物','设置','我的载具','我的房产','饿了爸']);
  const items=rows.filter(q=>Array.isArray(q.page));assert.equal(items.length,2);assert.equal(items[0].page.length,16);
  for(const i of items)assert.deepEqual(i.bad,[]);
  const all=['work','mall','settings','garage','homes','food','city','race','events','tower','playRace','mahjong','playFish','cards','weekend','pool','basket','ping','beach','tennis','parkRides','rowing'];
  if(!solo)all.push('taxi','service','friends','boss','campusCS');
  assert.deepEqual(items.flatMap(q=>q.page).sort(),all.sort());
  for(const [name,sub] of [['赚钱','cake'],['购物','kit'],['购物','shop'],['购物','buyHome']])assert(rows.find(q=>q.title===name)?.apps.includes(sub));
  console.log('Verified '+tag+' home and D4',all.length)
 }
}
