// Run with node tests/mahjong-rules.mjs. No DOM or game-specific globals.
import {sourceReader} from '../tools/sources.mjs';
import assert from 'node:assert/strict';
const B=Function(sourceReader(new URL('../src/',import.meta.url)).read('bloodbattle.js')+';return BloodBattle')();
let seed=518935;
const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const player=(ranks,missing=2)=>{
  const counts=new Uint8Array(27);
  return {hand:ranks.map(t=>4*t+counts[t]++),melds:[],river:[],delta:0,missing,win:null}
};
const one=player([0,0,0,1,2,3,5,6,7,9,10,11,12]);
assert(B.value(one,12*4+1));
assert(!B.value(one,18*4));
assert(!B.value({...one,missing:0},12*4+1));
assert(B.value(player([0,0,1,1,2,2,3,3,4,4,5,5,6,6])).pattern.includes('七对'));
assert(B.value(player([0,0,0,1,1,1,2,2,2,3,3,3,4,4])).pattern.includes('碰碰胡'));
const multi=B.newRound(5,rng);
multi.ps[1]=one;
multi.ps[2]=player([0,1,2,3,4,5,6,7,8,13,14,15,12]);
multi.ps[0]=player([12,10,10,10,5,6,7,9,9,4,4,4,3,7]);
multi.phase='turn';
assert(B.act(multi,'out',48)&&B.bot(multi));
assert.deepEqual(multi.wins,[1,2]);
assert.equal(multi.turn,3);
assert.equal(multi.ps[0].delta,-10);
const rob=B.newRound(2,rng);
rob.ps[0]=player([12,10,10,10,5,6,7,9,9,3,7]);
rob.ps[0].melds.push({kind:'碰',t:12,tiles:[49,50,51]});
rob.ps[1]=player([0,0,0,1,2,3,5,6,7,10,11,15,15]);
rob.ps[2].missing=1;rob.ps[3].missing=1;
rob.phase='turn';rob.drawn=48;
assert(B.act(rob,'kong',12)&&B.bot(rob));
assert.equal(rob.ps[0].melds[0].tiles.length,3);
assert(rob.ps[1].win.pattern.includes('抢杠胡'));
const dry=B.newRound(10,rng);
dry.wall=[];dry.phase='reply';dry.last={from:0,id:0};dry.options=null;
dry.ps.forEach((p,i)=>{p.missing=0;p.hand=i===1?[0,4,8,12,16,20,24,28,32,40,44,48,52]:[36,41,46,51,56,61,66,71,76,81,86,91,96]});
dry.ledger.push({from:2,to:1,amount:20,why:'暗杠'});dry.ps[1].delta=20;dry.ps[2].delta=-20;
assert(B.bot(dry));
assert.equal(dry.ledger.filter(op=>op.why==='查花猪').length,3);
assert(dry.ledger.some(op=>op.why==='退税')&&dry.ps[1].delta===-480);
let count=0,totals={};
for(let k=0;k<500;k++){
 const s=B.newRound(B.base[k%5],rng);
 assert.equal(s.wall.length,55);
 const x=B.advice(s)[1];
 assert(!B.act(s,'swap',[...x.slice(0,2),x[1]]));
 assert(!B.act(s,'swap',[-1,0,1]));
 while(s.phase!=='end'){
   const p=s.ps[s.turn];
   if(s.phase==='turn'){
     assert(!p.win);
     const good=B.ability(s).out;
     const forbidden=p.hand.find(i=>!good.includes(i));
     if(forbidden!=null)assert(!B.act(s,'out',forbidden));
   }
   assert(s.serial<390&&B.bot(s));
   const ids=s.wall.concat(...s.ps.flatMap(p=>[p.hand,p.river,...p.melds.map(m=>m.tiles)]));
   assert.equal(ids.length,108);
   assert.equal(new Set(ids).size,108);
   assert.equal(s.ps.reduce((a,p)=>a+p.delta,0),0);
   assert.equal(s.wins.length,s.ps.filter(p=>p.win).length);
   assert.equal(s.active,4-s.wins.length);
   count++;
 }
 assert(s.active===1||!s.wall.length);
 for(const v of [...s.ledger.map(it=>it.why),s.active===1?'三家已胡':'摸完'])totals[v]=(totals[v]||0)+1;
}
for(const k of ['三家已胡','摸完','暗杠','明杠','补杠','查大叫'])assert(totals[k]>0,k);
console.log('500 complete rounds,',count,'state transitions.',JSON.stringify(Object.fromEntries(Object.entries(totals).slice(0,16))));
