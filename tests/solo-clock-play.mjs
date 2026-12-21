// node tests/solo-clock-play.mjs <previewHost.exe> --html=game.html --sha256=<digest> [--touch] [--en]
// --preflight parses the bridge and plan only. No game build, WebView or output files.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdirSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {parseArgs} from 'node:util';
import {Script} from 'node:vm';
import {pack,unpack} from '../build.mjs';

const {values,positionals}=parseArgs({allowPositionals:true,options:{
 html:{type:'string'},sha256:{type:'string'},touch:{type:'boolean',default:false},
 en:{type:'boolean',default:false},preflight:{type:'boolean'}
}});
const {touch,en}=values,screen=touch?[844,390]:[1440,810],mode=(touch?'touch':'pc')+(en?'-en':'-zh');
const js=readFileSync(new URL('./solo-clock-play.js',import.meta.url),'utf8');
const bridge='\nwindow.clockPlay=('+js.trim()+')('+JSON.stringify({touch,en})+');';
new Script(bridge,{filename:'solo-clock-play-injection.js'});

const calls=[],photos=[],steps=[];
function go(method,...args){
 calls.push(method);
 const command='window.clockPlay(...'+JSON.stringify([method,...args])+')';
 new Script(command);
 steps.push(command)
}
function wait(ms){steps.push(':wait '+ms)}
function photo(name){
 wait(120);go('photo',name);steps.push(':grab '+name+'.png');photos.push(name)
}
function home(){go('phone');wait(475)}
function settings(){home();go('settings');wait(150)}
function jump(t,day,frozen,preview){
 go('select',t,day);if(preview)photo(preview);
 go('apply',t,frozen)
}
function leave(){go('close');wait(410)}
go('init');wait(200);settings();
go('cancel');jump(616,'today',false);go('freeze',true);
jump(689,'today',true,'today');photo('fixed');leave();
home();go('tap','[data-app=work]');wait(280);go('tap','[data-app=jobs]');wait(200);
go('parcel');wait(410);go('campus');photo('before-bell');
settings();jump(690,'today',true);leave();go('event',true);photo('bell');
go('protect');photo('protected');
settings();jump(694,'today',true);go('event',true);jump(839,'today',true);go('event',true);
jump(840,'today',true);leave();go('event',false);go('damage');
settings();jump(690,'tomorrow',true,'tomorrow');leave();go('event',false);photo('cancelled');
go('repair');settings();jump(760,'today',true);leave();go('event',false);photo('repaired-same-day');
settings();jump(690,'tomorrow',true);leave();go('event',true);photo('reopened');
settings();go('freeze',false);leave();go('finish');

assert.equal(!!values.html,!!values.sha256,'Use --html and --sha256 together');
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const input=values.html&&readFileSync(resolve(values.html));
const sha256=input&&digest(input);
if(input)assert.equal(sha256,values.sha256.toLowerCase(),'Frozen HTML SHA-256 mismatch');
if(values.preflight){
 console.log('Clock fixture syntax only',mode,calls.length,'commands',photos.length,'planned photos',sha256||'no game loaded');
 process.exit(0)
}
assert(input&&positionals.length===1&&process.env.CWW_JOB_RUNTIME,'Need previewHost.exe, --html, --sha256 and CWW_JOB_RUNTIME');
const page=unpack(input.toString('utf8')),end='\n})();</script>',work='function soloWork(id){';
const version=page.match(/id="gameVersion"[^>]*>V(\d+\.\d+\.\d+)</)?.[1];
assert(version&&page.includes('soloClockHour')&&page.includes('const SoloClock='),'Expected phone clock in frozen game');
assert.equal(page.split(end).length,2,'Expected one game closure');
assert.equal(page.split(work).length,2,'Expected one solo work closure');
// This read-only getter makes the job timestamps observable without changing game actions.
const fixture=page.replace(work,()=> 'window.clockShift=()=>workShift;\n'+work).replace(end,()=>bridge+end);
const base=join(process.env.CWW_JOB_RUNTIME,'solo-clock-play');
mkdirSync(base,{recursive:true});
const dir=mkdtempSync(join(base,mode+'-')),save=(name,data)=>writeFileSync(join(dir,name),data);
console.log('Clock',version,mode,sha256,dir);
save('game.html',pack(fixture));save('steps.txt',steps.join('\n')+'\n');
const run=spawnSync(resolve(positionals[0]),['game.html','steps.txt',...screen.map(String),'profile'],{
 cwd:dir,windowsHide:true,encoding:'utf8',timeout:170000,maxBuffer:4*1024*1024
});
const raw=run.stdout||'',lines=raw.trim().split(/\r?\n/);
save('host.log',raw+'\n'+(run.stderr||'')+'\n'+(run.error?.message||''));
const receipt={version,mode,screen,sha256,status:run.status,rows:[],captures:[],verified:false};
try{
 const rows=receipt.rows;
 for(const s of lines)if(s.startsWith('{'))rows.push(JSON.parse(s));
 const bad=rows.find(row=>row.error);
 if(bad)throw Error(bad.step+' '+bad.error);
 assert.equal(run.status,0,run.error?.message||run.stderr||raw.slice(-640));
 const [title,ready,w,h,errors]=JSON.parse(lines[0]);
 assert(title&&ready&&!errors.length,'Startup failed');assert.deepEqual([w,h],screen);
 assert.equal(lines.at(-1),'Check [[],0]','Unexpected requests or page errors');
 assert.deepEqual(rows.map(r=>r.step),calls);
 assert.deepEqual(rows.filter(r=>r.photo).map(r=>r.photo),photos);
 for(const photo of photos){
   const b=readFileSync(join(dir,photo+'.png'));
   assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
   assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20)],screen,photo);
   receipt.captures.push({photo,sha256:digest(b)})
 }
 assert.deepEqual(rows.filter(r=>r.step==='apply').map(r=>r.time),['10:16','11:29','11:30','11:34','13:59','14:00','11:30','12:40','11:30']);
 assert.deepEqual(rows.filter(r=>r.step==='event').map(r=>r.students),[320,320,320,0,0,0,320]);
 assert.equal(rows.at(-1)?.step,'finish');
 receipt.verified=true
}catch(e){
 receipt.failure=e.message;
 throw e
}finally{
 save('report.json',JSON.stringify(receipt,null,2))
}
console.log('PASS solo clock',mode,receipt.rows.at(-1).checks,'checks',photos.length,'photos',dir);
