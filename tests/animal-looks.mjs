// node tests/animal-looks.mjs [previewHost.exe] --html=world.html --sha256=<frozen file>
// --preflight parses the helpers and optionally an existing frozen page. No build or account.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdirSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {parseArgs} from 'node:util';
import {Script} from 'node:vm';
import {pack,unpack} from '../build.mjs';

const {values,positionals}=parseArgs({allowPositionals:true,options:{
 html:{type:'string'},sha256:{type:'string'},preflight:{type:'boolean'}
}});
assert(positionals.length<2,'Expected one preview host');
assert.equal(values.html!==undefined,values.sha256!==undefined,'Pass both --html and --sha256');
const root=process.env.CWW_JOB_RUNTIME||tmpdir(),base=join(root,'animal-looks');
const host=resolve(positionals[0]||join(root,'host','previewHost.exe'));
const hash=b=>createHash('sha256').update(b).digest('hex');
const read=name=>readFileSync(new URL('./animal-looks-'+name+'.js',import.meta.url),'utf8');
const commands=[],plan=[];
let w=1440,h=810;
function screen(x,y){commands.push(':viewport '+x+' '+y);w=x;h=y}
function shot(name,op,...args){
  const row={name,screen:[w,h],op,args};
  plan.push(row);
  commands.push('animalQA.show('+JSON.stringify(row)+')');
  if(op==='edit')commands.push(':wait 200',':until animalQA.ready()');
  commands.push(':wait 110','animalQA.report()',':grab '+name+'.png')
}
shot('01-fox','edit','open',4,false,false);
shot('02-rabbit-hats','edit','hats',5);
shot('03-pup-outfit','edit','clothes',6);
shot('04-human','edit','restore',0);
shot('05-desktop-en','edit','open',5,true,false);
screen(568,320);shot('06-narrow-en','edit','open',6,true,true);
screen(812,375);shot('07-landscape-en','edit','open',4,true,true);
screen(390,844);shot('08-portrait','edit','blocked');
screen(844,390);shot('09-after-rotation','edit','resumed',4);
shot('10-touch-zh','edit','open',5,false,true);
screen(1440,810);
for(const view of ['front','profile','rear','npc','middle','far'])shot('group-'+view,'plate',view);
for(const id of [4,5,6]){
  shot('walk-'+id,'street','walk',id);
  if(id===4)shot('first-person','street','eyes',id);
  shot('drive-'+id,'street','ride',id);
  if(id===5)shot('cab','street','cab',id);
  if(id===6)shot('back-on-foot','street','out',id)
}
commands.push('animalQA.finish()');

function session(){
 capturing=true;soundOn=false;
 const issues=[],looks=new Map();
 let step,checks=0,measured,world,stopped=false;
 function expect(ok,what){
   checks++;
   if(!ok)issues.push({name:step?.name,what})
 }
 function same(a,b,what){expect(JSON.stringify(a)===JSON.stringify(b),what)}
 const env={expect,same,looks};
 const editor=animalEditor(env);
 function guarded(f){
   try{return f()}catch(e){
     issues.push({name:step?.name,what:String(e),stack:String(e.stack).slice(0,540)});
     stopped=true;return false
   }
 }
 function show(row){
   step=row;measured=null;
   // Keep earlier failures in the report while allowing independent scenes to run.
   if(row.op==='edit'&&row.args[0]==='open'||row.op==='plate'&&!world&&looks.size===4)stopped=false;
   if(stopped)return false;
   return guarded(()=>{
     if(row.op==='edit')editor.select(...row.args);
     else{
       if(!world){
         editor.close();
         world=animalWorld(env);
         env.models=animalBatches(env)
       }
       measured=world[row.op](...row.args)
     }
     return true
   })
 }
 function ready(){return stopped||guarded(editor.ready)}
 function report(){
   const screen=[innerWidth,innerHeight];
   if(!stopped)guarded(()=>{
     same(screen,step.screen,'Viewport');
     if(step.op==='edit')measured=editor.measure();
     const gl=renderer.getContext();
     expect(!gl.isContextLost()&&gl.getError()===0,'WebGL error or lost context')
   });
   return {photo:step.name,screen,measured,checks,issues:issues.length,stopped}
 }
 function finish(){
   if(!stopped)guarded(()=>world.finish());
   return {summary:true,checks,issues,stopped,models:env.models,walk:env.walk,npcs:env.npcs,looks:[...looks]}
 }
 return {show,ready,report,finish}
}
const inject=['(()=>{',...['editor','batches','world'].map(read),
 'window.animalQA=('+session.toString()+')();','})();'].join('\n');
