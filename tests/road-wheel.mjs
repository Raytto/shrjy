// node tests/road-wheel.mjs <previewHost.exe built with :viewport>
import {build,unpack,pack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
const [host='tools/film/previewHost.exe',flag]=process.argv.slice(2);
const root=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'wheel');
mkdirSync(root,{recursive:true});
const dir=mkdtempSync(join(root,'controls-'));
const game=unpack(build()),end='\n})();</script>';
const stage=readFileSync(new URL('./road-wheel-stage.js',import.meta.url),'utf8');
assert.ok(game.includes(end));
writeFileSync(join(dir,'world.html'),pack(game.replace(end,()=>stage+end)));
const plan=['wheelQA.run()'];
const sizes=[[740,360],[390,844],[568,320],[667,375],[844,390],[932,430],[1024,768],[768,1024],[320,568],[360,780],[412,915],[540,720],[600,800],[1280,720],[1300,878],[867,585]];
const languages=flag==='zh'?[false]:[false,true];
for(const en of languages)for(const [w,h] of sizes){
  plan.push(':viewport '+w+' '+h,'wheelQA.layout('+en+')',':wait 170',':grab '+(en?'en':'zh')+'-'+w+'.png','wheelQA.report()')
}
writeFileSync(join(dir,'steps.txt'),plan.join('\n'));
const run=spawnSync(resolve(host),['world.html','steps.txt','867','585','profile'],{cwd:dir,encoding:'utf8',windowsHide:true,maxBuffer:4e6,timeout:320000});
const output=run.stdout+'\n'+run.stderr;
writeFileSync(join(dir,'report.log'),output);
console.log(dir,run.status,run.error?.message||'');
const rows=output.split(/\r?\n/),errors=rows.filter(q=>q.includes('ERROR')||q.includes('error '));
const results=rows.filter(q=>q.startsWith('{')).map(q=>JSON.parse(q));
const layouts=results.filter(o=>o.size);
const bad=layouts.filter(q=>q.blocked.length||q.clipped.length||q.intersect.length||q.err);
writeFileSync(join(dir,'layout.json'),JSON.stringify({errors,results,bad},null,2));
console.log('Layouts',layouts.length,'Failures',bad.length,errors.length);
for(const q of bad.slice(0,12))console.log(q.lang,q.size.join('x'),JSON.stringify([q.blocked,q.clipped,q.intersect,q.err]));
if(errors.length)console.log(errors.slice(0,4));
assert.equal(run.status,0);
assert.equal(errors.length,0);
assert.equal(results[0].rolls.length,8);
assert.equal(layouts.length,languages.length*sizes.length);
for(const [i,o] of layouts.entries())assert.deepEqual(o.size,sizes[i%sizes.length]);
assert.equal(bad.length,0);
console.log('PASS wheel, pedals, release, 8 moving cars, layouts',layouts.length);
