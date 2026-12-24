// Only real consumer interactions belong here. Don't advertise job spawns,
// scenery, pancake timing challenges or raw road survey candidates as food.
// A street cart's address follows that cart, never another day's occupant.
const AtlasFood=(()=>{
 const temporary=new WeakMap();
 let nextId=1000000;
 function address(p){
   if(!temporary.has(p))temporary.set(p,nextId++);
   return temporary.get(p)
 }
 const text=(zh,en)=>window.parkLanguage.en?en:zh;
 const price=p=>Online.active?'¥'+p.price:p.price+text(' 金币',' coins');
 const matches=p=>p.kind==='food'||p.kind==='hotpot';
 function approach(p){
   // Start where the action places a standing customer. A side step or
   // shorter step is fine only if the same counter remains in reach and
   // visible from the new point. Never search past a wall or another cart.
   const si=sin(p.a),co=cos(p.a),level=p.py||0;
   for(const [u,v] of [[0,0],[.49,0],[-.49,0],[0,.39],[0,-.36],[.52,.38],[-.52,.38]]){
     const a=p.px+u*co+v*si,b=p.pz-u*si+v*co;
     if(!Number.isFinite(a+b)||hypot(a-p.x,b-p.z)>=p.reach-.06)continue;
     const y=floorAt(a,level+.21,b,.24);
     if(abs(y-level)>.33||!MapLanding.clear(a,b,y)||overWater(a,b)&&bridgeTop(a,b)<=0)continue;
     if(stationClear(p,{x:a,y:y+.046,z:b}))return {a,b,feet:y+.046}
   }
 }
 function mobile(o){
   const host=o.host||o.people?.[0];
   return !o.gone&&!o.pack&&!o.entry&&!o.tiles&&!o.full&&!o.brokenSeats&&
     !!host&&!host.dead&&!host.captured&&!host.streetDown&&!host.playAway&&
     (!o.stop.laneSite||typeof StreetImpacts==='undefined'||!StreetImpacts.waits(0,o.id,1))
 }
 function mount(extra){
   function counter(p,id,title,short,hint,available=()=>true){
     const live=()=>liveStop(p)&&available();
     if(!live())return;
     const spot=approach(p);if(!spot)return;
     const {a,b,feet}=spot;
     const d=extra(id,'food',title,short,p.x,p.z,a,b,hint,live,feet-.046);
     d.feet=feet;d.yaw=atan2(p.x-a,b-p.z);d.pitch=-.26;
     Object.defineProperty(d,'counter',{value:p});
     return d
   }
   for(const p of Daylife.food){
     const i=p.mealId;
     if(!Number.isInteger(i)||!p.price)continue;
     const location=i<10?text('锦江河畔 ','Riverside ')+(i+1):i===13?'D4':text('皇庭小集','Huangting Market');
     const meal=UI.text(p.title);
     counter(p,1941+i,meal+' · '+location,meal,price(p)+text(' · 到摊前点一份',' · Order at the counter'))
   }
   const shop=Daylife.heji?.shop;
   if(shop)counter(shop,1961,text('贺记蛋烘糕','Heji Egg Cake'),text('贺记蛋烘糕','Heji'),
     price(shop)+text(' · 文庙西街 1 号 · 店主现烘',' · 1 Wenmiao West St · Baked to order'));
   const burger=Daylife.heji?.burger;
   if(burger){
     const d=counter(burger,1984,text('麦当劳 · 清水河学子餐厅','McDonald’s · Qingshuihe'),text('麦当劳','McDonald’s'),
       price(burger)+text(' · 双层牛肉堡 · 饱腹 +8 精力 +2',' · Double burger · Fullness +8 Energy +2'));
     if(d)d.aliases=['电子科大麦当劳','成电麦当劳','学子餐厅麦当劳','汉堡','双层牛肉堡','Campus McDonalds']
   }
   const swufe=Daylife.heji?.swufe;
   if(swufe){
     const d=counter(swufe,1968,text(swufe.title,swufe.english),text('东门蛋烘糕','East Gate Cake'),
       price(swufe)+text(' · 西南财经大学柳林校区东门 · 现点现烘',' · SWUFE Liulin East Gate · Baked to order'));
     if(d)d.aliases=['西财东门蛋烘糕','西财蛋烘糕','财大东门蛋烘糕','东门蛋烘糕','西南财经大学东门蛋烘糕',
       '西南财经大学柳林校区东门蛋烘糕','SWUFE Egg Cake','SWUFE East Gate Egg Cake']
   }
   for(const p of parkStops){
     if(p.kind!=='snack'&&p.kind!=='coffee')continue;
     const snack=p.kind==='snack';
     const title=text(p.title,snack?'D4 · Snack shelf':p.title.startsWith('D3')?'D3 · Riverside coffee':
       p.title.includes('续命')?'D4 · Energy coffee':'D4 · Coffee bar');
     counter(p,address(p),title,title,snack?text('一楼西厅 · 取一份零食','West hall, ground floor · Grab a snack'):
       text('走到吧台喝杯咖啡','Have coffee at the counter'))
   }
   // Dynamic stalls exist only while they are in the neighbourhood and
   // open for business. Reachable counters use their actual shop menu.
   for(const o of ChengduStalls.inspect()){
     const p=o.stop;
     if(!o.vendor||p?.kind!=='food')continue;
     counter(p,address(p),p.title+' · '+text('街边摊','Street cart'),p.title,
       price(p)+text(' · 精力 +',' · Energy +')+p.energy,()=>mobile(o))
   }
   for(const o of CityLife.playGroups()){
     const sugar=o.kind==='sugar';
     if(!sugar&&o.kind!=='river'&&!(o.parkTea&&o.x===-1624))continue;
     const title=sugar?text('糖画 · 转糖饼儿','Sugar painting'):text('盖碗茶 · 露天茶座','Open-air tea');
     counter(o.stop,address(o.stop),title,title,sugar?
       text('拨转盘选图案，拿到糖人儿就能吃','Spin for a design, then eat your sugar figure'):
       text('入座后挪盖喝茶','Take a seat and tip the lid to drink'),()=>mobile(o))
   }
 }
 return {mount,matches}
})();
