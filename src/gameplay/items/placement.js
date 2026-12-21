function rideFoot(id){
 if(id<15)return [Motor.spec[id].w+.25,Motor.spec[id].d+.29,Motor.spec[id].h];
 return [[2.82,5.71,1.91],[4.31,9.34,3.14],[8.11,8.42,2.37]][id-15]
}
function sizeOf(g){
 if(g.slot===5){let id=g.planPick||0;return {id,kind:id===2?'table':'plan',w:plans[id][1],d:plans[id][2],h:plans[id][3],name:plans[id][0]}}
 let id=g.slot===7?4:g.stockPick,[w,d,h]=rideFoot(id);return {id,kind:'ride',w,d,h,name:rideName(id)}
}
function foundationHeight(x,z){
 const h=terrainDeck(x,z);
 // Retain urban excavation below grade. A new building spans it with destructible footings.
 return h<0&&x>=west&&z<coast&&!CenturyWorks.at(x,z)&&!overWater(x,z)&&!portalSlot(x,z)?0:h
}
// Only independent street furniture can give way to a tower. Shared wall, deck
// and station pieces keep their support graphs even if they carry foliage.
const planProps=new Set(['tree','shrub','hedge','bench','lamp','pathLight','bin','bollard']);
function clearsForPlan(o){
 if(o.b||o.terrain||o.deck||o.falling||o.footRails)return false;
 if(o.type==='pole')return !o.streetTag||o.streetTag.kind==='lamp';
 if(o.type==='trim')return o.h<=1.7&&o.draw.some(r=>r.t===52);
 return planProps.has(o.type)
}
// A river, the estuary and a freshly opened bank cut need not
// share a height. Check the floor under the reticle and refine its crossing.
function waterContact(origin,dir,limit,weight=0){
 if(dir.y>=-.00001&&!weight)return null;
 const p=V();
 const point=d=>{
   p.copy(origin).addScaledVector(dir,d);p.y-=fallFX(d,weight);
   return p
 };
 let hi=limit,lo=0;
 for(const guess of [0,canal.h,-1.2,bayFlow.h]){
    if(origin.y<=guess||point(limit).y>guess)continue;
    let level=guess;
    for(let pass=0;pass<3;pass++){
       if(origin.y<=level||point(limit).y>level)break;
       if(weight){
          lo=0;hi=limit;
          for(let j=0;j<15;j++){
             const d=(lo+hi)*.5;
             if(point(d).y>level)lo=d;else hi=d
          }
       }else hi=(level-origin.y)/dir.y;
       if(!(hi>.045&&hi<limit)||!inPlaySpace(point(hi)))break;
       const wet=currentAt(p.x,p.z);
       if(!overWater(p.x,p.z)&&wet.h<.022)break;
       if(abs(wet.h-level)<.025){p.y=wet.h;return {o:{type:'water'},d:hi,p,n:V(0,1,0)}}
       level=wet.h
    }
 }
 return null
}
function placementRay(g){
 const origin=camera.position,dir=camera.getWorldDirection(V());
 if(g.slot===5&&g.planPick===1&&dir.y<-.0001&&origin.y>0){
    const d=-origin.y/dir.y;
    if(d<camera.far)return {d,o:{type:'pave'},p:origin.clone().addScaledVector(dir,d)}
 }
 const ray=scanRay(origin,dir,camera.far,false,true,g.slot===5&&!g.planPick?clearsForPlan:null);
 return waterContact(origin,dir,ray.d)||ray
}
function emptySlot(x,z,def,theta,loose=false,requestedY=null){
 const {id,w,d,h,kind}=def,build=kind==='plan',boat=!build&&id===15;
 const sa=abs(sin(theta)),ca=abs(cos(theta)),hw=.5*(ca*w+sa*d)+(build?.39:.08),hd=.5*(sa*w+ca*d)+(build?.39:.08);
 // A ray or reward defines a particular road level. Preserve the ground
 // below a flyover, or the tunnel below a canal, on all nine probes.
 const layered=!build&&id<15&&requestedY!==null&&CDTerrain.metro(x,requestedY,z);
 const deckAt=(X,Z)=>layered?(CDRoads.support(X,Z,requestedY,1.15)??terrainDeck(X,Z,requestedY+1.15)):terrainDeck(X,Z);
 const y=build?foundationHeight(x,z):deckAt(x,z);
 const res={...def,x,y,z,theta,hw,hd,err:''};
 if(build&&id===1)return NewLots.reserve(res);
 // The lobby extends beyond the clock tower's east face. Reserve the stepped forecourt as well.
 if(build){
    const cx=x+cos(theta)*5.29,cz=z-sin(theta)*5.29;
    const halfX=ca*29.83+sa*22.27,halfZ=ca*22.27+sa*29.83;
    if(cx-halfX<CDTerrain.left||cx+halfX>CDTerrain.right||cz-halfZ<CDTerrain.top||cz+halfZ>CDTerrain.bottom||abs(y)>.25||overWater(x,z)){res.err='需要平整的陆地';return res}
    const clear=(X,Z,R=0)=>{
      const dx=X-x,dz=Z-z,u=dx*cos(theta)-dz*sin(theta),v=dx*sin(theta)+dz*cos(theta);
      return abs(u)<24.51+R&&abs(v)<22.22+R||u>=22.12&&u<34.41+R&&abs(v)<10.1+R
    };
    if(clear(player.x,player.z,.63)&&player.y<h+.46){res.err='离自己太近';return res}
    for(let u of [-23.7,-12,0,12,23.7,33.81])for(let v of (u>25?[-9.2,0,9.2]:[-21.67,0,21.67])){
       const X=x+u*cos(theta)+v*sin(theta),Z=z-u*sin(theta)+v*cos(theta);
       if(abs(foundationHeight(X,Z)-y)>.22||overWater(X,Z)){res.err='地面不够平整';return res}
    }
    // Use the two rectangles shown in the preview, without the safety margin
    // used for buildings. A prop beside the entrance belongs to the street.
    const co=cos(theta),si=sin(theta);
    function overlaps(o){
       const u=(o.x-x)*co-(o.z-z)*si,v=(o.x-x)*si+(o.z-z)*co;
       const U=(o.w*ca+o.d*sa)*.5,D=(o.w*sa+o.d*ca)*.5;
       // Reject corners of an angled flower bed's bounding box that contain
       // no actual bed. Trunks and multi-piece props use their collision box.
       const hit=(mid,a,b)=>{
          if(abs(u-mid)>=a+U||abs(v)>=b+D)return false;
          const m=o.draw[0]?.m.elements;
          if(!m||abs(m[12]-o.x)+abs(m[14]-o.z)>.03||
             abs(o.w-abs(m[0])-abs(m[8]))+abs(o.d-abs(m[2])-abs(m[10]))>.15)return true;
          const w=hypot(m[0],m[2]),d=hypot(m[8],m[10]);
          if(w<.01||d<.01)return true;
          const c=(co*m[0]-si*m[2])/w,s=(si*m[0]+co*m[2])/w;
          return abs((u-mid)*c+v*s)<w*.5+a*abs(c)+b*abs(s)&&
             abs(v*c-(u-mid)*s)<d*.5+a*abs(s)+b*abs(c)
       };
       return hit(0,23.2,21.12)||hit(28.5,5.3,9.37)
    }
    res.remove=[];
    region(cx,cz,30.8,o=>{
      if(res.err||o.dead||o.type==='pave'||o.deck&&o.top<=y+.29||o.y-o.h*.5>h+.4)return;
      if(clearsForPlan(o)){
         if(o.y+o.h*.5>y+.04&&overlaps(o))res.remove.push(o);
         return
      }
      if(!o.solid||o.y+o.h*.5<=y+.29)return;
      if(abs(o.x-x)<hw+1.87+o.w*.5&&abs(o.z-z)<hd+1.87+o.d*.5||o.y<4.3&&clear(o.x,o.z,min(3.81,max(o.w,o.d)*.5)))res.err='已有建筑或设施'
    });
    if(res.err)return res;
    for(let c of cascades)if(clear(c.b.x,c.b.z,.5*max(c.b.w,c.b.d))){res.err='请等倒塌结束';return res}
    for(let a of [cars,parkedRigs,crowd,monsters])for(let c of a){
       if(c.dead||c.seated||abs(c.y-y)>h+1.06||!clear(c.x,c.z,c.type==='car'?c.def.d*.5:c.rig?3.58:c.radius||.39))continue;
       res.err=a===crowd?'有行人经过':a===monsters?'有怪物经过':'有车辆占用';return res
    }
    return res
 }
 if(x-hw<CDTerrain.left||x+hw>CDTerrain.right||z-hd<CDTerrain.top||z+hd>CDTerrain.bottom)res.err='靠地图边缘太近';
 else if(build&&(abs(y)>.25||overWater(x,z)))res.err='需要平整的陆地';
 else if(layered&&requestedY<-.5&&abs(requestedY-y)>1.3||!build&&id>=15&&requestedY!==null&&CDRoads.inTube(x,requestedY,z))res.err='请对准开阔地带';
 else if(boat&&!overWater(x,z)&&currentAt(x,z).h<.24)res.err='快艇需要水面';
 else if((abs(player.x-x)<hw+.37&&abs(player.z-z)<hd+.37&&player.y<y+h)&&!loose)res.err='离自己太近';
 else if(!build&&!loose&&id===16&&player.y<y+h+1&&hypot(player.x-x,player.z-z)<6.55)res.err='给机尾留出空间';
 if(res.err)return res;
 for(const a of [-.97,0,.97])for(const b of [-.97,0,.97]){
    const X=x+hw*a,Z=z+hd*b;
    if(layered&&obAt(X,y+.08,Z,.13,h)){res.err='道路空间不足';return res}
    if(abs(deckAt(X,Z)-y)>(build?.22:1.1)||build&&overWater(X,Z)){res.err='地面不够平整';return res}
 }
 region(x,z,max(hw,hd)+.62,o=>{
    if(res.err||!o.solid||o.dead||o.type==='pave'||o.deck&&o.top<=y+.34||o.y+o.h*.5<=y+.29||o.y-o.h*.5>y+h)return;
    if(abs(o.x-x)<hw+o.w*.5&&abs(o.z-z)<hd+o.d*.5)res.err='已有建筑或树木'
 });
 if(res.err)return res;
 for(let a of [cars,parkedRigs,crowd])for(let c of a){
    if(c.dead||c.seated||abs(c.y-y)>h+1.06)continue;
    let e=c.type==='car'?1.79:c.rig?2.4:.39;
    if(abs(c.x-x)<hw+e&&abs(c.z-z)<hd+e){res.err=a===crowd?'有行人经过':'有车辆占用';return res}
 }
 return res
}
function placeSpot(g,r){
 const def=sizeOf(g),build=def.kind==='plan';
 if(def.kind==='table')return Angling.placement(g,r,def);
 const theta=build?g.rot*HPI:player.a+g.rot*HPI;
 const {x,y,z}=r.p,o=r.o;
 // Never drop a distant or obstructed target onto the ground at the player's feet.
 if(!o||!o.terrain&&!o.deck&&o.type!=='pave'&&o.type!=='water'&&y>terrainDeck(x,z)+.34)
    return {...def,x,y,z,theta,hidden:true,err:def.id===15?'准星对准水面':'准星对准地面'};
 return emptySlot(x,z,def,theta,false,y)
}
