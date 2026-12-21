// Summarise one or more isolated QA runs. No live process, browser or server.
// node tests/world-stream-report.mjs [--json] path/to/qa-workdir ...
import {readFileSync,existsSync,statSync} from 'node:fs';
import {join,dirname,basename} from 'node:path';
import {strict as assert} from 'node:assert';
const round=n=>Math.round(n*100)/100;
const speed=f=>Math.abs(f[6])*3.6;
const stats=rows=>{
 const a=[...rows].sort((a,b)=>a-b);
 if(!a.length)return null;
 function q(f){return a[Math.max(0,Math.ceil(a.length*f)-1)]}
 return {n:a.length,p50:q(.50),p95:q(.95),p99:q(.99),max:a.at(-1),
   over50:a.filter(n=>n>50).length,over100:a.filter(n=>n>100).length}
};
const peak=(arr,k)=>arr.reduce((a,b)=>Math.max(a,b[k]||0),0);
function memory(path) {
 const csv=join(path,'memory.csv');
 if(!existsSync(csv))return [];
 return readFileSync(csv,'utf8').trim().split(/\r?\n/).slice(1).map(row=>{
   const [t,role,,w,b]=row.split(',');
   return [+t,role,round(w/1048576),round(b/1048576)]
 })
}
function run(path) {
 if(statSync(path).isFile())path=dirname(path);
 const {info,report,runs,revision,walkers}=JSON.parse(readFileSync(join(path,'profile.json'),'utf8'));
 const trace=report.trace,samples=memory(path),events=report.events||info.events;
 const stamps=(name,k)=>events.filter(e=>e[1]===name&&(k==null||e[2]===k)).map(e=>e[0]);
 const elapsed=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)?round(b-a):null;
 const street=stamps('street'),ready=stamps('built'),joined=stamps('net',1),welcome=stamps('net',2);
 function segment(o){
   const frames=o.frames;
   assert(frames?.length>1&&frames.every(f=>Number.isFinite(f[1])&&f[1]>=0),'Missing or invalid interval');
   const all=frames.map(f=>f[1]),high=frames.filter(f=>speed(f)>=200),values=frames.filter(f=>f[8]).map(f=>f[8]);
   const i=all.indexOf(Math.max(...all)),last=frames[i],before=frames[i-1],x=before||last;
   const t=x[0],end=last[0]+1;
   const main=(report.long||[]).filter(a=>a[1]+a[2]>=t&&a[1]<=end).slice(-4);
   const traffic=(trace?.traffic||[]).filter(v=>v[0]*250<=end&&(v[0]+1)*250>=t-250);
   const gpu=(trace?.frames||[]).filter(a=>a[0]<=end&&a[0]>t-160).slice(-4);
   const callback=trace?.rafGaps?.find(a=>Math.abs(a[0]-t)<2&&Math.abs(a[1]-last[0])<2);
   const pulse=(trace?.pulse||[]).filter(a=>a[0]>=t&&a[0]<=end);
   const alerts=(trace?.clocks||[]).filter(a=>a[0]+a[1]>=t&&a[0]<=end+45);
   const video=(trace?.frames||[]).filter(a=>a[0]>=o.start&&a[0]<=o.end&&a[3]>0);
   const rolling=high.filter(f=>f[0]-o.start>1000);
   // The optional messages and place catalogue can do periodic work even
   // when there are no visible messages. Starting the car takes place
   // after the first street frame, so retain both time origins.
   function intervals(start){
     const windows={};
     for(const sec of [20,60]){
       const mid=start+sec*1000;
       if(!Number.isFinite(start)||o.start>mid-1200||o.end<mid+1200)continue;
       const rows=frames.filter(f=>Math.abs(f[0]-mid)<=1200);
       windows[sec]={time:stats(rows.map(f=>f[1])),cpu:stats(rows.map(f=>f[2]))}
     }
     return windows
   }
   let metres;
   if(['drive','online','flight'].includes(o.tag)){
     let d=0;
     for(let j=1;j<frames.length;j++){
       const u=frames[j-1],v=frames[j];
       d+=Math.hypot(v[3]-u[3],v[5]-u[5])
     }
     metres=round(d)
   }
   const mem={};
   for(const [epoch,role,w,b] of samples){
     const at=epoch-trace?.epoch;
     if(at<o.start-250||at>o.end+250||!['renderer','gpu-process'].includes(role))continue;
     const row=mem[role]??={work:0,private:0};
     row.work=Math.max(row.work,w);row.private=Math.max(row.private,b)
   }
   const stall={i,from:round(t),sinceStart:round(t-o.start),gap:last[1],cpu:before?.[2],current:last[2],kph:round(speed(x)),
      xyz:x.slice(3,6),cameraYaw:x[11],work:before?.[9]?.slice(0,5),traffic,main,gpu,callback,pulse,alerts};
   return {tag:o.tag,setup:o.setup,loading:o.loaded,mask:o.progress?.map(r=>r[1]),gl:o.gl,lost:o.lost,
     metres,windows:intervals(o.start),streetWindows:intervals(street[0]??info.shown),
     gpu:stats(video.map(f=>f[3])),steadyFast:stats(rolling.map(f=>f[1])),highWater:o.high,gift:o.gift,
     peakKph:round(Math.max(...frames.map(speed))),time:stats(all),cpu:stats(frames.map(f=>f[2])),
     fast:stats(high.map(f=>f[1])),afterEntry:stats(frames.filter(f=>f[0]-o.start>1000).map(f=>f[1])),
     stall,worker:o.horizon?.offloaded,peakMiB:mem,jsHeapMiB:peak(values,6),triangles:peak(values,8),
     pending:peak(values,1),urgent:peak(values,12),atlas:peak((report.calls||[]).filter(c=>c[2]==='Atlas.sync'&&c[0]>=o.start&&c[0]<=o.end),3)}
 }
 const stage=n=>stamps('stage',n).find(v=>v<=ready[0])??(
   n>=6&&n<=10?events.find(([t,k,v])=>k==='city'&&t<=ready[0]&&v>=[91,92,92.5,94,95][n-6])?.[0]:undefined);
 const firstFrames=report.marks?.filter(m=>m[0]>ready[0]&&m[0]<ready[0]+2000&&m[1]<ready[0]-info.born).map(m=>m.slice(0,3));
 const arrival=report.initial?.slice(1)||[];
 const firstPaint=stamps('stageUI','street');
 const accepted=stamps('net',3),leave=stamps('net',0).find(t=>t>street[0]);
 const picker=stamps('stageUI','options').find(t=>t>leave);
 const startup=(report.long||[]).filter(e=>e[0]==='longtask'&&e[1]<ready[0]);
 return {id:basename(path),revision,size:[info.w,info.h],trace:!!trace,config:info.config,assets:info.assets,
   longestTask:peak(startup,2),scriptedPeers:walkers?.length,shaderCompile:trace?.parallel,timer:trace?.timer,
   ready:elapsed(info.born,ready[0]),shown:elapsed(info.born,info.shown||null),welcome:elapsed(joined[0],welcome[0]),
   enter:elapsed(joined[0],street[0]),rejoin:elapsed(joined[1],street[1]),
   toPicker:elapsed(leave,picker),toClean:elapsed(leave,ready[1]),
   fromExit:elapsed(leave,street[1]),accept:elapsed(joined[0],accepted[0]),
   acceptAgain:elapsed(joined[1],accepted[1]),replyAgain:elapsed(joined[1],welcome.find(t=>t>joined[1])??accepted[1]),
   coverGone:firstPaint[0],returnCover:elapsed(joined[1],firstPaint[1]),
   firstIntervals:stats(arrival.map(q=>q[1])),firstCPU:stats(arrival.map(q=>q[2])),
   progressUI:stamps('progressUI').length,forcedFlush:trace?.submit,
   stages:{textures:elapsed(info.born,stage(1)),map:elapsed(stage(1),stage(2)),places:elapsed(stage(2),stage(3)),
    roads:elapsed(stage(3),stage(4)),terrain:elapsed(stage(4),stage(5)),buildings:elapsed(stage(5),stage(6)),
    city:elapsed(stage(5),stage(11)),streets:elapsed(stage(6),stage(7)),metro:elapsed(stage(7),stage(8)),
    shops:elapsed(stage(8),stage(9)),mountains:elapsed(stage(9),stage(10)),registration:elapsed(stage(10),stage(11)),
    near:elapsed(stage(11),stage(12)),atlas:elapsed(stage(12),stage(13)),
    shadows:elapsed(stage(13),stage(14)),reflections:elapsed(stage(14),stage(15)),street:elapsed(stage(15),stage(16)),
    interface:elapsed(stage(16),ready[0])},
   texture:elapsed(stage(12),stage(13)),view:elapsed(stage(13),ready[0]),firstFrames,
   runs:runs.map(segment)}
}
const paths=process.argv.slice(2).filter(p=>p!=='--json');
assert(paths.length,'Supply a QA profile or work directory');
const rows=paths.map(run);
if(process.argv.includes('--json'))console.log(JSON.stringify(rows,null,2));
else for(const p of rows){
 console.log(p.id,p.size.join('x'),p.trace?'trace':'timings','boot/shown/net/enter/rejoin (ms)',[p.ready,p.shown,p.welcome,p.enter,p.rejoin].join('/'));
 if(p.firstIntervals)console.log('  first n/p95/p99/max',[p.firstIntervals.n,p.firstIntervals.p95,p.firstIntervals.p99,p.firstIntervals.max].join('/'),
   p.progressUI?p.progressUI+' visible progress updates':'');
 for(const o of p.runs){
   const pack=x=>x?[x.n,x.p95,x.p99,x.max].join('/'):'–';
   console.log('  '+o.tag,Math.round(o.peakKph)+'km/h','all n/p95/p99/max',pack(o.time),'≥200',pack(o.fast),'JS',pack(o.cpu),
     'setup/mask',o.setup+'/'+(o.loading??'–'),'worst frame',o.stall.i,'at',o.stall.from,'ms')
   if(o.tag==='online'&&o.streetWindows[20])console.log('    20s / 60s from entry',pack(o.streetWindows[20].time),pack(o.streetWindows[60]?.time))
 }
}
