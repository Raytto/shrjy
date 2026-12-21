// Capture real court play in an isolated copy of the page.
// node tests/badminton-play.mjs [previewHost.exe] [--html=game.html --sha256=...]
import {build,pack,unpack} from '../build.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';

function courtLab(){
 capturing=true;soundOn=false;
 const verify=(ok,why)=>{if(!ok)throw Error(why)};
 const game=()=>Tennis.state(),cue=()=>Tennis.badminton.cue(game().s);
 const key=(code,on)=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 const tap=code=>{key(code,true);key(code,false)};
 const pointer=(node,event,x=0,y=0)=>node.dispatchEvent(new PointerEvent('pointer'+event,{
   pointerId:14,pointerType:touchUI?'touch':'mouse',button:0,clientX:x,clientY:y,bubbles:true,cancelable:true
 }));
 const money=()=>[guard.slot,Mahjong.money(guard),guard.kit?.rev||0,guard.xp||0].join('/');
 let track=false;
 const report=tag=>{
   if(track)tag='track-'+(tag==='walk'?'exit':tag);
   const s=game()?.s;
   return {tag,version:$('gameVersion').textContent,gl:renderer.getContext().getError(),size:[W,H],canvas:[canvas.width,canvas.height],
     place:$('streetPlace').textContent,gate:gate||'',rallies:s?.hits,returns:s?.returns,score:s?.score,
     best:s?.best,result:s?.result,phase:s?.phase,tip:$('tcTip')?.textContent,ledger:money(),draws:renderer.info.render.calls}
 };
 let baseline,holding='';
 function prepare(){
   beginGame(false,0,true);closeSheet(false);leaveLook(false);resumeUnlocked();
   guard.touring=true;guard.nextIn=null;guard.learn=false;guard.tipLeft=0;
   beltPick(4,true,false,'fist');followBack=true;restorePerspective(null);
   mouseMode=touchUI=touchPinned=false;BasinRain.choose(1);setHour(10.35,true);
   budget.resolution=1;adjustBudget(6,'court play',true);syncUI();simulate(1/60);
   verify(StreetPlay.inspect().sites.filter(q=>q.id.startsWith('shuttle-')).length===14,'six blue and eight red nets');
   return report('ready')
 }
 function approach(index=4,side=1,touch=false){
   track=index>6;touchPinned=touchUI=touch;mouseMode=false;
   window.parkLanguage.set(touch);
   const q=StreetPlay.site('shuttle-'+index);
   const s=CDPlaces.sites.find(o=>o.avenue===69),b=s.hit.filter(h=>h.shuttle)[index-1];
   const yaw=s.angle+atan2(b.t,b.c);
   const x=q.x-4.78*side*sin(yaw),z=q.z+4.78*side*cos(yaw);
   Object.assign(player,{x,z,y:floorAt(x,.37,z,.24)+.025,a:atan2(q.x-x,z-q.z),p:-.14,vx:0,vy:0,vz:0,speed:0,
     ground:true,swim:false,fly:false,stool:null});
   let n=0;do{CDRoads.update(x,z,2);n++}while(CDRoads.stats().queued&&n<180);
   CDPlaces.update(x,z,2);walkingView.reset();clearButtons();
   for(let j=0;j<10;j++){simulate(1/60);viewCamera(.04)}
   syncUI();display(.03);drawBattleHUD();
   verify(StreetPlay.inspect().selected===q&&StreetPlay.active('e'),'court prompt '+[index,StreetPlay.inspect().selected?.id,gate]);
   verify(!$('streetPlay').hidden,'court button must be visible');
   baseline=money();return report(touch?'touch-entry':'entry')
 }
 function start(){
   if(touchUI)pointer($('streetPlay').querySelector('[data-action=e]'),'down');
   else tap('KeyE');
   verify(gate==='tennis'&&game()?.badminton&&game().s.phase==='ready','badminton entered');
   verify(game().c.net[0].cityProp&&!game().c.net[0].dead,'real net');
   verify(!document.querySelector('canvas#clubCanvas'),'city renderer');
   if(touchUI){
     for(const id of ['tcL','tcR','tcHit','tcExit','tcReset']){
       const el=$(id),box=el.getBoundingClientRect();
       verify(box.width>=36&&box.height>=40&&document.elementFromPoint(box.left+box.width*.5,box.top+box.height*.5)===el,'touch button '+id)
     }
     verify($('tcGames').textContent.includes('Badminton'),'English HUD');
     pointer($('tcL'),'down');Tennis.step(.12,false);pointer($('tcL'),'up');
     verify(game().you.x<0,'move left');
     pointer($('tcHit'),'down')
   }else tap('Space');
   Tennis.step(.21);
   verify(game().s.hits===1&&game().s.b.vy>0,'serve');
   return report(touchUI?'touch-serve':'serve')
 }
 function aim(){
   for(let t=0;t<270&&!cue()?.close;t++)Tennis.step(1/60,false);
   Tennis.step(0);
   verify(cue()?.reachable&&!$('tcRing').hidden&&$('tcRing').classList.contains('tcNow'),'visible strike ring');
   return report(touchUI?'touch-cue':'cue')
 }
 function returnShot(){
   if(touchUI)pointer($('tcHit'),'down');
   else{
     const panel=$('tennisCourt');pointer(panel,'down',620,660);pointer(panel,'move',766,514);pointer(panel,'up',765,510)
   }
   for(let t=0;t<60&&game().s.hits===2;t++)Tennis.step(1/60,false);
   Tennis.step(.08);
   verify(game().s.hits===3&&game().you.swing>0&&game().s.b.vz<0,'physical return');
   return report(touchUI?'touch-return':'return')
 }
 // One frame of visible-cue control. Never set a score, pose or shuttle position.
 function frame(dt=1/60,paint=true){
   const m=game(),q=cue(),s=m.s;
   const next=q&&abs(q.delta)>.17?(q.delta>0?'KeyD':'KeyA'):'';
   if(next!==holding){if(holding)key(holding,false);holding=next;if(holding)key(holding,true)}
   if(s.phase==='ready'&&s.serve===1||q?.close&&q.reachable&&!q.armed)tap('Space');
   Tennis.step(dt,paint)
 }
 function finish(){
   for(let i=0;i<8500&&game().s.phase!=='over';i++)frame(1/60,false);
   if(holding){key(holding,false);holding=''}
   Tennis.step(0);
   const s=game().s;
   verify(s.result===1&&s.score[0]===5&&s.best>=5&&s.returns>=10,'complete practice '+[s.score,s.best,s.returns]);
   verify(money()===baseline,'no payments or item switch');
   return report('match')
 }
 function exit(){
   const x=player.x,z=player.z;
   if(touchUI)$('tcExit').click();
   else{
     tap('KeyR');verify(game().s.score.join()==='0,0'&&game().s.phase==='ready','new practice');tap('Escape')
   }
   verify(!gate&&!paused&&!game()&&money()===baseline,'no held match or lost belt');
   if(!touchUI){
     key('KeyW',true);for(let i=0;i<16;i++)simulate(1/60);key('KeyW',false);
     verify(hypot(player.x-x,player.z-z)>.05&&!pressed.has('KeyW'),'resumed walking');
   }
   display(.03);return report(touchUI?'touch-exit':'walk')
 }
 window.courtLab={prepare,approach,start,aim,returnShot,frame,finish,exit}
}

