// Exercise the real single-player interaction and deferred floor solver at
// every adjusted 2 m-grid building. Run with the normal preview host.
import {mkdtempSync,mkdirSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import prior from '../hosting/online/courtyard-prior.mjs';
import {bays} from '../hosting/online/transit-map.mjs';
import {build,pack,unpack} from '../build.mjs';

const root=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'courtyard');
mkdirSync(root,{recursive:true});
const dir=mkdtempSync(join(root,'roundtrip-'));
const yards=bays.filter(r=>prior.has(r[0]));
const neutral=bays.filter(([id])=>id>=1213&&id<=1224||id>=1312&&id<=1316);
assert.equal(yards.length,190);
assert.equal(neutral.length,17);
assert.equal(neutral.reduce((a,q)=>a+q[8].length,0),104);
const list=yards.concat(neutral);
const lab=()=>{
 capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);
 guard.touring=true;guard.nextIn=null;guard.learn=false;
 modeCam=0;mouseMode=false;
 const go=()=>{
  for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code:'KeyE',bubbles:true,cancelable:true}))
 };
 const err=(yes,why)=>{if(!yes)throw Error(why)};
 const test=([id,i,first,x,z,px,pz,a,ys,ls])=>{
  const b=houses[id];
  const close=(p,q)=>abs(p-q)<.0002;
  let floors=0,moves=0;
  try{
   err(b?.framePlan,'address');
   if(id>=1213&&id<=1224||id>=1312&&id<=1316){
     err(b.unmarked&&b.name===(id<=1224?'办公楼':'楼房'),'generic building type');
     err(!!b.framePlan.office===(id<=1224),'interior plan type')
   }
   Object.assign(player,{x:px,y:ys[0]+.008,z:pz,a:a+PI,p:-.27,vy:0,vx:0,vz:0,ground:true,swim:false,fly:false,depth:null});
   Interior.prime(player,0);
   const panel=level=>{
     const p=parkLiftNear(),near=nearestStop();
     err(p&&p.b===b&&p.level===level&&p.shaft===b.framePlan.stairs[i],'panel '+level+' '+p?.b.name);
     err(close(p.x,x)&&close(p.z,z),'shaft coordinates');
     err(near===p,'priority '+near?.kind);
     return p
   };
   const board=(level,t)=>{
     const p=panel(level);
     err(!gate&&!paused,'blocked');
     go();
     err(gate==='parkLift','E at '+level+' '+gate);
     if(b.unmarked)err($('sheet').querySelector('.liftBox h2').textContent.includes(b.name),'lift label');
     const buttons=$('sheet').querySelectorAll('[data-elev]');
     err(buttons.length===ys.length&&buttons[level-first].disabled,'buttons');
     err(!buttons[t].disabled,'disabled '+t+' '+buttons[t].innerText);
     buttons[t].click();
     err(!gate&&!paused,'travel '+($('sheet').querySelector('.notice')?.textContent||''));
     Interior.prime(player,0);
     err(close(player.x,px)&&close(player.z,pz)&&abs(player.y-ys[t])<.06,'arrival '+t);
     err(!obAt(player.x,player.y+.02,player.z,.321,1.72,.382),'arrival collision');
     player.a+=PI;
     moves++
   };
   board(first,ys.length-1);
   board(first+ys.length-1,0);
   const plan=Interior.stops(panel(first));
   err(plan.length===ys.length,'stops');
   for(let k=0;k<plan.length;k++){
     const q=Interior.resolveStop(plan[k]),why=parkLiftFault(q);
     err(!why,k+' '+why);
     err(q.level===first+k&&close(q.px,px)&&close(q.pz,pz)&&close(q.py,ys[k])&&
       q.o.interior.a.l+1===ls[k],'address '+k);
     floors++
   }
   return [id,floors,moves]
  }catch(e){
   if(gate)closeSheet(false);
   return [id,floors,moves,b?.name,e.message]
  }
 };
 window.batch=b=>{
  const entries=b.map(test);
  viewCamera(.02);display(.02);
  return {entries,gl:renderer.getContext().getError(),gate,paused}
 };
 return {ready:!gate&&!paused&&!Online.active}
};
const world=unpack(build()),end='\n})();</script>',hash=createHash('sha256').update(world).digest('hex');
const html=world.replace(end,()=>'\nwindow.prepareYards='+lab+';\n'+end);
assert.notEqual(world,html);
const page=join(dir,'yards.html'),steps=join(dir,'run.txt'),cmd=['prepareYards()'];
for(let i=0;i<list.length;i+=10)cmd.push('batch('+JSON.stringify(list.slice(i,i+10))+')');
writeFileSync(page,pack(html));writeFileSync(steps,cmd.join('\n'));
console.log(dir,hash.slice(0,16));
const r=spawnSync(resolve(process.argv[2]||'tools/film/previewHost.exe'),[page,steps,'1096','652',join(dir,'profile')],{
 cwd:dir,encoding:'utf8',windowsHide:true,timeout:240000,maxBuffer:8e6
});
writeFileSync(join(dir,'host.log'),(r.stdout||'')+(r.stderr||''));
if(r.error)throw r.error;
assert.equal(r.status,0,r.stderr);
const lines=r.stdout.trim().split(/\r?\n/);
assert.equal(lines.pop(),'Check [[],0]');
assert(JSON.parse(lines.shift())[1]);
const batches=lines.map(s=>JSON.parse(s));
assert(batches.shift().ready);
const rows=batches.flatMap(b=>b.entries);
writeFileSync(join(dir,'results.json'),JSON.stringify({hash,batches}));
assert(batches.every(b=>!b.gl&&!b.paused&&!b.gate));
const failed=rows.filter(q=>q?.length!==3);
console.log('failures',failed.length,JSON.stringify(failed.slice(0,4)));
assert.equal(failed.length,0);
assert.equal(rows.length,list.length);
assert.equal(new Set(rows.map(r=>r[0])).size,207);
assert.equal(rows.reduce((s,r)=>s+r[1],0),list.reduce((s,r)=>s+r[8].length,0));
assert(rows.every(q=>q[2]===2));
console.log('PASS',rows.length,'round trips,',rows.reduce((s,r)=>s+r[1],0),'clear landings');
