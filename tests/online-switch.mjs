import {strict as assert} from 'node:assert';
export default async function({srv,work,auth,launch,wait,snap,until,at,click,key,sheet,app,exit}){
 const city=[until(at('#atlasCanvas')),wait(330),at('#travelBtn')+'.textContent',at('#placeTitle')+'.textContent'];
 const log=await launch('switch',[
  until(at('#joinOnline')),key('G'),key('M'),key('I'),key('U'),'document.body.dispatchEvent(new KeyboardEvent("keydown",{code:"F4",key:"F4",bubbles:true,cancelable:true}))',wait(210),
  click('#playNow'),...[82,93,96,100].map(n=>until('Number('+at('#loadTrack')+'.getAttribute("aria-valuenow"))>='+n)),until(at('#splash')+'.dataset.stage==="street"'),wait(420),key('H'),wait(140),sheet,snap('pause'),
  click('[data-go="mode-pick"]'),wait(250),sheet,click('[data-go="page-main"]'),wait(240),
  click('[data-go="mode-pick"]'),click('[data-go="mode-confirm"]'),wait(610),...auth(2),
  key('P'),until(at('#onContent')),click('[data-app="city"]'),...city,snap('city'),click('#atlasClose'),wait(350),
  key('P'),until(at('#onContent')),click('[data-app="work"]'),click('[data-app="jobs"]'),click('[data-field="job-0"]'),wait(530),
  key('P'),until(at('#onContent')),click('[data-app="work"]'),click('[data-app="jobs"]'),wait(250),sheet,snap('orders'),
  click('[data-field="plan"]'),...city,snap('order-map'),click('#pinBtn'),wait(500),snap('pinned'),
  ...exit,click('#playNow'),wait(1420),snap('free-again'),key('H'),wait(500),sheet]);
 assert.match(log,/打车去这里/);
 assert.match(log,/送件 ·/);
 assert.match(log,/本局单人爽打/);
 assert.equal(srv.r.players.size,0)
}
