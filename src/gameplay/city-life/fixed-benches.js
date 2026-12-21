// Benches are map furniture. Their anchor, style and direction depend only
// on the map cell; time, player approach and market turnover are irrelevant.
const FixedBenches=(()=>{
 const rows=new Map(),active=[],todo=[];
 const span=42,radius=1.61,reach=116;
 let lastX=Infinity,lastZ=Infinity;
 function clear(){
   for(const b of active){
     b.stop.o.dead=true;
     if(typeof StreetImpacts!=='undefined')StreetImpacts.unmount(b)
   }
   active.length=todo.length=0;rows.clear();lastX=lastZ=Infinity
 }
 function remove(b){
   b.stop.o.dead=true;
   const i=active.indexOf(b);if(i>=0)active.splice(i,1);
   rows.delete(b.key);
   if(typeof StreetImpacts!=='undefined')StreetImpacts.unmount(b)
 }
 function blocked(x,z,r){
   for(const b of active)if((b.x-x)**2+(b.z-z)**2<(radius+r+.44)**2)return true;
   return false
 }
 function plot(i,j){
   const key=sector(i,j);
   const x=(i+.26+.48*unit(key+70429))*span,z=(j+.26+.48*unit(key+47521))*span;
   const s=CDRoads.nearest(x,z,0,32);
   let X=x,Z=z;
   if(s&&s.s.k>0&&!s.s.r.link&&abs(s.y)<.3&&s.d<s.s.half+4.26){
     const sign=(x-s.x)*s.s.si-(z-s.z)*s.s.co<0?-1:1;
     const w=(s.s.half+3.2+unit(key-233)*1.66)*sign;
     X=s.x+s.s.si*w;Z=s.z-s.s.co*w
   }
   // Keep the whole fixture (and its walk-up point) away from a seam.
   if(abs(X-(i+.5)*span)>span/2-5||abs(Z-(j+.5)*span)>span/2-5)return;
   return {x:X,z:Z,key}
 }
 function install(cell){
   const {x,z,key}=cell;
   if(ChengduStalls.nearby({x,z},5.45).length||curbReserved(x,z,radius,true))return;
   const y=baseAt(x,z,radius,true);
   if(y==null)return;
   const info=survey(x,z,y,key,radius);
   if(info.meadow&&unit(key+72)>.26||groups.some(o=>spotDistance(o,cell)<(o.r+radius+.44)**2))return;
   if(!info.park&&!info.nearStreet||unit(key+177)>(info.lawn?.89:info.park?.7:.57))return;
   const a=info.a,seat={...info,c:cos(a),s:sin(a),kind:'bench',fixed:true,gone:0,spent:0,people:[]};
   const pos=local(seat,0,.069),stand=local(seat,0,1.38);
   if(obAt(stand.x,y+.08,stand.z,.42,1.83,.05)||abs(floorAt(stand.x,.34,stand.z,.2)-y)>.088)return;
   seat.stop={kind:'bench',streetScene:seat,title:titles.bench[english()?1:0],...pos,y:y+.63,py:y,
     seatY:y+.018,openAir:true,o:{...pos,y:y+.236,h:.444,dead:false},seatOffset:0,a,reach:2.09,
     px:stand.x,pz:stand.z,verb:english()?'Sit':'坐下'};
   cell.seat=seat;active.push(seat);
   if(typeof StreetImpacts!=='undefined')StreetImpacts.mount(seat,1,furnishings,remove)
 }
 function tick(p){
   const moved=(p.x-lastX)**2+(p.z-lastZ)**2;
   if(moved>12**2){
     lastX=p.x;lastZ=p.z;
     for(const [key,c] of rows){
       if(spotDistance(p,c)<148**2||c.seat&&player.stool?.p===c.seat.stop)continue;
       if(c.seat)remove(c.seat);
       rows.delete(key)
     }
     todo.length=0;
     for(let i=floor((p.x-reach)/span);i<=floor((p.x+reach)/span);i++)
      for(let j=floor((p.z-reach)/span);j<=floor((p.z+reach)/span);j++){
        const key=sector(i,j);
        if(rows.has(key))continue;
        const c=plot(i,j);
        if(c&&spotDistance(p,c)<reach**2)todo.push(c)
      }
     todo.sort((a,b)=>spotDistance(b,p)-spotDistance(a,p))
   }
   let left=moved>140**2||vehicle?4:2;
   for(let tries=todo.length;tries>0&&todo.length&&left>0;tries--){
     const cell=todo.pop(),m=CDRoads;
     if(typeof StreetImpacts!=='undefined'&&StreetImpacts.waits(1,cell.key))continue;
     const tile=m.tiles.get(m.id(floor(cell.x/m.tileSpan),floor(cell.z/m.tileSpan)));
     if(tile&&!(tile.level>=2)){todo.unshift(cell);continue}
     install(cell);rows.set(cell.key,cell);left--
   }
 }
 function draw(p){
   const maxSq=budget.tier<=1?83**2:99**2;
   for(const b of active){
     const d=spotDistance(b,p)+(b.y-p.y)**2;
     if(d>maxSq)continue;
     if(d>85){
       const h=V(b.x,b.y+.68,b.z).project(camera);
       if(h.z>1||abs(h.x)>1.36||abs(h.y)>1.42)continue
     }
     furnishings(b,d)
   }
 }
 function shadows(blob){
   for(const b of active)if(spotDistance(b,camera.position)<38**2)blob(b.x,b.y,b.z,2.83,1.03,-b.a)
 }
 return {active,clear,tick,blocked,draw,shadows,recheck(){lastX=Infinity}}
})();
