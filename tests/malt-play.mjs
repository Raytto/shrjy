// node tests/malt-play.mjs <previewHost.exe> [width height desktop|touch-en]
// Drive the full packed city in an isolated WebView2. The test API is only
// inserted in this copy. No public account, runtime flags or save are used.
import assert from 'node:assert/strict';
import {build,pack,unpack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';

function exercise(){
 let touch=false,en=false,checks=0,from,prior,base,failures=[];
 const ok=(value,why)=>{if(!value)throw Error(why);checks++};
 const k=(code,op='down')=>document.body.dispatchEvent(new KeyboardEvent('key'+op,{code,bubbles:true,cancelable:true}));
 const tap=code=>{k(code);k(code,'up')};
 const phase=()=>$('maltPlay')?.dataset.phase;
 const purse=()=>Mahjong.money(guard);
 const memory=()=>[renderer.info.memory.geometries,renderer.info.memory.textures];
 const pose=()=>[player.x,player.y,player.z,player.a,player.p];
 const save=()=>JSON.stringify([guard.hp,guard.ward,guard.xp,guard.stock,guard.shots,guard.slot,guard.emptyBottles]);
 const paint=()=>{display(.017);ok(!renderer.getContext().getError(),'street GL error')};
 function boot(small,english){
   capturing=true;soundOn=false;touch=small;en=english;
   window.parkLanguage.set(en);beginGame(false,0,true);closeSheet(false);leaveLook(false);
   Object.assign(guard,{touring:true,nextIn:null,teaChips:75,trial:19});
   setHour(13,true);BasinRain.choose(1);
   touchPinned=touchUI=touch;mouseMode=!touch;syncUI();AtlasPlaces.sync();
   ok(!stat.loss,'street object budget exhausted');
   const gl=renderer.getContext(),device=gl.getExtension('WEBGL_debug_renderer_info');
   return ['start',W,H,purse(),MaltCandy.sites().map(v=>v.id),stat.loss,device?gl.getParameter(device.UNMASKED_RENDERER_WEBGL):'WebGL']
 }
 function arrive(id,picture=true){
   if(gate==='malt')tap('Escape');
   if(gate==='map')closeSheet();
   const item=AtlasPlaces.get(id),d=AtlasPlaces.site(id);
   ok(item&&item.kind==='food'&&AtlasPlaces.live(item),'missing food listing '+id);
   ok(d.name.includes(en?'Pulled candy':'搅搅糖')&&d.hint.includes('¥5'),'wrong name or price '+id);
   warpDistrict(id);cool=0;
   ok(!gate&&!player.stool,'stale gate '+gate);
   ok(hypot(player.x-d.a,player.z-d.b)<.09,'shifted landing '+[id,player.x,player.z]);
   ok(!obAt(player.x,player.y+.02,player.z,.31),'spawn blocked '+id);
   closestActors();GameTips.reset();if(picture)paint();
   const p=nearestStop();
   ok(p?.kind==='malt'&&p.id===id,'prompt '+[id,p?.kind,player.a,player.ground,MaltCandy.near()?.id]);
   ok(p.o.draw.length&&!CDRoads.onRoad(p.x,p.z)&&!overWater(p.x,p.z),'not dry '+id);
   const lawn=GuixiGarden.spaceAt(p.x,p.z,2.8)||CDPlaces.parkLawn(p.x,p.z,2.8)||CDRoads.gardenAt(p.x,p.z);
   ok(lawn,'outside lawn '+id);
   const ix=floor(p.x/12),iz=floor(p.z/12),pieces=new Set();
   for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(const o of grid.get(cellID(ix*3+i,iz*3+j))||[]){
     if(!o.cityProp&&!o.b&&!o.interior&&floor(o.x/12)===ix&&floor(o.z/12)===iz)pieces.add(o)
   }
   ok(pieces.size===1&&pieces.has(p.o),'legacy damage cell '+id+' '+[...pieces].map(o=>o.type));
   for(let n=0;n<=9;n++){
     const u=1.06+n*.25,x=p.x+u*p.s,z=p.z+u*p.c;
     ok(!obAt(x,.08,z,.335,1.8,.11)&&!overWater(x,z)&&!CDRoads.onRoad(x,z),'blocked path '+[id,n,x,z])
   }
   return ['cart',p.id,p.x,p.z,p.a,player.a,player.y,player.ground]
 }
 function survey(){
   const all=MaltCandy.sites();
   ok(new Set(all.map(x=>x.id)).size===all.length&&all.length===10,'unexpected city count');
   for(const p of all){
     try{arrive(p.id,false)}catch(e){failures.push(e.message)}
   }
   return ['survey',all.length,failures]
 }
 function inspect(){
   ok(phase()&&MaltCandy.active()&&paused,'counter lost '+gate);
   ok(!fireKey&&!handFire,'attack escaped the counter');
   ok(!renderer.getContext().getError(),'close-up GL error');
   const boxes=[];
   for(const el of $('maltPlay').querySelectorAll('.maltTag,#maltTip,#maltStatus,button')){
     if(!el.offsetWidth||!el.offsetHeight)continue;
     const b=el.getBoundingClientRect(),id=el.id||el.className;
     ok(b.left>=-.5&&b.top>=-.5&&b.right<=W+.5&&b.bottom<=H+.5,'outside '+id+' '+JSON.stringify(b));
     ok(el.scrollWidth-el.clientWidth<=1,'text clipped '+id);
     if(el.tagName==='BUTTON'&&!el.disabled){
       ok(b.height>=43.9&&b.width>=43.9,'small button '+id);
       ok(el.contains(document.elementFromPoint(b.left+.5*b.width,b.top+.5*b.height)),'covered button '+id)
     }
     for(const [a,n] of boxes)ok(a.left>=b.right||a.right<=b.left||a.top>=b.bottom||a.bottom<=b.top,'overlap '+n+' '+id);
     boxes.push([b,id])
   }
   return [phase(),purse(),$('maltWallet').textContent,$('maltTip').textContent]
 }
 function enter(){
   cool=0;closestActors();from=pose();prior=purse();base=save();
   if(touch)$('mobTalk').click();else tap('KeyE');
   ok(phase()==='choose','cannot open counter '+[gate,phase()]);
   ok(purse()===prior,'billed on approach');
   return inspect()
 }
 function advance(t){
   for(let i=0;i<t&&MaltCandy.active();i+=.08)MaltCandy.step(min(.08,t-i))
 }
 function buy(green=false){
   const target=$(green?'maltGreen':'maltRed');
   target.click();target.click();advance(.18);
   ok(phase()==='mix'&&purse()===prior-5,'purchase mismatch '+[phase(),prior,purse()]);
   return inspect()
 }
 function pointer(pull,type,finger=14){
   const id=touch?(pull?'maltPull':'maltTwist'):'maltPlay',el=$(id),b=el.getBoundingClientRect();
   const x=b.left+.5*b.width,y=b.top+.5*b.height,target=document.elementFromPoint(x,y);
   ok(el.contains(target),'pointer missed '+id);
   const op=touch?0:pull?2:0;
   target.dispatchEvent(new PointerEvent('pointer'+type,{pointerId:finger,pointerType:touch?'touch':'mouse',
     isPrimary:finger===14,button:op,buttons:type==='down'?op===2?2:1:0,bubbles:true,cancelable:true,clientX:x,clientY:y}))
 }
 function hold(pull,sec){
   pointer(pull,'down');advance(sec);
   const b=$(pull?'maltPull':'maltTwist');
   ok(b.getAttribute('aria-pressed')==='true','control not held');
   pointer(pull,'up');
   const cm=parseInt($('maltWallet').textContent);
   ok(pull?cm>18:cm<8,'unexpected stretch '+cm);
   return inspect()
 }
 function sag(){
   advance(.9);
   ok($('maltPull').getAttribute('aria-pressed')==='false','stuck pointer');
   return inspect()
 }
 function keyboard(){
   if(touch){
     pointer(false,'down');pointer(true,'down',15);advance(.51);
     ok($('maltPull').getAttribute('aria-pressed')==='true','second finger ignored');
     pointer(true,'up',15);advance(.58);
     ok($('maltTwist').getAttribute('aria-pressed')==='true','first finger did not resume');
     pointer(false,'up')
   }
   k('KeyA');advance(1.65);k('KeyA','up');
   ok(parseInt($('maltWallet').textContent)<8,'keyboard fold');
   k('KeyD');advance(1.15);k('KeyD','up');
   ok(parseInt($('maltWallet').textContent)>30,'keyboard pull');
   window.parkLanguage.set(!en);advance(.16);
   ok($('maltEat').textContent.includes(en?'吃掉':'Eat'),'language swap');
   window.parkLanguage.set(en);advance(.08);
   return inspect()
 }
 function restore(cost){
   ok(!gate&&!paused&&!MaltCandy.active()&&!player.stool,'stuck at counter');
   ok(purse()===prior-cost&&save()===base,'inventory or combat state changed');
   ok(pose().every((n,i)=>abs(n-from[i])<.002),'lost camera or pose');
   ok(!obAt(player.x,player.y+.02,player.z,.32),'returned inside counter');
   paint();return ['back',purse(),nearestStop()?.title]
 }
 function bite(){
   if(touch)$('maltEat').click();else tap('KeyE');
   ok(phase()==='eat','missing eat action');advance(.32);return inspect()
 }
 function back(){advance(.62);return restore(5)}
 function pad(){
   enter();
   const press=i=>MaltCandy.pad(k=>k===i,k=>k===i);
   press(15);press(0);advance(.2);ok(phase()==='mix','gamepad buy');
   press(6);advance(.94);press(-1);advance(.03);press(7);advance(1.3);
   ok(parseInt($('maltWallet').textContent)>24,'gamepad pull');
   return inspect()
 }
 function cleanup(){
   MaltCandy.pad(()=>false,k=>k===1);restore(5);
   const before=memory();
   for(let i=0;i<4;i++){
     enter();tap('Escape');ok(purse()===prior&&!gate,'cancel');
   }
   const after=memory();
   ok(before.every((n,i)=>n===after[i]),'resource leak '+before+' -> '+after);
   guard.teaChips=3;enter();
   ok($('maltRed').disabled&&$('maltGreen').disabled,'should block insufficient funds');
   $('maltRed').click();ok(purse()===3,'overdraft');
   return ['cleanup',checks,before,after,...inspect()]
 }
 function finish(){
   tap('Escape');restore(0);guard.teaChips=50;
   const p=nearestStop();enter();buy();pointer(true,'down');advance(.31);
   pointer(true,'cancel');advance(.37);
   ok($('maltPull').getAttribute('aria-pressed')==='false','lost pointer cancellation');
   explodePiece(p.o,V(p.o.x,p.o.y,p.o.z),8,false,true);MaltCandy.step(.03);
   ok(!gate&&!MaltCandy.active()&&!MaltCandy.near()&&!MaltCandy.available(p.id),'cart left alive');
   ok(!AtlasPlaces.live(AtlasPlaces.get(p.id)),'stale map pin');paint();
   ok(!failures.length,JSON.stringify(failures));
   return ['MALT OK',checks,W,H,guard.teaChips]
 }
 const api={boot,survey,arrive,enter,buy,hold,sag,keyboard,bite,back,pad,cleanup,finish};
 window.maltQA=Object.fromEntries(Object.entries(api).map(([key,fn])=>[key,(...args)=>{
   try{return fn(...args)}catch(e){return 'ERROR '+key+' '+e.stack}
 }]))
}
const [host='tools/film/previewHost.exe',width='1280',height='720',mode='desktop']=process.argv.slice(2);
const root=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'malt-view');
mkdirSync(root,{recursive:true});
const dir=mkdtempSync(join(root,'view-')),end='\n})();</script>',source=unpack(build());
assert(source.includes(end));
writeFileSync(join(dir,'game.html'),pack(source.replace(end,()=>'\n('+exercise.toString()+')();'+end)));
const pic=(cmd,tag)=>'maltQA.'+cmd+'\n:wait 130\n:grab '+tag+'.png';
const mobile=mode.includes('touch'),english=mode.includes('en'),play=mobile?1932:1931;
const steps=['maltQA.boot('+mobile+','+english+')','maltQA.survey()',
  pic('arrive(1933)','park'),pic('arrive('+play+')','cart'),pic('enter()','bowls'),
  pic('buy('+mobile+')','first'),pic('hold(false,1.12)','twist'),pic('hold(true,1.2)','pull'),
  pic('sag()','sag'),pic('hold(false,1.42)','fold'),pic('keyboard()','long'),pic('bite()','eat'),
  pic('back()','back'),pic('pad()','pad'),pic('cleanup()','short'),pic('finish()','damage')];
if(Number(height)>Number(width))steps.unshift(':until !!document.querySelector("#landscapeGate:not([hidden])")',
  ':grab portrait.png',':viewport '+height+' '+width,':until !!document.querySelector("#landscapeGate[hidden]")',':wait 220');
writeFileSync(join(dir,'steps.txt'),steps.join('\n')+'\n');
console.log('MALT QA',dir);
const r=spawnSync(resolve(host),['game.html','steps.txt',width,height,'profile'],{cwd:dir,windowsHide:true,encoding:'utf8',timeout:120000});
writeFileSync(join(dir,'log.txt'),r.stdout+'\n'+r.stderr);
console.log(r.stdout.slice(0,3150),r.stderr.slice(0,190));
assert.ifError(r.error);assert.equal(r.status,0);
assert(r.stdout.includes('MALT OK')&&r.stdout.includes('Check [[],0]')&&!r.stdout.includes('ERROR'));
