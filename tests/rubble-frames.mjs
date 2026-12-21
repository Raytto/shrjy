// Local WebView2 stress and parity check. The pair of near-simultaneous
// shots corresponds to the challenge camera in clarity-proof.mjs. A second
// case hits several nearby structures before the first debris has settled.
import {build,pack,unpack} from '../build.mjs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdtempSync,writeFileSync,mkdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const files=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'rubble');
mkdirSync(files,{recursive:true});
const dir=mkdtempSync(join(files,'frames-'));
console.log(dir);
function exercise(){
 capturing=true;soundOn=false;
 const full=obAt;
 window.trial=(tier,multi,audit)=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);
   setHour(16,true);BasinRain.choose(1);adjustBudget(tier,'test',true);
   Object.assign(player,multi?{x:-43,y:1,z:61,a:.72,p:.04,fly:false}:
     {x:-165.18,y:.08,z:191.83,a:1.15,p:.12,fly:false});
   viewCamera(.01);seed=9851;display(.016);
   const rows=[],marks=[],delta=.02;
   let checked=0,n=0,hits=0,cache=0,peak=0,impact=0;
   // Compare actual objects returned by the optimized and unfiltered
   // broad phases. A boolean comparison alone would miss a wrong first hit.
   if(audit)obAt=function(x,y,z,r,h,step,car,query){
     const result=full(x,y,z,r,h,step,car,query);
     if(query&&query!==region&&(!(++n%7)||result)){
       const match=full(x,y,z,r,h,step,car);
       if(match!==result)throw Error(['contact mismatch',x,y,z,r,result?.type,match?.type].join(' '));
       checked++;if(match)hits++
     }
     return result
   };
   function blast(x,y,z,r){
     const a=performance.now();
     strain(V(x,y,z),r,12.3,false);impact+=performance.now()-a
   }
   try{
     if(!multi){blast(-148,8,178,6.45);blast(-148,5,185,5)}
     else{blast(-23,3.8,38,14);blast(-38,4,43,6.7)}
     for(let i=0;i<230;i++){
       if(multi&&i===12)blast(-19,4,57,8.4);
       if(multi&&i===31)blast(-31,1,31,6.45);
       sim+=delta;Interior.flush();updateFalls(delta);
       const a=performance.now();runDebris(delta);rows.push(performance.now()-a);
       runEffects(delta);Streetscape.tick(delta);RubbleNet.tick(delta);
       peak=max(peak,rubble.length);
       if(i%40===39||i===229){
         const bytes=rubble.reduce((s,o)=>s+(o.cap?.data?.byteLength||0),0);
         cache=max(cache,bytes);
         let score=0;
         for(const b of rubble)score+=b.x+.91*b.y+1.49*b.z+3.31*b.vy;
         if(!Number.isFinite(score))throw Error('non-finite body');
         marks.push([i+1,rubble.length,rubble.filter(b=>b.rest).length,+score.toFixed(3),bytes])
       }
     }
     display(.016);
   }finally{obAt=full}
   rows.sort((a,b)=>a-b);
   return {tier,multi,audit,peak,cap:budget.debris,checked,hits,cache,impact:round(impact),
     mean:+(rows.reduce((a,b)=>a+b)/rows.length).toFixed(2),p90:+rows[floor(rows.length*.9)].toFixed(2),
     marks,gl:renderer.getContext().getError()}
 }
}
const html=unpack(build()).replace('\n})();</script>',()=>'\n('+exercise+')();\n})();</script>');
const page=join(dir,'run.html'),steps=join(dir,'steps.txt'),commands=[];
for(const [tier,multi,audit] of [[4,false,false],[0,true,false],[6,true,false],[0,true,true],[4,false,true],[6,true,true]])
  commands.push('trial('+[tier,multi,audit].join(',')+')');
writeFileSync(page,pack(html));writeFileSync(steps,commands.join('\n'));
const run=spawnSync(process.argv[2],[page,steps,'1280','720',join(dir,'profile')],{encoding:'utf8',windowsHide:true,timeout:210000,maxBuffer:3e6});
writeFileSync(join(dir,'log.txt'),run.stdout+'\n'+run.stderr);
if(run.error)throw run.error;
assert.equal(run.status,0,run.stderr+' '+run.stdout.slice(-530));
const raw=run.stdout.trim().split(/\r?\n/);
assert.equal(raw.pop(),'Check [[],0]');
const rows=raw.slice(1).map(JSON.parse);
assert.equal(rows.length,commands.length);
let total=0,hits=0;
for(const r of rows){
  assert.ok(!r.gl&&r.peak>100&&r.peak<=r.cap&&r.cache<32*1024**2,JSON.stringify(r));
  if(r.audit){
    assert.ok(r.checked>500&&r.hits);
    total+=r.checked;hits+=r.hits
  }else console.log(JSON.stringify({...r,marks:undefined}))
}
console.log('PASS loose bodies, sparse piles and exact collision parity',JSON.stringify({total,hits}));
