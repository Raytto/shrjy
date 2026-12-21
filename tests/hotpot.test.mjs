import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const source=read('src/gameplay/hotpot-rules.js');
const rules=runInNewContext('const {min,max}=Math;'+source+'\nScald');
const {step,start,more,release,choose,flavor,grade}=rules;
function plate(food='tripe'){
 const q=rules.create();
 choose(q,food);return q
}
function dip(q,duration,key='E'){
 (q.phase==='lift'&&grade(q)!=='raw'?more:start)(q,key);
 step(q,duration);release(q,key);
 assert.equal(q.phase,'lift')
}
function serve(q){
 const raw=grade(q)==='raw';
 (raw?more:start)(q,'E');
 if(!raw&&q.sauce){
   assert.equal(q.phase,'sauce');step(q,rules.season);
   assert.equal(q.phase,'taste');start(q,'E')
 }
 assert.equal(q.phase,raw?'discard':'eat');
 const result=step(q,rules.bite);assert.equal(q.phase,'serve');
 step(q,rules.serve);return result
}

test('A quick tap toggles immersion. Holding, steering and lifting never spend a slice',()=>{
 const q=plate();start(q,'E');
 step(q,.12);release(q,'E');
 assert.equal(q.phase,'dip');assert.equal(q.heat,0);
 start(q,'pointer');release(q,'pointer');
 assert.equal(q.dips,0);assert.equal(q.phase,'lift');
 start(q,'E');step(q,.66);rules.point(q,-2,.5);
 assert.deepEqual([q.aimX,q.aimZ],[-1,.5]);
 release(q,'wrong');start(q,'pad');choose(q,'beef');flavor(q,1);
 assert.equal(q.food,'tripe');assert.equal(q.sauce,3);
 assert.equal(q.phase,'dip');release(q,'E');
 const heat=q.heat;step(q,96);assert.equal(q.heat,heat);
 assert.equal(q.index,0);assert.equal(q.plate.length,0);
 assert.equal(grade(q),'raw');assert.equal(q.dips,1);
 dip(q,1.83,'pointer');assert.equal(grade(q),'tender');
 assert.equal(q.dips,2);assert.equal(serve(q),'tender');
 assert.equal(q.plate[0].paired,true);assert.equal(q.index,1);assert.equal(q.score,25)
});

test('Unsafe bites are set aside. A full plate has three verdicts and can restart',()=>{
 const q=plate();
 dip(q,.52);assert.equal(serve(q),'raw');assert.equal(q.score,0);
 choose(q,'beef');flavor(q,2);flavor(q,4);
 dip(q,3.26);start(q,'E');
 assert.equal(q.phase,'sauce');assert.equal(q.sauce,5);
 flavor(q,4);start(q,'E');start(q,'E');
 assert.equal(q.sauce,5);assert.equal(q.plate.length,1);
 step(q,rules.season+.07);step(q,20);
 assert.equal(q.phase,'taste');assert.equal(q.plate.length,1);
 start(q,'E');step(q,rules.bite);step(q,rules.serve);
 assert.equal(q.plate[1].food,'beef');assert.equal(q.score,25);
 assert.equal(q.phase,'ready');assert.equal(q.index,2);
 flavor(q,4);flavor(q,1);assert.equal(q.sauce,0);
 dip(q,4.68,'pad');assert.equal(serve(q),'tough');
 assert.equal(q.phase,'done');assert.deepEqual([...q.marks],['raw','tender','tough']);
 assert.equal(q.score,30);
 start(q,'pad');assert.equal(q.phase,'ready');assert.equal(q.dips,0);
 assert.equal(q.score,0);assert.equal(q.plate.length,0);assert.equal(q.index,0)
});

test('Two ingredients, eight possible sauces, only matching tender pairings earn the extra five',()=>{
 for(const food of ['tripe','beef'])for(let mask=0;mask<=7;mask++){
   const q=plate(food);
   for(const bit of [1,2,4])if((q.sauce^mask)&bit)flavor(q,bit);
   assert.equal(q.sauce,mask);
   dip(q,2.42);
   assert.equal(grade(q),food==='beef'?'raw':'tender');
   if(food==='beef')dip(q,.81);
   assert.equal(serve(q),'tender');
   const expected=food==='beef'?5:3;
   assert.equal(q.plate[0].sauce,mask);assert.equal(q.score,(mask&expected)===expected?25:20)
 }
});

