// The HTTP handler is tested by site.py. Here use the shipped browser code
// against a controllable clock, network and game loop, with no live requests.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';

const code = readFileSync(new URL('../hosting/update-notice.js', import.meta.url),'utf8');
const program = new Script(code + '\nglobalThis.notice=parkUpdate;', {filename:'update-notice.js'});
const here = 'V1.5.1-aaaaaaaaaaaaaaaa', patch = 'V1.5.1-bbbbbbbbbbbbbbbb', next = 'V1.5.2-cccccccccccccccc';
const response = (id, status=200) => ({status,headers:{get:k=>k==='X-Park-Build'?id:null}});
const flush = () => new Promise(r=>setImmediate(r));
function browser(){
  let now=0, ticks, reloads=0, pressed=[], taps=0;
  const calls=[], handlers={}, timers=new Set();
  class Element {
    constructor(){this.events={};this.classList={toggle:(_,on)=>this.padFocus=on};this.isConnected=true}
    setAttribute(key,value){this[key]=value}
    focus(){ctx.document.activeElement=this}
    click(){if(!this.disabled)this.events.click?.()}
    addEventListener(k,cb){this.events[k]=cb}
    showModal(){this.open=true}
    close(){this.open=false}
    querySelectorAll(){return [keep,update]}
    querySelector(k){return k==='small'?label:status}
  }
  const keep=new Element(), update=new Element(), label=new Element(), status=new Element(), box=new Element(), canvas=new Element();
  const register=(k,f)=>(handlers[k]??=[]).push(f);
  const emit=(k,v={})=>{for(const cb of handlers[k]||[])cb({type:k,preventDefault(){},stopImmediatePropagation(){},...v})};
  const ctx={
    performance:{now:()=>now},AbortController,
    setInterval(fn){ticks=fn},
    setTimeout(fn){timers.add(fn);return fn},clearTimeout(fn){timers.delete(fn)},
    addEventListener:register,location:{reload(){reloads++}},
    fetch(url,opts){calls.push([url,opts]);return Promise.resolve(response(next))},
    document:{hidden:false,pointerLockElement:canvas,activeElement:canvas,body:{appendChild(){}},
      getElementById:()=>({textContent:'V1.5.1'}),querySelector:()=>({content:here.split('-')[1]}),
      hasFocus:()=>true,addEventListener:register,createElement:()=>box},
    $:()=>({hidden:true}),navigator:{getGamepads:()=>[{index:0,mapping:'standard',axes:[0,0],
      buttons:Array.from({length:16},(_,i)=>({pressed:pressed.includes(i)}))}]},
    paused:false,freeCursor:false,armed:true,denied:false,requesting:false,gate:'',padActive:false,
    canvas,prev:0,updateSound(){},syncLook(){},resetMouseDelta(){},cancelInput(){},
    leaveLook(){ctx.freeCursor=true;ctx.armed=false;ctx.document.pointerLockElement=null},
    playMouse(){taps++;ctx.document.pointerLockElement=canvas}
  };
  ctx.window=ctx;
  program.runInNewContext(ctx);ctx.notice.ready();
  const observe=(id,t=++now)=>ctx.parkBuildSeen(id,t);
  const frame=()=>ctx.notice.frame();
  return {ctx,box,keep,update,status,label,calls,emit,frame,observe,timers,ticks,
    advance:ms=>now+=ms,reloads:()=>reloads,relocked:()=>taps,
    press(...buttons){pressed=buttons;frame()}};
}

