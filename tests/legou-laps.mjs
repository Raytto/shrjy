// node tests/legou-laps.mjs [previewHost.exe] [--html=world.html --sha256=...] [--style=23|32|33]
// --preflight checks only the injected script. It never builds or launches.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdirSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {parseArgs} from 'node:util';
import {Script} from 'node:vm';
import {build,pack,unpack} from '../build.mjs';

const {positionals,values}=parseArgs({allowPositionals:true,options:{
 html:{type:'string'},sha256:{type:'string'},style:{type:'string'},preflight:{type:'boolean'}
}});
const frozen=values.html!==undefined;
assert.equal(frozen,values.sha256!==undefined,'Use --html and --sha256 together');
const root=process.env.CWW_JOB_RUNTIME||tmpdir(),base=join(root,'legou-laps');
const host=resolve(positionals[0]||process.env.SHRJY_HOST||join(root,'host','previewHost.exe'));
const program=[[23,0],[32,2],[33,1]].filter(([id])=>values.style===undefined||values.style===String(id));
assert(program.length,'Expected --style=23, --style=32 or --style=33');
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8').replaceAll('\r','');
const helpers=read('./scenarios.js').split('/* @include scenarios/')[0].split('window.runRegression = (() => {')[1];
assert(helpers?.includes('function startTestPage(')&&helpers.includes('function mockLock('));
const injection=['(()=>{',helpers,read('./legou-laps.js'),'checks=0;',
 'const next=legouLaps({draw,click,tap,expect,mockLock,startTestPage,program:'+JSON.stringify(program)+'});',
 'window.legouNext=()=>({...next(),checks});','})();'].join('\n');
new Script(injection,{filename:'legou-laps-injection.js'});
const names=['map','arrival','outside','bridge','paddock',
 ...program.flatMap(([id])=>['grid','lap-1','lap-2','lap-3','finish'].map(tag=>'kart-'+id+'-'+tag)),
 'trial','return'];
const commands=names.flatMap(n=>['window.legouNext()',':wait 100',':grab '+n+'.png']);
commands.push('window.legouNext()');
const bytes=frozen?readFileSync(resolve(values.html)):values.preflight?null:build();
const sha256=bytes&&createHash('sha256').update(bytes).digest('hex');
if(frozen)assert.equal(sha256,values.sha256.toLowerCase(),'Frozen HTML SHA-256 mismatch');
if(values.preflight){
 console.log('Legou syntax only',JSON.stringify(program),names.length,'planned photos',sha256||'no game loaded');
 process.exit(0)
}
const page=unpack(bytes.toString('utf8')),end='\n})();</script>';
assert.equal(page.split(end).length,2,'Expected one game closure');
const version=page.match(/id="gameVersion"[^>]*>V(\d+\.\d+\.\d+)</)?.[1];
assert(version&&page.includes('乐狗卡丁车场'),'Missing game version or Legou in this build');
mkdirSync(base,{recursive:true});
const dir=mkdtempSync(join(base,'run-'));
console.log('Legou',version,sha256,dir);
const save=(name,body)=>writeFileSync(join(dir,name),body);
save('drive.html',pack(page.replace(end,()=>'\n'+injection+end)));
save('steps.txt',commands.join('\n')+'\n');
const proc=spawnSync(host,['drive.html','steps.txt','1440','810','profile'],{
 cwd:dir,windowsHide:true,encoding:'utf8',timeout:440000,maxBuffer:8*1024*1024
});
const text=proc.stdout||'',lines=text.trim().split(/\r?\n/);
save('host.log',text+'\n'+(proc.stderr||'')+'\n'+(proc.error?.message||''));
const rows=lines.filter(s=>s.startsWith('{')).map(s=>JSON.parse(s));
const photos=rows.filter(row=>row.photo),failure=rows.find(row=>row.error);
const summary=rows.at(-1)?.summary;
save('report.json',JSON.stringify({version,sha256,program,status:proc.status,checks:rows.at(-1)?.checks,
 photos,summary,failure},null,2));
if(failure){
 const stage=names[photos.length],details={...failure,expectedCapture:stage&&stage+'.png'};
 save('failure.json',JSON.stringify(details,null,2));
 throw Error(failure.error+' '+JSON.stringify(failure.at)+' see '+join(dir,'failure.json'))
}
assert.equal(proc.status,0,proc.error?.message||proc.stderr||text.slice(-900));
const [title,ready,w,h,errors]=JSON.parse(lines[0]);
assert(title&&ready&&w===1440&&h===810&&!errors.length,'Failed startup or bad viewport');
assert.equal(lines.at(-1),'Check [[],0]','Unexpected requests or page errors');
assert.deepEqual(photos.map(row=>row.photo),names,'Missing race checkpoint');
for(const row of photos){
 const bmp=readFileSync(join(dir,row.photo+'.png'));
 assert.equal(bmp.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
 assert.deepEqual([bmp.readUInt32BE(16),bmp.readUInt32BE(20)],row.screen);
 assert.deepEqual(row.screen,[w,h])
}
assert.deepEqual(summary?.results?.map(o=>[o.id,o.level]),program);
for(const row of summary.results){
 assert.equal(row.rows.length,7);assert.equal(row.laps.length,3);
 assert.deepEqual(row.lights,['3','2','1','GO!']);
 console.log('Finish',row.id,'P'+row.place,row.seconds,'s',row.laps,'AI',row.aiFinished,'peak',row.peakKph,'km/h')
}
if(program.length===3){
 assert(summary.results.some(o=>o.place===1),'No win recorded in three races');
 assert(summary.results.some(o=>o.aiFinished===6),'No full field finished before the player')
}
console.log('PASS',summary.results.length,'races',summary.steps,'simulation steps',photos.length,'captures',dir);
