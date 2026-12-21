import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import tracks from '../hosting/online/race-tracks.mjs';
import {parkSites} from '../hosting/online/spawns.mjs';
import {regattaRules} from '../hosting/online/regatta-rules.mjs';

const src=name=>readFileSync(new URL('../src/online/'+name+'.js',import.meta.url),'utf8');
function setup(){
 let now=0,mounted,toned=[],jump,checks=0;
 const account={key:'street',read:0};
 const box={},timer={},open={},close={};
 const mobile={hidden:false,getBoundingClientRect:()=>({left:500,width:220,top:700})};
 const ui={onLayer:{append:el=>{mounted=el}},onMobile:mobile,onContent:{}};
 const document={hidden:false,createElement:()=>({
  querySelector:s=>s==='.sms-close'?close:s==='.sms-read'?timer:open,
  remove(){mounted=null},style:{setProperty(){}},setAttribute(){},offsetWidth:300
 })};
 const all=[],point=(id,kind,a,b,live=true)=>all.push({d:{id,a,b},kind,live});
 const ctx={window:{parkLanguage:{en:false}},touchUI:false,padActive:false,life:account,me:{},connected:true,soloUser:()=>account,player:{x:0,z:0},vehicle:null,
   Circuits:{kart:{pin:20},gp:{pin:21},legou:{pin:22}},RouteCup:{courses:[{pin:47,id:'park'}]},
   AtlasPlaces:{all,sync(){checks++},live:p=>p.live,get:id=>all.find(p=>p.d.id===id)},
   CDPlaces:{homes:{config:[]}},document,performance:{now:()=>now},gate:'',inArena:false,
   clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),innerWidth:1440,innerHeight:810,
   apps:new Proxy({},{get:(_,id)=>[id]}),hypot:Math.hypot,inGameTime:()=>24.66,$:id=>ui[id],
   esc:s=>s,send:()=>true,tone:(...args)=>toned.push(args),updateLip(){},title:'',
   openMarkedSite:p=>jump=p.d.id
 };
 ctx.parkLanguage=ctx.window.parkLanguage;
 const c=runInNewContext(src('inbox')+'\n'+src('mail-preview')+'\n'+src('mail-schedule')+'\n;({mail:cityMail,letters,mailPreview})',ctx);
 c.mail.tick();
 return {ctx,...c,point,box,ui,account,mobile,timer,toned,close,tick(dt){now+=dt;c.mail.tick()},get checks(){return checks},get mounted(){return mounted},get jump(){return jump}}
}
test('message time wraps after midnight without rounding up the preceding minute',()=>{
 for(const [h,m] of [[23+59/60,1439],[24-1e-7,1439],[24,0],[24+1/60,1],[48+39/60,39],[25+1/60,61],[14-1e-7,839]]){
   const a=setup();a.ctx.inGameTime=()=>h;
   a.point(47,'race',110,75);a.tick(10000);
   assert.equal(a.account.post.length,1);assert.equal(a.account.post[0].minute,m,'hour '+h)
 }
});

