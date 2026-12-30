// GARAGEPLUS START · Tianfu road atelier. Sculpted sections in world metres.
// Rounded painted shoulders, a cut-out wheelhouse and a separately glazed cabin.
// Meshes are baked once per variant. The moving pools own all draw time state.
const GaragePlus=(()=>{
const iron=0x243546,ink=0x101b27,black=0x0a1119,carbon=0x192430,grey=0x536675,silver=0xadc1ce,
   bright=0xe9f7fe,amber=0xffaa32,ruby=0xd82f2b,lemon=0xffea72,sea=0x14dbdf,
   body=-1,alloy=-2,tyre=-3,led=-4,stop=-5,indic=-6,pane=-7,mirror=-8,refl=-9,glassEdge=-10,
   red=-11,blue=-12,matte=-14,rLamp=-15;
const both=[-1,1],O=M(),A=M(),B=M(),C=M(),D=M(),E=M(),F=M(),G=M(),J=M(),K=M();
const cache=[],discs=[],industrial=[],grain=[],classic=[],extras=[],sidecars=[],rearPanes=[];
const lens=V();
/* @include vehicles/body/windows-and-lights.js */

/* @include vehicles/body/panel-press.js */
/* @include vehicles/body/shaders.js */

/* @include vehicles/body/mesh.js */

/* @include vehicles/body/custom-wheels.js */
/* @include vehicles/body/wheels-and-beacons.js */

/* @include vehicles/body/tyre-effects.js */
/* @include vehicles/body/profiles-and-shell.js */
/* @include vehicles/body/fascia.js */
/* @include vehicles/body/grille.js */
/* @include vehicles/body/roof-and-seats.js */
/* @include vehicles/body/side-panels.js */
/* @include vehicles/body/doors-and-spoilers.js */
/* @include vehicles/body/tuning.js */
/* @include vehicles/body/moving-parts.js */
/* @include vehicles/body/rongguang.js */
/* @include vehicles/body/summit-coupe.js */
/* @include vehicles/body/coachwork.js */
/* @include vehicles/body/open-cars.js */
/* @include vehicles/body/detail-levels.js */
/* @include vehicles/body/service-vehicles.js */
/* @include vehicles/body/tipper.js */
/* @include vehicles/body/qingjiang.js */
/* @include vehicles/body/cybercab.js */

/* @include vehicles/body/heavy-equipment.js */
/* @include vehicles/body/boats-and-aircraft.js */
/* @include vehicles/body/motorcycles.js */
// Local light anchors. The first triplet is the right front, the second is
// the right rear. The excavator lamp pair is offset to the left cab.
const lampsByStyle=[
 [.656,.593,-2.181,.576,.841,2.285],
 [.664,.563,-2.208,.557,.795,2.319],
 [.679,.631,-1.957,.562,.681,2.252],
 [.704,.723,-2.414,.764,.957,2.501],
 [.594,.936,-2.312,.696,.951,2.319],
 [.718,.614,-2.019,.598,.649,2.318],
 [.675,.658,-2.026,.542,.669,2.365],
 [.741,.722,-2.381,.589,1.003,2.487],
 [.954,.947,-4.157,1.026,1.173,4.14],
 [.393,2.797,-1.774,.913,1.402,2.031],
 [.917,1.292,-3.127,.942,1.261,3.094],
 [.893,1.134,-2.827,1.074,1.012,2.694],
 [.654,.594,-2.341,.567,.811,2.453],
 [.809,1.019,-2.981,.989,1.167,3.054],
 [1.017,1.076,-3.621,1.026,1.052,3.642],
 [0,.849,-.835,0,.644,.809],
 [0,1.049,-.747,0,.707,.986]
];
lampsByStyle[39]=[.984,.844,-4.119,.949,.824,4.118];
lampsByStyle[47]=[.829,.848,-2.989,.729,.753,2.952];
lampsByStyle[46]=[0,.75,-.91,0,1.03,.96];
lampsByStyle[45]=[0,.91,-.86,0,.90,.99];
lampsByStyle[41]=[0,.83,-.73,0,.80,.96];
lampsByStyle[42]=[0,.94,-.82,0,.59,1.18];
lampsByStyle[43]=[0,.86,-.77,0,.90,.86];
lampsByStyle[44]=[0,.77,-.90,0,1.01,.95];
lampsByStyle[48]=[.64,.56,-2.12,.60,.88,2.08];
markers[39]=[1.127,.823,4.119,.795,.823,4.119];
markers[47]=[.899,.753,2.949,.562,.753,2.949];
function lights(c,k){
 const id=c.style,info=lampsByStyle[id];
 if(!info||c.rig)return false;
 if(c.dead||parkedDark(c)||k<.015||c===vehicle&&(modeCam||c.nearLens)||puffMesh.count>=844)return true;
 const hp=c.hullMax?clamp(c.hull/c.hullMax):1;
 const eye=camera.position,dx=eye.x-c.x,dz=eye.z-c.z;
 const dist=max(.1,hypot(dx,dz)),angle=(dx*sin(c.a)-dz*cos(c.a))/dist;
 const front=angle>0,visibility=clamp((abs(angle)-.035)*1.42);
 if(visibility<.022||!Number.isFinite(visibility))return true;
 const broken=lampCode(c)<0&&(hp<.33||hp<.529&&sin(sim*8.1+info[front?2:5])<-.654);
 const bike=(id>=15&&id<=21)||(id>=41&&id<=46),small=bike?.693:id===8||id===10||id===13||id===14||id===39?1.143:1;
  const b=brakeMode(c),brakes=b>0,backing=b<0,f=signal(c);
 const stage=clamp((dist-6)/36),near=stage<.436;
 const radius=small*((front?.618:brakes?.668:.531)+stage*.673);
 const strength=(front?.302:brakes?.432:.261)+.307*stage;
 const light=k*strength*visibility*(hp<.29?.617:1);
  const clr=front?0xfff3d9:backing?0xff9473:0xff341c;
 const t=front?0:3;
 trs(K,c.x,(id===47?Tyres.bodyY(c)+pavingLift(c):c.y)+(c.heave||0),c.z,1,1,1,-(c.a||0),c.pitch||0,c.roll||0);
 for(let j of both){
    const fade=light*lampPower(c,hp,j,front);
    if(!fade||broken&&j===dentSide(c)||bike&&j>0)continue;
    const x=info[t]*j-(front&&id===9?.566:0);
    const y=info[t+1],z=info[t+2];
    const delta=pressedOffset(c,x,y,z);
    const wreck=hp<.77&&j===dentSide(c)?(1-hp)*.116:0;
    lens.set(x+delta.x,y+.014,z+(strike(c)?.mask?delta.z:(front?1:-1)*wreck)).applyMatrix4(K);
    billboard(lens.x,lens.y,lens.z,radius,clr,fade,3,0,0,front?.752:.724);
    if(near&&puffMesh.count<841&&!bike)billboard(lens.x,lens.y,lens.z,radius*.63,front?0xfffdef:0xff5532,fade*.74,3,0,0,.426);
    const hot=sweep(f,j),bus=id===8,service=bus||id===13||id===14;
    if(hot>.09&&!bike&&puffMesh.count<840){
       const X=j*(abs(x)+(id===3||id===4?0:.089));
       if(id===47)lens.set(j*(front?.845:.899)+delta.x,front?1.179:.753,(front?-2.98:2.95)+delta.z).applyMatrix4(K);
       else lens.set((service&&!front?x:X)+delta.x,front?y-.032:bus?.863:id===13?.895:id===14?.917:id===4||id===3?.807:y-.051,z+delta.z+(front?-.017:.022)).applyMatrix4(K);
       billboard(lens.x,lens.y,lens.z,radius*1.02,0xff8b0c,fade*hot*1.004,3,0,0,.536)
    }else if(!front&&backing&&!bike&&puffMesh.count<840){
       if(id===47)lens.set(j*.562+delta.x,.753,2.951+delta.z).applyMatrix4(K);
       else lens.set((id===3||id===4||service?x:x*.819)+delta.x,bus?.749:id===13?.797:id===14?.835:y-.051,z+delta.z+.017).applyMatrix4(K);
       billboard(lens.x,lens.y,lens.z,radius*1.19,0xd2f2ff,fade*1.257,3,0,0,.616)
    }
 }
 return true
}
// Body-space seat, door pin and exterior pull. Body variants are lazily
// baked, so these anchors are also available before the first visible frame.
function doorway(id){
 if(id===48)return {sx:.405,sy:.48,sz:.14,hinge:-.82,pin:-.86,hx:-.95,hy:.78,hz:.10};
 if(id===47)return {sx:-.493,sy:1.43,sz:-1.897,hinge:qingjiangPin[2],pin:qingjiangPin[0],
   hx:-1.033,hy:1.171,hz:-1.738,tall:true};
 if(id===36||id===37)return {sx:0,sy:id===36?.965:.929,sz:-.395,hinge:-.872,pin:-.603,hx:-.649,hy:.938,hz:-.095};
 if(id===22||id===23||id===32||id===33)return {sx:0,sy:.61,sz:id===22?.255:.171};
 const p=coach(id);
 if(!p){
    const seat=trucks[id]?.seat;
    if(!seat)return null;
    const [x,y,z]=seat;
    return {sx:-x,sy:y,sz:z,tall:true}
 }
 const z=(p.race||p.twoDoor) ? .344 : .057,hinge=-p.axle*.5+p.aw+.041;
 return {sx:-(p.field?.453:p.race?.421:.423),sy:seatRail(p),
         sz:p.race?.063:id===3?-.263:id===4?-.151:id===7?-.304:-.162,
         hinge,pin:-profile(p,hinge)[0]+.028,hx:-profile(p,z)[0]-.019,hy:belt(p,z)-.133,hz:z}
}
// Match Batch's instancing and colour flags without constructing a fleet
// or attaching geometry to the city. Only the two programs are cached.
function shaderMesh(){
 const m=new T.InstancedMesh(cube,[painted,glazed],1);
 m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3),3);
 return m
}
return {doorway,draw,lights,signal,ignition,skin,heavyMotion,aeroPlan,aero,cyclePlan,cycleParts,rimCycle,g368Draw,tx250Draw,roadKingDraw,ktm1290Draw,zx820rrDraw,ducatiV4Draw,bikeCompound,ruin,shaderMesh,
 pressure,pressedOffset,pressParts,prepareBodies,pump,rearPane:id=>rearPanes[id]}
})();
// GARAGEPLUS END
