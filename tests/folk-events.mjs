// Full local build with a test-only observation API. This does not ship.
import {build,pack,unpack} from '../build.mjs';
import {createHash} from 'node:crypto';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {decorateEvents} from './folk-event-camera.mjs';
const [host='tools/film/previewHost.exe',selection='tea,four,tent,cake,hit',w='1280',h='720']=process.argv.slice(2);
const root=process.env.CWW_JOB_RUNTIME||tmpdir();mkdirSync(root,{recursive:true});
const dir=mkdtempSync(join(root,'folk-events-')),end='\n})();</script>',source=unpack(build());
const page=decorateEvents(source);
assert.notEqual(source,page);
const hash=createHash('sha256').update(source).digest('hex'),steps=['eventLab.init()'];
const run=(expr,name)=>{steps.push('eventLab.'+expr);if(name)steps.push(':wait 82',':grab '+name+'.png')};
for(const k of selection.split(',')){
 run('start("'+(k==='hit'?'tent':k)+'")');
 if(k==='hit'){run('at(1)');run('hit()','collide');continue}
 for(const t of [1.1,4.6,6.7,8.4,9.79])run('at('+t+')',k+'-entry-'+t);
 if(k==='tea'){
   run('target("seat")','seat');run('target("bottle")','bottle');run('target("seat")');
   run('practice()','practice');run('result()','practice-result');run('leave(true)','leave');run('react()','cheer')
 }
 if(k==='four')run('target("seat")','no-offer');
 run('close()');
 for(const t of [1.65,3.71,5.02,7.63,9.71])run('at('+t+')',k+'-pack-'+t);
}
run('done()');
writeFileSync(join(dir,'game.html'),pack(page));writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
console.log(dir,hash);
const p=spawnSync(resolve(host),['game.html','steps.txt',w,h,'profile'],{cwd:dir,windowsHide:true,timeout:210000,maxBuffer:8e6,encoding:'utf8'});
const text=(p.stdout||'')+'\n'+(p.stderr||'');writeFileSync(join(dir,'host.log'),text);assert.ifError(p.error);
const rows=text.split(/\r?\n/).filter(v=>v.startsWith('{')&&v.includes('"step":')).map(v=>JSON.parse(v));
writeFileSync(join(dir,'report.json'),JSON.stringify({hash,rows},null,2));
for(const r of rows)console.log(r.step,r.info||'',r.gl??'');
for(const e of text.split(/\r?\n/).filter(v=>v.includes('ERROR')).slice(0,5))console.log(e.slice(0,240));
assert.equal(p.status,0,text.slice(-340));assert(text.includes('Check [[],0]'));
assert.equal(rows.length,steps.filter(s=>!s.startsWith(':')).length);
assert(rows.at(-1).ok&&rows.every(q=>!q.gl));console.log('PASS',rows.length)
