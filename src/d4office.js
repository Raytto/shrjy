// D4. The west arcade opens onto two return stairs. Its two lift banks
// deliberately do not share stops with the existing east reception lift.
const D4Office=(()=>{
 const iron=0x25282f,brass=0xc7924a,birch=0xeac18d,oak=0xad744b,pearl=0xf2eee2,steel=0x9da5ab,
       gold=0xffbb28,white=0xffefd3,blue=0x1a7890,teal=0x218875,jade=0x7bffd5;
 const X=-19.7,start=9.14,turn=13.34,end=15.86,edge=2.56,span=1.2;
 function decks(b,l,plates,c){
   const sheet=(x0,z0,x1,z1)=>plates(b,l,x0,z0,x1,z1,10.5,l*b.step,c);
   sheet(-32.4,-36.4,X-edge,36.4);
   sheet(X+edge,-36.4,-11.6,36.4);
   sheet(X-edge,-36.4,X+edge,-end);
   sheet(X-edge,end,X+edge,36.4);
   sheet(X-edge,-start,X+edge,start)
 }
 function stairs(b,local,lift,flatNumber){
   const H=b.step,rise=H*.5,run=turn-start;
   b.westStairs=[];
   for(const side of [-1,1]){
     const bank=side<0?1:2,front=side>0?PI:0,theme=side>0?teal:blue;
     const at=(l,t,x,y,z,w,h,d,c=iron,id=4)=>blockAt(b,l,t,X+x,y,side*z,w,h,d,c,id);
     const trim=(o,x,y,z,w,h,d,c,id=4)=>band(b,o,X+x,y,side*z,w,h,d,c,id);
     const slope=(o,x,y,z,Y,Z,w,c,id=4)=>longBeam(b,o,X+x,y,side*z,X+x,Y,side*Z,w,c,id);
     const levels=[];
     b.westStairs.push({side,levels});
     for(let l=0;l<5;l++){
       const y=l*H,m=y+rise;
       if(l<4){
         const half=at(l,'floor',0,m-.114,(turn+end)/2,edge*2,.228,end-turn+.006,0xb7afa3,48);
         const back=at(l,'wallInner',0,m+1.605,end-.074,edge*2,3.205,.148,theme);
         const panel=local(b,X,side*(end-.155),front);
         const steps=[];
         levels.push({half,back,steps});
         for(let k=-11;k<=11;k++)trim(back,k*.217,m+1.565,end-.176,.123,3.12,.061,k%2?oak:birch,51);
         panel.f(back,0,m+1.593,.093,3.993,1.038,.124,iron);
         panel.f(back,0,m+2.124,.113,3.99,.044,.162,white,7);
         for(const dir of [-1,1]){
           const u=-dir*side;
           flatNumber(panel,back,(l+(dir===1?2:1))+'F',u*1.255,m+1.601,.17,.495,dir===1?jade:gold);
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
         // The ground-floor underside is closed off at the return flight.
         if(!l){
           const o=at(l,'wallInner',span,1.003,(turn+start)/2,2.376,2.006,run,0xc99a70,51);
           trim(o,span,2.044,(turn+start)/2,2.402,.109,run,iron);
           const frame=local(b,X+span,side*(start-.057),front);
           frame.f(o,0,1.44,0,2.129,.628,.137,0xffffff,544);
           // Direction pointer wraps round the corner into the clear aisle.
           for(let s of [-1,1])frame.f(o,-side*.368,.793+s*.109,.094,.419,.071,.052,white,7,0,0,s*side*.61);
           frame.f(o,0,.793,.094,.948,.071,.052,white,7);
           for(let j=-1;j<=1;j++)trim(o,span+j*.646,.173,start-.042,.556,.056,.141,white,7)
         }
       }
       if(l)for(const s of [-1,1]){
         const guard=at(l,'trim',s*2.496,y+.48,(start+end)/2,.11,.96,end-start,0x718e92,6);
         trim(guard,s*2.496,y+1.004,(start+end)/2,.152,.09,end-start,oak,51);
         trim(guard,s*2.496,y+.936,(start+end)/2,.132,.034,end-start,white,7)
       }
       if(l===4){
         const guard=at(l,'trim',-span,y+.48,start,2.41,.96,.127,0x718e92,6);
         trim(guard,-span,y+1.004,start,2.41,.09,.143,oak,51)
       }
       const gate=local(b,X,side*(start-.453),front);
       const sign=gate.p(l,'trim',0,y+2.903,0,4.985,.71,.127,iron);
       gate.f(sign,0,y+2.541,0,4.972,.042,.138,white,7);
       for(const s of [-1,1])gate.f(sign,s*1.967,y+3.575,0,.038,.677,.048,iron);
       if(!l){
         gate.f(sign,side*span,y+2.912,.08,1.924,.567,.04,0xffffff,200);
         gate.f(sign,-side*.95,y+2.912,.08,1.632,.567,.04,0xffffff,201);
         flatNumber(gate,sign,'1F',-side*2.082,y+2.901,.094,.336)
       }else{
         gate.f(sign,0,y+2.912,.08,1.848,.559,.04,0xffffff,200);
         for(let dir of [-1,1]){
           const u=dir*side*1.719,c=dir>0?jade:gold;
           if(l===4&&dir>0){
             gate.f(sign,u,y+2.912,.08,1.296,.472,.04,0xffffff,201);
             continue
           }
           flatNumber(gate,sign,(l+1+dir)+'F',u+.149,y+2.911,.095,.353,c);
           gate.f(sign,u-.354,y+2.913,.091,.051,.392,.04,c,7);
           for(let k of [-1,1])gate.f(sign,u-.354+k*.056,y+2.911+dir*.121,.091,.197,.05,.041,c,7,0,0,-k*dir*.861)
         }
       }
       // Twin side aisles lead past the landing to a genuine selectable shaft.
       const z=22.145,f=local(b,X,z*side,front);
       const spine=f.p(l,'core',0,y+H*.5,-1.741,4.326,H,2.901,0x414046);
       for(const k of [-1,1]){
         f.p(l,'wallInner',k*1.691,y+H*.5,-.134,1.062,H,.419,birch,51);
         f.f(spine,k*2.153,y+1.139,-1.604,.101,2.218,2.947,oak,51);
         f.f(spine,k*2.091,y+1.949,.088,.059,3.894,.047,white,7);
         for(let i=-2;i<=2;i++)f.f(spine,k*1.66+i*.149,y+1.936,.097,.057,3.842,.047,oak,51)
       }
       f.f(spine,0,y+3.193,-.112,3.053,1.324,.482,iron);
       f.f(spine,0,y+3.175,.169,2.334,.681,.094,0xffffff,544);
       f.f(spine,0,y+2.692,.184,3.196,.051,.141,white,7);
       const dest=z*side-1.576*side;
       const deck=b.all.find(o=>o.type==='floor'&&o.l===l&&abs(o.y+o.h/2-y)<.063&&
         abs(o.x-b.x-X)<=o.w/2&&abs(o.z-b.z-dest)<=o.d/2);
       lift(b,l,X,z*side,front,deck,['共享办公区','创意工作室','程序组','产品组','园景书吧'][l],y,false,bank)
     }
   }
 }
 // Convert both approaches to the existing east stair hint's frame.
 function progress(b,p){
   if(!b||!b.westStairs)return;
   const x=p.x-b.x-X,z=p.z-b.z,d=abs(z);
   if(abs(x)>2.47||d<start||d>end)return;
   const l=floor(p.y/b.step),side=z<0?-1:1;
   return {level:b.westStairs[side>0?1:0].levels[l],x:25.81+start-d,v:-x,vx:-side*p.vz,ahead:side*cos(p.a),left:side>0}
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
   if(l){
     panel(-31.99,-36.055,31.99,-4.3,y-.245,0x44454a,4);
     panel(-31.99,4.3,31.99,36.055,y-.245,0x44454a,4);
     if(l>1)panel(-31.99,-4.3,-11.99,4.3,y-.245,0x44454a,4)
   }
   if(l>1)return;
   const x0=l?-31.98:-29.85,x1=l?31.99:29.87,z1=l?36.05:34.005,h=l?y+.009:.047;
   for(let s of [-1,1]){
     const layer=(x0,v,x1,z,c,id)=>panel(x0,s===1?v:-z,x1,s===1?z:-v,h,c,id);
     if(l){
       layer(x0,0,-22.315,7.352,0xf5efe5,553);
       layer(-22.315,0,-11.96,7.352,0xfffefa,552);
       layer(x0,7.352,-11.96,15.37,0xf5efe5,553)
     }else layer(x0,4.19,-13.565,17.46,0xf5efe5,553);
     layer(x0,l?15.37:17.46,x1,25.18,0xfff8ec,553);
     layer(x0,25.18,x1,z1,0xfffefa,552)
   }
 }
 function install(b,local,workIsland,seat,plant,printer,teaWall){
   // Architectural fittings use the same owner as the slab or wall under
   // them. Only the narrow glass, tables, cupboards and pots obstruct play.
   const slab=b.all.filter(o=>o.type==='floor'&&abs(o.y+o.h*.5-o.l*b.step)<.06);
   const tile=(l,x,z)=>slab.find(o=>o.l===l&&abs(o.x-b.x-x)<=o.w*.5&&abs(o.z-b.z-z)<=o.d*.5);
   const base=l=>l?l*b.step:.038;
   function lamp(l,x,z,len,a=0){
     const o=tile(l+1,x,z);if(!o)return;
     const h=l*b.step+3.16,f=local(b,x,z,a).f;
     f(o,0,h,0,len,.097,.174,iron);
     f(o,0,h-.055,0,len-.034,.056,.166,white,7);
     f(o,0,h-.204,0,len*.814,.049,.144,oak,51);
     for(let s of [-1,1]){
       f(o,s*len*.324,h+.363,0,.017,.676,.017,iron);
       f(o,s*len*.319,h-.127,0,.021,.165,.021,gold)
     }
   }
   function cassette(l,x,z){
     const o=tile(l+1,x,z);if(!o)return;
     const f=local(b,x,z).f,y=l*b.step+3.451;
     f(o,0,y+.216,0,1.254,.412,1.254,steel,5);
     f(o,0,y-.014,0,1.385,.126,1.385,pearl);
     f(o,0,y-.079,0,1.342,.022,1.342,0xffffff,554);
     for(let s of [-1,1]){
       f(o,s*.671,y+.238,0,.057,.113,.921,iron);
       f(o,s*.311,y+.21,.998,.066,.069,.895,steel);
       f(o,s*.311,y+.314,1.414,.063,.258,.064,steel);
       f(o,s*.311,y+.21,1.354,.091,.091,.051,iron)
     }
   }
   function ceiling(l,s){
     const y=l*b.step;
     for(let j=-3;j<=3;j++){
       const x=j*8.15;
       const o=tile(l+1,x,s*25.28);
       if(!o)continue;
       const f=local(b,x,s*25.28).f;
       f(o,0,y+3.736,0,.237,.326,l?20.47:16.01,0x3b3b3e);
       f(o,.329,y+3.694,0,.052,.059,l?20.47:16.01,steel,5);
       f(o,.478,y+3.692,0,.081,.08,l?20.47:16.01,0x7f8587,5);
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
       if(l||s>0||x<18)for(let v of [28.84,31.66])lamp(l,x,s*v,5.17);
       if(s>0||x<14)lamp(l,x,s*23.15,3.57)
     }
     // West cafe and stair approaches, unbroken at head level.
     for(let x of [-28.54,-24.49,-15.212]){
       for(let v of [12.66,17.93])lamp(l,x,s*v,3.52,HPI)
     }
     lamp(l,-15.73,s*7.212,2.79,HPI);
     if(l){
       for(let x of [-29,-24,-18,-14])lamp(l,x,s*3.224,3.978,HPI);
       cassette(l,-20.13,s*2.964);
       const o=tile(l+1,-21.43,s*5.41);
       if(o){
         band(b,o,-21.43,y+3.675,s*5.41,19.859,.179,.216,iron);
         band(b,o,-21.43,y+3.663,s*5.761,19.871,.069,.069,steel,5)
       }
     }
   }
   function blind(l,x,z,a=0,k=0){
     const o=tile(l+1,x,z);if(!o)return;
     const d=local(b,x,z,a),f=d.f,y=l*b.step;
     const height=[2.45,2.712,2.243][k%3];
     f(o,0,y+3.534,0,1.852,.132,.104,0xdfd2b9);
     f(o,0,y+3.48-height*.5,.016,1.816,height,.021,0xffffff,543);
     f(o,0,y+3.483-height,.015,1.823,.047,.037,0xc3b796,5);
     f(o,.951,y+2.956,.069,.013,1.06,.013,0xe8dfcc)
   }
   function purifier(l,x,z,a=0){
     const d=local(b,x,z,a),{f,p,round}=d,y=base(l);
     const o=p(l,'wallInner',0,y+.407,0,.439,.796,.346,pearl);
     f(o,0,y+.044,.01,.418,.068,.32,iron);
     f(o,0,y+.809,0,.424,.037,.331,0xd4d7d1);
     f(o,0,y+.829,-.009,.373,.017,.253,iron);
     for(let k=-3;k<=3;k++)f(o,0,y+.841,k*.032,.371,.014,.009,steel);
     round(o,0,y+.626,.184,.143,.029,.143,iron,5,0,HPI);
     for(let k of [-1,1])f(o,k*.019,y+.623,.202,.019,.042,.011,jade,7);
     for(let k=0;k<7;k++)f(o,0,y+.127+k*.036,.175,.319,.014,.01,0x909894);
     for(let s of [-1,1])f(o,s*.221,y+.686,0,.018,.062,.152,steel)
   }
   function meeting(l,x,s,w,number,west=false){
     const y=base(l),h=3.732,near=s*(l?16.171:17.655),depth=l?5.911:4.426;
     const d=west?local(b,-31.765,x,HPI):local(b,x,near,s>0?0:PI),{p,f,clear}=d,U=w*.5;
     const wall=p(l,'wallInner',0,y+h/2,0,w,h,.142,0xffffff,556,0,w/3.31,1);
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
     const n=round(glassW/.188);
     for(let k=0;k<n;k++)d.round(glass,-U+glassW*(k+.5)/n,y+1.326,depth,.043,.049,.043,iron,4,0,HPI);
     const header=p(l,'trim',0,y+3.508,depth,w,.778,.195,0xd0c8b9);
     f(header,0,y+3.143,depth+.005,w,.086,.212,iron);
     const post=p(l,'wallInner',jamb,y+1.561,depth,jambW,3.136,.245,iron);
     f(post,jamb,y+1.573,depth+.131,.298,.211,.057,0x222c3e);
     f(post,jamb,y+1.573,depth+.164,.261,.177,.021,number%2?0xdc6b4b:teal);
     for(let k=0;k<3;k++)f(post,jamb-.038,y+1.61-k*.034,depth+.182,.129-k*.021,.012,.021,white,7);
     f(post,jamb-.313,y+1.143,depth+.111,.036,.591,.047,iron);
     // The open doorway is 1.29 m wide and has a curved timber reveal.
     for(let i=0;i<10;i++){
       const a=(i+.5)*PI/10;
       f(header,U-.708+cos(a)*.702,y+2.426+sin(a)*.69,depth+.034,.236,.076,.178,iron,5,0,0,a+HPI)
     }
     const v=depth*.526,desk=p(l,'wallInner',-.22,y+.712,v,w*.608,.121,1.416,birch,51);
     f(desk,-.22,y+.784,v,w*.49,.023,.149,iron);
     for(let k of [-1,1]){
       f(desk,-.22+k*w*.236,y+.348,v,.173,.64,1,iron);
       for(let i=-1;i<=1;i++){
         const u=i*1.163-.22,z=v+k*1.149;
         const chair=p(l,'bench',u,y+.442,z,.593,.114,.589,iron);
         f(chair,u,y+.225,z,.092,.398,.092,steel,5);
         f(chair,u,y+.081,z,.524,.056,.486,iron);
         f(chair,u,y+.772,z+.255*k,.582,.631,.076,0x343641,4,0,k*.123);
         f(chair,u,y+1.08,z+.289*k,.534,.057,.083,iron);
         for(let t of [-1,1])f(chair,u+t*.276,y+.671,z,.044,.052,.347,iron);
         if(i===k){
            f(desk,u,y+.796,v+k*.426,.471,.036,.274,steel);
            f(desk,u,y+.938,v+k*.283,.47,.291,.028,iron,4,0,-k*.138);
            f(desk,u,y+.941,v+k*.308,.433,.259,.017,0xffffff,555,k>0?0:PI,-.138)
         }else d.round(desk,u,y+.866,v+k*.416,.097,.184,.103,i?pearl:steel)
       }
     }
     if(!west)lamp(l,x-.22*s,near+s*v,3.655)
   }
   // A small grove of different leaf silhouettes. All foliage is part of
   // the planter so breaking one pot never leaves an orphaned plant.
   function planter(l,x,z,width,phase=0,angle=0){
     const y=base(l),{p,f,uv}=local(b,x,z,angle),o=p(l,'wallInner',0,y+.324,0,width,.644,1.28,oak,51);
     f(o,0,y+.647,0,width-.077,.063,1.222,0x625d4d,48);
     f(o,0,y+.096,0,width+.02,.174,1.309,iron);
     for(let s of [-1,1]){
       f(o,0,y+.659,s*.628,width+.036,.11,.092,birch,51);
       f(o,s*(width*.5-.028),y+.659,0,.098,.11,1.34,birch,51);
       f(o,0,y+.181,s*.642,width-.069,.023,.057,0xf5c479,7)
     }
     const leaf=(u,h,v,w,H,d,c,a=0,rx=0,rz=0)=>{
       const [X,Z]=uv(u,v);
       form(o,X,y+h,Z,w,H,d,c,4,angle+a,rx,rz,1,1,1,greens)
     };
     const n=ceil(width/.759);
     for(let k=0;k<n;k++){
       const u=width*((k+.5)/n-.5),v=.207*sin(k*13+phase),kind=(k*3+phase+4)%5;
       const colors=kind===1?[0x812439,0xc7354b,0xf17784]:kind===2?[0x315934,0x509944,0x9fbc59]:
         kind===3?[0x164937,0x277153,0x468b67]:[0x265f3c,0x5d9247,0x8ab363];
       const top=kind===0?1.712:kind===3?1.394:kind===4?1.185:.904;
       leaf(u,.681,v,.891,.208,.752,0x6c9038);
       f(o,u,y+(.667+top)*.5,v,.049,top-.647,.043,kind===0?0x9d7d55:0x427037);
       for(let i=0;i<8;i++){
         const a=TAU*(i/8+k*.31),r=i%2?.257:.149,h=top+.124*sin(a*3)+i*.014;
         const cx=u+sin(a)*r,cz=v+cos(a)*r,c=colors[(i+1)%3];
         const long=kind!==1&&kind!==2,tilt=long?.518+(i%3)*.119:.29+(i%3)*.214;
         leaf(cx,h,cz,long?.239:.173,.071,long?.783:.571,c,a,-tilt,i%2?.24:-.168);
         if(long&&!(i%2)){
           // Three thin lobes overlap around a central vein.
           for(let s of [-1,1])leaf(cx+s*cos(a)*.103,h+.015,cz-s*sin(a)*.103,.127,.063,.382,c,a+s*.337,-tilt*.767,.14*s);
           f(o,cx,y+h+.024,cz,.018,.019,.581,0x85a955,4,a,-tilt)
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
     const o=anchor(b,'trim',q.X,h,q.Z,(2.298*abs(sin(a))+3.458*abs(cos(a)))*s,.445*s,(3.458*abs(sin(a))+2.298*abs(cos(a)))*s,dark,l);
     const box=(u,v,w,W,H,D,c,id=4,r=0,rx=0,rz=0)=>q.f(o,u*s,h+v*s,w*s,W*s,H*s,D*s,c,id,r,rx,rz);
     const drum=(u,v,w,W,H,D,c,rx=HPI,rz=0)=>q.round(o,u*s,h+v*s,w*s,W*s,H*s,D*s,c,5,0,rx,rz);
     const pod=(u,v,w,W,H,D,c,rx=0)=>{
       const [xx,zz]=q.uv(u*s,w*s);
       form(o,xx,h+v*s,zz,W*s,H*s,D*s,c,4,a,rx,0,1,1,1,greens)
     };
     pod(0,0,-.063,.393,.461,2.079,dark,-.041);
     box(0,.026,-.861,.179,.208,.786,paint,4,0,.109);
     pod(0,.195,.328,.351,.231,.431,0x738d98);
     box(0,.174,.297,.029,.267,.386,dark);
     box(0,.068,-1.094,1.124,.059,.345,paint);
     box(0,.22,-1.101,.069,.372,.244,dark,4,0,-.341);
     box(0,.413,-1.151,.079,.041,.234,paint);
     for(let k of [-1,1]){
       box(k*.806,.084,.116,1.672,.103,.496,paint,4,k*.052,0,k*.021);
       pod(k*1.625,.102,.079,.332,.117,.471,paint);
       box(k*.862,.096,.363,1.614,.113,.088,dark,4,k*.052,0,k*.021);
       box(k*1.424,.081,.087,.118,.129,.479,small?pearl:paint,4,k*.052);
       box(k*.864,.013,-.119,1.221,.031,.032,brass,4,k*.052);
       box(k*.356,-.166,.247,.041,.487,.044,paint,4,0,0,k*.52);
       box(k*.356,-.166,-.046,.038,.549,.046,paint,4,0,.681,k*.52);
       drum(k*.476,-.377,.239,.232,.095,.232,dark,0,HPI);
       drum(k*.476,-.377,.239,.112,.119,.112,steel,0,HPI);
       pod(k*.467,-.291,.22,.147,.154,.402,paint);
       box(k*.182,.015,-.144,.021,.058,.844,small?pearl:gold);
       for(let j=-2;j<=2;j++)box(k*.19,.081,j*.119-.021,.022,.087,.072,0x9fbed0);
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
         box(u+.127*sin(r),v+.127*cos(r),w+.116,.056,.144,.095,steel,5,0,0,-r)
       }
       const r=.198+.565*k;
       box(u,v,w+.177,.074,.759,.047,0xd2d3ce,5,0,0,r);
       for(let i of [-1,1])box(u-.361*i*sin(r),v+.361*i*cos(r),w+.179,.073,.071,.049,gold,4,0,0,r);
       pod(u,v,w+.217,.155,.143,.158,steel)
     }
   }
   function column(l,x,z){
     const y=base(l),d=local(b,x,z),{p,f}=d;
     const o=p(l,'wallInner',0,y+1.876,0,.548,3.743,.524,0xd6d4cb);
     for(let k of [-1,1]){
       f(o,0,y+.076,k*.263,.556,.128,.039,iron);
       f(o,k*.241,y+1.866,0,.026,3.724,.563,iron);
       f(o,k*.946,y+3.559,0,1.539,.177,.251,iron);
       f(o,k*.967,y+3.065,0,1.812,.169,.138,iron,4,0,0,k*.511)
     }
   }
   for(let l=0;l<=1;l++){
     const y=base(l),accent=l?0x4a6267:0x43716a,title='D4 · '+(l+1)+'F ';
     for(let s of [-1,1]){
       const z=s*(l?31.208:30.457);
       ceiling(l,s);
       // Keep the exterior doors, the through-aisle and the parcel run clear.
       for(let [j,x] of [-12.424,-5.373,5.352,12.396].entries()){
         if(s<0&&j===3)continue;
         meeting(l,x,s,6.866,j)
       }
       for(const x of [-26.471,-20.942,-15.317,-9.882,-4.449,4.394,9.823,15.262,20.724,26.165]){
         if(s<0&&x>12)continue;
         const name=s>0&&x===-15.317?title+'美术工位':s<0&&x===9.823&&l?title+'协作工位':'';
         const a=s>0?-HPI:HPI;
         workIsland(b,l,x,z,a,name,accent);
         if(x===-9.882||x===4.394||x===15.262||x===-26.471)purifier(l,x-.368,s*(abs(z)-3.419),s>0?PI:0)
       }
       if(l){
         workIsland(b,l,-26.897,s*12.192,HPI,'',accent);
         workIsland(b,l,-14.549,s*12.966,HPI,'',accent);
         purifier(l,-25.218,s*9.673,HPI);
         workIsland(b,l,-26.48,s*20.613,HPI,'',accent)
       }else{
         workIsland(b,0,-26.48,s*19.783,HPI,'',accent);
         plant(b,0,-28.66,14.657*s,.05,1.483);
         printer(b,0,-28.651,s*24.345,HPI,0x66807d)
       }
       plant(b,l,-22.694,s*22.195,y,1.31);
       for(let x of [-12.519,1.872,12.534])column(l,x,s*26.686);
       if(s>0){
         planter(l,-9.103,25.237,12.418,l);
         planter(l,8.467,25.237,11.531,l+2);
         airplane(l,-11.759,25.207,-HPI+.112);
         airplane(l,-6.871,25.421,-HPI-.26,true);
         airplane(l,6.766,25.182,HPI-.194);
         airplane(l,12.076,25.209,HPI+.142,true);
         if(l)planter(l,23.087,25.198,8.291,3);
       }else{
         planter(l,-9.776,-25.057,10.848,l+1);
         airplane(l,-12.8,-25.057,HPI-.163,true);
         airplane(l,-6.717,-25.033,HPI+.131);
         if(l)planter(l,6.674,-25.027,6.98,l)
       }
       for(let j=0;j<28;j++){
          const u=(j-13.5)*1.892;
          if(!l&&abs(u)<4.68||s<0&&u>12.5)continue;
          blind(l,u,s*(l?35.784:33.771),s>0?PI:0,j)
       }
       if(l)for(let j=0;j<4;j++)blind(l,-12.098,s*(7.551+j*1.897),-HPI,j);
       for(let j=0;j<6;j++){
         blind(l,l?-31.66:-29.73,s*(17.401+j*1.894),HPI,j)
       }
     }
     if(l){
       // The stairs open onto the same meeting-room / garden / workstation
       // arrangement as the two long halls, rotated down the west wing.
       for(let s of [-1,1]){
         meeting(l,s*3.563,s,6.948,s>0?1:2,true);
         workIsland(b,l,-17.95,s*3.261,HPI,s>0?title+'设计工位':'',accent);
         for(let j=0;j<3;j++)blind(l,-12.098,s*(.941+j*1.891),-HPI,j)
       }
       planter(l,-22.315,0,9.622,1,HPI);
       airplane(l,-22.315,2.122,.078);
       airplane(l,-22.315,-2.301,PI-.196,true);
       purifier(l,-17.242,6.612,0);
       seat(b,l,-30.409,-12.784,HPI,title+'西窗长椅',false,oak);
       seat(b,l,-30.409,12.784,HPI,null,false,accent);
       teaWall(b,l,-12.626,-4.619,-HPI,accent);
       printer(b,l,-12.916,5.883,-HPI,accent);
       workIsland(b,l,25.349,-31.107,0,'',accent);
       for(let s of [-1,1])plant(b,l,22.495+s*3.865,-27.856,y,1.492);
       workIsland(b,l,22.412,19.794,0,'',accent);
       workIsland(b,l,27.952,19.822,HPI,'',accent)
     }else{
       teaWall(b,0,-14.212,11.424,-HPI,accent);
       teaWall(b,0,-14.21,-11.738,-HPI,accent);
       for(let x of [19.472,28.966])plant(b,0,x,-27.292,y,1.52);
       purifier(l,22.361,-29.759);
       purifier(l,11.475,-27.051);
       purifier(l,24.878,25.491,-HPI)
     }
   }
 }
 return {decks,stairs,progress,install,finish}
})();

// Five original, hand-drawn materials. No real screen contents or photographic textures.
function d4OfficeSkin(id,g){
 if(id<552||id>556)return false;
 g.save();
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const stroke=(x,y,w,h,c)=>{g.strokeStyle=c;g.lineWidth=3;g.strokeRect(x,y,w,h)};
 let seed=id*113;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 if(id===552){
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
