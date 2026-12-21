// Inserted in the closure of a disposable offline build. The only fixtures
// are the starting position, camera and weather. No props are added and no
// speaker, joke, outcome, coin value or reaction is forced.
window.streetLab=(()=>{
 const read=()=>CityLife.inspect(),num=v=>round(v*1000)/1000;
 const xyz=p=>[num(p.x),num(p.y),num(p.z)];
 const ok=(b,m)=>{if(!b)throw Error(m)};
 const cost=()=>[Mahjong.money(guard),guard.emptyBottles||0,guard.kit?.rev||0,guard.xp||0];
 const groups=()=>read().groups.filter(o=>!o.gone);
 const shots=[],actions=[],heard=[],stats={};
 let which,current,last,phaseStart,dawn,lastHour,profile,wallet,total=0,missing=0;
 const key=(code,down=true)=>{
   actions.push([num(sim),code,down]);
   dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}))
 };
 const tap=(code='KeyE')=>{key(code);key(code,false)};
 function mainKey(){
   const letter=touchUI||padActive?'E':SceneKeys.label('main','E');
   ok(/^[EFRTG]$/.test(letter),'missing street action '+stationPrompt());
   const node=$('streetAction');
   if(!touchUI&&!padActive&&!node.hidden&&node.dataset.action==='main')
     ok(node.dataset.key===letter&&$('streetButton').textContent===letter,'street action shortcut mismatch');
   tap('Key'+letter)
 }
 const weather=(w,h,frozen=true)=>{
   BasinRain.choose(w);setHour(h,frozen);daylight();display(.012)
 };
 function start(en=false){
   capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);
   guard.touring=true;guard.nextIn=null;guard.learn=false;
   modeCam=0;mouseMode=false;window.parkLanguage.set(en);
   weather(1,13);syncUI();wallet=cost();
   ok(!paused&&!gate&&!!guard,'game not live');
   return {ready:true,size:[W,H],account:Online.active,budget:budget.tier}
 }
 function watch(){
   const it=read(),el=$('streetVoice');
   ok(it.groups.length<=12&&it.drinks.length<=14&&it.cells<=280,'live groups unbounded');
   if(!el.hidden&&it.voice){
     const box=el.getBoundingClientRect();
     if(box.left<-.6||box.top<-.6||box.right>W+.6||box.bottom>H+.6)throw Error('off-screen speech '+[W,H,box.left,box.top,box.right,box.bottom]);
     if(last!==it.voice){
       last=it.voice;heard.push([num(sim),last.k,last.text,last.n.id,el.dataset.edge||'head'])
     }
   }
   const button=$('streetAction');
   if(!button.hidden&&button.classList.contains('cityOffer')){
     ok(button.dataset.action==='main','street offer must target the station');
     const box=button.getBoundingClientRect();
     ok(box.left>=-.51&&box.right<=W+.51&&box.top>=-.51&&box.bottom<=H+.51,'off-screen action '+[box.left,box.right,box.top,box.bottom])
   }
   total++;
   if(!it.groups.length)missing++
 }
 function run(t,render=true){
   const n=max(1,round(t*60));
   for(let i=1;i<=n;i++){
     simulate(1/60);
     if(i%6===0&&i<n){viewCamera(.1);daylight();CityLife.paint()}
     if(i===n&&render)display(min(t,.1));
     if(i%6===0||i===n)watch()
   }
 }
 function jump(x,z,a,h=13,p=-.13){
   ok(!gate&&!player.stool&&!vehicle,'unexpected panel, seat or vehicle');
   setHour(h,true);clearButtons();
   Object.assign(player,{x,z,y:floorAt(x,.41,z,.23),a,p,vx:0,vy:0,vz:0,swim:false,speed:0,ground:true,fly:false});
   shadowDirty=reflectDirty=true;viewCamera(.01);display(.01);run(.33)
 }
 const places={
   park:[-531,-2589,0],river:[-169,298,1.37],alley:[-2103.78,-14001.95,1.61],office:[-183,190,0],
   yulin:[-1130.2,-9528.9,-1.5945],lake:[168,15913,3.059],bank:[-242,340,PI],tower:[-961,-4468,-1.15]
 };
 function region(name,w=1,h=13){
   const p=places[name];BasinRain.choose(w);jump(...p,h);
   run(2.23);which=name;
   return state('area-'+name)
 }
 function find(k){
   return groups().filter(o=>o.kind===k&&!(k==='plant'&&o.solo)).sort((a,b)=>blip(a,player)-blip(b,player))[0]
 }
 // A tier 3 device streams only nine groups. Real residents, pets and carts
 // share those slots. Check adjoining blocks instead of assuming one camera
 // always sees the entire cast. Never inject a group or adjust the budget.
 function scout(area,ready,description){
   if(ready())return;
   const [x,z,a]=places[area],seen=new Set(groups().map(g=>g.kind));
   // D5 and the plant exchange both rotate between the two office blocks.
   // After a long park visit the first corner can have neither pair.
   const nearby=area==='alley'?[[-2051,-13966],[-2131,-13927]]:
     area==='office'?[[-831,-1407],[-90,169],[-702,-1410],[-245,132],[-628,-1468],[-103,281]]:[];
   const points=[[x,z],...nearby];
   for(const r of [64,128,196]){
     for(const [dx,dz] of [[-1,0],[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1]])
       points.push([x+r*dx,z+r*dz])
   }
   for(const [u,v] of points){
     if(hypot(player.x-u,player.z-v)<2||overWater(u,v))continue;
     const y=floorAt(u,.41,v,.23);
     if(abs(y)>5||obAt(u,y+.04,v,.32,1.72,.12))continue;
     jump(u,v,a);run(area==='office'?2.23:1.23,false);
     for(const g of groups())seen.add(g.kind);
     if(ready()){
       (stats.scouts??=[]).push([description,num(u),num(v),num(sim)]);
       return
     }
   }
   throw Error('no '+description+' around '+area+' after nearby blocks: '+[...seen].join(','))
 }
 // Unloading and sitting are simulated for the full arrival. A parked
 // trike is visible before its vendor can actually take an order.
 function arrive(list){
   const pending=()=>list.some(o=>o.entry&&!o.gone&&groups().includes(o));
   for(let i=0;i<26&&pending();i++)run(.42,false);
   display(.012);
   for(const o of list)ok(groups().includes(o)&&!o.entry&&!o.pack&&!o.stop.o.dead,
     'arrival failed '+[o.kind,o.key,o.entry?.age,o.gone])
 }
 function view(k,d=3.5,b=.02,p=-.206,side=0){
   if(which==='park'&&['sun','tent','mat','work'].includes(k))scout('park',()=>find(k),k);
   if(which==='alley'&&k==='sugar')scout('alley',()=>find(k),k);
   if(which==='office'&&(k==='d5'||k==='plant'))scout('office',()=>find(k),k);
   const g=typeof k==='string'?find(k):k;
   ok(g,'no '+k+' in '+which+': '+groups().map(o=>o.kind));
   current=g;
   const a=g.a+b;
   jump(g.x+d*sin(a)+side*cos(a),g.z+d*cos(a)-side*sin(a),-a,inGameTime(),p);
   ok(groups().includes(g),'group lost '+g.kind);
   if(g.entry)arrive([g]);
   return g
 }
 function steer(a,p,seconds=.22){
   const beginA=player.a,beginP=player.p,n=round(seconds*60);
   for(let i=1;i<=n;i++){
     player.a=beginA+ang(beginA,a)*i/n;player.p=mix(beginP,p,i/n);
     run(1/60,false)
   }
   display(.012)
 }
 function state(name){
   const s=read(),v=s.voice,el=$('streetVoice');
   watch();const gl=renderer.getContext().getError();
   ok(!gl&&!gate&&!paused,'non-playing state '+[gl,gate,paused]);
   const row={name,sim:num(sim),at:xyz(player),season:s.season,groups:groups().map(x=>x.kind),cells:s.cells,
     acts:s.utterances,replies:s.replyCount,visits:s.passes,sky:num(uniforms.solar.value.y),
     text:!el.hidden?v?.text:null,edge:!el.hidden?el.dataset.edge:null,tag:!el.hidden?v?.k:null,
     action:$('streetAction').hidden?'':$('streetVerb').textContent,seat:player.stool?.p.streetScene?.kind,
     actionId:$('streetAction').dataset.action,shortcut:$('streetAction').dataset.key,
     hour:num(inGameTime()),money:cost(),gl};
   shots.push(row);
   return row
 }
 function use(k,dt=.28){
   const p=nearestStop();ok(p?.streetScene===current&&current.kind===k,'station precedence '+[k,p?.kind,stationPrompt()]);
   const before=cost();mainKey();run(dt);
   ok(before.join()===cost().join(),'account changed during '+k)
 }
 function first(){
   scout('park',()=>find('sun')&&(find('tent')||find('mat')),'sun and picnic');
   arrive([find('sun'),find('tent')||find('mat')]);
   const set=groups();ok(set.some(g=>g.sun),'sun events missing');
   ok(set.some(g=>g.people.some(n=>n.lie))&&set.some(g=>g.people.some(n=>n.courtSit)),'need lying and seated people');
   for(const g of set){
     ok(!CDPlaces.reserve(g.x,g.z,g.r+1.2)&&!MetroMap.reserved(g.x,g.z,g.r+1.3,true),'inside handcrafted area');
     ok(CDRoads.streetSpace(g.x,g.z,g.r)&&!overWater(g.x,g.z)&&!ranStep(g.x,g.z),'placement');
     ok(!obAt(g.x,g.y+.02,g.z,g.r-.3,2.06,.12),'inside solid');
     if(g.sun){
       const start=V(g.x,g.y+.57,g.z),reach=min(280,116/sunlight.y);
       ok(scanRay(start,sunlight,reach,false).d>=reach-.04,'sunlight occluded')
     }
   }
   ok(set.some(g=>g.bottle),'missing bottles');stats.sunChecks=set.filter(g=>g.sun).length;stats.groundChecks=set.length;
   return state('shade-check')
 }
 function seat(){
   view('sun',2.36,.015,-.218);use('sun',.65);
   ok(player.stool?.p?.streetScene===current&&current.people.length>=2,'take chair');
   return state('tea')
 }
 function benchTurn(step,mobile){
   const q=player.stool,expected=78*PI/180;
   const flip=()=>{if(mobile)$('camToggle').click();else tap('KeyX');run(.11)};
   const look=(s,v=0)=>{
     if(!mobile){pan(s*1536,v,false,1);return}
     for(let i=0;i<3;i++){
       for(const [type,x] of [['pointerdown',-1],['pointermove',1],['pointerup',1]]){
         canvas.dispatchEvent(new PointerEvent(type,{pointerType:'touch',pointerId:51,bubbles:true,
           cancelable:true,clientX:W*(.5+.39*s*x),clientY:H*.52+(x>0?v:0)}))
       }
     }
   };
   if(step==='left'||step==='right')look(step==='left'?-1:1);
   if(step==='third'){flip();look(-1)}
   if(step==='back')flip();
   run(.23);
   ok(q&&player.stool===q&&hypot(q.x-player.x,q.z-player.z)<.001,'camera moved seat');
   const dist=camera.position.distanceTo(V(q.x,q.base+1.32,q.z));
   const f=camera.getWorldDirection(V()),yaw=ang(q.yaw,atan2(f.x,-f.z));
   if(step==='third')ok(modeCam===1&&dist>.5&&!Leisure.seatFirst(),'chase view missing');
   else{
     const angle=step==='center'?0:step==='left'?-expected:expected;
     ok(modeCam===0&&Leisure.seatFirst()&&dist<.3,'not at seated eyes '+dist);
     ok(abs(yaw-angle)<.003,'wrong neck angle '+step+' '+yaw);
   }
   (stats.seatCamera??=[]).push({step,mobile,dist:num(dist),yaw:num(yaw*180/PI)});
   return state('bench-'+step)
 }
 function slide(left){
   const code=left?'KeyA':'KeyD',from=xyz(player);
   key(code);run(left?.62:1.54);key(code,false);run(.16);
   const shift=blip({x:from[0],z:from[2]},player);
   ok(shift>(left?.3:.88)&&abs(current.slide)<=.5201&&abs(player.stool.x-player.x)<.002,'shuffle '+shift);
   if(left)ok(read().voice?.k==='shuffle','reaction to group move');
   ok(!obAt(player.x,player.y+.04,player.z,.36,1.59,.14),'stool obstructed');
   stats[left?'left':'right']=num(shift);
   return state(left?'left':'right')
 }
 function release(){
   const back=player.stool?.back;
   mainKey();run(.31);ok(!player.stool&&hypot(back[0]-player.x,back[1]-player.z)<.55,'stand exit');
   return state('exit')
 }
 function market(){
   region('alley');
   scout('alley',()=>find('cake')&&find('sugar'),'cake and sugar');
   const a=find('cake'),b=find('sugar');
   ok(a&&b,'expected two different stalls');
   arrive([a,b]);
   view(a,2.24,.02,-.225);return state('market')
 }
 function cake(mode){
   if(mode==='start'){
     use('cake',2.25);ok(read().busyScene?.o===current&&!$('streetPan').hidden,'pan start')
   }else if(mode==='leave'){
     run(2.1);use('cake',.31);key('KeyS');run(1.13);key('KeyS',false);
     ok(!read().busyScene&&$('streetPan').hidden&&!gate,'walk away')
   }else{
     if(mode!=='good'){run(2);use('cake',mode==='early'?.45:3.23)}
     use('cake',.48);
     ok(current.cake===mode&&!read().busyScene&&$('streetPan').hidden,'pan outcome '+[current.cake,mode])
   }
   return state('cake-'+mode)
 }
 function sweet(){
   view('sugar',2.476,.017,-.214);use('sugar',.37);
   ok(current.spin&&!current.spin.ready,'wheel start');
   return state('sugar-turn')
 }
 function sweetEnd(){
   run(2.63);
   ok(current.spin.ready&&read().voice?.k==='sugar','wheel landed');
   const a=current.spin.index,ans=state('sugar-done');
   run(3.10);ok(read().sugar.held===a,'sugar not received');
   tap('KeyC');run(.77);ok(read().sugar.held===null,'sugar not eaten');
   use('sugar',2.89);
   ok(current.spin.ready&&current.spin.index!==a,'immediate duplicate sugar');
   stats.sugar=[a,current.spin.index];return ans
 }
 function dragon(sex,touch=false){
   touchUI=touch;syncUI();setCharacter(sex);
   view('sugar',2.476,.017,-.214);
   // Each try is a normal interaction. Turn away to cancel non-dragons.
   for(let n=0;n<50;n++){
     mainKey();run(.102,false);
     ok(read().sugar.pending,'no order '+[stationPrompt(),player.wave,guard.hp,guard.phase,player.strike]);
     if(current.spin.index===0){
       run(.68);return state('spinner')
     }
     const a=player.a;player.a+=1.31;run(.12,false);player.a=a;
     ok(!read().sugar.pending&&read().sugar.held===null,'canceled but received a candy');
     run(.17,false)
   }
   throw Error('no dragon after 50 spins')
 }
 function sugarAt(phase){
   const s=current.spin;
   const goal={line:s.end+.081,trace:s.pour+.83,complete:s.lift-.034,pass:s.take-.07,hand:s.done+.55};
   run(max(.017,goal[phase]-sim));
   if(phase==='line'){
     const v=read().voice,sex=People.of(player).sex;
     const expected=window.parkLanguage.en?'dragon':sex?'美女可以啊':'帅哥可以啊';
     ok(v?.k==='sugar'&&v.text.includes(expected),'dragon greeting '+v?.text)
   }
   if(phase==='hand'){
     const b=$('streetSugar').querySelector('button'),r=b.getBoundingClientRect();
     ok(read().sugar.held===0&&!b.disabled&&r.width>=44&&r.height>=44,'no bite action '+r.width);
     ok(r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,'offscreen bite action');
     tap('KeyE');run(.06);ok(current.spin===s&&!read().sugar.pending,'double delivery')
   }
   return state('dragon-'+phase)
 }
 function sugarBack(){
   tap('KeyX');run(.42);
   ok(modeCam===1&&read().sugar.held===0,'third-person hand lost');
   return state('held-follow')
 }
 function sugarEat(){
   tap('KeyX');run(.22);
   if(touchUI)$('streetSugar').querySelector('button').click();else tap('KeyC');
   run(.22);ok(read().sugar.eating&&!CityLife.sugar.eat(),'double eat');
   run(.6);ok(!read().sugar.eating&&read().sugar.held===null&&$('streetSugar').hidden,'still holding sugar');
   ok(wallet.join()===cost().join(),'wallet changed after handover');
   return state('eaten')
 }
 function menus(first){
   if(first){region('office');view('d5',3.18,.015,-.214)}
   else run(3.81);
   steer(-current.a+(first?-.234:.234),-.203,.36);
   use('d5',.83);
   ok(current.offer?.which===(first?0:1)&&read().voice?.k===(first?'pitch':'order'),'wrong recipient');
   ok($('streetAction').hidden||$('streetAction').dataset.action!=='main','hint blocks the menu');
   return state(first?'pitch':'order')
 }
 function response(which){
   const first=read().voice;
   ok(first?.k===which&&first.n?.gathering===current,'missing first line from '+which+' pair');
   const limit=first.end-sim;
   const ordinary=clamp(1.82+first.text.length*(window.parkLanguage.en?.031:.074),2.22,4.18);
   ok(abs(first.end-first.at-ordinary*1.5)<.001,'reading time '+which);
   ok(limit>0&&limit<6.28,'bounded first line '+which);
   run(limit+.39);
   const reply=read().voice;
   ok(reply?.k===which&&reply.n!==first.n&&reply.n?.gathering===current&&reply.at>=first.end+.17,'missing reply '+which);
   return state(which+'-reply')
 }
 function plant(){
   view('plant',3.09,.015,-.221);use('plant',1.13);
   ok(current.people[1].pose==='measure'&&read().voice?.k==='rumor','tape measure');
   return state('plant')
 }
 function chair(second=false){
   if(!second){
     run(3.39);
     ok(current.people[1].courtSit&&current.reserveSeat,'coworker takes the seat');
     return state('chair')
   }
   use('plant',1.88);
   ok(!current.people[1].courtSit&&current.planted===1&&!current.reserveSeat&&read().voice?.k==='plantSeat','plant takes the seat');
   return state('reserved')
 }
 function night(){
   weather(1,21.45);run(5.78);
   ok(read().season==='night'&&groups().every(g=>!g.sun&&(!g.vendor||g.lawn)),'night market outside lawn');
   // The lawn market closes at 23:15. Allow time for packing up.
   weather(1,23.54);run(11.7);
   ok(read().season==='night'&&groups().every(g=>!g.vendor&&!g.sun&&['late','bench'].includes(g.kind)),'after-hours vendors '+groups().map(g=>g.kind));
   return state('closed')
 }
 function rain(){
   region('park',2,14);run(3.4);
   ok(read().season==='rain'&&groups().some(g=>g.kind==='rain')&&groups().every(g=>!g.sun&&!g.vendor),'rain weather');
   view('rain',4.41,.03,-.116);run(.3);
   return state('rain')
 }
 function standWeather(){
   weather(2,14);run(5.52);
   ok(player.stool?.p?.streetScene===current&&current.gone&&!current.stop.o.dead,'held seat erased');
   ok(groups().every(g=>!g.sun),'sun lingered in rain');
   const shot=state('held');
   release();run(.57);ok(!read().groups.includes(current),'released seat not retired');
   return shot
 }
 function daySetup(){
   BasinRain.choose(1);jump(-531,-2589,2.29,5,-.047);
   weather(1,5,false);phaseStart=sim;dawn=5;lastHour=dawn;
   profile={sec:0,minutes:0,delta:0,lit:0,night:0,deep:0,high:0,seasons:{},ticks:0,topCells:0,groups:new Set(),times:[]};
   return state('day-start')
 }
 function advance(n=1,each=false){
   const p=profile;
   for(let j=0;j<n;j++){
     for(let k=0;k<60;k++){
       simulate(1/60);p.ticks++;
       if(k%6===5){viewCamera(.1);daylight();CityLife.paint()}
     }
     p.sec++;
     if(each||j===n-1||p.sec%5===0)display(1/60);
     watch();
     const h=inGameTime(),d=(h-lastHour+24)%24;
     ok(abs(d-1/15)<.00001,'clock jumped '+[p.sec,d]);
     p.delta=max(p.delta,abs(d-1/15));lastHour=h;
     const s=read(),sun=uniforms.solar.value.y,t=modHour(p.sec);
     const clock=$('cityTime').textContent;
     ok(clock.endsWith(minute(t)),'HUD failed '+[clock,minute(t),p.sec,skyTime.minute]);
     if(t>=300&&t<1260){ok(sun>=-.00001,'daylight '+t);p.lit++}
     else{ok(sun<=.00001,'night '+t);p.night++}
     if(uniforms.cycle.value.x<.02)p.deep++;
     p.high=max(p.high,sun);p.minutes+=4;p.topCells=max(p.topCells,s.cells);
     for(const g of groups())p.groups.add(g.key+'/'+g.start);
     if(p.sec%15===0)p.times.push([p.sec,clock,num(sun),s.season,groups().length]);
     p.seasons[s.season]=(p.seasons[s.season]||0)+1
   }
   return [p.sec,num(inGameTime()),read().season,groups().length,read().cells]
 }
 function modHour(sec){return (300+sec*4)%1440}
 function finishDay(){
   const p=profile;
   ok(p.sec===360&&p.ticks===21600&&abs(sim-phaseStart-360)<.0001,'cycle length');
   ok(p.lit===240&&p.night===120&&p.deep<109,'daylight ratio');
   ok(p.seasons.sun>104&&p.seasons.night>=84&&p.groups.size>15,'lifecycle not exercised');
   stats.day={...p,groups:p.groups.size};
   return state('day-end')
 }
 function setCharacter(sex){
   const row=WardrobeB.encode(WardrobeB.identity({...WardrobeB.looks[sex?2:1][1],sex}));
   Object.assign(player,People.profile(row,0));
   ok(People.of(player).sex===sex,'appearance not applied')
 }
 function neighborSeat(sex){
   setCharacter(sex);
   const row=seat();
   const actual=read().voice;
   ok(actual?.k==='joinsun'&&actual.n===current.people[0],'speaker');
   ok(NeighTalk.role(actual.n)==='uncle'&&People.of(actual.n).elder&&!People.of(actual.n).sex,'wrong sunbather');
   ok(window.parkLanguage.en?!/[\u4e00-\u9fff]/.test(actual.text):actual.text.includes('美女'),'sun greeting '+actual.text);
   return row
 }
 function neighborCake(sex){
   setCharacter(sex);
   use('cake',.67);
   const line=read().voice;
   ok(line?.n===current.people[0]&&line.k==='cake','no welcome at griddle');
   ok(window.parkLanguage.en?!/[\u4e00-\u9fff]/.test(line.text):line.text.includes('帅哥'),'seller '+line?.text);
   return state('welcome')
 }
 function nextCake(){
   run(1.59);return cake('good')
 }
 function packUp(kind,phase){
   if(!phase){
     let g;
     for(const name of ['alley','office','park','yulin','bank','tower','river']){
       region(name);g=kind==='cake'?find(kind):groups().find(o=>o.tiles);
       if(g)break
     }
     ok(g,'no '+kind+' in '+groups().map(o=>o.kind));
     view(g,5.1,0,-.157);run(.33);
     ok(g.callout&&!g.callout.closing,'opening speech');
   }else if(phase===1){
     weather(1,21.45);run(2.04);
     ok(current.pack&&current.callout?.closing,'closing speech');
   }else if(phase===2){
     run(2.1);
     ok(current.tiles?!current.pack.car:!!current.pack.car,'wrong cart');
   }else {
     run(3.83);
     ok(current.tiles?current.pack.walk>1:current.pack.sent,'failed to leave')
   }
   const s=state(kind+phase),b=$('marketVoice');
   if(b&&!b.hidden)s.text=b.textContent;
   if(phase===1)ok(b&&!b.hidden,'announcement missing');
   return s
 }
 function result(){
   return {end:true,shots,actions,heard,stats,total,missing,wallet,final:cost(),gl:renderer.getContext().getError(),gate,paused}
 }
 return {packUp,read,groups,neighborSeat,neighborCake,nextCake,start,region,state,view,find,run,key,tap,jump,steer,watch,first,seat,benchTurn,slide,release,market,cake,sweet,sweetEnd,dragon,sugarAt,sugarBack,sugarEat,
    menus,response,plant,chair,night,rain,standWeather,daySetup,advance,finishDay,result,weather,
    scene:(k,...args)=>{view(k,...args);run(.39);return state(k)}}
})();