test('Seven lifts between eight real tripe dips earn a one-off bonus. Air taps do not',()=>{
 for(const [food,n,length,bonus] of [['tripe',8,.43,true],['tripe',8,.46,true],['tripe',7,.47,false],
   ['tripe',9,.403,false],['beef',8,.562,false],['tripe',8,.66,false],['tripe',8,.31,false]]){
   const q=plate(food);
   for(let i=0;i<14;i++){
     start(q,'E');step(q,.2);release(q,'E');start(q,'pad');
     assert.equal(q.dips,0);assert.equal(q.heat,0)
   }
   for(let i=0;i<n;i++){dip(q,length);step(q,.28)}
   assert.equal(q.dips,n);assert.equal(rules.secret(q),bonus);
   serve(q);assert.equal(q.plate[0].badge,bonus);
   if(bonus)assert.equal(q.score,50);
   const base=q.score;for(let i=0;i<40;i++)step(q,1);
   assert.equal(q.score,base);assert.equal(q.plate.length,1)
 }
});

test('Heat is independent of frame count and the edges of the green zone are exact',()=>{
 for(const food of ['tripe','beef'])for(const hz of [15,30,60,120]){
   const q=plate(food);start(q,'E');
   for(let i=0;i<hz*2;i++)step(q,1/hz);
   assert.ok(Math.abs(q.heat-(2-rules.contact)*rules.rate[food])<1e-8);
   while(q.heat<rules.sweet)step(q,1/hz);
   release(q,'E');assert.equal(grade(q),'tender');
   assert.equal(serve(q),'tender')
 }
 for(const [value,mark] of [[rules.sweet-.0001,'raw'],[rules.sweet,'tender'],[rules.late,'tender'],[rules.late+.0001,'tough']]){
   const q=plate();q.heat=value;assert.equal(grade(q),mark)
 }
});

test('Pause freezes heat, controls and serving. An unattended piece lifts only once',()=>{
 const q=plate();start(q,'E');step(q,.8);q.pause=true;
 const at=q.heat;step(q,60);assert.equal(q.heat,at);
 start(q,'pad');more(q,'E');flavor(q,2);assert.equal(q.sauce,3);
 q.pause=false;step(q,5);assert.equal(q.phase,'lift');assert.equal(grade(q),'tough');
 for(let i=0;i<80;i++)step(q,.4);
 assert.equal(q.phase,'lift');assert.equal(q.held,null);assert.equal(q.dips,1);
 assert.equal(q.plate.length,0);start(q,'E');q.pause=true;
 step(q,60);assert.equal(q.phase,'sauce');assert.equal(q.t,0)
});

test('Every input state has a matching Chinese and English action and instruction',()=>{
 for(const en of [true,false]){
   const labels=runInNewContext('const {min,max}=Math,lang=(a,b)=>'+en+'?b:a;'+source+'\n'+
     read('src/gameplay/hotpot-lines.js')+'\npotCue');
   for(const food of ['tripe','beef'])for(const touch of [false,true]){
     const q=plate(food);
     const verify=()=>{
       for(const pad of [true,false]){
         const rows=labels(q,true,pad,touch);
         assert.equal(rows.length,5);assert.ok(rows[0]&&rows[2]&&rows[4]);
         if(en)assert.doesNotMatch(rows.join(),/[\u3400-\u9fff]/)
       }
     };
     for(const duration of [.49,3.01,6]){
       q.pause=true;verify();q.pause=false;verify();
       start(q,'E');step(q,.4);verify();step(q,duration-.4);
       release(q,'E');verify();
       (grade(q)==='raw'?more:start)(q,'E');verify();
       if(q.phase==='sauce'){step(q,1);verify();start(q,'E');verify()}
       step(q,1);verify();step(q,1);verify()
     }
     assert.equal(q.phase,'done')
   }
 }
});

