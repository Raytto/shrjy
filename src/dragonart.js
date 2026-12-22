// 烬羽 · 天龙 — articulated ember dragon. Local +Z is forward, +Y rises from the talons.
// Two dynamic streams share the city's batch lifecycle. No scene objects remain after a kill.
const DragonArt=(()=>{
 const mat=M(),fwd=V(),camX=V(),camY=V(),look=V();
 let skin,fire,stream,phase,clock,charge,burst,pose,fold,molt,colCount=0;
 const vertex=`
 attribute vec4 plume;
 varying vec4 ink;
 varying vec3 toSkin,localP;
 void main(){
   ink=plume;localP=position;
   toSkin=(instanceMatrix[3].xyz-cameraPosition)+mat3(instanceMatrix)*position;
   gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*toSkin,1.);
 }`;
 /* @include creatures/dragon/shading.js */
 /* @include creatures/dragon/geometry-and-pose.js */
 /* @include creatures/dragon/head.js */
 /* @include creatures/dragon/body-and-claws.js */
 /* @include creatures/dragon/harness.js */
 /* @include creatures/dragon/wings.js */
 function draw(n){
    if(!n||n.dead)return;
    const slot=n.mount?1:0,h=n.height||(slot?groundSize:adult);
    if(!instanceSlots[slot]){
       plumeFx={value:new T.Vector4()};
       instanceSlots[slot]={skin:batch(65536,false),fire:batch(1200,true),plumeFx}
    }
    ({skin,fire,plumeFx}=instanceSlots[slot]);
    skin.n=fire.n=colCount=0;stream=skin;
    const q=pose=shape(n),d=hypot(camera.position.x-n.x,camera.position.y-n.y-h*.56,camera.position.z-n.z);
    phase=n.phase>1;clock=q.t;molt=q.flare;charge=q.alarm;burst=q.release;
    fold=q.first?0:clamp(1.58-d/h*Math.tan(camera.fov*PI/360)*camera.aspect);
    mat.makeRotationY(n.a).multiply(mountRoll.makeRotationZ(q.turn));
    mat.scale(look.set(h,h,h));
    const offset=h*q.pivot*q.sn;
    mat.setPosition(n.x+cos(n.a)*offset,n.y+h*q.pivot*(1-q.cs),n.z-sin(n.a)*offset);
    const c=cos(n.a),s=sin(n.a),e=camera.matrixWorld.elements;
    const basis=(v,i)=>{
       const X=e[i]*c-e[i+2]*s,Y=e[i+1],Z=e[i]*s+e[i+2]*c;
       return v.set(q.cs*X+q.sn*Y,q.cs*Y-q.sn*X,Z)
    };
    basis(camX,0);basis(camY,4);basis(fwd,8);
    plumeFx.value.set(clock,phase?1:0,max(charge,burst,molt),q.hurt*.59);
    const roomSide=wingRoom(n,q);
    body(roomSide[2]);
    for(let a of [-1,1]){
       const near=roomSide[a>0?1:0];
       claws(a,false,near);claws(a,true,near);wing(a,near)
    }
    head();
    if(q.mount)tack(q);
    submit(skin);submit(fire)
 }
 return {draw,muzzle,features,advance,adult,groundSize,flightSize,wingspan}
})();
