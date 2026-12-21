// Added to the bottle-play private instrumented preview only, never to the release.
// All input, collision, simulation, return passes, rendering and UI are the
// stock build. The fixture fixes time, seats, prop ids and initial positions.
export function kickStage(){
 const S=StreetKick,city=CityLife;
 const point=(b)=>b&&[b.id,...[b.x,b.y,b.z,b.vx,b.vy,b.vz].map(round2),b.rest,b.bounces,b.returns];
 const pick=()=>S.near()?.id;
 const draw=()=>{viewCamera(.64);display(.06)};
 const present=()=>({key:pick(),E:nearestStop()?.kind,F:$('streetKick')?.hidden?'':$('streetKick')?.textContent,
     checks:count,gate,gl:renderer.getContext().getError()});
 let scene,x,y,z,p,rider,token;
 const nearBall=(ball,a=0,d=1.3,h=-.55)=>{
   const ground=floorAt(ball.x,.5,ball.z,.15);
   stand(ball.x-sin(a)*d,ground,ball.z+cos(a)*d,a,h);draw()
 };
 const run=(n)=>{for(let i=0;i<n;i++){sim+=1/120;S.tick(1/120)}};
 const F=()=>{
   const entry=pick();ok(entry,'no target '+JSON.stringify(present()));
   if(handset){
     const {el,x,y}=at('streetKick');
     for(const action of ['down','up'])el.dispatchEvent(new PointerEvent('pointer'+action,
      {button:0,pointerType:'touch',pointerId:33,clientX:x,clientY:y,bubbles:true,cancelable:true}))
   }else {draw();tap('Key'+SceneKeys.label('kick','F'))}
   ok(S.states.has(entry),'missing hit '+entry+' '+gate);
   return S.states.get(entry)
 };
 function reset(){
   if(gate==='bottle')back();
   if(scene){city.dropQA(scene);scene=null}
   if(rider){crowd.splice(crowd.indexOf(rider),1);rider=null}
   S.reset();modeCam=0;
   const field=fieldPlay[0];x=field.x+7;y=floorAt(x,.4,field.z,.08);z=field.z;
   stand(x,y,z+2,0);stepGame(.12)
 }
 function setup(k){
   reset();
   scene=city.stageQA({key:k==='tea'?981173:981171,r:3.6,x,y,z,park:true,lawn:true,a:0,testKind:k});
   const id='city/'+scene.bottle.id;
   p=[...FlipSites.nearby()].find(b=>b.id===id);
   ok(p,'missing drink '+id);
   nearBall(p,0,k==='tea'?1.17:1.43,-atan2(y+1.65-p.y,k==='tea'?1.17:1.43));
   return p
 }
 const cases={
   mat(){
     setup('mat');
     ok(p.type==='can'&&pick()===p.id,'picnic can '+JSON.stringify([present(),p.id,p.type]));
     ok(!$('streetKick').hidden,'missing kick prompt');
     ok(nearestStop()===p||BottleFlip.near()===p,'E can remains reachable');
     const f=at('streetKick').el.getBoundingClientRect(),e=$('streetAction').getBoundingClientRect();
     ok(f.right<e.left||f.left>e.right||f.top>e.bottom||f.bottom<e.top,'F overlays E');
     return {...present(),Fpos:[f.x,f.y,f.width,f.height],Epos:[e.x,e.y,e.width,e.height]}
   },
   kick(){
     const b=F();
     run(11);draw();
     ok(b.vz<0&&b.z<p.z&&!vehicle,'can rolls toward camera heading '+JSON.stringify(point(b)));
     run(550);draw();
     ok(b.rest&&b.y>=floorAt(b.x,b.y,b.z,.02),'can settles on ground');
     const moved=()=>[...FlipSites.nearby()].find(o=>o.id===b.id);
     ok(moved()&&moved()===moved()&&moved().initial===b.fill,'can can be picked up with remaining liquid');
     return {...present(),end:point(b)}
   },
   shoe(){
     reset();const id='curb-side--123';
     const drinks=city.inspect().drinks,can={id,x,y,z,kind:'can',key:-123};
     drinks.push(can);BottleFlip.sites(drinks);
     stand(x,y,z+.12,0);
     try{
       tap('Space');stepGame(.21);
       ok(!player.ground&&player.y>y+.4&&!S.states.get('city/'+id)?.flat,'jump clears can');
       stepGame(.92);
       ok(player.ground,'jump returns to ground')
     }finally{
       const i=drinks.indexOf(can);if(i>=0)drinks.splice(i,1)
     }
     const b=S.states.get('city/'+id);
     ok(b?.flat&&b.rest&&!b.fill,'stepping on can');
     nearBall(b);run(26);F();run(29);draw();
     const k=S.states.get(b.id);
     ok(k.flat&&!k.vy&&k.vz<0&&abs(k.y-y-.022)<.014,'flat can ground contact '+JSON.stringify(point(k)));
     return {...present(),flat:point(k)}
   },
   table(){
     setup('tea');
     const e=nearestStop(),q=FlipSites.lane(p);last=p;
     ok(scene.tiles&&!scene.full&&e===p&&BottleFlip.aimed(p),'aim bottle on mahjong table '+JSON.stringify([scene.tiles,scene.full,e?.kind,BottleFlip.aimed(p),p.id,present()]));
     const a=player.a;player.a-=.51;draw();
     ok(nearestStop()?.streetScene===scene,'table E when looking away '+JSON.stringify([present(),BottleFlip.aimed(p),scene.people.map(n=>n.courtSit),city.near()?.kind]));
     scene.full=true;draw();
     ok(nearestStop()?.kind!=='flip'&&nearestStop()?.streetScene!==scene,'no passive full-table hint');
     player.a=a;draw();ok(nearestStop()===p,'full table aimed');
     scene.full=false;draw();last=p;
     return {...present(),turn:q?.turn,a:q?.a}
   },
   ready(){
     const a=player.a,lx=player.x,lz=player.z;
     take();
     ok(cur().kind==='lime'&&cur().lane.turn&&a!==player.a,'real turn away from blocked throw '+[a,player.a,cur().kind]);
     ok(hypot(player.x-lx,player.z-lz)<.04,'turned without teleport');
     return {...snap(),angle:player.a-a}
   },
   cap(){
     hold(28/120);release(1.87);
     const q=snap(),b=cur()?.body,lines=[...document.querySelectorAll('.streetCheer:not([hidden])')].map(e=>e.textContent);
     ok(b?.inverted&&b.stood&&q.hint==='卧槽，成功了'&&!$('flipCap').hidden,'cap '+JSON.stringify(q));
     ok(lines.length>=2&&lines.includes('还能这样？')&&lines.includes('天啊，太牛逼了！'),'onlookers '+JSON.stringify(lines));
     const boxes=['flipSay','flipCap','flipThrow','flipSip','flipBack'].map(id=>$(id)).filter(el=>el&&!el.hidden)
       .map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height);
     const through=[];
     for(const label of document.querySelectorAll('#streetVoice:not([hidden]),.streetCheer:not([hidden])')){
       const r=label.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5);
       ok(hit&&getComputedStyle(label).pointerEvents==='none'&&!label.contains(hit),'cap cheer captures pointer');
       ok(boxes.every(b=>b.left>=r.right||b.right<=r.left||b.top>=r.bottom||b.bottom<=r.top),'cap cheer covers another label or button');
       boxes.push(r);through.push(hit.id||hit.tagName)
     }
     return {...q,lines,through}
   },
   pitch(){
     reset();const field=fieldPlay[0];
     nearBall(field.b,0,1.18,-.11);stepGame(.18);
     ok(pick()==='field/0','field 0 kick '+JSON.stringify(present()));
     const spares=[...S.loose.keys()].filter(id=>id.startsWith('pitch/0/'));
     ok(spares.length===2,'missing sideline balls '+spares);
     const b=F();run(5);
     ok(b.vz<0&&b.y>.15,'low chip on pitch '+point(b));
     nearBall(b,0,.9,-.1);run(18);
     stand(b.x,y,b.z+.91,0,-.03);draw();const follow=F();draw();
     ok(follow!==b&&follow.y>y+.3&&follow.vz<0&&field.tries>=2,'in-air follow-up '+JSON.stringify([point(follow),field.tries]));
     return {...present(),volley:point(follow),spares}
   },
   goal(){
     reset();
     const field=fieldPlay[1],start=field.scored;
     const end=field.ends[0],a=atan2(end.x-field.x,field.z-end.z);
     nearBall(field.b,a,1.19,-.08);stepGame(.24);
     ok(nearPitchBall()===field,'existing centre shot');
     if(handset)click('mobTalk');else tap('KeyE');
     const b=S.activePitch(field);ok(!!b,'E shoots the centre ball');
     run(480);draw();
     ok(field.scored===start+1&&field.b.reset>0&&guard.goals,'goal not counted '+JSON.stringify([point(b),field.scored,field.L,field.b.reset]));
     return {...present(),goal:round2(field.L),scored:field.scored}
   },
   arena(){
     reset();const venue=CDPlaces.marks.find(d=>d.id===1607);
     stand(venue.x,.108,venue.z+1.33,0,-.48);stepGame(.34);draw();
     const list=[...S.loose.values()].filter(o=>o.id.startsWith('pitch/9/')).map(point);
     ok(list.length>=4&&pick()==='pitch/9/0','stadium '+JSON.stringify([venue.x,venue.z,present(),list]));
     return {...present(),list}
   },
   hand(){
     const id=pick();ok(id,'football still in reach');
     const shots=guard.shots;
     beltPick(4,true,false,'fist');cool=0;useAt(W*.5,H*.5,false);
     const b=S.states.get(id);run(7);draw();
     ok(b&&b.vz<0&&guard.shots===shots&&!handFire&&!fireKey,'left fist only '+JSON.stringify([guard.slot,tool,point(b),gate]));
     return {...present(),fist:point(b)}
   },
   rider(){
     reset();
     S.ball('park/10/10',x,z,y);
     rider={...(crowd.find(q=>q.courier&&!q.gathering)||crowd[0]),id:97017,index:97017,type:'citizen',x,y,z:z-4.1,a:0,role:6,courier:true,carry:2,phoneAt:sim,
       wait:3,dead:false,swim:false,speed:0,onTrike:false,streetTask:null,streetDown:null,pooled:false,guest:false,
       streetKickUntil:0,panic:0,gathering:null,variant:0,down:0,seated:false,angry:false,step:0,strike:0,pose:'phone',
       work:false,card:0,palette:0xfcb834,wave:0,follow:null,look:0,courtSit:false,streetPeer:false,rn:null,tilt:0};
     crowd.push(rider);
     nearBall({x,y,z});const b=F();const wait=rider.wait;
     for(let i=0;i<90&&!b.returns;i++)run(1);
     ok(b.returns===1&&b.vz>0&&rider.streetKickUntil>sim&&rider.wait===wait,'rider pass '+JSON.stringify([point(b),city.npcs.canKick(rider)]));
     const start=point(b);player.p=-.23;run(11);draw();
     ok(wantsPhone(rider)&&rider.streetKickUntil>sim,'no upper body interruption during return');
     let minD=40;for(let i=0;i<135;i++){run(1);minD=min(minD,blip(b,player))}
     ok(minD<1.5,'pass within foot reach '+minD);return {...present(),start,miss:round2(minD)}
   },
   bays(){
     reset();stand(-194.4,.04,174.8,-2.83,-.31);stepGame(1.63);
     const {campus,bay}=window.bikeCheck;
     const old=cars.filter(c=>c.originRack&&hypot(c.x+175.63,c.z-177.3)<3);
     const ready=campus.map(b=>b.rows.filter(q=>cars.some(c=>!c.dead&&c.originRack===q.id&&blip(c,q)<.22)).length);
     function safe(row){
       return [-.72,0,.72].every(d=>{
         const X=row.x+d*sin(row.a),Z=row.z-d*cos(row.a);
         return abs(groundAt(X,Z,.4))<.15&&!obAt(X,.06,Z,.405,1.42,.18)&&!overWater(X,Z)
       })
     }
     const open=(x,z)=>bay('cb.test',x,z,-HPI,5,2).rows.every(safe)&&
       Array.from({length:15},(_,i)=>z-3.5+i*.5).every(v=>!obAt(x+1.65,.08,v,.37,1.79,.15));
     const rack=campus[0],options=[];
     for(const X of [-196.18,-196.47,-195.55])for(let i=0;i<=32;i++)for(const s of i?[1,-1]:[1]){
       const Z=177.3+i*.5*s;if(open(X,Z))options.push([X,Z])
     }
     draw();
     ok(ready[0]===5&&!old.length&&open(rack.x,rack.z),'D4 bay '+JSON.stringify([ready,old.length,options.slice(0,5)]));
     ok(rack.rows.every(q=>q.x-.87>-197.8&&q.x+.87<-195),'clear of travel lane and 1.7m walkway');
     return {...present(),ready,old:old.length,bays:campus.map(b=>[b.x,b.z,b.rows.every(safe)])}
   },
   bike(){
     const q=window.bikeCheck.campus[0].rows[2];
     stand(q.x+1.58,.088,q.z,-HPI,-.38);stepGame(.13);closestActors();draw();
     const c=boardingTarget();
     ok(c?.originRack===q.id&&!pick(),'Boarding remains available at bike '+JSON.stringify([c?.originRack,q.id,present()]));
     if(!handset){draw();tap('Key'+SceneKeys.label('ride','F'))}else click('mobBoard');
     stepGame(.39);
     ok(vehicle===c&&c.style===15,'borrow bicycle from the roadside');
     const start=[c.x,c.z];pressed.add('KeyW');stepGame(1.1);pressed.delete('KeyW');stepGame(.28);
     const distance=hypot(c.x-start[0],c.z-start[1]);
     if(!handset){draw();tap('Key'+SceneKeys.label('ride','F'))}else click('mobBoard');
     stepGame(.35);draw();
     ok(distance>.8&&!vehicle,'ride and dismount '+distance);
     return {...present(),distance:round2(distance),id:c.originRack}
   },
   loose(){
     reset();const pts=[];
     for(const q of [[310,113],[-214,662],[1030,195],[-382,220],[-640,90],[1422,100]]){
       stand(q[0],0,q[1],0);run(1);
       const loose=[...S.loose.values()].filter(b=>b.id.startsWith('park/'));
       if(loose.length)pts.push(point(loose[0]))
     }
     ok(pts.length>1,'missing scattered balls '+JSON.stringify(pts));return {...present(),pts}
   }
 };
 return function runStage(name){
   try{return {test:name,...cases[name]()}}
   catch(error){return {FAIL:name,why:String(error),where:error.stack.slice(0,223),...present()}}
 }
}
export function kickFixture(code){
 const fixture=code.replace('const SharedBikes=(()=>{','const SharedBikes=(()=>{window.bikeCheck={get campus(){return campus},bay};')
   .replace('MarketMoves.open(o,lease);','if(at.testKind)lease.age=20;MarketMoves.open(o,lease);')
   .replace("if(at.parkTea)kind='tea';","if(at.parkTea)kind='tea'; if(at.testKind)kind=at.testKind;")
   .replace('if(o.tiles){o.full=unit(key+6143)<.42;', "if(at.testKind==='tea')o.tiles=true;if(o.tiles){o.full=at.testKind?false:unit(key+6143)<.42;")
   .replace('return {tick,draw,reset,cheer,near,use,market:',`return {
     stageQA(at){const o=sceneAt(at,'sun');o.bottle.kind=at.testKind==='tea'?'lime':'can';groups.push(o);StreetImpacts.mount(o,2,furnishings,disperse);publish();return o},
     dropQA(o){StreetImpacts.unmount(o);const i=groups.indexOf(o);if(i>=0)groups.splice(i,1);publish()},
     tick,draw,reset,cheer,near,use,market:`)
   .replace('window.bp={init','window.bp={kick:('+kickStage.toString()+')(),init');
 for(const hook of ['window.bikeCheck=','if(at.testKind)lease.age','o.full=at.testKind','if(at.testKind)kind=at.testKind','stageQA(at){'])
   if(!fixture.includes(hook))throw Error('Missing private fixture hook '+hook);
 return fixture
}
export const kickCases=['mat','kick','shoe','table','ready','cap','pitch','arena','hand','rider','loose','bays','bike','goal'];
