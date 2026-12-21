// Server-only centre lines for public message boards. Run with --write after
// editing the street graph. No renderer, production state or browser required.
import {readFileSync,writeFileSync} from 'node:fs';
import {deflateRawSync,inflateRawSync} from 'node:zlib';
import {onlineRoads} from '../tests/chengdu-fixture.mjs';
import {sourceReader} from './sources.mjs';

const root=new URL('../src/',import.meta.url),read=name=>sourceReader(root).read(name);
const tiles=new Map(),size=512;
let count=0;
// Keep the surface layer and the full shadow of elevated roads and ramps.
// Deep tunnel sections under a lawn do not reserve its surface. Units: dm.
function add(x,z,X,Z,r){
 if(![x,z,X,Z,r].every(Number.isFinite)||r<0)throw Error('Missing board road dimensions');
 const margin=r+.9;
 for(let i=Math.floor((Math.min(x,X)-margin)/size);i<=Math.floor((Math.max(x,X)+margin)/size);i++){
  for(let j=Math.floor((Math.min(z,Z)-margin)/size);j<=Math.floor((Math.max(z,Z)+margin)/size);j++){
   const k=i*512+j;
   if(!tiles.has(k))tiles.set(k,[]);
   const row=tiles.get(k);
   row.push(Math.round(10*(x-i*size)),Math.round(10*(z-j*size)),
     Math.round(10*(X-i*size)),Math.round(10*(Z-j*size)),Math.ceil(10*margin));
  }
 }
 count++
}
function line(a,b,r,y=0,Y=0){
 if(Math.max(y,Y)<-2)return;
 if(y>Y)return line(b,a,r,Y,y);
 const dx=b[0]-a[0],dz=b[1]-a[1];
 const lo=y< -2?(-2-y)/(Y-y):0,hi=1;
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)*(hi-lo)/512));
 for(let h=0;h<n;h++){
  const u=lo+(hi-lo)*h/n,v=lo+(hi-lo)*(h+1)/n;
  add(a[0]+dx*u,a[1]+dz*u,a[0]+dx*v,a[1]+dz*v,r)
 }
}
const roads=await onlineRoads();
const paint=Function(read('metric.js')+'\n'+readFileSync(new URL('online/boards-crossings.js',root),'utf8')+'\nreturn boardPaint()')();
for(const [a,b,r] of paint)line(a,b,r);
for(const s of roads.segments){
 const radius=s.taper?Math.max(...s.taper):s.half;
 line(s.a,s.b,radius,s.y,s.y+s.dy)
}
// The original neighbourhood uses the separate paint paths in basin.js.
// Collect those control points in metres with the same map conversion.
function part(file,start,end){
 const code=read(file),a=code.indexOf(start),b=code.indexOf(end,a+1);
 if(a<0||b<=a)throw Error(file+' missing '+start);
 return code.slice(a,b)
}
const alleys=[];
for(const name of ['crossTown','eastbank','plazas','jitai','northern','urban','boulevard','commerce']){
 const src=read(name+'.js');
 for(const m of src.matchAll(/^(?:\]\))?breezeway\([^\n]+/gm)){
   const from=m[0].startsWith(']')?src.lastIndexOf('for(',m.index):m.index;
   alleys.push(src.slice(from,m.index+m[0].length))
 }
}
const legacy=Function([
 'const {min,max,ceil,sin,cos,abs,sqrt,hypot,PI,atan2,floor,round}=Math,HPI=PI/2,TAU=PI*2;',
 read('metric.js'),read('roadreal.js').replace('return {roads,ringLawns','return {westSlip,roads,ringLawns'),
 part('basin.js','function spline','const stream='),
 part('coastlife.js','const coastRd=','const crossPts='),
 part('yuanda.js','const driveways=[','const strips=driveways'),
 part('yuanda.js','const southDrives=[','const parkWays='),
 part('zhusouth.js','const paths=[','const service='),
 'const street=[];function breezeway(id,width,...pts){street.push({pts:pts.map(p=>gp(id,...p)),width})}',
 ...alleys,
 'for(const pts of driveways)breezeway(52,8.82*refPoints[52][2],...pts);',
 'for(const pts of paths)breezeway(52,6.718*refPoints[52][2],...pts);',
 'for(const pts of southDrives)street.push({pts,width:7.5});',
 'street.push({pts:road,width:strip},{pts:RoadReal.westSlip,width:9.44});',
 'return {street,roads:RoadReal.roads,bridges:RoadReal.bridges}'
].join('\n'))();
for(const q of [...legacy.street,...legacy.roads,...legacy.bridges]){
 for(let i=1;i<q.pts.length;i++){
  const a=q.pts[i-1],b=q.pts[i],elevated=legacy.bridges.includes(q);
  line(a,b,(q.drive||q.width)/2,elevated?a[2]:0,elevated?b[2]:0)
 }
}
// 4-byte signed tile + 2-byte run length, then 10 bytes per segment.
const buffers=[];
for(const [tile,row] of [...tiles].sort((a,b)=>a[0]-b[0])){
 const bytes=Buffer.alloc(6+row.length*2);
 bytes.writeInt32LE(tile);bytes.writeUInt16LE(row.length/5,4);
 row.forEach((n,j)=>bytes.writeInt16LE(n,6+2*j));
 buffers.push(bytes)
}
const bytes=Buffer.concat(buffers);
const file=new URL('../hosting/online/boards-roads.mjs',import.meta.url);
if(process.argv.includes('--write')){
 const packed=deflateRawSync(bytes,{level:9}).toString('base64');
 writeFileSync(file,"// Server data. Rebuild with node tools/boards-roads.mjs --write\nexport default '"+packed+"';\n")
}else{
 const packed=readFileSync(file,'utf8').match(/export default '([^']+)'/)[1];
 if(!inflateRawSync(Buffer.from(packed,'base64')).equals(bytes))throw Error('Message board roads changed')
}
console.log(count,'road segments,',tiles.size,'tiles,',legacy.street.length,'legacy access paths');
