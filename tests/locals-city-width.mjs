// node tests/locals-city-width.mjs <previewHost.exe>
// Measure the game's actual speech element, typeface, padding and CSS
// line wraps. Long translations get the same area as short replies.
import {build,pack,unpack} from '../build.mjs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

function measure(lines){
 const el=$('speech');
 el.hidden=false;
 const stats=[{lang:'zh',rows:0,width:0,height:0},{lang:'en',rows:0,width:0,height:0}];
 const style=getComputedStyle(el),num=v=>parseFloat(style[v])||0;
 const errors=[];
 for(const [i,r] of stats.entries()){
   for(const pair of lines){
     el.textContent=pair[i];
     const {width,height}=el.getBoundingClientRect();
     const rows=Math.round((height-num('paddingTop')-num('paddingBottom')-num('borderTopWidth')-num('borderBottomWidth'))/num('lineHeight'));
     r.rows=Math.max(r.rows,rows);
     r.width=Math.ceil(Math.max(r.width,width));
     r.height=Math.ceil(Math.max(r.height,height));
     if(rows<1||rows>4||!width||width>num('maxWidth')+1||el.scrollWidth>el.clientWidth+1)errors.push(pair[i])
   }
 }
 el.hidden=true;
 return {screen:[innerWidth,innerHeight],lines:lines.length,maxWidth:num('maxWidth'),stats,errors:errors.slice(0,3)}
}
const root=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'locals-width-'));
const source=readFileSync(new URL('../src/gameplay/city-life/locals-city-lines.js',import.meta.url),'utf8');
const inject=`
(()=>{
 capturing=true;soundOn=false;
 ${source}
 window.measureDialog=()=>{try{return (${measure})([...farewellSpeech,...extraResidentSpeech].flatMap(r=>r.slice(2)))}
 catch(e){return {error:e.message,stack:e.stack?.slice(0,240)}}};
})();`;
const page=join(root,'game.html'),script=join(root,'calls.txt');
writeFileSync(page,pack(unpack(build()).replace('\n})();</script>',()=>inject+'\n})();</script>')));
const sizes=[[1440,810],[812,390],[568,320]];
writeFileSync(script,sizes.flatMap(([w,h])=>[':viewport '+w+' '+h,':wait 280','window.measureDialog()']).join('\n')+'\n');
const p=spawnSync(process.argv[2],[page,script,'1440','810',join(root,'profile')],{encoding:'utf8',windowsHide:true,timeout:42000});
if(p.error)throw p.error;
console.log(root,p.status,p.stdout.slice(0,1080),p.stderr.slice(-250));
assert.equal(p.status,0);
const lines=p.stdout.trim().split(/\r?\n/);
assert.equal(lines.at(-1),'Check [[],0]');
const reports=lines.filter(s=>s.startsWith('{')).map(s=>JSON.parse(s));
assert.equal(reports.length,sizes.length);
for(const [i,r] of reports.entries()){
 assert.deepEqual(r.screen,sizes[i]);
 assert.ok(r.lines>=400);
 assert.deepEqual(r.errors,[])
}
console.log('PASS all bilingual speech bubbles in each viewport');
