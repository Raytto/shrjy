// Re-assemble the exact game with a test-only closure. No saves, web
// requests or rendering assets are supplied by this fixture.
import {build,unpack,pack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {strict as assert} from 'node:assert';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';

function inspectStack(){
 capturing=true;soundOn=false;
 const $id=id=>document.getElementById(id);
 const key=(code,repeat=false)=>{
   const down=new KeyboardEvent('keydown',{bubbles:true,cancelable:true,code,repeat});
   const el=document.activeElement;
   el.dispatchEvent(down);
   el.dispatchEvent(new KeyboardEvent('keyup',{bubbles:true,code}));
   return down.defaultPrevented
 };
 const click=selector=>{
   const el=document.querySelector(selector);
   if(!el)throw Error('Missing '+selector+' gate '+gate);
   el.click()
 };
 function launch(){
   const tile=document.querySelector('button[data-app=tower]');
   if(!tile)throw Error('No tower tile in '+gate);
   const page=tile.closest('.ds-grid');
   if(page?.inert){
     const index=[...document.querySelectorAll('.onApps .ds-grid')].indexOf(page);
     document.querySelector('.ios-pages').children[index].click()
   }
   if(page?.inert)throw Error('App is on an inactive page');
   tile.click()
 }
 function prepare(touch,en){
   let cur=null;
   const lock=a=>{cur=a;document.dispatchEvent(new Event('pointerlockchange'))};
   Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>cur});
   document.exitPointerLock=()=>lock(null);canvas.requestPointerLock=()=>lock(canvas);
   window.parkLanguage.set(en);beginGame(false,0,true);closeSheet(false);leaveLook(false);
   guard.touring=true;guard.nextIn=null;guard.learn=false;guard.tipLeft=0;
   touchPinned=touchUI=touch;mouseMode=!touch;syncUI();
   setHour(13,true);BasinRain.choose(1);guard.teaChips=110;
   display(.05);key('KeyP');launch();return 'ready'
 }
 function rect(el){
   const b=el.getBoundingClientRect();
   return [b.x,b.y,b.width,b.height].map(Math.round)
 }
 function on(tag){
   const r=window.stackTest.r,app=$id('skyStack');
   if(!r||!app)throw Error('No current game');
   const g=r.g,v=rect(app);
   const clips=[];
   for(const el of app.querySelectorAll('span,b,button,strong,small,i')){
     if(!el.getClientRects().length)continue;
     const [x,y,w,h]=rect(el);
     if(x<v[0]-2||x+w>v[0]+v[2]+2||y<v[1]-2||y+h>v[1]+v[3]+2||
       el.clientWidth&&el.scrollWidth>el.clientWidth+3||el.clientHeight&&el.scrollHeight>el.clientHeight+3)
       clips.push([el.id||el.className,el.textContent.slice(0,24),x,y,w,h,el.clientWidth,el.scrollWidth,el.clientHeight,el.scrollHeight])
   }
   const p=rect(r.el.pause),d=rect(r.el.drop),hit=b=>document.elementFromPoint(b[0]+b[2]*.5,b[1]+b[3]*.5)?.closest('button')?.id;
   const out={tag,gap:app.parentElement.scrollHeight-app.parentElement.clientHeight,clips,rect:v,can:rect(app.querySelector('canvas')),en:r.en,pause:hit(p),drop:hit(d),
    phase:app.dataset.phase,gate,combo:g.combo,peak:g.peak,n:g.height,top:{...r.best},score:g.score,zone:r.el.zone.textContent,hint:r.el.hint.textContent,
    key:r.el.action.textContent,tip:r.el.tip.textContent,focus:document.activeElement.id,gl:renderer.getContext().getError(),wallet:Online.solo?.cash};
   return out
 }
 const qa=()=>window.stackTest;
 const game=()=>qa().r.g;
 const ok=(v,msg)=>{if(!v)throw Error(msg)};
 function until(fn,limit=5){
   for(let i=0;i<limit*120&&!fn();i++)qa().advance(1/120);
   ok(fn(),'timeout at '+game().height+' '+game().phase)
 }
 function draw(){
   qa().stop();qa().draw();
   return game().height
 }
 function pointer(type){
   const el=$id('sky-drop'),[x,y,w,h]=rect(el);
   const hit=document.elementFromPoint(x+w/2,y+h*.6);
   ok(hit?.closest('button')===el,'drop hit-test failed');
   for(const name of ['pointerdown','pointerup','click']){
     hit.dispatchEvent(new PointerEvent(name,{bubbles:true,cancelable:true,pointerType:type,
       pointerId:3,isPrimary:true,button:0,detail:1,clientX:x+w/2,clientY:y+h*.6}))
   }
 }
 function live(){
   const r=qa().r;
   ok(r.g.clock>0,'no real animation frames');
   ok(!r.g.height&&r.g.phase==='swing','fresh game');
   ok(key('Space',true),'repeat did not stay on the phone');
   ok(r.g.phase==='swing','holding space released the crane');
   ok(key('KeyW')&&key('Digit1')&&key('KeyM'),'a city key escaped');
   pointer('mouse');ok(r.g.phase==='fall','no mouse release');
   pointer('mouse');key('Space');
   return 'released'
 }
 function restart(){
   click('#sky-pause');ok(game().paused,'pause command failed');
   click('#sky-again');ok(!game().height&&!game().paused,'new game');
   return draw()
 }
 function aim(dx=0){
   until(()=>{
     const {height,hook,phase}=game();
     return phase==='swing'&&Math.abs(hook.landing-hook.base-dx)<(dx? .018:hook.tolerance*.50)
   });
   qa().draw()
 }
 function press(style){
   if(style==='mouse'||style==='touch')pointer(style);
   else if(style==='enter')ok(key('Enter'),'enter did not stay on the phone');
   else ok(key('Space'),'space did not stay on the phone');
   ok(game().phase==='fall','did not drop by '+style)
 }
 function mid(){
   aim();press('space');
   qa().advance(.1);qa().advance(.085);return draw()
 }
 function impact(){
   until(()=>game().phase==='settle');
   qa().advance(.1);
   ok(game().last.perfect&&game().last.bonus===75,'no perfect catch on the first floor');
   return draw()
 }
 function climb(n,force){
   const g=game();let tries=n+2;
   while(tries-->0&&(g.height<n||g.phase!=='swing')){
      if(g.phase==='swing'){
        aim();press(force||['mouse','enter','space','touch'][g.height%4]);
      }
      until(()=>g.phase==='swing'||g.phase==='over');
      ok(g.phase!=='over','perfect placement collapsed at '+g.height)
   }
   ok(g.height===n&&g.combo===n,'combo did not advance');
   // Let the popup settle and the backgrounds finish panning.
   for(let k=0;k<7;k++)qa().advance(.1);
   return draw()
 }
 function pause(){
   key('KeyK');ok(game().paused,'keyboard pause');
   const t=game().clock;qa().advance(.1);ok(t===game().clock,'ran while paused');
   return draw()
 }
 function reopen(english,touch,route='escape'){
   const n=game().height;
   if(route==='escape')key('Escape');
   else if(route==='bar')click('.ios-homebar');
   else click('#onHome');
   ok(!qa().r&&!$id('skyStack'),'did not leave');
   if(!!window.parkLanguage.en!==english)window.parkLanguage.set(english);
   touchUI=touchPinned=touch;mouseMode=!touch;syncUI();display(.04);
   launch();
   ok(game().height===n&&game().paused,'did not restore paused round');
   return draw()
 }
 function resume(){
   key('Enter');
   ok(!game().paused,'enter did not resume');
   return draw()
 }
 function tilt(){
   const g=game();
   aim(.39);press('touch');until(()=>g.phase==='swing');ok(!g.combo,'non-perfect combo');
   aim(.39);press('touch');until(()=>g.phase==='tip');
   ok(g.reason==='weight','wrong cause of collapse');
   for(let i=0;i<3;i++)qa().advance(.1);
   return draw()
 }
 function over(){
   until(()=>game().phase==='over');return draw()
 }
 function replay(){
   const best=game().score;
   click('#sky-go');ok(game().height===0&&game().score===0,'restart scores');
   ok(qa().r.best.score>=best,'lost previous record');
   return draw()
 }
 function switchTest(){
   const g=game(),t=g.clock;
   Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});
   document.dispatchEvent(new Event('visibilitychange'));
   ok(g.paused,'visibility did not pause');
   delete document.hidden;
   document.dispatchEvent(new Event('visibilitychange'));
   ok(g.paused&&g.clock===t,'hidden app auto-released');
   click('#sky-go');return draw()
 }
 function rotation(){
   ok(window.parkViewport?.blocked&&game().paused,'portrait must suspend the round');
   const clock=game().clock;qa().advance(.1);ok(clock===game().clock,'hidden crane advanced');
   return 'portrait suspended'
 }
 function pad(){
   const a={connected:true,index:0,mapping:'standard',axes:[0,0,0,0],
     buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
   const packet=(id=-1)=>{
     a.buttons.forEach((b,i)=>{b.pressed=i===id;b.value=Number(b.pressed)});
     Controller.poll(1/60)
   };
   const tap=id=>{packet(id);packet()};
   Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[a]});
   Object.defineProperty(document,'hasFocus',{configurable:true,value:()=>true});
   Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});
   try{
     packet();tap(3);packet();
     ok(padActive,'controller input was not recognised');
     ok(document.activeElement.id==='sky-drop','gamepad initial button '+document.activeElement.id);
     aim();tap(0);ok(game().phase==='fall','pad A failed');until(()=>game().phase==='swing');
     tap(5);ok(document.activeElement.id==='sky-pause','pad focus pause '+document.activeElement.id);
     tap(0);ok(game().paused,'pad pause failed');
     tap(0);ok(!game().paused,'pad could not resume');
     const height=draw();tap(1);ok(!qa().r&&gate==='phone','B did not return to phone');
     launch();ok(game().height===height&&game().paused,'lost pad round');
     packet();tap(0);ok(!game().paused,'A did not resume on return');draw();
     return {pad:true,height,active:padActive,phase:game().phase,focus:document.activeElement.id}
   }finally{
     delete navigator.getGamepads;delete document.hasFocus;delete document.hidden;
     Controller.poll(1/60)
   }
 }
 function exit(){
   const wallet=Online.solo.cash,score=qa().r.best.score;
   click('#onHang');ok(!qa().r&&gate!=='phone','did not dismiss');
   PhoneTower.leave();ok(!PhoneTower.key({code:'Space'}),'captured after leaving');
   return {exit:true,wallet,score,gate,gl:renderer.getContext().getError()}
 }
 window.towerQA={prepare,on,live,restart,mid,impact,climb,pause,reopen,resume,tilt,over,replay,switchTest,rotation,pad,exit}
}
const root=process.env.CWW_JOB_RUNTIME||tmpdir(),base=join(root,'tower');
const host=resolve(process.argv[2]||join(root,'host','previewHost.exe'));
const frozen=process.argv.find(a=>a.startsWith('--html='))?.slice(7);
const quick=process.argv.includes('--quick'),dry=process.argv.includes('--dry');
mkdirSync(base,{recursive:true});const dir=mkdtempSync(join(base,'play-'));
console.log(dir);
const html=frozen?readFileSync(frozen,'utf8'):build();
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const expected=process.argv.find(x=>x.startsWith('--sha256='))?.slice(9);
if(expected)assert.equal(sha(html),expected.toLowerCase());
const start=unpack(html);
// Do not expose a developer API in shipping code. Read the native state,
// cancel the next animation frame and supply fixed time in the QA copy.
const marker='return {open,leave,key}';
assert.equal(start.split(marker).length,2);
const raw=start.replace(marker,
  'window.stackTest={get r(){return current},stop(){cancelAnimationFrame(current.frame);current.frame=0},'+
  'advance(dt){SkyPhysics.advance(current.g,dt)},draw(){syncPhase(current);current.art.paint(current.g,current.en)}};'+marker);
