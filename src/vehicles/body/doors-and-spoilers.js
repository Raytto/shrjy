// Cut the door out of the actual side and glass meshes once, while baking.
// Every face on the moving half retains the same hinge anchor, including trim.
// The closed and open poses share indices, colours, shading and one draw call.
function splitDoor(g,p,v){
 const xyz=g.p,{race,field,cabin,rise,roof,axle,aw,id}=p;
 const z0=p.doorZ=-axle*.5+aw+.041,z1=race?.503:.214;
 const pin=p.doorX=-profile(p,z0)[0]+.028;
 const low=rise+(race?.138:.164),base=belt(p,z0),high=id===4?base+.064:roof-.176;
 const slope=id===4?0:(cabin[1]-cabin[0])/max(.121,high-base+.104);
 const hingeX=6-pin,hingeZ=6-z0;
 const test=[i=>xyz[3*i+2]-z0,i=>z1-xyz[3*i+2],i=>-.626-xyz[3*i],
   i=>xyz[3*i+1]-low,i=>high-xyz[3*i+1],
   i=>xyz[3*i+2]-cabin[0]-.068-slope*(xyz[3*i+1]-base)];
 function interpolate(a,b,t){
    const n=xyz.length/3;
    for(let k=0;k<3;k++){
       xyz.push(mix(xyz[a*3+k],xyz[b*3+k],t));
       g.n.push(mix(g.n[a*3+k],g.n[b*3+k],t))
    }
    for(let k=0;k<4;k++)g.a.push(g.a[a*4+k]);
    g.t.push(g.L,0);return n
 }
 const seam=new Map();
 function swing(i){
   if(seam.has(i))return seam.get(i);
   const edge=test.some(f=>abs(f(i))<.0000004);
   const j=edge?interpolate(i,i,0):i;
   seam.set(i,j);g.t[2*j]=hingeX;g.t[2*j+1]=hingeZ;
   return j
 }
 const tris=g.i,out=[];
 function fan(u,moving){
    if(u.length<3)return;
    if(moving)u=u.map(swing);
    for(let i=2;i<u.length;i++){
       const a=u[0],b=u[i-1],c=u[i];
       if(a!==b&&b!==c&&a!==c)out.push(a,b,c)
    }
 }
 for(let n=0;n<tris.length;n+=3){
    const a=tris[n],b=tris[n+1],c=tris[n+2];
    if(xyz[3*a]>-.625&&xyz[3*b]>-.625&&xyz[3*c]>-.625||
       xyz[3*a+2]<z0&&xyz[3*b+2]<z0&&xyz[3*c+2]<z0||
       xyz[3*a+2]>z1&&xyz[3*b+2]>z1&&xyz[3*c+2]>z1){out.push(a,b,c);continue}
    let u=[a,b,c];
    if(test.some(f=>f(a)<=0&&f(b)<=0&&f(c)<=0)){out.push(a,b,c);continue}
    for(let f of test){
      if(u.every(i=>f(i)>=0))continue;
      let inner=[],outer=[];
      for(let j=0;j<u.length;j++){
         const i=u[j],k=u[(j+1)%u.length],s=f(i),t=f(k);
         if(s>=0)inner.push(i);
         if(s<=0)outer.push(i);
         if(s*t<0){
           const r=interpolate(i,k,s/(s-t));inner.push(r);outer.push(r)
         }
      }
      fan(outer,false);u=inner;if(u.length<3)break
    }
    fan(u,true)
 }
 // Clip planes often touch an existing rivet seam exactly. Reject collapsed
 // triangles after rounding to the same float precision used by the renderer.
 g.i.length=0;
 const fp=Math.fround;
 for(let j=0;j<out.length;j+=3){
   const a=out[j]*3,b=out[j+1]*3,c=out[j+2]*3;
   const ux=fp(xyz[b])-fp(xyz[a]),uy=fp(xyz[b+1])-fp(xyz[a+1]),uz=fp(xyz[b+2])-fp(xyz[a+2]);
   const vx=fp(xyz[c])-fp(xyz[a]),vy=fp(xyz[c+1])-fp(xyz[a+1]),vz=fp(xyz[c+2])-fp(xyz[a+2]);
   if(abs(uy*vz-uz*vy)+abs(uz*vx-ux*vz)+abs(ux*vy-uy*vx)>.00000000003)g.i.push(out[j],out[j+1],out[j+2])
 }
 if(v)return;
 const begin=xyz.length/3;
 let back=-profile(p,z1)[0],top=belt(p,z1),seat=back*.79;
 let strip=[];
 for(let i=0;i<=6;i++){
   const z=mix(z0,z1,i/6),x=-profile(p,z)[0],y=belt(p,z);
   strip.push([[x+.014,low,z],[.808*x,low,z],[.808*x,y-.075,z],[.886*x,y-.029,z]])
 }
 g.strip(strip,carbon,false,matte);
 g.face(strip[0],iron,matte);g.face(strip[6],iron,matte);
 g.q([back+.014,low,z1],[back+.006,top-.041,z1],[seat,top-.058,z1],[seat,low,z1],iron);
 g.box(seat,top-.174,z1-.387,.112,.074,.511,ink);
 g.box(seat+.03,top-.127,z1-.366,.052,.026,.488,id===4||race?amber:silver);
 g.box(seat,top-.103,z1-.707,.074,.043,.104,alloy);
 if(!race&&id!==4){
    const zH=cabin[1]+.081;
    const u=[seat-.113,top-.007,z1-.016],w=[-cabin[4]-.009,high-.008,z1-.016];
    if(zH<z1-.082)g.rail([u,w,[-cabin[4],high-.006,zH]],.027,.035,iron)
 }
 for(let i=begin;i<xyz.length/3;i++){g.t[2*i]=hingeX;g.t[2*i+1]=hingeZ}
 // Sill and inner panel at the exposed opening.
 g.box(-p.W*.828,low-.026,(z0+z1)*.5,.136,.04,z1-z0,iron);
 g.box(-p.W*.831,low-.001,(z0+z1)*.5,.096,.015,(z1-z0)*.822,alloy);
 g.box(back*.894,(low+top)*.5,z1+.024,-back*.189,top-low,.038,carbon);
 g.box(back*.917,top-.166,z1+.004,.039,.076,.037,silver)
}
// A car approaching the detail threshold gets the same model it would
// build synchronously. Preemption can only occur between complete panels.
// No vehicle, owner, colour or damage state lives in this shared cache.
const advancing=new Map();
function* buildShape(p,level,key){
 const g=new MeshKit(p.H),v=new MeshKit(p.H);
 shell(g,p,level);yield;
 roofline(g,v,p,level);yield;
 if(p.id>=24)coachMask(g,p,level);else mask(g,p,level);
 yield;
 flank(g,p,level);bespoke(g,p,level);yield;
 bladeTrim(g,p,level);coachTrim(g,p,level);yield;
 if(!level){splitDoor(g,p,false);splitDoor(v,p,true);yield}
 if(level<2)cabin(g,p,level);
 yield;
 sculpt(g,p);sculpt(v,p);
 yield;
 const cap=level===0?48:level===1?128:384;
 cache[key]={g:yield* g.pack(cap),v:yield* v.pack(cap,true)};
 advancing.delete(key)
}
function queueShape(p,level){
 const key=p.id*3+level;
 if(!cache[key]&&!advancing.has(key))advancing.set(key,buildShape(p,level,key));
 return key
}
function pump(end){
 while(advancing.size&&performance.now()<end)advancing.values().next().value.next()
}
function bake(p,level){
 const key=queueShape(p,level);
 if(!cache[key]){
   const step=advancing.get(key);
   while(!step.next().done){}
 }
 return cache[key]
}
function* prepareBodies(x,y,z){
 const scale=quality===0?.68:quality===2?1.224:1;
 const reach=budget.carRange+55;
 for(const c of cars){
   if(c.dead||c.rig||c.cupDone||c.def?.open||c.style>=15&&c.style<22)continue;
   const ground=(c.x-x)**2+(c.z-z)**2;
   if(ground>reach*reach&&c!==vehicle)continue;
   const p=coach(c.style);if(!p)continue;
   const d2=(ground+(c.y-y)**2)/(scale*scale);
   if(c!==vehicle&&d2>=98*98){
     if(!grain[p.id]){distant(p);yield}
     continue
   }
   const key=queueShape(p,c===vehicle||d2<42*42?0:1),step=advancing.get(key);
   if(step)while(!step.next().done)yield
 }
}
const foils=[],earpieces=[];
// Single instanced airfoil per model. The brackets follow the mount and the
// wing follows a separate pitch, so tip and central brake bar always move together.
function airfoil(id){
 if(foils[id])return foils[id];
 const h=new MeshKit(),width=id===5?.921:id===6?.806:.817;
 const tone=id===6?0x132d56:id===2?0x392226:0x131e2e;
 const section=[[-.124,-.004],[-.105,.013],[-.051,.022],[.036,.024],[.098,.036],[.123,.038],[.124,.014],[.053,-.004],[-.09,-.024],[-.113,-.02]];
 const at=(x,dy=0)=>section.map(([z,y])=>{
    const r=abs(x)/width,k=clamp((r-.667)*3);
    return [x,y+dy+.026*k*k-.012*(1-r*r),z*(1-.104*k)+(id===2?.015:.032)*r*r]
 });
 const v=[-1,-.944,-.846,-.719,-.633,-.56,-.33,0,.33,.56,.633,.719,.846,.944,1].map(x=>at(x*width));
 for(let j=0;j<section.length;j++){
    const m=v.map(row=>[row[j],row[(j+1)%section.length]]);
    h.s=101+(j<4?0:1);
    h.strip(m,j<=2&&id===6||j===1&&id===2?body:j===3?0x354c5a:tone,false,j>=6?matte:0)
 }
 h.s=0;
 for(let s of both){
    const side=at(s*width);h.face(side,ink);
    const etch=id===5?0xffb340:id===2?0xf88b66:0x67dcff;
    const d=(u)=>at(s*width*u,.003).slice(1,5);
    h.link(d(.691),d(.723),body);
    h.link(d(.738),d(.747),etch,false,alloy);
    const profile=id===5?[[-.121,.073],[-.061,.108],[.109,.108],[.151,.073],[.137,-.045],[-.05,-.02],[-.151,.037]]:
       [[-.143,.052],[-.111,.076],[.095,.071],[.124,.044],[.097,-.025],[-.124,-.028]];
    const end=x=>profile.map(([z,y])=>[x*s,y,z+.021]);
    h.link(end(width-.021),end(width+.011),tone,true);
    h.face(end(width-.021),tone);h.face(end(width+.011),id===2?body:tone);
    h.pipe([s*(width+.012),.069,-.035],[s*(width+.012),.069,.084],.009,.01,etch);
    h.pipe([s*(width+.013),.056,.019],[s*(width+.013),.056,.071],.008,.008,body)
 }
 const line=[];
 for(let i=-6;i<=6;i++){
    const x=.079*i,q=at(x);
    line.push([shift(q[5],0,-.005,.003),shift(q[6],0,-.005,.004)])
 }
 h.strip(line,stop);
 return foils[id]=h.batch(48)
}
function nearWing(c,E,id,y,hp,col,stream,airbrake){
 const brake=id===6?airbrake:clamp(-(c.brakePitch||0)*17-.136)*clamp((abs(c.sp||0)-3)/8);
 const supports=id===5?.477:.482;
 for(let s of both){
    const half=(y-(id===5?.9:id===6?.954:.903))*.5;
    cubeAt(E,s*supports,-half-.017,-.038,.041,2*half+.057,.093,0x354653,5,0,-.272);
    cubeAt(E,s*supports,-half-.029,.007,.048,2*half-.011,.013,0x798e98,5,0,-.272);
    cubeAt(E,s*supports,-.033,.001,.077,.057,.151,ink,5);
    cubeAt(E,s*supports,-2*half-.019,-.058,.107,.054,.153,iron,5,0,-.078)
 }
 fit(E,J,0,0,0,1,1,1,0,-.028*stream-(id===6?.563:id===5?.278:.162)*brake);
 put(airfoil(id),J,col,hp,brakeMode(c),lightPack(c))
}
// Curved shell, lower black return and silvered glass on a single pivot.
function nearMirror(off){
 const i=+off;if(earpieces[i])return earpieces[i];
 const h=new MeshKit();
 const bez=off?[[-.83,.82],[-.58,1],[.71,1],[.96,.78],[1,-.61],[.71,-.92],[-.71,-1],[-.98,-.73],[-1,.51]]:
    [[-.96,.151],[-.84,.67],[-.51,.924],[.184,1],[.677,.943],[.974,.557],[1,.196],[.832,-.293],[.27,-.733],[-.591,-.912],[-.943,-.449]];
 const ring=(z,k,dy)=>bez.map(([x,y])=>[x*.106*k,y*k*(off?.084:.058)+dy+(off?0:x*.011),z+(off?.009:.018)*x]);
 const a=ring(-.086,.25,.006),b=ring(-.069,.661,.007),c=ring(-.029,.928,.004),d=ring(.026,1,0),e=ring(.058,.952,0),f=ring(.06,.81,0);
 h.s=117;
 for(let j=0;j<a.length;j++){
    const k=(j+1)%a.length,rows=[a,b,c,d].map(line=>[line[j],line[k]]);
    h.strip(rows,off||j>=6?carbon:body)
 }
 h.s=0;
 h.face(a,off?iron:body);h.link(d,e,off?iron:carbon,true);h.link(e,f,black,true);
 h.face(f,mirror);
 h.pipe([-.168,-.072,-.037],[-.061,-.032,-.014],.037,.03,carbon,matte,true);
 h.pipe([-.228,-.079,-.041],[-.151,-.068,-.032],.049,.041,iron,matte,true);
 return earpieces[i]=h.batch(96)
}
