// node --test tests/company-calls.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {companyCalls,callState} from '../hosting/online/company-calls.mjs';

const read=file=>readFileSync(new URL('../src/'+file,import.meta.url),'utf8');
const source=read('online/company-calls.js');
const calls=Function(source+'\nreturn companyCalls;')();

test('100 fictional four-turn calls, the original eight unchanged, original caller comes back',()=>{
 const original=[["何师傅","二环高架","师傅，耽搁十秒。您开车堵不堵嘛？","不堵。我停到起的。","那需要个车位不？","我在二环高架上停到起的。"],["张嬢嬢","抚琴","嬢嬢，新房带超大阳台，正对一线江景。","能晒腊肉不？","我们卖的是景观。","我问的也是景观。"],["林老师","天府三街","老师，想了解一下给 AI 开会的工具吗？","它自己不能开？","能。需要人点一下同意。","明白了，卖的是我的工作。"],["罗先生","金融城","老师，这边有套离公司步行三分钟的房子。","有离公司三小时的吗？","有。位置在同一个小区。","哦，周五晚高峰嘛。"],["李女士","锦江边","姐，听说您最近在看江景房？","我在看江对面那栋。","喜欢那边的采光？","我看我们公司灯熄了没。"],["陈师傅","麓湖","有个临湖的项目，推窗就是水。","我已经住在水上了。","您住哪个组团？","我开的游船。"],["周同学","软件园","同学，您需要一键下班服务吗？","真的只点一次？","对。确认一下就开通。","这不是第二次了嘛。"],["杜经理","高新区","老板，想不想用 AI 替您打销售电话？","你现在是人还是 AI？","我负责在 AI 说完以后点下一通。","那我们同行。"]];
 assert.deepEqual(calls.slice(0,8),original);assert.equal(calls.length,100);
 const lines=new Set();
 for(const row of calls){
   assert.equal(row.length,6);
   for(const text of row){
     assert.ok(text.trim()===text&&text.length>0&&text.length<=30,text);
     assert.doesNotMatch(text,/[<>&]|tel:|https?:|\d{7}|公安|政府|法院|消防|警察|检察|武警|军队|机关|市政|党政/)
   }
   for(const line of row.slice(2)){
     assert.ok(!lines.has(line),line);lines.add(line)
   }
 }
 assert.equal(lines.size,400);assert.deepEqual(calls[99].slice(0,2),calls[0].slice(0,2));
 assert.match(calls[99][5],/一百通/);
 assert.doesNotMatch(source,/\btel:|fetch\(|XMLHttpRequest|window\.open|location\.href/);
 const online=read('online.js');
 assert.ok(online.includes('@include online/company-calls.js'));
 assert.ok(online.indexOf('online/company-calls.js')<online.indexOf('online/life.js'))
});

test('actual English lookup covers every name, 400 turns, progress and resume controls',()=>{
 // Skip DOM mutation hooks; leave the game’s entire lookup and templates intact.
 const js=read('uiLanguage.js').replace(/\/\* @include (ui\/language\/[\w-]+\.js) \*\//g,(_,file)=>
   file.endsWith('/display.js')?'const canvas=0,write=0,refresh=0,original=0;':read(file));
 const settings={parkLanguage:{en:true}};
 const ui=Function('window',js+'\nreturn UI;')(settings);
 const turns=[];
 for(const [name,,...lines] of calls){
   for(const line of [name,...lines]){
     const en=ui.text(line);
     assert.match(en,/[a-z]/i,line);assert.notEqual(en,line);
     if(name!==line)turns.push(en)
   }
 }
 assert.equal(turns.length,400);
 for(const label of ['电话销售','公司专线','继续通话','拨打','✓ 已完成','下一通','下一批','重新结算','请选择本批未完成的联系人',
   '请先完成本批通话','已完成 0 / 10','已完成 6 / 10','已完成 10 / 10']){
   assert.doesNotMatch(ui.text(label),/[\u3400-\u9fff]/,label)
 }
 settings.parkLanguage.en=false;
 for(const row of calls)for(const line of row)assert.equal(ui.text(line),line)
});

test('all legacy bit masks migrate once; held calls checkpoint on dialogue boundaries only',()=>{
 let now=0,saves=0;
 const engine=companyCalls({clock:()=>now,save:()=>saves++,earn:()=>true});
 for(let round=0;round<=2;round++)for(let called=0;called<256;called++){
   const life={round,called},p={data:{life}},s={call:null};
   engine.join(p,s,life);
   const q=callState(life);
   assert.equal(q.called,round?255:called);
   assert.equal(q.callCount,round*8+called.toString(2).replaceAll('0','').length);
   engine.join(p,s,life);assert.deepEqual(callState(life),q);
   assert.equal(life.called,called);assert.equal(life.round,round)
 }
 const life={round:0,called:0},p={data:{life}},s={call:null};
 engine.join(p,s,life);const baseline=saves;
 engine.handle(p,s,{t:'life.call',i:0},now,()=>{});
 const moments=[];
 for(now=0;now<=11900;now++){
   const old=saves;engine.tick(0,now);
   if(saves!==old)moments.push(life.company.held.ms)
 }
 assert.deepEqual(moments,[2100,4450,6800,9150,11900]);
 assert.equal(saves-baseline,6);
 engine.pause(p,s);assert.equal(s.call,null);
 const after=saves;
 engine.tick(0,now+720000);assert.equal(saves,after);
 assert.deepEqual(life.company.held,{i:0,ms:11900})
});

// Use the actual phone callbacks for every case, with a tiny UI surface
// and deterministic time. Real layout, reconnect timing and scrolling are
// covered separately by company-calls-online.mjs in the shipping build.
function phoneFixture(){
 return Function('companyCalls',`
   let connected=true,gate='phone',title='电话销售',me={},time=10000;
   const max=Math.max,min=Math.min,floor=Math.floor,netNow=()=>time;
   const send=m=>{out.push(m);return true},out=[],notice=()=>{},sfx=notice,tone=notice,updateLip=notice,bootSound=notice;
   const setTimeout=notice,clearTimeout=notice,phoneToast=notice,change=(e,v)=>e.textContent=v;
   const el=()=>({innerHTML:'',textContent:'',setAttribute(){},insertAdjacentHTML(_,s){this.innerHTML+=s},before(){}});
   let nodes={},list;
   const document={hidden:false,createElement:el},$=id=>nodes[id]??=el();
   function phone(page,body){
     leaveSales();title=page;nodes={};list={body};return list
   }
   ${read('online/life.js')}
   return {
     get body(){return list.body},get bubbles(){return $('lifeTalk').innerHTML},
     get page(){return title},out,receive:lifeMessage,
     click(id){$(id).onclick()},
     dial(i,disabled=false){list.onclick({target:{closest:()=>({disabled,dataset:i===undefined?{}:{dial:String(i)}})}})},
     advance(ms){time+=ms;updateCall()},
     clock:()=>time
   }`)(calls);
}
test('all ten-bit masks · every unpaid contact is callable in original order, paid contacts move last',()=>{
 const order=[86,0,61,2,91,71,88,5,41,31],ui=phoneFixture();
 for(let called=0;called<=1023;called++){
   const done=s=>!!(called&(1<<s)),free=order.filter((_,s)=>!done(s)),paid=order.filter((_,s)=>done(s));
   ui.receive({action:'init',key:'fixture',callList:order,called,round:12,callCount:120+paid.length});
   assert.doesNotMatch(ui.body,/首轮进度|第\s*\d+\s*批|累计完成|虚构名单|自动对白|中途挂断|待拨|lifeFirstPass/);
   assert.ok(ui.body.includes('蓉城营销 · 公司专线')&&ui.body.includes('¥5 / 通'));
   assert.ok(ui.body.includes('已完成 '+paid.length+' / 10'));
   const rows=[...ui.body.matchAll(/data-dial="(\d+)" data-slot="(\d+)"( disabled)?>(.*?)<\/button>/g)];
   assert.deepEqual(rows.map(m=>+m[1]),[...free,...paid]);
   for(const [,i,slot,disabled,body] of rows){
     const s=order.indexOf(+i);assert.equal(+slot,s+1);
     assert.equal(!!disabled,done(s));assert.ok(body.includes(done(s)?'✓ 已完成':'拨打'))
   }
   const ticks=[...ui.body.matchAll(/<i(?: class="(done|next)")?>(\d+|✓)<\/i>/g)];
   assert.deepEqual(ticks.map(m=>m[2]),order.map((_,s)=>done(s)?'✓':String(s+1)));
   if(free.length){
     assert.equal(ticks.findIndex(m=>m[1]==='next'),order.indexOf(free[0]));
     assert.ok(ui.body.includes('下一通 · <span>'+calls[free[0]][0]+'</span>'));
     ui.dial();assert.equal(ui.out.shift().i,free[0]);ui.receive({action:'init',key:'fixture'})
   }else assert.ok(ui.body.includes('id="lifeBatch"')&&!ui.body.includes('lifeDialNext'));
   if(paid.length){ui.dial(paid[0],true);assert.equal(ui.out.length,0)}
 }
});
test('phone callbacks · jump to 9, return to list, then 2 and next skip paid slots',()=>{
 const ui=phoneFixture(),order=Array.from({length:10},(_,s)=>s),held={i:8,ms:4450};
 let called=0;
 const notify=(action,call=null,extra={})=>ui.receive({action,key:'fixture',callList:order,called,held,call,...extra});
 function pay(i,expected){
   assert.equal(ui.out.length,1);assert.equal(ui.out.shift().i,i);
   notify('calling',{i,at:ui.clock(),until:ui.clock()+11900});
   assert.ok(ui.body.includes('>'+expected+' / 10<'));
   ui.advance(11990);assert.equal(ui.out.length,1);assert.equal(ui.out.shift().i,i);
   called|=1<<i;notify('paid',null,{i})
 }
 notify('init');assert.ok(ui.body.includes('继续通话'));
 ui.dial(8);ui.dial(6);pay(8,9);ui.click('lifeHang');
 ui.dial(8);assert.equal(ui.out.length,0);
 ui.dial(1);pay(1,2);ui.click('lifeNext');pay(0,1);ui.click('lifeNext');
 assert.equal(ui.out.shift().i,2)
});
test('full client/server progression · 100 sequential and 20 shuffled, extra taps and hang race',()=>{
 const ui=phoneFixture();
 const life={round:0,called:0},p={data:{life}},s={call:null};let cash=0;
 const svc=companyCalls({clock:ui.clock,earn:(_,n)=>{cash+=n;return true},save(){}});
 function answer(_,action,text,extra){
   ui.receive(structuredClone({...callState(life),action,text,key:'fixture',call:s.call,...extra}))
 }
 function flush(expected){
   assert.equal(ui.out.length,1);
   const m=ui.out.shift();assert.equal(m.t,'life.'+expected);
   svc.handle(p,s,m,ui.clock(),answer)
 }
 svc.join(p,s,life);answer(p,'init');
 assert.equal((ui.body.match(/data-dial=/g)||[]).length,10);
 ui.dial();ui.dial();flush('call');ui.advance(2130);ui.click('lifeHang');
 ui.dial();assert.equal(ui.page,'电话销售');flush('hang');
 assert.equal(cash,0);assert.equal(life.company.held,null);
 for(let round=0;round<12;round++){
   const order=life.company.order.slice();
   assert.ok(ui.body.includes('已完成 0 / 10'));
   assert.doesNotMatch(ui.body,/首轮进度|累计完成|第\s*\d+\s*批/);
   assert.equal((ui.body.match(/data-dial=/g)||[]).length,10);ui.dial();
   for(const [slot,i] of order.entries()){
     assert.equal(ui.out[0].i,i);
     flush('call');assert.equal(ui.page,'公司专线');
     assert.ok(ui.body.includes('>'+ (slot+1)+' / 10<'));
     ui.advance(2099);assert.equal(ui.bubbles,'');
     ui.advance(1);assert.ok(ui.bubbles.includes(calls[i][2]));
     for(let j=1;j<=3;j++){
       assert.ok(!ui.bubbles.includes('>'+calls[i][2+j]+'</p>'));
       ui.advance(2350);assert.ok(ui.bubbles.includes('>'+calls[i][2+j]+'</p>'))
     }
     ui.advance(2839);assert.equal(ui.out.length,0);
     ui.advance(1);ui.advance(150);flush('finish');
     assert.equal(cash,(round*10+slot+1)*5);
     ui.click('lifeNext')
   }
   assert.ok(ui.body.includes('已完成 10 / 10'));
   assert.equal((ui.body.match(/<i class="done">/g)||[]).length,10);
   flush('batch')
 }
 assert.equal(cash,600);assert.equal(callState(life).callCount,120)
});

test('suspending at ring, any dialogue boundary or expiry cannot shorten or replay a call',()=>{
 for(const elapsed of [0,1,2099,2100,2101,4449,4450,6799,6800,9149,9150,11899,11900,11901,71900,71901]){
   let now=100000,cash=0,answer;
   const svc=companyCalls({clock:()=>now,save(){},earn(_,n){cash+=n;return true}});
   const p={data:{life:{called:0,round:0}}},s={call:null};
   const request=(op,i=0)=>svc.handle(p,s,{t:'life.'+op,i},now,(_,action)=>{answer=action});
   svc.join(p,s,p.data.life);request('call');
   now+=elapsed;svc.tick(0,now);svc.pause(p,s);
   assert.equal(cash,0);assert.equal(s.call,null);
   const active=elapsed<=71900,ms=active?Math.min(11900,elapsed):0;
   assert.deepEqual(p.data.life.company.held,active?{i:0,ms}:null);
   p.data=JSON.parse(JSON.stringify(p.data));now+=86400000;
   svc.join(p,s,p.data.life);request('finish');assert.equal(answer,'error');
   request('call');assert.equal(answer,'calling');
   assert.equal(s.call.until-now,11900-ms);
   if(ms<11900){now=s.call.until-1;request('finish');assert.equal(answer,'error')}
   now=s.call.until;request('finish',1);assert.equal(answer,'error');
   request('finish');assert.equal(answer,'paid');assert.equal(cash,5);
   svc.pause(p,s);svc.join(p,s,p.data.life);
   request('finish');assert.equal(answer,'error');
   assert.equal(cash,5);assert.equal(callState(p.data.life).callCount,1)
 }
});
