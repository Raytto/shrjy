// Run against the actual hosted game and a disposable street server.
// SHRJY_FIXTURE=<absolute file> node tests/online-game.mjs custom
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {writeFileSync} from 'node:fs';
import {revealPhoneApp} from './phone-page.mjs';
export default async function run({srv,work,auth,launch,wait,snap,until,at,click,key,sheet,exit,faults}){
 console.log('PLAYLIST',work);
 const has=s=>until(at(s)),gone=s=>until('!'+at(s)),idle=until(at('#sheet')+'.hidden');
 const hit=s=>[has(s),at(s)+'.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"})',wait(100),until('(()=>{const b='+at(s)+';if(!b||b.disabled)return false;const r=b.getBoundingClientRect();return !!r.width&&!!r.height&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()'),click(s),wait(210)];
 const phone=[key('P'),has('#onContent'),wait(430)],end=[...hit('#onHang'),idle,wait(400)];
 const show=folder=>[...hit('.onApps [data-app="'+folder+'"]'),has('#iosDrawer'),wait(240)];
 const inFolder=id=>hit('#iosDrawer [data-app="'+id+'"]');
 const open=id=>{const button='.onApps [data-app="'+id+'"]';return [has(button),revealPhoneApp(id),wait(300),...hit(button)]};
 const check=(name)=>[wait(200),sheet,'(()=>{const q=s=>document.querySelector(s),a=s=>Array.from(document.querySelectorAll(s));const bad=a(q("#iosDrawer")?"#iosDrawer [data-app]":".onApps .ds-grid:not([inert]) [data-app]").filter(b=>{const {x,y,width:w,height:h}=b.getBoundingClientRect();const t=b.querySelector(".ds-appname").getBoundingClientRect();return x<0||x+w>innerWidth||y<0||y+h>innerHeight||t.width>w+1||!b.contains(document.elementFromPoint(x+w/2,t.bottom-2))||!b.contains(document.elementFromPoint(x+w/2,y+h/2))}).map(b=>b.dataset.app);return {activity:'+JSON.stringify(name)+',bad,shown:a(".onApps .ds-grid:not([inert]) button").map(b=>b.dataset.app),icons:a("#iosDrawer [data-app]").map(b=>b.dataset.app),names:a("#iosDrawer .ds-appname").map(b=>b.innerText),count:a("#iosDrawer [data-app]").length,folder:q("#iosDrawer h3")?.textContent||"",sites:a("[data-venue]").length,cropped:a("[data-venue] strong").filter(s=>s.getBoundingClientRect().right>q("#onContent").getBoundingClientRect().right-2||s.parentElement.scrollWidth>s.parentElement.clientWidth+1).length,footer:q("#sheet footer")?.textContent||"",hasCount:!!q("#onCount"),text:q("#sheet").innerText.slice(0,260),w:innerWidth,h:innerHeight,err:window.faults}})()',snap('play-'+name)];
 const venue=name=>[...phone,...open(name),...check(name),...hit('[data-venue]'),has('#atlasCanvas'),wait(440),snap('pin-'+name),...hit('#atlasClose'),gone('#atlasCanvas'),idle,wait(230)];
 const firstVisit=[...phone,...check('home'),...hit('.ios-pages button:last-child'),...check('second'),':viewport 568 320',...check('tiny'),'window.parkLanguage.set(true)',wait(400),...check('tiny-en'),...hit('.ios-pages button:first-child'),...check('tiny-en-first'),'window.parkLanguage.set(false)',wait(340),...hit('.ios-pages button:last-child'),':viewport 844 390',...check('short')];
 const apps=['parkRides','rowing','pool','basket','ping','playFish','beach','tennis'],side=['playRace','mahjong','weekend','campusCS'];
 const steps=[...auth(3),...firstVisit,
  ...side.flatMap(id=>[...open(id),...check(id),...hit('#onHome'),has('.onApps')]),
  ...open('cards'),...check('cards'),...hit('[data-quick-cards]'),has('#ddRoom'),wait(650),...check('deal'),...hit('[data-dd="exit"]'),...hit('[data-dd="leave"]'),idle,
  ...apps.flatMap(venue),':viewport 568 320',wait(350),
  ...phone,...show('work'),...check('work-short'),':viewport 1280 720',wait(350),...check('work'),
  ...inFolder('boss'),has('#atlasCanvas'),wait(430),snap('work-boss'),...hit('#atlasClose'),gone('#atlasCanvas'),idle,wait(260),
  ...phone,...show('work'),...inFolder('sell'),...check('sell'),...end,
  ...phone,...show('mall'),...check('mall'),...hit('.ios-folder-back'),...hit('.onApps [data-app=homes]'),...check('homes'),...end,
  ...phone,...show('mall'),...inFolder('shop'),has('[data-mn="inspect"]'),...check('buy'),...end,
  ...phone,...hit('[data-app="garage"]'),...check('garage'),...end,
  ...phone,...hit('[data-app="wallet"]'),...check('wallet'),...end,...exit,wait(360),faults];
 const log=await launch('phone',steps);
 const rows=log.split(/\r?\n/).filter(x=>x.startsWith('{')).map(x=>JSON.parse(x)).filter(x=>x.activity);
 const r=Object.fromEntries(rows.map(x=>[x.activity,x]));
 writeFileSync(join(work,'apps.json'),JSON.stringify(rows,null,2));
 for(const id of ['tiny-en','tiny-en-first'])assert.deepEqual(r[id].bad,[],id);
 for(const id of ['second','tiny','short']){
   assert.equal(r[id].folder,'');assert.equal(r[id].shown.length,{second:11,tiny:12,short:3}[id]);assert.deepEqual(r[id].bad,[],id)
 }
 assert.equal(new Set([...r.home.shown,...r.second.shown]).size,27);
 assert.equal(new Set([...r['tiny-en-first'].shown,...r.tiny.shown,...r.short.shown]).size,27);
 for(const id of ['work','work-short']){
   assert.equal(r[id].folder,'赚钱');assert.deepEqual(r[id].bad,[],id);
   assert.deepEqual(r[id].icons,['sell','dev','cake','driver','takeout','jobs','boss']);
   assert.deepEqual(r[id].names,['电话销售','游戏开发','卖蛋烘糕','跑网约车','送外卖','蓉城跑腿','世界 Boss'])
 }
 assert.ok(r.sell.text.includes('电话销售')&&r.sell.text.includes('公司专线'));
 for(const id of side)assert.ok(r[id].text.length>5&&!r[id].folder,id);
 for(const id of apps){assert.ok(r[id].sites>0,id);assert.equal(r[id].cropped,0,id)}
 assert.ok(r.mall.text.includes('买房')&&r.mall.text.includes('买车')&&r.home.text.includes('我的钱包')&&r.homes.text.includes('我的房子')&&r.homes.text.includes('可购买')&&!r.home.text.includes('跑腿送件'));
 assert.ok(r.deal.text.includes('斗地主')&&r.deal.text.includes('手机练习'));
 assert.ok(!/游戏余额|我的余额/.test(r.wallet.text+r.home.text+r.homes.text));
 assert.match(r.homes.footer,/成都.*ms/);
 for(const row of rows)assert.ok(!row.hasCount&&!/人在线|online/i.test(row.footer),row.activity+' '+row.footer);
 assert.equal(srv.r.players.size,0);
 console.log('PLAYLIST PASS',Object.fromEntries(apps.map(id=>[id,r[id].sites])),rows.length)
}
