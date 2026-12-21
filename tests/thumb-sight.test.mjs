// Run the same gesture handlers as WebView2 against an exact pointer clock.
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
const source=file=>readFileSync(new URL('../src/input/'+file+'.js',import.meta.url),'utf8');
const slice=(file,start,end)=>{
  const js=source(file),a=js.indexOf(start),b=js.indexOf(end,a);
  assert.ok(a>=0&&b>a,file);return js.slice(a,b)
};
const script=[slice('pointer-lock','let touchSightUntil=','function syncLook()'),
  slice('mouse-camera','function pan(','function useMouseLayout('),source('thumb-sight'),
  slice('mobile-controls','function hold(',"hold('leap'")].join('\n');

function fixture(){
 let t=1000;
 const button=()=>({
   hidden:false,style:{},lastElementChild:{},classList:{contains:()=>false},
   setAttribute(k,v){this[k]=v},setPointerCapture(n){this.capture=n},
   hasPointerCapture(n){return this.capture===n},releasePointerCapture(){this.capture=null}
 });
 const el={aimTouch:button(),fireTouch:button(),cross:button(),mobileTip:button()};
 const c={
   touchUI:true,mouseMode:false,padActive:false,gate:null,paused:false,hudPause:false,freeCursor:false,viewer:null,mutedUI:false,
   aiming:false,handFire:false,placeLatch:false,director:null,vehicle:null,race:null,guard:{},player:{a:0,p:0},shootout:null,
   Arena:{live:true},ArenaFlight:{airborne:false},Online:{active:true,connected:true,me:{hp:80}},Leisure:{current:()=>false},
   Takeover:{active:()=>false},Subway:{active:()=>false},tool:0,isPlacing:g=>g?.slot===5,window:{parkLanguage:{en:false}},
   $:id=>el[id],performance:{now:()=>t},W:800,H:420,bootSound(){},viewChanged:false,viewCamera(){c.viewChanged=false},
   sensitivity:1,clamp:(x,a,b)=>Math.min(b,Math.max(a,x)),pressed:new Set(),RoadTouch:{wheel:false},stick:button(),
   shots:0,useAt(x,y){assert.equal(x,400);assert.equal(y,210);c.shots++;c.afterShot()}
 };
 runInNewContext(script,c);
 const step=ms=>{t+=ms;c.syncSight()};
 const send=(op,id=1,x=0,y=0,btn=el.aimTouch)=>{
   const e={type:op,pointerId:id,button:0,clientX:x+100,clientY:y+80,preventDefault(){}};
   btn['on'+op](e)
 };
 step(0);
 return {c,el,step,send,tap(){send('pointerdown');send('pointerup')},fire(op){send(op,2,0,0,el.fireTouch)}}
}

test('tap toggles, drag and long holds are momentary and do not fire',()=>{
 const {c,el,step,tap,send}=fixture();
 const b=el.aimTouch;
 assert.ok(!b.hidden&&el.cross.hidden);
 send('pointerdown');step(309);send('pointerup',1,3,-2);step(3700);
 assert.ok(c.aiming&&!el.cross.hidden&&b['aria-pressed']==='true'&&c.player.a===0);
 tap();assert.ok(!c.aiming&&el.cross.hidden);
 send('pointerdown');step(310);send('pointerup');assert.ok(!c.aiming);
 tap();send('pointerdown');send('pointermove',1,121,-40);
 const yaw=c.player.a;assert.ok(yaw>.3&&c.player.p>.1);
 send('pointerup',8,50,5);assert.ok(c.aiming);
 send('pointerup',1,121,-40);assert.ok(!c.aiming&&el.cross.hidden&&c.player.a===yaw);
 send('pointerdown');send('pointerup',1,25,3);
 assert.ok(!c.aiming&&c.player.a>yaw,'coalesced drag');
 for(const op of ['pointercancel','lostpointercapture']){
   send('pointerdown');send(op);assert.ok(!c.aiming&&el.cross.hidden)
 }
 assert.equal(c.shots,0)
});

test('the six-pixel boundary is stable and accessibility clicks cannot double-fire a tap',()=>{
 const {c,el,send}=fixture();
 const btn=el.aimTouch;
 send('pointerdown');send('pointermove',1,5.999,0);send('pointerup',1,5.999,0);
 assert.ok(c.aiming&&c.player.a===0);
 btn.onclick({pointerType:'touch',detail:1,preventDefault(){}});
 assert.ok(c.aiming);
 btn.onclick({detail:0,preventDefault(){}});assert.ok(!c.aiming);
 send('pointerdown');send('pointermove',1,6,0);send('pointerup',1,6,0);
 assert.ok(!c.aiming&&c.player.a>0&&el.cross.hidden&&c.shots===0)
});

test('right fire and left sight can lift in either order and keep the last accepted shot for 3000 ms',()=>{
 const {c,el,step,tap,send,fire}=fixture();
 tap();fire('pointerdown');fire('pointerup');step(3200);
 assert.ok(c.aiming&&!c.handFire&&!el.cross.hidden);tap();assert.ok(el.cross.hidden);
 for(const aimFirst of [true,false]){
   send('pointerdown');send('pointermove',1,92,41);fire('pointerdown');
   assert.ok(c.handFire&&c.aiming&&!c.viewChanged);
   const up=()=>send('pointerup',1,92,41);
   if(aimFirst){up();assert.ok(c.handFire&&c.aiming);fire('pointerup')}
   else{fire('pointerup');assert.ok(!c.handFire&&c.aiming);up()}
   assert.ok(!c.aiming&&!c.handFire&&!el.cross.hidden);step(2999);assert.ok(!el.cross.hidden);
   step(1);assert.ok(el.cross.hidden)
 }
 assert.equal(c.shots,3)
});

test('scene, input and activity transitions clear the left pointer without a queued toggle',()=>{
 for(const state of [{gate:'phone'},{gate:'pause'},{player:{stool:{}}},{director:{}},{paused:true},
   {vehicle:{style:35}},{race:{}},{tool:2},{guard:{slot:5}},{shootout:{}},{mutedUI:true},{padActive:true},
   {mouseMode:true},{Online:{active:true,connected:false}},{Online:{arena:true,me:{hp:1}},ArenaFlight:{airborne:true}}]){
   const {c,el,step,send}=fixture();const old=Object.fromEntries(Object.keys(state).map(k=>[k,c[k]]));
   send('pointerdown');assert.ok(c.aiming&&el.aimTouch.capture===1);
   Object.assign(c,state);step(10);assert.ok(!c.aiming&&el.aimTouch.hidden&&el.cross.hidden&&el.aimTouch.capture===null);
   Object.assign(c,old);step(30);send('pointerup');assert.ok(!c.aiming&&!el.aimTouch.hidden&&el.cross.hidden)
 }
 const {c,el,tap,step}=fixture();
 tap();c.clearButtons();step(5);assert.ok(!c.aiming&&el.cross.hidden);
 c.Online.arena=true;step(15);tap();assert.ok(c.aiming);
 c.padActive=true;step(40);c.setAim(true);assert.ok(c.aiming&&el.aimTouch.hidden&&!el.cross.hidden)
});
