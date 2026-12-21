// Full local build with a test-only observation API. This does not ship.
import {build,pack,unpack} from '../build.mjs';
import {createHash} from 'node:crypto';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {validateOutings} from './street-play-results.mjs';
function outings(){
 const check=(v,m)=>{if(!v)throw Error(m)};
 function init(){
   capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);resumeUnlocked();
   Object.assign(guard,{touring:true,nextIn:null,hp:80,teaChips:165,learn:false});
   BasinRain.choose(1);setHour(13,true);clearButtons();modeCam=0;
   if(W<=920){touchPinned=touchUI=true;mouseMode=false;syncUI();budget.tier=1}
   return {step:'init',size:[W,H],touchUI,tier:budget.tier}
 }
 function jump(x,z,h,a=0){
   if(W<=920)budget.tier=1;
   setHour(h,true);CityLife.reset();
   Object.assign(player,{x,y:floorAt(x,.37,z,.24),z,a,p:-.45,swim:false,fly:false,vx:0,vy:0,vz:0,speed:0,ground:true});
   clearButtons();viewCamera(.016);display(.016);
   for(let i=0;i<10;i++){CDRoads.update(x,z,2);if(!CDRoads.stats().queued)break}
   CDPlaces.update(x,z,3);
 }

 function survey(){
   const data=[];
   const spots=[['showSouth',...GuixiGarden.P(1965,855)],['showNorth',...GuixiGarden.P(1965,800)],
     ['bikeWest',...GuixiGarden.P(826,579)],['bikeEast',...GuixiGarden.P(1262,593)],
     ['C7',...gp(27,1154,443)],['D3',...gp(27,1510,537)],
     ['jiaozi',...gp(92,422.85,69.4)],['jiaoziN',...gp(92,414,55)],['jiaoziS',...gp(92,414,83)],
     ['stones',-1872,-2844],['stones2',...gp(88,169,146)],['stones3',...gp(88,185,161)]];
   const can=(x,z,r)=>!obAt(x,.14,z,r,3,.2)&&!overWater(x,z)&&abs(floorAt(x,.37,z,.2))<.28;
   for(const [id,X,Z] of spots){
     jump(X,Z,13);
     const best=[null,null,null,null],score=[0,0,0,0];
     for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++){
       const x=round((X+i*3)*4)/4,z=round((Z+j*3)*4)/4;
       if(!can(x,z,2.62))continue;
       const r=can(x,z,9)?9:can(x,z,5.4)?5.4:can(x,z,4.4)?4.4:2.62;
       const grass=GuixiGarden.spaceAt(x,z,2.5)||CDPlaces.parkLawn(x,z,2.5);
       const path=GuixiGarden.paths.find(b=>b.p.some(p=>hypot(p[0]-x,p[1]-z)<b.w*.24));
       const water=[0,1,2,3].some(i=>overWater(x+sin(i*HPI)*6,z+cos(i*HPI)*6));
       const key=path?1:water?2:RoadReal.clearLane(x,z,3.2,true)?3:0;
       const val=r-(abs(i)+abs(j))*.31;
       if(score[key]<val){
         score[key]=val;best[key]=[x,z,+floorAt(x,.37,z,.2).toFixed(3),r,!!path,!!grass,ranStep(x,z)]
       }
     }
     const near=[...parkStops,...guiStops].filter(p=>hypot(p.x-X,p.z-Z)<16).map(p=>[p.name,p.kind,p.x,p.y,p.z,p.a,p.px,p.pz]);
     data.push([id,X,Z,best,near])
   }
   return {step:'survey',sites:StreetPlay.inspect().sites.map(q=>q.id),data,sun:uniforms.solar.value.toArray()}
 }
 function observe(x,z,a=0){
   jump(x,z+1.75,13,a);
   for(let i=0;i<15;i++)simulate(1/60);
   display(.016);
   return {step:'site',x,z,a,y:player.y,site:StreetPlay.inspect().selected?.id,gl:renderer.getContext().getError()}
 }
 function step(t,full=false){
   for(let i=0,n=ceil(t*60);i<n;i++){
     if(full)simulate(t/n);else {sim+=t/n;StreetPlay.tick(t/n)}
   }
   display(.016)
 }
 function press(k='e',t=.02,method=touchUI?'touch':'keys'){
   const b=$('streetPlay')?.querySelector('[data-action="'+k+'"]');
   check(b&&!b.hidden&&StreetPlay.active(k),'missing '+k+' at '+[player.x,player.z]+' '+$('streetPlay')?.textContent);
   const physical=b.firstElementChild.textContent;
   const send=down=>{
     if(method==='touch'){
       b.dispatchEvent(new PointerEvent('pointer'+(down?'down':'up'),{pointerId:7,pointerType:'touch',bubbles:true,cancelable:true}))
     }else if(method==='pad')StreetPlay[down?'down':'up'](k,'pad');
     else dispatchEvent(new KeyboardEvent('key'+(down?'down':'up'),{code:'Key'+physical,cancelable:true}))
   };
   send(true);step(t);send(false);step(.067)
 }
 function place(id,dx=0,dz=1.88,p=-.58,a=0,h=13){
   const q=StreetPlay.site(id);check(q,'missing '+id);
   jump(q.x+dx,q.z+dz,h,a);
   player.p=p;step(.17,true);return q
 }
 function record(name,q,fields={}){
   const node=$('streetPlay'),r=node?.getBoundingClientRect(),voice=CityLife.inspect().voice;
   return {step:name,at:[player.x,player.y,player.z],current:StreetPlay.inspect().selected?.id,
     hud:node&&!node.hidden?node.innerText:'',bounds:r&&[r.x,r.y,r.width,r.height],voice:voice?.text,
     mode:gate||'',gl:renderer.getContext().getError(),...fields}
 }
 function drain(n){
   let q=StreetPlay.site('drain');
   if(!n)q=place('drain',-.16,1.58,-.66,.11);
   if(n===1){BasinRain.choose(2);step(.6,true);BasinRain.choose(1);step(.36,true)}
   if(n===2){for(let i=0;i<3;i++){press();step(.28,true)}step(.45,true)}
   if(n===3){step(2.31,true);player.p=-.35;display(.02)}
   if(n===4){player.p=-.66;press('f');step(2.4,true)}
   if(n===5){press('f');step(.6,true)}
   return record('drain-'+n,q,{water:q.sea,gap:q.gap,depth:q.depth,bay:q.bay,dam:q.dam,push:q.push,stranded:q.stranded})
 }
 function ink(n){
   let q=StreetPlay.site('ink');
   if(!n)q=place('ink',0,2.07,-.62,0);
   if(n===1)step(8.73);
   if(n===2){press('e',.88);step(.43,true)}
   if(n===3){
     Object.assign(player,{x:q.x+sunlight.x*1.57,z:q.z+sunlight.z*1.57,p:-1.13});
     step(.72,true);step(4.21)
   }
   if(n===4){
     Object.assign(player,{x:q.x,z:q.z+2.07,p:-.59});step(.14,true);press('f');step(2.05)
   }
   if(n===5){press('e',2.16);step(.43)}
   return record('ink-'+n,q,{ink:q.ink,direct:q.direct,shade:q.shade,relay:q.relay,bleed:q.bleed})
 }
 function stalk(n){
   let q=StreetPlay.site('stalk');
   if(!n)q=place('stalk',-1.11,.25,-.37,1.54);
   if(n===1){press('f');press('f');step(.22)}
   if(n===2){press('e',.76);step(.19,true)}
   if(n===3){press('e',1.76);step(.1,true)}
   if(n===4){press('e');step(.18,true)}
   if(n===5){press('f',.96);step(.48,true)}
   return record('stalk-'+n,q,{bench:q.bench?.title,leaf:q.leaf,playing:q.playing,won:q.defends,
      stem:q.outcome,gift:q.offered,round:q.round})
 }
 function stack(n){
   let q=StreetPlay.site('stack');
   if(!n)q=place('stack',0,1.45,-.66);
   if(n>0&&n<=5){press();press('f');press('e',.86);step(.17,true)}
   if(n===6)step(3.12,true);
   if(n===7){press();step(1.36,true)}
   if(n===8){player.a=.72;press();press('e',.07);step(.75,true)}
   return record('stack-'+n,q,{stack:q.stack.length,fallen:q.fallen.length,round:q.stack.at(-1)?.round,
     held:!!q.held,flat:q.flat,wet:overWater(player.x,player.z),fishing:Angling.near()?.kind})
 }
 function trees(){
   const trees=[];
   for(const [x,z] of [[-507,-4744],[-650,-4809],[-644,-4500]]){
     jump(x,z,13);step(.12,true);
     const notes=[];
     region(x,z,34,o=>{
       if(o.type!=='tree')return;
       notes.push([+o.x.toFixed(3),+o.z.toFixed(3),+o.h.toFixed(2),+hypot(x-o.x,z-o.z).toFixed(1),!!o.dead])
     });
     trees.push([x,z,notes.sort((a,b)=>a[3]-b[3]).slice(0,9)])
   }
   return {step:'trees',trees}
 }
 function move(x,z){
   dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW',cancelable:true}));
   let count=0;
   while(++count<168&&hypot(player.x-x,player.z-z)>.14){
     player.a=atan2(x-player.x,player.z-z);
     simulate(1/60)
   }
   dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW',cancelable:true}));
   step(.22,true);return count
 }
 function kite(n){
   let q=StreetPlay.site('kite');
   if(!n)q=place('kite',1.1,1.66,-.48,-.76);
   if(n===1){press();move(q.x+3,q.z+.86);player.a=-1.47;player.p=.14;step(.27,true)}
   if(n===2){press('f',3.21);step(1.72,true);player.p=.84;display(.016)}
   if(n===3){press('e',6);step(.82);if(q.playing&&q.line<=1.56)press();step(.25,true)}
   if(n===4){q=place('kite',.22,.52,-.35,-.74);if(!q.playing)press();
     move(q.x+1.72,q.z);move(q.x-5.71,q.z);player.a=-1.14;player.p=.26;step(1.7,true)}
   if(n===5){
     move(-649.83,-4501.22);move(-652.84,-4501.22);move(-652.84,-4499.46);
     player.a=1.75;player.p=.26;step(.23,true);
     if(q.stuck)press()
   }
   if(n===6){if(q.stuck)press();step(.32,true)}
   return record('kite-'+n,q,{height:q.k.y,flight:q.flight,playing:q.playing,high:q.high,
     x:q.k.x,z:q.k.z,tree:!!q.tree,stuck:q.stuck,jolts:q.jolts,line:q.line})
 }
 function bike(n){
   let q=StreetPlay.site('saddle0');
   if(!n){step(.2,true);q=place('saddle0',.39,1.17,-.528,-.311)}
   if(n===1){BasinRain.choose(2);step(.35,true);BasinRain.choose(1);step(.28,true)}
   if(n===2){press('f',.12);step(.36,true)}
   if(n===3){player.a=1.22;player.p=-.19;step(.74,true)}
   if(n===4){q=place('saddle1',.28,1.16,-.54,-.28);press('f',1.03);step(.55,true)}
   if(n===5){
     q=place('saddle1',.28,1.16,-.54,-.28);streetKey();step(.15,true);
     if(vehicle?.originRack===q.stop){rideKey();step(.29,true)}
   }
   return record('bike-'+n,q,{wet:q.wet,target:q.twin.wet,spill:q.spill,dead:q.stop.o.dead,hidden:q.stop.o.hidden,
      stop:nearestStop()?.kind,borrowed:vehicle?.style})
 }
 function tin(n){
   const q=StreetPlay.site('tin'),can=q.tins[0],full=q.tins[1],get=()=>StreetKick.states.get(can.id);
   const hit=()=>{
     if(touchUI)$('streetKick')?.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:21,pointerType:'touch'}));
     else {
       const code='Key'+SceneKeys.label('kick','F');
       for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code,cancelable:true}))
     }
   };
   if(!n){place('tin',-3.54,0,-.54,HPI);step(.27,true)}
   if(n===1){hit();step(.218,true)}
   if(n===2)step(2.58,true);
   if(n===3){
     const b=get();
     if(b){step(.7,true);Object.assign(player,{x:b.x-.77,z:b.z,a:atan2(q.person.x-b.x,b.z-q.person.z)});step(.2,true);if(StreetKick.near())hit();step(.48,true)}
   }
   if(n===4){player.z+=.36;step(2.44,true)}
   if(n===5){jump(full.x-.73,full.z,13,HPI);step(.11,true);move(full.x-.18,full.z);step(2.37,true)}
   if(n===6){
     const b=get();
     if(b){jump(b.x-.738,b.z,13,HPI);step(.16,true);player.p=-1.1;step(.09,true)}
   }
   if(n===7){
     const b=get();
     if(b){player.a=atan2(q.person.x-b.x,b.z-q.person.z);player.p=-.48;step(.09,true);hit();step(3.48,true)}
   }
   if(n===8){step(11.84);step(.23,true)}
   if(n===9){
     const t=StreetKick.states.get(full.id);
     if(t){
       jump(t.x,t.z,13,HPI);step(.32,true);
       for(const type of ['keydown','keyup']){
         dispatchEvent(new KeyboardEvent(type,{code:'Space',cancelable:true}));step(type==='keydown'?.145:1.24,true)
       }
     }
   }
   const rows=q.tins.map(t=>{
     const b=StreetKick.states.get(t.id);
     return b&&{x:b.x,y:b.y,z:b.z,rest:b.rest,vx:b.vx,vz:b.vz,fill:b.fill,flat:b.flat,
          d:hypot(b.x-t.x,b.z-t.z),returns:b.returns,wait:b.passWait}
   });
   return record('tin-'+n,q,{bench:q.bench?.title,count:q.count,side:q.side,near:StreetKick.near()?.id,
     flip:BottleFlip.near()?.id,kick:$('streetKick')?.hidden,departed:q.departed,rows})
 }
 function tail(n,style=0){
   const q=StreetPlay.site('tail');
   if(!n){
     const world=MotorNet._practice;
     check(world.prepare(),'local customer');
     const s=MotorNet.sites.find(o=>o.kind==='wash');
     const a=s.a;
     jump(s.x-sin(a)*3.54,s.z+cos(a)*3.54,13,a);
     const c=world._car(style,{x:s.x,z:s.z,y:0,a},true);
     c.sp=c.vx=c.vz=0;
     player.p=-.221;step(.75,true)
   }
   if(n===1){press('f');step(.82,true)}
   if(n===2){press('e',.12);step(.78,true)}
   if(n===3){press('f');step(.38,true)}
   if(n===4)step(.96,true);
   if(n===5){press('e',.77);step(.78,true)}
   if(n===6){BasinRain.choose(2);step(1.68,true);BasinRain.choose(1);step(.24,true)}
   return record('tail-'+n,q,{site:q.site?.name,eyes:q.eyes,mouth:q.mouth,style:q.car?.style,
     wash:q.clean,wipe:q.wipe,car:q.car&&[q.car.x,q.car.y,q.car.z],cash:Online.solo?.cash})
 }
 let device;
 function buttons(i=-1){
   if(!device){
     device={index:0,id:'Test Standard Gamepad',connected:true,mapping:'standard',axes:[0,0,0,0],buttons:new Array(17).fill(0)};
     Object.defineProperty(document,'hasFocus',{configurable:true,value:()=>true});
     Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[device]});
     Controller.poll(.016)
   }
   device.buttons.fill(0);if(i>=0)device.buttons[i]=1;Controller.poll(.016)
 }
 function controls(n){
   if(!n){
     window.parkLanguage.set(true);syncUI();place('ink',0,2.07,-.62,0);
     buttons(3);step(.097);buttons();step(.16,true)
   }
   if(n===1){buttons(15);step(.88);buttons();step(.13,true)}
   if(n===2){
     const q=place('stalk',-1.11,.25,-.37,1.54);
     if(!q.playing)press('f',.04,'touch');
     const btn=$('streetPlay').querySelector('[data-action="e"]');
     for(const type of ['pointerdown','pointercancel']){
       btn.dispatchEvent(new PointerEvent(type,{pointerId:31,pointerType:'touch',bubbles:true,cancelable:true}));
       step(type==='pointerdown'?.76:.11)
     }
   }
   if(n===3){
     const code='Key'+SceneKeys.label('play-e','E');
     dispatchEvent(new KeyboardEvent('keydown',{code,cancelable:true}));step(.76);
     dispatchEvent(new Event('blur'));
     dispatchEvent(new KeyboardEvent('keyup',{code,cancelable:true}));step(.17)
   }
   if(n===4){jump(-165,191,13);step(.19,true)}
   const ink=StreetPlay.site('ink'),leaf=StreetPlay.site('stalk');
   return record('controls-'+n,n<2?ink:leaf,{pad:padActive,english:window.parkLanguage.en,relay:ink.relay,
      marked:ink.marked,round:leaf.round,held:StreetPlay.held(leaf,'e'),playing:leaf.playing})
 }
 function frame(n){
   const q=StreetPlay.site('drain');
   function hit(){
     const btn=$('streetPlay').querySelector('[data-action="e"]');
     if(touchUI)for(const type of ['pointerdown','pointerup'])
       btn.dispatchEvent(new PointerEvent(type,{pointerId:34,pointerType:'touch',bubbles:true,cancelable:true}));
     else {
       const code='Key'+btn.firstElementChild.textContent;
       for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code,cancelable:true}))
     }
   }
   function arrive(third=0){
     modeCam=third;
     jump(-165,191,13);step(.08,true);
     place('drain',-.16,1.58,-.04,.11);
   }
   if(n===0)arrive();
   if(n===1){hit();step(.131,true)}
   if(n===2)step(.34,true);
   if(n===3){arrive();hit();step(.082,true);player.p=.094;player.a=.27;step(.41,true)}
   if(n===4){hit();step(.47,true)}
   if(n===5){arrive(1);hit();step(.42,true);modeCam=0}
   return record('focus-'+n,q,{pitch:player.p,yaw:player.a,steps:q.steps,device:touchUI?'touch':'keys'})
 }
 function done(){return {step:'end',ok:true}}
 return {init,survey,observe,drain,ink,stalk,stack,trees,kite,bike,tin,tail,controls,frame,done}
}
const [host='tools/film/previewHost.exe',selection='survey',w='1280',h='720']=process.argv.slice(2);
const root=process.env.CWW_JOB_RUNTIME||tmpdir();mkdirSync(root,{recursive:true});
const dir=mkdtempSync(join(root,'street-play-')),end='\n})();</script>',source=unpack(build());
const page=source
 .replace('return {orbDescribe,orbBody,orbVehicles,','return {_practice:Solo,orbDescribe,orbBody,orbVehicles,')
 .replace('return {clock,busy,current,byId,booked,tick,prepare,reset,send,washes,riderBike,','return {_car:deliver,clock,busy,current,byId,booked,tick,prepare,reset,send,washes,riderBike,')
 .replace(end,()=>';window.outings=('+outings.toString()+')();'+end)
 .replace('<head>',()=>'<head><script>window.addEventListener("unhandledrejection",e=>window.bootFault=e.reason?.stack)</script>');
