 // Keep the real 3D ball and a depth-tested rim behind it. At the far
 // baseline a ball alone covers just a couple of pixels on a small screen.
 const rim=new Batch(new T.PlaneGeometry(1,1),1,true,false,false,new T.ShaderMaterial({
   transparent:true,depthTest:true,depthWrite:false,
   vertexShader:`
    attribute vec4 detail;
    varying vec2 local;
    flat varying float radius;
    void main(){
      radius=detail.x;
      local=(uv*2.-1.)*(radius+2.4);
      vec4 centre=viewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
      centre.xy+=local*detail.y;
      gl_Position=projectionMatrix*centre;
    }`,
   fragmentShader:`
    varying vec2 local;
    flat varying float radius;
    void main(){
      float edge=length(local)-radius;
      vec3 c=mix(vec3(.93,1.,.24),vec3(.073,.15,.11),smoothstep(-.64,.32,edge));
      gl_FragColor=vec4(c,1.-smoothstep(.64,1.87,edge));
    }`
 }));
 const axis=V(0,1,0),dir=V(),mid=V(),scale=V(),q=new T.Quaternion(),matrix=M(),center=V();
 const world=(x,y,z,out=V())=>{
    const c=game.c;return out.set(c.x+x*c.C+z*c.S,y+(c.floorY||0),c.z+z*c.C-x*c.S)
 };
 function beam(a,b,w,color,id=4){
    dir.subVectors(b,a);const d=dir.length();if(d<.0001)return;
    q.setFromUnitVectors(axis,dir.multiplyScalar(1/d));
    dyn.add(matrix.compose(mid.copy(a).lerp(b,.5),q,scale.set(w,d+w*.25,w)),color,id)
 }
 // Keep the right shoulder on both strokes. The elbow folds in front of
 // the chest on a backhand. The left hand never acquires a spare racket.
 function arm(o,side,body){
   const p=o.racket;
   if(!p||!game?.s)return false;
   if(game.badminton)return badminton.arm(o,side,body);
   const {s,c}=game,d=r.dims(s),k=s.table;
   const h=r.head(s,p),ink=0x182638,tint=p===game.you?0xffc138:0x4bf1c7;
   const shoulder=V(side*.319,.356,0).applyMatrix4(body);
   if(side===1){
     if(p.side!==s.serve||s.phase!=='ready'&&s.phase!=='toss')return false;
     const u=s.phase==='toss'?1-clamp(s.delay/(k?.376:.675)):0;
     const lift=sin(PI*u),offset=mix(k?.105:.285,-.39,clamp(u*1.5));
     const hand=world(p.x+p.side*offset,(k?.961:1.235)+lift*(k?.25:.47),p.side*((k?d.z:d.l+.1)+u*.18));
     const elbow=hand.clone().lerp(shoulder,.53);elbow.y-=.084;
     People.art.arm(People.of(o,p===game.you),null,side,shoulder,elbow,hand,0,true,c.a);
     return true
   }
   const racket=world(h.x,h.y,h.z,center);
   const grip=racket.clone().lerp(shoulder,clamp((k?.135:.51)/max(.01,racket.distanceTo(shoulder)),.1,.76));
   grip.y-=k?.057:.121;
   const elbow=grip.clone().lerp(shoulder,.5);
   const flex=sqrt(max(.006,.315**2-grip.distanceToSquared(shoulder)*.25));
   elbow.y-=flex*.81;elbow.x+=p.side*flex*(p.fore?.58:.12)*c.C;elbow.z-=p.side*flex*(p.fore?.58:.12)*c.S;
   People.art.arm(People.of(o,p===game.you),null,side,shoulder,elbow,grip,0,true,c.a);
   beam(grip,racket.clone().lerp(grip,k?.45:.71),k?.038:.058,k?0xefc58c:ink);
   const angle=r.face(p),ca=cos(angle),sa=sin(angle);
   const tip=(u,v,bias=0)=>world(h.x+d.rx*u*ca+sa*bias,h.y+d.ry*v,h.z-d.rx*u*sa+ca*bias);
   if(k){
     for(const face of [-1,1]){
       const a=tip(0,0,face*.006);
       wheel.add(trs(matrix,a.x,a.y,a.z,d.rx*2,.013,d.ry*2,c.a+angle,HPI),face*p.side*(p.fore?1:-1)>0?0xf44337:0x162533)
     }
   }
   let prev=tip(1,0);
   for(let i=1;i<=20;i++){
     const next=tip(cos(TAU*i/20),sin(TAU*i/20));
     beam(prev,next,k?.012:.037,k?0xf2d19e:i%3?ink:tint);prev=next
   }
   if(!k)for(let i=-3;i<=3;i++){
     const v=i*.25,u=sqrt(1-v*v);
     beam(tip(u,v),tip(-u,v),.011,0xe9fff9);beam(tip(v,u),tip(v,-u),.011,0xe9fff9)
   }
   return true
 }
 function ring(m){
   const {s,you}=m,q=r.cue(s,you),el=$('tcRing');
   if(!q||q.t<-.035||q.t>(s.table?.49:.98)){el.hidden=true;return}
   const a=world(q.x,q.y,q.z).project(camera);
   const v=(a.x+1)*.5*innerWidth,w=(1-a.y)*.5*innerHeight;
   if(a.z>=1||abs(a.y)>1.06||abs(a.x)>1.06){el.hidden=true;return}
   el.hidden=false;el.classList.toggle('tcNow',q.close&&q.reachable);
   el.classList.toggle('tcFar',!q.reachable);
   el.style.transform='translate('+round(v)+'px,'+round(w)+'px) translate(-50%,-50%)';
   const d=clamp((q.t-r.dims(s).wind)/(s.table?.36:.78));
   el.firstElementChild.style.transform='scale('+(1+1.36*d)+')';
   el.lastElementChild.textContent=q.reachable?(q.fore?tr('正手','FH'):tr('反手','BH')):(q.x-you.x)*you.side>0?'→':'←'
 }
 // Side order changes with admission. Use the actual match bodies for the
 // two tags and the street renderer only for people outside the match.
 function courtView(m){
   if(m.net)Online.courtPeers?.();
   for(const self of [true,false]){
     const o=m.bodies[self?m.i:1-m.i],el=$(self?'tcSelf':'tcRival');
     if(!o){el.hidden=true;continue}
     const pos=V(o.x,o.y+2.01,o.z).project(camera);
     el.hidden=pos.z<0||pos.z>=1||abs(pos.x)>1||abs(pos.y)>1;
     if(el.hidden)continue;
     const name=self?Online.me?.name||tr('你','You'):m.guest.name;
     if(el.textContent!==name)el.textContent=name;
     const x=clamp((pos.x+1)*innerWidth*.5,innerWidth*.11,innerWidth*.89);
     const y=clamp((1-pos.y)*innerHeight*.5-4,28,innerHeight-38);
     el.style.transform='translate('+round(x)+'px,'+round(y)+'px) translate(-50%,-100%)'
   }
 }
 function paint(m){
   const {s,you,c}=m,{b,table:k}=s,d=r.dims(s),f=you.side,x=you.x;
   if(k){
     const waiting=m.mode==='waiting';
     camera.position.copy(world(x*.64+f*(waiting?.67:.15),3.58,f*(waiting?4.65:2.95)));
     camera.lookAt(world(x*.28,.95,f*(waiting?.48:.166)));
     camera.fov=clamp(58+max(0,1.16-camera.aspect)*35,58,86)
   }else{
     camera.position.copy(world(x*.73,4.06,f*16.45));
     camera.lookAt(world(x*.28,.12,f*6.27));
     camera.fov=clamp(67+max(0,1.33-camera.aspect)*27,67,89)
   }
   camera.updateProjectionMatrix();camera.updateMatrixWorld();daylight();
   for(const g of moving)g.mesh.count=0;
   drawGarden();renderTown();shadowsUnder();lampHalos();StreetNav.draw();
   for(const [i,p] of s.p.entries()){
     const a=world(p.x,0,p.side*d.base),o=m.bodies[i],h=r.head(s,p);
     if(!o)continue;
     Object.assign(o,{x:a.x,y:c.floorY||0,z:a.z,a:c.a+(p.side===1?PI:0)-atan2(p.v*p.side,16)+h.turn*(p.swing?.86:.2),
        step:p.step,speed:abs(p.v),racket:p});
     personMesh(o);
     wheel.add(trs(matrix,a.x,.018,a.z,.78,.016,.442,c.a),0x293c50)
   }
   if(b||s.phase==='toss'||s.phase==='ready'){
     const p=s.p[s.serve>0?0:1];
     const h=b||(s.phase==='toss'?r.toss(s,p):{x:p.x+(k?.105:.285)*p.side,y:k?1.005:1.29,z:p.side*(k?d.z:d.l+.1)});
     const a=world(h.x,h.y,h.z);
     const overTable=k&&abs(h.x)<d.w&&abs(h.z)<d.l;
     wheel.add(trs(matrix,a.x,overTable?.782:.021,a.z,k?.085:.199,.008,k?.064:.159),0x142938);
     if(b)for(let i=1;i<m.trail.length;i++){
       const n=m.trail[i],size=d.r*1.31*(1-i/8),v=world(n.x,n.y,n.z);
       frag.add(trs(matrix,v.x,v.y,v.z,size,size,size),0xffefb3,7)
     }
     frag.add(trs(matrix,a.x,a.y,a.z,d.r*2,d.r*2,d.r*2),k?0xff9f20:0xddff32,7);
     const px=max(.0001,2*camera.position.distanceTo(a)*Math.tan(camera.fov*PI/360)/H);
     rim.add(matrix,0xffffff,max(k?4.3:3.86,d.r/px),px)
   }
   courtView(m);render();ring(m);
   if(m.mode==='waiting')vacancy(m,m.other.x,1.17,m.other.side*d.base)
 }
