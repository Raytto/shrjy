// SHRJY_FIXTURE=tests/motor-wheel.mjs node tests/online-game.mjs custom [before|motion|after|passenger] [wide|small|portrait]
// Each run uses a fresh loopback site, room, profile and parked kart.
// The optional WebView2 composition host accepts :touch and reports native DPR.
import assert from 'node:assert/strict';
import {skipFee} from '../hosting/online/motor-market.mjs';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {driverStops} from '../hosting/online/driver-stops.mjs';

function observe(){
 const $=s=>document.querySelector(s),events=[],live=new Set(),telemetry=[],notes=[];
 const fmt=v=>Math.round(v*100)/100;
 const setFrequency=AudioParam.prototype.setValueAtTime;
 AudioParam.prototype.setValueAtTime=function(v,...args){
   if([339,425.106,678].some(f=>Math.abs(f-v)<.001))notes.push([Date.now(),fmt(v)]);
   return setFrequency.call(this,v,...args)
 };
 const controls=['stick','roadGas','roadBrake','leap','fireTouch','mobTalk','mobBoard',
    'mn-dash','camToggle','menu','onMobile','onPhoneHint','streetAction','armory','heroTray','mobile',
    'tripMode','tripVelocity','tripGear','speedBox','belt','wearOpen','zone','map','hullName','hullValue','clipLine','onHang',
    'orbSlots','streetVoice','promptBar','mapTarget','garageApp','summon','actionText','talkText'];
 const box=id=>{
   const q=id==='garageApp'?$('.ds-grid [data-app=garage]'):$('#'+id);
   if(!q)return null;
   const b=q.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2,t=document.elementFromPoint(x,y);
   const probes=[[-.19,0],[.19,0],[0,.19],[0,-.19],[0,0]].filter(([u,v])=>
     q.contains(document.elementFromPoint(x+u*b.width,y+v*b.height))).length;
   return {r:[b.left,b.top,b.right,b.bottom].map(fmt),hit:!!t&&q.contains(t),probes,top:t?.id||t?.closest('[id]')?.id||'',
     shown:!!(b.width&&b.height&&q.checkVisibility({opacityProperty:true,visibilityProperty:true})),
     label:q.innerText?.trim().slice(0,145)||'',cls:q.className?.toString()||''}
 };
 for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','click']){
   document.addEventListener(type,e=>{
     if(type!=='click'&&e.pointerType!=='touch')return;
     if(type==='pointerdown')live.add(e.pointerId);
     if(type==='pointerup'||type==='pointercancel')live.delete(e.pointerId);
     events.push([Date.now(),type,e.pointerId,e.isTrusted,e.target.closest('[id]')?.id||'',fmt(e.clientX),fmt(e.clientY)])
   },true)
 }
 const points=[];
 function read(){
   return {t:Date.now(),angle:parseFloat($('#stick').style.getPropertyValue('--turn'))||0,
     gas:!!$('#roadGas.pushed'),brake:!!$('#roadBrake.pushed'),hand:!!$('#leap.pushed'),reverse:!!$('#roadBrake.backing'),
     speed:parseFloat($('#speedBox')?.textContent)||0,gear:$('#tripGear')?.textContent||'',
     state:$('#tripMode')?.textContent||'',wheel:!!$('#mobile.roadWheel'),clip:$('#clipLine')?.textContent||''}
 }
 function frame(){
   if(!telemetry.length||Date.now()-telemetry.at(-1).t>=78)telemetry.push(read());
   requestAnimationFrame(frame)
 }
 frame();
 function mark(stage){
   const data={stage,time:Date.now(),viewport:[innerWidth,innerHeight,devicePixelRatio],
     ...read(),phone:!!$('.onPhone'),
     slots:[...$('#belt').children].map(q=>{
       const b=q.getBoundingClientRect();
       return [fmt(b.width),fmt(b.height),q.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))]
     }),
     title:$('#onContent')?.innerText.slice(0,240)||'',
     apps:[...document.querySelectorAll('.ds-grid > [data-app]')].map(q=>q.dataset.app),
     fingers:[...live],controls:Object.fromEntries(controls.map(id=>[id,box(id)])),
     steering:$('#stick')?.firstElementChild?.style.transform||'',street:$('#battle')?.innerText.slice(0,420)||'',
     dash:$('#mn-dash')?.innerText||'',hud:$('#hud')?.innerText.slice(0,680)||''};
   points.push(data);
   return [stage,data.viewport,data.fingers,data.dash,data.angle,data.speed,data.gear,data.state]
 }
 function direct(type,id,selector,rx,ry){
   const e=$(selector),b=e.getBoundingClientRect(),x=b.left+rx*b.width,y=b.top+ry*b.height;
   const t=document.elementFromPoint(x,y);
   if(type==='down'&&!e.contains(t))throw Error('blocked '+selector+' by '+t?.id);
   const up=type==='up'||type==='cancel';
   e.dispatchEvent(new PointerEvent('pointer'+type,{bubbles:true,cancelable:true,pointerId:id,
     pointerType:'touch',isPrimary:id===1,clientX:x,clientY:y,buttons:up?0:1}));
   if(type==='up'&&e.matches('#mobBoard,#mobTalk,#camToggle,#menu,#onMobile,#onHang,#travelBtn,[data-app],[data-mn],[data-site],[data-kind]'))e.click()
 }
 window.wheelQA={mark,direct,events,points,telemetry,read,notes};return [innerWidth,innerHeight,devicePixelRatio]
}
// Re-run this on an existing wheel.json without touching the game server.
export function auditWheel({mode,tag,native,point,commands,samples,events,points,telemetry=[],notes=[]}){
 const by=Object.fromEntries(points.map(p=>[p.stage,p])),d=by.driver;
 const [w,h]={wide:[867,585],small:[740,360],portrait:[390,844]}[tag];
 assert.deepEqual(d.viewport.slice(0,2),[w,h]);
 if(native)assert.equal(d.viewport[2],3);
 const downs=events.filter(e=>e[1]==='pointerdown');
 assert.ok(downs.length&&(!native||downs.every(e=>e[3])),'touch input missing or untrusted');
 assert.ok(commands.some(m=>m.type==='motor.claim'&&m.seat===0&&m.style===23),JSON.stringify(commands));
 assert.match(d.dash,/油量\s*74%/);
 assert.ok(d.controls['mn-dash'].shown);
 if(mode==='before'){
   assert.ok(!d.wheel&&by.moving.fingers.length===2&&by.release.fingers.length===0);
   return {mode,tag,size:d.viewport,dash:d.dash}
 }
 if(mode==='passenger'){
   const {walk,cab,arrive}=by;
   assert.ok(!walk.wheel&&commands.some(c=>c.type==='motor.board'&&c.seat===1));
   assert.ok(cab.controls.mobile.cls.includes('coRider')&&!cab.wheel);
   for(const id of ['stick','roadBrake','roadGas'])assert.ok(!cab.controls[id].shown,id+' still present');
   const skip=commands.find(c=>c.type==='motor.skip'),board=commands.find(c=>c.type==='motor.board');
   assert.ok(!arrive.wheel&&arrive.controls.stick.hit&&skip?.seat===null&&skip.z< -3000&&board.cash-skip.cash===skipFee);
   return {mode,tag,size:d.viewport,taxi:cab.dash,arrival:arrive.dash,extra:board.cash-skip.cash,destination:[skip.x,skip.z]}
 }
 const report={mode,tag,size:d.viewport,issues:[]};
 const check=(ok,msg)=>{if(!ok)report.issues.push(msg)};
 const {driver,vertical,turn,right,pull,counter,moving,fire,fireUp,gasOnly,brakeWins,braking,reverse,hand,release,
   phone,garage,back,walk,again,outside,step,rest}=by;
 const downOn=s=>downs.some(e=>e[4]===s);
 const controls=['stick','roadGas','roadBrake','leap','fireTouch','mobTalk','mobBoard'];
 for(const id of controls){
   const c=d.controls[id];
   check(c.shown&&c.hit&&c.probes===5&&downOn(id),id+' hidden, blocked or untapped');
   check(c.r[0]>=0&&c.r[1]>=0&&c.r[2]<=w&&c.r[3]<=h,id+' clipped')
 }
 for(const k of ['driver','moving','reverse','again']){
   const p=by[k],b=p.controls;
   check(p.wheel&&b.speedBox.shown&&/km\/h/.test(b.speedBox.label),k+' missing readable speed');
   check(b['mn-dash'].shown&&p.dash.includes('油量'),k+' missing fuel');
   check(b.onMobile.hit,k+' phone blocked');
   if(mode!=='after')continue;
   check(b.map.hit&&b.map.probes===5&&b.map.r[0]<28&&b.map.r[1]<28,k+' minimap blocked or not in corner');
   check(b.wearOpen.hit&&b.wearOpen.probes===5&&b.armory.hit,k+' equipment blocked');
   check(p.slots.length===10&&p.slots.every(([w,h,hit])=>w>=20&&h>=20&&hit),k+' clipped belt');
   const regions=[...controls,'mn-dash','speedBox','belt','onMobile','onPhoneHint','wearOpen','heroTray','armory','map'];
   for(const [i,id] of regions.entries())for(const other of regions.slice(i+1)){
     if(!b[id]?.shown||!b[other]?.shown)continue;
     const a=b[id].r,c=b[other].r;
     const overX=Math.min(a[2],c[2])-Math.max(a[0],c[0]),overY=Math.min(a[3],c[3])-Math.max(a[1],c[1]);
     if(overX>1&&overY>1)check(false,k+' overlap '+id+' / '+other+' '+Math.round(overX)+'x'+Math.round(overY))
   }
 }
 const frame=p=>samples.filter(q=>q[0]<=p.time).at(-1);
 const distance=(a,b)=>Math.hypot(a[1]-b[1],a[3]-b[3]);
 const cars=samples.filter(s=>s[0]>=driver.time&&s[0]<=release.time&&s[5]===0);
 const ahead=cars.map(s=>(s[1]-point.x)*Math.sin(point.a)-(s[3]-point.z)*Math.cos(point.a));
 const turnAngles=cars.filter(s=>s[0]<=gasOnly.time).map(s=>Math.atan2(Math.sin(s[4]-point.a),Math.cos(s[4]-point.a)));
 const far=Math.max(...ahead);
 report.forward=+far.toFixed(2);report.reverse=+(far-ahead.at(-1)).toFixed(2);
 report.walk=+distance(frame(outside),frame(rest)).toFixed(2);
 report.wheelDegrees=[turn.angle,right.angle];
 report.yaw=[Math.min(...turnAngles),Math.max(...turnAngles)].map(a=>+(a*180/Math.PI).toFixed(2));
 report.maxSpeed=Math.max(...telemetry.map(t=>t.speed));
 report.peakPointers=Math.max(...points.map(p=>p.fingers.length));
 report.horn=notes.filter(n=>n[0]>=driver.time&&n[0]<=by.horn.time).map(n=>n[1]);
 report.dash=[d.dash,release.dash];report.damage=commands.filter(c=>c.type==='motor.wear').length;
 check(vertical.angle===0&&!vertical.gas&&vertical.speed===0&&distance(frame(driver),frame(right))<.1,'vertical drag moved kart');
 check(turn.angle< -40&&right.angle>40&&pull.angle<0&&counter.angle>0,'left/right steering response');
 check(pull.gas&&counter.gas&&moving.gas&&gasOnly.gas&&!gasOnly.angle&&gasOnly.fingers.length===1,'independent gas hold');
 check(moving.speed>2&&report.forward>1&&report.yaw[1]-report.yaw[0]>.1,'no server motion/turn');
 check(fire.fingers.length===3&&parseInt(gasOnly.clip)<parseInt(driver.clip),'independent shooting finger');
 if(fireUp){
   const held=telemetry.filter(q=>q.t>=fire.time&&q.t<gasOnly.time);
   report.afterShot={fingers:fireUp.fingers.length,speed:fireUp.speed,metres:+distance(frame(fire),frame(gasOnly)).toFixed(2)};
   check(fire.gas&&fireUp.gas&&fireUp.fingers.length===2&&fireUp.fingers.every(id=>moving.fingers.includes(id))&&
     gasOnly.fingers[0]===fireUp.fingers[1]&&held.length>0&&held.every(q=>q.gas)&&report.afterShot.metres>.1,
     'releasing fire interrupted gas or steering')
 }
 check(brakeWins.brake&&!brakeWins.gas&&braking.brake&&reverse.reverse&&reverse.gear==='R'&&report.reverse>.07,'brake/reverse');
 check(hand.hand&&!release.hand&&!release.brake&&!release.gas&&!release.angle&&!release.fingers.length&&release.speed<=1,'pedals did not reset');
 check(report.horn.includes(339)&&report.horn.includes(678)&&report.horn.includes(425.11),'kart horn tones');
 check(phone.phone&&!phone.controls.roadGas.hit&&!back.phone&&back.controls.roadGas.hit,'overlay input routing');
 if(mode==='after'){
   const appOrder=phone.apps?phone.apps[2]==='garage':/找工作\s+购物\s+载具/.test(phone.title);
   check(appOrder,'vehicle app is not third in phone grid');
   check(phone.controls.garageApp?.hit&&phone.controls.garageApp.label.includes('载具'),'vehicle app missing on home screen');
   check(garage.phone&&garage.title.includes('已拥有的车'),'vehicle app failed to open');
   report.layout={};
   for(const id of ['map','mn-dash','speedBox','wearOpen','belt','onMobile','onPhoneHint'])
     report.layout[id]=d.controls[id].r;
   report.slotSize=d.slots[0].slice(0,2);
   for(const p of [driver,walk,rest]){
     check(!p.controls.summon.shown,p.stage+' HUD garage link remains');
     check(!p.controls.mobBoard.shown||!['载具','调度'].includes(p.controls.mobBoard.label),p.stage+' generic ride prompt remains')
   }
 }
 check(!walk.wheel&&again.wheel&&!outside.wheel&&!walk.controls.roadGas.shown&&!outside.controls.roadBrake.shown,'exit or re-entry');
 check(commands.filter(q=>q.type==='motor.exit'&&q.seat===null).length===2,'seat was not released twice');
 check(step.steering.includes('translate')&&!rest.steering&&report.walk>.8&&frame(rest)[5]===null,'walking did not resume');
 return report
}
export default async function({srv,origin,work,auth,launch,wait,snap,until,at,faults,exit}){
 assert.equal(new URL(origin).hostname,'127.0.0.1');
 const [mode='after',tag='wide']=process.argv.slice(3);
 assert.ok(['before','motion','after','passenger'].includes(mode));
 const native=process.env.SHRJY_WHEEL_NATIVE==='1';
 const [w,h]={wide:[867,585],small:[740,360],portrait:[390,844]}[tag];
 const [W,H]=native?[w*3,h*3]:[w,h];
 const ctx=srv.r.ctx,{motor,zone}=ctx.modules;
 const joinMotor=motor.join,handle=motor.handle,tick=motor.tick;
 const point=driverStops.find(q=>q.name.startsWith('软件园南路'));
 const {x,y,z,a}=point,car='c.fixture-kart';
 const commands=[],samples=[];
 let owner,pickup;
 motor.join=p=>{
   owner=p;joinMotor(p);p.nextSpawn=ctx.clock()+160000;
   if(mode==='passenger')ctx.earn(p,1000,'本机换乘测试');
   assert(zone.park([car,x,y,z,a,23,0xff5931,100,74,0,0,0,0,0,0,0,0,0,0]));
   assert(ctx.teleport(p,x+Math.cos(a)*1.74,y,z+Math.sin(a)*1.74,a-Math.PI*.5))
 };
 motor.handle=(p,m)=>{
   if(m.t==='motor.plan')pickup=m.route.slice(0,2);
   const result=handle(p,m);
   // Same pickup fixture as motor-touch.mjs. The player is beside the
   // passenger door. Boarding, fare and arrival use the normal service.
   if(mode==='passenger'&&m.t==='motor.book'){
     const [[X,Y,Z],[U,,V]]=pickup,angle=Math.atan2(U-X,Z-V);
     assert(ctx.teleport(p,X+1.9*Math.cos(angle),Y,Z+1.9*Math.sin(angle),angle-Math.PI*.5))
   }
   commands.push({time:Date.now(),type:m.t,seat:p.ride?.seat??null,style:p.ride?.style??null,x:p.x,z:p.z,cash:p.cash});
   return result
 };
 motor.tick=(dt,t)=>{
   tick(dt,t);
   if(owner?.started)samples.push([Date.now(),owner.x,owner.y,owner.z,owner.a,owner.ride?.seat??null])
 };
 const call=(what,...a)=>'wheelQA.'+what+'('+a.map(v=>JSON.stringify(v)).join(',')+')';
 const capture=key=>[call('mark',key),snap(tag+'-'+key)];
 const rolling=key=>[call('mark',key),native?snap(tag+'-'+key).replace(':grab ',':quick ').replace(/\.png$/,'.jpg'):snap(tag+'-'+key)];
 const input=(phase,i,s,px=.5,py=.5)=>native?[':touch',phase,i,s,px,py].join(' '):call('direct',phase,i,s,px,py);
 const touch=s=>[input('down',1,s),wait(60),input('up',1,s),wait(270)];
 const tap=s=>[until(at(s)),at(s)+'.scrollIntoView({block:"nearest",inline:"nearest"})',wait(160),...touch(s)];
 const moves=[...auth(4).filter(s=>!s.startsWith(':grab ')),
   '('+observe.toString().replace(/\r?\n/g,' ')+')()',input('down',1,'#world'),
   input('move',1,'#world',.55,.5),input('move',1,'#world'),input('up',1,'#world'),wait(700),...capture('street'),
   ...touch('#mobBoard'),wait(940),...capture('board'),
   'document.querySelector("#camToggle").innerText.includes("车内")&&document.querySelector("#camToggle").click()',
   wait(1400),...capture('driver')];
 if(mode==='before'){
   moves.push(input('down',1,'#stick'),input('move',1,'#stick',.25,.35),wait(200),...capture('turn'),
      input('down',2,'#fireTouch'),wait(140),...capture('moving'),input('up',2,'#fireTouch'),
      input('up',1,'#stick',.25,.35),wait(490),...capture('release'))
 }else if(mode==='passenger'){
   moves.push(...touch('#mobBoard'),wait(620),...capture('walk'),...touch('#onMobile'),wait(360),
      ...tap('[data-app=taxi]'),...tap('[data-mn=map]'),
      'document.querySelector("#guideOpen:not([hidden])")?.click()',wait(230),...tap('[data-kind=charge]'),
      ...tap('[data-site="86002"]'),wait(480),...tap('#atlasFare[data-state=ready]'),
      wait(1060),...capture('pickup'),...touch('#mobBoard'),wait(760),...capture('cab'),
      ...tap('[data-mn=skip]'),...tap('[data-mn=pay]'),wait(810),...capture('arrive'))
 }else{
   moves.push(...touch('#mobTalk'),call('mark','horn'),
     input('down',1,'#stick'),input('move',1,'#stick',.5,.13),wait(530),call('mark','vertical'),
     input('move',1,'#stick',.2,.54),wait(135),...capture('turn'),
     input('move',1,'#stick',.79,.65),wait(155),call('mark','right'),
     input('move',1,'#stick',.41,.48),input('down',2,'#roadGas'),wait(205),call('mark','pull'),
     input('move',1,'#stick',.59,.5),wait(165),call('mark','counter'),
     input('move',1,'#stick',.5,.15),wait(90),...rolling('moving'),
     // The default low aim can dig a hole in the road ahead. Pitch up
     // with a third real touch, then fire, without touching vehicle state.
     input('down',3,'#world'),input('move',3,'#world',.5,.5-86/h),
     input('up',3,'#world',.5,.5-86/h),wait(75),
     input('down',3,'#fireTouch'),wait(110),call('mark','fire'),input('up',3,'#fireTouch'),
     wait(135),call('mark','fireUp'),
     input('up',1,'#stick',.5,.15),wait(85),call('mark','gasOnly'),
     input('down',3,'#roadBrake'),wait(80),call('mark','brakeWins'),
     input('up',2,'#roadGas'),wait(210),call('mark','braking'),
     until('wheelQA.read().reverse&&wheelQA.read().speed>2'),...rolling('reverse'),
     input('up',3,'#roadBrake'),input('down',1,'#leap'),wait(580),call('mark','hand'),
     input('up',1,'#leap'),wait(340),...capture('release'),
     ...touch('#onMobile'),wait(320),...capture('phone'),
     ...(mode==='after'?[...touch('[data-app=garage]'),wait(350),...capture('garage')]:[]),
     until(at('#onHang')),...touch('#onHang'),wait(400),call('mark','back'),
     ...touch('#mobBoard'),wait(660),...capture('walk'),
     ...touch('#mobBoard'),wait(720),call('mark','again'),...touch('#mobBoard'),wait(570),call('mark','outside'),
     input('down',1,'#stick'),input('move',1,'#stick',.5,.9),wait(560),call('mark','step'),
     wait(1350),input('up',1,'#stick',.5,.9),wait(350),...capture('rest'))
 }
 moves.push('({wheelResult:true,points:wheelQA.points,events:wheelQA.events,telemetry:wheelQA.telemetry,notes:wheelQA.notes})',faults,...exit);
 let record;
 try{
   const raw=await launch(tag,moves,W,H);
   record=raw.trim().split(/\r?\n/).filter(s=>s.includes('"wheelResult":true')).map(s=>JSON.parse(s))[0];
   assert.ok(record);
   const summary=auditWheel({mode,tag,native,point,commands,samples,...record});
   writeFileSync(join(work,'audit.json'),JSON.stringify(summary,null,2));
   assert.deepEqual(summary.issues||[],[]);
   console.log('PASS',mode,tag,JSON.stringify(summary))
 }finally{
   writeFileSync(join(work,'wheel.json'),JSON.stringify({mode,tag,native,point,commands,samples,...record},null,2))
 }
}

