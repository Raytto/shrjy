// Cold station, real rAF with fixed 1/30 s game steps. The fixture places
// one pedestrian in front of a street entrance, then uses actual key events.
// No underground position, camera or station state is injected.
import {build,pack,unpack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {writeFileSync,mkdtempSync} from 'node:fs';
import assert from 'node:assert/strict';
const rt=process.env.CWW_JOB_RUNTIME,folder=mkdtempSync(join(rt,'metro-continuity-'));
const marker=join(folder,'walk.txt'),page=join(folder,'game.html');
const follow=!process.argv.includes('--first');
function probe(follow,diagnose,fence){
 capturing=true;soundOn=false;
 const key=(code,on=true)=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 let previous=0,anchor,seen=0,sample=[],last,stage='setup',outbound=false,parts;
 let pans=0;
 // Optional attribution run only. Never mix these deliberately synchronous
 // readbacks with the normal frame distributions or ship them in the game.
 const pixel=new Uint8Array(4);
 function drain(at){
   const i=sample.length;
   if(!fence||!(i>=43&&i<56||i>=611&&i<621))return;
   const gl=renderer.getContext(),begin=performance.now();
   gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
   parts[at]=(parts[at]||0)+performance.now()-begin
 }
 function panCheck(){
   const a=player.a;
   const move=(type,x)=>canvas.dispatchEvent(new MouseEvent(type,{clientX:x,clientY:230,bubbles:true}));
   move('mouseenter',440);move('mousemove',458);
   if(abs(ang(a,player.a))<.001)throw Error('lost mouse control '+stage);
   move('mousemove',440);
   if(abs(ang(a,player.a))>.00001)throw Error('look did not return '+stage);
   pans++
 }
 function timer(name,fn){
   return function(...args){
     const start=performance.now();
     try{return fn.apply(this,args)}
     finally{
       if(parts)parts[name]=(parts[name]||0)+performance.now()-start;
       if(name==='main'||name==='ui')drain(name+'Drain')
     }
   }
 }
 function begin(){
   leaveLook(false);resumeUnlocked();guard.touring=true;guard.learn=false;guard.nextIn=1800;
   paused=hudPause=mutedUI=false;setHour(13.25,true);BasinRain.choose(1);adjustBudget(3,'metro continuous',true);
   followBack=follow;restorePerspective();
   const e=MetroMap.stops[3].exits[2],x=e.x-7.7*sin(e.a),z=e.z+7.7*cos(e.a);
   Object.assign(player,{x,z,a:e.a,y:terrainDeck(x,z)+.045,p:-.105,ground:true,swim:false,fly:false,vx:0,vy:0,vz:0});
   for(let i=0;i<55;i++){CDRoads.update(x,z,2);if(!CDRoads.stats().queued)break}
   CDPlaces.update(x,z,2);
   anchor=[scene,camera,player,canvas,$('hud'),$('map'),$('battle')];
   simulate=timer('sim',simulate);populateView=timer('scene',populateView);
   drawInterface=timer('ui',drawInterface);render=timer('render',render);
   shadowPass=timer('shadow',shadowPass);reflectionPass=timer('reflection',reflectionPass);cameraPass=timer('main',cameraPass);
   if(diagnose){
     fineEdges.begin=timer('resolveBegin',fineEdges.begin);fineEdges.apply=timer('resolveEnd',fineEdges.apply);
     renderer.render=timer('draw',renderer.render);renderer.clear=timer('clear',renderer.clear);
     renderer.setRenderTarget=timer('target',renderer.setRenderTarget);
     renderer.copyFramebufferToTexture=timer('copyFrame',renderer.copyFramebufferToTexture);
     renderer.copyTextureToTexture=timer('copyTex',renderer.copyTextureToTexture);
     const gl=renderer.getContext();
     for(const name of ['getParameter','texSubImage2D','texImage2D','compileShader','linkProgram','getProgramParameter','getShaderParameter','getUniformLocation','getAttribLocation','copyTexSubImage2D','blitFramebuffer']){
       if(gl[name])gl[name]=timer(name,gl[name])
     }
   }
   Subway.paint=timer('metroUI',Subway.paint);Subway.prepare=timer('actors',Subway.prepare);
   MetroArt.peek=timer('station',MetroArt.peek);Subway.walk=timer('entry',Subway.walk);
   Subway.step=timer('motion',Subway.step);
   key('ShiftLeft');key('KeyW');
   requestAnimationFrame(tick);return {armed,unlockedChoice,modeCam}
 }
 function tick(t){
   try{
     const start=performance.now();
     parts={};
     drain('before');
     if(diagnose)parts.AA=fineEdges.active;
     stepGame(1/30);
     if(diagnose&&Subway.active()){
       parts.hidden=+$('metroPanel').hidden;
       parts.btn=+!$('metroGate').disabled;
       parts.root=+document.body.classList.contains('underground')
     }
     const ms=performance.now()-start,s=Subway.locateFloor(),art=MetroArt.stats();
     const zone=s?.zone||'surface';
     if(zone!==stage){stage=zone;seen=0;panCheck()}
     const x=player.x,y=player.y,z=player.z,eye=camera.position;
     const delta=last?hypot(x-last.x,y-last.y,z-last.z):0,boom=last?eye.distanceTo(last.eye):0;
     if([scene,camera,player,canvas,$('hud'),$('map'),$('battle')].some((el,i)=>el!==anchor[i]))throw Error('street object changed');
     if(!unlockedChoice||cursorPanel||!armed||!$('sheet').hidden||!$('splash').hidden||$('releaseGuide').dataset.captured!=='compatible')throw Error('lost compatibility controls');
     if(modeCam!==Number(follow)||$('battle').hidden)throw Error('changed HUD or view');
     if(s&&!art.attached)throw Error('detached station');
     if(s&&s.z> -49&&art.phase!==5)throw Error('unready island');
     if(!Number.isFinite(delta+boom+eye.x+eye.y+eye.z)||sample.length>980)throw Error('invalid state or path blocked');
     sample.push([zone,s?.z,art.phase,ms,previous?t-previous:0,delta,boom,eye.x,eye.y,eye.z,parts]);
     last={x,y,z,eye:eye.clone()};previous=t;seen++;
     if(!outbound&&s?.zone==='platform'&&s.z>=-16){
       key('KeyW',false);key('KeyS');outbound=true;
     }
     if(outbound&&!s&&seen>5){
       key('KeyS',false);key('ShiftLeft',false);
       const near=Subway.near();
       if(near?.i!==3||near?.j!==2)throw Error('different gate');
       window.footSamples={sample,modeCam,unlockedChoice,pans,runSpeed:footPace(true),gl:renderer.getContext().getError()};
       return
     }
     requestAnimationFrame(tick)
   }catch(e){window.footSamples={error:String(e.stack),sample}}
 }
 return {begin,get stage(){return stage}}
}
const gateFlags=[follow,process.argv.includes('--diagnose'),process.argv.includes('--fence')];
let raw=unpack(build()).replace(/\n\}\)\(\);<\/script>/,m=>'\nwindow.walkProof=('+probe.toString()+')('+gateFlags.join(',')+');'+m);
const script=['walkProof.begin()',...['stairs','gates','platform','gates','stairs'].map(z=>':until window.footSamples||walkProof.stage==="'+z+'"'),
 ':until window.footSamples','window.footSamples'];
