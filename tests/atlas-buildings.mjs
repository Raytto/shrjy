// Offline WebView2 exercise. Only the disposable copy exposes atlas counters.
import {build,pack,unpack} from '../build.mjs';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
function exercise(){
 capturing=true;soundOn=false;
 const built=()=>[...CDRoads.tiles.values()].filter(t=>t.built).length;
 let initial=0,begin;
 window.openRoofTest=()=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);
   openAtlas();
   initial=built();return {initial}
 };
 window.roofView=(name,x,z,s)=>{
   begin=performance.now();window.roofFrames=[];
   atlasView.center(x,z,s);
   return {name,scale:atlasView.view.s}
 };
 window.roofRead=(name)=>{
   const elapsed=Math.round(performance.now()-begin),frames=window.roofFrames.slice(),t=performance.now();
   atlasView.draw();
   const warm=Math.round(performance.now()-t);
   window.sampleTerrain=true;atlasView.draw();window.sampleTerrain=false;
   const pixels=window.rawTerrain.data;
   let outer=0,park=0;
   for(let i=0;i<pixels.length;i+=4){
     const color=(pixels[i]<<16)|(pixels[i+1]<<8)|pixels[i+2];
     if(color===0x778e99)outer++;
     if(color===0x78919d||color===0x9dadb4||color===0xd89c3a)park++;
   }
   const {x,z,w,h,s}=atlasView.view;
   return {name,outer,park,initial,built:built(),paths:CDRoads.inkCount(),alpha:cityRoofOpacity(s),elapsed,warm,
     coldFrames:frames.length,max:Math.round(Math.max(...frames)),x,z,w,h,s,pending:atlasView.roofPending,gate}
 };
 window.roofExit=()=>{closeCityView();resumeGame();return {trim:CDRoads.inkCount()}}
}
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'atlas-roofs-'));
const host=resolve(process.env.SHRJY_QA_HOST||process.argv[2]);
let html=unpack(build()).replace('holes,drawMap,trimInk,names,','holes,drawMap,inkCount:()=>remoteInk.size,trimInk,names,')
 .replace('return {set,zoom,draw,dispose,center,fitAll,','return {get roofPending(){return !!frameId},set,zoom,draw,dispose,center,fitAll,')
 .replace("g.fillStyle=s<.14?'#051b2b40'", "if(window.sampleTerrain)window.rawTerrain=g.getImageData(0,0,g.canvas.width,g.canvas.height);g.fillStyle=s<.14?'#051b2b40'")
 .replace('terrain();CDRoads.names(g,x,z,s,w,h);','const startRoof=performance.now();terrain();window.roofFrames?.push(performance.now()-startRoof);CDRoads.names(g,x,z,s,w,h);');
const end=html.lastIndexOf('})();</script>');
assert.ok(end>0);
const views=[['junction',-400,-5640,.093],['wide',-400,-5640,.041],['station',-530,-15740,.15],['south',-2050,3190,.15],
 ['inner',200,-12350,.087],['park',-260,300,.15],['farEast',8500,2400,.22],['close',-2000,2890,1.7],['fade',-1000,-6500,.07]];
const steps=['openRoofTest()',...views.flatMap(([name,x,z,s])=>['roofView("'+name+'",'+x+','+z+','+s+')',':until !atlasViewBusy()', 'roofRead("'+name+'")',':grab '+name+'.png']),'roofExit()'];
writeFileSync(join(dir,'test.html'),pack(html.slice(0,end)+'('+exercise+')();window.atlasViewBusy=()=>atlasView.roofPending;\n'+html.slice(end)));
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
const proc=spawnSync(host,['test.html','steps.txt',process.argv[3]||'1152',process.argv[4]||'648','profile'],{encoding:'utf8',cwd:dir,windowsHide:true,timeout:300000,maxBuffer:4*1024*1024});
writeFileSync(join(dir,'host.log'),proc.stdout+'\n'+proc.stderr);
console.log('ROOFS',dir,proc.status);
if(proc.error)throw proc.error;
assert.equal(proc.status,0,(proc.stdout+' '+proc.stderr).slice(-820));
assert.match(proc.stdout,/Check \[\[\],/);
const rows=proc.stdout.split(/\r?\n/).filter(s=>s.startsWith('{')).map(s=>JSON.parse(s));
const proofs=rows.filter(p=>p.gate);
assert.equal(proofs.length,views.length);
for(const p of proofs){
 console.log('LOD',p.name,p.outer,p.park,p.alpha,p.coldFrames,p.warm,p.elapsed,p.paths);
 assert.equal(p.built,p.initial);assert.equal(p.gate,'map');assert.equal(p.pending,false);
 if(p.name==='wide')assert.ok(p.alpha===0&&p.outer<10&&p.park<15);
 if(['station','south','inner','junction','close'].includes(p.name))assert.ok(p.outer>70,p.name);
 if(p.name==='park')assert.ok(p.park>100);
 if(p.name==='fade')assert.ok(Math.abs(p.alpha-.5)<.001)
}
assert.ok(rows.at(-1).trim<=192);
console.log('ROOFS PASS',proofs.length)