const end=raw.lastIndexOf('})();</script>');assert(end>0);
const steps=[],tags=[],pictures=[];
function run(fn,...args){steps.push('towerQA.'+fn+'(...'+JSON.stringify(args)+')')}
function wait(ms){steps.push(':wait '+ms)}
function shot(tag,save=true){
 tags.push(tag);wait(145);run('on',tag);
 if(save){steps.push(':grab '+tag+'.png');pictures.push(tag)}
}
function size(w,h){steps.push(':viewport '+w+' '+h);wait(200)}
run('prepare',false,false);wait(400);shot('city');
run('live');wait(890);steps.push(':until !window.stackTest.r||window.stackTest.r.g.height===1&&window.stackTest.r.g.phase==="swing"');
shot('after-live',false);run('restart');run('mid');shot('drop');run('impact');shot('impact');
for(const [n,tag] of [[2,'perfect'],[8,'air'],[18,'cloud'],[31,'orbit'],[48,'planet']]){
 run('climb',n);shot(tag,!quick||n===48)
}
run('pause');shot('pause');
size(844,390);run('reopen',true,true,'bar');shot('return-en');run('resume');run('climb',49,'touch');shot('touch-en');
size(568,320);run('reopen',true,true,'home');shot('tiny-pause');run('resume');run('climb',50,'touch');shot('tiny-planet');
run('tilt');shot('tiny-collapse');run('over');shot('tiny-over');run('replay');shot('tiny-replay');
run('climb',2,'touch');run('switchTest');shot('back-from-hidden',false);
if(!quick){
 size(390,844);run('rotation');
 size(740,348);shot('after-rotation');run('resume');run('climb',3,'touch');shot('landscape');
 size(844,390);run('reopen',false,true);run('resume');run('restart');shot('touch-start');
 run('climb',19,'touch');shot('touch-cloud');
 size(1366,768);run('reopen',false,false);run('resume');run('climb',32);shot('desktop-orbit');
 run('tilt');shot('collapse');run('over');shot('result');run('replay')
}
size(1280,720);run('pad');run('exit');
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
const subject=raw.slice(0,end)+'('+inspectStack+')();\n'+raw.slice(end);
new Function([...subject.matchAll(/<script>([\s\S]*?)<\/script>/gi)].at(-1)[1]);
writeFileSync(join(dir,'test.html'),pack(subject));
console.log('Source',sha(html),tags.length+' UI checkpoints');
if(dry)process.exit(0);
const p=spawnSync(host,['test.html','steps.txt','1600','900','profile'],
 {cwd:dir,encoding:'utf8',windowsHide:true,timeout:118000,maxBuffer:5000000});
