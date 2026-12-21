// Drive the actual pad sampler and editor with an in-memory document.
// No game server, account, browser process or hardware is required.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const phone=read('online/phone'),noop=()=>{};
const padKey=phone.slice(phone.indexOf(' function padKey('),phone.indexOf(' function captureKey('));
const writing=read('online').match(/get writingChat\(\)\{[^}]+\}/)[0];
function session(){
 const controls=[],posts=[],device={connected:true,index:0,mapping:'standard',axes:[0,0,0,0],
   buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
 const nodes=new Map(),$=id=>{
   if(!nodes.has(id))nodes.set(id,element());
   return nodes.get(id)
 };
 function element(){
   return {value:'',style:{},dataset:{},classList:{add:noop,toggle:noop,remove:noop},hidden:false,
     listeners:{},addEventListener(k,fn){this.listeners[k]=fn},setAttribute:noop,
     append(...children){for(const c of children)if(c.id)nodes.set(c.id,c)},
     insertBefore(c){this.append(c)},querySelectorAll:()=>[],querySelector:k=>$('part'+k),
     replaceChildren:noop,blur:noop,focus:noop}
 }
 const env={
   document:{body:element(),hidden:false,hasFocus:()=>true,createElement:element,addEventListener:noop},
   window:{parkLanguage:{en:false},addEventListener:noop},navigator:{getGamepads:()=>[device]},addEventListener:noop,
   $:id=>$(id),hosted:true,connected:true,me:{id:1,hp:80},player:{},guard:{},
   gate:'',paused:false,director:false,viewer:false,race:false,mutedUI:false,inArena:false,
   touchUI:true,mouseMode:false,armed:false,locked:false,freeCursor:false,hudPause:false,
   hypot:Math.hypot,max:Math.max,abs:Math.abs,pow:Math.pow,
   clamp:(v,l=0,h=1)=>Math.max(l,Math.min(h,v)),
   canvas:{},cursorPanel:null,hideCursorPanel:noop,leaveLook:noop,playMouse:noop,
   vehicle:null,pressed:new Set(),cancelCourtCharge:noop,resetMouseDelta:noop,bootSound:noop,
   syncLook:noop,syncUI:noop,Angling:{release:noop},Club:{releasePad:noop},Tennis:{releasePad:noop},
   PadHud:{wheelClose:noop,hide:noop,refresh:noop},PadMenu:{switchLayout:noop},
   Subway:{active:()=>false,releasePad:noop},
   CampusCS:{active:()=>false,pad(dt,h,tap,l){controls.push([tap(15),h(7),l.x]);return true}},
   send:m=>{posts.push(m);return true}
 };
 const api=runInNewContext([
   read('controller'),read('online/street-chat'),padKey,
   'function captureKey(e){streetChat.key(e)}',
   'const Online={active:true,padKey,userInput(){},'+writing+'};',
   'function cancelInput(){Controller.clear()} streetChat.init();',
   '({Controller,streetChat,Online})'
 ].join('\n'),env);
 function poll(held=[],x=0){
   device.axes[0]=x;
   device.buttons.forEach((b,i)=>{b.pressed=held.includes(i);b.value=Number(b.pressed)});
   api.Controller.poll(1/60)
 }
 function type(code,composing=false){
   let stopped=false,blocked=false;
   api.streetChat.key({code,isComposing:composing,target:$('chatText'),
      stopImmediatePropagation(){stopped=true},preventDefault(){blocked=true}});
   return {stopped,blocked}
 }
 return {api,poll,type,controls,posts,field:$('chatText'),open:()=>$('streetChat').onclick()}
}
test('the editor owns controller input, B cancels, held buttons and axes must return to neutral',()=>{
 const {api,poll,controls,open,posts}=session();
 poll();open();assert.equal(api.Online.writingChat,true);
 assert.equal(api.Online.padKey('KeyE'),true);
 poll([7,15],.95);poll([7,15,1],.95);
 assert.equal(api.Online.writingChat,false);
 poll([7,15],.95);poll([],.95);assert.equal(controls.length,0);
 poll();poll([7,15],.95);
 assert.deepEqual(controls.at(-1).slice(0,2),[true,true]);
 assert.ok(controls.at(-1)[2]>.75);assert.equal(posts.length,0);
 poll();open();const prior=controls.length;
 poll([0,7,9,15],-.9);assert.equal(controls.length,prior);
 assert.equal(api.Online.padKey('Escape'),true);
 poll([0,7,9,15],-.9);assert.equal(controls.length,prior)
});
test('IME composition is not sent by Enter or cancelled by Escape, a normal Escape closes',()=>{
 const {api,type,open,field,posts,poll,controls}=session();
 open();field.value='河边见';
 field.listeners.compositionstart();
 for(const code of ['Escape','Enter'])assert.deepEqual(type(code,true),{stopped:true,blocked:false});
 assert.ok(api.Online.writingChat);assert.equal(posts.length,0);
 field.listeners.compositionend();
 assert.deepEqual(type('Escape'),{stopped:true,blocked:true});
 assert.ok(!api.Online.writingChat);
 poll([15,7],1);assert.equal(controls.length,0,'first frame after close');
 poll();open();field.value='河边见';field.listeners.input();
 type('Enter');assert.equal(posts.length,1);assert.equal(posts[0].text,'河边见')
});
