// Bake *possible* pitch centres against the game's measured street graph.
// Scene occupation, operating hours and legacy courtyards are checked in play.
// The two sides use the same survey. Supplying a position is never a purchase.
import {onlineRoads} from '../tests/chengdu-fixture.mjs';
import {sourceReader} from './sources.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {streetMenu} from '../hosting/online/chengdu-menu.mjs';

const roads=await onlineRoads(code=>code.replace('qa:{fine,cell,','qa:{freeLots,blocks,fine,cell,'));
const {widthAt,freeLots,blocks}=roads.qa;
const cells=new Map(),grid=new Map(),histogram={},stats={candidates:0,food:0,bench:0,alleys:0,roadClass:{},areas:{}};
function noise(x){
 x=Math.imul(x^(x>>>16),0x7feb352d);
 x=Math.imul(x^(x>>>15),0x846ca68b);
 return ((x^(x>>>16))>>>0)/4294967296
}
const index=(x,z)=>Math.floor(x/42)*4096+Math.floor(z/42);
function room(x,z,gap){
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
   const sites=grid.get(index(x,z)+4096*i+j);if(!sites)continue;
   if(sites.some(p=>(p.x-x)**2+(p.z-z)**2<Math.min(p.gap,gap)**2))return false
 }
 return true
}
function store(x,z,yaw,type,gap,s){
 const i=Math.floor(x/192),j=Math.floor(z/192),cell=(i+256)*512+j+256;
 const key=index(x,z);
 if(!grid.has(key))grid.set(key,[]);
 grid.get(key).push({x,z,gap});
 if(!cells.has(cell))cells.set(cell,[]);
 const row=cells.get(cell),u=Math.round((x-i*192)*16),v=Math.round((z-j*192)*16);
 if(row.length>=31*5||u<0||v<0||u>=3072||v>=3072)throw Error('cell overflow');
 const packedType=s.legacy?(type===255?254:type+128):type;
 row.push(u>>4,((u&15)<<4)|(v>>8),v&255,Math.round(yaw*128/Math.PI)&255,packedType);
 histogram[type]=(histogram[type]||0)+1;
 stats.roadClass[s.k]=(stats.roadClass[s.k]||0)+1;
 const a=z< -5900?'old':z<2600?'park':'south';
 stats.areas[a]=(stats.areas[a]||0)+1;
 if(type===255)stats.bench++;else stats.food++;
 if(s.laneWalk)stats.alleys++
}
function eligible(s){
 return s.k>=3&&s.k<=6&&s.r.kind!=='pedestrian'&&!s.r.link&&s.y===0&&s.dy===0&&s.len>=9&&s.half<=14
}
const points=[];
for(const [i,s] of roads.segments.entries()){
 if(!eligible(s))continue;
 const seed=Math.imul(i+3,18701);
 const lane=s.laneWalk||s.k>=5;
 const span=s.laneWalk?50:lane?64:s.k===4?83:163;
 const n=Math.max(1,Math.ceil(s.len/span));
 for(let j=0;j<n;j++){
   const salt=seed+j*189;
   const step=s.len/n;
   if(step<.74*span&&noise(salt+3)>step/(span*.74))continue;
   const d=4+(s.len-8)*(j+.18+.64*noise(salt+2))/n;
   const x=s.a[0]+s.co*d,z=s.a[1]+s.si*d;
   if(x<=-16700||x>=20700||z< -26600||z>16200||
      (x> -240&&x< -46&&z>123&&z<260)||Math.abs(x+903)<54&&z> -12400&&z<16500)continue;
   const gap=s.laneWalk?43:lane?53:s.k===4?69:93;
   const order=(Math.floor(x/448)+128)*512+Math.floor(z/448)+128;
   points.push({s,d,salt,x,z,gap,order,p:s.laneWalk?0:lane?1:s.k===4?2:3})
 }
}
// Work in streaming tile order, local streets first within a neighbourhood.
// Limit the number of live extrusions so this tool runs without a large heap.
points.sort((a,b)=>a.order-b.order||a.p-b.p||a.salt-b.salt);
let prev=-1;
for(const {s,d,salt,x,z,gap,order} of points){
 if(order!==prev){
   prev=order;
   for(const t of blocks)if(Math.abs(t.i-Math.floor(x/448))>1||Math.abs(t.j-Math.floor(z/448))>1)freeLots(t)
 }
 const side=noise(salt+7)<.5?-1:1;
 const wantsBench=noise(salt+9)<.345;
 const edges=[side,-side],kind=Math.floor(noise(salt+17)*streetMenu.length);
 const margin=widthAt(s,d);
 if(!room(x,z,gap*.66))continue;
 stats.candidates++;
 let done=false;
 for(const bench of wantsBench?[true]:[false,true]){
   const rad=bench?1.46:2.08;
   for(const off of [bench?3.89:4.71,bench?5.65:6.48])for(const sign of edges){
     if(done)break;
     const w=(margin+off)*sign;
     const X=Math.round((x-w*s.si)*16)/16,Z=Math.round((z+w*s.co)*16)/16;
     if(!room(X,Z,gap)||!roads.streetSpace(X,Z,rad+.1)||roads.blocked(X,0,Z,rad+.1,2.89,.16))continue;
     store(X,Z,Math.atan2(sign*s.si,-sign*s.co),bench?255:kind,gap,s);
     done=true
   }
   if(done)break
 }
}
// The original central neighbourhood is deliberately absent from the
// streamed graph. Use its own photographed routes. Never occupy courtyards,
// the north-bank market, D4 gates and taxi stand, avenue or plaza driveways.
// Appending these sites preserves every index from the survey above.
function neighbourhood(){
 const {read}=sourceReader(new URL('../src/',import.meta.url));
 const street=Function('const {min,max,sin,cos,abs,sqrt,hypot,PI,atan2,floor,round}=Math,HPI=PI/2,TAU=PI*2;\n'+
    read('metric.js')+'\n'+read('roadreal.js')+'\nreturn RoadReal')();
 const skip=/^(grand|skp|szn|szo|royal|eastwalk|metrog|metroj)/;
 const list=street.roads.filter(s=>(s.kind==='local'||s.kind==='street')&&s.width<=23&&!skip.test(s.id));
 let added=0;
 for(const [i,q] of list.entries()){
   const lane=q.kind==='local';
   for(let j=1;j<q.pts.length;j++){
     const [x0,z0]=q.pts[j-1],[x1,z1]=q.pts[j],dx=x1-x0,dz=z1-z0,len=Math.hypot(dx,dz);
     if(len<16)continue;
     const ux=dx/len,uz=dz/len;
     for(let m=0,n=Math.ceil(len/(lane?61:91));m<n;m++){
       const key=7500060+i*71231+j*461+m*17;
       const d=7+(len-14)*(m+.23+.54*noise(key))/n;
       const sign=noise(key+1)>.5?-1:1,bench=noise(key+2)<.36,off=q.width/2+(bench?4.07:4.85);
       const x=Math.round((x0+ux*d-sign*off*uz)*16)/16,z=Math.round((z0+uz*d+sign*off*ux)*16)/16;
       if(x<-2096||x>1055||z< -4840||z>1853||Math.abs(x-street.avenueX(z))<63||
          x> -242&&x< -27&&z>104&&z<328||x> -970&&x< -701&&z> -1735&&z< -1460)continue;
       if(!room(x,z,lane?48:69))continue;
       // At crossings the other road can take priority. Keep enough room
       // for the entire awning *and* an unoccupied paved walkway.
       if(list.some(other=>other!==q&&other.pts.slice(1).some(([x1,z1],s)=>{
         const [x0,z0]=other.pts[s],a=x1-x0,b=z1-z0;
         const v=Math.max(0,Math.min(1,((x-x0)*a+(z-z0)*b)/(a*a+b*b||1)));
         return (x-x0-v*a)**2+(z-z0-v*b)**2<(other.width*.5+4.22)**2
       })))continue;
       const kind=bench?255:Math.floor(noise(key+3)*streetMenu.length);
       store(x,z,Math.atan2(sign*uz,-sign*ux),kind,lane?48:69,{legacy:true,k:lane?5:4});
       added++
     }
   }
 }
 stats.legacy=added;stats.candidates+=added
}
neighbourhood();
const packed=Object.fromEntries([...cells].sort(([a],[b])=>a-b).map(([key,row])=>[key,Buffer.from(row).toString('base64')]));
const output='// Generated by tools/chengdu-stalls.mjs. 192 m cells, 5 bytes per candidate.\n'+
 'export const laneSites={\n'+Object.entries(packed).map(([k,v])=>' '+k+':"'+v+'"').join(',\n')+'\n};\n';
const runtime=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'stalls');
mkdirSync(runtime,{recursive:true});
const summary={...stats,histogram,cells:cells.size,bytes:Buffer.byteLength(output)};
console.log(summary);
writeFileSync(join(runtime,'sites.json'),JSON.stringify(summary,null,2));
writeFileSync(process.argv.includes('--write')?new URL('../hosting/online/chengdu-sites.mjs',import.meta.url):join(runtime,'chengdu-sites-preview.mjs'),output);
