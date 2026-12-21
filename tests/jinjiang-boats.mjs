// node tests/jinjiang-boats.mjs [check|run|en|touch|touch-en|lakes|touch-lakes|pad-lakes] [width] [height]
// Real, isolated WebView2 game. No save files, public services or mouse.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync,mkdtempSync,mkdirSync,readdirSync} from 'node:fs';
import {build,pack,unpack} from '../build.mjs';
import {tmpdir} from 'node:os';
import {Script} from 'node:vm';
import {rideSteps} from './side-parking-online.mjs';
const runtime=resolve(process.env.CWW_JOB_RUNTIME||tmpdir());
const kinds=['kayak','speed','yacht'];
function waterTest(){
 capturing=true;soundOn=false;
 const choices=['kayak','speed','yacht'];
 const drift=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 const key=(code,on)=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 const touchErrors=[];
 function pointer(id,type,pid,x=0,y=0){
   const b=$(id),r=b.getBoundingClientRect();
   const u=r.left+r.width*(.5+x),v=r.top+r.height*(.5+y);
   if(type==='down'&&(!r.width||!b.contains(document.elementFromPoint(u,v))))touchErrors.push('blocked '+id);
   b.dispatchEvent(new PointerEvent('pointer'+type,{bubbles:true,cancelable:true,pointerId:pid,
    pointerType:'touch',clientX:u,clientY:v,button:0,buttons:type==='up'||type==='cancel'?0:1}))
 }
 let mobile=false,controller=null;
 function poll(buttons=[],steer=0){
   controller.axes[0]=steer;
   controller.buttons.forEach((b,i)=>{b.pressed=buttons.includes(i);b.value=Number(b.pressed)});
   Controller.poll(1/60)
 }
 const rideLetter=()=>typeof SceneKeys==='undefined'?'F':SceneKeys.label('ride','F');
 const tap=code=>{
   const ride=code==='ride';
   if(controller){poll([ride?3:11]);poll();return}
   if(mobile){
     const id=ride?'mobBoard':'camToggle';
     pointer(id,'down',14);pointer(id,'up',14);$(id).click();return
   }
   if(ride){
     shot();
     const letter=rideLetter();
     if(!/^[EFRTG]$/.test(letter))throw Error('Missing boat key '+boat.jinjiang);
     code='Key'+letter
   }
   key(code,true);key(code,false)
 };
 const tick=n=>{for(let i=0;i<n;i++)stepGame(1/60,false)};
 const shot=()=>{closestActors();syncUI();display(.016);display(.016)};
 const hold=(n,...codes)=>{
   if(controller){
     const keys=codes.includes('Space')?[0]:[codes.includes('KeyS')?6:7];
     for(let i=0;i<n;i++){poll(keys,codes.includes('KeyA')?-.88:0);tick(1)}
     poll();return
   }
   if(mobile){
     const brake=codes.includes('Space'),left=codes.includes('KeyA'),back=codes.includes('KeyS');
     shot();
     pointer('stick','down',11);pointer('stick','move',11,left?-.325:0,back?.392:-.392);
     if(brake){
       pointer('leap','down',12);
       if(!(pad.y<-.8&&isDown('Space')))touchErrors.push('brake and stick failed to coexist')
     }
     tick(n);
     if(brake)pointer('leap','cancel',12);
     pointer('stick',back?'cancel':'up',11);
     if(abs(pad.x)+abs(pad.y)>.001||isDown('Space')||stickID!==null)touchErrors.push('lingering pointer');
     return
   }
   for(const k of codes)key(k,true);
   tick(n);for(const k of codes)key(k,false)
 };
 let boat,start,saved,from;
 function row(stage){
   shot();
   const s=RigRide.read(boat);
   return {stage,kind:boat.jinjiang,name:boat.name,site:boat.shore,pad:!!padActive,boat:[boat.x,boat.y,boat.z,boat.a],
    player:[player.x,player.y,player.z],in:vehicle===boat,wet:overWater(boat.x,boat.z),
    swim:!!player.swim,shore:!overWater(player.x,player.z),near:nearCar?.jinjiang,
    gl:renderer.getContext().getError(),hp:boat.hull,hpMax:boat.hullMax,
    speed:boat.sp,trip:boat.trip,turn:ang(start.a,boat.a),blocked:s?.blocked,pose:JinjiangBoats.pose(boat),
    depth:player.depth,camera:modeCam,stored:parkedRigs.includes(boat),
    walked:drift(player,from),gear:JSON.stringify([guard.stock,guard.rides])===saved,
    title:$('hullName')?.textContent,hint:$('streetVerb')?.textContent,camLabel:$('camToggle')?.textContent,
    prompts:[boat.name,rideLetter()+' 上艇　'+boat.name,boat.name+'受困 · 退回水面','已脱困 · '+boat.name+'已回到水面',
      '先浮到水面再登船','请在岸边或浮到水面后登船','请靠近岸边或浮到水面后登船',
      '轻点 W 划一桨 · A / D 转向 · 按提示下船','W / S 前进倒航 · 空格刹停 · 按提示下船',
      '摇杆前进或转向 · 点离开下船'].map(s=>UI.text(s)),
    touchErrors:[...touchErrors],roadWheel:$('mobile').classList.contains('roadWheel'),
    viewport:[innerWidth,innerHeight],models:typeof JinjiangShapes!=='undefined',stageHint:gate||'',ready:!guard.awaitStart}
 }
 function set(p,angle,wet){
   Object.assign(player,{x:p.x,y:p.y,z:p.z,a:angle,p:-.128,swim:wet,fly:false,ground:!wet,
    vx:0,vz:0,vy:0,depth:null});
   for(let i=0;i<70;i++){CDRoads.update(p.x,p.z,p.y+2);if(!CDRoads.stats().queued)break}
   CDPlaces.update(p.x,p.z,p.y+2);
   JinjiangBoats.tick(1)
 }
 const local=()=>parkedRigs.filter(c=>c.jinjiang);
 function boot(en=false,touch=false,gamepad=false){
   window.parkLanguage.set(en);
   leaveLook(false);resumeUnlocked();guard.touring=true;guard.learn=false;guard.nextIn=1800;
   if(touch){clearButtons();mobile=touchUI=touchPinned=true;mouseMode=freeCursor=false}
   paused=hudPause=mutedUI=false;setHour(15.82,true);BasinRain.choose(1);adjustBudget(3,'river check',true);
   if(gamepad){
     controller={index:0,connected:true,mapping:'standard',axes:[0,0,0,0],
       buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
     Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[controller]});
     Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});
     Object.defineProperty(document,'hasFocus',{configurable:true,value:()=>true});
     poll();poll([],.5);poll()
   }
   const areas=[],outer=[];
   for(const [id,q] of [[22,.74],[22,.93],[108,.06],[108,.33],[108,.56],[263,.38],[248,.12],[248,.41]]){
     const r=CDData.rivers.find(r=>r.id===id);
     if(!r)throw Error('Survey river unavailable: '+id);
     const [x,z]=r.pts[Math.floor((r.pts.length-1)*q)];
     outer.push([x,z,id])
   }
   for(const [x,z,river] of [...outer,[435,-2204],[759,-1708],[12,-840],[407,-95],[-436,635],[-89,349]]){
     set({x,z,y:0},0,false);JinjiangBoats.tick(1);JinjiangBoats.tick(1);
     const slots=local().filter(c=>hypot(c.x-x,c.z-z)<185);
     areas.push({x,z,river,count:slots.length,types:slots.map(c=>c.jinjiang),
       banks:[...new Set(slots.map(c=>c.berth.side))],sites:slots.map(c=>({name:c.name,bank:c.shore,x:c.x,z:c.z})),
       errors:slots.filter(c=>!JinjiangBoats.clear(c.x,c.z,c.a,c)||overWater(c.shore.x,c.shore.z)||drift(c,c.shore)>7.52).length})
   }
   return {stage:'boot',gl:renderer.getContext().getError(),areas,rows:local().map(c=>({
    name:c.name,k:c.jinjiang,x:c.x,z:c.z,a:c.a,y:c.y,shore:c.shore,dist:drift(c,c.shore)}))}
 }
 function choose(kind){
   const candidates=local().filter(c=>c.jinjiang===kind);
   function ahead(c){
     for(let n=2;n<74;n+=2){
       if(!JinjiangBoats.clear(c.x+sin(c.a)*n,c.z-cos(c.a)*n,c.a,c))return n
     }
     return 74
   }
   candidates.sort((a,b)=>ahead(b)-ahead(a)||drift(a,player)-drift(b,player));
   boat=candidates[0];if(!boat)throw Error(kind+' not at park');
   start={x:boat.x,z:boat.z,a:boat.a};
   saved=JSON.stringify([guard.stock,guard.rides]);
   const p=boat.shore;from=p;
   set({...p,y:p.y+.03},atan2(boat.x-p.x,p.z-boat.z),false);tick(5);
   return {...row('bank'),space:ahead(boat)}
 }
 function act(stage){
   if(stage==='board'){tap('ride');tick(4)}
   if(stage==='dock'){tap('ride');tick(35)}
   if(stage==='swim'){
     const c=boat;
     const p={x:c.x-9*cos(c.a),y:c.y-.9,z:c.z-9*sin(c.a)};
     from=p;set(p,atan2(c.x-p.x,p.z-c.z),true);hold(75,'KeyW')
   }
   if(stage==='afloat'){tap('ride');tick(4)}
   if(stage==='cruise'){hold(105,'KeyW')}
   if(stage==='chase'){tap('KeyX');hold(8,'KeyW')}
   if(stage==='turn'){tap('KeyX');hold(27,'KeyW','KeyA')}
   if(stage==='brake'){hold(138,'Space')}
   if(stage==='astern'){hold(55,'KeyS')}
   if(stage==='exit'){hold(115,'Space');tap('ride');tick(55)}
   if(stage==='reboard'){tap('ride');tick(3)}
   if(stage==='final'){tap('ride');tick(13)}
   return row(stage)
 }
 function lakes(){
   const report=[],other=[];
   for(const name of ['南湖','麓湖','天府公园']){
     const seats=JinjiangBoats.qa.berths.filter(q=>q.lake===name);
     for(const q of seats){
       set({x:q.x,z:q.z,y:0},0,false);JinjiangBoats.tick(1);
       const c=local().find(c=>c.berth.lake===name);
       if(!c)continue;
       other.push([name,c.jinjiang,c.x,c.z]);break
     }
   }
   for(const [name,x,z] of [['江滩公园',567,-1494],['兴隆湖',-17,15319]]){
     set({x,z,y:0},0,false);JinjiangBoats.tick(1);
     const ships=local().filter(c=>c.berth.lake===name);
     report.push({name,ships:ships.map(c=>({kind:c.jinjiang,water:[c.x,c.z],dry:c.shore,
       distance:drift(c,c.shore),blocked:!JinjiangBoats.clear(c.x,c.z,c.a,c),
       fish:drift({x,z},c),ashore:!overWater(c.shore.x,c.shore.z),
       dryRejected:!JinjiangBoats.clear(c.shore.x,c.shore.z,c.a,c)}))})
   }
   return {stage:'lakes',report,other}
 }
 function launch(name,kind){
   const x=name==='兴隆湖'?-17:567,z=name==='兴隆湖'?15319:-1494;
   set({x,z,y:.14},0,false);JinjiangBoats.tick(1);
   boat=local().find(c=>c.jinjiang===kind&&c.berth.lake===name);
   if(!boat)return {name,kind,stage:'missing'};
   start={x:boat.x,z:boat.z,a:boat.a};from=boat.shore;
   saved=JSON.stringify([guard.stock,guard.rides]);
   set({...from,y:from.y+.03},atan2(boat.x-from.x,from.z-boat.z),false);tick(7);
   const bank=row('bank'),board=act('board'),dock=act('dock'),again=act('board');
   if(!mobile&&modeCam!==0)tap('KeyX');
   hold(61,'KeyW');const running=row('running'),stroke=boat.stroke;
   hold(22,'KeyW','KeyA');const turning=row('turning');
   return {name,kind,stage:'lakeDrive',bank,board,dock,again,running,stroke,turning}
 }
 function land(){
   hold(124,'Space');const stopped=row('stopped');
   const exit=act('final');return {stopped,exit}
 }
 return {boot,choose,act,lakes,launch,land}
}
function run(){
 const [mode='run',w='1600',h='900']=process.argv.slice(2);
 assert.ok(['check','run','en','touch','touch-en','lakes','touch-lakes','pad-lakes'].includes(mode));
 const en=mode==='en'||mode==='touch-en',mobile=mode.startsWith('touch');
 const base=join(runtime,'avenue');mkdirSync(base,{recursive:true});
 const dir=mkdtempSync(join(base,'jinjiang-'));
 const raw=unpack(build()).replace('return {tick,board,moor,input,clear,peerKind,','return {qa:{berths},tick,board,moor,input,clear,peerKind,')
   .replace(/\n\}\)\(\);<\/script>/,m=>'\nwindow.waterTest=('+waterTest.toString()+')();'+m);
 const game=[...raw.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
 assert.ok(game.includes('window.waterTest=')&&game.includes('const JinjiangBoats='));
 new Script(game);
 if(mode==='check'){console.log('PASS river test entry');return}
 const host=process.env.SHRJY_ROAD_HOST||join(runtime,'host','previewHost.exe');
 const pad=mode==='pad-lakes';
 const file=join(dir,'game.html'),steps=join(dir,'steps.txt'),sequence=['waterTest.boot('+en+','+mobile+','+pad+')'];
 if(mode.endsWith('lakes')){
   sequence.push('waterTest.lakes()');
   for(const name of ['江滩公园','兴隆湖'])for(const k of ['kayak','speed']){
     sequence.push('waterTest.launch('+JSON.stringify(name)+','+JSON.stringify(k)+')');
     sequence.push(pad?':wait 3320':':wait 125',':grab '+join(dir,(name==='兴隆湖'?'xinglong':'jiangtan')+'-'+k+'.png'),'waterTest.land()')
   }
   writeFileSync(file,pack(raw));writeFileSync(steps,sequence.join('\n')+'\n');console.log(dir);
   const p=spawnSync(host,[file,steps,w,h,join(dir,'profile')],{encoding:'utf8',windowsHide:true,cwd:dir,maxBuffer:16000000,timeout:225000});
   if(p.error)throw p.error;
   writeFileSync(join(dir,'output.log'),p.stdout+'\n'+p.stderr);
   const rows=p.stdout.trim().split(/\r?\n/).filter(l=>l.startsWith('{')).map(l=>JSON.parse(l));
   writeFileSync(join(dir,'evidence.json'),JSON.stringify(rows,null,2));
   assert.equal(p.status,0,p.stdout.slice(-440));
   const [,overview]=rows,rides=[];
   for(let i=2;i<rows.length;i+=2)rides.push({...rows[i],...rows[i+1]});
   console.log('lakes',JSON.stringify(overview),rides.map(r=>[r.name,r.kind,r.stage,r.running?.speed,r.turning?.trip]));
   assert.equal(rides.length,4);
   assert.equal(overview.other.length,3);
   for(const place of overview.report){
     assert.deepEqual(place.ships.map(s=>s.kind).sort(),['kayak','speed']);
     assert.ok(place.ships.every(s=>s.ashore&&s.distance<7.52&&s.fish>27&&!s.blocked&&s.dryRejected))
   }
   for(const {kind,bank,board,dock,again,running,turning,stroke,stopped,exit} of rides){
     assert.equal(bank.near,kind);
     assert.ok(board.in&&!dock.in&&dock.shore&&!dock.swim&&again.in);
     assert.ok(running.in&&running.speed>1.8&&turning.trip>2&&Math.abs(turning.turn)>.035);
     assert.equal(running.pose,kind==='kayak'?8208:8224);
     if(!mobile)assert.equal(running.camera,0);
     if(pad)assert.ok(running.pad&&turning.pad&&exit.pad);
     if(kind==='kayak')assert.ok(stroke>0);
     assert.ok(Math.abs(stopped.speed)<.12&&!exit.in&&exit.stored);
     for(const sample of [bank,board,dock,again,running,turning,stopped,exit]){
       assert.ok(!sample.gl&&sample.gear&&sample.wet&&sample.hp===sample.hpMax);
       if(mobile)assert.deepEqual(sample.touchErrors,[])
     }
   }
   console.log('PASS lake launches and motion',mode);return
 }
 // CSS notices use wall time even during fixed-step play. Let earlier notices
 // expire before photographing the next approach and the moving cockpit.
 const grab=(k,s)=>sequence.push(':wait '+(mode==='run'&&['bank','swim','cruise'].includes(s)?3850:94),':grab '+join(dir,k+'-'+s+'.png'));
 for(const k of kinds){
   sequence.push('waterTest.choose('+JSON.stringify(k)+')');grab(k,'bank');
   for(const stage of ['board','dock','swim','afloat','cruise','chase','turn','brake','astern','exit','reboard','final']){
     sequence.push('waterTest.act('+JSON.stringify(stage)+')');
     if(!['afloat','reboard','final','astern'].includes(stage))grab(k,stage)
   }
 }
 writeFileSync(file,pack(raw));writeFileSync(steps,sequence.join('\n')+'\n');console.log(dir);
 const p=spawnSync(host,[file,steps,w,h,join(dir,'profile')],{encoding:'utf8',windowsHide:true,cwd:dir,maxBuffer:16000000,timeout:255000});
 if(p.error)throw p.error;
 const lines=p.stdout.trim().split(/\r?\n/);
 writeFileSync(join(dir,'run.log'),p.stdout+'\n'+p.stderr);
 const rows=lines.filter(l=>l.startsWith('{')).map(l=>JSON.parse(l));
 writeFileSync(join(dir,'evidence.json'),JSON.stringify(rows,null,2));
 const [boot,...shots]=rows;
 console.log('areas',boot?.areas?.map(a=>[a.count,a.errors]),'available',boot?.rows?.map(c=>c.k));
 for(const k of kinds){
   const a=shots.filter(r=>r.kind===k);
   console.log(k,a.map(r=>[r.stage,r.in?'in':r.swim?'swim':'dry',Math.round(r.speed*10)/10,Math.round(r.trip*10)/10,r.near||''].join(' ')).join(' | '))
 }
 assert.equal(p.status,0,lines.find(q=>q.includes('ERROR'))?.slice(0,540)||p.stderr.slice(-450));assert.equal(lines.at(-1),'Check [[],0]');
 assert.equal(rows.length,40);
 assert.ok(boot.areas.every(a=>a.errors===0));assert.ok(boot.areas.filter(a=>a.count>0).length>=3);
 assert.ok(boot.areas.filter(a=>a.river&&a.count).length>=4,'river district coverage');
 assert.ok(boot.areas.filter(a=>a.river&&a.banks.length===2).length>=2,'approachable banks');
 assert.equal(readdirSync(dir).filter(n=>n.endsWith('.png')).length,27);
 const profile={};
 for(const k of kinds){
   const a=shots.filter(r=>r.kind===k);
   const get=s=>a.find(b=>b.stage===s);
   const label=en?{speed:'Jinjiang Speedboat',kayak:'Kayak',yacht:'Private Yacht'}[k]:get('bank').name;
   if(en){
      assert.equal(get('bank').prompts[0],label);
      assert.ok(get('bank').prompts.every(t=>!/[\u3400-\u9fff]/.test(t)),get('bank').prompts.join('; '));
      assert.ok(get('bank').hint.includes(label),k+' early prompt '+get('bank').hint)
   }
   for(const r of a){
     assert.deepEqual(r.viewport,[+w,+h]);
     if(mobile){
       assert.deepEqual(r.touchErrors,[],k+' '+r.stage+' '+r.touchErrors.join(', '));
       assert.ok(!r.roadWheel,k+' road controls')
     }
     assert.ok(!r.gl&&r.wet&&r.gear&&r.hp===r.hpMax,k+' '+r.stage+' bad state');
     if(['bank','dock','swim','exit','final'].includes(r.stage))assert.ok(!r.in&&r.stored,k+' '+r.stage);
     else assert.ok(r.in&&!r.stored&&!r.swim&&r.depth==null&&r.title===label&&
       r.pose==={kayak:8208,speed:8224,yacht:8240}[k],k+' '+r.stage+' rider')
   }
   assert.ok(get('dock').shore&&get('swim').swim&&get('swim').near===k&&get('swim').walked>2.2,k+' boarding');
   assert.equal(get('chase').camera,0,k+' chase');
   assert.equal(get('turn').camera,1,k+' onboard');
   assert.ok(get('cruise').speed>2.4&&get('turn').trip>4&&Math.abs(get('turn').turn)>.07&&
     Math.abs(get('brake').speed)<.12&&get('astern').speed<-.4,k+' drive');
   profile[k]=get('cruise').speed
 }
 assert.ok(profile.speed>profile.yacht*1.48&&profile.yacht>profile.kayak*1.57);
 console.log('PASS propulsion, bank and swimming entries, reverse/brake, two cameras, re-entry',profile)
}
if(resolve(process.argv[1])===fileURLToPath(import.meta.url))run();

