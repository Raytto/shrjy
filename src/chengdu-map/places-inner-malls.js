// Real retail plots. Coordinates are WGS84 building frames projected by
// CDData. Halls are inset from the measured outline to retain the old shops
// and the paved edge of both ring roads. See tests/inner-malls.md.
const replaceLots=new Set([
 'l-93.-559.3u','l-38.-212.5q','l-2.-503.3l','l61.-277.3w','l-12.-496.0s',
 'l109.-440.6x','l-18.-429.11','l93.-460.5y','l101.-463.1h','l-165.-423.3v','l-162.-364.1t'
]);
const catalogue=[
 [120,'凯德广场 · 金牛','金牛凯德','交大路 · 双馆连廊',-2923.8,-17909,-33.9,267,386,
  '凯德广场','capita',0xe3ddd1,0x247d9a,0x5a8491,['凯德金牛','凯德广场金牛店','金牛凯德广场','交大路凯德','交大路183号','CapitaMall Jinniu'],
  [[-50,73,89,145,5,3,0],[-36,-58,98,106,5,3,0]]],
 [121,'凯德广场 · 新南','新南凯德','盛和一路 · 六层中庭',-1204.3,-6776.7,1.8,123,187,
  '凯德广场','capita',0xd8c8b1,0x316e93,0x648391,['凯德新南','凯德广场新南店','新南凯德广场','盛和一路99号','CapitaMall Xinnan'],
  [[0,0,79,140,6,2,0]]],
 [122,'成都万象城','万象城','双庆路 · 东二环三馆',3778.3,-11907.7,17.2,349,558,
  '成都万象城','mix',0xb79465,0xefbf63,0x426276,['万象城A馆','万象城B馆','万象城C馆','华润万象城','万象城','mixc','Chengdu MixC'],
  [[-43,-43,89,138,6,3,0],[99,-33,61,104,5,3,0],[94,132,84,74,5,3,0]]],
 [123,'金牛万达广场','金牛万达','一环路北三段 · 南侧主入口',-62.8,-16082,21,309,256,
  '万达广场','north',0xb8c6d5,0x9a3630,0x556782,['万达广场成都金牛店','金牛万达购物中心','万达金牛','成都金牛万达','Jinniu Wanda Plaza'],
  [[55,54,147,81,6,0,0],[-82,-8,65,152,5,3,-19]]],
 [124,'锦华万达广场','锦华万达','二环路东五段 · 红色斜纹外墙',1968,-8899.1,-4.8,400,400,
  '万达广场','woven',0x41505f,0xc23831,0x43677d,['万达广场成都锦华店','锦江万达','万达锦华','成都锦华万达','Jinhua Wanda Plaza'],
  [[-42,102,62,58,5,3,0],[28,31,96,28,5,2,-44]]],
 [125,'龙湖上城天街','上城天街','一环路北二段 · 双层挑檐',-364.1,-15835,3.7,238,235,
  '上城天街','roof',0xd4b795,0x465456,0x4f6770,['龙湖成都上城天街','上城天街','金牛龙湖','龙湖天街','Longfor Shangcheng Paradise Walk'],
  [[-26,-58,118,63,5,2,0],[41,18,60,75,5,1,0]]],
 [126,'成都成华 SM 广场','成华 SM','二环路东二段 · 圆弧玻璃门廊',3522.4,-14079.6,-20.1,164,318,
  'SM 广场','sm',0xd8d5cc,0x283e92,0x547177,['SM广场','成都SM广场','成华SM','smcity','SM购物广场','Chengdu SM City'],
  [[0,0,109,234,5,1,0]]],
 [127,'成都富力广场','富力广场','顺城大街 · 橙色门框',-562.7,-13725.7,-1.1,161,273,
  '成都富力广场','frame',0x777574,0xc36631,0x777d82,['富力天汇','富力广场','顺城大街','富力中心','Chengdu R&F Plaza'],
  [[0,-20,110,178,5,1,0]]],
 [128,'成都印象城','印象城','建设北路 · 粉色折面灯箱',3007.1,-14699.4,-17.3,276,121,
  '印象城','pink',0xb59b86,0xc54f73,0x666a71,['成都印象城','建设路印象城','印力成都印象城','Chengdu InCity'],
  [[3,-2,194,67,5,2,0]]],
 [129,'龙湖 · 三千集','三千集','建设路商圈 · 玻璃中庭',3265.2,-14785.6,-20.1,127,122,
  '龙湖三千集','gold',0x847262,0xf1bb68,0x47606c,['龙湖三千集','三千集','龙湖天街三千集','三千集天街','Longfor Sanqianji'],
  [[0,0,82,76,5,2,0]]],
 [136,'仁和春天百货 · 光华店','仁和春天','光华村街 · 二环路西二段',-5259,-13521.5,-0.9,226,242,
  '仁和春天','sun',0xc99e5c,0x614530,0x687170,['茂业仁和春天百货','光华店','仁和春天光华店','仁和光华','Renhe Spring Guanghua'],
  [[-19,48,107,56,7,0,0],[66,-32,23,92,6,1,0]]],
 [137,'伊藤洋华堂 · 双楠店','双楠伊藤','二环路西一段 · 浅色百货大楼',-5164.2,-11644,-0.2,130,137,
  '伊藤洋华堂','ito',0xe0cfb5,0xb02d3e,0x4c6266,['双楠店','伊藤双楠','伊藤洋华堂双楠店','Ito Yokado','Ito Yokado Shuangnan'],
  [[0,0,87,94,5,1,0]]]
];
const locations=[],plotsUsed=[];
function replaced(key,b){
 return replaceLots.has(key)||!!b&&b.x> -5500&&b.x<4200&&b.z< -6500&&b.z> -18300&&mallInteriors.overlap(plotsUsed,b)
}
function storefront(u,v,w,d,orientation,side){
 const a=orientation-side*half,c=cos(a),s=sin(a);
 const along=side%2?d:w,toward=(side%2?w:d)*.5;
 const at=(x,offset)=>[u+x*c-(toward+offset)*s,v+x*s+(toward+offset)*c];
 return {a,c,s,along,at}
}
function address(site,x,z,w,d,a){
 const [X,Z]=world(x,z),A=a+site.angle;
 const plot={x:X,z:Z,c:cos(A),s:sin(A),w:w*.5+1.4,d:d*.5+1.4,r:w*.5+d*.5+3};
 site.envelopes.push(plot);plotsUsed.push(plot)
}
function reserve(site){
 site.infill=true;site.envelopes=[];site.retail=[];
 site.detailReserve=(x,z,r)=>site.envelopes.some(p=>{
   const u=x-p.x,v=z-p.z;
   return abs(u*p.c+v*p.s)<p.w+r&&abs(v*p.c-u*p.s)<p.d+r
 });
 locations.push(site)
}
// Traced clearance to the first mapped road or retained shop along each
// front. Never carpet the whole cadastral parcel with a single plane.
const aprons={120:[17,11],121:[18],122:[16,13,19],123:[13,5],124:[16,16],125:[12,6],
              126:[8],127:[18],128:[15],129:[11],136:[18,18],137:[8]};
