// Isolated WebView2 playthrough. The inspection hook is inserted into the
// throwaway unpacked page only and never into the shipped game.
import {build,pack,unpack} from '../build.mjs';
import {strict as assert} from 'node:assert';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
function exercise(){
 let checks=0,before,touch=false;
 const ok=(v,m)=>{if(!v)throw Error(m);checks++};
 const cur=()=>PebbleGame.probe();
 const state=()=>cur().rules;
 const rules=()=>PebbleGame.testRules();
 function deal(){
   // Use the same natural shuffle for each device. This seed exercises
   // both a single spill and a double over a complete 11-throw win.
   let i=11;
   cur().rules=rules().create(()=>{i=(Math.imul(i,1664525)+1013904223)>>>0;return i/4294967296})
 }
 const snapshot=()=>JSON.stringify([guard.hp,guard.ward,guard.shots,guard.xp,guard.level,guard.kills,
   guard.emptyBottles,guard.slot,guard.stock,guard.packCells,Mahjong.money(guard),player.x,player.z,player.y]);
 const tap=code=>{for(const t of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(t,{code,bubbles:true,cancelable:true}))};
 function check(){
   const q=state(),ids=[...q.floor.map(p=>p.id),...q.held];
   if(q.air)ids.push(q.air.id);
   if(q.scooped!=null)ids.push(q.scooped);
   ok(ids.sort().join('')==='01234567','Lost or duplicated stone '+ids);
   ok(!q.drops.some(p=>!q.floor.includes(p.p)),'Stray bouncing stone')
 }
 function advance(time,paint=true){
    for(let i=0,n=max(1,ceil(time*60));i<n;i++){PebbleGame.step(time/n);check()}
    if(!paint)return;
    display(1/60);
    const q=state(),metric=id=>{const v=$(id).getBoundingClientRect();return [round(v.left),round(v.top),round(v.right),round(v.bottom)]};
    ok(!renderer.getContext().getError(),'WebGL error');
    ok(!fireKey&&!handFire,'Daily shooting leaked into the game');
    for(const id of ['pbAction','pbExit','pbReset']){
      if($(id).hidden)continue;
      const [x,y,r,b]=metric(id);
      ok(x>=0&&r<=W&&y>=0&&b<=H&&$(id).contains(document.elementFromPoint((x+r)/2,(y+b)/2)),'Button clipped or obstructed '+id)
    }
    if(['ready','result','won'].includes(q.phase)){
      const [x,y,r,b]=metric('pbMessage');
      ok(abs((x+r)/2-W/2)<=1&&y>H*.11&&b<H*.48,'Feedback should be above centre '+[x,y,r,b,W,H])
    }
    return [q.phase,q.held.length,q.tries,q.slips,$('pbMessage').textContent,metric('pbMessage'),checks]
 }
 function start(mobile,en){
   capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);
   guard.touring=true;guard.nextIn=null;guard.trial=19;setHour(13,true);BasinRain.choose(1);
   touch=mobile;touchPinned=touchUI=mobile;mouseMode=!mobile;window.parkLanguage.set(en);syncUI();
   Object.assign(player,{x:-122.00569,y:0,z:75.68148,a:0,p:-.69,vx:0,vy:0,vz:0,speed:0,ground:true,swim:false,fly:false,stool:null});
   cool=0;closestActors();display(.016);before=snapshot();
   ok(nearestStop()?.kind==='pebble','D3 lawn not in reach '+nearestStop()?.kind);
   tap('KeyE');ok(PebbleGame.active()&&gate==='pebble','Street interaction');deal();return advance(.77)
 }
 function pointer(p,y=.018){
   const c=cur().view.pixel(p,y);
   ok(c.x>0&&c.y>0&&c.x<W&&c.y<H,'Outside play area');
   const hit=document.elementFromPoint(c.x,c.y);
   ok(hit&&$('pbStage').contains(hit)&&!hit.closest('button'),'Blocked pointer');
   for(const k of ['pointerdown','pointerup'])hit.dispatchEvent(new PointerEvent(k,{bubbles:true,cancelable:true,
     pointerType:touch?'touch':'mouse',pointerId:3,isPrimary:true,button:0,buttons:k==='pointerdown'?1:0,clientX:c.x,clientY:c.y}))
 }
 function take(){
   const q=state();pointer(q.floor.find(p=>p.id===q.hint));advance(.88,false);
   ok(q.phase==='ready'&&q.held.length===1,'First visible pickup');return advance(.01)
 }
 function launch(){
   if(!state().tries){
     const target=$('pbStage'),type=touch?'touch':'mouse';
     function move(k,x,y){
       target.dispatchEvent(new PointerEvent('pointer'+k,{bubbles:true,cancelable:true,
         pointerType:type,isPrimary:true,button:0,buttons:touch&&k!=='up'?1:0,pointerId:4,clientX:W*x,clientY:H*y}))
     }
     ok(!$('pbFlick').hidden,'Missing swipe hint');
     if(touch)move('down',.72,.64);
     move('move',.72,.64);move('move',.55,.68);move('move',.55,.66);
     ok(state().phase==='ready','Unintended horizontal toss');
     move('move',.56,.42);if(touch)move('up',.56,.42);
     ok(state().tries===1&&$('pbFlick').hidden,'One swipe should issue one toss')
   }else if(touch)$('pbAction').click();else tap('Space');
   const q=state();ok(q.phase==='windup','Toss button');
   advance(.38,false);ok(q.phase==='seek','Flight started');return advance(.01)
 }
 function scoop(){
   const q=state();pointer(q.floor.find(p=>p.id===q.hint));advance(.63,false);
   ok(q.phase==='catch'&&q.grabbed,'Grab during flight');return advance(.01)
 }
 function align(yes=true){
   const q=state();
   // Drive solely from the visible moving circle. The hidden landing point
   // is only consulted afterwards to verify the player's hand arrived.
   const analog=touch&&yes&&q.tries%2===1;
   const keys=!touch&&yes&&q.tries%2===1;
   const drive=(code,down)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
   const stick=(type,x=0,z=0)=>{
      const control=$('pbPad'),r=control.getBoundingClientRect();
      ok(r.width>0&&r.height>0,'Virtual stick hidden');
      control.dispatchEvent(new PointerEvent('pointer'+type,{bubbles:true,pointerId:8,button:0,pointerType:'touch',
         clientX:r.left+r.width*(.5+.35*x),clientY:r.top+r.height*(.5+.35*z)}))
   };
   if(analog)stick('down');
   // Follow the visible locked circle until the final 45 ms of the faster toss.
   while(q.air.duration-q.air.elapsed>.046){
      const clue=rules().predict(q.air),t=min(keys?1/60:.064,q.air.duration-q.air.elapsed-.045);
      const held=[];
      if(!yes)pointer({x:.331,z:.028},.007);
      else if(analog){
        const k=1/(t*rules().speed(q.heldAtThrow));
        stick('move',(clue.x-q.hand.x)*k,(clue.z-q.hand.z)*k)
      }else if(keys){
        const x=clue.x-q.hand.x,z=clue.z-q.hand.z;
        if(abs(x)>.008)held.push(x>0?'KeyD':'KeyA');
        if(abs(z)>.008)held.push(z>0?'KeyS':'KeyW');
        for(const key of held)drive(key,true)
      }else pointer(clue,.007);
      advance(t,false);
      for(const key of held)drive(key,false)
   }
   if(analog)stick('up');
   const d=hypot(q.air.x-q.hand.x,q.air.z-q.hand.z);
   ok(yes?d<.04:d>.11,'Actual hand reach '+d);return advance(.001)
 }
 function settle(hit=true){
   const q=state();advance(.86,false);
   ok(q.success===hit&&q.miss===!hit,'Unexpected catch');
   return advance(.01)
 }
 function again(){
   $('pbReset').click();ok(state().phase==='kneel'&&!state().held.length,'Restart');deal();advance(.68,false);return advance(.01)
 }
 function slip(n){
   for(let j=0;j<16&&state().phase!=='won';j++){
      launch();scoop();align();const q=state(),a=q.air.id;
      advance(.41,false);
      ok(q.success&&q.held.includes(a),'Throw lost to slip or missed');
      if(q.slips===n){
        ok(q.drops.length===n,'Unexpected spill count');
        const row=advance(.033);
        ok($('pbAction').disabled&&q.drops.length===n,'Bounce blocks immediate rethrow');
        return row
      }
      advance(.66,false)
   }
   throw Error('No '+n+'-stone slip')
 }
 function win(){
   for(let i=0;i<26&&state().phase!=='won';i++){launch();scoop();align();settle()}
   const q=state();ok(q.phase==='won'&&q.held.length===8&&!q.floor.length,'Eight in hand');
   return advance(.24)
 }
 function exit(){
   $('pbAction').click();advance(.68,false);
   ok(!state().held.length&&state().floor.length===8,'Play again after win');
   take();launch();tap('Escape');
   ok(!gate&&!paused&&!cur()&&!PebbleGame.active(),'Esc releases camera and assets');
   ok(before===snapshot(),'Daily inventory, progression or body changed');
   tap('KeyE');ok(PebbleGame.active(),'Re-enter after exit');$('pbExit').click();
   ok(!gate&&before===snapshot(),'Leave button and re-entry');
   const resources=()=>[renderer.info.memory.geometries,renderer.info.memory.textures];
   display(.016);const beforeCycle=resources();
   for(let i=0;i<3;i++){
     tap('KeyE');ok(PebbleGame.active(),'Open repeatedly');advance(.7);$('pbExit').click();display(.016)
   }
   ok(resources().every((count,i)=>count<=beforeCycle[i]+1),'Rising geometry or texture count '+beforeCycle+'/'+resources());
   return ['PEBBLE OK',checks,beforeCycle,resources()]
 }
 const api={start,take,launch,scoop,align,settle,again,slip,win,exit,advance};
 window.peb=Object.fromEntries(Object.entries(api).map(([k,v])=>[k,(...args)=>{
   if(window.pbErr)return window.pbErr;
   try{return v(...args)}catch(e){return window.pbErr='ERROR '+k+' '+e.stack}
 }]))
}
const [exe='tools/film/previewHost.exe',w='1056',h='600',mode='desktop']=process.argv.slice(2);
const base=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'pebble');
mkdirSync(base,{recursive:true});
const dir=mkdtempSync(join(base,'play-'));
const expose='return {open,active,leave,reset,step,key,pad,paint,eye:',end='\n})();</script>';
let code=unpack(build());
assert(code.includes(expose)&&code.includes(end));
code=code.replace(expose,expose.replace('{open','{probe:()=>game,testRules:()=>P,open')).replace(end,()=>'\n('+exercise.toString()+')();'+end);
const shot=(k,n)=>'peb.'+k+'\n:wait 120\n:grab '+n+'.png';
const steps=[shot('start('+mode.includes('touch')+','+mode.includes('en')+')','01-start'),
  shot('take()','02-palm'),shot('launch()','03-toss'),shot('scoop()','04-flight'),
  shot('align()','05-target'),shot('settle()','06-catch'),
  'peb.launch()','peb.scoop()','peb.align(false)',shot('settle(false)','07-miss'),
  'peb.again()','peb.take()',shot('slip(1)','07-one'),'peb.advance(.68)',shot('slip(2)','07-two'),'peb.advance(.68)',shot('win()','08-win'),shot('exit()','09-leave')];
console.log('PEBBLE',dir);writeFileSync(join(dir,'game.html'),pack(code));
writeFileSync(join(dir,'steps.txt'),steps.join('\n')+'\n');
const r=spawnSync(resolve(exe),['game.html','steps.txt',w,h,'profile'],{cwd:dir,encoding:'utf8',windowsHide:true,timeout:180000});
writeFileSync(join(dir,'log.txt'),r.stdout+'\n'+r.stderr);
console.log(r.stdout.slice(0,2280),r.stderr.slice(0,510));
assert.ifError(r.error);assert.equal(r.status,0);
assert(r.stdout.includes('PEBBLE OK')&&!r.stdout.includes('ERROR')&&r.stdout.includes('Check [[],0]'));
