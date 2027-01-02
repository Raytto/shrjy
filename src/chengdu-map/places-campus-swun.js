// Southwest Minzu University (Hangkonggang Campus) streaming districts.
const SWUN_FRAME=Object.freeze({x:-10075,z:-2565,a:-.218,c:Math.cos(-.218),s:Math.sin(-.218)});
const SWUN_BBOX=Object.freeze({u0:-605,u1:580,v0:-540,v1:335});
const SWUN_CORE_109=new Set([
 'l-308.-87.3e','l-307.-89.3o','l-306.-87.5u','l-306.-93.50','l-305.-92.18','l-305.-90.2j','l-305.-88.3u','l-305.-87.5v','l-305.-91.2e','l-305.-92.2o','l-304.-91.0d','l-304.-85.49','l-304.-88.3q','l-304.-87.24','l-308.-77.0l','l-308.-79.61','l-306.-78.1g','l-305.-82.43','l-304.-80.1e','l-304.-78.3y','l-304.-83.55','l-329.-86.32','l-328.-87.1n','l-328.-87.3t','l-327.-89.1m','l-326.-91.3k','l-325.-94.3m','l-324.-93.6e','l-324.-85.6z','l-324.-94.3h','l-323.-93.3s','l-332.-75.65','l-331.-72.41','l-331.-76.1m','l-330.-80.0x','l-330.-82.3g','l-329.-75.2p','l-328.-82.56','l-328.-82.19','l-323.-83.6z','l-323.-81.0h','l-323.-71.3x','l-323.-79.42','l-330.-67.50','l-327.-70.2z','l-326.-69.61','l-322.-86.0p','l-322.-85.4d','l-322.-94.1s','l-320.-92.0p','l-320.-86.1h','l-319.-85.2b','l-319.-94.3l','l-319.-93.46','l-319.-92.1a','l-319.-89.5p','l-318.-94.4q','l-318.-96.40','l-318.-87.0y','l-317.-91.0x','l-317.-92.0b','l-316.-93.6n','l-315.-92.6u','l-315.-89.2p','l-315.-87.60','l-315.-95.23','l-315.-85.2f','l-314.-96.5u','l-314.-89.0a','l-314.-91.1w','l-314.-93.4d','l-313.-89.4p','l-311.-90.2i','l-311.-88.5s','l-310.-86.2m','l-309.-91.2a','l-309.-88.2t','l-322.-78.5d','l-322.-76.6y','l-322.-75.3g','l-321.-83.29','l-321.-74.3q','l-321.-82.46','l-321.-72.10','l-320.-79.5y','l-320.-76.47','l-319.-75.4r','l-319.-74.09','l-319.-72.1j','l-319.-84.2p','l-319.-82.2h','l-317.-84.1k','l-317.-73.0j','l-317.-83.4x','l-314.-73.6w','l-313.-78.01','l-313.-76.1m','l-312.-84.10','l-312.-81.4h','l-311.-78.2f','l-311.-76.15','l-310.-84.4p','l-322.-70.2p','l-302.-82.11','l-301.-83.1d','l-300.-81.6i','l-299.-75.1p','l-299.-79.3g','l-298.-76.5i'
]);
const SWUN_RETIRED_KEYS=SWUN_CORE_109;
const SWUN_PERIMETER=[[-600,32],[-600,176],[-592,326],[-249,283],[97,275],[352,287],[575,315],[500,-15],[448,1],[435,-235],[416,-345],[385,-327],[304,-286],[172,-279],[134,-406],[190,-482],[4,-521],[-53,-458],[-195,-533],[-305,-380],[-495,-116],[-600,-57]];
const SWUN_WORLD=(u,v)=>[SWUN_FRAME.x+u*SWUN_FRAME.c-v*SWUN_FRAME.s,SWUN_FRAME.z+v*SWUN_FRAME.c+u*SWUN_FRAME.s];
const SWUN_ATLAS_POINTS=Object.freeze({southGate:SWUN_WORLD(225.7,298.5),tengfei:SWUN_WORLD(223.2,144),lake:SWUN_WORLD(-55.5,138.7),northLibrary:SWUN_WORLD(174,13),bozhi:SWUN_WORLD(196,-84),pond:SWUN_WORLD(74,-142),chunhui:SWUN_WORLD(225.7,-168),sports:SWUN_WORLD(-426.2,254.9)});
let swunModels=[],swunGroves=new Map(),swunPlanted=new Set(),swunRoadSegs=null;
function swunLocalOf(x,z){const dx=x-SWUN_FRAME.x,dz=z-SWUN_FRAME.z;return [dx*SWUN_FRAME.c+dz*SWUN_FRAME.s,-dx*SWUN_FRAME.s+dz*SWUN_FRAME.c]}
function swunClearForTree(u,v,X,Z){
 if(Math.hypot(u+368,Math.max(0,Math.abs(v-100)-42.2))<50.5)return false;
 if(Math.hypot(Math.max(0,Math.abs(u+273)-42.2),v+301)<50.5)return false;
 if(!swunRoadSegs&&typeof CDRoads!=='undefined'&&CDRoads.segments?.length)swunRoadSegs=CDRoads.segments.filter(s=>s.r&&s.r.id>=65000&&s.r.id<=65017);
 if(typeof SouthLakes!=='undefined'&&SouthLakes.has&&SouthLakes.has(X,Z))return false;
 if(swunRoadSegs)for(const s of swunRoadSegs){const dx=X-s.a[0],dz=Z-s.a[1],t=Math.max(0,Math.min(s.len,dx*s.co+dz*s.si));if(Math.hypot(X-(s.a[0]+s.co*t),Z-(s.a[1]+s.si*t))<(s.r.width||5.2)*.5+1.8)return false}
 return true
}
function swunInPoly(u,v,poly){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [xi,yi]=poly[i],[xj,yj]=poly[j];if((yi>v)!==(yj>v)&&u<(xj-xi)*(v-yi)/(yj-yi)+xi)inside=!inside}return inside}
function swunDetailReserve(x,z,r){const [u,v]=swunLocalOf(x,z);if(u>=185-r&&u<=266+r&&v>=274-r&&v<=352+r)return true;if(u<SWUN_BBOX.u0-r||u>SWUN_BBOX.u1+r||v<SWUN_BBOX.v0-r||v>SWUN_BBOX.v1+r)return false;return swunInPoly(u,v,SWUN_PERIMETER)}
function swunReplaced(key){return SWUN_RETIRED_KEYS.has(key)}
function swunDistrict(code,title,cu,cv,w,d,h,fn){
 return (function*(){
  const [X,Z]=SWUN_WORLD(cu,cv),near=Math.ceil((Math.hypot(w,d)*.5+140)/5)*5,far=Math.ceil((Math.hypot(w,d)*.5+1320)/5)*5;
  place(2100,'西南民族大学航空港 · '+title,X,Z,w,d,SWUN_FRAME.a,h,near,far);
  const site=model;site.infill=true;site.paved=true;
  site.detailReserve=(x,z,r)=>swunDetailReserve(x,z,r);
  site.swun={code,title,cu,cv,w,d,h,grounds:[],paths:[],ponds:[],tracks:[],buildings:[],outlines:[],trees:0,football:null};
  const at=(u,v)=>[u-cu,v-cv],frame=(u,v,yaw=0)=>campusFrame(...at(u,v),yaw);
  const unit=(estateKey,build,outline,walkable=false)=>{
   segment(estateKey,build);const lot=plots.get(estateKey)?.lots?.[0];if(!lot)return null;
   if(outline){site.swun.outlines.push([lot,outline.map(([u,v])=>at(u,v)),!!walkable]);return lot}
   const seen=[];
   for(const o of lot.bounds||[]){if(!o.roof&&o.top<3||o.w*o.d<8)continue;const a=Math.atan2(o.t,o.c);if(seen.some(p=>Math.abs(o.x-p.x)+Math.abs(o.z-p.z)<.6&&p.w>=o.w-.5&&p.d>=o.d-.5&&Math.abs(a-p.a)<.04))continue;seen.push({x:o.x,z:o.z,w:o.w,d:o.d,a});site.swun.buildings.push([lot,o.x,o.z,o.w*2,o.d*2,a,!!walkable])}
   return lot
  };
  const addGround=(u,v,w0,d0,tone=SWUN_PAL.green,a=0)=>{patch(...at(u,v),w0,d0,.056,tone,10,a);site.swun.grounds.push([...at(u,v),w0,d0,a,tone,'lawn'])};
  const addPath=(u,v,U,V,width=3.6,tone=0xc7bfb0)=>{const a=Math.atan2(V-v,U-u),len=Math.hypot(U-u,V-v);patch(...at((u+U)/2,(v+V)/2),len,width,.07,tone,7,a);site.swun.paths.push([...at((u+U)/2,(v+V)/2),len,width,a,tone])};
  const addPond=(u,v,w0,d0,a=0)=>{patch(...at(u,v),w0,d0,.03,SWUN_PAL.water,5,a);site.swun.ponds.push([...at(u,v),w0,d0,a])};
  const addTrack=(u,v,w0,d0,a=0)=>{site.swun.tracks.push([...at(u,v),w0,d0,a])};
  const football=(u,v,len,wid,tag,yaw=0)=>{const c=Math.cos(yaw),s=Math.sin(yaw),[a,b]=SWUN_WORLD(u-len*.5*c,v-len*.5*s),[A,B]=SWUN_WORLD(u+len*.5*c,v+len*.5*s);site.swun.football={ends:[{x:a,z:b,s:1},{x:A,z:B,s:1}],width:wid,tag,turf:.08}};
  const plant=(u,v,height=12,kind=0)=>{const [X,Z]=SWUN_WORLD(u,v);if(!swunClearForTree(u,v,X,Z))return;const i=Math.round(X/2.1),j=Math.round(Z/2.1),key=i*65536+j;if(swunPlanted.has(key))return;swunPlanted.add(key);const side=260,U=Math.floor(X/side)*side+side/2,V=Math.floor(Z/side)*side+side/2,gkey=U+','+V;if(!swunGroves.has(gkey))swunGroves.set(gkey,{U,V,trees:[]});swunGroves.get(gkey).trees.push([X-U,Z-V,height,kind]);site.swun.trees++};
  const row=(u,v,U,V,gap=10,height=13,kind=0,jitter=.55)=>{const n=Math.max(1,Math.round(Math.hypot(U-u,V-v)/gap));for(let i=0;i<=n;i++){const t=i/n;plant(u+(U-u)*t+Math.cos(u*.21+i*12.81+v)*jitter,v+(V-v)*t+Math.sin(v*.85-i*6.81)*jitter,height,kind)}};
  const stop=(id,name,short,hint,en,shortEn,height,u,v,shot,aliases=[])=>{if(typeof mark!=='function')return;const [su,sv,sy,tu,tv,ty,fov]=shot,[su0,sv0]=at(su,sv),[tu0,tv0]=at(tu,tv),view=[su0,sv0,sy,tu0,ty,tv0,fov];mark(id,name,short,hint,height,...at(u,v),view,.1,0,...at(u,v));const d=marks.at(-1);if(d){d.id=id;d.yaw=Math.atan2(d.shot[3]-d.shot[0],d.shot[1]-d.shot[4]);d.swun=true;d.aliases=[name,short,en,shortEn,'SMU','Southwest Minzu University',...aliases];Object.defineProperties(d,{name:{get:()=>globalThis.window?.parkLanguage?.en?en:name},short:{get:()=>globalThis.window?.parkLanguage?.en?shortEn:short},hint:{get:()=>globalThis.window?.parkLanguage?.en&&typeof UI!=='undefined'?(UI.swunText?UI.swunText(hint):UI.text(hint)):hint}})}};
  const ctx={cu,cv,at,frame,unit,lawn:addGround,plaza:(u,v,w0,d0,a=0,tone=0xc8c4b8)=>{patch(...at(u,v),w0,d0,.069,tone,7,a);site.swun.grounds.push([...at(u,v),w0,d0,a,tone,'plaza'])},walk:addPath,pond:addPond,track:addTrack,football,plant,row,stop};
  if(fn){const res=fn(ctx);if(res&&typeof res[Symbol.iterator]==='function')yield*res}
  return site
 })()
}
const SWUN_EVERGREEN=[
 [0x2f4733,0x415f3d,0x567647,0x6c8a56],
 [0x354d38,0x496641,0x5e7d4e,0x73915c],
 [0x2a4437,0x3c5c4a,0x4f7156,0x648668],
 [0x3a5239,0x4f6d43,0x658451,0x7a9660]
];
const SWUN_PINE=[
 [0x253e34,0x365747,0x486a52,0x5d8064],
 [0x294439,0x3b5d4c,0x4e7159,0x62856a]
];
const SWUN_GINKGO=[
 [0x5e5332,0x847438,0xa6944b,0xbfa95c],
 [0x6e542c,0x967536,0xb89244,0xcda756],
 [0x765630,0x9c7238,0xba8b46,0xcca059],
 [0x585c37,0x787d3e,0x99994a,0xb4ad5a]
];
function* swunCanopy(){
 const side=260;
 for(const {U,V,trees} of swunGroves.values()){
  place(2101,'西南民族大学航空港 · 林荫',U,V,side+19,side+19,0,26,240,1285);model.infill=true;model.paved=true;model.ginkgos=[];
  for(let i=0;i<trees.length;i++){
   const t=trees[i],X=U+t[0],Z=V+t[1],[u,v]=swunLocalOf(X,Z);
   if(!swunClearForTree(u,v,X,Z))continue;
   const h=Math.abs(Math.floor(Math.sin(X*.37+Z*.29)*1e4));
   let pal;
   if(t[3]===3||t[3]===4){model.ginkgos.push([X,Z]);pal=SWUN_GINKGO[h%SWUN_GINKGO.length]}
   else if(t[3]===2)pal=SWUN_PINE[h%SWUN_PINE.length];
   else pal=SWUN_EVERGREEN[h%SWUN_EVERGREEN.length];
   forestTree(...t,pal);
   if((i+1)%48===0)yield
  }
  swunModels.push(model);yield
 }
 swunGroves.clear();swunPlanted.clear()
}
function swunDrawMap(g,x,z,rx,rz,alpha,shellTone){if(alpha<=0)return;const graded=shellTone&&typeof AtlasAreas!=='undefined'&&shellTone===AtlasAreas.detailed,insideTone=graded?(AtlasAreas.palette?.[3]||'#ffbb78'):null;for(const site of swunModels){const s=site.swun;if(!s||Math.abs(x-site.x)>rx+site.rx||Math.abs(z-site.z)>rz+site.rz)continue;g.save();g.globalAlpha*=alpha;g.translate(site.x,site.z);g.rotate(site.angle);const rect=(row,color)=>{for(const [a,b,w0,d0,ang] of row||[]){g.save();g.translate(a,b);g.rotate(ang||0);g.fillStyle=color;g.fillRect(-w0/2,-d0/2,w0,d0);g.restore()}};for(const [a,b,w0,d0,ang,,kind] of s.grounds||[]){g.save();g.translate(a,b);g.rotate(ang||0);g.fillStyle=kind==='plaza'?'#c6b8a5':'#5c8551';g.fillRect(-w0/2,-d0/2,w0,d0);g.restore()}rect(s.paths,'#c9c8c2');rect(s.ponds,'#2c7da0');for(const [a,b,w0,d0,ang] of s.tracks||[]){const r=(w0*.5)-4.88,l=Math.max(0,(d0-w0)*.5);g.save();g.translate(a,b);g.rotate(ang||0);g.beginPath();g.arc(0,-l,r,Math.PI,Math.PI*2);g.arc(0,l,r,0,Math.PI);g.closePath();g.fillStyle='#529968';g.fill();g.lineWidth=9.76;g.strokeStyle='#b35d48';g.stroke();g.restore()}for(const [owner,a,b,w0,d0,ang,walkable] of s.buildings||[]){if(owner?.down||owner?.parcel?.down)continue;g.save();g.translate(a,b);g.rotate(ang||0);g.fillStyle=walkable&&insideTone?insideTone:shellTone||'#b8684e';g.fillRect(-w0/2,-d0/2,w0,d0);g.restore()}for(const [owner,points,walkable] of s.outlines||[]){if(owner?.down||owner?.parcel?.down)continue;g.beginPath();points.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fillStyle=walkable&&insideTone?insideTone:shellTone||'#b8684e';g.fill()}g.restore()}}
function* swunSections(){
 swunModels=[];swunGroves.clear();swunPlanted.clear();swunRoadSegs=null;
 const byCode={};
 const districts=[['D1','南门与中轴礼堂区',220,190,150,250,34,swunD1SouthAxis],['D2','东南艺术与艺韵宿舍',427.5,145,265,310,28,swunD2EastArts],['D3','中南湖教与南宿舍食堂',-65,137.5,420,275,26,swunD3SouthCentral],['D4','西南体育馆与敬文南',-440,152.5,320,365,26,swunD4SwSports],['D5','民大路北馆与北行政博知',125,-31,220,158,34,swunD5NorthCore],['D6','东北四博与电信学院',295,-196.5,280,297,46,swunD6NeAcademic],['D7','西北运动与敬文北',-317.5,-252.5,395,415,26,swunD7NwSports],['D8','北区宿舍映月潭五六食堂',-57.5,-193,425,290,26,swunD8NorthDorms],['D9','北区教职工社区',-27.5,-410,435,240,46,swunD9NorthFaculty]];
 for(const [code,title,cu,cv,w,d,h,fn] of districts){const site=yield* swunDistrict(code,title,cu,cv,w,d,h,fn);byCode[code]=site;swunModels.push(site);yield}
 if(typeof swunMarks==='function')swunMarks(byCode);
 yield* swunCanopy();yield
}
const sections=swunSections,replaced=swunReplaced,drawMap=swunDrawMap,walkLinks=swunWalkLinks;
function swunWalkLinks(){const line=(name,points)=>{const out=points.map(([u,v,y=0])=>{const [x,z]=SWUN_WORLD(u,v);return [x,z,y]});out.name=name;out.searchable=out.slice();return out};return [line('南大门—腾飞广场—南馆',[[225.7,298.5],[223.2,274],[223.2,238],[223.2,194],[223.2,144,.9]]),line('银杏大道中轴',[[-160,62.7],[-71,62.7],[13,62.7],[82.1,62.7],[155,62.7],[224,62.7]]),line('梦云湖三桥—银杏大道',[[-55.5,138.7],[-5.5,138.7],[13,138.7],[13,62.7]])]}
