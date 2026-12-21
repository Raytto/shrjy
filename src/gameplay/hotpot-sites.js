// Metres. The counter faces +Z in its own frame. These are surveyed dry,
// flat pavement patches facing a street. All cart pieces stay in the same
// previously unused 12 m street-damage cell. Never reorder legacy buildings.
const carts=[
 [1903,-163,269,2,'软件园南街','South Park St'],
 [1904,-57,10,3,'软件园东街','East Park St'],
 [1905,-666,-1448,1,'世纪城','Century City'],
 [1906,333,848,0,'远大江湾','Yuanda Riverside'],
 [1907,-1275,-4617,1,'交子大道','Jiaozi Ave'],
 [1908,-907,-7666,2,'城南街口','South Chengdu'],
 [1909,352,-10218,1,'川大望江','Wangjiang'],
 [1910,-2416,-11438,2,'锦里','Jinli'],
 [1911,-1723,-12609,0,'少城','Shaocheng'],
 [1912,50,-12626,0,'春熙路','Chunxi Rd'],
 [1913,-1867,-13482,1,'宽窄巷子','Kuanzhai'],
 [1914,1926,-13350,2,'熊猫塔','Panda Tower'],
 [1915,-187,-16963,0,'火车北站','North Station'],
 [1916,2782,-18980,2,'动物园','Zoo'],
 [1917,-497,5151,1,'海昌路','Haichang Rd'],
 [1918,-46,14937,2,'兴隆湖','Xinglong Lake'],
 [1919,19647,-1384,2,'龙泉山脚','Longquan Foothills'],
 [1920,-7023,-1805,2,'川大江安','Jiang’an'],
 [1921,-122,513,1,'竹岛公园','Zhudao Park'],
 [1922,472,-1634,0,'江滩公园','River Beach Park']
];
const restaurants=[
 [1900,594,'蜀大侠火锅 · 新希望国际','Shu Daxia · New Hope'],
 [1901,596,'园里火锅 · 远大 B 馆','Yuanli · Yuanda B'],
 [1902,599,'椒香城门口火锅 · 英郡','Jiaoxiang · Yingjun']
];
const venues=[],settings=[];
const soundPiece=o=>!!o&&!o.dead&&!o.falling;
const live=p=>soundPiece(p.o)&&soundPiece(p.top)&&soundPiece(p.base);
const available=v=>v.stops.some(live);
const sites=()=>venues.filter(available).map(v=>v.info);
function venue(id,name,en,shop,x,z,yaw,picnic=false){
 const v={info:{id,name,en,shop,x,z,picnic},yaw,stops:[]};
 venues.push(v);return v
}
function seat(v,o,top,base,a){
 if(!o||!top||!base)return;
 const p={
   site:v,kind:'hotpot',o,top,base,x:top.x,z:top.z,y:top.y+top.h*.5+.145,a,seatOffset:0,seatY:max(.018,o.y+o.h*.5-.467),
   reach:v.info.shop?2.68:2.48,
   get title(){return v.info.shop?lang('堂食火锅','Hotpot restaurant'):v.info.picnic?lang('街坊自带锅','Picnic pot'):lang('街边小火锅','Street hotpot')}
 };
 v.stops.push(p);settings.push(p)
}
function room([id,brand,name,en],b=houses.find(h=>h.kind==='shopfront'&&h.brand===brand)){
 if(!b)return;
 const [x,z]=worldPair(b,0,4.9),v=venue(id,name,en,true,x,z,-b.rot);
 // Tie each pot to the physical plate, leg and aisle-side stool. No second
 // collision box or interactive seat remains after the room falls down.
 for(const side of [-1,1]){
   const at=(du,y)=>{
     const [u,w]=worldPair(b,du*side,-.4);
     return b.all.find(o=>o.type==='bench'&&abs(o.y-y)<.01&&abs(o.x-u)<.01&&abs(o.z-w)<.01)
   };
   seat(v,at(1.9,.26),at(2.95,.75),at(2.95,.35),b.rot+side*HPI)
 }
}
function cart([id,x,z,dir,name,en]){
 const a=dir*HPI,s=round(sin(a)),c=round(cos(a)),C=abs(c),S=abs(s);
 const v=venue(id,'小火锅 · '+name,en+' · Street hotpot',false,x+2.15*s,z+2.15*c,-a);
 const plum=0x732729,red=0xcd3925,gold=0xffbc55,pine=0x22554d,wood=0x834638;
 const q=anchor(null,'bench',x,.415,z,2.26*C+1.06*S,.83,2.26*S+1.06*C,wood);
 q.fracture='wood';
 const put=(u,y,t,w,h,d,color,tex=0,group=stat,turn=0)=>
    form(q,x+c*u+s*t,y,z-s*u+c*t,w,h,d,color,tex,a+turn,0,0,1,1,1,group);
 put(0,.415,0,2.08,.67,.92,pine);
 put(0,.78,0,2.26,.1,1.06,wood,51);
 put(0,.731,0,2.25,.039,1.063,gold,5);
 put(0,.396,.47,1.93,.459,.04,plum);
 for(const i of [-1,1]){
   put(.88*i,.092,.04,.17,.184,.84,0x3f2e2b);
   put(i*1.024,1.469,-.385,.071,1.84,.074,wood,51);
   put(i*.868,1.906,.27,.269,.381,.269,0xff5728,7,pillars);
   for(const n of [-1,1])put(i*.868,1.906+n*.19,.27,.191,.045,.191,gold,5,pillars);
   put(i*.868,1.664,.27,.056,.151,.056,red);
   put(i*.868,2.186,.27,.022,.19,.022,wood)
 }
 put(0,2.313,0,2.596,.111,1.463,plum);
 for(let k=-4;k<=4;k++){
   const col=k%2?0xffdda3:red;
   put(k*.282,2.384,0,.282,.045,1.467,col);
   put(k*.282,2.2,.674,.282,.169,.083,col)
 }
 put(0,2.48,0,2.21,.075,.61,red);
 // Menu panel, front and back. The visible text is attached to this cart.
 put(0,1.675,-.406,1.97,.665,.113,plum);
 for(const i of [-1,1])put(0,1.675+i*.301,-.406,1.965,.024,.12,gold,7);
 seat(v,stoolAt(x+s*.95,z+c*.95,red,wood),q,q,a+PI)
}
// Pre-surveyed public lawns and entrances. The picnic uses a folding stove,
// tea flask and a second stool for the neighbour who brought the kit.
const picnics=[
 [1923,-142,-374,3,'桂龙公园','Guilong Park'],
 [1924,-1808,-12862,3,'人民公园','People’s Park'],
 [1925,16,11000,0,'天府公园','Tianfu Park']
];
function stoolAt(x,z,red,wood){
 const stool=anchor(null,'bench',x,.245,z,.456,.49,.456,red);
 stool.fracture='wood';
 const leg=(u,y,t,w,h,d,color)=>form(stool,x+u,y,z+t,w,h,d,color,51);
 leg(0,.445,0,.456,.09,.456,red);
 for(const i of [-1,1])for(const j of [-1,1])leg(i*.156,.21,j*.156,.065,.42,.065,wood);
 return stool
}
function picnic([id,x,z,dir,name,en]){
 const a=dir*HPI,s=round(sin(a)),c=round(cos(a)),C=abs(c),S=abs(s);
 const v=venue(id,'街坊自带锅 · '+name,en+' · Picnic pot',false,x+2.15*s,z+2.15*c,-a,true);
 const wood=0x805336,green=0x2c665e,red=0xa43326,linen=0xffe8af;
 const q=anchor(null,'bench',x,.362,z,1.74*C+.98*S,.724,1.74*S+.98*C,wood);
 q.fracture='wood';
 const put=(u,y,t,w,h,d,color,tex=0,group=stat,roll=0)=>
    form(q,x+c*u+s*t,y,z-s*u+c*t,w,h,d,color,tex,a,0,roll,1,1,1,group);
 put(0,.009,0,2.21,.012,2.69,green);
 for(const side of [-1,1]){
   put(side*.98,.016,0,.066,.004,2.67,linen);
   put(0,.017,side*1.226,2.17,.004,.044,linen);
   for(const j of [-1,1])put(side*.43,.338,j*.344,.056,.967,.063,0xa9ad9d,5,stat,j*.82)
 }
 for(let i=-5;i<=5;i++)put(i*.157,.683,0,.154,.082,.976,i%2?0xb5753c:0xca904f,51);
 put(0,.614,0,1.527,.061,.846,green);
 put(0,.751,0,.688,.054,.563,red);
 put(.271,.788,.257,.074,.06,.04,0x282227);
 put(-.633,.883,-.216,.148,.318,.148,green,5,pillars);
 put(-.633,1.059,-.216,.118,.046,.118,linen,5,pillars);
 put(.62,.78,-.231,.286,.112,.278,linen);
 for(let i=-1;i<=1;i++)put(.62+i*.079,.843,-.231,.063,.076,.197,i?red:0xffab7f);
 const mate=stoolAt(x-.967*s,z-.967*c,green,wood);
 v.friend={o:mate,person:{type:'citizen',id,x:mate.x,y:.006,z:mate.z,a:a%TAU,ground:true,
   courtSit:true,palette:id%2?green:red,skin:0xf0ad7e,hair:0x2e2425,pants:0x273243,
   variant:id%6,step:0,speed:0,wave:0,tilt:0,look:0}};
 seat(v,stoolAt(x+s*.95,z+c*.95,red,wood),q,q,a+PI)
}
// Each neighbourhood draws a ground-floor unit from three vetted, occupied
// building fronts. Use a local seed so streaming, cars, live damage and the
// global generator cannot move an address or perturb later traffic.
const leases=[
 [1926,594,'蜀大侠火锅','Shu Daxia',[
   ['AFC 中航国际广场 · A','AFC A'],['金融城 8 号 · 东翼','Financial City 8 East'],['中海国际中心 · B','COOC B']]],
 [1927,596,'园里火锅','Yuanli',[
   ['金融城东 · 园区 · 1 栋','East Finance Park 1',0,-6],['交子金融博览大厦 · 3 栋','Jiaozi Expo 3',2],['嘉煜金融科技中心 · 1 栋','Jiayu Fintech 1',3,-12]]],
 [1928,599,'椒香城门口火锅','Jiaoxiang',[
   ['望江里一号 · 1 栋','Wangjiangli 1'],['望江里一号 · 3 栋','Wangjiangli 3'],['望江里一号 · 5 栋','Wangjiangli 5',1]]],
 [1929,594,'蜀大侠火锅','Shu Daxia',[
   ['蓝润置地广场 · T1','Lanrun T1'],['蓝润置地广场 · 2号楼','Lanrun 2'],['蓝润置地广场 · 4号楼','Lanrun 4']]],
 [1930,599,'椒香城门口火锅','Jiaoxiang',[
   ['花样年香年广场 T2','Xiangnian T2',1],['软件园 E5','Software Park E5',3],['航兴国际广场 · 2 栋','Hangxing Plaza 2']]]
];
function openRooms(){
 let seed=20261221;
 for(const [id,brand,cn,en,options] of leases){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const [hostName,block,face=0,shift=0]=options[floor(seed/4294967296*options.length)];
   const host=houses.find(b=>b.name===hostName);
   if(!host)continue;
   room([id,brand,cn+' · '+hostName,en+' · '+block],Storefronts.potRoom(host,face,shift,brand))
 }
}
function build(){
 for(const p of settings)if(p.sign)scene.remove(p.sign);
 venues.length=settings.length=0;
 for(const q of restaurants)room(q);
 for(const q of carts)cart(q);
 for(const q of picnics)picnic(q);
 openRooms()
}
function mount(extra){
 for(const v of venues){
   const q=v.info,title=()=>lang(q.name,q.en);
   const hint=()=>q.shop?lang('一楼进门，两边都能坐。涮毛肚或肥牛，别忘了调油碟。','Walk inside and face either table. Try tripe or beef with dipping sauce.'):
      q.picnic?lang('街坊带了小炉子，一起坐上野餐垫吃火锅。','Join a neighbour by the picnic stove.'):
      lang('找红白棚和小板凳，坐下涮毛肚或肥牛。','Find a red awning and a stool for tripe or beef.');
   const p=v.stops[0];if(!p)continue;
   const d=extra(q.id,'hotpot',title(),title(),q.shop?q.x+sin(v.yaw)*2:p.x,q.shop?q.z-cos(v.yaw)*2:p.z,q.x,q.z,hint(),()=>available(v));
   Object.defineProperties(d,{name:{get:title},short:{get:title},hint:{get:hint}});
   d.yaw=v.yaw;d.pitch=q.shop?-.08:-.28;
   d.shot=[q.x-sin(v.yaw)*4,q.z+cos(v.yaw)*4,2.52,d.x,d.z,1.53,58]
 }
}
function near(extend=0){
 if(!ready()||player.y>1.39||!player.ground)return null;
 let best=null,weight=-1e4;
 const x=player.x,z=player.z,dx=sin(player.a),dz=-cos(player.a);
 for(const p of settings){
   if(abs(x-p.x)>8||abs(z-p.z)>8||!live(p))continue;
   const u=p.x-x,v=p.z-z,d=hypot(u,v);
   if(d>=p.reach+extend||hypot(p.o.x-x,p.o.z-z)>2.1+extend)continue;
   const facing=(u*dx+v*dz)/max(.1,d),w=facing*2.25-d;
   if(w<=weight||facing<.34||!stationClear(p))continue;
   best=p;weight=w
 }
 return best
}
