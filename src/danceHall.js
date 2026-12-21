// First-floor tenants. No scene switch, no second world or extra room.
const DanceHall=(()=>{
 const {PI,sin,cos,abs,max,min,hypot}=Math;
 const themes=[
  {zone:123,title:'晚风',tempo:106,key:55,trim:0xffb18e,ink:0x28504e,velvet:0xbf4250,gold:0xe1ac60,light:0xfff3d8}
 ];
 const rooms=new Map(),leases=zone=>themes.some(t=>t.zone===zone);
 let dancing=null,spots=null;
 /* @include gameplay/hall/room.js */
 /* @include gameplay/hall/music.js */
 /* @include gameplay/hall/step.js */
 /* @include gameplay/hall/visit.js */
 function fit(r){
   const index=themes.findIndex(t=>t.zone===r.zone);
   if(index<0)return;
   const theme=themes[index],{w,d,seam}=furnish(r,theme);
   const {ground,angle,point,live,zone,name,gap}=r;
   const [x,z]=point(0,0);
   rooms.set(zone,{w,d,seam,ground,angle,point,live,zone,name,gap,index,x,z,theme})
 }
 function mount(extra){
   for(const r of rooms.values()){
     const title=r.theme.title,[x,z]=r.point(0,-r.d*.5),[a,b]=r.point(0,1.15);
     const pin=extra(1860+r.index,'dance',title+'舞厅',title,x,z,a,b,
       '商场一楼 · 穿过灯带，走到舞伴身边按提示加入',r.live,r.ground);
     const alt='Evening Breeze';
     const pick=(cn,en)=>({enumerable:true,configurable:true,get:()=>window.parkLanguage?.en?en:cn});
     Object.assign(pin,{yaw:r.angle,cityLandmark:true,feet:r.ground+.04,pitch:.04,shot:[a,b,r.ground+1.97,x,z,r.ground+1.62,70],
       aliases:[title,alt,'舞厅','双人舞',r.name]});
     Object.defineProperties(pin,{name:pick(pin.name,alt+' Dance Hall'),short:pick(title,alt),
       hint:pick(pin.hint,'Ground floor · Walk past the lights and follow the prompt by your partner')})
   }
 }
 return {fit,mount,wire,hero,leases,greet,inspect:()=>({rooms,dancing,spots:spots?.mesh.count||0})}
})();
