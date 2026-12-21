// A local coordinate frame in the actual street: +X right and -Z away.
// The close-up pass uses the same lens as the street, with a short near plane
// for the fingers. Its lights and depth never affect world shadows or mirrors.
function pebbleStage(site,style){
 const lens=new T.PerspectiveCamera(49,1,.02,10),world=new T.Scene();
 const a=site.a??player.a,co=cos(a),si=sin(a);
 const ground=site.y;
 const workshop=pebbleWorkshop(world,style);
 const {rock,hand,pose,ring,shadow,add,solid}=workshop;
 const map=(x,y,z)=>V(site.x+co*x-si*z,ground+y,site.z+si*x+co*z);
 const dx=player.x-site.x,dz=player.z-site.z;
 const start=V(dx*co+dz*si,1.69+player.y-ground,clamp(-dx*si+dz*co,.2,2.65));
 const aim=V(0,.102,.012),finish=V(0,.87,.52),goal=V();
 world.add(new T.HemisphereLight(0xfffff5,0xc4cedf,1.58));
 const sun=new T.DirectionalLight(0xffedcf,2.05);sun.position.set(-3,5,-2);world.add(sun);
 const rim=new T.DirectionalLight(0xf7fcff,.86);rim.position.set(3,2,4);world.add(rim);
 pebbleGround(site,world);
 const stones=Array.from({length:8},(_,id)=>({mesh:rock(id),shadow:shadow()}));
 const palmShade=shadow(),picker=ring(0,'#fff1a3'),pulse=ring(0,'#fff1a3');
 const starGeo=new T.IcosahedronGeometry(1,0);
 const sparks=Array.from({length:19},(_,i)=>add(world,starGeo,new T.MeshBasicMaterial({color:i%3?0xffdc83:0x8ffff0})));
 const catchMark=ring(1,'#ffc056'),handMark=ring(2,'#6ffae7');
 const tossGlow=ring(0,'#ffe3a1'),pickArrow=add(world,new T.CylinderGeometry(.013,0,.025,4),solid(0xffcd5b,{emissive:0x9a610a}));
 // Both the centre and the radius are in street metres. The visual guide
 // and hit test therefore agree at every aspect and device pixel ratio.
 function marker(o,p,r,alpha=1,y=.004){
   o.position.set(p.x,y,p.z);o.scale.setScalar(r/.876);o.material.opacity=alpha;o.visible=true
 }
 function eye(s){
   const ease=P.smooth(s.clock/.62);
   lens.position.lerpVectors(start,finish,ease);
   goal.set(0,mix(.55,aim.y,ease),mix(-.56,aim.z,ease));
   lens.aspect=W/max(1,H);
   lens.fov=mix(62,max(49,2*atan2(.436,max(.25,lens.aspect))*180/PI),ease);
   lens.lookAt(goal);lens.updateProjectionMatrix();lens.updateMatrixWorld(true);
   const p=lens.position;
   camera.position.copy(map(p.x,p.y,p.z));camera.lookAt(map(goal.x,goal.y,goal.z));
   camera.fov=lens.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);viewChanged=false;
   return true
 }
 function pixel(p,y=.018){
   const v=V(p.x,y,p.z).project(lens);
   return {x:(1+v.x)*W/2,y:(1-v.y)*H/2}
 }
 function point(x,y,h=0){
   const o=lens.position,v=V(x*2/W-1,1-y*2/H,0).unproject(lens).sub(o);
   const d=(h-o.y)/min(-.0001,v.y);
   return {x:o.x+v.x*d,z:o.z+v.z*d}
 }
 function stone(id,p,y,rotation,spin=0,scale=1){
   const r=stones[id],m=r.mesh,sh=r.shadow;
   m.position.set(p.x,y,p.z);
   m.rotation.set(spin,rotation,spin*.54);m.scale.setScalar(scale);m.visible=true;
   const f=clamp((y-.017)*2.4),k=1+f*.51;
   sh.position.set(p.x+y*.143,.001,p.z+y*.077);sh.rotation.set(-HPI,0,0);
   sh.scale.set(.048*scale*k,.036*scale*k,1);sh.material.opacity=.88-f*.63;sh.visible=true
 }
 const fingertip=V(),palmTarget=V();
 function handPose(s){
    const ready=s.phase==='ready'||s.phase==='won'||s.phase==='result',wind=s.phase==='windup';
    const open=s.phase==='catch',kneel=s.phase==='kneel',seek=s.phase==='seek';
    const first=s.phase==='choose'||kneel;
    const show=wind?1-P.smooth(s.time/.307):ready?P.smooth((s.time-(s.phase==='result'?.071:0))/.33):0;
    const lower=kneel?1-P.smooth((s.time-.33)/.29):0;
    const fromFloor=s.phase==='ready'||open;
    const reach=fromFloor?P.smooth(s.time/.189):s.phase==='result'||s.phase==='won'?1:0;
    const palmUp=first||seek?0:fromFloor?reach:1;
    const lift=wind?P.smooth(s.time/.34):0,thrust=wind?.049*sin(PI*lift):0;
    const roll=seek?P.smooth(s.time/.18):1;
    const twist=first?1:seek?roll:1-palmUp;
    const win=s.phase==='won';
    const splay=ready?.112:wind?.15:open?.24:.17;
    const scale=mix(.89,1.14,show);
    const celebrate=win||s.phase==='result'&&s.success;
    sparks.forEach((o,i)=>{
      const t=(s.time-.25-(i%5)*.054)/(win?1.12:.78);
      o.visible=celebrate&&t>0&&t<1&&(win||i<8);
      if(!o.visible)return;
      const a=(i+.12)*2.4,r=.116+.09*t;
      o.position.set(.236+r*cos(a),.316+r*sin(a)+t*(.198-t*.23),.275+.037*sin(a));
      const scale=.0058*sin(t*PI);o.scale.set(scale,scale*1.97,scale);o.rotation.z=t*3.4+a
    });
    const inward=ready||wind?0:(s.target!=null?.097*(1-P.smooth(s.graspTime/.068)):.099);
    const side=twist*.034;
    const h=wind?P.throwFrom:s.hand;
    const width=min(lens.aspect,2.15)*.46*.653;
    const palmX=width*(lens.aspect<1?.355:.46);
    palmTarget.set(palmX,-.065*.653*.46,-.653).applyQuaternion(lens.quaternion).add(lens.position);
    const x=mix(h.x+side,palmTarget.x,show),z=mix(h.z+twist*(.069+inward*.46),palmTarget.z,show);
    const y=mix(mix(.055,.070,1-twist)+thrust+lower*.17+(first||seek?inward*.29:0),palmTarget.y,show)+.002*sin(4.1*s.clock);
    // Roll the palm over from the outer edge, with a short lift to keep
    // knuckles clear of the ground during both directions of the turn.
    const flipArc=.083*sin(twist*PI);
    const tilt=mix(-.23*twist+.035,.61,show),turn=mix(.34,.12,show);
    pose(x,y+flipArc,z,tilt,turn,PI*twist,splay+.36*clamp(s.graspTime/.068),scale);
    palmShade.position.set(x+.014,.002,z+.021);palmShade.scale.set(.13,.138,1);
    palmShade.material.opacity=.51*(1-show);palmShade.visible=!kneel||lower<.97;
    const kept=s.held.slice();
    if(s.scooped!=null)kept.push(s.scooped);
    if(wind)kept.push(s.air.id);
    const count=kept.length;
    for(let i=0;i<count;i++){
      const id=kept[i],m=stones[id].mesh;
      // Row spacing varies with the number left. The last pair rests in
      // the hollow of the fingers rather than behind the wrist.
      const row=count<=3?0:count<=6?(i<3?0:1):floor(i/3);
      const n=min(3,count-row*3),col=i-row*3;
      const small=count>=5?.68:count>=3?.78:.87;
      const u=(col-(n-1)*.5)*.041,v=count<=3?-.012:count<=6?-.044+row*.045:-.07+row*.045;
      const offset=.023+.015*small+.0025*cos(i+.6);
      fingertip.set(u,offset,v).multiplyScalar(scale).applyQuaternion(hand.quaternion).add(hand.position);
      if(wind&&id===s.air.id)fingertip.lerp(V(P.throwFrom.x,.125,P.throwFrom.z),P.smooth((s.time-.18)/.16));
      if(fromFloor&&id===kept.at(-1)){
        const k=P.smooth(s.time/.158);
        fingertip.lerp(V(s.hand.x,.019,s.hand.z),1-k)
      }
      m.position.copy(fingertip);m.quaternion.copy(hand.quaternion);m.rotateY(.42+id*.83);
      m.scale.setScalar(mix(scale*small,1,wind&&id===s.air.id?lift:0));m.visible=true;
      if(show>.12){
        const sh=stones[id].shadow;
        sh.position.set(u+.001,.025-.004*(row===0&&count>=5?1:0),v+.002)
          .multiplyScalar(scale).applyQuaternion(hand.quaternion).add(hand.position);
        sh.quaternion.copy(hand.quaternion);sh.rotateX(-HPI);
        sh.scale.set(.036*small*scale,.029*small*scale,1);
        sh.material.opacity=.76*show;sh.visible=true
      }
    }
 }
 function draw(s){
   for(const r of stones)r.mesh.visible=r.shadow.visible=false;
   for(const m of [picker,pulse,catchMark,handMark,pickArrow,tossGlow])m.visible=false;
   for(const p of s.floor){
     const d=s.drops.find(q=>q.id===p.id);
     if(d){const b=P.bounce(d);stone(p.id,b,b.y,p.angle,b.spin)}
     else stone(p.id,p,.018,p.angle)
   }
   const flight=P.inFlight(s),seek=s.phase==='seek';
   if(s.phase==='choose'||seek||s.phase==='windup'){
     const h=s.floor.find(p=>p.id===(s.target??s.hint));
     if(h){
       const u=(2*s.clock)%1;
       marker(picker,h,.043,.97);marker(pulse,h,.046+.032*u,(1-u)*.8,.005);
       pickArrow.position.set(h.x,.077+.0095*sin(10*s.clock),h.z);
       pickArrow.rotation.y=s.clock*1.89;pickArrow.visible=true;
     }
   }
   if(flight){
      const p=P.airborne(s.air),c=P.predict(s.air);
      stone(s.air.id,p,p.y,1.17,p.spin);
      // A warm halo stays with the actual tossed stone. The broken line is
      // only the uncertain landing area on the pavement.
      marker(tossGlow,p,.037,.79,p.y-.003);tossGlow.quaternion.copy(lens.quaternion);
      marker(catchMark,c,c.radius,.92,.007);
      const hit=s.grabbed&&P.gap(s.hand,s.air)<=P.reach(s.heldAtThrow)&&s.air.duration-s.air.elapsed<.36;
      handMark.material.color.setHex(hit?0x80ff8c:0xffffff);
      marker(handMark,s.hand,P.reach(s.heldAtThrow),1,.008);
      // On a low camera the palm occludes the ring. Keep its outline visible
      // through the hand; the pebble and its shadow keep ordinary depth.
      handMark.material.depthTest=false;handMark.renderOrder=8;
      catchMark.material.depthTest=false;catchMark.renderOrder=7
   }
   handPose(s);
   renderer.setRenderTarget(null);renderer.clearDepth();renderer.render(world,lens)
 }
 function dispose(){
   const assets=new Set();
   world.traverse(o=>{
     if(!o.geometry)return;
     assets.add(o.geometry);assets.add(o.material);
     if(o.material.map)assets.add(o.material.map)
   });
   for(const a of assets)a.dispose();
   world.clear()
 }
 return {eye,pixel,point,draw,dispose}
}
