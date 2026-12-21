import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {characterFields} from '../hosting/online/character.mjs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const catalog=read('src/people/catalog.js').replace('/*@character-fields*/{}',JSON.stringify(characterFields));

// Exercise real model vertices, pose matrices and perspective cameras without a GL context.
function preview(){
 const camera={},renderer={domElement:{},setSize(){},render(scene,cam){
   cam.updateMatrixWorld();camera.clip=cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse)
 }};
 const {lib,view,model,T}=Function('renderer',[
   read('vendor/three.min.js'),catalog,'return (function(T){',
   read('src/people/model.js'),read('src/people/view.js'),
   'return {lib:WardrobeB,view:CharacterView,model:BModel,T}})({...T,WebGLRenderer:class{constructor(){return renderer}}})'
 ].join('\n'))(renderer);
 const render=model.render,parts=[];
 model.render=emit=>{
   let isHead=false;
   const art=render((i,m,c)=>{parts.push([isHead,i,m.clone()]);emit(i,m,c)});
   const head=art.head;
   art.head=(...args)=>{isHead=true;head(...args);isHead=false};
   return art
 };
 const corners=model.geometry().map(g=>{
   const vertices=g.attributes.position,distinct=new Map();
   for(let j=0;j<vertices.count;j++){
     const v=new T.Vector3().fromBufferAttribute(vertices,j);distinct.set(v.toArray().join(),v)
   }
   g.dispose();return Array.from(distinct.values())
 });
 const vec=new T.Vector3();
 return function frame(hat,width,height,turn,zoom,time,action){
   parts.length=0;
   const style=model.style(lib.identity({hat,top:3,legs:1,shoes:5}),{glove:true});
   view.draw(width,height,style,turn,zoom,time,action);
   let left=1,right=-1,top=-1,bottom=1;
   for(const [head,i,m] of parts){
     if(zoom&&!head)continue;
     const clip=m.premultiply(camera.clip);
     for(const v of corners[i]){
       vec.copy(v).applyMatrix4(clip);
       left=Math.min(left,vec.x);right=Math.max(right,vec.x);
       bottom=Math.min(bottom,vec.y);top=Math.max(top,vec.y)
     }
   }
   return {left,right,top,bottom}
 }
}

