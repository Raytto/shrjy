// ─── fracture.js ───
const rubble=[],fumes=[],waves=[],sinks=[],leaks=[],cascades=[],vortices=[],glints=[],flying=[],shock=[],cars=[],crowd=[],blocks=[];
let rayEpoch=0;
const pileN=ceil((east-worldLeft+140)/1.52),pileM=ceil((south-north+140)/1.52),usedPiles=[],pileMap=new Float32Array(16385),allEffects=[rubble,fumes,waves,sinks,leaks,cascades,vortices,glints,flying,shock,cars,crowd,blocks];
// Only sleeping bodies occupy this surface. At most 4,460 live contacts share
// a 16k table, even when the player visits opposite ends of the world.
const pileKeys=new Int32Array(16384),pileSlotMask=pileKeys.length-1;
function pileAt(x,z,create=false){
 if(!usedPiles.length&&!create)return 0;
 const k=1+clamp(floor((x-worldLeft+70)/1.52),0,pileN-1)+pileN*clamp(floor((z-north+70)/1.52),0,pileM-1);
 let j=Math.imul(k,0x9e3779b1)>>>18;
 while(pileKeys[j]&&pileKeys[j]!==k)j=(j+1)&pileSlotMask;
 if(!pileKeys[j]){
   if(!create)return 0;
   pileKeys[j]=k;usedPiles.push(j)
 }
 return j+1
}
function clearPiles(){
 for(const j of usedPiles){pileKeys[j]=0;pileMap[j+1]=0}
 usedPiles.length=0
}
const hitTypes={core:2,wall:1};
function planGap(o,x,z){
 const u=x-o.x,v=z-o.z;
 return [max(0,abs(u*o.oc-v*o.os)-o.ow*.5),max(0,abs(u*o.os+v*o.oc)-o.od*.5)]
}
function pointGap(p,o){
 const dy=max(0,abs(p.y-o.y)-o.h*.5);
 if(o.ow&&!o.falling){const [dx,dz]=planGap(o,p.x,p.z);return hypot(dx,dy,dz)}
 return hypot(max(0,abs(p.x-o.x)-o.w*.5),dy,max(0,abs(p.z-o.z)-o.d*.5))
}
function scanRay(origin,direction,dist=150,actors=true,world=true,skip=null){
 const invX=1/(direction.x||1e-10),invY=1/(direction.y||1e-10),invZ=1/(direction.z||1e-10);
 const x=origin.x,y=origin.y,z=origin.z;
 let hit=null,axis=0,carNormal=null;
 function box(o,cx,cy,cz,w,h,d){
    let a=(cx-w*.5-x)*invX,b=(cx+w*.5-x)*invX,c=(cy-h*.5-y)*invY,e=(cy+h*.5-y)*invY,f=(cz-d*.5-z)*invZ,g=(cz+d*.5-z)*invZ;
    let tx=min(a,b),ty=min(c,e),tz=min(f,g),lo=max(tx,ty,tz),hi=min(max(a,b),max(c,e),max(f,g));
    if(lo<.045&&!o.ow||lo>=dist||hi<lo)return;
    if(o.type==='pave'&&isRiver(x+direction.x*lo,z+direction.z*lo))return;
    if(o.ow&&!o.falling){
      // A rotated step should hit where its tread is visible, not at the corner of its world AABB.
      const X=(x-cx)*o.oc-(z-cz)*o.os,Z=(x-cx)*o.os+(z-cz)*o.oc;
      const U=1/((direction.x*o.oc-direction.z*o.os)||1e-10),VZ=1/((direction.x*o.os+direction.z*o.oc)||1e-10);
      a=(-X-o.ow*.5)*U;b=(-X+o.ow*.5)*U;f=(-Z-o.od*.5)*VZ;g=(-Z+o.od*.5)*VZ;
      tx=min(a,b);tz=min(f,g);lo=max(tx,ty,tz);hi=min(max(a,b),max(c,e),max(f,g));
      if(lo<.045||lo>=dist||hi<lo)return
    }
    axis=lo===ty?2:lo===tx?1:3;dist=lo;hit=o;
 }
 if(world){
    // Traverse only cells crossed by this ray. A moving floor is tracked separately during its fall.
    const stamp=++rayEpoch;
    let i=floor(x*.25),j=floor(z*.25),di=Math.sign(direction.x),dj=Math.sign(direction.z);
    const dtX=di?abs(invX)*4:Infinity,dtZ=dj?abs(invZ)*4:Infinity;
    let tx=di?((i+(di>0?1:0))*4-x)*invX:Infinity,tz=dj?((j+(dj>0?1:0))*4-z)*invZ:Infinity;
    const visit=o=>{
     if(o.dead||o.rayTest===stamp)return;o.rayTest=stamp;
     if(skip&&skip(o))return;
     box(o,o.x,o.y,o.z,o.w,o.h,o.d);
     if(o.type==='tree')box(o,o.x,o.y+o.h*.5-.35,o.z,3.64,2.85,3.64);
    };
    // A high placement sightline may cross more cells than a normal interaction.
    const end=dist>1500?max(574,ceil(dist*(abs(direction.x)+abs(direction.z))*.25)+3):574;
    for(let steps=0;steps<end;steps++){
      const list=grid.get(cellID(i,j));
      if(list)for(let k=0;k<list.length;k++)if(!list[k].falling)visit(list[k]);
      if(min(tx,tz)>dist||!(di||dj))break;
      if(tx<tz){i+=di;tx+=dtX}else{j+=dj;tz+=dtZ}
    }
    for(const event of cascades)for(const o of event.list)visit(o)
 }
 if(actors){
  for(const c of cars)if(!c.dead&&c!==vehicle){
    const h=StreetDamage.carRay(c,origin,direction,dist);
    if(h){carNormal=h.n;hit=c;dist=h.d}
  }
  for(const n of crowd)if(StreetDamage.canFall(n))box(n,n.x,n.y+.85,n.z,.76,1.79,.76);
 }
 if(world){
   if(direction.y<-.00001&&y>0){
      const d=-y*invY;
      if(d>.045&&d<dist){const tile=pavementAt(x+direction.x*d,z+direction.z*d);
          if(tile){axis=2;dist=d;hit=tile}}
   }
   const p=Peak.ray(origin,direction,dist);
   if(p&&p.d<dist)return {d:p.d,n:p.n,p:V(p.x,p.y,p.z),o:{type:'rock',terrain:true,mat:p.mat,color:p.color,solid:true,x:p.x,y:p.y,z:p.z,draw:[],dead:false}}
 }
 const n=V(axis===1?-Math.sign(invX):0,axis===2?-Math.sign(invY):0,axis===3?-Math.sign(invZ):0);
 return {o:hit,d:dist,p:origin.clone().addScaledVector(direction,dist),n:hit?.type==='car'?carNormal:n};
}
const puffMesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms,
 vertexShader:`attribute vec4 params;varying vec2 st;varying vec3 tint;varying vec4 meta;
 void main(){st=uv-.5;tint=instanceColor;meta=params;vec4 p=viewMatrix*vec4(instanceMatrix[3].xyz,1.);
 meta.x*=smoothstep(.55,3.,-p.z);p.xy+=position.xy*vec2(instanceMatrix[0][0],instanceMatrix[1][1]);
 gl_Position=projectionMatrix*p;}`,
 fragmentShader:glnoise+`uniform vec4 cycle;uniform vec4 immersion;varying vec2 st;varying vec3 tint;varying vec4 meta;
 void main(){
 float r=length(st)*2.;if(r>1.)discard;
 float alpha=meta.x,kind=meta.y;
 vec3 c=tint;
 if(kind<2.5){vec2 p=st*4.+vec2(meta.z,meta.w);float n=fb(p);float falloff=1.-smoothstep(.18,1.15,r+.72*(n-.5));
  alpha*=falloff*(.72+.28*n);c*=.875+.17*st.y+.185*n;if(kind<.5)c*=mix(vec3(.52,.542,.688),vec3(1.),cycle.x);
 }else if(kind==3.){alpha*=pow(1.-r,2.1);c*=1.22;}
 else if(kind==4.){alpha*=1.-smoothstep(.04,.12,abs(r-.76));c*=1.38;}
 else if(kind==6.){
   float age=meta.w*.833;
   vec2 p=st*4.65+vec2(meta.z,-age*2.18);
   float cloud=fb(p+fb(p+1.834)),heat=1.-.751*r+.921*(cloud-.5)-.558*age;
   alpha*=1.-smoothstep(.23,.939,r+(.47-cloud)*.855);
   c=mix(vec3(.297,.176,.089),vec3(1.,.269,.028),smoothstep(.014,.443,heat));
   c=mix(c,vec3(1.,.956,.674),smoothstep(.42,.789,heat));
   c+=.161*vec3(1.,.726,.278)*pow(max(.001,1.-r),3.);
 }else if(kind==7.){
   float z=st.y+.5,noise1=fb(vec2(st.x*4.37+meta.z,st.y*4.17-meta.w*2.71));
   float q=1.-r+.94*(noise1-.46)-.25*z;
   alpha*=smoothstep(.073,.35,q)*(1.-smoothstep(.621,1.,r));
   c=mix(vec3(1.,.233,.031),vec3(1.,.861,.203),smoothstep(.131,.762,q));
   c+=.695*pow(max(.0,q),3.);
 }else if(kind==8.){
   vec2 frame=vec2(st.x*1.15,st.y);
   vec2 p=frame*4.23+vec2(meta.z,-meta.w*1.54);
   float n=fb(p+fb(p*.89+meta.z)),crest=r+(.51-n)*.96,edge=(1.-smoothstep(.11,.99,crest))*(1.-smoothstep(.82,1.,r));
   alpha*=edge*min(1.,meta.w*10.+.33);c*=mix(vec3(.362,.412,.604),vec3(.94,.94,.951),cycle.x)*(.62+.19*st.y+.72*n);
 }else alpha*=1.-smoothstep(.56,.98,r);
 if(immersion.x>.07&&kind<4.||immersion.x>.07&&kind==6.)c=mix(c,vec3(.116,.59,.74),.6);
 gl_FragColor=vec4(c,alpha);
 }`
}),850);
const puffAttr=new T.InstancedBufferAttribute(new Float32Array(850*4),4);puffMesh.geometry.setAttribute('params',puffAttr);puffMesh.frustumCulled=false;
puffMesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(850*3),3);puffMesh.renderOrder=7;scene.add(puffMesh);fxLayers.push(puffMesh);
function billboard(x,y,z,size,c,a,kind=0,t=0,r=0,aspect=1){
 const k=puffMesh.count++;if(k>=850){puffMesh.count=850;return}
 puffMesh.setMatrixAt(k,trs(m1,x,y,z,size,size*aspect,1));
 puffMesh.setColorAt(k,col.setHex(c,T.LinearSRGBColorSpace));puffAttr.setXYZW(k,a,kind,t,r);
}
function smoke(x,y,z,vx,vy,vz,size,lifetime,c=0xd5c5b1,a=.62,kind=0){
 if(fumes.length>=budget.dust){
   if(kind===0&&fumes.length>budget.dust*1.08)return;
   let f=0;for(let i=0;i<8;i++)if(fumes[i].kind===0&&fumes[i].life<fumes[f].life)f=i;
   fumes[f]=fumes.pop()
 }
 fumes.push({x,y,z,vx,vy,vz,size,life:lifetime,max:lifetime,c,a,kind,r:rr(11,83)});
}
function glow(p,size,color=0xffb146,l=.44){
 smoke(p.x,p.y,p.z,0,.56,0,size,l,color,.95,3);
}
function ring(p,size,color=0xffd395,l=.46){
 smoke(p.x,p.y,p.z,0,0,0,size,l,color,.63,4);
}
let recyclePiece=0,breakCount=0;
function debrisMaximum(){return budget.debris}
const debrisBins=new Uint16Array(128);
let lastCap=0;
function chipRank(o){
 const p=director?camera.position:vehicle||player||camera.position,dx=o.x-p.x,dz=o.z-p.z;
 const d=dx*dx+dz*dz;
 return (o.life<.38?0:(d<25*25?45:d<39*39?38:d<65*65?25:d<124*124?14:d<220*220?6:1)
  +(o.rest?0:20)+(sim-o.born<.5?20:0)+min(32,floor(22*o.size))+min(10,floor(o.life*.56)))
}
function retireDebris(cap){
 if(rubble.length<=cap||cap===lastCap){lastCap=cap;return}
 lastCap=cap;
 const bins=debrisBins;bins.fill(0);
 for(const o of rubble){o.rank=chipRank(o);bins[o.rank]++}
 let n=rubble.length-cap,i=0;
 while(i<bins.length-1&&bins[i]<n){n-=bins[i];i++}
 for(const o of rubble)if(o.rank<i||o.rank===i&&n-->0)o.life=min(o.life,.32+.07*(o.rank%4))
}
function chip(x,y,z,vx,vy,vz,size,col,id=0,shape=0,wd=1,ht=1,dp=1,life=0){
 size*=budget.size;
 const c={x,y,z,vx,vy,vz,size,col,id,shape,born:sim,rank:0,w:wd>3?wd*size:min(2.49,wd*size),h:ht*size,d:dp*size,a:rr(0,6.28),b:rr(0,3.14),s:rr(-6,6),t:rr(-5,5),rest:false,bounce:0,life:life&&life<3?life:max(2.9,(life||rr(26,55))*budget.linger),delay:0,original:false};
 const cap=debrisMaximum();
 if(rubble.length<cap)rubble.push(c);
 else{
   let best=-1,rank=200,lim=rubble.length;
   recyclePiece=(recyclePiece+7)%lim;
   for(let i=0;i<7;i++){
     const j=(recyclePiece+i)%lim,o=rubble[j],p=chipRank(o);
     if(p<rank){rank=p;best=j;if(!rank)break}
   }
   if(rank<chipRank(c)+12)rubble[best]=c
 }
 return c;
}
function explodePiece(o,center,force,falling=false,quiet=false){
 if(o.dead)return;
 const {x,y,z,w,h,d,b,color,type,l}=o;setHidden(o);
 if(b)Secrets.breach(o,center);
 if(b?.framePlan)Interior.lost(o,falling,center);
 if(!falling&&b&&hitTypes[type]){b.left[l]-=o.weight||hitTypes[type];if(!b.last)Skyline.damage(b);b.last=center.clone()}
 stats.broken++;
 if(!breakCount&&!falling&&force<4.5&&typeof StreetRelations!=='undefined')StreetRelations.alarm(center,.54,1,false);
 if(typeof Streetscape!=='undefined'&&Streetscape.breakProp(o,center,force,falling,quiet))return;
 if(type==='dam'){
  o.col.holes.add(l);stats.holes++;
  if(l<8&&o.col.age===0){o.col.age=.001;sfx('water',.9)}
 }
 if(type==='pave')Peak.expose(x,z);
 if(type==='hydrant')leaks.push({x,z,t:8});
 // Give fractured surfaces their own random stream. A different GPU must not change support tests, damage or loot.
 const combatSeed=seed;seed=(combatSeed^Math.imul(stats.broken,2246822519))>>>0;
 Shatter.breakSkin(o,center,force,falling,quiet);
 seed=combatSeed;
}
function settleConnections(b,p){
 if(!b.bridges)return;
 for(let {other,bridge,attachment} of b.bridges){
   if(b.active>attachment||bridge.fall||!bridge.active)continue;
   bridge.left[0]=0;bridge.hit[0]=1;
   testSupport(bridge,p)
 }
}
function testSupport(b,p,secondary=false){
 if(b.fall||!b.active)return;
 const cut=Interior.check(b,p,secondary);
 if(cut===false){Interior.flush(b);return}
 for(let l=0;l<b.active;l++){
  if(cut){
    if(l!==cut.l)continue;
    Interior.onFall(b,cut)
  }else{
    if(!b.counts[l])continue;const strength=b.left[l]/b.counts[l];
    if(strength>.649&&(b.hit[l]||0)<.881)continue
  }
  const dx=(cut?.x??p.x)-b.x,dz=(cut?.z??p.z)-b.z;
  const a=atan2(dx,dz)+rr(-.12,.12),v=V(sin(a),0,cos(a));
  const pivot=V(b.x+v.x*b.w*.32,(b.fallHeight??l*(b.step||storey))+.14,b.z+v.z*b.d*.32);
  const mode={b,l,pivot,v,secondary,axis:V(v.z,0,-v.x),t:0,list:[],landed:false,speed:rr(.93,1.07)};
  for(let o of b.all)if(!o.dead&&!o.falling&&o.l>=l){
    o.falling=true;o.init=V(o.x,o.y,o.z);mode.list.push(o)
  }
  if(!mode.list.length){b.active=l;if(b.parking)D4Access.sync();settleConnections(b,p);return}
  buckle(mode,p);b.fall=mode;b.active=l;if(b.parking)D4Access.sync();cascades.push(mode);stats.toppled++;
  settleConnections(b,p);
  award((b.levels-l)*920,b.name+' · 结构失稳');sfx('fall',.93);shaking=max(shaking,.12);break;
 }
}
// Creature actions never excavate the surface, even on a second hit or at a hillside.
function monsterStrike(p,r,amp){
 return strain(p,r,amp,true,false,true)
}
function strain(p,r,amp,quiet=false,impact=false,creature=false){
 Interior.prime(p,r);
 const protectGround=impact||creature;
 let victims=[],roof=new Set();
 if(!protectGround)pavementHits(p,r*.57,victims);
 region(p.x,p.z,r+3.8,o=>{
  if(protectGround&&(o.type==='pave'||o.deck))return;
  let d=pointGap(p,o);
  if(o.type==='tree')d=min(d,hypot(o.x-p.x,o.y+o.h*.5-p.y,o.z-p.z)-1.9);
  let scale=o.type==='pave'?.57:o.type==='core'?.86:1;
  if(d<=r*scale){
     if(impact||r<1.52||r>15.8||victims.length>428||!BrokenRim.hit(o,p,r,victims))victims.push(o);
     if(o.b)roof.add(o.b)
   }
 });
 for(const a of cascades)for(const o of a.list)if(!o.dead&&pointGap(p,o)<r)victims.push(o);
 breakCount=victims.length;
 for(const o of victims)explodePiece(o,p,amp,o.falling,quiet);
 breakCount=0;
 for(const b of roof){
   if(b.fall)continue;
   let l=clamp(floor(p.y/(b.step||storey)),0,b.levels-1);
   // Cross-floor shock travels further through medium-span low rises when
   // successive hits open one side of the same connected wing.
   const shake=!protectGround&&amp>=12&&r>=7.9&&b.levels<=8&&b.H>=8&&max(b.w,b.d)<=108?(b.kind==='campusCourt'?2.67:1.85):1;
   for(let k=max(l-1,0);k<=min(b.levels-1,l+1);k++){
     let loss=1-b.left[k]/b.counts[k];
     if(loss>.03)b.hit[k]=(b.hit[k]||0)+(loss*.84+.073)*(r/5.1)*(k===l?1:.56)*shake;
   }
   testSupport(b,p);
 }
 for(let o of track)if(!o.dead&&!(creature&&o.deck)){
  const connected=!o.supports||o.supports.some(r=>!r.dead);
  if(!connected)explodePiece(o,p,4)
 }
 let rocks=0;
 if(!protectGround&&(p.x-r<west||p.y-r<-.99)&&p.z<coast&&p.y>Peak.floorY-.02){
   rocks=cutStone(p,r,amp,quiet)
 }
 if(victims.length||rocks){TownSound.crack(p,victims,rocks,impact);PlazaFlocks.shock(p,r);shadowDirty=true;reflectDirty=true;bedDirty=true;if(typeof StreetRelations!=='undefined')StreetRelations.alarm(p,r,victims.length+rocks,impact)}
 return victims.length+rocks;
}
function cutStone(p,r,amp=6,quiet=false){
 const count=Peak.dig(p.x,p.y,p.z,r);
 if(!count)return 0;
 stats.earth=(stats.earth||0)+count;stats.broken+=count;
 const qty=min(quiet?12:36,4+ceil(count**.63)),warm=p.y>=-1.21;
 for(let i=0;i<qty;i++){
    const u=rr(-r,r)*.66,v=rr(-r,r)*.66,w=rr(.29,.9);
    const color=warm?(i%5?0x9c7757:0x7d9656):(i%3?0x74767b:0x5e5c68);
    chip(p.x+u,p.y+.21,p.z+v,rr(-3.1,3.1),rr(1.1,min(9,3+amp*.6)),rr(-3.1,3.1),w*.64,color,52,2,.9,1,.78,rr(6,25))
 }
 smoke(p.x,p.y+.41,p.z,.09,.87,.02,clamp(r*1.81,1.2,5),1.56,warm?0xcca171:0xb5b1b6,.32);
 return count
}
// Foundations let go in bays. A narrow tower tips, low wings crumple in sequence.
function buckle(a,p){
 const {b,l,pivot,v}=a,H=max(1,b.H-pivot.y),foot=max(b.w,b.d,1),span=max(1,hypot(v.x*b.w,v.z*b.d)),
       column=!a.secondary&&b.fallHeight==null&&H>foot*1.19&&H>11;
 a.mast=column;a.height=H;a.span=span;a.bays=[];
 a.breakAt=p.clone();a.rate=clamp(.27*sqrt(47/H),.112,.315);
 const cells=new Map(),step=clamp(foot*.167,7.6,15),y0=pivot.y;
 let saved=seed;
 seed=(7909+round((b.x*31+b.z*17)*11)+l*7381)>>>0;
 if(column){
    pivot.x=b.x+v.x*b.w*.294;pivot.z=b.z+v.z*b.d*.294;
    a.rate=clamp(.279*sqrt(43/H),.096,.302);
 }
 for(const o of a.list){
    const ix=floor((o.x-b.x+step*.5)/step),iz=floor((o.z-b.z+step*.5)/step);
    const iy=floor((o.y-y0)/clamp(H*.163,8,21));
    const id=column?iy:(ix+8192)*16384+iz;
    let m=cells.get(id);
    if(!m){
      const x=b.x+ix*step,z=b.z+iz*step,D=hypot(x-p.x,z-p.z),lag=clamp(D/52,0,1.56);
      const q=atan2(p.x-x,p.z-z)+rr(-.59,.59),axis=V(cos(q),0,-sin(q));
      m={x,z,iy,matrix:M(),axis,dx:sin(q),dz:cos(q),offset:rr(.036,.116)+lag*rr(.91,1.19),slip:rr(-.69,.79),skew:rr(-.11,.21),
        speed:rr(4.66,7.76),spin:rr(.13,.325),tear:rr(.58,.98),delay:rr(.82,1.36),contact:false,elapsed:0,air:0,bottom:1e5};
      cells.set(id,m);a.bays.push(m)
    }
    m.bottom=min(m.bottom,o.y);
    o.bay=m
 }
 a.duration=column?sqrt(1.56/a.rate)+sqrt((span+27)/6.35)+1.27:
    2.57+sqrt((max(H,b.fallHeight||0)+79)/4.5);
 if(column)sweepInit(a);
 seed=saved
}
// Contacts use the actual moving bays. Static parts are collected once per fall.
function sweepInit(a){
 const {b,pivot:p,v,height:h}=a;
 const span=hypot(b.w,b.d)*.5;
 const x=p.x+.5*h*v.x,z=p.z+.5*h*v.z;
 const list=a.touch=[];a.impacts=0;a.restartAt=.08;a.deform=new Map();
 region(x,z,.5*h+span+6,o=>{
   if(o.b===b||o.deck||o.virtual||o.type==='pave'||o.type==='dam'||o.type==='block'&&o.y<.66||o.y<-.4)return;
   const dx=o.x-p.x,dz=o.z-p.z,d=dx*v.x+dz*v.z,s=abs(dx*v.z-dz*v.x),r=min(9,max(o.w,o.h,o.d)*.5);
   if(s>=span+r+2||d<-.25*span-r||d>h+r+6||o.y>h+p.y+r||hypot(d,o.y-p.y)>h+span*.7+r)return;
   list.push({o,d,r:min(r,1.8),y:o.y-p.y})
 });
 for(const f of a.bays){
   f.tri=M();f.rocks=[];a.deform.set(f.iy,f);f.sprayed=-1
 }
 for(let o of a.list)o.bay.rocks.push(o)
}
function sweepFall(a){
 if(!a.touch||a.angle<a.restartAt||!a.touch.length)return;
 a.restartAt=a.angle+clamp(2.62/a.height,.009,.054);
 const {b,pivot:p,v,height:h}=a,dx=b.co??1,dz=b.si||0;
 const sx=sin(a.angle),cx=cos(a.angle),ys=clamp(h*.163,8,21);
 const hits=[],walls=new Map();
 for(let g of a.bays)g.tri.copy(g.matrix).invert();
 // Use unrotated height as a selector, then perform a local-space overlap test.
 for(let k=a.touch.length-1;k>=0;k--){
    let {o,d,r,y}=a.touch[k];
    if(o.dead||o.falling){a.touch[k]=a.touch[a.touch.length-1];a.touch.pop();continue}
    if(d*cx-y*sx>hypot(b.w,b.d)*.41+r+3.5)continue;
    const m=floor((d*sx+y*cx)/ys),f=a.deform.get(m)||a.deform.get(m+1)||a.deform.get(m-1);if(!f)continue;
    vw.set(o.x,o.y,o.z).applyMatrix4(f.tri);
    const x=vw.x-b.x,z=vw.z-b.z;
    if(vw.y<p.y-r+.36||vw.y>p.y+h+r||abs(x*dx-z*dz)>b.w*.486+r||abs(x*dz+z*dx)>b.d*.486+r)continue;
    a.touch[k]=a.touch[a.touch.length-1];a.touch.pop();
    if(o.b&&!walls.has(o.b))walls.set(o.b,V(o.x,o.y,o.z));
    hits.push({o,f});
 }
 if(!hits.length)return;
 breakCount=max(86,hits.length);
 for(const {o,f} of hits){
   if(o.dead)continue;
   const q=V(o.x-v.x*1.1,o.y+.33,o.z-v.z*1.1);
   explodePiece(o,q,7.51,false,true);
   a.impacts++;
   if(a.t-f.sprayed<.139)continue;
   f.sprayed=a.t;
   const gain=clamp(62/(camera.position.distanceTo(q)+12),.13,.91);
   if(!a.echo||a.t-a.echo>.36){a.echo=a.t;sfx('crash',gain);shaking=max(shaking,.121*gain)}
   for(let i=0;i<5;i++)smoke(q.x+rr(-1.7,1.7),q.y,q.z+rr(-1.7,1.7),rr(-5.7,5.7),rr(-1.3,3.4),rr(-5,5),rr(4.9,11),rr(1.25,2.27),pick([0x9b9082,0xd7d0ba,0xbcafa8]),.429,8);
   let j=0;
   for(const r of f.rocks){
     if(r.dead)continue;
     const cap=4.3+min(2.1,hypot(r.w,r.d)*.35);
     if((r.x-q.x)**2+(r.z-q.z)**2+(r.y-q.y)**2<cap*cap){
       explodePiece(r,q,6.47,true,true);
       if(++j===7)break
     }
   }
 }
 breakCount=0;
 for(let [n,c] of walls){
   if(n.fall||n.active<=0)continue;
   testSupport(n,c,true)
 }
 shadowDirty=reflectDirty=true
}
const fallingMat=M(),turnMat=M(),shiftMat=M(),slantMat=M();
function fallTransforms(a,u){
 const {b,pivot:p,v}=a;
 if(a.mast){
   const q=u*u*a.rate+u*.029,ang=min(q,1.554),end=max(0,u-sqrt(1.35/a.rate));
   a.angle=ang;
   const sink=.695*u*u+end*end*7.1;
   fallingMat.makeTranslation(p.x+v.x*u*.64,p.y-sink,p.z+v.z*u*.64)
     .multiply(turnMat.makeRotationAxis(a.axis,ang)).multiply(shiftMat.makeTranslation(-p.x,-p.y,-p.z));
   for(let f of a.bays){
      const cr=clamp((q-f.tear)*1.47),v0=cr*cr;
      const dx=f.slip*v0*2.59,drop=v0*(.9+2.48*f.delay);
      f.elapsed=u;
      f.matrix.copy(fallingMat);
      if(cr>0){
        const y=f.bottom;
        slantMat.makeTranslation(b.x+dx,y,b.z-f.skew*v0*4.4).multiply(turnMat.makeRotationAxis(f.axis,f.skew*v0*.89)).multiply(shiftMat.makeTranslation(-b.x,-y,-b.z));
        f.matrix.multiply(slantMat);f.matrix.elements[13]-=drop
      }
   }
 }else{
    for(let f of a.bays){
      const s=f.elapsed=max(0,u-f.offset);
      if(!s){f.matrix.identity();continue}
      const pull=clamp(s*.625),bend=min(.43,s*s*f.spin),lag=min(s*s,4.7),fall=f.speed*s*s+.694*s+min(bend*1.3,.5);
      const x=f.x+f.dx*lag*1.03+pull*f.slip*1.45,z=f.z+f.dz*lag*1.03+pull*f.skew*3.9;
      f.matrix.makeTranslation(x,p.y-fall,z).multiply(turnMat.makeRotationAxis(f.axis,bend)).multiply(shiftMat.makeTranslation(-f.x,-p.y,-f.z))
    }
 }
}
function shockDust(o,a,elev){
  const f=o.bay;if(f.contact)return;
  f.contact=true;
  if((camera.position.x-o.x)**2+(camera.position.z-o.z)**2>(budget.liveDistance+23)**2)return;
  const save=seed;
  seed=(save^Math.imul(17+stats.broken,6677987))>>>0;
  const q=atan2(o.x-a.b.x,o.z-a.b.z);
  if(elev<.64&&a.height>5)Shatter.roadfall(o,a,q);
  for(let i=0,n=round((a.mast?10:5)*(budget.tier*.077+.74));i<n;i++){
     const t=q+rr(-1.63,1.64),r=rr(3.87,11.39),d=rr(.36,3.85);
     smoke(o.x+sin(t)*d,elev+rr(.46,1.43),o.z+cos(t)*d,sin(t)*r,rr(.5,2.15),cos(t)*r,rr(8.31,15.61),rr(2.26,4.19),pick([0xccbfaf,0xc4b6a7,0x99938a,0xbdb6a6]),rr(.33,.62),8);
     if(!i)smoke(o.x,elev+1.8,o.z,sin(t)*3.2,3.1,cos(t)*3.2,8.67,3.31,0xaea69b,.47)
  }
  seed=save
}
function updateFalls(t){
 for(let i=cascades.length-1;i>=0;i--){
   const a=cascades[i],{v,b,pivot,list}=a;
   if(guard&&!a.secondary&&comboUntil>=sim-.067&&a.t<6.25)comboUntil=max(comboUntil,sim+1.02);
   a.t+=t*a.speed;const u=max(0,a.t-.079);
   fallTransforms(a,u);
   const baseY=a.local?a.base-.03:a.l*(b.step||storey)-.12,co=b.co??1,si=b.si||0;
   let active=0;
   for(let k=0;k<list.length;k++){
     const o=list[k];if(o.dead)continue;
     const tr=o.bay.matrix;
     if(!o.bay.elapsed){active++;continue}
     vw.copy(o.init).applyMatrix4(tr);o.x=vw.x;o.y=vw.y;o.z=vw.z;
     if(u>.42&&abs(o.z+388)<57&&abs(o.y-7.08)<1.18){
       const beam=track.find(v=>!v.dead&&abs(o.x-v.x)<5.87&&abs(o.z-v.z)<4.86);
       if(beam&&!beam.dead){
         explodePiece(beam,V(o.x,o.y+1.31,o.z),7.2);
         for(let n of [-1,1])chip(beam.x,7.04,beam.z+1.7*n,rr(-3,3),2,2*n,1.02,0x34525b,49,0,6.5,.37,.45);
         sfx('crash',.64);
       }
     }
     const dx=o.x-b.x,dz=o.z-b.z;
     const overBase=a.l&&abs(dx*co-dz*si)<b.w*.5+.39&&abs(dz*co+dx*si)<b.d*.5+.39;
     const floorY=a.local||overBase?baseY:.084,span=min(1.15,o.h*.364+abs(tr.elements[1])*o.w*.315+abs(tr.elements[9])*o.d*.315);
     const struck=o.y<floorY+span||u>a.duration;
     if(struck){
       const q=V(o.x-v.x*4,o.y,o.z-v.z*4);
       o.y=max(.38,o.y);shockDust(o,a,floorY);
       explodePiece(o,q,6.65,true);
       o.bay=null;
       if(!a.local&&!a.landed&&(a.mast?a.angle>1.025:u>.79)){
         a.landed=true;impactWave(a);
         const d=camera.position.distanceTo(q),scale=clamp(53/(d+15),.14,1);
         sfx('fall',scale);shaking=max(.24*scale,shaking);hitActors(q,10,11)
       }
       continue
     }
     active++;
     for(const g of o.draw){g.B.mesh.setMatrixAt(g.k,m1.multiplyMatrices(tr,g.m));g.B.dirty=true}
   }
   if(active&&a.mast)sweepFall(a);
   if(u>.28&&rnd()<min(1,18*t)){
     const f=pick(a.bays);
     const x=a.mast?pivot.x:f.x,z=a.mast?pivot.z:f.z;
     if(f.elapsed>.06)smoke(x+rr(-4,4),max(.43,pivot.y),z+rr(-4,4),0,2,0,6,2.1,0xc9bbaa,.34)
   }
   if(!active){
     for(let o of a.list){o.bay=null;o.init=null}
     if(a.local){cascades.splice(i,1);shadowDirty=bedDirty=true;continue}
     b.fall=null;cascades.splice(i,1);shadowDirty=bedDirty=true;award(1340,'楼体坍塌');if(b.active)testSupport(b,b.last||pivot,a.secondary)
   }
 }
}
function affected(p,r,force){
 for(const b of rubble){
  let dx=b.x-p.x,dy=b.y-p.y,dz=b.z-p.z;
  const d=hypot(dx,dy,dz);if(d>r)continue;
  const f=force*(1-d/r)/max(1,d);
  b.vx+=f*dx;b.vy=max(b.vy,rr(2,6)+f*dy);b.vz+=dz*f;b.rest=false;b.bounce=0;
  if(b.bed)Shatter.rupture(b,force*(1-d/r))
 }
}
function detonate(p,r=5.25,amp=12,quiet=false,directHit=null){
 splashCatch(p,r);
 affected(p,r*1.84,amp);
 const n=strain(p,r,amp,quiet);
 if(!quiet)Shatter.shower(p,r,n);
 if(n)award(38*n,n>10?'连锁破坏':'冲击命中');
 if(!quiet&&n>=4&&p.y>-.4)kindle(p);
 let dist=camera.position.distanceTo(p),f=clamp(42/(dist+10),.18,1);
 shaking=max(shaking,(quiet?.037:.151)*f);
 hitActors(p,r*1.51,amp,directHit);
 if(!quiet){
  sfx('impact',f);
  ring(p,r*2.716,0xffdf9f,.338);glow(p,r*2.653,0xff9241,.32);
   if(!overWater(p.x,p.z)||p.y>1.81)flameBurst(p,r);
  uniforms.fire.value.set(p.x,p.y,p.z,4.6);
  for(let j=0;j<19;j++){
   const a=rr(0,TAU),dx=sin(a),dz=cos(a),s=rr(1.9,8.6);
   smoke(p.x+dx,p.y+.12,p.z+dz,dx*s,rr(1.6,5.9),dz*s,rr(1.75,5.23),rr(.46,1.84),j<6?0xfe963d:pick([0xd8b996,0xa68e78,0x797574]),.69);
  }
  for(let j=0;j<61;j++)spark(p,rr(4,21),pick([0xff772e,0xffd03d,0xffecbc]));
 }
}
function spark(p,rate,c){
 const dir=forward(rr(0,TAU),rr(-.9,1.55));
 glints.push({p:p.clone(),v:dir.multiplyScalar(rate),t:rr(.16,.8),c})
}
function singularity(p,focus=null){
 let center=p.clone();center.y=max(4.75,p.y+1.68);center.lerp(camera.position,.071);
 if(vortices.length>1)vortices[0].t=min(.06,vortices[0].t);
 const len=focus?1.21:2.67;
  vortices.push({p:center,t:len,born:len,next:0,orig:p.clone(),focus});
 sfx('vortex',1);stats.swirls++;ring(center,6,0x64e5ff,.87);
}
function updateVortex(t){
 const blue=uniforms.blue.value;
 blue.w*=exp(-t*6);
 for(let i=vortices.length-1;i>=0;i--){
   const a=vortices[i],p=a.p;a.t-=t;a.next-=t;
   let age=a.born-a.t,rad=clamp(age*2)*clamp(a.t*4);
   blue.set(p.x,p.y,p.z,1.64*rad);
   if(a.focus&&guard){
       for(let n of monsters){
           if(n.dead||n.captain||n.kind==='king')continue;
           const d=blip(n,p);
           if(d<a.focus.r&&d>.64){n.kx=(p.x-n.x)*min(3.03,11/d);n.kz=(p.z-n.z)*min(3.03,11/d);n.frozen=.24}
       }
    }
    if(a.next<=0&&age<1.88){
    let r=a.focus?a.focus.r*(.27+.56*age):guard&&!guard.rushMode?(1.51+1.52*age):2.45+2.05*age;
     if(a.focus&&guard)blastAt(a.orig,a.focus.dmg*.103,a.focus.r,0xafa6f3,'gravity');
    let num=strain(a.orig,r,4,true);a.next=.225;
    if(num)award(num*40,'引力撕裂');
   }
   if(a.t<=0){
     if(a.focus&&guard)blastAt(a.orig,a.focus.dmg*.49,a.focus.r,0x64efff,'gravity');
     affected(p,15,25);hitActors(p,10,19);ring(p,24,0x67e8ff,.58);glow(p,15,0x35ddff,.7);
     for(let k=0;k<66;k++)spark(p,rr(3,19),0x5cdfff);
     sfx('impact',.85);shaking=.23;vortices.splice(i,1);continue;
   }
   for(const b of rubble){
     let dx=p.x-b.x,dy=p.y-b.y,dz=p.z-b.z,dist=hypot(dx,dy,dz);
     if(dist>17.5)continue;
     const f=1/max(.55,dist),k=min(1,t*6);
     b.vx=mix(b.vx,(dx*min(24,(dist-1.4)*5)-dz*13)*f,k);
     b.vz=mix(b.vz,(dz*min(24,(dist-1.4)*5)+dx*13)*f,k);
     const lift=sin(age*5.46+b.size*17.5+b.w*2.43)*1.48+cos(age*3.21+b.t)*.92;
     b.vy=mix(b.vy,clamp((dy+lift)*5.77,-20,28)+4.27,k);
     b.rest=false;b.bounce=0;
   }
 }
}
function drawVortices(){
 for(const a of vortices){
  const p=a.p,r=clamp((a.born-a.t)*2)*clamp(a.t*3);
  billboard(p.x,p.y,p.z,8*r,0x2de3ff,.47,3,0,0);
  billboard(p.x,p.y,p.z,3.84*r,0x44e9ff,.98,4);
  for(let i=0;i<155;i++){
    let k=(sim*.78+i*.2135)%1,rad=1.47+(1-k)*7.87,rot=i*2.857+sim*1.63+k*k*3.83,rise=(1-k)*min(6,p.y-.23);
    drops.add(trs(m1,p.x+cos(rot)*rad,p.y-rise+1.05*sin(rot),p.z+sin(rot)*rad,.046+.06*k,.042,.18+.34*k,-rot,.28),i%3?0x8ddfff:0x29c7fc,7)
  }
  loose.add(trs(m1,p.x,p.y,p.z,2.49*r,2.49*r,2.49*r,sim*4,sim*2),0x090f1c,60);
  for(let j=0;j<158;j++){
    const ang=sim*(4+j%5*.5)+j*1.86,q=(1.55+.084*(j%32))*r,u=(j%5-2)*.19;
    drops.add(trs(m1,p.x+sin(ang)*q,p.y+u+sin(ang+j%3)*1.12,p.z+cos(ang)*q,.04+.21*r,.046,.069,-ang,ang*.3),j%2?0x34d5ff:0xbfffff,7)
  }
 }
}
function runDebris(t){
 const map=pileMap;
 retireDebris(debrisMaximum());
 clearPiles();
 for(let i=rubble.length-1;i>=0;i--){
   const b=rubble[i];
   b.life-=t;
   if(b.life<=0||b.y<Peak.floorY-2||b.x<worldLeft-46||b.x>east+46||b.z<north-48||b.z>south+46){const end=rubble.pop();if(i<rubble.length)rubble[i]=end;continue}
   if(b.rest&&out<.01&&!vortices.length&&(b.x-camera.position.x)**2+(b.z-camera.position.z)**2>budget.liveDistance**2)continue;
   let w=currentAt(b.x,b.z);
   if(b.rest&&w.h>.21&&b.size<.72&&abs(w.vx)+abs(w.vz)>2.2)b.rest=false;
   if(!b.rest){
     b.vy-=t*20;
     if(w.h>.16&&b.y<w.h&&b.size<.84){b.vx=damp(b.vx,w.vx,4,t);b.vz=damp(b.vz,w.vz,4,t);b.vy=damp(b.vy,(w.h-b.y)*6,10,t)}
     b.x+=b.vx*t;b.y+=b.vy*t;b.z+=b.vz*t;
     b.a+=b.s*t;b.b+=b.t*t;if(b.wr)b.roll+=b.wr*t;
     let j=pileAt(b.x,b.z),minY=groundAt(b.x,b.z,b.y+1.03)+map[j]+max(.064,b.h*.4);
     if(b.y<minY&&b.vy<0){
       b.y=minY;b.vy*=-.32;b.vx*=.55;b.vz*=.55;b.bounce++;
       if(b.bounce>=3||abs(b.vy)<.83){b.rest=true;b.vy=0;b.b=clamp(sin(b.b)*.53,-.432,.432);if(b.wr)b.roll=sin(b.roll)*min(.46,.383*b.h/b.w+.045)}
     }
   }
   if(b.rest){
     const j=pileAt(b.x,b.z,true),base=groundAt(b.x,b.z,b.y+.68),height=b.y-base;
     if(height>map[j]+.65+b.h*.51){b.rest=false;b.vy=-1;b.bounce=1;continue}
     map[j]=min(2.68,max(map[j],height+.38*b.h))
   }
 }
}
function runEffects(t){
 for(let i=fumes.length-1;i>=0;i--){const a=fumes[i];a.life-=t;if(a.life<0){fumes.splice(i,1);continue}
   a.x+=a.vx*t;a.y+=a.vy*t;a.z+=a.vz*t;a.vx*=1-.85*t;a.vz*=1-.85*t;
 }
 for(let i=glints.length-1;i>=0;i--){let a=glints[i];a.t-=t;if(a.t<=0){glints.splice(i,1);continue}a.p.addScaledVector(a.v,t);a.v.y-=t*16}
 for(let i=leaks.length-1;i>=0;i--){leaks[i].t-=t;if(leaks[i].t<=0)leaks.splice(i,1)}
 uniforms.fire.value.w*=exp(-t*5.55);
}
function drawEffects(){
 Shatter.flush();
 puffMesh.count=0;
 for(const b of rubble){
   const dx=b.x-camera.position.x,dz=b.z-camera.position.z,dist2=dx*dx+dz*dz;
   if(dist2>budget.liveDistance**2||b.size<.6&&dist2>budget.minorDistance**2)continue;
   let k=clamp(b.life*2);
   if(dist2<5&&b.size>.37){const ey=camera.position.y-b.y;k*=clamp((dist2+ey*ey-.07)/max(.47,(b.w*b.w+b.d*b.d)*.314))}
   if(k<.012)continue;
   if(b.shape>2){Shatter.draw(b,k);continue}
   (b.shape===0?dyn:b.shape===1?frag:loose).add(trs(m1,b.x,b.y,b.z,b.w*k,b.h*k,b.d*k,b.a,b.b),b.col,b.id)
 }
 BrokenRim.draw();
 for(const a of fumes){
   const r=1-a.life/a.max;
   billboard(a.x,a.y,a.z,a.size*(.19+.96*sqrt(r)),a.c,a.a*clamp((1-r)*1.55)*(1-r*.53),a.kind,a.r,r*1.2,a.kind===8?.59+.31*r:1)
 }
 for(const a of glints){
   const v=a.v,p=a.p;drops.add(trs(m1,p.x,p.y,p.z,.033,.036,min(.44,a.t*2),atan2(v.x,v.z),-atan2(v.y,hypot(v.x,v.z))),a.c,7);
 }
 for(const a of leaks){
   for(let j=0;j<54;j++){
     const u=(j/54+sim*.85)%1,s=j*17.57;
     drops.add(trs(m1,a.x+sin(s)*u,a.t/8*13*u*(1-u)+.1,a.z+cos(s)*u,.063,.22,.071,s,u),0x9edffc,7)
   }
 }
 drawVortices();puffMesh.instanceMatrix.needsUpdate=puffMesh.instanceColor.needsUpdate=puffAttr.needsUpdate=true;
}

