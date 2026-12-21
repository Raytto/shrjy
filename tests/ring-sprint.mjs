// node tests/ring-sprint.mjs path/to/previewHost.exe [--mobile] [--rain]
// Keep the real keyboard, pad, warp, traffic, contact, timing and exit paths.
// The preview host only freezes the test iterator to take player-view frames.
import {build,pack,unpack,version} from '../build.mjs';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {Script} from 'node:vm';
import assert from 'node:assert/strict';
const root=process.env.CWW_JOB_RUNTIME||tmpdir(),base=join(root,'ring');
const host=resolve(process.argv[2]||join(root,'host','previewHost.exe'));
const mobile=process.argv.includes('--mobile'),rain=process.argv.includes('--rain');
const short=process.argv.includes('--quick');
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8').replaceAll('\r','');
const helpers=read('./scenarios.js').split('/* @include scenarios/')[0].split('window.runRegression = (() => {')[1];
const source=read('./routecup.js')
 .replace('function checkRouteCup(', 'function* checkRouteCup(')
 .replace('setHour(12.25,true);','setHour(14.25,true);BasinRain.choose('+(rain?2:1)+');')
 .replace('for(const q of courses){','for(const q of courses.filter(q=>q.ring)){let snap=0;')
 .replace('const walk=q.ring', "yield photo(q,'signup');const walk=q.ring")
 .replace("act('start');draw();", "yield photo(q,'route');act('start');draw();yield photo(q,'grid');")
 .replace('if(p.offRoute)off++;',`
       if(snap<shots[q.id].length&&p.s>=shots[q.id][snap]){
         yield photo(q,shots[q.id][snap++])
       }
       if(p.offRoute)off++;`)
 .replace("act('leave');draw();","yield photo(q,'finish');act('leave');draw();");
assert.ok(helpers&&source.includes("yield photo(q,'signup')")&&source.includes('function* checkRouteCup'));
const shots={ringse:[240,2650,5520],ringsw:[185,2190,5260]};
const injection=`
(()=>{
 ${helpers}
 const shots=${JSON.stringify(shots)};
 ${source}
 function photo(q,name){
   const who=vehicle||player;
   for(let i=0;i<80;i++){
     CDRoads.update(who.x,who.z,who.y);
     if(!CDRoads.stats().queued)break
   }
   for(let i=0;i<6;i++)viewCamera(.05);
   draw();draw();
   const stage=[...document.querySelectorAll('#sheet [data-stage]')].filter(b=>b.offsetWidth);
   if(name==='route'){
     expect(stage.length===4,'Two route buttons and start/cancel');
     for(const b of stage){
       const box=b.getBoundingClientRect();
       expect(box.left>=0&&box.right<=W+1&&box.height>=30,'Ring button clipped '+b.dataset.stage)
     }
   }
   const idle=c=>c!==who&&c.bot&&c.metroLane?.s.r.name==='二环高架路'&&abs(c.y-who.y)<4&&blip(c,who)<150;
   return {photo:q.id+'-'+name,position:[who.x,who.y,who.z],screen:[W,H],touch:touchUI,
     progress:race?.me?.next,speed:vehicle?.sp,traffic:cars.filter(idle).length,
     place:race?.place,gl:renderer.getContext().getError(),caption:$('cupInvite').textContent}
 }
 let run;
 window.checkRing=()=>{
   try{
     if(!run){
       checks=0;startTestPage();
       ${mobile?'touchPinned=touchUI=true;mouseMode=false;document.body.classList.add("touch");':''}
       run=checkRouteCup({draw,expect,tap,click})
     }
     let result;
     mockLock(()=>{
       if(!gate&&!touchUI&&!padActive)playMouse(true);
       result=run.next()
     });
     return result.done?{summary:result.value,checks}:result.value
   }catch(e){return {error:e.message,stack:e.stack?.slice(0,330)}}
 }
})();`;
const html=unpack(build()).replace('\n})();</script>',()=>injection+'\n})();</script>');
new Script(injection);
assert.ok(html.includes('window.checkRing='));
if(process.argv.includes('--build-only')){console.log('ring-sprint preflight ok');process.exit(0)}
mkdirSync(base,{recursive:true});
const dir=mkdtempSync(join(base,'view-'));
console.log(dir);
const calls=[],files=[];
for(const [id,marks] of Object.entries(shots)){
 for(const tag of ['signup','route','grid',...marks,'finish']){
   const stem=id+'-'+tag;
   files.push(stem);calls.push('window.checkRing()',':wait 120',':grab '+stem+'.png');
   if(short&&tag==='grid')break
 }
 if(short)break
}
if(!short)calls.push('window.checkRing()');
writeFileSync(join(dir,'ring.html'),pack(html));
writeFileSync(join(dir,'steps.txt'),calls.join('\n')+'\n');
const p=spawnSync(host,['ring.html','steps.txt',mobile?'844':'1440',mobile?'390':'810','profile'],{
 cwd:dir,encoding:'utf8',windowsHide:true,timeout:175000,maxBuffer:6*1024*1024});
const text=(p.stdout||'')+'\n'+(p.stderr||'');
writeFileSync(join(dir,'host.log'),text);
assert.equal(p.status,0,p.error?.message||text.slice(-640));
const lines=text.trim().split(/\r?\n/);
const rows=lines.filter(s=>s.startsWith('{')).map(s=>JSON.parse(s));
writeFileSync(join(dir,'report.json'),JSON.stringify({version:version(),mobile,rain,rows},null,1));
const failure=rows.find(s=>s.error);
if(failure)throw Error(failure.error+' '+failure.stack);
assert.equal(lines.at(-1),'Check [[],0]');
const photos=rows.filter(q=>q.photo);
assert.deepEqual(photos.map(q=>q.photo),files);
for(const q of photos){
 assert.equal(q.gl,0);
 const frame=readFileSync(join(dir,q.photo+'.png'));
 assert.deepEqual(q.screen,[frame.readUInt32BE(16),frame.readUInt32BE(20)]);
 console.log(q.photo,q.progress,q.traffic)
}
if(!short){
 const {summary,checks}=rows.at(-1);
 assert.equal(summary.length,2);
 assert.ok(checks>140);
 console.log({checks,summary})
}
