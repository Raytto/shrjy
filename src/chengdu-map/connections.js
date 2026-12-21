 // Additional connections derived from © OpenStreetMap contributors,
 // ODbL 1.0. See tools/chengdu/README.md for sources and game-only changes.
 // Append after the existing water and road indices. This keeps old netIndex
 // values stable for traffic, saved replays and cross-client ownership.
 function* completeCorridors(){
   function add(id,name,kind,lanes,width,pts,link=false,oneway=true,traced=false){
     const p=pts.map(([x,z,y=0])=>[x,z,y]);
     const r={id,name,kind,lanes,width,oneway,link,traced,pts:p,
       bridge:p.some(o=>o[2]>=2),tunnel:p.some(o=>o[2]<-2)};
     if(id>=30021&&id<=30030)originalBores.add(r);
     connect(r,false)
   }
   // Shiyang. The source excludes the short link marked access=no.
   // In the game the high viaduct gets its own descending slip road
   // ending on the existing southbound branch before Jiannan Avenue.
   add(30001,'石羊立交','trunk',1,5.2,[
     [-2613.3,-6298.1,7.64],[-2612.35,-6284.4,6.37],[-2612.64,-6269.1,5.03],
     [-2614.14,-6251.7,3.56],[-2616.5,-6237.3,2.335]
   ],true);
   // The broad G4202 crop stops before the service street and signal.
   // Keep D-exit traffic off the trunk; continue via Shengxing Street.
   add(30002,'剑南大道辅道','secondary',1,5.6,[
     [-2934,-3038.3],[-2934.4,-3029.9],[-2933.4,-3020],[-2924.9,-2990.1],
     [-2909.5,-2953.1],[-2896.6,-2937.1],[-2859.1,-2893.4],[-2845.2,-2872.5],[-2835.4,-2848.6]
   ]);
   add(30003,'剑南大道辅道','secondary',2,7.9,[
     [-2835.4,-2848.6],[-2825.9,-2817],[-2822.2,-2800.1],[-2818.5,-2693.7],[-2820.1,-2677.6],
     [-2824.5,-2671],[-2833,-2666.8],[-2844,-2663.7],[-2854.9,-2663.3]
   ]);
   add(30004,'盛兴街','secondary',2,7.9,[
     [-2854.9,-2663.3],[-2995.5,-2704.2],[-3009.2,-2707.7],[-3025.8,-2709.2],[-3038.9,-2709.2],
     [-3055,-2706.1],[-3072.9,-2700.9],[-3093.8,-2693.2],[-3123.4,-2678.9],[-3148,-2662],
     [-3162.7,-2647.5],[-3190.1,-2606.5],[-3198.8,-2592.7],[-3208.4,-2562.9],[-3217.7,-2479],[-3234,-2340.8]
   ]);
   add(30005,'富华北路','secondary',2,7.9,[[-3234,-2340.8],[-3236.7,-2325.4]]);
   add(30006,'天府一街','secondary',2,7.9,[
     [-2653.6,-2222.7],[-2769.6,-2221.5],[-2808.1,-2224.8],[-2832.7,-2230.2],
     [-2962.8,-2268],[-3073.8,-2298.6],[-3206.7,-2333],[-3234,-2340.8]
   ]);
   add(30007,'天府一街','secondary',2,7.9,[
     [-3236.7,-2325.4],[-3022.5,-2266.4],[-2808.5,-2207],[-2769,-2207],[-2613.3,-2209.4]
   ]);
   add(30008,'剑南大道辅道','secondary',2,7.9,[
     [-2808.5,-2274.1],[-2808.1,-2224.8],[-2808.5,-2207],[-2809.2,-2149.7]
   ]);
   add(30009,'剑南大道辅道','secondary',2,7.9,[
     [-2768.6,-2148.8],[-2769,-2207],[-2769.6,-2221.5],[-2771.4,-2261.8]
   ]);
   add(30010,'剑南大道辅道','secondary',1,5.2,[
     [-2809.2,-2149.7],[-2807.2,-2142.7],[-2802.4,-2137.7],[-2796,-2135.5],[-2783,-2135],
     [-2775.2,-2137.8],[-2770.2,-2142.9],[-2768.6,-2148.8]
   ],true);
   // Restore both halves of the Tianfu 1st Street tunnel. Return traffic
   // through a signed turning bay past the portals instead of blank sky.
   add(30011,'剑南大道','trunk',3,12.1,[
     [-2796.5,-2270.1,-6.68],[-2795.1,-2185,-7.15],[-2794.7,-2154.2,-6.1],
     [-2794.44,-2137,-5.28],[-2794.23,-2066,-.82],[-2794,-2043],[-2793.6,-1944.7]
   ]);
   add(30012,'剑南大道','trunk',3,12.1,[
     [-2782,-1945.5],[-2782.55,-2043],[-2782.8,-2066,-.82],[-2783,-2137,-5.28],[-2783.2,-2154.5,-6.1],
     [-2783.6,-2185,-7.15],[-2784.3,-2266,-6.66]
   ]);
   add(30013,'回转车道','trunk',1,5.2,[
     [-2793.6,-1944.7],[-2796.7,-1916],[-2800.1,-1902],[-2800.4,-1894],[-2797.6,-1887.1],
     [-2791.3,-1883.7],[-2784.1,-1883.4],[-2777.8,-1886.7],[-2775.2,-1894],[-2775.5,-1902],
     [-2778.9,-1916],[-2782,-1945.5]
   ],true);
   // These high-speed roads were clipped in pairs outside the bypass.
   // A signed return ramp at the edge keeps players on the same grade,
   // including at the two adjacent levels of the Airport Expressway.
   // These turnaround bays are fictional. They are not real exits.
   add(30014,'黄荆路匝道','secondary',1,5.2,[
     [-4457.3,-3299.9],[-4471.9,-3268.6],[-4488.5,-3243.9],[-4499.9,-3223]
   ],true);
   add(30015,'黄荆路匝道','secondary',1,5.2,[
     [-4653.1,-3280.7],[-4637.1,-3319.6],[-4632.9,-3346.7],[-4634.4,-3365.3],[-4642.7,-3390.4],
     [-4653.5,-3408.9],[-4668.1,-3425.2,-.36],[-4685.8,-3441.7,-.7]
   ],true);
   // A divided street should not send a turning lane across the
   // opposing carriageway. Return both collectors to their own
   // side of Panda Avenue ahead of the junction with Lüzhu Lane.
   add(30016,'熊猫大道辅道','secondary',1,5.2,[
     [6212.6,-20661.5],[6218.2,-20679.9],[6225.8,-20695.4],[6245.2,-20717.1],[6254.7,-20737.1]
   ],true);
   add(30017,'熊猫大道辅道','secondary',1,5.2,[
     [6305.6,-20866.8],[6295.7,-20849],[6277.2,-20831.8],[6243.8,-20809.9],[6230.8,-20795.1]
   ],true);
   add(30018,'回转匝道','secondary',1,5.2,[
     [3809.2,-27217.7],[3807.6,-27221.7],[3805.1,-27223.4],[3802.2,-27223.9],[3798.7,-27223.1]
   ],true);
   add(30019,'回转匝道','secondary',1,5.2,[
     [13873.2,-1620.7],[13874.6,-1625.5],[13874.3,-1629.4],[13872.3,-1632.5],
     [13868.5,-1633.1],[13865.8,-1631.7],[13862.7,-1626.4]
   ],true);
   // Surface/underground connections inside the earlier park survey.
   // Traced streets already have their own paint in the ground texture.
   // Their matching centrelines are for steering and routing only.
   add(30021,'锦悦东路接线','secondary',2,8.1,[
     [-280.1,-3643.9],[-299.9,-3596.1],[-317.2,-3557.8],[-323.9,-3538.4],[-327.03,-3519.34]
   ],true);
   add(30022,'回转车道','trunk',1,5.4,[
     [546.2,-1989.6],[553.1,-1983.5],[558.8,-1977.6],[563.2,-1974.8],
     [566.9,-1974.2],[570.5,-1975.6],[572.5,-1978.8],[572.3,-1982.5],[570.2,-1985.6],[562.5,-1992.4]
   ],true);
   // The existing deck carries the traffic across the mouth of the two
   // Jincheng Avenue ramps. Do not build a second deck over its surface.
   add(30023,'金融城地下环廊','secondary',1,5.2,[
     [567.2,-4018.9,1.82],[565.9,-4012.9,1.89],[564,-4008.6,1.99],[560.7,-4003.9,2.12]
   ],true,true,true);
   add(30024,'泰宁一路','secondary',1,5.2,[
     [568.68,-4603.71],[563.8,-4601.1],[561.4,-4597.5],[561,-4592.2]
   ],true);
   add(30025,'泰宁一路','secondary',2,10.18,[
     [568.68,-4603.71],[709.44,-4600.99],[728,-4601.19],[880.35,-4602.79],[966.05,-4603.71],[1008,-4603.71]
   ],false,false,true);
   add(30026,'泰宁一路','secondary',2,8.2,[
     [1008,-4603.71],[1024,-4601.7],[1054,-4595.7],[1080,-4594.12]
   ],false,false);
   add(30027,'泰宁一路','secondary',1,5.2,[
     [1008,-4603.71],[1020,-4598.4],[1034.8,-4590.7],[1047.5,-4587],[1080,-4586.61]
   ],true);
   add(30028,'泰治路','secondary',2,7.4,[
     [874.76,-4735.5],[1028,-4735.5],[1080,-4735.5]
   ],false,false);
   add(30029,'泰治路','secondary',1,5.2,[
     [1080,-4741.22],[1055.1,-4740.7],[1043.5,-4739.1],[1028,-4735.5]
   ],true);
   add(30030,'金融城东街','secondary',2,11.65,[
     [874.76,-4735.5],[880.35,-4602.79],[884.4,-4506.51],[896.07,-4292.66],[896.07,-4285.28]
   ],false,false,true);
   // Open ends of clipped local underpasses. Ease the grade out of the
   // trench before reaching the next intersection. On roads that leave
   // the playable city, bring drivers back to the other half of the road.
   add(30031,'簇马路二段','secondary',2,8.2,[
     [-9060.1,-5710.3,-7.6],[-9045,-5720.4,-7.23],[-9021,-5736.6,-5.31],
     [-8981.1,-5763.1,-1.62],[-8962.6,-5775.6,-.24],[-8949.5,-5783.2]
   ],false,false);
   add(30032,'新富街','tertiary',2,7.9,[
     [5819.9,-2764.7,-7.6],[5835.5,-2745.7,-7.27],[5853.1,-2724.1,-5.47],
     [5887.1,-2682.3,-1.23],[5903.5,-2662.1,-.18],[5911.1,-2652.8],[5941.5,-2615.4]
   ],false,false);
   add(30033,'丰收路','tertiary',2,7.9,[
     [5042,-4590.4,-7.6],[5031.7,-4549.8,-7.5],[5026.2,-4526.8,-6.51],
     [5018.8,-4493.3,-3.78],[5014.4,-4466.7,-1.49],[5014,-4445.4,-.32],[5017.2,-4428.2],
     [5026.7,-4395.3],[5033.9,-4374.8],[5037.9,-4357.8]
   ],false,false);
   add(30034,'黄荆路辅道','tertiary',2,7.6,[
     [-4464.7,-3411.4,-2.43],[-4447.3,-3422.8,-2.11],[-4434.5,-3435.3,-.97],
     [-4424.9,-3449.8,-.16],[-4418,-3467.3],[-4414.5,-3493.2],[-4415.3,-3521.4],[-4418.6,-3544.4]
   ],false,false);
   function bulb(id,x,z,dx,dz){
     const l=hypot(dx,dz),co=dx/l,si=dz/l;
     const curve=[[0,0],[12,3.3],[25,10.6],[33,12.5],[39.6,11.4],[45.1,6.7],[47.2,0],
       [45.1,-6.7],[39.6,-11.4],[33,-12.5],[25,-10.6],[12,-3.3],[0,0]];
     add(id,'回转车道','tertiary',1,5.6,curve.map(([u,v])=>[x+co*u-si*v,z+si*u+co*v]),true)
   }
   bulb(30035,-9862.3,-5164.7,-36.5,28.3);
   bulb(30036,5941.5,-2615.4,30.4,37.4);
   const pairs=[
     [889,888],[12939,12937],[12958,12952],[14587,14590],[14861,14862],[14878,14879],[16828,20444],[19856,19855],
     [12943,12938],[14547,14546],[15115,15116],[19550,19549],[19698,19701],
     [0,1],[3,2],[442,440],[511,510],[701,702],[873,872],[924,923],[1243,1244],[1426,1428],
     [12936,12935],[12964,12978],[12997,12995],[13389,13388],[13390,13391],[13393,13392],[13395,13396],
     [13397,13398],[14182,14181],[14186,14183],[14541,14543],[14661,14550],[15114,15143],
     [16505,16506],[16827,16826],[19159,19154],[20190,20191],[20324,20262],[20330,20329],
     [20366,20377],[20428,20430],[20431,20429],[14708,14709],[13048,13049],[13051,13052],
     [890,886],[906,904]
   ];
   const longReturns=pairs.length;
   pairs.push([14592,14591],[14890,14890],[14549,14545],[19552,19551],[1233,1234],
     [14166,14167],[19615,19616],[12977,12996],[1418,1419],[20256,19978],[107,108]);
   const feeders=[
     [14544,14542,14547],[16508,16507,16505],[19613,19614,16827],[20363,20379,20366],[20314,20316,20324],
     [97,96,0],[89,93,511],[1429,1427,1426],[1435,1434,924],[703,704,701],[891,887,890],
     // These two collector roads only carry outbound traffic. Returning
     // drivers already share the main line into central Chengdu.
     [13387,null,13395],[14660,null,14661]
   ];
   const wanted=new Set([...pairs,...feeders].flat()),enter=new Map(),leave=new Map(),bay=new Map();
   for(let i=0;i<segments.length;i++){
     if((i&4095)===4095)yield;
     const s=segments[i];
     if(s.k<0||!wanted.has(s.r.id))continue;
     if(!leave.has(s.r.id))leave.set(s.r.id,s);
     enter.set(s.r.id,s)
   }
   for(const [i,[out,back]] of pairs.entries()){
     const a=enter.get(out),b=leave.get(back);
     if(!a||!b)continue;
     // Build from unadjusted vertices. connect() applies the same deck
     // offset to the shared end once, including when editing a grade.
     const [x,z,y]=a.r.pts[a.r.pts.length-1],[X,Z,Y]=b.r.pts[0];
     const len=hypot(a.co-b.co,a.si-b.si),co=(a.co-b.co)/len,si=(a.si-b.si)/len;
     const gap=(X-x)*si-(Z-z)*co,offset=(X-x)*co+(Z-z)*si;
     // Local paired streets have much less room at the crop. A single
     // turning lane keeps the bays clear of the parallel expressways.
     const local=i>=longReturns;
     if(len<1.92||gap<(local?5.2:6)||gap>85||abs(offset)>205||abs(Y-y)>2)continue;
     const lanes=local?1:min(2,a.r.lanes,b.r.lanes),width=lanes===1?5.2:7.9;
     const radius=local?max(16,gap*.5+4):max(24+lanes*3+(a.k===0?12:0),gap*.5+8);
     const spread=radius-gap*.5,lead=max(0,offset)+(local?max(48,spread*3.8):max(134,spread*4.8));
     const n=local?6:8,arc=local?14:18,pts=[];
     function point(u,v){
       const t=pts.length/(2*n+arc);
       pts.push([x+co*u+si*v,z+si*u-co*v,mix(y,Y,t)])
     }
     // Ease away from the median at both ends. Match each approach's
     // heading instead of assuming the cut lines are perfectly parallel.
     const ease=t=>t*t*(3-2*t),k=a.co*si-a.si*co,h=b.si*co-b.co*si;
     for(let j=0;j<n;j++){
       const f=j/n;
       point(lead*f,-spread*ease(f)+k*lead*f*(1-f)**2)
     }
     for(let j=0;j<=arc;j++)point(lead+radius*sin(j*PI/arc),gap*.5-radius*cos(j*PI/arc));
     for(let j=n-1;j>=0;j--){
       const f=j/n;
       point(offset+(lead-offset)*f,gap+spread*ease(f)+h*(lead-offset)*f*(1-f)**2)
     }
     pts[0]=[x,z,y];pts[pts.length-1]=[X,Z,Y];
     add(30100+i,'回转车道',a.r.kind,lanes,width,pts,true);
     bay.set(out,pts)
   }
   const puxin=bay.get(13395);
   if(puxin)add(30037,'千子门路匝道','secondary',1,5.2,[
     puxin.at(-6),[-13685.2,-10401.3],[-13671,-10401.6],[-13656.2,-10401.6],[-13626.4,-10402.5]
   ],true);
   add(30038,'熊猫大道辅道','secondary',1,5.2,[
     [6125.3,-20577.4],[6106.8,-20555.8],[6088.9,-20531.7],[6061.3,-20495.9],
     [6037.9,-20470.4],[6014.8,-20447.6]
   ],true);
   const outer=bay.get(701);
   if(outer)add(30020,'回转匝道','secondary',1,5.2,[
     [21000,-6060.6],[21014.2,-6059.9],[21030.3,-6059.6],outer[3]
   ],true);
   // Narrow collector lanes sometimes end a few metres outside the
   // parallel motorway. Merge them into the same return bay instead of
   // building another loop through it. Avoid crossing opposing traffic.
   for(const [i,[out,back,central]] of feeders.entries()){
     const u=enter.get(out),v=leave.get(back),r=bay.get(central);
     if(!u||back&&!v||!r)continue;
     function join(s,reverse){
       const pts=s.r.pts,start=reverse?pts[0]:pts[pts.length-1],dir=reverse?-1:1;
       const [x,z,y]=start;
       const step=k=>r[reverse?r.length-1-k:k];
       const pick=central===16505?8:central===16827?5:6;
       const end=step(pick),prior=step(pick-1),d=hypot(end[0]-x,end[1]-z);
       const h=hypot(end[0]-prior[0],end[1]-prior[1]);
       const trail=[];
       for(let j=0;j<=9;j++){
         const t=j/9,w=t*t*(3-2*t),l=d*t*(1-t)**2*dir,m=d*t*t*(1-t)/h;
         trail.push([mix(x,end[0],w)+l*s.co-m*(end[0]-prior[0]),
                     mix(z,end[1],w)+l*s.si-m*(end[1]-prior[1]),mix(y,end[2],t)])
       }
       add(30200+i*2+Number(reverse),'回转匝道','secondary',1,5.2,reverse?trail.reverse():trail,true)
     }
     join(u,false);if(v)join(v,true)
   }
   yield* supplement();
   function* supplement(){
     // Keep the first 164982 segment IDs intact for the old client.
     const polar=[-418.24,5188,0];
     for(let i=CDData.baseRoads;i<CDData.roads.length;i++){
       const r={...CDData.roads[i],id:40000+i-CDData.baseRoads};
       // Only the timed jump now starts at seaStart-41. The parallel
       // road continues straight to the amphibious gate on the beach.
       if(r.name==='海风之门')r.pts=[r.pts[0],[r.pts[0][0],seaStart-6,0]];
       // Split at the drop-off mouth in place of an interpolated knot.
       // The 526 m span still has three segments and keeps every old ID.
       if(r.id===43350)r.pts=[...r.pts.slice(0,2),polar,...r.pts.slice(2)];
       connect(r,false);
       if((i&63)===63)yield
     }
     for(let i=CDData.baseRivers;i<CDData.rivers.length;i++){
       connect({...CDData.rivers[i],id:60000+i-CDData.baseRivers},true);
       if((i&7)===7)yield
     }
     if(!(CDData.roads.length>CDData.baseRoads))return;
     // OSM 297693481 continues past Jinshui Road to the memorial. Bend the
     // eastern approach north onto the game terrace and widen the tight cap
     // into a 19 m return. Both ends reuse the actual one-way lane nodes.
     const approach=[
       [3322.1,-1655.7],[3397.5,-1604.3],[3643.5,-1446.3],[3751.4,-1375.7],
       [3849.5,-1311.6],[3885,-1289.4],[3948.6,-1256.4],[4155.8,-1156],
       [4228.6,-1121.8],[4290,-1095],[4341,-1074],[4388,-1056],[4435,-1038],
       [4485,-1020],[4520,-1007],[4541,-997.2],[4562,-988.1],[4572,-985.6]
     ];
     for(let i=0;i<=18;i++)approach.push([4580+19*sin(i*PI/18),-1004+19*cos(i*PI/18)]);
     add(50001,'大安桥路','tertiary',2,7.9,approach.concat([
       [4558,-1024],[4535,-1024.7],[4510,-1025.8],[4485,-1030],[4438.5,-1047.5],
       [4392.1,-1065],[4345,-1083],[4294,-1104.5],[4232.6,-1131.2],[4158.7,-1165.7],
       [3948.6,-1266.2],[3889,-1297.8],[3854.7,-1319.8],[3756.7,-1384.9],
       [3650.9,-1456.4],[3404,-1614.6],[3322.7,-1666.7]
     ]));
     // Small public approach between the aquarium and the southern
     // frontage. The driving loop is a gameplay drop-off, not an OSM
     // right-of-way. Its throat must meet the northbound service street.
     const name='极地公园南侧便道',throat=[-162,5188];
     add(50002,name,'tertiary',2,8,[polar,[-385,5188],[-276,5188],throat],false,false);
     const loop=[throat];
     for(let j=1;j<7;j++){
       const t=j/7;loop.push([-162+31*t,5188+8*t*(2-t)])
     }
     for(let j=0;j<=18;j++)loop.push([-131+11*sin(PI*j/18),5185+11*cos(PI*j/18)]);
     for(let j=6;j>0;j--){
       const t=j/7;loop.push([-162+31*t,5188-14*t*(2-t)])
     }
     add(50003,name,'tertiary',1,5.6,loop.concat([throat]))
   }
 }
