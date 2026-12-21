// Disposable, isolated WebView2 run. Use real tiles, input callbacks,
// camera, ground/ceiling collision, budget switches and local destruction.
import {build,pack,unpack} from '../build.mjs';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

function lab(){
 capturing=true;soundOn=false;
 const R=CDRoads,{OldShops}=R.shopTest;
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 let t,b,p,heading;
 const at=(u,d,y=0)=>V(...OldShops.point(p,u,y,d));
 const depth=()=>((player.z-p.z)*p.ux-(player.x-p.x)*p.uz);
 const place=(u,d,y=0)=>{
   const pos=at(u,d,y);
   Object.assign(player,{x:pos.x,y,z:pos.z,a:heading,p:-.136,ground:true,swim:false,fly:false,vx:0,vy:0,vz:0,speed:0});
   shadowDirty=reflectDirty=true;
   let drain=0;
   do{R.update(pos.x,pos.z,pos.y);drain++}while(R.stats().queued&&drain<180);
   CDPlaces.update(pos.x,pos.z,pos.y);viewCamera(.05);display(.016)
 };
 const key=(code,down=true)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 const walk=(code,n)=>{
   if(code)key(code);
   for(let i=0;i<n;i++)simulate(1/60);
   if(code)key(code,false);
   display(.016)
 };
 const shot=tag=>{
   const gl=renderer.getContext().getError(),st=R.stats();
   let close=0,extra=0,bytes=0;
   for(const tile of R.tiles.values())for(const c of tile.mesh?.children||[])if(c.name.startsWith('街铺 ')){
     close++;extra+=c.geometry.index.count/3;bytes+=c.geometry.index.array.byteLength;
     for(const a of Object.values(c.geometry.attributes))bytes+=a.array.byteLength
   }
   check(!gl&&!gate&&!paused,'inactive '+[tag,gl,gate,paused]);
   check(close<=(budget.tier<2?9:14),'unbounded detail '+close);
   return {tag,id:p.id,size:[W,H],x:player.x,z:player.z,tier:budget.tier,depth:+depth().toFixed(3),
     close,extra,mb:+(bytes/1048576).toFixed(2),city:+(st.bytes/1048576).toFixed(2),
     triangles:renderer.info.render.triangles,calls:renderer.info.render.calls,gl}
 };
 function start(){
   // As in scenarios.js, capture stays entirely inside this disposable page.
   let cursor=null;
   const lock=a=>{cursor=a;document.dispatchEvent(new Event('pointerlockchange'))};
   Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>cursor});
   document.exitPointerLock=()=>lock(null);canvas.requestPointerLock=()=>lock(canvas);
   beginGame(false,0,true);closeSheet(false);leaveLook(false);
   guard.touring=true;guard.nextIn=null;guard.learn=false;
   modeCam=0;mouseMode=false;touchUI=true;mutedUI=true;
   BasinRain.choose(1);setHour(13,true);syncUI();adjustBudget(3,'shop test',true);
   return 'ready'
 }
 function address(id,low){
   adjustBudget(low?1:3,'shop test',true);
   const [x,z]=R.footprintCenter(id);
   R.update(x,z,0);
   t=R.tiles.get(R.id(floor(x/R.tileSpan),floor(z/R.tileSpan)));
   b=t.lots.find(q=>q.key===id);p=OldShops.plan(b);
   check(p?.open,'no room '+id);
   heading=atan2(-p.uz,-p.ux);modeCam=0;
   setHour(13,true);BasinRain.choose(1);place(0,-2.74);walk('',11);
   check(t.level===3&&t.mesh.children.some(m=>m.name==='街铺 '+p.id),'no close trim '+p.id);
   for(const d of [-1.5,-.31,.02,.49,1.68]){
     const q=at(0,d);
     check(!obAt(q.x,.04,q.z,.32,1.74,.26),'door blocked '+[id,d])
   }
   return shot('street')
 }
 function view(tag,u,d,h,U,D,H,hour=13,rain=1){
   BasinRain.choose(rain);setHour(hour,true);
   place(u,d,h-1.67);
   director={cam:at(u,d,h),tar:at(U,D,H),fov:62,cinema:true};
   try{display(.016);display(.016);return shot(tag)}finally{director=null}
 }
 function enter(){
   BasinRain.choose(1);setHour(13,true);modeCam=0;place(0,-1.65);walk('',5);
   walk('KeyW',110);walk('',24);
   check(depth()>1.23&&depth()<2.1,'cannot walk in '+depth());
   return shot('inside')
 }
 function bump(){
   walk('KeyW',128);walk('',17);
   check(depth()>p.depth-.93&&depth()<p.depth-.45,'back stock collision '+[depth(),p.depth]);
   walk('KeyS',38);walk('',21);walk('Space',4);walk('',17);
   check(player.y+1.73<p.ceiling,'jump crosses ceiling');
   walk('',53);player.a=heading+PI;walk('',6);return shot('looking-out')
 }
 function exit(){
   walk('KeyW',123);walk('',19);check(depth()<-.6,'exit blocked '+depth());
   return shot('exit')
 }
 function destroy(){
   place(0,-6.74);const atDoor=at(p.door+.06,.01,1.4);
   check(!Online.active&&!RubbleNet.active,'not offline');
   for(let i=0;i<256&&!b.down;i++)RubbleNet.lotHit(b,atDoor,10);
   check(b.down,'destruction did not start');
   // Capturing suppresses the socket pump. Supply its ordinary offline
   // rubble tick while advancing the real game clock.
   for(let j=0;j<32;j++){walk('',12);RubbleNet.tick(.2)}
   display(.016);
   check(!t.mesh.children.some(m=>m.name==='街铺 '+p.id),'orphaned room');
   const buffer=t.mesh.geometry.attributes.position.array;
   for(let j=b.begin+1;j<b.end;j+=3)check(buffer[j]<-.21,'unremoved building geometry');
   const q=at(0,p.depth-.18);
   check(!R.lotHit({lots:[b]},q.x,0,q.z,.31,1.64,.3),'orphaned collider');
   return shot('destroyed')
 }
 window.shop={start,address,view,enter,bump,exit,destroy}
}
const base=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'old-shops');
mkdirSync(base,{recursive:true});
const dir=mkdtempSync(join(base,'view-')),host=resolve(process.env.SHRJY_QA_HOST||process.argv[2]);
console.log(dir);
const html=unpack(build()).replace('return {init,nearLots,segments,','return {shopTest:{OldShops},init,nearLots,segments,');
const end=html.lastIndexOf('})();</script>');
assert(end>0&&html.includes('shopTest:{OldShops'));
const steps=['shop.start()'];
const capture=(name,act,...args)=>steps.push('shop.'+act+'(...'+JSON.stringify(args)+')',':grab '+name+'.png');
const a=process.argv[3]||'l-52.-249.6u',b=process.argv[4]||'l-67.-301.1r';
capture('street','address',a,false);
capture('front','view','front',-.77,-6.7,1.72,0,0,2.99);
capture('shutters','view','shutters',5.55,-2.54,1.67,2.87,.02,1.55);
capture('lit','view','lit',.74,-4.3,1.66,0,0,1.84,21,2);
capture('far','view','far',4,-77,16,0,0,7);
capture('inside','enter');capture('looking-out','bump');capture('exit','exit');
steps.push(':viewport 844 390');
capture('phone','address',b,true);capture('phone-in','enter');capture('phone-look','bump');capture('phone-exit','exit');
capture('destroyed','destroy');
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
writeFileSync(join(dir,'test.html'),pack(html.slice(0,end)+'('+lab+')();\n'+html.slice(end)));
const r=spawnSync(host,['test.html','steps.txt','1280','720','profile'],{
  cwd:dir,encoding:'utf8',windowsHide:true,timeout:148000,maxBuffer:4000000});
writeFileSync(join(dir,'host.log'),r.stdout+'\n'+r.stderr);
if(r.error)throw r.error;
assert.equal(r.status,0,(r.stdout+' '+r.stderr).slice(-700));
const lines=r.stdout.trim().split(/\r?\n/);
const errors=lines.filter(v=>v.includes('ERROR'));
for(const e of errors.slice(0,3))console.log(e.slice(0,250));
assert.equal(errors.length,0);
assert.equal(lines.at(-1),'Check [[],0]');
const images=lines.filter(s=>s.startsWith('{')).map(JSON.parse);
assert.equal(images.length,13);
assert.deepEqual(images.at(-1).size,[844,390]);
for(const im of images)assert.ok(im.gl===0&&im.mb<4&&im.city<135);
writeFileSync(join(dir,'report.json'),JSON.stringify(images,null,1));
console.table(images.map(({tag,id,tier,depth,close,extra,mb,city})=>({tag,id,tier,depth,close,extra,mb,city})));
console.log('PASS',images.length,'views');
