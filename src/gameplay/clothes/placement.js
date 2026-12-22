// Allow a saved character to reload at the customer mark. An active car
// cannot make a shop disappear by driving up to it after installation.
function roadFree(o){
 for(const list of [cars,parkedRigs])for(const q of list){
   if(q.dead||abs(q.y)>3.24||abs(o.x-q.x)>14||abs(o.z-q.z)>14)continue;
   if(d2(o,q)<(radius+max(1,(q.def?.d||q.d||5)*.52))**2)return false
 }
 return true
}
function usable(o,legacy){
 if(o.id&&(near(o.x,o.z,12)||ChengduStalls.nearby(o,5.8).length))return null;
 // The visitor gate is a marked landmark and deliberately excludes
 // procedural vendors. Check the reserved pitch on its own pavement.
 const y=o.id?CityLife.curbFloor(o.x,o.z,radius):floorAt(o.x,.34,o.z,.24)+.019;
 if(y==null||!Number.isFinite(y)||abs(y)>.18||obAt(o.x,y+.06,o.z,radius,2.69,.04)||
    currentAt(o.x,o.z).h>y+.14||!roadFree(o))return null;
 function clear(x,z){
   return !overWater(x,z)&&!CDRoads.onRoad(x,z)&&!ranStep(x,z)&&
     abs(floorAt(x,.34,z,.23)-y)<=.095&&!obAt(x,y+.05,z,.58,1.91,.042)
 }
 let {px:x,pz:z}=stop(o,y);
 if(!clear(x,z)){
   if(!o.id)return null;
   o.stand=2.08;
   ({px:x,pz:z}=stop(o,y));
   if(!clear(x,z))return null
 }
 if(!o.id)return y;
 let street;
 if(legacy){
   street={x:o.x+sin(o.a)*5.35,z:o.z+cos(o.a)*5.35};
   if(RoadReal.clearLane(street.x,street.z,.08,true)||!RoadReal.clearLane(x,z,.42,true))return null
 }else{
   street=CDRoads.nearest(o.x,o.z,0,23);
   if(!street||abs(street.y)>.23||street.s.k<3||street.s.r.link)return null
 }
 const ray=V(street.x-o.x,0,street.z-o.z),length=ray.length();
 if(length<.5||scanRay(V(o.x,y+1.28,o.z),ray.normalize(),length,false).d<length-.13)return null;
 return y
}
function install(q,y){
 const {id,a}=q,c=cos(a),s=sin(a),u=.79,v=-.535;
 const o={...q,key:id,y,c,s,kind:'clothes',vendor:true,r:radius,stop:stop(q,y),check:sim+1.32,hailed:-Infinity};
 const x=q.x+c*u+s*v,z=q.z-s*u+c*v,style=9531+id%64843;
 const host=o.host={x,y,z,x0:x,z0:z,type:'citizen',id:style,styleId:style,jobStyle:3,variant:style%6,
   palette:id?0x207c71:0x305798,a,rest:a,step:0,tilt:0,phase:id%19,speed:0,down:0,wave:0,look:0,
   gathering:o,pose:'',u,v,index:0};
 o.people=[host];o.stop.host=host;
 sites.set(id,o);StreetImpacts.mount(o,area,fixture,retire);
 o.ready=open(id);revision++
}
function retire(o){
 StreetImpacts.unmount(o);o.stop.o.dead=o.gone=o.host.dead=true;
 sites.delete(o.id);revision++
}
function reset(){
 for(const o of sites.values())retire(o);
 for(const q of plates)q.visible=false;
 next=recheck=chat=0;planX=planZ=Infinity;revision++
}
function tick(p){
 if(!p||!guard||Online.arena||director||viewer||Subway.active()||gate==='home'){
   if(sites.size)reset();
   return
 }
 const moved=(p.x-planX)**2+(p.z-planZ)**2>18**2;
 if(!moved&&sim<next)return;
 next=sim+(vehicle?.106:.179);
 const high=abs(p.y)>9||CDTerrain.tubeView();
 for(const o of sites.values()){
   if(high||d2(p,o)>(o.id?126:156)**2){retire(o);continue}
   if(sim>=o.check){
     o.check=sim+1.32;
     if(currentAt(o.x,o.z).h>o.y+.16||abs(floorAt(o.x,.34,o.z,.23)-o.y)>.12||
        obAt(o.x,o.y+.08,o.z,radius,2.68,.04)){retire(o);continue}
   }
   const ready=open(o.id);
   if(ready!==o.ready){o.ready=ready;revision++}
   if(ready&&sim>chat&&!vehicle&&!gate&&!player.stool&&!player.fly&&!player.swim&&
      d2(p,o)>3.3**2&&d2(p,o)<11**2&&sim-o.hailed>=67){
     const phrase=o.id?['随便试嘛，喜欢再买。','Try it on. No rush.']:
       ['四中校服，衣服裤子分开卖哈。','Shishi jackets and trousers sold separately.'];
     if(CityLife.hawker(o.host,phrase)){o.hailed=sim;chat=sim+17}
   }
 }
 if(high){planX=p.x;planZ=p.z;recheck=0;return}
 function place(o,legacy){
   if(!o||sites.has(o.id)||waiting(o.id)||d2(p,o)<1.44**2)return;
   const y=usable(o,legacy);
   if(y!=null)install(o,y)
 }
 if(d2(p,fixed)<139**2)place(fixed);
 if(!moved&&sim<recheck)return;
 planX=p.x;planZ=p.z;recheck=sim+2.53;
 for(const candidate of ChengduStalls.nearby(p,116)){
   if(sites.size>=7)break;
   const {x,z,a,id,legacy}=candidate,o=clothesSites(id,[x,z,a]);
   if(!o||d2(o,p)>108**2||sites.has(id))continue;
   if(!legacy){
     const m=CDRoads,t=m.tiles.get(m.id(floor(o.x/m.tileSpan),floor(o.z/m.tileSpan)));
     if(t&&!(t.level>=2)){recheck=sim+.12;continue}
   }
   place(o,legacy)
 }
}
