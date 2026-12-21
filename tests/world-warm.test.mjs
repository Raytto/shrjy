import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const code=readFileSync(new URL('../src/ui/world-warm.js',import.meta.url),'utf8');
test('world programs retain a linear cache key and restore the HUD after a split or interrupted pass',()=>{
 const main=readFileSync(new URL('../src/core.js',import.meta.url),'utf8');
 const body=main.slice(main.indexOf('function worldColors('),main.indexOf('function render(){'));
 let mode='screen';const log=[];
 const renderer={get outputColorSpace(){return mode},set outputColorSpace(v){mode=v;log.push(v)}};
 const world=vm.runInNewContext(body+'\nworldColors',{renderer,T:{LinearSRGBColorSpace:'world'}});
 assert.equal(world(()=>world(()=>mode)),'world');
 assert.deepEqual(log,['world','screen']);assert.equal(mode,'screen');
 assert.throws(()=>world(()=>{throw Error('cancel')}),/cancel/);
 assert.equal(mode,'screen');
 world(()=>{assert.equal(mode,'world');renderer.outputColorSpace='screen'});
 assert.deepEqual(log,['world','screen','world','screen','world','screen']);
 world(()=>{
   world(()=>{renderer.outputColorSpace='screen'});
   assert.equal(mode,'world')
 });
 assert.equal(mode,'screen')
});
function setup(){
 const calls=[],children=[],links=new WeakSet();
 let done,time=0;
 const StreetStart={yieldToUI:async()=>calls.push('yield'),built:new Promise(resolve=>done=resolve)};
 const document={body:{appendChild:n=>children.push(n)},createElement:tag=>({tag,style:{},kids:[],
   getContext(){return {drawImage(image,x,y,w,h){calls.push(['read',x,y,w,h])}}},
   appendChild(n){this.kids.push(n)},setAttribute(k,v){this[k]=v},remove(){children.splice(children.indexOf(this),1)}
 })};
 const T={CanvasTexture:class{constructor(image){this.image=image}dispose(){calls.push('disposed')}}};
 const image={width:4096,height:4096};
 const tex={image,isCanvasTexture:true,flipY:true,generateMipmaps:true,source:{dataReady:true}};
 const renderer={capabilities:{maxTextureSize:8192},extensions:{has:()=>true},info:{programs:[]},
   initTexture(t){calls.push(['init',t.source.dataReady])},
   copyTextureToTexture(src,dst,box,at){
     assert.equal(dst,tex);assert.equal(dst.source.dataReady,true);
     calls.push(['copy',at.x,at.y,src.image.width,src.image.height,dst.generateMipmaps])
   },getContext(){return {flush(){calls.push('flush')}}}};
 const api=vm.runInNewContext(code+'\n;({uploadDistrict,warmPanels,finishPrograms})',{
    document,StreetStart,T,renderer,completedLinks:links,min:Math.min,max:Math.max,
    performance:{now(){return time}},
    setTimeout(cb,n){time+=n;cb()},
    primeProgram(){for(const p of renderer.info.programs)if(p.program&&!links.has(p)&&p.isReady()){links.add(p);break}}
 });
 return {api,calls,renderer,tex,children,done,links,document,now:()=>time}
}

