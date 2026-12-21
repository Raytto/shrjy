// Local WebView2, HTTP + WebSocket and an isolated SQLite database. No real SMS.
// SHRJY_FIXTURE=tests/life-online.mjs SHRJY_REAL_WAIT=1 node tests/online-game.mjs custom phone|links|work|homes
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';

export default async function({streetPhone,srv,work,auth,launch,wait,snap,until,at,click,key,sheet,faults,exit}){
 const mode=process.argv[3]||'phone';
 const ic=k=>click('[data-app="'+k+'"]');
 const look=k=>[wait(490),sheet,snap(k),faults];
 const open=[key('P'),until(at('#onContent'))];
 const idle=until('!'+at('#onMobile')+'.hidden');
 const close=[key('P'),wait(550),...exit];
 const again=[click('#joinOnline'),until(at('#onGo')),click('#onGo'),...streetPhone(),idle];
 const home=click('.ios-homebar'),back=click('#onHome');
 const ctx=srv.r.ctx,life=ctx.modules.life,receive=life.handle;
 const events=[];
 life.handle=(p,m)=>{
   const before=p.cash,result=receive(p,m);
   events.push({op:m.t,id:m.id,before,after:p.cash,x:p.x,y:p.y,z:p.z,homes:p.data.life?.homes?.length});
   return result
 };
 if(mode==='phone'){
   const log=await launch('day',[
     ...auth(1),idle,wait(510),snap('idle'),...open,...look('main'),ic('work'),...look('work'),
     ic('sell'),...look('sell'),click('[data-dial="0"]'),until(at('#lifeTalk')),wait(5000),...look('sales'),
     until(at('#lifePaid')),...look('paid'),click('#lifeNext'),until(at('#lifeTalk')),wait(1200),
     click('#lifeHang'),until(at('[data-dial="1"]')),wait(500),sheet,home,ic('mall'),...look('mall'),
     back,ic('homes'),...look('homes'),click('[data-estate="market"]'),...look('market'),
     back,ic('dialer'),...look('arrears'),back,ic('messages'),...look('inbox'),click('.sms-catalog'),
     click('[data-thread="home"]'),...look('thread'),click('#iosLink'),...look('houses'),
     back,ic('camera'),...look('camera'),click('#iosShoot'),wait(820),click('#iosRoll'),
     until(at('[data-photo="0"]')),...look('roll'),click('[data-photo="0"]'),...look('photo'),...close
   ],1460,820);
   assert.match(log,/完成一次骚扰电话\\n\+5 元/);
   assert.match(log,/您已欠费/);
   assert.match(log,/保存到下载目录/);
   assert.deepEqual(events.filter(v=>v.before!==v.after).map(v=>[v.op,v.before,v.after]),[['life.finish',50,55]]);
   assert.ok(events.some(v=>v.op==='life.hang'));
 }else if(mode==='links'){
   const jump=k=>[...open,ic('messages'),click('.sms-catalog'),click('[data-thread="'+k+'"]'),click('#iosLink')];
   const checks=['kart','fish','pool','tea','gp','hunt'].flatMap(k=>[
     ...jump(k),until(at('#atlasCanvas')),wait(340),at('#placeTitle')+'.textContent',snap(k),click('#atlasClose'),idle,wait(240)]);
   const log=await launch('smartphone',[
     ...auth(2),idle,wait(650),snap('corner'),...open,wait(620),snap('desk'),click('#sheet'),idle,
     wait(650),...checks,...jump('hire'),until(at('[data-dial]')),sheet,home,ic('messages'),click('.sms-catalog'),
     click('[data-thread="home"]'),click('#iosLink'),sheet,home,ic('camera'),wait(590),
     click('#iosShoot'),wait(730),click('#iosRoll'),until(at('[data-photo="0"]')),snap('roll'),...close,
     ...again,...open,ic('messages'),sheet,home,ic('photos'),until(at('[data-photo="0"]')),
     sheet,click('[data-photo="0"]'),wait(420),sheet,snap('remembered'),faults,...close
   ],1420,792);
   for(const phrase of ['十陵 · 超音速卡丁车场','推荐钓点','一号台球桌','浣溪茶府','成都天府国际赛道','LV.1','公司专线','我的房子','条未读','本机相册','街景 · '])assert.ok(log.includes(phrase),phrase);
 }else if(mode==='work'){
   const action=(k,i=0)=>'[data-pc="'+k+'"][data-i="'+i+'"]:not(:disabled)';
   const go=(k,i=0)=>[until(at(action(k,i))),click(action(k,i)),wait(440)];
   const log=await launch('commute',[
     ...auth(1),idle,wait(420),...open,ic('work'),ic('dev'),until(at('#workRide')),...look('fare'),
     at('#workRide')+'.textContent',click('#workRide'),until(at('#pcMonitor')),snap('seated'),wait(820),...look('office'),
     ...go('claude'),...look('blocked'),...go('codex'),...go('order',1),wait(1130),...look('output'),
     ...go('inbox'),...go('side',2),...go('agent'),...go('compact'),...look('corner'),key('E'),wait(600),snap('gone'),
     key('E'),until(at('#pcMonitor')),wait(810),...look('resumed'),...go('order'),wait(1650),...look('latest'),
     ...go('inbox'),...go('side',1),...look('reply'),...go('agent'),...go('order',2),wait(2950),...look('fix'),...go('wage'),
     ...look('wage'),key('E'),wait(500),...open,ic('wallet'),...look('income'),...close
   ],1366,768);
   for(const phrase of ['立刻打车上班 · ¥10','你已经被封号了','Codex 正在','18:07','GD · 游戏策划','新需求','18:21','本班结清','¥140'])assert.ok(log.includes(phrase),phrase);
   assert.deepEqual(events.filter(v=>v.before!==v.after).map(v=>v.after-v.before),[-10,100]);
   assert.deepEqual(events.filter(v=>v.op==='life.order').length,3);
   assert.ok(Math.abs(events.find(v=>v.op==='life.ride').y-8.293)<.001);
 }else if(mode==='homes'){
   const onJoin=life.join;
   let seeded=false;
   life.join=p=>{onJoin(p);if(!seeded){ctx.earn(p,35000000,'本机隔离测试金');seeded=true}};
   const wake=[...open,ic('homes')],market=click('[data-estate="market"]');
   const all=['fuqin','xiangnian','yuanda','yintai','luhu','parkc','xidun','royal'],prices=[400000,614304,5841000,10890000,11970000,58800,168000,498000];
   const log=await launch('property',[
     ...auth(2),idle,wait(460),
     ...['yintai','xiangnian'].flatMap(id=>[...wake,market,click('[data-estate="tour"][data-house="'+id+'"]'),
       until(at('#estateGuide')),wait(1110),snap('tour-'+id),faults,click('#estateGuide button'),until('!'+at('#estateGuide')),idle]),
     ...all.flatMap(id=>{
       const mine='[data-estate="home"][data-house="'+id+'"]',view='[data-estate="view"][data-house="'+id+'"]';
       return [...wake,market,until(at(view)),click(view),...look('buy-'+id),click('#estatePay'),
         until(at(mine)),...look('own-'+id),click(mine),wait(1520),faults,snap('home-'+id),idle]
     }),...wake,...look('allhomes'),...close,...again,...wake,...look('allagain'),
     'document.querySelectorAll("[data-estate=home]").length',...close
   ],1500,860);
   const records=events.filter(v=>v.op==='life.buy'||v.op==='life.home');
   const visits=events.filter(v=>v.op==='life.tour');
   assert.equal(visits.length,2);assert(visits.every(v=>v.before===v.after&&v.homes===0));
   assert.equal(records.length,16);
   for(const [i,v] of records.entries()){
     const j=i>>1;assert.equal(v.id,all[j]);assert.equal(v.homes,j+1);
     if(i%2){assert.equal(v.op,'life.home');assert.equal(v.before,v.after);assert.ok(v.y>14)}
     else{assert.equal(v.op,'life.buy');assert.equal(v.before-v.after,prices[j])}
   }
   assert.equal(records.at(-1).after,4559946);
   assert.match(log,/\n8\r?\n/);
 }else throw Error('Expected phone, links, work or homes');
 assert.equal(ctx.players.size,0);
 writeFileSync(join(work,'transactions.json'),JSON.stringify(events,null,2));
}
