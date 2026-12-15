// North is negative Z. Source coordinates used to construct geometry are pixels in the supplied 758 x 898 sketch.

function rescuePrompt(){return !race&&vehicle&&typeof VehicleAssist!=='undefined'?VehicleAssist.offer():''}
bind('lapBack',()=>{if(race)recoverRace();else if(rescuePrompt())VehicleAssist.recover()});bind('lapSelect',startRace);bind('driveNow',startRace);

const cityMask=new Uint8Array(mapW/2*mapH/2), roadTexture=document.createElement('canvas'),chartTexture=document.createElement('canvas');
const ranStep=(x,z)=>x<west||x>=east||z<north||z>=coast?0:cityMask[floor((x-west)*.5)+mapW*.5*floor((z-north)*.5)];
const isRiver=(x,z)=>ranStep(x,z)===1;
const overWater=(x,z)=>z>=coast?typeof CoastLife==='undefined'||!CoastLife.land(x,z):isRiver(x,z)||!!BankFlow.at(x,z)||inReservoir(x,z);
const canal={h:-.9,vx:.02,vz:.17},roadways=[],passages=[],flyovers=[],parks=[];
const roadPoints=RoadReal.roads.map(r=>r.pts.map(p=>[invU(p[0]),invV(p[1])]));
const avenueX=RoadReal.avenueX,avenue=v=>invU(avenueX(MZ(v)));
function spline(raw,step=2){
 const pts=[];
 for(let i=0;i<raw.length-1;i++){
  const a=raw[max(0,i-1)],b=raw[i],c=raw[i+1],d=raw[min(i+2,raw.length-1)],len=max(2,ceil(hypot(c[0]-b[0],c[1]-b[1])/step));
  for(let j=0;j<len;j++){
    const t=j/len,t2=t*t,t3=t2*t,one=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(3*b[k]-a[k]-3*c[k]+d[k])*t3);
    pts.push([one(0),one(1),b.length>2?one(2):undefined])
  }
 }pts.push(raw[raw.length-1]);
 return pts
}
const stream=spline(riverTrace,6.3),fork=spline(riverFork,6.3),marinaFork=spline(eastBranch,5);
const riverSheets=[],riverRows=[],parkWaterways=[];
const emeraldCut=spline(byMap(91,[603,191,26],[615,184,30],[627,179,33],[641,174,32],[651,169,26],[663,161,23],[676,153,17],[681.4,149.78,8]),5.1);
function shoreCurve(p,i,t){
   const a=p[max(0,i-1)],b=p[min(i+1,p.length-1)],dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)||1,k=p[i],h=t/l;
   return [k[0]+dy*h,k[1]-dx*h]
}
function shoreRow(p) {
 const border=side=>p.map((k,i)=>shoreCurve(p,i,(k[2]*.5)*side)),paths=side=>p.map((k,i)=>shoreCurve(p,i,(k[2]*.5+6.5)*side));
 const L=border(-1),R=border(1);
 riverRows.push({p,L,R,outline:L.concat(R.slice().reverse()),banks:[paths(-1),paths(1)]})
}
function cityStroke(g,p,color,w=1,close=false){
 if(!p?.length)return;
 g.beginPath();g.moveTo(p[0][0],p[0][1]);for(let j=1;j<p.length;j++)g.lineTo(p[j][0],p[j][1]);
 if(close)g.closePath();if(!w){g.fillStyle=color;g.fill()}else{g.lineWidth=w;g.strokeStyle=color;g.stroke()}
}
function yard(g,x,z,w,d,col,rot=0){
 if(!rot){g.fillStyle=col;g.fillRect(x-w*.5,z-d*.5,w,d);return}
 g.save();g.translate(x,z);g.rotate(-rot);g.fillStyle=col;g.fillRect(-w*.5,-d*.5,w,d);g.restore()
}
function terrainBrush(g,x0,z0,x1,z1,radar=false,pxPerMetre=0){
 g.save();g.lineCap='round';g.lineJoin='round';g.fillStyle=radar?'#273e44':'#98ac75';g.fillRect(x0-3,z0-3,x1-x0+6,z1-z0+6);
 if(!radar&&!pxPerMetre){
    // Only the outer backdrop needs baked parcel variation. The detailed layers use continuous grass in world space.
    for(let iz=floor(z0/78);iz<=z1/78;iz++)for(let ix=floor(x0/78);ix<=x1/78;ix++){
      let a=sin(ix*42.645+iz*92.401)*38184.12;
      if(a-floor(a)>.53)yard(g,ix*78+39,iz*78+39,78,78,a-floor(a)<.8?'#9aa975':'#97a676')
    }
 }
 if(typeof metroYards==='function')metroYards(g,x0,z0,x1,z1,radar);
 for(let row of riverRows) {
    for(const shore of [row.L,row.R])cityStroke(g,shore,radar?'#265952':'#688e4d',25);
    if(!radar){for(const shore of [row.L,row.R]){cityStroke(g,shore,'#9dbc68',9.8);cityStroke(g,shore,'#ad9a72',4.2)}}
    cityStroke(g,row.outline,radar?'#1e7389':'#ad9a72',0,true);
    for(let p of row.banks)cityStroke(g,p,radar?'#3b6460':'#d4b987',3.21);
 }
 if(typeof districtGrass==='function')districtGrass(g,x0,z0,x1,z1,radar);
 if(typeof CoastLife!=='undefined')CoastLife.paint(g,x0,z0,x1,z1,radar);
 RoadReal.paint(g,x0,z0,x1,z1,radar,pxPerMetre?min(.5,.766/pxPerMetre):0);
 if(typeof parkGround==='function'&&x1>-670&&x0<196&&z1>-404&&z0<531)parkGround(g,x0,z0,x1,z1,radar);
 if(typeof promenade==='function')promenade(g,x0,z0,x1,z1,radar);
 if(!radar&&Understory.loaded())Understory.paint(g,x0,z0,x1,z1,false);
 if(radar){
   for(const b of RoadReal.bridges)cityStroke(g,b.pts,b.kind==='walk'?'#d4d0a6':b.kind==='bridge'?'#9fa2a0':'#b59a6c',b.width);
   for(const t of RoadReal.tunnels)cityStroke(g,t.pts,'#8d9098',t.width);
   cityStroke(g,bridgeFoot,'#f3dcb4',8)
 }
 g.restore()
}
function inkTexture(canvas,pixel=false){
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.NoColorSpace;
 if(pixel){tex.generateMipmaps=false;tex.minFilter=tex.magFilter=T.LinearFilter}
 else tex.anisotropy=min(6,renderer.capabilities.getMaxAnisotropy());
 return tex
}
function composeRegion(){
 shoreRow(stream);shoreRow(fork);shoreRow(marinaFork);shoreRow(emeraldCut);
 if(typeof FinancePark!=='undefined')FinancePark.water();
 if(typeof northwestLakes==='function')northwestLakes();
 if(typeof SwanSouth!=='undefined')SwanSouth.water();
 if(typeof guixiPonds!=='undefined')for(const channel of guixiPonds){let p=spline(channel,5.7);parkWaterways.push(p);shoreRow(p)}
 for(let k=0;k<2;k++){
   const a=k?chartTexture:roadTexture,f=k?.25:.5;
   a.width=mapW*f;a.height=mapH*f;
   const g=a.getContext('2d',{alpha:false});g.setTransform(f,0,0,f,-west*f,-north*f);terrainBrush(g,west,north,east,coast,!!k);
 }
 uniforms.roadMap.value=inkTexture(roadTexture);
 const water=document.createElement('canvas');water.width=mapW*.5;water.height=mapH*.5;
 const wc=water.getContext('2d',{alpha:false,willReadFrequently:true});wc.setTransform(.5,0,0,.5,-west*.5,-north*.5);
 RoadReal.mask(wc);
 if(typeof CoastLife!=='undefined')CoastLife.mask(wc);
 for(const r of sideStreets)cityStroke(wc,r.pts,'#fff',r.drive||r.width);
 if(typeof yuandaMask==='function')yuandaMask(wc);
 if(typeof zhuSouthMask==='function')zhuSouthMask(wc);
 let data=wc.getImageData(0,0,water.width,water.height).data;
 for(let i=0;i<cityMask.length;i++)cityMask[i]=data[i*4]>125?2:0;
 wc.fillStyle='#000';wc.fillRect(west,north,mapW,mapH);
 for(let row of riverRows)cityStroke(wc,row.outline,'#fff',0,true);
 data=wc.getImageData(0,0,water.width,water.height).data;
 for(let i=0;i<cityMask.length;i++)if(data[4*i]>127)cityMask[i]=1;
 uniforms.channelMask={value:inkTexture(water,true)};
 // Snap both ground and water to the same columns as the retaining wall.
 uniforms.channelMask.value.minFilter=uniforms.channelMask.value.magFilter=T.NearestFilter;
 for(const [j,r] of RoadReal.roads.entries())roadways.push({j,w:r.width/4.94,p:roadPoints[j],road:r});
}
const LaneTiles=(()=>{
 // A resident painting covers the entire software park, China–Europe Center
 // and Tianfu Avenue up to both sides of Jincheng Plaza. Never bake labels,
 // distant tree impostors or the coarse outer-city road texture into it.
 const limit=renderer.capabilities.maxTextureSize;
 const compact=isTouch||(navigator.deviceMemory>0&&navigator.deviceMemory<=4);
 function panel(name,w,h=w){
   const c=document.createElement('canvas');
   c.width=min(w,limit);c.height=min(h,limit);
   const g=c.getContext('2d',{alpha:false}),tex=inkTexture(c),u=new T.Vector4();
   uniforms[name]={value:tex};uniforms[name+'Rect']={value:u};
   return {g,tex,u}
 }
 const district=panel('districtInk',compact?1344:2048,compact?2816:4096);
 // Each entry gives world width in metres and the desktop / compact pixel counts.
 // All clipmap levels share the same drawing commands and world grid.
 // The central 68% is sampled. Snapping by a quarter sheet leaves a guard
 // strip on every side, so changing a sheet does not expose an outer seam.
 const tiles=[[32,1152,736],[128,1344,896],[352,1760,1056],[832,2080,1248]].map(
    ([m,desktop,mobile],i)=>{
       const t=panel('pave'+i,compact?mobile:desktop);
       t.m=m;t.u.w=m*.34;return t
    }
 );
 let redraws=0;
 function paint(t,x,z,w,h){
    const {g,tex,u}=t,sx=g.canvas.width/w,sz=g.canvas.height/h;
    g.setTransform(sx,0,0,sz,-x*sx,-z*sz);
    terrainBrush(g,x,z,x+w,z+h,false,min(sx,sz));
    // A square sheet uses W for its blend radius. The district needs the inverse height.
    u.set(x+w*.5,z+h*.5,1/w,t===district?1/h:u.w);tex.needsUpdate=true;redraws++
 }
 function follow(p){
    if(!district.u.z)paint(district,-1664,-3584,2048,4224);
    if(p.x<west-334||p.x>east+334||p.z<north-334||p.z>coast+334)return;
    for(const t of tiles){
       const {m,u}=t;
       if(abs(p.y)*.4>=u.w)continue;
       if(u.z&&max(abs(p.x-u.x),abs(p.z-u.y))<m*.15)continue;
       const step=m*.25;
       paint(t,(round(p.x/step)-2)*step,(round(p.z/step)-2)*step,m,m)
    }
 }
 return {follow,stats:()=>[tiles[1].u.x,tiles[1].u.y,0,redraws]}
})();
// Visible banks and the solver share the exact snapped edge of the terrain mask.
// Only the thin side faces are additional geometry. Opening a paving column
// collapses its own faces, including both sides at corners.
function channelLevel(z){
 const f=clamp((z-coast+24)/24);
 return canal.h+(.055-canal.h)*f*f*(3-2*f)
}
function inReservoir(x,z){
 const d=DZ-62.74-z;
 if(d<0||d>292||x< -186||x>61)return false;
 const k=76/(54*54),v=min(54,(sqrt(16+4*k*d)-4)/(2*k)),i=min(53,floor(v));
 const a=lakeStrip(i),b=lakeStrip(i+1),t=clamp((a.z-z)/(a.z-b.z));
 return abs(x-mix(a.x,b.x,t))<mix(a.w,b.w,t)*.5
}
const WaterBanks=(()=>{
 const links=new Map(),removed=new Set();
 let pos;
 function reset(){
    if(!removed.size)return;
    for(const i of removed){pos.setY(i,0);pos.setY(i+1,0)}
    removed.clear();pos.needsUpdate=true
 }
 function cut(key){
    const sides=links.get(key);
    if(!sides)return;
    for(const i of sides){
       pos.setY(i,-1.15);pos.setY(i+1,-1.15);removed.add(i)
    }
    pos.needsUpdate=true
 }
 function build(){
    if(pos)return;
    const xyz=[],index=[],w=mapW/2,rows=mapH/2;
    function quad(x,y,z,X,Y,Z,u,h,v,U,H,V){
       const i=xyz.length/3;
       xyz.push(x,y,z,X,Y,Z,u,h,v,U,H,V);
       index.push(i,i+2,i+1,i+1,i+2,i+3);
       return i
    }
    function side(x,z,a,b,X,Z){
       const key=gkey(X,Z),i=quad(x,0,z,a,0,b,x,-1.15,z,a,-1.15,b);
       let s=links.get(key);if(!s)links.set(key,s=[]);s.push(i)
    }
    for(let j=0;j<rows;j++)for(let i=0;i<w;i++){
       const k=i+j*w;if(cityMask[k]!==1)continue;
       const x=west+i*2,z=north+j*2;
       if(i&&cityMask[k-1]!==1)side(x,z,x,z+2,x-1,z+1);
       if(i+1<w&&cityMask[k+1]!==1)side(x+2,z,x+2,z+2,x+3,z+1);
       if(j&&cityMask[k-w]!==1)side(x,z,x+2,z,x+1,z-1);
       if(j+1<rows&&cityMask[k+w]!==1)side(x,z+2,x+2,z+2,x+1,z+3)
    }
    // The elevated reservoir retains its original hydraulic head and dam face.
    // Carry its embankments beyond the north edge, closing the far end.
    const rim=19.46;
    for(let j=0;j<54;j++){
      const a=lakeStrip(j),b=lakeStrip(j+1);
      for(const s of [-1,1]){
         const x=a.x+s*a.w*.5,X=b.x+s*b.w*.5;
         quad(x,rim,a.z,X,rim,b.z,x,-.47,a.z,X,-.47,b.z);
         quad(x,rim,a.z,X,rim,b.z,x+s*4.3,rim+.22,a.z,X+s*4.3,rim+.22,b.z);
         quad(x+s*4.3,rim+.22,a.z,X+s*4.3,rim+.22,b.z,x+s*12,-.64,a.z,X+s*12,-.64,b.z)
      }
    }
    const last=lakeStrip(54),l=last.x-last.w*.5,r=last.x+last.w*.5,z=last.z;
    quad(l,rim,z,r,rim,z,l,-.47,z,r,-.47,z);
    quad(l,rim,z,r,rim,z,l,rim+.08,z-5,r,rim+.08,z-5);
    const g=new T.BufferGeometry();
    pos=new T.BufferAttribute(new Float32Array(xyz),3).setUsage(T.DynamicDrawUsage);
    g.setAttribute('position',pos);g.setIndex(index);
    const mat=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:
      'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
      fragmentShader:sampleShadow+glnoise+`
      varying vec3 p;
      void main(){
        vec3 n=normalize(cross(dFdx(p),dFdy(p)));
        float grain=noise(p.xz*4.7+p.y*vec2(4.1,8.9));
        bool high=p.z<`+String(DZ-62.735)+`&&p.x<62.&&p.x> -190.;
        float h=(high?19.46:0.)-p.y;
        vec3 col=mix(vec3(.26,.24,.205),vec3(.54,.48,.38),grain);
        col=mix(col,vec3(.33,.392,.218),.57*(1.-smoothstep(.05,.28,h)));
        col*=1.-.37*smoothstep(.56,1.04,h);
        if(high&&h<.07)col=mix(col,vec3(.38,.47,.26),.61);
        col*=ambientColor()+sunColor()*max(0.,dot(sun,n))*.69;
        float d=distance(p,cameraPosition);
        gl_FragColor=vec4(mix(col,hazeColor(normalize(p-cameraPosition)),1.-exp(-d*.00044)),1.);
      }`});
    const mesh=new T.Mesh(g,mat);mesh.frustumCulled=false;
    scene.add(mesh);fxLayers.push(mesh)
 }
 return {build,cut,reset}
})();
function watercourse(p){
 const w=13,r=waterGrid(w,p.length);riverSheets.push(r);
 for(let k=0;k<p.length;k++)for(let j=0;j<w;j++){
   const lane=k*w+j,[x,z]=shoreCurve(p,k,(p[k][2]+4.62)*(j/(w-1)-.5));
   r.pos.setXYZ(lane,x,channelLevel(z)+.023*sin(k*.47+j*.28),z);r.aux.setXYZ(lane,2.11,j===0||j===w-1?.05+.756*clamp(min(p.length-k-1,k)/12):.05,10.25)
 }
 r.pos.needsUpdate=r.aux.needsUpdate=true
}
const bridgeFoot=spline(byMap(27,[1833,795],[1819,824],[1803,854],[1799,880],[1802,919],[1805,948],[1808,971],[1807,1014],[1812,1042],[1814,1056]),5);
function initTerrain(){composeRegion();WaterBanks.build();watercourse(stream);watercourse(fork);watercourse(marinaFork);watercourse(emeraldCut);parkWaterways.forEach(watercourse);if(typeof endOfRiver==='function')endOfRiver()}

