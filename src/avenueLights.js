// A low-frequency city light map shares its sources with the destructible lamps.
// Distant glints use a single depth-tested point cloud. Close lights retain the moving headlight atlas.
const AvenueLights=(()=>{
 const W=isTouch?480:800,H=isTouch?1014:1690,rx=W/mapW,rz=H/(coast-north),stampLayer=document.createElement('canvas');
 stampLayer.width=W;stampLayer.height=H;
 const g=stampLayer.getContext('2d',{alpha:false}),pixels=g.createImageData(W,H),bin=pixels.data;
 const tex=new T.CanvasTexture(stampLayer);tex.flipY=false;tex.magFilter=tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;
 uniforms.promenade={value:tex};tex.needsUpdate=true;
 const pulse={value:1},mat=new T.ShaderMaterial({uniforms:{cycle:uniforms.cycle,scale0:pulse},transparent:true,depthWrite:false,depthTest:true,blending:2,
 vertexShader:`
 attribute vec4 lightTint;
 varying vec3 emission;uniform vec4 cycle;uniform float scale0;
 void main(){
   vec4 v=modelViewMatrix*vec4(position,1.);
   float d=length(v.xyz),k=cycle.z*lightTint.a*smoothstep(46.,84.,d)*(1.-smoothstep(1050.,2170.,d));
   if(k<.001||v.z>=0.){gl_Position=vec4(3.,3.,3.,1.);gl_PointSize=1.;emission=vec3(0.);return;}
   gl_Position=projectionMatrix*v;
   float s=clamp(8.45+905./max(62.,d),7.,25.)*scale0;
   gl_PointSize=s*(.72+.316*lightTint.a);
   emission=lightTint.rgb*k*(1.-.52*smoothstep(295.,1470.,d));
 }`,
 fragmentShader:`varying vec3 emission;
 void main(){
   vec2 p=2.*gl_PointCoord-1.;float r=dot(p,p);
   float s=max(0.,1.-r);
   float bloom=.197*s*s*s+.396*exp(-27.*r)+1.13*exp(-126.*r);
   float halo=max(0.,1.-abs(p.x*p.y)*82.)*s*s;
   gl_FragColor=vec4(emission*(bloom+.115*halo),1.);
 }`});
 const cloud=new T.Mesh(new T.BufferGeometry(),mat);cloud.isMesh=false;cloud.isPoints=true;cloud.frustumCulled=false;cloud.renderOrder=2;fxLayers.push(cloud);scene.add(cloud);
 const tracks=[],owners=new Map();let dirty=false,stamp=-5;
 const ivory=[255,198,126],amber=[255,169,71],ice=[158,218,255],cyan=[87,195,232];
 function add(o,x,y,z,r,gain,tint,shine=0){
    if(!o||x<west||x>east||z<north||z>coast)return;
    o.litTrack=true;let row=owners.get(o);if(!row)owners.set(o,row=[]);
    row.push(tracks.length);tracks.push({o,x,y,z,r,gain,tint,shine})
 }
 function rebuild(){
   bin.fill(0);
   for(let a of tracks){
     let {o,x,y,z,r,gain,tint}=a;if(o.dead||o.falling||gain<=0)continue;
     let px=(x-west)*rx-.5,pz=(z-north)*rz-.5,rx0=r*rx,rz0=r*rz;
     let A=1/(rx0*rx0),B=1/(rz0*rz0),ib=max(0,ceil(px-rx0)),ie=min(W-1,floor(px+rx0));
     for(let j=max(0,ceil(pz-rz0)),end=min(H-1,floor(pz+rz0));j<=end;j++){
        const dy=1-(j-pz)*(j-pz)*B;
        for(let i=ib;i<=ie;i++){
          const d=dy-(i-px)*(i-px)*A;if(d<=0)continue;
          const k=(i+j*W)*4,p=gain*d*d;
          bin[k+3]=255;bin[k]=min(255,bin[k]+tint[0]*p);bin[k+1]=min(255,bin[k+1]+tint[1]*p);bin[k+2]=min(255,bin[k+2]+tint[2]*p)
        }
     }
   }
   g.putImageData(pixels,0,0);tex.needsUpdate=true;dirty=false;stamp=sim
 }
 function banks(){
    // Set slim, frangible path lights into the riverward edge, never the asphalt.
    for(const row of riverRows.filter(row=>[stream,fork,marinaFork,emeraldCut,...parkWaterways].includes(row.p)))for(let side of [-1,1]){
       let remain=7;
       for(let i=1;i<row.p.length-1;i++){
          let p=row.p[i];remain-=hypot(p[0]-row.p[i-1][0],p[1]-row.p[i-1][1]);
          if(remain>0)continue;remain+=row.p===stream?22.93:29.74;
          let [x,z]=shoreCurve(row.p,i,side*(p[2]*.5+4.73));
          if(FlightPark.clearway(x,z)||x<west+2||x>east-2||z<north+2||z>coast-2||isRiver(x,z)||ranStep(x,z)===2||bridgeTop(x,z)>-.23)continue;
          let clear=true;
          region(x,z,2.1,o=>{if(abs(x-o.x)<o.w*.5+1.1&&abs(z-o.z)<o.d*.5+1.1)clear=false});if(!clear)continue;
          const o=anchor(null,'pathLight',x,.488,z,.237,.98,.231,0x405361,0,false);
          form(o,x,.394,z,.23,.823,.225,0x403d39,4);
          form(o,x,.829,z,.21,.206,.209,0xffdda2,7);
          form(o,x,.951,z,.292,.082,.279,0x474443,4);
          add(o,x,.864,z,10.19,.518,side<0?ivory:ice,.884)
       }
    }
 }
 function reset(){
   tracks.length=0;owners.clear();
   for(let l of lamps){
      if(l.walkLight){add(l.o,l.x,l.y,l.z,10.32,.201,ivory,.486);continue}
      if(l.calyx){add(l.o,l.x,l.y,l.z,14.72,.55,ivory,0);continue}
      const main=l.y>10.14,aux=!!l.via;
      add(l.o,l.x,l.y,l.z,main?27.8:aux?19.6:l.y>6.2?17.15:12.74,main?.783:aux?.601:.565,main?ivory:aux?ice:ivory,l.noHalo?0:main?1.39:aux?.995:.954);
      if(main){
        const s=l.x<RoadReal.avenueX(l.z)?1:-1;
        add(l.o,l.x+s*10,0,l.z,19,.261,ivory);
        add(l.o,l.x-s*9.5,0,l.z,16.2,.213,amber)
      }
   }
   for(let r of viaRoutes){
     if(r.route.kind!=='walk')continue;
     for(let i=0;i<r.steps.length;i+=3)for(let sign of [-1,1]){
        const q=r.steps[i],o=sign<0?q.panels[0]:q.panels.at(-1),u=sign*(q.width*.5-.055);
        add(o,q.x-u*q.si,q.y+.61,q.z+u*q.co,9,.152,r.route.id==='magnolia'?ivory:cyan,.636)
     }
   }
   banks();
   const p=new Float32Array(tracks.length*3),c=new Float32Array(tracks.length*4);
   let i=0;for(const t of tracks){p.set([t.x,t.y,t.z],i*3);c.set([t.tint[0]/255,t.tint[1]/255,t.tint[2]/255,t.shine],i*4);i++}
   cloud.geometry.dispose();cloud.geometry=new T.BufferGeometry();
   cloud.geometry.setAttribute('position',new T.BufferAttribute(p,3));
   cloud.geometry.setAttribute('lightTint',new T.BufferAttribute(c,4));rebuild();
 }
 function off(o){
   if(!owners.has(o))return;
   const a=cloud.geometry.attributes.lightTint;
   for(let i of owners.get(o))a.array[i*4+3]=0;
   a.needsUpdate=true;dirty=true;
 }
 function on(o){
   if(!owners.has(o))return;
   const a=cloud.geometry.attributes.lightTint;
   for(const i of owners.get(o))a.array[i*4+3]=tracks[i].shine;
   a.needsUpdate=true;dirty=true
 }
 function tick(t){
    if(t<.01){cloud.geometry.setDrawRange(0,0);return}
    cloud.geometry.setDrawRange(0,tracks.length);
    if(dirty&&(sim-stamp>.79||sim<stamp))rebuild();
    pulse.value=clamp(canvas.height/822,.615,1.82)
 }
 return {tick,reset,off,on,report:()=>[lamps.length,tracks.length,tracks.filter(a=>a.o.type==='pathLight').length,owners.size,dirty,tracks.filter(a=>a.o.dead&&a.shine>0).length]}
})();