test('new street and local inboxes start empty, wait 10 s then 60 s with no catch-up bursts',()=>{
 for(const mode of ['street','solo']){
   const a=setup(),{account,mail,point,tick}=a;
   if(mode==='solo')a.ctx.me=null;
   assert.equal(a.letters.length,39);assert.equal(new Set(a.letters.map(m=>m.id)).size,39);
   assert.equal(mail.count(),0);
   point(47,'race',110,75);point(1654,'metro',8,10);point(1111,'ping',120,130);
   tick(9999);assert.equal(a.checks,0);assert(!a.mounted);
   tick(1);assert.equal(mail.count(),1);assert.equal(account.post[0].pin,47);assert.equal(account.post[0].minute,39);
   assert.equal(a.toned.length,4);assert.equal(a.toned[2][5],.155);
   assert.match(a.mounted.innerHTML,/您有新短信/);
   assert.ok(a.mounted.innerHTML.includes("sms-read")&&a.mounted.innerHTML.includes("sms-close"));
   const shown=a.mounted;tick(1000);tick(8999);tick(1);assert.equal(a.mounted,shown);
   tick(49999);assert.equal(mail.count(),1);assert.equal(a.mounted,shown);tick(1);assert.equal(account.post[1].pin,1654);
   assert.equal(a.mounted,shown);a.close.onclick({stopPropagation(){}});tick(0);assert.ok(a.mounted&&a.mounted!==shown);
   a.close.onclick({stopPropagation(){}});assert(!a.mounted);assert.equal(mail.count(),2);
   account.read=1<<8;assert.equal(mail.count(),1);
   tick(7200000);assert.equal(account.post.length,3);
   tick(3600000);assert.equal(account.post.length,4);assert.equal(a.letters[account.post[3].i].id,'sat');
   tick(3600000);assert.equal(account.post.length,4)
 }
});
test('nearest live site wins after travel, pinned location survives a second move and blocked locations do not match',()=>{
 const a=setup(),{ctx,point,tick,account}=a;
 ctx.player.x=9800;point(1670,'landmark',9805,6,false);
 point(1671,'landmark',9811,12);ctx.AtlasPlaces.all.at(-1).d.blocked=true;
 point(47,'race',-1900,-10);point(1684,'landmark',4204,229);point(1685,'landmark',4311,207);
 point(1730,'landmark',4187,163);point(1731,'landmark',4122,144);
 tick(10000);assert(!a.mounted);assert(!account.post);
 ctx.vehicle={x:4119,z:139};tick(4499);assert(!account.post);tick(1);
 const first=account.post[0];assert.equal(first.pin,1731);
 ctx.vehicle={x:4300,z:200};tick(3600000);assert.equal(account.post[1].pin,1685);
 a.mail.map(a.letters[first.i],first);assert.equal(a.jump,1731);
 ctx.vehicle={x:25000,z:11111};tick(3600000);assert.equal(account.post.length,2)
});
test('message time stops when hidden or offline and no overlay covers an open phone',()=>{
 const a=setup(),{ctx,tick,account,mail}=a;
 a.point(1672,'landmark',7,0);a.point(1673,'landmark',10,20);
 ctx.document.hidden=true;mail.pause();tick(90000);ctx.document.hidden=false;mail.pause();
 ctx.connected=false;tick(300000);ctx.connected=true;
 ctx.gate='phone';a.mobile.hidden=true;tick(9999);assert.equal(mail.count(),0);
 tick(1);assert.equal(mail.count(),1);assert(!a.mounted);assert.equal(a.toned.length,4);
 ctx.gate='';a.mobile.hidden=false;tick(3600000);assert(a.mounted);
 mail.pause();assert(!a.mounted);
 mail.reset();tick(300000);assert.equal(account.post.length,2)
});

test('a street invitation clears the belt, aim and fire on short screens',()=>{
 for(const [w,h,phone,boxes] of [
   [700,375,[542,337,146],{belt:[126,268,574,320],equipment:[575,199,688,250]}],
   [1024,768,[735,730,152],{belt:[252,689,751,747],fireTouch:[925,607,1003,685],leap:[954,698,1003,747],equipment:[881,511,1003,565]}]
 ]){
   const a=setup();a.ctx.innerWidth=w;a.ctx.innerHeight=h;
   a.mobile.getBoundingClientRect=()=>({left:phone[0],top:phone[1],width:phone[2]});
   for(const [id,[left,top,right,bottom]] of Object.entries(boxes))a.ui[id]={getBoundingClientRect:()=>({left,top,right,bottom,width:right-left,height:bottom-top})};
   a.point(1900,'hotpot',10,2);a.tick(10000);
   const x=parseFloat(a.mounted.style.left),y=h-parseFloat(a.mounted.style.bottom);
   assert.ok(y>=76&&y<h&&x>=0&&x+300<=w);
   for(const [l,t,r,b] of Object.values(boxes))assert.ok(x+300<=l||x>=r||y<=t||y-76>=b)
 }
});
test('hotpot pins the nearest open table, jobs link all seven apps, new reads are isolated',()=>{
 const a=setup(),{account,mail,point,tick}=a;
 point(1901,'hotpot',400,50);point(1902,'hotpot',41,0,false);point(1900,'hotpot',60,0);
 tick(10000);
 const d=account.post[0];
 assert.equal(a.letters[d.i].id,'hotpot');assert.equal(d.pin,1900);
 mail.mark(d.i);assert.equal(account.read,0);assert.equal(mail.count(),0);
 mail.map(a.letters[d.i],d);assert.equal(a.jump,1900);
 const jobs=a.letters.map(m=>m.job||({hunt:'boss',hire:'sell'})[m.id]).filter(Boolean);
 assert.deepEqual([...jobs].sort(),['boss','cake','dev','driver','jobs','sell','takeout']);
 point(0,'other',20,0);point(1070,'parking',55,0);point(1719,'dealer',58,0);
 account.read=31;
 for(let i=0;i<7;i++)tick(3600000);
 const fresh=account.post.filter(d=>d.i>31);
 assert.equal(fresh.length,5);
 for(const d of fresh){assert.equal(mail.seen(d.i),false);mail.mark(d.i);assert.equal(mail.seen(d.i),true)}
 assert.equal(account.read,31);assert.ok(mail.seen(0))
});

