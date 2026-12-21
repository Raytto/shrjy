 // South of Huafu Avenue. Portal centres in city metres, yaw toward the
 // open end (+Z). Playable offsets from © OpenStreetMap contributors,
 // ODbL 1.0, www.openstreetmap.org/copyright. See tests/expansion-services.md.
 const tiles=[570,571,95,124,125,158];
 const south=[
   ['四河',494,[
     ['A',-581,2492,-3.116,'正北下街'],['B',-580,2591,.026,'天府大道西侧'],['D',-470,2531,.026,'新川路']
   ]],
   ['华阳',495,[
     ['A',-537,3993,-3.116,'华阳大道四段'],['B',-535,4115,.025,'正东下街'],['C2',-425,3975,1.33,'新程大道']
   ]],
   ['海昌路',652,[
     ['A',-514,5149,-3.116,'三利广场'],['B',-511,5294,.025,'广宁路'],['C',-401,5285,.026,'海昌路'],
     ['D1',-318,5318,1.506,'海昌路北侧'],['D2',-356,5367,-1.635,'海昌路南侧'],
     ['E',-356,5072,-3.116,'海洋公园'],['F',-407,5091,-3.116,'海洋路']
   ]],
   ['广福',611,[
     ['A1',-621,6707,-.32,'两江路'],['C',-459,6785,1.6,'天府大道南一段']
   ]],
   ['红石公园',612,[
     ['A',-298,8262,-3.121,'天府大道'],['B',-293,8352,.021,'红石公园'],['C',-176,8341,1.64,'天津路东段']
   ]],
   ['麓湖',671,[
     ['A',-266,9331,1.766,'青岛路北侧'],['B',-261,9453,1.377,'天府大道'],
     ['C',-146,9411,1.692,'青岛路东段'],['D',-149,9337,1.692,'麓湖水城']
   ]],
   ['武汉路',672,[
     ['A1',-211,10601,-1.04,'武汉路'],['B2',-249,10816,0,'天府大道南二段'],['C',-140,10754,1.61,'双燕路东段']
   ]],
   ['天府公园',673,[
     ['A',185,11662,2.946,'天府公园'],['B',168,11766,-.195,'蜀州路'],
     ['C',239,11782,-.228,'蜀州路东侧'],['D1',267,11705,1.277,'宁波路东段'],['D2',263,11652,2.819,'蜀州路北段']
   ]],
   ['西博城',674,[
     ['D',260,12667,1.73,'西博城'],['E',222,12573,-1.46,'天府国际会议中心'],['C',202,12812,-.008,'蜀州路']
   ]],
   ['广州路',675,[
     ['F',189,13137,-3.133,'西博城 3 号门'],['E',190,13219,-3.134,'西博城南'],['D',191,13409,.006,'蜀州路东侧'],
     ['B1',115,13333,.002,'蜀州路西侧'],['B2',115,13368,.002,'蜀州路南段'],
     ['B3',77,13497,-.008,'广州路北侧'],['C',65,13586,3.134,'广州路南侧']
   ]],
   ['兴隆湖',676,[
     ['A',57,14699,3.14,'西北 · 山地公园'],['B',35,14853,-1.215,'西南 · 湖畔路'],
     ['C',146,14850,1.357,'东南 · 湖畔路'],['D',118,14702,-3.14,'东北 · 菁蓉中心']
   ]],
   ['科学城',677,[
     ['A1',-350,16217,3.137,'天府大道西侧'],['A2',-351,16331,0,'华西天府医院'],
     ['B',-230,16359,0,'创意路'],['C',-233,16213,3.14,'菁蓉南二街']
   ]]
 ];
 const portals=[];
 for(const [name,tile,rows] of south){
   const i=stops.length;
   tiles.push(tile);
   civicSigns[tile]=[name,'地铁   1  号线','#02599b','#fffefa'];
   const exits=rows.map(([code,x0,z0,r,label],j)=>{
     const c=Math.cos(r),s=Math.sin(r),w=1.15,d=7.21;
     const q={x0,z0,r,code,i,j,w,b:null,south:true};
     bindings.push(q);portals.push(q);
     return {code,x:x0+c*w+s*d,z:z0-s*w+c*d,a:-r,label}
   });
   const {x,z,a}=exits[0];stops.push({name,x,z,a,exits,south:true})
 }
 function reserved(x,z,r,street=false){
   if(street&&AvenueServices.clearDoor(x,z,r))return true;
   if(z<1880&&x<8000)return false;
   if(x>-810-r&&x<410+r)for(const q of portals){
     if(abs(z-q.z0)>r+91)continue;
     if(abs(z-q.z0)<r+12&&abs(x-q.x0)<r+12)return true;
     const p=q.path;
     if(!p)continue;
     const u=x-p.x,v=z-p.z,t=clamp((u*p.dx+v*p.dz)*p.inv);
     if((u-t*p.dx)**2+(v-t*p.dz)**2<(r+3.4)**2)return true
   }
   return AvenueServices.reserved(x,z,r)
 }
 function approach(q){
   const b=q.b,[x,z]=worldPair(b,0,9.48);
   const road=CDRoads.nearest(x,z,0,90,s=>abs(s.y)+abs(s.dy)<.24&&s.k>0&&s.r.kind!=='pedestrian');
   if(!road||road.d<.1){q.path=null;return}
   const dx=road.x-x,dz=road.z-z;
   q.path={x,z,dx,dz,inv:1/(dx*dx+dz*dz)};
   const length=road.d-road.s.half-.15;
   if(length<.73)return;
   const o=b.all.find(o=>o.type==='floor'&&o.y<.15);
   const yaw=atan2(dx,dz)-b.rot,u=sin(yaw),v=cos(yaw);
   const add=(offset,y,w,h,c,t)=>band(b,o,u*length*.5+v*offset,y,9.48+v*length*.5-u*offset,w,h,length,c,t,yaw,0,0,1,ceil(length/3));
   add(0,.019,3.46,.04,0xadb5b5,48);
   add(.23,.045,.316,.011,0xf5c15e,4);
   for(const side of [-1,1])add(side*1.64,.044,.123,.01,0xe8e7da,4)
 }
 // Guangfu C. An ochre arch, planted banks and a shallow green roof.
 // Keep the standard live portal and railings inside the tunnel mouth.
 function hillside(b){
   const stone=0xb37462,rose=0xd09178;
   const roof=b.all.find(o=>o.type==='floor'&&o.y>3&&(o.x-b.x)*b.si+(o.z-b.z)*b.co>3);
   const n=18,r=4.27,da=PI/n;
   for(let k=0;k<n;k++){
     const a=da*(k+.5)-HPI,x=r*sin(a),y=1.58+r*cos(a);
     band(b,roof,x,y,6.26,.79,.29,4.03,stone,4,0,0,-a);
     band(b,roof,x,y,8.31,.79,.34,.15,rose,4,0,0,-a)
   }
   for(const side of [-1,1]){
     const foot=blockAt(b,0,'wall',side*4.25,.8,5.91,.36,1.6,4.8,stone,4);
     band(b,foot,side*4.73,.78,8.24,2.07,.34,.25,rose,4,0,0,-side*.99);
     band(b,foot,side*3.69,2,3.14,1.05,4,5.78,stone,4);
     for(let j=0;j<4;j++){
       const x=side*(5.18+1.71*j),h=5.47-1.19*j,v=4.95-j*.47;
       const bank=blockAt(b,0,'trim',x,h*.5,v-6.23,1.93,h,12.46,0x765040,4);
       band(b,bank,x,h+.04,v-6.23,2.27,.68,12.59,0x698c41,1,0,0,-side*.41);
       for(let k=0;k<7;k++){
         const cap=k%3===0?0x82a740:0x557739;
         band(b,bank,x,h+.45,v-.35-1.85*k,2.99,1.33+k%3*.37,2.99,cap,52,k,0,0,1,1,greens);
         band(b,bank,x,h*(k+.5)/7,v+1.67-.21*k,2.47,2.82,2.47,k%3===1?0x815876:cap,52,k,0,0,1,1,greens)
       }
     }
   }
   const top=blockAt(b,1,'floor',0,5.31,-1.56,8.92,2.81,11.79,0x855d44,4);
   for(let k=-3;k<=3;k++)for(let j=-2;j<=2;j++)
     band(b,top,k*1.51,6.5+(3-abs(k))*.31,j*2.3-1.67,3.44,1.68,3.77,
       (k+j)%2?0x577f35:0x719744,52,k,j*.1,0,1,1,greens);
   b.H=8.7;b.w=22.6;b.d=18.64
 }
 function buildSouth(){
   for(const q of portals){
     const {i,x0,z0,r,code}=q;
     q.b=parkMetro(x0,z0,r,tiles[i],stops[i].name+'站',code);
     faceDetails(q);approach(q);
     if(i===9&&code==='C')hillside(q.b)
   }
 }
