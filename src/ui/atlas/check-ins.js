// Photo locations are independent of city stamps and street rewards. Only
// a physical arrival counts. Selecting a site or previewing its view is free.
const AtlasCheckins=(()=>{
 const range=6,{spots}=AtlasSights,known=new Set(spots.map(p=>p.id)),books=new Map();
 const en=()=>window.parkLanguage.en;
 const owner=()=>Online.active?(Online.me?.id!=null?'player:'+Online.me.id:null):'solo';
 function store(book,write=false){
   const list=window.parkOnline?.atlasStamps?.(book.key,write?[...book.ids]:undefined);
   book.saved=Array.isArray(list)&&[...book.ids].every(id=>list.includes(id));
   if(Array.isArray(list))for(const id of list)if(known.has(id))book.ids.add(id)
 }
 function record(refresh=false){
   const key=owner();
   let book=books.get(key);
   if(!book){
     book={key,ids:new Set(),saved:false};
     if(books.size>=20)books.delete(books.keys().next().value);
     books.set(key,book);refresh=true
   }
   if(refresh&&key)store(book);
   return book
 }
 function mount(extra){
   const english=en();
   for(const p of spots){
     const d=extra(p.id,'checkin',english?p.en:p.name,english?p.shortEn:p.short,p.x,p.z,p.x,p.z,
       english?p.hintEn:p.hint,null,p.feet-.046);
     d.checkin=true;d.feet=p.feet;d.yaw=p.yaw;d.pitch=p.pitch;d.shot=p.shot;
     const isSwun=p.id>=90000034&&p.id<=90000038;
     if(isSwun)d.swun=true;
     d.aliases=isSwun?[p.name,p.short,p.en,p.shortEn,'SMU','Southwest Minzu University',...p.aliases]:[p.name,p.short,p.en,p.shortEn,...p.aliases]
   }
 }
 // A bus may now occupy the viewpoint, or the river deck may be gone.
 // Look only on the same level and close enough for the suggested shot.
 function landing(d){
   for(const r of [0,1.1,2.2,3.6]){
     for(let i=0;i<(r?12:1);i++){
       const a=d.yaw+i*TAU/12,x=d.a+r*cos(a),z=d.b+r*sin(a);
       const y=floorAt(x,d.feet,z,.32);
       if(abs(y-d.feet)>.57||!MapLanding.clear(x,z,y)||currentAt(x,z).h>y+.24||overWater(x,z)&&y<=currentAt(x,z).h)continue;
       return {x,z,feet:y+.046}
     }
   }
 }
 const nearby=(c,p)=>abs(c.x-p.x)<=range&&abs(c.z-p.z)<=range&&abs(c.y-p.feet)<1.8&&hypot(c.x-p.x,c.z-p.z)<=range;
 function visit(c){
   if(Online.arena||!owner()||c.fly||c.swim||c.rig||c.ground===false||c.grounded===false||vehicle&&abs(c.sp)>4)return;
   for(const p of spots){
     if(!nearby(c,p))continue;
     const book=record();
     if(book.ids.has(p.id))return;
     book.ids.add(p.id);store(book,true);
     globalThis.parkTap?.unlock('stamp');
     globalThis.ParkStats?.checkin?.(p.id-90000000);
     return (en()?'Checked in · '+p.shortEn:'已打卡 · '+p.short)+'　'+progress(book)
   }
 }
 // A recently pinned view should not obscure its own map. Leave other
 // messages (especially room and taxi errors) untouched.
 function announce(text,life){
   for(const prior of [...($('onToasts')?.children||[])])if(prior.dataset.photoSpot)prior.remove();
   toast(text,life);
   const row=$('onToasts')?.lastElementChild;
   if(row?.raw===text)row.dataset.photoSpot='1'
 }
 const progress=(book=record())=>book.ids.size+' / '+spots.length;
 function scope(){
   return record().saved?(en()?'On device':'保存在本机'):(en()?'This tab':'仅当前页')
 }
 return {mount,landing,nearby,visit,announce,progress,scope,range,refresh:()=>record(true),has:id=>record().ids.has(id)}
})();
