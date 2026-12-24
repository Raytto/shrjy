// Concrete is charged once per source member, irrespective of a client's
// graphics preset or debris budget. The sparse floor outlives the flying chips.
// Patches can overlap (adjacent buildings) and come out in either repair order.
const Heap=(()=>{
 const SIZE=1.55,edge=8,span=SIZE*edge;
 const cells=new Map(),patches=new Map(),waiting=[],visible=[],flights=[],changed=new Set();
 let gravel,boulders,slabs,bedRevision=0;
 // Keep the visual skirt and the walkable surface on the same excavated
 // ground. A repair can change the base even when the pile belongs to
 // the next cell. Re-sample at most once per affected draw, never per ray.
 function underlay(){bedRevision++;cache.valid=false}
 function soilAt(x,z,deck){
   // Broken bridge debris rests on the lake bed. A street-height
   // foundation here would form a second, invisible walkable span.
   if(!deck&&typeof SouthLakes!=='undefined'&&SouthLakes.has?.(x,z))return -3.65;
   if(deck===-1)return (CDRoads.ground(x,z,-24)??deck)-deck;
   if(typeof CDRoads!=='undefined'&&CDRoads.earth?.active&&CDTerrain.plain(x,z))
     return CDRoads.ground(x,z,.02)??0;
   return paving.get(gkey(x,z))?.dead?max(-4,Peak.ground(x,z)):0
 }
 function bedding(q){
   if(q.bedRevision===bedRevision)return q.bed;
   const low=q.deck===-1&&typeof CDRoads!=='undefined'&&CDRoads.earth?.active&&
     (CDTerrain.plain(q.x,q.z)||CDRoads.embedded(q.x,q.z));
   const lake=q.lake??=(!q.deck&&typeof SouthLakes!=='undefined'&&!!SouthLakes.near?.(q.x,q.z,SIZE*1.42));
   if(!lake&&!low&&(q.deck||(!network||!paving.size)&&!(typeof CDRoads!=='undefined'&&CDRoads.earth?.active)))return null;
   q.bedRevision=bedRevision;
   const {x,z,deck}=q,a=soilAt(x,z,deck),b=soilAt(x+SIZE,z,deck),c=soilAt(x,z+SIZE,deck),d=soilAt(x+SIZE,z+SIZE,deck);
   return q.bed=a||b||c||d?[a,b,c,d]:null
 }
 // display() zeroes dynamic draw counts. Matrices and colors are still in
 // the GPU buffers, so resting heaps only need their three counts back.
 const cache={valid:false,x:0,z:0,range:0,faces:0,stone:0,plate:0};
 function geometry(a,uv){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(new Float32Array(a),3));
   g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
   g.computeVertexNormals();
   return g
 }
 function init(){
   if(gravel)return;
   const face=geometry([0,0,0,0,0,1,1,0,0],[0,0,0,1,1,0]);
   // Irregular broken slab, triangulated so the shear and broken bevels
   // catch light even when the object is half buried in the new surface.
   const q=[[-.52,-.36,-.39],[.36,-.46,-.51],[.5,-.49,.18],[.21,-.43,.51],
     [-.43,-.45,.39],[-.44,.21,-.36],[.31,.45,-.45],[.46,.38,.14],[.24,.32,.42],[-.45,.49,.24]];
   const p=[],u=[];
   for(let i=0;i<5;i++){
     const n=(i+1)%5;
     p.push(...q[i],...q[i+5],...q[n],...q[n],...q[i+5],...q[n+5]);
     u.push(0,0,0,1,1,0,1,0,0,1,1,1);
     if(i&&i<4){p.push(...q[0],...q[i],...q[n],...q[5],...q[n+5],...q[i+5]);u.push(0,0,.5,1,1,0,0,0,1,0,.5,1)}
   }
   gravel=new Batch(face,19000,true,true,false);
   boulders=new Batch(orb,4500,true,true,false);
   slabs=new Batch(geometry(p,u),2850,true,true,true)
 }
 function rand(n){
   n=Math.imul(n^(n>>>16),0x7feb352d);
   n=Math.imul(n^(n>>>15),0x846ca68b);
   return ((n^(n>>>16))>>>0)/4294967296
 }
 const noise=(i,k)=>Math.imul(i,173267)+Math.imul(k,47917);
 const palette=[0x51483f,0x6c6865,0x76767a,0x968064,0x473f39,0x816f60,0xa4917e,0x6a6865];
 const Remnants=createRemnants(rand,noise,()=>bedRevision);
 // One terrain vertex contributes to four cells. Use a separate deck for
 // elevated partial collapses, otherwise a floor cooking off on level 12
 // could throw a pedestrian into the ceiling of the ground floor.
 function getCell(i,k,deck){
   const key=cellID(i,k);
   let list=cells.get(key);
   if(!list)cells.set(key,list=[]);
   let q=list.find(v=>v.deck===deck);
   if(q)return q;
   const a=floor(i/edge),b=floor(k/edge),slot=cellID(a,b);
   let patch=patches.get(slot);
   if(!patch)patches.set(slot,patch={slot,x:(a+.5)*span,z:(b+.5)*span,all:new Set()});
   q={key,patch,x:i*SIZE,z:k*SIZE,deck,n:noise(i,k),p:[null,null,null,null]};
   list.push(q);patch.all.add(q);
   return q
 }
 function vertex(i,k,deck){
   const at=getCell(i,k,deck);
   if(at.p[0])return at.p[0];
   const v={src:[at,getCell(i-1,k,deck),getCell(i,k-1,deck),getCell(i-1,k-1,deck)],mass:0,h:0};
   for(let n=0;n<4;n++)v.src[n].p[n]=v;
   return v
 }
 function remove(v){
   for(let i=0;i<4;i++){
     const q=v.src[i];q.p[i]=null;
     if(q.p.some(Boolean))continue;
     const list=cells.get(q.key);
     list.splice(list.indexOf(q),1);if(!list.length)cells.delete(q.key);
     q.patch.all.delete(q);if(!q.patch.all.size)patches.delete(q.patch.slot)
   }
 }
 // Store cubic metres as integer cubic centimetres.
 // Replaying the same falls in a different order gives identical totals.
 const UNIT=1000000,AREA=SIZE*SIZE;
 function change(j,v,delta){
   cache.valid=false;changed.add(j);
   let b=j.gravel.get(v);
   if(!b)j.gravel.set(v,b={amount:0,h:0,weight:0});
   b.amount+=delta;v.mass+=delta;
   // Client-only provenance for street activities. change() is also used
   // by remote snapshot installation, deck transfers and site repairs.
   if(j.k[0]==='b'||j.k[0]==='a')v.building=(v.building||0)+delta;
   if(j.k[0]==='a'){
     const style=j.finish??=CDPlaces.frontages.get(j.k)?.lots[0]?.finish;
     if(style===1)v.cream=(v.cream||0)+delta;
     if(style===2)v.brick=(v.brick||0)+delta;
     if(style===3)v.slate=(v.slate||0)+delta
   }
   if(j.k[0]==='w')v.wood=(v.wood||0)+delta;
   if(j.k[0]==='g'||j.k[0]==='p'||j.k[0]==='e'&&j.fragmentMaterial==='pavement')v.road=(v.road||0)+delta;
   if(b.amount<=0){v.h=max(0,round((v.h-b.h)*1e9)/1e9);j.gravel.delete(v)}
   if(v.mass<=0)remove(v)
 }
 // Each vertex contributes SIZE² times its height to the triangulated
 // surface. Re-normalise the softened shoulder instead of discarding
 // volume under a logarithm or a height clamp. Each repair owns its share.
 function compact(){
   for(const j of changed){
     let sum=0,total=0;
     for(const b of j.gravel.values()){
       sum+=b.amount;
       b.weight=round(1e8*b.amount/(b.amount+(j.lot?6.9:3.8)*UNIT));
       total+=b.weight
     }
     const gain=sum/(UNIT*AREA*max(1,total));
     for(const [v,b] of j.gravel){
       const h=round(gain*b.weight*1e9)/1e9;
       v.h=max(0,round((v.h+h-b.h)*1e9)/1e9);b.h=h
     }
   }
   changed.clear()
 }
 function add(j,x,z,deck,w){
   const units=round(w*UNIT);
   if(!(units>0))return;
   const i=floor(x/SIZE+.5),k=floor(z/SIZE+.5);
   const fx=x/SIZE-i,fz=z/SIZE-k;
   const r=min(3.75,1.69+sqrt(w)*.245),r2=r*r,reach=floor(r+.5);
   let sum=0,at=0,used=0;
   for(let a=-reach;a<=reach;a++)for(let b=-reach;b<=reach;b++){
     const d2=(a-fx)**2+(b-fz)**2;
     if(d2<r2)sum+=(1-d2/r2)**2
   }
   for(let a=-reach;a<=reach;a++)for(let b=-reach;b<=reach;b++){
     const d2=(a-fx)**2+(b-fz)**2;
     if(d2>=r2)continue;
     at+=(1-d2/r2)**2;
     const q=round(units*at/sum);
     if(q>used)change(j,vertex(i+a,k+b,deck),q-used);
     used=q
   }
 }
 // Small pieces remain literal source meshes. Once a local group reaches
 // a pile's worth of material the buried portion coalesces into the field.
 // No individual shrapnel positions or random rotations go over the wire.
 function store(j,row,late){
   if(!j.mass){
     (j.small??=[]).push(row);
     j.load=(j.load||0)+row.w;
     if(j.load<7.8){Remnants.keep(j);return}
     j.mass=true
   }else if(!j.small){
     if(late)add(j,row.x,row.z,row.deck,row.w);
     else waiting.push(row);
     return
   }else j.small.push(row);
   for(const q of j.small){
     if(late||q.at<=clock)add(j,q.x,q.z,q.deck,q.w);
     else waiting.push(q)
   }
   j.small=null;Remnants.clear(j)
 }
 function loose(j,o,id,late,p=null,reach=0){
   const slab=o.type==='pave',soil=o.type==='soil';
   const vol=soil?o.vol:slab?o.w*o.h*o.d:SourceCut.volume(o.draw[0]);
   if(!(vol>.0001))return;
   const n=noise(id,noise(j.ix,j.iz)),t=rand(n+1),s=rand(n+2);
   let x,z;
   if(p&&(reach>0&&slab||soil)){
     const a=atan2(o.x-p.x,o.z-p.z)+(t-.5)*.93;
     const d=.57*reach+2.7+2.6*s;
     x=p.x+d*sin(a);z=p.z+d*cos(a)
   }else{
     const a=t*TAU,d=slab||j.k[0]==='e'?2.65+2.9*s:.46+1.47*s;
     x=o.x+d*sin(a);z=o.z+d*cos(a)
   }
   // Ground comes to rest much sooner than a falling wall. Build the pile
   // under the pieces while they're still in flight, also during live replay.
   const delay=(slab||soil)?.38+t*.31:1.32+t*.91;
   store(j,{j,x,z,deck:o.bed??0,w:vol,at:clock+(late?0:delay)},late)
 }
 // A roof pile loses its support if a subsequent failure starts below
 // it. Transfer the recorded mass to the new deck without a second splat.
 // Otherwise repeated failures would spread and amplify the same concrete.
 function land(f){
   for(const [v,amount] of f.loads){
     const q=v.src[0],j=f.j;
     const x=round(q.x/SIZE),z=round(q.z/SIZE);
     for(const tile of v.src)tile.flight=null;
     change(j,v,-amount);
     const lower=vertex(x,z,f.to);
     change(j,lower,amount)
   }
 }
 function loseDeck(j,a,late){
   if(a.local)return;
   const goal=a.l?max(0,round(((a.b.basement||0)+a.l*(a.b.step||storey))*10)/10):0;
   for(let i=flights.length-1;i>=0;i--)if(flights[i].j===j){
     land(flights[i]);flights.splice(i,1)
   }
   for(const v of waiting)if(v.j===j&&v.deck>goal)v.deck=goal;
   if(j.small)for(const v of j.small)if(v.deck>goal)v.deck=goal;
   const levels=new Map();
   for(const [v,{amount}] of j.gravel){
     const deck=v.src[0].deck;
     if(deck<=goal+.01)continue;
     let f=levels.get(deck);
     if(!f)levels.set(deck,f={j,loads:[],start:clock+.27,time:sqrt((deck-goal)/6.7),to:goal,drop:0});
     f.loads.push([v,amount]);
     for(const q of v.src)q.flight=f
   }
   for(const f of levels.values()){
     if(late)land(f);else flights.push(f)
   }
 }
 function clear(j){
   Remnants.clear(j);
   for(let i=flights.length-1;i>=0;i--)if(flights[i].j===j){
     for(const [v] of flights[i].loads)for(const q of v.src)q.flight=null;
     flights.splice(i,1)
   }
   for(const [v,b] of j.gravel)change(j,v,-b.amount);
   changed.delete(j);j.gravel.clear();
   for(let i=waiting.length-1;i>=0;i--)if(waiting[i].j===j)waiting.splice(i,1)
 }
 function stage(j,o,id,mode,late){
   if(o.interior||!o.b||!o.draw?.length||o.streetTag||!o.solid&&o.type!=='trim')return;
   if(o.type==='tree'||o.type==='bench'||o.type==='chair'||o.type==='pole')return;
   // Destroyed objects change position and lose their draw slots. Preserve
   // the source transform until an accepted snapshot supersedes this input.
   const b=o.b,q=o.init||o;
   if(!j.mass)j.fragmentMaterial??=PropDebris.material(o);
   const args=[b,o.draw[0],q.x,q.y,q.z,id,mode,late];
   if(!network||!Shared.defer(j,drop,args))drop(j,...args)
 }
 function drop(j,b,member,x,y,z,id,mode,late){
   const vol=SourceCut.volume(member);
   if(!Number.isFinite(vol)||vol<.061)return;
   const n=noise(id,j.index),r=rand(n+1),t=rand(n+2),s=rand(n+3);
   const local=mode?.local,high=mode?.mast,top=mode?.pivot;
   const base=local?mode.base:mode?.l?(b.basement||0)+mode.l*(b.step||storey):0;
   const height=max(0,y-base);
   const lateral=high?height*(.78+.21*s):mode?min(6,height*.119)*(.25+.9*s):0;
   const amt=vol;
   const width=min(13,.5+.58*Math.cbrt(amt)+(mode?height*.035:0));
   const x1=x+(mode?.v.x||0)*lateral+(r-.5)*width*2;
   const z1=z+(mode?.v.z||0)*lateral+(t-.5)*width*2;
   const dx=x1-b.x,dz=z1-b.z,C=b.co??1,S=b.si||0;
   const inside=abs(dx*C-dz*S)<b.w*.5-1.94&&abs(dz*C+dx*S)<b.d*.5-1.94;
   const deck=round((local||inside?base:0)*10)/10;
   const delay=high?sqrt(1.33/mode.rate)+.26+s*.57:mode?.local ? .45+sqrt(height/9)*.68:
     mode?min(1.5,hypot(x-top.x,z-top.z)/54)+sqrt(height/6)+.24:.32+min(3.4,sqrt(height/10));
   const count=clamp(Math.ceil(amt/6),1,24);
   for(let i=0;i<count;i++){
     let a=x1+(i?(rand(n+4*i)-.5)*width*3:0),c=z1+(i?(rand(n+4*i+1)-.5)*width*3:0);
     // Hold deposited masonry behind each fixed emergency entrance.
     // Shared replays use the same building basis, never the viewer pose.
     if(b.ward){
       const slide=-4.2-((a-b.x)*S+(c-b.z)*C);
       if(slide>0){a+=slide*S;c+=slide*C}
     }else if(b.kind==='workshop'){
       // Keep the drive-in service lane clear from permanent deposits.
       const u=(a-b.x)*C-(c-b.z)*S,shift=(u<0?-4.5:4.5)-u;
       if(abs(u)<4.5){a+=shift*C;c-=shift*S}
     }
     store(j,{j,x:a,z:c,deck,w:amt/count,at:clock+delay+.17*rand(n+112+i)},late)
   }
 }
 function tick(){
   for(let i=flights.length-1;i>=0;i--){
     const f=flights[i];
     f.drop=clamp((clock-f.start)/f.time)**2;
     if(f.drop>=1){land(f);flights.splice(i,1)}
   }
   for(let i=waiting.length-1;i>=0;i--){
     const a=waiting[i];
     if(a.at>clock)continue;
     add(a.j,a.x,a.z,a.deck,a.w);
     const last=waiting.pop();if(i<waiting.length)waiting[i]=last
   }
   compact()
 }
 function reset(){
   Remnants.reset();
   cache.valid=false;changed.clear();cells.clear();patches.clear();waiting.length=visible.length=flights.length=0
 }
 // Identical diagonal to the two mesh triangles below.
 function height(q,u,v){
   const p=q.p,b=p[1]?.h||0,c=p[2]?.h||0;
   if(u+v<=1)return (p[0]?.h||0)*(1-u-v)+b*u+c*v;
   return b*(1-v)+c*(1-u)+(p[3]?.h||0)*(u+v-1)
 }
 function offset(s,u,v){
   if(!s)return 0;
   return u+v<=1?s[0]*(1-u-v)+s[1]*u+s[2]*v:s[1]*(1-v)+s[2]*(1-u)+s[3]*(u+v-1)
 }
 function masonry(v){return v?.building>0&&v.mass>0?v.h*v.building/v.mass:0}
 function surface(x,z,y,base,buildingsOnly=false){
   if(!cells.size)return base;
   if(changed.size)compact();
   const list=cells.get(cellID(floor(x/SIZE),floor(z/SIZE)));
   if(!list)return base;
   let result=base;
   for(const q of list){
     if(q.flight)continue;
     const u=(x-q.x)/SIZE,v=(z-q.z)/SIZE,deck=q.deck+offset(bedding(q),u,v);
     if(y<deck-.85)continue;
     const h=height(q,u,v);
     if(buildingsOnly){
       const b=masonry(q.p[1]),c=masonry(q.p[2]);
       const amount=u+v<=1?masonry(q.p[0])*(1-u-v)+b*u+c*v:b*(1-v)+c*(1-u)+masonry(q.p[3])*(u+v-1);
       if(amount<.066)continue
     }
     if(h>.042)result=max(result,deck+h-.04)
   }
   return result
 }
 function face(x,y,z,s,dy,dz,c,k,t){
   // The two nonvertical columns are the triangle edges. The middle
   // column is the matching normal, shared by lighting and shadow passes.
   m1.set(s,-dy*s,0,x,dy,s*s,dz,y,0,-dz*s,s,z,0,0,0,1);
   gravel.add(m1,c,t,1,1,k)
 }
 function drawCell(q,d2){
   const {p,x,z,n,flight}=q,a=p[0]?.h||0,b=p[1]?.h||0,c=p[2]?.h||0,d=p[3]?.h||0;
   const deck=flight?mix(q.deck,flight.to,flight.drop):q.deck;
   const base=bedding(q),top=max(a,b,c,d),mass=(p[0]?.mass||0)/UNIT;
   const sample=p[top===a?0:top===b?1:top===c?2:3];
   const wood=sample&&sample.wood>=sample.mass*.5,road=sample&&sample.road>=sample.mass*.5;
   const cream=sample&&sample.cream>=sample.mass*.5,brick=sample&&sample.brick>=sample.mass*.5;
   const slate=sample&&sample.slate>=sample.mass*.5;
   const material=wood?51:-9;
   if(top>.042&&gravel.mesh.count<gravel.cap-1){
     const color=wood?rand(n+8)>.5?0xa67649:0x946742:road?rand(n+7)>.67?0x77736c:0x747375:
       cream?0xb5b5b3:brick?0xb19983:slate?0x8d9294:
       rand(n+7)>.7?0xb8b0a5:rand(n+8)<.43?0xada79f:0xaea9a4;
     const tone=.81+.16*rand(n+6)+.067*clamp(top*.43);
     const A=a+(base?.[0]||0),B=b+(base?.[1]||0),C=c+(base?.[2]||0),D=d+(base?.[3]||0);
     if(max(a,b,c)>.042)face(x,deck+A-.04,z,SIZE,B-A,C-A,color,tone,-9);
     if(max(b,c,d)>.042)face(x+SIZE,deck+D-.04,z+SIZE,-SIZE,C-D,B-D,color,tone,-9)
   }
   if(mass<.09||d2>114*114||d2>48*48&&mass<.5)return;
   const colony=rand(noise(floor(x*.27),floor(z*.27))+37);
   const count=d2>77*77?1:d2>39*39?2:wood&&mass>.31?6:mass<.71?1:colony>.74?5:colony<.46?2:3;
   for(let i=0;i<count;i++){
     const id=n+217*i,r=rand(id+4),s=rand(id+9),v=rand(id+2)*.9,u=rand(id+1)*.91;
     const h=height(q,u,v);
     const w=(.14+.43*clamp(mass*.86)+.49*clamp(h*.61))*(i===0?.48+r*1.05:.19+r*.53);
     if(i===0&&r<.19&&h>.45)continue;
     if(w<.12||d2>43*43&&w<.37)continue;
     const panel=i===0&&(cream||slate||brick)&&r>.48&&h>.42;
     const slab=wood||panel||rand(id+54)>.29;
     const k=slab?slabs:boulders;
     if(k.mesh.count>=k.cap)continue;
     const y=deck+offset(base,u,v)+max(0,h-.04)+w*(h<.12?.144:.037);
     const wide=panel?w*1.53:wood?w*1.6:slab?w*1.34:w;
     const depth=w*(wood?.27+s*.38:panel?.62+s*.59:.47+s*.44);
     const tall=panel?.193:w*(slab?.24+.17*r:.45+s*.38);
     const yaw=rand(id+8)*TAU,pitch=(s-.5)*(h<.14?.34:1.42),bank=(rand(id+3)-.5)*(h<.15?.51:2.58);
     const col=panel?(cream?s<.39?0xdcdbd4:0x435364:brick?s<.59?0x945e47:0xbdaa92:s<.54?0x394d5a:0x999ea3):
       wood?(r<.38?0x8e5731:r<.64?0xd69a5b:0xffdfad):palette[floor(rand(id+7)*8)];
     k.add(trs(m1,x+u*SIZE,y,z+v*SIZE,wide,tall,depth,yaw,pitch,bank),col,material,1,1,.86+.18*r)
   }
 }
 function draw(){
   Remnants.draw();
   if(!patches.size)return;
   if(changed.size)compact();
   init();
   const eye=camera.position,far=max(150,min(320,budget.liveDistance*1.54));
   if(!flights.length&&cache.valid&&cache.range===far&&(eye.x-cache.x)**2+(eye.z-cache.z)**2<3.4**2){
     gravel.mesh.count=cache.faces;boulders.mesh.count=cache.stone;slabs.mesh.count=cache.plate;return
   }
   visible.length=0;
   for(const p of patches.values()){
     p.d=(p.x-eye.x)**2+(p.z-eye.z)**2;
     if(p.d<far*far)visible.push(p)
   }
   visible.sort((a,b)=>a.d-b.d);
   for(const p of visible){
     if(gravel.mesh.count>=gravel.cap-1)break;
     for(const q of p.all)drawCell(q,p.d)
   }
   visible.length=0;
   cache.valid=!flights.length;cache.x=eye.x;cache.z=eye.z;cache.range=far;
   cache.faces=gravel.mesh.count;cache.stone=boulders.mesh.count;cache.plate=slabs.mesh.count
 }
 function stats(){
   if(changed.size)compact();
   let cap=0,peak=null,vol=0,solid=0;
   for(const p of patches.values())for(const q of p.all){
     const h=q.p[0]?.h||0;
     vol+=h*AREA;solid+=q.p[0]?.mass||0;
     if(h>cap){cap=h;peak=[q.x,q.deck+(bedding(q)?.[0]||0)+h-.04,q.z]}
   }
   return {sparse:Remnants.stats(),cells:cells.size,patches:patches.size,waiting:waiting.length,height:cap,peak,volume:round(vol*1e6)/1e6,sourceVolume:solid/UNIT,
    faces:gravel?.mesh.count||0,blocks:(boulders?.mesh.count||0)+(slabs?.mesh.count||0)}
 }
 // The receiver mounts a frozen collision field; no second solver and
 // no replay of the particles. A later handover retains the source volume.
 function install(j,data){
   clear(j);
   j.mass=data.mass;j.small=data.small.length?data.small:null;
   if(j.small)Remnants.keep(j);
   j.load=data.small.reduce((s,q)=>s+q.w,0);
   for(const [i,k,d,w,h] of data.list){
     const v=vertex(i,k,d);
     change(j,v,w);
     j.gravel.get(v).h=h;v.h=round((v.h+h)*1e9)/1e9
   }
   changed.delete(j)
 }
 const hold=fn=>(j,...args)=>{
   if(!network||!Shared.defer(j,fn,args))fn(j,...args)
 };
 const ready=j=>!changed.has(j)&&!waiting.some(a=>a.j===j)&&!flights.some(f=>f.j===j);
 return {init,drop:stage,add:hold(add),loose:hold(loose),loseDeck:hold(loseDeck),
   spacing:SIZE,underlay,install,ready,tick,draw,clear,reset,surface,stats,get any(){return cells.size>0}}
})();
