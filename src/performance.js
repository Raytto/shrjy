// Shared frame-time controller. One decision per sample window, no per-frame feedback loops.
const tuning=[
 // pixels, quality, debris, scale, count, lifespan, motorists, walkers, bonus people, wildlife, smoke, detail radius, visibility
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
 target:60,loads:0,chronicle:[]
};
const memClass=Number(navigator.deviceMemory)||0;
const loadMeter=document.createElement('div');
loadMeter.style.cssText='position:fixed;z-index:60;right:18px;top:28%;background:#061e2de0;box-shadow:0 2px 15px #122b4b24;padding:12px 16px;border:1px solid #62ffdb66;border-radius:12px;line-height:1.72;letter-spacing:.01em;white-space:pre;color:#e9fff7;font:600 clamp(11px,1.23vw,14px)/1.74 ui-monospace,Consolas,"Microsoft Yahei",sans-serif;text-shadow:0 1px 4px #02182e;pointer-events:none';
loadMeter.hidden=true;document.body.appendChild(loadMeter);
function budgetTitle(){
 return budget.setting?['','省电','均衡','精细'][budget.setting]:'自动 '+(budget.tier+1)+'/7'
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
  +'细屑  '+(typeof Shatter!=='undefined'?Shatter.count():0)+' / '+q.fine+'\n'
  +'近场  '+q.walkN+' 人　'+q.carN+' 车　'+diveState.fish.length+' 鱼\n'
  +'渲染  '+canvas.width+'×'+canvas.height+'　'+round(renderer.info.render.triangles/1000)+'k 面'
}
function adjustBudget(i,reason='性能稳定',first=false){
 const q=budget;i=clamp(round(i),0,6);
 if(i===q.tier&&!first)return;
 const up=i>q.tier,last=q.tier,preset=tuning[i];
 q.tier=i;q.reason=reason;
 [q.pixels,quality,q.debris,q.size,q.amount,q.linger,q.carRange,q.walkRange,q.bonus,q.fish,q.dust,q.detail,q.visibility]=preset;
 q.fine=[1960,3300,5600,9200,13700,18600,24000][i];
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
 resize();if(canvas.width!==prevW||canvas.height!==prevH||quality!==tuning[max(0,last)][1]){shadowDirty=true;reflectDirty=true}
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
 return cap
}
function windowLoad(fps,p90,cost,stalls,dt,cap){
 const q=budget;
 q.fps=fps;q.p90=p90;q.cost=cost;q.dips=stalls;q.limit=cap;q.loads++;
 q.delay=max(0,q.delay-dt);
 const heavy=fps<38||p90>36.7||cost>23;
 const tight=heavy||fps<50||p90>24||cost>15.6||stalls>.11;
 const enough=fps>=56.8&&p90<19.7&&cost<13.8&&stalls<.035;
 q.stable=enough?q.stable+1:0;q.slow=tight?q.slow+1:0;
 if(cap<q.tier)adjustBudget(cap,'内存紧张');
 else if(!q.setting){
    if(heavy||q.slow>=2)adjustBudget(max(0,q.tier-(heavy?2:1)),'减少开销');
    else if(enough&&q.stable>=3&&q.delay<=0&&q.tier<cap)adjustBudget(q.tier+1,'增加细节');
    else if(q.stable>=3&&q.tier===cap)q.reason=q.tier===6?'已达最高档':'内存保护';
    else if(tight&&!q.tier)q.reason='优先近景';
    else if(q.stable>0)q.reason='帧率稳定'
 }else if(q.tier<min([6,1,3,6][q.setting],cap)&&q.stable>=3&&q.delay<=0)adjustBudget(q.tier+1,'手动');
 reportLoad()
}
function budgetTick(raw,ms){
 const q=budget;
 if(document.hidden||paused||hudPause||capturing||gate||viewer||director||raw<=0||raw>850){
   q.n=q.total=0;q.skip=max(q.skip,.439);return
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
