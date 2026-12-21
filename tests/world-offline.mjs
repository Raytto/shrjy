// Standalone file:// counterpart of the hosted solo and room traces.
// Inject only into a disposable HTML. No hosted boot path or HTTP server.
import {build,pack,unpack} from '../build.mjs';
import {instrument,summarize} from './world-stream.mjs';
import {withMemory} from './world-trace.mjs';
import {readFileSync,mkdtempSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';

const {env}=process;
const host=(env.SHRJY_QA_HOST||'').replace(/qaHost\.exe$/i,'previewHost.exe');
assert(host&&/previewHost\.exe$/i.test(host),'Set SHRJY_QA_HOST to the QA or preview host path');
env.SHRJY_QA_HOST=host;
assert.notEqual(env.SHRJY_WORLD_AUTO,'1','This route starts through the standalone pause menu');
const folder=mkdtempSync(join(env.CWW_JOB_RUNTIME||tmpdir(),'file-drive-'));
const current=env.SHRJY_INSPECT_BUILD?readFileSync(env.SHRJY_INSPECT_BUILD,'utf8'):build();
const file=join(folder,'solo.html'),plan=join(folder,'run.txt');
const width=+env.SHRJY_WORLD_W||960,height=+env.SHRJY_WORLD_H||540,length=+env.SHRJY_WORLD_MS||11500;
console.log('START',folder,createHash('sha256').update(current).digest('hex'));
const lines=['WQ.info()'];
for(const [tag,d] of [['drive',length],['flight',7400]]){
 lines.push('WQ.setup("'+tag+'",'+d+')');
 for(let t=12500;t<d;t+=12500)lines.push(':until WQ.progress>'+t);
 lines.push(':until WQ.done','WQ.last')
}
lines.push('WQ.report()');
writeFileSync(file,pack(instrument(unpack(current))));
writeFileSync(plan,lines.join('\n')+'\n');
const {stdout,stderr}=await withMemory(folder,()=>promisify(execFile)(host,[file,plan,''+width,''+height,join(folder,'preview')],
  {windowsHide:true,maxBuffer:32*1048576,timeout:250000}));
writeFileSync(join(folder,'qa.log'),stdout+'\n'+stderr);
const rows=stdout.trim().split(/\r?\n/);
const [title,ready,w,h,errors]=JSON.parse(rows.shift());
assert(ready&&title&&w===width&&h===height&&!errors.length);
assert.equal(rows.pop(),'Check [[],0]');
const data=rows.filter(s=>s.startsWith('{"')).map(s=>JSON.parse(s));
const info=data.find(d=>d.kind==='info'),report=data.find(d=>d.kind==='report'),runs=data.filter(d=>d.kind==='run');
assert(info&&!info.online&&report&&runs.length===2);
const summary=runs.map(summarize);
writeFileSync(join(folder,'profile.json'),JSON.stringify({info,report,runs,summary,revision:env.SHRJY_WORLD_REV}));
for(const o of runs)assert(!o.lost&&!o.gl&&o.frames.length>5);
assert(runs[0].car&&!runs[1].car);
console.log('TRACE',folder,summary.map(t=>[t.tag,t.n,t.gap,t.cpu,t.peak]));
