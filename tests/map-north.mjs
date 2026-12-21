// node tests/map-north.mjs <previewHost.exe>. Real local WebView2; injected
// heading and touch mode exercise the normal map and atlas handlers.
import {build,pack,unpack} from '../build.mjs';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

function exercise(){
 capturing=true;soundOn=false;
 const safe=fn=>(...args)=>{try{return fn(...args)}catch(e){return {error:e.message,where:e.stack?.slice(0,230)}}};
 const quick=$('atlasQuick'),dial=quick.querySelector('.mapRing'),letter=quick.querySelector('#mapNorth b'),link=quick.querySelector('.mapLink');
 const rect=el=>el.getBoundingClientRect();
 const num=x=>Math.round(x*1000)/1000;
 const center=b=>[b.left+b.width/2,b.top+b.height/2];
 const brief=b=>[b.x,b.y,b.width,b.height].map(num);
 window.northStart=safe(()=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);setHour(12,true);
   BasinRain.choose(1);mutedUI=false;guard.phase='ready';
   return {started:true}
 });
 window.northLayout=safe((touch,driving)=>{
   if(gate){closeCityView();closeSheet(false);leaveLook(false)}
   touchPinned=touchUI=touch;mouseMode=false;
   if(driving&&!vehicle){
     const c=cars.find(v=>!v.dead&&!v.rig&&v.def&&v.style<14);
     if(!c)throw Error('missing test vehicle');
     enterRoadVehicle(c,false,true,false)
   }
   adjustBudget(touch?2:3,'north UI test',true);
   syncUI();for(let i=0;i<5;i++)display(.017);
   return {touch:touchUI,gate,mode:$('hud').className,deck:$('battle').className,size:[innerWidth,innerHeight]}
 });
 window.northShot=safe(deg=>{
   player.a=deg*PI/180;
   if(vehicle){vehicle.a=driveCam=player.a;lookFree=2}
   display(.174);
   const c=vehicle||player;mapHUD(c.x,c.z,player.a);
   return {deg,n:brief(rect(letter)),link:brief(rect(link))}
 });
 window.northSweep=safe(name=>{
   const r=rect(dial),[cx,cy]=center(r),radius=(r.width-parseFloat(getComputedStyle(dial).borderTopWidth))/2;
   const button=rect(link),[bx,by]=center(button),pick=document.elementFromPoint(bx,by);
   let drift=0,tilt=0,edge=1e5,gap=1e5,block=0;
   for(let j=0;j<72;j++){
     const a=(j-36)*PI/36;
     const c=vehicle||player;mapHUD(c.x,c.z,a);
     const n=rect(letter),[x,y]=center(n);
     drift=max(drift,hypot(x-cx+radius*sin(a),y-cy+radius*cos(a)));
     const m=new DOMMatrix(getComputedStyle(letter.parentNode).transform).multiply(new DOMMatrix(getComputedStyle(letter).transform));
     tilt=max(tilt,abs(m.a-1),abs(m.b),abs(m.c),abs(m.d-1));
     edge=min(edge,n.left,n.top,innerWidth-n.right,innerHeight-n.bottom);
     gap=min(gap,button.top-n.bottom);
     if(!quick.contains(document.elementFromPoint(x,y))&&x>r.left&&x<r.right&&y>r.top&&y<r.bottom)block++
   }
   const boxes=['stick','wearOpen','streetTask','frameHP','pilot','onMobile','waveBadge'];
   const overlap=boxes.filter(id=>{
     const b=rect($(id)),p=rect(quick);
     return b.width>0&&b.height>0&&p.left<b.right&&p.right>b.left&&p.top<b.bottom&&p.bottom>b.top
   });
   return {name,overlap,driving:!!vehicle,steps:72,touch:touchUI,width:innerWidth,height:innerHeight,drift:num(drift),tilt:num(tilt),edge:num(edge),gap:num(gap),
     block,enabled:quick.contains(pick),over:pick?.id||pick?.className,ring:brief(r),button:brief(button),
     char:letter.textContent,ink:getComputedStyle(letter).fontSize,visible:getComputedStyle(letter).visibility}
 });
 window.northOpen=safe(()=>{
   const [x,y]=center(rect(link));
   document.elementFromPoint(x,y)?.click();
   const open=gate==='map'&&!!$('atlasCanvas')&&!!atlasView;
   if(open){closeCityView();closeSheet(false);leaveLook(false);syncUI()}
   return {open}
 });
}
const root=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'map-north-'));
const page=join(root,'game.html'),script=join(root,'calls.txt');
const html=unpack(build()).replace('\n})();</script>',()=> '\n('+exercise.toString()+')();\n})();</script>');
writeFileSync(page,pack(html));console.log(root);
const commands=['northStart()'];
for(const v of [false,true])for(const [label,w,h,t] of [['desktop',1632,928,false],['tablet',915,610,false],['midwidth',855,581,false],['compact',816,490,false],['smallpc',580,325,false],['minpc',560,315,false],['touch',844,390,true],['narrow',568,320,true],['minimum',560,315,true]]){
 const name=(v?'drive-':'')+label;
 commands.push(':viewport '+w+' '+h,':wait 200','northLayout('+t+','+v+')',':wait 240','northSweep("'+name+'")');
 for(const d of v?[0,180,326]:[0,90,180,270,326])commands.push('northShot('+d+')',':wait 70',':grab '+join(root,name+'-'+d+'.png'));
 commands.push('northShot(180)','northOpen()',':wait 170')
}
commands.push(':viewport 390 844',':wait 280','({portraitBlocked:window.parkViewport.blocked})',':grab '+join(root,'portrait.png'));
writeFileSync(script,commands.join('\n')+'\n');
const p=spawnSync(process.argv[2],[page,script,'1632','928',join(root,'profile')],{encoding:'utf8',windowsHide:true,timeout:145000});
if(p.error)throw p.error;
writeFileSync(join(root,'report.txt'),p.stdout+'\n'+p.stderr);
const lines=p.stdout.trim().split(/\r?\n/),rows=lines.filter(s=>s.startsWith('{')).map(s=>JSON.parse(s));
for(const q of rows)if(q.steps||q.error||q.open!==undefined||q.portraitBlocked)console.log(JSON.stringify(q));
assert.equal(p.status,0,p.stderr.slice(-300));assert.equal(lines.at(-1),'Check [[],0]');
assert.ok(rows.every(q=>!q.error));
assert.equal(rows.filter(q=>q.steps).length,18);
for(const q of rows.filter(q=>q.steps)){
 assert.ok(q.char==='N'&&q.visible==='visible'&&q.ring[2]>60);
 assert.equal(q.driving,q.name.startsWith('drive-'));
 assert.deepEqual(q.overlap,[],q.name);
 assert.ok(q.drift<.15&&q.tilt<.001&&q.edge>=0&&q.gap>=1&&q.enabled&&!q.block,q.name);
}
assert.equal(rows.filter(q=>q.open).length,18);
assert.ok(rows.some(q=>q.portraitBlocked));
