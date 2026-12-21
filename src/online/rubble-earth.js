// A street address has 36 columns. The first three bands are the grade
// and two tunnel floors; each can lose four courses. The four final bands
// are single-thickness bridge decks. Only the integer IDs cross the wire.
const Earthworks=(()=>{
 const thickness=[0,1.11,2,3,4];
 function remove(j,id,send,late,layer){
   if(!Number.isInteger(id)||id<0||id>=576||j.seen.has(id))return false;
   const row=floor(id/36),col=id%36;
   const slot=row<12?floor(row/4):row-9,level=row<12?row%4:0;
   const x=j.ix*12+col%6*2+1,z=j.iz*12+floor(col/6)*2+1;
   const c=CDRoads.earth.apply(x,z,slot,level,layer);
   if(!c)return false;
   (j.cuts??=new Set()).add(c);
   j.seen.add(id);
   // Keep a site's material stable while adding or removing its share of
   // a vertex that may also contain its neighbours' material.
   j.fragmentMaterial??=c.road?'pavement':'soil';
   const above=thickness[level],below=thickness[level+1];
   // A bridge slab falls onto the road below. An underground road retains
   // its material on the underground side of the crossing.
   Heap.loose(j,{type:'soil',x,z,vol:(below-above)*4,bed:c.h<0?-1:0},id,late);
   if(send){
     const corners=[c.h-c.dx-c.dz,c.h-c.dx+c.dz,c.h+c.dx+c.dz,c.h+c.dx-c.dz];
     send(x-1,z-1,2,corners.map(v=>v-above),corners.map(v=>v-below),!level&&!c.road,!level&&c.road,j)
   }
   return true
 }
 function dig(p,r,send,quiet){
   if(remote||!CDRoads.earth)return 0;
   const n=CDRoads.earth.scan(p,r,quiet,(c,level)=>{
     if(RaceProtection.inside({x:c.x,y:c.h,z:c.z},1.42)||SchoolGuard.cell(c.x,c.z))return false;
     const {x,z,slot}=c,j=site('e'+floor(x/12)+'.'+floor(z/12),x,z);
     const col=(x-1)*.5-6*j.ix+6*((z-1)*.5-6*j.iz);
     const id=(slot<3?slot*4+level:9+slot)*36+col;
     if(!remove(j,id,send,false,c))return false;
     schedule(j,id);return true
   });
   if(n){Heap.underlay();dirty()}
   return n
 }
 function replay(j,ids,p,late){
   const oldSeed=seed,send=late?null:Soil.emit(p,3,4.9,true);
   let changed=false;
   for(const id of ids)if(remove(j,id,send,late))changed=true;
   if(changed){Heap.underlay();dirty()}
   if(send){send.flush();seed=oldSeed}
 }
 function restore(j){
   if(!j.cuts)return;
   for(const c of j.cuts)CDRoads.earth.release(c);
   Heap.underlay()
 }
 // Restore a player standing inside an excavated floor in place. Never
 // pull someone driving under a repaired deck up onto the bridge.
 function lifted(j,e){
   if(j.cuts)for(const c of j.cuts){
     if(c.open||abs(c.x-e.x)>1.001||abs(c.z-e.z)>1.001)continue;
     const h=c.h+c.dx*(e.x-c.x)+c.dz*(e.z-c.z);
     if(e.y<h-.025&&e.y>=h-thickness[c.level+1]-.7)return h
   }
 }
 return {dig,replay,restore,lifted}
})();
