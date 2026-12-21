// node tests/arena-loot-map.mjs <previewHost.exe>
// Offline geometry QA. The normal loaded game, including real object culling,
// collision, animation, controls and HUD, is fed a local match fixture.
import {build,pack,unpack} from '../build.mjs';
import {mkdirSync,mkdtempSync,writeFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {strict as assert} from 'node:assert';
import {gearCatalog,createKit} from '../hosting/online/arena-kit.mjs';
import loot from '../hosting/online/arena-loot.mjs';
import {parkCircle} from '../hosting/online/arena-flight.mjs';
import {parkDrops,parkProps} from '../hosting/online/arena-spots.mjs';
const rt=process.env.CWW_JOB_RUNTIME||tmpdir(),base=join(rt,'loot');
const host=process.argv[2]||join(rt,'approvedhost','previewHost.exe');
mkdirSync(base,{recursive:true});
const work=mkdtempSync(join(base,'render-')),script=join(work,'steps.txt'),page=join(work,'test.html');
console.log('Checks & screenshots',work);
const source=unpack(build()),end='\n})();</script>';
assert.ok(source.includes(end));
const data=[];
const server=loot({send:(p,m)=>data.push(m)},{live:()=>true,update(){}});
server.start(1);server.sync({});
const survey=process.argv.includes('--survey');
function fixture(rows,defs,kit,sites,props,survey,zone){
 const sent=[];
 let playing=true;
 capturing=true;soundOn=false;
 window.initDemo=()=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);BasinRain.choose(1);
   Object.defineProperties(Arena,{active:{get(){return playing}},live:{get(){return playing}}});
   Object.defineProperty(Online,'me',{value:{hat:'cap',avatar:1,name:'QA',hp:100}});
   Online.send=m=>{sent.push(m);return true};
   window.parkOnline={};ArenaLoot.init();ArenaKit.update(kit,defs);
   document.body.classList.add('arMode');
   Online.draw=()=>ArenaLoot.draw();
   setHour(14,true);
   for(const m of rows)ArenaLoot.receive(m);
   const found=parts.filter(o=>ArenaLoot.hasSource(o));
   return [found.length,props.length,!!$('alCue')]
 };
 function place(x,y,z,a=0,p=-.28){
   Object.assign(player,{x,y,z,a,p,fly:false,ground:true,stool:null,swim:false,tilt:0});
 }
 window.verifySites=()=>{
   const bad=[],unavailable=[],floors=[0,0,0],propsTest=[];
   const isWalkable=(x,y,z,r=.38)=>abs(y-floorAt(x,y+.045,z,r))<.10&&!obAt(x,y+.024,z,r,1.74,.19)&&!overWater(x,z);
   // The real ray/cover and floor routines are the only witnesses.
   ArenaLoot.receive({t:'arena.loot',op:'supply',v:1,rows:sites.map(([x,y,z],i)=>[7000+i,x,y,z,'med',2,1,-1,-1])});
   for(const [i,[x,y,z,l]] of sites.entries()){
     floors[l]++;
     place(x,y,z);
     if(!isWalkable(x,y,z)||!ArenaLoot.nearby().some(o=>o.key===7000+i)){
       const o=obAt(x,y+.024,z,.38,1.74,.19);
       bad.push([i,x,y,z,floorAt(x,y+.045,z,.38),o?.type,overWater(x,z),ArenaLoot.nearby().some(o=>o.key===7000+i)])
     }
     if(l===2&&occupiedRoom(player)?.l!==1)unavailable.push([i,x,y,z,occupiedRoom(player)?.l])
   }
   for(let i=0;i<sites.length;i++)ArenaLoot.receive({t:'arena.loot',op:'erase',v:1,key:7000+i});
   for(const [i,[x,y,z,id]] of props.entries()){
     let ok=false;
     outer:for(const r of [1.7,2.2,1.3,2.6,3.2,.95])for(let j=0;j<16;j++){
       const a=j*PI/8,p=x-sin(a)*r,q=z+cos(a)*r,h=floorAt(p,y+.09,q,.34);
       if(abs(h-y)>1.65||!isWalkable(p,h,q,.34))continue;
       place(p,h,q,a);
       if(ArenaLoot.nearby().some(item=>item.key===-i-1)){ok=true;break outer}
     }
     if(!ok)propsTest.push([i,x,y,z,id])
   }
   // Geometry changes can displace a prop behind a wall. Locate nearby
   // candidates using real interaction rays, without rewriting the map.
   if(survey){
     const candidates=new Map(),usable=[],nearest=[];
     for(const p of parkStops)if(p.o)candidates.set(p.o,p);
     for(const row of streetSeats.values())for(const p of row)if(p.o)candidates.set(p.o,p);
     for(const o of Angling.tables)if(o.mahjong)candidates.set(o,{o,kind:'table',title:'麻将桌',x:o.x,y:o.y+.386,z:o.z});
     for(const [o,p] of candidates){
       const id={bench:'bench',arcade:'arcade',tread:'treadmill',ping:'pingpong',table:'mahjong'}[p.kind];
       if(!id||o.dead||ArenaLoot.hasSource(o))continue;
       if(hypot(zone.x-o.x,zone.z-o.z)>zone.r-.05)continue;
       outer:for(const r of [1.7,2.2,1.3,2.6,3.2,.95])for(let j=0;j<16;j++){
         const a=j*PI/8,x=o.x-sin(a)*r,z=o.z+cos(a)*r,h=floorAt(x,o.y+.09,z,.34);
         if(abs(h-o.y)>1.65||!isWalkable(x,h,z,.34))continue;
         place(x,h,z,a);
         if(!stationClear(p))continue;
         usable.push([o.x,o.y,o.z].map(v=>round(v*100)/100).concat(id));break outer
       }
     }
     for(const [i,x,y,z] of bad)for(let j=1;j<=5;j++)for(let d=0;d<12;d++){
       const X=round(100*(x+j*.65*sin(d*PI/6)))/100,Z=round(100*(z+j*.65*cos(d*PI/6)))/100;
       if(isWalkable(X,y,Z,.68))nearest.push([i,X,y,Z])
     }
     return {bad,unavailable,propsTest,usable,nearest}
   }
   return [floors,bad.length,bad.slice(0,4),unavailable.length,unavailable.slice(0,3),propsTest.length,propsTest.slice(0,5)]
 }
 function select(id,type=0){
   kit.selected=id?0:-1;
   kit.slots[0]=id?{id,tier:defs[id]?.tier||1,qty:1,loaded:defs[id]?.mag}:null;
   aiming=type===5;
   kit.reload=type===6?{index:0,start:Online.serverNow-1000,end:Online.serverNow+1000}:null;
   Arena.receive({t:'arena.kit',kit,catalog:defs,hp:100,ack:0});
   lifting=0;guard.flash=type===7?.074:0;kick=type===7?.48:0
 }
 window.verifyHands=()=>{
   place(-165.18,0,191.83,0,-.16);
   modeCam=0;
   const bad=[],arms=new Set(),kits=[];
   for(const id of [null,...Object.keys(defs)]){
     sim+=1;select(id);
     drawHand();
     const info=defs[id],n=hard.count;
     if(!n||n>=hard.instanceMatrix.count||jewel.count||ringHand.count)bad.push([id,'fallback']);
     for(const mesh of handMeshes){
       if(!mesh.instanceMatrix.array.subarray(0,16*mesh.count).every(Number.isFinite))bad.push([id,'NaN'])
     }
     if(!id&&(n!==40||bright.count))bad.push([id,'not two gloves']);
     if(info?.kind==='gun'){
       arms.add([n,bright.count].join(':'));
       const loc=V(),other=V(1,1,1);
       ArenaLoot.muzzle(loc,id);ArenaLoot.muzzle(other,'katana');
       if(abs(loc.distanceTo(camera.position)-.94)>.003||!other.equals(V(1,1,1)))bad.push([id,'muzzle']);
       select(id,5);sim+=1;drawHand();
       ArenaLoot.muzzle(loc,id);loc.project(camera);
       if(abs(loc.x)>.025||loc.y>=0)bad.push([id,'sight',loc.x,loc.y])
     }
     if(info?.kind==='use')kits.push(n+bright.count)
   }
   // Switching back to standard play restores the ordinary gun renderer.
   playing=false;select('rapid');drawHand();
   const freeCount=hard.count;
   const switched=!ArenaLoot.customHand()&&freeCount>0;
   playing=true;
   return [bad,arms.size,new Set(kits).size,switched,renderer.getContext().getError()]
 }
 window.verifyPeer=()=>{
   const body=M(),head=M(),b=dyn.mesh;
   const peer={streetPeer:true,skin:0xc18764,p:0,arenaSwing:1,palette:0x3f5da0};
   const render=(id,old,flash=0)=>{
     b.count=0;
     const p={...peer,arenaItem:id?{id,tier:2}:null,heldGun:old,flash};
     const ok=ArenaLoot.pose(p,false,body);
     return [ok,b.count,Array.from(b.instanceMatrix.array.subarray(0,b.count*16))]
   };
   const equip=(arenaHat,arenaHelmet)=>{
     b.count=0;ArenaLoot.cap({...peer,arenaHat,arenaHelmet},false,body,head);
     return b.count
   };
   // A late pose packet from an earlier weapon must not restore it.
   const old=render('rapid','rift'),current=render('rapid','rapid');
   const gun=JSON.stringify(current)===JSON.stringify(old);
   const fist=render(null,'rift'),empty=render(null,null);
   const unarmed=JSON.stringify(fist)===JSON.stringify(empty);
   const flashed=render('rapid','rift',.104)[1]>current[1];
   const hats=equip('bucket',0)>equip('none',0)&&equip('bucket',3)===equip('none',3);
   const valid=[null,...Object.keys(defs)].every(id=>{
     const [held,count,mats]=render(id,'rift');
     return held&&count>0&&mats.every(Number.isFinite)
   });
   b.count=0;
   place(-165.12,0,191.86);
   ArenaLoot.receive({t:'arena.loot',op:'supply',v:1,rows:[[6001,player.x,4.13,player.z,'med',2,1,-1,-1]]});
   const seen=()=>ArenaLoot.nearby().some(o=>o.key===6001);
   const overhead=seen();
   ArenaLoot.receive({t:'arena.loot',op:'settle',v:1,rows:[[6001,0]]});
   const falling=seen();sim+=.92;
   const landed=seen();
   ArenaLoot.receive({t:'arena.loot',op:'erase',v:1,key:6001});
   return [valid,gun,unarmed,flashed,hats,overhead,falling,landed]
 }
 window.takeView=(id,cam=0,type=0,hit=false)=>{
  place(-165.18,0,191.83,0,-.16);
  select(id,type);
  modeCam=cam;sim+=1;
  if(hit){ArenaLoot.swing();sim+=.22}
  if(type===1){
   const trial=['pulse','rapid','helmet','rift','bag','med','cell','fan','vest','arc','shell','orb','katana','fish','bench'];
   ArenaLoot.receive({t:'arena.loot',op:'supply',v:1,rows:trial.map((id,i)=>[i+9300,-165.18+(i%5-2)*1.71,0,187+1.9-3*floor(i/5),id,i%4+1,1,-1,-1])});
   player.p=-.297
  }
  if(type===2){place(-127.85,.02,186.66,0,-.29)}
  if(type===3){place(-129.94,.038,162.089,0,-.21)}
  if(type===4){place(-242,.038,340,PI,-.188);ArenaLoot.receive({t:'arena.loot',op:'cast',v:1,at:Online.serverNow-1000,bite:Online.serverNow+1000,until:Online.serverNow+3700,x:-242,y:-.9,z:362})}
  ArenaLoot.tick(.017);display(.017);
  const trace=V();
  if(defs[id]?.kind==='gun')ArenaLoot.muzzle(trace,id);
  return [id,cam,renderer.getContext().getError(),ArenaLoot.nearby().slice(0,3).map(n=>n.item.id),$('alCue').innerText.slice(0,55),modeCam,bright.count,
    Math.round(trace.distanceTo(camera.position)*100),hard.instanceMatrix.array[12]]
 }
 window.placed=()=>{
   ArenaLoot.receive({t:'arena.loot',op:'end',v:1});
   place(-127.85,0,186.66,0,-.29);
   const key=ArenaLoot.nearby()[0]?.key,old=nearestStop()?.kind,spot=nearestStop()?.o;
   const oldUse=ArenaLoot.key({code:'KeyE'});
   const carry=ArenaLoot.key({code:'KeyF'})&&sent.at(-1)?.key===key;
   ArenaLoot.key({code:'KeyF'});
   const once=sent.filter(m=>m.key===key).length;
   ArenaLoot.receive({t:'arena.loot',op:'erase',v:1,key});
   const moved=[nearestStop()?.kind,spot?.dead];
   ArenaLoot.receive({t:'arena.loot',op:'supply',v:1,rows:[[6000,player.x,0,player.z,'med',2,1,-1,-1]]});
   const take=ArenaLoot.key({code:'KeyE'})&&sent.at(-1)?.key===6000;
   // Reconnect while somebody else has the ping-pong table. Replay of the
   // previous round must not revive that original table in the new round.
   ArenaLoot.receive({...rows[0],v:2,gone:[key]});
   ArenaLoot.receive(rows[0]);
   const restored=spot?.dead&&!ArenaLoot.nearby().some(n=>n.key===key);
   ArenaLoot.clear();
   return [old,oldUse,carry,moved,take,once,restored,nearestStop()?.kind,spot?.dead]
 }
 window.crowded=()=>{
   // Simulate the 29 eliminated players' entire hotbars and extended bags
   // spilling in one street. Every nearby item must keep its own claim.
   place(-165,0,194,0,-.155);modeCam=0;select('med');sim+=1;
   for(const m of rows)ArenaLoot.receive(m);
   const ids=['arc','bolt','rift','shell'],pile=[];
   for(let i=0;i<29*29;i++){
     const r=.04+sqrt(i)*.384,a=i*2.39996;
     pile.push([i+32000,-165+sin(a)*r,0,191+cos(a)*r,ids[i%4],i%4+1,1,-1,-1])
   }
   ArenaLoot.receive({t:'arena.loot',op:'supply',v:1,rows:pile});
   ArenaLoot.tick(.017);
   camera.position.set(-165,1.64,194);
   for(const g of moving)g.mesh.count=0;
   ArenaLoot.draw();
   const used=dyn.mesh.count;
   const near=ArenaLoot.nearby();
   const expected=pile.filter(o=>hypot(o[1]-player.x,o[3]-player.z)<=2.7);
   const keys=new Set(near.map(s=>s.key));
   const ready=expected.every(s=>keys.has(s[0]));
   $('alCue').querySelector('[data-al="0"]')?.click();
   const list=$('akNear')?.querySelectorAll('[data-ak-take]')||[];
   const wired=Object.getOwnPropertyDescriptor(Online,'connected');
   const prior=sent.length;
   list[list.length-1]?.click(); // disconnected transport refuses the request
   const blocked=sent.length===prior;
   Object.defineProperty(Online,'connected',{value:true});
   list[list.length-1]?.click();
   const got=blocked&&sent.at(-1)?.key===near.at(-1)?.key;
   Object.defineProperty(Online,'connected',wired);
   if(ArenaKit.opened)ArenaKit.toggle();
   ArenaLoot.clear();
   return [pile.length,used,dyn.cap,near.length,ready,list.length,got,renderer.getContext().getError()]
 }
}
const inject='\n('+fixture+')('+[data,gearCatalog,createKit(),parkDrops,parkProps,survey,parkCircle].map(q=>JSON.stringify(q)).join(',')+');';
writeFileSync(page,pack(source.replace(end,()=>inject+end)));
const views=[['katana',0,1],['katana',0,2],['bench',0,3],['bench',1,0],['bench',1,0,true],['laptop',0,0],
 ['arcade',0,0],['treadmill',1,0],[null,0],[null,0,0,true],['med',0],['fish',0],['cell',0],['rapid',0],['rapid',0,5],
 ['rapid',0,6],['rapid',0,7],['bolt',1],['katana',0,4]];
