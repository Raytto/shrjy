// GUIXI PARK START
/* @include gameplay/park-slides.js */
// Original park geometry traced against the same 0.8-metre grid as the roads.
// Water cross-sections are full widths in metres. The two footbridges above the
// western lake use the normal deck query, so removing a span exposes the water.
const guiStops=[];
const guixiGlass=(()=>{
 // One small instanced pass for the glazed rotunda. Every pane is owned by
 // a game object. The normal destruction and scene-reset paths clear it.
 const mat=new T.ShaderMaterial({uniforms,depthWrite:false,transparent:true,
   vertexShader:`
   varying vec3 wp;varying vec3 wn;
   void main(){
     vec4 p=instanceMatrix*vec4(position,1.);
     wp=p.xyz;wn=mat3(instanceMatrix)*normal;
     gl_Position=projectionMatrix*viewMatrix*p;
   }`,
   fragmentShader:`
   varying vec3 wp;varying vec3 wn;uniform vec4 cycle;uniform vec3 eye;
   void main(){
     vec3 v=normalize(eye-wp),n=normalize(wn);float k=abs(dot(n,v));
     vec3 r=reflect(-v,n);
     float f=1.-smoothstep(228.,390.,distance(eye,wp));
     vec3 sky=mix(vec3(.24,.49,.59),vec3(.77,.88,.98),smoothstep(-.43,.83,r.y));
     vec3 c=mix(sky,vec3(.119,.271,.354),cycle.z);
     gl_FragColor=vec4(c,(.19+.38*pow(1.-k,2.))*f);
   }`
 });
 const q=new Batch(cube,96,false,false,false,mat),[x,z]=gp(48,1965,827);
 q.g.computeBoundingSphere();q.mesh.boundingSphere=q.g.boundingSphere.clone();
 q.mesh.boundingSphere.center.set(x,5,z);q.mesh.boundingSphere.radius=26;
 q.mesh.frustumCulled=true;
 return q
})();
const guixiPonds=[
 [[8,540,3],[28,541,15],[75,542,19],[132,542,18],[179,534,23],[208,533,27],[263,545,42],[317,557,47],[350,567,57],[394,573,68],[424,572,75],[465,564,63],[506,553,47],[549,544,34],[586,542,37],[619,540,31],[656,547,31],[688,550,31],[737,555,24],[780,557,18],[826,555,14],[848,554,4]],
 [[1713,948,4],[1720,945,35],[1747,933,68],[1779,916,81],[1810,905,84],[1841,895,79],[1864,885,65],[1887,870,59],[1911,856,45],[1933,843,17],[1939,839,4]]
].map(row=>row.map(([u,v,w])=>[...gp(48,u,v),w]));
Object.assign(civicSigns,{
 441:['天府绿道　0 km','TIANFU GREENWAY','#13604d','#fff1c8'],
 442:['赛事名城展示中心','CHENGDU　/　SPORTS','#305061','#faf7eb'],
 443:['天府绿道规划展示中心','TIANFU GREENWAY PAVILION','#113f4d','#fdf2d9'],
 444:['锦江咖啡','C O F F E E　+　T E A','#713f32','#ffe5b7'],
 445:['草坪环线　↑','MEADOW LOOP','#216658','#ffdb85']
});
const GuixiGarden=(()=>{
 const R=.8,P=(u,v)=>gp(48,u,v),align=PI*.15,paths=[];
 const world=points=>points.map(p=>P(p[0],p[1]));
 const rect=(u,v,w,d,a=0)=>[u,v,w,d,cos(a),sin(a)];
 const inPlot=(u,v,p,pad=0)=>{
    const x=u-p[0],z=v-p[1];
    return abs(x*p[4]-z*p[5])<p[2]*.5+pad&&abs(z*p[4]+x*p[5])<p[3]*.5+pad
 };
 const curve=(pts,step=8)=>{
    const p=pts[0],q=pts[pts.length-1],loop=p[0]===q[0]&&p[1]===q[1];
    if(!loop)return spline(pts,step);
    const start=pts[pts.length-2],count=(a,b)=>max(2,ceil(hypot(a[0]-b[0],a[1]-b[1])/step));
    return spline([start,...pts,pts[1]],step).slice(count(start,p),-count(q,pts[1]))
 };
 /* @include city/guixi-park/paths-and-plots.js */
 /* @include city/guixi-park/paths-and-surfaces.js */
 // Compile this once. A local 16 m bucket lookup replaces repeated walks
 // through every path segment on each restart and keeps grass off the tarmac.
 const setback=(()=>{
    const key=(x,z)=>floor(x/16)*4096+floor(z/16),cells=new Map();
    const add=(line,w)=>{
       for(let i=1;i<line.length;i++){
          const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[1]-a[1],reach=w*.5+6,coef=1/(dx*dx+dz*dz||1);
          const edge=[a[0],a[1],dx,dz,w*.5,coef];
          const ax=floor((min(a[0],b[0])-reach)/16),bx=floor((max(a[0],b[0])+reach)/16);
          const az=floor((min(a[1],b[1])-reach)/16),bz=floor((max(a[1],b[1])+reach)/16);
          for(let j=ax;j<=bx;j++)for(let k=az;k<=bz;k++){
             let code=j*4096+k,list=cells.get(code);
             if(!list)cells.set(code,list=[]);
             list.push(edge)
          }
       }
    };
    for(let q of paths)add(q.p,q.w);
    for(let line of [lowCross,westCross,timber,redPier,terrace])add(world(line),5.17);
    return (x,z,pad)=>{
       const list=cells.get(key(x,z));
       if(list)for(let i=0;i<list.length;i++){
          const e=list[i],dx=x-e[0],dz=z-e[1],t=clamp((dx*e[2]+dz*e[3])*e[5]),d=pad+e[4];
          if((dx-e[2]*t)**2+(dz-e[3]*t)**2<d*d)return false
       }
       return true
    }
 })();
 const reserves=[
     [349,1115,18,14,.248],[210,677,65,41,-.563],[1431,682,37,72,.53],[1774,713,116,74,align],[1856,652,92,57,align],
     [1965,827,52,59],[1965,855,13,20],[1965,804,11,25],[1939,788,77,28,.165],
     [855,657,41,23,.21],[1183,583,35,18,.05],[411,1073,16,34,.12],[166,1080,15,29,.071],[848,688,23,20],[845,674,17,27,-.03],
     [826,579,26,19,.339],[1262,593,21,18,.169],[870,593,12,9,.41],[862,588,25,11,.28],
     [993,566,281,32,-.032],[1227,570,53,26,-.032],[1610,530,249,121],[1640,925,57,18,-.37],
     // Wider views from the walking paths down to the two bays.
     [466,573,5.2,171,.018],[645,562,4.9,143,-.145],[600,562,4.6,140,-.116],
     [317,571,5,176,.68],[1786,940,5.12,188,.49],[1799,906,5.14,183,.476],
     [1873,871,4.88,179,.347],[1895,857,5,124,.436],[1411,923,23,26],[535,729,26,28],[1205,746,26,28],[1417,858,18,18],[1949,739,19,16],
     [1611,891,46,30],[1609,868,18,12],
     ...stalls.map(([u,v,w,d,a])=>[u,v,w+6,d+11,a]),...tennis.map(([u,v])=>[u,v,22,43])
 ].map(p=>rect(...p));
 const [lx,lz]=P(0,0);
 const spaceAt=(x,z,pad,wet=false)=>{
    const u=(x-lx)/R,v=(z-lz)/R,j=pad/R;
    if(u<8+j||u>2179-j||v<463+j||v>1115-j||u>1001-j&&u<1137+j||x>-244&&x<-64&&z>-2825&&z<-2786)return false;
    if(u>1589){
       // South-east margin follows the curved frontage instead of filling
       // the full rectangular bounds toward the exhibition grounds.
       for(let i=13;i<limits.length;i++){
          const p=limits[i],q=limits[i-1];
          if(q[0]>=u&&u>=p[0]&&v>q[1]+(p[1]-q[1])*(u-q[0])/(p[0]-q[0])-j)return false
       }
    }
    if(!setback(x,z,pad)||!RoadReal.clearLane(x,z,pad+1.16))return false;
    if(ranStep(x,z)!==(wet?1:0))return false;
    for(let b of reserves)if(inPlot(u,v,b,j))return false;
    return true
 };
 return {R,P,rect,inPlot,curve,spaceAt,paths,race,trailHead,metrics,grove,meadow,beds,align,tennis,stalls,marks,lowCross,westCross,timber,redPier,terrace}
})();
function guixiPath(){for(const _ of guixiSteps()){}}
function* guixiSteps(){
 guiStops.length=0;
 const s0=stat.mesh.count,g0=greens.mesh.count,q0=street.mesh.count;
 // Other districts can contribute park waterways as well. Bind to the
 // matching spline rather than to insertion order when adding bank furniture.
 const ownBanks=guixiPonds.map(ch=>parkWaterways.find(p=>p.length&&abs(p[0][0]-ch[0][0])<.01&&abs(p[0][1]-ch[0][1])<.01)||spline(ch,5.7));
 const {R,P,rect,inPlot,curve,spaceAt,paths,race,trailHead,metrics,grove,meadow,beds,align,tennis,stalls,marks,lowCross,westCross,timber,redPier,terrace}=GuixiGarden;
 const seed0=721194548;
 let seedGX=seed0;
 const unit=()=>{seedGX=(Math.imul(seedGX,1664525)+1013904223)>>>0;return seedGX/4294967296};
 const white=0xebece4,coal=0x354247,iron=0x465658,bronze=0x885639,cedar=0xb68a60,opal=0xf7e2ae;
 const stake=(x,y,z,w,h,d,c,t=4,a=0,B=street)=>piece(null,'pole',x,y,z,w,h,d,c,t,0,a,1,1,1,B);
 const append=(o,x,y,z,w,h,d,c,t=4,ry=0,rx=0,rz=0,B=street)=>form(o,x,y,z,w,h,d,c,t,ry,rx,rz,1,1,1,B);
 /* @include city/guixi-park/bridge.js */
 yield;
 /* @include city/guixi-park/sports-hall.js */
 yield;
 /* @include city/guixi-park/rotunda.js */
 yield;
 /* @include city/guixi-park/rest-houses.js */
 yield;
 /* @include city/guixi-park/sculptures.js */
 yield;
 /* @include city/guixi-park/playground.js */
 yield;
 /* @include city/guixi-park/planting.js */
 yield* woodland();yield;yield* underplant()
}
// GUIXI PARK END

