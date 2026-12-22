// North is negative Z. The geometry uses a 758 x 898 pixel coordinate grid.

function rescuePrompt(){return !race&&vehicle&&typeof VehicleAssist!=='undefined'?VehicleAssist.offer():''}
bind('lapBack',()=>{if(race)recoverRace();else if(rescuePrompt())VehicleAssist.recover()});bind('lapSelect',startRace);bind('driveNow',startRace);

const cityMask=new Uint8Array(mapW/2*mapH/2), roadTexture=document.createElement('canvas'),chartTexture=document.createElement('canvas');
/* @include city/map-ink.js */
const ranStep=(x,z)=>x<west||x>=east||z<north||z>=coast?0:cityMask[floor((x-west)*.5)+mapW*.5*floor((z-north)*.5)];
const isRiver=(x,z)=>ranStep(x,z)===1||CDRoads.water(x,z);
function overWater(x,z){
 if(z>=seaStart)return !CoastLife.land(x,z);
 return isRiver(x,z)||!!BankFlow.at(x,z)
}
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
// Shore points are perpendicular to the spline. The former 170 m
// section projected to over 200 m at the north cut. Match the end
// tangent and 144 m section of the feeder, then ease back before the
// first old footbridge. The sampling count and basin raster stay fixed.
for(const p of stream){
 const d=p[1]-north;if(d>164)break;
 const t=clamp((d-19)/145),f=t*t*(3-2*t);
 p[0]=mix(226.6+.216667*d,p[0],f);
 p[2]=mix(144,p[2],f)
}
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
// The full-city canvases can be prepared in stages. Local road clipmaps
// still finish synchronously before the renderer samples them this frame.
function* terrainPaint(g,x0,z0,x1,z1,radar=false,pxPerMetre=0){
 g.save();g.lineCap='round';g.lineJoin='round';g.fillStyle=radar?'#273e44':'#98ac75';g.fillRect(x0-3,z0-3,x1-x0+6,z1-z0+6);
 if(!radar&&!pxPerMetre){
    // Only the outer backdrop needs baked parcel variation. The detailed layers use continuous grass in world space.
    for(let iz=floor(z0/78);iz<=z1/78;iz++)for(let ix=floor(x0/78);ix<=x1/78;ix++){
      let a=sin(ix*42.645+iz*92.401)*38184.12;
      if(a-floor(a)>.53)yard(g,ix*78+39,iz*78+39,78,78,a-floor(a)<.8?'#9aa975':'#97a676')
    }
 }
 if(typeof metroYards==='function')metroYards(g,x0,z0,x1,z1,radar);
 yield;
 for(let row of riverRows) {
    if(radar&&pxPerMetre){CityChart.water(g,row,x0,z0,x1,z1);continue}
    for(const shore of [row.L,row.R])cityStroke(g,shore,radar?'#265952':'#688e4d',25);
    if(!radar){for(const shore of [row.L,row.R]){cityStroke(g,shore,'#9dbc68',9.8);cityStroke(g,shore,'#ad9a72',4.2)}}
    cityStroke(g,row.outline,radar?'#1e7389':'#ad9a72',0,true);
    for(let p of row.banks)cityStroke(g,p,radar?'#3b6460':'#d4b987',3.21);
 }
 if(typeof districtGrass==='function')districtGrass(g,x0,z0,x1,z1,radar);
 if(typeof CoastLife!=='undefined')CoastLife.paint(g,x0,z0,x1,z1,radar);
 yield;
 RoadReal.paint(g,x0,z0,x1,z1,radar,pxPerMetre?min(.5,.766/pxPerMetre):0);
 yield;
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
function terrainBrush(...args){
 for(const _ of terrainPaint(...args)){}
}
function inkTexture(canvas,pixel=false){
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.NoColorSpace;
 if(pixel){tex.generateMipmaps=false;tex.minFilter=tex.magFilter=T.LinearFilter}
 else tex.anisotropy=min(6,renderer.capabilities.getMaxAnisotropy());
 return tex
}
function* composeRegion(){
 shoreRow(stream);shoreRow(fork);shoreRow(marinaFork);shoreRow(emeraldCut);
 if(typeof FinancePark!=='undefined')FinancePark.water();
 if(typeof northwestLakes==='function')northwestLakes();
 if(typeof SwanSouth!=='undefined')SwanSouth.water();
 if(typeof guixiPonds!=='undefined')for(const channel of guixiPonds){let p=spline(channel,5.7);parkWaterways.push(p);shoreRow(p)}
 yield;
 for(let k=0;k<2;k++){
   const a=k?chartTexture:roadTexture,f=k?.25:.5;
   a.width=mapW*f;a.height=mapH*f;
   const g=a.getContext('2d',{alpha:false});g.setTransform(f,0,0,f,-west*f,-north*f);
   yield* terrainPaint(g,west,north,east,coast,!!k);
   yield
 }
 uniforms.roadMap.value=inkTexture(roadTexture);
 const water=document.createElement('canvas');water.width=mapW*.5;water.height=mapH*.5;
 const wc=water.getContext('2d',{alpha:false,willReadFrequently:true});wc.setTransform(.5,0,0,.5,-west*.5,-north*.5);
 RoadReal.mask(wc);
 if(typeof CoastLife!=='undefined')CoastLife.mask(wc);
 for(const r of sideStreets)cityStroke(wc,r.pts,'#fff',r.drive||r.width);
 if(typeof yuandaMask==='function')yuandaMask(wc);
 if(typeof zhuSouthMask==='function')zhuSouthMask(wc);
 // Read rows in order; neither the 2 m grid nor the thresholds change.
 // A strip only retains ~800 KiB instead of two whole 21 MiB readbacks.
 function* scan(river){
   const w=water.width,h=water.height;
   for(let row=0;row<h;row+=128){
     const data=wc.getImageData(0,row,w,min(128,h-row)).data;
     for(let i=0,j=row*w;i<data.length;i+=4,j++){
       if(!river)cityMask[j]=data[i]>125?2:0;
       else if(data[i]>127)cityMask[j]=1
     }
     yield
   }
 }
 yield;
 yield* scan(false);
 wc.fillStyle='#000';wc.fillRect(west,north,mapW,mapH);
 // Red drives the water ribbon, green the ground cut, and blue the
 // underground liner. Leave blue empty even where a river crosses a bore.
 for(let row of riverRows)cityStroke(wc,row.outline,'#ff0',0,true);
 yield* scan(true);
 CDRoads.oldCuts(wc);yield;CDTerrain.lineTunnels(wc);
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
 const district=panel('districtInk',lightScene?768:compact?1344:2048,lightScene?1600:compact?2816:4096);
 // Each entry gives world width in metres and the desktop / compact pixel counts.
 // All clipmap levels share the same drawing commands and world grid.
 // The central 68% is sampled. Snapping by a quarter sheet leaves a guard
 // strip on every side, so changing a sheet does not expose an outer seam.
 const tiles=[[32,1152,736],[128,1344,896],[352,1760,1056],[832,2080,1248]].map(
    ([m,desktop,mobile],i)=>{
       const t=panel('pave'+i,lightScene?mobile*.625:compact?mobile:desktop);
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
 // The old Jinjiang is 30 cm above the plain's water. Match the surveyed
 // mouth first, then return to the old pond and quay datum over 110 metres.
 if(z<north+110){
   const t=clamp((z-north)/110);
   return mix(CDRoads.roadWet.h,canal.h,t*t*(3-2*t))
 }
 const f=clamp((z-coast+24)/24);
 return mix(canal.h,CDRoads.roadWet.h,f*f*(3-2*f))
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
 function* build(){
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
    for(let j=0;j<rows;j++){
     if((j&127)===0)yield;
     for(let i=0;i<w;i++){
       const k=i+j*w;if(cityMask[k]!==1)continue;
       const x=west+i*2,z=north+j*2;
       if(i&&cityMask[k-1]!==1)side(x,z,x,z+2,x-1,z+1);
       if(i+1<w&&cityMask[k+1]!==1)side(x+2,z,x+2,z+2,x+3,z+1);
       if(j&&cityMask[k-w]!==1)side(x,z,x+2,z,x+1,z-1);
       if(j+1<rows&&cityMask[k+w]!==1)side(x,z+2,x+2,z+2,x+1,z+3)
     }
    }
    const g=new T.BufferGeometry();
    pos=new T.BufferAttribute(new Float32Array(xyz),3).setUsage(T.DynamicDrawUsage);
    g.setAttribute('position',pos);g.setIndex(index);
    const mat=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:
      'varying vec3 toBank;void main(){toBank=position-cameraPosition;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*toBank,1.);}',
      fragmentShader:sampleShadow+glnoise+`
      varying vec3 toBank;uniform float clock;
      void main(){
        vec3 n=normalize(cross(dFdx(toBank),dFdy(toBank)));
        vec3 p=toBank+cameraPosition;
        float grain=noise(p.xz*4.7+p.y*vec2(4.1,8.9));
        float h=-p.y;
        vec3 col=mix(vec3(.26,.24,.205),vec3(.54,.48,.38),grain);
        col=mix(col,vec3(.33,.392,.218),.57*(1.-smoothstep(.05,.28,h)));
        col*=1.-.37*smoothstep(.56,1.04,h);
        col*=ambientColor()+sunColor()*max(0.,dot(sun,n))*.69;
        float d=length(toBank);
        // Through the water, haze must match the bed immediately below
        // the quay. Otherwise its unattenuated top floats on the horizon.
        vec3 ray=normalize(toBank);
        col=mix(col,hazeColor(ray),1.-exp(-d*.00044));
        gl_FragColor=vec4(underwater(col,p,ray,d,clock),1.);
      }`});
    const mesh=new T.Mesh(g,mat);mesh.frustumCulled=false;
    scene.add(mesh);fxLayers.push(mesh)
 }
 function close(key){
    const sides=links.get(key);
    if(!sides)return;
    for(const i of sides)if(removed.delete(i)){pos.setY(i,0);pos.setY(i+1,0)}
    pos.needsUpdate=true
 }
 return {build,cut,close,reset}
})();
function watercourse(p){
 const w=13,r=waterGrid(w,p.length);riverSheets.push(r);
 for(let k=0;k<p.length;k++)for(let j=0;j<w;j++){
   const lane=k*w+j,[x,z]=shoreCurve(p,k,(p[k][2]+4.62)*(j/(w-1)-.5));
   r.pos.setXYZ(lane,x,channelLevel(z)+.023*sin(k*.47+j*.28)-.14*clamp((north-z)/16),z);r.aux.setXYZ(lane,2.11,j===0||j===w-1?.05+.756*clamp(min(p.length-k-1,k)/12):.05,10.25)
 }
 r.pos.needsUpdate=r.aux.needsUpdate=true
}
const bridgeFoot=spline(byMap(27,[1833,795],[1819,824],[1803,854],[1799,880],[1802,919],[1805,948],[1808,971],[1807,1014],[1812,1042],[1814,1056]),5);
const terrainBuild=mapPreparation(function*(){
 yield* composeRegion();
 yield* WaterBanks.build();
 for(const p of [stream,fork,marinaFork,emeraldCut,...parkWaterways]){
   watercourse(p);
   yield
 }
});
function initTerrain(){terrainBuild.sync()}
function initTerrainAsync(){return terrainBuild.start()}