// Run against tests/online-game.mjs custom <kind>. The only test-specific
// server action is placing one new local avatar on a measured dry bank.
export default async function({srv,origin,work,auth,launch,wait,snap,until,faults,exit}){
 assert.equal(new URL(origin).hostname,'127.0.0.1');
 const kind=process.argv[3]||'kayak';assert.ok(kinds.includes(kind));
 const source=JSON.parse(readFileSync(process.env.SHRJY_JINJIANG_SITES,'utf8'));
 const lake=process.env.SHRJY_LAKE;
 const bank=lake?source.find(a=>a.stage==='lakeDrive'&&a.name===lake&&a.kind===kind)?.bank:
   source.find(a=>a.stage==='bank'&&a.kind===kind);
 assert.ok(bank,'Missing bank in SHRJY_JINJIANG_SITES');
 const {x,y,z}=bank.site,a=Math.atan2(bank.boat[0]-x,z-bank.boat[2]);
 const ctx=srv.r.ctx,motor=ctx.modules.motor;
 const joinMotor=motor.join,handle=motor.handle,tick=motor.tick;
 const peer=process.argv[4]==='peer',warp=process.argv[4]==='warp';
 let owner,initial,record,viewer,viewerInitial,seen,warpAt=0,warped=0,entries=0;
 const pose={speed:8224,kayak:8208,yacht:8240}[kind];
 const commands=[],samples=[];
 const state=p=>({cash:p.cash,ledger:p.ledger.length,ride:p.ride?.id||null,
   garage:JSON.stringify(p.data?.motor?.garage||null)});
 motor.join=p=>{
   joinMotor(p);p.nextSpawn=ctx.clock()+125000;
   if(peer&&p.name==='街坊2'){
     viewer=p;
     const fx=x+(lake&&x<bank.boat[0]?-4.28:4.28),fz=z+4.57;
     assert.ok(ctx.teleport(p,fx,y+.07,fz,Math.atan2(bank.boat[0]+3.2-fx,fz-bank.boat[2])));
     viewerInitial=state(p);return
   }
   owner=p;
   assert.ok(ctx.teleport(p,x,y+.07,z,a));initial=state(p)
 };
 motor.handle=(p,m)=>{const result=handle(p,m);commands.push({time:Date.now(),t:m.t,cash:p.cash});return result};
 motor.tick=(dt,t)=>{
   tick(dt,t);
   if(warp&&owner?.started&&owner.stance===pose){
     if(samples.at(-1)?.[6]!==pose&&++entries===3)warpAt=Date.now()+1230;
     if(warpAt&&!warped&&Date.now()>=warpAt){
        warped=Date.now();
        assert.ok(ctx.teleport(owner,x,y+.07,z,a,true))
     }
   }
   if(owner?.started)samples.push([Date.now(),owner.x,owner.y,owner.z,owner.ride?.id??null,owner.cash,owner.stance||0,owner.hp])
 };
 const event=(key,down)=>'document.body.dispatchEvent(new KeyboardEvent("'+(down?'keydown':'keyup')+'",{code:"'+key+'",bubbles:true,cancelable:true}))';
 const board=rideSteps(until,'上艇'),leave=rideSteps(until,'下船');
 const stop=(k,n)=>[event(k,1),wait(n),event(k,0)];
 const mark=stage=>['window.jjSteps.push({stage:"'+stage+'",time:Date.now(),name:document.getElementById("hullName").innerText,visible:!!document.getElementById("hullName").offsetWidth,action:document.getElementById("streetVerb").innerText})',snap(kind+'-'+stage)];
 const login=i=>auth(i).filter(s=>!s.startsWith(':grab '));
 const other=i=>until('document.querySelector("#onNames").textContent.includes("街坊'+i+'")');
 // On a direct peer link the room only receives a checkpoint every five
 // seconds. Test the normal reporting path without forcing extra updates.
 const checkpoint=ms=>wait(peer?5600:ms);
 const moves=[...login(4),'window.jjSteps=[]',...(peer?[other(2),wait(1600)]:[wait(750)]),...mark('bank'),
  ...board,checkpoint(620),...mark('board'),...leave,checkpoint(670),...mark('dock'),
  ...board,checkpoint(370),event('KeyW',1),wait(1370),...mark('cruise'),event('KeyW',0),
  ...stop('KeyA',275),...stop('Space',1860),...(peer?[checkpoint(0)]:[]),...mark('brake'),
  ...leave,checkpoint(870),...mark('water'),...board,checkpoint(460),...mark('again'),
  ...(warp?[wait(2270)]:[...leave,checkpoint(730)]),...mark('outside'),'({jjTest:true,steps:window.jjSteps})',faults,...exit];
 const watch=[...login(2),other(4),'window.jjSeen=[]'];
 for(let i=1;i<=15;i++)watch.push(wait(886),
   'window.jjSeen.push({time:Date.now(),name:document.getElementById("onNames").innerText,rider:!!document.querySelector("#onNames .streetName[data-rider]")})',snap(kind+'-peer-'+i));
 watch.push(wait(3700),snap(kind+'-peer-finish'),'({jjSeen:true,shots:window.jjSeen})',faults,...exit);
 try{
   const [raw,observer]=await Promise.all([launch(kind,moves,1600,900),peer&&launch('observer',watch,1600,900)]);
   if(peer){
      seen=observer.trim().split(/\r?\n/).filter(s=>s.includes('"jjSeen":true')).map(s=>JSON.parse(s))[0];
      assert.equal(seen?.shots.length,15);
      assert.deepEqual(state(viewer),viewerInitial)
   }
   record=raw.trim().split(/\r?\n/).filter(s=>s.includes('"jjTest":true')).map(s=>JSON.parse(s))[0];
   assert.ok(record);
   const get=k=>record.steps.find(r=>r.stage===k);
   const pos=k=>samples.filter(r=>r[0]<=get(k).time).at(-1);
   const delta=(k,l)=>Math.hypot(pos(k)[1]-pos(l)[1],pos(k)[3]-pos(l)[3]);
   assert.ok(samples.length>20);
   for(const s of record.steps){
      const expect=['board','cruise','brake','again'].includes(s.stage);
      assert.equal(s.visible,expect,s.stage+' ride state');
      if(expect)assert.equal(s.name,bank.name)
   }
   assert.ok(delta('bank','dock')<3.6,'shore exit');
   assert.ok(delta('board','brake')>2.1,'boat travelled');
   if(warp)assert.ok(warped>get('again').time&&warped<get('outside').time&&delta('outside','bank')<.6,'dry warp cleared hull');
   for(const stage of ['board','cruise','brake','again'])assert.equal(pos(stage)[6],pose,stage+' pose');
   for(const stage of ['bank','dock','water','outside'])assert.ok(pos(stage)[6]<8192,stage+' pose');
   if(peer){
     assert.ok(seen.shots.some(s=>s.time>get('bank').time+420&&s.time<get('board').time&&s.rider&&s.name.includes('街坊4')),'visible pilot');
     assert.ok(seen.shots.some(s=>s.time>get('board').time+410&&s.time<get('dock').time+200&&!s.rider&&s.name.includes('街坊4')),'on foot after docking')
   }
   assert.ok(samples.every(q=>q[4]===null&&q[5]===initial.cash));
   assert.deepEqual(state(owner),initial);assert.deepEqual(commands.filter(q=>/^motor\.(?:claim|buy|board|exit|wreck|service|sell|book)/.test(q.t)),[]);
   console.log('PASS online Jinjiang',kind,'distance',delta('board','brake').toFixed(2),'samples',samples.length,'no vehicle or wallet change')
 }finally{
   writeFileSync(join(work,'jinjiang-online.json'),JSON.stringify({kind,bank,initial,final:owner&&state(owner),record,samples,commands,seen,warped,viewerInitial,viewerFinal:viewer&&state(viewer)},null,2))
 }
}


