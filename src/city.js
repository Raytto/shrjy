// ─── city.js ───
/* @include city/contact-grid.js */
const parts=[],houses=[],grid=globalThis.parkMobileDevice?new ContactGrid():new Map(),paving=new Map(),marks=[],track=[],solids=[];
// Z now spans over eight thousand 4 m cells. The old 4096 stride aliased
// a distant block with a different road in the old district.
const cellID=(a,b)=>a*65536+b;
const gkey=(x,z)=>cellID(floor(x/2),floor(z/2));
const groundAt=(x,z,limit=1e4)=>urbanFloor(x,z,limit);
let pass=0;
function mapPart(o,remove=false){
 const crown=o.type==='tree',p=o.cityProp?o.over:o.treeTop;
 const w=p?max(o.w,p.w+2*abs(p.x-o.x)):crown?max(o.w,3.64):o.w,d=p?max(o.d,p.d+2*abs(p.z-o.z)):crown?max(o.d,3.64):o.d;
 const l=floor((o.x-w*.5)/4),r=floor((o.x+w*.5)/4),f=floor((o.z-d*.5)/4),b=floor((o.z+d*.5)/4);
 for(let i=l;i<=r;i++)for(let j=f;j<=b;j++){
   const k=cellID(i,j);
   if(remove){
     const a=grid.get(k),n=a?.indexOf(o);
     if(n>=0){a.splice(n,1);if(!a.length)grid.delete(k)}
   }else if(grid.append)grid.append(k,o);
   else{
     if(!grid.has(k))grid.set(k,[]);
     grid.get(k).push(o)
   }
 }
}
function region(x,z,r,fn){
 const token=++pass,ix=floor((x+r)/4),iz=floor((z+r)/4);
 for(let i=floor((x-r)/4);i<=ix;i++)for(let j=floor((z-r)/4);j<=iz;j++){
  const key=cellID(i,j),a=grid.read?grid.read(key):grid.get(key);
  if(a)for(let k=0;k<a.length;k++){
    const o=a[k];if(o.dead||o.falling||o.test===token)continue;
    o.test=token;fn(o);
  }
 }
}
function anchor(b,type,x,y,z,w,h,d,color,l=0,solid=true,treeTop=null){
 const o={b,type,x,y,z,w,h,d,color,l,solid,dead:false,falling:false,draw:[],test:-1};
 if(treeTop)o.treeTop=treeTop;
 parts.push(o);if(b)b.all.push(o);mapPart(o);return o;
}
// The trunk can stop a vehicle. The broader canopy is only a target above
// the car roof, and shares both the destruction event and the repair timer.
function streetTrunk(x,z,w,h,color,spread,low,top){
 return anchor(null,'tree',x,h*.5,z,w,h,w,color,0,true,
   {x,y:(low+top)*.5,z,w:spread,h:top-low,d:spread})
}
// The render slot can be hidden, reused or moved independently of the
// original transform needed for repairs. Most of these matrices describe
// an axis-aligned box. Keep their non-constant doubles in small pages and
// create a mutable Matrix4 only when a part actually needs one.
const compactDraws=!!(globalThis.parkMobileDevice||globalThis.parkMemorySaver);
let drawPage,drawCursor=0,drawRead;
class CompactDraw{
 constructor(B,k,c,t,e){
   this.B=B;this.k=k;this.c=c;this.t=t;
   const n=e[1]||e[4]||e[6]||e[9]?12:e[2]||e[8]?8:6;
   if(!drawPage||drawCursor+n>drawPage.length){
     drawPage=new Float64Array(8192);drawCursor=0
   }
   const a=this.source=drawPage,i=drawCursor;drawCursor+=n;
   this.offset=i;this.size=n;
   a[i]=e[0];a[i+1]=e[5];a[i+2]=e[10];a[i+3]=e[12];a[i+4]=e[13];a[i+5]=e[14];
   if(n>6){a[i+6]=e[2];a[i+7]=e[8]}
   if(n>8){a[i+8]=e[1];a[i+9]=e[4];a[i+10]=e[6];a[i+11]=e[9]}
 }
 write(e,p){
   const a=this.source,i=this.offset;
   e[p]=a[i];e[p+5]=a[i+1];e[p+10]=a[i+2];
   e[p+12]=a[i+3];e[p+13]=a[i+4];e[p+14]=a[i+5];e[p+15]=1;
   e[p+3]=e[p+7]=e[p+11]=0;
   e[p+2]=this.size>6?a[i+6]:0;e[p+8]=this.size>6?a[i+7]:0;
   if(this.size>8){e[p+1]=a[i+8];e[p+4]=a[i+9];e[p+6]=a[i+10];e[p+9]=a[i+11]}
   else e[p+1]=e[p+4]=e[p+6]=e[p+9]=0
 }
 restore(matrix){this.write(matrix.elements,0);return matrix}
 // A caller may edit the returned Matrix4 without committing it, or after
 // a handle was reassigned. Detach only if we still own this render slot.
 detach(){
   if(this.B.frames?.[this.k]===this)this.write(this.B.frames[this.k]=new Float32Array(16),0)
 }
 get m(){
   if(this.size){this.detach();this.source=this.restore(M());this.size=0}
   return this.source
 }
 set m(value){if(this.size)this.detach();this.source=value;this.size=0}
}
// Valid only for an immediate, read-only inspection during construction.
function originalElements(row){
 return row instanceof CompactDraw&&row.size?row.restore(drawRead??=M()).elements:row.m.elements
}
function form(o,x,y,z,w,h,d,c,t=0,ry=0,rx=0,rz=0,u=1,v=1,ao=1,B=stat){
 // Encode the local thickness axis alongside ambient occlusion. Pieces split
 // by chipPanel inherit that channel and need no extra render batch.
 if(o?.b&&B===stat&&ao<8){
   if(o.type==='wall'&&h>.54&&max(w,d)>.58&&min(w,d)<1.45){
     if(o.draw.length&&h>1&&max(w,d)>1.2&&min(w,d)<.065){
       if(w<d)w=.065;else d=.065
     }
     ao+=w<d?32:16
   }else if(o.type==='floor'&&w>.65&&d>.65&&h<1.2)ao+=48
 }
 const mat=trs(m1,x,y,z,w,h,d,ry,rx,rz),leaf=o?.type==='tree',mul=o?.feature||o?.via==='jzHalo'||o?.via==='jinshang'?min(w,h,d)<.11?2:3:o?.type==='bridge'&&max(w,d)>2?3:o?.b?.kind==='frame'&&(o.type==='core'||o.type==='floor')?4:o?.b?.kind==='truss'?(max(w,d,h)>=1.37&&min(w,h,d)>.219?4:2):leaf?(o.draw.length===0?2:t===52?(o.draw.length===1||o.draw.length===9||w>=3.4?3:w>=1.8?2:1):0):o?.b&&!B.inside&&(o.type==='wall'&&max(w,d)*h>5||o.type==='floor'&&w*d>9&&o.l===o.b.levels-1||t>=64&&max(w,d)*h>=18&&min(h,max(w,d))>1)?4:0,k=B.add(mat,c,t,u,v,ao,mul);
 if(o&&k!==-1)o.draw.push(B.frames?.[k]??(compactDraws?new CompactDraw(B,k,c,t,mat.elements):{B,k,m:mat.clone(),c,t}));
 return o;
}
function piece(b,type,x,y,z,w,h,d,c,t=0,l=0,rot=0,u=1,v=1,ao=1,B=stat){
 // The same solid dimensions feed the world grid, ray bounds and render mesh.
 if(b&&type==='wall'&&B===stat&&h>1.05&&max(w,d)>1.2&&min(w,d)<.32){
   if(w<d)w=.32;else d=.32
 }
 // Give structural concrete a readable cut edge without bulking up glass,
 // door leaves, cladding, mullions, low fences or non-building props.
 if(b&&type==='wall'&&B===stat&&h>=2.1&&max(w,d)>=1.6&&min(w,d)<.48&&
    t!==6&&t!==7&&t!==51&&b.kind!=='tea'&&b.levels>1){
   if(w<d)w=.48;else d=.48
 }
 // Keep the finished floor and stair landings at the original height.
 if(b&&B===stat&&type==='floor'&&h>=.12&&h<.25&&min(w,d)>1.25&&y>1.8){
   y-=(.25-h)*.5;h=.25
 }
 if(b&&B===stat&&type==='core'&&h>=2.8&&min(w,d)>=.32&&max(w,d)<=1.1&&b.levels>=2){
   const section=b.levels>8?.82:.72;
   w=max(w,section);d=max(d,section)
 }
 const o=anchor(b,type,x,y,z,abs(cos(rot))*w+abs(sin(rot))*d,h,abs(cos(rot))*d+abs(sin(rot))*w,c,l);
 return form(o,x,y,z,w,h,d,c,t,rot,0,0,u,v,ao,B)
}
function decor(x,y,z,w,h,d,c,t=0,r=0,p=0,g=0,u=1,v=1,ao=1,B=farfield){form(null,x,y,z,w,h,d,c,t,r,p,g,u,v,ao,B)}
function setHidden(o){if(o.cityProp)return CityProps.hide(o);o.dead=true;if(o.litTrack)AvenueLights.off(o);if(o.footRails)for(const part of o.footRails)if(!part.dead)setHidden(part);const a=m1.makeScale(0,0,0);for(const r of o.draw){r.B.mesh.setMatrixAt(r.k,a);r.B.dirty=true}}
// Several hand-built landmarks feed their own transforms into the city batch.
// Classify those once, after construction, without changing draw order or IDs.
function* sealCustomPanels(){
 const attr=stat.a;
 let panel=0;
 for(const b of houses)for(const o of b.all){
   if(++panel%4096===0)yield;
   if(o.type!=='wall'||o.dead)continue;
   for(const r of o.draw){
     if(r.B!==stat)continue;
     const a=originalElements(r),ao=attr.getW(r.k);
     if(ao>8&&r!==o.draw[0])continue;
     const h=hypot(a[4],a[5],a[6]),w=hypot(a[0],a[1],a[2]),d=hypot(a[8],a[9],a[10]);
     const gap=min(w,d);
     if(h<=.54||max(w,d)<=.58||gap>=1.45||gap<.0001)continue;
     if(ao<8)attr.setW(r.k,ao+(w<d?32:16));
     const size=r===o.draw[0]?.32:.065;
     if(gap>=size-.00001||h<=1.05||max(w,d)<=1.2)continue;
     const c=w<d?0:8,edited=r.m.elements;
     for(let i=c;i<c+3;i++)edited[i]*=size/gap;
     stat.mesh.setMatrixAt(r.k,r.m)
   }
 }
}
function resetWorld(){for(const _ of citySteps()){}}
function* citySteps(progress){
 streetSeats.clear();Angling.reset();
 if(typeof GarageWear!=='undefined')GarageWear.clear();
 seed=585892;stat.returned=[];
 for(const b of groups){b.mesh.count=0;b.dirty=true}
 grid.clear();ParkSlides.reset();paving.clear();lamps.length=0;for(const a of [parts,houses,marks,track,solids])a.length=0;
 // Build the fixed city against permanent landmarks only. A tile left
 // behind by a distant camera must never change the next rebuild.
 CityProps.remap();
 ParkRelief.prepare();yield;
 yield* metroSteps(progress);
 yield* sealCustomPanels();yield;AvenueLights.reset();yield* Understory.placeSteps();progress?.(94,'生成山地');yield;
 GlobalTrack.build();yield;yield* Circuits.buildSteps();yield;Skyline.reset();progress?.(94.4,'准备西岭碰撞');yield;yield* Peak.resetSteps();yield;ParkRelief.reset();yield;
 progress?.(94.7,'准备龙泉山碰撞');yield* Longquan.resetSteps();progress?.(95,'整理场景物件');yield;Longquan.index();yield;yield* Interior.resetSteps();yield;yield* CDRoads.vergeSteps();yield;
 SportsHalls.build();yield;
 if(typeof Yuanda!=='undefined')Yuanda.south?.();yield;
 ParkSlides.parks();MatchCorner.build();yield;
 CityProps.remap(true);yield;CeilingLight.build();yield;yield* Scenery.sealSteps();progress?.(95.5,'整理场景物件');yield;
 let batch=0;
 const count=progress&&houses.reduce((n,b)=>n+b.all.length,0);
 for(const b of houses)for(const o of b.all){Members.register(o);if(++batch%4096===0){progress?.(95.5+.4*batch/count,'整理场景物件',batch+' / '+count);yield}}
 // New service shells are appended after every legacy building address.
 yield* HospitalNet.build();yield* WorkshopFront.build();
 if(typeof Hotpot!=='undefined')Hotpot.build();
 if(typeof MaltCandy!=='undefined')MaltCandy.build();
 if(typeof EarCare!=='undefined')EarCare.build();
 if(typeof EnglandQuarter!=='undefined')yield* EnglandQuarter.finish();
 grid.seal?.();
 shadowDirty=reflectDirty=true;
}
function roadDist(x){return abs(x-round(x/36)*36)}
const storey=3.56;
function makeHouse(x,z,n,m,levels,style,sign,name){
 const w=n*3,d=m*3,H=levels*storey;
 const b={x,z,w,d,H,name,levels,active:levels,style,all:[],counts:new Array(levels).fill(0),left:[],hit:[],fall:null,kind:'tower'};houses.push(b);
 const masonry=[0xe2c9a2,0xb34e39,0xd1ccc3,0x62818a][style],trim=[0xf4e2bf,0xe8d1ad,0xe5e4df,0x537181][style];
 for(let l=0;l<=levels;l++){
   const y=l*storey;
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){
     const a=x+(i-n/2+.5)*3,v=z+(j-m/2+.5)*3;
     const t=piece(b,'floor',a,y+.14,v,3.007,.28,3.007,l===0?0xc5b8a0:l===levels?0x817c70:0xd6c8b2,l===0?2:48,l,0,1,1,l>0&&l<levels?.78:1);
     if(l>0&&l<levels&&(i===1||i===n-2)&&(j===2||j===m-2)){
       form(t,a,y-.06,v,1.65,.08,.31,0xffd99d,7);
       if(rnd()>.32){form(t,a,y+.6,v,1.45,.65,.74,0x8e5f3e,51);form(t,a,y+1.1,v+.62,.59,.79,.18,0x682d27)}
     }
   }
   if(l===levels)break;
   for(let i of [-1,1])for(let j of [-1,1]){
     piece(b,'core',x+i*3,y+1.87,z+j*3,.62,3.39,.62,0xd6cdc0,48,l);b.counts[l]+=2;
   }
   if(l>0){
     piece(b,'wallInner',x+1.55,y+1.89,z,.17,3.36,5.97,pick([0xd89865,0xeac69a,0xd4d4bf]),0,l);
     piece(b,'wallInner',x-2.55,y+1.89,z+1,4.7,3.36,.15,0xe7c8a5,0,l);
   }
   for(let side=0;side<4;side++){
     const a=side*HPI,s=round(sin(a)),c=round(cos(a)),num=side%2===0?n:m,r=side%2===0?d/2:w/2;
     const pt=(u,v)=>[x+c*u+s*(r+v),z-s*u+c*(r+v)];
     for(let i=0;i<num;i++){
       const u=(i+.5-num/2)*3,[hx,hz]=pt(u,-.11);
       if(!l&&(i===floor(num/2)||side===0&&i===floor(num/2)-1)&&style!==2){
         const [a1,b1]=pt(u,-.2);
         const a2=piece(b,'lintel',a1,y+3.12,b1,3,.9,.52,trim,3,l,a);
         form(a2,a1,2.67,b1,2.86,.065,.49,0xffd998,7,a);
         const [sideX,sideZ]=pt(u-1.49,-.18);
         form(a2,sideX,1.48,sideZ,.18,2.65,.46,0xb99556,5,a);
         continue;
       }
       const tex=l?8+style*2+(rnd()<(style===2?.16:.32)?1:0):20+style;
       const p=piece(b,'wall',hx,y+1.92,hz,3.007,3.32,.42,0xffffff,tex,l,a);
       p.color=masonry;b.counts[l]++;p.face=side;
       const trimPart=(du,dy,dz,sw,sh,sd,col,id=0)=>{
         let [xx,zz]=pt(u+du,dz);form(p,xx,y+dy,zz,sw,sh,sd,col,id,a);
       };
       trimPart(0,.18,.055,3.02,.34,.57,l===0?0x4c4946:trim,style===1?48:0);
       if(style===0||style===3||!l){
         trimPart(-1.48,1.88,.06,style===0?.32:.14,3.64,.62,l===0?trim:masonry,style===0?3:0);
         if(style===0||!l){
           trimPart(-1.48,3.4,.1,.5,.28,.75,trim);
           trimPart(-1.48,.49,.1,.46,.31,.73,trim);
           trimPart(0,3.41,.08,3,.094,.65,0xb59058,5);
         }
       }else if(style===1){
         trimPart(0,.8,.23,2.26,.13,.47,trim);
       }
       if(style===0&&l){trimPart(0,.66,.13,2.42,.12,.47,trim);trimPart(0,3.34,.14,2.68,.1,.4,trim)}
       if(style===3&&l&&l%3===0)trimPart(0,.27,.2,3,.37,.82,0x546477,5);
       if(style===2)trimPart(0,.28,.135,3,.52,.45,0xe1dfd5,48);
       if(l===levels-1){
         trimPart(0,3.58,.09,3.06,.36,.96,trim);
         trimPart(0,3.96,.03,3.03,.38,.68,masonry,48);
         trimPart(0,4.17,.03,3.06,.17,1.12,trim);
         if(style===0)for(let k=0;k<6;k++)trimPart(-1.33+.5*k,3.31,.3,.22,.31,.42,trim);
       }
       if(style===1&&side===0&&i===1&&l>0){
         trimPart(0,.32,.94,3,.14,1.91,0x292f34,58);
         trimPart(0,1.35,1.84,3,.073,.08,0x282d34);
         for(let k=0;k<8;k++)trimPart(-1.42+k*.4,.85,1.82,.035,1,.046,0x202a2c);
         for(let k of [-1,1]){
           let [xx,zz]=pt(.23,1.2+.36*k);
           form(p,xx,y-1.35,zz,.08,4.15,.1,0x1c292d,0,0,0,-.51);
         }
       }
     }
     if(!l){
       const hero=sign===24&&side===0;
       const [h1,h2]=pt(0,hero?1.24:.57);
       const A=hero?10.45:style===1?11.6:8.8;
       const ca=piece(b,'trim',h1,3.67,h2,A,hero?.95:.72,hero?3.1:1.66,style===1?0xfbf3df:0x1a4348,style===1?46:0,0,a,style===1?2:1,1);
       const [u1,u2]=pt(0,hero?2.84:1.45);
       form(ca,u1,3.71,u2,hero?7.8:5.36,hero?1.19:.97,.15,0xffffff,sign,a);
       for(let k of [-1,1])form(ca,h1,3.68+.49*k,h2,A+.12,.079,hero?3.21:1.78,0xfab74b,5,a);
       for(let j=-2;j<=2;j++){
         const [l1,l2]=pt(j*1.66,hero?2:.89);form(ca,l1,3.17,l2,.46,.09,.46,0xffdd97,7,a)
       }
       if(hero||style===1){
         for(let k of [-1,1]){
          const [qx,qz]=pt(4.58*k,hero?2.43:1.3);
          const p=piece(b,'trim',qx,1.69,qz,.125,3.02,.125,0xb98a48,5);
          form(p,qx,.32,qz,.33,.35,.33,0x443e32,5);
         }
       }
     }
   }
 }
 if(sign===24){
   const a=piece(b,'trim',x+w/2-.24,H-4.36,z+d/2+.89,2.15,8.62,.65,0x65312b,0,levels-2,.53);
   form(a,a.x+.187,a.y,a.z+.316,1.96,8.37,.096,0xffffff,44,.53);
   for(let s of [-1,1])form(a,a.x+.174+s*.95,a.y,a.z+.32-s*.53,.08,8.56,.1,0xffc976,7,.53);
 }else if(levels>=7){
   const p=piece(b,'trim',x,H-1.2,z+d/2+.24,8,2.48,.28,0xffffff,sign,levels-1);
   form(p,x,H+.27,z+d/2+.24,8.46,.29,.66,0x293d44);
 }
 for(let j=0;j<3;j++){
   const ax=x+(j-1)*4.34,az=z+rr(-2,2);
   const p=piece(b,'trim',ax,H+1.01,az,3,1.65,2.16,0x859398,49,levels);
   form(p,ax,H+1.81,az,3.08,.22,2.24,0x48565d);
 }
 if(style===0||style===1){
   const ax=x-4,az=z-3;
   const p=anchor(b,'trim',ax,H+2.5,az,3,4.9,3,0x7a4231,levels);
   for(let i=0;i<4;i++)form(p,ax+sin(i*HPI+.8)*1.4,H+1.24,az+cos(i*HPI+.8)*1.4,.16,2.36,.16,0x493933);
   form(p,ax,H+3.51,az,3.75,3.41,3.75,0x955d3c,51,0,0,0,3,1,1,pillars);
   for(let dy of [1.99,3.54,5.1])form(p,ax,H+dy,az,3.85,.16,3.85,0x373b3c,0,0,0,0,1,1,1,pillars);
 }
 b.left=b.counts.slice();
 return b;
}
