// Shared frame-time controller. One decision per sample window, no per-frame feedback loops.
const tuning=[
 // reflection pixel budget, quality, debris, scale, count, lifespan, motorists, walkers, bonus people, wildlife, smoke, detail radius, visibility
 [  650000,0, 530,.70,.52,.40, 50, 32,  0,16,160, 57,273],
 [  920000,0, 820,.79,.69,.52, 68, 44,  3,22,230, 69,335],
 [ 1420000,1,1210,.90,.86,.78, 91, 61,  7,34,303, 85,420],
 [ 2240000,1,1640,  1,  1,  1,120, 79, 12,44,391,102,520],
 [ 2720000,1,2310,1.07,1.32,1.22,149, 93, 16,51,474,123,578],
 [ 3340000,2,3270,1.14,1.72,1.53,181,117, 22,62,550,148,645],
 [ 4200000,2,4460,1.22,2.20,1.96,220,142, 28,74,645,179,743]
];
var budget={
 tier:-1,setting:0,reason:'开始采样',fps:0,p90:0,cost:0,n:0,total:0,skip:1.45,stable:0,slow:0,delay:0,dips:0,
 samples:new Float32Array(540),costs:new Float32Array(540),mem:null,heap:null,limit:6,debug:false,osm:1,walkN:0,carN:0,
 target:60,loads:0,chronicle:[],
 resolution:0,pixelStep:0,pixelSlow:0,pixelGood:0,pixelDelay:0,nativeGood:0,nativeReady:false,
 aa:-1,adaptiveAA:0,aaGood:0,aaSlow:0,aaDelay:0
};
const memClass=Number(navigator.deviceMemory)||0;
const conserveGraphics=!!window.parkMemorySaver;
const loadMeter=document.createElement('div');
loadMeter.style.cssText='position:fixed;z-index:60;right:18px;top:28%;background:#061e2de0;box-shadow:0 2px 15px #122b4b24;padding:12px 16px;border:1px solid #62ffdb66;border-radius:12px;line-height:1.72;letter-spacing:.01em;white-space:pre;color:#e9fff7;font:600 clamp(11px,1.23vw,14px)/1.74 ui-monospace,Consolas,"Microsoft Yahei",sans-serif;text-shadow:0 1px 4px #02182e;pointer-events:none';
loadMeter.hidden=true;document.body.appendChild(loadMeter);
function budgetTitle(){
 return budget.setting?['','省电','均衡','精细'][budget.setting]:'自动 '+(budget.tier+1)+'/7'
}
function renderMode(){return ['自动','原生','流畅'][budget.resolution]}
function renderPixelRatio(){
 const q=budget,dpr=devicePixelRatio||1,small=memClass&&memClass<=2;
 // Separate physical display limits from the cost of this particular scene.
 // A desktop 1440p view fits the normal budget at 1:1, including browser zoom.
 const safety=min(conserveGraphics?sqrt(840000/(W*H)):Infinity,renderLimits[0]/W,renderLimits[1]/H,
   sqrt(([920000,1420000,2240000][q.limit]||(small?2240000:isTouch?4200000:8400000))/(W*H)));
 if(q.resolution===1)return min(dpr,safety);
 if(q.resolution===2)return min(dpr*.78,safety,sqrt((small||isTouch?1120000:2073600)/(W*H)));
 const normal=small?1420000:isTouch?2400000:q.nativeReady?8400000:memClass===4?4200000:6300000;
 return min(dpr,safety,sqrt(normal/(W*H)))*(1-q.pixelStep*.1)
}
// -1 follows the frame budget. Drivers that expose only 4x must not
// silently round a 2x allocation up to 4x. Require both depth and colour.
const aaLevels=typeof fineEdges==='undefined'?[0]:fineEdges.levels;
if(!isTouch&&(!memClass||memClass>2)&&aaLevels.includes(2))budget.adaptiveAA=2;
function antiAliasLevel(){
 const q=budget,request=q.aa<0?q.adaptiveAA:q.aa;
 const cap=conserveGraphics||q.limit<=1?0:q.limit===2?2:4;
 return request>=4&&cap>=4&&aaLevels.includes(4)?4:request>=2&&cap>=2&&aaLevels.includes(2)?2:0
}
function antiAliasLabel(){
 const level=antiAliasLevel(),value=level?level+'×':'关';
 return budget.aa<0?'自动 ('+value+')':budget.aa===level?value:budget.aa+'× → '+value
}
function updateAntiAlias(fps,p90,cost,stalls,dt,steady){
 const q=budget;
 if(q.aa>=0||aaLevels.length<2)return;
 q.aaDelay=max(0,q.aaDelay-dt);
 const slow=!steady&&(fps<55||p90>21||stalls>.09);
 const fast=!q.pixelStep&&fps>=58&&p90<18.5&&cost<12&&stalls<.025;
 q.aaSlow=slow?q.aaSlow+1:0;q.aaGood=fast?q.aaGood+1:0;
 let level=q.adaptiveAA;
 if(level>antiAliasLevel())level=antiAliasLevel();
 else if(level&&(q.aaSlow>=2||!steady&&fps<44))level=aaLevels[aaLevels.indexOf(level)-1];
 else if(q.aaDelay<=0&&q.aaGood>=(level?5:2)){
   const up=aaLevels[aaLevels.indexOf(level)+1];
   if(up&&q.limit>=(up===4?3:2))level=up
 }
 if(level===q.adaptiveAA)return;
 // Measure before raising scene detail again. Back off for longer after
 // a failed trial so a GPU running near 60 Hz doesn't repeatedly reallocate.
 q.aaDelay=level<q.adaptiveAA?17:4;
 q.adaptiveAA=level;q.aaGood=q.aaSlow=q.stable=0;q.skip=.36
}
const graphicsArchive=window.parkOnline?.archive;
let changedAA=false;
graphicsArchive?.read('antialias').then(value=>{
 if(!changedAA&&aaLevels.includes(value)){budget.aa=value;pauseFrameDirty=true}
}).catch(()=>{});
function menuAntiAlias(){
 const q=budget,choices=[-1,...aaLevels];
 q.aa=choices[(choices.indexOf(q.aa)+1)%choices.length];
 q.aaSlow=q.aaGood=q.aaDelay=q.n=q.total=0;
 changedAA=true;pauseFrameDirty=true;
 graphicsArchive?.write('antialias',q.aa).catch(()=>{})
}
function renderReadout(){
 const ratio=canvas.width/(W*(devicePixelRatio||1)),mode=budget.resolution;
 const tip=mode===2?'降低分辨率，减轻显卡负担。':mode===1?
   (ratio<.999?'已达设备保护上限。':'固定原生像素，显卡负担较高。'):'持续卡顿时降低，流畅后恢复。';
 return '3D 画面 '+canvas.width+'×'+canvas.height+' · 渲染比例 '+round(ratio*100)+'%　'+tip
}
function menuRenderScale(){
 const q=budget;
 q.resolution=(q.resolution+1)%3;
 q.n=q.total=q.pixelStep=q.pixelSlow=q.pixelGood=q.pixelDelay=q.nativeGood=0;
 q.skip=.45;resize(true);reportLoad()
}
function updateRenderScale(fps,p90,cost,dt,steady){
 const q=budget;
 if(q.resolution)return;
 // A busy JS simulation (e.g. a collapse) does not benefit from fewer pixels.
 // Wait for several slow windows with spare CPU after reducing world detail.
 // A 60 Hz desktop missing a few v-sync intervals can have a 33 ms
 // p90 while still presenting 50+ fps. Only give up native pixels for
 // sustained low throughput. Retain the lighter mobile fallback.
 const desktop=!isTouch&&(!memClass||memClass>2)&&q.limit>=3;
 // Let a capable high-DPI desktop reach the physical display grid after
 // three clean samples. Retain the startup cap until the GPU has headroom.
 // Keep this preference latched to avoid oscillating around the threshold.
 if(!q.nativeReady){
   const headroom=desktop&&q.limit>=4&&!q.pixelStep&&fps>=56.8&&p90<19.7&&cost<13.8;
   q.nativeGood=headroom?q.nativeGood+1:0;
   if(q.nativeGood>=3){
     q.nativeReady=true;
     if(W*H*(devicePixelRatio||1)**2>(memClass===4?4200000:6300000))q.stable=0
   }
 }
 const pressure=desktop?fps<28&&p90>36.7:fps<44||p90>31;
 const constrained=!steady&&pressure&&cost<p90*.72&&(q.setting||q.tier<=2);
 const clear=steady||(desktop?fps>=38:fps>=48&&p90<25&&cost<18);
 q.pixelDelay=max(0,q.pixelDelay-dt);
 q.pixelSlow=constrained?q.pixelSlow+1:0;
 q.pixelGood=clear?q.pixelGood+1:0;
 if(q.pixelDelay>0)return;
 if(q.pixelSlow>=3&&q.pixelStep<2)q.pixelStep++;
 else if(q.pixelGood>=2&&q.pixelStep>0)q.pixelStep--;
 else return;
 q.pixelSlow=q.pixelGood=0;q.pixelDelay=3.5;q.skip=.42
}
function flipMeter(){
 budget.debug=!budget.debug;loadMeter.hidden=!budget.debug;
 if(budget.debug)reportLoad()
}
function reportLoad(){
 if(!budget.debug)return;
 const q=budget,p=q.mem,live=p&&performance.now()-p.when<12500;
 const tag=live?'系统可用 '+(p.availableMiB/1024).toFixed(1)+' GB':q.heap?'JS 堆占限额 '+round(q.heap*100)+'%':'按帧耗时调节';
 loadMeter.textContent='F3  ·  '+budgetTitle()+'    '+(q.fps?q.fps.toFixed(1):'…')+' FPS\n'
  +'90% 帧间隔  '+q.p90.toFixed(1)+' ms　主线程 '+q.cost.toFixed(1)+' ms\n'
  +tag+'　'+q.reason+'\n'
  +'碎块  '+rubble.length+' / '+q.debris+'　尺寸 ×'+q.size.toFixed(2)+'\n'
  +'已沉降  '+rubble.reduce((n,b)=>n+Number(!!b.rest),0)+'　原件碎块  '+rubble.reduce((n,b)=>n+Number(!!b.rigid),0)+'\n'
  +'近场  '+q.walkN+' 人　'+q.carN+' 车　'+diveState.fish.length+' 鱼\n'
  +'渲染  '+canvas.width+'×'+canvas.height+'　'+renderMode()+' '+round(canvas.width/(W*(devicePixelRatio||1))*100)+'%　抗锯齿 '+antiAliasLabel()+'　'+round(renderer.info.render.triangles/1000)+'k 面';
 const v=q.drivingPeak;
 if(v)loadMeter.textContent+='\n'+(window.parkLanguage?.en?'Drive peak ':'驾驶峰值 ')+v.gap+' ms · CPU '+v.cpu+' ms · '+v.kph+' km/h'+
   '\n'+v.x+', '+v.z+' · '+round(v.triangles/1000)+'k · '+(v.heap??'—')+' MiB · '+(window.parkLanguage?.en?'Queued ':'待备地块 ')+v.queue;
 if(v?.costs)loadMeter.textContent+='\n'+(window.parkLanguage?.en?'Pre / Sim / Draw / Stream  ':'前置 / 模拟 / 绘制 / 补建  ')+v.costs.join(' / ')+' ms'
}
function adjustBudget(i,reason='性能稳定',first=false){
 const q=budget;i=clamp(round(i),0,conserveGraphics?1:6);
 if(i===q.tier&&!first)return;
 const up=i>q.tier,last=q.tier,preset=tuning[i];
 q.tier=i;q.reason=reason;
 [q.pixels,quality,q.debris,q.size,q.amount,q.linger,q.carRange,q.walkRange,q.bonus,q.fish,q.dust,q.detail,q.visibility]=preset;
 // Keep the original close-physics budgets. The render and supply radii
 // include a camera allowance, so expand that part too on all seven tiers.
 q.carPhysics=q.carRange;q.walkPhysics=q.walkRange;
 q.carRange=2*q.carRange+55;q.walkRange=2*q.walkRange+21;
 // Only the visible population changes. The simulation keeps the same radius.
 const range=window.parkDesktop?.prefs?.distance;
 if(range&&range!==100){
   q.carRange=max(q.carPhysics+32,round(q.carRange*range/100));
   q.walkRange=max(q.walkPhysics+16,round(q.walkRange*range/100))
 }
 q.wood=q.tier<2?.7:q.tier<4?1:1.22;
 q.liveDistance=111+21*i;q.minorDistance=39+11*i;
 q.mirrorRes=[0,0,.38,.48,.56,.6,.68][i];q.mirrorEvery=[0,0,6,4,3,2,2][i];
 q.shadeEvery=[16,12,9,6,5,4,3][i];q.eventRate=[.6,.76,.85,1,1.14,1.27,1.43][i];
 q.nearCols=[17,22,26,30,34,38,47][i];q.warm=0;
 q.slow=q.stable=0;q.skip=first?1.38:.414;q.delay=first?0:up?3.13:7.78;
 if(!first){
    q.chronicle.push([round(sim),i,round(q.fps),reason]);if(q.chronicle.length>16)q.chronicle.shift()
 }
 const prevW=canvas.width,prevH=canvas.height;
 resize(last>=0);if(canvas.width!==prevW||canvas.height!==prevH||quality!==tuning[max(0,last)][1]){shadowDirty=true;reflectDirty=true}
 reportLoad()
}
function menuBudget(){
 const q=budget;
 q.setting=(q.setting+1)%4;q.n=q.total=0;
 adjustBudget(q.setting?[0,1,3,6][q.setting]:clamp(q.tier,2,4),q.setting?'手动':'重新采样',true)
}
function budgetMemory(e){
 const m=e.detail;
 if(!m||m.type!=='local-memory'||!Number.isInteger(m.totalMiB)||m.totalMiB<128||!Number.isInteger(m.availableMiB)||m.availableMiB<0||m.availableMiB>m.totalMiB||!Number.isInteger(m.load)||m.load<0||m.load>100)return;
 budget.mem={totalMiB:m.totalMiB,availableMiB:m.availableMiB,load:m.load,when:performance.now()}
}
window.addEventListener('local-memory',budgetMemory);
function memoryCeiling(){
 const q=budget,m=q.mem;let cap=memClass&&memClass<=2?2:memClass===4?4:6;
 if(m&&performance.now()-m.when<12500){
    const mb=m.availableMiB;
    cap=mb<640?0:mb<1160?1:mb<1880?2:mb<3072?3:mb<4600?4:mb<6680?5:6;
 }
 const h=performance.memory;
 if(h&&h.jsHeapSizeLimit>0&&h.usedJSHeapSize>0){
    q.heap=h.usedJSHeapSize/h.jsHeapSizeLimit;
    cap=min(cap,q.heap>.92?0:q.heap>.84?1:q.heap>.74?2:q.heap>.66?4:6)
 }
 return conserveGraphics?min(1,cap):cap
}
function windowLoad(fps,p90,cost,stalls,dt,cap){
 const q=budget,oldStep=q.pixelStep,oldLimit=q.limit,oldTier=q.tier,oldNative=q.nativeReady;
 q.fps=fps;q.p90=p90;q.cost=cost;q.dips=stalls;q.limit=cap;q.loads++;
 q.delay=max(0,q.delay-dt);
 // A steady 30/40/50 Hz presentation can be the display's cadence, not load.
 const cadence=p90*fps;
 const steady=fps>=29&&fps<56.8&&cadence>=935&&cadence<=1060&&cost*fps<725;
 updateAntiAlias(fps,p90,cost,stalls,dt,steady);
 updateRenderScale(fps,p90,cost,dt,steady);
 const heavy=!steady&&(fps<38||p90>36.7||cost>23);
 const tight=!steady&&(heavy||fps<50||p90>24||cost>15.6||stalls>.11);
 const enough=fps>=56.8&&p90<19.7&&cost<13.8&&stalls<.035;
 q.stable=enough?q.stable+1:0;q.slow=tight?q.slow+1:0;
 if(cap<q.tier)adjustBudget(cap,'内存紧张');
 else if(!q.setting){
    if(heavy||q.slow>=2)adjustBudget(max(0,q.tier-(heavy?2:1)),'减少开销');
    else if(enough&&!q.pixelStep&&q.stable>=3&&q.delay<=0&&q.tier<cap)adjustBudget(q.tier+1,'增加细节');
    else if(q.stable>=3&&q.tier===cap)q.reason=q.tier===6?'已达最高档':'内存保护';
    else if(tight&&!q.tier)q.reason='优先近景';
    else if(q.stable>0)q.reason='帧率稳定'
 }else if(q.tier<min([6,1,3,6][q.setting],cap)&&q.stable>=3&&q.delay<=0)adjustBudget(q.tier+1,'手动');
 if(oldTier===q.tier&&(oldStep!==q.pixelStep||oldLimit!==cap||oldNative!==q.nativeReady))resize(true);
 reportLoad()
}
function budgetTick(raw,ms){
 const q=budget;
 if(document.hidden||paused||hudPause||capturing||gate||viewer||director||raw<=0||raw>850){
   q.n=q.total=q.pixelSlow=q.pixelGood=q.nativeGood=0;q.skip=max(q.skip,.439);return
 }
 if(q.skip>0){q.skip-=raw*.001;return}
 q.samples[q.n]=raw;q.costs[q.n++]=ms;q.total+=raw;
 if(q.total<1220&&q.n<540)return;
 const n=q.n,et=q.total,rank=min(n-1,floor(n*.90));
 const a=q.samples.subarray(0,n),b=q.costs.subarray(0,n);
 a.sort();b.sort();let dips=0;for(let j=n-1;j>=0&&a[j]>23;j--)dips++;
 q.n=q.total=0;
 windowLoad(1000*n/et,a[rank],b[rank],dips/n,et/1000,memoryCeiling())
}
adjustBudget(memClass&&memClass<=2?1:isTouch?2:3,'开始采样',true);
