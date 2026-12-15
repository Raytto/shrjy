// D4. The west arcade opens onto two return stairs. Its two lift banks
// deliberately do not share stops with the existing east reception lift.
const D4Office=(()=>{
 const iron=0x25282f,brass=0xc7924a,birch=0xeac18d,oak=0xad744b,pearl=0xf2eee2,steel=0x9da5ab,
       gold=0xffbb28,white=0xffefd3,blue=0x1a7890,teal=0x218875,jade=0x7bffd5;
 const X=-19.7,start=9.14,turn=13.34,end=15.86,edge=2.56,span=1.2;
 function decks(b,l,plates,c){
   const sheet=(x0,z0,x1,z1)=>plates(b,l,x0,z0,x1,z1,10.5,l*b.step,c);
   // Ground level has a separate structural ring and open cross-passage.
   if(!l){
     for(const s of [-1,1]){
       const strip=(u,v,a,t)=>sheet(u,s>0?v:-t,a,s>0?t:-v);
       strip(-30.007,4.19,X-edge,34.005);
       strip(X+edge,4.19,-13.565,34.005);
       strip(X-edge,4.19,X+edge,start);
       strip(X-edge,end,X+edge,34.005)
     }
     return
   }
   sheet(-32.4,-36.4,X-edge,36.4);
   sheet(X+edge,-36.4,-11.6,36.4);
   sheet(X-edge,-36.4,X+edge,-end);
   sheet(X-edge,end,X+edge,36.4);
   sheet(X-edge,-start,X+edge,start)
 }
 const floorName=l=>l<0?'B1':(l+1)+'F';
 function stairs(b,local,lift,flatNumber){
   const H=b.step,rise=H*.5,run=turn-start;
   b.westStairs=[];
   for(const side of [-1,1]){
     const bank=side<0?1:2,front=side>0?PI:0,theme=side>0?teal:blue;
     const at=(l,t,x,y,z,w,h,d,c=iron,id=4)=>blockAt(b,max(0,l),t,X+x,y,side*z,w,h,d,c,id);
     const trim=(o,x,y,z,w,h,d,c,id=4)=>band(b,o,X+x,y,side*z,w,h,d,c,id);
     const slope=(o,x,y,z,Y,Z,w,c,id=4)=>longBeam(b,o,X+x,y,side*z,X+x,Y,side*Z,w,c,id);
     const levels=[];
     b.westStairs.push({side,levels});
     for(let l=-1;l<5;l++){
       const y=l*H,m=y+rise,owner=max(0,l);
       if(l<4){
         const half=at(l,'floor',0,m-.114,(turn+end)/2,edge*2,.228,end-turn+.006,0xb7afa3,48);
         const back=at(l,'wallInner',0,m+1.605,end-.074,edge*2,3.205,.148,theme);
         const panel=local(b,X,side*(end-.155),front);
         const steps=[];
         levels[l]={half,back,steps};
         for(let k=-11;k<=11;k++)trim(back,k*.217,m+1.565,end-.176,.123,3.12,.061,k%2?oak:birch,51);
         panel.f(back,0,m+1.593,.093,3.993,1.038,.124,iron);
         panel.f(back,0,m+2.124,.113,3.99,.044,.162,white,7);
         for(const dir of [-1,1]){
           const u=-dir*side;
           flatNumber(panel,back,floorName(l+(dir===1?1:0)),u*1.255,m+1.601,.17,.495,dir===1?jade:gold);
           // Each arrow points at its actual flight, irrespective of the wing.
           panel.f(back,u*.511,m+1.595,.178,.442,.069,.042,white,7);
           for(const s of [-1,1])panel.f(back,u*.647,m+1.595+s*.089,.178,.274,.071,.043,white,7,0,0,-s*u*.782);
           const x=dir*span,base=dir<0?y:m,z0=dir<0?start:turn,z1=dir<0?turn:start;
           for(let j=0;j<10;j++){
             const z=mix(z0,z1,(j+.5)/10),h=base+rise*(j+1)/10;
             const step=at(l,'step',x,h-.108,z,2.388,.216,run/10+.006,0xcec3b2,48);
             steps.push(step);
             trim(step,x,h+.006,z+dir*.169,2.374,.012,.077,j===9?gold:oak,51);
             trim(step,x,h-.036,z+dir*.214,2.322,.023,.011,j%3===0?white:birch,j%3===0?7:4);
             if(j%3===0)trim(step,dir*2.349,h+.42,z,.058,.895,.059,iron,5);
             if(j===4){
               slope(step,dir*2.339,base+1,z0,base+rise+1,z1,.079,oak,51);
               slope(step,dir*2.34,base+.915,z0,base+rise+.915,z1,.034,white,7);
               slope(step,dir*.048,base+1.05,z0,base+rise+1.05,z1,.081,iron);
               slope(step,dir*.048,base+.968,z0,base+rise+.968,z1,.047,dir<0?jade:gold,7)
             }
           }
           const guard=at(l,'trim',dir*2.438,m+.478,14.51,.111,.96,2.335,0x648e97,6);
           trim(guard,dir*2.438,m+.998,14.51,.13,.092,2.378,oak,51)
         }
         // A centre screen prevents changing flights across a large drop.
         for(let j=0;j<5;j++){
           const z=start+run*(j+.5)/5,h=y+rise*j/5,cap=y+H+1.02-rise*j/5;
           const rail=at(l,'trim',0,(h+cap)/2,z,.068,cap-h,run/5,iron);
           for(let k=-1;k<=1;k++)trim(rail,0,(h+cap)/2,z+k*.266,.121,cap-h,.061,k?oak:birch,51)
         }
         if(l<0){
           const plinth=at(l,'wallInner',span,y+.98,(turn+start)/2,2.376,1.97,run,0x425463,48);
           trim(plinth,span,y+.686,start-.03,2.316,.123,.072,gold,7);
           const a=local(b,X+span,side*(start-.054),front);
           a.f(plinth,0,y+1.266,0,2.101,.691,.112,0xffffff,568)
         }
       }
       if(l>=0)for(const s of [-1,1]){
         const guard=at(l,'trim',s*2.496,y+.48,(start+end)/2,.11,.96,end-start,0x718e92,6);
         trim(guard,s*2.496,y+1.004,(start+end)/2,.152,.09,end-start,oak,51);
         trim(guard,s*2.496,y+.936,(start+end)/2,.132,.034,end-start,white,7)
       }
       if(l===4){
         const guard=at(l,'trim',-span,y+.48,start,2.41,.96,.127,0x718e92,6);
         trim(guard,-span,y+1.004,start,2.41,.09,.143,oak,51)
       }
       const gate=local(b,X,side*(start-.453),front);
       const sign=gate.p(owner,'trim',0,y+2.903,0,4.985,.71,.127,iron);
       gate.f(sign,0,y+2.541,0,4.972,.042,.138,white,7);
       for(const s of [-1,1])gate.f(sign,s*1.967,y+3.575,0,.038,.677,.048,iron);
       if(l<0){
         gate.f(sign,side*span,y+2.912,.08,1.924,.567,.04,0xffffff,200);
         gate.f(sign,-side*.95,y+2.912,.08,1.632,.567,.04,0xffffff,201);
         flatNumber(gate,sign,'B1',-side*2.082,y+2.901,.094,.336)
       }else{
         gate.f(sign,0,y+2.912,.08,1.848,.559,.04,0xffffff,200);
         for(let dir of [-1,1]){
           const u=dir*side*1.719,c=dir>0?jade:gold;
           if(l===4&&dir>0){
             gate.f(sign,u,y+2.912,.08,1.296,.472,.04,0xffffff,201);
             continue
           }
           flatNumber(gate,sign,floorName(l+dir),u+.149,y+2.911,.095,.353,c);
           gate.f(sign,u-.354,y+2.913,.091,.051,.392,.04,c,7);
           for(let k of [-1,1])gate.f(sign,u-.354+k*.056,y+2.911+dir*.121,.091,.197,.05,.041,c,7,0,0,-k*dir*.861)
         }
       }
       // One exit per physical car. Bank 2 is still on the original axis.
       const stops=side===1?[[X,2],[X-3.35,3],[X+3.35,4]]:[[X,bank]];
       for(const [x,id] of stops){
         const z=22.145*side,d=local(b,x,z,front),w=side===1?3.35:4.326;
         const spine=d.p(owner,'core',0,y+H*.5,-1.741,w-.008,H,2.901,0x46464b);
         for(const k of [-1,1]){
           const u=k*(w/2+1.213)/2;
           const stile=d.p(owner,'wallInner',u,y+H*.5,-.133,w/2-1.213,H,.419,0xdbd6ca);
           d.f(stile,k*(w/2-.036),y+1.934,.096,.033,3.849,.028,iron);
           d.f(stile,k*1.267,y+1.419,.106,.035,2.81,.041,white,7)
         }
         d.f(spine,0,y+3.258,-.112,2.462,1.337,.482,iron);
         d.f(spine,0,y+3.181,.169,2.23,.592,.094,0xffffff,544);
         d.f(spine,0,y+2.692,.184,2.431,.051,.141,white,7);
         const [u,v]=d.uv(0,1.576);
         const deck=b.all.find(o=>o.type==='floor'&&abs(o.y+o.h/2-y)<.065&&abs(o.x-u)<=o.w*.5&&abs(o.z-v)<=o.d*.5);
         lift(b,l,x,z,front,deck,['地下车库','共享大厅','创意工作室','程序组','产品组','园景书吧'][l+1],y,false,id)
       }
     }
   }
 }
 // Inverse of worldPair. Hints follow both player velocity and heading
 // through the half-landing, including a rotated, player-placed D4.
 function progress(b,p){
   if(!b?.westStairs)return;
   const u=p.x-b.x,v=p.z-b.z,x=u*b.co-v*b.si-X,z=u*b.si+v*b.co,d=abs(z);
   if(abs(x)>2.47||d<start||d>end)return;
   const l=floor(p.y/b.step),side=z<0?-1:1;
   return {b,level:b.westStairs[side>0?1:0].levels[l],x:25.81+start-d,v:-x,
     vx:-side*(p.vx*b.si+p.vz*b.co),ahead:side*cos(p.a+b.rot),left:side>0}
 }
 // Finishes are clipped to individual destructible slabs. A hole never
 // leaves an intact carpet, wooden floor or ceiling floating above it.
 function finish(b,o,l,x,z,w,d,y){
   const left=x-w/2,right=x+w/2,top=z-d/2,bottom=z+d/2;
   function panel(x0,z0,x1,z1,height,c,id){
      const a=max(x0,left),u=min(x1,right),v=max(z0,top),r=min(z1,bottom);
      if(u-a<.02||r-v<.02)return;
      band(b,o,(u+a)/2,height,(r+v)/2,u-a,.016,r-v,c,id,0,0,0,(u-a)/3.4,(r-v)/3.4)
   }
   if(l>0){
     panel(-31.99,-36.055,31.99,-4.3,y-.245,0x44454a,4);
     panel(-31.99,4.3,31.99,36.055,y-.245,0x44454a,4);
     if(l>1)panel(-31.99,-4.3,-11.99,4.3,y-.245,0x44454a,4)
   }
   if(l>=5||l<0)return;
   const x0=l?-31.98:-29.85,x1=l?31.99:29.87,z1=l?36.05:34.005,h=l?y+.009:.047;
   for(let s of [-1,1]){
     const layer=(x0,v,x1,z,c,id)=>panel(x0,s===1?v:-z,x1,s===1?z:-v,h,c,id);
     if(l){
       layer(x0,0,-22.315,7.352,0xf5efe5,553);
       layer(-22.315,0,-11.96,7.352,0xfffefa,552);
       layer(x0,7.352,-11.96,15.37,0xf5efe5,553)
     }else layer(x0,4.19,-13.565,17.46,0xf5efe5,553);
     if(l){
       layer(x0,15.37,-13.565,25.89,0xb8b8b6,4);
       layer(x0,25.89,-13.565,28.31,0xf6f5f3,553);
       layer(-13.565,15.37,x1,20.734,0xfffefa,552);
       layer(-13.565,20.734,x1,28.31,0xf6f5f3,553);
       layer(x0,28.31,x1,z1,0xfffefa,552)
     }else{
       layer(x0,17.46,x1,25.18,0xfff8ec,553);
       layer(x0,25.18,x1,z1,0xfffefa,552)
     }
   }
 }
 // Keep tiny fittings out of the city-wide static batch. They share their
 // slab or furniture's lifetime and are only submitted near the camera.
 const interiors=new WeakMap();
 let foliage,details;
 function draw(view){
   for(const b of D4Access.lots){
     const floors=interiors.get(b);
     if(!floors||!b.active||b.fall||abs(view.x-b.x)>70||abs(view.z-b.z)>70)continue;
     if(!foliage){
       foliage=new Batch(orb,3200,true,false,false);
       details=new Batch(cube,4608,true,false,false)
     }
     for(let l=1;l<floors.length;l++){
       if(abs(l*b.step+1.61-view.y)>3.61)continue;
       for(const group of floors[l]){
         const x=group.x-view.x,z=group.z-view.z;
         if(x*x+z*z>group.range||group.o.dead||group.o.falling)continue;
         const list=group.list;
         for(let j=0;j<list.length;j+=4)(list[j+3]?foliage:details).add(list[j],list[j+1],list[j+2])
       }
     }
   }
 }
 function install(b,local,workIsland,seat,plant,printer,teaWall){
   // Architectural fittings use the same owner as the slab or wall under
   // them. Only the narrow glass, tables, cupboards and pots obstruct play.
   const slab=b.all.filter(o=>o.type==='floor'&&abs(o.y+o.h*.5-o.l*b.step)<.06);
   const tile=(l,x,z)=>{
     const [u,v]=worldPair(b,x,z);
     return slab.find(o=>o.l===l&&abs(o.x-u)<=o.w*.5&&abs(o.z-v)<=o.d*.5)
   };
   const groups=Array.from({length:5},()=>[]);
   interiors.set(b,groups);
   function detail(o,d,y,range=18){
     const list=[];
     groups[round(y/b.step)].push({o,x:d.X,z:d.Z,range:range*range,list});
     return (u,h,v,w,H,t,c,id=4,a=0,rx=0,rz=0,leaf=false)=>{
       const [x,z]=d.uv(u,v);
       list.push(trs(M(),x,y+h,z,w,H,t,d.A+a,rx,rz),c,id,leaf)
     }
   }
   const base=l=>l*b.step;
   function lamp(l,x,z,len,a=0){
     const o=tile(l+1,x,z);if(!o)return;
     const h=l*b.step+3.16,d=local(b,x,z,a),f=d.f,wire=detail(o,d,l*b.step,24);
     f(o,0,h,0,len,.097,.174,iron);
     f(o,0,h-.055,0,len-.034,.056,.166,white,7);
     f(o,0,h-.204,0,len*.814,.049,.144,oak,51);
     for(let s of [-1,1]){
       wire(s*len*.324,3.523,0,.017,.676,.017,iron);
       wire(s*len*.319,3.033,0,.021,.165,.021,gold)
     }
   }
   function cassette(l,x,z){
     const o=tile(l+1,x,z);if(!o)return;
     const d=local(b,x,z),f=d.f,y=l*b.step+3.451,pipe=detail(o,d,l*b.step,19);
     f(o,0,y+.216,0,1.254,.412,1.254,steel,5);
     f(o,0,y-.014,0,1.385,.126,1.385,pearl);
     f(o,0,y-.079,0,1.342,.022,1.342,0xffffff,554);
     for(let s of [-1,1]){
       pipe(s*.671,3.689,0,.057,.113,.921,iron);
       pipe(s*.311,3.661,.998,.066,.069,.895,steel);
       pipe(s*.311,3.765,1.414,.063,.258,.064,steel);
       pipe(s*.311,3.661,1.354,.091,.091,.051,iron)
     }
   }
   function ceiling(l,s){
     const y=l*b.step;
     for(let j=-3;j<=3;j++){
       const x=j*8.15;
       const o=tile(l+1,x,s*25.28);
       if(!o)continue;
       const f=local(b,x,s*25.28).f;
       f(o,0,y+3.736,0,.237,.326,20.47,0x3b3b3e);
       f(o,.329,y+3.694,0,.052,.059,20.47,steel,5);
       f(o,.478,y+3.692,0,.081,.08,20.47,0x7f8587,5);
       for(let z of [21.71,27.72,32.47]){
         const cap=tile(l+1,x,z*s);if(!cap)continue;
         const d=local(b,x,z*s);
         d.f(cap,0,y+3.556,0,8.154,.148,.166,iron);
         d.f(cap,0,y+3.684,.224,8.154,.07,.073,0x7f8587,5);
         for(let k of [-1,1])d.f(cap,k*2.675,y+3.68,.224,.119,.121,.124,steel,5)
       }
       if(j!==2||s>0){
         cassette(l,x+2.128,27.216*s);
         if(j%2===0)cassette(l,x+1.021,20.148*s)
       }
     }
     for(let x of [-26.37,-15.55,-6.58,1.4,9.63,17.62,25.78]){
       for(let v of [29.842,33.246])lamp(l,x,s*v,5.17);
       if(x>-13&&x<18)lamp(l,x,s*18.516,4.911)
     }
     // West cafe and stair approaches, unbroken at head level.
     for(let x of [-24.49,-15.212])lamp(l,x,s*12.66,3.52,HPI);
     lamp(l,-15.73,s*7.212,2.79,HPI);
     for(let x of [-24,-18,-14])lamp(l,x,s*3.224,3.978,HPI);
     cassette(l,-20.13,s*2.964);
     const o=tile(l+1,-21.43,s*5.41);
     if(o){
       band(b,o,-21.43,y+3.675,s*5.41,19.859,.179,.216,iron);
       band(b,o,-21.43,y+3.663,s*5.761,19.871,.069,.069,steel,5)
     }
   }
   function blind(l,x,z,a=0,k=0){
     const o=tile(l+1,x,z);if(!o)return;
     const d=local(b,x,z,a),f=d.f,y=l*b.step;
     const height=[2.45,2.712,2.243][k%3];
     f(o,0,y+3.534,0,1.852,.132,.104,0xdfd2b9);
     f(o,0,y+3.48-height*.5,.016,1.816,height,.021,0xffffff,543);
     const chain=detail(o,d,y,14);
     chain(0,3.483-height,.015,1.823,.047,.037,0xc3b796,5);
     chain(.951,2.956,.069,.013,1.06,.013,0xe8dfcc)
   }
   function purifier(l,x,z,a=0){
     const d=local(b,x,z,a),{f,p,round}=d,y=base(l);
     const o=p(l,'wallInner',0,y+.407,0,.439,.796,.346,pearl);
     f(o,0,y+.044,.01,.418,.068,.32,iron);
     f(o,0,y+.809,0,.424,.037,.331,0xd4d7d1);
     f(o,0,y+.829,-.009,.373,.017,.253,iron);
     const vent=detail(o,d,y,13);
     for(let k=-3;k<=3;k++)vent(0,.841,k*.032,.371,.014,.009,steel);
     round(o,0,y+.626,.184,.143,.029,.143,iron,5,0,HPI);
     for(let k of [-1,1])vent(k*.019,.623,.202,.019,.042,.011,jade,7);
     for(let k=0;k<7;k++)vent(0,.127+k*.036,.175,.319,.014,.01,0x909894);
     for(let s of [-1,1])vent(s*.221,.686,0,.018,.062,.152,steel)
   }
   function meeting(l,x,s,w,number,west=false){
     const y=base(l),h=3.732,near=s*22.576,depth=west?4.578:3.981;
     const d=west?local(b,-30.345,x,HPI):local(b,x,near,s>0?0:PI),{p,f,clear}=d,U=w*.5;
     const wall=west?p(l,'wallInner',0,y+h/2,0,w,h,.142,0xffffff,556,0,w/3.31,1):
       clear(l,'wallInner',0,y+h/2,0,w,h,.142,34);
     if(!west){
       // Windows beside the display bring daylight to the inner desk aisle.
       f(wall,0,y+h/2,0,3.545,h,.169,0xffffff,556);
       f(wall,0,y+1.701,-.101,2.57,.679,.026,0xffffff,544,PI);
       for(const k of [-1,1]){
         f(wall,k*(U-.039),y+h/2,0,.083,h,.171,iron);
         f(wall,k*1.791,y+h/2,0,.078,h,.179,iron)
       }
     }
     f(wall,0,y+.082,.087,w,.153,.046,iron);
     f(wall,0,y+1.898,.132,3.208,1.773,.121,iron);
     f(wall,0,y+1.898,.201,3.093,1.652,.041,0xffffff,number%2?555:202);
     f(wall,0,y+.928,.241,3.59,.073,.417,birch,51);
     for(const k of [-1,1]){
       const end=p(l,'wallInner',k*U,y+h*.5,depth/2,.119,h,depth,0xfff8e8,556);
       f(end,k*(U-.074),y+.082,depth/2,.042,.153,depth,iron)
     }
     const jamb=U-1.54,jambW=.382,glassW=w-1.831,mid=-U+glassW/2;
     const glass=clear(l,'wallInner',mid,y+1.583,depth,glassW,3.163,.057,55);
     for(let k=0;k<=4;k++)f(glass,-U+glassW*k/4,y+1.596,depth,.069,3.19,.091,iron,5);
     for(let k of [.074,3.12])f(glass,mid,y+k,depth,glassW,.102,.094,iron);
     const n=round(glassW/.188),decal=detail(glass,d,y,14);
     for(let k=0;k<n;k++)decal(-U+glassW*(k+.5)/n,1.326,depth,.042,.045,.063,iron);
     const header=p(l,'trim',0,y+3.508,depth,w,.778,.195,0xd0c8b9);
     f(header,0,y+3.143,depth+.005,w,.086,.212,iron);
     const post=p(l,'wallInner',jamb,y+1.561,depth,jambW,3.136,.245,iron);
     f(post,jamb,y+1.573,depth+.131,.298,.211,.057,0x222c3e);
     f(post,jamb,y+1.573,depth+.164,.261,.177,.021,number%2?0xdc6b4b:teal);
     const sign=detail(post,d,y,13);
     for(let k=0;k<3;k++)sign(jamb-.038,1.61-k*.034,depth+.182,.129-k*.021,.012,.021,white,7);
     f(post,jamb-.313,y+1.143,depth+.111,.036,.591,.047,iron);
     // The open doorway is 1.29 m wide and has a curved timber reveal.
     const arch=detail(header,d,y,24);
     for(let i=0;i<10;i++){
       const a=(i+.5)*PI/10;
       arch(U-.708+cos(a)*.702,2.426+sin(a)*.69,depth+.034,.236,.076,.178,iron,5,0,0,a+HPI)
     }
     const v=depth*.526,desk=p(l,'wallInner',-.22,y+.712,v,w*.608,.121,1.416,birch,51);
     const laptop=detail(desk,d,y,19);
     laptop(-.22,.784,v,w*.49,.023,.149,iron);
     for(let k of [-1,1]){
       f(desk,-.22+k*w*.236,y+.348,v,.173,.64,1,iron);
       for(let i=-1;i<=1;i++){
         const u=i*1.163-.22,z=v+k*1.149;
         const chair=p(l,'bench',u,y+.442,z,.593,.114,.589,iron),extra=detail(chair,d,y,21);
         extra(u,.225,z,.092,.398,.092,steel,5);
         extra(u,.081,z,.524,.056,.486,iron);
         f(chair,u,y+.772,z+.255*k,.582,.631,.076,0x343641,4,0,k*.123);
         extra(u,1.08,z+.289*k,.534,.057,.083,iron);
         for(let t of [-1,1])extra(u+t*.276,.671,z,.044,.052,.347,iron);
         if(i===k){
            laptop(u,.796,v+k*.426,.471,.036,.274,steel);
            laptop(u,.938,v+k*.283,.47,.291,.028,iron,4,0,-k*.138);
            laptop(u,.941,v+k*.308,.433,.259,.017,0xffffff,555,k>0?0:PI,-.138)
         }else d.round(desk,u,y+.866,v+k*.416,.097,.184,.103,i?pearl:steel)
       }
     }
     if(west)lamp(l,-30.345+v,x,3.655,HPI);else lamp(l,x-.22*s,near+s*v,3.655)
   }
   // A small grove of different leaf silhouettes. All foliage is part of
   // the planter so breaking one pot never leaves an orphaned plant.
   function planter(l,x,z,width,phase=0,angle=0){
     const y=base(l),d=local(b,x,z,angle),{p,f}=d,o=p(l,'wallInner',0,y+.324,0,width,.644,1.28,oak,51);
     f(o,0,y+.647,0,width-.077,.063,1.222,0x625d4d,48);
     f(o,0,y+.096,0,width+.02,.174,1.309,iron);
     for(let s of [-1,1]){
       f(o,0,y+.659,s*.628,width+.036,.11,.092,birch,51);
       f(o,s*(width*.5-.028),y+.659,0,.098,.11,1.34,birch,51);
       f(o,0,y+.181,s*.642,width-.069,.023,.057,0xf5c479,7)
     }
     const add=detail(o,d,y,25);
     const leaf=(u,h,v,w,H,t,c,a=0,rx=0,rz=0)=>add(u,h,v,w,H,t,c,4,a,rx,rz,true);
     const n=ceil(width/.759);
     for(let k=0;k<n;k++){
       const u=width*((k+.5)/n-.5),v=.207*sin(k*13+phase),kind=(k*3+phase+4)%5;
       const colors=kind===1?[0x812439,0xc7354b,0xf17784]:kind===2?[0x315934,0x509944,0x9fbc59]:
         kind===3?[0x164937,0x277153,0x468b67]:[0x265f3c,0x5d9247,0x8ab363];
       const top=kind===0?1.712:kind===3?1.394:kind===4?1.185:.904;
       const [xx,zz]=d.uv(u,v);
       form(o,xx,y+.715,zz,.869,.378,.729,0x557637,4,d.A,0,0,1,1,1,greens);
       form(o,xx,y+top-.076,zz,.65,.365,.696,colors[0],4,d.A,0,0,1,1,1,greens);
       f(o,u,y+(.667+top)*.5,v,.049,top-.647,.043,kind===0?0x9d7d55:0x427037);
       for(let i=0;i<8;i++){
         const a=TAU*(i/8+k*.31),r=i%2?.257:.149,h=top+.124*sin(a*3)+i*.014;
         const cx=u+sin(a)*r,cz=v+cos(a)*r,c=colors[(i+1)%3];
         const long=kind!==1&&kind!==2,tilt=long?.518+(i%3)*.119:.29+(i%3)*.214;
         leaf(cx,h,cz,long?.239:.173,.071,long?.783:.571,c,a,-tilt,i%2?.24:-.168);
         if(long&&!(i%2)){
           // Three thin lobes overlap around a central vein.
           for(let s of [-1,1])leaf(cx+s*cos(a)*.103,h+.015,cz-s*sin(a)*.103,.127,.063,.382,c,a+s*.337,-tilt*.767,.14*s);
           add(cx,h+.024,cz,.018,.019,.581,0x85a955,4,a,-tilt)
         }
       }
       for(let i=0;i<4;i++)leaf(u-.27+i*.165,.683,.47*(i%2?1:-1),.162,.091,.134,i%3?0xaaa59b:0x737170,i*.732);
       for(let j=0;j<9;j++){
         const a=j*2.399+k*.43,u1=u+sin(a)*.173,z1=.324*cos(j*1.9);
         leaf(u1,.858+.145*sin(j*.54),z1,.156,.052,.562,j%2?0x497b2f:0x74a948,a,-.49-.412*cos(a))
       }
     }
   }
   // Desktop-scale trimotor and companion monoplane, suspended by fine rods.
   // Local +Z points at the viewer approaching the workstation aisle.
   function airplane(l,x,z,a,small=false){
     const h=l*b.step+(small?2.683:2.745),q=local(b,x,z,a),s=small?.724:1;
     const paint=small?0x2475a0:0xffb522,dark=small?0x153952:0x24282e;
     const o=anchor(b,'trim',q.X,h,q.Z,(2.298*abs(sin(q.A))+3.458*abs(cos(q.A)))*s,.445*s,(3.458*abs(sin(q.A))+2.298*abs(cos(q.A)))*s,dark,l);
     const box=(u,v,w,W,H,D,c,id=4,r=0,rx=0,rz=0)=>q.f(o,u*s,h+v*s,w*s,W*s,H*s,D*s,c,id,r,rx,rz);
     const trim=detail(o,q,l*b.step,24);
     const smallPart=(u,v,w,W,H,D,c,id=4,r=0,rx=0,rz=0)=>trim(u*s,h-l*b.step+v*s,w*s,W*s,H*s,D*s,c,id,r,rx,rz);
     const drum=(u,v,w,W,H,D,c,rx=HPI,rz=0)=>q.round(o,u*s,h+v*s,w*s,W*s,H*s,D*s,c,5,0,rx,rz);
     const pod=(u,v,w,W,H,D,c,rx=0)=>{
       const [xx,zz]=q.uv(u*s,w*s);
       form(o,xx,h+v*s,zz,W*s,H*s,D*s,c,4,q.A,rx,0,1,1,1,greens)
     };
     pod(0,0,-.063,.393,.461,2.079,dark,-.041);
     box(0,.026,-.861,.179,.208,.786,paint,4,0,.109);
     pod(0,.195,.328,.351,.231,.431,0x738d98);
     smallPart(0,.174,.297,.029,.267,.386,dark);
     box(0,.068,-1.094,1.124,.059,.345,paint);
     box(0,.22,-1.101,.069,.372,.244,dark,4,0,-.341);
     smallPart(0,.413,-1.151,.079,.041,.234,paint);
     for(let k of [-1,1]){
       box(k*.806,.084,.116,1.672,.103,.496,paint,4,k*.052,0,k*.021);
       pod(k*1.625,.102,.079,.332,.117,.471,paint);
       box(k*.862,.096,.363,1.614,.113,.088,dark,4,k*.052,0,k*.021);
       smallPart(k*1.424,.081,.087,.118,.129,.479,small?pearl:paint,4,k*.052);
       smallPart(k*.864,.013,-.119,1.221,.031,.032,brass,4,k*.052);
       smallPart(k*.356,-.166,.247,.041,.487,.044,paint,4,0,0,k*.52);
       smallPart(k*.356,-.166,-.046,.038,.549,.046,paint,4,0,.681,k*.52);
       drum(k*.476,-.377,.239,.232,.095,.232,dark,0,HPI);
       drum(k*.476,-.377,.239,.112,.119,.112,steel,0,HPI);
       pod(k*.467,-.291,.22,.147,.154,.402,paint);
       smallPart(k*.182,.015,-.144,.021,.058,.844,small?pearl:gold);
       for(let j=-2;j<=2;j++)smallPart(k*.19,.081,j*.119-.021,.022,.087,.072,0x9fbed0);
       const wire=l*b.step+3.866-(h+.139*s);
       q.f(o,k*1.133*s,h+.139*s+wire/2,.116*s,.012,wire,.012,steel)
     }
     for(let k of small?[0]:[-1,0,1]){
       const u=k*.801,v=k?-.038:.014,w=k?.556:.888;
       drum(u,v,w-.153,.329,.364,.329,dark);
       drum(u,v,w-.011,.349,.116,.349,paint);
       drum(u,v,w+.073,.279,.097,.279,iron);
       for(let j=0;j<8;j++){
         const r=j*PI/4;
         smallPart(u+.127*sin(r),v+.127*cos(r),w+.116,.056,.144,.095,steel,5,0,0,-r)
       }
       const r=.198+.565*k;
       box(u,v,w+.177,.074,.759,.047,0xd2d3ce,5,0,0,r);
       for(let i of [-1,1])smallPart(u-.361*i*sin(r),v+.361*i*cos(r),w+.179,.073,.071,.049,gold,4,0,0,r);
       pod(u,v,w+.217,.155,.143,.158,steel)
     }
   }
   function arrivals(l,s){
     const y=base(l),a=s===1?0:PI;
     // Stair enclosure doubles as the propeller wall opposite the lifts.
     const d=local(b,X,s*15.986,a),{f,round}=d;
     const o=d.p(l,'wallInner',0,y+1.922,0,5.151,3.825,.195,iron);
     f(o,0,y+1.932,.107,5.054,3.761,.043,0xffffff,585);
     f(o,0,y+.086,.134,5.132,.159,.072,iron);
     round(o,0,y+1.95,.161,1.129,.063,1.129,0x483632,5,0,HPI);
     for(let i=0;i<3;i++){
       const t=TAU*i/3,blade=(h,r,w,c,z=.217)=>f(o,-sin(t)*h,y+1.95+cos(t)*h,z,w,r,.072,c,4,0,0,t);
       blade(-.734,1.232,.17,0x936034);
       blade(-.91,.793,.116,0xd09654,.256);
       blade(-1.332,.177,.163,0xa3282a,.243);
       blade(-1.231,.031,.169,pearl,.259)
     }
     round(o,0,y+1.95,.285,.456,.152,.456,iron,5,0,HPI);
     round(o,0,y+1.95,.376,.249,.049,.25,brass,5,0,HPI);
     for(let i=0;i<6;i++)round(o,.174*sin(i*PI/3),y+1.95+.174*cos(i*PI/3),.378,.033,.029,.033,steel,5,0,HPI);
     for(let k of [-1,1]){
       f(o,k*2.493,y+1.931,.149,.037,3.751,.052,iron);
       for(let u of [.683,1.674]){
         round(o,k*u,y+3.665,.321,.169,.272,.169,iron);
         round(o,k*u,y+3.522,.321,.158,.022,.158,white,7)
       }
     }
     // A walkable centre opening, flanked by curved sidelights.
     const door=local(b,X,s*17.94,a),width=3.028,rise=3.049,foot=.178;
     const head=door.p(l,'trim',0,y+3.64,0,9.984,.494,.243,pearl);
     const arch=door.f;
     for(const k of [-1,1]){
       const side=door.p(l,'wallInner',k*4.027,y+1.704,0,1.955,3.403,.231,0xd9d6c9);
       arch(side,k*4.027,y+.069,0,1.954,.128,.262,iron);
       const pane=door.clear(l,'wallInner',k*1.98,y+1.557,0,1.956,3.099,.048,30);
       for(let j=0;j<3;j++){
         const u=1.005+.958*j,h=foot+rise*sqrt(1-u*u/(width*width));
         arch(pane,k*u,y+h*.5,0,.067,h,.091,iron,5)
       }
       arch(pane,k*1.965,y+.069,0,1.973,.097,.104,iron);
       arch(pane,k*1.9,y+1.236,0,1.792,.176,.053,0xaea999);
       arch(pane,k*1.556,y+1.243,.039,.667,.175,.014,0xffffff,544);
       arch(pane,k*1.03,y+1.245,.091,.044,.646,.045,steel,5)
     }
     const n=24;
     for(let i=0;i<n;i++){
       const t=(i+.5)*PI/n,u=cos(t)*width,v=foot+sin(t)*rise;
       const v0=foot+sin(PI*(i+(i<n/2?1:0))/n)*rise;
       arch(head,u,y+v,0,.421,.214,.313,iron,5,0,0,t+HPI);
       const dh=3.41-v0+.098;
       arch(head,u,y+3.41-dh*.5,0,2*width*sin(t)*sin(PI/(2*n))+.024,dh,.219,0xd9d6c9)
     }
     arch(head,0,y+3.181,.182,.847,.331,.115,0x194130);
     arch(head,0,y+3.181,.244,.763,.267,.024,0x11a968,7);
     arch(head,0,y+3.175,.261,.346,.044,.019,pearl,7);
     for(let k of [-1,1])arch(head,-.145,y+3.175+k*.043,.262,.149,.043,.021,pearl,7,0,0,k*.68);
     const baseTile=tile(l,X,s*19.55);
     if(!baseTile)return;
     const paint=(x,z,w,d,c,r=0)=>arch(baseTile,x,y+.033,z,w,.013,d,c,4,r);
     for(let i=-6;i<=6;i++)paint(i*.521,-.772,.235,1.035,pearl);
     for(let i=-15;i<=15;i++)paint(i*.269,.683,.097,.055,white);
     for(let k of [-1,1]){
       for(let j=0;j<4;j++)paint(k*.687,1.123+j*.724,1.477,.12,0xffcb6a,-k*.316);
       paint(k*2.548,2.192,.052,3.099,pearl);
       for(let j=0;j<3;j++)paint(k*3.546,2.156+j*.681,1.812,.09,0xffcb6a,-k*.286)
     }
     const cap=tile(l+1,X,s*19.38);
     if(cap){
       arch(cap,0,y+3.57,2.078,10.065,.184,3.953,0xeae5d9);
       for(let j=-3;j<=3;j++)door.round(cap,j*1.46,y+3.451,2.069,.183,.042,.183,white,7)
     }
   }
   function pantry(l,s){
     const y=base(l),q=local(b,-31.634,s*21.864,HPI),{f,p,round}=q;
     const dark=0x333a3d,open=0x202427,wall=p(l,'wallInner',0,y+1.858,0,7.684,3.704,.505,dark);
     const baseCab=p(l,'wallInner',0,y+.492,.509,7.637,.963,.562,open);
     f(baseCab,0,y+.981,.491,7.733,.088,.715,0xbfb9ac);
     for(let i=-4;i<=4;i++){
       f(baseCab,i*.843,y+.524,.794,.818,.858,.047,dark);
       f(baseCab,i*.843,y+.817,.838,.374,.03,.054,iron)
     }
     const u=.289*s;
     f(wall,u,y+1.785,.283,3.869,1.531,.045,0xffffff,588);
     for(const k of [-1,1]){
       f(wall,u+1.98*k,y+1.837,.517,.105,1.679,.551,dark);
       f(wall,u+1.158*k,y+3.165,.479,2.3,1.115,.417,dark)
     }
     for(let j=0;j<3;j++){
       const h=y+1.532+j*.51;
       f(wall,u,h,.501,3.884,.043,.491,open);
       f(wall,u,h-.033,.702,3.838,.023,.047,white,7)
     }
     f(wall,u,y+2.981,.691,2.313,.277,.071,open);
     f(wall,u,y+2.981,.736,2.228,.215,.037,white,7);
     // Microwave stack at the far end, stainless dispenser by the entrance.
     const ovens=-2.75*s;
     f(wall,ovens,y+1.84,.509,1.914,2.116,.487,open);
     for(let j=0;j<3;j++){
       const h=y+1.278+j*.526;
       f(wall,ovens,h,.739,1.454,.451,.259,pearl,5);
       f(wall,ovens-.128,h,.883,1.103,.348,.036,0x222733);
       f(wall,ovens-.13,h+.043,.908,.945,.038,.019,0x46474b);
       f(wall,ovens+.563,h+.092,.891,.183,.099,.049,iron);
       f(wall,ovens+.563,h+.092,.92,.128,.02,.017,jade,7);
       round(wall,ovens+.563,h-.051,.911,.106,.066,.106,steel,5,0,HPI)
     }
     const v=2.938*s;
     f(wall,v,y+1.342,.505,1.036,2.61,.516,open);
     f(baseCab,v,y+.891,.85,.622,1.746,.393,steel,5);
     f(baseCab,v,y+1.231,1.054,.511,.519,.033,iron);
     f(baseCab,v,y+1.324,1.092,.059,.272,.091,steel,5);
     for(const k of [-1,1])round(baseCab,v+k*.098,y+1.582,1.057,.078,.049,.078,k===1?jade:0xf87942,7,0,HPI);
     // A free-standing island leaves two parallel routes to the workroom.
     const island=local(b,-27.806,s*21.809,HPI);
     const counter=island.p(l,'wallInner',0,y+.538,0,3.27,1.016,1.126,dark);
     island.f(counter,0,y+1.092,0,3.402,.103,1.226,0xd9d2bf,48);
     island.f(counter,-.813,y+1.149,.116,.896,.032,.494,steel,5);
     island.f(counter,-.813,y+1.164,.116,.852,.03,.446,open);
     island.round(counter,-.813,y+1.336,-.216,.046,.393,.046,steel,5);
     island.f(counter,-.813,y+1.536,-.061,.046,.046,.356,steel,5);
     island.round(counter,-.813,y+1.471,.103,.046,.169,.046,steel,5);
     for(let k of [-1,1]){
       const stool=island.p(l,'bench',.837*k,y+.706,1.144,.473,.092,.456,oak,51);
       island.round(stool,.837*k,y+.389,1.144,.081,.639,.081,iron,5);
       island.round(stool,.837*k,y+.071,1.144,.349,.076,.349,iron,5);
       island.f(stool,.837*k,y+.928,1.359,.442,.376,.061,oak,51)
     }
     for(let k=0;k<5;k++){
       const u=.526+k*.177,v=.119*sin(k*2.2);
       island.round(counter,u,y+1.242,v,.135,.198,.135,k%2?pearl:oak);
       island.round(counter,u,y+1.343,v,.124,.013,.124,k%2?blue:iron)
     }
     const wallArt=local(b,-27.845,16.282*s,s>0?0:PI);
     const panel=wallArt.p(l,'wallInner',0,y+1.934,0,5.284,3.801,.124,0xffffff,556);
     wallArt.f(panel,0,y+2.232,.121,3.898,1.818,.095,iron);
     wallArt.f(panel,0,y+2.232,.183,3.829,1.745,.049,0xffffff,587);
     const garden=local(b,-27.845,25.837*s,s>0?PI:0);
     const planter=garden.p(l,'wallInner',0,y+1.917,0,5.536,3.806,.232,open);
     garden.f(planter,0,y+2.131,.162,5.413,2.919,.093,0xffffff,586);
     garden.f(planter,0,y+.641,.274,5.437,.125,.439,iron);
     const leaves=detail(planter,garden,y,16);
     for(let i=0;i<56;i++){
       const t=i*2.417,u=i%8*.674-2.353+.105*sin(t),h=1.074+floor(i/8)*.369+.126*cos(t);
       leaves(u,h,.254,.217,.528,.163,i%3?0x5d913f:0x82a744,4,0,.284,sin(t),true)
     }
     for(let k=-2;k<=2;k++){
       garden.f(planter,k*1.073,y+3.614,.389,.966,.06,.116,white,7);
       garden.f(planter,k*1.073,y+.341,.24,.963,.547,.295,pearl)
     }
     lamp(l,-27.824,s*21.833,4.165,HPI);
     lamp(l,-30.215,s*21.833,4.165,HPI)
   }
   function runway(l,s){
     const y=base(l),d=local(b,-13.848,s*21.812);
     for(let j=0;j<8;j++){
       const x=1.927+j*3.864,o=tile(l,x-13.848,s*21.812);
       if(!o)continue;
       for(let k of [-1,1]){
         d.f(o,x,y+.029,k*.456,3.864,.011,.025,pearl);
         d.f(o,x+k*.779,y+.032,0,.594,.011,.051,0xffbc42)
       }
       if(j%2===0)for(let k=-1;k<=1;k++)d.f(o,x,y+.033,k*.181,.582,.013,.062,pearl)
     }
   }
   // Each upper level has two rings of workbenches, one on each side
   // of the meeting rooms. The east stair landings remain open.
   for(let l=1;l<5;l++){
     const y=base(l),accent=[0,0x4f7274,0x485961,0x516772,0x8a664f][l],title='D4 · '+(l+1)+'F ';
     for(let s of [-1,1]){
       ceiling(l,s);
       arrivals(l,s);
       pantry(l,s);
       runway(l,s);
       for(let j=0;j<(s<0?4:5);j++)meeting(l,-9.9+6.32*j,s,6.186,j);
       for(let j=0;j<2;j++)meeting(l,s*(3.394+6.821*j),s,6.685,j+1,true);
       const outer=[-28.042,-23.722,-19.384,-15.223,-10.716,-6.213,-1.777,2.213,6.557,10.934,15.053,19.691,24.071,28.412];
       for(const [i,x] of outer.entries()){
         if(s<0&&i===10)continue;
         const name=s>0&&i===3?title+'美术工位':s<0&&i===9?title+'协作工位':'';
         workIsland(b,l,x,s*32.448,-s*HPI,name,accent);
         if(i===0||i===4||i===8||i===12)purifier(l,x,s*29.332,s>0?PI:0)
       }
       for(let i=0;i<6;i++){
         const x=-8.875+4.836*i;
         const name=l===1&&s>0&&i===0?'D4 · 双屏工位':'';
         workIsland(b,l,x,s*18.429,HPI,name,accent)
       }
       workIsland(b,l,-17.95,s*3.261,HPI,s>0?title+'设计工位':'',accent);
       for(let j=0;j<30;j++)blind(l,(j-14.5)*1.892,s*35.784,s>0?PI:0,j);
       for(let j=0;j<7;j++)blind(l,-12.098,s*(.941+j*1.891),-HPI,j);
       for(let j=0;j<6;j++)blind(l,31.784,s*(17.401+j*1.894),-HPI,j);
       for(let j=0;j<18;j++)blind(l,-10.538+j*1.892,s*15.468,s>0?0:PI,j);
       for(let x of [-8.99,6.141]){
         planter(l,x,s*28.452,6.286,l+(s>0?2:1));
         airplane(l,x-1.76,s*28.452,-HPI+.131*s);
         airplane(l,x+2.19,s*28.481,-HPI-.214*s,true)
       }
       seat(b,l,-27.813,16.831*s,s>0?0:PI,s<0?title+'西窗长椅':null,false,oak);
       plant(b,l,30.622,s*26.516,y,1.343);
       printer(b,l,-12.916,s*8.073,-HPI,accent)
     }
     planter(l,-22.315,0,9.622,1,HPI);
     airplane(l,-22.315,2.122,.078);
     airplane(l,-22.315,-2.301,PI-.196,true);
     purifier(l,-17.242,6.612,0);
     teaWall(b,l,-12.626,-3.69,-HPI,accent)
   }
 }
 return {decks,stairs,progress,install,finish,draw}
})();


