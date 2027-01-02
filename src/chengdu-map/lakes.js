// The banks are geometry, not a colour painted on the plain. Water, islands,
// ray tests, the road exclusion zone and both maps all share the same rings.
const SouthLakes=(()=>{
 function region([name,b,v,rings,wet,dry]){
   const [x,z,X,Z]=b,rows=[];
   for(const ring of rings){
     let i=ring.at(-1);
     for(const j of ring){
       const a=v[2*i],c=v[2*i+1],u=v[2*j],w=v[2*j+1];
       const edge=[a,c,u,w],end=Math.floor((Math.max(c,w)-z)/32);
       for(let k=Math.floor((Math.min(c,w)-z)/32);k<=end;k++)(rows[k]??=[]).push(edge);
       i=j
     }
   }
   return {name,x,z,X,Z,v,rings,rows,wet,dry,path:null}
 }
 // Keep the south tile indices stable. Standalone road tools need only
 // the original five; the park is a separate cut in the northern sheet.
 const regions=southLakeGeometry.map(region);
 const park=typeof peoplesParkWater!=='undefined'?region(peoplesParkWater):null;
 const dayuan=typeof dayuanWater!=='undefined'?region(dayuanWater):null;
 // The northern cuts share one terrain sheet. Keep the site order by
 // increasing Z so the rectangles between cuts never cover either lake.
 const campus=typeof qingshuiWater!=='undefined'?region(qingshuiWater):null;
 let swun=[];
 // These base reaches are already included in the triangulated lake.
 // Both the street server's fishing grid and client skip the old ribbons.
 const replacesRiver=id=>!!campus&&(id===75||id===78||id===79||id===80||id===84);
 const downtown=[campus,park].filter(Boolean),westLakes=dayuan?[dayuan]:[],all=regions.concat(downtown,westLakes);
 // CDData is declared later in the combined client, while the standalone
 // lake query tools can omit the road decoder entirely.
 // Keep the published southern lake indices. The northernmost cut in
 // that sheet is shared by the two Xinchuan lakes and the east creek.
 const southStart=2803;
 let wangjiang,jiangan,waterway,xinchuan,yixin,southern;
 function campusPools(){
   swun=typeof CDData!=='undefined'&&CDData.swunWater?CDData.swunWater.map(region).sort((a,b)=>a.x-b.x):[];
   wangjiang=typeof CDData!=='undefined'&&CDData.wangjiangWater?CDData.wangjiangWater.map(region):[];
   jiangan=typeof CDData!=='undefined'&&CDData.jianganWater?CDData.jianganWater.map(region):[];
   xinchuan=typeof CDData!=='undefined'&&CDData.xinchuanWater?region(CDData.xinchuanWater):null;
   yixin=typeof CDData!=='undefined'&&CDData.yixinWater?region(CDData.yixinWater):null;
   // One south sheet, with each rectangle in north-to-south order.
   // Never sort regions in place. Old lake IDs still address that array.
   southern=regions.concat([xinchuan,yixin].filter(Boolean)).sort((a,b)=>a.z-b.z);
   if(xinchuan)all.push(xinchuan);
   if(jiangan.length)waterway={x:jiangan[0].x,X:jiangan.at(-1).X,
     z:Math.min(...jiangan.map(l=>l.z)),Z:Math.max(...jiangan.map(l=>l.Z))};
   downtown.push(...wangjiang);westLakes.unshift(...swun,...jiangan);
   all.push(...swun,...wangjiang,...jiangan);
   if(yixin)all.push(yixin)
 }
 function at(x,z){
   if(!wangjiang)campusPools();
   const local=swun.length&&x>=swun[0].x&&x<=swun.at(-1).X&&z>=-2800&&z<=-2000?swun.find(l=>x>=l.x&&x<=l.X&&z>=l.z&&z<=l.Z):z< -20000?campus:z< -10700?park:z< -9900?wangjiang[z<=wangjiang[0]?.Z?0:1]:
     waterway&&x<=waterway.X&&x>=waterway.x&&z>=waterway.z&&z<=waterway.Z?jiangan.find(l=>x<=l.X):dayuan;
   if(z<southStart?(!local||z<local.z||z>local.Z||x<local.x||x>local.X):z>16630||x>2600)return null;
   if(z>=southStart&&x< -3020&&(!yixin||x<yixin.x||x>yixin.X||z<yixin.z||z>yixin.Z))return null;
   if(z>=southStart&&z<4100&&(!xinchuan||x<xinchuan.x||x>xinchuan.X||z<xinchuan.z||z>xinchuan.Z))return null;
   for(const l of local&&swun.includes(local)?swun:z<southStart?(z< -9900?downtown:westLakes):southern){
     if(x<l.x||x>l.X||z<l.z||z>l.Z)continue;
     const row=l.rows[floor((z-l.z)/32)];if(!row)return null;
     let inside=false;
     for(const e of row){
       if((e[1]>z)!==(e[3]>z)&&x<e[0]+(z-e[1])*(e[2]-e[0])/(e[3]-e[1]))inside=!inside
     }
     if(inside)return l
   }
   return null
 }
 const has=(x,z)=>!!at(x,z);
 function near(x,z,r){
   if(!wangjiang)campusPools();
   for(const l of all){
     if(x+r<l.x||x-r>l.X||z+r<l.z||z-r>l.Z)continue;
     if(has(x,z))return true;
     const end=min(l.rows.length-1,floor((z+r-l.z)/32));
     for(let j=max(0,floor((z-r-l.z)/32));j<=end;j++){
       const row=l.rows[j];if(!row)continue;
       for(const e of row){
         const a=e[0],b=e[1],u=e[2]-a,v=e[3]-b;
         if(x+r<min(a,e[2])||x-r>max(a,e[2]))continue;
         const t=clamp(((x-a)*u+(z-b)*v)/max(.001,u*u+v*v));
         if((a+t*u-x)**2+(b+t*v-z)**2<=r*r)return true
       }
     }
   }
   return false
 }
 function draw(g,x,z,s,w,h){
   if(!wangjiang)campusPools();
   const r=(w+h)*.55/s;
   if(typeof dayuanPark!=='undefined'&&abs(x+2447)<r+310&&abs(z+981)<r+236){
     g.beginPath();
     for(const [u,v] of dayuanPark)g.lineTo(u,v);
     g.closePath();g.fillStyle='#2f5c49';g.fill()
   }
   for(const l of all){
     if(x+r<l.x||x-r>l.X||z+r<l.z||z-r>l.Z)continue;
     if(!l.path){
       const p=l.path=new Path2D();
       for(const ring of l.rings){
         p.moveTo(l.v[ring[0]*2],l.v[ring[0]*2+1]);
         for(const i of ring)p.lineTo(l.v[2*i],l.v[2*i+1]);
         p.closePath()
       }
     }
     g.fillStyle='#236583';g.fill(l.path,'evenodd');
     if(s>.12){
       g.save();g.strokeStyle='#69adb5';g.lineWidth=.74/s;g.stroke(l.path);g.restore()
     }
   }
 }
 // Keep the island cuts and bed, but feed the campus surface to the
 // Jinjiang material. No ribbon overscan, channel clipping or estuary fade.
 // A separate mesh keeps its bounds local when the camera returns downtown.
 function campusSurface(l){
   const geometry=new T.BufferGeometry(),vertices=new Float32Array(l.v.length/2*3),wave=new Float32Array(vertices.length);
   for(let i=0,j=0;i<l.v.length;i+=2,j+=3){
     vertices[j]=l.v[i];vertices[j+1]=seaDatum;vertices[j+2]=l.v[i+1];
     wave[j]=2.11;wave[j+1]=.05;wave[j+2]=.08
   }
   geometry.setAttribute('position',new T.BufferAttribute(vertices,3));
   geometry.setAttribute('wave',new T.BufferAttribute(wave,3));geometry.setIndex(l.wet);
   const mesh=new T.Mesh(geometry,waterMat);
   mesh.name=l.name;mesh.renderOrder=2;scene.add(mesh);fxLayers.push(mesh)
 }
 function build(a,index,rect,lft,top,rgt,end,central=false){
   if(!wangjiang)campusPools();
   // The Jiang'an pools overlap in Z, but all western boxes (including
   // Dayuan) are disjoint in X. Cut those columns from west to east.
   const columns=central==='dayuan'&&jiangan.length;
   const sheet=[],idx=[];let cursor=columns?lft:top;
   for(const l of central==='dayuan'?westLakes:central?downtown:southern){
     const reflective=l===campus||l===xinchuan||l===yixin||wangjiang.includes(l)||jiangan.includes(l)||swun.includes(l);
     const {x,z,X,Z,v}=l,land=a.length/3,water=sheet.length/3;
     // Each dry mesh exactly complements a lake group and all its islands.
     // No dynamic cut textures are needed even in high-altitude flight.
     for(let i=0;i<v.length;i+=2){
       a.push(v[i],0,v[i+1]);if(!reflective)sheet.push(v[i],seaDatum,v[i+1])
     }
     for(const i of l.dry)index.push(land+i);
     if(reflective)campusSurface(l);
     else for(const i of l.wet)idx.push(water+i);
     const base=a.length/3;
     for(let i=0;i<v.length;i+=2)a.push(v[i],-3.65,v[i+1]);
     for(const i of l.wet)index.push(base+i);
     for(const ring of l.rings){
       let i=ring.at(-1);
       for(const j of ring){
         index.push(land+i,land+j,base+i,base+i,land+j,base+j,land+j,land+i,base+i,land+j,base+i,base+j);
         i=j
       }
     }
     if(columns){
       rect(cursor,top,x,end);rect(x,top,X,z);rect(x,Z,X,end);cursor=X
     }else{
       rect(lft,cursor,rgt,z);rect(lft,z,x,Z);rect(X,z,rgt,Z);cursor=Z
     }
   }
   if(columns)rect(cursor,top,rgt,end);
   else rect(lft,cursor,rgt,end);
   if(!idx.length)return;
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.BufferAttribute(new Float32Array(sheet),3));geo.setIndex(idx);
   const material=new T.ShaderMaterial({
     uniforms,side:T.DoubleSide,
     vertexShader:`varying vec3 toLake;void main(){
       toLake=position-cameraPosition;
       gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*toLake,1.);
     }`,
     fragmentShader:sampleShadow+glnoise+cdRiverTint+`
       varying vec3 toLake;uniform float clock;
       void main(){
         float width=max(length(dFdx(toLake)),length(dFdy(toLake)));
         float d=length(toLake);
         vec3 dir=toLake/max(.01,d),p=toLake+cameraPosition;
         float sh=d<320.?mix(shadow(p,vec3(0.,1.,0.)),1.,smoothstep(172.,320.,d)):1.;
         vec3 c=channelSurface(toLake,dir,d,width,clock,sh);
         c=mix(c,hazeColor(dir),cityAir(d));
         gl_FragColor=vec4(underwater(c,p,dir,d,clock),1.);
       }`
   });
   const mesh=new T.Mesh(geo,material);mesh.name=central==='dayuan'?dayuan.name:central?park.name:'南湖 · 麓湖 · 秦皇湖 · 兴隆湖';
   scene.add(mesh);fxLayers.push(mesh)
 }
 return {regions,at,has,near,build,draw,replacesRiver,southStart}
})();
