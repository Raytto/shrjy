// World-space roads. Permanent centre lines and their index are shared by
// physics, the two maps and every level of detail. Street props stream
// into the same destructible grid as the metre-scale software park.
/* @include chengdu-map/props.js */
/* @include chengdu-map/brt-fleet.js */
const CDRoads=(()=>{
 const places=()=>CDPlaces;
 const tileSpan=448,step=64,slots=2048;
 /* @include chengdu-map/road-cells.js */
 // The SA2 survey covers hundreds of thousands of 64 m cells. Keep one
 // compact chain per cell even on desktop. Standalone survey readers that
 // omit the contact-grid class can still inspect the expanded reference.
 const fine=globalThis.parkMobileDevice?new MobileRoadCells(slots):
   typeof CellChains==='function'?new RoadCells():new Map();
 const tiles=new Map(),knots=new Map(),segments=[],axes=[],marks=[];
 const id=(i,j)=>i*slots+j,cell=(x,z)=>floor(x/step)*slots+floor(z/step);
 const grade=r=>r.kind==='motorway'?0:r.kind==='trunk'?1:r.kind==='primary'?2:r.kind==='secondary'?3:r.kind==='tertiary'?4:r.kind==='service'?6:5;
 const roadWet={h:-1.2,vx:.08,vz:.17,depth:2.4,city:true};
 let ready=false,active=false;
 /* @include chengdu-map/walk-offsets.js */
 /* @include chengdu-map/deck-offsets.js */
 /* @include chengdu-map/south-offsets.js */
 Object.assign(deckOffsets,southernOffsets);
 /* @include chengdu-map/pidu-offsets.js */
 Object.assign(deckOffsets,piduOffsets);
 /* @include chengdu-map/network.js */
 /* @include chengdu-map/connections.js */
 /* @include chengdu-map/east-data.js */
 /* @include chengdu-map/east-districts.js */
 /* @include chengdu-map/campus-roads.js */
 /* @include chengdu-map/west-road-data.js */
 /* @include chengdu-map/west-roads.js */
 /* @include chengdu-map/huayang-roads.js */
 /* @include chengdu-map/swufe-roads.js */
 /* @include chengdu-map/swun-roads.js */
 /* @include chengdu-map/outer-joins.js */
 /* @include chengdu-map/city-edges.js */
 /* @include chengdu-map/survey.js */
 /* @include chengdu-map/contacts.js */
 /* @include chengdu-map/brt-data.js */
 /* @include chengdu-map/stations.js */
 /* @include chengdu-map/brt-access.js */
 /* @include chengdu-map/brt.js */
 /* @include chengdu-map/directions.js */
 /* @include chengdu-map/furniture.js */
 /* @include chengdu-map/lights.js */
 /* @include chengdu-map/earth-view.js */
 /* @include chengdu-map/earth.js */
 /* @include chengdu-map/shop-atlas.js */
 /* @include chengdu-map/speed-signs.js */
 /* @include chengdu-map/paving.js */
 /* @include chengdu-map/junctions.js */
 /* @include chengdu-map/road-edges.js */
 /* @include chengdu-map/tianfu.js */
 /* @include chengdu-map/south-avenues.js */
 /* @include chengdu-map/tianfu-rail.js */
 /* @include chengdu-map/river-mouths.js */
 /* @include chengdu-map/jinjiang-banks.js */
 /* @include chengdu-map/structures.js */
 /* @include chengdu-map/footprints-data.js */
 /* @include chengdu-map/reclaimed-data.js */
 /* @include chengdu-map/west-buildings-data.js */
 /* @include chengdu-map/pidu-buildings-data.js */
 /* @include chengdu-map/outer-buildings-data.js */
 /* @include chengdu-map/reclaimed.js */
 /* @include chengdu-map/residences.js */
 /* @include chengdu-map/footprints.js */
 /* @include chengdu-map/old-homes.js */
 /* @include chengdu-map/old-shops.js */
 /* @include chengdu-map/old-courts.js */
 /* @include chengdu-map/ring-fronts.js */
 /* @include chengdu-map/tongren-fronts.js */
 /* @include chengdu-map/haichang-fronts.js */
 /* @include chengdu-map/xinchuan-fronts.js */
 /* @include chengdu-map/south-fronts.js */
 /* @include chengdu-map/shop-display.js */
 /* @include chengdu-map/shop-trim.js */
 /* @include chengdu-map/homes-layout.js */
 /* @include chengdu-map/old-frontage.js */
 /* @include chengdu-map/home-entry.js */
 /* @include chengdu-map/infill-plan.js */
 /* @include chengdu-map/homes-detail.js */
 /* @include chengdu-map/infill-draw.js */
 /* @include chengdu-map/lot-ruptures.js */
 /* @include chengdu-map/garden-cells.js */
 /* @include chengdu-map/blocks.js */
 /* @include chengdu-map/garden-plots.js */
 /* @include chengdu-map/pocket-gardens.js */
 /* @include chengdu-map/gardens.js */
 /* @include chengdu-map/huayang-river.js */
 /* @include chengdu-map/wangjiang-traffic.js */
 /* @include chengdu-map/traffic.js */
 /* @include chengdu-map/skyline.js */
 /* @include chengdu-map/stream.js */
 /* @include chengdu-map/guide.js */
 // Base roads come before waterways; append the optional expansion
 // only once the handoff indices of the original network are fixed.
 function* baseNetwork(){
   if(CDData.outer?.roads.length)for(const road of extendedReturns)formerEnds.add(road);
   yield* collectBores(CDData.roads);
   for(let i=0;i<CDData.baseRoads;i++){
     connect(CDData.roads[i],false);
     if((i&63)===63)yield
   }
   for(let i=0;i<CDData.baseRivers;i++){
     connect(CDData.rivers[i],true);
     if((i&7)===7)yield
   }
   return completeCorridors();
 }
 function* roadSteps(){
   const expansion=yield* baseNetwork();
   if(expansion){
     yield* expansion;
     yield* eastCorridors();
     yield* campusRoads();
     yield* westRoads();
     yield* huayangRoads();
     yield* swufeRoads();
     // Append only after the last published network slot. Old doors still
     // choose their historical frontage at the edge of the survey.
     if(CDData.pidu)for(const river of [false,true]){
       const rows=river?CDData.pidu.rivers:CDData.pidu.roads;
       for(const r of rows){
         connect({...r,id:(river?74000:70000)+r.id,postSurvey:true},river);
         if((r.id&63)===63)yield
       }
     }
     outerApproaches();
     if(CDData.outer)for(const river of [false,true]){
       const rows=river?CDData.outer.rivers:CDData.outer.roads;
       for(const r of rows){
         connect({...r,id:(river?200000:80000)+r.id,postSurvey:true,outer:true},river);
         if((r.id&63)===63)yield
       }
     }
   }
   if(expansion&&CDData.pidu?.roads.length)connectPiduApproach(CDData.pidu.roads);
   if(expansion){outerJoins();cityEdges();brt.joins()}
   if(expansion)yield* swunRoads();
   yield* finishJoints();
   yield* RiverMouths.join();
   yield* buildSurvey();
   prepareStops();yield;
   yield* brt.prepare();
   yield* prepareBoards();
   yield* SpeedSigns.prepare();
   for(let i=0;i<segments.length;i++){
     const s=segments[i];
     if(s.k>=0&&(s.y>.5||s.y+s.dy>.5))bearings(s);
     if((i&4095)===4095)yield
   }
   yield;
   // Shores without a surveyed street still need dry, streamable banks.
   // Registering the surrounding cells leaves the actual water index alone.
   for(const lake of SouthLakes.regions)for(let i=0;i<lake.v.length;i+=2){
     const x=lake.v[i],z=lake.v[i+1];
     for(const a of [-37,37])for(const b of [-37,37])tile(x+a,z+b).shore=true
   }
   PocketGardens.prepare();
   prepareFootprints();
   ready=true; // Lane and collision queries are needed to choose safe stops.
   yield* destinations();
   active=true
 }
 const loading=mapPreparation(roadSteps);
 function init(){loading.sync()}
 function initAsync(){return loading.start()}
 // Clearance for a circular group of stools, including both sides of a
 // tile boundary, slip lanes, paths, tapers, bridge shadows and canals.
 // A parallel parking check already knows the exact edge of its own
 // segment. Keep every other street, junction, crossing and canal in play.
 function streetSpace(x,z,r,edge=null){
   if(!ready||tianfuYardArea(x,z,r))return false;
   for(let a=floor((x-r)/step);a<=floor((x+r)/step);a++)
     for(let b=floor((z-r)/step);b<=floor((z+r)/step);b++){
       const q=fine.get(id(a,b));if(!q)continue;
       for(const s of q.ways)if(s!==edge&&nearCurve(s,x,z,r+.72))return false;
       for(const s of q.water)if(nearCurve(s,x,z,r+.8))return false;
     }
   return true
 }
 function gardenAt(x,z){
   return PocketGardens.at(x,z)||inDayuanPark(x,z)||gardens.some(([u,v,w,d])=>((x-u)/w)**2+((z-v)/d)**2<1)
 }
 // Leave room for the full pad of each pier of the pre-existing circuit.
 function clearSupport(x,z){
   const q=fine.get(cell(x,z));
   return !q||!q.ways.some(s=>nearCurve(s,x,z,8.9))&&!q.water.some(s=>nearCurve(s,x,z,5))
 }
 return {init,nearLots,segments,surveyed,clearSupport,slipJoins,surveyedRoad,axes,tiles,tileSpan,id,marks,brtStops,brt,deck,ground,onRoad,wheelSurface,inTube,support,embedded,embeddedStreet,intersectsOldRoad,blocked,water,roadWet,lotFloor,lotHit,ray,
   initAsync,bankWalks:JinjiangBanks.prepare,streetSpace,gardenAt,walkUps:WalkUps,infill:InfillDraw,footprintCenter,update,stats,traffic,showStatic,oldCuts,clearVerge,uniforms:cutUniforms,holes,streetLighting,refreshLights(){lightsDirty=true},drawMap,trimInk,names,where,displayName,nearest,signedTurns,drivingSnap,accessPoints,roadLevels,
   roofRoom:WalkUpPlan.plan,roomBelow:LotRupture.roomBelow,lawnClear,courtMargin:OldCourts.margin,
   vista:Vista,earth,plan,pump,detail,contactDue,frontier,recycle,vergeSteps,
   get priority(){return priority},get queued(){return queue.length},get retiring(){return retiringCount()},
   pavement:()=>cityMaterial,get active(){return active}};
})();