test('no prompt for bad or old replies, hidden pages, in-progress clicks, or text drafts',()=>{
  const b=browser();
  for(const v of [null,'','v2','V1.0.0-***','<b>new</b>',here]){b.observe(v);assert.equal(b.frame(),false)}
  b.observe(patch,1);assert.equal(b.frame(),false);
  b.ctx.document.hidden=true;b.observe(patch);assert.equal(b.frame(),false);
  b.ctx.document.hidden=false;b.ctx.gate='ideas';assert.equal(b.frame(),false);
  b.ctx.gate='';b.emit('pointerdown',{pointerId:1});assert.equal(b.frame(),false);
  b.emit('pointerup',{pointerId:1});assert.ok(b.frame());
  assert.equal(b.ctx.document.activeElement,b.keep);
  assert.ok(b.ctx.paused&&b.label.textContent.includes('新补丁'));
  b.keep.click();assert.ok(!b.ctx.paused&&b.ctx.armed&&!b.frame());
  assert.equal(b.relocked(),1);
  b.observe(patch);assert.ok(!b.frame());
  b.observe(next);assert.ok(b.frame());
  assert.match(b.label.textContent,/V1\.5\.1 → V1\.5\.2/);
  b.emit('keydown',{key:'Escape'});assert.ok(!b.frame());
  assert.equal(b.reloads(),0);
});
test('check again on consent, recover from errors, and only reload on the confirmed build',async()=>{
  const b=browser();b.observe(next);b.frame();
  for(const failure of [()=>Promise.reject(Error('offline')),()=>response(next,503),()=>response(null)]){
    b.ctx.fetch=failure;b.update.click();await flush();
    assert.match(b.status.textContent,/进度已保留/);assert.ok(b.box.open&&!b.update.disabled);
  }
  assert.equal(b.reloads(),0);
  b.ctx.fetch=async()=>response(next);b.update.click();b.update.click();await flush();
  assert.equal(b.reloads(),1);assert.equal(b.timers.size,0);
});
test('canceling or rolling back an update invalidates a delayed confirmation',async()=>{
  const b=browser();b.observe(patch);b.frame();
  let done;
  b.ctx.fetch=()=>new Promise(r=>{done=r});
  b.update.click();b.keep.click();done(response(patch));await flush();
  assert.ok(!b.frame()&&!b.ctx.paused);
  b.observe(next);b.frame();b.update.click();
  b.observe(here);done(response(next));await flush();
  assert.equal(b.reloads(),0);assert.ok(!b.frame());assert.equal(b.timers.size,0);
});
test('a changed release requires a new decision and preserves the underlying menu',async()=>{
  const b=browser();b.ctx.paused=true;b.ctx.gate='pause';
  b.observe(patch);b.frame();b.update.click();await flush();
  assert.equal(b.reloads(),0);assert.ok(b.box.open&&!b.update.disabled);
  assert.match(b.label.textContent,/V1\.5\.2/);
  b.keep.click();assert.equal(b.ctx.gate,'pause');assert.ok(b.ctx.paused);
  assert.equal(b.relocked(),0);
});
test('use a no-store HEAD only when needed and never create a page view',async()=>{
  const b=browser();b.observe(here);b.advance(15000);b.ticks();assert.equal(b.calls.length,0);
  b.advance(16000);b.ctx.document.hidden=true;b.ticks();assert.equal(b.calls.length,0);
  b.ctx.document.hidden=false;b.emit('visibilitychange');b.emit('focus');await flush();
  assert.equal(b.calls.length,1);
  const [url,req]=b.calls[0];
  assert.equal(url,'/');assert.equal(req.method,'HEAD');assert.equal(req.cache,'no-store');
  assert.equal(req.credentials,'omit');assert.equal(req.redirect,'error');assert.ok(b.frame());
});
test('a held pad button cannot choose an update, B continues, A confirms only on the selected button',async()=>{
  const b=browser();b.observe(patch);
  b.press(0);b.press();assert.ok(b.box.open);
  b.press(15);b.press();assert.equal(b.ctx.document.activeElement,b.update);
  b.press(1);b.press();assert.ok(!b.box.open&&!b.ctx.paused);
  b.observe(next);b.press();
  assert.equal(b.ctx.document.activeElement,b.keep);assert.ok(!b.update.padFocus);
  b.press(15);b.press();b.press(0);
  assert.equal(b.reloads(),0);b.press();await flush();
  assert.equal(b.reloads(),1);
});