function forecourt(front,n,portal){
 const {a,at,along}=front,w=along*.677;
 const slab=(u,v,l,d,h,c,m=0)=>schools.patch(...at(u,v),l,d,h,c,m,a);
 slab(0,n*.5,w,n-.08,.041,0xc2b5a1,paver);
 slab(0,n*.5,portal+3.91,n-.06,.049,0x988776,paver);
 for(const q of [-1,1]){
   slab(q*(portal*.5+.34),n*.5,.23,n-.06,.058,0x534c41);
   slab(q*(w*.5-.384),n*.5,.62,n-.08,.055,0x766e61,paver)
 }
 fine(()=>{
   for(let i=1;i<n/2.7;i++){
     const v=i*2.7;
     slab(0,v,portal+.25,.14,.071,0xcec1ae);
     for(const q of [-1,1])slab(q*(portal*.5+1.38),v,.49,.49,.066,0xffe4a6,light)
   }
 })
}
function* sections(){
 for(const [zone,name,short,hint,X,Z,orientation,W,D,label,type,wall,accent,tint,aliases,halls] of catalogue){
   const maxY=zone===123?123:zone===127?112:zone===129?85:zone===122?105:44;
   place(zone,name,X,Z,W,D,orientation*PI/180,maxY,296,1960);
   reserve(model);
   for(let j=0;j<halls.length;j++){
     const [x,z,w,d,n,side,angle]=halls[j],a=angle*PI/180,step=5.12;
     const H=n*step,front=storefront(x,z,w,d,a,side);
     const {at,along}=front,portal=min(9.2,along*.267);
     const key='a'+(zone*100+j+1);
     if(!j){
       const [u,v]=at(0,8.3),[tx,tz]=at(0,0);
       // Stay on this side of Jiaoda Road's old apartment buildings
       // and the BRT viaduct along the MixC's public entrance.
       const range=({120:38.7,121:45,122:23.4,123:34.6,124:36,125:18.3,
         126:17.7,127:24.5,128:36.2,129:13.2,136:28,137:26.2})[zone];
       const [cx,cz]=at(-range*.257,range);
       const angle=zone===126||zone===129?74:62;
       const eye=zone===129?3.8:min(H*.68,range*.52);
       const target=zone===129?8.57:zone===128?H*.56:H*.46;
       mark(zone,name,short,hint,H*.718,u,v,[cx,cz,eye,tx,target,tz,angle],.24,0,x,z);
       marks[marks.length-1].aliases=aliases
     }
     address(model,x,z,w,d,a);
     // A small footprint under each real entrance, including secondary
     // wings. Do not reserve or pave a rectangle across a neighbouring road.
     const [p,q]=at(0,4.4);
     address(model,p,q,portal+4.3,8.8,front.a);
     forecourt(front,aprons[zone][j],portal);
     section(()=>{
       mallInteriors.space(x,z,w,d,{a,levels:n,step,portal,skin:false,tint,trim:wall,roof:0x8a847b});
       elevation(x,z,w,d,a,n,H,side,label,type,wall,accent,tint,portal,j);
       if(zone===120&&!j){
         block(-43,-2.25,25.5,6.03,4.25,4.54,0x5f8393,mirrorGlass);
         for(let k=-2;k<=2;k++)box(-43+k*5.51,-2.25,.15,6.11,4.18,4.66,0xb2bbb9);
         schools.patch(-43,-2.25,26,5.54,.075,0xcebda7,paver)
       }
     },key);
     model.retail.push({x,z,w,d,a,key});yield
   }
 }
}
function drawMap(g,x,z,rx,rz,alpha){
 if(alpha<=0)return;
 for(const site of locations){
   if(abs(site.x-x)>rx+site.rx||abs(site.z-z)>rz+site.rz)continue;
   g.save();g.globalAlpha*=alpha;g.translate(site.x,site.z);g.rotate(site.angle);
   for(const h of site.retail){
     if(plots.get(h.key)?.lots[0]?.down)continue;
     g.save();g.translate(h.x,h.z);g.rotate(h.a);
     g.fillStyle='#b09b8a';g.fillRect(-h.w*.5,-h.d*.5,h.w,h.d);
     g.fillStyle='#94b6c5';g.fillRect(-h.w*.129,-h.d*.129,h.w*.258,h.d*.258);
     g.restore()
   }
   g.restore()
 }
}
