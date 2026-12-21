import {strict as assert} from 'node:assert';
import {sourceReader} from '../tools/sources.mjs';
import {runInNewContext} from 'node:vm';

const D=runInNewContext(sourceReader(new URL('../src/',import.meta.url)).read('doudizhu.js')+'\nDouDizhu');
const make=pattern=>{
 const counts={},faces='3456789TJQKA2xy';
 return Array.from(pattern,v=>{
   const r=faces.indexOf(v);assert.ok(r>=0);
   const n=counts[v]||0;counts[v]=n+1;
   assert.ok(n<(r<13?4:1));
   return r>=13?r+39:r*4+n
 })
};
const parse=p=>D.read(make(p));
const positive={
 '3':'单张','x':'单张','33':'对子','222':'三张','TTTT':'炸弹','xy':'王炸',
 '333x':'三带一','22233':'三带一对','34567':'顺子','AKQJT':'顺子','334455':'连对',
 '333444':'飞机','33344457':'飞机带单','3334445577':'飞机带对',
 'AAAKKKQQQ356':'飞机带单','333344':'四带二','333345':'四带二','33334455':'四带两对'
};
for(const [p,name] of Object.entries(positive))assert.equal(parse(p)?.name,name,p);
for(const p of ['','34','3344','3456','34568','JQKA2','23456','KKAA22','AAA222','33344455','33344445','33334444','333444578'])assert.equal(parse(p),null,p);
for(const bad of [[0,0],[-1],[54],[.5]])assert.equal(D.read(bad),null);
for(const [high,low] of [['y','x'],['x','2'],['22','AA'],['3333','222'],['xy','2222'],['44455533AA','3334445566'],['45678','34567'],['44455','33322']]){
 assert.ok(D.beats(parse(high),parse(low)),high);
 assert.ok(!D.beats(parse(low),parse(high)),low)
}
for(const [a,b] of [['44455','3333'],['456789','34567'],['44','3'],['44','44'],['33344456','333444']])assert.ok(!D.beats(parse(a),parse(b)));
let seed=1216;
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const redeal=D.deal(rand);
for(let i=0;i<3;i++)assert.ok(D.call(redeal,0));
assert.equal(redeal.phase,'redeal');assert.ok(!D.call(redeal,3));
const dry=D.deal(rand);
assert.ok(!D.call(dry,-1)&&!D.call(dry,4));
assert.ok(D.call(dry,2));assert.ok(!D.call(dry,2)&&!D.call(dry,1));
assert.ok(D.call(dry,3)&&dry.turn===1&&dry.owner===1);
assert.ok(!D.play(dry,[])&&!D.play(dry,[dry.hands[0][0]]));
const id=dry.hands[1][0];
assert.ok(!D.play(dry,[id,id])&&D.play(dry,[id])&&D.play(dry,[])&&D.play(dry,[]));
assert.ok(!dry.last&&dry.turn===1&&!D.play(dry,[]));
const stats={games:0,turns:0,landlord:0,farmers:0,redeal:0,max:0,tops:[0,0,0]};
while(stats.games<500){
 const s=D.deal(rand,stats.games%3);
 while(s.phase==='bid')assert.ok(D.call(s,D.bidAdvice(s)));
 if(s.phase==='redeal'){assert.ok(++stats.redeal<500);continue}
 stats.tops[s.owner]++;
 assert.equal(s.hands[s.turn].length,20);
 assert.ok(s.kitty.every(id=>s.hands[s.owner].includes(id)));
 let turns=0;
 while(s.phase==='play'){
   const cards=D.hint(s,s.turn!==0);
   assert.ok(cards.length?D.beats(D.read(cards),s.last):s.last);
   assert.ok(D.play(s,cards));assert.ok(++turns<=162);
   const all=s.hands.flat().concat(s.played);
   assert.equal(all.length,54);assert.equal(new Set(all).size,54);
 }
 assert.ok(s.phase==='end'&&!s.hands[s.winner].length&&!D.play(s,[]));
 stats.max=Math.max(stats.max,turns);
 stats.turns+=turns;stats.games++;
 stats[s.winner===s.owner?'landlord':'farmers']++;
}
assert.ok(stats.tops.every(n=>n>0)&&stats.landlord&&stats.farmers);
console.log('PASS Dou Dizhu',JSON.stringify(stats));
