// Full local build with a test-only observation API. This does not ship.
import {build,pack,unpack} from '../build.mjs';
import {createHash} from 'node:crypto';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
function folkLab(){
 const check=(v,m)=>{if(!v)throw Error(m)};
 function init(){
   capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);
   Object.assign(guard,{touring:true,nextIn:null,hp:80,teaChips:165,learn:false});
   BasinRain.choose(1);setHour(13,true);clearButtons();modeCam=0;
   return {step:'init',size:[W,H]}
 }
 function jump(x,z,a=0,p=-.125){
   Object.assign(player,{x,y:floorAt(x,.39,z,.23),z,a,p,swim:false,fly:false,vx:0,vy:0,vz:0,speed:0,ground:true});
   clearButtons();viewCamera(.016);display(.016);
   for(let i=0;i<4;i++)stepGame(.22,true)
 }
 function survey(){
   const result=[];
   const round1=v=>round(v*10)/10;
   function scan(name,X,Z,heading){
     jump(X,Z,heading);
     const choices=[];
     for(let d=0;d<=23;d+=.85){
       const count=max(1,round(TAU*d*.61));
       for(let j=0;j<count;j++){
         const x=round1(X+cos(TAU*j/count)*d),z=round1(Z+sin(TAU*j/count)*d);
         if(choices.some(v=>hypot(x-v[0],z-v[1])<6.2))continue;
         const y=CityLife._base(x,z,3.07,true);
         if(y==null)continue;
         const sx=x-4.7*sin(heading),sz=z+4.7*cos(heading);
         if(abs(floorAt(sx,.36,sz,.26)-y)>.2||obAt(sx,y+.02,sz,.66,2.2,.09))continue;
         choices.push([x,z,round1(heading)]);
         if(choices.length===3)break
       }
       if(choices.length===3)break
     }
     result.push({name,X:round1(X),Z:round1(Z),label:expoRealName({x:X,z:Z}),choices})
   }
   scan('atlas',90,-1765,1.57);scan('swan',148,-1812,2.98);scan('metro',-675,-1649,-1.57);
   scan('convention',-146,-2080,-1.5);
   for(let i=0;i<9;i++){
     const a=-.0255+PI/9*(i+.5),r=180*(1+.025*sin(a)**2);
     scan('hall'+(i+1),...gp(42,1720+sin(a)*r,611-cos(a)*r),a)
   }
   return {step:'survey',result,gl:renderer.getContext().getError()}
 }
 const groups=()=>CityLife.inspect().groups;
 const expoTeam=()=>groups().find(g=>g.site===0&&g.kind==='cosplay'&&!g.gone);
 const snap=(step,info='',more={})=>{
   const g=CityLife.inspect();
   return {step,info,voice:g.voice?.text||'',verb:$('streetVerb').innerText,groups:g.groups.length,people:g.groups.reduce((s,o)=>s+o.people.length,0),
     rigs:People.count(),gl:renderer.getContext().getError(),tier:budget.tier,...more}
 };
 function expo(){
   setHour(13,true);BasinRain.choose(1);
   jump(90,-1765,HPI,-.098);
   const o=expoTeam();
   check(o&&o.people.length===4,'four original costumes missing '+groups().map(g=>[g.kind,g.site]));
   check(o.people.every(n=>!obAt(n.x,n.y+.02,n.z,.33,1.94,.08)&&abs(floorAt(n.x,.25,n.z,.26)-n.y)<.1),'cast inside a wall');
   return snap('expo',o.people.map(n=>n.streetLook).join(','),{x:o.x,z:o.z,labels:o.people.map(n=>NeighTalk.role(n))})
 }
 function pose(){
   const o=expoTeam();
   jump(o.x-3.73,o.z,HPI,-.17);
   const p=CityLife.near();
   check(p===o.stop&&!$('streetAction').hidden,'missing pose action '+[p?.title,$('streetVerb').innerText]);
   $('streetAction').click();stepGame(.28,true);
   check(o.poseUntil>sim,'no pose '+[$('streetVerb').innerText,gate,paused,CityLife.inspect().voice?.text]);
   check(CityLife.inspect().voice?.n.gathering===o,'wrong speaker');
   return snap('pose',CityLife.inspect().voice.text)
 }
 function group(){
   const o=expoTeam();
   jump(o.x-5.1,o.z,HPI,-.127);
   return snap('group',o.poseUntil>sim?'posing':'standing')
 }
 function close(i){
   const n=expoTeam().people[i];
   jump(n.x-2.48,n.z+.14,HPI+.044,-.141);
   return snap('look'+i,n.streetLook)
 }
 function checkPlaza(){
   const points=[[-671.1,-1643.4,6],[-139.2,-2080,5],[8.6,-1883.4,1],[15,-1632.5,2],[83.1,-1810,3],[85.8,-1709.3,4]];
   const found=[];
   for(const [x,z,site] of points){
     jump(x-6.8,z,HPI,-.13);
     const o=groups().find(g=>g.site===site&&!g.gone);
     if(o)found.push([site,...o.people.map(n=>n.streetLook)])
   }
   check(found.length>=4,'too few side venues '+JSON.stringify(found));
   return snap('venues',JSON.stringify(found))
 }
 function visitors(kind){
   const times={fitness:7.2,outing:14,grocery:8.5,teaCup:14};
   setHour(times[kind],true);BasinRain.choose(1);
   const places=[[-737,-13164],[-1352,-11703],[-1400,-9500],[-1766,-2791],[-900,-13011],[-173,-181],[-165,191],[-971,-990],[-2103,-14002],[-531,-2589],[489,-1611],[-3780,-1352],[393,-12558],[192,-2808],[-550,-12954]];
   for(const [x,z] of places){
     jump(x,z);
     for(const o of groups()){
       if(o.gone||!(kind==='teaCup'?o.people.some(n=>n.streetLook==='teaCup'):o.kind===kind))continue;
       const u=o.x+o.s*3.77,v=o.z+o.c*3.77;
       if(obAt(u,.045,v,.37,1.88)||overWater(u,v))continue;
       jump(u,v,-o.a,-.177);stepGame(.47,true);
       if(o.gone||!groups().includes(o))continue;
       if(o.streetCast&&CityLife.near()===o.stop&&!$('streetAction').hidden){$('streetAction').click();stepGame(.2,true)}
       return snap(kind,o.people.map(n=>n.streetLook).join(','),{x:o.x,z:o.z})
     }
   }
   throw Error('no natural group '+kind)
 }
 function night(){
   setHour(22,true);jump(90,-1765,HPI,-.1);
   for(let i=0;i<9;i++)stepGame(.63,true);
   check(!groups().some(g=>g.kind==='cosplay'),'cast stayed after closing');
   return snap('closed','no cosplay after 21:00')
 }
 function park(){
   setHour(13,true);BasinRain.choose(1);
   jump(-1623,-12789,-.71,-.061);
   for(let i=0;i<6;i++)stepGame(.23,true);
   const all=groups().filter(o=>o.parkTea&&!o.gone);
   check(all.length===3,'Heming tables '+JSON.stringify(all.map(o=>[o.x,o.z,o.people.length])));
   for(const o of all){
     check(o.impactSet&&o.stop.kind==='bench'&&o.people[0].streetLook==='teaCup','invalid tea court');
     check(CityLife.occupiedAt(o.x,o.y,o.z,.24),'boat landing on tea table')
   }
   return snap('park',all.map(o=>o.x).join(','),{peopleAtTea:all.reduce((q,o)=>q+o.people.length,0)})
 }
 function sit(){
   const o=groups().find(o=>o.x===-1624&&o.parkTea&&!o.gone);
   jump(o.x,o.z+2.37,0,-.17);
   const p=CityLife.near();
   check(p===o.stop&&!$('streetAction').hidden,'Heming seat '+[p?.title,$('streetVerb').innerText,nearestStop()?.title]);
   $('streetAction').click();stepGame(.45,true);
   check(player.stool?.p===o.stop,'Heming seat not usable '+nearestStop()?.title);
   return snap('sit',p.title)
 }
 function morning(){
   if(player.stool)standUp();
   setHour(7.5,true);BasinRain.choose(1);
   jump(-1702.01,-12882.8,-.52,-.087);
   const o=groups().find(o=>o.parkShow&&!o.gone);
   check(o&&o.kind==='fitness','missing morning group at square');
   jump(o.x+o.s*3.42,o.z+o.c*3.42,-o.a,-.141);
   check(CityLife.near()===o.stop&&!$('streetAction').hidden,'missing exercise action');
   $('streetAction').click();stepGame(.18,true);
   check(o.poseUntil>sim,'exercise click ignored');
   return snap('morning',o.people.map(n=>n.streetLook).join(','))
 }
 function contact(){
   expo();
   const o=expoTeam(),who=o.people[2];
   const car=addCar(who.x-6.7,who.z,HPI,0x2086b4,6,false,false);
   car.y=contactY(car.x,car.z,.2);board(car);check(vehicle===car,'driver not seated');
   car.door=0;car.sp=17.5;Tyres.reset(car);
   pressed.add('KeyW');
   for(let i=0;i<36&&!who.streetDown;i++)simulate(1/60);
   pressed.delete('KeyW');
   check(who.streetDown,'cast contact failed '+[car.x,car.z,car.sp,who.x,who.z]);
   for(let i=0;i<14;i++)simulate(1/60);
   const rise=who.streetDown.y-o.y;
   check(rise>.3,'no visible flight '+rise);
   modeCam=0;driveCam=car.a;player.a=car.a;player.p=-.24;
   populateView(.016);
   camera.position.set(who.x-1.68,o.y+3.53,who.z+8.4);
   camera.lookAt(who.x,o.y+1.31,who.z);camera.updateMatrixWorld(true);
   render();drawInterface();
   return snap('contact',who.streetLook,{rise})
 }
 function captions(){
   // Stage a legacy courier line and a real actionable pose button at
   // nearly the same projected world point. Neither may cover the other.
   expo();
   const o=expoTeam(),n=o.people[1];
   jump(o.x-3.41,o.z,HPI,-.111);
   say(n,'莫落到保温箱上，我这单加不起菜。',4);
   display(.02);
   const el=$('speech'),ref=$('streetVoice'),other=$('streetAction');
   check(!el.hidden&&!other.hidden,'missing speech or button '+[el.hidden,other.hidden]);
   const a=el.getBoundingClientRect(),b=other.getBoundingClientRect();
   const same=['fontSize','fontWeight','borderRadius','padding','boxShadow','lineHeight','maxWidth'];
   const mismatches=same.filter(k=>getComputedStyle(el)[k]!==getComputedStyle(ref)[k]);
   check(!mismatches.length,'legacy CSS '+mismatches);
   const marker=getComputedStyle(el,'::before'),normal=getComputedStyle(ref.querySelector('span'),'::before');
   check(marker.backgroundColor===normal.backgroundColor&&marker.content===normal.content,'missing accent');
   check(a.left>=0&&a.top>=0&&a.right<=W&&a.bottom<=H,'cropped bubble');
   check(a.right<=b.left||a.left>=b.right||a.top>=b.bottom||a.bottom<=b.top,'collision '+JSON.stringify([a,b]));
   return snap('captions',getComputedStyle(el).fontSize,{a:a.toJSON(),b:b.toJSON(),text:el.innerText,marker:marker.backgroundColor})
 }
 const data={samples:[],frames:[],ticks:[],group:[]};
 function perf(){
   touchPinned=touchUI=true;mouseMode=false;syncUI();budget.tier=1;expo();
   const original=CityLife.draw;
   CityLife.draw=function(){
     const t=performance.now();original();
     data.group.push(performance.now()-t)
   };
   let prior;
   const record=t=>{
     if(prior)data.frames.push(t-prior);
     prior=t;const beg=performance.now();
     simulate(1/60);data.ticks.push(performance.now()-beg);
     display(1/60);data.samples.push(performance.now()-beg);
     if(data.samples.length<66)requestAnimationFrame(record);else CityLife.draw=original
   };
   requestAnimationFrame(record);return snap('start-perf','touch on, forced tier 1')
 }
 function timing(){
   const stats={};
   for(const [key,v] of Object.entries(data)){
     const a=v.slice(5).sort((x,y)=>x-y);
     stats[key]=[a[floor(a.length*.5)],a[floor(a.length*.95)],a.at(-1)].map(t=>round(t*100)/100)
   }
   check(data.samples.length===66,'frames '+data.samples.length);
   return snap('timing',JSON.stringify(stats),{stats,n:data.samples.length,screen:[W,H],touchUI})
 }
 function done(){return {step:'end',ok:true,gl:renderer.getContext().getError()}}
 return {init,survey,expo,pose,group,close,checkPlaza,visitors,night,park,sit,morning,contact,captions,perf,timing,done}
}
const [host='tools/film/previewHost.exe',selection='survey',w='1280',h='720']=process.argv.slice(2);
const root=process.env.CWW_JOB_RUNTIME||tmpdir();mkdirSync(root,{recursive:true});
const dir=mkdtempSync(join(root,'folk-')),end='\n})();</script>',source=unpack(build());
const page=source
 .replace('anglers:RiverUncle,stoneFans:StoneWatch,','_base:baseAt,anglers:RiverUncle,stoneFans:StoneWatch,')
 .replace(end,()=>';window.folkLab=('+folkLab.toString()+')();'+end)
 .replace('<head>',()=>'<head><script>window.addEventListener("unhandledrejection",e=>window.bootFault=e.reason?.stack)</script>');
