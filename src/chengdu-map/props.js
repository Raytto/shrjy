// Trees, roadside hardware and piers keep their original batched rendering.
// A streamed prop owns only a span of the index buffer and a collision proxy.
// Mesh order varies by LOD. Its network address depends only on its position.
const CityProps=(()=>{
 const live=new Map(),rails=new WeakMap();
 let lampEpoch=0;
 const kinds=['tree','hedge','lamp','signal','sign','pillar','stop','rail'];
 // Recover the closed crown from its source triangles the first time it
 // fractures. Cache a normalized mesh per crown type, never a tile or its arrays.
 const crowns=new Map();
 function limbs(x,y,z,r,shape,emit){
   for(const side of [-1,1]){
     const angle=.61+shape*.89+side*.24;
     emit(x+side*cos(angle)*r*.362,y-r*.655,z-side*sin(angle)*r*.362,
       .173,1.17*r,angle,-side*.668)
   }
 }
 function leafMesh(o){
   const f=o.over;
   if(!f.shape||!o.positions)return orb;
   if(crowns.has(f.shape))return crowns.get(f.shape);
   const ix=o.original||o.indices.array,start=o.original?0:o.first;
   const xyz=[],uv=[],points=[V(),V(),V()],normal=V(),edge=V();
   for(let i=start+f.offset;i<start+o.length;i+=3){
     for(let j=0;j<3;j++){
       const p=points[j].fromBufferAttribute(o.positions,ix[i+j]);
       p.set((p.x-f.x)/f.u,(p.y-f.y)/f.h,(p.z-f.z)/f.v)
     }
     const [a,b,c]=points;
     normal.subVectors(b,a).cross(edge.subVectors(c,a));
     if(normal.lengthSq()<1e-10)continue;
     const front=normal.dot(a)>0;
     for(const p of front?points:[a,c,b]){
       xyz.push(p.x,p.y,p.z);
       uv.push(.5+(abs(normal.x)>abs(normal.z)?p.z:p.x),.5+p.y)
     }
   }
   const mesh=new T.BufferGeometry();
   mesh.setAttribute('position',new T.BufferAttribute(new Float32Array(xyz),3));
   mesh.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
   mesh.computeVertexNormals();crowns.set(f.shape,mesh);return mesh
 }
 const proto={
   // Allocate fracture geometry only on a hit. SourceCut can then use the
   // same hinge, stump, bark, foliage and metal handling as the software park.
   get draw(){
     if(this.rows)return this.rows;
     const {x,y,z,w,h,d,color,type,over}=this,tree=type==='tree',bush=type==='hedge';
     const part=(x,y,z,w,h,d,c,t,g=cube,a=0)=>({m:trs(M(),x,y,z,w,h,d,a),B:{g},t,c});
     if(this.edge){
       const {a,b,walk}=this.edge,dx=b[0]-a[0],dz=b[2]-a[2],dy=b[1]-a[1],run=hypot(dx,dz);
       const bar=(at,H,D,c)=>({m:trs(M(),x,(a[1]+b[1])*.5+at,z,hypot(run,dy),H,D,
          -atan2(dz,dx),0,atan2(dy,run)),B:{g:cube},t:0,c});
       return this.rows=walk?[bar(1.02,.12,.079,color),bar(.61,.06,.071,0x678a86),
          part(a[0],a[1]+.5175,a[2],.085,1.035,.085,0x507975,0)]:[bar(.445,.89,.235,color)]
     }
     const rows=[part(x,y,z,w,h,d,tree?0x74523a:color,tree?51:bush?52:type==='pillar'?48:0,bush?orb:cube)];
     if(over){
       const row=part(over.x,over.y,over.z,over.u,over.h,over.v,over.c,tree?52:0,tree?leafMesh(this):cube,over.a);
       if(tree&&over.shape)row.B.cityHull=true;
       rows.push(row);
       if(tree&&over.shape>=3&&over.shape<=5){
         limbs(x,y+h*.5,z,over.u*.5,over.shape-3,(cx,cy,cz,b,len,a,lean)=>{
           rows.push({m:trs(M(),cx,cy,cz,b,len,b,a,0,lean),B:{g:cube},t:51,c:0x664a36})
         })
       }
     }
     return this.rows=rows
   }
 };
 function body(x,y,z,u,h,v,c,a=0){
   const C=abs(cos(a)),S=abs(sin(a));
   return {x,y,z,u,h,v,c,a,w:C*u+S*v,d:S*u+C*v}
 }
 function crown(x,y,z,r,h,c,shape,offset){
   const leaf=body(x,y,z,2*r,h,2*r,c);
   leaf.shape=shape;leaf.offset=offset;return leaf
 }
 function tag(g,first,kind,x,y,z,w,h,c,over=null,link=null){
   const length=(g.index||g.i).length-first;
   if(!length)return;
   const i=floor(x/12),j=floor(z/12),k='v'+i+'.'+j;
   // Three class bits, 11 vertical bits and 7 bits per local axis. Keep
   // neighbouring lamps and props on different levels independently addressable.
   const uid=((kinds.indexOf(kind)*2048+clamp(round(y*10)+384,0,2047))*128+floor((x-i*12)*10))*128+floor((z-j*12)*10);
   const plant=kind==='tree'||kind==='hedge',stone=kind==='pillar';
   const type=plant||stone||kind==='sign'?kind:'pole';
   const o=Object.assign(Object.create(proto),{cityProp:true,k,uid,x,y:y+h*.5,z,w,d:w,h,color:c,
      over,link,type,roadPiece:kind,fracture:plant?kind==='hedge'?'foliage':'wood':stone?'stone':'metal',
      solid:kind!=='hedge',dead:false,test:-1,first,length});
   (g.props??=[]).push(o);
   return o
 }
 // Rail sections use the original mitred road contact, never an extra
 // axis-aligned box that could block a ramp, a lower lane or an exit.
 function rail(g,first,s,side,lo,hi,a,b,walk){
   const dx=abs(b[0]-a[0]),dz=abs(b[2]-a[2]),t=walk?.085:.235;
   const o=tag(g,first,'rail',(a[0]+b[0])*.5,min(a[1],b[1]),(a[2]+b[2])*.5,
     dx+t,abs(a[1]-b[1])+(walk?1.08:.89),walk?0x396566:0xbab9b2);
   if(!o)return;
   o.edge={s,side,lo,hi,a,b,walk};o.type='guardrail';o.d=dz+t;
   if(!walk)o.fracture='stone'
 }
 function railAt(s,side,u){
   const list=rails.get(s);
   if(list)for(const o of list){
     const e=o.edge;
     if(side===e.side&&e.lo-.0001<=u&&u<=e.hi+.0001)return o
   }
 }
 function hide(o,hidden=true){
   if(o.dead===hidden)return;
   o.dead=hidden;
   if(o.roadPiece==='lamp')lampEpoch++;
   const a=o.indices;
   if(!a)return;
   if(hidden){
     o.original=a.array.slice(o.first,o.first+o.length);
     a.array.fill(o.original[0],o.first,o.first+o.length)
   }else{
     a.array.set(o.original,o.first);o.original=null;o.rows=null
   }
   a.addUpdateRange?.(o.first,o.length);a.needsUpdate=true;
   shadowDirty=reflectDirty=true
 }
 function mount(g,mesh,streamed=false){
   if(!mesh||!g.props)return;
   mesh.cityProps=g.props;
   for(const o of g.props){
     o.streamed=streamed;
     o.indices=mesh.geometry.index;
     if(o.over?.shape)o.positions=mesh.geometry.attributes.position;
     if(o.link)o.link.prop=o;
     live.set(o.k+'#'+o.uid,o);
     if(o.edge){
       const s=o.edge.s;
       if(!rails.has(s))rails.set(s,[]);
       rails.get(s).push(o)
     }else mapPart(o);
     if(RubbleNet.propBroken(o.k,o.uid))hide(o)
   }
 }
 function retire(mesh){
   if(mesh.cityProps)for(const o of mesh.cityProps){
     const key=o.k+'#'+o.uid;
     if(live.get(key)===o)live.delete(key);
     if(o.link?.prop===o)o.link.prop=null;
     if(o.edge)rails.delete(o.edge.s);
     else mapPart(o,true);
     o.indices=o.positions=o.original=o.rows=null
   }
 }
 function remap(streamed=false){for(const o of live.values())if(!o.edge&&o.streamed===streamed)mapPart(o)}
 function reset(){for(const o of live.values())if(o.dead)hide(o,false)}
 function find(k,id){return live.get(k+'#'+id)}
 return {body,crown,tag,rail,railAt,hide,mount,retire,remap,reset,find,limbs,get lampEpoch(){return lampEpoch}}
})();
