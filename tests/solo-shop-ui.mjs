// SHRJY_FIXTURE=tests/solo-shop-ui.mjs node tests/online-game.mjs custom [boost]
// Hosted UI, local character. Never create a room player or authenticate.
import {strict as assert} from 'node:assert';
export default async function shop({srv,sms,launch,wait,snap,until,at,click,key,sheet,faults}){
 const boost=process.argv[3]==='boost';
 const hit=s=>[until(at(s)+ '&&!'+at(s)+'.disabled'),click(s)];
 const field=k=>'[data-field="'+k+'"]',press=k=>hit(field(k));
 const left=n=>until('window.readCash()===window.startCash-'+n);
 const pay=(sku,n)=>[...press(sku),...press('pay'),left(n)];
 const captured=`(()=>{window.readCash=()=>Number(document.querySelector('#onWallet,#packMoney')?.textContent.replace(/[^0-9]/g,''));window.startCash=readCash();window.shopTraffic=[];for(const [o,k] of [[window,'fetch'],[window,'WebSocket'],[XMLHttpRequest.prototype,'open']])o[k]=new Proxy(o[k],{apply(t,x,a){shopTraffic.push(k);return Reflect.apply(t,x,a)},construct(t,a){shopTraffic.push(k);return Reflect.construct(t,a)}});return startCash})()`;
 const use=boost?[
   until(at(field('select-rapid'))),until('!'+at(field('gun-rapid'))),snap('boost-guns'),
   ...press('tab-armor'),until('!'+at(field('vest-2'))),...press('tab-wear'),
   ...pay('gear-canvas',40),...pay('gear-leaf',68),snap('boost-shop')
 ]:[
   until(at(field('gun-rapid'))),snap('guns'),...press('gun-rapid'),snap('confirm'),
   ...press('tab-guns'),left(0),...pay('gun-rapid',680),until(at(field('select-rapid'))),snap('purchased'),
   ...press('tab-armor'),...pay('vest-2',1000),until('!'+at(field('vest-2'))),snap('armor'),
   ...press('tab-wear'),...pay('gear-canvas',1040),...pay('gear-med',1058),snap('wear')
 ];
 const releaseCursor=[wait(360),at('.quickCursor [data-go="resume"]')+'?.click()||true',wait(260),at('.quickCursor [data-go="unlocked"]')+'?.click()||true',wait(160)];
 const expect=boost?68:1058,focus='wear-'+(boost?'leaf':'med');
 const flow=[until(at('#playNow')),'window.parkOnline.soloBoost('+boost+')||true',click('#playNow'),until(at('#splash')+'.dataset.stage==="street"'),wait(770),sheet,
   key('P'),...hit('[data-app="mall"]'),...hit('[data-app="kit"]'),until(at(field('tab-guns'))),wait(420),sheet,captured,
   ...press('tab-guns'),...use,...hit('#onHome'),...hit('#onQuickCash'),left(expect),sheet,snap('wallet'),
   ...hit('#onHang'),...releaseCursor,until(at('#belt .active[data-item="'+focus+'"]')),snap('held'),...hit('#wearOpen'),
   until(at('[data-wear="bag"].filled')),until(at('[data-go="bag-path-rapid"]')),until(at('[data-go="bag-'+focus+'"]')),left(expect),sheet,snap('inventory'),
   ...hit('#wearShop'),until(at(field('gear-med'))),left(expect),...press('tab-guns'),...press('select-rapid'),...releaseCursor,sheet,snap('switched'),
   until(at('#belt .active[data-item="path-rapid"]')),snap('rapid'),faults,'shopTraffic.length?shopTraffic:"SOLO_SHOP_OFFLINE"'];
 const log=await launch('solo-shop',flow,...(boost?[740,360]:[1180,700]));
 assert.ok(log.includes('SOLO_SHOP_OFFLINE'));
 assert.equal(srv.r.players.size,0);assert.equal(sms.sent,0);
 console.log('PASS solo shop',boost?'boost':'standard')
}
