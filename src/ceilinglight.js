// Suspended fittings live in the same draw rows as the soffit. Only the
// nearest twelve contribute diffuse pools, without screen-space glare.
const CeilingLight=(()=>{
 const limit=12,slots=new Float32Array(4*limit),near=[],active=[];
 const sx=new Set(['portal','canopy','span','arch','station','frame']);
 const count=uniforms.ceilingCount={value:0};
 uniforms.ceilingRows={value:slots};
 let last=V(1e4,1e4,1e4),when=-10,damage=-1;
 function lamp(o,r){
    const a=originalElements(r);
    return r.t===7&&abs(a[5])<.23&&max(hypot(a[0],a[2]),hypot(a[8],a[10]))>.51&&
        a[13]<=o.y+.17&&a[13]>=o.y-1.58
 }
 // Upper storeys are paged with the camera. Their fixtures still own a
 // transform in the slab's draw rows, including when the slab is falling.
 const visible=new Batch(cube,5800,true,true,false),above=[];
 const socket={mesh:{setMatrixAt(k,m){k.copy(m)}}};
 function tint(b,x,z,n=0){
   const tea=b.kind==='tea',shop=b.kind==='shopfront';
   const home=/住宅|小区|苑|公寓|里弄|酒店|花园|半岛/.test(b.name)||b.kind==='suburb';
   const warm=tea||home||shop&&b.brand>=594&&b.brand!==598||/餐|茶铺|酒家|火锅|咖啡/.test(b.name);
   const zone=abs(floor(x/14)*31+floor(z/12)*19+n*13)%7;
   if(tea)return 0xffcc78;
   if(warm)return zone===1?0xffe9c6:0xffd696;
   if(shop)return 0xe8f6ff;
   if(b.kind==='sunken')return 0xffe7b4;
   return zone===1||zone===4?0xffefcc:zone===2?0xf9f8ee:0xe8f6ff
 }
 function wire(o,b,paged){
   if(o.checkedLamp||o.interior||o.partial||sx.has(b.kind))return;
   o.checkedLamp=true;
   const tea=b.kind==='tea',shop=b.kind==='shopfront',court=b.kind==='sunken';
   const put=(x,y,z,w,h,d,c,t,a)=>{
     if(!paged){form(o,x,y,z,w,h,d,c,t,a);return}
     const m=trs(M(),x,y,z,w,h,d,a);
     o.draw.push({B:socket,k:m.clone(),m,c,t})
   };
   if(o.type!=='floor'||o.dead||o.h>.82||min(o.w,o.d)<2.98||!o.draw.length)return;
   const r=o.draw[0],m=originalElements(r),Y=o.y-.5*o.h;
   if(r.B!==stat||abs(m[1])+abs(m[4])+abs(m[6])+abs(m[9])>.008||abs(m[13]-o.y)>.21)return;
   if(court?Y< -4.5||Y> -3.04:Y<2.82||Y>456)return;
   let w=hypot(m[0],m[2]),d=hypot(m[8],m[10]);
   if(min(w,d)<2.95||max(w,d)>22||(!paged&&stat.size>=stat.cap-19000))return;
   const a=atan2(m[8],m[10]),x=m[12],z=m[14];
   const lit=o.draw.filter(r=>lamp(o,r));
   const W=tea?1.47:shop?1.91:min(2.49,w*.53),D=tea?.69:shop?.28:.43;
   const color=tint(b,x,z,o.l);
   const nx=ceil(w/8.65),nz=ceil(d/8.65);
   for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
     const u=w*((i+.5)/nx-.5),v=d*((j+.5)/nz-.5);
     const X=x+cos(a)*u+sin(a)*v,Z=z+cos(a)*v-sin(a)*u;
     if(lit.some(r=>{const e=originalElements(r);return (e[12]-X)**2+(e[14]-Z)**2<10}))continue;
     const drop=tea?.49:.126;
     if(tea)for(const s of [-1,1])put(X+cos(a)*s*.43,Y-drop*.5,Z-sin(a)*s*.43,.042,drop,.042,0x98633e,5,a);
     put(X,Y-drop,Z,W+.132,.142,D+.114,tea?0x613821:0x405460,tea?51:5,a);
     put(X,Y-drop-.087,Z,W,.056,D,color,7,a);
     o.ceiling=true
   }
 }
 function build(){
   last.x=1e4;active.length=near.length=above.length=0;count.value=0;
   for(const b of houses)for(const o of b.all)if(o.type==='floor'&&o.y<=(b.kind==='campusCourt'?33:7))wire(o,b,false)
 }
 function select(){
   const p=camera.position,broken=stats?.broken||0;
   if(last.distanceToSquared(p)<.49&&sim>=when&&sim-when<.28&&damage===broken&&!cascades.length)return;
   last.copy(p);when=sim;damage=broken;near.length=above.length=0;
   region(p.x,p.z,33,o=>{
     if(!o.b||o.y<p.y-6||o.y>p.y+9)return;
     if(o.type==='floor')wire(o,o.b,true);
     if(o.type!=='floor'&&!o.member)return;
     for(const r of o.draw){
       if(r.B===socket)above.push(r);
       if(!lamp(o,r))continue;
       const a=r.m.elements,x=a[12],y=a[13],z=a[14],dy=y-p.y;
       if(dy<-.63||dy>5.51)continue;
       const d=(x-p.x)**2+(z-p.z)**2+2*(dy-1.83)**2;if(d>260)continue;
       near.push({o,r,x,y,z,d})
     }
   });
   near.sort((a,b)=>a.d-b.d);
   active.length=0;
   for(const light of near){
      const {o,r,x,y,z}=light;
      if(active.some(k=>abs(k.x-x)+abs(k.z-z)<1.18))continue;
      const i=active.length*4;
      slots[i]=x;slots[i+1]=y;slots[i+2]=z;
      slots[i+3]=o.b.kind==='tea'?2:(r.c&255)<221?1:0;
      active.push(light);if(active.length===limit)break
   }
   count.value=active.length
 }
 function sync(){
   select();
   visible.mesh.count=0;
   for(const r of above)visible.add(r.k,r.c,r.t);
   for(const a of cascades)for(const o of a.list)if(!o.dead&&abs(o.x-last.x)+abs(o.z-last.z)<55)
       for(const r of o.draw)if(r.B===socket)visible.add(r.k,r.c,r.t)
 }
 return {build,sync,active,tint}
})();
