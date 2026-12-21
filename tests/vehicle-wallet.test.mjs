// Run the actual phone handlers; the loopback WebView fixture in wallet-live.mjs
// additionally covers the full storefront, activity page and network delivery.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
import {byStyle,taxiKinds,skipFee} from '../hosting/online/motor-market.mjs';
const read=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8');
const costs=read('ui/item-grade.js');
const script=new Script(costs.slice(costs.indexOf('const ItemPrice='))+'\n'+read('online/motor-orb.js')+'\n'+read('online/motor-phone.js'));
function phone(cash){
 const cab={fee:31,for:7,name:'远大 A 馆',tier:0},fleet=new Map([[12,{data:{cab,style:1}}]]);
 const Online={page:'',esc:String,me:{id:7,cash},close(){Online.page=''}};
 let openCount=0,body=null;
 Online.phone=(title,markup)=>{
   Online.page=title;openCount++;
   const buttons=Array.from(markup.matchAll(/<button ([^>]+)>/g),([,s])=>{
     const dataset=Object.fromEntries([...s.matchAll(/data-(\w+)="([^"]*)"/g)].map(([,k,v])=>[k,v]));
     const label={};
     return {dataset,disabled:s.includes(' disabled'),label,querySelector:()=>label}
   });
   const charged=buttons.filter(b=>b.dataset.charge),wallet={},status={},order={};
   const issue={dataset:{},scrollIntoView(){}};
   const prices=Array.from(markup.matchAll(/data-cost="([0-9]+)" data-cost-state="(\w+)"/g),([,cost,costState])=>({dataset:{cost,costState}}));
   body={markup,buttons,charged,prices,issue,order,wallet,status,isConnected:true,
     querySelectorAll:s=>({'[data-cost-state]':prices,'[data-wallet]':[wallet],'button[data-charge]':charged})[s],
     querySelector(s){return ({'.mn-issue':issue,'.mn-issue[data-funds]':issue.dataset.funds==null?null:issue,
       '[data-order-balance]':order,'[data-skip-note]':status,'[data-rates-note]':markup.includes('data-rates-note')?status:null,
       'button[data-charge]:disabled':charged.find(b=>b.disabled)})[s]}
   };
   return {querySelector:s=>s==='.mn-app'?body:null}
 };
 const g={Online,fleet,garage:{},catalog:byStyle,sites:[],carNames:{},taxiKinds,skipFee,
   ItemGrade:{vehicle:()=>1,name:String,hud:String},StreetNav:{metres:String},blocked:()=>false,
   booked:()=>fleet.get(12),self:()=>7,requestedStop:null};
 script.runInNewContext(g);
 return {g,cab,get body(){return body},update(n){
   const prev=openCount;
   Online.me={...Online.me,cash:n};g.walletChanged();
   assert.equal(openCount,prev,'wallet should not launch the phone again');
   for(const {dataset:p} of body.prices)assert.equal(p.costState,n>=+p.cost?'ok':'low');
   return body.charged.map(b=>b.disabled)
 }}
}
test('cab tiers including an exact fare, passenger and paid skip use distinct fees',()=>{
 const f=phone(1);
 f.g.showFares({name:'环球中心',eta:300,fares:[20,31,40]});
 assert.match(f.body.markup,/¥100/);
 assert.equal(f.body.charged.length,3);
 assert.deepEqual(f.update(31),[false,false,true]);
 assert.deepEqual(f.body.charged.map(b=>b.label.textContent),[' · 叫车',' · 叫车',' · 余额不足']);
 assert.deepEqual(f.update(1),[true,true,true]);
 f.g.offerDriver({motorId:12});
 assert.deepEqual(f.update(30),[true]);
 assert.equal(f.body.buttons.find(b=>b.dataset.mn==='take').disabled,false);
 assert.deepEqual(f.update(31),[false]);
 f.cab.paid=true;f.g.confirmSkip();
 assert.equal(f.body.charged[0].dataset.charge,'100');
 assert.deepEqual(f.update(skipFee),[false]);
 assert.match(f.body.status.textContent,/一起到达/);
 assert.deepEqual(f.update(skipFee-1),[true]);
 assert.match(f.body.status.textContent,/余额不足/);
 assert.equal(f.body.buttons.find(b=>b.dataset.mn==='resume').disabled,false);
 f.cab.valet=true;f.g.confirmSkip();
 assert.equal(f.body.charged[0].dataset.charge,'100');
 assert.deepEqual(f.update(99),[true]);assert.match(f.body.status.textContent,/余额不足/);
 assert.deepEqual(f.update(100),[false])
});
test('wallet changes never remove non-money restrictions or other errors',()=>{
 const f=phone(50);
 f.g.inspect(15);f.g.showIssue('余额不足，还差 ¥649');
 assert.deepEqual(f.update(699),[false]);
 assert.equal(f.body.issue.textContent,'');
 assert.match(f.body.order.innerHTML,/¥0/);
 f.g.showIssue('附近没有可停车的位置。');
 assert.deepEqual(f.update(698),[true]);
 assert.match(f.body.order.innerHTML,/还差 ¥1/);
 assert.match(f.body.issue.textContent,/可停车/);
 f.g.blocked=()=>true;assert.deepEqual(f.update(720),[true]);
 f.g.blocked=()=>false;f.g.garage[24]={hp:0,fuel:10};
 f.g.inspect(24);assert.deepEqual(f.update(900),[true]);
 f.g.garage[24].hp=100;
 assert.deepEqual(f.update(byStyle.get(24).delivery),[false])
});
test('changing wallet keeps each service charge independent, wallet-only and free options intact',()=>{
 const f=phone(0);
 f.g.showRates({style:24,hp:60,fuel:30,repair:1300,fill:190,top:100});
 assert.deepEqual(f.update(100),[true,true,false]);
 assert.equal(f.body.status.hidden,false);
 assert.deepEqual(f.update(1300),[false,false,false]);
 assert.equal(f.body.status.hidden,true);
 assert.equal(f.body.wallet.textContent,'¥1,300');
 assert.deepEqual(f.update(190),[true,false,false]);
 assert.equal(f.body.status.hidden,false);
 assert.equal(f.body.buttons.find(b=>b.dataset.mn==='garage').disabled,false)
});
