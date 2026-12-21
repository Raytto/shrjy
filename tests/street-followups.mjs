// node tests/street-followups.mjs <previewHost.exe> [desktop|touch-en] [tin,leaf,boat,ink,chair,tea]
// Disposable packed town. Warp only to arrange the scene or aim a return;
// every action goes through the same key or visible button as in normal play.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,statSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {build,pack,unpack} from '../build.mjs';

function followups(touch){
 capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);resumeUnlocked();
 Object.assign(guard,{touring:true,nextIn:null,hp:80,teaChips:165,learn:false});
 modeCam=0;BasinRain.choose(1);setHour(13,true);clearButtons();
 touchPinned=touchUI=touch;mouseMode=!touch;
 if(touch)budget.tier=1;
 window.parkLanguage.set(touch);syncUI();daylight();stepGame(.06);
 const site=StreetPlay.site,ledger=()=>[Mahjong.money(guard),guard.emptyBottles||0,guard.kit?.rev||0,guard.xp||0];
 const result={size:[W,H],touchUI,en:window.parkLanguage.en,before:ledger(),frames:[],errors:[],checks:0};
 let name='',keyHeld,failed=false;
 function ok(test,why){
   if(!test)result.errors.push([name,why]);
   else result.checks++
 }
 function require(test,why){if(!test)throw Error(why);result.checks++}
 function select(id){require(StreetPlay.inspect().selected===site(id),'expected '+id+', got '+StreetPlay.inspect().selected?.id)}
 function advance(time,local=false){
   for(let i=0,n=ceil(time*60);i<n;i++){
     if(local){sim+=time/n;StreetPlay.tick(time/n)}
     else simulate(time/n)
   }
 }
 function until(condition,maxTime,local=false){
   for(let i=0;i<ceil(maxTime*60)&&!condition();i++)advance(1/60,local);
   require(condition(),'timed out after '+maxTime+' s')
 }
 function move(x,z,a,p,y=floorAt(x,.37,z,.24)){
   Object.assign(player,{x,z,y:y+.025,a,p,swim:false,fly:false,vx:0,vy:0,vz:0,speed:0,ground:true,stool:null});
   clearButtons();viewCamera(.17);display(.016);
   for(let i=0;i<10;i++){CDRoads.update(x,z,2);if(!CDRoads.stats().queued)break}
   CDPlaces.update(x,z,3);advance(.19)
 }
 function place(id,dx,dz,p,a){
   const q=site(id);move(q.x+dx,q.z+dz,a,p);
   if(id!=='tin')select(id)
 }
 function key(k,down){
   dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code:'Key'+k.toUpperCase(),key:k,bubbles:true,cancelable:true}))
 }
 function target(button){
   const r=button.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
   ok(r.left>=-.5&&r.right<=W+.5&&r.top>=-.5&&r.bottom<=H+.5&&r.height>=42,'off screen or small '+button.textContent);
   ok(document.elementFromPoint(x,y)?.closest('button')===button,'covered '+button.textContent);
   return {clientX:x,clientY:y}
 }
 function pointer(b,down,at){
   b.dispatchEvent(new PointerEvent(down?'pointerdown':'pointerup',{...at,pointerType:'touch',pointerId:7,button:0,
     buttons:down?1:0,isPrimary:true,bubbles:true,cancelable:true}))
 }
 function press(k){
   StreetPlay.paint();
   const b=$('streetPlay')?.querySelector('[data-action="'+k+'"]');
   require(!keyHeld&&b&&!b.hidden&&StreetPlay.active(k),'missing '+k+' at '+$('streetPlay')?.textContent);
   const at=touch?target(b):null,physical=b.firstElementChild.textContent.toLowerCase();
   if(touch)pointer(b,true,at);else key(physical,true);
   keyHeld=()=>touch?pointer(b,false,at):key(physical,false)
 }
 function release(){
   require(keyHeld,'no action held');keyHeld();keyHeld=null;advance(.067)
 }
 function tap(k='f',duration=.035){press(k);advance(duration);release()}
 function nativeSeat(){
   display(.021);
   if(touch){
     const b=$('streetAction');
     require(!b.hidden&&b.dataset.key==='E','native seat button missing');
     target(b);b.click()
   }else{const k=SceneKeys.label('main','E').toLowerCase();key(k,true);key(k,false)}
   advance(.31)
 }
 const can=()=>StreetKick.states.get(site('tin').tins[0].id);
 function hit(){
   display(.018);const b=$('streetKick');
   require(StreetKick.near()?.id===site('tin').tins[0].id,'no empty can at foot');
   if(touch){
     require(b&&!b.hidden,'kick control missing');
     const at=target(b);pointer(b,true,at);pointer(b,false,at)
   }else{const k=SceneKeys.label('kick','F').toLowerCase();key(k,true);key(k,false)}
 }
 function aim(){
   const q=site('tin'),b=can();
   require(b&&hypot(b.vx,b.vz)<.8,'returning can not within kicking speed');
   Object.assign(player,{x:b.x-.77,z:b.z,a:atan2(q.person.x-b.x,b.z-q.person.z),p:-.54});
   advance(.2);hit()
 }
 function teaApproach(u,d,p=-.42){
   const q=site('badge');require(q.object,'tea table gone');
   const c=cos(q.a),s=sin(q.a);
   move(q.x+u*c+s*d,q.z-u*s+c*d,-q.a,p,q.y);advance(.184)
 }
 function findTea(){
   const q=site('bottleTune'),sample=[[-242,340,PI],[-169,298,1.37],[168,15913,3.059],[-269,439,0],[-353,475,0]];
   for(const [x,z,a] of sample){
     move(x,z,a,-.19);setHour(13,true);daylight();display(.012);advance(1.56);
     const o=CityLife.playGroups().filter(v=>!v.gone&&q.match(v)).sort((a,b)=>blip(a,player)-blip(b,player))[0];
     if(!o)continue;
     if(blip(o,player)>12)move(o.x+sin(o.a)*3.25,o.z+cos(o.a)*3.25,-o.a,-.34,o.y);
     advance(9.81);
     if(q.object&&site('badge').object)return
   }
   throw Error('no open riverside tea table')
 }
 const tin=site('tin'),drain=site('drain'),leaf=site('stalk'),ink=site('ink'),chair=site('chair'),tea=site('badge');
 const scenes={
   'tin-first'(){
     place('tin',-3.54,0,-.54,HPI);advance(.27);hit();advance(.218);advance(2.58);
     ok(tin.count===1&&can()?.returns>=1,'first kick returned')
   },
   'tin-call'(){
     advance(.7);aim();advance(.48);player.z+=.36;advance(2.44);
     ok(tin.count===2&&tin.paged&&tin.side>.95,'phone rang after two kicks')
   },
   'tin-brake'(){
     advance(.68);aim();until(()=>tin.catching,1.4);
     ok(tin.count===3&&tin.riding&&can().passWait>.8&&can().vx===0,'braked with can stopped');
     player.p=-.205
   },
   'tin-foot'(){
     player.z+=.61;advance(.526);
     ok(!tin.riding&&tin.catching&&can().passWait>0&&!can().vx,'stepped off the scooter')
   },
   'tin-pass'(){
     until(()=>tin.lastPass,.52);
     const b=can(),dx=player.x-b.x,dz=player.z-b.z;
     ok(tin.count===3&&b.vx<0&&abs(b.vx*dz-b.vz*dx)<.12&&tin.person.playLeaving,'aimed at the new foot')
   },
   'tin-ride'(){
     advance(3.02);
     ok(tin.lastPass&&tin.riding&&tin.trip>0,'riding away after the last pass')
   },
   'tin-left'(){
     advance(10.1,true);advance(.2);
     ok(tin.departed&&tin.person.playAway&&!tin.bike,'rider and scooter departed')
   },
   'leaf-pick'(){
     place('drain',-.16,1.58,-.66,.11);ok(!drain.sea,'dry drain');
     tap('e');advance(.21);tap();ok(drain.pocket===1&&drain.steps===1,'brown stalk in pocket')
   },
   'leaf-hand'(){
     place('stalk',-.18,.065,-.37,1.54);
     ok(StreetPlay.inspect().offer.nativeE,'bench seat accessible');
     place('stalk',-1.11,.25,-.37,1.54);tap();
     ok(leaf.leaf===1&&drain.pocket===null&&leaf.playing,'handed over same stalk once')
   },
   'leaf-win'(){
     tap('e',.76);advance(.19);ok(leaf.defends===1,'won with brown stalk')
   },
   'leaf-leave'(){
     tap('f',.96);advance(.3);ok(!leaf.playing&&!player.stool,'left leaf contest')
   },
   'boat-drain'(){
     place('drain',-.16,1.58,-.66,.11);BasinRain.choose(2);advance(.6);BasinRain.choose(1);advance(.36);
     require(drain.sea,'rain did not wet the drain');
     for(let i=0;i<3;i++){tap('e');advance(.28)}
     advance(3.18);ok(drain.stranded&&drain.steps===3,'boat stranded')
   },
   'boat-bay'(){
     tap();advance(2.53);ok(drain.dam&&drain.caught&&drain.bay>.55,'boat caught in the bay')
   },
   'boat-aim'(){
     press('f');advance(.616);ok(drain.steering,'steering the boat')
   },
   'boat-cross'(){
     release();advance(1.24);ok(drain.crossings===1&&drain.route===2,'boat crossed the shoal')
   },
   'ink-cross'(){
     place('ink',0,2.07,-.62,0);ok(ink.direct&&!ink.shade,'sun on the writing');
     until(()=>ink.demo===1,3.3,true);advance(.13,true)
   },
   'ink-back'(){
     until(()=>ink.demo===2,3,true);advance(.27,true);ok(ink.demo===2,'walking backwards')
   },
   'ink-shade'(){
     until(()=>ink.demo===3,2,true);advance(.15,true);
     ok(ink.shade&&ink.ink>.14,'passing shadow covered the letter')
   },
   'ink-write'(){
     advance(6.43,true);ok(!ink.shade&&!ink.demo&&ink.ink<.04,'writing faded');
     tap('e',.88);advance(.43);ok(ink.ink>.77,'restored the letter')
   },
   'ink-relay'(){
     tap();advance(2.05);ok(ink.relay>0&&ink.shade,'requested shadow')
   },
   'chair-wall'(){
     const b=parkEstate.courtProps.block,[x,z]=worldPair(b,-12.15,21.918);
     move(x,z,HPI-b.rot,-.29,2*b.step);select('chair');modeCam=1;
     tap();require(chair.ride===player.stool&&chair.ride,'sat in chair');
     tap('f',5.27);advance(1.79);
     ok(chair.dir<0&&chair.pos>20&&chair.speed===0&&chair.signUntil>sim&&blip(chair.scribe,chair)<1.22,
       'wall stopped chair and coworker arrived')
   },
   'chair-pen'(){
     press('f');advance(.61);
     ok(chair.signing&&!chair.signed&&modeCam===1&&StreetPlay.hands(),'signing in third person')
   },
   'chair-signed'(){
     advance(.15);release();
     ok(chair.signed&&!chair.signing&&chair.speed===0,'signed once without kicking the chair')
   },
   'chair-up'(){
     tap('e');advance(.18);
     ok(!chair.ride&&!chair.signed&&!chair.signing&&!player.stool&&!obAt(player.x,player.y,player.z,.283,1.8),'stood up safely')
   },
   'tea-tag'(){
     findTea();teaApproach(-.435,2.11,-.334);select('bottleTune');
     tap();tap('e',.396);advance(.64);
     ok(site('bottleTune').notes===1,'native bottle at tea table');
     tap('f',.844);teaApproach(.368,2.19,-.459);select('badge');tap();
     ok(tea.tag,'badge left on tea lid')
   },
   'tea-cards'(){
     teaApproach(.377,5.44);advance(2.841);teaApproach(.39,1.849,-.618);
     ok(tea.borrowed===3&&!player.stool,'other three guests placed badges')
   },
   'tea-back'(){
     tap();advance(.486);
     ok(!tea.tag&&tea.borrowed===2&&tea.helping&&typeof tea.object.people[1].playArms==='function','hand reached for badge')
   },
   'tea-lesson'(){
     advance(.85);ok(!tea.borrowed&&!tea.helping,'all badges collected');
     teaApproach(1.73,1.233,-.411);player.a=-tea.a-.4;advance(.221);nativeSeat();
     require(player.stool?.p===tea.object.stop,'original tea seat');select('badge');
     tap('f',.52);advance(.19);ok(tea.lesson>0&&tea.lid===0&&tea.cups===3&&tea.helping,'demonstrated lid')
   },
   'tea-leaf'(){
     tap();ok(tea.lid===1&&tea.scrape>0,'tilted lid');tap();ok(tea.lid===2,'lid too open');
     modeCam=1;tap('f',.427);advance(.196);
     ok(tea.cups===2&&tea.leaf>0&&tea.sipping>0&&StreetPlay.hands()&&modeCam===1,'tea leaf on lip in third person')
   },
   'tea-drink'(){
     advance(2);ok(!StreetPlay.hands()&&!tea.helping,'recovered from oversized sip');
     tap();tap();tap('f',.45);advance(.83);tap('f',.45);advance(.221);
     ok(tea.cups===0&&tea.lid===1&&tea.topUp>sim&&tea.sipping>0,'drank from tilted lid')
   },
   'tea-pour'(){
     modeCam=0;advance(2.39);ok(tea.refill>0&&tea.cups===0,'automatic hot water')
   },
   'tea-up'(){
     advance(1.04);ok(tea.cups===3&&!tea.refill,'new bowl filled');
     tap('e');advance(.2);ok(!player.stool&&!tea.ride&&!tea.object.full&&!tea.object.tiles,'seat released')
   }
 };
 const fields={
   tin:[tin,'count paged riding catching lastPass trip departed'],
   leaf:[leaf,'playing leaf defends'],boat:[drain,'steps stranded dam bay caught steering route crossings'],
   ink:[ink,'direct demo ink shade relay'],chair:[chair,'pos dir speed signUntil signing signed'],
   tea:[tea,'tag borrowed cups lid sipping lesson leaf refill']
 };
 function run(id,first){
   name=id;
   if(first){
     keyHeld?.();keyHeld=null;failed=false;modeCam=0;
     clearButtons();CityLife.reset();BasinRain.choose(1);setHour(13,true);daylight()
   }
   if(failed)return 'skipped '+id;
   const group=id.split('-')[0],[q,list]=fields[group];
   try{scenes[id]()}catch(e){result.errors.push([id,String(e.stack)]);failed=true}
   viewCamera(.23);display(.078);
   const gl=renderer.getContext(),code=gl.getError();
   ok(!code&&!gl.isContextLost(),'WebGL '+code);
   const hud=$('streetPlay'),r=hud&&!hud.hidden&&hud.getBoundingClientRect();
   if(r){
     ok(r.left>=-.51&&r.right<=W+.51&&r.top>=-.51&&r.bottom<=H+.51,'HUD bounds');
     if(touch){
       ok(!/[\u4e00-\u9fff]/.test(hud.innerText),'untranslated '+hud.innerText);
       for(const b of hud.querySelectorAll('button:not([hidden])'))target(b)
     }
   }
   const data=Object.fromEntries(list.split(' ').map(f=>[f,q[f]]));
   if(group==='tin'){
     const b=can();Object.assign(data,{brake:tin.bike?.brake,can:b&&[b.x,b.z,b.vx,b.vz,b.passWait,b.returns,b.rest]});
     if(id==='tin-brake')ok(data.brake===1&&tin.bike?.motorPeople[0]===tin.person,'scooter brake illuminated')
     if(id==='tin-ride')ok(!data.brake&&tin.bike?.motorPeople[0]===tin.person,'one rider on the moving scooter')
   }
   if(group==='leaf')data.pocket=drain.pocket;
   const row={id,selected:StreetPlay.inspect().selected?.id,at:[player.x,player.y,player.z],camera:modeCam,gl:code,
     hud:r?hud.innerText:'',time:sim,seat:!!player.stool,gate:gate||'',...data};
   result.frames.push(row);return row
 }
 function finish(){
   name='finish';result.after=ledger();
   ok(!keyHeld&&!gate&&!player.stool,'all inputs and seats released');
   ok(result.before.every((n,i)=>n===result.after[i]),'wallet, recycling, inventory and XP stable');
   ok(result.touchUI===touch&&result.en===touch,'requested inputs and language');
   return JSON.stringify(result)
 }
 window.follow={run,finish};
 return {size:result.size,touchUI,en:result.en}
}

