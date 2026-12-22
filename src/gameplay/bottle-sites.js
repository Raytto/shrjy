// Only anchors are kept. Props never become pieces, vehicles, inventory,
// seats or map sites: adding one cannot shift an existing save address.
const FlipSites=(()=>{
 const labels={
   water:['雪岭泉水','Snowpeak Water'],lime:['青柠气泡水','Lime Fizz'],
   cola:['蓉乐可乐','Rong Cola'],can:['橙浪汽水','Orange Pop']
 };
 const drinks=new Map(),kinds=Object.keys(labels);
 let city=[],fixed=null;
 function reset(){fixed=null;city=[];drinks.clear()}
 function valid(o){return !o?.dead&&!o?.falling&&!o?.b?.fall}
 // A street id has its own stream. Framerate, other props, the observer's
 // language and even a different order of receiving cells cannot reroll it.
 function litter(id,x,y,z,type){
   let bits=2166136261;
   for(let i=0;i<id.length;i++)bits=Math.imul(bits^id.charCodeAt(i),16777619);
   bits=Math.imul(bits^(bits>>>16),0x7feb352d);
   bits=Math.imul(bits^(bits>>>15),0x846ca68b);
   bits^=bits>>>16;
   const n=bits>>>8&255,initial=n<38?0:n<110?1:n<182?2:n<243?3:4;
   let yaw=(bits>>>16)*(Math.PI/32768),lying=(bits&255)<220;
   // baseAt includes a small street-prop lift. Use the actual paving for
   // contact and keep both ends of the body on one side of a kerb.
   const grade=(u,v)=>typeof floorAt==='function'?floorAt(u,y+.04,v,.036):y;
   let base=grade(x,z);
   if(!Number.isFinite(base)||Math.abs(base-y)>.12)base=y;
   if(lying){
     const d=type.h*.48;
     for(let i=0;i<4;i++){
       const a=yaw+i*Math.PI*.25,dx=Math.cos(a)*d,dz=Math.sin(a)*d;
       const l=grade(x-dx,z+dz),r=grade(x+dx,z-dz);
       if(Math.max(l,r,base)-Math.min(l,r,base)<.007){
         base=Math.max(base,l,r);yaw=a;break
       }
       if(i===3)lying=false
     }
   }
   return {initial,lying,yaw,base}
 }
 function item({id,x,y,z,kind,owner}){
   const type=FlipPhysics.types[kind],loose=id.startsWith('city/curb-')||id.startsWith('city/lawn-');
   const {initial,lying,yaw,base}=loose?litter(id,x,y,z,type):{initial:4,lying:false,yaw:x+z,base:y};
   return {id,kind:'flip',type:kind,reach:2.06,x,y:base+(lying?type.r:type.h*.56),z,base,o:owner||{},
     loose,initial,lying,yaw,
     get title(){return labels[kind][window.parkLanguage.en?1:0]}}
 }
 // A small bounded map lets the same bottle keep its water through a stroll.
 // The key is the scene's stable id, never the order it was streamed in.
 function fill(p){return p.kind==='empty'?0:Math.min(drinks.get(p.id)??4,p.moved?.fill??p.initial??4)}
 function sip(p){
   if(!fill(p))return;
   const n=fill(p)-1;
   drinks.delete(p.id);drinks.set(p.id,n);
   if(p.moved)p.moved.fill=n;
   if(drinks.size>256)drinks.delete(drinks.keys().next().value)
 }
 function sites(rows){
   const used=new Set();city=[];
   for(const p of rows||[]){
     if(p.id==null||used.has(p.id)||!Number.isFinite(p.x+p.y+p.z))continue;
     used.add(p.id);
     const kind=kinds.includes(p.kind)?p.kind:kinds[abs(round(p.x*31+p.z*67))%kinds.length];
     city.push(item({...p,id:'city/'+p.id,kind}))
   }
 }
 function tables(){
   if(fixed)return fixed;
   fixed=[];
   if(typeof StreetPlay!=='undefined')for(const tin of StreetPlay.site('tin')?.tins||[]){
     const p=item({...tin,y:0,kind:'can'});
     Object.assign(p,{base:0,y:.064,initial:tin.fill,lying:true,yaw:.41+tin.fill,loose:true});
     fixed.push(p)
   }
   // Use the real slab transform to stay on the top, even on rotated tables.
   // Only the D3 cafe and Guixi glass pavilion. No desks or playable tables.
   for(const b of houses){
     const cafe=b.name==='软件园 D3';
     if(!cafe&&b.name!=='天府绿道规划展示中心')continue;
     let i=0;
     for(const o of b.all){
       if(cafe?o.type!=='wallInner'||abs(o.h-.094)>.001:o.type!=='bench'||abs(o.h-.752)>.001)continue;
       const m=o.draw[cafe?0:1]?.m?.elements;
       if(!m||abs(hypot(m[0],m[2])-(cafe?1.361:1.876))>.005||
         abs(hypot(m[8],m[10])-(cafe?1.355:.946))>.005)continue;
       if((i++&1)&&i!==6)continue;
       const dx=(i%3?.308:-.305),dz=i%4<2?.223:-.248;
       const x=m[12]+dx*m[0]+dz*m[8],z=m[14]+dx*m[2]+dz*m[10];
       const y=m[13]+abs(m[5])*.5+.002;
       fixed.push(item({id:(cafe?'cafe/':'pavilion/')+i,x,y,z,kind:kinds[(i+(cafe?1:0))%4],owner:o}))
     }
   }
   return fixed
 }
 function *originals(){
   for(const p of tables())if(valid(p.o))yield p;
   for(const p of city)if(valid(p.o))yield p
 }
 function street(){
   return guard&&!guard.awaitStart&&!guard.ended&&!Online.arena&&!race&&!viewer&&!director&&
     !vehicle&&!player.stool&&!player.fly&&!player.swim&&!shootout&&!Subway.active()&&
     !isPlacing(guard)&&!Takeover.active()&&(Online.active?!!Online.me?.hp&&!Online.me.activity:civilianStreet())
 }
 function *nearby(){
   const k=typeof kicks==='undefined'?null:kicks;
   for(const p of originals())if(!k?.hidden(p.id))yield p;
   if(k)yield* k.drinks()
 }
 function aimed(p){
   if(!p||typeof camera==='undefined'||!camera?.projectionMatrix)return false;
   const c=V(p.x,p.y,p.z).project(camera);
   if(!Number.isFinite(c.x+c.y+c.z)||abs(c.z)>1)return false;
   const dx=c.x*W*.5,dy=c.y*H*.5;
   // A larger bottle fills more of the screen at arm's length. Project
   // the physical body so aiming for its cap or either end also counts.
   const r=p.ball?{r:.151,h:.302}:FlipPhysics.types[p.type]||FlipPhysics.types.water;
   const h=r.h*.5;
   const q=V(p.x+(p.lying?h*cos(p.yaw):0),p.y+(p.lying?0:h),p.z-(p.lying?h*sin(p.yaw):0)).project(camera);
   const X=(q.x-c.x)*W*.5,Y=(q.y-c.y)*H*.5,t=clamp(-(dx*X+dy*Y)/(X*X+Y*Y+.01),-1,1);
   return hypot(dx+t*X,dy+t*Y)<max(13,min(W,H)*.036)+min(39,hypot(X,Y)*r.r/h)
 }
 function find(extra=0){
   if(gate||paused||!street())return null;
   let win=null,best=-Infinity;
   const sx=sin(player.a),cz=cos(player.a);
   for(const p of nearby()){
     const dx=p.x-player.x,dz=p.z-player.z;
     if(abs(dx)>p.reach+extra||abs(dz)>p.reach+extra||abs(p.base-player.y)>1.27)continue;
     const d=hypot(dx,dz),dot=(dx*sx-dz*cz)/max(.01,d),score=dot*1.66-d;
     if(d>p.reach+extra||dot<.17&&d>.81)continue;
     const focus=aimed(p);
     if(p.o?.tiles&&!focus)continue;
     const weight=score+(focus?6:0);
     if(weight<=best||!stationClear(p))continue;
     best=weight;win=p
   }
   return win
 }
 function floorOn(q,u){
   const s=clamp((u+.48)/.22,0,6),i=min(5,floor(s));
   return mix(q.floor[i],q.floor[i+1],s-i)
 }
 // The pop-up sets use visual meshes only. Keep the throw clear of their
 // actual tabletops, stalls, stools, picnic mats and seated neighbours.
 function occupied(sets,x,z,cam=false){
   for(const g of sets){
     const dx=x-g.x,dz=z-g.z,u=dx*g.c-dz*g.s,v=dx*g.s+dz*g.c;
     if(abs(u)>2.8||abs(v)>2.8)continue;
     if((g.kind==='cake'||g.kind==='sugar')&&abs(u)<1.36&&abs(v)<.82||
       g.kind==='tent'&&abs(u)<1.78&&v>-2.45&&v<1.81||
       g.kind==='bench'&&abs(u)<1.46&&abs(v)<.65||
       ['tea','sun','river','work'].includes(g.kind)&&abs(u)<.77&&abs(v-(g.kind==='river'?.185:-.044))<.67)return true;
     if(!cam&&g.stop?.kind==='bench'&&hypot(x-g.stop.x,z-g.stop.z)<.51)return true;
     for(const n of g.people)if(!n.dead&&hypot(x-n.x,z-n.z)<(cam?.46:.61))return true
   }
   return false
 }
 // Local +X is the player's forward, local +Z points to their right.
 // Prefer a forward lane, then sweep both sides of the player, all
 // the way round to the clear patch behind a picnic or mahjong table.
 function lane(p,framed){
   const {x,y,z,a}=player;
   const sets=CityLife.inspect().groups.filter(o=>abs(o.x-x)<6&&abs(o.z-z)<6&&abs(o.y-y)<.72);
   const straight=tryLane(p,framed,a,sets,false);
   if(straight)return frame(straight,sets,framed);
   let best=null,cost=Infinity;
   for(let i=1;i<=8;i++)for(const sign of (i===8?[1]:[1,-1])){
     const q=tryLane(p,framed,a+sign*i*Math.PI/8,sets,true);
     if(!q)continue;
     const c=hypot(q.x-x,q.z-z)+i*.016+(q.distance<1.04?.32:0);
     if(c<cost){best=q;cost=c}
   }
   return best&&frame(best,sets,framed)
 }
 // Keep the original lane search and its clearance tests. Once it has
 // succeeded, see how far back the camera can sit for the whole throw.
 // Look down along the throw from above the wrist. The second ray is
 // the same one already checked when choosing the lane beside furniture.
 function frame(q,sets,framed){
   const {x,z,base}=q;
   let best,score=-Infinity;
   // A clear centre ray can pass between a seat and its back while the
   // back still hides the bottle. Check the wrist, arc and landing strip
   // against real furniture before accepting a seat. Only at pickup.
   function visible(view){
     const eye=V(x+view.si*view.distance,base+view.height+view.rise*view.distance,z+view.co*view.distance);
     let hits=0;
     for(const [u,h] of [[-.46,.46],[-.29,.09],[0,.075],[.24,.075],[.51,.084],[0,1.25]]){
       const p=V(x+q.co*u,base+h,z-q.si*u),ray=V().subVectors(eye,p),d=ray.length();
       if(followSpace(p,ray.normalize(),d+.05)<d+.035)hits++
     }
     return hits
   }
   function probe(view,height,rise){
     const eye=V(x,base+height,z),axis=V(view.si,rise,view.co);
     const scale=axis.length(),reach=2.56*scale+.136;
     let clear=followSpace(eye,axis.normalize(),reach);
     for(let r=.16;r<clear/scale;r+=.18){
       if(occupied(sets,x+view.si*r,z+view.co*r,true)){clear=r*scale;break}
     }
     const distance=(clear-.136)/scale;
     if(distance<.65||distance<=score)return;
     const candidate={...view,height,rise,distance};
     const value=distance-3*visible(candidate)-(height<.8?.14:0);
     if(value<=score||value<score+.14&&view!==q.view)return;
     if(view!==q.view&&score>=1.4&&framed&&!framed(candidate))return;
     best=candidate;score=value
   }
   probe(q.view,.84,.32);
   if(score<1.65)probe(q.view,.62,.32);
   // A stool next to the lens shouldn't force an extreme wide angle.
   // Only change the viewing side, never the lane or the throw direction.
   if(score<1.50)for(const tilt of [.39,.61,.86,-.39,-.61,0,PI-.61]){
     const rot=q.rot-tilt;
     if(abs(rot-q.view.rot)<.001)continue;
     const view={x,z,base,rot,co:cos(rot),si:sin(rot)};
     probe(view,.84,.32);
     if(score>=1.65)break
     probe(view,.62,.32);
     if(score>=1.65)break
   }
   q.view=best||{...q.view,height:.62,rise:.32,distance:q.distance/hypot(1,.32)};
   q.distance=q.view.distance;
   q.hand=cos(q.rot-q.view.rot)<0?-1:1;
   return q
 }
 function tryLane(p,framed,a,sets,turn){
   let fallback;
   const {x,y,z}=player,rot=HPI-a,co=sin(a),si=cos(a);
   const raised=p.base>y+.27;
   const sides=[.08,-.25,.35,-.51,.56,-.76,.76];
   // Empty bottles land at the vending machine. Its half-width (.635 m)
   // plus the swept radius (.195 m) need a little room on either side.
   if(p.kind==='empty')sides.push(-.91,.91);
   for(const side of sides)for(const reach of (turn?[.54,.81,1.03]:raised?[.53,.74]:[.72,.53])){
     const X=x+reach*co+side*si,Z=z-reach*si+side*co;
     const levels=[];
     for(let j=0;j<=6;j++){
       const u=j*.22-.48,v=X+co*u,w=Z-si*u;
       const h=floorAt(v,y,w,.089);
       if(!Number.isFinite(h)||abs(h-y)>.235||j&&abs(h-levels[0])>.047||
         raised&&hypot(v-p.x,w-p.z)<.71||overWater(v,w)&&bridgeTop(v,w)<h-.23||
         obAt(v,h+.025,w,.195,2.62,.036)||occupied(sets,v,w))break;
       levels.push(h+.006)
     }
     if(levels.length!==7)continue;
     if(abs(side)>.33&&obAt(x+.22*co+.5*side*si,y+.03,z-.22*si+.5*side*co,.17,.87,.035))continue;
     const base=levels[2],eye=V(X,base+.62,Z);
     for(const tilt of (turn?[.34,-.34,.61,-.61,.86,-.86]:[.34,.61,.86])){
       const view={x:X,z:Z,base,rot:rot-tilt,co:cos(rot-tilt),si:sin(rot-tilt)};
       const back=V(view.si,.32,view.co).normalize();
       let clear=followSpace(eye,back,1.73);
       for(let r=.16;r<clear;r+=.18){
         if(occupied(sets,X+view.si*r,Z+view.co*r,true)){clear=r;break}
       }
       if(clear<(turn?.84:1.03))continue;
       const distance=view.distance=min(1.48,clear-.136);
       const q={x:X,z:Z,a,turn,base,rot,co,si,floor:levels,distance,view};
       if(!framed||framed(view))return q;
       fallback??=q
     }
     if(fallback)return fallback
   }
   return fallback||null
 }
 return {reset,find,aimed,sites,originals,item,nearby,fill,sip,valid,street,lane,floorOn,labels}
})();
