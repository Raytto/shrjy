// node tests/street-refresh.mjs <offline previewHost.exe with :viewport> [quick|full|build]
// Inputs are sent to the game's own hit targets. No online profile is opened.
import {build,unpack,pack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';

const [host='tools/film/previewHost.exe',mode='full']=process.argv.slice(2);
assert.ok(['quick','full','build'].includes(mode));
const root=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'street-refresh');
mkdirSync(root,{recursive:true});
const dir=mkdtempSync(join(root,mode+'-'));
console.log('Evidence',dir);
const stage=readFileSync(new URL('./street-refresh-stage.js',import.meta.url),'utf8');
const game=unpack(build()),end='\n})();</script>';
assert.ok(game.includes(end));
assert.ok(game.includes('id="streetLocation"')&&game.includes('id="streetAction"'));
writeFileSync(join(dir,'world.html'),pack(game.replace(end,()=>stage+end)));

const cases=[];
for(const en of [false,true]){
  for(const [w,h,touch] of [[1600,900,false],[867,585,true],[393,852,true],
     ...(mode==='quick'?[]:[[867,585,false],[812,375,true],[568,320,true],[320,568,true],[1024,768,true],[1280,720,false]])]){
    for(const site of ['bench','tread']){
      if(mode==='quick'&&site==='tread'&&w!==867)continue;
      cases.push({site,touch,en,w,h})
    }
  }
  for(const site of ['parkB','square','south']){
    cases.push({site,touch:false,en,w:1600,h:900});
    cases.push({site,touch:true,en,w:867,h:585})
  }
}
const plan=[];
let size='';
for(const {site,touch,en,w,h} of cases){
  const key=w+'x'+h,id=[site,touch?'touch':'desktop',key,en?'en':'zh'].join('-');
  if(size!==key){plan.push(':viewport '+w+' '+h);size=key}
  plan.push('streetCheck.show('+JSON.stringify(site)+','+touch+','+en+')',':wait 145','streetCheck.audit()',':grab '+id+'.png');
  if(site==='bench'||site==='tread'){
    plan.push('streetCheck.enter()',':wait 123',':grab '+id+'-active.png','streetCheck.leave()');
    if(site==='bench'&&w===867&&touch)plan.push(':wait 100',':grab '+id+'-stand.png')
  }
}
plan.push(':viewport 1600 900','streetCheck.challenge()',':wait 130',':grab challenge.png');
writeFileSync(join(dir,'steps.txt'),plan.join('\n'));
if(mode==='build'){
  console.log('Staged offline build only',cases.length,'views');process.exit(0)
}
assert.ok(existsSync(host),'build the current offline previewHost.cs with viewport support');
const run=spawnSync(resolve(host),['world.html','steps.txt','1600','900','profile'],{
  cwd:dir,encoding:'utf8',windowsHide:true,maxBuffer:8e6,timeout:300000});
const log=run.stdout+'\n'+run.stderr;
writeFileSync(join(dir,'report.log'),log);
const lines=log.split(/\r?\n/),errors=lines.filter(l=>/ERROR|error |rejection /.test(l));
const results=lines.filter(l=>l.startsWith('{')).map(l=>JSON.parse(l));
const bad=results.filter(o=>o.failures?.length);
const layouts=results.filter(o=>o.kind==='layout'),active=layouts.filter(o=>o.station);
writeFileSync(join(dir,'results.json'),JSON.stringify({cases,results,errors,bad},null,2));
console.log('Exit',run.status,run.error?.message||'','views',layouts.length,'enters',active.length,'failed',bad.length,'errors',errors.length);
for(const hit of bad.slice(0,15))console.log(hit.kind,hit.mode,hit.size,hit.touch,hit.en,hit.failures);
for(const err of errors.slice(0,4))console.log(err.slice(0,300));
assert.equal(run.status,0);assert.equal(errors.length,0);
assert.ok(log.includes('Check [[],'));
assert.equal(layouts.length,cases.length);
for(const [i,o] of layouts.entries()){
  const {site,touch,en,w,h}=cases[i];
  assert.deepEqual([o.mode,o.touch,o.en,...o.size],[site,touch,en,w,h])
}
assert.equal(active.length,cases.filter(q=>['bench','tread'].includes(q.site)).length);
for(const k of ['enter','leave'])assert.equal(results.filter(q=>q.kind===k).length,active.length);
assert.equal(results.at(-1)?.kind,'challenge');
assert.equal(bad.length,0);
console.log('PASS street action and location. All controls checked via document.elementFromPoint.');