test('a 4K atlas uploads each row once, reversed in Y, with one final mip build',async()=>{
 const {api,tex,calls}=setup(),source=tex.image;
 await api.uploadDistrict(tex,(g,row,h)=>{assert.equal(typeof g.drawImage,'function');calls.push(['mask',row,h])});
 assert.deepEqual(calls.shift(),['init',false]);
 let row=0,parts=0;
 while(row<source.height){
   const h=Math.min(source.height-row,192);
   assert.deepEqual(calls.shift(),['read',0,row,4096,h]);
   assert.deepEqual(calls.shift(),['mask',row,h]);
   row+=h;
   assert.deepEqual(calls.shift(),['copy',0,4096-row,4096,h,row===4096]);
   assert.equal(calls.shift(),'yield');parts++
 }
 assert.deepEqual(calls,['disposed']);assert.equal(tex.image,source);
 assert(tex.generateMipmaps&&tex.source.dataReady&&parts>20)
});
test('an interrupted transfer falls back to the complete source and releases the staging canvas',async()=>{
 const {api,tex,calls,renderer}=setup();
 renderer.copyTextureToTexture=()=>{throw Error('copy not supported')};
 await api.uploadDistrict(tex);
 assert.deepEqual(calls.at(-2),['init',true]);assert.equal(calls.at(-1),'disposed');
 assert(tex.needsUpdate&&tex.generateMipmaps&&tex.source.dataReady)
});
test('small, unflipped and unsupported textures use the ordinary renderer path',async()=>{
 for(const kind of ['small','no flip','max texture','no copy']){
   const {api,tex,calls,renderer}=setup();
   if(kind==='small')tex.image={width:512,height:512};
   if(kind==='no flip')tex.flipY=false;
   if(kind==='max texture')renderer.capabilities.maxTextureSize=2048;
   if(kind==='no copy')delete renderer.copyTextureToTexture;
   await api.uploadDistrict(tex);
   assert.deepEqual(calls,[['init',true]],kind)
 }
});
test('paint mask matches threshold edges and partial band fallback without in-game canvas reads',()=>{
 const w=17,h=264,west=-4,north=-20,values=[[70,80,60],[70,81,62],[70,81,61],[255,255,0],[0,255,0],[255,255,255]];
 const image=new Uint8ClampedArray(w*h*4);
 const lookup=j=>{const [r,g,b]=values[j%values.length];return g>r+10&&g>b+19};
 for(let j=0;j<w*h;j++)image.set([...values[j%values.length],255],j*4);
 let reads=0;
 const context=offset=>({getImageData(x,y,width,rows){
   reads++;assert.equal(x,0);assert.equal(width,w);const first=(y+offset)*w*4;
   return {data:image.subarray(first,first+width*rows*4)}
 }});
 const roadTexture={width:w,height:h,getContext:()=>context(0)};
 const source=readFileSync(new URL('../src/pebblespots.js',import.meta.url),'utf8')
   .replace('return {draw,near,open,reset,react,around,bake,terrain}','return {grass,bake,terrain}');
 const api=vm.runInNewContext(source+';PebbleSpots',{west,north,east:west+w*2,coast:north+h*2,roadTexture,ceil:Math.ceil,min:Math.min,floor:Math.floor});
 const verify=()=>{
   const prior=reads;
   for(let j=0;j<w*h;j++)assert.equal(api.grass(west+(j%w)*2+1,north+Math.floor(j/w)*2+1),lookup(j));
   assert(api.grass(west-.01,north)&&api.grass(west,north+h*2));
   assert.equal(reads,prior)
 };
 api.terrain(context(0),0,192);api.terrain(context(192),192,h-192);verify();
 api.terrain(context(1),0,128);
 assert.equal([...api.bake()].length,3);verify()
});
test('a shader poll exits on readiness, page hiding or a non-responding extension',async()=>{
 for(const limit of [0,24,Infinity]){
   const {api,now,renderer,document,links}=setup();
   const p={program:{},isReady:()=>now()>=limit};
   renderer.info.programs.push(p);
   await api.finishPrograms();
   assert.equal(links.has(p),Number.isFinite(limit));
   assert(now()<1510&&now()<limit+20);
   const t=now();document.hidden=true;await api.finishPrograms();assert.equal(now(),t)
 }
});
test('only static map layers are warmed, at the intended address, without altering the world seed',async()=>{
 const hud=readFileSync(new URL('../src/gameplay/exploration-hud.js',import.meta.url),'utf8');
 const base=hud.slice(hud.indexOf('function mapBase('),hud.indexOf('function mapHUD('));
 const draws=[],layers=[],canvases=[];
 const paint=name=>()=>{layers.push(name);env.seed+=1};
 const ctx={fillRect(){},translate(x,z){draws.push([x,z])}};
 const env={seed:381,StreetStart:{spawn:{x:2,z:5}},player:{x:-3,z:11},
   document:{hidden:false,createElement(tag){
     assert.equal(tag,'canvas');
     const canvas={getContext:()=>ctx};canvases.push(canvas);return canvas
   }},
   renderer:{extensions:{has:()=>false}},
   CDTerrain:{left:-500,right:500,inBounds:(x,z)=>Math.abs(x)<500&&Math.abs(z)<500},
   west:-500,south:500,seaStart:400,CityChart:{draw:paint('terrain')},
   CDRoads:{drawMap:paint('roads')},SouthLakes:{draw:paint('lakes')},
   Longquan:{radar:paint('mountains')},drawCityRadar:paint('city'),
   SportsHalls:{drawMap:paint('halls')},Circuits:{radar:paint('circuits')}};
 const warm=vm.runInNewContext(base+'\n'+code+'\nfinishPrograms',env);
 await warm();
 assert.deepEqual(layers,['terrain','lakes','roads','mountains','city','halls','circuits']);
 assert.equal(env.seed,381);
 env.StreetStart.spawn=null;await warm();
 assert.deepEqual(draws,[[172,169],[177,163]]);
 env.document.hidden=true;await warm();
 env.document.hidden=false;env.StreetStart.spawn={x:501,z:0};await warm();
 assert.equal(canvases.length,2);assert.equal(env.seed,381);
 env.StreetStart.spawn=null;
 env.CDRoads.drawMap=()=>{throw Error('interrupted')};
 await assert.rejects(warm(),/interrupted/);
 assert.equal(env.seed,381);assert.equal(canvases.length,3);
 assert(canvases.every(c=>c.width===0))
});
test('compositor paint samples cannot be interacted with and retire at build completion',async()=>{
 const {api,done,children}=setup();
 api.warmPanels();assert.equal(children.length,1);
 const p=children[0];
 assert(p.inert);assert.equal(p['aria-hidden'],'true');assert.match(p.style.cssText,/pointer-events:none/);
 assert(p.kids.every(t=>t.tag==='i'&&!t.textContent));
 done();await Promise.resolve();assert.equal(children.length,0)
})
