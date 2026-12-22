 // A 12 m cell stores the few oriented volumes reachable by a bumper
 // probe. No per-probe allocation or full sweep of the city catalogue.
 const bins=new Map();
 const gridSize=()=>bins.size;
 const bin=(x,z)=>floor(x/12)*16384+floor(z/12);
 function refreshBox(b,x,z){
   b.x=x;b.z=z;
   // Leave room for a player shuffling along a stool. The exact narrow
   // phase still uses the current model centre, not this enlarged radius.
   const r=3.5+max(b.ow,b.od)*.72;
   for(let i=floor((x-r)/12);i<=floor((x+r)/12);i++)
    for(let j=floor((z-r)/12);j<=floor((z+r)/12);j++){
     const k=i*16384+j;
     if(!bins.has(k))bins.set(k,[]);
     bins.get(k).push(b);b.keys.push(k)
    }
 }
 function mount(o,area,paint,remove){
   const id=area===0?o.id:o.key,kind=o.kind||'bench',name=key(area,id);
   const set={o,id,area,kind,name,paint,remove,boxes:[]};
   if(mounted.has(name))unmount(mounted.get(name).o);
   mounted.set(name,set);o.impactSet=set;
   if(typeof CityLife!=='undefined')CityLife.npcs?.bind(o);
   function box(type,u,v,w,h,d,part=0,base=0){
     const b={type,streetSet:set,part,y:o.y+base+h*.5,h,ow:w,od:d,w,d,os:o.s,oc:o.c,solid:true,
       lowSolid:true,dead:false,keys:[],fracture:type==='cart'?'metal':'wood'};
     set.boxes.push(b);refreshBox(b,o.x+o.c*u+o.s*v,o.z-o.s*u+o.c*v)
   }
   if(kind==='bench')box('bench',0,-.012,o.fixed?2.38:2.24,.94,.566);
   if(kind==='angler'){
     box('chair',0,0,.646,.72,.51);
     box('stool',.71*o.people[0].side,.071,.426,.493,.719)
   }
   if(kind==='laneCart'||kind==='sugar'||kind==='cake'){
     box('cart',0,0,kind==='sugar'?2.537:kind==='cake'?2.208:2.333,1.047,1.014);
     if(kind!=='sugar')box('cart',0,.01,2.656,.48,1.664,0,2.01)
   }
   if(kind==='clothes'){
     box('cart',-.78,-.08,1.54,2.14,.79);
     box('cart',.76,.24,1.57,.93,.76);
     box('cart',0,-.142,3.26,.54,1.51,0,2.095)
   }
   if(kind==='plant'&&!o.solo)box('chair',.016,.697,.548,.943,.54);
   if(kind==='d5')for(const j of [-1,1])box('chair',.741*j,.574,.66,1.11,.302);
   if(area===2&&(o.stop.kind==='bench'||o.tiles)){
     if(kind==='tent'){
       box('chair',0,-1.36,2.538,1.51,1.73);
       box('stool',.237,.681,.6,.361,.446)
     }else if(kind!=='mat')box('chair',-.015,kind==='river'?.185:-.044,1.03,.61,.81);
     const dx=o.stop.x-o.x,dz=o.stop.z-o.z;
     const chair=o.parkTea?[.48,.893,.46]:[.41,.46,.404];
     if(!o.full)box('stool',dx*o.c-dz*o.s,dx*o.s+dz*o.c,...chair,10);
     for(const n of o.people)if(n.pose==='sit')box('stool',n.u,n.v,...chair,11+n.index)
   }
   if(o.pack||o.entry)progress(o,o.pack||o.entry);
   if(!closed.size)return;
   function restore(part){
     if(!waits(area,id,part))return;
     const c=closed.get(name+':'+part),[,,,,,,vx,vz,dx,dz]=c.row;
     apply(set,part,vx,vz,dx,dz,false,c.until-clock())
   }
   for(const b of set.boxes)if(b.part)restore(b.part);
   for(const n of o.people||[])restore(n.index+1)
 }
 function detachBox(b){
   for(const k of b.keys){
     const list=bins.get(k);
     list.splice(list.indexOf(b),1);
     if(!list.length)bins.delete(k)
   }
   b.keys.length=0
 }
 // The fixed table and seats cannot be hit before they exist. While the
 // event is moving, a single additional volume tracks the loaded vehicle.
 // Refresh cell membership only on a cell crossing.
 function progress(o,q){
   const set=o.impactSet;if(!set)return;
   for(const b of set.boxes)if(!b.transport)
     b.hidden=!!q&&!CityLife.market.phase(o,q.t,b.part,b.y-o.y>1.8);
   let b=set.transport;
   if(!q?.mobile||q.car||q.mirror){
     if(b){detachBox(b);b.dead=true;set.boxes.splice(set.boxes.indexOf(b),1);set.transport=null}
     return
   }
   if(!b){
     const w=q.trike?1.18:.953,d=q.trike?2.65:1.36,h=q.trike?1.49:.68;
     b=set.transport={transport:true,type:'cart',streetSet:set,part:0,y:o.y+h*.5,h,w,d,ow:w,od:d,
       os:sin(q.a),oc:cos(q.a),solid:true,lowSolid:true,dead:false,keys:[],fracture:q.trike?'metal':'wood'};
     set.boxes.push(b)
   }
   const k=bin(q.x,q.z);
   if(k!==b.cell||abs(q.x-b.cx)>1.96||abs(q.z-b.cz)>1.96){
     detachBox(b);b.cell=k;b.cx=q.x;b.cz=q.z;refreshBox(b,q.x,q.z)
   }else{b.x=q.x;b.z=q.z}
 }
 function unmount(o){
   const set=o.impactSet;if(!set)return;
   mounted.delete(set.name);delete o.impactSet;
   for(const b of set.boxes){
     b.dead=true;
     detachBox(b)
   }
 }
 function fixture(c,x,y,z,r,h){
   if(!bins.size||abs(y)>3.2||Online.arena||director||viewer)return null;
   if(race?.cup?!racer(c):c.cupBot||Online.active&&(c!==vehicle||Online.me?.ride?.seat!==0))return null;
   return propAt(x,y,z,r,h,.105)
 }
 function propAt(x,y,z,r,h,step=.003){
   const items=bins.get(bin(x,z));if(!items)return null;
   for(const b of items){
     if(b.dead||b.hidden||y+step>b.y+b.h*.5||y+h<b.y-b.h*.5)continue;
     const o=b.streetSet.o;
     if(o.gone&&!o.pack&&sim-o.gone>2.21)continue;
     if(b.part===10){b.x=o.stop.x;b.z=o.stop.z}
     if(b.part>10){
       const n=o.people[b.part-11];if(n.bringStool)continue;
       b.x=o.x+n.u*o.c+n.v*o.s;b.z=o.z-n.u*o.s+n.v*o.c
     }
     const dx=x-b.x,dz=z-b.z,u=max(0,abs(dx*b.oc-dz*b.os)-b.ow*.5);
     if(u>=r)continue;
     const v=max(0,abs(dx*b.os+dz*b.oc)-b.od*.5);
     if(u*u+v*v<r*r)return b
   }
   return null
 }
 // Landing probes must also work outside drive mode. One small scan for
 // a rare dismount keeps this off the per-frame walk/vehicle hot paths.
 function occupiedAt(x,y,z,r=.85){
   const near=n=>abs(y-n.y)<1.76&&(n.x-x)**2+(n.z-z)**2<(r+.34)**2;
   for(const b of moving)if(near(b))return true;
   for(const set of mounted.values()){
     const o=set.o;
     for(const n of o.people||[])if(!n.dead&&!n.captured&&!n.streetDown&&!n.onTrike&&near(n))return true;
     for(const b of set.boxes){
       if(b.dead||b.hidden||y+.11>b.y+b.h*.5||y+1.74<b.y-b.h*.5)continue;
       const n=b.part>10?o.people[b.part-11]:null;
       if(n?.bringStool)continue;
       const cx=n?o.x+n.u*o.c+n.v*o.s:b.part===10?o.stop.x:b.x;
       const cz=n?o.z-n.u*o.s+n.v*o.c:b.part===10?o.stop.z:b.z;
       const dx=x-cx,dz=z-cz,u=max(0,abs(dx*b.oc-dz*b.os)-b.ow*.5);
       const v=max(0,abs(dx*b.os+dz*b.oc)-b.od*.5);
       if(u*u+v*v<r*r)return true
     }
   }
   return false
 }
