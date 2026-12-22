// Each home belongs to one of two build passes. The original elevations,
// room grid and order survive the switch from aerial pixels to world metres.
const EnglandQuarter=(()=>{
 const brick=0xd3ae9c,stone=0xede1c9,limestone=0xc6ad8b,base=0x403d40,slate=0x303949;
 const oldEast=[
   ['C',1,406,1027],['C',2,475,1028],['C',3,478,1091],
   ['B',1,302,1256],['B',2,476,1391],['B',3,346,1457],['B',4,416,1456],
   ['A',1,332,1547],['A',2,383,1548],['A',3,480,1543],
   ['A',4,332,1601],['A',5,477,1602],['A',6,332,1751],['A',7,445,1772]
 ];
 const oldSouth=[
   ['C',4,343,1033,28,-.377],
   [null,1,...gp(52,1730.79,677.236),24,.006],
   ['B',5,374,1251,26,.006],['B',6,389,1315,27,.067],
   ['B',7,229,1357,32,.037],['B',8,387,1398,30,.007]
 ];
 const additions=[
   ['A',8,432,1548,31,.035],['A',9,407,1607,32,-.03],
   ['A',10,330,1661,28,.11],['A',11,475,1664,30,-.074],
   ['B',9,471,1251,31,.16],['B',10,474,1312,32,-.13],['B',11,476,1453,31,.12],
   ['C',5,326,1096,32,-.14],['C',6,310,1160,29,.14],['C',7,477,1154,33,.23]
 ];
 // The earlier roadside planting pass cannot see the last ten towers.
 // A collision query also misses the empty room between the outside walls.
 const plots=[...oldEast,...oldSouth.filter(q=>q[0]),...additions].map(q=>{
   const [,,x,z,,a=.02]=q,south=oldSouth.includes(q);
   return {x,z,c:cos(a),s:sin(a),w:(south?40.067:37.62)*.5,d:(south?23.518:20.233)*.5}
 });
 function homePlot(x,z){
   if(x<190||x>540||z<980||z>1820)return false;
   return plots.some(p=>{
     const u=x-p.x,v=z-p.z;
     return abs(u*p.c-v*p.s)<p.w+1.45&&abs(v*p.c+u*p.s)<p.d+1.45
   })
 }
 const title=letter=>'中德·英伦联邦 '+letter+' 区';
 const sites=[
   // Entrance, outward angle, street landing, plaque, public address and walking cue.
   ['A',405,1815,0,405,1841,512,'会龙大道 365 号','365 Huilong Ave',
     '穿过石拱门，往右看钟楼，沿树荫走进院子。','Walk through the arch. The clock tower is on your right, just before the garden.'],
   ['B',496,1349,HPI,516,1349,648,'梓州大道 5500 号','5500 Zizhou Ave',
     '从梓州大道西侧进门，穿过两排红砖住宅。','Enter from the west side of Zizhou Avenue and walk between the brick towers.'],
   ['C',370,1180,0,370,1200,648,'观东二街','Guandong 2nd St',
     '由观东二街进南门，沿中间的小路走到花园。','Use the south arch on Guandong 2nd Street and follow the path to the garden.'],
   ['F',404,1937,PI,404,1917,649,'会龙大道','Huilong Ave',
     '从会龙大道南侧沿路往里走。','Walk south from Huilong Avenue into the estate.'],
   ['J',-182,3890,HPI,-165,3890,650,'东寺北一路','Dongsi North 1st Rd',
     '从东寺北一路西侧进院。','Enter on the west side of Dongsi North 1st Road.'],
   ['K',15,3913,HPI,34,3913,650,'雅和南二路','Yahe South 2nd Rd',
     '从雅和南二路西侧进院。','Enter on the west side of Yahe South 2nd Road.'],
   ['L',-55,4038,PI,-55,4019,649,'新程大道','Xincheng Ave',
     '沿新程大道南侧，穿过两栋住宅间的空地。','Walk south from Xincheng Avenue between the two buildings.']
 ];
 const family=key=>'中德·英伦'+('ABC'.includes(key)?'联邦':'JK'.includes(key)?'城邦':'世邦');
 const transliteration=key=>'Zhongde Yinglun '+('ABC'.includes(key)?'Lianbang':'JK'.includes(key)?'Chengbang':'Shibang');
 // 651 belongs to the billiard halls, 671–677 are Line 1 station signs.
 for(const [key,id] of [['B',648],['F',649],['J',650]]){
   civicSigns[id]=[family(key),transliteration(key).toUpperCase(),'#3c3633','#ffdfa0']
 }
 function home([letter,n,x,z,f=28,a=.02],southern=false){
   const name=(letter?title(letter):'中德时代之光')+' · '+n+' 栋';
   const opt=southern?{skin:413,roof:0x554a44,frame:0xae8d76,tint:0xfcf5e2}:
     {skin:413,roof:slate,frame:limestone,pitch:3.029};
   const b=neighborhoodHome(name,x,z,southern?40.067:37.62,southern?23.518:20.233,f,a,opt);
   // Moving these towers away from their old neighbours freed other bays.
   // Keep the original stair opening and lift door on every occupied floor.
   if(letter==='B'&&n===6)b.stairPreference={i:3,j:0};
   if(letter==='B'&&n===8)b.stairPreference={i:2,j:0,u:.66};
   if(letter)facade(b,n);
   return b
 }
 function east(){for(const row of oldEast)home(row)}
 function south(){for(const row of oldSouth)home(row,true)}
 // The board-site generator runs this same routine with its own breezeway
 // collector. Painted garden paths remain separate from service roads.
 function estateDrives(){
   for(const [w,...pts] of [
     [5.47,[370,1000],[375,1011],[375,1058],[370,1082],[370,1127],[370,1212]],
     [5.13,[267,1349],[334,1349],[405,1349],[520,1349]],
     [5.35,[405,1880],[405,1812],[405,1725],[405,1640],[369,1640],[369,1581]],
     [6.16,[294,1504],[302,1445],[332,1390],[334,1349],[337,1211]]
   ])breezeway(52,w,...pts.map(p=>refPixel(52,...p)))
 }
 function lanes(){
   plantYard(52,...refPixel(52,153,980),...refPixel(52,523,1879),({g,radar})=>{
     const green=radar?'#365743':'#779754',walk=radar?'#6c807f':'#d3c5a9',stone=radar?'#53686e':'#bcb4a4';
     for(const [x,z,w,d] of [
       [397,1132,177,93],[405,1061,120,41],[312,1410,145,71],[439,1380,41,181],
       [421,1705,142,112],[366,1623,36,107],[454,1591,44,72]
     ])yard(g,x,z,w,d,green,0);
     for(const [x,z,w,d] of [
       [405,1817,38,31],[366,1816,34,15],[478,1816,34,15],[434,1818,24,19],
       [500,1349,30,38],[370,1180,38,33]
     ])yard(g,x,z,w,d,stone,0);
     for(const pts of [
       [[350,1820],[388,1820],[405,1820],[425,1823],[451,1823],[493,1820]],
       [[306,1784],[372,1784],[405,1784],[434,1791],[485,1783],[502,1783]],
       [[308,1729],[355,1729],[383,1708],[405,1708],[435,1708],[469,1728],[505,1728]],
       [[308,1680],[354,1680],[382,1651],[405,1651],[436,1651],[456,1681],[500,1681]],
       [[319,1620],[366,1620],[405,1628],[463,1623],[503,1623]],
       [[303,1570],[367,1570],[437,1570],[503,1570]],
       [[369,1570],[369,1705],[357,1730],[357,1805]],
       [[453,1570],[453,1655],[435,1708],[417,1735],[417,1812]],
       [[248,1479],[312,1479],[389,1479],[450,1479],[510,1479]],
       [[225,1422],[301,1422],[337,1422],[449,1422],[510,1422]],
       [[218,1385],[274,1385],[285,1349],[285,1279],[439,1279],[508,1279]],
       [[450,1233],[450,1307],[442,1349],[449,1421],[449,1479]],
       [[277,1181],[341,1181],[370,1184],[489,1181]],
       [[280,1128],[370,1128],[432,1136],[498,1128]],
       [[317,1062],[370,1062],[460,1062],[495,1062]],
       [[420,1062],[433,1081],[433,1136],[420,1181]]
     ])cityStroke(g,pts,walk,3.9);
     for(const [x,z,r] of [[405,1708,15],[335,1349,9],[370,1128,8]]){
       g.beginPath();g.arc(x,z,r,0,TAU);g.fillStyle=stone;g.fill()
     }
   });
   estateDrives()
 }
 function trees(){
   let n=0;
   for(const [x,z,X,Z,count] of [
     [387,1777,387,1730,6],[420,1780,420,1741,5],[383,1678,383,1656,4],
     [395,1831,395,1871,6],[415,1831,415,1871,6],[351,1827,382,1827,5],[447,1830,491,1830,6],
     [316,1691,380,1691,7],[435,1698,498,1698,7],[460,1735,502,1735,5],
     [315,1580,355,1580,5],[396,1581,492,1581,10],[312,1631,355,1631,5],
     [419,1635,500,1635,9],[483,1335,362,1335,12],[470,1364,360,1364,12],
     [432,1390,432,1412,4],[307,1410,421,1410,10],[301,1288,450,1288,14],
     [352,1193,352,1068,11],[386,1191,386,1069,12],[431,1070,480,1070,6],
     [335,1139,302,1139,4],[393,1160,437,1160,6],[311,1053,488,1053,14]
   ])for(let j=0;j<count;j++){
     const a=mix(x,X,j/(count-1)),b=mix(z,Z,j/(count-1));
     if(!ranStep(a,b)&&!obAt(a,.04,b,2.2,3.4))compactTree(a,b,1.04+.21*cos(++n*7.39),n)
   }
 }
 // Attach mouldings to their own wall and crown panels. Nothing gets
 // inserted between the room and wall handles of the original houses.
 function spire(b,o,x,y,z,w,h){
   const lift=h*.21;
   band(b,o,x,y+lift*.5,z,w*.8,lift,w*.8,stone,48,0,0,0,1,1,pillars);
   band(b,o,x,y+lift,z,w*1.04,.31,w*1.04,limestone,48,0,0,0,1,1,pillars);
   const step=(h-lift)/9;
   for(let i=0;i<9;i++){
     const d=w*(1-i/9);
     band(b,o,x,y+lift+(i+.48)*step,z,d,step+.055,d,slate,49,0,0,0,1,1,pillars)
   }
   band(b,o,x,y+h+.42,z,.126,1.43,.126,base,5);
   band(b,o,x,y+h+1.14,z,.27,.29,.27,0xe8b572,4)
 }
 // A projecting oriel above the entry storey. Keep all mouldings on
 // the existing wall handle, independent of the occupied room grid.
 function oriel(b,o,f,u,y,h,top){
   const r=2.61,arc=PI/5,w=2*r*Math.tan(arc*.5),rows=max(1,round(h/3.12));
   for(let j=-2;j<=2;j++){
     const a=j*arc,[x,z]=f.pt(u+r*sin(a),-.035+r*cos(a));
     band(b,o,x,y,z,w+.058,h-.02,.22,0xf6e7d4,413,f.a+a,0,0,.25,rows/4);
     const [U,V]=f.pt(u+(r+.184)*sin(a+arc*.5),-.035+(r+.184)*cos(a+arc*.5));
     band(b,o,U,y,V,.136,h-.01,.178,stone,48,f.a+a+arc*.5);
     band(b,o,x,y+h*.5-.123,z,w+.17,.32,.58,stone,48,f.a+a)
   }
   if(top){
     const [x,z]=f.pt(u,-.04);
     spire(b,o,x,y+h*.5+.085,z,6.69,12.66)
   }
 }
 function facade(b,n){
   for(const o of b.all){
     if(o.type!=='wall')continue;
     const dx=o.x-b.x,dz=o.z-b.z,u=dx*b.co-dz*b.si,v=dx*b.si+dz*b.co;
     const end=abs(u)>b.w*.4,side=end?(u>0?1:3):(v>0?0:2),f=streetSide(b,side);
     const edge=end?0:(Math.sign(side===2?-u:u)||-1)*(f.len*.5-1.33);
     const crown=o.l===b.levels-1;
     const [x,z]=f.pt(edge,.07),W=end?4.32:2.37;
     band(b,o,x,o.y,z,W,o.h,.24,brick,50,f.a,0,0,W/2.15,o.h/3.3);
     for(const s of [-1,1])f.trim(o,edge+s*(W*.5-.12),o.y,.23,.24,o.h,.24,stone,48);
     if(!end){
       const center=edge*.556;
       f.trim(o,center,o.y+o.h*.5-.117,.16,f.len*.5+.37,.265,.58,limestone,48);
       if(!o.l){
         f.trim(o,edge,1.2,.19,W+.3,2.4,.42,base,48);
         f.trim(o,edge,2.45,.23,W+.52,.21,.51,stone,48)
       }
     }
     if(side===0&&!o.l&&u<.1&&!b.lobby)tianfuLobby(b,o,f,u,false);
     if(side===0&&(u>0||f.len<=34)){
       const first=o.y-o.h*.5,start=first<.2?3.31:first,endY=o.y+o.h*.5;
       oriel(b,o,f,f.len*.5-4.13,(endY+start)*.5,endY-start,crown)
     }
     if(!crown)continue;
     const top=o.y+o.h*.5;
     f.trim(o,edge,top+.46,.27,W+.5,1.19,.86,stone,48);
     if(!end&&(u<0||f.len<=34)){
       // A steep central dormer and limestone returns frame the slate roof.
       const rim=f.len*.186;
       for(const s of [-1,1]){
         const [X,Z]=f.pt(s*rim*.5,.13);
         band(b,o,X,top+1.74,Z,hypot(rim,3.66),.37,1.34,stone,48,f.a,0,-s*atan2(3.66,rim));
         f.trim(o,s*(rim+.28),top+.76,.14,.66,1.89,.71,brick,50)
       }
       f.trim(o,0,top+1.07,-.19,rim*1.26,2.21,.29,brick,50);
       f.trim(o,0,top+2.53,-.18,rim*.48,1.12,.33,brick,50);
       f.trim(o,0,top+1.26,.079,1.81,1.88,.36,stone,48);
       f.trim(o,0,top+1.27,.29,1.33,1.39,.14,slate,49)
     }
     if(side===0&&(u<0||f.len<=34)||side===2&&(u<0||f.len<=34)||end&&(n+side)%3===0){
       const [X,Z]=f.pt(edge,end?-1.6:-1.24);
       spire(b,o,X,top+.22,Z,3.86,9+n%4)
     }
   }
 }
 // Clear opening under the round arch. Each stone over the opening has
 // a collision box starting at the underside of its own segment.
 function gate([key,x,z,a,X,Z,sign]){
   const b=site(family(key)+' '+key+' 区 · 门廊',x,z,20.9,5.35,10.3,1,a,'portal');
   const dark=0x343434,wh=8.18,arch=3.86,sill=4.18;
   for(const s of [-1,1]){
     const u=s*7.16;
     const q=blockAt(b,0,'wall',u,wh*.5,0,6.39,wh,5.29,brick,50,0,3,3);
     for(const t of [-1,1]){
       band(b,q,u,1.04,t*2.68,6.4,2.08,.26,base,48);
       band(b,q,u,4.19,t*2.68,5.62,4.19,.17,stone,48);
       band(b,q,u,2.1,t*2.8,6.58,.2,.38,limestone,48);
       for(const offset of [4.57,8.65,9.73]){
         const X=s*offset;
         band(b,q,X,4.91,t*2.81,.78,5.75,.78,stone,48,0,0,0,1,1,pillars);
         for(const y of [2.28,7.67])band(b,q,X,y,t*2.82,1.04,.35,1.04,limestone,48)
       }
       band(b,q,s*5.93,4.36,t*3.02,.17,1.28,.53,dark,5);
       band(b,q,s*5.93,4.64,t*3.34,.42,.57,.38,0xffe1a5,7);
       for(const y of [4.32,4.97])band(b,q,s*5.93,y,t*3.34,.57,.11,.49,dark,5)
     }
   }
   const top=blockAt(b,0,'wall',0,9.06,0,21.4,1.89,5.82,stone,48);
   if(!'ABC'.includes(key)){
     // The streamed courtyards lie outside the original paving canvas.
     // Keep the inset walk flush with the ground, clear of the road edges.
     const reach=hypot(X-x,Z-z),length=reach+8;
     band(b,top,0,-.036,(reach-8)*.5,6.62,.104,length,0xb6ac99,2,0,0,0,2.6,length/3);
     for(const s of [-1,1])band(b,top,s*3.27,-.02,(reach-8)*.5,.21,.11,length,base,48)
   }
   band(b,top,0,10.08,0,21.86,.31,6.52,limestone,48);
   band(b,top,0,10.34,0,22.17,.27,6.83,slate,49);
   for(let i=0;i<16;i++){
     const u=arch*(i-7.5)/8,y=sill+sqrt(arch*arch-u*u),h=wh-y+.03;
     blockAt(b,0,'trim',u,wh-h*.5,0,arch/8+.04,h,5.36,stone,48);
     const angle=PI*(i+.5)/16;
     for(const s of [-1,1])band(b,top,4.04*cos(angle),sill+4.04*sin(angle),2.76*s,
       .52,.88,.53,i%2?stone:0xe3d1b3,48,0,0,angle)
   }
   for(const s of [-1,1]){
     band(b,top,0,8.06,2.99*s,.58,1,.63,limestone,48);
     band(b,top,0,8.1,3.12*s,.39,.77,.54,stone,48);
     boardAt(b,0,0,9.14,3.01*s,8.62,1.47,sign,s<0?PI:0,base)
   }
   return b
 }
 function clock(){
   const b=site('英伦联邦 · 钟楼',433,1815,10.6,10.6,43.8,3,0,'portal');
   for(let l=0;l<3;l++){
     const y=b.step*(l+.5);
     for(let side=0;side<4;side++){
       const f=streetSide(b,side),o=f.put(l,'wall',0,y,-.28,b.w,b.step,.56,brick,50,5,5);
       for(const s of [-1,1]){
         f.trim(o,s*4.81,y,.02,1.03,b.step,.39,stone,48);
         f.trim(o,s*3.94,y,.19,.19,b.step,.25,limestone,48)
       }
       f.trim(o,0,y+b.step*.5-.14,.11,11.49,.41,.76,stone,48);
       if(l===2){
         f.trim(o,0,y-1.72,.18,7.91,7.91,.51,stone,48);
         f.trim(o,0,y-1.72,.51,7.37,7.37,.25,0xffffff,181);
         for(let i=-2;i<=2;i++)f.trim(o,1.32*i,y+4.51,.06,.88,3.56,.23,base,5)
       }else{
         f.trim(o,0,y,.11,3.54,b.step,.28,limestone,48);
         f.trim(o,0,y,.22,2.97,b.step-.69,.18,0x6c8194,6);
         f.trim(o,0,y,.38,.2,b.step,.34,stone,48);
         for(let i=-1;i<=1;i++)f.trim(o,0,y+i*3.43,.36,3.26,.18,.34,stone,48)
       }
     }
   }
   const o=blockAt(b,2,'floor',0,b.H,0,11.47,.48,11.47,limestone,48);
   spire(b,o,0,b.H,0,10.89,17.8);
   for(const x of [-4.75,4.75])for(const z of [-4.75,4.75])spire(b,o,x,b.H,z,1.38,4.42)
 }
 function arcade(x,z){
   const b=site('英伦联邦 · 沿街廊屋',x,z,29.6,10.3,10.5,1,0,'portal');
   // An open arcade with an uninterrupted walk beneath the eaves.
   for(let j=0;j<5;j++){
     const u=(j-2)*6;
     const w=blockAt(b,0,'wall',u,3.45,-3.8,6.04,6.9,.49,brick,50,0,3,3);
     band(b,w,u,2.3,-3.45,4.37,4.18,.31,stone,48);
     band(b,w,u,2.3,-3.22,3.91,3.84,.19,0x596c70,6);
     for(const s of [-1,1])band(b,w,u+s*.68,2.3,-3.05,.17,3.89,.23,base,4);
     const g=blockAt(b,0,'floor',u,6.32,0,6.06,.37,10.6,stone,48);
     for(const s of [-1,1]){
       band(b,g,u,8.18,s*2.61,6.1,.36,6.41,slate,49,0,s*.581);
       band(b,g,u+s*1.21,7.87,4.73,3.95,.34,2.19,slate,49,0,0,-s*.854);
       band(b,g,u+s*1.21,7.71,5.81,4.21,.23,.22,stone,48,0,0,-s*.854)
     }
     band(b,g,u,7.3,4.49,2.59,1.9,1.98,brick,50);
     band(b,g,u,7.19,5.56,1.4,1.47,.19,0x53636d,6);
     band(b,g,u,6.01,4.58,5.97,.21,.59,0xffe2a2,7)
   }
   for(let j=0;j<=5;j++){
     const u=(j-2.5)*6,q=blockAt(b,0,'core',u,3.18,4.19,.83,6.36,.83,stone,48);
     band(b,q,u,.6,4.19,1.12,1.2,1.1,base,48);
     band(b,q,u,5.86,4.19,1.2,.41,1.24,limestone,48)
   }
 }
 function address(x,z){
   if(x< -202||x>518||z<1160||z>4054||z>1953&&z<3870)return;
   for(const [key,X,Z,,a,b] of sites){
     if(x<min(X-12,a-1)||x>max(X+12,a+1)||z<min(Z-12,b-1)||z>max(Z+12,b+1))continue;
     return window.parkLanguage.en?'Yinglun '+key:family(key).slice(3)+key+'区'
   }
 }
 function mount(extra){
   for(const [i,[key,x,z,yaw,a,b,,street,streetEn,hint,hintEn]] of sites.entries()){
     const label=family(key),en=()=>window.parkLanguage.en;
     const name=()=>en()?transliteration(key)+' · '+key:label+' '+key+' 区';
     const short=()=>en()?'Yinglun '+key:i?label.slice(3)+key+'区':label;
     const cue=()=>en()?streetEn+' · '+hintEn:street+' · '+hint;
     const d=extra(1880+i,'landmark',name(),short(),x,z,a,b,cue());
     d.aliases=[label.replace('·','')+key+'区',label,street,streetEn,transliteration(key)];
     d.cityLandmark=true;d.yaw=-yaw;d.pitch=.22;
     d.shot=i===0?[457,1872,14,408,1802,18,62]:
       [x+sin(yaw)*30+cos(yaw)*6,z+cos(yaw)*30-sin(yaw)*6,8,x,z,8,59];
     Object.defineProperties(d,{name:{get:name},short:{get:short},hint:{get:cue}})
   }
 }
 // Survey keys remain the archived addresses of the replaced shells.
 // Append after all existing residences, transit stops and portal members.
 const extensions=[
   ['l10.61.23','F',325.25,1983.625,30],['l12.61.6p','F',385,1981.625,30],['l13.61.2v','F',427,1982.625,30],['l14.61.5g','F',477.625,1983.375,28],
   ['l10.64.6g','F',329.5,2049.125,30],['l15.64.2a','F',482.125,2053,28],['l10.66.3i','F',327.125,2122.375,29],
   ['l13.66.3d','F',432.75,2133.5,28],['l15.66.6n','F',484.875,2128.5,29],['l10.68.3s','F',331.75,2203,28,42,14,.014],['l15.68.1e','F',485.625,2198.375,29],
   ['l-7.122.1g','J',-197.875,3923.75,23,38,15,2.4513],
   ['l-4.118.3t','K',-111,3798,35,38,23],['l-4.120.1i','K',-112,3861.25,35,38,23],['l0.118.0f','K',3.125,3804,37,38,23],['l0.120.1w','K',4.875,3869.75,31,38,23],
   ['l-4.126.0j','L',-101.875,4043.75,39,53,19,.071],['l-1.126.6g','L',-4.375,4056,38,53,18,.009],['l-4.127.58','L',-105.125,4088.25,35,38,23]
 ];
 const formerShells=new Set(extensions.map(h=>h[0]));
 const replaced=key=>formerShells.has(key);
 function* extend(){
   const count={F:0,J:0,K:0,L:0};
   for(const [,key,x,z,floors,w=28,d=22,rot=0] of extensions){
     const n=++count[key],name=family(key)+' '+key+' 区 · '+n+' 栋';
     const b=neighborhoodHome(name,x,z,w,d,floors,rot,{skin:413,roof:slate,frame:limestone,pitch:3.2});
     facade(b,n);
     Interior.append(b);
     if(!(n%4))yield
   }
 }
 function* finish(){
   const start=houses.length;
   for(const row of additions){
     const b=home(row);
     Interior.append(b)
   }
   yield;
   for(const entry of sites.slice(0,3))gate(entry);
   clock();arcade(364,1812);arcade(477,1814);
   for(const entry of sites.slice(3))gate(entry);
   trees();
   yield* extend();
   for(let i=start;i<houses.length;i++)for(const o of houses[i].all)Members.register(o);
   yield
 }
 return {east,south,lanes,address,mount,finish,homePlot,replaced}
})();
