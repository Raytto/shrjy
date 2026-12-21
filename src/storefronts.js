// POI addresses and placement accuracy are documented in STOREFRONTS.md.
// One atlas tile per brand. No image downloads, no sign sprites in world space.
const Storefronts=(()=>{
 const labels=[
  ['7-ELEVEN','24h','#fcfbec','#076750','#ef6429','#d72d39'],
  ['红 旗 连 锁','HONGQI CHAIN','#ba1829','#fff1ca','#f5c14f','#ffebe1'],
  ['LAWSON','罗 森','#147ac6','#ffffff','#fefcf2','#2e5eab'],
  ['FamilyMart','全 家','#f6fcff','#1c58ae','#3aa04a','#144fa9'],
  ['蜀 大 侠','成 都 火 锅','#281c1d','#f7ca75','#b02c24','#d89c5b'],
  ['悦 百 味','品 质 川 菜','#173e35','#f6d9a1','#cc9b5e','#c2593d'],
  ['园 里 火 锅','园 林 · 川 味','#48221c','#fae6bf','#d4532c','#dcbc7d'],
  ['舌 尖 牧 牛','鲜 切 牛 肉','#922f24','#ffedc8','#ed912b','#efc47e'],
  ['芳 邻 超 市','便 民 生 活','#d43824','#fffad9','#efc562','#ede0b4'],
  ['椒香城门口','老 火 锅','#ab2518','#f6cf71','#efbc5b','#4e1d19'],
  ['STARBUCKS','星 巴 克','#00533e','#fffaf1','#9bbb94','#f2d8ad'],
  ['锦江小吃','钟 水 饺    /    甜 水 面','#652f21','#ffe7a3','#d07335','#f1c96f'],
  ['锦 城 珠 宝','CHENGDU   /   JEWELS','#19373a','#f9e5b6','#d2b492','#287979'],
  ['光 影 书 店','PAPER   /   SPACE','#584333','#ffecc5','#e3b277','#f8d593'],
  ['无 界 设 计','STUDIO    028','#242234','#f7f0f9','#aed3e6','#957a81'],
  ['K   大  道','B2     /     K   AVENUE','#43302b','#fff4d3','#f0bb79','#c59d77'],
  ['下沉广场   ↓','B1   •   B2     /     SKP','#39312b','#ffedc4','#e8b680','#dfaf89'],
  ['茶  与  花','TEA    &    BLOOM','#254435','#fff0cf','#b6bd7c','#ecb678']
 ];
 const panes=[];
 const catalog=[
   [590,-154,-49,-1,'软件园二期'],[591,-378,257,0,'天府软件园'],[590,-682,59,0,'软件园三期'],
   [592,-641,-12,1,'软件园 E1'],[591,-636,562,1,'美年广场'],[593,-270,-99,0,'软件园 C8'],
   [594,-894,-653,-1,'新希望国际'],[595,-473,1325,-1,'远大 B 馆'],[596,-474,1314,-1,'远大 B 馆'],
   [597,-473,1080,-1,'远大 A 馆'],[598,655,219,-1,'翡翠半岛'],[591,566,532,0,'青年城'],
   [599,-301,-1193,2,'英郡'],[600,-49,-131,2,'世纪城南路'],[601,-77,251,0,'锦江绿道']
 ];
 function skin(id,g){
   const label=labels[id-590];if(!label)return false;
   const [name,sub,bg,fg,a,b]=label;
   const fill=(c,y,h)=>{g.fillStyle=c;g.fillRect(0,y,512,h)};
   fill(bg,0,512);fill(a,10,31);fill(b,42,14);fill(b,460,19);fill(a,481,24);
   if(id===590){fill('#007359',438,34);fill('#e32527',53,25)}
   function line(t,y,w,h,c){
     g.save();g.font='900 92px "Microsoft YaHei UI",Arial,sans-serif';
     g.textAlign='center';g.textBaseline='middle';g.translate(256,y);
     g.scale(w/g.measureText(t).width,h/92);g.fillStyle=c;g.fillText(t,0,0);g.restore()
   }
   line(name,207,name.length>6?378:292,224,fg);line(sub,367,id===590?65:id===593?82:232,80,id===590?b:fg);
   return true
 }
 function shop(id,x,z,t,where){
   const label=labels[id-590],c=parseInt(label[2].slice(1),16),stripe=parseInt(label[4].slice(1),16),food=id>=594&&id!==598;
   const b=site(label[0].replaceAll(' ','')+' · '+where,x,z,9.2,4.6,4.16,1,t,'shopfront');
   const box=(type,u,y,v,w,h,d,color,tex=4,B=stat)=>{
     const a=blockAt(b,0,type,u,y,v,w,h,d,color,tex,0,1,1,1,B);
     if(type==='bench'){a.ow=w;a.od=d;a.oc=b.co;a.os=b.si}
     return a
   };
   const ink=food?0x513627:0x29424a;
   box('floor',0,.014,.68,9.36,.098,5.98,0xc3b7a7,48);
   box('floor',0,.022,3.825,9.38,.057,.39,ink,48);
   for(const s of [-1,1]){
     box('floor',s*2.3,3.79,0,4.605,.29,4.6,0x9a9787,48);
     box('wall',s*2.3,1.83,-2.12,4.6,3.66,.34,0xe5d7bf,48);
     box('wall',s*4.43,1.85,0,.34,3.7,4.33,c,0);
     box('core',s*4.38,1.85,2.06,.46,3.7,.46,ink);
     box('core',s*1.17,1.57,2.06,.13,3.14,.16,ink);
     const [X,Z]=worldPair(b,s*2.79,2.03);
     const win=anchor(b,'wall',X,1.707,Z,3.05*abs(b.co)+.044*abs(b.si),1.648,3.05*abs(b.si)+.044*abs(b.co),0x89bed2);
     panes.push(Members.glass({o:win,x:X,y:1.707,z:Z,w:3.05,h:1.648,a:b.rot,range:92}));
     b.left[0]=++b.counts[0];
     box('wall',s*2.79,.487,2.094,3.1,.85,.36,c,0);
     box('trim',s*2.79,1.25,2.24,3.13,.13,.12,stripe,0);
     box('trim',s*2.79,1.58,2.25,.097,1.79,.125,ink);
     box('trim',s*2.79,2.6,2.08,3.16,.3,.28,0xded5cb,48);
     if(food){
       box('bench',s*2.95,.75,-.4,1.46,.125,1.3,0xb88958,51);
       box('bench',s*2.95,.35,-.4,.28,.7,.28,ink);
       for(const l of [-1,1])box('bench',s*2.95+l*1.05,.26,-.4,.46,.52,.49,c,51);
       box('trim',s*3.98,2.34,2.5,.48,.69,.48,0xe94a25,7,greens);
       box('trim',s*3.98,1.91,2.5,.082,.25,.082,0xffb83c,7)
     }else{
       box('bench',s*2.53,.42,-.58,3.69,.84,.84,0xe3dcca,48);
       for(let j=0;j<4;j++){
         box('bench',s*2.23,.42+j*.56,-1.62,4.31,.072,.57,ink);
         for(let k=0;k<4;k++)box('trim',s*(.57+k*1.03),.65+j*.56,-1.62,.94,.36,.38,[c,stripe,0x9cc8ba,0xdc5630,0xffde8d][(j+k)%5],0)
       }
     }
   }
   const awning=box('trim',0,2.76,2.17,9.41,.17,1.25,ink);
   band(b,awning,0,2.65,2.71,9.36,.067,.142,0xffe4ab,7);
   boardAt(b,0,0,3.397,2.28,9.02,1.04,id,0,c);
   // Open double glass doors recessed against each reveal.
   for(const s of [-1,1]){
     const door=box('trim',s*1.052,1.369,1.527,.078,2.604,.999,0x8cbebe,6);
     Object.assign(door,{fracture:'glass',oriented:true});
     for(const d of [1.045,2.01])band(b,door,s*1.054,1.369,d,.098,2.607,.063,ink,4);
     band(b,door,s*.971,1.162,1.206,.068,.484,.063,0xffc16b,5)
   }
   b.brand=id;return b
 }
 // The survey points pick an occupied street face, not a detached kiosk.
 // Each entry names the existing block, its local face, the bay along it,
 // and the inset from the outside edge to the shop centre, in metres.
 const bays=[
   ['软件园 D2',3,-21.8,2.85],['天府软件园 C5',0,-6.49,2.55],
   ['软件园 E2',0,15.42,1.88],['软件园 E1',2,12.92,1.88],
   ['美年广场 · A 座',1,-1.48,1.88],['天府软件园 C8',0,-7.78,2.55],
   ['新希望国际 · B 座',3,19.4,1.88],['远大购物中心 · B馆',3,-23.79,3.66],
   ['远大购物中心 · B馆',3,-34.79,3.66],['远大购物中心 · A馆',3,14.31,2.1],
   ['翡翠半岛 · 1 栋',3,-.13,1.88],['嘉年华青年城 · 6 栋',0,.96,1.88],
   ['英郡 · 三期',2,5.12,1.88],['D1 · 青年 1 号',0,-8.8,1.88],
   ['软件园 D7',0,-14.86,1.88]
 ];
 function project(s,x,z){return [(x-s.x)*s.co-(z-s.z)*s.si,(x-s.x)*s.si+(z-s.z)*s.co]}
 function reserve(host,s,preserveIds=false){
   s.hostBlock=host;(host.shops??=[]).push(s);
   const [cx,cz]=project(host,s.x,s.z),turn=abs(s.si*host.co-s.co*host.si)>.5;
   s.bay=[cx,cz,(turn?s.d:s.w)+.08,(turn?s.w:s.d)+.08];
   (host.bridges??=[]).push({bridge:s,attachment:0});
   const tea=s.kind==='tea',W=tea?7.962:4.595,H=tea?4.86:3.936,D=tea?5.5:2.3;
   // Reserve the opening before dynamic rooms are populated. Only cut
   // overlapping facade rows. A wall spanning several storeys keeps the
   // solid lintel above the opening and the two neighbouring wall ends.
   const retired=new Set();
   for(const o of host.all.slice()){
     if(o.dead||!o.draw.length||o.y-o.h*.5>=H||o.y+o.h*.5<.17||
        o.type==='floor'||o.type==='core'||o.type==='step'||o.fixture)continue;
     const [u,v]=project(s,o.x,o.z),r=hypot(o.w,o.d)*.51;
     if(abs(u)>W+r+.7||abs(v)>D+r+1.6)continue;
     const rows=[];let clipped=false;
     for(const row of o.draw){
       const m=row.m.elements,[x,z]=project(s,m[12],m[14]),y=m[13];
       const du=i=>abs(m[i]*s.co-m[i+2]*s.si),dv=i=>abs(m[i]*s.si+m[i+2]*s.co);
       const w=du(0)+du(4)+du(8),d=dv(0)+dv(4)+dv(8),h=abs(m[1])+abs(m[5])+abs(m[9]);
       const lo=x-w/2,hi=x+w/2;
       if(lo>=W||hi<=-W||z+d/2<=-D||z-d/2>=D+1.62||y-h/2>=H||y+h/2<=.16){
         rows.push({row});continue
       }
       clipped=true;
       if(row.film||row.B!==stat||min(du(0),dv(0))>.12)continue;
       const crop=(l,r,b,t)=>{
         if(r-l>.024&&t-b>.024&&d>.001)rows.push({row,x:(l+r)/2,y:(b+t)/2,z,w:r-l,h:t-b,d})
       };
       crop(lo,min(-W,hi),y-h/2,y+h/2);
       crop(max(W,lo),hi,y-h/2,y+h/2);
       if(y+h/2>H)crop(max(lo,-W),min(hi,W),H,y+h/2)
     }
     if(!clipped)continue;
     const weight=hitTypes[o.type]||0;
     if(preserveIds&&rows.length){
       // A late shop keeps both sides of the opening under the original
       // facade address. Members tests these individual rectangles for
       // rays and collisions rather than the old solid spanning the door.
       setHidden(o);o.draw=[];o.dead=false;o.multi=o.oriented=true;
       for(const a of rows){
         const {row}=a;
         if(a.w){
           const [x,z]=worldPair(s,a.x,a.z);
           form(o,x,a.y,z,a.w,a.h,a.d,row.c,row.t,s.rot)
         }else{
           row.B.mesh.setMatrixAt(row.k,row.m);o.draw.push(row)
         }
       }
       continue
     }
     if(weight&&o.l<host.levels)host.left[o.l]=host.counts[o.l]=max(0,host.counts[o.l]-weight);
     setHidden(o);retired.add(o);
     for(const a of rows){
       const {row}=a;
       if(a.w){
         const [x,z]=worldPair(s,a.x,a.z);
         const type=row===o.draw[0]?o.type:'trim';
         const q=anchor(host,type,x,a.y,z,abs(s.co)*a.w+abs(s.si)*a.d,a.h,abs(s.si)*a.w+abs(s.co)*a.d,row.c,o.l,o.solid);
         form(q,x,a.y,z,a.w,a.h,a.d,row.c,row.t,s.rot);
         if(hitTypes[type]&&o.l<host.levels)host.left[o.l]=host.counts[o.l]+=hitTypes[type]
       }else{
         const m=row.m.elements,size=i=>abs(m[i])+abs(m[i+4])+abs(m[i+8]);
         const q=anchor(host,'trim',m[12],m[13],m[14],size(0),size(1),size(2),row.c,o.l,o.solid);
         row.B.mesh.setMatrixAt(row.k,row.m);q.draw.push(row);if(row.film)row.film.o=q
       }
     }
   }
   // The original 15 storefronts predate network addresses. New rooms are
   // appended after city generation and must leave each old member index
   // alone. Retired panels already have dead=true and no remaining weight.
   if(!preserveIds)host.all=host.all.filter(o=>!retired.has(o));
   // A recessed jamb and a load-bearing transom meet the uncut storey.
   const f=tea?-1:1,high=tea?5.12:host.kind==='campusWing'?3.892:host.kind==='campusCourt'?4.12:4.18;
   const top=tea?4.72:3.79;
   if(preserveIds){
     blockAt(s,0,'lintel',0,(top+high)/2,D-.43,W*2+.18,high-top,1.46,0x485159,48);
     return
   }
   const [X,Z]=worldPair(s,0,f*(D-.43)),[u,v]=project(host,X,Z);
   blockAt(host,0,'lintel',u,(top+high)/2,v,
     W*2+.18,high-top,1.46,0x485159,48,s.rot-host.rot);
 }
 function fit(){
   panes.length=0;
   for(let j=0;j<catalog.length;j++){
     const [name,face,shift,inset]=bays[j],[id,sx,sz,,where]=catalog[j];
     const distance=b=>(b.x-sx)**2+(b.z-sz)**2;
     const host=houses.filter(b=>b.name===name).sort((a,b)=>distance(a)-distance(b))[0];
     if(!host)throw Error('Missing street frontage '+name);
     const rot=host.rot+face*HPI,depth=(face%2?host.w:host.d)*.5-inset;
     const x=host.x+depth*sin(rot)+shift*cos(rot),z=host.z+depth*cos(rot)-shift*sin(rot);
     reserve(host,shop(id,x,z,rot,where))
   }
   reserve(houses.find(b=>b.name==='新希望国际 · A 座'),houses.find(b=>b.kind==='tea'))
 }
 // Reuse the opening, furniture and glass of the street shops for a
 // late-bound hotpot room. Do not reorder historical houses or shop IDs.
 function potRoom(host,face,shift,id){
   const a=host.rot+face*HPI,depth=(face%2?host.w:host.d)*.5-1.88;
   const x=host.x+depth*sin(a)+shift*cos(a),z=host.z+depth*cos(a)-shift*sin(a);
   const room=shop(id,x,z,a,host.name);
   room.kind='hotpot';
   reserve(host,room,true);
   // This runs after CeilingLight.build and Members.register. Register
   // only the new framed opening, lamps, windows and restaurant parts.
   for(const o of room.all){
     if(o.type==='floor'&&o.y>3){
       const [u,v]=project(room,o.x,o.z);
       band(room,o,u,3.519,v,1.99,.136,.37,0x392824,5);
       band(room,o,u,3.432,v,1.89,.052,.28,0xffd996,7);
       o.ceiling=true
     }
     Members.register(o)
   }
   return room
 }
 return {skin,fit,catalog,panes,potRoom}
})();
