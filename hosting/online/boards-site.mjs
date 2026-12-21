// Compact surface-road geometry, never sent to the browser. The server
// recomputes the proposed point from the latest accepted walking pose.
import {inflateRawSync} from 'node:zlib';
import lanes from './boards-roads.mjs';
import {fishingWater} from './fishing-water.mjs';
import {maltSites} from './malt-sites.mjs';
import {streets} from './streets.mjs';
import avenue from './rubble-avenue.mjs';

const data=inflateRawSync(Buffer.from(lanes,'base64')),tiles=new Map();
for(let off=0;off<data.length;){
 const key=data.readInt32LE(off),end=off+6+10*data.readUInt16LE(off+4);
 if(end>data.length||tiles.has(key))throw Error('Board road tile mismatch');
 tiles.set(key,[off+6,end]);off=end
}
// Footprints stay reserved even if the building is being repaired.
const space=streets({modules:{}});
const candyCarts=maltSites().sites;
// Reuse the existing demolition masks for named attractions. A radius
// alone would block public plazas next to a tower as well as the tower.
const plots=new Map(),parcel=(i,j)=>i*1024+j;
for(const site of Object.values(avenue))for(const box of site[6]){
 const [x,z,w,d,,,bottom,top]=box;if(bottom>1.95||top<=.1)continue;
 const r=Math.hypot(w,d)+.82;
 for(let i=Math.floor((x-r)/128);i<=Math.floor((x+r)/128);i++)
   for(let j=Math.floor((z-r)/128);j<=Math.floor((z+r)/128);j++){
     const key=parcel(i,j);
     if(!plots.has(key))plots.set(key,[]);
     plots.get(key).push(box)
   }
}
function onPlot(x,z){
 const boxes=plots.get(parcel(Math.floor(x/128),Math.floor(z/128)));
 if(!boxes)return false;
 for(const [a,b,w,d,c,s,,,round] of boxes){
   const u=x-a,v=z-b;
   if(round?u*u+v*v<(w+.81)**2:
     Math.max(0,Math.abs(u*c+v*s)-w)**2+Math.max(0,Math.abs(v*c-u*s)-d)**2<.81**2)return true
 }
 return false
}
export function onBoardRoad(x,z){
 if(x>=-387&&x<=176&&z>=1682&&z<=1745)return true;
 const i=Math.floor(x/512),j=Math.floor(z/512);
 const row=tiles.get(i*512+j);
 if(!row)return false;
 const a=(x-i*512)*10,b=(z-j*512)*10;
 for(let k=row[0];k<row[1];k+=10){
   const x0=data.readInt16LE(k),z0=data.readInt16LE(k+2);
   const dx=data.readInt16LE(k+4)-x0,dz=data.readInt16LE(k+6)-z0;
   const u=a-x0,v=b-z0,r=data.readUInt16LE(k+8);
   const t=Math.max(0,Math.min(1,(u*dx+v*dz)/(dx*dx+dz*dz||1)));
   if((u-dx*t)**2+(v-dz*t)**2<=r*r)return true
 }
 return false
}
export function boardSite(p,m,ward){
 const x=Math.round((p.x+1.85*Math.sin(p.a))*100)/100;
 const z=Math.round((p.z-1.85*Math.cos(p.a))*100)/100;
 if(![m.x,m.y,m.z,x,z].every(Number.isFinite)||Math.hypot(x-m.x,z-m.z)>.08)
   return {error:'moved'};
 // Only hard, level ground. Keep the post off the two mountain routes,
 // platforms, water and decks. Client additionally checks local furniture.
 if(x< -17199||x>37799||z< -30499||z>=18880||
   x>=19744&&x<=24544&&z>=-2688&&z<=1152||
   x>=-2600&&x< -2120&&z>=-2030&&z<1880||
   Math.abs(p.y)>.56||Math.abs(m.y)>.35||Math.abs(m.y-p.y)>.45||
   fishingWater(x,z)||space.blocked(x,z,.8,.81)||onPlot(x,z)||
   candyCarts.some(q=>(q.x-x)**2+(q.z-z)**2<20))
   return {error:'ground'};
 const site={x,z,y:Math.round(m.y*100)/100,a:Math.round(-p.a*1000)/1000};
 if(onBoardRoad(x,z))return {error:'road'};
 if(ward?.inside?.(site,1)||ward?.hit?.(p,site))return {error:'course'};
 return site
}
