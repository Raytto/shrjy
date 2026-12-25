 const live=new Set(),outgoing=new Set();
 let previousView=null;
 let lastX=1e8,lastZ=1e8,lastY=0,queue=[],pending=0,served=0,priority=0;
 function retire(t){
   if(t.mesh){InfillDraw.retire(t);WalkUps.retire(t)}
   ShopTrim.retire(t);
   if(t.level===3)lightsDirty=true;
   if(t.mesh){CityProps.retire(t.mesh);scene.remove(t.mesh);t.mesh.geometry.dispose();t.mesh=null}
   live.delete(t);t.level=0
 }
 // All ranges still point into the old, live mesh while a replacement is
 // being assembled. A cut, an explosion or an incoming repair can safely
 // arrive between any two yields. Commit the ranges and mesh together.
 const ranges=b=>[b.begin,b.end,b.walkWall,b.walkSkirt,b.walkBand];
 function restoreRanges(b,r){
   [b.begin,b.end,b.walkWall,b.walkSkirt,b.walkBand]=r
 }
 function* stream(t,level){
   if(level>1){lots(t);ensureOwners(t);yield}
   const g=new Batch();
   let n=0;
   for(const s of t.lines){
     road(g,s,level);
     if(s.laneWalk&&level>=2)groundWalk(g,s);
     if(++n%12===0)yield
   }
   yield;
   tianfuStreet(g,t,level);
   if(level>=2&&t.stops)for(const b of t.stops)station(g,b,level);
   // Derive the skyline from the same plots as nearby buildings. For
   // distant-only loads we can omit low-rise housing and use fewer levels.
   if(level===1&&!t.built&&(t.footprints||t.lines.length>15))lots(t);
   const next=[];
   for(let i=0;i<t.lots.length;i+=16){
     const lots=t.lots.slice(i,i+16),prior=lots.map(ranges);
     forest(g,{lots},level);
     for(let j=0;j<lots.length;j++){
       const b=lots[j];next.push(ranges(b));restoreRanges(b,prior[j])
     }
     yield
   }
   if(level>=2){gardensAt(g,t,level);yield;yield* trees(g,t,level===3)}
   if(level>=2&&t.j===4&&(t.i===-5||t.i===-4))yield* huayangRiver(g,t,level);
   yield;
   const m=g.finish();
   retire(t);
   for(let i=0;i<next.length;i++)restoreRanges(t.lots[i],next[i]);
   if(m){
     t.mesh=m;m.name='成都街区 '+t.i+','+t.j+' / '+level;
     CityProps.mount(g,m,true);scene.add(m)
   }
   if(level===3)lightsDirty=true;
   live.add(t);t.level=level;served++;RubbleNet.stream(t)
 }
 function plan(x,z,y,force=false){
   if(!ready)return 0;
   const jump=abs(lastX-x)+abs(lastZ-z)>610;
   const view=typeof MobileScene==='undefined'?null:MobileScene?.view;
   if(force||jump||previousView!==view||abs(lastX-x)+abs(lastZ-z)>56||abs(lastY-y)>130){
     if(view&&previousView!==view)fine.trim?.((view.radius-8)*512);
     previousView=view;
     lastX=x;lastZ=z;lastY=y;
     const staged=new Map(queue.filter(o=>o.step).map(o=>[o.t,o]));
     priority=0;
     const jobs=[],tier=budget?.tier??2,wide=tier>=3&&!isTouch,
       reach=view?.roads??(isTouch?1830:wide?2810:2390);
     const i=floor(x/tileSpan),j=floor(z/tileSpan),n=ceil(reach/tileSpan)+1;
     for(let a=i-n;a<=i+n;a++)for(let b=j-n;b<=j+n;b++){
       const t=tiles.get(id(a,b));if(!t)continue;
       const d=hypot(x-t.x,z-t.z,max(0,y)*.53);
       const level=d<(wide?654:541)+(t.level===3?76:0)?3:
        d<(view?.blocks??(wide?1380:1150))+(t.level===2?95:0)?2:d<reach?1:0;
       if(!level||t.level===level)continue;
       // Measure from the actual tile edge, especially near a corner.
       // Descending flyers must acquire the ground before touching it.
       const edge=hypot(max(0,abs(x-t.x)-tileSpan/2),max(0,abs(z-t.z)-tileSpan/2));
       const near=level===3&&(edge<176||d<490),prior=staged.get(t);
       if(near)priority++;
       jobs.push({t,d,level,near,edge,step:prior?.level===level?prior.step:null})
     }
     // The avatar can reverse or jump again before the next idle slice.
     // Replace the list rather than retiring an obsolete destination.
     outgoing.clear();
     for(const t of live)if((x-t.x)**2+(z-t.z)**2>(reach+161)**2){
       if(view)outgoing.add(t);else retire(t)
     }
     for(const t of blocks)if(!t.level&&(x-t.x)**2+(z-t.z)**2>(reach+200)**2){
       if(view)outgoing.add(t);else freeLots(t)
     }
     // pop() serves the tail, so true (contact work) must sort last.
     queue=jobs.sort((a,b)=>a.near-b.near||b.edge-a.edge||b.d-a.d);pending=queue.length
   }
   return priority
 }
 function recycle(end){
   if(!previousView)return;
   const reach=previousView.roads;
   for(const t of outgoing){
     if(performance.now()>=end)return;
     outgoing.delete(t);
     const d=(lastX-t.x)**2+(lastZ-t.z)**2;
     if(t.level&&d>(reach+161)**2){
       retire(t);Vista.invalidate();shadowDirty=true
     }
     if(!t.level&&d>(reach+200)**2)freeLots(t)
   }
 }
 function advance(job,i){
   job.step??=stream(job.t,job.level);
   if(!job.step.next().done)return false;
   if(i===queue.length-1)queue.pop();else queue.splice(i,1);
   if(job.near){priority--;if(!priority)shadowDirty=true}
   if(!queue.length){Vista.invalidate();shadowDirty=true}
   return true
 }
 function pump(end,nearOnly=false,limit=Infinity){
   while(queue.length&&(!nearOnly||priority)&&performance.now()<end){
     if(advance(queue.at(-1),queue.length-1)&&!--limit)break
   }
   return priority
 }
 // On a phone only a tile at the actual contact boundary can hold local
 // movement. Finish that tile even when the camera sorted another one first.
 function frontier(x,z,pad,end=0){
   let count=0;
   const r=tileSpan/2+pad;
   for(let i=queue.length-1;i>=queue.length-priority;i--){
     const job=queue[i],t=job.t;
     if(abs(t.x-x)>=r||abs(t.z-z)>=r)continue;
     while(end&&performance.now()<end&&queue[i]===job)advance(job,i);
     if(queue[i]===job)count++
   }
   return count
 }
 // Backstop for a very slow device crossing a tile boundary. The queue
 // starts hundreds of metres out; the player may never overtake it.
 function contactDue(x,z){
   if(!priority)return false;
   const r=tileSpan/2+38;
   for(let i=queue.length-1;i>=queue.length-priority;i--){
     const t=queue[i].t;
     if(abs(t.x-x)<r&&abs(t.z-z)<r)return true
   }
   return false
 }
 function update(x,z,y,managed=false){
   if(!ready)return;
   signalClock.value=cityPhase();
   earth.refresh(x,z);
   const jump=abs(lastX-x)+abs(lastZ-z)>610;
   plan(x,z,y);
   // Direct draws (postcards, stills and the editor) have no frame loop.
   // Live play prepares contacts first, then spends the measured slack
   // after the frame, even when the foreground queue is large.
   if(!managed){
     const end=performance.now()+3.1;
     pump(Infinity,true);
     while(jump&&queue.length&&queue.at(-1).d<860)pump(Infinity,false,1)
     pump(end)
   }
   Vista.update(x,z,managed);
   ShopTrim.update(x,z,y,managed);
   WalkUps.update(x,z,y,managed);
   InfillDraw.update(x,z,y);
   apertures(x,z);
   if(jump)shadowDirty=true
 }
 // The parent tile can be replaced between draw and this pass. Both
 // builders validate the live mesh again and only append whole batches.
 function detail(end){
   if(WalkUps.queued)WalkUps.pump(end);
   if(ShopTrim.queued&&performance.now()+.23<end)ShopTrim.pump(end)
 }
 // The fixed shadow atlas already includes the buildings and gantries.
 // Repeating those draws in the moving-object pass only wastes GPU work.
 function showStatic(visible){for(const t of live)if(t.mesh)t.mesh.visible=visible}
 function stats(){
   let near=0,mid=0,far=0,triangles=0,bytes=0,buildings=0;
   for(const t of live){
     if(t.level===1)far++;else if(t.level===2)mid++;else near++;
     buildings+=t.lots.length;
     if(!t.mesh)continue;
     const g=t.mesh.geometry;triangles+=g.index.count/3;
     bytes+=g.index.array.byteLength+g.attributes.position.array.byteLength+g.attributes.profile.array.byteLength+g.attributes.cdSub.array.byteLength
   }
   return {segments:segments.length,tiles:tiles.size,near,mid,far,triangles,bytes,buildings,served,queued:queue.length,pending,priority}
 }
