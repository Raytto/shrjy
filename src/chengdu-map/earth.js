 // The city has one permanent road survey, not one mesh per street tile.
 // Only excavated 2 m columns are retained. The stable address is the grid
 // cell and the deck, never a vertex index in the streamed neighbourhood.
 const earth=(()=>{
   const bed=[0,1.11,2,3,4],columns=new Map(),buckets=new Map();
   const key=(x,z)=>floor(x*.5)*65536+floor(z*.5);
   const plane=(c,x,z)=>c.h+(x-c.x)*c.dx+(z-c.z)*c.dz;
   const depth=c=>bed[c.level+1];
   const base=(c,x,z)=>plane(c,x,z)-depth(c);
   function cut(x,z,y){
     if(!columns.size)return;
     const group=columns.get(key(x,z));
     if(!group)return;
     for(const c of group)if(abs(plane(c,x,z)-y)<(c.ramp?1.87:1.46))return c
   }
   function floorY(x,z,y){
     const c=cut(x,z,y);
     return c&&!c.open?base(c,x,z):y
   }
   // A forecourt and a road above it are separate surfaces. Sort surveyed
   // levels, not currently rendered triangles. A cut at a flyover crossing
   // must decode the same way even before the receiver streams its tile.
   function layers(x,z){
     if(!ready||!CDTerrain.inBounds(x,z))return [];
     const plain=CDTerrain.plain(x,z);
     if(!plain&&!embedded(x,z))return [];
     const q=fine.get(cell(x,z)),levels=[];
     let surface,exposed=false;
     if(q)for(const s of q.ways){
       const u=along(s,x,z),v=abs(across(s,x,z)),end=max(-u,u-s.len,0);
       if(end>1.95||v>widthAt(s,u)+1.02)continue;
       const h=height(s,x,z),slope=s.dy/s.len,d=end+v/widthAt(s,u);
       if(h>-.63&&h<1.5){
         if(!surface||surface.d>d)surface={x,z,h,d,dx:s.co*slope,dz:s.si*slope,road:true,open:true};
         continue
       }
       if(h<0&&h>=cover&&v<widthAt(s,u)+.18&&end<1)exposed=true;
       const old=levels.find(c=>abs(c.h-h)<1.54);
       if(old&&old.d<=d)continue;
       const c=old||{};
       if(!old)levels.push(c);
       Object.assign(c,{x,z,h,d,dx:s.co*slope,dz:s.si*slope,road:true,open:h>0})
     }
     const a=[];
     if(plain){
       const paving=typeof CDPlaces!=='undefined'&&CDPlaces.pavingHeight?.(x,z);
       if(!exposed&&!water(x,z))a.push({x,z,h:0,slot:0,dx:0,dz:0,road:!!surface||paving>0&&paving<=.10,
         open:false,ramp:surface&&surface.h>.02?surface:null});
       else if(surface)levels.push(surface)
     }
     let under=1,over=3;
     for(const c of levels.sort((u,v)=>u.h-v.h)){
       if(c.open?over>6:under>2)continue;
       c.slot=c.open?over++:under++;
       a.push(c)
     }
     return a
   }
   function existing(x,z,slot){
     return columns.get(key(x,z))?.find(c=>c.slot===slot)
   }
   function apply(x,z,slot,level,candidate){
     let c=existing(x,z,slot);
     if(!c){
       if(level!==0)return;
       c=candidate||layers(x,z).find(v=>v.slot===slot);
       if(!c)return;
       const k=key(x,z),b=cell(x,z);
       if(!columns.has(k))columns.set(k,[]);
       if(!buckets.has(b))buckets.set(b,new Set());
       columns.get(k).push(c);buckets.get(b).add(c)
     }else if(c.open||level!==c.level+1||level>3)return;
     c.level=level;modified(c);return c
   }
   function release(c){
     const k=key(c.x,c.z),b=cell(c.x,c.z);
     const l=columns.get(k),set=buckets.get(b);
     if(!set?.delete(c))return;
     if(!set.size)buckets.delete(b);
     l.splice(l.indexOf(c),1);
     if(!l.length)columns.delete(k);
     modified(c)
   }
   function scan(p,r,quiet,write){
     if(!ready||!(r>0)||!Number.isFinite(p.x+p.y+p.z+r))return 0;
     const R=min(9.15,r*(quiet?.74:.57)),n=R*R;
     let count=0;
     for(let x=floor((p.x-R)*.5)*2+1;x<=p.x+R+1;x+=2)
       for(let z=floor((p.z-R)*.5)*2+1;z<=p.z+R+1;z+=2){
         const px=clamp(p.x,x-1,x+1),pz=clamp(p.z,z-1,z+1);
         const d2=(px-p.x)**2+(pz-p.z)**2;
         if(d2>=n)continue;
         const span=sqrt(n-d2);
         for(const c of layers(x,z)){
           const lower=existing(x,z,c.slot),h=plane(c,px,pz);
           if(c.open&&lower)continue;
           const first=lower?lower.level+1:0;
           if(first>=4||p.y+span<h-bed[first]-1.11)continue;
           for(let i=first;i<4;i++){
             const top=i===0&&c.ramp?plane(c.ramp,px,pz):h-bed[i];
             if(p.y-span>top+.09)break;
             if(!write(c,i))break;
             count++;
             if(quiet||c.open)break
           }
         }
       }
     return count
   }
   // A player in a pit can walk on its bottom but cannot walk through a
   // one-metre ledge. Wheel probes use the same ledges and openings.
   function blocked(x,y,z,r,h,rise){
     if(!columns.size||y+rise>0||y+h< -20)return false;
     const u=r*.75;
     const inside=(a,b)=>columns.has(key(a,b));
     if(!inside(x,z)&&!inside(x-u,z-u)&&!inside(x-u,z+u)&&!inside(x+u,z-u)&&!inside(x+u,z+u))return false;
     const high=(a,b)=>{const g=ground(a,b,y+rise);
       return g!==null&&g>y+rise+.017&&g<y+h+4.1};
     return high(x,z)||high(x-u,z-u)||high(x-u,z+u)||high(x+u,z-u)||high(x+u,z+u)
   }
   // Iterate only the occupied 64 m cells on the existing ray traversal.
   // After a first hit the target is the exposed bed or the inside face
   // of a cut, never the original surface which is no longer drawn.
   function ray(bucket,o,d,limit){
     const list=buckets.get(bucket);if(!list)return;
     let hit;
     function take(t,x,y,z,n){
       hit={d:t,p:V(x,y,z),n,o:terrainSolid};limit=t
     }
     for(const c of list){
       const a=o.x-c.x,b=o.z-c.z;
       if(abs(a)>1+limit*abs(d.x)||abs(b)>1+limit*abs(d.z))continue;
       if(!c.open){
         const dy=d.y-c.dx*d.x-c.dz*d.z;
         if(dy<-.000001){
           const t=(base(c,o.x,o.z)-o.y)/dy;
           if(t>.04&&t<limit&&abs(a+d.x*t)<1.0001&&abs(b+d.z*t)<1.0001)
             take(t,o.x+d.x*t,o.y+d.y*t,o.z+d.z*t,V(-c.dx,1,-c.dz).normalize())
         }
       }
       for(const axis of [0,1]){
         const step=axis?d.z:d.x;if(abs(step)<1e-8)continue;
         const sign=Math.sign(step),t=(sign-(axis?b:a))/step;
         if(t<.04||t>=limit||abs(axis?a+t*d.x:b+t*d.z)>1.0001)continue;
         const x=o.x+t*d.x,z=o.z+t*d.z,y=o.y+t*d.y,top=plane(c,x,z);
         if(y>top+.035||y<top-depth(c))continue;
         const other=cut(x+(axis?0:.03*sign),z+(axis?.03*sign:0),top);
         if(other&&y>base(other,x,z)-.005)continue;
         take(t,x,y,z,axis?V(0,0,-sign):V(-sign,0,0))
       }
     }
     return hit
   }
   const {modified,refresh,reset,params,shader,stats}=earthView(columns,buckets,cut,plane,depth);
   return {layers,apply,release,scan,cut,floorY,blocked,ray,refresh,reset,uniforms:params,shader,
     get active(){return columns.size>0},
     stats:()=>({columns:columns.size,buckets:buckets.size,...stats()})}
 })();
