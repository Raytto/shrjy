// Real street controls, WebGL snapshots and match simulation on a temporary page.
import { build, pack, unpack } from '../build.mjs';
import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

function suite(){
 capturing=true;modeCam=0;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);mouseMode=false;
 const rules=racketRules();
 const key=(code,down)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 const tap=code=>{key(code,true);key(code,false)};
 const click=()=>{for(const type of ['pointerdown','pointerup'])$('tennisCourt').dispatchEvent(new PointerEvent(type,{button:0,pointerType:'mouse',bubbles:true,cancelable:true}))};
 const look=(x,z,yaw,p=-.2)=>{
   if(gate==='pause')resumeUnlocked();
   leaveLook(false);
   Object.assign(player,{x,z,y:.015,a:yaw,p,fly:false,swim:false,speed:0,ground:true,stool:null});
   closestActors();display(.016)
 };
 const current=()=>Tennis.state(),step=t=>Tennis.step(t,false),show=()=>Tennis.step(0);
 const d7=()=>courts.find(c=>c.vertical),garden=()=>courts.find(c=>c.title.includes('草坪球场'));
 const court=title=>Tennis.courts.find(c=>c.title===title);
 const approach=c=>look(c.x+12.87*c.S,c.z+12.87*c.C,-c.a);
 const setup=()=>{
   const blocked=[];
   const clearance=(title,c,w,d)=>{
     const C=c.C??1,S=c.S??0;
     for(let x=-w;x<=w;x++)for(let z=-d;z<=d;z++){
       if(!z&&c.net)continue;
       const u=c.x+C*x+S*z,v=c.z+C*z-S*x;
       const o=obAt(u,.01,v,.27,1.68,.17);
       if(o)blocked.push([title,x,z,o.type])
     }
   };
   for(const c of Tennis.courts)clearance(c.title,c,4,11);
   clearance('D7',d7(),7,14);clearance('east',garden(),14,7);
   return {blocked:blocked.slice(0,16),count:blocked.length,tennis:Tennis.courts.length,basket:courts.length,
     ping:guiStops.filter(p=>p.kind==='ping').length,ids:districts.filter(d=>d.sportsSpot).map(d=>d.id)}
 };
 function travel(){
   const trips=[];
   for(const d of districts.filter(d=>d.sportsSpot)){
      openAtlas();
      Array.from($('atlasTabs').children).find(b=>b.textContent.includes('玩法')).click();
      const node=$('siteRows').querySelector('[data-site="'+d.id+'"]');
      if(!node||node.hidden)throw Error(d.name+' missing from games list');
      node.click();$('travelBtn').click();
      trips.push({id:d.id,arrived:blip(player,{x:d.a,z:d.b})<.35,prompt:stationPrompt()})
   }
   return trips
 }
 function hoop(i){
   const c=i===2?garden():d7(),sig=i?-1:1;
   look(c.x-(c.vertical?0:4),c.z-(c.vertical?sig*4:0),c.vertical?(sig>0?PI:0):HPI,-.092);
   tap('KeyE');const q=shootout;
   if(!q||q.c!==c)throw Error('Missing basketball '+c.title);
   player.p=.194;key('KeyE',true);
   let h,t=0;
   while(t<2.16){
      const b=courtLaunch(q);h=b.h;
      const v=c.vertical?(h.z-b.z)/b.vz:(h.x-b.x)/b.vx;
      if(arcPoint(b,v).y>h.y-.015)break;
      courtTick(.001);t+=.001
   }
   key('KeyE',false);for(let i=0;i<228;i++)courtTick(1/60);
   const a={title:c.title,score:q.score,side:h.s,board:q.b?.board};
   shotReset();handFire=false;fireKey=false;
   return a
 }
 function view(i){
   if(i===0){const c=d7();look(c.x,c.z+10.58,0,-.12)}
   else if(i===1){const c=garden();look(c.x-10.5,c.z,HPI,-.14)}
   else {const p=guiStops.find(o=>o.kind==='ping');look(p.x+2.1,p.pz+2.78,-.04,-.29)}
   return {i,hint:stationPrompt()}
 }
 function ping(){
   let opened=0;
   for(const p of guiStops.filter(p=>p.kind==='ping')){
      look(p.px,p.pz,0);tap('KeyE');
      if(gate==='tennis'&&$('tcSolo')&&$('sheet').textContent.includes(p.title)&&!$('clubCanvas')){
         $('tcSolo').click();click();step(.499);
         if(current().s.table&&current().s.hits===1)opened++;
         $('tcExit').click()
      }
   }
   return {opened}
 }
 function enter(title){
   setHour(13,true);const c=court(title);approach(c);
   const prompt=stationPrompt();
   tap('KeyE');const m=current();
   if(!m||!$('tcSolo'))throw Error('Failed to enter '+title+' '+gate+' '+prompt);
   $('tcSolo').click();
   return {title,gate,who:m.guest.name,live:crowd.includes(m.guest),distance:blip(m.guest,c),prompt}
 }
 function serve(){
   const m=current();
   key('KeyD',true);step(.238);key('KeyD',false);step(.184);
   click();step(.895);show();
   return {x:m.you.x,hits:m.s.hits,z:m.s.b?.z}
 }
 function rally(stopAtThree){
   const m=current(),s=m.s,bounces=[false,false];let dir=0,move=0,best=0;
   function steer(next){
     if(next===dir)return;
     if(dir)key(dir>0?'ArrowRight':'ArrowLeft',false);
     if(next){key(next>0?'ArrowRight':'ArrowLeft',true);move++}
     dir=next
   }
   for(let i=0;i<36000&&s.phase!=='over';i++){
     if(s.phase==='ready'&&s.serve===1)tap('Space');
     const q=rules.cue(s,m.you);
     if(s.b?.bounces)bounces[s.b.last>0?0:1]=true;
     if(q){
       const dx=q.x-m.you.x-.54;
       steer(abs(dx)>.15&&q.t>.25?Math.sign(dx):0);
       if(q.t<=.151&&!m.you.swing)click()
     }else steer(0);
     step(1/60);best=max(best,s.hits);
     if(stopAtThree&&(s.hits>=3||s.phase==='point'))break
   }
   steer(0);show();
   return {phase:s.phase,hits:s.hits,bounces,last:s.reason,move,ball:s.b,rally:best,score:s.score,games:s.games}
 }
 function exchange(){return rally(true)}
 function finish(){
   const s=current().s;
   for(let i=0;i<3700&&s.phase!=='over';i++){
      if(s.phase==='ready'&&s.serve===1)click();
      step(1/30)
   }
   show();return {phase:s.phase,score:s.score,games:s.games,last:s.reason}
 }
 function realPlay(){
   tap('KeyR');click();capturing=false;
   return true
 }
 function observe(){
   capturing=true;
   const m=current(),bad=dyn.mesh.instanceMatrix.array.subarray(0,dyn.mesh.count*16).findIndex(v=>!Number.isFinite(v));
   return {phase:m.s.phase,hits:m.s.hits,time:m.s.clock,bad}
 }
 function smallScreen(){
   touchPinned=touchUI=true;mouseMode=false;
   enter('桂溪东园');
   const buttons=['tcL','tcR','tcHit','tcExit','tcReset'].map(id=>$(id));
   const accessible=buttons.every(el=>{
     const r=el.getBoundingClientRect();
     return r.width>28&&r.height>22&&document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5)===el
   });
   const m=current(),x0=m.you.x;
   key('ArrowLeft',true);step(.21);key('ArrowLeft',false);step(.12);
   $('tcHit').dispatchEvent(new PointerEvent('pointerdown',{button:0,pointerType:'touch',bubbles:true,cancelable:true}));
   for(let i=0;i<58;i++)step(1/60);
   show();
   return {accessible,move:m.you.x-x0,hits:m.s.hits,size:[W,H]}
 }
 function contest(){tap('KeyR');return rally(false)}
 function contacts(){
   const reasons=[];
   for(const [z,x,y,vz,vy,bounces] of [[.023,0,.53,-12,0,0],[-7,4.8,.091,-12,-6,0],[-10,.13,.091,-12,-6,1]]){
      $('tcReset').click();click();step(.795);
      Object.assign(current().s.b,{x,z,y,vz,vy,bounces,serve:false});step(.019);
      reasons.push(current().s.reason)
   }
   tap('KeyR');const reset=current().s.score.join('-');
   tap('Escape');
   return {reasons,reset,closed:!gate&&!current()&&!paused}
 }
 function destroy(){
   $('tcExit').click();const c=court('桂溪东园');approach(c);const can=Tennis.near()===c;
   const section=c.net[1];explodePiece(section,V(section.x,.51,section.z+.03),3,false,true);
   const gone=!Tennis.near();tap('KeyE');
   const absent=!current();
   beginGame(false,0,true);closeSheet(false);leaveLook(false);
   const next=court('桂溪东园');approach(next);
   return {can,gone,absent,rebuilt:next!==c&&Tennis.near()===next,count:Tennis.courts.length}
 }
 Object.assign(window,{sport:{setup,travel,hoop,view,ping,enter,serve,exchange,finish,contacts,realPlay,observe,contest,destroy,smallScreen}})
}
const host=resolve(process.argv[2]||'tools/film/previewHost.exe');
assert(existsSync(host));
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'sports-'));
const page=unpack(build()),ix=page.lastIndexOf('})();</script>');
assert(ix>0);
writeFileSync(join(dir,'test.html'),pack(page.slice(0,ix)+'\n('+suite.toString()+')();\n'+page.slice(ix)));
const steps=['setup()','travel()','view(0)',':grab D7.png','view(1)',':grab east.png','view(2)',':grab ping.png',
 'hoop(0)','hoop(1)','hoop(2)','ping()','enter("桂溪东园")',':grab ready.png','serve()',':grab serve.png',
 'exchange()',':grab exchange.png','finish()',':grab result.png','contacts()','enter("水电网球场")',':grab side.png',
 'contacts()','enter("桂溪西园")',':grab west.png','realPlay()',':wait 1450','observe()',':grab flight.png','contest()',':grab contest.png','destroy()'];
