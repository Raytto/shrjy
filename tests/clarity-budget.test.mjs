// Replay synthetic frame windows against the actual controller. Separately
// use clarity-proof.mjs for real WebView2 rendering and timing.
import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const src=readFileSync(new URL('../src/performance.js',import.meta.url),'utf8');
function probe(options={}){
 const context={
  W:2560,H:1305,devicePixelRatio:1,renderLimits:[16384,16384],
  isTouch:false,quality:1,sim:0,shadowDirty:false,reflectDirty:false,
  ...Object.fromEntries(['abs','max','min','round','floor','sqrt'].map(n=>[n,Math[n]])),
  clamp:(v,lo,hi)=>Math.max(lo,Math.min(hi,v)),window:{addEventListener(){}},
  document:{hidden:false,body:{appendChild(){}},createElement:()=>({style:{}})},
  navigator:{deviceMemory:8},performance:{now:()=>0},canvas:{},paused:false,
  hudPause:false,capturing:false,gate:'',viewer:null,director:null,...options
 };
 context.resize=()=>{
  const r=context.renderPixelRatio();
  Object.assign(context.canvas,{width:Math.floor(context.W*r),height:Math.floor(context.H*r)})
 };
 runInNewContext(src,context);
 context.replay=(n,...window)=>{for(let i=0;i<n;i++)context.windowLoad(...window,1.23,context.memoryCeiling())};
 return context
}
const gpu=[32,49,8,.62],cpu=[29,51,46,.62],smooth=[60,16.8,7,0];
test('all seven scene tiers draw a native desktop frame during a CPU-bound collapse',()=>{
 const c=probe();assert.deepEqual(c.canvas,{width:2560,height:1305});
 for(let i=6;i>=0;i--){
  c.adjustBudget(i,'test',true);
  assert.equal(c.renderPixelRatio(),1)
 }
 c.adjustBudget(6);c.replay(18,...cpu);
 assert.equal(c.budget.tier,0);
 assert.equal(c.renderPixelRatio(),1)
});
test('persistent GPU pressure reduces resolution in two steps, recovery precedes detail',()=>{
 const c=probe();
 c.replay(3,...gpu);assert.equal(c.renderPixelRatio(),1);
 c.replay(1,...gpu);assert.equal(c.renderPixelRatio(),.9);
 c.replay(12,...gpu);
 assert.equal(c.budget.tier,0);assert.equal(c.renderPixelRatio(),.8);
 assert.deepEqual(c.canvas,{width:2048,height:1044});
 c.replay(2,...smooth);assert.equal(c.renderPixelRatio(),.9);assert.equal(c.budget.tier,0);
 c.replay(3,...smooth);assert.equal(c.renderPixelRatio(),1);
 c.replay(12,...smooth);assert(c.budget.tier>0)
});
test('stable frame caps recover clarity without waiting for 57 FPS',()=>{
 for(const fps of [30,40,50,55]){
  const c=probe();c.replay(12,...gpu);assert.equal(c.budget.pixelStep,2);
  c.replay(7,fps,1000/fps+.25,6,fps<43?1:0);assert.equal(c.budget.pixelStep,0);
  const d=probe();d.replay(18,fps,1000/fps+.25,6,fps<43?1:0);assert.equal(d.budget.tier,3)
 }
});
test('a single spike or a paused tab cannot progressively shrink the drawing buffer',()=>{
 const c=probe();
 for(let i=0;i<3;i++){c.replay(1,...gpu);c.replay(1,...smooth)}
 assert.equal(c.budget.pixelStep,0);
 c.replay(2,...gpu);assert.equal(c.budget.pixelSlow,2);
 c.document.hidden=true;
 for(let i=0;i<190;i++)c.budgetTick(50,3);
 assert.equal(c.budget.n,0);assert.equal(c.budget.pixelSlow,0);assert.equal(c.renderPixelRatio(),1)
});
test('native lock, efficient mode, and auto recover after explicit memory protection',()=>{
 const c=probe();c.menuRenderScale();assert.equal(c.budget.resolution,1);
 c.replay(12,...gpu);assert.equal(c.renderPixelRatio(),1);
 c.budgetMemory({detail:{type:'local-memory',totalMiB:16384,availableMiB:500,load:97}});
 c.replay(1,...smooth);
 assert(c.canvas.width*c.canvas.height<=920000);assert.match(c.renderReadout(),/保护/);
 c.budget.mem=null;c.replay(1,...smooth);assert.equal(c.renderPixelRatio(),1);
 c.menuRenderScale();assert.equal(c.budget.resolution,2);assert(c.renderPixelRatio()<=.78);
 c.menuRenderScale();assert.equal(c.budget.resolution,0);assert.equal(c.renderPixelRatio(),1)
});
test('physical pixels respect device scale, large desktop, touch and texture limits',()=>{
 for(const [W,H,devicePixelRatio] of [[1280,720,2],[1536,864,1.25],[1920,1080,1.5],[2560,1440,1]]){
   const c=probe({W,H,devicePixelRatio});
   assert.equal(c.renderPixelRatio(),devicePixelRatio)
 }
 const c=probe({W:3840,H:2160});assert(c.renderPixelRatio()>=.85&&c.renderPixelRatio()<1);
 c.menuRenderScale();assert.equal(c.renderPixelRatio(),1);
 c.W=7680;c.H=4320;c.resize();assert(c.canvas.width*c.canvas.height<=8400000);
 const d=probe({W:10000,H:500,renderLimits:[4096,4096]});assert(d.canvas.width<=4096);
 const touch=probe({W:1366,H:768,isTouch:true,devicePixelRatio:3});assert(touch.canvas.width*touch.canvas.height<=2400000);
 const low=probe({navigator:{deviceMemory:2}});assert(low.canvas.width*low.canvas.height<=1420000);
 low.menuRenderScale();assert(low.canvas.width*low.canvas.height<=2240000)
})
test('edge sampling protects frame time before restoring higher sample counts',()=>{
 const c=probe({fineEdges:{levels:[0,2,4]}});
 assert.equal(c.antiAliasLevel(),2);
 c.replay(6,...smooth);assert.equal(c.antiAliasLevel(),4);
 c.replay(1,52,21,8,.02);assert.equal(c.antiAliasLevel(),4);
 c.replay(1,52,21,8,.02);assert.equal(c.antiAliasLevel(),2);
 c.replay(1,...gpu);assert.equal(c.antiAliasLevel(),0);
 c.replay(9,...smooth);assert.equal(c.antiAliasLevel(),0);
 c.replay(6,...smooth);assert.equal(c.antiAliasLevel(),2);
 c.replay(7,...smooth);assert.equal(c.antiAliasLevel(),4);
 c.windowLoad(...smooth,1.23,1);assert.equal(c.antiAliasLevel(),0)
});
test('manual AA overrides frame timing, filters unsupported combinations and survives late preferences',async()=>{
 const writes=[];let complete;
 const archive={read:key=>new Promise(done=>{complete=done}),write:async(...a)=>writes.push(a)};
 const c=probe({fineEdges:{levels:[0,4]},window:{addEventListener(){},parkOnline:{archive}},pauseFrameDirty:false});
 c.menuAntiAlias();c.replay(12,...smooth);assert.equal(c.antiAliasLevel(),0);
 c.menuAntiAlias();c.replay(12,...gpu);assert.equal(c.antiAliasLevel(),4);
 complete(0);await Promise.resolve();assert.equal(c.antiAliasLevel(),4);
 c.menuAntiAlias();assert.equal(c.budget.aa,-1);
 assert.deepEqual(writes,[['antialias',0],['antialias',4],['antialias',-1]]);
 const d=probe({fineEdges:{levels:[0,2,4]},window:{addEventListener(){},parkOnline:{archive}},pauseFrameDirty:false});
 complete(2);await Promise.resolve();assert.equal(d.budget.aa,2);
 d.replay(10,...smooth);assert.equal(d.antiAliasLevel(),2)
});