// Unchanged paving is a sparse surface. Splitting one tile allocates only the path to its damaged 2 m leaves.
const slabRoot=new Map(),emptySlab=M().makeScale(0,0,0);
function slabNode(x,z,s){
 const voidNode=Arcades.cut(x,z,s);if(voidNode)return voidNode;
 const i=street.add(trs(m1,x+s/2,-.555,z+s/2,s,1.11,s),0xffffff,61,s/4,s/4,1);
 return {x,z,s,i,sub:null}
}
function discardSlab(n){
 if(n.i<0)return;street.mesh.setMatrixAt(n.i,emptySlab);street.release(n.i);street.dirty=true;n.i=-1
}
function paveBasin(){
 street.returned=[];slabRoot.clear();
 for(let x=west;x<east;x+=32)for(let z=north;z<coast;z+=32)
   slabRoot.set(cellID(x,z),slabNode(x,z,32));
 decor((CDTerrain.left+CDTerrain.right)/2,-16.3,seaStart+(south-seaStart)/2,CDTerrain.right-CDTerrain.left+816,.32,south-seaStart+720,0x17607e);
}
function paved(x,z){
 return x>=west&&x<east&&z>=north&&z<coast&&!isRiver(x,z)&&!portalSlot(x,z)&&!Arcades.inside(x,z)&&!ParkRelief.get(x,z)&&!paving.has(gkey(x,z))
}
function pavementAt(x,z){
 if(!paved(x,z))return null;
 return {type:'pave',virtual:true,partial:true,x:floor(x*.5)*2+1,y:-.555,z:floor(z*.5)*2+1,w:2,d:2,h:1.11,solid:true,dead:false,color:ranStep(x,z)===2?0x505665:0x998e77,draw:[],b:null,l:0}
}
function removePavement(o){
 if(!RubbleNet.remote&&(RaceProtection.inside(o,1.42)||SchoolGuard.cell(o.x,o.z)))return false;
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
 const main=CDRoads.ground(x,z,limit);if(main!==null)return main;
 if(CDTerrain.mountain(x,z)){const h=Longquan.ground(x,z);if(h!==null)return h}
 if(CDTerrain.ground(x,z))return 0;
 const slab=D4Access.surface(x,z,limit);if(slab!==null)return slab;
 if(z>=seaStart)return (typeof CoastLife!=='undefined'?CoastLife.surface(x,z,limit):null)??seabed(x,z);
 if(x<west)return Peak.ground(x,z,limit);
 const y=deckSurface(x,z,limit);
 if(y!==null)return y;
 if(limit<-.04||!paved(x,z))return Peak.ground(x,z,limit);
 return 0
}
function terrainDeck(x,z,h=1e4){
 if(h<0&&CDRoads.inTube(x,h,z))return CDRoads.support(x,z,h,.04)??groundAt(x,z,h);
 let y=groundAt(x,z,h),top=bridgeTop(x,z,h);
 if(top>0&&top<=h)y=max(y,top);
 const w=currentAt(x,z).h;
 return w>.022||overWater(x,z)?max(y,w):y
}
// A low bridge is dry if a live span supports this vehicle. Query at
// wheel height so a boat below it or a missing deck still sees the river.
function dryRiverDeck(c){
 const top=bridgeTop(c.x,c.z,c.y+.35);
 return top>0&&top>currentAt(c.x,c.z).h
}
function riverPanel(c){
 if(CDRoads.inTube(c.x,c.y,c.z))return false;
 if(c.z>=seaStart)return false;
 if(isRiver(c.x,c.z))return c.y<currentAt(c.x,c.z).h+1.39&&!dryRiverDeck(c);
 const w=BankFlow.at(c.x,c.z);return !!w&&w.depth>.45&&c.y<w.h+1.39
}
function hullInWater(c){return c.z>=seaStart?overWater(c.x,c.z)&&c.y<seaDatum+.55:riverPanel(c)}
// Called only on a dispatch. Project onto each navigable centreline rather
// than looking for an arbitrary wet pixel or sending a northern player to
// the old harbour. Keep the bow and stern clear at bridge and culvert mouths.
function riverLaunch(x,z){
 if(typeof CDData==='undefined'||!CDRoads.water)return null;
 let best=null,dist=Infinity;
 for(const river of CDData.rivers){
   if(river.width<5)continue;
   const p=river.pts;
   for(let i=1;i<p.length;i++){
     const [u,v]=p[i-1],dx=p[i][0]-u,dz=p[i][1]-v,len=dx*dx+dz*dz;
     if(len<1)continue;
     const f=clamp(((x-u)*dx+(z-v)*dz)/len);
     if((u+dx*f-x)**2+(v+dz*f-z)**2>=dist)continue;
     const m=1/sqrt(len),sx=dx*m,sz=dz*m;
     // In a long straight reach the nearest point may be under a bridge.
     // Check alternatives upstream and downstream before the next reach.
     for(const move of [0,12,-12,32,-32,68,-68]){
       const t=f+move*m;if(t<0||t>1)continue;
       const X=u+dx*t,Z=v+dz*t,d=(X-x)**2+(Z-z)**2;
       if(d>=dist||!CDTerrain.inBounds(X,Z,4)||!CDRoads.water(X,Z))continue;
       const h=currentAt(X,Z).h;
       if(!overWater(X,Z)||bridgeTop(X,Z)>0||obAt(X,h+.02,Z,1.19,1.72))continue;
       let clear=true;
       for(const step of [-3,3]){
          const bx=X+step*sx,bz=Z+step*sz;
          if(!CDRoads.water(bx,bz)||obAt(bx,h+.02,bz,1,1.64)){clear=false;break}
       }
       if(!clear)continue;
       dist=d;best=[X,Z,h,atan2(dx,-dz),river.name];
       if(!move)break
     }
   }
 }
 return best
}
// Search outwards from the actual pier or island instead of dispatching
// inside the sand or returning a distant fixed harbour. Leave the bow and
// stern clear and point the boat along the selected outbound direction.
function offshoreLaunch(x,z){
 const open=(X,Z)=>Z>=seaStart+1&&CDTerrain.inBounds(X,Z,1.4)&&overWater(X,Z)&&seabed(X,Z)<seaDatum-.58&&!obAt(X,seaDatum+.03,Z,1.15,1.84);
 for(let i=0;i<100;i++){
   const r=3+min(i,10)*1.65+max(0,i-10)*2.57;
   for(let k=0;k<48;k++){
     const a=PI+(k%2===0?-1:1)*ceil(k/2)*TAU/48,si=sin(a),co=-cos(a);
     const X=x+si*r,Z=z+co*r;
     if(!open(X,Z)||!open(X-si*2.4,Z-co*2.4)||!open(X+si*2.4,Z+co*2.4)||
        !open(X+co*1.25,Z-si*1.25)||!open(X-co*1.25,Z+si*1.25))continue;
     if(open(X+si*5,Z+co*5)&&open(X+si*9,Z+co*9))return [X,Z,seaDatum,a]
   }
 }
}
function floodLaunch(x,z){
 if(z>=seaStart-24){
   const berth=offshoreLaunch(x,z);if(berth)return berth
 }
 let best=null,bestD=Infinity;
 // Prefer flooded streets underfoot, then the nearest open river reach or the coast.
 for(let r=0;r<=42;r+=1.3){
   if(r>bestD+1.4)break;
   for(let j=0,n=max(1,ceil(r*4));j<n;j++){
     const a=TAU*j/n,X=x+sin(a)*r,Z=z-cos(a)*r;
     if(!CDTerrain.inBounds(X,Z,2))continue;
     const h=currentAt(X,Z).h,canal=isRiver(X,Z);
     if(Z>=seaStart&&!overWater(X,Z)||!(h>.34||canal||Z>=seaStart+1.3)||obAt(X,h,Z,1.1,1.64)||(canal&&bridgeTop(X,Z)>0))continue;
     let span=0;
     for(let k=0;k<8;k++){let X2=X+sin(k*PI/4)*1.65,Z2=Z+cos(k*PI/4)*1.65;if(overWater(X2,Z2)||currentAt(X2,Z2).h>.28)span++}
     if(span<4)continue;
     let score=r+1.49*(8-span);if(score<bestD){bestD=score;best=[X,Z,h]}
   }
 }
 if(best&&SouthLakes.has(best[0],best[1]))return best;
 if(CDTerrain.plain(x,z)&&(!best||CDRoads.water?.(best[0],best[1]))){
   const launch=riverLaunch(x,z);if(launch)return launch
 }
 return best||[clamp(x,west+4,east-5),seaStart+11,seaDatum]
}



