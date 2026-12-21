// Probe only the temporary loopback game. The production build, release
// package, player storage and the frame scheduler are left untouched.
// node tests/world-stream.mjs, with SHRJY_WORLD_TEST=solo|room|refresh|hop|transfer|edge|districts|audit.
// Use SHRJY_INSPECT_BUILD=path/to/frozen.html to repeat on a baseline.
import {inspectedRoom} from './homes-hosted.mjs';
import {watchView,withMemory,memorySnapshot} from './world-trace.mjs';
import {worldPixels,edgePixels} from './world-pixels.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import assert from 'node:assert/strict';

function probe(config,trace){
 if(location.hostname!=='127.0.0.1'&&location.protocol!=='file:')throw Error('loopback or local file required');
 const ms=()=>performance.now(),r=n=>Math.round(n*100)/100;
 const runs=[],events=[],long=[],marks=[],calls=[],load={},totals={},count={},initial=[];
 let run,row,born=ms(),last=born,stage='boot',on=false;
 let firstReady=0,firstShown=0,firstLook=null;
 const loads=[];
 const tasks=[];
 const memory=[],phases=[];
 let phase;
 function step(label){
   if(firstReady&&initial.length>24)return;
   const t=ms();
   if(!label){phase=t;return}
   if(t-phase>.35)phases.push([r(phase),initial.length,label,r(t-phase)]);
   phase=t
 }
 let lastPhase;
 if(config.glCheck){
   // Explicit diagnostics only. getError is synchronous and would bias
   // timing runs. Keep failures even when the original error was drained.
   const gl=renderer.getContext(),items=[];
   window.worldGLErrors=items;
   for(const name of ['bindFramebuffer','framebufferTexture2D','renderbufferStorageMultisample','blitFramebuffer','readPixels','bindBuffer','bufferData','getBufferSubData','bufferSubData','clientWaitSync','drawElementsInstanced','drawArraysInstanced','clear','useProgram','getProgramParameter','getUniformLocation','getActiveUniform','getAttribLocation','getActiveAttrib','deleteProgram','viewport','uniformMatrix4fv','uniform3f','uniformMatrix3fv','enable','disable','createProgram','attachShader','colorMask']){
     const old=gl[name];if(!old)continue;
     gl[name]=function(...args){
       const before=this.getError(),result=old.apply(this,args),code=this.getError();
       if((code||before)&&items.length<6){
         const program=name==='useProgram'?args[0]:null;
         const why=program&&this.isProgram(program)?[this.getProgramParameter(program,this.LINK_STATUS),
           this.getProgramInfoLog(program),this.getAttachedShaders(program)?.map(s=>this.getShaderInfoLog(s))]:null;
         items.push([r(ms()),name,before,code,why,new Error().stack.split('\n').slice(1,14)])
       }
       return result
     }
   }
 }
 for(const type of ['longtask','long-animation-frame'])if(PerformanceObserver.supportedEntryTypes.includes(type))
   new PerformanceObserver(list=>{
     for(const e of list.getEntries()){
       if(e.duration<55)continue;
       const scripts=e.scripts?.map(s=>[s.sourceFunctionName,r(s.duration),r(s.forcedStyleAndLayoutDuration),s.invokerType]);
       long.push([type,r(e.startTime),r(e.duration),scripts?.slice(0,4),
         e.renderStart?[r(e.renderStart-e.startTime),r(e.styleAndLayoutStart-e.renderStart),r(e.blockingDuration||0)]:null])
     }
   }).observe({type,buffered:true});
 function log(event,extra){events.push([r(ms()),event,extra])}
 const list=(stats,n,d)=>{stats[n]=(stats[n]||0)+d};
 function wrap(label,f){
   return function(...args){
     const t=ms();
     try{return f.apply(this,args)}finally{
       const d=ms()-t;
       if(row)list(row.work,label,d);
       else if(!firstReady)list(load,label,d);
       if(d>19||label==='Atlas.sync'&&d>.05)calls.push([r(t),stage,label,r(d)]);
       if(d>1&&label.startsWith('@')&&loads.length<1400)loads.push([r(t),stage,label,r(d)]);
       if(d>.8&&label==='Body.draw'&&loads.length<1400){
         const c=args[0],h=camera.position;
         loads.push([r(t),stage,label,r(d),c.style,r(hypot(c.x-h.x,c.y-h.y,c.z-h.z)),c===vehicle])
       }
       if(d>.43){list(totals,label,d);list(count,label,1)}
     }
   }
 }
 function hooks(name,module,keys){
   for(const k of keys.split(' ')){
     if(typeof module?.[k]!=='function')continue;
     try{module[k]=wrap(name+'.'+k,module[k])}catch{}
   }
 }
 function signal(module,k,label){
   const f=module[k];
   module[k]=function(...a){
     log(label,a[0]??'-');
     if(window.worldMemory&&(k==='builtCity'||label==='stage'&&lastPhase!==a[0])){
       lastPhase=a[0];memory.push([r(ms()),k==='builtCity'?'built':lastPhase,window.worldMemory()])
     }
     if(k==='builtCity')firstReady=r(ms());
     return f.apply(this,a)
   }
 }
 function* steps(label,sequence){
   for(let i=0;;i++){
     const t=ms(),result=sequence.next(),d=ms()-t;
     if(d>4)tasks.push([r(t),stage,label,i,r(d)]);
     if(result.done)return result.value;
     yield result.value
   }
 }
 hooks('CD',CDRoads,'update pump fill plan showStatic');
 if(config.districts)hooks('CD',CDRoads,'detail');
 if(typeof AtlasPlaces!=='undefined')hooks('Atlas',AtlasPlaces,'sync');
 hooks('Far',CDRoads.vista,'update draw');
 hooks('Trim',CDRoads.walkUps,'update');
 hooks('Uber',CabView,'draw warm');
 if(typeof Pack!=='undefined')hooks('Pack',Pack,'paint');
 if(typeof CharacterView!=='undefined')hooks('Portrait',CharacterView,'portrait prepare prefetch draw badge boot');
 if(config.links){
   hooks('GL',renderer.getContext(),
     'getProgramParameter getShaderParameter getProgramInfoLog getShaderInfoLog getUniformLocation '+
     'getActiveUniform getAttribLocation getActiveAttrib checkFramebufferStatus getBufferSubData '+
     'readPixels getBufferParameter getUniformBlockIndex clientWaitSync getParameter');
   const ids=new Map(),seen=new Set();
   for(const action of ['badge','prefetch','portrait','boot']){
     const draw=CharacterView[action];if(!draw)continue;
     CharacterView[action]=function(...args){
       const key=JSON.stringify(args[action==='badge'?1:0]);
       if(!ids.has(key))ids.set(key,ids.size+1);
       const id=ids.get(key),code=action+id;
       if(!seen.has(code)){log('look.'+action,id);seen.add(code)}
       return draw.apply(this,args)
     }
   }
   let seq=0;
   const read=renderer.readRenderTargetPixelsAsync;
   if(read)renderer.readRenderTargetPixelsAsync=function(...args){
     const n=++seq;
     if(n<=70)log('read',[n,args[3],args[4]]);
     const result=read.apply(this,args);
     if(n<=70)result.then(()=>log('readEnd',n),()=>log('readFail',n));
     return result
   }
 }
 if(typeof RoadTouch!=='undefined')hooks('Touch',RoadTouch,'sync');
 hooks('Body',GaragePlus,'pump draw');
 if(config.collision){
   hooks('Bump',GarageWear,'impact shunt wreck');
   hooks('Impulse',RoadImpulse,'push pair scrub');
   hooks('Fixtures',VehiclePieces,'draw step pump');
   hooks('Rubber',Tyres,'trip');
   hooks('Chart',CityChart,'draw')
 }
 hooks('Orbs',OrbTeam,'setup tick draw marks');
 hooks('Wild',OrbWild,'setup');
 hooks('Pets',Partners,'setup');
 if(GaragePlus.prepareBodies){
   const prepare=GaragePlus.prepareBodies;
   GaragePlus.prepareBodies=(...args)=>steps('prepareBodies',prepare(...args))
 }
 hooks('Far',Horizon,'draw pump');
 if(typeof WorldStream!=='undefined')hooks('Prep',WorldStream,'travel waiting spare');
 hooks('Curb',SideParking,'draw');
 hooks('Road',CDRoads.traffic,'tick reset');
 hooks('Place',CDPlaces,'update warm');
 hooks('West',Peak,'draw prepare pump');
 hooks('East',Longquan,'draw prepare pump');
 hooks('Home',ChengduHomes,'tick');
 hooks('Inside',Interior,'reset draw flush');
 hooks('Life',CityLife,'tick draw');
 hooks('Net',Online,'tick draw');
 hooks('Render',renderer,'compile render initTexture');
 hooks('Shadow',DistrictLight,'render');hooks('Water',planarView,'draw');
 hooks('Ground',LaneTiles,'follow');hooks('Skyline',Skyline,'follow');
 hooks('AA',fineEdges,'begin apply');
 hooks('View',Streetscape,'tick draw');hooks('Curb',SideParking,'tick');
 hooks('Guard',AutoFlow,'tick');hooks('Visual',Scenery,'seal');
 hooks('Tube',MetroMap,'build buildSouth');hooks('Tube',Subway,'index');
 hooks('Depot',AvenueServices,'build');hooks('Yard',StreetGarden,'build');
 hooks('Street',RoadReal,'dress');hooks('WestShops',RetailWest,'build');
 hooks('EastShops',RetailAvenue,'build');hooks('Front',Storefronts,'fit');
 hooks('Bridge',Arcades,'build');hooks('Tea',TeaHouse,'build');
 hooks('Garden',CoastLife,'build');hooks('Gym',SportsHalls,'build');
 for(const [k,n] of [['begin','begin'],['game','street'],['builtCity','built'],['onNetwork','net'],['checkpoint','stage'],['cityPass','city']])
   if(typeof StreetStart[k]==='function')signal(StreetStart,k,n);
 if(config.readProgress){
   // Read the rendered UI independently of the hook above. A host may
   // replace an auth page, so observe its stable parent until first play.
   let prior='';
   const watch=new MutationObserver(()=>{
     if($('splash').dataset.stage==='street'){watch.disconnect();return}
     const root=$('onProgress'),bar=$('onCityBar');
     if(!root||!bar||root.hidden||$('sheet').hidden||!root.dataset.step)return;
     const value=[+root.dataset.network,+root.dataset.step,$('onNetwork').textContent,
       $('onStage').textContent,$('onCount').textContent,+bar.getAttribute('aria-valuenow'),
       +bar.getAttribute('aria-valuemax'),bar.getAttribute('aria-valuetext'),bar.firstElementChild.style.transform];
     const key=JSON.stringify(value);
     if(key!==prior){log('progressUI',value);prior=key}
   });
   watch.observe($('sheet'),{childList:true,subtree:true,attributes:true,attributeFilter:['data-network','data-step','aria-valuenow']})
 }
 window.addEventListener('click',e=>{
   const el=e.target.closest('button');
   if(el&&/^(playNow|joinOnline|onGo|onCreate|onVerify)$/.test(el.id))log('click',el.id)
 },true);
 new MutationObserver(()=>{
   const n=$('splash').dataset.stage;
   if(n==='street'&&!firstShown)firstShown=r(ms());
   log('stageUI',n)
 }).observe($('splash'),{attributes:true,attributeFilter:['data-stage']});
 const places=()=>[...districts,...CDPlaces.marks].filter(t=>/雪|龙泉|山路|人民公园|文庙|东站|赛车场|卡丁|五粮液/.test(t.name)).map(t=>[t.id,t.short,r(t.a),r(t.b)]);
 let pilot,targetCar;
 function mount(){
   if(Online.active)return;
   guard.touring=true;guard.learn=false;guard.nextIn=1800;
   const z=config.z;
   const {x,y,a}=pilot?pilot.pose(z,1):{x:avenueX(z)-9.72,a:atan2(avenueX(z+20)-avenueX(z),-20)};
   const c=addCar(x,z,a,0xe62829,config.style,false,false);
   c.y=y??deckBrowser(x,z,8)??0;
   if(config.collision){
     if(Online.active||config.axis)throw Error('parked impact only on a solo avenue');
     const site=z+config.collision;
     targetCar=addCar(avenueX(site)-9.72,site,a,0x326a91,config.target,false,false);
     targetCar.y=deckBrowser(targetCar.x,site,8)??0
   }
   enterRoadVehicle(c,false,true,false);Tyres.reset(c);
   return [r(x),z,r(c.y)]
 }
 function drive(){
   if(!vehicle)return;
   const c=vehicle,v=abs(c.sp),look=max(7,v*.56);
   if(config.sweep&&run){
     const t=(ms()-run.start)*.001;
     lookFree=.4;driveCam=c.a+1.43*sin(t*1.91)*sin(t*.51);
     player.p=-.14+.127*sin(t*.938)
   }
   if(pilot)return pilot.steer(c,1,config.speed*3.6);
   const delta=atan2(avenueX(c.z+look)-9.72-c.x,-look)-c.a;
   pad.x=clamp(3.6*sin(delta),-.8,.8);pad.y=-clamp(.28+(config.speed-v)*.35,-1,1)
 }
 function setup(tag,duration,site){
   if(run)throw Error('unfinished segment');
   if(!Online.active){
     if(gate||freeCursor){leaveLook(false);resumeUnlocked()}
     guard.touring=true;guard.learn=false;guard.nextIn=1800
   }
   stage=tag;
   if(Online.active&&!firstLook&&Online.me)firstLook=People.of(player,true,{});
   run={tag,start:r(ms()),duration,frames:[],tier:budget.tier,from:[r(player.x),r(player.z)],site};
   runs.push(run);
   const origin=ms();
   if(config.axis&&(tag==='drive'||tag==='online'))pilot=window.axisPilot();
   // Optional empty-road soak. Keep parked vehicles, real tyre forces,
   // streaming, contacts, GL and ordinary realtime RAF. Never use this
   // shortcut for the general driving figures or the room tests.
   if(config.emptyRoad&&tag==='drive'){
     if(Online.active||!config.axis)throw Error('empty road is a solo axis stress test only');
     CDRoads.traffic.tick=AutoFlow.tick=()=>{}
   }
   if(tag==='drive')run.origin=mount();
   if(tag==='drive'||tag==='online'){
     if(config.rain)BasinRain.choose(2);
     else if(config.dry)BasinRain.choose(1);
     if(config.start&&vehicle){vehicle.sp=config.start;Tyres.reset(vehicle)}
   }
   if(tag==='flight'){
     if(vehicle)board();
     if(!player.fly)toggleFlight();
     Object.assign(player,{a:-.1,y:89,p:-.34});pad.y=-1
   }
   if(config.districts&&site<0){
     // G318 observation deck and two surveyed walk-up entrances from
     // homes-views.mjs, followed by an upstairs landing in the first home.
     // No test-only meshes, warmup calls or render shortcuts.
     const [x,y,z,a]=[[21884,148.05,-1427.4,2.4],
       [-1443.20184,.052,-8447.78457,-.03068],[-343.37891,.052,-6821.04274,1.87913],
       [-1444.03233,3.2,-8451.08065,-1.60148]][-1-site];
     Object.assign(player,{x,y,z,a,p:-.126,ground:true,fly:false,vx:0,vy:0,vz:0,speed:0});
     walkingView.reset();WorldStream.travel(player)
   }else if(site<0){
     const [x,z,a]=[[CDTerrain.left+260,-3400,-Math.PI/2],[CDTerrain.right-290,-12740,Math.PI/2],[0,CDTerrain.top+250,0],[0,seaStart-20,Math.PI]][-1-site];
     Object.assign(player,{x,z,a,y:460,p:-.36,ground:false,fly:true,vx:0,vy:0,vz:0});
     viewCamera(.06);
     if(typeof WorldStream!=='undefined')WorldStream.travel(player)
   }else if(site!=null){
     if(Online.active)Online.send({t:'motor.cancel',qaLanding:site});
     else warpDistrict(site)
   }
   run.setup=r(ms()-origin);run.after=[r(player.x),r(player.z),r(player.y)];
   last=origin;on=true;return [tag,run.setup,run.after]
 }
 function begin(stamp){
   // This variant boards on the earliest live simulation frame, without
   // giving the QA bridge time to read a screenshot or body text first.
   if(config.immediate&&firstReady&&!guard?.awaitStart&&!runs.length)setup('drive',config.immediate);
   const t=ms();
   if(trace){
     if(firstReady)trace.start();
     trace.begin(config.traceEvery||run&&run.frames.length<24||t-last>44,stamp)
   }
   if(run){
     if(stage==='drive'||stage==='online')drive();
     if(stage==='drive'&&config.skid){
       const elapsed=t-run.start;
       if(elapsed>1220&&elapsed<1600){
         pressed.add('Space');pad.y=0
       }else pressed.delete('Space')
     }
     if(stage==='flight'){
       pad.y=-1;
       if(config.turbo)pressed.add('ShiftLeft')
     }
   }
   row={t,stamp,gap:t-last,work:{},tier:budget.tier};
   // Simulate the wardrobe reward that a local delivery can grant in
   // motion. Use the real inventory path, then wait for the HUD image.
   if(config.gift&&stage==='drive'&&!run.gift&&t-run.start>1750){
     giftImage=$('wearOpen').querySelector('image')?.getAttribute('href');
     run.gift={index:run.frames.length,at:r(t),granted:Pack.giftRider(),speed:r(abs(vehicle?.sp||0)*3.6)};
     run.gift.cost=r(ms()-t)
   }
   last=t
 }
 let giftImage;
 const pairs=(obj,n)=>Object.entries(obj).filter(d=>d[1]>.2).sort((a,b)=>b[1]-a[1]).slice(0,n).map(([k,v])=>[k,r(v)]);
 function end(){
   trace?.end();
   const t=ms(),q=row;row=null;if(!q)return;
   if(firstReady&&initial.length<45)initial.push([r(q.t),r(q.gap),r(t-q.t),gate||'-',pairs(q.work,5)]);
   if(!run){
     if(q.gap>46&&firstReady)marks.push([r(t),r(q.gap),r(t-q.t),pairs(q.work,6)]);
     return
   }
   const c=vehicle||player,d=run.frames.length;
   const counts=d%12===0?CDRoads.stats():null;
   const mask=document.getElementById('districtPrep');
   if(mask&&!mask.hidden){
     run.progress??=[];const p=mask.textContent;
     if(run.progress.at(-1)?.[1]!==p)run.progress.push([r(q.t-run.start),p]);
     run.loaded=r(t-run.start)
   }
   const speed=c===player&&player.fly?hypot(c.vx,c.vz):c.sp||0;
   const frame=[r(q.t),r(q.gap),r(t-q.t),r(c.x),r(c.y),r(c.z),r(speed),q.tier,
     counts?[counts.served,counts.queued,counts.near,counts.mid,counts.far,renderer.info.render.calls,Math.round(performance.memory?.usedJSHeapSize/1048576||0),
       Math.round(counts.bytes/1048576),renderer.info.render.triangles,renderer.info.memory.geometries,renderer.info.memory.textures,r(BasinRain.power()),counts.priority||0]:null,pairs(q.work,14),r(q.t-q.stamp),r(driveCam||0)];
   run.frames.push(frame);
   if(config.districts&&counts){
     const east=Longquan.stats(),homes=CDRoads.walkUps.stats();
     (run.detail??=[]).push({frame:d,queued:counts.queued,priority:counts.priority,
       east:east.coarse,fine:east.fine,preview:east.preview,shops:CDRoads.shopQA.mounted,
       floors:homes.floors,rooms:homes.furnished,grilles:homes.cages})
   }
   if(config.collision&&stage==='drive'){
     if(!run.collision&&targetCar.hull<targetCar.hullMax){
       run.collision={at:r(q.t),frame:d,from:r(abs(run.frames[d-1]?.[6]||0)*3.6),to:r(abs(speed)*3.6),target:r(targetCar.hull),max:r(targetCar.hullMax)}
     }
     if(run.collision)run.collision.stamps=max(roadTreads.length,run.collision.stamps||0)
   }
   if(run.gift&&!run.gift.shown){
     const img=$('wearOpen').querySelector('image')?.getAttribute('href');
     if(giftImage&&img!==giftImage&&img?.startsWith('data:image/png'))run.gift.shown=r(t-run.gift.at)
   }
   if(d<1)run.gate=[gate,paused,hudPause,freeCursor,typeof vehicle?.style==='number'?vehicle.style:'-'];
   if(t-run.start>=run.duration){
     run.end=r(t);run.gl=renderer.getContext().getError();run.lost=renderer.getContext().isContextLost();
     run.stats=CDRoads.stats();run.finished=[frame[3],frame[4],frame[5]];run.car=!!vehicle;
     if(run.site!=null)run.floor=r(floorAt(c.x,c.y+.2,c.z));
     run.horizon=Horizon.report();run.high=budget.drivingPeak;
     if(stage==='flight'&&config.turbo)pressed.delete('ShiftLeft');
     if(stage==='drive'&&config.skid){pressed.delete('Space');run.stamps=roadTreads.length}
     run=null;pad.x=pad.y=0;stage='rest'
   }
 }
 // Do not call getError() while the entry draw is in flight. On some
 // drivers that query synchronously drains the GPU command buffer.
 const info=()=>({kind:'info',config,born:r(born),ready:firstReady,shown:firstShown,sampled:r(ms()),events,
    location:[r(player.x),r(player.y),r(player.z)],online:Online.active,touch:isTouch&&touchUI,tier:budget.tier,w:W,h:H,
    load:pairs(load,36),places:places(),assets:[parts.length,houses.length,CDPlaces.sites.length,CDPlaces.frontages.size]});
 const report=()=>({kind:'report',trace:trace?.stop(),initial,totals:pairs(totals,38),count,long:long.slice(0,245),marks:marks.slice(0,72),calls:calls.slice(-430),events,loads,tasks,
   memory:window.worldMemory?[...memory,[r(ms()),'end',window.worldMemory()]]:undefined,
   phases:phases.length?phases:undefined});
 const current=()=>({tag:stage,gate,paused,street:StreetStart.ready,online:Online.active,
   driver:!!vehicle,pos:[r(player.x),r(player.z)],cars:cars.filter(c=>!c.dead&&c.motorId).slice(0,4).map(c=>[c.motorId,c.style,r(c.x),r(c.z)]),done:!run});
 function signature(){
   let sum=2166136261,last=0;
   function put(x){sum=Math.imul(16777619,sum^x)>>>0}
   function word(s){for(let i=0;i<s.length;i++)put(s.charCodeAt(i))}
   for(const h of houses){
     word(h.name||'');word(h.kind||'');
     for(const n of [h.x,h.z,h.w,h.d,h.H,h.all.length])put(round(n*1000))
   }
   const lots=sum;
   const chunks=[];
   for(const t of parts){
     word(t.type);
     for(const n of [t.x,t.y,t.z,t.w,t.h,t.d,t.l,t.draw.length])put(round(n*1000));
     if(++last%10000===0)chunks.push(sum)
   }
   return {kind:'signature',lots,parts:sum,chunks,urban:UrbanBlocks.stats(),trees:StreetGarden.report()}
 }
 function surface(){
   const g=roadTexture.getContext('2d'),w=g.canvas.width,h=g.canvas.height;
   let grasses=0,sum=2166136261,colors=sum,bad=0;
   const probe=typeof PebbleSpots.grass==='function';
   for(let y=0;y<h;y+=128){
     const image=g.getImageData(0,y,w,Math.min(128,h-y)).data;
     for(let k=0;k<image.length;k+=4){
       const a=image[k],b=image[k+1],c=image[k+2],on=b>a+10&&b>c+19;
       const j=k>>2;
       if(probe&&PebbleSpots.grass(west+(j%w)*2+1,north+(y+Math.floor(j/w))*2+1)!==on)bad++;
       if(on)grasses++;
       sum=Math.imul(sum^(on?1:0),16777619)>>>0;
       colors=Math.imul(colors^(a*65536+b*256+c),16777619)>>>0
     }
   }
   return {kind:'surface',w,h,grasses,sum,colors,probe,bad}
 }
 // Compare the prefetched image against a normal, uncached fitting-room
 // draw. This probe runs after the last drive so it cannot warm the test.
 let portraitResult=null;
 function checkPortrait(){
   const style=People.of(initialAppearance,true,{}),flight=People.of({...initialAppearance,fly:true},true,{});
   async function pixels(s){
     const image=new Image();
     image.src=CharacterView.portrait(s,true);
     await image.decode();
     const dest=document.createElement('canvas');dest.width=dest.height=116;
     const g=dest.getContext('2d',{willReadFrequently:true});
     g.drawImage(image,0,0);return g.getImageData(0,0,116,116).data
   }
   function delta(a,b){
     let sum=0,different=0,shown=0;
     for(let i=0;i<a.length;i++){
       sum+=Math.abs(a[i]-b[i]);
       if(Math.abs(a[i]-b[i])>8)different++;
       if(i%4===3&&a[i])shown++
     }
     return {shown,mean:r(sum/a.length),large:r(100*different/a.length)}
   }
   const snapshots=[style,flight];
   if(firstLook)snapshots.push(firstLook);
   Promise.all(snapshots.map(s=>Promise.all([pixels(s),pixels({...s,compare:1})]).then(([a,b])=>delta(a,b)))).then(([walk,air,street])=>{
     portraitResult={kind:'portrait',...walk,air,street}
   }).catch(e=>{portraitResult={kind:'portrait',error:String(e)}});
   return true
 }
 // Standalone diagnostic only. Skip approximately 130 ms of callbacks
 // after the timed drive. The genuine F3 HUD must retain the prior frame.
 let meterUntil=0;
 return {hooks,wrap,steps,step,begin,end,setup,info,report,current,signature,surface,
    missFrame(){budget.drivingPeak=null;meterUntil=ms()+130;return true},
    skip(){return meterUntil>0&&ms()<meterUntil},
    meter(){
      const {left,top,right,bottom}=loadMeter.getBoundingClientRect();
      return {kind:'meter',peak:budget.drivingPeak,visible:!loadMeter.hidden,text:loadMeter.textContent,
        fits:left>=0&&top>=0&&right<=innerWidth&&bottom<=innerHeight}
    },
    checkTerrain(){Peak.checksum().catch(e=>window.peakResult={kind:'peak',error:String(e)});return true},
    checkPortrait,get portrait(){return portraitResult},
    board(){const c=cars.find(o=>o.motorId&&!o.dead&&o.style===config.style&&o.motorOwner===Online.me.id);
      if(!c)return false;
      return Online.send({t:'motor.board',id:c.motorId,seq:2})},
    leave(){if(vehicle)board();return true},
    get progress(){return run?ms()-run.start:1e8},
    get done(){return !run},get last(){return {kind:'run',...runs.at(-1)}}}
}
const profile={style:+process.env.SHRJY_WORLD_STYLE||2,speed:+process.env.SHRJY_WORLD_SPEED||46,z:+process.env.SHRJY_WORLD_Z||8,
 glCheck:process.env.SHRJY_WORLD_GL==='1',
 districts:process.env.SHRJY_WORLD_TEST==='districts',
 readProgress:process.env.SHRJY_WORLD_PROGRESS==='1',
 links:process.env.SHRJY_WORLD_LINKS==='1',
 axis:process.env.SHRJY_WORLD_AXIS==='1',dry:process.env.SHRJY_WORLD_RAIN==='0',
 turbo:process.env.SHRJY_WORLD_FAST_FLIGHT==='1',
 gift:process.env.SHRJY_WORLD_GIFT==='1',
 meter:process.env.SHRJY_WORLD_METER==='1',
 traceEvery:process.env.SHRJY_WORLD_TRACE_ALL==='1',
 collision:+process.env.SHRJY_WORLD_IMPACT||0,
 skid:process.env.SHRJY_WORLD_SKID==='1',
 target:+process.env.SHRJY_WORLD_TARGET||2,
 emptyRoad:process.env.SHRJY_WORLD_EMPTY==='1',
 walkers:+process.env.SHRJY_WORLD_WALKERS||0,
 touch:process.env.SHRJY_WORLD_TOUCH==='1',
 start:+process.env.SHRJY_WORLD_START||0,rain:process.env.SHRJY_WORLD_RAIN==='1',
 sweep:process.env.SHRJY_WORLD_SWEEP==='1',
 immediate:process.env.SHRJY_WORLD_AUTO==='1'?(+process.env.SHRJY_WORLD_MS||11500):0};
