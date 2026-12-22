// All food, utensils and hands use the same metre-scale camera. This pass
// owns its own materials and instance buffers, and releases them on exit.
function potStage(p){
 const room=new T.Scene(),lens=new T.PerspectiveCamera(49,1,.026,6);
 const metal=new T.MeshStandardMaterial({roughness:.33,metalness:.44});
 const glaze=new T.MeshStandardMaterial({roughness:.26,metalness:.04});
 const matte=new T.MeshStandardMaterial({roughness:.77});
 const mist=new T.MeshBasicMaterial({transparent:true,opacity:.096,depthWrite:false});
 const batches=[],color=new T.Color(),matrix=M(),wrist=M(),pivot=M();
 let useWrist=false;
 function batch(g,mat,n){
   const mesh=new T.InstancedMesh(g,mat,n);
   mesh.count=0;mesh.frustumCulled=false;room.add(mesh);batches.push(mesh);
   return (x,y,z,w,h,d,c,a=0,rx=0,rz=0)=>{
     const i=mesh.count++;
     trs(matrix,x,y,z,w,h,d,a,rx,rz);
     if(useWrist)matrix.premultiply(wrist);
     mesh.setMatrixAt(i,matrix);
     mesh.setColorAt(i,color.setHex(c))
   }
 }
 const box=batch(new T.BoxGeometry(),matte,322);
 const bead=batch(new T.SphereGeometry(.5,9,6),glaze,644);
 const fog=batch(new T.SphereGeometry(.5,8,6),mist,28);
 const disc=batch(new T.CylinderGeometry(.5,.5,1,44),glaze,138);
 const rim=batch(new T.TorusGeometry(.49,.011,8,60).rotateX(-HPI),metal,40);
 // The broth and dipping oil sit below the lip. A solid cylinder cap
 // would hide all the floating chilli oil and the immersed slice.
 const copper=batch(new T.CylinderGeometry(.5,.436,1,54,1,true),metal,25);
 const rod=(x,y,z,X,Y,Z,w,c,h=w)=>box((x+X)/2,(y+Y)/2,(z+Z)/2,w,h,hypot(X-x,Y-y,Z-z),
   c,atan2(X-x,Z-z),-atan2(Y-y,hypot(X-x,Z-z)));
 let rand=7;
 const roll=()=>{rand=(Math.imul(1664525,rand)+1013904223)>>>0;return rand/4294967296};
 const silk=0xffe9cc,chili=0xb11809,iron=0x332328,brass=0xf5a753;
 const warm=p.site.info.shop,wood=warm?0x8e4b2b:0x9e532f;
 room.background=new T.Color(0x342325);
 room.add(new T.HemisphereLight(0xfff4e4,0xf4aa82,1.34));
 const keyLight=new T.DirectionalLight(0xffdec2,2.37),edgeLight=new T.DirectionalLight(0xb9deff,1.37);
 keyLight.position.set(-2,4,3);edgeLight.position.set(3,4,-6);room.add(keyLight,edgeLight);
 const circle=(x,y,z,r,h,c)=>disc(x,y,z,r,h,r,c);
 // The eye sits across a real table edge. Keep its far side open, so the
 // same stove can face a warm dining room, a stall or a park clearing.
 const picnic=p.site.info.picnic,cloth=picnic?0x236e62:warm?0x84251d:0x245244;
 if(warm){
   box(0,.64,-1.66,4.6,2.92,.151,0x4e201c);
   for(let i=-13;i<=13;i++)box(i*.157,.51,-1.541,.041,2.86,.054,0x8d4125);
   box(0,.117,-1.499,4.51,.07,.052,brass)
 }else{
   box(0,-.747,-1.72,7.7,.11,6.22,picnic?0x457847:0x9c8e71);
   for(let k=-3;k<=3;k++){
     box(k*.64,-.395,-2.147,.611,.691,.73,picnic?0x326b40:0x77543c);
     bead(k*.64,-.124,-2.125,.87,.64,.97,picnic?0x72a037:0x426452)
   }
 }
 if(!picnic){
   for(const k of [-1,1])for(const q of [0,1]){
     const x=k*(.733+q*.681);
     bead(x,.148,-1.171,.266,.372,.258,0xc4270e);
     for(const j of [-1,1])circle(x,.148+j*.149,-1.171,.187,.043,brass);
     circle(x,-.072,-1.171,.034,.126,0xe03813)
   }
 }
 box(0,-.099,.187,4.8,.136,1.962,0x351b1b);
 for(let i=-4;i<=6;i++){
   const z=i*.166;
   box(0,-.019,z,4.7,.037,.164,i%3?wood:0x824128);
   for(let n=0;n<5;n++)box(roll()*2-1,.0001,z+(roll()-.5)*.139,.14+roll()*.41,.00035,.001+.002*roll(),i%2?0x713519:0xac6234)
 }
 for(const f of [-1,1]){
   box(0,.001,f*.576,4.6,.002,.014,brass);
   box(0,.001,f*.561,4.6,.002,.004,brass);
   box(.704*f,.001,0,.303,.002,1.112,0x46231c);
   box(.704*f,.002,0,.277,.002,1.112,cloth)
 }
 const ring=(x,y,z,r,c,depth=1)=>rim(x,y,z,r,r*depth,r,c);
 const bowlX=-.338,bowlZ=.218;
 function bowl(x,z,r,tint){
   circle(x,.002,z,r+.013,.002,0x68301a);
   copper(x,.036,z,r,.062,r,tint);
   ring(x,.066,z,r,silk);
   circle(x,.04,z,r-.012,.008,tint);
   ring(x,.047,z,r-.024,0x2f7975,.36)
 }
 bowl(bowlX,bowlZ,.199,0xffeed0);
 // The dressing follows the chosen ingredients. The three extra bowls
 // hold toasted sesame, a bunch of cilantro and dark oyster sauce.
 const sesame=0xffaf29,cilantro=0x338c31,savory=0x692512;
 function oil(x,z,w,sauce){
   if(!sauce)return;
   const dark=sauce&Scald.oyster,green=sauce&Scald.herb,gold=sauce&Scald.oil;
   circle(x,.056,z,w-.012,.009,dark?(gold?0x9c3a08:savory):gold?0xdb7607:0xdac994);
   for(let i=0;i<24;i++){
     const a=i*2.4,r=w*.074*sqrt(i),u=x+r*sin(a),v=z+r*cos(a);
     if(gold&&i%3===2)bead(u,.061,v,w*.11,.003,w*.196,0xffbc37,a);
     if(gold&&i%3===0)bead(u,.064,v,w*.063,.004,w*.03,0xffdf96,a);
     if(dark&&i%4===3)bead(u,.063,v,w*.11,.005,w*.262,0x421713,a);
     if(green&&i%4===0){
       for(const j of [-1,0,1])bead(u+j*w*.051,.068+i*.00017,v+j*j*w*.041,w*.098,.006,w*.164,j?cilantro:0x6baf32,a-.54*j);
       rod(u,.069,v,u+w*.139,.068,v+w*.157,.003,0x8ec243)
     }
   }
 }
 for(let i=0;i<3;i++){
   const x=.322+.124*i,z=.225-.021*i;
   bowl(x,z,.119,i===1?0xddd4b3:silk);oil(x,z,.119,1<<i)
 }
 // Separate trays. The beef is rolled with thin cream-coloured marbling.
 for(const k of [-1,1]){
   const x=k*.475;
   circle(x,.005,-.053,.313,.008,0x66301e);
   circle(x,.016,-.062,.307,.023,silk);ring(x,.031,-.062,.306,0xf9deb0,1.8);
   ring(x,.029,-.062,.286,0x0a6574,.94)
 }
 function refill(q){
   oil(bowlX,bowlZ,.199,q.sauce);
   for(const food of ['tripe','beef']){
     const held=q.food===food&&q.phase!=='serve'&&q.phase!=='done';
     const count=3-q.plate.filter(p=>p.food===food).length-Number(held);
     for(let j=0;j<count;j++){
       const z=-.137+j*.076;
       if(food==='tripe'){
         for(let i=0;i<9;i++){
           const x=-.554+i*.02;
           bead(x,.051+.011*sin(i+j),z,.048,.031,.078,i%2?0x503836:0x6f5753,.19);
           bead(x,.071+.009*sin(i+j),z+.011,.009,.009,.014,0xa68067)
         }
       }else{
         disc(.475,.061,z,.066,.173,.066,0xe03432,0,0,HPI);
         for(let i=0;i<5;i++){
           const x=.411+i*.031;
           disc(x,.061,z,.067,.009,.067,i%2?0xffcab3:0xffe4be,.09*i,.02,HPI-.12)
         }
         for(const k of [-1,1]){
           disc(.475+k*.087,.061,z,.051,.004,.051,0xffcab3,0,0,HPI);
           disc(.475+k*.09,.061,z,.03,.003,.03,0xa92019,0,0,HPI)
         }
       }
     }
   }
 }
 // The low bowl, red oil and brass grid meet at a shared surface height.
 const broth=.147;
 circle(0,.003,0,.69,.004,0x542a1d);
 circle(0,.018,0,.635,.028,iron);
 copper(0,.094,0,.644,.13,.644,0xb96c40);
 ring(0,.032,0,.58,brass);ring(0,.16,0,.661,0xffcd84,1.44);
 circle(0,.129,0,.632,.036,0xa41703);
 ring(0,.151,0,.623,0xfc7911,.54);
 for(const i of [-1,1]){
   box(i*.102,.155,0,.007,.024,.604,brass);
   box(0,.155,i*.102,.604,.024,.007,brass);
   box(i*.365,.119,0,.032,.031,.174,iron);
   for(const j of [-1,1]){
     box(i*.334,.119,j*.065,.067,.023,.021,brass);
     bead(i*.297,.128,j*.103,.029,.023,.023,brass)
   }
 }
 // Fine islands of chilli oil. All seeds are local to this scene.
 for(let i=0;i<103;i++){
   const a=roll()*TAU,r=.281*sqrt(roll()),w=.014+.047*roll();
   bead(r*sin(a),broth,r*cos(a),w,.002+.003*roll(),w*.58,
       [0xd33704,0xdf4d00,0xee6504,0x861307,0xab2500][i%5],a)
 }
 // The table at the other side carries a tea cup, used plates and chopsticks.
 for(const k of [-1,1]){
   const x=k*.263;
   circle(x,.009,-.427,.203,.014,0xedd7b4);ring(x,.018,-.427,.201,silk,1.53);
   copper(x,.077,-.427,.139,.112,.139,0x1d6260);
   circle(x,.129,-.427,.134,.009,0x542014);ring(x,.133,-.427,.146,0xd4e8cf);
   box(k*.42,.024,-.381,.043,.036,.104,0xe4b54b);
   for(let j=0;j<2;j++)box(k*.42,.049,-.365+j*.027,.317,.012,.012,0x542818, .137*k)
 }
 const count=batches.map(b=>b.count);
 // One indexed, bendable sheet is shared between two cuts. Tripe has
 // pebbled folds and scalloped edges. Fatty beef has longer soft ribbons,
 // a marbled grain and a pronounced roll that tightens as it heats up.
 const sheet=new T.BufferGeometry(),cols=24,rows=24,indices=[];
 const points=new T.BufferAttribute(new Float32Array((cols+1)*(rows+1)*3),3);
 const hues=new T.BufferAttribute(new Float32Array(points.array.length),3);
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
   const k=i*(cols+1)+j;
   indices.push(k,k+1,k+cols+1,k+1,k+cols+2,k+cols+1)
 }
 sheet.setIndex(indices);sheet.setAttribute('position',points);sheet.setAttribute('color',hues);
 const slice=new T.Mesh(sheet,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.4,vertexColors:true}));
 slice.frustumCulled=false;room.add(slice);
 const ivory=new T.Color(0xffbf77),burnt=new T.Color(0x682b13),fat=new T.Color(0xffe2c7);
 const ginger=new T.Color(0xd58048),redOil=new T.Color(0xe55510),flesh=new T.Color(),grain=new T.Color();
 function stripe(x,y,z,q,t,scale,season){
   const heat=q.heat,cooked=clamp(heat/Scald.sweet),curl=clamp((heat-Scald.sweet)/(Scald.limit-Scald.sweet));
   const beef=q.food==='beef';
   flesh.setHex(beef?0xf63037:0x4c3943).lerp(beef?ginger:ivory,beef?cooked:.86*cooked).lerp(burnt,curl);
   if(season)flesh.lerp(redOil,.23);
   for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
     const v=i/rows,u=j/cols-.5,k=i*(cols+1)+j;
     const width=beef?.117*(.266+.804*sqrt(v)):.153*(.136+.917*sqrt(v));
     const swing=.022*sin(t*6+v*3)*v,root=sin(v*4+t*3);
     let X=x+scale*(width*u+swing+.006*v*root);
     const height=y+scale*(beef?-.162*v*(1-.21*curl)+.008*sin(j*.62+t)*v+.016*u:
       -.111*v*(1-.33*curl)+.011*v*sin(j*1.59+t*2)+v*u*.024);
     // Redirect the flexible end along the base of the vessel.
     const fold=max(0,.054-height),Y=height+fold;
     let Z=z+fold*.86+scale*(beef?.024*sin(u*9+v*2+t*2)*v+.096*v*v*(.21+cooked*.4+curl*.6):
       .012*sin(j*.928+v+t)*(v+.1)+.021*v+.094*v*v*curl);
     // Fold loose edges inward as they reach the sauce. A curled strip
     // with a long end should not pass through the ceramic bowl.
     if(q.phase==='sauce'&&Y<.109){
       const dx=X-bowlX,dz=Z-bowlZ,r=hypot(dx,dz);
       const pinch=smooth((.109-Y)/.037)*max(0,1-.071/max(.001,r));
       X-=pinch*dx;Z-=pinch*dz
     }
     points.setXYZ(k,X,Y,Z);
     grain.copy(flesh);
     if(beef){
       const line=sin(19*u+4*v+1.31*sin(7*v))+.19*sin(10*u-9*v);
       const streak=clamp((line-.42)*2.51)+.13*cos(61*u+13*v);
       grain.lerp(fat,clamp(streak)*(.86-.43*cooked)*(1-.44*curl))
     }else if(i%3===1&&j%2&&v>.16){
       bead(X,Y+.001,Z+.003,.005*scale,.004*scale,.006*scale,
         curl>.49?0x90391b:cooked>.63?0xffa65f:0xa48573)
     }
     hues.setXYZ(k,grain.r,grain.g,grain.b);
     if(season&&i>6&&i%4===0&&j>0&&j<cols&&j%6===0){
       const alt=(j/6+i/4)%3;
       const tint=alt===1&&q.sauce&Scald.herb?cilantro:alt===2&&q.sauce&Scald.oyster?savory:
         q.sauce&Scald.oil?sesame:q.sauce&Scald.herb?0x76ae32:savory;
       bead(X,Y,Z+.004,.01*scale,.006*scale,.006*scale,tint,j+v,t)
     }
   }
   points.needsUpdate=hues.needsUpdate=true;sheet.computeVertexNormals()
 }
 const smooth=t=>{const u=clamp(t);return u*u*(3-2*u)};
 const tip=V(.021,.323,.04),from=V(),start=V(),target=V(),angle=V();
 const tray=V(bowlX,.291,bowlZ),mouth=V(.034,.658,.704);
 const sleeve=V(),elbow=V(),cuff=V(),hem=V();
 function fabric(a,b,w,h,c){
   cuff.copy(sleeve).lerp(elbow,a);hem.copy(sleeve).lerp(elbow,b);
   rod(cuff.x,cuff.y,cuff.z,hem.x,hem.y,hem.z,w,c,h)
 }
 let gesture='',cut='',settled=0;
 function serve(q){
   const t=q.time,phase=q.phase,beef=q.food==='beef';
   slice.visible=phase!=='serve'&&phase!=='done';
   if(phase!==gesture||q.food!==cut){
     from.copy(tip);gesture=phase;cut=q.food;
     if(phase==='ready'){
       const left=2-q.plate.filter(bite=>bite.food===q.food).length;
       from.set(beef?.475:-.474,beef?.193:.174,-.137+left*.076)
     }
   }
   if(!slice.visible)return;
   const wiggle=sin(t*7),spin=t*4.76;
   start.set(.021+.007*sin(3*t),(beef?.357:.321)+.005*wiggle,.055);
   let scale=1,seasoned=false;
   if(phase==='ready'){
     // Lift clear of the rim before crossing it, including the longer
     // dangling corner of the beef, which must stay above the broth.
     tip.copy(from).lerp(start,smooth((q.t-.093)/.277));
     tip.y=mix(from.y,start.y,smooth(q.t/.133))+.034*sin(PI*smooth(q.t/.37))
   }else if(phase==='dip'){
     // The central lattice cell leaves room for a wrist stroke in both
     // directions. Follow the mouse, touch, D-pad or left stick directly.
     const dx=q.stir?.062*q.aimX:.042*sin(spin),dz=q.stir?.062*q.aimZ:.039*cos(spin);
     target.set(dx,.184+.018*wiggle,dz);
     const k=q.t/Scald.contact;
     tip.copy(from).lerp(target,smooth(k));
     if(abs(from.x)>.158)
       tip.y+=max(0,.388-tip.y)*smooth(k/.21)*(1-smooth((k-.63)/.37))
   }else if(phase==='lift'){
     tip.copy(from).lerp(start,smooth(q.t/Scald.rise))
   }else if(phase==='sauce'){
     const k=clamp(q.t/Scald.season);
     tip.copy(from).lerp(tray,smooth(k/.43));
     const down=smooth((k-.31)/.27)*(1-smooth((k-.68)/.28));
     tip.y-=down*(beef?.131:.153);
     tip.x+=down*sin(PI*k*7)*.017;
     tip.z+=down*.014*cos(PI*k*7);
     seasoned=k>.56
   }else if(phase==='taste'){
     tip.copy(tray);tip.y+=.006*wiggle;seasoned=true
   }else if(phase==='eat'||phase==='discard'){
     const eating=phase==='eat',f=q.t/Scald.bite;
     seasoned=eating&&!!q.sauce;
     angle.set(-.687,.162,-.268);
     tip.copy(from).lerp(eating?mouth:angle,smooth(f));
     tip.y+=.059*sin(f*PI);
     scale=1-smooth((f-.66)/.34)
   }else tip.copy(start);
   if(phase==='lift'&&q.t<.31||phase==='taste'&&q.t<.29){
     const k=q.t/.31;
     bead(tip.x,tip.y-.076-.095*k*k,tip.z,.008,.018,.008,phase==='taste'?sesame:0xc73509)
   }
   const {x,y,z}=tip;
   stripe(x,y,z,q,t,scale,seasoned);
   // The thumb and index finger pinch the upper stick, ring and middle
   // fingers support the lower one. Shafts diverge towards the wrist.
   // Tilt the grip about the tips, leaving the pinched corner attached
   // while the wrist responds to the player's lateral stirring motion.
   const low=clamp((.298-y)/.121);
   const angleY=low*(q.stir?.146*q.aimX:.073*sin(spin))-.084*Number(seasoned);
   trs(wrist,x,y,z,1,1,1,angleY,0,.191*low+.023*sin(t*3));
   wrist.multiply(pivot.makeTranslation(-x,-y,-z));useWrist=true;
   const skin=player.skin||0xefac77;
   for(const k of [-1,1]){
     const dy=k*.033;
     rod(x,y+dy*.06,z+k*.005,x+.343,y+.127+dy,z+.131+k*.016,.0082,0xf1b55a);
     rod(x+.256,y+.095+.76*dy,z+.098+k*.013,x+.355,y+.131+dy,z+.135+k*.016,.0125,0x502224);
     rod(x+.316,y+.117+.93*dy,z+.12+k*.015,x+.331,y+.123+.97*dy,z+.127+k*.016,.013,brass)
   }
   bead(x+.281,y+.114,z+.168,.137,.087,.099,skin,-.34,0,.24);
   bead(x+.309,y+.111,z+.193,.095,.081,.09,skin,-.32,0,.29);
   bead(x+.225,y+.124,z+.119,.112,.039,.045,skin,-.53,0,.42);
   for(let i=0;i<4;i++){
     const u=x+.203+.023*i,v=y+.135-.016*i,w=z+.087+.017*i;
     bead(u+.03,v,w,.084-.007*i,.028,.039,skin,-.61,0,-.2);
     bead(u,v-.012,w-.013,.029,.046,.03,skin,-.46,0,.11);
     bead(u+.005,v-.031,w-.01,.031,.027,.035,skin,-.61,0,.09)
   }
   rod(x+.289,y+.11,z+.185,x+.341,y+.11,z+.214,.064,skin,.058);
   // Place the elbow below the eye, independent of the wrist rotation.
   // The cuff follows the palm even when reaching to the far-left tray.
   sleeve.set(x+.315,y+.111,z+.193).applyMatrix4(wrist);
   useWrist=false;
   elbow.set(.418+.257*sleeve.x,clamp(sleeve.y-.053,.22,.46),.879+.173*(1-settled));
   const reach=sleeve.distanceTo(elbow);
   fabric(.018/reach,1,.115,.098,sleeveColor(0x205754));
   fabric(-.005/reach,.028/reach,.116,.10,silk);
   fabric(.061/reach,.071/reach,.117,.10,brass)
 }
 function draw(q){
   const t=q.time;
   for(let i=0;i<batches.length;i++)batches[i].count=count[i];
   refill(q);
   // Floating leaves, star anise, garlic, dried chillies and bursts of oil.
   for(let i=0;i<21;i++){
     const a=i*2.3999,r=.167+i%5*.026,x=r*sin(a),z=r*cos(a),y=.153+.004*sin(6*t+i);
     if(i%4===3){
       for(let j=0;j<4;j++)bead(x,y,z,.039,.013,.009,0x672718,j*PI/4+a)
     }else if(i%4===1)bead(x,y,z,.034,.024,.021,0xffd684,a);
     else if(i%4===2)bead(x,y,z,.074,.014,.02,0x7dad33,a);
     else{
       for(let j=-2;j<=2;j++){
         const u=j*.017,v=j*j*.004;
         bead(x+u*cos(a)+v*sin(a),y,z-u*sin(a)+v*cos(a),.03,.02,.021,j===2?0x88290a:chili,a-.362*j)
       }
     }
   }
   for(let i=0;i<59;i++){
      const a=i*2.3999,r=.051+.224*abs(sin(i*19));
      const k=(t*(.97+.084*(i%13))+.207*i)%1,w=(.009+.014*(i%4)/3)*sin(k*PI);
      bead(r*sin(a),broth+.007+w*.28,r*cos(a),w,w*.83,w,i%3?0xff912a:0xffce78)
   }
   for(let i=0;i<23;i++){
     const u=(t*.61+i*.417)%1,a=i*2.4,r=.194*sin(13*i),w=.019+.061*sin(PI*u);
     fog(r*sin(a)+.049*sin(t*2+i+u),.179+.284*u,r*cos(a)+u*.037,w,.85*w,w,0xfff3ce)
   }
   serve(q);
   for(const b of batches){
     b.instanceMatrix.needsUpdate=true;
     if(b.instanceColor)b.instanceColor.needsUpdate=true
   }
   if(!lens.userData.sized||lens.aspect!==W/max(H,1)){
     lens.userData.sized=true;lens.aspect=W/max(H,1);
     lens.fov=max(49,2*atan2(.39,lens.aspect)*180/PI);
     lens.updateProjectionMatrix()
   }
   // Ease into the chair once. During the dip let the gaze follow
   // the condiment bowl a little, without moving the on-screen controls.
   settled=max(settled,smooth(t/.53));
   const lean=1-settled;
   const bowl=q.phase==='sauce'?smooth(q.t/.44):q.phase==='taste'?1:
     q.phase==='eat'&&q.sauce?1-smooth(q.t/Scald.bite):0;
   lens.position.set(.007*sin(t*1.9)+.05*lean-.026*bowl,.826+.004*sin(t*1.43)+.253*lean,.887+.173*lean);
   lens.lookAt(-.058*bowl,.134-.012*bowl,.019+.052*bowl);
   presentSize();renderer.setRenderTarget(null);renderer.clear();renderer.render(room,lens)
 }
 function dispose(){
   for(const mesh of batches){mesh.dispose();mesh.geometry.dispose()}
   for(const m of [metal,glaze,matte,mist,sheet,slice.material])m.dispose();
   room.clear()
 }
 return {draw,dispose}
}
