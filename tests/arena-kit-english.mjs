// Local WebView2 check. Click the actual language, sign-in, lobby, history,
// jump and inventory controls in an in-memory build. Never contact a service.
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {build,pack,unpack} from '../build.mjs';
import {gearCatalog,createKit,makeItem,addItem} from '../hosting/online/arena-kit.mjs';
import {makeFlight,overPark} from '../hosting/online/arena-flight.mjs';
import {shirts,hats,starters,tiers,publicRating,dress,rank} from '../hosting/online/arena-rating.mjs';

function probe(data){
 capturing=true;soundOn=false;
 const traffic=[],problems=[],checks=[],playerName='游戏设置';
 const check=(ok,label)=>{if(!ok)problems.push(label);checks.push(label)};
 const q=selector=>document.querySelector(selector);
 const shown=n=>n&&n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden';
 const han=t=>/[\u3400-\u9fff]/.test(t||'');
 const audit=(root,layout=true)=>{
   const node=q(root);
   check(shown(node),'visible '+root);
   if(!node)return;
   const rows=[node,...node.querySelectorAll('*')];
   for(const el of rows){
     if(!shown(el)||el.closest('[data-language],[translate=no],.loadCredit'))continue;
     for(const part of el.childNodes){
       if(part.nodeType!==3||!han(part.data))continue;
       if(part.data===playerName&&el.matches('.arHero>b,.arPilot>b,.pauseTop>span'))continue;
       if(el.matches('.pauseTop span')&&part.data.includes('天府软件园'))continue;
       if(part.data.includes('designed by PP'))continue;
       problems.push(root+' · '+part.data)
     }
     for(const field of ['placeholder','aria-label','title']){
       const v=el.getAttribute(field);
       if(han(v))problems.push(root+' '+field+' · '+v)
     }
     if(layout&&el.matches('button,[role=button],.arGroup,.arCopy,.arPanel,.pfBar,#akWindow,#akDetail,.akHeader,.akFooter,.onAuth')&&el.clientWidth&&el.scrollWidth>el.clientWidth+2){
       problems.push('overflow '+(el.id||el.className)+' '+el.innerText+' '+el.scrollWidth+'/'+el.clientWidth)
     }
   }
 };
 const separate=(selector,other)=>{
   const first=q(selector),second=q(other);
   if(!shown(first)||!shown(second))return;
   const a=first.getBoundingClientRect(),b=second.getBoundingClientRect();
   check(a.right<=b.left||a.left>=b.right||a.top>=b.bottom||a.bottom<=b.top,selector+' overlaps '+other)
 };
 const click=selector=>{
   const el=q(selector);
   check(!!el,'found '+selector);
   if(el)el.click()
 };
 const sent=t=>traffic.some(m=>m.t===t);
 const socket={readyState:1,send(body){traffic.push(JSON.parse(body))},close(){this.readyState=3}};
 const recv=m=>socket.onmessage({data:JSON.stringify(m)});
 const stage=(name,fn)=>()=>{
   try{fn()}catch(e){problems.push(name+' '+e.stack)}
   return {name,checks:checks.length,errors:window.faults,issues:problems.splice(0)}
 };
 const entry=()=>{
   beginGame(false,0,true);closeSheet(true);leaveLook(false);
   touchUI=innerWidth<900;mouseMode=!touchUI;
   guard.awaitStart=true;openMenu();
   check(!window.parkLanguage.en&&$('joinArena').textContent.includes('吃鸡战场'),'Chinese entry');
   const button=$('joinArena');
   click('#sheet [data-language]');
   check(button.textContent.includes('Survival Match')&&window.parkLanguage.en,'English entry');
   click('#sheet [data-language]');
   check(button.textContent.includes('吃鸡战场')&&!window.parkLanguage.en,'switch back');
   click('#sheet [data-language]');
   check(button===$('joinArena'),'entry kept');
   for(const raw of ['成绩正在保存，稍后可在个人战绩查看','正在恢复存档连接，请稍候','存档正在恢复，请稍后再试','网络延迟，等待同步…',
     '网络不稳，本次操作未发送','网络波动，正在恢复连接…','无法建立连接，请检查网络或换个浏览器重试','第 10 圈 · 缩小中','全域侵蚀 · 每秒 −2% 生命',
     '适用 激光枪、电弧枪、黑洞枪　每格最多 80','抄起 跑步机','附近 3 件　选择拾取','收线！ 1.0s','缺少能量电池，拾取后再换弹',
     '装备后增加 20 格收纳空间','使用可恢复 18 点生命　剩余 6','耐久 10 / 32　减免 46% 头部伤害','X　跳机 · 14s','B 换弹']){
     check(!han(UI.text(raw)),'unfinished '+raw)
   }
   Object.assign(window.parkOnline,{
     socket(arena){check(arena===true,'Survival Match queue requested');return socket},
     async request(action,params){
       check(['recall','send','verify','register'].includes(action),'local transport only');
       if(action==='recall')return {};
       if(action==='send')return {valid:300,cooldown:60};
       if(action==='verify')return {proof:'local'};
       check(params.name===playerName,'name is unchanged');
       return {ticket:'local'}
     }
   })
 };
 const queue=()=>{
   audit('#sheet');
   check($('joinArena').innerText.includes('Survival Match'),'English retained');
   click('#joinArena');
   socket.onopen();check(sent('queue'),'queue sent');
   recv({t:'queue',key:'local',ready:false,cap:30,ahead:2})
 };
 const sign=()=>{
   audit('.onAuth');check($('onQueueAhead').textContent==='2','queue position');
   recv({t:'queue',key:'local',ready:true,cap:30,players:25})
 };
 const verify=()=>{
   audit('.onAuth');check($('onTitle').textContent==='Sign in by phone','phone title');
   $('onTel').value='13100000000';click('#onSend')
 };
 const register=()=>{
   audit('.onAuth');check($('onSend').disabled,'SMS cooldown');
   $('onCode').value='000000';click('#onVerify')
 };
 const select=()=>{
   audit('.onAuth');click('[data-avatar="2"]');
   $('onNick').value=playerName;click('#onCreate')
 };
 const locker=()=>{
   check(sent('join'),'joined virtual transport');
   document.body.classList.add('padMode');
   Arena.profile({history:data.history,name:playerName,avatar:2},
     m=>traffic.push(m),()=>{},()=>{});
   click('[data-look="laptop"]')
 };
 const history=()=>{
   audit('#arLocker');check(q('#arLocker h2').textContent==='Survival Match','locker title');
   check(q('.arHero>b').textContent===playerName,'locker keeps Chinese name');
   check(!han(getComputedStyle(q('#arLocker footer'),'::before').content),'pad shortcuts');
   const b=$('arStart').getBoundingClientRect();
   if(innerHeight>=500||innerWidth>=700)check(b.bottom<=innerHeight+1&&b.left>=0,'match button visible');
   click('#arRecord')
 };
 const match=()=>{
   audit('#arHistory');
   check($('arHistory').innerText.includes('Players 1 · AI 2'),'KO split');
   check($('arHistory').innerText.includes('Ranger'),'ranks');
   click('#arBack');click('#arStart');
   check(traffic.at(-1)?.outfit?.weapon==='laptop','chosen weapon sent')
 };
 const roof=()=>{
   audit('#arLocker');
   guard.awaitStart=false;closeSheet(true);leaveLook(false);
   document.body.classList.remove('padMode');hudPause=false;syncUI();
   Online.testArena({id:1,slot:0,name:playerName,avatar:2,hp:100});
   document.body.classList.add('onStreet');
   Online.send=m=>{traffic.push(m);return true};
   Object.assign(guard,{touring:true,firstAid:0,trial:0,nextIn:null});
   Arena.join();Arena.tick(.01);display(.016);
 };
 const pause=()=>{
   audit('#arRoof');check(q('.arPilot>b').textContent===playerName,'rooftop keeps name');
   check($('arRoof').innerText.includes('Waiting'),'wait hint');
   separate('#arRoof','#camToggle');separate('#arRoof','#waveBadge');
   openMenu();Arena.tick(.01);check(!shown($('arRoof')),'rooftop hidden behind pause')
 };
 const controls=()=>{audit('#sheet');click('[data-go="page-controls"]')};
 const air=()=>{
   audit('#sheet');closeSheet(true);leaveLook(false);hudPause=false;syncUI();
   Arena.receive({t:'arena.state',phase:'playing',air:true,alive:30,total:30,startedAt:Date.now()});
   Arena.receive({t:'arena.flight.sync',route:data.route,zone:data.zone,crew:[{slot:0,jump:null,open:0}],self:null});
   Arena.tick(.01);display(.016)
 };
 const map=()=>{
   audit('#parkFlight');check($('pfJump').innerText.includes('Jump'),'jump');
   separate('.pfBar','#pfChart');separate('#pfChart','#pfBoard');
   click('#pfMap')
 };
 const jump=()=>{
   audit('#pfChart');check(ArenaFlight.choosing,'expanded tactical map');
   const b=$('pfChart').getBoundingClientRect();
   check(b.top>=0&&b.bottom<=innerHeight+1&&b.width>=Math.min(innerWidth*.7,innerHeight*.4),'expanded map fits screen');click('#pfClose');
   click('#pfJump');check(traffic.at(-1)?.op==='jump','jump sent');
   Arena.receive({t:'arena.flight.jump',slot:0,jump:Online.serverNow,open:Online.serverNow+4000,...data.launch});
   Arena.tick(.01)
 };
 const glide=()=>{
   audit('#parkFlight');check($('pfJump').textContent.includes('Open chute'),'chute hint');
   Arena.receive({t:'arena.flight.open',slot:0,open:Online.serverNow-1});
   Arena.tick(.01)
 };
 const danger=()=>{
   audit('#parkFlight');check($('pfPlace').textContent==='Gliding','glide hint');
   Arena.receive({t:'arena.flight.land',slot:0});
   Object.assign(player,{x:1000,z:500,y:0,fly:false,swim:false,ground:true});
   Arena.receive({t:'arena.state',phase:'playing',air:false,alive:30,total:30,startedAt:Date.now()});
   Arena.receive({t:'arena.kit',kit:data.bag,catalog:data.catalog,hp:100});
   Arena.tick(.01);display(.016)
 };
 const bag=()=>{
   audit('#parkFlight');audit('#akBelt');audit('#akAmmo');
   check($('pfWarning').innerText.includes('−2% HP/s'),'outside damage');
   separate('.pfBar','#camToggle');separate('.pfBar','#helpGuard');
   check(!han(getComputedStyle($('mobTalk'),'::after').content),'touch interact');
   check(!han(getComputedStyle($('mobBoard'),'::after').content),'touch lift');
   click('#akBagKey')
 };
 const ammo=()=>{
   audit('#akWindow');check(q('#akDetail').innerText.includes('7.62 mm'),'reserve shown');
   check(!$('akWindow').textContent.includes('吃鸡'),'gear text');
   click('#akWindow [data-ak-slot="2"]')
 };
 const offline=()=>{
   audit('#akWindow');
   Online.testLink(false);ArenaKit.tick(.016)
 };
 const score=()=>{
   audit('#akWindow');check($('akState').innerText==='Reconnecting','backpack link status');
   Online.testLink(true);ArenaKit.tick(.016);
   click('#akClose');
   Arena.receive({t:'arena.result',row:data.history.rows[0],history:data.history});Arena.tick(.01)
 };
 const finish=()=>{
   audit('#arScores');check($('arScores').innerText.includes('Victory'),'winner');
   check($('arScores').innerText.includes('Players 1 · AI 2'),'score split');
   window.parkLanguage.set(false);
   check($('arScores').innerText.includes('成功吃鸡'),'score switches back');
   Arena.reset()
 };
 window.langCheck={};
 for(const [name,fn] of Object.entries({entry,queue,sign,verify,register,select,locker,history,match,roof,pause,controls,air,map,jump,glide,danger,bag,ammo,offline,score,finish}))window.langCheck[name]=stage(name,fn)
}
const bag=createKit();
for(const [id,tier] of [['rapid'],['heavy'],['med'],['bag',4],['helmet',3],['vest',2],['cell'],['fish']])assert.ok(addItem(bag,makeItem(id,tier)));
bag.selected=1;bag.slots[1].loaded=7;
const {route,zones}=makeFlight('match-en',Date.now());
const history=publicRating({score:985,...rank(985),tiers,shirts,hats,starters,outfit:dress(),wins:8,played:23,total:23,page:0,shield:1,
 rows:Array.from({length:10},(_,i)=>({at:Date.now()-i*1800000,place:i+1,total:30,points:i?68:98,seconds:634,kills:3,humanKills:1,monsters:4,reason:i?'前 15 名':'最后生还',cause:['最后生还','圈外','被击倒','异兽'][i%4]}))});