// Run "node tests/motor-wheel.mjs native after wide" to use real WebView2
// touch (SendPointerInput) at DPR 3 instead of the stock JS pointer fixture.
// Supply the official WebView2 NuGet package as SHRJY_WEBVIEW_PACKAGE, or use
// the default location under CWW_JOB_RUNTIME/host. Only the generated copy
// gains the two additional commands, and only loopback origins are accepted.
async function nativeRun(mode='after',tag='wide'){
 const {readFileSync,copyFileSync,mkdtempSync,mkdirSync,existsSync,openSync,closeSync}=await import('node:fs');
 const {fileURLToPath}=await import('node:url');
 const {spawnSync}=await import('node:child_process');
 const {tmpdir}=await import('node:os');
 assert.ok(['build','after','before','motion','passenger'].includes(mode));
 assert.ok(['wide','small','portrait'].includes(tag));
 const root=fileURLToPath(new URL('../',import.meta.url));
 const runtime=process.env.CWW_JOB_RUNTIME||tmpdir();
 const pkg=process.env.SHRJY_WEBVIEW_PACKAGE||join(runtime,'host','microsoft.web.webview2.1.0.2903.40.nupkg');
 assert.ok(existsSync(pkg),'Provide Microsoft.Web.WebView2 1.0.2903.40 at '+pkg);
 const base=join(runtime,'avenue','wheel-'+mode);
 mkdirSync(base,{recursive:true});
 const host=mkdtempSync(join(base,'host-'));
 const build=join(host,'build-host.ps1');
 copyFileSync(join(root,'tools/film/build-host.ps1'),build);
 let src=readFileSync(join(root,'tools/film/previewHost.cs'),'utf8');
 function insert(where,what){
   assert.equal(src.split(where).length,2,'Unexpected preview host at '+where);
   src=src.replace(where,()=>what)
 }
 insert('if((!test&&!site)||','if(!test||');
 insert('cc.Bounds=ClientRectangle;cc.IsVisible=true;',
   'cc.ShouldDetectMonitorScaleChanges=false;cc.RasterizationScale=3;cc.Bounds=new Rectangle(0,0,int.Parse(args[2]),int.Parse(args[3]));cc.IsVisible=true;');
 insert('if(check.ElapsedMilliseconds>18000)','if(check.ElapsedMilliseconds>60000)');
 insert('static void Log(string v)',
   'static async Task Quick(CoreWebView2 e,string path){using(var s=File.Create(path))await e.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Jpeg,s);} static void Log(string v)');
 insert('var verify=await e.ExecuteScriptAsync','await Task.WhenAll(captures);var verify=await e.ExecuteScriptAsync');
 insert('foreach(var raw in steps){',
   'var lastPt=new System.Collections.Generic.Dictionary<uint,string>();var captures=new System.Collections.Generic.List<Task>();uint frameId=0;foreach(var raw in steps){');
 insert('if(s.StartsWith(":movie ")){',String.raw`
     if(s.StartsWith(":quick ")){captures.Add(Quick(e,s.Substring(7)));await Task.Delay(80);continue;}
     if(s.StartsWith(":touch ")){
       string action=a[1];uint id=uint.Parse(a[2]);
       var coords=(action=="up" && lastPt.ContainsKey(id))?lastPt[id]:await e.ExecuteScriptAsync("(()=>{const q=document.querySelector('"+a[3]+"');if(!q)return false;const b=q.getBoundingClientRect(),x=b.left+b.width*("+a[4]+"),y=b.top+b.height*("+a[5]+");return [Math.round(x*devicePixelRatio),Math.round(y*devicePixelRatio)]})()");
       if(coords=="false")throw new Exception("Touch target missing "+a[3]);
       lastPt[id]=coords;int[] xy=coords.Trim('[',']').Split(',').Select(q=>int.Parse(q)).ToArray();
       var pt=new Point(xy[0],xy[1]);
       bool down=action=="down",up=action=="up"||action=="cancel";
       var p=env.CreateCoreWebView2PointerInfo();p.PointerId=id;p.PointerKind=2;p.FrameId=++frameId;
       p.PointerFlags=(uint)((down?0x10007:up?0x40000:0x20006)|(id==1?0x2000:0)|0x4000|(up?0:0x10)|(action=="cancel"?0x8000:0));
       p.PointerDeviceRect=p.DisplayRect=cc.Bounds;
       p.PixelLocation=p.PixelLocationRaw=pt;
       p.TouchContact=p.TouchContactRaw=new Rectangle(pt.X-2,pt.Y-2,5,5);
       p.TouchMask=7;p.TouchPressure=up?0u:400u;p.TouchOrientation=90;p.HistoryCount=1;
       p.ButtonChangeKind=down?1:up?2:0;
       cc.SendPointerInput(down?CoreWebView2PointerEventKind.Down:up?CoreWebView2PointerEventKind.Up:CoreWebView2PointerEventKind.Update,p);
       await Task.Delay(28);continue;
     }
     if(s.StartsWith(":movie ")){`);
 writeFileSync(join(host,'previewHost.cs'),src);
 const result=spawnSync('powershell.exe',['-NoProfile','-File',build,'-WebViewPackage',pkg],
   {cwd:root,windowsHide:true,stdio:'inherit',timeout:90000});
 if(result.error)throw result.error;
 assert.equal(result.status,0,'Native preview host build failed');
 console.log('Host',host);
 if(mode==='build')return;
 const env={...process.env,CWW_JOB_RUNTIME:base,SHRJY_FIXTURE:'tests/motor-wheel.mjs',
   SHRJY_QA_HOST:join(host,'qaHost.exe'),SHRJY_WHEEL_NATIVE:'1',SHRJY_REAL_WAIT:'1'};
 const log=join(host,tag+'.log'),out=openSync(log,'w');
 let test;
 try{
   test=spawnSync(process.execPath,['tests/online-game.mjs','custom',mode,tag],
     {cwd:root,windowsHide:true,env,stdio:['ignore',out,out]})
 }finally{closeSync(out)}
 if(test.error)throw test.error;
 const text=readFileSync(log,'utf8').split(/\r?\n/);
 for(const line of text.filter(s=>/^START |^PASS |^AssertionError/.test(s)))console.log(line);
 assert.equal(test.status,0,'Touch test failed. See '+log)
}
if(import.meta.main){
 assert.equal(process.argv[2],'native','Use node tests/motor-wheel.mjs native [after|before|passenger] [wide|small|portrait]');
 await nativeRun(...process.argv.slice(3))
}