test('race, speedboat, hotpot then local activities at 10s, 60s, 60s, 180s and 300s intervals',()=>{
 for(const mode of ['street','solo']){
   const a=setup(),{account,ctx,point,tick,letters,mail}=a;
   if(mode==='solo')ctx.me=null;
   ctx.Regatta={courses:[{pin:2042}]};
   point(47,'race',120,3);point(21,'race',50,3);point(20,'race',61,0);point(613,'race',82,1);
   point(2042,'race',-1300,-8200);ctx.AtlasPlaces.all.at(-1).d.regatta=true;
   point(1903,'hotpot',500,1);point(1904,'hotpot',17,0);point(1701,'metro',1,3);
   point(1680,'landmark',8,14);point(1675,'landmark',11,17);
   const ids=()=>account.post?.map(d=>letters[d.i].id).join(',')||'';
   const due=(ms,id)=>{
     const prev=ids();tick(ms-1);assert.equal(ids(),prev);tick(1);
     assert.equal(ids(),[prev,id].filter(Boolean).join(','))
   };
   due(10000,'gp');due(60000,'regatta');
   const water=account.post.at(-1);assert.equal(water.i,37);mail.map(letters[water.i],water);
   assert.equal(a.jump,2042);
   due(60000,'hotpot');assert.equal(account.post.at(-1).pin,1904);
   due(180000,'subway');due(300000,'screen');due(300000,'sat');
   const done=ids();tick(600000);assert.equal(ids(),done);
   mail.reset();tick(0);tick(10000);assert.equal(ids(),done)
 }
});
test('old race reads suppress all race reminders, absent or blocked piers do not consume the boat invitation',()=>{
 const a=setup(),{account,ctx,point,tick,letters}=a;
 account.read=1;ctx.Regatta={courses:[{pin:2030}]};
 point(22,'race',0,0);point(47,'race',55,1);point(2030,'race',2,1);
 const pier=ctx.AtlasPlaces.all.at(-1);pier.d.regatta=true;pier.d.blocked=true;
 point(1900,'hotpot',2,1);tick(10000);
 assert.equal(letters[account.post[0].i].id,'hotpot');
 pier.d.blocked=false;tick(60000);
 assert.equal(letters[account.post[1].i].id,'regatta');
 tick(60000);assert.ok(account.post.every(d=>d.pin!==47&&d.pin!==22))
});
test('the speedboat invitation finds the nearest open leg and keeps its pin on return',()=>{
 for(const solo of [true,false]){
   const a=setup(),{account,ctx,point,tick,letters,mail}=a;
   if(solo)ctx.me=null;
   account.read=1;
   ctx.Regatta={courses:[{pin:2030},{pin:2031},{pin:2032}]};
   for(const [i,x] of [1200,72,9].entries()){
     point(2030+i,'race',x,0);
     ctx.AtlasPlaces.all.at(-1).d.regatta='river'+(i+1)
   }
   const [first,second,third]=ctx.AtlasPlaces.all;
   third.d.blocked=true;
   tick(10000);
   const d=account.post[0],m=letters[d.i];
   assert.equal(d.i,37);assert.equal(d.pin,2031);
   assert.match(m.body,/地图/);assert.doesNotMatch(m.body+a.mounted.innerHTML,/热狗摊/);
   ctx.player.x=1200;
   mail.map(m,d);assert.equal(a.jump,2031);
   mail.map(m,{i:37,pin:2030});assert.equal(a.jump,2030);
   second.live=false;third.d.blocked=false;
   mail.map(m,d);assert.equal(a.jump,first.d.id);
   ctx.player.x=0;mail.map(m,d);assert.equal(a.jump,third.d.id);
   tick(60000);assert.equal(account.post.filter(p=>p.i===37).length,1)
 }
});
test('a road race map link cannot land at a boat desk when a former pin has moved',()=>{
 const a=setup(),{ctx,point,letters,mail}=a;
 ctx.Regatta={courses:[{pin:2030}]};
 point(2030,'race',1,0);ctx.AtlasPlaces.all.at(-1).d.regatta='river1';
 point(2040,'race',50,0);
 mail.map(letters.find(m=>m.id==='trip'),{pin:2030});assert.equal(a.jump,2040)
});
test('the bilingual speedboat invitation quotes the same two charges as the race desk',()=>{
 const {letters}=setup(),{entry,rental}=regattaRules();
 const {body}=letters.find(m=>m.id==='regatta');
 const text=readFileSync(new URL('../src/ui/language/life.js',import.meta.url),'utf8');
 const english=text.split(/\r?\n/).find(row=>row.startsWith(body+'|'))?.split('|')[1];
 assert.ok(body.includes('报名费 '+entry+' 元')&&body.includes('租艇费 '+rental+' 元'));
 assert.ok(english?.includes('¥'+entry+' to enter')&&english.includes('¥'+rental+' to rent'))
});