const wardrobe=Function(catalog+';return WardrobeB')();
function editor(initial,english=false){
 const thumbnails=[],frames=[],tabs=[],ctx={};
 let next,listener;
 const lens={setAttribute(){}},pose={},canvas={clientWidth:300,clientHeight:466,getContext:()=>ctx};
 const root={
   contains:()=>false,scrollTop:0,
   querySelectorAll:()=>Array.from(root.innerHTML.matchAll(/<button[^>]*data-pick-key="([\w]+)" data-index="(\d+)"[^>]*><b class="bMini"/g),
     ([,pickKey,index])=>({style:{},isConnected:true,closest:()=>({dataset:{pickKey,index}})}))
 };
 const host={
   classList:{add(){}},dataset:{},isConnected:true,contains:()=>true,
   querySelector:s=>({'.bScroll':root,'#bZoom':lens,'#bPose':pose,canvas})[s],
   querySelectorAll:()=>tabs,
   addEventListener(type,fn){assert.equal(type,'click');listener=fn},
   removeEventListener(type,fn){assert.equal(fn,listener);listener=null}
 };
 const view={
   prefetch(s){thumbnails.push(s);return Promise.resolve('portrait')},
   fitting:()=>({draw(...args){frames.push(args);return true},stop(){}})
 };
 const mount=Function('WardrobeB','BModel','CharacterView','matchMedia','requestAnimationFrame','cancelAnimationFrame',
   'document','window',read('src/people/studio.js')+'\nreturn mountCharacter')(
    wardrobe,{style:s=>({...s})},view,()=>({matches:false}),f=>{next=f;return 1},()=>{next=null},{hidden:false},{devicePixelRatio:1});
 const api=mount(host,initial,english);
 const control=id=>{
   const match=(host.innerHTML+root.innerHTML).match(new RegExp('<button[^>]*id="'+id+'"[^>]*>.*?</button>'));
   assert.ok(match,'missing button '+id);
   return match[0]
 };
 function click(...ids){
   for(const id of ids){
     const button=control(id);
     const [,pickKey,index]=button.match(/data-pick-key="(\w+)" data-index="(-?\d+)"/);
     listener({target:{closest:()=>({dataset:{pickKey,index}})}})
   }
 }
 function paint(){
   thumbnails.length=0;
   for(let i=0;i<5;i++)next(1000+(frames.length+1)*50);
   return frames.at(-1)
 }
 return {root,host,control,click,paint,thumbnails,stop:()=>api.stop(),look:()=>{
   const parts=api.parts();assert.ok(wardrobe.valid(parts));return wardrobe.decode(parts)
 }}
}
test('the first row offers three named animals and a human, retaining the six original starter looks in both languages',()=>{
 assert.equal(wardrobe.looks.length,6);
 for(const english of [false,true]){
   const original=wardrobe.identity({hat:2,sex:1,face:4,hair:6,top:4,coat:7,legs:3,pants:7,shoes:9});
   const e=editor(original,english);
   assert.equal(e.root.querySelectorAll().length,6);
   assert.ok(e.root.innerHTML.indexOf('bCostume-4')<e.root.innerHTML.indexOf('bOpt-sex-0'));
   assert.match(e.control('bCostume-0'),/aria-pressed="true"/);
   for(const [id,cn,en] of wardrobe.costumes){
     const key='bCostume-'+id;
     assert.ok(e.control(key).includes(english?en:cn));
     e.click(key);assert.equal(e.host.dataset.form,'animal');
     assert.deepEqual(e.look(),{...original,hat:id});
     assert.match(e.control(key),/aria-pressed="true"/);
     assert.match(e.control('bCostume-0'),/aria-pressed="false"/);
     assert.ok(e.control('bCostume-0').includes(english?'Back to human':'恢复人类'))
   }
   e.click('bCostume-0');assert.deepEqual(e.look(),original);
   for(const [index,[,spec]] of wardrobe.looks.entries()){
     e.click('bSet-'+index);assert.deepEqual(e.look(),wardrobe.identity({...spec,sex:1}))
   }
   e.stop()
 }
});
test('a saved mask, a regular hat, no hat and a reset each recover the expected human appearance',()=>{
 const original=wardrobe.identity({hat:5,hair:4,dye:7,face:5,glasses:2,cap:1});
 const e=editor(original,true);
 e.click('bCostume-0');assert.deepEqual(e.look(),{...original,hat:0});
 e.click('bReset');assert.deepEqual(e.look(),original);
 e.click('bTab-3');
 assert.match(e.root.innerHTML,/Scarf colour/);
 assert.doesNotMatch(e.root.innerHTML,/undefined/);
 e.paint();assert.deepEqual(e.thumbnails.map(s=>s.hat),[0,1,2,3,4,5,6]);
 for(const [id,,en] of wardrobe.costumes)assert.ok(e.control('bOpt-hat-'+id).includes(en));
 e.click('bOpt-hat-3');assert.equal(e.host.dataset.form,'human');
 assert.match(e.root.innerHTML,/Hat colour/);
 e.click('bOpt-hat-4','bTab-0','bCostume-6','bCostume-0');assert.deepEqual(e.look(),{...original,hat:3});
 e.click('bTab-3','bOpt-hat-6','bOpt-hat-0');
 assert.equal(e.look().hat,0);assert.doesNotMatch(e.root.innerHTML,/bOpt-cap-/);
 e.click('bReset','bTab-0','bCostume-0');assert.equal(e.look().hat,0);e.stop()
});
test('clothes and hidden facial choices remain editable without removing the animal',()=>{
 const original=wardrobe.identity({hat:1,top:1,shoes:4});
 const e=editor(original);
 e.click('bCostume-5','bOpt-sex-1','bTab-4','bOpt-top-3','bOpt-coat-11',
   'bTab-5','bOpt-legs-4','bOpt-pants-3','bOpt-shoes-7','bTab-3','bOpt-cap-6');
 assert.match(e.root.innerHTML,/领巾颜色/);
 for(const [tab,field,index] of [[1,'face',4],[2,'hair',6]]){
   e.click('bTab-'+tab,'bOpt-'+field+'-'+index);
   assert.match(e.root.innerHTML,/小图为摘下头套的效果/);
   const [, ,style,,zoom]=e.paint();
   assert.equal(style.hat,5);assert.equal(zoom,true);
   assert.ok(e.thumbnails.length>0&&e.thumbnails.every(s=>!s.hat))
 }
 const expected={...original,hat:5,sex:1,top:3,coat:11,legs:4,pants:3,shoes:7,cap:6,face:4,hair:6};
 assert.deepEqual(e.look(),expected);
 e.click('bTab-0','bCostume-4','bCostume-0');assert.deepEqual(e.look(),{...expected,hat:1});
 e.click('bReset');assert.deepEqual(e.look(),original);e.stop()
});
test('full, face, turn and wave controls preview the selected animal without changing the draft',()=>{
 const e=editor({hat:6}),original=e.look();
 assert.equal(e.paint()[4],false);
 e.click('bZoom','bRight');const close=e.paint();
 assert.equal(close[4],true);assert.equal(close[2].hat,6);assert.ok(close[3]>0);
 e.click('bPose');assert.equal(e.paint()[6],'walk');
 e.click('bPose','bLeft');const wave=e.paint();
 assert.equal(wave[4],false);assert.equal(wave[6],'wave');assert.ok(wave[3]<0);
 assert.deepEqual(e.look(),original);e.stop()
});
test('full-body poses and head portraits keep all animal geometry within the fitting and avatar cameras',()=>{
 const frame=preview();
 for(const [hat] of wardrobe.costumes)for(const zoom of [false,true]){
   for(const [w,h] of [[116,116],[260,444],[192,470],[388,240],[288,184]]){
     for(const action of ['idle','walk','wave'])for(let i=0;i<8;i++)for(const t of [.2,.74,1.3]){
       const {left,right,top,bottom}=frame(hat,w,h,i*Math.PI/4,zoom,t,action);
       assert.ok(left<right&&bottom<top&&Math.max(-left,right,top,-bottom)<.96,
         JSON.stringify({hat,w,h,i,zoom,action,t,left,right,top,bottom}))
     }
   }
 }
});