const out=(p.stdout||'')+'\n'+(p.stderr||'');
writeFileSync(join(dir,'host.log'),out);
const lines=out.trim().split(/\r?\n/),data=lines.filter(x=>x.startsWith('{')).map(JSON.parse);
writeFileSync(join(dir,'report.json'),JSON.stringify({sha:sha(html),frozen:!!frozen,data},null,1));
assert.equal(p.status,0,p.error?.message||out.slice(-640));
assert.equal(lines.at(-1),'Check [[],0]');
assert.deepEqual(lines.filter(x=>x.includes('ERROR')).slice(0,3),[]);
const frames=data.filter(x=>x.tag),by=Object.fromEntries(frames.map(x=>[x.tag,x]));
assert.deepEqual(frames.map(x=>x.tag),tags);
for(const f of frames){
 assert.equal(f.gl,0);assert.equal(f.wallet,110);assert.equal(f.gate,'phone');
 assert(f.rect[2]>=165&&f.rect[3]>=132,JSON.stringify([f.tag,f.rect]));
 assert.deepEqual(f.can,f.rect);assert.deepEqual(f.clips,[],f.tag+' clipping');
 assert(f.gap<2,f.tag+' scroll '+f.gap);
 if(f.phase!=='over'&&f.phase!=='paused'){
   assert.equal(f.drop,'sky-drop',f.tag+' area');
   assert.equal(f.pause,'sky-pause',f.tag+' pause')
 }
 if(pictures.includes(f.tag))assert(readFileSync(join(dir,f.tag+'.png')).length>10000);
 console.log(f.tag,f.rect.slice(-2),f.zone,f.phase,f.n,f.score)
}
assert.equal(by['after-live'].n,1);
assert.equal(by.drop.phase,'fall');
assert.equal(by.impact.phase,'settle');assert.equal(by.impact.score,175);
assert.deepEqual(['perfect','air','cloud','orbit','planet'].map(x=>by[x].zone),['街角','高空','云海','星空','行星']);
assert.equal(by.planet.combo,48);assert.equal(by.pause.phase,'paused');
assert.equal(by['return-en'].phase,'paused');assert.equal(by['return-en'].score,by.pause.score);
assert.equal(by['touch-en'].zone,'Planets');assert.equal(by['touch-en'].hint,'Tap');
assert.equal(by['tiny-pause'].n,49);assert.equal(by['tiny-planet'].n,50);
assert.equal(by['tiny-collapse'].phase,'tip');
assert.equal(by['tiny-over'].phase,'over');assert.equal(by['tiny-over'].peak,50);assert.equal(by['tiny-over'].n,51);
assert.equal(by['tiny-replay'].n,0);assert.equal(by['tiny-replay'].top.score,by['tiny-over'].score);
assert.equal(by['back-from-hidden'].phase,'swing');
if(!quick){
 assert.equal(by['after-rotation'].phase,'paused');assert.equal(by.landscape.n,3);assert.equal(by['touch-start'].hint,'轻触');
 assert.equal(by['touch-cloud'].zone,'云海');assert.equal(by['desktop-orbit'].hint,'空格');
 assert.equal(by.collapse.phase,'tip');assert.equal(by.result.phase,'over');
}
assert(data.find(x=>x.pad)?.active);
const last=data.at(-1);assert(last.exit);assert.equal(last.wallet,110);assert.equal(last.gl,0);
assert.equal(last.score,by['tiny-over'].score);
console.log('PASS desktop, touch, keys, controller, hidden and re-entry. Local record',last.score);
