// node tests/resident-scenes.mjs <previewHost.exe> [night|rain|shot|near|deliver] [width] [height] [en]
// Test-only build, no network or writes to the hosted game. Position the
// observer beside a live member of this build's pedestrian pool. Supply
// the clock, order stage and name only for the instant of greeting.
import {build,unpack,pack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
const [host='tools/film/previewHost.exe',act='night',w='844',h='390',language]=process.argv.slice(2);
assert.ok(['night','rain','shot','near','deliver'].includes(act));
const root=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'resident-scenes');
mkdirSync(root,{recursive:true});
const dir=mkdtempSync(join(root,act+'-')),file=join(dir,'game.html'),plan=join(dir,'plan.txt');
const end='\n})();</script>',en=language==='en';
const fixture=`
speakCheck(){
 const box=b=>{let r=b?.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(num)};
 const old=$('speech'),main=$('streetVoice'),el=!old.hidden?old:main;
 const live=[old,main].filter(n=>!n.hidden).length;
 const a=box(el),labels=['onToasts','satHud','streetAction','heroTray','armory','cross','aimTouch','mobTalk','onWalletHud','fireTouch','leap','streetTask','waveBadge'];
 const overlap=labels.filter(id=>{let w=$(id);if(w&&!w.hidden){let b=box(w);return b[0]<a[2]&&b[2]>a[0]&&b[1]<a[3]&&b[3]>a[1]&&b[3]>b[1]+2&&b[2]>b[0]+2}return false});
 const v=read().voice;
 return {q:read().residents,now:num(now),sim:num(sim),n:neighbor&&[neighbor.name,neighbor.role,neighbor.work,neighbor.courier],used:el.id,
 line:el.textContent,live,a,extra:[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight],overlap,guard:[guard.hp,guard.free,gate,paused],
 v:v&&[v.k,v.n.name,v.n.role,v.priority],events:read().events,gl:renderer.getContext().getError()}
},
approach(role=6,name='小叶',h=23,rain=1){
 const n=crowd.find(n=>n.role===role&&(role>5||n.work)&&!n.seated&&!n.pooled&&!n.vendor&&!n.partner&&!n.guest&&!n.streetTask&&!n.down&&!n.rescuedDown);
 ok(n,'missing actor '+role);
 if(name)n.name=name;
 const x=n.x,z=n.z;
 weather(rain,h);
 for(let i=0;i<12;i++){
   const a=TAU*(i/12);
   const X=x-sin(a)*3.57,Z=z+cos(a)*3.57;
   if(obAt(X,0,Z,.3,1.72)||abs(floorAt(X,.41,Z,.23))>.42)continue;
   jump(X,Z,a,h,-.1);closestActors();
   if(!nearestStop()&&neighbor===n)break
 }
 return {...this.speakCheck(),who:[n.name,n.role,n.work,n.courier,n.panic,xyz(n)],pos:xyz(player),yaw:player.a,nearStop:nearestStop()?.title}
},
answer(which='pickup',via='key'){
 const active=Object.getOwnPropertyDescriptor(Online,'active'),me=Object.getOwnPropertyDescriptor(Online,'me');
 const job=FieldNet.labOrder(which),h=inGameTime(),hour=Object.getOwnPropertyDescriptor(Online,'hour');
 try{
   Object.defineProperty(Online,'hour',{configurable:true,value:h});Object.defineProperty(Online,'active',{configurable:true,value:true});Object.defineProperty(Online,'me',{configurable:true,value:{id:'offline-fixture',hp:100}});
   if(via==='key')tap('KeyE');else if(via==='mobile')streetKey(true);else greet()
 }finally{Object.defineProperty(Online,'active',active);Object.defineProperty(Online,'me',me);Object.defineProperty(Online,'hour',hour);job()}
 run(.22);return this.speakCheck()
},
waitVoice(t){run(t);return this.speakCheck()},
oneGun(t=.19){
 const first=guard.shots;fireGuard(W*.16,H*.12);run(t);return {...this.speakCheck(),fired:guard.shots-first}
},
nearRain(){weather(2,16);run(.4);return this.speakCheck()},
toastNow(){Online.notice('精灵球 +10　·　瞄准路人投出精灵球，就能尝试收服');run(.12);return this.speakCheck()},

own(key='KeyE'){tap(key);run(.29);return this.speakCheck()},
look(mode){modeCam=mode;run(.21);return this.speakCheck()},

`;
const base=readFileSync(new URL('./city-life-stage.js',import.meta.url),'utf8');
const anchor=/return \{(?=packUp,read,groups,)/g;
assert.equal([...base.matchAll(anchor)].length,1,'expected exactly one streetLab export');
const stage=base.replace(anchor,start=>start+fixture);
const game=unpack(build());
assert.ok(game.includes(end)&&game.includes('get streetOrder(){')&&stage.includes(fixture));
const page=game.replace('get streetOrder(){',()=>`labOrder(kind){
 const old=bag,oldroutes=routes;bag={job:kind?{id:0,started:kind==='deliver'||kind==='drop'}:null};
 routes=[[0,0,0,0,0,0,0,0,0,kind==='pickup'||kind==='deliver'?'面摊':'']];
 return ()=>{bag=old;routes=oldroutes}
},get streetOrder(){`).replace(end,()=>stage+end);
writeFileSync(file,pack(page));
const commands=['start('+en+')'];
if(act==='shot')commands.push("approach(6,'',12)","oneGun()","waitVoice(.63)","waitVoice(.55)",":grab gun.png","waitVoice(.87)");
else if(act==='near')commands.push("approach(0,'',13)","waitVoice(.79)","waitVoice(.58)",":grab developer.png","waitVoice(6.34)","nearRain()",":grab after-rain.png");
else commands.push("approach(6,'小叶',23,"+(act==='rain'?2:1)+")",
    act==='rain'?"answer('pickup','mobile')":act==='deliver'?"answer('deliver')":"answer()",
    ":grab hello.png","toastNow()",":grab notice.png","answer()");
writeFileSync(plan,commands.map(c=>c[0]===':'?c:'streetLab.'+c).join('\n'));
console.log(dir);
const run=spawnSync(resolve(host),[file,plan,w,h,join(dir,'profile')],{cwd:dir,windowsHide:true,encoding:'utf8',maxBuffer:8e6,timeout:240000});
writeFileSync(join(dir,'host.log'),(run.stdout||'')+(run.stderr||''));
if(run.error)throw run.error;
assert.equal(run.status,0,run.stderr);
const lines=run.stdout.trim().split(/\r?\n/);
assert.equal(lines.pop(),'Check [[],0]');
const title=JSON.parse(lines.shift());
assert.ok(title[1]&&title[2]===+w&&title[3]===+h&&!title[4].length);
const out=lines.map(s=>JSON.parse(s));
writeFileSync(join(dir,'report.json'),JSON.stringify(out,null,2));
for(const item of out){
 assert.notEqual(typeof item,'string',item);
 if(item.ready)continue;
 assert.ok(!item.gl&&item.live<=1,'Unexpected render or duplicate speech');
 if(item.live){
   const [l,t,r,b]=item.a;
   assert.ok(l>=-.5&&t>=-.5&&r<=+w+.5&&b<=+h+.5&&!item.extra[0],'Off-screen or clipped bubble');
   assert.ok(!item.overlap.includes('onToasts')&&!item.overlap.includes('streetAction'),'Blocked the player prompt');
   if(en)assert.doesNotMatch(item.line,/[\p{Script=Han}]/u)
 }
}
const spoken=out.filter(item=>item.live&&item.q?.text===item.line);
if(act==='shot'){
 assert.equal(out[2].fired,1);
 assert.ok(out[2].events.witnesses>0&&spoken.some(item=>item.q.tags.incident==='gun'&&item.v[0]==='bang'))
}else if(act==='near'){
 assert.ok(spoken.some(item=>item.q.tags.mode==='near'&&item.q.job==='dev'));
 assert.ok(spoken.some(item=>item.q.tags.sky==='rain'))
}else{
 const greeting=out[2];assert.equal(greeting.live,1);
 assert.equal(greeting.q.tags.name,'小叶');assert.equal(greeting.q.job,'rider');
 assert.equal(greeting.q.tags.when,'night');assert.equal(greeting.q.tags.mode,'hello');
 assert.equal(greeting.q.tags.task,act==='deliver'?'deliver':'pickup');
 if(act==='rain')assert.equal(greeting.q.tags.sky,'rain');
 assert.equal(out.at(-1).q.count,greeting.q.count,'Immediate repeat should not pick another line')
}
console.log('PASS',act,w,h,en?'en':'zh',Array.from(new Set(spoken.map(item=>item.line))).join(' / '));