export function instrument(code){
 process.env.SHRJY_WORLD_REV=createHash('sha256').update(code).digest('hex');
 if(profile.districts){
   code=code.replace('return {draw,update,retire','return {get mounted(){return nearby.size},draw,update,retire')
      .replace('return {init,nearLots,segments,','return {shopQA:ShopTrim,init,nearLots,segments,');
   assert(code.includes('mounted(){return nearby.size}')&&code.includes('shopQA:ShopTrim'))
 }
 if(profile.touch){
   const touch="isTouch=matchMedia('(pointer:coarse)').matches";
   assert.equal(code.split(touch).length,2);code=code.replace(touch,'isTouch=true')
 }
 if(profile.axis){
   // Use the same surveyed centreline and driver's inputs as tianfu-drive.
   // Do not import its fixed-step clock, scene capture or traffic controls.
   const axis=readFileSync(new URL('./tianfu-route.js',import.meta.url),'utf8');
   const lanes=axis.slice(axis.indexOf(' const northEnd='),axis.indexOf(' function boot('));
   const steer=axis.slice(axis.indexOf(' function steer('),axis.indexOf(' // Optional test driver'));
   assert(lanes.includes('function pose(')&&steer.includes('pad.y='));
   code=code.replace('Online.init();difficulty=1;',s=>'window.axisPilot=()=>{const R=CDRoads,P=CDPlaces;\n'+lanes+steer+'\nreturn {pose,steer}};\n'+s)
 }
 if(process.env.SHRJY_WORLD_SURFACE==='1')
   code=code.replace('return {draw,near,open,reset,react,around,bake,terrain}','return {draw,near,open,reset,react,around,bake,terrain,grass}');
 if(process.env.SHRJY_WORLD_PEAK==='1'){
   const head='minX,maxZ,floorY,ground,occupied,roadAt,ray,dig';
   assert.equal(code.split(head).length,2);
   code=code.replace(head,`async checksum(){
     const sha=async a=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a)),b=>b.toString(16).padStart(2,'0')).join('');
     const hash=[];
     for(const a of [top,cap,bandMap,crest,offsets,distances,finer,shores])hash.push(await sha(a));
     const ramps=Object.keys(ramp).filter(k=>ramp[k]).map(k=>[k,ramp[k]]);
     hash.push(await sha(new TextEncoder().encode(JSON.stringify([road,ramps]))));
     window.peakResult={kind:'peak',summary:report(),hash,count:ramps.length}
   },`+head)
 }
 if(process.env.SHRJY_WORLD_PHASES==='1'){
   const head=code.indexOf('const target=vehicle||player;',code.indexOf('function populateView('));
   const tail=code.indexOf('\n}',head);
   assert(head>0&&tail>head);
   const body=code.slice(head,tail).split(';').filter(x=>x.trim()).map(x=>{
     const label=x.split(')').at(-2)?.split('(')[0].trim()||x.trim();
     return x+';WQ.step('+JSON.stringify(label.slice(-36))+');'
   });
   code=code.slice(0,head)+'WQ.step();'+body.join('')+code.slice(tail);
 }
 if(process.env.SHRJY_WORLD_HEAP==='1')code=code.replace('Online.init();difficulty=1;',()=> 'window.worldMemory='+memorySnapshot.toString()+';\nOnline.init();difficulty=1;');
 if(process.env.SHRJY_WORLD_PIXELS==='1')code=code.replace('Online.init();difficulty=1;',()=> 'window.worldPixels='+worldPixels.toString()+';\nOnline.init();difficulty=1;');
 if(process.env.SHRJY_WORLD_LOCAL==='1')code=code.replace("let canRun=typeof Worker","let canRun=false&&typeof Worker").replace("Peak.preheat();","void 0;");
 const needle='Online.init();difficulty=1;';
 if(process.env.SHRJY_WORLD_EDGES==='1'){
   const api='return {begin,apply,warm,levels,';
   assert.equal(code.split(api).length,2);
   code=code.replace(api,api+'resetQaHistory(){has=false},')
     .replace(needle,()=> 'window.edgePixels='+edgePixels.toString()+';\n'+needle)
 }
 const names='beginGame restart populateView display drawInterface simulate viewCamera clearCanopy daylight drawGarden renderTown drawFlow shadowsUnder drawEffects drawServices drawHUD shadowPass reflectionPass cameraPass carMotion walkTown controlHero battleTick drawHand updateSites guideBlock drawInvaders drawFires drawPulses lampHalos birds diveView raceView runEffects runDebris skyShadows motionShadowsView spawnTraffic skyLight budgetTick'.split(' ');
 if(profile.collision)names.push('drawBattleHUD','makeTreadBatch','drawTreads','mapHUD','hitCar','sfx','shatter','wreck','playSample','spark');
 const a=[...names,'parkReal','parkFront','paveBasin','viaducts','docks','parkLife','sealCustomPanels','setupRun','initActors','personMesh','carMesh','primeProgram','initQuest','syncUI','syncGuard','syncLook','syncBelt','stationLabel','boardingTarget','equip','enterSoloBoost'].filter(k=>code.includes('function '+k+'(')).map(k=>k+'=WQ.wrap("'+k+'",'+k+');').join('\n')+
   ['citySteps','metroSteps','restartSteps','placeSteps','grainSteps','districtTextures'].filter(k=>code.includes('function* '+k+'(')).map(k=>'const wq'+k+'='+k+';'+k+'=(...a)=>WQ.steps("'+k+'",wq'+k+'(...a));').join('\n');
 const trace=process.env.SHRJY_WORLD_TRACE==='1'?',('+watchView.toString()+')('+(process.env.SHRJY_WORLD_MATERIALS==='1')+','+(process.env.SHRJY_WORLD_FLUSH==='1')+')':'';
 const skip=profile.meter?'if(WQ.skip()){requestAnimationFrame(loop);return}':'';
 const mark='const WQ=window.WQ=('+probe.toString()+')('+JSON.stringify(profile)+trace+');\n'+a+'\nconst qLoop=loop;loop=function(stamp){'+skip+'WQ.begin(stamp);try{return qLoop(stamp)}finally{WQ.end()}};\n';
 if(profile.collision){
   const cut=code.includes('return {anticipate,pump,wreck,draw,step,reset,report,roof}')?
     'return {anticipate,pump,wreck,draw,step,reset,report,roof}':'return {wreck,draw,step,reset,report,roof}';
   if(code.includes(cut)){
     const parts=['capture','breakUp','skin','damaged','kit','shorter','seal','blocks'];
     code=code.replace(cut,'window.wqPieces=wrap=>{'+parts.map(k=>k+'=wrap("@"+'+JSON.stringify(k)+','+k+')').join(';')+'};'+cut);
     code=code.replace(needle,needle+'window.wqPieces(WQ.wrap);')
   }
 }
 assert.equal(code.split(needle).length,2);
 if(process.env.SHRJY_WORLD_DETAIL){
   code=code.replace('const loading=mapPreparation(roadSteps);',x=>x+'\nwindow.wqTile=wrap=>{'+
     ['retire','stream','lots','seedLots','trees','forest','gardensAt','ensureOwners','apertures'].filter(k=>code.includes('function '+k+'(')).map(k=>k+'=wrap("@'+k+'",'+k+');').join('')+
     'ShopTrim.update=wrap("@shopTrim",ShopTrim.update);Batch.prototype.finish=wrap("@pack",Batch.prototype.finish);};');
   code=code.replace(needle,()=>mark+'window.wqTile?.(WQ.wrap);'+needle)
 }else code=code.replace(needle,()=>mark+needle)
 return code
}
await inspectedRoom(import.meta.url,()=>{},instrument);
export function summarize(o){
 const pick=(r,i)=>r.map(t=>t[i]).sort((a,b)=>a-b);
 const q=a=>[.5,.95,.99,1].map(x=>a[Math.min(a.length-1,Math.floor(x*a.length))]);
 const frames=o.frames,wall=pick(frames,1),cpu=pick(frames,2);
 const runs=frames.map((v,i)=>[v,i]).sort(([x],[y])=>y[1]-x[1]).slice(0,5);
 const h={tag:o.tag,gate:o.gate,n:frames.length,setup:o.setup,first:wall.length&&frames[0][1],gap:q(wall),cpu:q(cpu),
    gt50:wall.filter(t=>t>50).length,gt100:wall.filter(t=>t>100).length,gt250:wall.filter(t=>t>250).length,
    start:o.after,end:o.finished,peak:Math.max(...frames.map(f=>Math.abs(f[6]))),queue:o.stats.queued,lost:o.lost,
    spikes:runs.map(([v,i])=>[i,v[1],frames[i-1]?.[2],frames[i-1]?.[9].slice(0,5)])};
 return h
}
export default async function({work,launch,wait,snap,until,at,click,auth,exit,key,streetPhone,srv,origin}){
 const mode=process.env.SHRJY_WORLD_TEST||'solo',length=+process.env.SHRJY_WORLD_MS||11500;
 if(profile.immediate)assert.equal(mode,'solo');
 if(profile.emptyRoad)assert.equal(mode,'solo');
 if(profile.walkers)assert(mode==='room'&&profile.z===-4470&&!profile.axis);
 const name='trace-'+mode;
 if(profile.meter)assert.equal(mode,'solo');
 const f3='["keydown","keyup"].forEach(type=>document.body.dispatchEvent(new KeyboardEvent(type,{code:"F3",key:"F3",bubbles:true,cancelable:true})))';
 const meter=profile.meter?['WQ.missFrame()',until('WQ.meter().peak?.gap>=120'),f3,
   until('WQ.meter().visible'),'WQ.meter()',snap('driver-meter'),f3,until('!WQ.meter().visible')]:[];
 const width=+process.env.SHRJY_WORLD_W||960,height=+process.env.SHRJY_WORLD_H||540;
 const segment=(name,d,site)=>[profile.immediate&&name==='drive'?until('WQ.current().driver'):'WQ.setup("'+name+'",'+d+(site==null?'':','+site)+')',
   ...(site!=null&&process.env.SHRJY_WORLD_CAPTURE==='1'?[snap(name+'-loading')]:[]),
   ...Array.from({length:Math.floor(d/12500)},(_,i)=>until('WQ.progress>'+((i+1)*12500))),
   until('window.WQ.done'),'WQ.last',snap(name),'WQ.current()'];
 const start=[until(at('#playNow')),click('#playNow'),until('window.WQ&&'+at('#splash')+'.dataset.stage==="street"'),
    ...profile.immediate?[]:['WQ.info()']];
 if(mode==='room'){
   const {ctx}=srv.r,motor=ctx.modules.motor,join=motor.join;
   let visit=0;
   motor.join=p=>{
     join(p);p.nextSpawn=ctx.clock()+130000;
     if(profile.walkers&&/^同路\d$/.test(p.name))return;
     if(visit++)return;
     p.cash=50000000;
     const dense=profile.z===-4470;
     const z=profile.axis?profile.z:dense?-4470:8;
     const [x,a]=profile.axis?new Map([[-12660,[-916.783,-3.122]],[-11920,[-904.048,3.122]],[2000,[-540.763,3.136]]]).get(z):
       [dense?-706.54:-593.91,3.117];
     assert(ctx.teleport(p,x-1.84,0,z,a));
     motor.handle(p,{t:'motor.buy',style:profile.style,x,y:0,z,a,seq:1});
     assert(motor.garageCar(p,profile.style))
   }
 }
 if(mode==='refresh'){
   const initialize=[...auth(4),...exit,until('WQ.current().street'),'window.faults'];
   await launch(name,initialize.filter(s=>!s.startsWith(':grab ')),width,height)
 }
 const landings=new Map([[1648,[-1594.8,.05,-12894]],[20,[-890,.05,-4551]],[44,[19801.4,.05,-1411.27]],
    [28,[-2294,76.05,-1386]],[0,[-165.18,.05,191.83]]]);
 const moves=[];
 if(mode==='transfer'){
   // Only this isolated fixture supplies fixed destinations. All real
   // room shifts, position updates, server saves and WebSocket traffic
   // still pass through teleport() and the standard session receiver.
   const {ctx}=srv.r,motor=ctx.modules.motor,handle=motor.handle;
   motor.handle=function(p,m,...args){
     if(m.t!=='motor.cancel'||!landings.has(m.qaLanding))return handle.call(this,p,m,...args);
     const shift=p.shift;
     assert(ctx.teleport(p,...landings.get(m.qaLanding),.23,true));
     moves.push([m.qaLanding,p.shift-shift,p.x,p.y,p.z])
   }
 }
 const trips=()=>[...segment('before',1600),...segment('park',3500,1648),...segment('away',3100,20),...segment('east',3500,44),...segment('west',3500,28),...segment('home',2900,0)];
 const list=mode==='hop'?[...start,...trips()]:
    mode==='transfer'?[...auth(6).filter(s=>!s.startsWith(':grab ')),'WQ.info()',...trips(),...exit,until('WQ.current().street')]:
    mode==='edge'?[...start,...segment('far-west',2800,-1),...segment('far-east',2800,-2),...segment('far-north',2800,-3),...segment('far-south',2800,-4)]:
    mode==='districts'?[...start,...segment('lookout',5100,-1),...segment('home-one',5500,-2),
       ...segment('home-two',5500,-3),...segment('upstairs',5100,-4)]:
    mode==='audit'?[...start,'WQ.signature()',...segment('before',1400)]:
    mode==='refresh'?[until(at('#joinOnline')),click('#joinOnline'),until(at('#onGo')),click('#onGo'),...streetPhone(),
       'WQ.info()',...segment('refresh',3900),...exit,until('WQ.current().street')]:
    mode==='room'?[...auth(6).filter(s=>!s.startsWith(':grab ')),'WQ.info()','WQ.current()',until('WQ.current().cars.length>0'),
       'WQ.board()',until('WQ.current().driver'),...segment('online',length),'WQ.leave()',until('!WQ.current().driver'),
       ...exit,...process.env.SHRJY_WORLD_WAIT_HOT==='1'?[until('WQ.current().street')]:[],wait(280),click('#joinOnline'),until(at('#onGo')),click('#onGo'),...streetPhone(),...segment('return',3900),...exit,until('WQ.current().street')]:
    [...start,...segment('drive',length),...meter,...segment('flight',7400)];
 if(profile.immediate)list.push('WQ.info()');
 if(profile.readProgress){
   assert.equal(mode,'refresh');
   if(process.env.SHRJY_WORLD_CAPTURE==='1'){
     const cut=list.indexOf(click('#joinOnline'));assert(cut>=0);
     list.splice(cut+1,0,until(at('#onProgress[data-network="2"]')+'&&Number('+at('#onProgress')+'.dataset.step)>=3'),snap('entry-stage'))
   }
 }
 if(process.env.SHRJY_WORLD_PHONE_SHOT==='1'){
   const cut=list.findIndex(k=>k===click('#sheet.phone .ios-homebar'));assert(cut>=0);
   list.splice(cut,0,wait(450),snap('first-phone'))
 }
 if(process.env.SHRJY_WORLD_PIXELS==='1')list.push('worldPixels()');
 if(process.env.SHRJY_WORLD_EDGES==='1')list.push('edgePixels()');
 if(process.env.SHRJY_WORLD_PORTRAIT==='1')list.push('WQ.checkPortrait()',until('WQ.portrait'),'WQ.portrait');
 if(profile.glCheck)list.push('({kind:"gl",details:window.worldGLErrors})');
 if(process.env.SHRJY_WORLD_SURFACE==='1')list.push('WQ.surface()');
 if(process.env.SHRJY_WORLD_PEAK==='1')list.push('WQ.checkTerrain()',until('window.peakResult'),'window.peakResult');
 list.push('WQ.report()','window.faults');
 const perform=()=>withMemory(work,()=>launch(name,list,width,height));
 const {log,profiles}=profile.walkers?await (await import('./world-clients.mjs')).withWalkers(origin,srv,profile.walkers,perform):{log:await perform()};
 const data=log.split(/\r?\n/).filter(x=>x.startsWith('{"')).map(x=>JSON.parse(x));
 const info=data.find(q=>q.kind==='info'),report=data.find(q=>q.kind==='report'),items=data.filter(q=>q.kind==='run');
 if(profile.glCheck)assert.deepEqual(data.find(q=>q.kind==='gl')?.details,[]);
 assert(info&&report&&items.length);
 if(profile.touch)assert(info.touch,'touch controls were not active');
 const result={info,report,runs:items,summary:items.map(summarize),signature:data.find(q=>q.kind==='signature'),portrait:data.find(q=>q.kind==='portrait')};
 result.revision=process.env.SHRJY_WORLD_REV;result.moves=moves;
 if(profiles)result.walkers=profiles;
 if(process.env.SHRJY_WORLD_SURFACE==='1')result.surface=data.find(q=>q.kind==='surface');
 if(process.env.SHRJY_WORLD_PEAK==='1')result.peak=data.find(q=>q.kind==='peak');
 if(process.env.SHRJY_WORLD_PIXELS==='1')result.pixels=data.find(q=>q.kind==='pixels');
 if(process.env.SHRJY_WORLD_EDGES==='1')result.edges=data.find(q=>q.kind==='edgePixels');
 if(profile.meter)result.meter=data.find(q=>q.kind==='meter');
 writeFileSync(join(work,'profile.json'),JSON.stringify(result));
 if(profile.readProgress){
   const rows=info.events.filter(e=>e[1]==='progressUI'),at=k=>info.events.find(([t,e])=>e===k)?.[0];
   const networks=info.events.filter(e=>e[1]==='net'),received=networks.find(e=>e[2]===2),used=networks.find(e=>e[2]===3);
   assert(received?.[0]<at('built')&&used?.[0]>=at('built'),'welcome must wait for built');
   const steps=new Set();let prev=-1;
   for(const [t,,[net,n,network,stage,count,now,total,alt,scale]] of rows){
     assert(n>=prev&&n<=total);prev=n;
     assert.equal(total,17);assert.equal(n,now);assert.equal(count,n+' / '+total);
     assert(alt.includes(count)&&alt.includes(stage)&&stage&&network);
     assert(Math.abs(parseFloat(scale.slice(7))-n/total)<.00001,scale);
     if(net===2){steps.add(n);assert(t>=received[0])}
     if(n===total||net===3)assert(t>=at('built'))
   }
   for(const n of [2,5,9,11,12,13,14,15,16])assert(steps.has(n),'missing visible checkpoint '+n);
   assert(rows.some(([, ,q])=>q[0]===1)&&rows.some(([, ,q])=>q[3].includes('首帧')));
   console.log('PASS entry UI',rows.length,'updates',Array.from(steps).join(','))
 }
 if(profile.meter){
   const m=result.meter;
   assert(m?.visible&&m.fits&&m.peak?.gap>=120&&m.peak.costs?.length===4,JSON.stringify(m));
   assert(Math.abs(m.peak.cpu-m.peak.costs.reduce((a,b)=>a+b,0))<=2);
   assert(m.text.includes(m.peak.costs.join(' / ')));
 }
 if(process.env.SHRJY_WORLD_EDGES==='1'){
   const a=result.edges;
   assert(a&&!a.error&&a.results.length&&a.results.some(s=>s.level===0),JSON.stringify(a));
   for(const s of a.results)assert(s.spread>500&&s.control<5&&s.max<5&&s.repeatMax<5&&s.mean<.1,JSON.stringify(s));
   for(const [level,samples] of a.samples)assert.equal(samples,level);
 }
 if(profile.collision){
   const hit=items.find(q=>q.tag==='drive')?.collision;
   assert(hit?.from>200&&hit?.target<hit?.max,JSON.stringify(hit))
 }
 if(profile.skid)assert(items.find(q=>q.tag==='drive')?.stamps>0,'missing real skid marks');
 if(profile.gift){
   const gift=items.find(q=>q.tag==='drive')?.gift;
   assert(gift?.granted&&gift.shown&&gift.speed>200,JSON.stringify(gift))
 }
 if(process.env.SHRJY_WORLD_SURFACE==='1')assert.equal(result.surface.bad,0);
 if(process.env.SHRJY_WORLD_PEAK==='1')assert.equal(result.peak?.hash?.length,9,result.peak?.error);
 if(process.env.SHRJY_WORLD_PIXELS==='1'){
   const a=result.pixels;
   assert(a&&a.layers.length===9&&!a.gl&&a.swapped.bad>100,JSON.stringify(a));
   for(const test of [a.correct,...a.layers])assert(test.spread>500&&test.max<5&&test.mean<.1,JSON.stringify(test))
 }
 if(process.env.SHRJY_WORLD_PORTRAIT==='1'){
   const a=result.portrait;
   if(mode==='room'||mode==='refresh')assert.ok(a?.street,'Missing online appearance sample');
   for(const image of [a,a?.air,...(a?.street?[a.street]:[])]){
     assert(image?.shown>1200&&image.mean<.8&&image.large<1,JSON.stringify(a))
   }
 }
 console.log('TRACE',work,JSON.stringify({born:info.born,ready:info.ready,shown:info.shown,load:info.load.slice(0,12),summary:result.summary}));
 for(const o of items)assert(!o.gl&&!o.lost&&o.frames.length>2);
 if(mode==='districts'){
   const [pass,one,two,up]=items;
   assert(pass.detail.at(-1).east>0&&pass.detail.at(-1).fine>0);
   for(const o of items)assert(!o.stats.priority&&Math.abs(o.finished[1]-o.floor)<.45,JSON.stringify([o.tag,o.finished,o.floor]));
   for(const o of [one,two,up])assert(o.detail.at(-1).rooms>0&&o.detail.at(-1).shops>0,JSON.stringify(o.detail.at(-1)));
   assert(up.finished[1]>2.7,'upper landing lost support')
 }
 if(mode==='edge'){
   const h=items.at(-1).horizon;
   assert(h.tris>0&&h.eastFaces>0&&h.northFaces>0);
   assert(h.cayTris>0&&h.tidalTris>0,'south coast not ready');
   if(process.env.SHRJY_WORLD_LOCAL==='1')assert.equal(h.offloaded,0)
 }
 for(const o of items)if(o.progress){
   const numbers=o.progress.map(v=>v[1].match(/(\d+)\s*\/\s*(\d+)$/).slice(1).map(Number));
   for(let i=0;i<numbers.length;i++)assert(numbers[i][0]<=numbers[i][1]&&(!i||numbers[i][0]>=numbers[i-1][0]),o.tag);
   assert.equal(numbers.at(-1)[0],numbers.at(-1)[1]);assert(o.loaded<o.duration)
 }
 if(mode==='transfer'){
   assert.equal(moves.length,landings.size);
   for(const [j,[id,delta,x,y,z]] of moves.entries()){
      const o=items[j+1],[px,py,pz]=o.finished;
      assert.equal(o.site,id);assert.equal(delta,1);
      assert(Math.hypot(px-x,pz-z)<1.5&&Math.abs(py-y)<.5&&Number.isFinite(o.floor)&&Math.abs(py-o.floor)<.4,
         JSON.stringify([id,o.finished,o.floor,[x,y,z]]));
      assert(!o.stats.priority)
   }
 }
 if(['room','refresh','transfer'].includes(mode))assert.equal(srv.r.players.size,0)
}