const hash=createHash('sha256').update(source).digest('hex'),steps=['window.bootFault||outings.init()'];
const run=(expr,name)=>{steps.push('outings.'+expr);if(name)steps.push(':wait 85',':grab '+name+'.png')};
if(selection==='survey')run('survey()');
if(selection.includes('trees'))run('trees()');
if(selection.includes('stack'))for(let i=0;i<9;i++)run('stack('+i+')','stack-'+i);
if(selection.includes('kite'))for(let i=0;i<7;i++)run('kite('+i+')','kite-'+i);
if(selection.includes('bike'))for(let i=0;i<6;i++)run('bike('+i+')','bike-'+i);
if(selection.includes('tin'))for(let i=0;i<10;i++)run('tin('+i+')','tin-'+i);
if(selection.includes('focus'))for(let i=0;i<6;i++)run('frame('+i+')','focus-'+i);
if(selection.includes('tail'))for(const style of [0,7,35]){
  for(let i=0;i<7;i++)run('tail('+i+','+style+')','tail'+style+'-'+i);
}
for(const name of ['drain','ink','stalk'])if(selection.split(',').includes(name))
  for(let i=0;i<6;i++)run(name+'('+i+')',name+'-'+i);
if(selection==='see')for(const pair of process.argv.slice(6))run('observe('+pair+')',pair);
if(selection.includes('controls'))for(let i=0;i<5;i++)run('controls('+i+')','controls-'+i);
run('done()');
writeFileSync(join(dir,'game.html'),pack(page));writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
console.log(dir,hash);
const p=spawnSync(resolve(host),['game.html','steps.txt',w,h,'profile'],{cwd:dir,windowsHide:true,timeout:210000,maxBuffer:8e6,encoding:'utf8'});
const text=(p.stdout||'')+'\n'+(p.stderr||'');writeFileSync(join(dir,'host.log'),text);assert.ifError(p.error);
const rows=text.split(/\r?\n/).filter(v=>v.startsWith('{')&&v.includes('"step":')).map(v=>JSON.parse(v));
writeFileSync(join(dir,'report.json'),JSON.stringify({hash,rows},null,2));
for(const r of rows)console.log(r.step,r.info||'',r.gl??'');
for(const e of text.split(/\r?\n/).filter(v=>v.includes('ERROR')).slice(0,5))console.log(e.slice(0,240));
assert.equal(p.status,0,text.slice(-340));assert(text.includes('Check [[],0]'));
assert(!text.includes('ERROR renderer'),'WebView2 renderer fault');
assert.equal(rows.length,steps.filter(s=>!s.startsWith(':')).length);
assert(rows.at(-1).ok&&rows.every(q=>!q.gl));
validateOutings(rows);
console.log('PASS',rows.length);
