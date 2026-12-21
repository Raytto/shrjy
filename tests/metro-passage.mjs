// Full passage proof for every street entrance, followed by an actual
// touch walk from Tianfu 3rd Street B to Century City A. A fixture may
// place a pedestrian outside each mouth. Once there, only real input
// events move the player. No boarding, station or exit state is assigned.
import {build,pack,unpack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {writeFileSync,mkdtempSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const rt=process.env.CWW_JOB_RUNTIME,folder=join(rt,'avenue');
mkdirSync(folder,{recursive:true});
const out=mkdtempSync(join(folder,'passage-')),w=Number(process.argv[2]||867),h=Number(process.argv[3]||585);
function probe(){
 capturing=true;soundOn=false;
 const key=(code,on)=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 const state=()=>Subway.locateFloor();
 const fail=reason=>{throw Error(reason+' '+JSON.stringify(state()))};
 function place(i,j,lane=0){
   const e=MetroMap.stops[i].exits[j],d=lane*(i===5?-1.84:-2.30);
   const x=e.x-3.05*sin(e.a)+d*cos(e.a),z=e.z+3.05*cos(e.a)+d*sin(e.a);
   Object.assign(player,{x,z,a:e.a,y:terrainDeck(x,z)+.045,p:-.115,ground:true,swim:false,fly:false,vx:0,vz:0,vy:0})
 }
 const identities={player,scene,camera,canvas,hud:$('hud'),stick:$('stick')};
 let follow;
 function boot(third){
   leaveLook(false);resumeUnlocked();guard.touring=true;guard.learn=false;guard.nextIn=1800;
   followBack=!!third;restorePerspective();follow=modeCam;
   paused=hudPause=mutedUI=false;setHour(13.25,true);BasinRain.choose(1);adjustBudget(3,'metro passage',true);
   return {name:'boot',w:W,h:H}
 }
 function all(){
   const stations=MetroMap.stops,rows=[];
   let frames=0,maxRise=0,maxStep=0,minGate=1,maxWorldStep=0,maxWorldRise=0;
   const measure=step=>{
     const x=player.x,y=player.y,z=player.z;
     step(1/60);
     const d=hypot(player.x-x,player.z-z),h=abs(player.y-y);
     maxWorldStep=max(d,maxWorldStep);maxWorldRise=max(h,maxWorldRise);
     if(h>.09||d>.18)fail('discontinuous body motion '+[x,y,z,player.x,player.y,player.z]);
   };
   for(const [i,stop] of stations.entries())for(const [j,e] of stop.exits.entries())for(const lane of [0,1]){
      place(i,j,lane);key('KeyW',true);
      for(let n=0;n<180&&!Subway.active();n++)measure(controlHero);
      key('KeyW',false);
      const first=state();
      if(first?.i!==i||first?.j!==j||first.zone!=='entry'||first.y<10)fail('wrong mouth '+i+'/'+j+'/'+lane);
      for(let n=0;n<50;n++)Subway.step(.03);
      key('KeyE',true);key('KeyE',false);
      if(state().z!==first.z||state().x!==first.x)fail('hands off moved the player');
      key('ShiftLeft',true);
      const zones=[],journey=[stop.name,e.code,lane];
      for(const forward of [true,false]){
        let last=state();
        if(!forward){
           key('KeyQ',true);key('KeyQ',false);
           if(!state()||state().x!==last.x||state().z!==last.z)fail('guide bypass');
        }
        let n=0;
        key('KeyW',true);
        for(;n<760&&Subway.active();n++){
          measure(Subway.step);frames++;
          const s=state();if(!s)break;
          if(zones.at(-1)!==s.zone)zones.push(s.zone);
          maxRise=max(maxRise,abs(s.y-last.y));maxStep=max(maxStep,hypot(s.x-last.x,s.z-last.z));
          if(abs(s.z+42.8)<.1)minGate=min(minGate,s.doors[2]);
          if(s.ride||abs(s.y-last.y)>.076||hypot(s.x-last.x,s.z-last.z)>footPace(true)/60+.002)fail('step discontinuity');
          if(forward&&s.z>=-16)break;
          last=s
        }
        key('KeyW',false);journey.push(n);
        if(forward){
          if(state()?.zone!=='platform'||abs(state().y-1.65)>.01)fail('platform not reached');
        }else{
          const exit=Subway.near();
          if(state()||exit?.i!==i||exit.j!==j)fail('wrong street exit')
        }
      }
      key('ShiftLeft',false);
      if(zones.join('/')!=='entry/stairs/security/tickets/gates/hall/down/platform/down/hall/gates/tickets/security/stairs/entry')fail('missing zone '+zones);
      rows.push(journey)
   }
   return {name:'all',stations:stations.length,rows,frames,maxRise,maxStep,minGate,maxWorldStep,maxWorldRise}
 }

 function detours(){
   const station=MetroMap.stops[3],data=[];
   const move=(code,goal,limit=940)=>{
     key(code,true);
     for(let k=0;k<limit&&state()&&!goal(state());k++)Subway.step(.01);
     key(code,false);
   };
   const cross=x=>move(x>state().x?'KeyA':'KeyD',p=>abs(p.x-x)<footPace(true)*.005+.001);
   for(const [lane,x] of [[0,-4.08],[1,-2.57],[3,2.57],[4,4.08]]){
     const side=Math.sign(x);
     place(3,2);key('KeyW',true);
     for(let i=0;i<160&&!state();i++)controlHero(1/60);
     key('KeyW',false);key('ShiftRight',true);
     move('KeyW',p=>p.z>=-55.42);cross(side*2.78);
     move('KeyW',()=>false,71);
     const belt=state().z;
     if(belt> -54.15||belt< -54.16-footPace(true)*.01-.001)fail('screening belt');
     move('KeyS',p=>p.z< -55.4);cross(side*4.45);
     move('KeyW',p=>p.z>=-49.44);
     look('ticket-desk',HPI*side,-.49);
     const at=state();
     if(side>0)$('metroGo').click();else{key('KeyE',true);key('KeyE',false)}
     if(!state().ticket||state().checked||at.x!==state().x||at.z!==state().z)fail('ticket pickup');
     look('turn-away',PI,-.079);cross(x);
     move('KeyW',p=>p.z>=-42.82);
     const open=state().doors[lane];if(open<.93)fail('fare gate '+lane);
     move('KeyW',p=>p.z>=-40.5);
     if(!state().checked||!state().ticket)fail('single ticket not validated');
     cross(0);
     move('KeyW',p=>p.z>=-14.53);
     move(side>0?'KeyA':'KeyD',()=>false,2020);
     if(state().ride||abs(state().x-side*4.51)>.01)fail('crossed a misaligned screen door');
     key('KeyQ',true);key('KeyQ',false);move('KeyW',p=>abs(p.x)<.88);
     key('KeyQ',true);key('KeyQ',false);move('KeyW',()=>false,1080);
     if(state()||Subway.near()?.j!==2)fail('side-gate exit');
     key('ShiftRight',false);
     data.push({code:station.exits[2].code,lane,belt,open})
   }
   return {name:'detours',data}
 }
 const ptr=(el,action,id,x,y)=>el.dispatchEvent(new PointerEvent('pointer'+action,{
   pointerType:'touch',pointerId:id,isPrimary:id===44,clientX:x,clientY:y,bubbles:true,cancelable:true
 }));
 function stickEvent(id,action,x=0,y=-1){
   const n=$(id),b=n.getBoundingClientRect();
   ptr(n,action,44,b.left+(.5+x*.44)*b.width,b.top+(.5+y*.44)*b.height)
 }
 function shot(name){
   syncUI();display(.016);
   const s=state(),read=id=>$(id)?.textContent;
   const overlap=[],art=MetroArt.stats();
   if(Object.entries({player,scene,camera,canvas,hud:$('hud'),stick:$('stick')}).some(([k,o])=>o!==identities[k]))fail('replaced street object');
   if(modeCam!==follow||cursorPanel)fail('changed view or cursor mode');
   if(s&&(!art.attached||!$('hud').getBoundingClientRect().width||!$('stick').getBoundingClientRect().width))fail('lost street HUD or station');
   if(s){
     for(const id of ['metroExit','metroGate','metroGo','metroNorth','metroSouth','stick']){
       const n=$(id),b=n.getBoundingClientRect();if(!b.width||n.disabled)continue;
       const h=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);
       if(!n.contains(h))overlap.push([id,h?.id])
     }
   }
   if(s&&!$('promptBar').textContent.trim()&&$('promptBar').classList.contains('actionHint')&&$('promptBar').getBoundingClientRect().height)fail('empty street hint background');
   return {name,...s,hint:read('metroHint'),title:read('metroName'),go:read('metroGo'),
      modeCam,art,gl:renderer.getContext().getError(),p0:[player.x,player.y,player.z],
      boom:camera.position.distanceTo(V(player.x,player.y+1.4,player.z)),overlap}
 }
 function preload(){
   const e=MetroMap.stops[3].exits[2],d=37;
   Object.assign(player,{x:e.x-d*sin(e.a),z:e.z+d*cos(e.a),a:e.a,y:.045,ground:true,fly:false,swim:false});
   const stages=[];
   for(let j=0;j<3;j++){
     if(MetroArt.peek())fail('premature station draw');
     const {phase,primed,attached}=MetroArt.stats();
     if(!attached||phase!==(j>0?1:0)||primed!==(j===2))fail('station did not prepare in stages');
     stages.push([phase,primed])
   }
   return {name:'preload',stages}
 }
 function street(){
   clearButtons();touchUI=touchPinned=true;mouseMode=freeCursor=false;
   place(3,2);
   for(let i=0;i<75;i++){CDRoads.update(player.x,player.z,2);if(!CDRoads.stats().queued)break}
   CDPlaces.update(player.x,player.z,2);display(.016);return shot('street')
 }
 function enter(){
   stickEvent('stick','down');
   for(let k=0;k<300&&!Subway.active();k++)controlHero(1/60);
   if(state()?.zone!=='entry')fail('touch approach');
   return shot('mouth')
 }
 function look(name,a,p){
   const s=state(),n=canvas,x=W*.5,y=H*.4;
   ptr(n,'down',45,x,y);ptr(n,'move',45,x+ang(s.a,a)/.00465,y+(s.p-p)/.00465);
   ptr(n,'up',45,x,y);
   return shot(name)
 }
 function walk(name,end,value,x=0,y=-1){
   const f=s=>!s||end==='z>'&&s.z>=value||end==='z<'&&s.z<=value||end==='ride'&&s.ride||
     end==='station'&&s.i===value&&s.trains.some(r=>r.dir===s.ride&&r.q>1.32&&r.q<5)||
     end==='x'&&s.x>=value;
   const id='stick';
   if(name!=='held'&&(x||y))stickEvent(id,'down',x,y);
   for(let j=0;j<2750&&!f(state());j++)Subway.step(.01);
   if(name==='back'){
      if(stickID!==44||pad.y>-.94)fail('held stick lost on street');
      const l=player.x,b=player.z;
      for(let j=0;j<12;j++)controlHero(1/60);
      if(hypot(player.x-l,player.z-b)<.16)fail('no movement beyond doorway')
   }
   if(x||y)stickEvent(id,'up');
   if(name==='back'&&(stickID!==null||pad.x||pad.y))fail('stick retained after release');
   if(!f(state()))fail('touch blocked: '+name);
   return shot(name)
 }
 function pause(name){
   const p=state();for(let j=0;j<62;j++)Subway.step(.01);
   if(state().x!==p.x||state().z!==p.z)fail('continued after release');
   return shot(name)
 }
 function out(){
   const x=state().x,z=state().z;
   $('metroExit').click();
   if(state()?.x!==x||state()?.z!==z)fail('exit button bypassed stairs');
   return shot('return')
 }
 function done(){
   const e=Subway.near();
   return {name:'done',surface:!Subway.active(),i:e?.i,j:e?.j}
 }
 function labels(frame){
   if(!Subway.active())return null;
   const ids=['metroLevel','metroExit','metroName','metroGate','metroGo','metroHint','metroNorth','metroSouth'];
   const values={},overflow=[];
   for(const id of ids){
     const e=$(id),box=e.getBoundingClientRect();
     if(!box.width)continue;
     values[id]=e.textContent;
     if(box.left<-.5||box.right>innerWidth+.5||box.top<-.5||box.bottom>innerHeight+.5)overflow.push(id)
   }
   return {name:'text-'+frame,values,overflow}
 }
 return {boot,all,detours,preload,street,enter,look,walk,pause,out,done,labels}
}
const raw=unpack(build()).replace(/\n\}\)\(\);<\/script>/,m=>'\nwindow.mp=('+probe.toString()+')();'+m),file=join(out,'game.html'),steps=join(out,'commands.txt'),seq=['mp.boot()'];
seq[0]='mp.boot('+process.argv.includes('--follow')+')';
const english=process.argv.includes('--english');
if(english)seq.push('window.parkLanguage.set(true)');
seq.push('mp.preload()');
function shot(name,cmd){seq.push('mp.'+cmd,':wait 55','mp.labels("'+name+'")',':grab '+join(out,name+'.png'))}
shot('street','street()');shot('mouth','enter()');
function walk(name,end,value,x=0,y=-1){shot(name,'walk('+JSON.stringify([name,end,value,x,y]).slice(1,-1)+')')}
walk('held','z>',-62);shot('stop','pause("stop")');
for(const [name,z]of [['scan',-56.3],['security',-53],['ticket',-49.8]])walk(name,'z>',z);
shot('kiosk','look("kiosk",-Math.PI/2,-.025)');
shot('straight','look("straight",Math.PI,-.115)');
for(const [name,z]of [['fare',-45.5],['open',-43.8],['hall',-40.5],['down',-30],['lower',-26],['platform',-16]])walk(name,'z>',z);
walk('ride','ride',0,1,0);walk('arrive','station',2,0,0);walk('alight','x',-.8,-1,0);shot('return','out()');
for(const [name,z]of [['up',-22],['stairwell',-27.5],['b1',-34.1],['outgate',-39],['outticket',-45.7],['toStreet',-55],['top',-65],['back',-72]])walk(name,'z<',z);
seq.push('mp.done()');
if(!process.argv.includes('--images-only'))seq.push('mp.all()','mp.detours()');
writeFileSync(file,pack(raw));writeFileSync(steps,seq.join('\n'));console.log(out);
const p=spawnSync(process.env.SHRJY_QA_HOST||join(rt,'host','sizerHost.exe'),[file,steps,''+w,''+h,join(out,'profile')],{encoding:'utf8',windowsHide:true,cwd:out,timeout:148000,maxBuffer:13000000});
writeFileSync(join(out,'run.log'),p.stdout+'\n'+p.stderr);
const rows=p.stdout.trim().split(/\r?\n/).filter(l=>l.startsWith('{')).map(l=>JSON.parse(l));
writeFileSync(join(out,'result.json'),JSON.stringify(rows,null,2));
const result=Object.fromEntries(rows.map(o=>[o.name,o]));
assert.deepEqual(result.preload?.stages,[[0,false],[1,false],[1,true]],p.stdout.slice(0,350));
assert.equal(p.status,0,p.stdout.split('\n').filter(l=>l.includes('ERROR')).join('\n').slice(0,480)||p.stderr.slice(-300));
assert(!p.stdout.includes('"ERROR'),p.stdout.split('\n').find(row=>row.startsWith('"ERROR')));
assert(p.stdout.includes('Check [[],'),p.stdout.slice(-310));
const {all,done,boot}=result;
assert.equal(boot.w,w);assert.equal(boot.h,h);
if(!process.argv.includes('--images-only')){
   assert.equal(all.stations,18);assert.equal(all.rows.length,128);
   assert(all.minGate>.8);assert.equal(result.detours?.data.length,4);
   console.log('PASS stations and lanes',all.stations,all.rows.length,all.frames,'steps, max rise',all.maxRise,'max travel',all.maxStep,'gate',all.minGate,'world step/rise',all.maxWorldStep,all.maxWorldRise)
}
for(const q of rows)if(q.gl!=null){assert.deepEqual(q.overlap,[],q.name);assert.equal(q.gl,0,q.name)}
for(const q of rows)if(q.values){
   assert.deepEqual(q.overflow,[],q.name);
   if(english){
     // Same naming rule as ui/language/locations.js. Keep the physical
     // Chinese station names, require every operation and hint in English.
     const value=Object.values(q.values).join(' ').replace(/天府三街|世纪城|科学城|孵化园/g,'');
     assert(!/[\u4e00-\u9fff]/.test(value),q.name+' '+JSON.stringify(q.values));
     if(q.name==='text-mouth')assert.equal(q.values.metroName,'天府三街');
     if(q.name==='text-alight')assert.equal(q.values.metroName,'世纪城')
   }
}
for(const [name,zone] of Object.entries({mouth:'entry',held:'stairs',stop:'stairs',scan:'security',ticket:'tickets',open:'gates',hall:'hall',down:'down',platform:'platform',ride:'train',arrive:'train',alight:'platform',stairwell:'down',b1:'hall',top:'stairs'}))assert.equal(result[name]?.zone,zone,name);
assert.equal(result.ride.ride,-1);assert.equal(result.arrive.i,2);
assert.deepEqual(done,{name:'done',surface:true,i:2,j:0});
console.log('PASS Tianfu 3rd Street B → Century City A by touch',w,h,rows.filter(q=>q.gl!=null).length,'screens');