const args=process.argv.slice(2),option=k=>args.find(x=>x.startsWith('--'+k+'='))?.slice(k.length+3);
const root=process.env.CWW_JOB_RUNTIME||tmpdir(),base=join(root,'qa-badminton');
const host=resolve(args.find(x=>!x.startsWith('--'))||process.env.SHRJY_QA_HOST?.replace(/qaHost\.exe$/i,'previewHost.exe')||join(root,'host','previewHost.exe'));
mkdirSync(base,{recursive:true});const dir=mkdtempSync(join(base,'play-'));console.log(dir);
const sha=data=>createHash('sha256').update(data).digest('hex');
const frozen=option('html'),html=frozen?readFileSync(resolve(frozen),'utf8'):build();
if(option('sha256'))assert.equal(sha(html),option('sha256').toLowerCase());
const raw=unpack(html),end=raw.lastIndexOf('})();</script>'),version=raw.match(/id="gameVersion"[^>]*>V(\d+\.\d+\.\d+)</)?.[1];
assert(end>0&&version);
writeFileSync(join(dir,'test.html'),pack(raw.slice(0,end)+'\n('+courtLab+')();\n'+raw.slice(end)));
const steps=['courtLab.prepare()'],shots=[];
function frame(call,tag){
  steps.push('courtLab.'+call,':wait 120',':grab '+tag+'.png');shots.push(tag)
}
frame('approach()','entry');frame('start()','serve');frame('aim()','cue');frame('returnShot()','return');
frame('finish()','match');frame('exit()','walk');
frame('approach(14,-1)','track-entry');frame('start()','track-serve');frame('aim()','track-cue');
frame('returnShot()','track-return');frame('exit()','track-exit');
steps.push(':viewport 740 360');
frame('approach(3,-1,true)','touch-entry');frame('start()','touch-serve');
frame('aim()','touch-cue');frame('returnShot()','touch-return');frame('exit()','touch-exit');
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
const p=spawnSync(host,['test.html','steps.txt','1920','1080','profile'],{
  cwd:dir,encoding:'utf8',windowsHide:true,timeout:180000,maxBuffer:5000000
});
const out=(p.stdout||'')+'\n'+(p.stderr||'');writeFileSync(join(dir,'host.log'),out);
const lines=out.trim().split(/\r?\n/),rows=lines.filter(s=>s.startsWith('{')).map(JSON.parse);
writeFileSync(join(dir,'report.json'),JSON.stringify({version,sha256:sha(html),frozen:!!frozen,rows},null,1));
if(frozen)assert.equal(sha(readFileSync(resolve(frozen))),sha(html),'source changed during run');
assert.equal(p.status,0,p.error?.message||out.slice(-640));
assert.equal(lines.at(-1),'Check [[],0]');
assert.deepEqual(lines.filter(x=>x.includes('ERROR')).slice(0,2),[]);
assert.deepEqual(rows.map(x=>x.tag),['ready',...shots]);
for(const row of rows.slice(1)){
  const photo=readFileSync(join(dir,row.tag+'.png'));
  assert.equal(row.gl,0,row.tag+' WebGL');assert.equal(row.version,'V'+version);
  assert.deepEqual(row.size,row.tag.startsWith('touch')?[740,360]:[1920,1080]);
  assert.deepEqual([photo.readUInt32BE(16),photo.readUInt32BE(20)],row.size);
  console.log('PASS',row.tag,row.size,row.rallies??'-',row.score??'-',sha(photo).slice(0,12))
}
