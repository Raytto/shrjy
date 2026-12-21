// Full-city WebView2 probes. Inject helpers only into an isolated test page.
import {build,pack,unpack} from '../build.mjs';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {tmpdir} from 'node:os';

function lab(){
 capturing=true;modeCam=0;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);setHour(13,true);
 // The background host cannot grant pointer lock after a synthetic exit.
 mouseMode=false;guard.touring=true;
 const r=racketRules(),checks=[];
 const ok=(v,t)=>{if(!v)checks.push(t)};
 const key=(code,d)=>dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 const tap=k=>{key(k,true);key(k,false)};
 const tc=()=>Tennis.state(),step=t=>Tennis.step(t,false),show=()=>Tennis.step(0);
 const point=(event,x,y,type='mouse')=>$('tennisCourt').dispatchEvent(new PointerEvent('pointer'+event,{
   clientX:x,clientY:y,button:0,pointerId:2,pointerType:type,bubbles:true,cancelable:true}));
 function look(x,z,a=0){
   if(gate==='pause')resumeUnlocked();
   leaveLook(false);
   Object.assign(player,{x,z,y:.016,a,p:-.148,fly:false,swim:false,speed:0,ground:true,stool:null});
   closestActors();display(.016);drawBattleHUD()
 }
 const nets=()=>Tennis.courts,tables=()=>[...parkStops,...guiStops,...new Set([...streetSeats.values()].flat())].filter(p=>p.kind==='ping');
 function sites(){
   const rows=[];
   for(const c of nets()){
     const base=r.sites[c.id];
     ok(base&&hypot(c.x-base.x,c.z-base.z)<.01&&abs(c.a-base.a)<.001,'net '+c.title);
     for(const [x,z] of [[0,9.1],[6,13],[-7.37,-15.48],[0,-15.75],[-6,-9],[7.4,15.5]]){
       Object.assign(player,{x:c.x+c.C*x+c.S*z,z:c.z+c.C*z-c.S*x,y:.017,a:PI-c.a});closestActors();
       const hud=StreetHud.action(guard);
       ok(Tennis.near()===c&&hud&&!$('streetAction').hidden&&$('streetButton').textContent==='E'&&
         $('streetVerb').textContent.includes('网球'),'E '+[c.id,x,z,stationPrompt(),$('streetVerb').textContent]);rows.push([c.id,x,z])
     }
   }
   for(const p of tables()){
     const c=r.sites.find(v=>v.table&&hypot(v.x-p.o.x,v.z-p.o.z)<.01);
     ok(c&&hypot(cos(c.a)-cos(p.a),sin(c.a)-sin(p.a))<.01,'table '+p.title)
   }
   ok(tables().length===17&&nets().length===10,'venue count');
   return {points:rows.length,nets:nets().length,tables:tables().length}
 }
 function arrive(idx){
   const c=r.sites[idx];
   const v=idx===9?9.1:idx===10?2.385:2.35;
   look(c.x+sin(c.a)*v,c.z+cos(c.a)*v,-c.a);
   return {id:idx,prompt:stationPrompt(),action:$('streetAction').textContent,near:Tennis.near()?.id}
 }
 function open(idx){
   if(touchUI)streetKey(true);else tap('KeyE');const m=tc();
   ok(gate==='tennis'&&m?.c.id===idx&&$('tcSolo')&&!$('clubCanvas'),'open '+[idx,gate,m?.c.id]);
   if(!m)return {failed:idx};
   for(const n of [2,3,1]){
     $('tcMenu').querySelector('[data-count="'+n+'"]').click();
     ok(m.n===n&&$('tcMenu').textContent.includes(n+' 局'),'count '+n)
   }
   return {open:m.c.title,mode:m.mode}
 }
 function start(){
   $('tcSolo').click();const m=tc();
   ok(m.s.phase==='ready'&&m.mode==='play'&&!$('clubCanvas'),'city draw');
   show();return {m:m.c.id,guest:m.guest.name,frame:!!$('tcScore')}
 }
 function serve(){
   point('down',500,400);point('up',500,400);
   step(tc().s.table?.187:.411);show();
   ok(tc().s.phase==='toss','toss');return {s:tc().s.phase}
 }
 function play(stage){
   const m=tc(),s=m.s,d=r.dims(s),k=s.table;
   if(stage===0){step(k?.505:.72);show();return {phase:s.phase,hits:s.hits,b:s.b}}
   let move=0,hit=0;
   const steer=v=>{if(v===move)return;if(move)key(move>0?'KeyD':'KeyA',false);if(v)key(v>0?'KeyD':'KeyA',true);move=v};
   for(let j=0;j<600;j++){
     const q=r.cue(s,m.you);
     if(s.phase==='point'||s.phase==='over')break;
     if(q){
       const dx=q.x-m.you.x+(m.c.id===10||m.c.id===13?1:-1)*d.reach*.62;
       steer(abs(dx)>(k?.069:.193)?Math.sign(dx):0);
       if(q.t<=d.wind+.006){
         steer(0);show();
         if(stage===1){
           ok(!$('tcRing').hidden&&$('tcRing').classList.contains('tcNow'),'green ring '+[m.c.id,q.fore,q.t,q.reachable]);
           ok(q.fore===(m.c.id!==10&&m.c.id!==13),'right hand stance '+m.c.id);
           return {hint:$('tcTip').textContent,ring:$('tcRing').className,q}
         }
         const target=s.hits+1;
         point('down',600,428);point('move',617,311);point('up',617,310);
         ok(m.you.swing>0,'stroke '+m.c.id);
         for(let i=0;i<43&&s.phase==='live'&&s.hits<target;i++)step(1/180);
         hit++;show();
         ok(s.hits===target,'return '+[m.c.id,s.hits,target,s.reason]);
         return {s:s.phase,hits:s.hits,fore:m.you.fore,x:m.you.x,goal:q.x}
       }
     }else steer(0);
     step(.01)
   }
   steer(0);show();checks.push('no return '+[m.c.id,stage,s.phase,s.hits,s.reason]);return {hit}
 }
 function exit(){
   tap('Escape');ok(!tc()&&!gate&&!paused,'exit');
   return {back:!gate,checks}
 }
 function inspect(){
   // QA-only orbit after a real return. Do not move the bat, player or ball.
   const m=tc(),{s,c}=m,p=m.you,t=s.table;
   const a=(u,y,v)=>V(c.x+u*c.C+v*c.S,y,c.z-u*c.S+v*c.C);
   const dir=p.fore?1:-1;
   camera.position.copy(a(p.x+dir*(t?2.81:4.87),t?1.63:1.95,(t?1.3:10.1)));
   camera.lookAt(a(p.x,.981,t?1.735:11.57));camera.fov=t?47:34;
   camera.updateProjectionMatrix();camera.updateMatrixWorld();render();
   return {side:p.side,fore:p.fore,hand:p.hand,contact:r.head(s,p)}
 }
 function full(){
   $('tcReset').click();
   const m=tc(),s=m.s;let move=0,wrong=false;
   function steer(v){
     if(v===move)return;
     if(move)key(move>0?'KeyD':'KeyA',false);
     if(v)key(v>0?'KeyD':'KeyA',true);
     move=v
   }
   for(let i=0;i<26000&&s.phase!=='over';i++){
     if(s.phase==='ready'&&s.serve===1)tap('Space');
     const q=r.cue(s,m.you);
     if(q){
       const dx=q.x-m.you.x-.33;
       steer(abs(dx)>.046&&q.t>.162?Math.sign(dx):0);
       if(q.t<=.114&&!m.you.swing){
         if(!wrong){
           point('down',630,302);point('move',626,481);point('up',626,481);wrong=true;
           for(let n=0;n<100&&s.phase==='live';n++)step(1/60);
           ok(s.last===-1&&s.score[1]===1&&s.hits>=3,'downward stroke must lose a point')
         }else tap('Space')
       }
     }else steer(0);
     step(s.phase==='point'?.29:1/60)
   }
   steer(0);show();
   ok(wrong&&s.phase==='over'&&max(...s.score)>=11&&abs(s.score[0]-s.score[1])>=2&&s.best>=3,'full table match '+s.score);
   return {pingScore:s.score,best:s.best,games:s.games,reason:s.reason}
 }
 function damage(){
   arrive(13);open(13);start();
   const o=tc().c.stop.o;
   explodePiece(o,V(o.x,.79,o.z+.03),3,false,true);step(.03);
   ok(o.dead&&!tc()&&!gate&&!paused,'destroyed table released');
   return {destroyed:o.dead,closed:!tc()&&!gate}
 }
 function english(){
   const en=window.parkLanguage.en;
   window.parkLanguage.set(true);arrive(11);streetKey(true);
   ok(!!$('tcSolo')&&$('tcMenu').textContent.includes('Table tennis'),'English lobby');
   $('tcSolo').click();show();
   ok($('tcGames').textContent.includes('Game 1')&&$('tcTip').textContent.includes('serve'),'English score');
   const english=$('tcTip').textContent;
   window.parkLanguage.set(en);return {english}
 }
 function phone(){
   touchPinned=touchUI=true;mouseMode=false;
   arrive(11);open(11);start();
   const a=$('tcL'),ev=(b,what)=>b.dispatchEvent(new PointerEvent('pointer'+what,{button:0,pointerType:'touch',bubbles:true,cancelable:true}));
   ev(a,'down');step(.21);ev(a,'up');step(.1);
   const x=tc().you.x;
   ev($('tcHit'),'down');step(.511);show();
   ok(x<-.38&&tc().s.hits===1,'touch movement and serve');
   for(const id of ['tcHit','tcL','tcR','tcExit','tcReset']){
     const el=$(id),q=el.getBoundingClientRect();
     ok(q.width>28&&q.height>22&&document.elementFromPoint(q.left+q.width/2,q.top+q.height/2)===el,'touch '+[id,W,H])
   }
   return {W,H,x,hits:tc().s.hits}
 }
 function pads(){
   const draw=()=>{display(1/60);drawBattleHUD()};
   return withPad({draw,expect:ok},({btn,packet,locks})=>{
     const results=[];btn(0);setHour(13,true);
     for(const id of [9,10]){
       arrive(id);btn(15,2);
       ok(!!$('tcSolo')&&tc()?.n===2&&document.activeElement===$('tcSolo'),'X and lobby focus '+id);
       btn(0,0);
       const m=tc(),s=m.s,d=r.dims(s);
       let hand=null;
       for(let i=0;i<700&&s.hits<3&&s.phase!=='point';i++){
         const p=m.you,q=r.cue(s,p),dx=q?q.x-p.x+(s.table?1:-1)*d.reach*.62:0;
         if(q&&q.t<=d.wind+.006&&hand===null){
           packet();hand=q.fore;btn(0)
         }else packet([],[abs(dx)>(s.table?.069:.193)?Math.sign(dx)*.9:0]);
         step(1/120)
       }
       show();
       ok(s.hits===3&&hand===!s.table&&m.you.fore===hand,'right arm pad return '+[id,s.hits,hand]);
       results.push({id,fore:hand,hits:s.hits});btn(1);
       ok(!tc()&&!gate&&!paused&&!locks(),'B quit '+id)
     }
     return {pad:results}
   })
 }
 window.lab={sites,arrive,open,start,serve,play,exit,phone,inspect,english,full,damage,pads,checks}
}
const host=resolve(process.argv[2]||process.env.SHRJY_QA_HOST.replace(/qaHost\.exe$/i,'previewHost.exe'));
const base=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'views');mkdirSync(base,{recursive:true});
const dir=mkdtempSync(join(base,'r-'));console.log('Racket views',dir);
const page=unpack(build()),end=page.lastIndexOf('})();</script>');
assert(end>0);
const controller=readFileSync(new URL('./gamepad.js',import.meta.url),'utf8');
writeFileSync(join(dir,'test.html'),pack(page.slice(0,end)+'\n'+controller+'\n('+lab+')();\n'+page.slice(end)));
const steps=['lab.sites()'];
for(const [i,name] of [[9,'guixi-tennis'],[11,'guixi-ping'],[10,'d4-ping'],[13,'street-ping']]){
  steps.push('lab.arrive('+i+')',':grab '+name+'-approach.png','lab.open('+i+')',':grab '+name+'-menu.png',
    'lab.start()',':grab '+name+'-start.png','lab.serve()',':grab '+name+'-toss.png','lab.play(0)',':grab '+name+'-flight.png',
    'lab.play(1)',':grab '+name+'-ring.png','lab.play(2)',':grab '+name+'-hit.png','lab.inspect()',':grab '+name+'-side.png',
    ...(i===10?['lab.full()',':grab d4-ping-over.png']:[]),'lab.exit()')
}
steps.push('lab.english()',':grab english.png','lab.exit()');
steps.push(':viewport 390 844','({portraitBlocked:!!document.querySelector("#landscapeGate:not([hidden])")})',':grab phone-390.png');
for(const [w,h] of [[844,390],[740,360]])steps.push(':viewport '+w+' '+h,'lab.phone()',':grab phone-'+w+'.png','lab.exit()');
steps.push('lab.damage()',':viewport 1152 648','lab.pads()','({checks:lab.checks})');
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
const p=spawnSync(host,['test.html','steps.txt','1440','810','profile'],{cwd:dir,encoding:'utf8',windowsHide:true,timeout:240000,maxBuffer:5000000});
const raw=(p.stdout||'')+'\n'+(p.stderr||'');writeFileSync(join(dir,'host.log'),raw);
const lines=raw.trim().split(/\r?\n/),errors=lines.filter(v=>v.includes('ERROR'));
assert.equal(p.status,0,errors[0]||raw.slice(-500));
assert.equal(errors.length,0,errors.slice(0,2).join('\n'));assert.equal(lines.at(-1),'Check [[],0]');
const rows=lines.filter(v=>v.startsWith('{')).map(JSON.parse);
assert.equal(rows.find(v=>'portraitBlocked' in v)?.portraitBlocked,true);
assert.equal(rows.find(v=>v.pad)?.pad.length,2);
assert.deepEqual(rows.at(-1).checks,[]);console.log('PASS',rows[0],rows.filter(v=>v.hits&&v.goal!=null));
