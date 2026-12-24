// Boot and the synchronous map tools consume the same ordered passes.
// A second caller joins the existing task. A sync caller may finish an
// in-progress build without repeating inserts, texture uploads or IDs.
function mapPreparation(steps){
 const work=steps();
 let loading;
 function sync(){while(!work.next().done){}}
 async function run(){
   if(typeof StreetStart==='undefined')return sync();
   while(!work.next().done)await StreetStart.yieldToUI()
 }
 return {sync,start:()=>loading??=run()}
}
// The 2 m software park and Xiling keep their exact metre grids.
// Longquan is an inland relief tile, with flat land on all four sides.
const CDTerrain=(()=>{
 /* @include chengdu-map/pidu-ground.js */
 // Soft ground cover only. The roadway and all contact queries still
 // use their surveyed geometry. A single sample colours an entire block.
 function westCover(){
   // RGB channels mix pavement, darker foliage and dry earth. The
   // alpha value is constant so linear mip filtering also works at dusk.
   const tones=[[0,0,0],[7,45,145],[0,84,22],[0,177,0],[84,9,172],
     [94,68,21],[128,32,8],[130,92,16],[172,34,15],[162,111,19],
     [168,37,34],[184,67,12],[204,79,15]];
   const data=atob(piduGround),pixels=new ImageData(1024,1024);
   const view=new Uint32Array(pixels.data.buffer);
   const colors=tones.map(rgb=>new Uint32Array(new Uint8Array([...rgb,255]).buffer)[0]);
   let n=0;
   for(let j=0;j<data.length;j++){
     const key=data.charCodeAt(j),length=(key&15)||16+data.charCodeAt(++j);
     view.fill(colors[key>>4],n,n+length);
     n+=length
   }
   if(n!==view.length)throw Error('Invalid Pidu ground grid');
   const cover=new T.CanvasTexture(pixels);
   cover.colorSpace=T.NoColorSpace;cover.flipY=false;
   return cover
 }
 const left=-24100,top=-32500,right=37800,bottom=south;
 const foot=19744,passZ=-1395,ridgeEast=24544,ridgeNorth=-2688,ridgeSouth=1152;
 const inBounds=(x,z,r=0)=>x>=left+r&&x<=right-r&&z>=top+r&&z<=bottom-r;
 // The western mountain and its two timed routes share a separate
 // foothill west of the airport. Dayuan belongs to the city street mesh.
 const westJoin=-2030,xilingLeft=worldLeft-xilingShift,xilingFoot=west-xilingShift;
 const xiling=(x,z)=>x>=xilingLeft&&x<xilingFoot&&z>=westJoin&&z<coast;
 const sea=(x,z)=>z>=seaStart;
 // The memorial entrance and Daanqiao Road occupy the low bench at
 // the west foot. The terrain samples remain authoritative on this tile.
 const memorial=(x,z)=>x>=4336&&x<=4656&&z>=-1452&&z<=-960;
 const mountain=(x,z)=>x>=foot&&x<=ridgeEast&&z>=ridgeNorth&&z<=ridgeSouth&&!memorial(x,z);
 function plain(x,z){
   if(z>=seaStart||mountain(x,z))return false;
   if(z>=coast)return true;
   if(z<north)return true;
   return x>=east||x<west&&!xiling(x,z)
 }
 const ground=plain;
 // Underground through routes also run below the original neighbourhoods.
 // Only a caller inside the tunnel should switch from legacy to metro roads.
 const metro=(x,y,z)=>plain(x,z)||y<-.25&&CDRoads.inTube(x,y,z);
 // The old two-metre ground texture has a spare blue channel. Mark the
 // tunnels here too so the original cliff walls cannot slice through their
 // lanes. The margin covers both the voxel diagonal and the wall lining.
 function lineTunnels(g){
   g.save();g.globalCompositeOperation='lighter';g.strokeStyle='#00f';g.lineCap='round';
   for(const s of CDRoads.segments)if(s.inside&&min(s.y,s.y+s.dy)<-.02){
      g.lineWidth=2*(s.half+1.78);
      g.beginPath();g.moveTo(s.a[0],s.a[1]);g.lineTo(s.b[0],s.b[1]);g.stroke()
   }
   g.restore()
 }
 function ray(o,v,d){
   if(o.y<=0||v.y>=-.00001)return null;
   const t=-o.y/v.y;if(t<=.045||t>=d)return null;
   const x=o.x+t*v.x,z=o.z+t*v.z;
   if(!ground(x,z)||!inBounds(x,z))return null;
   // A cut into the ground must not return an invisible target at grade.
   if(groundAt(x,z,.02)<-.04)return null;
   return {d:t,p:V(x,0,z),n:V(0,1,0),o:{type:'rock',terrain:true,mat:'grass',color:0x79985f,
     solid:true,x,y:0,z,draw:[],dead:false}}
 }
 // A swimmer may be above the same submerged underpass. Bind dryness
 // to the subject of the camera rather than to its horizontal position.
 function tubeView(){
   const c=vehicle||player;
   return !viewer&&!director&&!!c&&!c.swim&&!c.rig&&c.y<-.25&&CDRoads.inTube(c.x,c.y,c.z)
 }
 // The true lining sits 5.32 m above the road. Shorten the chase arm
 // before the near plane enters a ceiling or the soil beside a bend.
 function boom(o,v,limit){
   if(!tubeView())return limit;
   const actor=vehicle||player;
   for(let t=.12;t<limit;t+=.29){
      const x=o.x+t*v.x,y=o.y+t*v.y,z=o.z+t*v.z;
      if(CDRoads.inTube(x,y+.14,z))continue;
      const h=CDRoads.support(x,z,actor.y,1.54);
      if(h!==null&&h>-5.7&&y>h+.18)continue;
      if(actor.y< -5.5||y<-.2)return t
   }
   return limit
 }
 let mesh=null;
 function init(){
   if(mesh)return;
   // Subdivide long spans at construction time for stable interpolated
   // coordinates near roads viewed from ground level. This costs a single
   // draw call and no terrain-sized raster, irrespective of camera height.
   const a=[],index=[];
   function rect(x,z,X,Z){
     const w=ceil((X-x)/768),h=ceil((Z-z)/768);
     for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
       const k=a.length/3;
       a.push(mix(x,X,i/w),0,mix(z,Z,j/h));
       if(i&&j)index.push(k-w-2,k-1,k,k-w-2,k,k-w-1)
     }
   }
   SouthLakes.build(a,index,rect,left,top,right,north,true);
   rect(left,north,xilingLeft,coast);
   rect(xilingLeft,north,xilingFoot,westJoin);
   SouthLakes.build(a,index,rect,xilingFoot,north,west,coast,'dayuan');
   rect(east,north,foot,coast);
   rect(foot,north,ridgeEast,ridgeNorth);
   rect(ridgeEast,north,right,seaStart);
   rect(left,coast,foot,2860);
   SouthLakes.build(a,index,rect,left,2860,foot,seaStart);
   rect(foot,ridgeSouth,ridgeEast,seaStart);
   // Unlike a water cap through flat ground, a quay has a solid face.
   for(let x=left;x<right;x+=160){
     const X=min(right,x+160),k=a.length/3;
     a.push(x,0,seaStart,x,-15.9,seaStart,X,-15.9,seaStart,X,0,seaStart);
     index.push(k,k+1,k+2,k,k+2,k+3)
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.BufferAttribute(new Float32Array(a),3));geo.setIndex(index);
   const material=new T.ShaderMaterial({
     uniforms:{...uniforms,...CDRoads.uniforms,westSoil:{value:westCover()}},
     // Match the road and plaza vertex path. Multiplying the full view
     // matrix first loses several cm of depth in the northern districts.
     vertexShader:`varying vec3 p;void main(){
       p=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(p-cameraPosition),1.);
     }`,
     fragmentShader:sampleShadow+glnoise+foothillBlend+`
       varying vec3 p;
       uniform float clock;
       uniform sampler2D westSoil;
       ${CDRoads.holes}
       void main(){
         if(metroOpening(p)||cdCut(p.xz)||cdExcavated(p,true))discard;
         float d=distance(p,cameraPosition);
         vec3 dir=(p-cameraPosition)/max(.01,d);
         vec3 haze=hazeColor(dir);
         vec3 n=vec3(0.,1.,0.);
         float span=max(length(dFdx(p.xz)),length(dFdy(p.xz)));
         float day=max(0.,sun.y);
         float sh=1.;
         float reach=247.+min(915.,max(0.,cameraPosition.y)*2.4);
         if(d<reach)sh=mix(shadow(p,n),1.,smoothstep(reach*.61,reach,d));
         // Vary the lowland from block to block. Use the original turf for
         // the old seams, before fading into gently mottled meadow and lawns.
         vec3 lamps=cityLight(p);
         vec3 c=litTurf(p,n,span,day*sh,lamps,d,haze);
         vec2 apron=max(vec2(${foot}.,${ridgeNorth}.)-p.xz,p.xz-vec2(${ridgeEast}.,${ridgeSouth}.));
         vec2 snowApron=max(vec2(${xilingLeft}.,${westJoin}.)-p.xz,p.xz-vec2(${xilingFoot}.,${coast}.));
         float edge=min(max(max(-2120.-p.x,p.x-1080.),max(-4880.-p.z,p.z-1880.)),
                        min(max(apron.x,apron.y),max(snowApron.x,snowApron.y)));
         float change=smoothstep(8.,140.,edge);
         float swath=noise(p.xz*.0036+vec2(.2,.73));
         float lawn=noise(p.xz*.0136)*.4+swath*.6;
         float fade=change*(1.-smoothstep(90.,1880.,d));
         c*=mix(vec3(1.),mix(vec3(.685,.821,.856),vec3(1.03,.977,.933),lawn),fade);
         vec2 district=(p.xz+vec2(24576.,32768.))*(1./16384.);
         if(p.y>-.005 && max(abs(district.x-.5),abs(district.y-.5))<.5){
           vec3 cover=texture2D(westSoil,district).rgb;
           float canopy=cover.g*(.63+.46*swath);
           vec3 surface=mix(vec3(.47,.48,.471),vec3(.67,.598,.485),cover.b);
           surface=(.88+.18*lawn)*surface*(ambientColor()+sunColor()*(day*sh*.9)+lamps);
           float farMix=.38+.62*smoothstep(24.,260.,d);
           float air=cityAir(d);
           c=mix(c,mix(surface,haze,air),farMix*cover.r);
           c*=1.-canopy*vec3(.79,.52,.39)*(1.-air);
         }
         if(p.y<-.005&&p.z<17000.){
           // Stone retaining wall, high-water stripe and darker gravel bed.
           float k=noise(p.xz*.32+p.y*.04);
           vec3 t=mix(vec3(.304,.315,.28),vec3(.725,.706,.627),.5+.38*k);
           t*=1.-.37*smoothstep(.92,1.17,-p.y);
           t*=.73+.27*smoothstep(.003,.021,abs(fract(-p.y*2.4)-.5));
           if(p.y< -3.64)t=vec3(.19,.239,.185)*(.8+.4*k);
           c=mix(t*(ambientColor()*.82+sunColor()*max(.0,sun.y)*sh),haze,cityAir(d));
         }
         if(p.z>${seaStart}.-29.){
           float shoreSand=smoothstep(-29.,-4.,p.z-${seaStart}.+swath*7.);
           c=mix(c,vec3(.815,.712,.502)*(ambientColor()+sunColor()*(.14+.74*day*sh)),shoreSand);
           if(p.y<-.008)c*=.57+.19*noise(p.xy*.36);
           c=mix(c,haze,shoreSand*cityAir(d));
         }
         gl_FragColor=vec4(underwater(c,p,dir,d,clock),1.);
       }`
   });
   mesh=new T.Mesh(geo,material);mesh.name='成都平原 · 分区地基';
   scene.add(mesh);fxLayers.push(mesh)
 }
 return {left,right,top,bottom,foot,passZ,mountain,memorial,ridgeNorth,ridgeSouth,ridgeEast,westJoin,xiling,xilingShift,xilingLeft,xilingFoot,inBounds,plain,metro,ground,sea,ray,init,lineTunnels,tubeView,boom,
    get material(){return mesh?.material}}
})();
/* @include chengdu-map/lake-data.js */
/* @include chengdu-map/places-peoples-park-water.js */
/* @include chengdu-map/dayuan-water.js */
/* @include chengdu-map/qingshui-water.js */
/* @include chengdu-map/lakes.js */
