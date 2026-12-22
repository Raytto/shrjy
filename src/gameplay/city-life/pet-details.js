// Nearby companions share smooth shapes, including a tapered pinna and a
// rounded shaft. No new geometry is built per animal, per town or per frame.
const PetDetails=(()=>{
 const ink=0x231e2a,milk=0xfff3dc;
 let bodies,shafts,ears,puffs,heads,ruffs,gems,muzzles;
 const eye=M(),socket=M(),patterns={};
 // A soft box keeps broad planes on the forehead and paws. The head is
 // wider towards the chin, while the same formula places coat markings.
 const power=2.62;
 const curve=x=>abs(x)**power;
 const scale=(x,y,z)=>(curve(x)+curve(y)+curve(z))**(-1/power);
 const grad=x=>Math.sign(x)*abs(x)**(power-1);
 function plush(face,ruff=false){
   const g=face?new T.SphereGeometry(.5,24,ruff?24:16):new T.SphereGeometry(.5,16,10);
   const p=g.getAttribute('position'),n=g.getAttribute('normal');
   for(let i=0;i<p.count;i++){
     const u=p.getX(i),v=p.getY(i),s=p.getZ(i),d=.5*scale(u,v,s);
     const x=u*d,y=v*d,z=s*d,a=face?.19:0,b=1-a*y;
     // The Samoyed's two soft fans are part of the head itself. Their
     // width fades at the muzzle, so the eyes use the common sockets.
     let spread=0,slope=0;
     if(ruff){
       const l=(y+.053)/.112,h=(y+.303)/.123,side=(2*x)**4;
       const cheek=.09*side*Math.exp(-l*l),fringe=.154*side*Math.exp(-h*h);
       spread=cheek+fringe;slope=2*(cheek*l/.112+fringe*h/.123)
     }
     const X=grad(x)/(b+5*spread),Y=grad(y)+(a+slope)*x*X,Z=grad(z),k=1/hypot(X,Y,Z);
     p.setXYZ(i,x*(b+spread),y,z);n.setXYZ(i,X*k,Y*k,Z*k)
   }
   return g
 }
 function puff(f,x,y,z,w,h,d,c,p=0,r=0){
   puffs??=new Batch(plush(false),800,true);
   model(f,x,y,z,w,h,d,c,0,0,p,r,puffs)
 }
 function leg(f,x,y,z,X,Y,Z,w,c){
   const dx=X-x,dy=Y-y,dz=Z-z;
   model(f,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,w,hypot(dx,dy,dz)+w*.76,w,c,0,
     atan2(dx,dz),atan2(hypot(dx,dz),dy),0,puffs)
 }
 // Both whisker pads belong to one continuous surface. A shallow
 // groove between the lobes leaves space for the nose and mouth.
 function muzzle(){
   const g=new T.SphereGeometry(.5,20,12);
   const p=g.getAttribute('position');
   for(let i=0;i<p.count;i++){
     const x=p.getX(i),y=p.getY(i),z=p.getZ(i),crease=Math.exp(-52*x*x);
     p.setXYZ(i,x,y*(1.136-.231*crease),z*(1-.079*crease))
   }
   g.computeVertexNormals();
   return new Batch(g,96,true)
 }
 // Small highlights and face details share a coarser, single batch.
 function gem(f,x,y,z,w,h,d,c,p=0,r=0){
   gems??=new Batch(new T.IcosahedronGeometry(.512,1),1024,true);
   model(f,x,y,z,w,h,d,c,0,0,p,r,gems)
 }
 function rounded(type){
   const g=new T.SphereGeometry(.5,12,10);
   const p=g.getAttribute('position');
   for(let i=0;i<p.count;i++){
     let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
     if(type==='ear'){
       // Broad root, soft tip. The inner and outer shells use the same arc.
       const v=y+.5;
       x*=1.43-1.19*v;z*=1.12-.54*v;
       y+=.117*(1-4*y*y)
     }else if(abs(y)>.001)y=.27*Math.sign(y)+y*.46;
     p.setXYZ(i,x,y,z)
   }
   g.computeVertexNormals();return g
 }
 function ball(f,x,y,z,w,h,d,c,p=0,r=0){
   bodies??=new Batch(new T.IcosahedronGeometry(.526,2),1664,true);
   model(f,x,y,z,w,h,d,c,0,0,p,r,bodies)
 }
 function shaft(f,x,y,z,X,Y,Z,w,c,overlap=.42){
   shafts??=new Batch(rounded('shaft'),540,true);
   const dx=X-x,dy=Y-y,dz=Z-z;
   model(f,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,w,hypot(dx,dy,dz)+w*overlap,w,c,0,
     atan2(dx,dz),atan2(hypot(dx,dz),dy),0,shafts)
 }
 function ear(f,x,y,z,w,h,d,c,tilt){
   ears??=new Batch(rounded('ear'),128,true);
   model(f,x,y,z,w,h,d,c,0,0,0,tilt,ears)
 }
 // Fur markings are tapered strips on the head, including the temple
 // stripes seen in profile. Every patch of a coat shares one draw.
 function pattern(id){
   const g=new T.BufferGeometry(),p=[],normals=[],faces=[];
   function strip(cols,rows,point,chin=false){
     const base=p.length/3;
     for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
       const [a,b]=point(2*i/cols-1,j/rows);
       const x=sin(a)*(chin?1:cos(b)),y=sin(b)*(chin?cos(a):1),z=cos(a)*cos(b);
       // Tuck the rim into the fur instead of leaving a silhouette gap.
       const trim=chin?.017*((2*i/cols-1)**10+(1-j/rows)**9):0;
       const r=.5*scale(x,y,z),d=r*(1.012-trim*2),brow=1-.19*y*r;
       p.push(x*d*brow,y*d,z*d);
       const X=grad(x)/brow,Y=grad(y)+.19*x*r*X,Z=grad(z),norm=1/hypot(X,Y,Z);
       normals.push(X*norm,Y*norm,Z*norm);
       const k=base+j*(cols+1)+i;
       if(i&&j)faces.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1)
     }
   }
   if(id==='chin'){
     strip(16,12,(u,v)=>[u*(.81-.14*v),-2.342+v*(2.063-.284*u*u-.193*u**6)],true)
   }else if(id===4){
     for(let i=-1;i<=1;i++)strip(3,13,(u,v)=>[
       i*(.275+.31*v)+u*(.033+.092*sin(PI*v)),.333+.074*abs(i)+1.091*v+.043*u*u
     ]);
     for(const s of [-1,1])for(const j of [0,1])strip(9,2,(u,v)=>[
       s*1.24+.39*u,-.204-j*.218+.122*s*u+(v-.5)*(.141-.128*u*u)
     ])
   }else if(id===0||id===5){
     strip(6,14,(u,v)=>[u*(.095+.237*(1-v)**4+.063*v),-.463+1.34*v-.138*u*u])
   }else{
     const mask=id===6;
     strip(mask?20:10,12,(u,v)=>[
       (mask?0:.468)+u*(mask?.858:.346)*sqrt(1-.98*(2*v-1)**2),
       (mask?-.735:-.366)+(mask?1.191:.933)*v
     ])
   }
   g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));
   g.setAttribute('normal',new T.BufferAttribute(new Float32Array(normals),3));
   g.setIndex(faces);
   return new Batch(g,48,true)
 }
 function face(f,id,w,H,D,lip,fur,accent,t,sleep,near,action,m){
   const cat=id>=4,mask=id===6,tabby=id===4,low=id===0,hound=id===3,white=id===2;
   const bib=mask?0x795344:id===7?0xcbd3dc:tabby?0xffebc5:milk;
   const nose=cat&&!mask?0xdf817e:ink;
   const blink=sleep||action?.alarmFall>.3||sin(t*2.113)>.995||m?.blink>.6;
   const mouth=cat&&(action?.meow>sim||m?.lick>.08),happy=!cat&&!sleep&&near>.09&&!(action?.alarmFall>.1);
   const purr=action?.patUntil>sim&&cat;
   const height=w*(cat?.813:.852);
   const faceMesh=white?(ruffs??=new Batch(plush(true,true),48,true)):(heads??=new Batch(plush(true),96,true));
   model(f,0,0,0,w,height,D*2,fur,0,0,0,0,faceMesh);
   if(low||hound||tabby||id===5||mask){
     const marks=patterns[id]??=pattern(id);
     model(f,0,0,0,w,height,D*2,tabby?0xab572b:hound?ink:mask?accent:milk,0,0,0,0,marks)
   }
   if(!mask&&!white&&!hound){
     const chin=patterns.chin??=pattern('chin');
     model(f,0,0,0,w,height,D*2,bib,0,0,0,0,chin)
   }
   muzzles??=muzzle();
   model(f,0,-.058,D+(cat?-.004:.006),cat?.224:.257,cat?.092:.114,cat?.102:.164,bib,0,0,0,0,muzzles);
   for(const b of [-1,1]){
     const tint=mask?accent:fur;
     const turn=b*(-(cat?.346:.311)+.043*sin(2.5*t+2.7*b))+(m?.kind==='listen'?.185*m.side*m.weight:0);
     if(hound)puff(f,b*w*.455,-.025,-.019,.128,.282,.174,ink,.255,b*-.35);
     else{
       const x=w*(cat?.343:.331)*b,y=w*(low?.407:cat?.345:.337);
       const h=low?.302:id===7?.171:cat?.211:white?.207:.215;
       const width=w*(low?.448:cat?.442:.399);
       ear(f,x,y,-.013,width,h,.152,tint,turn);
       ear(f,x+.003*b,y+.013,.025,width*(white?.556:.632),h*(white?.589:.688),.101,
         mask?0x995950:white?0xf5b0a2:0xf89e96,turn)
     }
     // The iris, pupil, lid and both glints share the local tangent.
     // The plane follows the cheek so the outside edge never lifts off.
     const x=b*w*(cat?.205:.211),z=D*(cat?.963:.958);
     eye.multiplyMatrices(f,trs(socket,x,H,z,1,1,1,.209*b));
     if(!cat&&!white&&!hound)gem(eye,.003*b,.063,-.009,.063,.029,.033,0xffe2b9,0,-b*.18);
     if(blink||purr){
       const y=purr?.008:0;
       shaft(eye,-.037,y-.005,.004,0,y+.009,.008,.010,ink);
       shaft(eye,0,y+.009,.008,.037,y-.005,.004,.010,ink)
     }else{
       const c=mask?0x74bdde:id===7?0xe9a952:id===5?0x9cb879:cat?0x93b399:0x7a4a32;
       const W=cat?.099:.083,L=cat?.105:.091;
       ball(eye,0,0,.001,W,L,.034,ink);
       gem(eye,0,-.003,.007,W*.925,L*.925,.031,c);
       ball(eye,-b*.003,.004,.014,W*.763,L*.799,.027,0x1b1620);
       gem(eye,-.015,.021,.023,.024,.025,.012,0xffffff);
       gem(eye,.012,-.011,.025,.010,.011,.006,0xfff1d3)
     }
     if(cat){
       for(let i=-1;i<=1;i++)
         shaft(f,b*(.074-.006*i*i),-.052+.011*i,D+.031,b*(.259-.019*i*i),-.062+.052*i,D-.032,.0036,id===5?milk:0xfff3d5);
       for(const j of [-1,1])
         gem(f,b*(.067+.005*j),-.056+.008*j,D+.036-.002*j,.007,.007,.006,mask?ink:0xad6c4e)
     }
     const y=cat?-.068:-.073,smile=lip+(cat?-.002:.002);
     shaft(f,0,y+.002,lip+.001,.019*b,y-.007,smile,.0065,0x653831);
     shaft(f,.019*b,y-.007,smile,b*(cat?.042:.056),y+.002,smile+.003,.0065,0x653831)
   }
   shaft(f,0,-.033,lip+.003,0,cat?-.067:-.072,lip+.001,.0065,0x653831);
   ear(f,0,-.033,lip,cat?.057:.092,cat?.037:.065,cat?.031:.063,nose,PI);
   gem(f,cat?-.007:-.012,cat?-.028:-.024,lip+(cat?.012:.023),cat?.013:.023,.008,.008,cat?0xffbeb0:0x776268);
   if(mouth||happy){
     const lick=m?.lick||0;
     ball(f,0,-.081,lip-.012,.062,cat?.042:.053,.041,0x552d39);
     puff(f,0,cat?-.086-.011*lick:-.106+.004*sin(t*7),lip+(cat?.002+.016*lick:.009),
       cat?.035:.052,cat?.019+.023*lick:.068,cat?.029:.024,0xea8181,-.217)
   }
 }
 const tails=[],tailFrame=M(),tip=V();
 let stripes,spots;
 function toes(f,x,y,z,w,h,c){
   for(let i=-1;i<=1;i++)
     gem(f,x+i*w*.242,y-h*.135,z+.069-.01*i*i,w*.348,h*.611,.061,c)
 }
 // Parameterise the belly by longitude around Z. The pattern follows
 // the same torso frame through breathing, crouching and play bows.
 function coat(spotted){
   const g=new T.BufferGeometry(),p=[],faces=[];
   function patch(cols,rows,point){
     const base=p.length/3;
     for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
       const [a,z]=point(2*i/cols-1,2*j/rows-1);
       const x=sin(a),y=cos(a),d=(.506**power-curve(z))**(1/power)*scale(x,y,0);
       p.push(x*d,y*d,z);
       const k=base+j*(cols+1)+i;
       if(i&&j)faces.push(k-cols-2,k,k-cols-1,k-cols-2,k-1,k)
     }
   }
   if(spotted){
     for(const s of [-1,1])for(let j=-2;j<=2;j++)
       patch(5,4,(u,v)=>[s*(1.171+.442*sin(j*2.67+s*.37))+.336*u*sqrt(1-.98*v*v),j*.142+v*.061])
   }else{
     for(let band=-2;band<=2;band++)patch(24,1,(u,v)=>{
       const a=u*(1.843-.191*abs(band));
       return [a,band*.135+.016*sin(3*a+band)+v*.033*(1-.96*u*u)]
     })
   }
   g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));
   g.setIndex(faces);g.computeVertexNormals();
   return new Batch(g,48,true)
 }
 function back(f,id,h,w,height,rest,drop){
   const spotted=id===3,batch=spotted?(spots??=coat(true)):(stripes??=coat(false));
   model(f,0,h,rest?-.065:0,w,height,rest?.441:.758,spotted?ink:0xab572b,0,0,rest?-.873:drop*1.91,0,batch)
 }
 // A continuous tube with rounded caps. Fur bands use adjoining faces
 // of the same rings, so their normals and edge positions are identical.
 function tailShape(id){
   const cat=id>=4,curl=id===1||id===2;
   const steps=20,cols=12,cap=3,rows=steps+2*cap;
   const length=cat?.558:curl?.604:id===0?.362:.489;
   const radius=id===2?.105:id===1?.074:cat?.052:id===0?.064:.05;
   const y=[0],z=[0],bend=k=>curl?.46+3.37*k:cat?1.04+.63*k-.44*sin(5.5*k):.312+.491*k;
   for(let i=1;i<=steps;i++){
     const a=bend((i-.5)/steps);
     y.push(y[i-1]+length*sin(a)/steps);z.push(z[i-1]-length*cos(a)/steps)
   }
   const g=new T.SphereGeometry(1,cols,rows);
   const p=g.getAttribute('position'),n=g.getAttribute('normal');
   const coat=[],tint=[];
   let end;
   for(let i=0;i<=rows;i++){
     const j=clamp(rows-i-cap,0,steps),k=j/steps;
     const a=bend(k),b=(rows-i-cap-j)*HPI/cap,sy=sin(a),cz=cos(a);
     const w=radius*(.91-.154*k+.231*sin(PI*k)),r=w*cos(b),off=w*sin(b);
     const Y=y[j]+off*sy,Z=z[j]-off*cz;
     if(!i)end=V(0,Y,Z);
     const slope=b||-Math.atan(radius*(-.154+.231*PI*cos(PI*k))/length);
     for(let u=0;u<=cols;u++){
       const f=i*(cols+1)+u,phi=u*TAU/cols,X=-cos(phi),s=sin(phi);
       p.setXYZ(f,X*r,Y+s*cz*r,Z+s*sy*r);
       n.setXYZ(f,X*cos(slope),s*cz*cos(slope)+sy*sin(slope),s*sy*cos(slope)-cz*sin(slope));
       if(u&&i){
         const d=id===4?(k>=.88||k>=.58&&k<.70||k>=.27&&k<.39):id===1?k>=.72:id===3&&k>=.79;
         const ix=d?tint:coat;
         if(i>1)ix.push(f-cols-1,f-cols-2,f);
         if(i<rows)ix.push(f-cols-2,f-1,f)
       }
     }
   }
   g.setIndex(coat);
   const main=new Batch(g,48,true);
   let marks;
   if(tint.length){g.setIndex(tint);marks=new Batch(g,48,true)}
   return {main,marks,end,y,z,radius}
 }
 function drawTail(f,id,t,near,rest,h,fur,bow,fall,close,bar){
   // Distance changes the amplitude only, even for an epoch room clock.
   const cat=id>=4,curl=id===1||id===2;
   const cycle=t*TAU*(cat?.257:.53+.029*id);
   const amp=(cat?.074+.055*near:.081+.092*near+.024*bow)*(1-.75*fall);
   const k=id>4?5:id,shape=tails[k]??=tailShape(k);
   const swing=amp*sin(cycle-.38+.13*sin(.87*t));
   const rootY=rest?.172:h+.058+bow*.03,rootZ=rest?-.231:-.314;
   const c=id===6?0x54403c:fur,accent=id===4?0xab572b:milk;
   trs(tailFrame,0,rootY,rootZ,1,1,1,cat||curl?0:-swing*2.22,
     cat?.37*near-.18:.052*cos(cycle-.41),cat?-swing*1.9:curl?-swing*3.04:0);
   if(close){
     m1.multiplyMatrices(f,tailFrame);
     shape.main.add(m1,c);
     if(shape.marks)shape.marks.add(m1,accent)
   }else{
     let X=0,Y=rootY,Z=rootZ;
     for(let i=1;i<=7;i++){
       const j=round(i*20/7);
       tip.set(0,shape.y[j],shape.z[j]).applyMatrix4(tailFrame);
       const mark=id===4&&(i===7||i===5)||id===1&&i>=6||id===3&&i>=6;
       bar(f,X,Y,Z,tip.x,tip.y,tip.z,shape.radius*(2-.058*i),mark?accent:c,loose);
       X=tip.x;Y=tip.y;Z=tip.z
     }
   }
   const {x,y,z}=tip.copy(shape.end).applyMatrix4(tailFrame);
   // Tail tip in F
 }
 return {ball,puff,leg,face,toes,drawTail,back}
})();