assert.notEqual(source,page);assert(page.includes('_base:baseAt,'));
const hash=createHash('sha256').update(source).digest('hex'),steps=['window.bootFault||folkLab.init()'];
const run=(expr,name)=>{steps.push('folkLab.'+expr);if(name)steps.push(':wait 85',':grab '+name+'.png')};
for(const k of selection.split(',')){
 if(k==='expo'){
   for(const e of ['expo','pose','group'])run(e+'()',e);
   for(let i=0;i<4;i++)run('close('+i+')','look'+i)
 }else if(k==='perf'){run('perf()');steps.push(':wait 5600');run('timing()','timing')}
 else if(k==='venues')run('checkPlaza()','venues');
 else if(k==='street')for(const s of ['fitness','grocery','outing','teaCup'])run('visitors("'+s+'")',s);
 else run(k+'()',k==='survey'?null:k)
}
run('done()');
writeFileSync(join(dir,'game.html'),pack(page));writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
console.log(dir,hash);
const p=spawnSync(resolve(host),['game.html','steps.txt',w,h,'profile'],{cwd:dir,windowsHide:true,timeout:210000,maxBuffer:8e6,encoding:'utf8'});
const text=(p.stdout||'')+'\n'+(p.stderr||'');writeFileSync(join(dir,'host.log'),text);assert.ifError(p.error);
const rows=text.split(/\r?\n/).filter(v=>v.startsWith('{')&&v.includes('"step":')).map(v=>JSON.parse(v));
writeFileSync(join(dir,'report.json'),JSON.stringify({hash,rows},null,2));
for(const r of rows)console.log(r.step,r.info||'',r.gl??'');
for(const e of text.split(/\r?\n/).filter(v=>v.includes('ERROR')).slice(0,5))console.log(e.slice(0,240));
assert.equal(p.status,0,text.slice(-340));assert(text.includes('Check [[],0]'));
assert.equal(rows.length,steps.filter(s=>!s.startsWith(':')).length);
assert(rows.at(-1).ok&&rows.every(q=>!q.gl));console.log('PASS',rows.length)
