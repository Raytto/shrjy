import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';

const source=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const game=source('src/gameplay/phone-tower/model.js');
const physics=Function(game+'\nreturn SkyPhysics')();
const {create,advance,release,support,H,G}=physics;
const backdrop=source('src/gameplay/phone-tower/sky.js');
const zone=Function(backdrop+'\nreturn n=>skyStops[skyZone(n)].slice(1,3)')();
const host=source('hosting/sky-stack.js');
const factory=localStorage=>Function('localStorage',host+'\nreturn createSkyStackRecords()')(localStorage);
const close=(v,t,eps=1e-8)=>assert(Math.abs(v-t)<eps, v+' != '+t);

function until(g,done,hz=60,limit=5){
 for(let i=0;i<limit*hz&&!done(g);i++)advance(g,1/hz);
 assert(done(g),g.phase+' after '+g.height)
}
function place(g,offset,hz=60){
 until(g,s=>s.phase==='swing'&&Math.abs(s.hook.landing-s.hook.base-offset)<(offset===0?s.hook.tolerance:.017),hz);
 const n=g.height;
 assert.equal(release(g),true);assert.equal(release(g),false);
 until(g,s=>s.phase!=='fall',hz);
 return g.height===n+1
}
test('tapping unlatches exactly once and retains pendulum velocity during a ballistic fall',()=>{
 const events=[],g=create(x=>events.push(x));
 for(let i=0;i<4;i++)advance(g,.1);
 const {x,y,vx,vy,drag,landing}=g.hook;
 assert(vx>0);assert(vy<0);assert(landing>x+.1);
 assert(release(g));assert(!release(g));
 advance(g,.1);
 close(g.payload.x,x+vx*(1-Math.exp(-drag*.1))/drag);
 close(g.payload.y,y+vy*.1-G*.005);
 assert.deepEqual(events,['drop']);
 until(g,s=>s.phase==='settle');
 assert.deepEqual(events,['drop','land']);
 assert(!release(g));
 assert.equal(g.height,1);assert.equal(g.blocks[0].y,H/2)
});
test('a correct catch is stable through every altitude, even with coarse display frames',()=>{
 let expected;
 for(const hz of [20,30,60,120]){
   const g=create(),first={...g.hook};
   for(let i=0;i<100;i++){
      assert(place(g,0,hz));
      assert.equal(g.peak,i+1);assert.equal(g.combo,g.height);
      assert.equal(g.blocks.at(-1).x,0);
      close(g.blocks.at(-1).y,(i+.5)*H);
      assert.equal(g.last.bonus,75+25*Math.min(11,i));
      assert(g.last.margin>.49)
   }
   assert(g.hook.tolerance<first.tolerance*.5);
   assert(g.hook.length<first.length&&g.hook.gap>first.gap);
   assert.equal(g.score,expected??g.score);expected=g.score
 }
 assert.deepEqual([0,7,8,16,17,28,29,43,44,200].map(n=>zone(n)[0]),
   ['街角','街角','高空','高空','云海','云海','星空','星空','行星','行星'])
});
test('the introductory swing cannot miss the foundation, an off-centre roof resets only the live chain',()=>{
 for(let i=0;i<88;i++){
   const g=create();
   for(let j=0;j<i;j++)advance(g,.03);
   assert(release(g));until(g,s=>s.phase!=='fall');assert.equal(g.height,1)
 }
 const g=create();assert(place(g,0));assert(place(g,0));
 const score=g.score;assert(place(g,.25,120));assert.equal(g.combo,0);assert.equal(g.peak,2);
 assert.equal(g.last.bonus,0);assert.equal(g.score-score,108);
 assert(place(g,0));assert.equal(g.combo,1);assert.equal(g.peak,2)
});
test('support uses area of contact and the combined mass above every seam, symmetrically',()=>{
 const stack=(...xs)=>support(xs.map(x=>({x})));
 assert.equal(stack(0,.35,0).joint,-1);
 for(const sign of [-1,1]){
   const at=(...xs)=>stack(...xs.map(x=>sign*x));
   assert.equal(at(0,.499).joint,-1);assert.equal(at(0,.501).joint,1);
   assert.equal(at(0,1.1).miss,true);
   const fail=at(0,.4,.8);
   assert.equal(fail.joint,1);assert.equal(fail.side,sign);assert.equal(fail.miss,false);
   close(fail.center,sign*.6);close(fail.edge,.5*sign);
   assert.equal(at(.65,.99).joint,0)
 }
});
test('top-heavy structure rotates around the failed seam, separates and settles without scoring the failed floor',()=>{
 const events=[],g=create(x=>events.push(x));assert(place(g,0));assert(place(g,.39,120));
 const score=g.score;assert(!place(g,.39,120));
 assert.equal(g.reason,'weight');assert.equal(g.phase,'tip');
 assert.equal(g.fall.length,2);assert.equal(g.blocks.length,1);assert.equal(g.fault.joint,1);
 advance(g,.1);assert(g.tip.angle>0);assert(g.fall[1].vx>g.fall[0].vx);
 until(g,s=>s.phase==='debris');until(g,s=>s.phase==='over');
 assert.equal(g.score,score);assert.equal(g.height,2);assert(!release(g));
 assert.equal(events.at(-1),'over');assert.equal(events.filter(x=>x==='tilt').length,1);
 assert(g.fall.every(b=>[b.x,b.y,b.angle].every(Number.isFinite)&&b.y>-.55));
 const before=JSON.stringify(g);advance(g,.12);assert.equal(JSON.stringify(g),before)
});
test('a genuine miss falls free after the harder hooks reach orbital heights',()=>{
 const g=create();for(let n=0;n<48;n++)assert(place(g,0));
 until(g,s=>s.phase==='swing');assert(Math.abs(g.hook.x)>1);assert(release(g));
 until(g,s=>s.phase!=='fall');assert.equal(g.phase,'debris');assert.equal(g.reason,'miss');
 assert.equal(g.blocks.length,48);assert.equal(g.fall.length,1);assert(g.fall[0].vy<0)
});
test('each landing preview agrees with full joint-by-joint support, including a leaning tower',()=>{
 const inspect=g=>{
   until(g,s=>s.phase==='swing');
   let safe=0,unsafe=0;
   for(let i=0;i<300;i++){
     const h=g.hook,trial=support([...g.blocks,{x:h.rest}]);
     assert.equal(h.safe,trial.joint<0);
     if(h.safe)safe++;else unsafe++;
     advance(g,1/120)
   }
   return {safe,unsafe}
 };
 for(const sign of [-1,1]){
   const g=create();assert.equal(inspect(g).unsafe,0);
   assert(place(g,0,120));assert(place(g,sign*.34,120));
   const straddle=inspect(g);assert(straddle.safe&&straddle.unsafe);
   assert(place(g,sign*.29,120));
   until(g,s=>s.phase==='swing');assert.equal(g.hook.correct,-sign);
   const leaning=inspect(g);assert(leaning.safe&&leaning.unsafe);
   assert(place(g,-sign*.31,120));until(g,s=>s.phase==='swing');
   assert.equal(g.hook.correct,0)
 }
});
test('pause and invalid time deltas cannot release floors, change gravity or skip a stage',()=>{
 const g=create();advance(g,.03);g.paused=true;
 const before=JSON.stringify(g);assert(!release(g));advance(g,300);
 assert.equal(JSON.stringify(g),before);g.paused=false;
 const t=g.clock;for(const dt of [0,-1,Infinity,NaN])advance(g,dt);close(t,g.clock);
 advance(g,300);assert(g.clock-t<=.126);
 assert(release(g));g.paused=true;const pos=g.payload.y;advance(g,.1);assert.equal(g.payload.y,pos)
});
test('hosted local records are independent by owner and metric, tolerate unavailable storage and never issue room commands',()=>{
 const rows=new Map();
 const storage={getItem:k=>rows.get(k),setItem:(k,v)=>rows.set(k,v)};
 const p=factory(storage),z={score:0,height:0,combo:0};
 const a={score:970,height:6,combo:3},b={score:802,height:7,combo:1};
 assert.deepEqual(p.read('solo'),z);
 assert.deepEqual(p.save('player:123',a),a);
 assert.deepEqual(p.save('player:123',b),{...a,height:7});
 assert.deepEqual(factory(storage).read('player:123'),{...a,height:7});
 assert.deepEqual(p.read('solo'),z);assert.deepEqual(p.read('player:456'),z);
 assert.deepEqual(p.save('solo',b),b);assert.equal(rows.size,2);
 for(const bad of ['player:','player:a/b','',null,'solo ','player:'+'1'.repeat(101)])assert.equal(p.save(bad,a),null);
 assert.equal(rows.size,2);
 rows.set('shrjy.skystack.v1.solo','{broken');
 assert.deepEqual(p.read('solo'),z);
 assert.deepEqual(p.save('solo',{score:-1,height:NaN,combo:'7'}),z);
 const locked=factory({getItem(){throw Error()},setItem(){throw Error()}});
 assert.deepEqual(locked.read('solo'),z);assert.equal(locked.save('solo',a),null);
 assert.doesNotMatch(host,/fetch\s*\(|WebSocket|navigator\.|XMLHttpRequest|\.send\(/)
});

// Exercise the actual frame scheduler, phone entry, handlers and cleanup in
// isolation. The WebView test additionally uses the real canvas and DOM.
function application(){
 const browser=new EventTarget(),doc=new EventTarget(),frames=new Map(),tones=[];
 browser.parkViewport={blocked:false};browser.parkLanguage={en:false};
 doc.hidden=false;
 const stub=()=>({textContent:'',hidden:false,disabled:false,dataset:{},isConnected:true,
   focus(){doc.activeElement=this},setAttribute(k,v){this[k]=v},click(){if(!this.disabled)this.onclick?.({})}});
 let token=0,root,el,observing=0;
 const handlers={
   me:null,solo:{id:'solo'},phone(label,html){
     root=stub();el={};
     for(const match of html.matchAll(/\bid="(sky-[a-z]+)"/g))el[match[1]]=Object.assign(stub(),{id:match[1]});
     root.querySelectorAll=()=>Object.values(el);root.querySelector=()=>stub();
     root.contains=n=>Object.values(el).includes(n);
     return {querySelector:()=>root}
   },
   home(){app.leave()}
 };
 class Observer{
   observe(){observing++}
   disconnect(){observing--}
 }
 const scope={window:browser,document:doc,Online:handlers,ResizeObserver:Observer,
   requestAnimationFrame(fn){frames.set(++token,fn);return token},
   cancelAnimationFrame(k){frames.delete(k)},
   soundOn:true,bootSound(){},tone(f){tones.push(f)},hiss(){},gate:'phone',padActive:false,touchUI:false,
   skyIllustration:()=>({resize(){},paint(){}})};
 const panel=source('src/gameplay/phone-tower/panel.js');
 const app=Function(...Object.keys(scope),game+'\n'+backdrop+'\n'+panel+'\nreturn {open,leave,key,get state(){return current}}')(...Object.values(scope));
 function frame(){
   assert.equal(frames.size,1);const [[k,fn]]=frames;frames.delete(k);fn(app.state.tick+50)
 }
 return {app,doc,browser,frames,handlers,frame,tones,get el(){return el},get observing(){return observing}}
}
test('real phone handlers admit one click, consume game keys, pause, restore and leave no live callbacks',()=>{
 const s=application(),a=s.app;
 assert.equal(a.key({code:'Space'}),false);a.open();
 assert.equal(s.frames.size,1);assert.equal(s.observing,1);
 const g=a.state.g;
 for(const code of ['Escape','KeyP','Tab'])assert.equal(a.key({code}),false);
 for(const code of ['KeyW','KeyX','Digit7','ArrowRight'])assert.equal(a.key({code}),true);
 assert.equal(a.key({code:'Space',repeat:true}),true);assert.equal(g.phase,'swing');
 const drop=s.el['sky-drop'];
 drop.onpointerdown({button:2,isPrimary:true});drop.onpointerdown({button:0,isPrimary:false});
 assert.equal(g.phase,'swing');
 let stopped=false;drop.onpointerdown({button:0,isPrimary:true,preventDefault(){stopped=true}});
 assert(stopped);assert.equal(g.phase,'fall');
 assert.equal(a.key({code:'Space'}),true);s.frame();assert.equal(g.phase,'fall');
 assert.equal(s.tones.length,1);
 s.doc.hidden=true;s.doc.dispatchEvent(new Event('visibilitychange'));assert(g.paused);assert(!s.frames.size);
 s.doc.hidden=false;s.doc.dispatchEvent(new Event('visibilitychange'));assert(g.paused);
 assert(a.key({code:'Enter'}));s.frame();assert(!g.paused);
 const t=g.clock;a.leave();a.leave();assert.equal(s.observing,0);assert.equal(s.frames.size,0);
 assert.equal(a.state,null);assert.equal(a.key({code:'KeyK'}),false);
 a.open();assert.equal(a.state.g,g);assert(g.paused);assert.equal(t,g.clock);assert.equal(s.frames.size,0);
 assert(a.key({code:'KeyK'}));for(let i=0;i<16;i++)s.frame();
 assert.equal(g.height,1);assert.equal(g.phase,'swing');assert(s.tones.length>=2);
 s.el['sky-drop'].onclick({detail:1,pointerType:'touch'});assert.equal(g.phase,'swing');
 drop.click();assert.equal(g.phase,'swing','closed app must not act on a new instance');
 s.browser.parkViewport.blocked=true;s.browser.dispatchEvent(new Event('park-viewport'));
 assert(g.paused);assert.equal(s.frames.size,0);
 s.browser.parkViewport.blocked=false;s.browser.dispatchEvent(new Event('park-viewport'));
 s.el['sky-again'].click();assert.equal(a.state.g.height,0);assert.equal(a.state.best.height,1);
 a.leave();assert.equal(s.observing,0);assert.equal(s.frames.size,0)
});
test('changing player does not resume a different profile or expose its local best',()=>{
 const s=application(),a=s.app;
 s.handlers.solo=null;a.open();assert.equal(a.state,null);
 s.handlers.me={id:'primary'};a.open();s.el['sky-drop'].click();
 for(let i=0;i<16;i++)s.frame();
 assert.equal(a.state.best.height,1);const score=a.state.best.score;
 s.handlers.me={id:'guest'};s.frame();assert.equal(a.state,null);assert.equal(s.frames.size,0);
 s.browser.parkLanguage.en=true;a.open();assert.equal(a.state.g.height,0);
 assert.equal(a.state.best.score,0);assert.equal(s.el['sky-zone'].textContent,'City');
 a.leave();s.handlers.me={id:'primary'};a.open();assert.equal(a.state.best.score,score);
 assert.equal(a.state.g.height,0);a.leave()
});
test('a forced sign-out while paused retires stale buttons and observers before they can resume',()=>{
 const s=application(),a=s.app;s.handlers.solo=null;s.handlers.me={id:'original'};a.open();
 s.el['sky-drop'].click();s.frame();s.el['sky-pause'].click();
 assert(a.state.g.paused);assert.equal(s.frames.size,0);
 const old=s.el['sky-go'];
 s.handlers.me=null;old.click();
 assert.equal(s.observing,0);assert.equal(a.state,null);assert.equal(s.frames.size,0);
 s.handlers.me={id:'other'};a.open();assert(!a.state.g.paused);assert.equal(a.state.g.height,0);
 old.click();assert.equal(s.frames.size,1);
 a.state.root.isConnected=false;s.doc.dispatchEvent(new Event('visibilitychange'));
 assert.equal(s.frames.size,0);assert.equal(s.observing,0)
});
