 // People's Park, Qingyang. © OpenStreetMap contributors · ODbL.
 // Metre offsets from (-1675,-12814), +X east, +Z south. Paths simplified
 // from w103295076 and its connected walks; two island bridges already
 // belong to CDData and stay usable before either detail mesh is visible.
 const border=[
   [-253,20],[-177,78],[-57,149],[-6,176],[50,197],[79,176],[101,141],[174,153],
   [253,167],[252,100],[248,85],[237,70],[222,66],[216,55],[209,51],[202,41],
   [154,8],[74,-74],[60,-80],[-40,-168],[-73,-172],[-136,-185],[-189,-196],[-216,-107]
 ];
 // Keep the north-bank ground-floor shop l-50.-400.1a and its door.
 const omitted=new Set([
   'l-59.-401.4o','l-58.-401.43','l-58.-405.2c','l-58.-405.6h','l-58.-406.2u',
   'l-58.-401.0b','l-58.-406.64','l-58.-406.22','l-57.-406.4x','l-57.-405.13',
   'l-57.-406.2b','l-56.-406.4s','l-55.-400.4d','l-51.-401.54','l-46.-398.3o'
 ]);
 const parkReplaced=key=>omitted.has(key);
 const tea=0x663623,roofTile=0x455353,limestone=0xd9cfb9,iron=0x323c3c;
 const paths=[
   [7,[[85.4,-84.4],[74,-74],[61,-63],[51,-55],[43,-44],[25,-15],[35,-7],[36,6],[35,18],[46,30]]],
   [5,[[51,-55],[22,-55],[-14,-56],[-30,-75],[-51,-98],[-83,-139]]],
   [4,[[54,-67],[-2,-124],[-57,-148],[-81,-142]]],
   [4,[[-14,-56],[25,-15],[0,29],[-5,37]]],
   [4,[[63,-49],[103,-12],[124,23],[136,51],[150,81],[147,109]]],
   [3,[[124,23],[143,20],[157,35],[162,58],[168,73],[194,96]]],
   [5,[[-228,-110.4],[-216,-107],[-189,-101],[-167,-99],[-161,-111],[-144,-147],[-107,-123],[-96,-126],[-85,-136]]],
   [4,[[-161,-111],[-122,-91],[-107,-123],[-94,-106],[-100,-96],[-84,-92],[-60,-93],[-51,-98]]],
   [4,[[-122,-91],[-149,-35],[-152,-24]]],
   [4,[[-94,-94],[-99,-75],[-99,-59],[-103,-39],[-123,-21],[-161,51],[-177,78],[-185.7,88.1]]],
   [4,[[-46,-56],[-55,-54],[-62,-45],[-68,-15],[-61,6],[-48,23]]],
   [3,[[-189,-101],[-174,-77],[-160,-51],[-163,-41],[-149,-35],[-123,-21],[-48,23],[-18,40]]],
   [4,[[-206,5],[-214,17],[-161,51],[-107,85],[-47,115],[-44,63],[-15,56]]],
   [4,[[0,52],[11,59],[13,65],[7,81],[14,101],[32,118],[59,127],[80,124],[113,116],[147,109],[178,108],[194,96],[202,83],[222,66],[232,53]]],
   [3,[[147,109],[125,122],[115,131],[94,137],[76,168],[62,184],[50,185],[15,173],[-29,145],[-30,132],[-18,113],[7,81]]],
   [3,[[174,153],[165,132],[147,109]]],
   [4,[[35,18],[25,24],[13,25],[9,34],[0,29]]]
 ];
 const circles=[[51,-55,14],[-30,-75,24.2],[-95,-148,16],[-10,47,12.7]];
 // The north gate is mid-block on Citang Street. Connect the original
 // walkway to both ends of that block without adding a motor junction.
 // The lake footbridge ends half a metre past the last paved point.
 const northGate=[88.5,-87.2],teaPath=[northGate,...paths[0][1].slice(0,-1),[41,18.2]];
 function walkLinks(){
   const trail=(name,points)=>Object.assign(points.map(([x,z])=>[x-1675,z-12814,0]),{name});
   return [
     trail('祠堂街',[[29.1,-152.8],northGate,[140.2,-30.2]]),
     trail('人民公园 · 鹤鸣茶社',teaPath),
     trail('人民公园 · 人工湖',[teaPath.at(-2),[46.5,30]])
   ]
 }
 function teaAccess(x,z){
   const [a,b]=teaPath.at(-1);
   return abs(x+1675-a)<2&&abs(z+12814-b)<2
 }
 function teaDropOff(x,z){
   if(!teaAccess(x,z))return null;
   const stop=CDRoads.nearest(northGate[0]-1675,northGate[1]-12814,0,6,s=>s.r.id===16979);
   if(!stop)return null;
   let d=0;
   for(let i=1;i<teaPath.length;i++){
     const a=teaPath[i-1],b=teaPath[i];
     d+=hypot(b[0]-a[0],b[1]-a[1])
   }
   return {...stop,d}
 }
 let site;
 function parkMap(g,x,z,rx,rz,alpha){
   if(!site||alpha<=0||abs(x-site.x)>rx+site.rx||abs(z-site.z)>rz+site.rz)return;
   g.save();g.globalAlpha*=alpha;g.translate(site.x,site.z);
   g.beginPath();for(const p of border)g.lineTo(...p);g.closePath();
   g.lineWidth=1.16;g.strokeStyle='#a5d6a2';g.stroke();
   // Preserve the blue water and island paths painted by the road layer.
   if(typeof peoplesParkWater!=='undefined'){
     const [,,v,rings]=peoplesParkWater;
     for(const r of rings){
       for(const [i,j] of r.entries())g[i?'lineTo':'moveTo'](v[j*2]-site.x,v[j*2+1]-site.z);
       g.closePath()
     }
   }
   g.fillStyle='rgba(61,139,69,.46)';g.fill('evenodd');
   g.strokeStyle='#b7c9a0';g.lineCap='round';g.lineJoin='round';
   for(const [w,points] of paths.concat(trails)){
     g.beginPath();for(const p of points)g.lineTo(...p);g.lineWidth=w*.71;g.stroke()
   }
   g.fillStyle='#becabd';
   for(const [u,v,r] of circles){g.beginPath();g.arc(u,v,r,0,twice);g.fill()}
   g.fillStyle='#d5b888';
   for(const o of site.parkInk)if(!o.parcel.down){
     g.save();g.translate(o.x,o.z);g.rotate(atan2(o.t,o.c));
     g.fillRect(-o.w,-o.d,o.w*2,o.d*2);g.restore()
   }
   coaster.map(g);g.restore()
 }
 function lane(points,w){
   for(let i=1;i<points.length;i++){
     const [x,z]=points[i-1],[X,Z]=points[i],n=hypot(X-x,Z-z);
     const u=(Z-z)*w/(2*n),v=(x-X)*w/(2*n);
     function band(a,b,h,c){
       quad([x+u*a,h,z+v*a],[X+u*a,h,Z+v*a],[X+u*b,h,Z+v*b],[x+u*b,h,z+v*b],c,paver)
     }
     band(-1,1,.045,0xcac1ab);
     fine(()=>{for(const s of [-1,1])band(s*.82,s,.058,0x9c9889)});
     if(i<points.length-1)ring(X,Z,.044,0,w*.5,0xcac1ab,paver,10)
   }
 }
 function terrace(x,z,r){
   ring(x,z,.069,0,r,limestone,paver,36);
   for(const n of [.72,.92])ring(x,z,.089,r*n,r*n+.47,0x8e7661,paver,36);
   fine(()=>{
     for(let j=0;j<20;j++){
       const a=j*twice/20;
       ring(x,z,.097,r*.775,r*.852,0x9b856f,0,2,1,a-.045,a+.045)
     }
   })
 }
 const edge=[...border,border[0]];
 const pockets=[[-205,-10,21,15],[-173,19,22,17],[-111,-68,17,14],[9,39,13,17],
   [185,68,20,17],[-132,51,17,15],[80,15,26,20],[-95,-148,12,12]];
 const trails=[
   [3,[[-206,5],[-198,6],[-185,5],[-174,5],[-163,2],[-150,-5],[-143,-9]]],
   [3,[[-178,34],[-174,43],[-169,46]]],
   [3,[[-158,47],[-143,49],[-141,59],[-143,63]]],
   [3,[[56,-56],[40,-18],[55,3],[71,14],[78,24],[92,35],[98.6,44]]],
   [3,[[162,58],[170,55],[186,54],[205,69],[204,78],[202,83]]]
 ];
 function spare(x,z,r){
   for(const [a,b,u,v] of pockets)if(abs(a-x)<r+u&&abs(b-z)<r+v)return false;
   for(const [w,p] of trails)if(verge(x,z,p,w*.5+r))return false;
   return true
 }
   const skip=[
     [36,4,25,23],[12,33,11,7],[99,25,18,15],[-156,-15,23,17],
     [-81,25,18,14],[-70,72,30,27],[76,82,72,45],[33,35,21,9],[-95,-118,12,17],
     [-108,-68,10,13],[75,-76,13,12],[187,73,12,10],[218,65,10,10],
     [-177,78,11,10],[-216,-107,10,11],[174,153,10,11]
   ];
   function verge(x,z,points,d){
     for(let i=1;i<points.length;i++){
       const [a,b]=points[i-1],dx=points[i][0]-a,dz=points[i][1]-b;
       const t=max(0,min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
       if((x-a-t*dx)**2+(z-b-t*dz)**2<d*d)return true
     }
   }
   function insideBorder(x,z){
     let inside=false;
     for(let i=0,j=border.length-1;i<border.length;j=i++){
       const [a,b]=border[j],[c,d]=border[i];
       if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))inside=!inside
     }
     return inside
   }
   function clear(x,z,r=2.3){
     if(!insideBorder(x,z)||verge(x,z,edge,3+r))return false;
     for(const [a,b,u,v] of skip)if(abs(x-a)<u+r-2.3&&abs(z-b)<v+r-2.3)return false;
     for(const [a,b,s] of circles)if((x-a)**2+(z-b)**2<(s+r-.3)**2)return false;
     for(const [w,points] of paths)if(verge(x,z,points,w*.5+r))return false;
     return true
   }
 function parkLawn(x,z,r=0){
   x+=1675;z+=12814;
   return r>=0&&r<=25&&abs(x)<254&&abs(z)<198&&clear(x,z,r)&&spare(x,z,r)
 }
 // The culling rectangle also surrounds the shops and verges on Junping
 // Street. They use the city surface outside the actual park boundary.
 function parkOutside(x,z,r){
   x+=1675;z+=12814;
   return !insideBorder(x,z)&&!verge(x,z,edge,r+3)
 }
 function plant(){
   // Consume exactly the same candidates before skipping new facilities.
   // Unchanged trees keep their place, profile and deterministic identities.
   let seed=0x720916;
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
   for(let z=-186;z<=185;z+=15){
     for(let x=-237;x<=243;x+=15){
       const X=x+(rand()-.5)*10,Z=z+(rand()-.5)*10;
       if(clear(X,Z)){
         const h=8+rand()*8,slim=rand()<.17;
         if(spare(X,Z,2.23))tree(X,Z,h,slim)
       }
     }
   }
   for(const [x,z,h] of [[108,74,10],[117,87,9],[97,81,11],[46,6,10],[24,13,9],[50,13,12],[87,32,10],
     [18,17,11],[16,19,9],[59,29,8],[67,25,12],[81,31,9],[1,70,7],[-34,82,11],[-82,40,10],[-65,47,8],
     [62,-78,14],[64,-73,9],[58,-76,13],[82,-66,14],[78,-63,12],[84,-64,11],[80,-58,14],
     [45,-8,14],[42,-14,12],[47,-16,10],[26,-6,12],[31,11,10],[76,44,12],[121,69,13]])tree(x,z,h)
 }
 function* peoplesPark(){
   place(72,'人民公园',-1675,-12814,512,398,0,32,475,1930);
   site=model;site.infill=true;
   mark(48,site.name,'人民公园','祠堂街北门 · 鹤鸣茶社、少城码头、金鱼岛与儿童乐园',
     5.3,80.2,-80,[192,151,150,7,5,-20,57],.135,0,54,-56);
   marks.at(-1).avenue=true;
   mark(70,'人民公园 · 小龙滑车','小龙滑车','儿童乐园 · 到站台乘坐双螺旋过山车',
     6,-173,6,[-147,-13,15,-173,3.4,19,56],.1,0,-173,15);
   mark(71,'人民公园 · 相亲角','相亲角','林荫道 · 靠近展板看资料',
     3,-105,-67.63,[-99,-63,3.3,-107.64,1.35,-67.63,58],.13,.004,-107.64,-67.63);
   mark(72,'人民公园 · 碰碰车','碰碰车','儿童乐园 · 从南侧入口进场',
     5,-205,3.55,[-222,15,14,-205,1.67,-10,63],.12,0,-205,-10);
   mark(73,'人民公园 · 少城码头','少城码头','人工湖 · 择船环游金鱼岛',
     4,9,34,[-2,22,6,15,.6,43,66],.11,.13,15,38);
   for(const p of marks.slice(-4))p.avenue=true;
   for(const [w,points] of paths)lane(points,w);
   for(const [w,points] of trails)lane(points,w);
   for(const p of circles)terrace(...p);
   yield;
   for(const p of [[74,-74,.79,1],[-216,-107,-1.24],[-177,78,-2.60],[222,66,.85],[174,153,-2.99]])gateway(...p);
   monument();
   yield;
   teaHouse();exhibition(-156,-16,33,11,.49);exhibition(-80,24,25,9,.49);
   yield;
   waterfront();
   yield;
   gardenWorks();
   yield;
   coaster.build();
   section(bankHill);
   site.parkInk=site.hit.filter(o=>o.parcel&&o.top-o.base>=1.98&&o.w*o.d>1.1);
   yield;
   plant();
   if(typeof BumperPark!=='undefined')BumperPark.build(box,sign);
   yield
 }
