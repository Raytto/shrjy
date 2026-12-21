// Deterministic checks for the deadline between a phone click and the next
// painted page. The WebView2 fixture verifies the real controls and layout.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=readFileSync(new URL('../src/online/mail-guide.js',import.meta.url),'utf8');
function guide(){
 let now=0,seq=0,overlay=null;
 const timers=new Map(),frames=new Map(),listeners=[];
 const win={addEventListener(type,handler,{signal}){listeners.push({type,handler,signal})}};
 const event=(type,target,extra={})=>{
   for(const row of [...listeners])if(row.type===type&&!row.signal.aborted)row.handler({target,button:0,...extra})
 };
 const controls=new Map(),content={querySelector(selector){return controls.get(selector)}};
 function control(selector){
   const tile={isConnected:true,focused:false,inert:false,marked:false,
     setAttribute(){this.marked=true},removeAttribute(){this.marked=false},
     closest(){return this.inert},scrollIntoView(){},focus(){this.focused=true},
     contains(el){return this===el},click(){assert.fail('A guide cannot activate its own target')},
     getBoundingClientRect(){return {left:12,top:42,width:44,height:40,bottom:82,right:56}}};
   controls.set(selector,tile);return tile
 }
 function advance(ms){
   now+=ms;
   for(const [id,task] of [...timers])if(task.due<=now){timers.delete(id);task.fn()}
 }
 function paint(){
   for(const [id,fn] of [...frames]){frames.delete(id);fn()}
 }
 const ctx={window:win,gate:'phone',AbortController,padActive:true,me:{},innerWidth:560,innerHeight:320,
   document:{hidden:false,body:{append(el){overlay=el}},createElement:()=>({
     style:{setProperty(){}},dataset:{},setAttribute(){},remove(){if(this===overlay)overlay=null}
   })},
   performance:{now:()=>now},showPhoneApp:()=>true,$:id=>id==='onContent'?content:null,
   setTimeout(fn,ms){timers.set(++seq,{due:now+ms,fn});return seq},clearTimeout(id){timers.delete(id)},
   requestAnimationFrame(fn){frames.set(++seq,fn);return seq},cancelAnimationFrame(id){frames.delete(id)}
 };
 const api=runInNewContext(source+'\nmailGuide',ctx);
 const work=control('.ios-home [data-app="work"]');
 const child=id=>control('#iosDrawer[data-folder="work"] [data-app="'+id+'"]');
 const live=()=>({step:overlay?.dataset.step,timers:timers.size,frames:frames.size});
 return {api,win,event,advance,paint,work,control,child,live,ctx,marker:()=>overlay}
}
const gone={step:undefined,timers:0,frames:0};
test('the arrow tracks a late folder scale frame and releases the animation callback on cancellation',()=>{
 for(const cancel of [false,true]){
   const {api,work,child,paint,live,marker,event}=guide();
   const childButton=child('sell'),motion={animationName:'ios-zoom',playState:'running'};
   const folder={getAnimations:()=>[motion]},rect={left:42,top:60,width:41,height:42,bottom:102,right:83};
   childButton.closest=s=>s==='.ios-folder-grid'?folder:null;
   childButton.getBoundingClientRect=()=>rect;
   api.start('sell');event('click',work);paint();
   assert.equal(marker().style.left,'38px');assert.equal(live().frames,1);
   rect.left=51;paint();assert.equal(marker().style.left,'47px');
   if(!cancel){
     motion.playState='finished';rect.left=63;paint();
     assert.equal(marker().style.left,'59px');assert.equal(live().frames,0)
   }
   event('wheel',{});paint();assert.deepEqual(live(),gone)
 }
});
test('an inert tile cannot cancel a delayed frame, even if the following app replaces the folder',()=>{
 const {api,event,advance,paint,work,child,control,live}=guide();
 api.start('sell');
 assert(work.marked&&work.focused);
 event('click',work);work.inert=true;
 const sell=child('sell');
 advance(230);
 assert.deepEqual(live(),{step:undefined,timers:0,frames:1});
 paint();assert.equal(live().step,2);assert(sell.marked&&!work.marked);
 event('click',sell);sell.isConnected=false;
 advance(230);paint();
 const dial=control('#lifeDialNext,#lifeBatch');
 advance(65);assert.equal(live().step,3);assert(dial.marked&&!sell.marked);
 event('click',dial);assert.deepEqual(live(),gone);assert(!dial.marked)
});
test('an unrelated input or cancellation is honored even between pages',()=>{
 for(const between of [false,true])for(const input of ['pointerdown','pointercancel','click','Escape','blur','wheel']){
   const {api,event,work,win,live,paint,advance,child}=guide();
   api.start('takeout');
   if(between)event('click',work);
   child('takeout');
   if(input==='Escape')event('keydown',work,{key:'Escape'});
   else event(input,input==='blur'?win:{});
   advance(230);paint();
   assert.deepEqual(live(),gone,input+' between='+between);assert(!work.marked)
 }
});
test('the hint stops on departure, a hidden tab, an unrelated page or expiry',()=>{
 for(const mode of ['leave','hide','inert','expire']){
   const {api,live,work,ctx,advance}=guide();
   api.start('sell');
   if(mode==='leave')ctx.gate='pause';
   if(mode==='hide')ctx.document.hidden=true;
   if(mode==='inert')work.inert=true;
   advance(mode==='expire'?45001:180);
   assert.deepEqual(live(),gone);assert(!work.marked)
 }
})
