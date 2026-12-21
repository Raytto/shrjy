import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const src=readFileSync(new URL('../src/ui/item-grade.js',import.meta.url),'utf8');
function harness(){
 const node={classList:{add(){}},querySelector(){return this.span},
  replaceChildren(before,span,after){this.span=span;this.textContent=before+span.textContent+after}};
 const Online={active:true,me:{cash:9}};
 const price=runInNewContext(src+'\nItemPrice',{document:{createElement:()=>({dataset:{}})},$ :()=>node,padActive:false,
   Online,Leisure:{cost:2},Mahjong:{money:g=>g.coins},UI:{text:v=>v,write(el,s){el.textContent=s;el.span=null}}});
 return {price,node,Online}
}
test('cash refresh does not revalue coins or mark free and pending prices',()=>{
 const {price}=harness(),coins={dataset:{cost:2,costFund:'coins',costState:'low'}},cash={dataset:{cost:3}},wallet={};
 const root={querySelectorAll:k=>k==='[data-wallet]'?[wallet]:[coins,cash]};
 price.refresh(root,3,String);assert.equal(wallet.textContent,'3');
 assert.equal(cash.dataset.costState,'ok');assert.equal(coins.dataset.costState,'low');
 price.refresh(root,2,String);assert.equal(cash.dataset.costState,'low');
 assert.equal(price.tag(0,1,String),'0');assert.equal(price.tag(NaN,1,String),'—');
 assert.match(price.tag(2,2,String,'coins'),/data-cost-fund="coins"/)
});
test('food, drinks and race charges select their own wallet and no extra numbers',()=>{
 const {price,node,Online}=harness(),food={kind:'food',price:9},text='甜水面 · ¥9  生命 +9';
 price.stall('streetVerb',text,food,{coins:0});assert.equal(node.span.textContent,'¥9');assert.equal(node.span.dataset.costState,'ok');
 Online.me.cash=8;price.stall('streetVerb',text,food,{coins:999});assert.equal(node.span.dataset.costState,'low');
 price.stall('streetVerb','饮用水 2 金币',{kind:'vending'},{coins:1});assert.equal(node.span.dataset.costState,'low');
 Online.active=false;
 price.stall('promptBar','noodles · 9 coins HP +3',food,{coins:9});assert.equal(node.span.dataset.costState,'ok');
 assert.equal(node.span.textContent,'9');assert.equal(node.span.dataset.costFund,'coins');
 price.line(node,'¥120 差 ¥70',120,50);assert.equal(node.span.textContent,'¥120');assert.equal(node.span.dataset.costState,'low')
});
