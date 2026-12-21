import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const F=runInNewContext(readFileSync(new URL('../src/gameplay/stone-flight.js',import.meta.url),'utf8')+';StoneFlight');
const pond=(near=2,far=51,feet=.05,solid=()=>false)=>F.lane(near+1,feet,d=>d>near&&d<far?0:null,solid);
function run(lane,angle,hz=60){
 const stone=F.toss(lane,angle);
 let v=stone.forward,w=stone.spin,n=0,seen=0;
 for(let i=0;!stone.stop&&i<hz*7;i++){
   assert.ok(stone.spin>0&&stone.forward>0);
   F.tick(stone,1/hz);
   assert.ok(stone.forward<=v&&stone.spin<=w);
   if(stone.count>n)assert.ok(stone.forward<v&&stone.spin<w);
   if(stone.distance>=lane.start&&Number.isFinite(lane.water(stone.distance)))
      assert.ok(stone.y>=lane.water(stone.distance));
   for(const m of stone.hits.slice(seen)){
      assert.equal(m.y,lane.water(m.distance));
      assert.ok(m.distance<=lane.end+.16);
      assert.equal(m.count,m.skim?++n:n)
   }
   seen=stone.hits.length;v=stone.forward;w=stone.spin
 }
 assert.ok(stone.time<6.01&&stone.phase>0);
 assert.ok(stone.stop&&stone.forward===0&&stone.spin===0&&stone.rise===0);
 assert.equal(stone.count,n);
 return {count:n,d:stone.distance,t:stone.time,stop:stone.stop,hits:[...stone.hits]}
}
test('the tilt gauge reverses continuously, never sticks at the end',()=>{
 const a=Array.from({length:51},(_,i)=>F.dial(1.39*i/25));
 assert.equal(a[0],2);assert.equal(a[25],52);assert.equal(a[50],2);
 for(let i=1;i<=25;i++){assert.ok(a[i]>a[i-1]);assert.ok(Math.abs(a[i]-a[50-i])<1e-10)}
});
test('a clean throw skips on narrow channels, high bridges and wide ponds, steep rocks sink',()=>{
 for(const lane of [pond(),pond(4,23,1.42),pond(6,17,.08),pond(2,11),pond(3.4,40,8)]){
   for(const angle of [12,16,18,22,25])assert.ok(run(lane,angle).count>=3);
   for(const angle of [42,52])assert.equal(run(lane,angle).count,0);
   const best=run(lane,18);
   assert.equal(best.stop,'sink');assert.equal(best.hits.length,best.count+1);
   assert.equal(best.hits.at(-1).skim,false);
   assert.ok(best.d>run(lane,44).d)
 }
});
test('low FPS and high refresh produce identical contact times and positions',()=>{
 for(const lane of [pond(),pond(3,21,2.4)]){
   for(const angle of [2,8,18,27,38,52]){
     const target=run(lane,angle,60);
     for(const fps of [12,24,30,45,90,144])assert.deepEqual(run(lane,angle,fps),target)
   }
 }
});
test('dry gaps and obstacles stop the stone, even across a delayed frame',()=>{
 const water=d=>d>2&&d<16||d>17?0:null;
 assert.equal(F.lane(16.1,.2,water,()=>false),null);
 const channel=F.lane(6,.6,water,()=>false);
 assert.ok(channel.end<=16);
 const pier=run(pond(2,45,.1,x=>x>18&&x<18.17),18,12);
 assert.equal(pier.stop,'bank');assert.ok(pier.d<18);
 const wall=run(pond(2,45,.1,x=>x>1.3&&x<1.8),18,12);
 assert.equal(wall.stop,'blocked');assert.equal(wall.count,0);
 const rock=F.toss(channel,18);F.tick(rock,24);
 const d=rock.distance;
 assert.ok(rock.stop&&d<=16);
 F.tick(rock,3);assert.equal(rock.distance,d)
});