const data={route,launch:overPark(route,route.start+3400),zone:zones[0],catalog:gearCatalog,bag,history};
const page=unpack(build()),tail='\n})();</script>';
const hook='return {init,tick,draw,hosted,send,';
assert.ok(page.includes(hook)&&page.includes(tail));
// The initial mode picker can read the profile before the entry probe
// installs its full mock. Only allow a signed-out, read-only lookup here.
function beforeEntry(action,args){
 if(action!=='recall'||args?.profile!=='read')throw Error('Unexpected early request');
 return Promise.resolve({})
}
const html=page.replace('const Online=(()=>{',()=> 'window.parkOnline={request:'+beforeEntry.toString()+'};const Online=(()=>{')
 .replace(hook,'return {testLink(v){connected=v},testArena(user){socket=null;locker=false;inArena=connected=true;me=user;offset=Date.now()-performance.now();lostAt=retryAt=Date.now()+300000},init,tick,draw,hosted,send,')
 .replace(tail,()=>'\n('+probe.toString()+')('+JSON.stringify(data)+');'+tail);
const dir=mkdtempSync(join(tmpdir(),'match-en-'));console.log(dir);
const stages=['entry','queue','sign','verify','register','select','locker','history','match','roof','pause','controls','air','map','jump','glide','danger','bag','ammo','offline','score','finish'];
const screenshots=['entry','sign','register','locker','history','roof','controls','air','map','danger','bag','score'];
writeFileSync(join(dir,'test.html'),pack(html));
writeFileSync(join(dir,'cases.txt'),stages.flatMap(stage=>['langCheck.'+stage+'()',...(screenshots.includes(stage)?[':grab '+stage+'.png']:[])]).join('\n')+'\n');
const host=spawnSync(resolve(process.argv[2]),['test.html','cases.txt',process.argv[3]||'1152',process.argv[4]||'648','profile'],{cwd:dir,encoding:'utf8',timeout:135000,windowsHide:true});
writeFileSync(join(dir,'output.log'),(host.stdout||'')+'\n'+(host.stderr||''));
assert.equal(host.status,0,host.error?.message||host.stderr);
const lines=host.stdout.trim().split(/\r?\n/);
console.log(lines.slice(1).filter(s=>!s.includes('"issues":[]')).map(s=>s.slice(0,300)).join('\n'));
assert.equal(lines.pop(),'Check [[],0]');
assert.equal(lines.length,stages.length+1);
for(const [i,s] of lines.slice(1).entries()){
 const r=JSON.parse(s);
 assert.ok(r?.checks>0,stages[i]);assert.deepEqual(r.errors,[]);assert.deepEqual(r.issues,[],stages[i]);
 if(i===stages.length-1)console.log('PASS Survival Match English · '+r.checks+' checks')
}
await rm(join(dir,'profile'),{recursive:true,force:true,maxRetries:3});
