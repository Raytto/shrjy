// Positions use the same local U (along the frontage) and D (toward the
// back of the flat) axes as WalkUpPlan and the renderer's fixture boxes.
const furnishings=new WeakMap();
function furniture(room){
 const {b,p,unit,floor}=room;
 if(furnishings.has(unit))return furnishings.get(unit);
 const group={},side=unit.side;
 const prefix=[p.key,Math.round(p.x*10),Math.round(p.z*10),unit.number].join('/')+'/';
 for(const box of floor.boxes){
   const {kind,l,r,d,e}=box;
   if(box.flat!==unit||kind!=='sofa'&&kind!=='bed'&&kind!=='tv')continue;
   let u=(l+r)*.5,v=(d+e)*.5,nx=0,nz=0,offset=0,width=0;
   if(kind==='sofa'){
     u=side>0?l+.19:r-.19;nx=-side;offset=.433
   }else if(kind==='bed'){
     if(p.compact){nx=1;if(!p.micro)v-=.2}
     else{nz=-1;u-=.25}
     offset=.633
   }else if(p.micro&&!p.studio){
     v=d+.21;nz=1;width=min(1.415,r-l-.146);offset=1.126
   }else{
     u=side>0?l+.254:r-.254;nx=side;width=min(1.412,e-d-.177);offset=1.14
   }
   const x=p.x+u*p.ux-v*p.uz,z=p.z+u*p.uz+v*p.ux,base=floor.base;
   const face=atan2(nx*p.ux-nz*p.uz,nx*p.uz+nz*p.ux);
   group[kind]={kind:'flatSeat',fixture:kind,id:prefix+kind,o:b,base,box,group,
     x,y:base+offset,z,offset,width,face,u,v,nx,nz,sofa:kind==='sofa',
     get title(){return kind==='bed'?text('卧室','Bedroom'):text('客厅','Living room')},
     get verb(){return kind==='tv'?tvVerb(this):kind==='bed'?text('躺下','Lie down'):text('坐沙发','Sit on sofa')}}
 }
 furnishings.set(unit,group);
 return group
}
function intact(item){
 if(item?.bunkLift)return bunkIntact(item);
 return item&&CDRoads.walkUps.intact(item.o,item.x,item.base,item.z,item.offset)
}
function zone(room){
 const {unit,p,u,d}=room;
 if(d<unit.split)return 'lounge';
 if(unit.rear)return d>unit.rear?'bedroom':null;
 const side=p.studio?u+p.half:abs(u)-p.half;
 return (side<unit.edge)===unit.mirror?'bedroom':null
}
function find(o,extend=0,occupied){
 const bed=typeof dormSeat==='function'&&dormSeat(o,extend,occupied);
 if(bed)return bed;
 const room=CDRoads.walkUps.flat(o);
 if(!room||abs(o.y-room.floor.base)>.29)return;
 const where=zone(room);if(!where)return;
 const {u,d}=room,group=furniture(room);
 let best,score=-Infinity;
 for(const kind of where==='lounge'?['sofa','tv']:['bed']){
   const p=group[kind];if(!intact(p)||kind!=='tv'&&occupied?.(p.id))continue;
   const q=p.box,du=max(0,q.l-u,u-q.r),dv=max(0,q.d-d,d-q.e);
   const gap=hypot(du,dv);
   if(gap>1.82+extend||kind!=='bed'&&(u-p.u)*p.nx+(d-p.v)*p.nz<-.1)continue;
   const x=p.x-o.x,z=p.z-o.z,dot=(x*sin(o.a)-z*cos(o.a))/max(.1,hypot(x,z));
   if(dot<(gap<.61?-.16:.23))continue;
   const weight=2.35*dot-gap;
   if(weight>score){best=p;score=weight}
 }
 return best
}
function peer(o,kind){
 if(kind!=='sofa'&&kind!=='bed')return;
 const bed=kind==='bed'&&typeof dormSeat==='function'&&dormSeat(o,0,null,true);
 const room=!bed&&CDRoads.walkUps.flat(o);if(!room&&!bed)return;
 const p=bed||furniture(room)[kind];
 if(!intact(p)||abs(o.y-p.base)>.42||blip(o,p)>.82)return;
 const {x,z,base:y,face}=p;
 return {x,y,z,a:face,stool:{p,x,z,base:y,face,mode:'bench',age:sim,phase:0,speed:0,stroke:0}}
}
