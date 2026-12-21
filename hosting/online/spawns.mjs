// Ground-level walkable sites in world metres. The last number is yaw in
// radians. Check these against the live client geometry in tests/spawns-map.mjs.
const sites=rows=>Object.freeze(rows.map(([x,z,a])=>Object.freeze({x,y:.08,z,a})));
export const parkSites=sites([
 [-165.18,191.83,1.58],[-162.18,194.83,1.58],
 // D west, centre, south and courtyard paths
 [-177,3,3.14],[-63,87,3.14],[-105,27,3.14],[-117,135,3.14],
 [-165,75,3.14],[-63,159,-2.36],[-177,135,2.36],[-165,249,.79],
 [-63,39,3.14],[-63,201,-.79],[-147,27,3.14],[-183,39,2.36],[-63,123,3.14],
 // South bank path and C ring, still inside the D4 simulation cell
 [-27,249,-1.57],[-99,231,-.79],[-63,249,0],[-231,99,2.36],[-231,249,.79],
 [-237,171,1.57],[-237,33,3.14],[-219,207,0],[-219,135,2.36],[-219,63,3.14]
]);
const [westGate,steps]=parkSites;
// Global Center to Yuanda. Even their stationary 264 m interest sets on
// the 256 m zone grid are pairwise disjoint and clear of the park's sets.
export const hubs=sites([
 [-704.6,-3206.74,3.14],[-1384.81,-2873.01,2.36],[95.43,-2422.1,-2.36],
 [-736.44,-2158.47,3.14],[-1221.12,-1492.69,1.57],[106.23,-1448.86,-1.57],
 [-569.57,-937.18,0],[-1229.92,-168.63,.79],[-1337.87,840.76,0],[-380.47,1129.86,0]
]);
// The first ten sites keep disjoint interest sets. Further arrivals
// get thirty additional, distinct owner cells with some shared subscribers.
export const corridorSites=Object.freeze([...hubs,...sites([
 [-153.44,-275.09,1.61],[-612.81,283.84,3.12],[-1379.72,-2240.27,1.57],
 [-1371.3,-759.59,1.56],[14.51,-861.82,1.37],[-657.64,-1534.81,3.12],
 [-1391.61,270.35,-3.02],[-90.49,-2023.94,3.14],[-169.19,751.87,0.52],
 [-562.09,-511.71,3.12],[-316.94,-3379.67,3.13],[-987.91,-2866.47,1.54],
 [-227.63,-1239.9,1.57],[-615.99,-2532.89,3.12],[-1010.57,626.43,1.6],
 [-1039.82,-916.33,1.45],[-334.77,-3039.18,3.13],[-1020.63,-1750.08,1.57],
 [-1389.66,-1920.85,1.57],[-1018.74,308.09,2.23],[-1004.86,-1259.17,1.57],
 [-486.64,-1797.01,0.75],[-523.57,851.62,3.12],[62.14,-1759.28,3.09],
 [-554.88,-213.01,3.12],[-254.54,-744.23,1.55],[-1398.11,-1260.32,1.58],
 [-691.92,-2813.95,3.11],[-1010.78,-2245.27,1.55],[-250.41,-2257.18,1.46]
])]);
const distance2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2;

// Count a 256 m radius around the west gate, including reconnects. Crossing
// the edge of the D4 cell by a few steps should not immediately free space.
// With 20 nearby and at most 29 incumbents, at most 9 can occupy the 10
// corridor sites. The widest gap avoids their cells too (see spawns.test).
export function chooseSpawn(players){
 const people=Array.from(players.values?.()??players);
 const nearby=people.filter(p=>distance2(westGate,p)<=256**2);
 if(!nearby.length)return {...westGate};
 // Keep the first pair on the open D4 entrance apron, facing the same door.
 if(nearby.length===1&&distance2(westGate,nearby[0])<=1)return {...steps};
 const open=hubs.filter(s=>people.every(p=>distance2(s,p)>600**2));
 const pool=nearby.length<20?parkSites:open.length?open:corridorSites;
 let best,gap=-1;
 for(const site of pool){
   let nearest=Infinity;
   for(const p of people)nearest=Math.min(nearest,distance2(site,p));
   if(nearest>gap){best=site;gap=nearest}
 }
 return {...best}
}
