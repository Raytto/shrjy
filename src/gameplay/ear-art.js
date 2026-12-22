// A folding bamboo lounge and tray share one destructible street address.
// The frame uses +Z towards the footrest, like the existing leisure rig.
const EarArt=(()=>{
 const cane=0xc68b46,wood=0x8b532e,reed=0xdbac66,ivory=0xfff2d8,
   jade=0x216e67,ink=0x173f40,red=0xb63829,gold=0xffca68,steel=0xb6cbc9;
 const empty={side:1,touch:0,brush:0};
 const inverse=M(),smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
 let signMaterial,signShape;
 function banner(){
   if(!signMaterial){
     const tile=document.createElement('canvas');tile.width=176;tile.height=468;
     const g=tile.getContext('2d');
     g.fillStyle='#903326';g.fillRect(0,0,176,468);
     g.strokeStyle='#f1c675';g.lineWidth=6;g.strokeRect(9,10,158,448);
     g.fillStyle='#fff4d2';g.textBaseline='middle';g.textAlign='center';
     g.font='900 130px "STKaiti","KaiTi","Microsoft YaHei",sans-serif';
     g.fillText('采',88,111);g.fillText('耳',88,268);
     g.font='800 37px sans-serif';g.fillText('EAR',88,369);g.fillText('SPA',88,415);
     const map=new T.CanvasTexture(tile);map.colorSpace=T.NoColorSpace;
     signMaterial=new T.MeshBasicMaterial({map,toneMapped:false});
     signShape=new T.PlaneGeometry(.39,1.04)
   }
   return new T.Mesh(signShape,signMaterial)
 }
 function furniture(p){
   const {x,z,a,c,base}=p;
   const o=anchor(null,'bench',x+.266*c,base+.399,z,1.56,.798,1.984,wood);
   o.fracture='wood';
   const put=(u,h,v,w,l,d,color,r=0,tex=0,buf=stat)=>
     form(o,x+u*c,base+h,z+v*c,w,l,d,color,tex,a,r,0,1,1,1,buf);
   const bar=(u,y,z,Y,Z,w,color)=>{
     const dy=Y-y,dz=Z-z;
     put(u,(Y+y)/2,(Z+z)/2,w,hypot(dy,dz),w,color,atan2(dz,dy),51)
   };
   // Cross-braced rails, woven cane slats, canvas and a rolled towel.
   for(const k of [-1,1]){
     const u=k*.406;
     bar(u,.032,-.49,.476,.351,.063,wood);
     bar(u,.035,.518,.547,-.38,.064,cane);
     bar(u,.268,-.22,.621,-.22,.045,reed);
     bar(u,.027,.52,.652,.338,.046,cane);
     bar(u,.369,-.046,.931,-.949,.063,wood);
     bar(u,.436,.332,.172,.937,.048,cane);
     put(u,.627,.055,.117,.056,.736,cane,0,51);
     put(u,.634,.059,.12,.051,.477,jade);
     put(u,.627,.333,.122,.058,.026,gold);
     for(const v of [-.498,.52])put(u,.036,v,.117,.072,.099,ink)
   }
   for(let i=0;i<11;i++){
     const u=(i-5)*.069;
     put(u,.423,.137,.063,.045,.53,i%2?reed:cane,0,51);
     put(u,.637,-.482,.065,.064,1.068,i%2?cane:reed,.558,51);
     put(u,.292,.636,.064,.038,.671,i%2?reed:cane,.407,51)
   }
   put(0,.465,.162,.631,.072,.503,jade);
   put(0,.685,-.461,.633,.081,.957,jade,.558);
   put(0,.766,-.653,.631,.108,.344,ivory,.558);
   put(0,.884,-.794,.64,.147,.148,ivory,.558);
   for(const k of [-1,1]){
     put(k*.29,.759,-.651,.017,.133,.346,reed,.558);
     put(k*.221,.238,.773,.033,.051,.277,jade,.407)
   }
   put(0,.184,.926,.846,.061,.083,wood,.407,51);
   // A lidded porcelain bowl, cotton brushes, fork, lamp and cloth sign.
   put(.804,.31,.245,.394,.596,.49,ink);
   put(.804,.566,.245,.463,.075,.545,cane,0,51);
   put(.804,.627,.245,.433,.049,.506,jade);
   for(const i of [0,1]){
     put(.804,.188+.212*i,.503,.336,.171,.031,wood,0,51);
     put(.804,.188+.212*i,.529,.071,.026,.028,gold)
   }
   put(.912,.735,.187,.15,.179,.15,steel,0,5,pillars);
   for(let i=-2;i<=2;i++){
     put(.912+.02*i,.885,.178+i*.019,.01,.249,.01,wood,i*.117);
     put(.912+.02*i,1.014,.178+i*.034,.022,.068,.023,ivory,i*.117)
   }
   put(.694,.706,.361,.169,.113,.169,ivory,0,0,pillars);
   put(.694,.747,.361,.177,.019,.177,jade,0,0,pillars);
   put(.694,.771,.361,.057,.043,.057,ivory,0,0,pillars);
   put(1.01,1.389,.008,.043,1.706,.046,wood,0,51);
   put(1.218,2.213,.008,.524,.04,.042,reed);
   put(1.226,1.619,.008,.402,1.06,.027,red);
   for(const i of [-1,1]){
     put(1.226+i*.14,2.172,.008,.019,.078,.016,wood);
     put(1.226+i*.14,1.06,.008,.026,.185,.023,gold)
   }
   return o
 }
 function actor(p,id,coat,role){
   return {type:'citizen',id,styleId:id,x:p.x,y:p.base,z:p.z,a:p.a,step:0,
     speed:0,tilt:0,down:0,wave:0,look:0,palette:coat,jobStyle:role,
     hair:0x483630,variant:0,pants:0x233b42}
 }
 // Settle into the cushion, then sit up slightly just before standing.
 function body(q){
   const rest=smooth(min(q.age/.83,(q.p.duration-q.age)/.64));
   return {h:.658-.023*rest,z:.079-.055*rest,
     bend:.074-.998*rest+.011*sin(q.age*2.19),head:.045+.061*rest}
 }
 function brushArms(p,handSide,m,art,style,lod){
   const {side,touch,brush}=p.tip;
   const handling=side===handSide;
   if(handSide===1&&!lod){
     model(m,.187,.472,.003,.137,.054,.364,ivory);
     model(m,.187,.293,.19,.137,.391,.039,ivory);
     model(m,.187,.161,.211,.137,.021,.007,red);
     model(m,.187,.131,.211,.137,.009,.007,reed)
   }
   const shoulder=V(handSide*.354,.358,0),grip=V(handSide*.269,.054,.318);
   const tip=V();
   if(touch>0){
     const pose=body({p,age:p.age});
     const h=p.base+pose.h+.695*cos(pose.bend),v=pose.z+.695*sin(pose.bend);
     const eyeX=p.x+p.c*side*(.261-.013*brush),eyeY=h-.007+.017*brush,eyeZ=p.z+p.c*v;
     // Both hands follow the same head as it reclines. The bristles pass
     // over the outer ear. The far hand steadies the folded towel.
     inverse.copy(m).invert();
     tip.set(eyeX,eyeY,eyeZ).applyMatrix4(inverse);
     const target=V(eyeX+p.c*side*(handling?.248:.133),
       eyeY+(handling?.137+.034*brush:-.123),eyeZ+p.c*(handling?.14:-.183)).applyMatrix4(inverse);
     grip.lerp(target,touch)
   }
   const elbow=V().lerpVectors(shoulder,grip,.5);
   elbow.x+=handSide*.079;elbow.y-=.152;elbow.z-=.026;
   art.arm(style,m,handSide,shoulder,elbow,grip,lod);
   if(!handling){
     model(m,grip.x,grip.y-.031,grip.z+.075,.129,.064,.109,ivory,0,.07);
     return true
   }
   tip.lerp(V(grip.x,grip.y+.217,grip.z+.064),1-touch);
   const axis=V().subVectors(tip,grip),len=axis.length();
   const yaw=atan2(axis.x,axis.z),pitch=-atan2(axis.y,hypot(axis.x,axis.z));
   const piece=(k,w,l,c)=>{
     const q=V().copy(grip).addScaledVector(axis,k);
     model(m,q.x,q.y,q.z,w,w,l,c,0,yaw,pitch)
   };
   piece(.293,.019,len*1.17,wood);
   piece(.664,.023,.053,gold);
   piece(.878,.034,len*.25,ivory);
   piece(.959,.021,len*.13,0xffffed);
   return true
 }
 function make(p){
   p.o=furniture(p);
   p.host=actor(p,82100+p.id,jade,1);
   p.host.hair=p.id%2?0x564943:0x322723;
   p.host.playArms=(...args)=>brushArms(p,...args);
   p.guest=actor(p,82200+p.id,p.id%2?0xc65d34:0x80568a,3);
   p.tip=empty
 }
 function draw(p,seat){
   const distance=(camera.position.x-p.x)**2+(camera.position.z-p.z)**2+(camera.position.y-p.base-1)**2;
   if(distance>52**2||p.o.dead||p.o.falling){
     if(p.sign)p.sign.visible=false;
     return
   }
   if(!p.sign){
     p.sign=banner();p.sign.rotation.y=p.a;
     p.sign.position.set(p.x+1.226*p.c,p.base+1.619,p.z+.024*p.c);
     scene.add(p.sign)
   }
   p.sign.visible=true;signMaterial.color.setScalar(.65+.35*uniforms.cycle.value.x);
   if(distance>32**2||Online.arena)return;
   const age=p.age=seat?.elapsed||0;
   p.tip=seat?EarTalk.stroke(age):empty;
   // Walk the long way round the headrest instead of crossing the guest.
   const turn=PI*(smooth((age-9.51)/1.8)-smooth((age-20.15)/1.78)),u=.869*cos(turn),v=-.681-.768*sin(turn);
   const host=p.host;
   host.x=p.x+u*p.c;host.z=p.z+v*p.c;
   host.a=p.a+atan2(-u,-.543-v);
   host.playPitch=.283+.32*p.tip.touch;
   host.step=turn*5;host.speed=turn>0&&turn<PI?1.36:0;
   personMesh(host);
   if(seat?.guest&&EarCare.pose(p.guest,seat))personMesh(p.guest)
 }
 return {make,body,draw}
})();