// Original, hand-drawn materials. No real screen contents or photographic textures.
function d4OfficeSkin(id,g){
 if((id<552||id>556)&&(id<585||id>589))return false;
 g.save();
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const stroke=(x,y,w,h,c)=>{g.strokeStyle=c;g.lineWidth=3;g.strokeRect(x,y,w,h)};
 let seed=id*113;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 if(id>=585)officeMural(id,g,rand,rect);
 else if(id===552){
   rect(0,0,512,512,'#b09576');
   for(let j=0;j<16;j++)for(let i=-1;i<2;i++){
     const x=256*i+((j*103)%256),y=j*32;
     rect(x+.6,y+.6,255,31,['#ebd5bb','#e1c4a0','#e6ceb1','#dec29d','#e5caaa'][floor(rand()*5)]);
     for(let k=0;k<26;k++)rect(x+rand()*112,y+rand()*31,rand()*141,.54+rand()*.88,k%2?'#a978521c':'#fffccd27')
   }
 }else if(id===553){
   rect(0,0,512,512,'#c8c5bb');
   for(let i=0;i<256;i++)rect(i*2,0,1,512,i%2?'#b4b1a8':'#e5dbca');
   for(let n=0;n<640;n++)rect(floor(rand()*256)*2,rand()*512,1+rand()*6,5+rand()*60,
     ['#9b9c954a','#b0b4ad59','#fff6e961','#a09c9a54','#efc78973'][n%5]);
   for(let i=0;i<2;i++)for(let j=0;j<2;j++)stroke(i*256,j*256,256,256,'#a3a29e27')
 }else if(id===554){
   rect(0,0,512,512,'#f6f2e6');
   rect(92,92,328,328,'#646567');
   for(let j=0;j<37;j++)rect(95+8.84*j,93,3.8,325,'#e7e5d9');
   for(let j=0;j<5;j++)rect(93,92+81*j,326,4,'#c2bdb6');
   stroke(89,89,334,334,'#b5afa6');
   g.translate(256,256);
   for(let k=0;k<4;k++){
     g.rotate(HPI);
     rect(-161,-234,322,48,'#3b4041');rect(-158,-227,316,27,'#d7d3ca');
     rect(-156,-201,312,7,'#a8aba5');rect(167,-219,12,12,'#b9b9ac')
   }
   rect(181,-218,12,6,'#37c984')
 }else if(id===555){
   rect(0,0,512,512,'#162539');rect(0,0,512,39,'#30435c');
   for(let j=0;j<9;j++)rect(12+j*42,17,24,7,j===1?'#f4cd78':'#b6c3c8');
   rect(11,49,366,374,'#76beec');
   g.fillStyle='#f9d687';g.beginPath();g.arc(266,148,59,0,TAU);g.fill();
   for(let k=0;k<3;k++)for(let j=0;j<13;j++){
     let h=33+rand()*123;
     rect(12+28*j,369+k*23-h,28,h+7,['#5787a9','#31657a','#164359'][k])
   }
   rect(11,409,366,15,'#f6b852');
   for(let j=0;j<15;j++)rect(390,57+j*24,48+rand()*62,10,j%3?'#bec7ce':'#54cdca');
   for(let i=0;i<12;i++)rect(12+i*41,453,28,36,['#fff4d3','#5ca09e','#507492','#efbb62'][i%4])
 }else{
   rect(0,0,512,512,'#dfd0bb');
   for(let i=0;i<260;i++)rect(rand()*512,0,rand()*2+.6,512,i%3?'#fff3d72c':'#ac7e5026');
   for(let i=0;i<6;i++)rect(i*85.33,0,2,512,'#b49473')
 }
 g.restore();return true
}
function officeMural(id,g,rand,rect){
 const disk=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
 const ring=(x,y,r,c,k=3)=>{g.strokeStyle=c;g.lineWidth=k;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()};
 if(id===585){
   rect(0,0,512,512,'#bc8e62');
   for(let i=0;i<740;i++)rect(rand()*512,rand()*217,rand()*2+.36,295+rand()*217,i%3?'#edbb8527':'#74533535');
   for(let k=1;k<=8;k++)rect(k*57,0,1.4,512,'#7b573d85');
   for(let k=1;k<=4;k++)rect(0,102*k,512,1.24,'#734c344f');
   for(let x of [79,205,302,433]){
     const glow=g.createRadialGradient(x,126,3,x,157,147);
     glow.addColorStop(0,'#fff1bbdc');glow.addColorStop(.37,'#ffd39a87');glow.addColorStop(1,'#ffda8c00');
     rect(0,0,512,512,glow)
   }
   g.save();g.translate(256,253);g.scale(.756,1);
   g.shadowColor='#532d1ed1';g.shadowBlur=2;g.shadowOffsetX=1;g.shadowOffsetY=3;
   const iron='#332620',bronze='#58402b';
   ring(0,0,192,iron,5);ring(0,0,172,bronze,4);
   for(let i=0;i<36;i++){
     g.rotate(TAU/36);
     rect(-1.4,-192,2.8,19,iron);
     if(!(i%3))disk(0,-181,3.3,'#c19966')
   }
   g.font='900 31px Arial';g.textAlign='center';g.textBaseline='middle';g.fillStyle=iron;
   for(const [word,k] of [['G A M E S',1],['L E G O U',-1]]){
     for(let j=0;j<word.length;j+=2){
       g.save();
       g.rotate(k>0?(j-4)*.293:[1.204,.702,.211,-.423,-1.062][j/2]);g.fillText(word[j],0,-k*137);g.restore()
     }
   }
   for(const s of [-1,1]){
     disk(s*134,12,6.8,iron);
     ring(s*134,12,10.6,bronze,1.7)
   }
   disk(0,0,78,iron);ring(0,0,76,'#765945',3);ring(0,0,70,'#ab8160',1.5);
   g.restore()
 }else if(id===586){
   // A botanical mosaic. Several hundred leaves use one opaque wall face.
   rect(0,0,512,512,'#2b4824');
   g.save();g.scale(.84,1);
   for(let j=0;j<845;j++){
     const x=rand()*635-14,y=rand()*537-13,a=rand()*TAU,t=rand()*18+21;
     g.save();g.translate(x,y);g.rotate(a);
     const i=clamp(floor((sin(x*.017)+cos(y*.029))*.84+rand()*2.3+1),0,4);
     for(let k of [-1,1]){
       g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(k*t*.78,-t*.63,0,-t*1.54);
       g.fillStyle=(k<0?['#195546','#367347','#50954a','#85aa42','#b3c944']:['#143c2d','#275433','#3f7436','#628832','#97ae48'])[i];g.fill()
     }
     g.restore()
   }
   g.restore()
 }else if(id===587){
   rect(0,0,512,512,'#f3e5cc');
   for(let i=0;i<28;i++){
     rect(0,18*i,512,.9,'#62564635');
     rect(18*i,0,.9,512,'#62564635')
   }
   // Side elevation and construction lines of an early monoplane.
   const ink='#5e574a';
   const line=(x,y,u,v,w=2)=>{
     g.strokeStyle=ink;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
   };
   const path=(...pts)=>{
     g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
     g.closePath();g.fillStyle=ink;g.fill()
   };
   g.save();g.translate(253,252);g.rotate(-.223);
   path(-165,-31,7,-37,184,6,208,16,119,17,-125,38,-166,23);
   path(130,8,202,-61,215,-54,208,15);
   path(-93,-9,-121,-54,-94,-76,-24,-76,-1,-19);
   path(-132,-54,-96,-168,-72,-175,24,-72,45,-46);
   path(-132,-40,63,124,112,108,-21,-43);
   for(let s of [-1,1]){
     line(-109,7,-121+s*21,112,5);line(-25,7,-121+s*21,112,3);
     disk(-121+s*21,112,16,ink);disk(-121+s*21,112,6,'#ccb88f');
     line(-180,0,-173+s*21,113*s,7)
   }
   for(let j=0;j<7;j++)rect(-87+j*22,-24+j,10,14,'#e8dbc1');
   rect(-185,-17,19,31,ink);line(114,-3,221,15,10);g.restore();
   line(36,459,476,459,1.5);line(443,433,443,486,1.5);
   for(let j=0;j<28;j++)line(36+j*14,459,36+j*14,j%4?465:474,1)
 }else if(id===589){
   // One textured drawer pedestal replaces six separate face and pull boxes.
   rect(0,0,512,512,'#664b36');
   for(let j=0;j<3;j++){
     const y=j*171;
     const varnish=g.createLinearGradient(0,y,0,y+171);
     varnish.addColorStop(0,'#daa778');varnish.addColorStop(.6,'#c89367');varnish.addColorStop(1,'#bb8259');
     rect(2,y+2,508,162,varnish);
     for(let k=0;k<95;k++)rect(rand()*421,y+rand()*159,rand()*131+35,1+rand()*2,k%2?'#8b502622':'#f4d0a623');
     rect(2,y+3,508,4,'#efc893');rect(3,y+158,506,7,'#8b573e');
     rect(159,y+27,194,34,'#86583e');rect(162,y+26,188,26,'#2a2e32');
     rect(168,y+27,176,4,'#787775');
     for(const x of [173,338])disk(x,y+38,3.8,'#a1a09a')
   }
 }else{
   rect(0,0,512,512,'#e66b34');
   const packages=['#f3d98d','#e5a14f','#c53732','#bde1d0','#fcf1d8','#519786','#4b6d9a'];
   for(let j=0;j<3;j++){
     const y=j*171;
     const glow=g.createLinearGradient(0,y,0,y+171);
     glow.addColorStop(0,'#fff4c8d6');glow.addColorStop(.3,'#ffc47b36');glow.addColorStop(.99,'#56250738');
     rect(0,y,512,171,glow);
     for(let k=0;k<4;k++){
       let u=k*127+rand()*34+8;
       for(let p=0;p<3;p++){
         const x=u+p*27,h=56+floor(rand()*54),top=y+164-h;
         const jar=(p+j)%3===0;
         rect(x,top,25,h,packages[(k+j+p+3*j)%7]);rect(x+2,top,3,h,'#ffffff4c');
         rect(x+22,top,3,h,'#38272530');
         if(jar)rect(x+3,top-6,19,9,'#664336');
         rect(x+1,top+h*.239,23,h*.4,'#fff1cf');
         rect(x+4,top+h*.371,17,3,'#54382b');rect(x+6,top+h*.452,13,2,'#ca6546')
       }
     }
     rect(0,y+164,512,7,'#462c20')
   }
 }
}
