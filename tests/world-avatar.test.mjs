import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {characterFields} from '../hosting/online/character.mjs';

// Real geometry, appearance catalogue and Three.js classes. Only the GPU
// fences and 2D destination are fake. Browser pixels have a separate check.
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const make=Function('renderer','document',[
  read('vendor/three.min.js'),'const min=Math.min;',
  read('src/people/catalog.js').replace('/*@character-fields*/{}',JSON.stringify(characterFields)),
  read('src/people/model.js'),read('src/people/view.js'),
  'return {view:CharacterView,style:s=>BModel.style(WardrobeB.identity(s),{glove:true})}'
].join('\n'));
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function setup(){
  const wait=[],painted=[],released=[],targets=[],initial={},state={target:initial,colour:123,alpha:.33};
  const gl={PIXEL_PACK_BUFFER:8,bindBuffer(key,val){assert.equal(key,8);assert.equal(val,null);released.push(1)}};
  const renderer={capabilities:{maxSamples:4},extensions:{has(){return false}},
    getRenderTarget:()=>state.target,setRenderTarget:v=>state.target=v,
    getClearColor:()=>state.colour,getClearAlpha:()=>state.alpha,setClearColor:(c,a)=>{state.colour=c;state.alpha=a},
    clear(){},getContext:()=>gl,
    render(scene){
      assert.notEqual(state.target,initial);
      assert.equal(state.alpha,0);
      assert(scene.children.length&&scene.children.every(m=>m.instanceColor),'colour attribute required even on zero-count instances')
    },
    readRenderTargetPixelsAsync(t,x,y,w,h,bytes){
      assert.equal(state.target,t);assert.equal(bytes.length,w*h*4);assert.equal(w,t.width);assert.equal(h,t.height);
      if(!targets.includes(t)){targets.push(t);t.addEventListener('dispose',()=>released.push(t))}
      return new Promise((resolve,reject)=>wait.push({bytes,reject,ok(){bytes.set([20,50,90,128]);resolve(bytes)}}))
    }};
  const canvas={width:3,height:2,toDataURL:()=>'img-'+painted.length,getContext:()=>ctx};
  const ctx={canvas,createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
    putImageData(image,x,y){painted.push(image);assert.equal(x,0);assert.equal(y,0)}};
  const api=make(renderer,{createElement:()=>({...canvas})});
  return {...api,ctx,wait,painted,released,targets,initial,state}
}
test('welcome and wardrobe requests share one portrait per angle, preserve GL state and release the target',async()=>{
  const {style,view,wait,painted,released,targets,state,initial}=setup();
  const a=style({}),b=style({hair:3});
  const first=view.prefetch(a),dup=view.prefetch(a),side=view.prefetch(a,-.59),second=view.prefetch(b);
  assert.equal(first,dup);await flush();assert.equal(wait.length,1);
  assert.deepEqual(state,{target:initial,colour:123,alpha:.33});
  for(let i=0;i<3;i++){wait[i].ok();await flush()}
  assert.deepEqual(await Promise.all([first,dup,side,second]),['img-1','img-1','img-2','img-3']);
  assert.equal(view.portrait(a,true),'img-1');assert.equal(view.portrait(a,true,-.59),'img-2');
  assert.equal(painted.length,3);assert.equal(targets.length,1);assert.equal(released.at(-1),targets[0])
});
test('live preview uses backpressure, restores alpha, flips the read, and discards a late frame after closing',async()=>{
  const {view,style,ctx,wait,painted,released,targets}=setup();
  const live=view.fitting(ctx),draw=()=>live.draw(3,2,style({hat:0}),0,false,0,'idle');
  assert.equal(draw(),true);assert.equal(draw(),false);
  wait[0].ok();await flush();
  assert.equal(painted.length,1);assert.deepEqual([...painted[0].data.slice(12,16)],[40,100,179,128]);
  assert.equal(draw(),true);assert.equal(wait[0].bytes,wait[1].bytes);
  live.stop();wait[1].ok();await flush();assert.equal(painted.length,1);
  assert.equal(released.at(-1),targets[0])
});
test('rejected readback does not cache an unfinished image or strand other callers',async()=>{
  const {view,style,wait,painted,released,targets}=setup();
  const tasks=[view.prefetch(style({})),view.prefetch(style({hair:4}))];
  await flush();wait[0].reject(Error('no readback'));
  assert.deepEqual(await Promise.all(tasks),[undefined,undefined]);
  assert.equal(painted.length,0);assert.equal(released.at(-1),targets[0]);
  assert.equal(await view.prefetch(style({})),undefined);assert.equal(wait.length,1)
});
test('boot keeps the linked HUD program for the session, then releases it once after the last fence',async()=>{
  const {view,style,wait,targets,released}=setup(),owner=new EventTarget();
  view.boot(style({}),owner);
  await flush();wait[0].ok();await flush();
  assert.equal(targets.length,1);assert(!released.includes(targets[0]));
  const next=view.prefetch(style({hat:2}));
  await flush();assert.equal(wait.length,2);assert.equal(targets.length,1);
  owner.dispatchEvent(new Event('pagehide'));
  assert(!released.includes(targets[0]),'readback still pending');
  wait[1].ok();assert.equal(await next,'img-2');
  owner.dispatchEvent(new Event('pagehide'));
  assert.equal(released.filter(r=>r===targets[0]).length,1)
});
test('HUD coalesces a costume change, ignores the late image and paints a cache hit without another GPU call',async()=>{
  const {view,style,wait}=setup();
  const a=style({hair:1}),b=style({hair:3}),html=[];
  const node={firstChild:{},replaceChildren(){this.firstChild=null},set innerHTML(s){html.push(s);this.firstChild={}}};
  view.badge(node,a);view.badge(node,b);view.badge(node,b);
  await flush();assert.equal(wait.length,1);assert.equal(node.firstChild,null);
  wait[0].ok();await flush();assert.equal(html.length,0);assert.equal(wait.length,2);
  wait[1].ok();await flush();assert.equal(html.length,1);assert.match(html[0],/href="img-2"/);
  view.badge(node,b);assert.equal(html.length,1);
  view.badge(node,a);assert.equal(html.length,2);assert.match(html[1],/href="img-1"/);
  assert.equal(wait.length,2)
});
