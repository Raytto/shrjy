// Run the actual private inventory / phone handlers without a browser or
// a network. Browser layout is deliberately not part of these unit tests.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const prices=source('ui/item-grade');
const noop=()=>{},money=n=>'¥'+n;
function field(){
 const me={hp:80,cash:18},guard={path:'pulse',gear:{cap:5},slot:0,clip:4,packOrder:0,unlocked:{pulse:1}};
 const received=[],sent=[],focus=[];
 const el={innerHTML:'',scrollTop:0,querySelector(s){
   const m=this.innerHTML.match(/data-field="(home-\d+)"/);
   if(s.includes('home-'))return m?{dataset:{field:m[1]}}:null;
   return {focus(){focus.push(s)}}
 }};
 const Online={me,money,send:m=>{sent.push(m);return true},phone(label,html){
   Online.page=label;el.innerHTML=html;el.scrollTop=0;return el
 }};
 const env={...Object.fromEntries(['abs','round','hypot','min','max'].map(k=>[k,Math[k]])),Online,guard,vehicle:null,
   player:{x:0,z:0},document:{activeElement:null},$:id=>id==='onContent'?el:null,glyph:k=>k,
   districts:[{short:'乐狗'}],createHunt:()=>({setup:noop}),HospitalNet:{set:noop},BossAtlas:{inventory:noop,init:noop},
   arsenal:{pulse:{lo:1,names:['脉冲']},bolt:{lo:1,names:['弩']}},
   Pack:{txt:v=>v,syncKit(g,m){received.push(m)}},AutoEquip:{inventory:noop,confirm:noop,shot:noop},
   syncUI:noop,refill:noop,M:noop};
 const net=runInNewContext(prices+'\n'+source('online/encounters')+'\n;FieldNet',env);
 net.receive({t:'field.init',states:[],bounties:[],routes:[],guns:{pulse:[18,120,10,30,0],bolt:[36,500,20,40,60]},homes:[['锦江小居',0,3,4,28]]});
 const initial={t:'field.bag',order:2,ammo:{pulse:20},ack:0,kit:{wear:{},rev:1},hp:80,armor:0,parcels:5,kills:4,home:null,lastFall:{id:'drop'}};
 net.receive(initial);
 const click=field=>el.onclick({target:{closest:()=>({dataset:{field}})}});
 return {net,me,guard,initial,received,el,click,focus,env,sent}
}
test('inventory patch merges and deletes, ordered combat totals leave pending shots and pickup effects alone',()=>{
 const {net,guard,me,received,initial,sent}=field();
 net.receive({t:'field.bag',patch:1,order:3,removed:['lastFall'],ack:0,ammo:{pulse:14,bolt:8}});
 assert(!net.lastFall);assert.equal(received.at(-1).kit.rev,1);assert.equal(received.at(-1).parcels,5);
 assert.equal(net.ammo('bolt'),8);assert.equal(guard.unlocked.bolt,1);
 net.fire('pulse',{x:1,y:0,z:0});assert.equal(sent.at(-1).seq,1);
 net.receive({t:'field.ammo',k:'pulse',left:13,ack:1});
 net.fire('pulse',{x:1,y:0,z:0});
 net.assetDelta({kills:9,hp:61,armor:12,ammo:{pulse:13,bolt:8},ack:1});
 assert.equal(net.ammo('pulse'),12);
 assert.deepEqual([guard.kills,guard.hp,me.hp,guard.ward],[9,61,61,12]);
 net.assetDelta({ammo:{pulse:14},ack:0});assert.equal(net.ammo('pulse'),12);
 assert.equal(received.length,2);
 net.receive({t:'field.bag',patch:1,order:4,ack:2,ammo:{pulse:12,bolt:8}});
 assert.equal(guard.kills,9);assert.equal(guard.hp,61);assert.equal(me.hp,61);
 net.receive({...initial,kills:10,ack:2});
 assert.equal(net.lastFall.id,'drop');assert.equal(guard.kills,10);assert.equal(net.ammo('bolt'),0)
});
test('open shops and apartment confirmation follow the new wallet without losing focus, scroll or confirmation',()=>{
 const {net,me,el,click,env,focus,sent}=field();
 net.open('kit',false,'guns');el.scrollTop=170;
 assert.match(el.innerHTML,/还差 ¥42/);env.document.activeElement={dataset:{field:'tab-guns'}};
 const previous=el.innerHTML;
 net.assetDelta({kills:5});assert.equal(el.innerHTML,previous);assert.equal(focus.length,0);
 me.cash=60;net.assetDelta(null,true);
 assert.equal(el.scrollTop,170);assert.equal(focus.at(-1),'[data-field="tab-guns"]');
 assert.doesNotMatch(el.innerHTML,/data-field="gun-bolt" disabled/);click('gun-bolt');
 me.cash=55;net.assetDelta(null,true);assert.match(el.innerHTML,/data-field="pay" disabled/);
 me.cash=100;net.assetDelta(null,true);
 assert.match(el.innerHTML,/购买后余额.*¥40/);
 net.open('housing');click('ask-0');
 me.cash=16;net.assetDelta(null,true);assert.match(el.innerHTML,/data-field="home-0" disabled/);
 me.cash=28;net.assetDelta(null,true);assert.match(el.innerHTML,/data-field="home-0">确认付款/);
 assert.equal(sent.length,0)
});
test('commute and home payments reprice in place; no new quotes or pending double purchases',()=>{
 const elements={lifeRide:{},workRide:{dataset:{fee:'18'}},rideHint:{},estatePay:{dataset:{price:'50'}},estateAfter:{},onContent:{}};
 const env={me:{cash:12},title:'游戏开发',gate:'phone',money,abs:Math.abs,UI:{text:x=>x},$:id=>elements[id],
   parkEstate:{officeRoster:()=>({})},send(){assert.fail('wallet refresh issued a network request')}};
 const code=prices+'\n'+source('online/life')+'\n;({commuteQuote,lifeWalletChanged,pending:s=>pendingLife=s})';
 const api=runInNewContext(code,env);
 api.commuteQuote({distance:120,fee:18});
 assert.match(elements.lifeRide.innerHTML,/data-fee="18" disabled/);
 assert.match(elements.lifeRide.innerHTML,/还差 ¥6/);
 const update=n=>{env.me.cash=n;api.lifeWalletChanged()};
 update(18);assert.equal(elements.workRide.disabled,false);
 api.pending('ride');update(38);assert.equal(elements.workRide.disabled,true);
 api.pending(null);update(15);assert.match(elements.rideHint.textContent,/还差 ¥3/);
 env.title='我的房产';update(28);
 assert.equal(elements.estatePay.disabled,true);assert.match(elements.estateAfter.innerHTML,/还差.*¥22/);
 update(55);assert.equal(elements.estatePay.disabled,false);assert.match(elements.estateAfter.innerHTML,/支付后余额.*¥5/);
 api.pending('buy');update(90);assert.equal(elements.estatePay.disabled,true)
});
