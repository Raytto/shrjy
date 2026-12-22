// In the neighbourhood this is only a small west-gate booth, with the
// street's ordinary draw batches. The battle meshes never enter the city.
let board=null;
const gateBasis=M();
function plate(width,height,title,sub,ink='#ffdc89',bg='#102738'){
 const can=document.createElement('canvas');can.width=512;can.height=176;
 const g=can.getContext('2d');
 g.fillStyle=bg;g.fillRect(0,0,512,176);g.strokeStyle=ink;g.lineWidth=4;g.strokeRect(6,6,500,164);
 g.textBaseline='middle';g.textAlign='center';g.fillStyle=ink;g.font='bold 64px "Microsoft YaHei",sans-serif';
 g.fillText(title,256,67,468);g.fillStyle='#e5f5fb';g.font='bold 33px "Microsoft YaHei",sans-serif';g.fillText(sub,256,131,476);
 const texture=new T.CanvasTexture(can);
 if(T.SRGBColorSpace)texture.colorSpace=T.SRGBColorSpace;
 const panel=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,toneMapped:false}));
 return panel
}
function draw(){
 if(board)board.visible=false;
 if(!street()||Subway.active()||director||viewer)return;
 if(abs(camera.position.x-site.x)+abs(camera.position.z-site.z)<170){
  trs(gateBasis,site.x+1.75,.03,site.z,1,1,1,PI/2);
  const piece=(x,y,z,w,h,d,t)=>model(gateBasis,x,y,z,w,h,d,t,0,0,0,0,dyn);
  for(const side of [-1,1]){
   piece(1.64*side,1.55,0,.13,3.1,.17,0x1b3241);
   piece(1.64*side,.15,0,.42,.25,.55,0x556a78);
   piece(1.64*side,1.04,0,.14,.64,.18,0xffc767)
  }
  piece(0,2.39,0,3.73,.18,1.48,0x2a6475);
  piece(0,2.23,-.72,3.74,.2,.08,0xeab455);
  piece(0,.45,0,3.05,.9,.72,0x194359);
  piece(0,.92,0,3.25,.09,.92,0xdfe7da);
  for(const side of [-1,1])piece(.97*side,1.07,.06,.46,.25,.4,0xf8b85b);
  if(!board){board=plate(3.67,1.25,'吃鸡比赛报名','软件园 A 区　 ·　真人 CS');scene.add(board)}
  board.visible=true;board.position.set(site.x+1.75,3.12,site.z);board.quaternion.copy(camera.quaternion)
 }
 if(status.open!==false||abs(camera.position.x-C.cx)>C.w+135||abs(camera.position.z-C.cz)>C.d+135)return;
 // Do not build obstacles or mutate the permanent city collider map.
 for(let j=0;j<2;j++)for(const s of [-1,1]){
  const lo=j?C.d:C.w;
  for(let i=-lo;i<lo;i+=8){
   const step=min(8,lo-i),x=C.cx+(j?s*C.w:i+step*.5),z=C.cz+(j?i+step*.5:s*C.d);
   if(abs(camera.position.x-x)+abs(camera.position.z-z)>98)continue;
   trs(gateBasis,x,0,z,1,1,1,j?PI/2:0);
   model(gateBasis,0,1,0,step,.115,.06,0xffaa43);
   model(gateBasis,0,.5,0,.15,1.17,.15,0x183e51);
   model(gateBasis,0,1.15,0,.15,.18,.15,0xffe69d)
  }
 }
}
function buildView(){
 const world=new T.Scene(),cam=new T.PerspectiveCamera(67,1,.035,490),canvasBg=document.createElement('canvas');
 canvasBg.width=2;canvasBg.height=128;
 const sky=canvasBg.getContext('2d'),gradient=sky.createLinearGradient(0,0,0,128);
 gradient.addColorStop(0,'#81b4e1');gradient.addColorStop(.62,'#e5ecfd');gradient.addColorStop(1,'#d8e3e7');
 sky.fillStyle=gradient;sky.fillRect(0,0,2,128);world.background=new T.CanvasTexture(canvasBg);
 if(T.SRGBColorSpace)world.background.colorSpace=T.SRGBColorSpace;
 world.add(new T.HemisphereLight(0xfffaff,0xd2e8ef,1.85));
 const sun=new T.DirectionalLight(0xfff2da,2.23);sun.position.set(-4,8,5);world.add(sun);
 const material=new T.MeshStandardMaterial({roughness:.8,metalness:.06});
 const clearMat=new T.MeshBasicMaterial({toneMapped:false});
 const mat=M(),localFrame=M(),colour=new T.Color(),project=V();
 const inst=(geometry,material,n)=>{
  const batch=new T.InstancedMesh(geometry,material,n);batch.count=0;batch.frustumCulled=false;world.add(batch);return batch
 };
 const staticBatch=inst(new T.BoxGeometry(),material,5400),foliage=inst(new T.DodecahedronGeometry(.58,0),material,270);
 const actors=inst(new T.BoxGeometry(),material,1250),lights=inst(new T.BoxGeometry(),clearMat,520);
 function put(batch,x,y,z,w,h,d,c,yaw=0,tilt=0,bank=0,base=null){
  trs(mat,x,y,z,w,h,d,yaw,tilt,bank);
  if(base)mat.premultiply(base);
  const i=batch.count++;
  batch.setMatrixAt(i,mat);batch.setColorAt(i,colour.set(c))
 }
 const box=(...args)=>put(staticBatch,...args);
 const prop=(x,y,z,w,h,d,c,yaw=0,tilt=0,bank=0,lit=false)=>put(lit?lights:actors,x,y,z,w,h,d,c,yaw,tilt,bank,localFrame);
 const readyBatch=batch=>{
  batch.instanceMatrix.needsUpdate=true;
  if(batch.instanceColor)batch.instanceColor.needsUpdate=true
 };
 const perimeter=wall(1.75,0xffb041,.52),energy=wall(21,0x42eedf,.18);
 function wall(height,color,opacity){
  const mesh=new T.Mesh(new T.CylinderGeometry(1,1,height,112,1,true),new T.MeshBasicMaterial({
   color,transparent:true,depthWrite:false,side:T.DoubleSide,opacity,toneMapped:false
  }));
  world.add(mesh);mesh.position.y=height*.5;return mesh
 }
 // Preserve the west courtyards, long north-south green walk and three
 // east towers. Only non-blocking facade trim protrudes past the footprints.
 function tower(b){
  const {x,z,w,d,h,type}=b,east=type==='east',stone=east?0xe1e6e5:0xd1bca1;
  const windows=east?0x516e85:0x537184;
  box(x,h*.5,z,w*2,h,d*2,stone);
  box(x,h+.34,z,w*2+.82,.72,d*2+.82,east?0x8795a1:0x928a81);
  box(x,h+1.7,z,max(3,w*.82),2.2,max(4,d*.6),0xc6c7bb);
  for(let i=0;i<(east?7:5);i++){
   const y=2.15+i*3.45;
   box(x,y,z,w*2+.05,1.95,d*2+.05,i===0?0x32485e:windows);
   box(x,y-.98,z,w*2+.26,.14,d*2+.26,east?0xbacdda:0x816c58)
  }
  for(const s of [-1,1]){
   for(let t=-d+.25;t<d;t+=east?4.2:3.6)box(x+s*(w+.1),h/2,z+t,.22,h,.36,stone);
   for(let t=-w+.25;t<w;t+=3.9)box(x+t,h/2,z+s*(d+.12),.38,h,.26,stone);
   box(x+s*(w-.05),h/2,z-d,.56,h,.48,stone)
  }
  if(type!=='wing'){
   const side=east?-1:1,index=clamp(roundInt(z/99)+2,1,3);
   const sign=plate(6.9,2.4,'A'+(index+(east?3:0))+'　'+(east?'东楼':'西楼'),'天府软件园　/　A 区',east?'#8ef1df':'#ffdf98');
   sign.position.set(x+side*(w+.4),5.5,z);sign.rotation.y=side*PI/2;world.add(sign);
   box(x+side*(w+1.24),3.6,z,3.15,.18,9.4,0x334f65);
   box(x+side*(w+.24),1.56,z,.32,3.13,5.8,0x28455c);
   for(const m of [-1,1])box(x+side*(w+.42),1.55,z+1.32*m,.13,2.61,2.35,0x6b9ea9)
  }
 }
 function decor(b){
  const {x,z,w,d,h,type}=b;
  if(h>10){tower(b);return}
  box(x+.24,.021,z-.17,w*2+.18,.015,d*2+.28,0x7e8c96);
  if(type==='crate'){
   box(x,h*.5,z,w*2,h,d*2,0x445f6c);
   for(const s of [-1,1]){
    box(x,s>0?h-.19:.21,z,w*2+.04,.19,d*2+.04,0x99a6ab);
    box(x+s*w*.67,h*.5,z,.22,h+.03,2*d+.07,0xd59f49);
    box(x,h*.5,z+s*d*.7,2*w+.06,h+.03,.2,0xd59f49)
   }
  }else if(type==='planter'||type==='bed'){
   box(x,.26,z,w*2,.52,d*2,0x6c7980);
   box(x,.54,z,w*2+.02,.1,d*2+.02,0xf0e5cc);
   box(x,(h+.61)/2,z,w*1.87,h-.55,d*1.86,0x50865e);
   for(let i=0;i<6;i++)put(foliage,x+(i/5-.5)*w*1.5,h-.18,z+sin(i*5)*d*.58,w*.48,.44,d*.57,i%2?0x77ac6c:0x83b974)
  }else{
   const roof=type==='kiosk'?0xe06b45:0x238a92;
   box(x,h/2,z,w*2,h,d*2,0xe0dfd2);
   box(x,h*.61,z,w*2+.08,h*.42,d*2+.08,0x344e5d);
   for(const s of [-1,1])for(const t of [-1,1])box(x+s*w,h*.5,z+t*d,.18,h,.18,0x294455);
   box(x,h-.18,z,w*2+.54,.36,d*2+.54,roof);
   box(x,.28,z,w*2+.06,.28,d*2+.06,roof)
  }
 }
 function tree(x,z,n){
  box(x,2.25,z,.43,4.5,.43,0x69583c);
  put(foliage,x,4.4,z,4.6,5,4.9,n%2?0x5d9468:0x447955);
  put(foliage,x+.6,5.83,z-.3,3.7,3.45,3.8,n%2?0x87b866:0x72a564)
 }
 box(0,-.27,0,630,.4,650,0x8fa37a);
 box(0,-.145,0,C.w*2,.29,C.d*2,0xc5c7c6);
 box(0,.004,0,16,.006,C.d*2,0xa2b3bd);
 for(let i=-140;i<142;i+=4)box(0,.011,i,C.w*2,.009,.034,0x858f99);
 for(let i=-72;i<76;i+=4)box(i,.012,0,.035,.01,C.d*2,0x8c949c);
 for(const s of [-1,1]){
  box(s*7.18,.02,0,.16,.012,2*C.d,0xf5d981);
  for(let i=-136;i<140;i+=11)box(s*5.6,.019,i,.19,.01,4,0xe1edf0);
  for(const z of [-49,49])box(s*41,.022,z,65,.012,13,0x8999a9);
  for(let z=-136;z<=136;z+=14){
   tree(s*82,z,z/14);
   const h=22+abs(sin(z*3.14)*52);
   box(s*127,h*.5,z,40,h,12,0x90a5b6);
   for(let i=2;i<h;i+=5)box(s*127,i,z,40.2,1.4,12.3,0x69859d)
  }
  for(let j=-70;j<71;j+=14)tree(j,s*150,j);
  for(let j=0;j<2;j++){
   const x=j?s*C.w:0,z=j?0:s*C.d,L=j?C.d:C.w;
   box(x,.73,z,(j?.12:2*L),1.46,(j?2*L:.12),0x334d5b);
   box(x,1.49,z,(j?.17:2*L),.09,(j?2*L:.17),0xffc458);
   for(let i=-L;i<L;i+=6)box(x+(j?0:i),.82,z+(j?i:0),.24,1.68,.24,0xd8b168)
  }
 }
 for(const z of [-49,49]){
  for(let i=0;i<7;i++)box(0,.036,z-5.15+i*1.7,10,.014,.8,0xe7e7dd);
  for(const s of [-1,1])box(s*44,.035,z,57,.014,.16,0xffdf90)
 }
 for(const b of C.blocks)decor(b);
 readyBatch(staticBatch);readyBatch(foliage);

 function gun(k,flash=0){
  const tint=C.guns[k].ink,body=0x233e51,grip=0x122331,len=[0,.58,.82,.75,1.05][k];
  prop(0,0,-len*.28,.115,.12,len*.66,body);
  prop(0,.04,-len*.28,.124,.055,len*.45,tint);
  prop(0,-.083,.016,.071,.19,.099,grip,0,-.17);
  prop(0,.016,-len*.78,.065,.073,len*.44,grip);
  prop(0,.016,-len,.073,.082,.076,tint);
  prop(0,-.107,-.162,.069,.185,.14,grip,0,.18);
  prop(0,.105,-.125,.057,.071,.095,body);
  if(k===4)prop(0,.135,-.29,.095,.105,.31,grip);
  if(k===3)prop(0,-.046,-.48,.126,.085,.2,0x9c6d4a);
  if(flash>0){
   prop(0,0,-len-.12,.12,.11,.22,0xffb235,0,0,0,true);
   prop(0,0,-len-.1,.27,.025,.074,0xffef8c,0,0,.48,true)
  }
 }
 function supply(p,time){
  const t=p.k,g=C.guns[t],y=1.04+sin(time*2.4+p.id)*.052;
  trs(localFrame,p.x,.035,p.z,1,1,1,.12*p.id);
  prop(0,.06,0,.83,.09,.61,0x152e41);
  prop(0,.124,0,.77,.045,.54,g.ink,0,0,0,true);
  prop(0,.156,0,.65,.024,.42,0x254556);
  if(t<=4){
   trs(localFrame,p.x,y,p.z,1.12,1.12,1.12,time*.69+p.id,.2);
   localFrame.multiply(mat.makeTranslation(0,0,.26));gun(t)
  }else{
   trs(localFrame,p.x,y,p.z,1,1,1,time*.67+p.id);
   const vest=t===5,kit=t===6;
   prop(0,0,0,.52,vest?.48:.35,.28,kit?0xf0f6f2:vest?0x3f647d:0x536351);
   if(vest){
    for(const s of [-1,1])prop(s*.18,.245,0,.13,.13,.27,g.ink);
    prop(0,-.05,0,.55,.17,.32,g.ink)
   }else if(kit){
    prop(0,0,0,.27,.082,.29,0x26a466);
    prop(0,0,0,.081,.255,.295,0x26a466)
   }else for(let i=-1;i<2;i++)prop(.14*i,0,0,.06,.27,.3,g.ink)
  }
 }
 function pawn(p,i,hurt){
  const trim=[0xdf543c,0xd06187,0xe35e38,0xd33056,0xdc792d,0x904a9b,0x952f56,0xd46d2f][i];
  const suit=0x203645,vest=hurt?0xf19464:trim,step=sin(p.phase)*p.moving;
  trs(localFrame,p.x,0,p.z,1,1,1,-p.a);
  prop(0,.034,0,.72,.024,.54,0x6d7579);
  prop(0,.88,0,.47,.45,.28,suit);
  prop(0,1.17,0,.59,.54,.36,vest);
  prop(0,1.22,.18,.39,.4,.13,0x162f3d);
  prop(0,1.18,.255,.18,.07,.02,0xf7d971);
  prop(0,1.11,-.19,.51,.14,.041,0x162e40);
  prop(0,1.58,0,.38,.38,.38,suit);
  prop(0,1.68,0,.435,.224,.41,vest);
  prop(0,1.58,-.19,.385,.11,.08,0x18242f);
  prop(0,1.604,-.24,.31,.044,.012,0x83cfd8);
  for(const s of [-1,1]){
   prop(s*.141,.44,s*.153*step,.213,.664,.22,suit,0,-s*.46*step);
   prop(s*.14,.105,s*.246*step-.046,.23,.18,.32,0x16222c);
   prop(s*.341,1.24,-.107,.174,.228,.45,trim,0,-.32);
   prop(s*.28,1.196,-.373,.186,.182,.34,suit,s*.51);
   prop(s*.165,1.21,-.496,.185,.19,.169,0x131e25)
  }
  if(p.gun){
   localFrame.multiply(mat.makeTranslation(.085,1.32,-.388));gun(p.gun,p.fire)
  }
 }
 function playHands(r){
  const h=me(),k=h[6]||h[7]?h[5]:0,bob=sin(r.phase)*.006;
  localFrame.copy(cam.matrixWorld);
  const offset=k?.155:.11,raise=h[11]===2?sin(min(1,h[12]/1.55)*PI)*.09:0;
  localFrame.multiply(trs(mat,offset+bob,-.173+abs(bob)+raise,-.394+r.flash*.41,.62,.62,.62,.155,r.flash-.05,raise*5));
  if(k)gun(k,r.flash);
  prop(.062,-.204,.238,.133,.142,.499,0x2e495a,-.135,-.14);
  prop(.041,-.149,.096,.15,.174,.126,0xe9a845);
  prop(0,-.099,.017,.151,.148,.163,0x253848);
  prop(k?-.145:-.358,-.204,-.036,.156,.138,.488,0x385668,k?-.63:.18,-.27);
  prop(k?-.054:-.362,-.108,-.213,.148,.144,.171,0x182c3b)
 }
 function drawDrops(r,time){
  const h=me();r.closest=null;
  let nearest=3.25;
  const held=new Set(r.f.items);
  const labelDepth=[];
  for(const p of C.items){
   const el=r.marks[p.id],d=C.gap(r,p);
   if(!held.has(p.id)||d>67){el.hidden=true;continue}
   supply(p,time);
   if(time<0||d>22||!C.clear(r,p,.07)){el.hidden=true;continue}
   const k=p.k;
   if(d<nearest&&(k<=4||k===5&&h[4]<75||k===6&&h[8]<3||k===7&&h[5]&&h[7]<220)){
    r.closest=p;nearest=d
   }
   project.set(p.x,d<2.5?1.17:1.31,p.z).project(cam);
   if(project.z>1||project.z< -1||abs(project.x)>.88||abs(project.y)>.93){el.hidden=true;continue}
   labelDepth.push({el,d,x:(project.x+1)*.5*innerWidth,y:(1-project.y)*.5*innerHeight})
  }
  const used=[];
  for(const {el,d,x,y} of labelDepth.sort((a,b)=>a.d-b.d)){
   const px=clamp(x,72,innerWidth-72);
   let py=y;
   if(d<4&&abs(y-innerHeight*.5)<46)py=innerHeight*.5-26;
   if(used.some(v=>abs(v[0]-px)<150&&abs(v[1]-py)<29)||py<42||py>innerHeight-34){el.hidden=true;continue}
   used.push([px,py]);el.hidden=false;
   el.style.left=px+'px';el.style.top=py+'px'
  }
 }
 function render(r,dt,time,ring){
  actors.count=lights.count=0;
  const ratio=innerWidth/max(innerHeight,1);
  if(abs(cam.aspect-ratio)>.0001){cam.aspect=ratio;cam.updateProjectionMatrix()}
  cam.position.set(r.x,1.4+abs(sin(r.phase))*.027,r.z);
  cam.rotation.set(r.pitch,-r.a,0,'YXZ');cam.updateMatrixWorld(true);
  for(let i=0;i<r.actors.length;i++){
   const h=r.f.list[i],a=r.actors[i];
   if(i===r.idx||h[3]<=0)continue;
   const x=damp(a.x,h[0],18,dt),z=damp(a.z,h[1],18,dt);
   const movement=hypot(a.x-x,a.z-z);a.phase+=movement*2.09;
   a.moving=clamp(movement/max(.02,dt*4));a.x=x;a.z=z;a.a+=ang(a.a,h[2])*clamp(dt*21);a.gun=h[5];
   if(a.shots!==h[10]){a.shots=h[10];a.fire=.1}else a.fire=max(0,a.fire-dt);
   pawn(a,i,h[14]>time-.13)
  }
  drawDrops(r,time);playHands(r);
  for(const m of [energy,perimeter]){m.scale.set(ring.r,1,ring.r);m.position.z=ring.z}
  readyBatch(actors);readyBatch(lights);
  presentSize();renderer.info.reset();renderer.setRenderTarget(null);renderer.clear();renderer.render(world,cam)
 }
 function dispose(){
  const owned=new Set();
  world.traverse(o=>{
   if(!o.geometry)return;
   if(o.isInstancedMesh)o.dispose?.();
   owned.add(o.geometry);owned.add(o.material);
   if(o.material.map)owned.add(o.material.map)
  });
  owned.add(world.background);
  for(const o of owned)o?.dispose?.();
  world.clear()
 }
 return {render,dispose}
}
