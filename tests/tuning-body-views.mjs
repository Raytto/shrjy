// Render the normal game street in a disposable local WebView2 profile.
// node tests/tuning-body-views.mjs <previewHost.exe>
import {build,pack,unpack} from '../build.mjs';
import {readFileSync,mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {partsFor} from '../hosting/online/motor-tuning.mjs';
import {catalog} from '../hosting/online/motor-market.mjs';
import assert from 'node:assert/strict';

const path=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'atelier-visual');
mkdirSync(path,{recursive:true});
const dir=mkdtempSync(join(path,'body-'));
console.log(dir);
// Use the same fixed lighting, tyre settling and renderer instrumentation
// as workshop-views, without running its separate full legacy screenshot set.
const source=readFileSync(new URL('workshop-views.mjs',import.meta.url),'utf8');
const start=source.indexOf('function lab(){'),stop=source.indexOf('const base=join(',start);
assert(start>0&&stop>start);
const lab=source.slice(start,stop).trim();
assert(lab.endsWith('}'));
const html=unpack(build()),end=html.lastIndexOf('})();</script>');
assert(end>0);
const steps=[];
function snap(id,name,mods,view){
 steps.push('garageLook(...'+JSON.stringify([id,name,mods,view])+')',':grab '+name+'.png')
}
for(const [label,n] of [['stock',0],['street',1],['track',2]]){
 const mods=n?{wide:n,front:n,rear:n,exhaust:n===2?3:1,spring:n}:{};
 for(const angle of ['front','rear','wheel','open'])snap(2,label+'-'+angle,mods,angle)
}
for(const {style} of catalog){
 const book=partsFor(style);
 if(!book?.wide||style===2)continue;
 const mods={wide:2,front:2,rear:2,spring:2,brakes:2,rim:2,...(book.exhaust?{exhaust:3}:{})};
 snap(style,'fit-'+style,mods,style%2===0?'front':'rear')
}
snap(2,'sport-dual',{wide:1,rear:1,exhaust:2},'rear');
snap(2,'restore',{},'front');
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
writeFileSync(join(dir,'test.html'),pack(html.slice(0,end)+'('+lab+')();\n'+html.slice(end)));
const host=resolve(process.argv[2]);
const r=spawnSync(host,['test.html','steps.txt','1024','576','profile'],{
 cwd:dir,encoding:'utf8',windowsHide:true,timeout:82000,maxBuffer:4000000
});
writeFileSync(join(dir,'host.log'),r.stdout+'\n'+r.stderr);
if(r.error)throw r.error;
assert.equal(r.status,0);
const lines=r.stdout.trim().split(/\r?\n/),images=lines.filter(s=>s.startsWith('{')).map(JSON.parse);
writeFileSync(join(dir,'report.json'),JSON.stringify(images,null,1));
assert.equal(lines.at(-1),'Check [[],0]');
assert.equal(images.length,steps.length/2);
assert.ok(images.every(i=>i.gl===0&&!i.gate&&Number.isFinite(i.wheelI)));
assert.equal(images.at(-1).extra,0,'factory restore must reuse the stock model');
console.log('PASS actual game render',images.length,'shots, GL clean, no rebakes');
