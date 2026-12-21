// node tests/match-corner.mjs <previewHost.exe>. Real local WebView2; injected
// spawns, ordinary W movement and the on-screen street action.
import {build,pack,unpack} from '../build.mjs';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

function exercise(){
 capturing=true;soundOn=false;
 const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){return {error:e.message,where:e.stack?.slice(0,230)}}};
 const list=()=>[...new Set([...streetSeats.values()].flat().filter(p=>p.kind==='match'))].sort((a,b)=>parts.indexOf(a.o)-parts.indexOf(b.o));
 const hud=$('streetAction');
 const tick=(n=1)=>{for(let i=0;i<n;i++)display(.017)};
 const face=(p,d,t=false)=>{
   touchPinned=touchUI=t;mouseMode=false;modeCam=1;
   const x=p.o.x+sin(p.a)*d,z=p.o.z+cos(p.a)*d;
   Object.assign(player,{x,y:floorAt(x,p.y-1.88,z),z,a:-p.a,p:-.08,fly:false,ground:true,swim:false,stool:null,vx:0,vy:0,vz:0});
   syncUI();tick(6)
 };
 window.setupNotes=safe(()=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);setHour(13,true);
   BasinRain.choose(1);mutedUI=false;guard.phase='ready';
   return {boards:list().length,map:AtlasPlaces.site(1671)?.name,parts:parts.length}
 });
 window.goToNote=safe(()=>{
   touchPinned=touchUI=false;modeCam=0;guard.tripCD=0;warpDistrict(1671);tick(8);
   const p=list()[0];
   return {arrive:lastArrival,x:player.x,y:player.y,z:player.z,a:player.a,p:player.p,ready:nearestStop()===p,free:!obAt(player.x,player.y,player.z,.35,1.73,.28)}
 });
 window.visitNote=safe((id,d,t)=>{
   if(gate)closeSheet(false);
   const p=list()[id];face(p,d,t);
   return {id,x:p.x,z:p.z,d,t,visible:p.sign?.visible,near:nearestStop()===p,action:hud.hidden?'hidden':hud.textContent,key:hud.dataset.key}
 });
 window.readNote=safe((key=false)=>{
   if(key){
     for(const type of ['keydown','keyup'])document.activeElement.dispatchEvent(new KeyboardEvent(type,{code:'KeyE',key:'e',bubbles:true}))
   }else (touchUI?$('mobTalk'):hud).click();
   const cards=[...$('sheet').querySelectorAll('article')];
   const button=$('sheet').querySelector('button')?.getBoundingClientRect();
   const target=button&&document.elementFromPoint(button.x+button.width/2,button.y+button.height/2)?.closest('button')?.dataset.go;
   return {gate,target,cards:cards.map(v=>v.textContent),blur:cards.every(v=>v.querySelector('canvas')?.style.filter.includes('blur')),fits:$('sheet').scrollHeight<=$('sheet').clientHeight+2}
 });
 window.closeNote=safe((esc=false)=>{
   if(esc)document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}));
   else $('sheet').querySelector('button[data-go=resume]').click();
   return {closed:gate===''&&!paused}
 });
 window.backNote=safe(()=>{
   const p=list()[0];
   face(p,-2.22);player.a+=PI;tick(10);
   return {back:p.side===-1&&p.sign.visible&&nearestStop()===p}
 });
 window.walkNotes=safe(()=>{
   const visits=[],all=[];
   window.parkLanguage.set(true);
   for(const p of list()){
     if(gate)closeSheet(false);
     face(p,2.64,true);
     const name=$('mobTalk').textContent;
     const result=readNote();
     all.push([name,result.gate,result.cards?.length,result.fits,result.target]);
     if(gate)closeSheet(false);
     face(p,3.88);const far=nearestStop()===p;let got=false;
     pressed.add('KeyW');
     for(let i=0;i<204;i++){controlHero(.016);if(nearestStop()===p)got=true}
     pressed.clear();
     const dist=hypot(player.x-p.o.x,player.z-p.o.z);
     const solid=obAt(p.o.x,p.y-1.81,p.o.z,.16,1.65,.26)===p.o;
     p.o.dead=true;MatchCorner.draw();
     const gone=!p.sign.visible&&nearestStop()!==p;
     p.o.dead=false;MatchCorner.draw();
     visits.push([p.card,far,got,Math.round(dist*100)/100,solid,gone,p.sign.visible]);
   }
   window.parkLanguage.set(false);
   const p=list()[0];face(p,2.64);
   const {x,y,z}=p.o;
   explodePiece(p.o,V(x,y,z),5);
   tick(2);const destroyed=p.o.dead&&!p.sign.visible&&nearestStop()!==p;
   return {visits,all,destroyed}
 });
}
const root=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'match-corner-'));
const page=join(root,'game.html'),script=join(root,'calls.txt');
const html=unpack(build()).replace('\n})();</script>',()=> '\n('+exercise.toString()+')();\n})();</script>');
writeFileSync(page,pack(html));console.log(root);
const commands=['setupNotes()'];
for(const [label,w,h,t,id] of [['main',1632,928,false,0],['lawn',1280,720,false,5],['narrow',568,320,true,1]]){
 commands.push(':viewport '+w+' '+h,':wait 220');
 const view=(d)=>commands.push('visitNote('+id+','+d+','+t+')',':wait 140',':grab '+join(root,label+'-'+d+'.png'));
 if(id===0){view(8.5);commands.push('backNote()',':grab '+join(root,'rear.png'))}
 view(2.64);
 commands.push('readNote()',':wait 115',':grab '+join(root,label+'-cards.png'),'closeNote('+(id===5)+')');
}
commands.push(':viewport 1632 928',':wait 220','goToNote()',':wait 160',':grab '+join(root,'arrival.png'),'readNote(true)','closeNote(true)',':viewport 568 320',':wait 210','walkNotes()');
writeFileSync(script,commands.join('\n')+'\n');
const p=spawnSync(process.argv[2],[page,script,'1632','928',join(root,'profile')],{encoding:'utf8',windowsHide:true,timeout:145000});
if(p.error)throw p.error;
writeFileSync(join(root,'report.txt'),p.stdout+'\n'+p.stderr);
const lines=p.stdout.trim().split(/\r?\n/),rows=lines.filter(s=>s.startsWith('{')).map(s=>JSON.parse(s));
for(const q of rows)console.log(JSON.stringify(q));
assert.equal(p.status,0,p.stderr.slice(-300));assert.equal(lines.at(-1),'Check [[],0]');
assert.ok(rows.every(q=>!q.error));
assert.equal(rows[0].boards,9);assert.ok(rows[0].map?.includes('相亲角'));assert.ok(rows.some(r=>r.arrive===1671&&r.ready&&r.free));
for(const r of rows.filter(r=>r.d===2.64))assert.ok(r.visible&&r.near&&r.key==='E'&&r.action.includes('纸条'));
assert.equal(rows.filter(r=>r.gate==='match'&&r.cards.length===2&&r.blur&&r.fits&&r.target==='resume'&&r.cards[0]!==r.cards[1]).length,4);
assert.equal(rows.filter(r=>r.closed).length,4);
assert.ok(rows.at(-1).destroyed&&rows.find(r=>r.back));
for(const [name,gate,count,fits,target] of rows.at(-1).all)assert.ok(name.includes('Read')&&gate==='match'&&count===2&&fits&&target==='resume');
for(const [id,far,got,dist,solid,gone,back] of rows.at(-1).visits){
 assert.ok(!far&&got&&dist>.22&&dist<.95&&solid&&gone&&back,'Board '+id);
}
