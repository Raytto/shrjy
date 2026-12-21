const SugarArt=(()=>{
 const gold=0xffc241,rim=0xec9a35,red=0xb73524,brown=0x743017,cream=0xffe5a9;
 const sx=.607,sz=.008,sy=.998,unitSize=.052;
 const base=M(),plane=M(),pose=M(),temp=M(),offset=M(),grip=M();
 const ease=t=>{const f=clamp(t);return f*f*(3-2*f)};
 const fade=(start,end)=>ease((sim-start)/(end-start));
 const parent=o=>trs(base,o.x,o.y,o.z,1,1,1,o.a);
 const stay=(f,x,y,z,a=0,p=0,r=0)=>plane.multiplyMatrices(f,trs(offset,x,y,z,1,1,1,a,p,r));
 function frame(o,s){
   // The drawing lies flat on the stone. Rotate it upright and carry
   // *the same* sugar and bamboo forward into the waiting hand.
   const raise=fade(s.lift,s.give),pass=fade(s.give,s.take),pull=fade(s.take,s.done);
   return {x:sx-.14*pass-.09*pull,y:sy+.509*raise+.056*sin(raise*PI)+.064*pass-.112*pull,
    z:sz+.041*raise+.212*pass+.51*pull,p:-HPI*(1-raise)-.057*pass,r:.047*raise-.16*pull,
    raise,pass,pull,ratio:clamp((sim-s.pour)/(s.set-s.pour))}
 }
 function cameraView(fov){
   if(!Sugar.focused())return fov;
   const o=Sugar.site,s=o.spin,blend=fade(s.at,s.at+.38)*(1-fade(s.take,s.done));
   const down=fade(s.end+.05,s.pour),back=fade(s.lift-.13,s.give-.036);
   const pos=(x,y,z)=>{const p=local(o,x,z);return V(p.x,o.y+y,p.z)};
   // Leave the six o'clock prize above the caption, including short
   // landscape screens where its fixed pixel padding takes more room.
   const compact=clamp(400/max(1,H)-.69);
   const lens=pos(cx,max(2.16+.63*compact,1+.91/camera.aspect),.47).lerp(pos(.63,1.84,.762),down).lerp(pos(.304,1.68,1.47),back);
   const target=pos(cx,1.01,.145+.104*compact).lerp(pos(sx,sy,sz),down).lerp(pos(.499,1.365,.03),back);
   const previous=camera.quaternion.clone();
   camera.position.lerp(lens,blend);camera.lookAt(target);camera.quaternion.slerp(previous,1-blend);
   return mix(fov,54-6*down+back*6+clamp(1-camera.aspect)*28,blend)
 }
 function ink(k,ratio,scale,box,bite=0){
   SugarSketch.draw(k,ratio,(x,y,l,h,r)=>{
     const u=x*scale,v=y*scale,w=l*scale,t=h*scale;
     box(u,v,0,w,t,.009,brown,r);
     box(u,v,.0047,w,.74*t,.006,h>.4?0xf39514:0xffaf22,r,true);
     if(t>.012)box(u-.112*t*sin(r),v+.112*t*cos(r),.0081,w,.202*t,.002,0xffdf74,r,true)
   },false,bite)
 }
 const stamp=(f,lit=0)=>(x,y,z,w,h,d,c,r=0,glow=false)=>model(f,x,y,z,w,h,d,c,glow?7:lit,0,0,r);
 function stick(box,factor=1){
   if(factor<.01)return;
   box(0,-.222-(1-factor)*.18,-.009,.018,.466,.018,0xb37028);
   box(-.002,-.221-(1-factor)*.18,-.001,.012,.465,.007,cream);
   for(let i=0;i<3;i++)box(0,-.304-i*.02-(1-factor)*.18,.003,.025,.013,.011,i===1?gold:red)
 }
 function spoon(s){
   const progress=clamp((sim-s.pour)/(s.set-s.pour)),point=SugarSketch.tip(s.index,progress);
   const f=fade(s.end,s.pour)*(1-fade(s.set,s.set+.31));
   const x=mix(.014,sx+point.x*unitSize,f),z=mix(-.094,sz-point.y*unitSize,f);
   const h=.087+.06*point.lift+.024*sin(progress*31);
   const y=mix(1.098+.024*sin(sim*3),sy+h,f)+.173*sin(f*PI);
   return {x,y,z,pour:f>.999&&sim<s.set&&point.lift<.03,tilt:f,hand:V(x-.196,y+.119,z-.257)}
 }
 function rod(f,a,b,size,c){
   const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,flat=hypot(dx,dz);
   model(f,(a.x+b.x)*.5,(a.y+b.y)*.5,(a.z+b.z)*.5,size,size,hypot(flat,dy),c,0,atan2(dx,dz),-atan2(dy,flat))
 }
 function ladle(f,s){
   const {x,y,z,pour,tilt,hand}=spoon(s);
   const bowl=V(x-.041,y+.024,z-.024);
   rod(f,bowl,hand,.021,walnut);
   model(f,bowl.x,bowl.y,bowl.z,.125,.054,.095,0xa94c1e,0,0,.053,-.62*tilt,wheel);
   model(f,bowl.x,bowl.y+.013,bowl.z,.131,.027,.103,0xe39736,0,0,.053,-.62*tilt,wheel);
   model(f,bowl.x,bowl.y+.021,bowl.z,.113,.019,.093,gold,7,0,.053,-.62*tilt,wheel);
   if(pour){
     const d=y-sy+.02;
     model(f,x,sy+.006+d*.5,z,.011,d,.011,0xfa9513,7);
     model(f,x-.004,sy+.006+d*.5,z+.005,.004,d,.004,0xffdb70,7);
     model(f,x,sy+.008,z,.027,.014,.027,gold,7,0,0,0,loose)
   }
 }
 function serve(n,f,head,style,lod){
   const o=n.gathering,s=o.spin,p=frame(o,s),cart=parent(o);
   const inverse=temp.copy(f).invert(),into=v=>v.applyMatrix4(cart).applyMatrix4(inverse);
   const point=into(spoon(s).hand);
   const holding=stay(cart,p.x,p.y,p.z,0,p.p,p.r);
   const grab=V(0,-.275,-.027).applyMatrix4(holding).applyMatrix4(inverse);
   const idle=V(.43,.235,.244);
   const right=idle.clone().lerp(grab,fade(s.lift-.015,s.lift+.18)*(1-fade(s.take,s.done-.04)));
   for(const q of [-1,1]){
     const a=V(q*.354,.358,0),b=q<0?point:right,c=a.clone().lerp(b,.48);
     c.y-=.153;c.x+=q*.079;
     People.art.arm(style,f,q,a,c,b,lod)
   }
   head.multiply(trs(nodMat,0,0,0,1,1,1,.09,.08+.42*fade(s.end,s.pour)*(1-p.raise)));
   return 2
 }
 function glove(box,coat){
   box(0,-.361,.031,.127,.106,.115,0x203047);
   for(let i=0;i<4;i++){
     const y=-.311-i*.025;
     box(.025,y,-.006,.085-.004*i,.022,.066,0x36465a,.08);
     box(.031,y-.003,.032,.07,.014,.015,i===0?cream:coat,.08)
   }
   box(-.048,-.335,.033,.061,.031,.06,0x394d62,.78);
   box(-.017,-.322,.038,.029,.036,.047,cream,.78);
   box(.014,-.428,.057,.132,.048,.125,coat,-.19);
   box(.02,-.45,.067,.134,.019,.125,0x152030,-.19)
 }
 // The ink is one immutable, shared print. Its 12 o'clock is local -Z,
 // and increasing prize indices advance clockwise seen from the customer.
 const cx=-.667,cz=.012,green=0x16644f;
 let dial;
 function makeDial(){
   const node=document.createElement('canvas');
   node.width=node.height=512;
   const g=node.getContext('2d',{alpha:true});
   const jade='#14634f',scarlet='#cb3631',ivory='#fff1cd';
   g.translate(256,256);
   const circle=(r,c)=>{g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,TAU);g.fill()};
   circle(255,jade);circle(250,ivory);circle(156,jade);circle(149,ivory);
   g.lineCap=g.lineJoin='round';
   for(let i=0;i<30;i++){
     g.save();g.rotate(TAU*i/30);
     g.fillStyle=scarlet;g.beginPath();g.moveTo(-13,-149);g.lineTo(13,-149);
     g.quadraticCurveTo(-12,-142,4,-132);g.bezierCurveTo(23,-118,-10,-112,-4,-130);
     g.quadraticCurveTo(-11,-131,-13,-149);g.fill();g.restore()
   }
   circle(117,jade);
   for(const [v,x,y] of [['成',0,-65],['都',0,65],['糖',-65,0],['画',65,0]]){
     g.save();g.rotate(atan2(x,-y));
     g.fillStyle=ivory;g.beginPath();g.moveTo(0,-6);
     g.lineTo(-66,-63);g.bezierCurveTo(-101,-126,101,-126,66,-63);
     g.closePath();g.fill();g.restore();
     g.font='bold 53px KaiTi, STKaiti, "Microsoft YaHei", sans-serif';
     g.fillStyle='#ad2420';g.textAlign='center';g.textBaseline='middle';
     g.fillText(v,x,y+2)
   }
   for(let k=0;k<sweets.length;k++){
     const a=TAU*k/sweets.length,size=k===0?9.1:8.12;
     g.save();g.translate(201*sin(a),-201*cos(a));
     g.strokeStyle=k%2?jade:scarlet;
     SugarSketch.draw(k,1,(u,v,w,h,angle)=>{
       const dx=.5*size*w*cos(angle),dy=.5*size*w*sin(angle);
       g.beginPath();g.moveTo(u*size-dx,-v*size+dy);g.lineTo(u*size+dx,-v*size-dy);
       g.lineWidth=max(2.5,h*size);g.stroke()
     });
     g.restore();
     g.save();g.rotate(a+PI/sweets.length);
     g.strokeStyle=jade;g.lineWidth=1.9;
     g.beginPath();g.moveTo(0,-168);g.lineTo(0,-239);g.stroke();
     g.translate(0,-201);g.rotate(PI/4);g.fillStyle=scarlet;g.fillRect(-6,-6,12,12);g.restore()
   }
   const map=new T.CanvasTexture(node);map.colorSpace=T.NoColorSpace;
   const mat=new T.MeshBasicMaterial({map,alphaTest:.5,toneMapped:false});
   const batch=new Batch(new T.PlaneGeometry(),12,true,false,false,mat);
   batch.mesh.name='成都糖画 · 转盘';return batch
 }
 function spinner(f,o,detail,box,disc){
   const s=o.spin,t=s?clamp((sim-s.at)/(s.end-s.at)):0;
   if(detail){
     if(!dial)dial=makeDial();
     const light=round(135+120*uniforms.cycle.value.x);
     model(f,cx,1.011,cz,.87,.87,1,light*0x010101,0,0,-HPI,0,dial)
   }
   // The red point runs on the vertical spindle. Keep it over the inner
   // border so that the winning illustration always remains unobstructed.
   const a=s?mix(s.start,s.target,1-(1-t)**3):0;
   const lacquer=(u,v,y,w,h,l,c,r=0)=>box(cx+sin(a)*v+cos(a)*u,y,cz-cos(a)*v+sin(a)*u,w,h,l,c,-a+r);
   disc(cx,1.032,cz,.094,.038,0x86311b);
   lacquer(0,.043,1.061,.035,.024,.378,0xaf1619);
   lacquer(0,.046,1.076,.019,.007,.358,0xf2402e);
   for(const j of [-1,1])lacquer(.017*j,.233,1.062,.023,.025,.077,0xcb171d,.59*j);
   disc(cx,1.085,cz,.066,.022,rim);
   disc(cx,1.099,cz,.039,.011,cream)
 }
 function displaySweet(f,k,x,y,detail,box,disc){
   // Permanently mounted samples; the order stays on the marble slab.
   const z=-.363;
   disc(x,.978,z,.149,.064,green);disc(x,1.016,z,.129,.017,rim);
   box(x,(1+y)*.5,z,.023,y-1,.023,cream);
   if(!detail)return;
   const put=stamp(stay(f,x,y,z+.014,x<0?.19:-.19));
   SugarSketch.draw(k,1,(u,v,l,h,r)=>{
      const w=k===0?.049:.045;
      put(u*w,v*w,0,l*w,h*w,.012,0x9d4613,r);
      put(u*w,v*w,.007,l*w,h*w*.69,.006,h>.48?0xff9d13:0xffc240,r,true)
   },true)
 }
 function cart(f,o,d,box,disc,emit=model){
   const detail=d<13**2;
   box(0,.548,0,2.39,.694,.842,0x914626);
   box(0,.896,0,2.537,.1,.991,0xffeac1);
   box(0,.509,.429,2.315,.424,.047,red);
   for(const i of [-1,1]){
     box(i*1.142,.572,.464,.078,.654,.055,rim);
     emit(f,i*.965,.225,.437,.473,.102,.473,bar,0,0,HPI,0,wheel);
     if(d<34**2)emit(f,i*.965,.225,.511,.348,.046,.348,walnut,0,0,HPI,0,wheel)
   }
   const roundel=(x,y,z,w,c,h=.043)=>emit(f,x,y,z,w,h,w,c,0,0,HPI,0,wheel);
   disc(cx,.962,cz,.941,.032,walnut);disc(cx,.988,cz,.919,.022,green);
   disc(cx,1,cz,.898,.013,canvas);
   // The syrup kettle sits to the left of the white marble, clear of the
   // existing playable drink at the back right corner.
   box(sx,.962,sz,.851,.037,.79,0x915331);
   box(sx,.983,sz,.801,.02,.746,0xf8e7c9);
   disc(.018,1,-.104,.29,.111,0x94411d);disc(.018,1.055,-.104,.311,.037,0xdc8e32);
   disc(.018,1.076,-.104,.263,.018,gold);
   box(1.116,1.06,.175,.173,.231,.202,0x23746c);box(1.116,1.147,.175,.19,.038,.22,rim);
   if(d>36**2||emit!==model)return;
   const s=o.spin;
   spinner(f,o,detail,box,disc);
   displaySweet(f,0,-1.163,1.564,detail,box,disc);
   displaySweet(f,2,1.167,1.509,detail,box,disc);
   for(const j of [-1,0,1])box(1.116+j*.04,1.217,.177,.018,.289,.018,cream,0,0,-.11*j);
   if(detail)for(let i=0;i<8;i++)roundel(-.863+i*.245,.52,.481,.134,i%2?gold:canvas,.024);
   if(Sugar.busy(o)){
      const p=frame(o,s),slab=stay(f,p.x,p.y,p.z,0,p.p,p.r),put=stamp(slab);
      stick(put,fade(s.lift-.3,s.lift));
      ink(s.index,p.ratio,unitSize,put);
      if(sim>s.give-.08){
         const catchUp=fade(s.give-.08,s.take);
         grip.multiplyMatrices(slab,trs(offset,(1-catchUp)*.32,(1-catchUp)*-.18,(1-catchUp)*.33,1,1,1));
         glove(stamp(grip),player.palette??0xf7b442);
         rod(grip,V(.017,-.447,.063),V(.215,-.639,.492),.125,0x25364a)
      }
      ladle(f,s)
   }
 }
 function heldMotion(){
   const h=Sugar.held,age=sim-h.at,b=h.bitten==null?0:clamp((sim-h.bitten)/.68);
   return {k:h.index,drop:1-ease(age/.32)+ease((b-.71)/.29),bite:ease((b-.28)/.37),
      reach:sin(PI*ease(b)),bob:.009*sin(sim*2.76)+.012*clamp(player.speed*.15)*cos(player.step)}
 }
 let sugarLayer;
 function first(piece,coat){
   if(!Sugar.visible())return false;
   const {k,drop,bite,reach,bob}=heldMotion();
   const z=.806-.27*reach,size=clamp(hcam.aspect*.49,.42,.782);
   const x=hcam.aspect*z*(.206-.18*reach),y=.033+bob-drop*.353-reach*.161;
   trs(pose,x,y,-z,size,size,size,.18-.13*reach,-.061,-.091+.018*sin(2.07*sim));
   if(!sugarLayer)sugarLayer=handBatch(cube,true,560);
   sugarLayer.count=0;
   const solid=(a,b,c,w,h,d,color,r=0)=>piece(pose,a,b,c,w,h,d,color,hard,0,0,r);
   const sugar=(a,b,c,w,h,d,color,r=0)=>piece(pose,a,b,c,w,h,d,color,sugarLayer,0,0,r);
   stick(solid);ink(k,1,.045,sugar,bite);
   glove(solid,coat);
   piece(pose,.057,-.535,.178,.132,.143,.32,0x26364b,hard,.34,.58);
   return true
 }
 function body(o,f,style,lod){
   if(!Sugar.visible())return false;
   const {k,drop,bite,reach,bob}=heldMotion();
   const q=-1,a=V(-.354,.358,0),p=V(-.654+.53*reach,.326+bob+.201*reach-.197*drop,.417-.199*reach);
   People.art.arm(style,f,q,a,V(-.516,.128+.162*reach,.146),p,lod);
   grip.multiplyMatrices(f,trs(offset,p.x,p.y,p.z,1,1,1,-.33,.07,-.192));
   const put=stamp(stay(grip,0,.35,0,PI));
   stick(put);ink(k,1,.058,put,bite);
   return true
 }
 return {cart,serve,cameraView,first,body}
})();