writeFileSync(join(dir,'steps.txt'),steps.map(s=>s.startsWith(':')?s:'sport.'+s).join('\n'));
console.log('Sports proof',dir);
try{
 const r=spawnSync(host,['test.html','steps.txt','1440','810','profile'],{cwd:dir,encoding:'utf8',timeout:190000,windowsHide:true});
 writeFileSync(join(dir,'proof.log'),(r.stdout||'')+(r.stderr||''));
 assert.equal(r.status,0,r.error?.message||r.stderr||r.stdout.slice(-960));
 const rows=r.stdout.trim().split(/\r?\n/);
 assert.equal(rows.pop(),'Check [[],0]');
 const [boot,map,trips,d7,east,ping,north,south,outdoor,opened,start,serve,exchange,result,points,side,more,west,live,flight,contest,reset]=rows.map(s=>JSON.parse(s));
 assert(boot[1]&&!boot[4].length);
 assert(map.tennis===10&&map.ping===2&&map.count===0&&map.ids.length===2,JSON.stringify(map));
 assert(trips.every(t=>t.arrived&&t.prompt.includes('E')),JSON.stringify(trips));
 assert(live&&flight.bad===-1&&flight.hits>0&&flight.time>=.16,JSON.stringify(flight));
 assert(contest.phase==='over'&&contest.score[0]>0,JSON.stringify(contest));
 assert(north.side===1&&south.side===-1&&[north,south,outdoor].every(r=>r.score===3));
 assert.equal(opened.opened,2);
 for(const m of [start,side,west])assert(m.live&&m.distance<20&&m.gate==='tennis'&&m.prompt.includes('网球'),JSON.stringify(m));
 assert(serve.x>1&&serve.hits===1&&serve.z<11.38);
 assert(exchange.hits>=3&&exchange.bounces.every(Boolean),JSON.stringify(exchange));
 assert(result.phase==='over'&&Math.max(...result.score)>=4&&Math.abs(result.score[0]-result.score[1])>=2&&Math.max(...result.games)===1);
 for(const m of [points,more]){
    assert(m.closed&&m.reset==='0-0');
    for(const [i,v] of ['net','out','twice'].entries())assert(m.reasons[i].includes(v))
 }
 assert.deepEqual(reset,{can:true,gone:true,absent:true,rebuilt:true,count:10});
 if(process.argv.includes('--touch')){
   for(const [w,h] of [[844,390],[740,360]]){
      const stem='touch-'+w;
      writeFileSync(join(dir,stem+'.txt'),'sport.smallScreen()\n:grab '+stem+'.png\nsport.contacts()');
      const mobile=spawnSync(host,['test.html',stem+'.txt',String(w),String(h),'profile'],{cwd:dir,encoding:'utf8',timeout:120000,windowsHide:true});
      writeFileSync(join(dir,stem+'.log'),(mobile.stdout||'')+(mobile.stderr||''));
      assert.equal(mobile.status,0,mobile.error?.message||mobile.stderr||mobile.stdout.slice(-720));
      const lines=mobile.stdout.trim().split(/\r?\n/);
      assert.equal(lines.pop(),'Check [[],0]');
      const [,test,exit]=lines.map(s=>JSON.parse(s));
      assert(test.accessible&&test.move<-.65&&test.hits===1&&exit.closed,JSON.stringify({test,exit}));
      console.log('Touch layout',JSON.stringify(test))
   }
 }
 console.log('PASS',JSON.stringify({map,trips,hoops:[north.score,south.score,outdoor.score],opened,exchange,result,flight,contest,reset}))
}finally{
 await rm(join(dir,'profile'),{recursive:true,force:true,maxRetries:12,retryDelay:140})
}