function raceSites(a){
 for(const [id,pin] of [['park',47],['legou',22],['kart',20],['gp',21],['twins',613]]){
   const [x,,z]=tracks[id].zones[id==='legou'||id==='kart'||id==='gp'?1:0];
   a.point(pin,'race',x,z)
 }
 a.ctx.Regatta={courses:[{pin:2042}]};
 a.point(2042,'race',-1300,-8200);a.ctx.AtlasPlaces.all.at(-1).d.regatta='river1'
}
test('the appended Legou invitation preserves every old index and fits both SMS previews',()=>{
 const {ctx,letters,mailPreview}=setup();
 assert.equal(letters.map(m=>m.id).join(' '),
   'kart fish hunt home pool tea hire gp rush court spin hoop sand dragon bumper boat garden cheer gym screen sphere panda uestc scu sat shift subway service trip wash shore hotpot deskJob cakeJob rideJob mealJob parcelJob regatta legou');
 const m=letters[38];
 assert.equal(m.sender,'乐狗卡丁车场');assert.match(m.body,/D4.*坡道.*三圈/);
 for(const v of letters)assert.doesNotMatch(v.sender+v.body,/乐斗卡丁车|按 E/);
 for(const en of [false,true]){
   ctx.parkLanguage.en=en;
   const copy=mailPreview(m);
   assert.match(copy,en?/Legou Karts.*D4.*three laps/:/乐狗卡丁车场.*D4.*三圈/);
   assert.ok(Array.from(copy).length<=(en?58:26))
 }
});
test('park road, river ramp and kart circuits select the nearest race once, then boats separately',()=>{
 const atZone=(id,n=0)=>{const [x,y,z]=tracks[id].zones[n];return {x,y,z}};
 for(const [id,pin,pos] of [
   ['rush',47,parkSites[0]],['rush',47,parkSites[1]],['rush',47,atZone('park')],
   ['legou',22,{x:-204,z:270}],['legou',22,{x:-204,z:305}],
   ['legou',22,atZone('legou')],['legou',22,atZone('legou',1)],
   ['kart',20,atZone('kart')],['gp',21,atZone('gp')],['trip',613,atZone('twins')]
 ])for(const solo of [false,true]){
   const a=setup(),{ctx,account,mail,letters,tick}=a;
   if(solo)ctx.me=null;
   raceSites(a);
   if(solo)ctx.player={...pos};else ctx.vehicle={...pos};
   tick(9999);assert(!account.post);tick(1);
   const d=account.post[0],m=letters[d.i];
   assert.equal(m.id,id);assert.equal(d.pin,pin);assert.equal(mail.count(),1);
   if(id==='legou')assert.match(a.mounted.innerHTML,/乐狗卡丁车场/);
   ctx.vehicle=null;ctx.player=atZone(id==='legou'?'kart':'legou');
   // A remote invitation needs at least one live local activity after arrival.
   a.point(1701,'metro',ctx.player.x,ctx.player.z);
   mail.map(m,d);assert.equal(a.jump,pin);
   mail.map(m,{pin:2042});assert.equal(a.jump,pin);
   tick(59999);assert.equal(account.post.length,1);tick(1);
   assert.equal(account.post[1].i,37);assert.equal(account.post[1].pin,2042);
   tick(60000);
   assert.equal(account.post.filter(p=>['rush','kart','legou','trip','gp'].includes(letters[p.i].id)).length,1)
 }
});
test('Legou is never a generic race fallback, a hidden kart ramp is skipped and a new read cannot alias the old mask',()=>{
 const a=setup(),{ctx,account,letters,tick,mail}=a;
 raceSites(a);ctx.player={x:-204,z:278};
 const venue=ctx.AtlasPlaces.get(22);
 venue.d.blocked=true;tick(10000);assert.equal(account.post[0].i,8);
 venue.d.blocked=false;
 mail.map(letters.find(m=>m.id==='trip'),{pin:22});assert.equal(a.jump,613);
 const previous=1<<6;
 account.read=previous;account.post=[{i:37,opened:true,pin:2042},{i:38,pin:22}];
 assert.equal(mail.count(),1);assert.equal(mail.seen(38),false);
 mail.mark(38);assert.equal(mail.count(),0);assert.ok(mail.seen(38));
 assert.ok(mail.seen(37));assert.equal(account.read,previous);
 mail.reset();tick(0);assert.ok(mail.seen(38));tick(10000);
 assert.equal(account.post.filter(p=>p.i===38).length,1)
});

