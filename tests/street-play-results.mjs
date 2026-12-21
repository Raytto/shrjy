import assert from 'node:assert/strict';

// The renderer may be healthy while an interaction was stolen by a menu,
// a bench, a nearby vehicle, or the ordinary drink prompt.
export function validateOutings(rows){
 const results=prefix=>rows.filter(r=>r.step.startsWith(prefix+'-'));
 const [width,height]=rows[0].size;
 for(const r of rows){
   if(!r.hud||!r.bounds)continue;
   const [x,y,w,h]=r.bounds;
   assert(x>=0&&y>=0&&x+w<=width+1&&y+h<=height+1,r.step+' clipped prompt '+r.bounds)
 }
 const levels=results('drain');
 if(levels.length){
   const [,rain,spin,dry,dam,push]=levels;
   assert(rain.water&&rain.depth>.94&&rain.bay>.94);
   assert(spin.gap>2.84&&spin.depth>.05&&spin.depth<.94);
   assert(dry.stranded&&dry.depth===0&&dry.bay<.008);
   assert(dam.dam&&dam.bay>.45&&!dam.stranded&&dam.depth===0);
   assert(push.push>0&&push.bay>=dam.bay)
 }
 const ink=results('ink');
 if(ink.length){
   const [noon,dry,repaint,shadow,relay,extra]=ink;
   assert(noon.direct&&!noon.shade&&noon.ink>.74&&dry.ink<.035);
   assert(repaint.ink>.77&&shadow.shade&&shadow.ink>.69);
   assert(relay.relay>0&&relay.shade&&relay.ink>.6);
   assert(extra.bleed>.43)
 }
 const leaves=results('stalk');
 if(leaves.length){
   const [start,pick,good,bad,kept,end]=leaves;
   assert(start.bench&&!start.playing);
   assert(pick.playing&&pick.leaf===1);
   assert(good.won===1&&good.stem==='kept'&&good.leaf===pick.leaf);
   assert(bad.gift&&bad.stem==='broke'&&bad.won===0&&bad.round===2);
   assert(!kept.gift&&!end.playing)
 }
 const stones=results('stack');
 if(stones.length){
   assert.deepEqual(stones.map(v=>v.stack),[1,2,3,4,5,6,7,1,1]);
   assert(stones.every(v=>!v.wet&&!v.held));
   assert(stones[6].round&&stones[7].fallen===6&&stones[8].fallen===6)
 }
 const kite=results('kite');
 if(kite.length){
   const [start,flying,high,reset,tree,pull,free]=kite;
   assert(start.tree&&!start.playing&&flying.flight&&high.height>9&&high.high);
   assert(!reset.playing&&tree.stuck&&pull.jolts===1&&pull.stuck);
   assert(free.playing&&!free.stuck&&free.height>tree.height)
 }
 const bikes=results('bike');
 if(bikes.length){
   const [,wet,splash,other,clear,loan]=bikes;
   assert(wet.current==='saddle0'&&wet.wet>.9);
   assert(splash.wet===0&&splash.spill>0&&other.target>.73);
   assert(clear.wet===0&&loan.dead)
 }
 const cans=results('tin');
 if(cans.length){
   const [start,roll,first,,second,full,pick]=cans;
   assert(start.bench&&start.near===start.flip&&!start.kick);
   assert(roll.rows[0].d>1.3&&roll.rows[0].fill===0);
   assert(first.count===1&&Math.hypot(first.rows[0].x-first.at[0],first.rows[0].z-first.at[2])<.71);
   assert(second.count===2&&second.side>.91&&Math.abs(second.rows[0].z-second.at[2])<.28);
   const half=full.rows[1];
   assert(half.fill===2&&half.rest&&half.d>.04&&half.d<.49);
   assert.equal(pick.flip,start.flip);
   assert(cans[7].count===3&&!cans[7].departed&&cans[8].departed&&cans[8].rows[0]);
   assert(cans[9].rows[1].flat&&cans[9].rows[1].rest);
 }
 const cars=results('tail');
 const inputs=results('controls');
 if(inputs.length){
   const [first,repaint,abort,blur,away]=inputs;
   assert(first.pad&&first.english&&first.relay>0&&first.hud.includes('Paint'));
   assert(repaint.pad&&repaint.marked);
   assert(abort.playing&&abort.held===-1&&abort.round===0);
   assert(blur.playing&&blur.held===-1&&blur.round===0);
   assert(!away.playing&&!away.current)
 }
 const focus=results('focus');
 if(focus.length){
   const [before,moving,settled,turned,again,third]=focus;
   assert.equal(before.pitch,-.04);
   assert(moving.pitch<before.pitch&&moving.pitch>settled.pitch&&settled.steps!==before.steps);
   assert(Math.abs(settled.pitch+.65)<.0001&&settled.yaw===before.yaw);
   assert(turned.pitch===.094&&turned.yaw===.27&&again.pitch===turned.pitch);
   assert.equal(third.pitch,before.pitch)
 }
 if(cars.length){
   assert.equal(cars.length,21);
   for(const style of [0,7,35]){
     const all=cars.filter(r=>r.style===style);
     assert.equal(all.length,7);
     const [start,eyes,high,mid,after,low,wet]=all;
     assert(start.site&&all.every(r=>r.current==='tail'&&r.cash===start.cash));
     assert(!start.eyes&&eyes.eyes&&high.mouth===1);
     assert(mid.wipe>0&&after.mouth===0&&after.eyes);
     assert(low.mouth===2&&wet.mouth===2&&wet.wipe>0)
   }
 }
}