writeFileSync(script,survey?'initDemo()\nverifySites()\n':['initDemo()','verifySites()','verifyHands()','verifyPeer()',...views.flatMap((a,i)=>['takeView('+a.map(q=>JSON.stringify(q)).join(',')+')',':grab '+i+'.png']),'placed()','crowded()'].join('\n'));
const run=spawnSync(host,[page,script,'1080','620',join(work,'profile')],{encoding:'utf8',cwd:work,windowsHide:true,timeout:140000,maxBuffer:10000000});
if(run.error)throw run.error;
writeFileSync(join(work,'log.txt'),run.stdout+'\n'+run.stderr);
assert.equal(run.status,0,(run.stderr||run.stdout).slice(-800));
const rows=run.stdout.trim().split(/\r?\n/);
assert.equal(rows.pop(),'Check [[],0]',rows.slice(-2).join(' '));
const [title,binding,checked,handCheck,peer,...shots]=rows.map(s=>JSON.parse(s));
assert.equal(title[1],true);
if(survey){
  assert(Array.isArray(checked.usable));
  writeFileSync(join(work,'survey.json'),JSON.stringify(checked));
  console.log('Survey only',binding,'blocked drops',checked.bad.length,'missing props',checked.propsTest.length,'free anchors',checked.usable.length);
}else{
assert.deepEqual(binding,[parkProps.length,parkProps.length,true]);
assert.deepEqual(checked,[[391,127,28],0,[],0,[],0,[]]);
assert.deepEqual(handCheck,[[],8,3,true,0]);
assert.deepEqual(peer,[true,true,true,true,true,false,false,true]);
const [mass,used,cap,near,active,buttons,taken,err]=shots.pop();
assert.ok(used>0&&used<cap/5);
assert.ok(near>35);
assert.deepEqual([mass,active,buttons,taken,err],[841,true,near,true,0]);
assert.deepEqual(shots.pop(),['ping',false,true,[null,true],true,1,true,'ping',false]);
assert.equal(shots.length,views.length);
for(const [i,[id,mode,err]] of shots.entries()){
 assert.deepEqual([id,mode,err],[views[i][0],views[i][1],0]);
 assert.ok(statSync(join(work,i+'.png')).size>4000);
}
assert.ok(shots[1][4].includes('乒乓球桌'));
assert.ok(shots[2][4].includes('跑步机'));
assert.notEqual(shots[8][8],shots[9][8]);
assert.ok(shots[16][6]>shots[13][6]);
assert.equal(shots[13][7],94);
assert.ok(shots[17][7]>75&&shots[17][7]<2000);
assert.ok(shots.at(-1)[4].includes('收竿'));
console.log('Pass',checked[0],'outdoor/1F/2F',binding[0],'furniture, E/F controls, restore,',shots.length,'views',{mass,used,cap,buttons});
}
