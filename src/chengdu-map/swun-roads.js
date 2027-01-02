// CDRoads and CDPlaces are separate closures. Keep this projection
// local to the road generator when the places transform is private.
// Retire obsolete unnamed internal service lanes inside the campus so they
// retain wire slots without cutting through plazas, gates or lawns.
for(const id of [
 81815,81816,81817,81818,81819,81820,81821,81822,81823,84741,85414,85415,85416,86101,86102,
 88419,88420,94163,94164,94165,94166,94167,94168,94169,94170,94171,94172,94173,94175
])formerEnds.add(id);
function* swunRoads(){
 const c=Math.cos(-.218),s=Math.sin(-.218);
 const swunB_project=typeof SWUN_WORLD==='function'?SWUN_WORLD:
   (u,v)=>[-10075+u*c-v*s,-2565+v*c+u*s];
 const swunB_point=([u,v])=>{
   const [X,Z]=swunB_project(u,v);
   return [X,Z,0]
 };
 // Exact zero-grade junctions in outer-data. Reuse the world points
 // without round-tripping them through the campus grid.
 const dajian=[-9788.9,-2311.2,0],west=[-10614,-2460.1,0];
 const northEast=[-9787.1,-2667.5,0],east=[-9650,-2698.7,0];
 const northWest=[-10364.6,-2598.1,0],north=[-9828.9,-2863.6,0];
 const swunB_road=(id,name,line,width=5.2,oneway=false)=>{
   const pts=line.map(p=>p.length===3?p.slice():swunB_point(p));
   connect({id,name,kind:'service',lanes:oneway?1:2,width,oneway,bridge:false,
     tunnel:false,link:false,outer:true,postSurvey:true,pts},false)
 };
 // The gate reference is the centre of the lettering pylon. Separate the
 // driving lines at the median before reaching the two guardhouses.
 const gate=[225.7,298.5];
 for(const side of [1,-1]){
   const u=gate[0]+side*7.2;
   const line=[dajian,[u,307],[u,gate[1]],[u,287],[u,238],[u,218],[u,203]];
   swunB_road(side>0?65000:65001,'大件路文星段·西南民大南门',side>0?line:line.reverse(),4.4,true)
 }
 yield;
 swunB_road(65002,'金杏大道',[[-268,203],[-130,203],[13,203],[155,203],
   [218.5,203],[232.9,203],[288,203],[417,203]],7.2);
 swunB_road(65003,'银杏大道',[[-277,62.7],[-130,62.7],[13,62.7],
   [155,62.7],[197,62.7],[288,62.7],[417,62.7]],7.2);
 swunB_road(65004,'昆明路',[[13,3],[13,62.7],[13,138],[13,203]]);
 swunB_road(65005,'渝州路',[[155,44],[155,62.7],[155,135],
   [147.5,150],[147.5,187],[155,203]]);
 swunB_road(65006,'蓉城路',[[288,3],[288,62.7],[288,154],[288,203]]);
 yield;
 // Surface service road 5415 meets the west frontage south of the cut.
 // Route west of express center, stadium stand and gym, then south along v=290.
 swunB_road(65007,'西南门联络道',[west,[-527,-13.6],[-506.7,-13.6],[-506.7,1],
   [-489,12],[-489,36],[-476,50],[-476,195],[-476,276],[-468,290],[-268,290]]);
 swunB_road(65008,'西区体育路',[[-268,290],[-268,203],[-268,180],[-277,160],[-277,62.7],[-277,3]]);
 yield;
 // At Yingyue the pedestrian crossing takes the waterfront. Vehicles
 // follow the two sides of the pond without crossing the water.
 swunB_road(65009,'红杏大道',[northWest,[-276,-115],[-130,-115],[24,-115]]);
 swunB_road(65010,'东北门联络道',[northEast,[303,-60],[348.7,-60],[348.7,-45.5],[348.7,-35],[444,-35],east],4.2);
 swunB_road(65011,'春晖环路西段',[[175,-115],[175,-168],
   [175,-244],[266,-244],north,[390,-238]]);
 swunB_road(65012,'春晖环路东段',[[390,-238],[390,-166],[390,-88],
   [390,-60],[348.7,-60],[348.7,-53]]);
 // Smooth 8-segment arc replacing the sharp 90° L-corner beside Bozhi Hall.
 const bozhiArc=[];
 for(let i=0;i<=8;i++){
   const a=-Math.PI/2-i*(Math.PI/2)/8;
   bozhiArc.push([184+9*Math.cos(a),-64-9*Math.sin(a)])
 }
 swunB_road(65013,'春晖环路南段',[[390,-60],[268,-60],[230,-60],[221,-57.5],
   [212,-55],...bozhiArc,[175,-115]],4.6);
 yield;
 swunB_road(65014,'北区生活大道',[[-130,-115],[-130,-218],
   [-116,-236],[-116,-275],[-116,-356],[-116,-414]]);
 // Smooth 8-segment arc replacing the sharp NW corner of 65015.
 const pondArc=[];
 for(let i=0;i<=8;i++){
   const a=Math.PI+i*(Math.PI/2)/8;
   pondArc.push([44+20*Math.cos(a),-224+20*Math.sin(a)])
 }
 swunB_road(65015,'映月潭西路',[[24,-115],...pondArc,
   [155,-244],[175,-244]]);
 // Smooth circular U-turn replacing polygonal road 85414 while preserving exact end nodes.
 const orig5414=typeof CDData!=='undefined'&&CDData.outer?.roads?.[5414]?.pts;
 if(orig5414?.length>=2){
   const uArc=[];
   for(let i=0;i<=16;i++){
     const a=-Math.PI/2-i*Math.PI/16;
     uArc.push(swunB_point([199.0+15.0*Math.cos(a),-24.8+15.0*Math.sin(a)]))
   }
   const pts=[orig5414[0].slice(),swunB_point([303.3,-39.8]),...uArc,swunB_point([298.9,-9.8]),swunB_point([428,-9.8]),orig5414[orig5414.length-1].slice()];
   connect({id:65016,name:'民大路辅道',kind:'tertiary',lanes:2,width:6.4,oneway:false,bridge:false,
     tunnel:false,link:false,outer:true,postSurvey:true,pts},false)
 }
 // Smooth circular U-turn replacing road 85415, looping east of the West Tunnel portal.
 const orig5415=typeof CDData!=='undefined'&&CDData.outer?.roads?.[5415]?.pts;
 if(orig5415?.length>=2){
   const wArc=[];
   for(let i=0;i<=12;i++){
     const a=Math.PI/2-i*Math.PI/12;
     wArc.push(swunB_point([-288.0+15.0*Math.cos(a),-27.6+15.0*Math.sin(a)]))
   }
   const pts=[orig5415[0].slice(),swunB_point([-548.93,-14.16]),swunB_point([-527,-13.6]),
     swunB_point([-506.7,-13.6]),swunB_point([-408,-12.8]),...wArc,
     swunB_point([-408,-42.2]),swunB_point([-502.8,-39.78]),orig5415[orig5415.length-1].slice()];
   connect({id:65017,name:'民大路辅道',kind:'tertiary',lanes:2,width:5.6,oneway:true,bridge:false,
     tunnel:false,link:false,outer:true,postSurvey:true,pts},false)
 }
 yield
}
