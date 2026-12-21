// node tests/hotpot-play.mjs <previewHost.exe> [width height desktop|touch|touch-en]
// The isolated test page exposes only the actions and measurements in this
// function. The released build has no inspection hooks.
import {strict as assert} from 'node:assert';
import {build,pack,unpack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,mkdirSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';

function exercise(){
 let checks=0,error='',en=false,touch=false,before,origin;
 const ok=(v,m)=>{if(!v)throw Error(m);checks++};
 const down=code=>document.body.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true,cancelable:true}));
 const up=code=>document.body.dispatchEvent(new KeyboardEvent('keyup',{code,bubbles:true,cancelable:true}));
 const tap=k=>{down(k);up(k)};
 const snapshot=()=>JSON.stringify([guard.hp,guard.ward,guard.shots,guard.xp,guard.level,guard.kills,
   guard.emptyBottles,guard.slot,guard.stock,guard.packCells,Mahjong.money(guard)]);
 const paint=()=>{display(.017);ok(!renderer.getContext().getError(),'street GL error')};
 const phase=()=>$('potStage')?.dataset.state;
 const getMark=i=>$('potMarks').children[i].dataset.mark;
 function start(mobile,english){
   capturing=true;soundOn=false;touch=mobile;en=english;
   window.potSeed=houses.filter(b=>b.kind==='hotpot').map(b=>[b.brand,b.name,b.x,b.z,b.rot]);
   window.parkLanguage.set(en);beginGame(false,0,true);closeSheet(false);leaveLook(false);
   guard.touring=true;guard.nextIn=null;guard.trial=19;setHour(13,true);BasinRain.choose(1);
   touchPinned=touchUI=touch;mouseMode=!touch;syncUI();before=snapshot();
   AtlasPlaces.sync();
   const pots=Hotpot.sites();
   const byId=AtlasPlaces.all.filter(p=>p.kind==='hotpot');
   ok(pots.length===31&&byId.length===pots.length,'expected 31 hotpot sites '+pots.length);
   ok(pots.filter(v=>v.shop).length===8&&pots.filter(v=>v.picnic).length===3,'incorrect type count');
   const rooms=houses.filter(b=>b.kind==='hotpot');
   ok(rooms.length===5,'expected five generated rooms');
   const seed=JSON.stringify(rooms.map(b=>[b.brand,b.name,b.x,b.z,b.rot]));
   for(const room of rooms){
     const host=room.hostBlock;
     ok(host?.levels>1&&host.shops.includes(room)&&host.bridges.some(a=>a.bridge===room),'detached facade '+room.name);
     ok(room.all.some(o=>o.ceiling&&o.draw.some(row=>row.t===7)),'unlit room '+room.name);
     ok(room.all.some(o=>o.draw.some(row=>row.t===room.brand)),'no sign '+room.name);
     ok(room.all.some(o=>o.draw.some(row=>row.film)),'missing glass '+room.name)
   }
   ok(seed===JSON.stringify(window.potSeed),'room drift on reset')
   ok(!stat.loss,'world draw budget exceeded');
   const failures=[];
   for(const q of pots){
     const d=AtlasPlaces.site(q.id);
     ok(d.a===q.x&&d.b===q.z&&AtlasPlaces.all.filter(p=>p.d.id===q.id).length===1,'map mismatch '+q.id);
     if(!q.shop){
       try{arrive(q.id,0,false)}catch(e){failures.push(String(e))}
       continue
     }
     for(const side of [-1,1])try{arrive(q.id,side,false)}catch(e){failures.push(String(e))}
   }
   ok(!failures.length,failures.join(' / '));
   return ['navigation',pots.length,'tables',pots.length+8,'checks',checks,'scene',stat.size,stat.loss]
 }
 function map(){
   openAtlas(1903);
   if(!$('guideList').hidden)$('guideList').click();
   const filter=$('mapKinds').querySelector('[data-kind="hotpot"]');
   ok(filter&&!filter.disabled,'no filter');filter.click();
   ok(filter.getAttribute('aria-pressed')==='true','filter not selected');
   const rows=[...$('siteRows').querySelectorAll('[data-site]')].filter(e=>e.offsetWidth>0&&e.offsetHeight>0);
   ok(rows.some(e=>e.dataset.site==='1903'),'cart not listed');
   ok(rows.every(e=>AtlasPlaces.get(+e.dataset.site).kind==='hotpot'),'non-pot row');
   return ['map',rows.length,rows[0].innerText]
 }
 function arrive(id,side=0,picture=true){
   if(gate==='map')closeSheet();
   if(gate==='hotpot')tap('Escape');
   ok(!gate&&!player.stool,'unreleased seat or gate '+gate);
   const d=AtlasPlaces.site(id);
   ok(en?d.hint.endsWith('.'):d.hint.endsWith('。'),'map language '+id);
   warpDistrict(id);cool=0;
   ok(hypot(player.x-d.a,player.z-d.b)<.09,'landing shifted '+id+' '+[player.x,player.z]);
   ok(!obAt(player.x,player.y,player.z,.31),'landing obstructed '+id);
   if(side){
     // Check a continuous route from the door, turn in the central aisle
     // and approach each stool. Sweep a player-sized disk every 10 cm.
     const {a:x,b:z,yaw:a}=d;
     const probe=(u,v)=>{
       const X=x+sin(a)*v+cos(a)*u,Z=z-cos(a)*v+sin(a)*u,y=floorAt(X,.21,Z,.24);
       ok(y>=-.05&&y<=.2&&!obAt(X,y+.021,Z,.31),'door or aisle blocked '+[id,u,v,y]);
       Object.assign(player,{x:X,z:Z,y:y+.026})
     };
     for(let i=0;i<=53;i++)for(const u of [0,-.45,.45])probe(u,i*.1);
     for(let i=1;i<=9;i++)probe(i*.1*side,5.3);
     player.a=a+side*HPI;player.p=-.28
   }
   closestActors();
   GameTips.reset();
   if(picture)paint();
   const p=nearestStop(),where=[id,side,p?.kind,player.x,player.y,player.z,player.a,Hotpot.near()?.site?.info.id];
   ok(p?.kind==='hotpot'&&p.site.info.id===id,'interaction mismatch '+where);
   ok(p.top.draw.length&&p.o.draw.length,'missing plate or stool '+id);
   if(side&&id>=1926){
     const b=p.top.b,members=b.all.filter(o=>!o.interior&&!o.openingParent);
     ok(houses.indexOf(b)===1952+id-1926&&members.length===39,'wrong room address '+id);
     ok(members.indexOf(p.top)===(side<0?12:28)&&members.indexOf(p.o)===(side<0?15:30),'seat address drift '+id)
   }
   if(!side){
     ok(!CDRoads.onRoad(p.x,p.z)&&!overWater(p.x,p.z),'wet or on road '+id);
     const ix=floor(p.x/12),iz=floor(p.z/12),pieces=new Set();
     for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(const o of grid.get(cellID(ix*3+i,iz*3+j))||[]){
       if(!o.cityProp&&!o.b&&!o.interior&&floor(o.x/12)===ix&&floor(o.z/12)===iz)pieces.add(o)
     }
     const friend=p.site.friend;
     ok(pieces.size===(friend?3:2)&&pieces.has(p.o)&&pieces.has(p.top),'legacy street cell conflict '+id+' '+pieces.size);
     if(p.site.info.picnic)ok(pieces.has(friend?.o)&&friend?.person?.courtSit,'no picnic host '+id)
   }
   return where
 }
 const box=e=>e.getBoundingClientRect();
 function checksUI(){
   ok(Hotpot.active()&&player.stool&&gate==='hotpot'&&paused,'seat lost');
   ok(!fireKey&&!handFire,'fire leaked into meal');
   ok(!renderer.getContext().getError(),'stage GL error');
   for(const id of ['potAction','potMore','potPause','potExit','potScale','potTalk','potClue','potGrade',
     'potTray','potDressing','potCard','potTripe','potBeef','potOil','potHerb','potOyster','potRhythm']){
     const el=$(id);if(!el.offsetWidth||!el.offsetHeight)continue;
     const r=box(el);
     ok(r.left>=-.2&&r.right<=W+.2&&r.top>=-.2&&r.bottom<=H+.2,'clipped '+id+' '+JSON.stringify(r));
     if(el.tagName==='BUTTON'&&!el.disabled){
       ok(el.contains(document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5)),'blocked control '+id);
       ok(r.height>=43.9,'too short '+id)
     }
   }
   const layout=['#potStage header .potCount','#potPause','#potExit','#potStage aside','#potTray','#potDressing','#potCard','#potStage footer']
     .map(s=>[s,document.querySelector(s)]).filter(([,el])=>el.offsetWidth&&el.offsetHeight);
   for(let i=0;i<layout.length;i++)for(const [name,b] of layout.slice(i+1)){
     const [sel,a]=layout[i],u=box(a),v=box(b);
     ok(u.right<=v.left+.3||v.right<=u.left+.3||u.bottom<=v.top+.3||v.bottom<=u.top+.3,'overlap '+sel+' '+name+' '+JSON.stringify([u,v]))
   }
   const voice=$('potStage').querySelector('aside');
   if(!voice.hidden){
     const a=box(voice);
     for(const sel of ['#potPause','#potExit','.potCount','#potMeter']){
       const el=$('potStage').querySelector(sel);if(!el.offsetWidth)continue;
       const b=box(el);
       ok(a.right<=b.left||b.right<=a.left||a.top>=b.bottom||a.bottom<=b.top,'overlap '+sel+' '+JSON.stringify([a,b]))
     }
   }
   return [phase(),$('potGrade').textContent,$('potTalk').textContent,$('potN').textContent]
 }
 const advance=t=>{Hotpot.step(t);return checksUI()};
 function enter(){
   origin=[player.x,player.z,player.a,player.p,modeCam];
   if(touch)$('mobTalk').click();else tap('KeyE');
   ok(phase()==='ready','entry failed '+phase()+' '+gate);
   return advance(.56)
 }
 function press(type,atPot=false){
   const action=$(atPot?'potStage':'potAction'),rect=box(action),x=rect.left+.5*rect.width,y=rect.top+.5*rect.height;
   const target=document.elementFromPoint(x,y);
   ok(action.contains(target),'touch landed outside '+target?.id);
   target.dispatchEvent(new PointerEvent('pointer'+type,{bubbles:true,cancelable:true,
     pointerType:touch?'touch':'mouse',pointerId:5,isPrimary:true,button:0,buttons:type==='down'?1:0,clientX:x,clientY:y}))
 }
 const active=id=>$(id).getAttribute('aria-pressed')==='true';
 function cook(){
   press('down');press('up');advance(.58);ok(phase()==='dip','tap did not latch');
   const pos=$('potScale').lastElementChild.style.left;
   $('potPause').click();advance(4);ok(phase()==='pause'&&$('potScale').lastElementChild.style.left===pos,'pause leaked heat');
   ok(!$('potCard').hidden&&$('potCard').innerText.includes('+25'),'missing rhythm instructions');
   $('potPause').click();press('down');press('up');advance(.23);
   ok(phase()==='lift'&&!getMark(0)&&!$('potMore').hidden,'raw piece was spent automatically');
   if(touch)$('potMore').click();else tap('KeyF');
   ok(phase()==='discard','ate raw food');advance(.7);
   ok(getMark(0)==='raw','raw missing');return checksUI()
 }
 function green(){
   advance(1);
   if(touch){$('potBeef').click();$('potHerb').click();$('potOyster').click()}
   else{tap('KeyR');tap('Digit2');tap('Digit3')}
   ok(active('potBeef')&&active('potOil')&&!active('potHerb')&&active('potOyster'),'beef pairing not selected');
   advance(.5);
   if(touch){
     press('down',true);
     $('potStage').dispatchEvent(new PointerEvent('pointermove',{bubbles:true,cancelable:true,
       pointerType:'touch',pointerId:5,isPrimary:true,buttons:1,clientX:W*.55,clientY:H*.46}))
   }else{down('KeyE');tap('ArrowRight')}
   advance(3.22);
   ok(phase()==='dip'&&$('potGrade').dataset.mark==='tender','missed beef window');
   return checksUI()
 }
 function tender(){
   if(touch)press('up',true);else up('KeyE');
   advance(.24);
   ok(phase()==='lift'&&!getMark(1),'hold failed');
   ok($('potClue').textContent.includes('+5'),'no pairing indicator');
   $('potAction').click();
   ok(phase()==='sauce','missing manual dip');
   return advance(.56)
 }
 function taste(){
   advance(.43);ok(phase()==='taste'&&!getMark(1),'ate before requested');
   return advance(2)
 }
 function eat(){
   if(touch)$('potAction').click();else tap('Space');
   ok(phase()==='eat','missing bite');
   return advance(.27)
 }
 function finish(){
   advance(.4);
   ok(getMark(1)==='tender'&&$('potPoints').textContent.startsWith('25'),'tender pairing not scored');
   advance(1);$('potAction').click();advance(6.6);
   ok(phase()==='lift'&&$('potGrade').dataset.mark==='tough'&&!getMark(2),'auto lift');
   $('potOil').click();$('potOyster').click();$('potAction').click();
   ok(phase()==='eat','empty dressing did not skip sauce');advance(.7);
   const r=advance(1);
   ok(getMark(2)==='tough'&&r[0]==='done'&&r[1].includes('1 / 3')&&$('potCard').textContent.includes('30'),'wrong tally '+r);return r
 }
 const pad=(i=-1,l)=>Hotpot.pad(k=>i===k,k=>i===k,l);
 function secret(){
   $('potAction').click();advance(.4);ok(phase()==='ready'&&!getMark(0),'stale replay');
   // Seven intermediate lifts. The seventh already reached green, so use
   // the dedicated "dip again" secondary button for the eighth stroke.
   for(let i=0;i<8;i++){
     pad(i===7?2:0,{x:.5,y:-.4});advance(.46);pad();advance(.22);
     ok(phase()==='lift'&&$('potRhythm').querySelectorAll('i.counted').length===i+1,'stroke '+i)
   }
   ok($('potRhythm').dataset.bonus==='true'&&$('potGrade').textContent.includes('+25'),'secret not earned');
   return checksUI()
 }
 function replay(){
   function serve(){
     pad(0);advance(1);ok(phase()==='taste','pad sauce');
     pad(0);advance(.7);advance(1)
   }
   serve();ok($('potPoints').textContent.startsWith('50'),'secret score');
   pad(15);pad(3);pad(5);advance(.46);
   ok(active('potBeef')&&!active('potHerb')&&active('potOyster'),'pad recipe');
   pad(0);advance(3.34);pad();advance(.24);serve();
   pad(14);pad(3);pad(5);advance(.46);
   ok(active('potTripe')&&active('potHerb')&&!active('potOyster'),'pad tripe');
   pad(0);advance(2.42);pad();advance(.24);serve();
   ok(phase()==='done'&&$('potGrade').textContent.includes('3 / 3'),'pad failed');
   ok($('potCard').textContent.includes('100')&&$('potCard').textContent.includes('+50'),'receipt');
   return checksUI()
 }
 function lost(){
   press('down',true);advance(.5);press('cancel',true);advance(7);
   ok(phase()==='pause','lost capture did not freeze heat');
   $('potPause').click();advance(.17);
   ok(phase()==='dip'&&$('potGrade').dataset.mark==='raw','resumed too hot');
   $('potExit').click();ok(!player.stool&&!Hotpot.active()&&!gate,'pointer leaked through exit');
   modeCam=1;paint();return enter()
 }
 function leave(){
   if(touch)$('potExit').click();else tap('Escape');
   ok(!gate&&!paused&&!player.stool&&!Hotpot.active(),'exit did not restore street');
   paint();ok(snapshot()===before,'inventory or health changed');
   ok(!obAt(player.x,player.y,player.z,.29),'returned inside furniture');
   ok(hypot(player.x-origin[0],player.z-origin[1])<.01,'wrong exit position');
   ok(modeCam===origin[4]&&abs(player.a-origin[2])+abs(player.p-origin[3])<.002,'look direction not restored');
   const mem=()=>[renderer.info.memory.geometries,renderer.info.memory.textures];
   const base=mem();
   for(let i=0;i<3;i++){
     enter();$('potExit').click();ok(!gate&&!player.stool,'re-entry')
   }
   const after=mem();
   ok(after.every((n,i)=>n===base[i]),'resource leak '+[base,after]);
   paint();return ['back',base,after,nearestStop()?.title]
 }
 function destroy(id=1903){
   arrive(1900,-1);
   const table=nearestStop();
   enter();explodePiece(table.o,V(table.o.x,table.o.y,table.o.z),8,false,true);Hotpot.step(.02);
   ok(!gate&&!Hotpot.near()&&AtlasPlaces.live(AtlasPlaces.get(1900)),'second table unavailable');
   arrive(1900,1);enter();tap('Escape');
   arrive(1923);const stove=nearestStop();
   enter();explodePiece(stove.top,V(stove.x,stove.y,stove.z),8,false,true);Hotpot.step(.02);
   ok(!gate&&!Hotpot.near()&&!AtlasPlaces.live(AtlasPlaces.get(1923)),'broken picnic still live');
   arrive(id);
   const p=nearestStop();
   enter();tap('KeyE');advance(.72);
   explodePiece(p.top,V(p.x,p.y,p.z),8,false,true);Hotpot.step(.02);
   ok(p.top.dead&&!gate&&!Hotpot.active()&&!player.stool,'destroyed cart still in use');
   ok(!Hotpot.near()&&!AtlasPlaces.live(AtlasPlaces.get(id))&&!Hotpot.sites().some(v=>v.id===id),'dead menu');
   paint();return ['damaged',checks]
 }
 function postcard(id){
   if(!viewer)openAtlas(id);
   previewDistrict(id);
   const d=AtlasPlaces.site(id);
   ok(gate==='photo'&&viewer.index===id&&!$('postcard').hidden,'preview missing '+id);
   ok($('postName').textContent===d.name,'preview label '+id);
   ok(!renderer.getContext().getError(),'preview GL error '+id);
   return [id,d.name]
 }
 function travel(){
   const id=viewer.index;
   exitPost(true);paint();
   ok(!gate&&!viewer&&nearestStop()?.site?.info.id===id,'postcard landing '+id);
   return ['HOTPOT OK',checks]
 }
 const api={start,map,arrive,enter,cook,green,tender,taste,eat,finish,secret,replay,lost,leave,destroy,postcard,travel};
 window.hotpotQA=Object.fromEntries(Object.entries(api).map(([k,fn])=>[k,(...a)=>{
   if(error)return 'previous failure';
   try{return fn(...a)}catch(e){return error='ERROR '+k+' '+e.stack}
 }]))
}
const [host='tools/film/previewHost.exe',width='1180',height='672',mode='desktop']=process.argv.slice(2);
const root=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'hotpot');
mkdirSync(root,{recursive:true});const dir=mkdtempSync(join(root,'play-'));
const end='\n})();</script>',source=unpack(build());assert(source.includes(end));
writeFileSync(join(dir,'game.html'),pack(source.replace(end,()=>'\n('+exercise.toString()+')();'+end)));
const pic=(cmd,name)=>'hotpotQA.'+cmd+'\n:wait 87\n:grab '+name+'.png';
const steps=['hotpotQA.start('+mode.includes('touch')+','+mode.includes('en')+')',
  pic('map()','01-map'),pic('arrive(1903)','02-cart'),pic('enter()','03-seat'),pic('cook()','04-raw'),
  pic('green()','05-green'),pic('tender()','06-dip'),pic('taste()','06b-sauce'),pic('eat()','06c-eat'),
  pic('finish()','07-grade'),pic('secret()','07b-secret'),pic('replay()','08-win'),
  pic('leave()','09-back'),pic('arrive(1900,1)','10-table'),pic('enter()','11-shop'),
  'hotpotQA.leave()',pic('arrive(1923)','12-picnic'),pic('enter()','13-stove'),pic('lost()','14-reentry'),
  'hotpotQA.leave()',pic('arrive(1930,-1)','15-bottom'),pic('enter()','16-newroom'),'hotpotQA.leave()',
  pic('destroy()','17-broken'),pic('postcard(1930)','18-e5-front'),pic('postcard(1926)','19-finance-front'),
  pic('postcard(1921)','20-park-stall'),pic('postcard(1924)','21-neighbour'),'hotpotQA.travel()'];
// The game intentionally locks the street in portrait. Rotate through
// the same gate before testing the touch controls in landscape.
if(+height>+width)steps.unshift(':until !!document.querySelector("#landscapeGate:not([hidden])")',
  ':grab 00-rotate.png',':viewport '+height+' '+width,':until !!document.querySelector("#landscapeGate[hidden]")',':wait 180');
writeFileSync(join(dir,'steps.txt'),steps.join('\n')+'\n');
console.log('HOTPOT QA',dir);
const r=spawnSync(resolve(host),['game.html','steps.txt',width,height,'profile'],{cwd:dir,windowsHide:true,encoding:'utf8',timeout:120000});
writeFileSync(join(dir,'log.txt'),r.stdout+'\n'+r.stderr);
console.log(r.stdout.slice(0,3500),r.stderr.slice(0,260));
assert.ifError(r.error);assert.equal(r.status,0);
assert.ok(r.stdout.includes('HOTPOT OK')&&r.stdout.includes('Check [[],0]')&&!r.stdout.includes('ERROR'));
