// A click only previews a destination. Keep the previous navigation target
// alive until a new one is confirmed. No temporary point earns a city stamp.
const MapLanding=(()=>{
 const worldLeft=CDTerrain.left,worldRight=CDTerrain.right,north=CDTerrain.top,south=CDTerrain.bottom;
 let pending=null,saved=null;
 const inside=(x,z)=>x>=worldLeft&&x<=worldRight&&z>=north&&z<=south;
 function clear(x,z,y){
   if(!Number.isFinite(y)||obAt(x,y+.043,z,.42,1.84,.22))return false;
   for(const v of cars)if(!v.dead&&abs(y-v.y)<2.48){
     const u=x-v.x,w=z-v.z,a=cos(v.a),b=sin(v.a);
     if(abs(u*a+w*b)<v.def.w*.5+.63&&abs(u*b-w*a)<v.def.d*.5+.63)return false
   }
   return true
 }
 // Portable tables may sit on a deck or on a roof. Search around the
 // table on its own floor so a player never lands inside it or below it.
 function beside(o){
   const level=o.y-.42;
   for(const distance of [1.68,2.08,2.52,2.9]){
     for(let i=0;i<12;i++){
       const a=(o.face||0)+i*TAU/12,x=o.x+distance*sin(a),z=o.z+distance*cos(a);
       const y=floorAt(x,level+.042,z,.21);
       if(abs(y-level)<.24&&clear(x,z,y))return {a:x,b:z,feet:y+.046}
     }
   }
 }
 function foot(x,z){
   if(!inside(x,z)||x<worldLeft+1.2||x>worldRight-1.2||z<north+.3||z>south-.35)return;
   const deck=terrainDeck(x,z),top=bridgeTop(x,z);
   if(overWater(x,z)&&top<=0||currentAt(x,z).h>groundAt(x,z)+.4&&top<=0&&currentAt(x,z).h>.1)return;
   const y=floorAt(x,deck+.046,z);
   if(y<deck-.45||!clear(x,z,y))return;
   for(const b of parcels){
     if(!b.active||abs(x-b.x)>b.w+b.d||abs(z-b.z)>b.w+b.d||y>(b.H||999))continue;
     const u=x-b.x,v=z-b.z,co=cos(b.rot||0),si=sin(b.rot||0);
     if(abs(u*co-v*si)<b.w*.5+.38&&abs(v*co+u*si)<b.d*.5+.38)return
   }
   return {a:x,b:z,y:y+.046}
 }
 function find(x,z){
   const exact=foot(x,z);if(exact)return exact;
   const wet=overWater(x,z)&&bridgeTop(x,z)<=0;
   // Search rings from the tap outward. A broad lake also permits an
   // explicit swimming arrival, rather than a jump to a distant roadway.
   for(const r of [.85,1.7,3,5,8,12,18,26,36,48,64,86,112,145,182,240]){
     if(wet&&r>12){
       const y=currentAt(x,z).h-.75;
       if(clear(x,z,y)&&groundAt(x,z)<y-.09)return {a:x,b:z,y,swim:true}
     }
     const count=r<4?8:r<20?16:32;
     for(let j=0;j<count;j++){
       const d=j*TAU/count,q=foot(x+r*sin(d),z+r*cos(d));
       if(q)return q
     }
   }
 }
 function mark(x,z){
   if(!inside(x,z))return null;
   x=clamp(x,worldLeft+1.4,worldRight-1.4);z=clamp(z,north+.4,south-.5);
   const hit=find(x,z),{a,b,y,swim}=hit||{a:x,b:z,y:0};
   const gap=hypot(x-a,z-b),en=window.parkLanguage.en;
   const hint=!hit?(en?'No clear landing here. Choose a point nearby.':'附近没有可用落点，请换个位置'):
      swim?(en?'Open water · Arrive swimming':'开阔水面 · 到达后将进入游泳状态'):
      gap>.5?(en?'Clear landing '+ceil(gap)+' m from tap':'已避开障碍 · 实际落点距点击处 '+ceil(gap)+' 米'):
      (en?'Clear landing · ':'可在此处落地 · ')+round(a)+' / '+round(b)+' m';
   const d={id:pin===900?901:900,local:true,custom:true,name:en?'Custom destination':'自选位置',
     short:en?'Map pin':'自选点',x:a,z:b,a,b,h:y+1.48,feet:y,swim,blocked:!hit,yaw:player.a,
     tapX:x,tapZ:z,hint,shot:[a+18,b+24,y+23,a,b,y+.4,54]};
   pending={d,x:a,z:b,kind:'custom'};return pending
 }
 // A single tap can cover a road, a tunnel and several elevated decks.
 // Resolve the actual wheel/foot height for each layer. Keep the old
 // committed pin intact until the player confirms another destination.
 function levels(p){
   const d=p?.d;
   if(!d?.custom||d.blocked||d.swim||d.tapX==null||!CDRoads.active)return [];
   if(p.levels)return p.levels;
   const out=[],en=window.parkLanguage.en;
   const label=y=>y>2?(en?'Deck +':'高架 +')+round(y)+' m':y< -2?
     (en?'Underpass ':'下穿 ')+round(y)+' m':en?'Street':'地面';
   for(const row of CDRoads.roadLevels(d.tapX,d.tapZ)){
     const {x,z,y,s}=row;
     if(out.some(o=>abs(o.y-y)<2.38)||!clear(x,z,y)||abs(floorAt(x,y+.055,z)-y)>.38)continue;
     out.push({x,z,y,a:row.a,name:CDRoads.displayName(s.r.name)||'',kind:label(y)})
   }
   if(out.length&&!out.some(o=>abs(o.y-d.feet)<2.38)&&hypot(d.a-d.tapX,d.b-d.tapZ)<2.8){
     out.push({x:d.a,z:d.b,y:d.feet-.046,a:d.yaw,name:d.short,kind:label(d.feet)})
   }
   return p.levels=out.sort((a,b)=>b.y-a.y)
 }
 function chooseLevel(p,index){
   const layer=levels(p)[index];if(!layer)return null;
   const {x,z,y,a,name,kind}=layer;
   if(!clear(x,z,y)||abs(floorAt(x,y+.055,z)-y)>.38)return null;
   const short=name||p.d.short;
   const d={...p.d,id:pin===900?901:900,layer:true,drivable:true,name:short+' · '+kind,short,
     x,z,a:x,b:z,feet:y+.053,h:y+1.55,yaw:a,pitch:-.085,hint:kind+' · '+short,
     shot:[x+19,z+27,y+27,x,z,y+.5,54]};
   return pending={d,x,z,kind:'custom',levels:p.levels}
 }
 function road(s,kind){
   const {x:a,z:b,r}=s;
   if(!inside(a,b))return null;
   let y=s.local?terrainDeck(a,b):s.y+s.dy*.5;
   if(s.local){
     const q=foot(a,b);if(!q)return null;y=q.y-.046
   }else if(!clear(a,b,y)||abs(floorAt(a,y+.046,b)-y)>.38)return null;
   const dir=atan2(s.co,-s.si),fly=max(y,0)+131,short=CDRoads.displayName(r.name);
   const en=window.parkLanguage.en;
   const use=r.kind==='pedestrian'?(en?'Walk or cycle':'步行与骑行'):
     r.lanes?r.lanes+(en?(r.lanes===1?' lane':' lanes'):' 车道'):(en?'Follow the road':'沿路前行');
   const d={id:pin===900?901:900,local:true,custom:true,name:short+' · '+kind,
     drivable:!s.local&&r.kind!=='pedestrian'&&!r.name.includes('快速公交'),
     short,x:a,z:b,a,b,h:y+1.6,feet:y+.053,yaw:dir,pitch:-.085,
     tapX:a,tapZ:b,hint:kind+'  ·  '+use+
       (abs(y)>1?(en?'  ·  From ground level ':'  ·  相对地面 ')+(y>0?'+':'')+round(y)+' m':''),
     shot:[a-101*s.co-41*s.si,b-101*s.si+41*s.co,fly,a,b,max(y,0),55]};
   pending={d,x:a,z:b,kind:'custom'};return pending
 }
 function get(id){return pending?.d.id===id?pending:saved?.d.id===id?saved:null}
 function save(id){saved=get(id)}
 function clearAll(){pending=saved=null}
 return {mark,road,get,save,clearAll,inside,clear,beside,levels,chooseLevel}
})();
