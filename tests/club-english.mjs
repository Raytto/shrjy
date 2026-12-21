// Run with SHRJY_FIXTURE=.../tests/club-english.mjs node tests/online-game.mjs club.
// The harness uses the local SMS fixture and a private database.
import assert from 'node:assert/strict';
export default async function club({srv,launch,auth,wait,snap,at,click,until,key,faults,exit}){
 // Local fixture funds one full rental. The production starter wallet stays at ¥50.
 const activityFixture=srv.r.ctx.modules.activity,joinFixture=activityFixture.join;
 activityFixture.join=p=>{srv.r.ctx.earn(p,100,'本地租车测试');joinFixture(p)};

 const hit=s=>[until(at(s)+'&&!'+at(s)+'.disabled'),click(s),wait(220)];
 const action=s=>hit('[data-act="'+s+'"]');
 const lang='#sheet [data-language]',hud=at('#heatCountdown');
 const read=(id,b='#sheet')=>['"audit-'+id+' "+'+at(b)+'.innerText',snap('en-'+id)];
 const press=k=>[key(k),wait(90),key(k).replace('keydown','keyup'),wait(200)];
 const login=auth(1).map(step=>step.replace('已发送','Code sent').replace('街坊1','游戏设置'));
 const flow=[until(at('#joinOnline')),...hit(lang),...read('menu'),...hit(lang),...read('cn'),...hit(lang),
    ...login,...press('P'),...read('phone'),...hit('[data-app="race"]'),...read('modes'),...action('team'),...read('tracks'),...action('trackkart'),
    ...action('lap1'),...read('quick'),...action('all'),...read('public'),...action('pals'),...read('friends'),...action('quick'),...action('scheduled'),
    until(hud+'&&!'+hud+'.hidden'),wait(750),...read('count','#heatCountdown'),...press('P'),...hit('[data-club-open]'),...read('lobby'),
    ...action('leave'),wait(500),click('#onHang'),wait(550),faults,...exit,
    '(()=>{const n=document.createElement("div");n.hidden=true;n.id="qaTransport";for(const t of ["K · 跳过行驶过程 +¥100","确认跳过","继续乘车","西侧车库","南楼车库","驾驶　锦江共享单车"]){const p=document.createElement("span");p.textContent=t;n.append(p)}document.body.append(n)})()',
    wait(150),'document.getElementById("qaTransport").textContent'];
 const logs=await launch('club-en',flow,1190,750);
 for(const s of ['Deliveries from ¥180','Beasts defeated 0 · Deliveries 0','Skip ride +¥100','Confirm skip','Keep riding','West garage','South garage','Ride Jinjiang bike'])assert.ok(logs.includes(s),'Missing '+s);
 for(const s of ['Welcome, 游戏设置','Location auto-saved','PvP is on','Balance ¥150','Save and leave Online','Sign out','Chengdu map','Server','1 online','Grid 1 · P to view entry','Wait for friends (+60s)','Grid forms 10s'])assert.ok(logs.includes(s),'Missing '+s)
 assert.ok(!/Welcome, Settings|Ready ¥|People at线|City仍|Exit账号|并Exit/.test(logs),'Untranslated UI or player name changed');
 for(const s of ['Solo Rampage','Online','Survival Match','Settings','单人爽打','Solo race','Multiplayer race','Choose a track','Quick match','Chengdu Racing Club','1 lap','1st','2nd','3rd','Public lobby','Invite friends','Grid 1','Leave match','游戏设置'])assert.ok(logs.includes(s),'Missing '+s)
}
