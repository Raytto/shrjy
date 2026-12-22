// Vehicle contacts use the velocity perpendicular to the *actual* surface.
// Thresholds are gameplay values in kN s and kJ. Both must be met in the
// same collision. Idling against a wall does not accumulate demolition work.
const RoadLoad=(()=>{
 const limits={
   cone:[.65,.8],chair:[2,3],bin:[3,5],bench:[5,10],cart:[3.4,6.8],stool:[.67,.76],sign:[6,13],meter:[6,14],
   barrier:[7,17],hydrant:[10,34],stop:[19,95],pole:[14,66],lamp:[14,66],
   signal:[18,87],tree:[22,128],hedge:[6,17],curb:[13,55],bollard:[28,160],
   rail:[37,255],median:[42,275],lining:[76,660],fitting:[7,20],
   foliage:[4,12],wood:[8,23],glass:[8,25],metal:[22,155],stone:[31,279],
   wall:[44,540],core:[168,1580],race:[105,1880],fixed:[Infinity,Infinity]
 };
 function rating(o,mat){
   if(o.streetSet)return limits[o.type];
   if(o.terrain||o.deck||o.footRails||!o.draw?.length||o.type==='floor'||o.type==='pave')return limits.fixed;
   if(o.raceRail)return limits.race;
   if(o.type==='pillar'||o.type==='girder'||o.type==='span')return limits.core;
   if(o.roadLow||o.flowerBase)return limits.hedge;
   const kind=o.streetTag?.kind||o.roadPiece||o.type;
   if(kind==='wall'||kind==='core'){
     if(kind==='core')return limits.core;
     // A facade texture can depict many windows on a solid wall. Only
     // independent glazing or a thin pane gets the low glass threshold.
     const e=o.draw[0].m.elements,thick=min(hypot(e[0],e[2]),hypot(e[8],e[10]));
     if(mat==='glass'&&(thick<.16||o.member))return limits.glass;
     const size=clamp(.68+thick,.83,2.2);
     return [limits.wall[0]*size,limits.wall[1]*size]
   }
   if(o.fitting==='pane')return limits.glass;
   if(o.shelter)return limits.stop;
   if(kind==='guardrail')return limits.rail;
   return limits[kind]||limits[mat]||limits.stone
 }
 // Closest point on an oriented footprint. For a thin section already
 // crossed by one sample, use the entering side of the previous sample.
 function surface(o,q,height,vx,vz){
   const y=q.y+height*.5;
   if(o.terrain&&q.car)return RoadImpulse.terrain(q.car,q,vx,vz);
   if(o.terrain){
     const s=hypot(vx,vz)||1;
     return {nx:-vx/s,nz:-vz/s,p:V(q.u,y,q.v)}
   }
   let best=Infinity,hit;
   function box(x,z,co,si,w,d,cy,h){
     const u=(q.u-x)*co-(q.v-z)*si,v=(q.u-x)*si+(q.v-z)*co;
     const a=(q.before.x-x)*co-(q.before.z-z)*si,b=(q.before.x-x)*si+(q.before.z-z)*co;
     let U=clamp(u,-w,w),D=clamp(v,-d,d),du=u-U,dv=v-D;
     const dist=du*du+dv*dv;
     if(dist>=best)return;
     best=dist;
     if(dist<1e-9||a*u<0&&abs(a)>w||b*v<0&&abs(b)>d){
       if(abs(a)-w>abs(b)-d){du=Math.sign(a)||1;dv=0;U=du*w}
       else{du=0;dv=Math.sign(b)||1;D=dv*d}
     }
     const r=hypot(du,dv)||1;
     hit={nx:(du*co+dv*si)/r,nz:(dv*co-du*si)/r,
       p:V(x+U*co+D*si,clamp(y,cy-h,cy+h),z-U*si+D*co)}
   }
   if(o.roadBounds||!o.ow&&(o.multi||o.oriented||o.member)){
     for(const row of o.draw){
       const e=row.m.elements,H=(abs(e[1])+abs(e[5])+abs(e[9]))*.5;
       if(e[13]+H<q.y+(o.lowSolid?.13:.61)||e[13]-H>q.y+height*.94)continue;
       const L=hypot(e[0],e[2]),a=L>.0001?e[0]/L:1,b=L>.0001?-e[2]/L:0;
       const w=(L+abs(e[4]*a-e[6]*b)+abs(e[8]*a-e[10]*b))*.5,d=(abs(e[4]*b+e[6]*a)+abs(e[8]*b+e[10]*a))*.5;
       box(e[12],e[14],a,b,w,d,e[13],H)
     }
   }
   if(!hit)box(o.x,o.z,o.ow?o.oc:1,o.ow?o.os:0,(o.ow||o.w)*.5,(o.od||o.d)*.5,o.y,o.h*.5);
   return hit
 }
 function fracture(o,p,force,nx,nz){
   if(o.b?.framePlan)Interior.prime(p,2);
   const target=o.streetTag||o.roadPiece||o.shelter||o.raceRail?o:Members.detach(o,p);
   const part=target.type==='wall'?chipPanel(target,p):target;
   // An unsplittable facade can span the entire building. It is never a
   // valid single bumper-sized fragment, even if a render batch is full.
   if(part.type==='wall'&&!part.partial&&max(part.w,part.d)*part.h>14)return false;
   if(part.streetTag)Streetscape.hit(part,p,-nx,-nz,force);
   else explodePiece(part,p,force,false,true,true);
   if(!part.dead)return false;
   if(part.b&&!part.b.fall)testSupport(part.b,p);
   shadowDirty=reflectDirty=bedDirty=true;
   return true
 }
 function assess(q,mass,height,vx,vz){
   const o=q.o,{p,nx,nz}=surface(o,q,height,vx,vz);
   const w=q.car?RoadImpulse.omega(q.car):0;
   const pointVx=vx-(p.z-(q.cz??p.z))*w,pointVz=vz+(p.x-(q.cx??p.x))*w;
   const vn=max(0,-(pointVx*nx+pointVz*nz));
   const impulse=mass*vn,energy=.5*impulse*vn;
   // Only the locally driven street vehicle gains demolition power. Apply
   // it to work against the obstacle, not to the vehicle's actual kinetic
   // energy, impact damage, relative velocity or any other road users.
   const driver=q.car||q.pilot;
   const street=typeof Online!=='undefined'&&Online.active&&!Online.arena&&Online.me?.ride?.seat===0&&
     driver===vehicle&&!driver.motorRemote&&!race&&!Circuits.practice();
   const scale=street?2:1,part=street&&o.railPart||o,lot=street&&o.parcel;
   const mat=part.fracture||(part.type==='guardrail'?'metal':part.draw?.length?PropDebris.material(part):'stone');
   const [I,K]=lot?limits.wall:rating(part,mat);
   const protectedRail=o.raceRail&&(race||Circuits.practice());
   const enough=!protectedRail&&impulse*scale>=I&&energy*scale>=K&&
     !(typeof SchoolGuard!=='undefined'&&SchoolGuard.target(lot||part,p));
   // A streamed wall stays solid until the room confirms its local cut.
   // Never grant a demolition bonus just for submitting the contact.
   if(enough&&lot)RubbleNet.lotHit(lot,p,2,null,true);
   const broken=enough&&!lot&&(part.streetSet?
     StreetImpacts.breakProp(part,p,pointVx,pointVz,q.car):fracture(part,p,clamp(2+sqrt(energy*scale)*.36,3,25),nx,nz));
   const stopped=!broken||!part.dead||part.type==='wall';
   const retain=stopped?0:clamp(sqrt(max(0,1-K/(energy*scale)))-.06*I/(impulse*scale),.21,.96);
   const absorbed=stopped?1:clamp((1-retain*retain)*.68,.065,.91);
   const damage=.29*Math.pow(max(0,vn-1.18),1.56)*clamp(sqrt(1.6/mass),.47,1.52)*absorbed;
   return {p,nx,nz,vn,mat,I,broken,stopped,retain,damage}
 }
 // Boat and flight controls already manage rebound and attitude. Share the
 // load test for their hulls, without treating a low-speed nudge as a blast.
 function craft(c,s,o,x,y,z){
   const si=sin(c.a),co=cos(c.a),vx=c.sp*si+s.slide*co,vz=-c.sp*co+s.slide*si;
   const q={o,u:x,v:z,y,before:c,pilot:c};
   const m=c.wyrm?1.32:c.support===1?1.46:c.support===2?2.63:3.45;
   return assess(q,m,1.4,vx,vz)
 }
 function contact(c,q,si,co,vx,vz){
   const o=q.o,f=c.def;
   q.car=c;q.cx??=c.x;q.cz??=c.z;
   const load=assess(q,f.kg*.001,f.h,vx,vz);
   const {p,nx,nz,vn,mat,I,broken,stopped,retain,damage}=load;
   const hit=RoadImpulse.wall(c,q,load,vx,vz),{X,Z}=hit;
   c.sp=X*si-Z*co;c.slip=X*co+Z*si;c.vx=c.vz=0;
   if(c.dynamics&&vn>3&&c.wheels){
     // A sideswipe must not instantly lock every driven wheel.
     const sync=clamp(hit.jn/max(5,hypot(vx,vz)))*.91;
     for(const w of c.wheels)w.omega+=((c.sp-w.x*hit.wx)/f.r-w.omega)*sync
   }
   const fixed=o.roadFace||o.parcel||o;
   if(stopped)RoadImpulse.scrub(c,p,hit,o.raceRail||mat==='metal'||o.roadPiece==='rail');
   // Suppress a repeated resting contact, never a second obstacle
   // immediately behind the first (for example glass in front of stone).
   if(vn>.61&&(!c.locked||c.lastSolid!==fixed)||broken){
     c.lastSolid=fixed;
     const loss=vn*(1-retain);
     const cap=race||Circuits.practice()?max(0,c.hull-c.hullMax*.06):c.hullMax*.72;
     const amount=min(cap,damage);
     if(amount>.035){
       hitCar(c,amount,false,{x:p.x,y:p.y,z:p.z,fixedImpact:true});
       if(amount>2.1)GarageWear.shunt(c,clamp(loss/28))
     }
     if(!broken&&o.streetTag)Streetscape.hit(o,p,-nx,-nz,0);
     if(!c.locked){
       // A yielding post can dent a panel without taking much speed off
       // the car. Localise both sounds at the contact, even on terrain.
       if(!broken&&loss>4)TownSound.material(p,loss,mat);
       sfx(loss>6||amount>2.1?'panel':'bonk',clamp(.15+loss*.036+amount*.014,.16,.86),p);
       shaking=max(shaking,min(.15,loss*.007));
       c.pitch+=clamp((co*nz-si*nx)*loss*.004,-.085,.085);
       c.locked=.126
     }
     if(broken&&!o.streetSet)award(I<10?35:55,'撞击破拆')
   }
   return {stopped,nx,nz,X,Z,closing:hit.closing,jn:hit.jn}
 }
 return {rating,contact,craft,surface}
})();
