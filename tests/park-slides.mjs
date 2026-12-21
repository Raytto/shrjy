// node tests/park-slides.mjs <previewHost.exe> [--prior <old-game-root>]
// The recorder selects a spawn beside the bottom tread. From there it sends
// ordinary walk input until the real movement and camera systems take over.
import {build,pack,unpack} from '../build.mjs';
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {Script} from 'node:vm';
import assert from 'node:assert/strict';

function visit(){
 capturing=true;soundOn=false;
 const dt=1/60,n=v=>Math.round(v*100)/100;
 const report=fn=>(...args)=>{try{return fn(...args)}catch(e){return {error:e.message,stack:e.stack?.slice(0,330)}}};
 const order=()=>houses.map(b=>[b.name,b.kind,b.x,b.z,b.w,b.d,b.H,b.levels].join('|'));
 const list=()=>ParkSlides.sites;
 window.slideSetup=report(()=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);BasinRain.choose(1);setHour(15.4,true);
   modeCam=1;mutedUI=true;syncUI();window.demoSlide=list().findIndex(s=>s.name==='桂溪生态公园'&&s.run>7);
   return {sites:list().map((s,i)=>[i,s.name,n(s.x),n(s.z),n(s.run),s.base]),houses:houses.length,parts:parts.length}
 });
 window.compareOrder=report(()=>{
   const first=order();
   window.oldSlides=true;resetWorld();
   const second=order(),different=[];
   for(let i=0;i<max(first.length,second.length);i++)if(first[i]!==second[i]&&different.length<8)different.push([i,first[i],second[i]]);
   return {count:[first.length,second.length],different}
 });
 function walk(s,phase=0,dt=1/60){
   const [x,z]=ParkSlides.point(s,s.back-.85);
   const y=floorAt(x,s.base,z);
   Object.assign(player,{x,z,y,a:HPI-s.rot,p:-.15,ground:true,swim:false,fly:false,stool:null,vx:0,vy:0,vz:0,
     playSlide:null,speed:0,step:0});
   const o=player;
   const audit={name:s.name,peak:0,seconds:0,motion:0,low:0,obstacle:null,started:false,peer:false,done:false};
   function read(){
     const u=(o.x-s.x)*s.co-(o.z-s.z)*s.si;
     const ob=obAt(o.x+.32*s.co,o.y+.004,o.z-.32*s.si,.31,1.72,.395);
     audit.obstacle=ob?[ob.type,ob.b?.name||'',n(ob.x),n(ob.y),n(ob.z)]:null;
     audit.last=[n(o.x),n(o.y),n(o.z),n(u)];
     audit.peak=n(max(audit.peak,o.y));return u
   }
   pressed.clear();pressed.add('KeyW');
   try{
     let prev=s.h,time=0;
     for(let i=0;i<ceil(12/dt);i++){
       controlHero(dt);audit.peak=n(max(audit.peak,o.y));
       const r=o.playSlide;
       if(r){
          if(!audit.started){
            audit.started=true;pressed.clear();
            if(phase===1)break
          }
          if(r.seat>.95){
            if(o.y>prev+.025)throw Error('upward jump '+s.name);
            prev=o.y;audit.motion++;audit.peer||=!!ParkSlides.peer(o)
          }
          time+=dt;audit.seconds=n(time);
          if((phase===2||phase===6)&&r.u>1.04+s.run*.48)break;
          if(phase===4&&r.t>.4){
             const p=s.parts[0];p.dead=true;
             ParkSlides.tick(o,dt);p.dead=false;
             audit.cancelled=!o.playSlide;break
          }
          if(phase===5&&r.t>.4){
             o.x+=32;
             const before=o.x;ParkSlides.tick(o,dt);
             audit.cancelled=!o.playSlide&&o.x===before;break
          }
       }else if(audit.started){
          const u=read();
          audit.done=u>=s.end+.35&&abs(o.y-s.base)<.15&&o.ground&&!o.playSlide;
          break
       }
       if(phase===-1&&i===2)break
     }
   }finally{pressed.clear()}
   read();return audit
 }
 window.walkSlides=report((fps=60)=>{
   const results=list().map(s=>walk(s,0,1/fps));
   const lost=list().map(s=>walk(s,4).cancelled&&walk(s,5).cancelled);
   return {fps,results,lost}
 });
 window.slideShot=report((i,phase)=>{
   const s=list()[i],v=walk(s,phase);
   const [x,z]=ParkSlides.point(s,s.run*.32+3.4,phase===2?(s.run>10?-3.68:6):11.4);
   const [u,w]=ParkSlides.point(s,s.run*.35);
   if(phase!==6)director={cam:V(x,s.base+(phase===2?3.5:5.94),z),tar:phase===2?V(player.x,player.y+.74,player.z):V(u,s.base+1.32,w),fov:phase===2?43:52,cinema:true};
   try{display(dt);display(dt)}finally{director=null}
   return v
 })
}
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'park-slide-'));
const page=join(dir,'game.html'),script=join(dir,'tasks.txt');
const prior=process.argv.indexOf('--prior');
let html=unpack(build());
if(prior>0){
 const base=process.argv[prior+1];
 const swap=(file,start,end)=>{
   const chunk=text=>{const a=text.indexOf(start),b=end?text.indexOf(end,a+1):text.lastIndexOf('}');
     assert.ok(a>=0&&b>a,file);return text.slice(end?a:a+start.length,b).trimEnd()};
   const old=chunk(readFileSync(join(base,'src',file),'utf8').replaceAll('\r',''));
   const live=chunk(readFileSync(new URL('../src/'+file,import.meta.url),'utf8').replaceAll('\r','')).replace(/^[ \t]+/gm,'');
   assert.ok(html.includes(live),'missing live '+file);
   html=html.replace(live,()=> 'if(window.oldSlides){\n'+old+'\n}else{\n'+live+'\n}')
 };
 swap('city/guixi-park/playground.js','for(let [u,v,scale,clr,wide]','// Human-scale edge furniture');
 swap('city/guixi/playgrounds.js','function playground(u,v,a,small=false){');
 html=html.replace('ParkSlides.parks();yield;','if(!window.oldSlides)ParkSlides.parks();yield;')
}
const subject=html.replace('\n})();</script>',()=> '\n('+visit.toString()+')();\n})();</script>');
assert.ok(subject.includes('window.walkSlides=report'));
new Script([...subject.matchAll(/<script>([\s\S]*?)<\/script>/gi)].at(-1)[1],{filename:'park-slides-probe.js'});
writeFileSync(page,pack(subject));
const shots=[['stairs',-1],['top',1],['ride',2],['exit',3],['on-slide',6]];
const commands=['slideSetup()','walkSlides(60)','walkSlides(30)','walkSlides(120)'];
for(const [k,p] of shots)commands.push('slideShot(window.demoSlide,'+p+')',':wait 180',':grab '+join(dir,k+'.png'));
commands.push('slideShot(8,2)',':wait 110',':grab '+join(dir,'longest.png'));
if(prior>0)commands.push('compareOrder()');
writeFileSync(script,commands.join('\n')+'\n');
console.log(dir);
if(process.argv.includes('--build-only'))process.exit(0);
const p=spawnSync(process.argv[2],[page,script,'1344','756',join(dir,'profile')],{encoding:'utf8',windowsHide:true,timeout:114000});
if(p.error)throw p.error;
writeFileSync(join(dir,'checks.log'),p.stdout+'\n'+p.stderr);
const rows=p.stdout.trim().split(/\r?\n/);
const trace=rows.filter(r=>r.startsWith('{')).map(r=>JSON.parse(r));
for(const r of trace){
 if(!r.fps)console.log(JSON.stringify(r).slice(0,810));
 else console.log(r.fps,r.results.length,'obstructed',JSON.stringify(r.results.filter(s=>!s.done||!s.peer)).slice(0,1050),'cancelled',r.lost.filter(Boolean).length)
}
assert.equal(p.status,0,p.stderr.slice(-330));assert.equal(rows.at(-1),'Check [[],0]');
assert.ok(!trace.some(v=>v.error));
assert.ok(trace[0].sites.length>=12);
assert.ok(new Set(trace[0].sites.map(s=>s[1])).size>=9);
assert.equal(trace.filter(v=>v.fps).length,3);
for(const row of trace.filter(v=>v.fps)){
 assert.ok(row.results.every(s=>s.started&&s.motion>10&&s.done&&s.peer));
 assert.ok(row.lost.every(Boolean))
}
if(prior>0)assert.deepEqual(trace.at(-1).different,[]);
console.log('PASS real walking, automatic seating, continuous descent and standing');
