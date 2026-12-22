// A shallow meniscus and faint stirring marks on a circular liquid surface.
// Both bowls share the same shape and shade it with their own syrup.
function maltSurface(){
 const g=new T.BufferGeometry(),xyz=[0,0,0],rgb=[1,1,1],index=[];
 const n=56,h=17;
 for(let i=1;i<=h;i++)for(let j=0;j<n;j++){
   const r=i/h,a=j/n*TAU,k=1+(i-1)*n+j,l=1+(i-1)*n+(j+1)%n;
   const curl=cos(a*2.05+r*26)*.5+.5;
   const y=.00082*curl*r+.0038*r**14;
   const f=.82+.11*curl+.064*cos(a)*r-.49*r**5;
   xyz.push(.5*r*cos(a),y,.5*r*sin(a));rgb.push(f,f,f);
   if(i===1)index.push(0,l,k);
   else index.push(k-n,l,k,k-n,l-n,l)
 }
 g.setIndex(index);g.setAttribute('position',new T.BufferAttribute(new Float32Array(xyz),3));
 g.setAttribute('color',new T.BufferAttribute(new Float32Array(rgb),3));
 g.computeVertexNormals();return g
}
// Short-lived close-up. Reuse the game's WebGL context and a handful of
// instance buffers. No animation texture, offscreen canvas or extra timer.
function maltStage(){
 const stage=new T.Scene(),lens=new T.PerspectiveCamera(36,1,.027,5);
 const wood=new T.MeshStandardMaterial({roughness:.76});
 const enamel=new T.MeshStandardMaterial({roughness:.25,metalness:.064});
 const steel=new T.MeshStandardMaterial({roughness:.31,metalness:.44});
 const syrup=new T.MeshStandardMaterial({roughness:.165});
 const pool=new T.MeshStandardMaterial({roughness:.176,vertexColors:true});
 const shade=new T.MeshBasicMaterial({transparent:true,opacity:.17,depthWrite:false});
 const matrix=M(),col=new T.Color(),batches=[];
 const Y=V(0,1,0),centre=V(),axis=V(),scale=V(),rot=new T.Quaternion();
 function batch(geometry,material,limit){
   const mesh=new T.InstancedMesh(geometry,material,limit);
   mesh.frustumCulled=false;mesh.count=0;stage.add(mesh);batches.push(mesh);
   function put(mat,color){
     const i=mesh.count++;
     mesh.setMatrixAt(i,mat);mesh.setColorAt(i,col.setHex(color))
   }
   function add(x,y,z,w,h,d,color,a=0,p=0,r=0){
     put(trs(matrix,x,y,z,w,h,d,a,p,r),color)
   }
   add.line=(a,b,diameter,color)=>{
     centre.copy(a).lerp(b,.5);axis.subVectors(b,a);
     scale.set(diameter,axis.length(),diameter);
     rot.setFromUnitVectors(Y,axis.normalize());
     put(matrix.compose(centre,rot,scale),color)
   };
   return add
 }
 const box=batch(new T.BoxGeometry(),wood,272);
 const bowl=batch(new T.CylinderGeometry(.5,.369,1,52,1,true),enamel,4);
 const disc=batch(new T.CylinderGeometry(.5,.5,1,56),syrup,12);
 const liquid=batch(maltSurface(),pool,2);
 const rim=batch(new T.TorusGeometry(.492,.007,8,64).rotateX(-HPI),steel,16);
 const glaze=batch(new T.SphereGeometry(.5,18,12),syrup,96);
 const shadows=batch(new T.SphereGeometry(.5,18,5),shade,28);
 const stick=batch(new T.CylinderGeometry(.5,.5,1,10),wood,28);
 const arm=batch(new T.CylinderGeometry(.46,.5,1,12),wood,48);
 const cloth=batch(new T.CylinderGeometry(.624,.472,1,16),wood,6);
 const pad=batch(new T.SphereGeometry(.5,14,9),wood,74);
 const hand=candyHands(arm,stick,cloth,pad);
 const ribbon=candyRibbon(stage);
 const silk=0xffefc9,navy=0x13485b,brass=0xf9ba64;
 stage.background=new T.Color(0x6b4930);
 stage.add(new T.HemisphereLight(0xfff9e9,0xd99773,1.22));
 const key=new T.DirectionalLight(0xffecd4,2.03),sky=new T.DirectionalLight(0xc8efff,1.68);
 key.position.set(-3,5,3);sky.position.set(2,4,-4);stage.add(key,sky);
 const l=V(),r=V(),lg=V(),rg=V();
 function counter(paid){
   let seed=4877;
   const roll=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
   for(let i=-12;i<=6;i++){
     const z=i*.151;
     box(0,-.025,z,3.8,.049,.15,i%3===1?0xa86432:0x8d5030);
     for(let j=0;j<6;j++)box(roll()*2-1,0,z+(roll()-.5)*.129,.055+.26*roll(),.0006,.001+.002*roll(),
       j%2?0x9e6232:0x7f4b31)
   }
   // Indigo cloth with a woven border keeps both syrup colours legible.
   const depth=paid?1.256:.733,center=.405-depth*.5;
   box(0,.001,center,.846,.002,depth,0x123e4b);
   for(const side of [-1,1]){
     box(side*.406,.0023,center,.018,.0004,depth,0x268579);
     box(side*.388,.0023,center,.003,.0004,depth,brass);
     box(0,.0023,center+side*(depth*.5-.017),.793,.0004,.007,0x719a82);
     for(let z=.36;z>.424-depth;z-=.036)box(side*.406,.0028,z,.012,.0005,.012,0xe7bd76,PI*.25)
   }
   const cupX=paid?-.59:-.395,cupZ=paid?-.31:-.147;
   disc(cupX,.068,cupZ,.078,.132,.078,0xcc4b33);
   rim(cupX,.134,cupZ,.081,.098,.081,brass);
   disc(cupX,.134,cupZ,.073,.004,.073,0x6f3521);
   for(let j=0;j<18;j++){
     const a=2.4*j,t=.025*sqrt(j/18),u=t*cos(a),v=t*sin(a);
     stick(cupX+u,.164+roll()*.015,cupZ+v,.005,.17,.005,j%3?0xfddb8e:0xd7a559,0,3.1*v,-3.1*u)
   }
   for(const side of [-1,1]){
     const x=(paid?.526:.185)*side,z=paid?-.638:.017;
     const base=side<0?0xc01f26:0x088f45,light=side<0?0xf5572c:0x53ca49;
     shadows(x+.015,.003,z+.009,.326,.002,.311,0x031010);
     disc(x,.011,z,.248,.018,.248,navy);
     bowl(x,.056,z,.339,.094,.339,silk);
     rim(x,.084,z,.322,.473,.322,navy);
     rim(x,.096,z,.335,.456,.335,side<0?0xaf2421:0x127059);
     rim(x,.105,z,.347,.454,.347,silk);
     rim(x,.108,z,.346,.372,.346,0xb8c4c3);
     disc(x,.084,z,.326,.016,.326,base);
     liquid(x,.095,z,.329,1,.329,base);
     rim(x,.099,z,.321,.204,.321,light);
     // Surface meniscus and light reflected in two concentric stirring arcs.
     for(let i=0;i<21;i++){
       const a=(i%13)*.173+.356+(i>=13?PI:0),t=i<13?.145:.133;
       glaze(x+t*cos(a),.0969,z+t*sin(a),.003,.002,.028,
         i%9<3?0xffdb9c:light,-a)
     }
     if(!paid){
       for(let j=0;j<10;j++){
         const a=.8+roll()*4.6,t=.056+roll()*.072,w=.002+roll()*.004;
         glaze(x+t*cos(a),.0955,z+t*sin(a),w,.002,w,light)
       }
       const tip=V(x+.032*side,.097,z-.016);
       stick.line(tip,V(x+.099*side,.221,z-.153),.0065,0xf4c984);
       glaze(tip.x,.098,tip.z,.045,.014,.039,light);
       glaze(tip.x+.002*side,.101,tip.z-.005,.021,.025,.017,base,0,-.58,-side*.23)
     }
   }
 }
 let fixed=null,stored=false;
 function draw(s){
   if(!fixed||stored!==s.paid){
     for(const mesh of batches)mesh.count=0;
     stored=s.paid;counter(stored);
     fixed=batches.map(mesh=>mesh.count)
   }else for(let i=0;i<batches.length;i++)batches[i].count=fixed[i];
   const q=s.q;
   if(s.paid){
     MaltMotion.tips(q,l,r);hand(q,-1,l,lg);hand(q,1,r,rg);
     shadows(.02,.0038,.05,.12+q.gap,.001,.065,0x09212b);
     for(const g of [lg,rg])shadows(g.x+.031,.0038,g.z+.018,.136,.001,.183,0x071b26)
   }
   ribbon.draw(s,l,r,lg,rg,glaze);
   for(const mesh of batches){
     mesh.instanceMatrix.needsUpdate=true;
     if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
   }
   const aspect=W/max(H,1);
   if(lens.aspect!==aspect||lens.userData.paid!==s.paid){
     lens.userData.paid=s.paid;lens.aspect=aspect;
     const half=max(.252,(s.paid?.461:.477)/aspect);
     lens.fov=2*atan2(half,s.paid?.83:.716)*180/PI;
     lens.updateProjectionMatrix()
   }
   if(s.paid){lens.position.set(0,.662,.766);lens.lookAt(0,.218,.065)}
   else{lens.position.set(0,.634,.466);lens.lookAt(0,.094,.005)}
   presentSize();renderer.setRenderTarget(null);renderer.clear();renderer.render(stage,lens)
 }
 function dispose(){
   for(const mesh of batches){mesh.dispose();mesh.geometry.dispose()}
   for(const mat of [wood,enamel,steel,syrup,pool,shade])mat.dispose();
   ribbon.dispose();stage.clear()
 }
 return {draw,dispose}
}