test('Shipped Three draws both bent slices, oil, garnish and a moving hand within instance budgets',()=>{
 const prelude=read('src/core.js').split('const StreetStart=')[0];
 let room,lens;
 const renderer={setRenderTarget(){},clear(){},render(scene,camera){room=scene;lens=camera}};
 const env={renderer,AbortController,player:{palette:0x123456},W:390,H:844};
 const build=runInNewContext(read('vendor/three.min.js')+'\n'+prelude+
   '\n'+source+'\n'+read('src/gameplay/hotpot-stage.js')+'\npotStage',env);
 for(const info of [{shop:true},{shop:false},{shop:false,picnic:true}]){
   const view=build({site:{info}}),q=plate();
   const draw=()=>{
     view.draw(q);assert.ok(lens.fov>40&&lens.fov<100);
     const instances=room.children.filter(b=>b.isInstancedMesh);
     assert.ok(instances.length>=4&&instances.length<=7);
     for(const mesh of instances){
       assert.ok(mesh.count<=mesh.instanceMatrix.count,'instance budget '+mesh.count+'/'+mesh.instanceMatrix.count);
       assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
       assert.ok(mesh.instanceColor.array.every(Number.isFinite))
     }
     const slice=room.children.find(m=>m.isMesh&&!m.isInstancedMesh);
     for(const a of ['position','normal','color'])assert.ok(slice.geometry.attributes[a].array.every(Number.isFinite));
     if(slice.visible){
       // Lateral reaches must never expose the cut end of the sleeve.
       lens.updateMatrixWorld(true);
       const arms=instances.find(m=>m.geometry.type==='BoxGeometry');
       const c=arms.material.color.clone(),m=arms.matrix.clone();
       let seen=0;
       for(let i=0;i<arms.count;i++){
         arms.getColorAt(i,c);if(c.getHex()!==env.player.palette)continue;
         arms.getMatrixAt(i,m);seen++;
         const end=lens.position.clone().set(0,0,.5).applyMatrix4(m).project(lens);
         assert.ok(end.y< -1||end.x>1,'forearm ended inside the camera on '+q.phase)
       }
       assert.equal(seen,1)
     }
     return slice.geometry.attributes
   };
   step(q,.5);const color=draw().color.array.slice();
   choose(q,'beef');step(q,.56);
   const beef=draw();
   assert.notDeepEqual(beef.color.array,color);
   for(let i=0;i<beef.position.count;i++)
     assert.ok(beef.position.getY(i)>.167,'beef touched the lattice before dipping');
   flavor(q,4);
   for(const [food,heat] of [['beef',2],['tripe',2.85],['tripe',.32]]){
     choose(q,food);step(q,.46);draw();start(q,'E');step(q,.23);draw();
     rules.point(q,.87,-1);step(q,heat/rules.rate[q.food]-.07);
     const at=draw();assert.ok(at.position.getX(12)>.04,'chopstick missed steering input');
     release(q,'E');step(q,.26);draw();
     (grade(q)==='raw'?more:start)(q,'E');
     if(q.phase==='sauce'){
       step(q,.54);const tip=draw().position;
       assert.ok(tip.getX(12)<-.29&&tip.getY(12)<.19,'missed the oil bowl');
       for(let i=0;i<tip.count;i++)if(tip.getY(i)<.072)
         assert.ok(Math.hypot(tip.getX(i)+.338,tip.getZ(i)-.218)<.072,'slice poked through the sauce bowl');
       step(q,.5);draw();start(q,'E')
     }
     for(let j=0;j<12;j++){step(q,.16);draw()}
   }
   assert.equal(q.phase,'done');view.dispose();assert.equal(room.children.length,0);
   env.W=844;env.H=390
 }
});

test('Hotpot SMS mentions both ingredients, fits both bubble limits and has a complete translation',()=>{
 const schedule=read('src/online/mail-schedule.js');
 const text=schedule.slice(schedule.indexOf("letters.push({id:'hotpot'")).split('});')[0];
 const letter=runInNewContext('('+text.slice('letters.push('.length)+'})');
 const preview=read('src/online/mail-preview.js');
 const lexicon=read('src/ui/language/life.js').split(/\r?\n/);
 assert.match(letter.body,/七上八下/);assert.match(letter.body,/蘸油碟/);
 for(const s of [letter.topic,letter.preview,letter.body,letter.action]){
   const rows=lexicon.filter(row=>row.startsWith(s+'|'));
   assert.equal(rows.length,1,'missing or duplicate hotpot translation for '+s);
   assert.ok(rows[0].split('|')[1].length)
 }
 for(const en of [false,true]){
   const copy=runInNewContext(preview+'\nmailPreview(m)',{m:letter,parkLanguage:{en}});
   assert.ok(Array.from(copy).length<=(en?58:26));
   assert.match(copy,en?/tripe.+beef/i:/毛肚.*肥牛/);
   assert.equal(copy.match(en?/hotpot/gi:/火锅/g)?.length,1)
 }
});
