const pileN=ceil((CDTerrain.right-CDTerrain.left+140)/1.52),pileM=ceil((CDTerrain.bottom-CDTerrain.top+140)/1.52),usedPiles=[],pileMap=new Float32Array(16385),allEffects=[rubble,fumes,waves,sinks,leaks,cascades,vortices,glints,flying,shock,cars,crowd,blocks];
// Only sleeping bodies occupy this surface. At most 4,460 live contacts share
// a 16k table, even when the player visits opposite ends of the world.
const pileKeys=new Int32Array(16384),pileSlotMask=pileKeys.length-1;
function pileAt(x,z,create=false){
 if(!usedPiles.length&&!create)return 0;
 return lookupPile(pileKey(x,z),create)
}
function pileKey(x,z){
 return 1+clamp(floor((x-CDTerrain.left+70)/1.52),0,pileN-1)+pileN*clamp(floor((z-CDTerrain.top+70)/1.52),0,pileM-1)
}
function lookupPile(k,create=false){
 let j=Math.imul(k,0x9e3779b1)>>>18;
 while(pileKeys[j]&&pileKeys[j]!==k)j=(j+1)&pileSlotMask;
 if(!pileKeys[j]){
   if(!create)return 0;
   pileKeys[j]=k;usedPiles.push(j)
 }
 return j+1
}
function clearPiles(){
 for(const j of usedPiles){pileKeys[j]=0;pileMap[j+1]=0;PropDebris.release(j+1)}
 usedPiles.length=0
}
