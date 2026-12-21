// South-to-north drive. Survey anchors are WGS84, followed by an in-game
// setback in metres, to keep carriageways, cycle lanes and piers clear.
// The public plaza remains open when an individual frontage is repaired.
// See tests/avenue.md for source coordinates and architectural references.
 const {PI,cos,sin,hypot,abs,ceil,round,max,min,atan2}=Math;
 const lattice=240,balcony=241,office=242,marble=243,half=PI/2;
 const silver=0xdfdfdc,blue=0x4f768d,carbon=0x283443,ash=0x84898a,linen=0xe3cda9;
 const plots=new Map();
 let front=1,seq=0;
 function start(i,name,lon,lat,dx,dz,w,d,a,h,side,near=510,far=3100){
   begin(name,lon+dx/95540,lat-dz/109600,w,d,a,h,near,far);
   model.avenue=i;model.plots=[];front=side;seq=0
 }
 function stop(short,hint,frame,u=front*(model.w-2.6),v=0,pitch=.38,oy=0){
   mark(model.avenue,model.name,short,hint,model.h*.46,u,v,frame,pitch,oy);
   const m=marks[marks.length-1];m.avenue=true
 }
 // A tower and its own podium form a single repairable unit. The optional
 // fine geometry shares the mesh only for rendering, never the hit mask.
 // New addresses are explicit so fitting a previously decorative wing
 // never renumbers a neighbouring repair or changes its old atlas cells.
 function segment(key,fn){
   const site=model;
   site.plots??=[];site.raked=true;
   try{section(fn,key)}finally{site.raked=false}
 }
 function section(fn,estateKey){
   const site=model,begin=site.base.v.length,detail=site.detail.v.length,start=site.hit.length;
   const skins=site.capture=[];
   fn();site.capture=null;
   const bounds=site.hit.slice(start);
   if(!bounds.length||!skins.length)return;
   if(site.raked&&skins.length>500){
     // Keep the largest panels when a finely tessellated stadium also
     // contributes hundreds of little rails. Positions still cut exactly.
     const area=f=>f.w*(f.h0+f.h1);
     skins.sort((a,b)=>area(b)-area(a)||a.offset-b.offset).length=500;
     skins.sort((a,b)=>a.offset-b.offset)
   }
   let l=Infinity,r=-Infinity,t=Infinity,f=-Infinity,h=0;
   for(const o of bounds){
     l=min(l,o.x-o.rx);r=max(r,o.x+o.rx);
     t=min(t,o.z-o.rz);f=max(f,o.z+o.rz);h=max(h,o.top)
   }
   const [x,z]=world((l+r)/2,(t+f)/2),key=estateKey||'a'+(site.avenue*100+ ++seq);
   const area=skins.reduce((s,p)=>s+p.w*(p.h0+p.h1)*.5,0);
   const skin=skins.reduce((a,b)=>a.w*(a.h0+a.h1)>b.w*(b.h0+b.h1)?a:b);
   const finish=skin.m===lattice?1:[balcony,marble,15].includes(skin.m)?2:3;
   const b={key,x,z,ox:(l+r)/2,oz:(t+f)/2,w:(r-l)/2,d:(f-t)/2,a:site.angle,co:site.c,si:site.t,h,
     begin,end:site.base.v.length,near:{begin:detail,end:site.detail.v.length},
     skins,area,finish,office:true,c:0x8fa4aa,bounds,limit:18+min(38,round(area/880))};
   // Store edge length and local orientation alongside the mesh span.
   // Impact coordinates and transient sheets share this exact basis.
   const p=site.base.v.data;
   for(const q of skins){
     const a=q.offset;
     q.x=p[a];q.y=p[a+1];q.z=p[a+2];q.dy=p[a+10]-q.y;
     q.ux=(p[a+9]-q.x)/q.w;q.uz=(p[a+11]-q.z)/q.w;
     if(site.raked){
       q.stepX=(p[a+3]-q.x+p[a+6]-p[a+9])*.5;
       q.stepZ=(p[a+5]-q.z+p[a+8]-p[a+11])*.5;
       // One edge of a tapered pavilion moves farther than the other.
       // Retain both displacements with the same mean used by debris.
       const skewX=q.stepX-(p[a+3]-q.x),skewZ=q.stepZ-(p[a+5]-q.z);
       if(abs(skewX)+abs(skewZ)>1e-8){q.skewX=skewX;q.skewZ=skewZ}
     }
     const s=(q.x-b.x)*q.uz-(q.z-b.z)*q.ux<0?-1:1;
     q.nx=s*q.uz;q.nz=-s*q.ux
   }
   const tile={key,lots:[b],built:true,level:0,custom:true};
   plots.set(key,tile);site.plots.push(tile);
   for(const o of bounds)o.parcel=b
 }
 function estate(key,build){
   model.plots=[];
   section(build,key)
 }
 function link(site){
   for(const t of site.plots||[]){
     t.mesh=site.base;t.close=site.detail
   }
 }
 function walk(x,z,w,d,c=0xc6beb1){
   // A single anti-aliased horizontal surface, not a second solid.
   quad([x-w/2,.03,z-d/2],[x-w/2,.03,z+d/2],[x+w/2,.03,z+d/2],[x+w/2,.03,z-d/2],c,paver)
 }
 function lawn(x,z,w,d){
   box(x,z,w,d,.035,.123,0x669251,grass)
 }
 function curb(x,z,w,d){
   box(x,z,w,d,.038,.11,0xe4ded3,paver)
 }
 function arcade(x,z,w,d,height,side=front,canopy=4.2,paint=gold,opening=0){
   const X=x+side*w/2,length=min(d*.68,21.2),Y=height;
   if(opening){
     for(const q of [-1,1])block(X+side*.11,z+q*(length+opening)/4,.54,(length-opening)/2,.04,Y-.16,0x375263,mirrorGlass)
   }else box(X+side*.11,z,.54,length,.04,Y-.16,0x375263,mirrorGlass);
   box(X+side*canopy*.46,z,canopy+.31,length+1.6,Y-.17,Y+.18,paint,bronze);
   box(X+side*canopy*.52,z,canopy+.19,length+1.45,Y-.21,Y-.14,lamp,whiteLight);
   fine(()=>{
     for(let j=-4;j<=4;j++)if(abs(length*j/8)>=opening*.5)box(X+side*.42,z+length*j/8,.14,.165,.07,Y-.23,cream,bronze);
     for(const k of [-1,1]){
       const a=X+side*(canopy-.39),b=z+k*(length*.5+.12);
       block(a,b,.42,.55,0,Y-.19,paint,bronze);
       box(X+side*.47,z+length*.43*k,.1,1.01,.46,Y-.82,lamp,light)
     }
   })
 }
 function crown(text,x,z,w,y,length,h=2.73,side=front,c=0xfff0c4){
   const X=x+side*(w/2+.51);
   box(X,z,.46,length+1.29,y-h*.62,y+h*.62,carbon,0);
   sign(text,X+side*.32,y,z,length,h,c,-side*half)
 }
 function rim(x,z,w,d,y,h,col=cream,mode=0){
   box(x,z,w+.42,d+.42,y,y+h,col,mode)
 }
 function pin(x,z,y,h=2.8){
   box(x,z,.23,.23,y,y+h,ash);
   box(x,z,.48,.48,y+h-.09,y+h+.42,0xff4737,beacon)
 }
 function plaza(tone=0xd2cabe){
   const w=model.w,d=model.d;
   walk(0,0,w*2-.18,d*2-.18,tone);
   fine(()=>{
     for(const side of [-1,1]){
       const x=front*(w-3.56),z=side*(d-8.8);
       lawn(x,z,4.4,14.19);
       tree(x,z+side*2,8.61);
       tree(x,z-side*3,6.17,true);
       lampPost(front*(w-1.52),side*(d-18.16),5.79)
     }
   })
 }
 function glassStack(x,z,w,d,y,h,base,face=office,trim=silver,band=light){
   block(x,z,w,d,y,h-2.3,base,face);
   box(x,z,w+.12,d+.12,h-2.3,h-1.63,trim,bronze);
   box(x,z,w-.72,d-.72,h-1.63,h-.45,0x465364,0);
   rim(x,z,w-.38,d-.38,h-.56,.56,trim,band);
   hit(x,z,w+.08,d+.08,h-2.3,h);
   block(x,z,w*.51,d*.57,h,h+2.16,0x667078);
   for(const a of [-1,1])for(const b of [-1,1]){
     box(x+w*.5*a,z+d*.5*b,.53,.53,y,h,trim,bronze);
     if(a===b)pin(x+w*.5*a,z+d*.5*b,h)
   }
   fine(()=>{
     for(const a of [-1,1]){
       for(let j=-2;j<=2;j++)box(x+w*j/6,z+(d*.5+.095)*a,.145,.25,y,h-2.32,trim,bronze);
       for(let j=-2;j<=2;j++)box(x+(w*.5+.095)*a,z+d*j/6,.25,.145,y,h-2.32,trim,bronze);
       box(x+(w*.5+.32)*a,z+d*.5*a,.09,.2,y,h,trim,band)
     }
   })
 }
