 // Both map and paving consume these connections. Every destination is
 // outdoors with a clear first step towards the actual door or game.
 const innerPaths=[
   [[58,-581],[94,-611],[110.63,-630.76],[86.24,-655.16],[-20,-667]],
   [[58,-581],[25,-614],[-20,-667],[-21,-873],[-78,-855],[-244,-852],[-322,-851],[-383,-839]],
   [[-78,-855],[-166,-873],[-204,-940],[-169.46,-1011.72]],
   [[-21,-873],[65,-885],[84.79,-941.51]],
   [[-244,-852],[-245.69,-889.62]],
   [[-383,-839],[-390,-867],[-400.54,-896.34]],
   [[97,-316],[139,-285],[162,-240],[176,-222]],
   [[58,-581],[274,-581],[342,-530],[389,-492],[407,-442],[431,-516],[474,-509],[485,-501],[491.71,-517.75]],
   [[128,-389],[139,-413],[181,-424],[261,-422],[314,-427],[352,-447],[407,-442]],
   [[431,-516],[393,-566],[398,-607],[474,-703],[484,-754],[527,-821],[547,-864],[551.29,-881.09]],
   [[547,-864],[603,-825],[619.82,-806.98],[679.21,-730.29],[675.11,-727.75]],
   [[-168,-312],[-161,-287],[-155,-265]],
   [[-20,-667],[3.19,-738.73]],
   [[86.24,-655.16],[79.309,-656.317],[66.351,-669.275],[88.066,-690.991],[89.437,-697.893],
    [104.221,-710.474],[125,-731],[134.96,-737.46]],
   [[-619,-725],[-481,-725],[-381,-725],[-383,-839]],
   [[-481,-725],[-477,-811],[-480,-843],[-516,-849],[-559,-850]],
   [[-516,-849],[-515,-912],[-464,-912],[-463,-946]]
 ];
 // Keep the short routes on the same centre lines as foot navigation.
 // Sample by distance. A semicircle at either end turns people back
 // into their own lane without disappearing or crossing the verge.
 function campusTrips(){
   function loop(line,r,spacing,cycles,bridge){
     let length=0,x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
     const spans=[];
     for(const [i,[x,z]] of line.entries()){
       x0=min(x,x0);x1=max(x,x1);z0=min(z,z0);z1=max(z,z1);
       if(!i)continue;
       const [u,v]=line[i-1],d=Math.hypot(x-u,z-v),c=(x-u)/d,s=(z-v)/d;
       spans.push({x:u,z:v,c,s,d,start:length});length+=d
     }
     const half=length+PI*r,period=half*2;
     const sample=d=>{
       d-=Math.floor(d/period)*period;
       if(d>=length&&d<half||d>=half+length){
         const back=d>=half,t=(d-length-(back?half:0))/r;
         const {c,s}=back?spans[0]:spans.at(-1),[x,z]=back?line[0]:line.at(-1);
         const a=(back?-1:1)*cos(t),b=(back?-1:1)*sin(t);
         return [x+r*(b*c-a*s),z+r*(b*s+a*c),a*c+b*s,a*s-b*c]
       }
       const dir=d<half?1:-1;
       if(dir<0)d=half+length-d;
       let i=0;
       while(i<spans.length-1&&d>=spans[i+1].start)i++;
       const {x,z,c,s,start,d:len}=spans[i],t=d-start;
       let X=x+c*t,Z=z+s*t,U=c,V=s;
       const end=t>len*.5,l=end?len-t:t,adjacent=spans[i+(end?1:-1)];
       if(adjacent&&l<2.3){
         const f=(1-l/2.3)*.5;
         U+=(adjacent.c-c)*f;V+=(adjacent.s-s)*f;
         X+=(end?1:-1)*(U-c)*(2.3-l)*.5;Z+=(end?1:-1)*(V-s)*(2.3-l)*.5
       }
       const scale=dir/Math.hypot(U,V);
       U*=scale;V*=scale;
       return [X-r*V,Z+r*U,U,V]
     };
     return {x0,x1,z0,z1,period,sample,cycles,bridge,count:max(2,round(length/spacing))}
   }
   const runs=[
     // Teaching courts, residences and the two food courts.
     [1,.53,54,true],[2,.81,44,true],[3,.86,36,true],[4,.74,27,false],[5,.63,34,false],
     // East lake, playing fields and the student centre.
     [6,.49,52,false],[8,.76,63,true],[9,.89,76,true],[11,.57,42,false],
     // West gate and clinic. The two canal bridges have separate supports.
     [14,1.36,41,true,4],[15,.54,51,true],[16,.42,47,true,5]
   ];
   const trips=runs.map(([i,...p])=>{
     let line=innerPaths[i];
     if(i===6||i===9||i===14)line=line.slice(0,-1);
     if(i===15)line=[[-480.5,-735.75],...line.slice(1)]; // start beyond the gate lamps
     return loop(line,...p)
   });
   trips.push(loop(CDData.qBoardwalk.slice(0,-1),.55,56,false,'wood'));
   return trips
 }
 function qBridges(){
   for(const [i,deck] of (CDData.campusSpans||[]).entries()){
     const {u,v,w,d,a}=deck;
     deck.support=campusPart(i<4?i+6:i+8,i===5?6:10,()=>{
     const {wall,bar}=campusFrame(u,v,a);
     wall(0,0,w,d,-.52,deck.top,i===4?0x8b8982:0xd2be9d,i===4?0:paver);
     if(i===4)for(let k=-4;k<=4;k++)bar(k*2.83,0,1.86,.16,.163,.183,0xffe9a1);
     if(i===5)for(const f of [-1,1])for(const s of [-1,1]){
       const x=f*(w/2-.5),z=s*1.014;
       wall(x,z,.211,.211,.15,.94,ink);bar(x,z,.233,.228,.84,.993,0xf2cb51)
     }
     const n=ceil(w/3.15);
     for(const side of [-1,1]){
       const z=side*(d*.5-.154);
       wall(0,z,w,.243,.15,1.207,0x8c8174);
       bar(0,z,w,.34,1.163,1.259,0xf3e1bc);
       bar(0,z+side*.132,w,.032,.43,.88,0x534c43);
       for(let i=0;i<=n;i++){
         const x=(w-.38)*(i/n-.5);
         bar(x,z,.29,.39,.15,1.32,0xd8c6ad);
         bar(x,z,.349,.432,1.31,1.409,0xf5e8d0)
       }
     }
     })
   }
 }
 function qPaths(){
   qBridges();
   // The avenue, the north-south link and the eastern cross walk have
   // paving already. Stop the approach paths at each playing surface.
   for(const [i,line] of innerPaths.entries()){
     if(i===1)continue;
     const a=i===7?line.slice(3,-1):i===9?line.slice(0,-1):i===10?line.slice(0,2):line;
     path(a,i===13?2.88:i===6||i===11?3.32:i===9||i===15?6.03:i===14?10.52:i===16?3.15:4.84,
       i===14?0x8b8982:0xc6ad8c,i===14?.099:.082)
   }
   for(const t of dormitories)for(const f of [-1,1]){
     const u=f*1.18+(f>0&&t.east||0);
     const end=t.pos(u,f*(t.d/2-.1)),start=t.pos(u,f*(t.d/2+5.96));
     path([start,end],2.91,0xc9b9a6,.09)
   }
   for(const t of commons)for(const side of [-1,1])path([t.pos(0,side*(t.d/2+6)),t.pos(0,side*t.d/2)],5.31,0xcbbba4,.089);
   plaque(111,-624,'品学楼 B 区',.71);
   plaque(-178,-878,'学知苑',.42);
   plaque(171,-227,'东湖 · 观鸟',-half);
   plaque(-147,-270,'西湖 · 林间步道',half);
   plaque(-34,-870,'生活区',.25);
   plaque(421,-441,'运动场',.69);
   plaque(472,-513,'篮球场',.38);
   plaque(550,-854,'网球场',.3);
   plaque(607,-813,'羽毛球场',.34);
   const stops=[
     ['银杏大道','主楼东侧 · 沿金色树冠走到时间广场',[97,-125],[97,-245],[97,-106,6.7,97,6.2,-202,54]],
     ['品学楼','B 区 102 · 从门口进阶梯教室，靠近座位坐下',[110.63,-630.76],[118.2,-638.33],[87,-615,23,134.88,6,-666.89,60]],
     ['学知苑 1 栋','从正门上楼 · 走廊两侧是四人间和阳台',[-169.46,-1011.72],[-182,-1019],[-157,-1007,6,-182,6,-1019,61]],
     ['图书馆','时间广场西侧 · 登上水池之间的台阶进入阅览厅',[-78,-389],[-144.5,-389.46],[-46,-375,18,-144.5,14,-389,55]],
     ['东湖 · 黑天鹅','沿银杏大道转入湖边树林 · 看天鹅游过小岛',[176,-222],[193,-222],[171,-222,3.1,193,.55,-222,48]],
     ['学生活动中心','社团活动和成电舞台 · 北侧是成电会堂',[-400.54,-896.34],[-426,-889],[-390,-914,12,-426,6,-889,59]],
     ['家园 · 思源 · 学子餐厅','生活区东侧 · 到取餐窗口和长桌间逛逛',[84.79,-941.51],[80,-964],[90,-929,9,80,4,-964,58]],
     ['银桦 · 紫荆 · 芙蓉餐厅','生活区西侧 · 学知苑与学生活动中心之间',[-245.69,-889.62],[-253,-913],[-235,-878,9,-253,4,-913,58]],
     ['羽毛球场','东区运动场 · 进场按提示开局',[675.11,-727.75],[672.66,-730.91],[679,-723,4.2,672.66,1,-730.91,56]],
     ['西湖 · 林间步道','博物馆南侧 · 在湖边找黑天鹅',[-155,-265],[-181,-255],[-154,-265,4,-181,1,-255,56]],
     ['校医院','西门内 · 从学生活动中心往西到门急诊',[-559,-850],[-559,-862.5],[-555,-837,5,-559,5,-865,54]],
     ['田径场','操场中圈有足球 · 对准球门起脚',[508.4,23.22],[505.34,20.13],[577,94,33,505,1,20,53]],
     ['西门','天润路 · 过桥进入校内，北侧小桥可步行和骑车',[-612,-725],[-609,-738],[-635,-717,4.3,-607,2,-732,53]]
   ];
   for(const [i,[title,hint,[u,v],[x,z],shot]] of stops.entries()){
     mark(180+i,'电子科大 · '+title,title,hint,2.36,u,v,shot,i===4||i===9?-.048:.035,0,x,z)
   }
 }