const [host='tools/film/previewHost.exe',mode='desktop',filter='tin,leaf,boat,ink,chair,tea']=process.argv.slice(2);
const groups={
 tin:'first call brake foot pass ride left',leaf:'pick hand win leave',boat:'drain bay aim cross',
 ink:'cross back shade write relay',chair:'wall pen signed up',tea:'tag cards back lesson leaf drink pour up'
};
assert(['desktop','touch-en'].includes(mode));
const touch=mode==='touch-en',size=touch?['852','393']:['1152','648'];
const steps=['window.startFollowups('+touch+')'],expected=[];
for(const key of filter.split(',')){
 assert(groups[key],'Unknown group '+key);
 for(const [i,part] of groups[key].split(' ').entries()){
   const id=key+'-'+part;
   expected.push(id);steps.push('follow.run("'+id+'",'+(i===0)+')',':wait 84',':grab '+id+'.png')
 }
}
steps.push('follow.finish()');
const root=process.env.CWW_JOB_RUNTIME||tmpdir();mkdirSync(root,{recursive:true});
const dir=mkdtempSync(join(root,'follow-'+mode+'-')),end='\n})();</script>',code=unpack(build());
assert(code.includes(end));
writeFileSync(join(dir,'game.html'),pack(code.replace(end,()=>'\nwindow.startFollowups='+followups.toString()+';'+end)));
writeFileSync(join(dir,'steps.txt'),steps.join('\n')+'\n');
console.log('Street followups',dir);
const t=spawnSync(resolve(host),['game.html','steps.txt',...size,'profile'],{cwd:dir,windowsHide:true,encoding:'utf8',timeout:108000,maxBuffer:4e6});
writeFileSync(join(dir,'run.log'),t.stdout+'\n'+t.stderr);
assert.ifError(t.error);assert.equal(t.status,0,t.stdout.slice(-720));
const line=t.stdout.split(/\r?\n/).find(s=>s.startsWith('"{')&&s.includes('frames'));
assert(line,t.stdout.slice(-830));
const result=JSON.parse(JSON.parse(line));
writeFileSync(join(dir,'evidence.json'),JSON.stringify(result,null,2));
assert.deepEqual(result.errors,[]);
assert.deepEqual(result.frames.map(row=>row.id),expected);
for(const id of expected)assert(statSync(join(dir,id+'.png')).size>1024,id+' empty image');
assert(!t.stdout.includes('ERROR')&&t.stdout.includes('Check [[],0]'),t.stdout.slice(-420));
console.log('PASS',mode,result.checks,'checks',result.frames.length,'WebGL frames',result.before,'->',result.after);
