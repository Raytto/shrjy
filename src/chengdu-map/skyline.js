 // A read-only view of distant blocks. Never register a lot, owner or
 // collider here. Streamed streets immediately supersede the silhouette.
 const Vista=(()=>{
   const cache=new Map(),active=[],waiting=[];
   let x=1e9,z=x,dirty=false,revision=0,tier=-1,drawn=0,roads=0,radius=0;
   function read(t){
     const shapes=[];
     function collect(b){
       if(b.h<(b.campusView?7:b.pidu?10:25)||b.down||min(b.w,b.d)<2)return;
       const k=b.key??'l'+floor(b.x/32)+'.'+floor(b.z/32);
       const scale=b.rings?.78:.985;
       const m=trs(M(),b.x,b.h*.5,b.z,2*b.w*scale,b.h,2*b.d*scale,-b.a);
       const c=b.c,home=!b.office;
       // Existing facades have mipmaps. Keep their mean tone, window
       // density and night lights as the visible frontage gets smaller.
       shapes.push({k,h:b.h,close:b.campusView,pidu:b.pidu,e:m.elements,c:[(c>>16)/255,(c>>8&255)/255,(c&255)/255],
         t:home?436:184,u:2*b.w/(home?14:16),v:b.h/(home?12.64:15.4),m:1})
     }
     if(t.footprints)Survey.decode(t.footprints,collect);
     if(t.replaced!==1&&t.lines.length>15)seedLots(t,collect);
     // Low, narrow strips join the streamed avenues to the next district.
     // Never extrude a tube or a retired alignment onto the surface.
     const routes=shapes.routes=[];
     for(const s of t.lines){
       const wet=s.k===-1;
       if(s.inside||s.k< -1||s.k>2||s.half<4||s.len<1||!wet&&min(s.y,s.y+s.dy)<-.2)continue;
       const h=wet?0:s.y+s.dy*.5;
       const m=trs(M(),s.x,.09+h,s.z,s.len+1.6,.15,s.half*2,-atan2(s.si,s.co),0,wet?0:atan2(s.dy,s.len));
       routes.push({e:m.elements,c:wet?[.29,.52,.66]:[.36,.385,.416],t:0,u:1,v:1,m:1})
     }
     if(cache.size>=1120)cache.delete(cache.keys().next().value);
     cache.set(t,shapes);
     return shapes.length+routes.length
   }
   function update(X,Z,managed=false){
     const view=typeof MobileScene==='undefined'?null:MobileScene?.view;
     const r=view?.radius??(quality===0?16:18);
     if(abs(X-x)+abs(Z-z)>154||quality!==tier||radius!==r){
       x=X;z=Z;tier=quality;
       radius=r;
       if(view)for(const t of cache.keys()){
         if((x-t.x)**2+(z-t.z)**2>((r+1)*tileSpan)**2)cache.delete(t)
       }
       active.length=waiting.length=0;
       const i=floor(x/tileSpan),j=floor(z/tileSpan);
       const m=camera.matrixWorld.elements;
       for(let u=i-r;u<=i+r;u++)for(let v=j-r;v<=j+r;v++){
         const t=tiles.get(id(u,v));
         if(!t||!t.footprints&&!t.lines.length)continue;
         const dx=t.x-x,dz=t.z-z,d=dx*dx+dz*dz;
         if(d>(r*tileSpan)**2||d<1290**2)continue;
         const rank=d+(dx*m[8]+dz*m[10])*2240;
         active.push({t,d,rank});
         if(cache.has(t)){const a=cache.get(t);cache.delete(t);cache.set(t,a)}
         else waiting.push({t,rank})
       }
       waiting.sort((a,b)=>b.rank-a.rank);active.sort((a,b)=>a.d-b.d);dirty=true;
       return
     }
     if(!managed||!view)pump(performance.now()+.52)
   }
   function pump(end){
     if(!waiting.length||performance.now()>=end)return;
     let changed=false;
     for(let n=0;n<12&&waiting.length;n++){
       const {t}=waiting.pop();
       if(read(t))changed=true;
       if(performance.now()>=end)break
     }
     if(changed)revision++;
     if(!waiting.length||revision>=6){dirty=true;revision=0}
   }
   function draw(push,room){
     drawn=roads=0;dirty=false;
     for(const {t,d} of active){
       if(t.level)continue;
       const a=cache.get(t);if(!a)continue;
       const height=25+d*(tier===0?1.07e-6:7.2e-7);
       // Low apartment and workshop blocks form the middle distance
       // beyond the school. Cap these silhouettes before the outer ring.
       const west=d<6000**2?9+d*(tier===0?5.8e-7:3.25e-7):Infinity;
       for(const r of a)if((r.h>=height||r.close&&d<3160**2&&r.h>=7+d*3.3e-7||r.pidu&&r.h>=west)&&!RubbleNet.lotDown(r.k)){
         if(drawn>=room)return;
         push(r);drawn++
       }
     }
     for(const {t,d} of active){
       if(d>(tier===0?4850:6000)**2)break;
       if(t.level)continue;
       const a=cache.get(t);if(!a)continue;
       for(const r of a.routes){
         if(drawn+roads>=room)return;
         push(r);roads++
       }
     }
   }
   return {update,draw,pump,get pending(){return waiting.length},get dirty(){return dirty},invalidate(){dirty=true},
     stats:()=>({drawn,roads,tiles:cache.size,pending:waiting.length})}
 })();
