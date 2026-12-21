import {publicSite} from './site-origin.mjs';
// Exercise only the independent game on a fresh WebView2 profile. Prime
// before the switch, then use the same run ID to verify the incremental path.
// This probe never sends an SMS, authenticates or plays on a real account.
import { spawnSync } from 'node:child_process';
import { strict as assert } from 'node:assert';
import { join } from 'node:path';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
const [mode, id, expected] = process.argv.slice(2);
const root = process.env.CWW_JOB_RUNTIME;
assert(root && /^[a-zA-Z0-9-]+$/.test(id));
assert(['prime','warm','cold'].includes(mode));
const before=mode==='prime', cold=mode==='cold';
const meta = before? {fingerprint:expected} : JSON.parse(readFileSync(expected, 'utf8'));
assert.match(meta.fingerprint,/^[a-f0-9]{16}$/);
const folder=join(root,'public-'+id), profile=join(folder, cold?'new-browser':'returning-browser');
if (before) mkdirSync(folder);
if (cold) mkdirSync(folder,{recursive:true});
const file=name=>join(folder,mode+'-'+name);
const at=q=>'document.querySelector('+JSON.stringify(q)+')';
const click=q=>at(q)+'.click()';
const until=q=>':until '+at(q);
const shot=n=>':grab '+file(n+'.png');
const steps=[
 until('#joinOnline'), ':wait 520',
 '({build:document.querySelector(\'meta[name="park-build"]\').content,assets:performance.getEntriesByType("resource").filter(e=>e.name.includes("/city-")).map(e=>[new URL(e.name).pathname,e.transferSize,e.decodedBodySize])})',
 'document.getElementById("sheet").innerText.slice(0,280)',shot('start')
];
if(before){
 // Since 2.8.0 the menu precedes city setup. Only a completed boot gets a
 // version marker, so stopping at mode selection is a cold-start test.
 steps.push(click('#playNow'),process.env.WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS?.includes('warp')?':wait 14800':':wait 180',':until document.getElementById("splash")?.dataset.stage==="street"',':wait 1200',
   'document.querySelector("#sheet:not([hidden]) [data-go=resume]")?.click()',':wait 350', 'document.querySelector("#sheet:not([hidden]) [data-go=unlocked]")?.click()',':until document.getElementById("sheet").hidden',':wait 260','document.getElementById("sheet").hidden?"entered street":"stuck"',shot('street'))
}else{
 steps.push('document.querySelectorAll("#sheet button").length===5?"clean modes":"unexpected items"',
   click('#sheet [data-language]'),':wait 350','document.getElementById("sheet").innerText.slice(0,280)',shot('english'),
   click('#sheet [data-language]'),':wait 250', click('[data-go="page-settings"]'),until('#ssRange'),
   click('[data-go="page-main"]'),until('#joinArena'));
 for(const mode of ['#joinOnline','#joinArena']){
   steps.push(click(mode),until('#onTel'),':wait 330',
     '(()=>{const t=document.getElementById("onTel");t.focus();t.value="12";t.dispatchEvent(new Event("input",{bubbles:true}));return t.value.length})()',
     click('#onVerify'),':until document.querySelector("#onStatus")?.innerText.includes("11 位手机号")',
     'document.getElementById("onRemember").checked?"remember device":"not remembered"',shot(mode.slice(1)),click('#onBack'),until('#joinOnline'));
 }
 steps.push(click('#playNow'),process.env.WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS?.includes('warp')?':wait 14800':':wait 180',':until document.getElementById("splash")?.dataset.stage==="street"',':wait 1150','document.querySelector("#sheet:not([hidden]) [data-go=resume]")?.click()',':wait 350', 'document.querySelector("#sheet:not([hidden]) [data-go=unlocked]")?.click()',':until document.getElementById("sheet").hidden',':wait 260','document.getElementById("sheet").hidden?"entered street":"stuck"',shot('street'),
   'document.body.dispatchEvent(new KeyboardEvent("keydown",{key:"p",code:"KeyP",bubbles:true,cancelable:true}))',
   until('.ios-home'),':wait 550',shot('apps'),
   '({first:[...document.querySelectorAll(".onApps [data-app]")].slice(0,5).map(x=>x.innerText),dock:[...document.querySelectorAll(".ds-dock [data-app]")].map(x=>x.dataset.app),pages:document.querySelectorAll(".ios-pages i").length,event:!!document.querySelector("#satHud:not([hidden])")})',
   ...cold&&meta.version==='3.4.0'?[
     ':until document.querySelectorAll(".ds-grip>svg").length===2',
     click('.ios-pages button:last-child'),':until document.querySelector(".ios-pages button:last-child").getAttribute("aria-current")==="true"',':wait 500',shot('page-two'),
     click('.ios-pages button:first-child'),':wait 480',click('[data-app=tower]'),until('#skyStack'),':wait 480',shot('tower'),
     click('.ios-homebar'),until('.ios-home'),':wait 540',
     click('[data-app=food]'),until('[data-kind=food][aria-pressed=true]'),':wait 440',shot('food'),
     '({foodRows:document.querySelectorAll(".placeRow:not([hidden])").length})',
     click('#mapKinds [data-kind=gym]'),until('[data-kind=gym][aria-pressed=true]'),':wait 380',shot('gyms'),
     '({gymRows:document.querySelectorAll(".placeRow:not([hidden])").length})',
     click('#mapKinds [data-kind=dance]'),until('[data-kind=dance][aria-pressed=true]'),':wait 380',shot('dance'),
     '({danceRows:[...document.querySelectorAll(".placeRow:not([hidden])")].map(b=>b.dataset.site)})',
     click('#atlasClose'),':wait 460',
     'document.body.dispatchEvent(new KeyboardEvent("keyup",{key:"p",code:"KeyP",bubbles:true,cancelable:true}))',
     'document.body.dispatchEvent(new KeyboardEvent("keydown",{key:"p",code:"KeyP",bubbles:true,cancelable:true}))',
     until('.ios-home'),':wait 510'
   ]:[],
   click('[data-app=work]'),until('#iosDrawer'),':wait 350',shot('work'),'document.getElementById("iosDrawer").innerText',click('.ios-folder-back'),':wait 250',
   click('[data-app=mall]'),until('[data-app=kit]'),':wait 350',shot('mall'),click('[data-app=kit]'),until('[data-field=tab-guns]'),':wait 330',shot('shop'),'document.querySelector("#onContent").innerText.slice(0,65)');
}
writeFileSync(file('steps.txt'),steps.join('\n'), {flag:'wx'});
const host=process.env.SHRJY_QA_HOST||join(root,'host','qaHost.exe');
try {
 const r=spawnSync(host,[publicSite()+'/?qa=1',file('steps.txt'),'1440','810',profile],{encoding:'utf8',windowsHide:true,timeout:165000});
 const log=(r.stdout||'')+(r.stderr||'');
 writeFileSync(file('log.txt'),log);
 assert.equal(r.status,0,r.error?.message||log.slice(-840));
 assert.match(log,/Check \[\[\],\d+\]/);
 assert(!log.includes('ERROR '));
 const info=log.split(/\r?\n/).filter(s=>s.startsWith('{')).map(s=>JSON.parse(s)).find(v=>v.build && Array.isArray(v.assets));
 assert(info,'missing game metadata');
 assert.equal(info.build,meta.fingerprint);
 if(before)assert((log.includes('自由模式')||log.includes('个人探索')||log.includes('单人爽打'))&&log.includes('entered street'));
 else {
   assert(log.includes('tfgta.com'),'missing game address on mode picker');
   assert(log.includes('模式选择\\nOnline\\n联机游玩，一起赛车、对战\\n单人爽打\\n单机游玩，打卡专用，可开作弊，无限弹药，直接解锁巨龙\\n吃鸡战场\\n战场单排（还没打磨）')&&log.includes('Beta\\n游戏设置'));
   assert(log.includes('Choose a mode\\nOnline\\nRace and battle together online\\nSolo Rampage\\nSolo sightseeing · Cheats unlock infinite ammo and a dragon\\nSurvival Match\\nSolo battle (work in progress)')&&log.includes('Beta\\nSettings'));
 }
 console.log(mode,JSON.stringify(info));
 if (!before) {
   const home=log.split(/\r?\n/).filter(s=>s.startsWith('{')).map(s=>JSON.parse(s)).find(v=>v.first);
   if(meta.version==='3.2.1')assert.deepEqual(home.first,['赚钱','购物','去哪玩','我的载具','我的房子']);
   else{
     assert.deepEqual(home,{first:['赚钱','购物','设置','我的载具','我的房产'],dock:['dialer','messages','photos','camera'],pages:2,event:false})
   }
   assert(log.includes('游戏开发')&&log.includes('卖蛋烘糕')&&log.includes('我的装备'));
   if(cold&&meta.version==='3.4.0'){
     const reports=log.split(/\r?\n/).filter(s=>s.startsWith('{')).map(s=>JSON.parse(s));
     const rows=Object.assign({},...reports);
     assert(rows.foodRows>=59,'food pins');
     assert.equal(rows.gymRows,4);assert.deepEqual(rows.danceRows.sort(),['1860']);
     console.log('Phone and map',rows.foodRows,rows.gymRows,rows.danceRows)
   }
   const downloaded=info.assets.filter(a=>a[1]>0&&a[2]>0);
   assert(log.includes('Survival Match')&&log.includes('entered street')&&log.includes('clean modes'));
   assert.equal(log.match(/remember device/g)?.length,2);
   const prior=!cold&&readFileSync(join(folder,'prime-log.txt'),'utf8');
   const want=cold?meta:meta.patchFiles.find(p=>prior.includes('/city-'+p.base+'.js'));
   assert(want,'missing patch for primed browser');
   assert(downloaded.some(([file,,bytes])=>file==='/'+want.file && bytes===want.bytes));
   if(!cold)assert(!downloaded.some(a=>a[0]==='/'+meta.file),'unwanted full transfer');
 }
 console.log('PASS',mode,folder)
} finally {
 if(!before)await rm(profile,{recursive:true,force:true,maxRetries:12,retryDelay:200})
}
