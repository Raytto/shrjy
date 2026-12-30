// CABVIEW START — foreground cockpit for local driving.
// Uses the existing WebGL context. Pixels in the instrument atlas come from the local
// simulation, including a separate low-resolution projection of the rear street.
const CabView=(()=>{
 const sides=[-1,1],ink=0x0e1823,dark=0x162430,coal=0x213140,navy=0x192d45,carbon=0x253846,
       slate=0x394e5e,rubber=0x21303a,steel=0x617987,alloy=0x9db4c0,silver=0xb8cbd1,ice=0xe6f4f4,
       ivory=0xffedc2,cream=0xffdf8a,cyan=0x59f3fd,gold=0xffb433,red=0xff483d,teal=0x48e4b7,
       orange=0xff7727,blue=0x279cff,lit=0xf7fff3;
 // [cabinet type, trim, instrument light, body finish, mirror trim / secondary paint]
 const codes=[
   [0,0x7a9caa,0x73deff,0x31465a,0xb5c4ce],   // saloon
   [1,0xe7a128,0xffd15a,0x3c4147,0x247176],   // taxi
   [2,0xf34630,0xffad3e,0x2d3d49,0xf5f6ec],   // compact sports
   [3,0xcb6935,0xffcf7e,0x394c55,0x99aeaa],   // pickup
   [3,0xe19c32,0x88ffde,0x394853,0xabc0c5],   // trail
   [2,0xff6135,0xffb54b,0x313943,0xffd196],   // wedge
   [2,0x2795dd,0x67f0ff,0x233853,0xdde6ec],   // streamlined
   [0,0xbd8f68,0xb1fbfc,0x334652,0xe6ceb4],   // SUV
   [4,0x15947a,0x80ffcb,0x324851,0xc9f5e4],   // bus
   [5,0xf1a835,0xffd465,0x3c4347,0x222728],   // digger
   [3,0x648569,0xb7f497,0x36463e,0xdee5c3],   // rescue
   [5,0x4184aa,0x7df1ff,0x293d50,0x92d6ed],   // tracked
   [6,0x316ccd,0x8adfff,0x273851,0xe8f8ff],   // patrol
   [6,0x139d90,0x59ebcf,0x37555a,0xdff8f0],   // ambulance
   [6,0xde4030,0xffbd3f,0x44373c,0xffd935],   // fire engine
   [7,0x18c6c8,0x77f3ff,0x273e4a,0xf4fff5],   // bicycle
   [7,0xe05b42,0xffe8b7,0x3c4450,0xffedc7],   // scooter
   [8,0xf58b2f,0x62f8ff,0x233e55,0xd5e5ec],   // runabout
   [9,0xe5802a,0x85ffdb,0x294251,0xffda7d],   // rotorcraft
   [10,0x2287bf,0x63f4ff,0x23374b,0xc5e2f0],  // flight
   [7,0xdc2730,0x6de9ff,0x152433,0xffcb59],   // sport motorcycle
   [7,0x333d4d,0xffbd62,0x2e2024,0xd5dfe2],   // touring twin
   [2,0x14eed1,0x78ffdf,0x0c1b2a,0xffdc35],
   [2,0xfb4322,0xffcf42,0x141c26,0x95ecff],
   [0,0x946c4e,0xa5dfff,0x202c3b,0xd5d0af],
   [0,0xcda363,0xffebc3,0x2e273d,0xf5e5cf],
   [3,0xa49c79,0x91f4ce,0x303c47,0xdcc69c],
   [0,0xc3d6e1,0xd7f2ff,0x313f4e,0xf0f2ff],
   [0,0x44b1b9,0x6dffed,0x192b38,0x68d7eb],
   [2,0xf53c27,0xffdf66,0x241722,0xf9b72f],
   [0,0xc9beb0,0xe8fcff,0x485565,0xffedcf],
   [0,0xb7946e,0xffc96d,0x351f25,0xf9e7d3],
   [2,0x13ebbf,0x75ffdc,0x141b26,0x16dffc],
   [2,0xffbe37,0xffcc13,0x182233,0xfb4322],
   null,[3,0x84949b,0xffbf78,0x363f44,0xcecec2],   // compact petrol van
   null,null,null,[3,0xbc4135,0xffc360,0x403c3c,0xafa395],
   [0,0xa95439,0xffb454,0x383139,0xe5d1af],
   [7,0xd6dce2,0x38dcff,0x161d26,0xc99c3e],
   [7,0xff9b22,0xffd27a,0x1a1d22,0xf4f6fa],
   [7,0xff5a00,0xff7a24,0x181c22,0xdde2e8],
   [7,0xf03a1e,0x38bbfa,0x14171d,0x2ba0ea],
   [7,0xdde4ea,0x62f2ff,0x1a2633,0xffaa33],
   [7,0xe41919,0xff3a30,0x16191f,0xdca41c],
   [3,0x217ac4,0xffc36d,0x344453,0xdbe5e3],
   [0,0xcba45a,0x4be7b5,0x222730,0xd8e0ea]    // 赛博出租 · Cybercab
 ];
 // Cybercab 车机交互状态（默认：行程·控制主屏 + 模拟声浪关闭[静音行驶]）
 const cyberScreenModes=['trip','fsd','welcome'];
 const cyberUI=window.CybercabUI={
   mode:'trip',
   simAudio:false,
   ver:1,
   rect:null,
   cycle(){
     const i=(cyberScreenModes.indexOf(this.mode)+1)%cyberScreenModes.length;
     this.mode=cyberScreenModes[i];this.ver++;
     return this.mode
   },
   setMode(m){if(cyberScreenModes.includes(m)&&this.mode!==m){this.mode=m;this.ver++}},
   toggleAudio(){
     this.simAudio=!this.simAudio;this.ver++;
     return this.simAudio
   },
   modeLabel(){
     return this.mode==='fsd'?'FSD 导航':this.mode==='trip'?'行程 · 控制':'待机屏'
   }
 };
 const cab=new T.Scene(),eye=new T.PerspectiveCamera(64,1,14,3700);
 const trim=M(),tmp=M(),mat=M(),stand=M(),consoleM=M(),deck=M(),helm=M(),controls=M(),arm=M(),post=M(),glass=M(),pivot=M();
 const pools=[],palette=new T.Color(),serials=new WeakMap();
 let serial=0;
 // The second scene is a scaled, fixed frame inside the vehicle. Use the
 // same turn, suspension pose and lens as the body rendered in world space.
 const basis=new T.Quaternion(),mount=new T.Quaternion(),seatEuler=new T.Euler();
 const cabF=500/Math.tan(33*PI/180);
 function pose(c){
    const level=c.rig?(c.support===1?-.142:-.33):eyeHeight[c.style]?-.068:-.086;
    const roll=c.def?.motorbike?Motorbikes.motion(c).roll*.589:c.roll||0;
    basis.setFromEuler(seatEuler.set(c.pitch||0,-c.a,roll,'YXZ'));
    mount.setFromEuler(seatEuler.set(level,0,0,'YXZ'));
    eye.quaternion.copy(basis).multiply(mount).invert().multiply(camera.quaternion);
    eye.position.set(0,0,cabF);
    eye.aspect=camera.aspect;eye.fov=camera.fov;eye.zoom=camera.zoom;
    eye.updateProjectionMatrix()
 }
 const sun={value:new T.Vector4(1,0,0,0)};
 let cabActors,solid,disk,tile,paneGlass,chip,inkwell,clock=-99,atlasStep=0;
 let unit=0,last=-100,spin=0,brake=0,hit=0,life=1,lastType=-1;
 let dialSpeed=-1,dialHealth=-1,dialMode=-1,dialCyberVer=-1;
 function statusMode(c){
    if(c.rig)return 0;
    if(reverseGear(c))return 2;
    if(v>1&&(c.drift>.45&&c.sliding>.5||c.sliding>.193&&abs(c.slip||0)>3.93))return 3;
    return brake>.29?1:0
 }
 let A=860,s=1,Tall=false,narrow=false,compact=false,B=0,v=0,hp=1,id=0,
   kind=0,paint=0,led=0,body=0,edge=0,sky=0,race=false,marine=false,air=false,two=false,busy=false;
 const tone=c=>'#'+c.toString(16).padStart(6,'0');
 const soft=(c,k)=>((min(255,(c>>16)*k)|0)<<16)|((min(255,((c>>8)&255)*k)|0)<<8)|(min(255,(c&255)*k)|0);

 function batch(g,n,texture=false,translucent=false){
   const attr=new T.InstancedBufferAttribute(new Float32Array(n*4),4);
   attr.setUsage(T.DynamicDrawUsage);g.setAttribute('detail',attr);
   const material=new T.ShaderMaterial({
    transparent:translucent,depthWrite:!translucent,
    uniforms:{tone:sun,atlas:{value:texture?chip:null}},
    vertexShader:`
      attribute vec4 detail;
      varying vec3 dye;
      varying vec2 coord;
      varying float opacity;
      uniform vec4 tone;
      void main(){
         mat4 mv=viewMatrix*instanceMatrix;
         vec3 n=normalize(mat3(mv)*normal);
         vec3 p=(mv*vec4(position,1.)).xyz;
         float glow=detail.x;
         float facing=.831+.13*n.z+.218*n.y-.123*n.x;
         vec3 shine=vec3(.22,.29,.4)*(.17+.83*tone.x);
         vec3 light=mix(vec3(.376,.503,.674),vec3(.982,1.01,1.057),tone.x)+vec3(.18,.04,-.08)*tone.y;
         float edge=pow(max(0.,1.-abs(dot(n,normalize(-p)))),3.);
         vec3 pigment=instanceColor;
         vec3 shaded=pigment*(facing*light)+shine*(.069+.191*edge)+vec3(.23,.145,.081)*tone.z;
         shaded+=tone.w>0.?vec3(.14,.028,.01)*tone.w:vec3(.016,.066,.191)*(-tone.w);
         dye=mix(shaded,pigment,clamp(glow,0.,1.));
         ${translucent?'dye+=vec3(.35,.42,.48)*edge*(.38+.62*tone.x);opacity=clamp(detail.y+edge*.18,0.,1.);':'opacity=1.;'}
         coord=vec2((detail.x+uv.x*detail.z)/512.,1.-(detail.y+(1.-uv.y)*detail.w)/256.);
         gl_Position=projectionMatrix*vec4(p,1.);
      }`,
    fragmentShader:texture?`
      uniform sampler2D atlas; varying vec2 coord;
      void main(){gl_FragColor=texture2D(atlas,coord);}
    `:translucent?`
      varying vec3 dye; varying float opacity;
      void main(){gl_FragColor=vec4(dye,opacity);}
    `:`
      varying vec3 dye;
      void main(){gl_FragColor=vec4(dye,1.);}
    `
   });
   const m=new T.InstancedMesh(g,material,n);m.count=0;m.frustumCulled=false;
   if(translucent)m.renderOrder=2;
   m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);
   for(const at of [m.instanceMatrix,m.instanceColor])at.setUsage(T.DynamicDrawUsage);
   cab.add(m);pools.push(m);
   m.detail=attr;return m
 }
 function init(){
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;
    inkwell=canvas.getContext('2d',{alpha:false});
    chip=new T.CanvasTexture(canvas);chip.colorSpace=T.NoColorSpace;chip.generateMipmaps=false;
    chip.minFilter=chip.magFilter=T.LinearFilter;
    solid=batch(new T.BoxGeometry(),1024);
    disk=batch(new T.CylinderGeometry(.5,.5,1,14),200);
    tile=batch(new T.PlaneGeometry(1,1),8,true);
    paneGlass=batch(new T.BoxGeometry(),96,false,true);
    const actors=BModel.geometry().map(g=>batch(g,180));
    cabActors=BModel.render((i,m,c)=>{
       const group=actors[i],slot=group.count++;
       group.setMatrixAt(slot,m);group.setColorAt(slot,palette.setHex(c,T.LinearSRGBColorSpace))
    })
 }
 // Virtual units are one thousandth of the image height. The perspective at z=0 is
 // identical at all aspect ratios. Deeper panels and nearer hands still foreshorten.
 function anchor(m,x,y,z,scale=1,p=0,a=0,r=0){
    const q=(cabF-z)/cabF,f=q*scale;
    return trs(m,x*q,y*q,z,f,f,f,a,p,r)
 }
 function place(m,base,x,y,z,scale=1,a=0,p=0,r=0){
    return m.multiplyMatrices(base,trs(tmp,x,y,z,scale,scale,scale,a,p,r))
 }
 function piece(b,x,y,z,w,h,d,c,l=0,a=0,p=0,r=0,bin=solid){
    if(bin.count>=bin.instanceMatrix.count)return;
    const i=bin.count++;bin.setMatrixAt(i,mat.multiplyMatrices(b,trs(tmp,x,y,z,w,h,d,a,p,r)));
    bin.setColorAt(i,palette.setHex(c,T.LinearSRGBColorSpace));
    bin.detail.setX(i,l)
 }
 function dot(b,x,y,z,d,h,c,l=0){
    piece(b,x,y,z,d,h,d,c,l,0,HPI,0,disk)
 }
 function bar(b,x,y,X,Y,z,h,d,c,l=0){
    piece(b,(x+X)/2,(y+Y)/2,z,hypot(X-x,Y-y)+.28,h,d,c,l,0,0,atan2(Y-y,X-x))
 }
 function screen(b,x,y,z,w,h,u,v,s,t){
    piece(b,x,y,z,w,h,1,0xffffff,0,0,0,0,tile);
    tile.detail.setXYZW(tile.count-1,u+.5,v+.5,s-1,t-1)
 }
 function tint(b,x,y,z,w,h,d,c,alpha,l=.16,a=0,p=0,r=0){
    if(!paneGlass||paneGlass.count>=paneGlass.instanceMatrix.count)return;
    const i=paneGlass.count++;
    paneGlass.setMatrixAt(i,mat.multiplyMatrices(b,trs(tmp,x,y,z,w,h,d,a,p,r)));
    paneGlass.setColorAt(i,palette.setHex(c,T.LinearSRGBColorSpace));
    paneGlass.detail.setXYZW(i,l,alpha,0,0)
 }

 /* @include vehicles/cockpit/mirror-map.js */
 /* @include vehicles/cockpit/mirror-traffic.js */
 /* @include vehicles/cockpit/instruments.js */

 /* @include vehicles/cockpit/glass-and-frame.js */
 /* @include vehicles/cockpit/rider-and-dashboard.js */

 /* @include vehicles/cockpit/steering.js */

 /* @include vehicles/cockpit/windscreen.js */

 let phoneInRightHand=false;
 function draw(c,holdingPhone=false){
    // River craft render their own seat, hands and controls in world space.
    if(!c||c.jinjiang||c!==vehicle||modeCam!==1||viewer||gate==='home'||mutedUI||director?.cinema||director?.t>3.68||c.dead)return false;
    id=c.rig?16+c.support:c.style;
    const spec=codes[id];if(!spec)return false;
    phoneInRightHand=holdingPhone;
    if(!solid)init();
    kind=spec[0];paint=spec[1];led=spec[2];body=spec[3];edge=spec[4];
    two=kind===7;marine=kind===8;air=kind>=9;race=kind===2||id===20||id===46||id===21||id===43||id===44;
    if(two||id===4||id===47||race)paint=c.color??paint;
    sky=uniforms.cycle.value.z;v=vehicleSpeed(c);
    hp=c.hullMax>0?clamp(c.hull/c.hullMax):clamp(1-(c.dmg||0)/26);
    const target=c.rig?clamp((c.roll||0)/(marine?.127:id===18?.216:.61),-1,1):
          clamp((c.turn||0)*2.261,-1,1),stop=clamp((c.brake||0)*6);
    let uid=serials.get(c);if(!uid){uid=++serial;serials.set(c,uid)}
    const t=sim-last,reset=uid!==unit||lastType!==id||t<0||t>.42;
    if(reset){
       unit=uid;lastType=id;spin=target;brake=stop;hit=0;life=hp;clock=-99
    }else if(t>0){
       spin=damp(spin,target,11.4,t);
       brake=damp(brake,stop,15,t);
       hit=max(0,hit-t*3.87);
       if(hp<life-.002)hit=clamp(.27+(life-hp)*5.33);
       life=hp
    }
    last=sim;
    for(let m of pools)m.count=0;
    const ratio=W/H;
    A=clamp(ratio*500,644,943);Tall=ratio<.839;narrow=ratio<1.288;compact=H<497;
    busy=!!(guard?.boss||guard?.alarmTime>0||guard?.phase==='alarm');
    pose(c);
    s=clamp(ratio*1.06,.56,1.026);
    if(touchUI)s*=Tall?.933:.963;
    B=(Tall?-158:compact?-194:-197)+(id===20||id===46||id===43||id===44?17:id===45||id===41?9:id===21||id===42?3:two?-17:air?-5:0);
    const pulse=kind===6&&c.siren?(floor(sim*4.12)%2?1:-1)*(.611+.239*cos(sim*21)):0;
    const cy=uniforms.cycle.value;sun.value.set(cy.x,cy.y,hit,pulse);
    // Update changed digits immediately. The rear mirror keeps its own cadence.
    const kmh=speedKmh(v),age=sim-clock;
    if(age>.083||age<0||reset||age>.034&&startBand(c)>.001||statusMode(c)!==dialMode||round(hp*100)!==dialHealth||
       kmh!==dialSpeed||(id===48&&cyberUI.ver!==dialCyberVer))atlas(c,kmh);
    if(c.def?.open)openWheelCockpit(c);else{
    pane.draw(c,t,reset);
    if(!two)windows(c);
    surround(c);if(id!==48)rider(c);
    anchor(deck,0,B,-33,s,.021);
    if(two)bars(c);
    else if(id===48){
       // 赛博出租 Cybercab：100% 无方向盘、无转向柱、无踏板！极简中控台正对超大悬浮横屏
       deckBody(c)
    }else{
       deckBody(c);
       // The controls stay in front of the driver when looking from another seat.
       if(c.motorSeat>0)anchor(deck,-A*(c.motorSeat===2?.12:.693),B-24,-33,s*.77,.021);
       if(c.rig&&typeof RigRide!=='undefined')RigRide.panel?.(c,deck,piece,bar,dot,A/s,Tall||narrow);
       if(kind===5||air)sticks(c);
       else steering(c)
    }
    cluster(c);
    }
    for(let m of pools){
       for(let a of [m.instanceMatrix,m.instanceColor,m.detail]){
          a.clearUpdateRanges();if(m.count)a.addUpdateRange(0,m.count*a.itemSize);
          a.needsUpdate=true
       }
    }
    if(id===48){
       // 投影 3D 车机悬浮大屏四角到屏幕像素坐标，支持自由光标/触屏直接点击大屏按钮！
       const sw=Tall?340:narrow?400:448,sh=sw*.5;
       const p1=V(-sw*.5,sh*.5,11).applyMatrix4(consoleM).project(eye);
       const p2=V(sw*.5,-sh*.5,11).applyMatrix4(consoleM).project(eye);
       const x1=(p1.x*.5+.5)*W,y1=(.5-p1.y*.5)*H,x2=(p2.x*.5+.5)*W,y2=(.5-p2.y*.5)*H;
       cyberUI.rect={x0:min(x1,x2),y0:min(y1,y2),x1:max(x1,x2),y1:max(y1,y2)};
    }else cyberUI.rect=null;
    renderer.clearDepth();renderer.render(cab,eye);
    return true
 }
 // True in-vehicle eye points. The body pose moves beneath a lightly isolated
 // seat. Forward direction, free-look angles, FOV and input still belong to the
 // normal game camera. The original view remains the fallback for large vehicles.
 const eyeHeight=[1.269,1.268,1.107,1.493,1.514,1.126,1.127,1.466,0,0,0,0,1.271,0,0,0,0,0,0,0,0,0,.946,.914,1.269,1.424,1.63,1.202,1.208,1.058,1.546,1.286,.938,.941,0,1.416,1.45,1.423];
 eyeHeight[39]=2.44;
 eyeHeight[40]=1.112;
 eyeHeight[47]=1.991;
 eyeHeight[48]=1.17;
 function roadEye(c,t,o){
    if(c?.def?.motorbike&&!viewer&&!director)return Motorbikes.eye(c,o);
    if(!c||c.rig||c.dead||c!==vehicle||viewer||director||mutedUI||typeof GaragePlus==='undefined')return false;
    const h=eyeHeight[c.style];if(!h)return false;
    // The chase camera can lag a corner, but the dashboard moves with the
    // car. Recover only the last few degrees of automatic forward tracking.
    // Manual look, aiming and a stationary driver's view never get recentered.
    if(lookFree<=0&&abs(c.sp)>2.1&&!aiming&&t>0){
       const gap=ang(driveCam,c.a),r=clamp((.712-abs(gap))/.495);
       driveCam+=gap*(1-exp(-11.3*t*r*r*(3-2*r)))
    }
    const si=sin(c.a),co=cos(c.a),sports=c.style===2||c.style===5||c.style===6||c.style===29,cyber=c.style===48;
    const right=c.motorSeat===1||c.motorSeat===3,rear=c.def.trike?c.motorSeat>0:c.motorSeat>1;
    const offset=cyber?0:c.def.trike?(rear?(right?.284:-.284):0):c.def.open?0:(right?1:-1)*(c.style===39?.615:c.style===47?.493:sports?.248:.286);
    const front=cyber?.04:c.style===39?3.017:c.style===47?1.963:c.def.trike?(rear?-.682:.428):
      (c.def.open?(c.def.kart?-.091:-.136):(c.style===4?.127:sports?-.018:.081)-(rear?.81:0))+.102*aimBlend;
    const grade=c.roadSight??c.roadAngle??0,p=c.pitch||0,r=c.roll||0;
    const dy=clamp((c.heave||0)*.917+sin(p)*front+sin(r)*offset*.461,-.142,.162);
    // Isolate ordinary suspension movement, but keep the eye in the seat
    // if the car goes onto two wheels or topples onto its side.
    const tip=clamp((abs(r)-.18)*1.43);
    const seat=mix(offset,offset*cos(r)-h*sin(r),tip);
    const y=mix(c.y+h+dy,Tyres.bodyY(c)+h*cos(r)+offset*sin(r)+front*sin(p),tip)-(c.def.rideDrop||0)+pavingLift(c);
    camera.position.set(c.x+si*front+co*seat,y,c.z-co*front+si*seat);
    camera.rotation.set(clamp(o.p+.146+grade*.274+clamp(p-grade,-.106,.111)*.207,-1.03,.83),
       -driveCam,mix(clamp(-r*.243,-.041,.041),r,tip),'YXZ');
    c.eyeAt=sim;return true
 }
 // Unlike the street, the dashboard writes straight to the screen.
 // Link that sRGB variant in parallel while the city is being prepared.
 function warm(){
    if(!solid)init();
    // Rain normally creates the windscreen on the first wet driving
    // frame. Include that program without simulating spray or wipers.
    pane.prepare();
    renderer.compile(cab,eye);renderer.getContext().flush()
 }
 return {draw,wiper,roadEye,warm}
})();
function drawCab(c=vehicle,holdingPhone=false){return CabView.draw(c,holdingPhone)}
// CABVIEW END
