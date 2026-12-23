// ─── hand.js ───
const toolColors=[0xffaf26,0x58deff,0x62f1ab,0xff8444],hands=new T.Scene(),hcam=new T.PerspectiveCamera(55,1,.018,6);
hands.add(new T.HemisphereLight(0xf6fbff,0xd4c1a7,1.81));
const sunHand=new T.DirectionalLight(0xffebce,2.4);sunHand.position.set(-1,3,1);hands.add(sunHand);
const glowHand=new T.PointLight(0xffb12b,.04,.5,1.45);hands.add(glowHand);
const handMeshes=[];
function handBatch(geo,light=false,capacity=115){
 let b=new T.InstancedMesh(geo,light?new T.MeshBasicMaterial():new T.MeshStandardMaterial({metalness:.31,roughness:.52}),capacity);
 b.frustumCulled=false;hands.add(b);handMeshes.push(b);return b;
}
const hard=handBatch(cube),bright=handBatch(cube,true),jewel=handBatch(orb,true),ringHand=handBatch(new T.TorusGeometry(.5,.013,6,36),true);
let palm=M(),finger=M(),lifting=0,handRest=0,handTime=-1;
function handPart(frm,X,Y,Z,w,h,d,c,B=hard,a=0,p=0,r=0){
 B.setMatrixAt(B.count,m1.multiplyMatrices(frm,trs(partFrame,X,Y,Z,w,h,d,a,p,r)));
 B.setColorAt(B.count++,col.setHex(c))
}
/* @include ui/phone-hand.js */
// Keep the same glove, coat and lighting as combat. In a crawl the
// recovering arm passes outside the view, leaving the centre unobstructed.
let swimToolUntil=-1;
function swimmingHands(piece,coat){
 const aspect=hcam.aspect,s=clamp(aspect*.62,.43,.8);
 const drive=player.swimDrive||0,phase=player.swimPhase||0;
 const shell=0x263b4d,grip=0x142536,trim=0xddecda;
 for(const q of [-1,1]){
   const p=phase+(q>0?0:PI),reach=cos(p),pull=sin(p);
   const d=.61+drive*.102*reach,reachOut=(.305-.107*drive*reach+.023*sin(p-.73));
   const rise=.389-.024*cos(p*2)+drive*(.066-.166*reach+.119*pull);
   const x=q*aspect*d*reachOut,y=-rise*d;
   trs(palm,x,y,-d,s,s,s,q*(.23+.19*pull),.09-.31*max(0,pull)*drive,q*(.13+.32*pull));
   piece(palm,0,-.089,.199,.139,.126,.308,coat,hard,0,.51);
   piece(palm,0,-.033,.095,.147,.116,.056,shell,hard,0,.41);
   piece(palm,0,-.02,.064,.146,.112,.021,trim,hard,0,.27);
   piece(palm,0,-.007,.038,.139,.093,.058,grip,hard,0,.20);
   piece(palm,0,.008,-.036,.162,.071,.124,shell);
   piece(palm,0,.044,-.032,.115,.012,.059,coat);
   piece(palm,0,.052,-.041,.064,.007,.011,trim);
   piece(palm,-q*.088,.002,-.063,.048,.05,.099,grip,hard,q*.52,-.16);
   for(let i=0;i<4;i++){
     const l=[.093,.101,.092,.073][i],k=i-1.5;
     finger.multiplyMatrices(palm,trs(localFrame,q*k*.038,.012,-.092,1,1,1,-q*k*.089,-.087-.21*max(0,pull),0));
     piece(finger,0,0,-l*.27,.034,.044,l*.64,grip);
     piece(finger,0,.021,-l*.28,.028,.011,l*.35,coat);
     piece(finger,0,-.008,-l*.775,.032,.039,l*.55,shell,hard,0,-.25)
   }
 }
 glowHand.intensity=0;
 for(const b of handMeshes){b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true}
 renderer.clearDepth();renderer.render(hands,hcam)
}
function drawHand(){
 if(typeof handBall==='function')basketModel.held.visible=false;
 const phone=Online.phoneFrame();
 if(phone&&!mutedUI&&!viewer&&!director){
   if(vehicle?modeCam===1:modeCam===0){
     if(vehicle&&!vehicle.wyrm&&typeof drawCab==='function')drawCab(vehicle,true);
     drawPhoneHand(phone)
   }
   return
 }
 if(player?.skate)return;
 if(typeof StreetPlay!=='undefined'&&StreetPlay.hands())return;
 if(Takeover.active()||Leisure.current()||CityLife.sugar.focused())return;
 const survivalHands=typeof ArenaLoot!=='undefined'&&ArenaLoot.customHand();
 if(!shootout&&!survivalHands&&OrbTeam.held())return OrbView.hand();
 if(!viewer&&gate!=='home'&&!mutedUI&&!director&&vehicle&&!vehicle.wyrm&&modeCam===1&&typeof drawCab==='function')return drawCab(vehicle);
 if(viewer||gate==='home'||vehicle||modeCam!==0||mutedUI||director?.cinema||director?.t>3.68||player.fly&&player.p<-.87)return;
 if(typeof handBall==='function'&&shootout)return handBall();
 if(survivalHands)return ArenaLoot.hand();
 const supply=AutoEquip.art(guard);
 if(supply)return ArenaLoot.hand(supply);
 for(let b of handMeshes)b.count=0;
 hcam.aspect=W/H;hcam.updateProjectionMatrix();
 const bob=clamp(player.speed*.125);
 const punch=sin(clamp(punchTime/.333)*PI);
 const aa=toolColors[tool],color=sleeveColor(),black=0x1a2330,rubber=0x253643,ivory=0xe9dcc6;
 const fist=tool===3||punch>.05,raised=player.wave>0;
 const s=clamp(hcam.aspect/1.68,.47,.766)*(guard?.slot===2?.9:1);
 const x=clamp(hcam.aspect*.183,.12,.355)+sin(player.step)*.005*bob+sin(sim*1.7)*.0029-.159*punch;
 const rest=CityLife.lowerHands()?1:0;
 handRest=sim<handTime||sim-handTime>.44||aiming||handFire||fireKey?rest:
   damp(handRest,rest,13.7,sim-handTime);handTime=sim;
 const y=-.226-.076*(1-s)-(guard?.slot===2?.018:0)+.003*cos(player.step)*bob+.084*punch+.0019*cos(sim*2.17)+.058*kick-.075*lifting+.041*(raised?1:0)-.315*handRest;
 const z=-.557-kick*.105-punch*.17;
 // Sight over the receiver. Tall scopes and heavy barrels need a lower
 // grip to leave room above the weapon, especially on portrait screens.
 const focus=fist||raised||tool===2?0:aimBlend*(1-clamp(lifting)*.8)*(guard?.reload>0?.18:1);
 const modelKey=guard?.slot===2?'nova':guard?.gear?.k;
 const top=modelKey==='pulse'?.204:modelKey==='nova'?.284:modelKey==='rift'||modelKey==='orbit'?.313:.27;
 const grip=guard&&tool===0?.086+.753*top:.204;
 trs(palm,mix(x,.017*s,focus),mix(y,-.029-grip*s+.023*kick,focus),z+.049*focus,s,s,s,
   mix(.29-.13*punch,.052,focus),mix(.14+(raised?.78:0),.045,focus)+kick*.24,mix(-.21+(raised?.37*sin(sim*11):0),.056,focus));
 const piece=handPart;
 if(CityLife.sugar.first(piece,color)){
   glowHand.intensity=0;
   for(const b of handMeshes){b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true}
   renderer.clearDepth();renderer.render(hands,hcam);return
 }
 if(!player.swim)swimToolUntil=-1;
 else if(!director){
   if(aiming||handFire||fireKey||kick>.037||punch>.05||tool===2||raised||guard?.reload>0)swimToolUntil=sim+.42;
   else if(sim>=swimToolUntil||swimToolUntil-sim>.43)return swimmingHands(piece,color)
 }
 piece(palm,0,-.063,.237,.145,.142,.321,black,hard,0,.267);
 for(let i=0;i<3;i++)piece(palm,0,-.033-i*.009,.126+i*.029,.153,.128,.021,i===0?ivory:rubber,hard,0,.23);
 piece(palm,0,-.021,.092,.163,.12,.089,color,hard,0,.165);
 piece(palm,0,-.023,.065,.17,.127,.018,black);
 piece(palm,0,.038,.096,.105,.026,.076,black);
 for(let j=-1;j<=1;j++)piece(palm,j*.027,.053,.093,.014,.004,.043,aa,bright,.15);
 piece(palm,0,0,-.026,.159,.083,.127,rubber);
 piece(palm,0,-.02,-.023,.166,.047,.126,black);
 piece(palm,.078,.003,-.021,.015,.079,.126,color);
 piece(palm,-.074,.004,-.007,.04,.074,.092,color,hard,.27);
 for(let i=0;i<4;i++){
   const q=(i-1.5)*.039,k=1-abs(i-1.5)*.112;
   finger.multiplyMatrices(palm,trs(localFrame,q,.013,-.082,.94,k,k,-q*2.9,fist?1.37:.48+sin(sim*1.47+i)*.049,0));
   piece(finger,0,0,-.03,.037,.045,.067,black);piece(finger,0,.006,-.032,.039,.044,.044,color);
   let f=limb.multiplyMatrices(finger,trs(localFrame,0,0,-.063,1,1,1,0,fist?1.57:.47,0));
   piece(f,0,0,-.038,.033,.04,.071,rubber);piece(f,0,.014,-.047,.035,.026,.035,ivory);
   piece(f,0,.001,-.076,.032,.036,.016,black);
 }
 piece(palm,-.099,.043,-.046,.05,.061,.093,black,hard,.32,.57);
 piece(palm,-.112,.078,-.071,.051,.061,.056,ivory,hard,.48,.25);
 piece(palm,-.111,.096,-.087,.048,.039,.049,rubber,hard,.3,.23);
 if(guard&&tool===0){drawGear(piece,palm)}else if(tool===2&&(!guard||guard.slot===1)){
   const box=M().multiplyMatrices(palm,trs(localFrame,-.022,.151,-.129,.18,.18,.18,-.27,.15,.14));
   for(let j=0;j<4;j++){
      const y=(j-1.5)*.25;
      piece(box,0,y,0,1,.244,1,[0xb17339,0xdfa667,0xbe844b,0xe3ae65][j]);
      for(const v of [-1,1]){
         piece(box,.18*v,y-.041*v,.503,.3,.038,.016,v>0?0xba803e:0x9c612d);
         piece(box,.504,y+.017*v,.22*v,.014,.04,.33,v>0?0xeaba71:0xa96c32);
      }
   }
   for(let i=0;i<4;i++)piece(box,-.06,.505,(i-1.5)*.215,.74,.017,.04,i%2?0xae7534:0xeec687)
  }else if(tool===2&&guard?.slot===5){
   const box=M().multiplyMatrices(palm,trs(localFrame,-.011,.079,-.129,.069,.069,.069,sim*.56,.083,.17));
   piece(box,0,0,0,2.8,.21,2.6,0x3ff7df,bright);
   piece(box,0,1.61,0,1.414,3.16,1.32,0x885d32);
   for(let i=0;i<7;i++)piece(box,0,i*.47+.12,0,1.60,.095,1.54,0xf3bf69);
   for(let i of [-1,1])for(let j of [-1,1])piece(box,i*.68,1.65,j*.606,.11,3.09,.098,0xffdd98);
   piece(box,0,3.28,0,1.14,.43,1.03,0xf2c584);
   piece(box,0,3.997,0,.96,1.066,.899,0x65462f);
   piece(box,0,4.55,0,1.1,.161,1.08,0xe4a861);
   for(let i of [-1,1]){
     piece(box,0,4,.475*i,.59,.59,.045,0xffffb9,bright,0,0,.785);
     piece(box,i*.51,4,0,.067,.59,.59,0xffffb8,bright,0,.785);
   }
   piece(box,0,4.82,0,.54,.37,.51,0x915537);piece(box,0,5.16,0,.05,.65,.05,0xffe291,bright)
 }else if(!fist&&!raised){
   const h=.14+sin(sim*3)*.006,z=-.075;
   const B=tool===2?bright:jewel;
   piece(palm,0,h,z,.063,.063,.063,tool===1?0x0c2840:aa,B,sim,sim*.52);
   piece(palm,.004,h+.005,z+.019,.037,.037,.037,tool===1?0x84f6ff:0xfff5cf,B,sim*.36,sim);
   for(let j=0;j<2;j++){
    piece(palm,0,h,z,.101+j*.024,.101+j*.024,.101,aa,ringHand,0,HPI+cos(sim*2+j*2)*.55,sim*(j?1:-1));
   }
   for(let i=0;i<9;i++){
    let a=sim*2.13+TAU*i/9;
    piece(palm,sin(a)*.073,h+cos(a*2)*.016,z+cos(a)*.073,.007,.007,.007,aa,bright,a)
   }
   glowHand.color.setHex(aa);glowHand.position.set(0,h,z).applyMatrix4(palm);glowHand.intensity=.065+.024*sin(sim*6);
 }else glowHand.intensity=0;
 for(let b of handMeshes){b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true}
 renderer.clearDepth();renderer.render(hands,hcam);
}
const contact=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
 transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-3,side:T.DoubleSide,
 vertexShader:worldInstanceClip+`
   varying vec3 footprint;
   // The unit quad has z=0. Its unused normal column points up for
   // normal stamps. Cars encode their distance opacity there.
   void main(){footprint=vec3(2.*uv-1.,instanceMatrix[2].y);gl_Position=groundInstanceClip(instanceMatrix,position);}`,
 fragmentShader:`varying vec3 footprint;
   void main(){float a=1.-smoothstep(.35,1.04,length(footprint.xy));gl_FragColor=vec4(.05,.07,.085,.46*footprint.z*a);}`
}),1400);
contact.frustumCulled=false;contact.renderOrder=1;scene.add(contact);fxLayers.push(contact);
function shadowsUnder(){
 contact.count=0;
 function blob(x,y,z,w,d,a=0){
   if(contact.count>=1400)return;
   const h=groundAt(x,z);if(y-h>1.69)return;
   contact.setMatrixAt(contact.count++,trs(m1,x,groundPrint(x,z,h,.031),z,w,d,1,a,-HPI));
 }
 function chassis(c){
   if(c.dead||!c.def||contact.count>=1400)return;
   const f=c.def,x=c.x,z=c.z,d2=(x-camera.position.x)**2+(z-camera.position.z)**2;
   if(c!==vehicle&&d2>=64**2)return;
   const h=contactY(x,z,c.y);
   const fade=(c===vehicle?1:clamp((64-sqrt(d2))/22))*clamp((1.69-abs(c.y-h))/1.56);
   if(fade<=0)return;
   const dx=cos(c.a),dz=sin(c.a),grade=Math.tan(clamp(c.roadAngle||0,-.379,.379));
   const cross=clamp(c.crossFall||0,-.135,.135);
   const w=f.w*(f.bike?1.73:1.49),d=f.d*(f.kart?1.56:1.36);
   const tilt=c.dynamics?.tilt||0,side=-.45*f.h*sin(tilt);
   const base=groundPrint(x,z,h,.031,true);
   m1.set(dx*w,dz*d,0,x+dx*side,cross*w,grade*d,fade,base+cross*side,dz*w,-dx*d,0,z+dz*side,0,0,0,1);
   contact.setMatrixAt(contact.count++,m1)
 }
 if(typeof fieldPlay!=='undefined')for(let p of fieldPlay){const b=p.b;if(blip(camera.position,b)<104)blob(b.x,b.y,b.z,.42,.41)}
 for(const c of parkedRigs)if(c.wyrm&&!c.dead)blob(c.x,c.y,c.z,6.12,8.3,-c.a);
 if(vehicle?.wyrm)blob(vehicle.x,vehicle.y,vehicle.z,6.12,8.3,-vehicle.a);
 monsterShadows(blob);for(let n of crowd)if(!n.seated&&!n.streetDown)blob(n.x,n.y,n.z,1,.71);
 CityLife.shadows(blob);
 if(typeof StreetEvents!=='undefined')StreetEvents.shadows?.(blob,chassis);
 for(let c of cars)chassis(c);
 if(!vehicle)blob(player.x,player.y,player.z,.89,.68);
 for(let b of rubble)if(b.size>.39&&b.rest)blob(b.x,b.y,b.z,b.w*1.74,b.d*1.74,b.a);
 contact.instanceMatrix.needsUpdate=true;
}

