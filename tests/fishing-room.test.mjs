// Replay the actual game controls against a disposable room. No user, SMS,
// money, phone or GPU is involved. Separate WebView2 runs cover input/UI.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';
import field from '../hosting/online/field.mjs';
import orbs from '../hosting/online/orbs.mjs';
import {fishingWater} from '../hosting/online/fishing-water.mjs';
import {packLoad} from '../hosting/online/gear-catalog.mjs';
const {read}=sourceReader(new URL('../src/',import.meta.url));
const source=read('angling.js').replace('return {response,syncNet,reset',
 'return {begin(target){game={target};again()},get state(){return game},response,syncNet,reset')+';Angling';
const noop=()=>{};
function game({solo=false,partner=false,full=false}={}){
 const start=1820200000000;
 let t=start;
 const messages=[],actions=[],notices=[],taken=[],saved=[],fish=[];
 const online={active:!solo,send:m=>{actions.push(structuredClone(m));return true}};
 const pos={x:144.416,y:4,z:350.285};
 const p={...pos,id:7,cash:50,data:{},started:start-5000,hp:80,meshCity:true};
 const ctx={clock:()=>t,players:new Map([[7,p]]),send:(p,m)=>messages.push(structuredClone(m)),
   save:p=>saved.push(structuredClone(p.data.field)),notice:(p,m)=>notices.push(m),broadcast:noop,
   modules:{}};
 const room=ctx.modules.field=field(ctx);
 ctx.modules.orbs=orbs(ctx);
 room.prepare(p);
 const f=p.data.field;
 f.kit={rev:1,wear:{},items:full?{med:13}:{}};
 if(partner)f.species=((1<<14)-1)^(1<<13);
 room.join(p);
 const elements={},g={hp:80,maxHP:80,mahjong:0,slot:0,rot:0,planPick:0,placements:0};
 const env={document:{addEventListener:noop},Online:online,CityLife:{endCheers:noop,cheer:noop},M:noop,player:p,guard:g,gate:'angling',TAU:Math.PI*2,
   OrbTeam:{fish:noop},sfx:noop,toast:n=>notices.push(n),tone:noop,sim:0,cool:0,HPI:Math.PI/2,
   performance:{now:()=>t-start},cityFeat:noop,Pack:{canGain:()=>!full,roomFor:()=>!full,gained:(g,id)=>taken.push(id)},
   $:id=>elements[id]??={classList:{toggle:noop},style:{},setAttribute:noop},
   min:Math.min,max:Math.max,sin:Math.sin,exp:Math.exp,abs:Math.abs,ceil:Math.ceil,
   floor:Math.floor,clamp:(n,l=0,h=1)=>Math.max(l,Math.min(h,n)),syncUI:noop,
   addSnacks:n=>n,plusLife:noop,touchUI:false,padActive:false,beltPick:k=>g.slot=k,
   Scenery:{furniture:o=>o},anchor:(b,type,x,y,z)=>({x,y,z,draw:[]}),AnglingArt:{table:noop},setHidden:o=>o.dead=true};
 const a=runInNewContext(source,env);
 const send=m=>room.handle(p,m);
 const flush=()=>{
   while(messages.length){
     const m=messages.shift();
     if(m.t==='orbs.result'&&m.op==='fish'&&m.result==='caught')fish.push(f.orbs.slots[m.index].id);
     if(m.t==='field.float'||m.t==='field.catchResult')a.response(m);
     if(m.t==='field.bag'){
       Object.assign(g,{mahjong:f.mahjong||0,fishRev:f.fishRev||0,fishMeals:f.fishMeals||0,hp:p.hp});
       a.syncNet(g,structuredClone(f));
       if(m.acquired)taken.push(m.acquired)
     }
   }
 };
 flush();
 const act=()=>{const m=actions.shift();if(!m)return;send(m);flush();return m};
 const begin=(target={x:124.416,z:350.285,y:-1,westView:true})=>{
   a.begin(target);
   if(!solo)act();
   return a.state
 };
 const advance=()=>{
   const s=a.state;
   for(let j=0;j<1900&&s.phase!=='lost'&&s.phase!=='reeling';j++){
     s.held=s.zone+s.dy*.087<s.fish;
     t+=1000/60;a.step(1/60)
   }
   return s
 };
 return {p,g,f,messages,saved,notices,fish,a,actions,taken,begin,advance,flush,act,send,tick:n=>t+=n}
}
test('real solo and online scores award a table once, then place, retrieve and resume',()=>{
 const offline=game({solo:true});
 offline.begin();offline.advance();
 assert.deepEqual(offline.taken,['plan-2']);assert.equal(offline.g.mahjong,1);
 const rt=game(),{f,g,a}=rt,s=rt.begin();
 assert.equal(s.id,0);
 rt.advance();assert.equal(s.phase,'reeling');assert.equal(s.settling,true);
 assert.equal(g.mahjong,0);
 const claim=rt.act();
 assert.equal(claim.t,'field.caught');assert.equal(g.mahjong,1);
 assert.equal(s.awarded,true);assert.deepEqual(rt.taken,['plan-2']);
 rt.send(claim);assert.equal(f.mahjong,1);
 g.slot=5;g.planPick=2;
 a.place(g,{x:147,y:4,z:350,theta:0});
 assert.equal(a.tables.length,0);assert.equal(g.mahjong,1);
 const placement=rt.act();
 assert.equal(g.mahjong,0);assert.equal(a.tables.length,1);assert.equal(g.slot,0);
 rt.send(placement);assert.equal(f.tables.length,1);
 const resumed=game();resumed.a.syncNet(resumed.g,rt.saved.at(-1));
 assert.equal(resumed.a.tables.length,1);assert.equal(resumed.a.tables[0].x,147);
 a.retrieve({o:a.tables[0]});assert.equal(a.tables.length,1);
 const retrieve=rt.act();rt.send(retrieve);
 assert.equal(g.mahjong,1);assert.equal(f.tables.length,0);assert.equal(a.tables.length,0);
 assert.deepEqual(rt.taken,['plan-2','plan-2']);
 assert.equal(rt.saved.at(-1).mahjong,1);assert.equal(rt.p.cash,50)
});
test('full backpack and invalid placement keep the original asset or the unclaimed catch',()=>{
 const rt=game({full:true}),{g,f}=rt;
 assert.equal(packLoad(f),16);rt.begin();rt.advance();rt.act();
 assert.equal(rt.a.state.phase,'lost');assert.equal(g.mahjong,0);assert.equal(f.species,undefined);
 assert.match(rt.notices[0],/背包已满/);
 f.tables=[{x:146,z:350,y:4,rot:0,id:2}];f.fishRev=2;
 rt.send({t:'field.table',action:'retrieve',id:2,rev:2});
 assert.equal(f.tables.length,1);assert.equal(g.mahjong,0);
 f.mahjong=1;rt.send({t:'field.table',action:'place',x:1,z:1,y:0,rot:0,rev:2});
 assert.equal(f.tables.length,1);assert.equal(f.mahjong,1)
});
test('fish grants reserve food at full health and rejects snack replay, or restores missing HP',()=>{
 for(const hp of [80,40]){
   const rt=game(),{p,f}=rt;
   p.hp=hp;p.y=0;
   const s=rt.begin();assert.equal(s.id,1);rt.advance();rt.act();
   if(hp===80){
     assert.equal(f.fishMeals,1);assert.deepEqual(rt.taken,['meal-0']);
     p.hp=40;f.fishMeals=2;
     const snack={t:'field.snack',rev:f.fishRev};
     rt.send(snack);rt.tick(3000);rt.send(snack);
     assert.equal(p.hp,49);assert.equal(f.fishMeals,1)
   }else{
     assert.equal(p.hp,53);assert.equal(f.fishMeals,undefined);assert.equal(rt.taken.length,0)
   }
 }
 const rt=game({partner:true});rt.begin();rt.advance();rt.act();
 assert.deepEqual(rt.fish,['fish2']);assert.equal(rt.f.fishMeals,1);assert.equal(rt.taken.length,0);
 assert.equal(rt.saved.at(-1).orbs.slots[0].id,'fish2');
 assert.equal(rt.saved.at(-1).orbs.rev,1)
});
test('the last place belongs to the rare partner, earlier food can stack, a full pack cannot grow',()=>{
 for(const mode of ['last','stack','full','healing']){
   const a=game({partner:true,full:true}),{f,p}=a;
   if(mode==='last')f.kit.items.med=12;
   if(mode==='stack'){f.kit.items.med=11;f.fishMeals=3}
   if(mode==='healing')p.hp=40;
   a.begin();a.advance();a.act();
   if(mode==='full'||mode==='healing'){
     assert.equal(f.orbs.slots.length,0);assert.match(a.notices.at(-1),/背包已满/);
     if(mode==='healing')assert.equal(p.hp,62);
     else assert.equal(a.a.state.phase,'lost')
   }else{
     assert.equal(f.orbs.slots[0].id,'fish2');assert.equal(f.orbs.rev,1);
     assert.equal(a.saved.at(-1).fishRev,1);assert.equal(a.saved.at(-1).species,(1<<14)-1);
     assert.equal(f.fishMeals,mode==='stack'?4:undefined)
   }
   assert.equal(packLoad(f),16)
 }
});
test('fresh fish requires paid shots in water, retries after freeing space and ignores replay',()=>{
 for(const mode of ['hit','heal','full','land','wrong ray','far','unpaid','expired','duplicate ordinal']){
   const a=game({full:mode==='full'}),{p,f}=a;
   Object.assign(p,mode==='land'?{x:-170,y:0,z:188.87}:{x:132,y:0,z:350});
   if(mode==='heal')p.hp=65;
   const point=mode==='land'?{x:-159.87,y:-1,z:p.z}:{x:124,y:-1,z:350};
   const claim={...point,seq:1,t:'field.fresh',index:mode==='duplicate ordinal'?1:0};
   const shot={...point,t:'field.shot',seq:1,gun:'pulse'};
   if(mode==='wrong ray')shot.x=175;
   if(mode!=='unpaid')a.send(shot);
   if(mode==='far')p.x=187;
   a.tick(mode==='expired'?52000:500);
   a.send(claim);a.flush();
   if(mode==='full'){
     assert.equal(f.fishMeals,undefined);assert.match(a.notices.at(-1),/背包已满/);
     f.kit.items.med--;a.tick(1900);a.send(claim);a.flush()
   }
   a.send(claim);a.flush();
   if(mode==='hit'||mode==='full'){
     assert.deepEqual(a.taken,['meal-0']);assert.equal(f.fishMeals,1);assert.equal(a.saved.at(-1).fishMeals,1)
   }else{assert.equal(f.fishMeals,undefined);assert.equal(a.taken.length,0)}
   assert.equal(p.hp,mode==='heal'?74:80);
   assert.equal(p.cash,50);assert.equal(f.ammo.pulse,mode==='unpaid'?20:19)
 }
});
test('only a fresh, nearby, successful cast can earn room inventory',()=>{
 assert.equal(fishingWater(124,350),true);assert.equal(fishingWater(-159.87,188.87),false);
 for(const mode of ['land','away','forged','early','timed out','wrong sequence','invalid input']){
   const rt=game();
   if(mode==='land'){
     Object.assign(rt.p,{x:-165,z:188.87,y:0});
     rt.begin({x:-159.87,y:0,z:188.87});assert.equal(rt.a.state.phase,'lost')
   }else{
     const s=rt.begin();rt.advance();
     assert.equal(s.phase,'reeling');
     if(mode==='away')rt.p.x+=5;
     if(mode==='forged')rt.actions[0].inputs='1'.repeat(480);
     if(mode==='invalid input')rt.actions[0].inputs+='x';
     if(mode==='timed out')rt.tick(52000);
     if(mode==='early')rt.tick(-2000);
     if(mode==='wrong sequence')rt.actions[0].seq++;
     rt.act()
   }
   assert.equal(rt.f.mahjong,undefined,mode);
   assert.equal(rt.taken.length,0,mode)
 }
});