writeFileSync(page,pack(raw));writeFileSync(marker,script.join('\n'));console.log(folder);
const host=process.env.SHRJY_QA_HOST||join(rt,'host','previewHost.exe');
const run=spawnSync(host,[page,marker,'1024','576',join(folder,'profile')],{encoding:'utf8',windowsHide:true,cwd:folder,timeout:155000,maxBuffer:9000000});
writeFileSync(join(folder,'run.log'),run.stdout+'\n'+run.stderr);
assert.equal(run.status,0,run.stdout.slice(-480)||run.stderr.slice(-280));
const row=run.stdout.split(/\r?\n/).find(x=>x.includes('"sample"'));
assert(row,run.stdout.slice(0,420));
const result=JSON.parse(row),data=result.sample;assert(!result.error,result.error);
assert.equal(result.gl,0);assert.equal(result.modeCam,Number(follow));assert(result.unlockedChoice);assert(result.pans>=17);
assert.deepEqual([...new Set(data.map(q=>q[0]))],['surface','entry','stairs','security','tickets','gates','hall','down','platform']);
const fixed=v=>Math.round(v*1000)/1000;
const distribution=(rows,id)=>{
  const a=rows.map(q=>q[id]).sort((x,y)=>x-y);
  return [.5,.95,.99,1].map(f=>fixed(a[Math.floor((a.length-1)*f)]))
};
const samples=data.slice(2),summary={
 options:process.argv.slice(2),
 startup:data.slice(0,2).map(q=>q.slice(3,5).map(fixed)),
 count:samples.length,render:distribution(samples,3),interval:distribution(samples,4),
 through:distribution(samples.filter(q=>q[0]!=='surface'),4),
 stalls:samples.flatMap((q,i)=>q[4]>33.8?[[i+2,q[0],fixed(q[4])]]:[]),
 body:distribution(samples,5),camera:distribution(samples,6),
 phases:samples.filter((q,i)=>i&&q[2]!==samples[i-1][2]).map(q=>q.slice(0,5)),
 mouth:samples.filter(q=>q[0]==='entry').reduce((a,q)=>Math.max(a,q[6]),0),
 longest:samples.toSorted((a,b)=>b[6]-a[6]).slice(0,4).map(q=>[q[0],...q.slice(1,7).map(fixed)])
};
writeFileSync(join(folder,'summary.json'),JSON.stringify(summary,null,2));
console.log(JSON.stringify(summary));
// 30 Hz samples include vertical motion on the 45% stair ramps.
assert(summary.body[3]<Math.hypot(1,.45)*result.runSpeed/30+.04,'body discontinuity');
assert(summary.mouth<.75,'camera jump at mouth');
assert(summary.camera[3]<1,'camera jump');
assert(run.stdout.includes('Check [[],'));
