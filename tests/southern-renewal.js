// The old 3.1.0 dam, false ridge and racing apron no longer reserve a box
// in the city. Their lowland coordinates are ordinary roads / lots again.
function checkSouthernRenewal({draw,expect}){
 beginGame(false,0,true);closeSheet(false);leaveLook(false);setHour(12.5,true);
 AtlasPlaces.sync();
 const before=seed;
 let dry=0,samples=0;
 for(const [l,r,t,b] of [[275,934,1910,2539],[4382,6083,-1681,3425],[-1130,-173,1901,2854]]){
   for(let x=l;x<=r;x+=41)for(let z=t;z<=b;z+=51){
     expect(!CDTerrain.mountain(x,z)&&!Longquan.land(x,z),'Retired relief '+[x,z]);
     expect(CDTerrain.plain(x,z),'Lowland seam '+[x,z]);
     if(!CDRoads.water(x,z))dry++;
     samples++
   }
 }
 expect(dry>samples*.62,'Former sites are still flooded');
 expect(!parts.some(p=>p.type==='weir'&&!p.dead)&&typeof YuandaDam==='undefined','Spillway left in scene');
 expect(!AtlasPlaces.all.some(p=>/远大坝|蓝润\s*F1|远大水坝/.test((p.d?.name||'')+(p.d?.short||''))),'Retired point on map');
 expect(AtlasPlaces.all.some(p=>p.kind==='fish'&&p.d.id===1007&&p.z>15000),'Missing lake fishing bank');
 expect(CDTerrain.inBounds(34513,5374,15)&&!CDTerrain.inBounds(37801,5374),'East edge');
 expect(CDTerrain.mountain(21888,-1434)&&Longquan.land(21888,-1434),'Real ridge missing');
 expect(before===seed,'Map queries changed the city seed');
 guard.tripCD=0;movePoint(1);draw();
 const d=districts.find(o=>o.longquanView),p=player;
 expect(d&&hypot(p.x-d.a,p.z-d.b)<14&&p.x>19744,'Mountain shortcut');
 const h=floorAt(p.x,p.y+.18,p.z);
 expect(Number.isFinite(h)&&abs(h-p.y)<1&&!obAt(p.x,p.y+.1,p.z,.28,1.55),'Viewpoint contact '+[p.x,p.y,p.z,h]);
 return {samples,dry,view:[p.x,p.y,p.z],h}
}
