// SHRJY_FIXTURE=tests/solo-entry.mjs node tests/online-game.mjs custom
// Local hosted build only. Use the visible inventory and settings controls.
import assert from 'node:assert/strict';

export default async function({origin,launch,at,click,until,wait,sheet,snap,key,auth,exit,sms,srv}){
 assert.match(origin,/^http:\/\/127\.0\.0\.1:\d+$/);
 const has=s=>until(at(s)),idle=until(at('#sheet')+'.hidden');
 const checks=[];
 const check=(e,k)=>{checks.push(k);return '('+e+'?"PASS-'+k+'":"FAIL-'+k+'")'};
 const label=at('#modeButton')+'.textContent',boost=at('[data-go="solo-boost"]');
 const settings=[key('H'),has('[data-go="page-settings"]'),click('[data-go="page-settings"]'),has('#ssRange')];
 const back=[key('H'),has('[data-go="mode-pick"]'),click('[data-go="mode-pick"]'),click('[data-go="mode-confirm"]'),has('#joinOnline')];
 const enter=[click('#playNow'),...[82,93,96,100].map(n=>until('Number('+at('#loadTrack')+'.getAttribute("aria-valuenow"))>='+n)),
   until(at('#splash')+'.dataset.stage==="street"'),wait(360),
   // The QA host cannot grant lock from a scripted click. Choose the
   // normal fallback on entry only, never after an in-game command.
   at('.quickCursor [data-go="resume"]')+'?.click()||true',wait(300),
   at('.quickCursor [data-go="unlocked"]')+'?.click()||true',idle,wait(420)];
 const f2='document.body.dispatchEvent(new KeyboardEvent("keydown",{key:"F2",code:"F2",bubbles:true,cancelable:true}))';
 const log=await launch('solo',[
   has('#joinOnline'),wait(200),check('document.activeElement==='+at('#joinOnline'),'focus'),
   sheet,snap('solo-picker'),...enter,check(label+'==="火力全开"','default'),check(at('#nextWave')+'.textContent.includes("漫游")&&!'+at('#onContent')+'&&'+at('#onWalletHud')+'.hidden','tour'),snap('solo-street'),
   key('I'),has('#packClose'),wait(380),sheet,snap('solo-bag'),check(at('[data-go="boost"]')+'.innerText.includes("常规进度")&&'+at('#sheet')+'.innerText.includes("∞")','inventory'),
   click('[data-go="boost"]'),idle,wait(360),check(label+'==="街区"','restore'),
   ...back,...enter,check(label+'==="街区"','rememberOff'),
   ...settings,check(boost+'.getAttribute("aria-pressed")==="false"','toggleOff'),snap('solo-settings'),
   click('[data-go="solo-boost"]'),idle,check(label+'==="火力全开"','settingsOn'),...back,
   ...auth(1),check(label+'!=="火力全开"','online'),...settings,check('!'+boost,'noOnlineSetting'),key('H'),wait(320),key('H'),idle,
   key('I'),has('#packClose'),wait(240),check('!'+at('[data-go="boost"]')+'&&!!'+at('#packMoney'),'onlineBag'),snap('online-bag'),
   key('I'),idle,...exit,...enter,check(label+'==="火力全开"','soloAgain'),key('J'),wait(240),check(at('#roundName')+'.textContent.includes("危机")','manualJ'),snap('solo-challenge'),f2,idle,wait(170),
   check(label+'==="街区"&&window.parkOnline.soloBoost()===false','keyOff'),...back,...enter,check(label+'==="街区"','keyRemembered')
 ],844,390);
 assert.doesNotMatch(log,/FAIL-/);
 for(const k of checks)assert.ok(log.includes('"PASS-'+k+'"'),k);
 assert.equal(sms.sent,1);assert.equal(srv.r.players.size,0);
 console.log('SOLO OK')
}