new Script(inject,{filename:'animal-looks-injection.js'});
let sha256,page,version;
if(values.html){
  const bytes=readFileSync(resolve(values.html));
  sha256=hash(bytes);
  assert.equal(sha256,values.sha256.toLowerCase(),'Frozen HTML SHA-256 mismatch');
  const src=unpack(bytes.toString('utf8')),end='\n})();</script>';
  // Expose only the real pre-login preview and its local draft in this isolated page.
  // No login, fabricated save receipt or submission, and no change to the shipped editor.
  const marker='function editCharacter(preview=null){';
  assert.equal(src.split(marker).length,2,'Expected the built-in fitting room');
  assert.equal(src.split(end).length,2,'Expected exactly one game closure');
  version=src.match(/id="gameVersion"[^>]*>V(\d+\.\d+\.\d+)</)?.[1];
  const bridge='window.animalDraft={open:editCharacter,parts:()=>fitting.editor.parts(),close:endFitting};\n';
  page=src.replace(marker,()=>bridge+marker).replace(end,()=>'\n'+inject+end);
  const code=page.slice(page.lastIndexOf('<script>')+8,page.lastIndexOf('</script>'));
  assert(code.includes('window.animalDraft=')&&code.includes('window.animalQA='));
  new Script(code,{filename:'animal-looks-page.js'})
}
if(values.preflight){
  console.log('Animal looks syntax only',plan.length,'captures',sha256||'no game loaded');
  process.exit(0)
}
assert(page&&version,'Supply a frozen offline --html and --sha256');
assert(page.includes('bCostume-')&&page.includes('银杏狐'),'No animal fitting room in this version');
mkdirSync(base,{recursive:true});
const dir=mkdtempSync(join(base,'run-'));
console.log('Animal looks',version,sha256,dir);
const write=(name,data)=>writeFileSync(join(dir,name),data);
write('test.html',pack(page));write('steps.txt',commands.join('\n')+'\n');
const proc=spawnSync(host,['test.html','steps.txt','1440','810','profile'],{
  cwd:dir,encoding:'utf8',windowsHide:true,timeout:260000,maxBuffer:6*1024*1024
});
const text=proc.stdout||'',lines=text.trim().split(/\r?\n/);
write('host.log',text+'\n'+(proc.stderr||'')+'\n'+(proc.error?.message||''));
const rows=lines.filter(s=>s.startsWith('{')).map(s=>JSON.parse(s));
const photos=rows.filter(o=>o.photo),summary=rows.find(o=>o.summary);
const errors=[];
for(const [i,r] of photos.entries()){
  const p=plan[i];
  if(!p||r.photo!==p.name){errors.push('Unexpected capture '+r.photo);continue}
  try{
    const png=readFileSync(join(dir,p.name+'.png'));
    assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],p.screen);
    assert.deepEqual(r.screen,p.screen);
    r.sha256=hash(png);
    assert(png.length>4096,'Empty image')
  }catch(e){errors.push(p.name+' '+e.message)}
}
write('report.json',JSON.stringify({version,sha256,status:proc.status,photos,summary,errors},null,2));
assert.equal(proc.status,0,proc.error?.message||proc.stderr||text.slice(-950));
assert.deepEqual(JSON.parse(lines[0]).slice(1),[true,1440,810,[]],'Startup');
assert.equal(lines.at(-1),'Check [[],0]','WebView faults or requests');
assert.deepEqual(photos.map(o=>o.photo),plan.map(o=>o.name));
assert.deepEqual(errors,[]);
assert(summary?.checks>0,'Missing measurements');
assert.deepEqual(summary.issues,[]);
assert(!summary.stopped);
console.log('PASS',summary.checks,'checks',photos.length,'captures',dir);
