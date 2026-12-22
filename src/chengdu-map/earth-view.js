 // The survey never gets re-triangulated when a shell lands. Reuse one
 // camera-local stencil and draw only the newly exposed edges and bottoms.
 // The four bytes in a texel hold independent elevations, including a bore
 // under the at-grade road and the overhead deck of a stacked interchange.
 function earthView(columns,buckets,cut,plane,depth){
   const dim=384,radius=dim,visible=[],params={
     cdCuts:{value:null},cdCutsRegion:{value:new T.Vector3(0,0,0)}
   };
   let pixels,mesh,cx=Infinity,cz=Infinity,dirty=false,drawn=0;
   const shader=`
     uniform sampler2D cdCuts;
     uniform vec3 cdCutsRegion;
     bool cdExcavated(vec3 p,bool lawn){
       if(cdCutsRegion.z==0.)return false;
       vec2 uv=(floor((p.xz-cdCutsRegion.xy)*.5)+.5)*cdCutsRegion.z;
       if(min(uv.x,uv.y)<0.||max(uv.x,uv.y)>1.)return false;
       vec4 layer=floor(texture2D(cdCuts,uv)*255.+.5);
       if(lawn)return any(equal(layer,vec4(72.)));
       vec4 dy=p.y+18.-.25*layer;
       vec4 limits=vec4(1.42)+.53*(1.-step(.5,abs(layer-72.)));
       return any(lessThan(max(1.-layer,max(dy-limits,-1.73-dy)),vec4(0.)));
     }
   `;
   function modified(c){
     if(!Number.isFinite(cx)||max(abs(c.x-cx),abs(c.z-cz))<=radius+2)dirty=true
   }
   function clear(){
     if(mesh){scene.remove(mesh);mesh.geometry.dispose();mesh=null}
     params.cdCutsRegion.value.z=0;drawn=0
   }
   function reset(){
     clear();columns.clear();buckets.clear();visible.length=0;
     cx=cz=Infinity;dirty=false
   }
   const sides=[[-1,-1,-1,1],[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1]];
   function shape(g,c){
     const {x,z,open,road}=c,bottom=depth(c);
     const position=(dx,dz,off)=>[x+dx,plane(c,x+dx,z+dz)+off,z+dz];
     if(!open){
       const tone=(x*131+z*107)&3;
       g.quad(...sides.map(([u,v])=>position(u,v,-bottom)),
         [0x806653,0x756052,0x846c58,0x806a57][tone],-18,2,2)
     }
     for(const [a,b,d,e] of sides){
       const X=x+(a+d)*.51,Z=z+(b+e)*.51;
       const other=cut(X,Z,plane(c,X,Z));
       if(other&&other.level>=c.level)continue;
       // At grade a plaza can have several centimetres of tile above
       // the surveyed surface. Close the exposed edge against that tile.
       const paving=!other&&c.slot===0&&typeof CDPlaces!=='undefined'&&CDPlaces.pavingHeight?.(X,Z);
       const top=other?-depth(other):max(road?.065:.003,paving||0);
       const side=(y,h,color,style)=>g.quad(position(a,b,y),position(d,e,y),
         position(d,e,h),position(a,b,h),color,style,2,h-y);
       const lip=!other&&road;
       if(lip)side(-.17,top,0x535358,-19);
       side(-bottom,lip?-.17:top,open?0x95948e:0xa08064,open?-19:-17)
     }
   }
   function refresh(x,z){
     if(!columns.size){if(drawn)clear();cx=cz=Infinity;return}
     if(!dirty&&max(abs(x-cx),abs(z-cz))<96)return;
     dirty=false;
     cx=round(x/64)*64;cz=round(z/64)*64;
     const x0=cx-radius,z0=cz-radius;
     clear();
     for(let i=x0/step;i<(x0+2*radius)/step;i++)for(let k=z0/step;k<(z0+2*radius)/step;k++){
       const group=buckets.get(id(i,k));if(group)for(const c of group)visible.push(c)
     }
     if(!visible.length)return;
     if(!pixels){
       // Upload ImageData directly. Painting onto an intermediate canvas
       // would premultiply the RGB levels by the fourth deck's byte.
       const image=new ImageData(dim,dim);
       const tex=params.cdCuts.value=new T.CanvasTexture(image);
       tex.flipY=false;tex.premultiplyAlpha=false;tex.colorSpace=T.NoColorSpace;
       pixels=image.data;
       tex.generateMipmaps=false;tex.minFilter=tex.magFilter=T.NearestFilter
     }
     pixels.fill(0);
     const batch=new Batch();
     for(const c of visible){
       const k=4*(floor((c.x-x0)*.5)+floor((c.z-z0)*.5)*dim);
       for(let i=k;i<k+4;i++)if(!pixels[i]){
         pixels[i]=clamp(72+round(c.h*4),1,255);shape(batch,c);drawn++;break
       }
     }
     visible.length=0;
     params.cdCutsRegion.value.set(x0,z0,1/dim);
     params.cdCuts.value.needsUpdate=true;
     mesh=batch.finish();
     if(mesh){mesh.name='成都 · 路基断面';scene.add(mesh)}
   }
   return {modified,refresh,reset,params,shader,stats:()=>({drawn,bytes:pixels?.length||0})}
 }