test('catalogue visits do not forge an inbox read and the Legou thread opens its own race marker',()=>{
 for(const solo of [true,false]){
   const a=setup(),{ctx,mail,account,tick,ui}=a;
   raceSites(a);ctx.player={x:-204,z:302};
   if(solo)ctx.me=null;
   const sent=[],page={};
   ctx.send=m=>{sent.push([m.t,m.i]);return true};
   ctx.face=()=>'';ui.iosLink={};
   ctx.phone=(title,html)=>Object.assign(page,{title,html});
   const enter=()=>{
     page.onclick({target:{closest:s=>s==='[data-thread]'?{dataset:{thread:'legou'}}:null}});
     assert.equal(page.title,'乐狗卡丁车场');assert.match(page.html,/data-link="legou"/);
     ui.iosLink.onclick();assert.equal(a.jump,22)
   };
   ctx.messages(true);
   const names=[...page.html.matchAll(/data-thread="([\w]+)"/g)].map(m=>m[1]);
   assert.equal(names.length,39);assert.equal(names.at(-1),'legou');
   enter();assert.equal(account.post,undefined);assert.equal(mail.count(),0);assert.deepEqual(sent,[]);
   tick(10000);assert.equal(account.post[0].i,38);assert.equal(mail.count(),1);
   ctx.messages();enter();assert.equal(mail.count(),0);assert.equal(account.read,0);
   assert.ok(mail.seen(38));assert.ok(!mail.seen(6));
   ctx.messages();enter();
   assert.deepEqual(sent,solo?[]:[['life.inbox',38],['life.read',38]])
 }
});
