// node tests/city-life.mjs <previewHost.exe> [visits|day|seated|rain|office|stalls|neighbors|sugar|bench] [width] [height] [en] [--html=game.html --sha256=...]
import {build,unpack,pack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {parseArgs} from 'node:util';
import assert from 'node:assert/strict';
const {positionals,values}=parseArgs({allowPositionals:true,options:{html:{type:'string'},sha256:{type:'string'}}});
const [host='tools/film/previewHost.exe',act='visits',w='1600',h='900',locale]=positionals;
const frozen=values.html!==undefined;
assert.equal(frozen,values.sha256!==undefined,'Use --html and --sha256 together');
const source=frozen?readFileSync(resolve(values.html)):build();
const digest=createHash('sha256').update(source).digest('hex');
if(frozen){
 assert.equal(digest,values.sha256.toLowerCase(),'Frozen HTML SHA-256 mismatch');
 console.log('Frozen HTML',resolve(values.html),digest)
}
const root=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'street');
mkdirSync(root,{recursive:true});
const dir=mkdtempSync(join(root,act+'-')),file=join(dir,'world.html'),plan=join(dir,'steps.txt');
const game=unpack(source.toString('utf8')),end='\n})();</script>';
const stage=readFileSync(new URL('./city-life-stage.js',import.meta.url),'utf8');
const page=game.replace(end,()=>stage+end);
assert.notEqual(page,game);
const scripts=['streetLab.start('+(locale==='en')+')'];
const snap=(call,name)=>{
  scripts.push('streetLab.'+call);
  if(name)scripts.push(':wait 100',':grab '+name+'.png')
};
const seated=()=>{
 snap("region('park')");snap('first()');snap('seat()','tea');
 snap('slide(true)','left');snap('slide(false)','right');
 if(act==='seated')snap('standWeather()','held');else snap('release()')
};
const stalls=()=>{
 snap('market()','small-alley');snap("cake('start')",'pan');snap("cake('good')",'ready');
 snap("cake('early')",'early');snap("cake('burnt')",'burnt');snap("cake('leave')");
 snap('sweet()','sugar');snap('sweetEnd()','painted')
};
const office=()=>{
 snap('menus(true)','pitch');snap("response('pitch')",'pitch-reply');snap('menus(false)','order');snap("response('order')",'order-reply');
 snap('plant()','plant');snap("response('rumor')",'tape');
 snap('chair()','chair');snap('chair(true)','reserved');snap("response('plantSeat')",'reservation-reply');snap('night()','night')
};
switch(act){
 case 'market':
   for(const k of ['tiles','cake'])for(let i=0;i<4;i++)snap("packUp('"+k+"',"+i+")",k+i);
   break;
 case 'neighbors':
   snap("region('park')");snap('first()');snap('neighborSeat(1)','sun');
   snap('release()');snap('market()');snap('neighborCake(0)','griddle');
   snap('nextCake()','ready');break;
 case 'visits':
   snap("region('park')");snap('first()');
   snap("scene('tent',3.85,-.142,-.204)",'tent');
   snap("scene('mat',3.92,.015,-.245)",'mat');
   snap("scene('work',3.76,.019,-.203)",'work');
   snap('seat()','tea');snap('slide(true)','left');snap('slide(false)','right');snap('release()');
   stalls();office();snap('rain()','rain');break;
 case 'seated':seated();break;
 case 'bench':
   snap("region('park')");snap('seat()');
   for(const phase of ['center','left','right','third','back'])
     snap("benchTurn('"+phase+"',"+(+w<950)+")",phase);
   snap('slide(true)','shuffle');snap('slide(false)');snap('release()','exit');break;
 case 'rain':
   snap("region('river')");snap("scene('river',4.05,.13,-.186)",'river');
   snap("region('lake')",'lake');snap('rain()','rain');break;
 case 'stalls':stalls();break;
 case 'sugar':
   snap("region('alley')");snap('dragon('+(+w<950?'1,true':'0,false')+')','wheel');
   for(const phase of ['line','trace','complete','pass','hand'])snap("sugarAt('"+phase+"')",phase);
   snap('sugarBack()','follow');snap('sugarEat()','eaten');break;
 case 'office':office();break;
 case 'day':
   snap('daySetup()','05-dawn');
   for(let i=1;i<=24;i++){
     const hour=(i+5)%24;
     snap('advance(15)',[6,8,13,18,20,21,22,0,3,5].includes(hour)?String(hour).padStart(2,'0')+'-light':null)
   }
   snap('finishDay()');break;
 default:throw Error('unknown act '+act)
}
scripts.push('streetLab.result()');
writeFileSync(file,pack(page));writeFileSync(plan,scripts.join('\n'));
const hash=createHash('sha256').update(game).digest('hex');
console.log(dir,'source',hash.slice(0,16));
const run=spawnSync(resolve(host),[file,plan,w,h,join(dir,'profile')],{cwd:dir,windowsHide:true,encoding:'utf8',maxBuffer:8e6,timeout:480000});
writeFileSync(join(dir,'host.log'),(run.stdout||'')+(run.stderr||''));
if(run.error)throw run.error;
assert.equal(run.status,0,run.stderr);
const lines=run.stdout.trim().split(/\r?\n/);
assert.equal(lines.pop(),'Check [[],0]');
const title=JSON.parse(lines.shift());
assert(title[1]&&title[2]===+w&&title[3]===+h&&!title[4].length);
const output=lines.map(s=>JSON.parse(s));
const fail=output.filter(s=>typeof s==='string'&&s.startsWith('ERROR'));
if(fail.length){
 for(const s of fail.slice(0,6))console.log(s.split('\n')[0]);
 throw Error(fail[0].split('\n')[0])
}
const a=output.find(s=>s?.end===true);
assert.ok(a&&!a.gl&&!a.paused&&!a.gate);
writeFileSync(join(dir,'summary.json'),JSON.stringify({hash,sourceSha256:digest,...a},null,1));
if(act!=='day'&&act!=='rain'&&act!=='market')assert(a.actions.length>1);
for(const shot of a.shots){
 assert.equal(shot.gl,0,shot.name);
 console.log(shot.name,shot.sim,shot.groups.length,shot.season,shot.action||'-',shot.text||'-')
}
if(act==='day')console.log('clock',JSON.stringify({...a.stats.day,times:undefined}));
console.log('PASS',act,w,h,locale||'zh',a.total,'samples',a.actions.length,'key transitions',a.heard.length,'heard');
