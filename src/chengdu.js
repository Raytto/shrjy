let cityPlan=null;
const indoorList=[];
function buildMetro(){for(const _ of metroSteps()){}}
function* metroSteps(progress){
 Junctions.reset();if(typeof parkLifts!=='undefined')parkLifts.length=0;
 for(let a of [passages,flyovers,parcels,placards,greenings,sprays])a.length=0;
 paveBasin();yield;yield* viaductSteps();yield;
 if(typeof parkEstate!=='undefined')yield* parkEstate.buildSteps();yield;
 if(typeof parkFront==='function')parkFront();progress?.(90.5,'生成建筑和街区');yield;
 if(typeof placeSteps==='function')yield* placeSteps();
 docks();progress?.(91,'布置街道和码头');yield;
 if(typeof CoastLife!=='undefined')yield* CoastLife.buildSteps();yield;
 if(typeof parkEstate!=='undefined')yield* parkEstate.lifeSteps();yield;
 MetroMap.build();progress?.(92,'连接地铁与道路');yield;Subway.index();EastCourt.index();GrandPrix.index();yield;
 yield* RoadReal.dressSteps();yield;if(typeof LaneArt!=='undefined')LaneArt.init();yield;
 indoorList.length=0;for(const b of parcels)if(b.kind==='royal'||b.hosts||/^软件园 D[2-7]$/.test(b.name))indoorList.push(b);
 if(typeof Streetscape!=='undefined')Streetscape.reset();if(typeof FlightPark!=='undefined')FlightPark.reset();CityAddress.reset();cityPlan=null;
 yield;yield* StreetGarden.buildSteps();progress?.(92.5,'布置沿街商铺');yield;
 RetailWest.build();yield;RetailAvenue.build();yield;
 Arcades.build();yield;TeaHouse.build();yield;Storefronts.fit();yield;
 MetroMap.buildSouth();yield;AvenueServices.build();progress?.(93,'种植城市绿化');yield;
}
function cityRoofOpacity(scale){
 // CSS pixels per metre. Keep the same transition for built and streamed
 // districts, unaffected by pixel density, guide width and viewport height.
 const t=clamp((scale-.053)/.034);
 return t*t*(3-2*t)
}
function drawCityRadar(g,x,z,scale,alpha=1){
 const previous=g.globalAlpha;
 g.globalAlpha*=alpha;
 if(alpha>0)for(let b of parcels){
   if(b.serviceHidden||abs(x-b.x)*scale>260+b.w||abs(z-b.z)*scale>260+b.d)continue;
   g.save();g.translate(b.x,b.z);g.rotate(-b.rot);
   g.fillStyle=b.active<b.levels?'#3c4651':b.kind==='spawn'?'#d89c3a':b.kind==='house'?'#78919d':'#9dadb4';
   g.fillRect(-b.w/2,-b.d/2,b.w,b.d);g.strokeStyle='#152e39c9';g.lineWidth=.65;g.strokeRect(-b.w/2,-b.d/2,b.w,b.d);
   g.restore()
 }
 g.globalAlpha=previous;
 if(typeof CoastLife!=='undefined')CoastLife.radar(g,x,z,scale||.079);
 if(typeof FlightPark!=='undefined')FlightPark.radar?.(g,x,z,scale||.079)
}
function occupiedRoom(p){
 if(!p||p.y<-.38||p.y>242)return;
 for(let i=indoorList.length-1;i>=0;i--){
   const b=indoorList[i],x=p.x-b.x,z=p.z-b.z;
   if(b.active<1||abs(x)>max(82,b.w)||abs(z)>max(82,b.d)||p.y>b.active*b.step+1.3)continue;
   if(b.hosts){
     if(abs(x)<b.w*.5&&abs(z)<b.d*.5){
        const l=max(0,floor((p.y+.11)/b.step));
        return {b,l,tag:'中欧中心 · '+(l>=b.levels?'云端观景台':p.y<12.2?'大堂':min(46,1+floor(p.y/(.5*b.step)))+'F')}
     }
     continue
   }
   if(b.kind!=='royal'&&b.kind!=='tea'&&typeof parkRoom==='function'){const v=parkRoom(b,p.x,p.y,p.z);if(v)return v;continue}
   const mx=abs(x*b.co-z*b.si),mz=abs(z*b.co+x*b.si);
   const l=max(0,floor((p.y+.087)/b.step)),t=b.kind==='royal';
   if(mx>b.w*.5||mz>b.d*.5)continue;
   return {b,l,tag:(t?'皇庭国际':b.name)+' · '+(l>=b.levels?'RF':(l+1)+'F')}
 }
 return CDRoads.walkUps?.room(p)
}
function placeName(p){return UI.place(CityAddress.address(p))}
