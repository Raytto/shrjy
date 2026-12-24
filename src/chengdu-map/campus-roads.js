// OSM ways 285548751 / 657843301 and 484339152 / 153 / 161.
// Retire the old artificial turn in place. Its 34 reserved wire addresses
// must not suddenly spawn a prerelease traffic participant 850 m away.
formerEnds.add(30132);
function* campusRoads(){
 function lane(id,name,kind,lanes,width,oneway,line){
   const pts=line.map(([x,z])=>[x,z,0]);
   connect({id,name,kind,lanes,width,oneway,link:false,bridge:false,tunnel:false,pts},false)
 }
 const west=[-14828.5,-22741.2],east=[-14845.5,-22721.9];
 lane(51400,'西源大道','primary',3,12.05,true,[
   [-13995.5,-22169.3],[-14217.9,-22263.2],[-14274.8,-22287.6],[-14315.3,-22307.5],
   [-14338.3,-22321.6],[-14347.4,-22329.1],[-14357.8,-22337.6],[-14368.7,-22346.8],
   [-14462.8,-22425],[-14659.1,-22592.7],[-14688.9,-22618.6],west
 ]);
 lane(51401,'西源大道','primary',3,12.05,true,[
   east,[-14676.4,-22574.1],[-14649.9,-22550.7],[-14388.6,-22329.9],[-14372.7,-22316.4],
   [-14361.8,-22309.2],[-14349.4,-22301.1],[-14321.8,-22284.4],[-14284,-22264.7],[-14000.3,-22145.1]
 ]);
 // The extension now continues along Xiyuan. Keep these fourteen retired
 // slots in the handoff table without drawing the old turning apron.
 const loop=[],cx=(west[0]+east[0])*.5,cz=(west[1]+east[1])*.5;
 for(let j=0;j<=14;j++){
   const a=Math.PI*j/14,c=Math.cos(a),s=Math.sin(a);
   loop.push([cx+(west[0]-cx)*c+(west[1]-cz)*s,cz+(west[1]-cz)*c-(west[0]-cx)*s])
 }
 lane(51402,'回转车道','primary',2,7.9,true,loop);
 yield;
 // The two campus approaches land on existing at-grade vertices of the
 // ring, flanking its water crossing. Do not put road traffic on the bridge.
 lane(51403,'知识广场北路','residential',2,7.2,false,[
   [-6855.9,-2040.8],[-6873.3,-2037.8],[-7074.2,-1891.5],[-7116,-1854.6]
 ]);
 lane(51404,'知识广场东路','residential',2,7.2,false,[
   [-6775,-1996.9],[-6790.1,-1995.2],[-6963.6,-1866.7],[-7050,-1800.7],[-7060,-1802.1]
 ]);
 lane(51405,'知识广场环道','residential',2,7.6,true,[
   [-7056.8,-1836],[-7062.6,-1846.2],[-7071.2,-1854.3],[-7081.8,-1859.5],[-7093.6,-1861.3],
   [-7105.3,-1859.6],[-7116,-1854.6],[-7125.7,-1845.3],[-7131.7,-1833.3],[-7133.2,-1820.1],
   [-7130.2,-1807.1],[-7122.9,-1795.8],[-7112.2,-1787.7],[-7099.3,-1783.6],[-7085.8,-1784],
   [-7075.6,-1787.6],[-7066.8,-1793.8],[-7060,-1802.1],[-7055.4,-1812.9],[-7054.3,-1824.5],[-7056.8,-1836]
 ]);
 yield
}
