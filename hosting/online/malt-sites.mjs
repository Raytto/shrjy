// Shared with the packed game. Roll once from a fixed per-park seed, never
// from the client clock, camera order or a nearby player's random stream.
// Each patch includes a clear approach, its cart and room for the vendor.
export function maltSites(){
 const lawns=[
   [1931,'桂溪西园','West Guixi',[-762,-2490],[-774,-2490],[-774,-2502]],
   [1932,'桂溪东园','East Guixi',[-234,-2538],[-234,-2610],[-222,-2610]],
   [1933,'人民公园','People’s Park',[-1614,-12678],[-1626,-12678],[-1638,-12678]],
   [1934,'城南草坪','South Lawn',[-702,-6294],[-690,-6294],[-666,-6270]],
   [1935,'东城绿地','East Garden',[3258,-11394],[3318,-11250],[3402,-11310]],
   [1936,'北城公园','North Garden',[-3570,-16386],[-3438,-16314]],
   [1937,'南郊绿地','South Garden',[18,4950],[54,4950],[66,4950]],
   [1938,'南段绿道','South Greenway',[354,12450],[390,12450],[402,12366]],
   [1939,'兴隆湖边','Xinglong Lake',[246,14970],[282,14874],[234,14970]],
   [1940,'城东草坪','East Lawn',[4674,-1254],[4686,-1254],[4650,-1182]]
 ];
 const sites=lawns.map(([id,name,en,...patches])=>{
   let seed=0x73eb45cd^Math.imul(0x7f4a7c15,id);
   const roll=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
   const [x,z]=patches[Math.floor(roll()*patches.length)],dir=Math.floor(roll()*4);
   return {id,name,en,x,z,dir,s:[0,1,0,-1][dir],c:[1,0,-1,0][dir]}
 });
 return {sites,price:5}
}