// Unchanged paving is a sparse surface. Splitting one tile allocates only the path to its damaged 2 m leaves.
const slabRoot=new Map(),emptySlab=M().makeScale(0,0,0);
function slabNode(x,z,s){
 const i=street.add(trs(m1,x+s/2,-.555,z+s/2,s,1.11,s),0xffffff,61,s/4,s/4,1);
 return {x,z,s,i,sub:null}
}
function discardSlab(n){
 if(n.i<0)return;street.mesh.setMatrixAt(n.i,emptySlab);street.returned.push(n.i);street.dirty=true;n.i=-1
}
function paveBasin(){
 street.returned=[];slabRoot.clear();
 for(let x=west;x<east;x+=32)for(let z=north;z<coast;z+=32)
   slabRoot.set(cellID(x,z),slabNode(x,z,32));
 decor((worldLeft+east)/2,-16.3,coast+(south-coast)/2,east-worldLeft+816,.32,south-coast+720,0x17607e);
}
function paved(x,z){
 return x>=west&&x<east&&z>=north&&z<coast&&!isRiver(x,z)&&!portalSlot(x,z)&&!paving.has(gkey(x,z))
}
function pavementAt(x,z){
 if(!paved(x,z))return null;
 return {type:'pave',virtual:true,partial:true,x:floor(x*.5)*2+1,y:-.555,z:floor(z*.5)*2+1,w:2,d:2,h:1.11,solid:true,dead:false,color:ranStep(x,z)===2?0x505665:0x998e77,draw:[],b:null,l:0}
}
function removePavement(o){
 let {x,z}=o,id=gkey(x,z);if(paving.has(id))return false;
 const ax=west+floor((x-west)/32)*32,az=north+floor((z-north)/32)*32;
 let n=slabRoot.get(cellID(ax,az));if(!n)return false;
 while(n.s>2){
    const r=n.s/2;
    if(!n.sub){
      discardSlab(n);
      n.sub=[slabNode(n.x,n.z,r),slabNode(n.x+r,n.z,r),slabNode(n.x,n.z+r,r),slabNode(n.x+r,n.z+r,r)]
    }
    n=n.sub[(x>=n.x+r?1:0)+(z>=n.z+r?2:0)]
 }
 discardSlab(n);paving.set(id,o);BankFlow.open(o);return true
}
function pavementHits(p,r,list){
 if(p.x+r<west||p.x-r>east||p.y>r||p.y< -1.11-r||p.z-r>=coast||p.z+r<=north)return;
 for(let x=floor((p.x-r)*.5)*2+1;x<=p.x+r+1;x+=2)for(let z=floor((p.z-r)*.5)*2+1;z<=p.z+r+1;z+=2){
   const o=pavementAt(x,z);if(o&&pointGap(p,o)<=r&&removePavement(o))list.push(o)
 }
}
function urbanFloor(x,z,limit=1e4){
 const slab=D4Access.surface(x,z,limit);if(slab!==null)return slab;
 if(z>=coast)return (typeof CoastLife!=='undefined'?CoastLife.surface(x,z,limit):null)??seabed(x,z);
 if(x<west)return Peak.ground(x,z,limit);
 const y=deckSurface(x,z,limit);
 if(y!==null)return y;
 if(limit<-.04||!paved(x,z))return Peak.ground(x,z,limit);
 return 0
}
function terrainDeck(x,z,h=1e4){
 let y=groundAt(x,z,h),top=bridgeTop(x,z,h);
 if(top>0&&top<=h)y=max(y,top);
 const w=currentAt(x,z).h;
 return w>.022||overWater(x,z)?max(y,w):y
}
function riverPanel(c){
 if(c.z>=coast)return false;
 if(isRiver(c.x,c.z))return c.y<channelLevel(c.z)+1.39;
 if(inReservoir(c.x,c.z))return c.y<pool+1.39;
 const w=BankFlow.at(c.x,c.z);return !!w&&w.depth>.45&&c.y<w.h+1.39
}
function hullInWater(c){return c.z>=coast?overWater(c.x,c.z):riverPanel(c)}
function floodLaunch(x,z){
 let best=null,bestD=Infinity;
 // Prefer flooded streets underfoot, then the nearest open river reach or the coast.
 for(let r=0;r<=42;r+=1.3){
   if(r>bestD+1.4)break;
   for(let j=0,n=max(1,ceil(r*4));j<n;j++){
     const a=TAU*j/n,X=x+sin(a)*r,Z=z-cos(a)*r;
     if(X<worldLeft+2||X>east-2||Z<north+2)continue;
     const h=currentAt(X,Z).h,canal=isRiver(X,Z);
     if(Z>=coast&&!overWater(X,Z)||!(h>.34||canal||Z>=coast+1.3)||obAt(X,h,Z,1.1,1.64)||(canal&&bridgeTop(X,Z)>0))continue;
     let span=0;
     for(let k=0;k<8;k++){let X2=X+sin(k*PI/4)*1.65,Z2=Z+cos(k*PI/4)*1.65;if(overWater(X2,Z2)||currentAt(X2,Z2).h>.28)span++}
     if(span<4)continue;
     let score=r+1.49*(8-span);if(score<bestD){bestD=score;best=[X,Z,h]}
   }
 }
 return best||[clamp(x,west+4,east-5),coast+11,.08]
}



