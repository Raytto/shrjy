 // Only the current stair stack, its immediate neighbours and nearby window
 // cages have render resources. Every mesh belongs to a destructible tile.
 const WalkUps=(()=>{
   const A=WalkUpPlan,{point,U,D}=A,liveHomes=new Map();
   const warm=[0xe2d4c0,0xd8d6c2,0xdad5c9,0xe3d6c6],wood=[0x805740,0x714d3b,0x986a4d,0x764939];
   const sofa=[0x657f85,0xb18a6c,0x769385,0x9c6f5d],quilt=[0x668496,0x739b92,0xb6715e,0x96829b];
   function artist(g,p){
     const at=(x,y,z)=>point(p,x,y,z);
     const wall=(l,r,d,y,t,c,m=-56)=>g.quad(at(r,y,d),at(l,y,d),at(l,t,d),at(r,t,d),c,m,r-l,t-y);
     const edge=(u,a,b,y,t,c,m=-56)=>g.quad(at(u,y,a),at(u,y,b),at(u,t,b),at(u,t,a),c,m,b-a,t-y);
     const flat=(l,r,d,e,y,c,m=-56)=>g.quad(at(l,y,d),at(r,y,d),at(r,y,e),at(l,y,e),c,m,r-l,e-d);
     function cube(l,r,d,e,y,t,c,m=-56){
       wall(l,r,d,y,t,c,m);wall(l,r,e,y,t,c,m);
       edge(l,d,e,y,t,c,m);edge(r,d,e,y,t,c,m);
       flat(l,r,d,e,y,c,m);flat(l,r,d,e,t,c,m)
     }
     function pot(u,d,y,n,s=1){
       const w=.123*s,h=.244*s,k=n%2?0xaa664c:0x995940;
       cube(u-w,u+w,d-w,d+w,y,y+h,k);
       cube(u-w*1.14,u+w*1.14,d-w*1.14,d+w*1.14,y+h*.8,y+h,0xd58f64);
       flat(u-w*.92,u+w*.92,d-w*.92,d+w*.92,y+h+.008,0x463e2b);
       for(let i=0;i<10;i++){
         const a=i*2.4,v=y+h+(3+(i+n)%5)*.044*s,x=s*cos(a)*.197,z=s*sin(a)*.191;
         g.quad(at(u,y+h,d),at(u+x*.55-z*.32,v-.033,d+z*.55+x*.32),
           at(u+x,v+.047,d+z),at(u+x*.62+z*.32,v-.063,d+z*.62-x*.32),[0x436743,0x547d42,0x79a253][i%3],-56);
         if((n+i)%4===2)wall(u+x-.04,u+x+.04,d+z,v+.03,v+.108,0xe97c73)
       }
     }
     return {at,wall,edge,flat,cube,pot}
   }
   function grilles(g,b,low,x,z,y){
     return OldFrontage.draw(g,b,low,x,z,y).cages
   }
   function mask(r,start,length=6){
     const a=r.tile.mesh.geometry.index;
     r.hidden.push([a,start,a.array.slice(start,start+length)]);
     a.array.fill(a.array[start],start,start+length);
     a.addUpdateRange(start,length);a.needsUpdate=true
   }
   // Retessellate only the selected facade. The original first N quads,
   // roof and vertex ranges remain intact for the building's collapse.
   function opening(g,r){
     const {p,b}=r,{wall}=artist(g,p);
     const mesh=r.tile.mesh.geometry,profile=mesh.attributes.profile.array,idx=mesh.index.array;
     // A promotion replaces the porch in one pass. The mask remains in
     // force and keeps the original indices until the last batch leaves.
     const fresh=!r.hidden.length,hide=index=>{if(fresh)mask(r,index)};
     function cut(index,l,bottom,z,right,top){
       const off=idx[index]*4,w=profile[off+4],height=profile[off+9],c=profile[off+2],m=profile[off+3];
       // The residential side of a row has windows and numbered doors.
       // Keep the street's original shops and all upper-floor UVs intact.
       const residential=p.unit&&index===b.walkWall+p.face*6;
       function face(x,X,y,t){
         if(X<=x||t<=y)return;
         if(residential&&y<p.h&&t>p.h){face(x,X,y,p.h);face(x,X,p.h,t);return}
         wall(x,X,z,y,t,c,m);
         const j=g.attr.length-16;
         for(let k=0;k<4;k++){
           g.attr[j+k*4]=(right-([X,x,x,X][k]))*w/(right-l);
           g.attr[j+k*4+1]=((k<2?y:t)-bottom)*height/(top-bottom)+(residential&&t<=p.h?1:0)
         }
       }
       // Tessellate the whole facade once. All door cuts share its UV
       // origin and mask, so no overlapping wall can seal a sibling stair.
       let start=l;
       for(const {p:a} of r.stacks){
         const u=a.offset-p.offset;
         face(start,u-a.door,bottom,top);
         face(u-a.door,u+a.door,max(bottom,a.lintel),top);
         start=u+a.door
       }
       face(start,right,bottom,top);
       hide(index)
     }
     const L=-p.length*.5-p.offset,R=p.length*.5-p.offset;
     cut(b.walkWall+p.face*6,L,0,0,R,b.h);
     if(b.walkSkirt!=null){
       cut(b.walkSkirt+p.face*6,L-.415,.016,-.415,R+.415,.506);
       cut(b.walkSkirt+30+p.face*6,L-.2,.55,-.2,R+.2,3.75);
       for(const i of [24,54])hide(b.walkSkirt+i)
     }
     if(b.walkBand!=null){
       hide(b.walkBand+24);
       if(floor(abs(b.x+b.z))%5<3)hide(b.walkBand+54)
     }
     for(const s of r.stacks)frame(g,s.p,!s.slots.size)
   }
   function frame(g,p,preview){
     const {wall,cube,flat,pot}=artist(g,p),a=p.door,h=p.lintel;
     const tint=[0x356966,0x51687a,0x8a5e45,0x725449][p.seed%4];
     if(p.unit){
       // Shallow masonry returns give the enamel plate a solid backing.
       for(const side of [-1,1]){
         const l=side<0?-a-.746:a,r=side<0?-a:a+.746;
         cube(l,r,-.111,.012,.017,h+.239,0xcac6b9);
         cube(l-.014,r+.014,-.134,-.016,.019,.287,0x8a8982)
       }
       cube(-a-.775,a+.775,-.219,.017,h+.231,h+.311,0x7c7f7b)
     }
     for(const u of [-a,a]){
       cube(u-.077,u+.077,-.238,.156,.013,h+.114,tint);
       cube(u-.111,u+.111,-.272,.102,.014,.285,0x766f65);
       wall(u-.019,u+.019,-.249,.279,h+.03,0xbcb5a5)
     }
     cube(-a-.133,a+.133,-.253,.14,h-.048,h+.142,tint);
     cube(-a-.199,a+.199,-.531,.021,h+.163,h+.268,0x817d72);
     flat(-.426,.426,-.478,-.351,h+.158,0xffefb9,-3);
     wall(-.426,.426,-.536,h+.173,h+.258,0xffe6ae,-3);
     for(const u of [-a,a])wall(u-.031,u+.031,-.254,.352,h-.113,0xffe6ae,-3);
     flat(-a-.051,a+.051,-.437,.16,.037,0xada89d);
     wall(a+.13,a+.62,-.154,1.67,1.94,0x29736d);
     if(p.unit){
       const digits=String(p.unit);
       for(let i=0;i<digits.length;i++){
         const x=a+.375-(i-(digits.length-1)*.5)*.147;
         enamel(+digits[i],(l,r,y,t)=>wall(x+l*1.3,x+r*1.3,-.166,1.805+y*1.27,1.805+t*1.27,0xfff3d2),-1)
       }
     }else{
       wall(a+.164,a+.24,-.16,1.718,1.898,0xd4e1d4);
       wall(a+.281,a+.564,-.16,1.776,1.811,0xd4e1d4)
     }
     if(preview)walkUpEntrance(g,p,artist);
     else pot(p.compact?-1.026:-1.194,p.narrow?-.372:.407,.034,p.seed,p.compact?.9:1.34)
   }
   function enamel(digit,mark,dir=1){
     const mask=[63,6,91,79,102,109,125,7,127,111][digit];
     if(mask&1)mark(-.032,.032,.063,.077);
     if(mask&8)mark(-.032,.032,-.077,-.063);
     if(mask&64)mark(-.032,.032,-.006,.006);
     for(const [m,side,head] of [[2,1,1],[4,1,0],[16,-1,0],[32,-1,1]]){
       const x=.029*dir*side;
       if(mask&m)mark(x-.007,x+.007,head?.004:-.067,head?.067:-.004)
     }
   }
   function floorMesh(g,p,f){
     const {cube,flat,wall,edge,at}=artist(g,p),{base,top,k}=f;
     const tone=warm[(p.seed+k)%4];
     for(const q of f.plates){
       const {l,r,d,e,t,kind}=q;
       if(kind==='roof')continue;
       const step=kind==='step',room=kind==='floor';
       const y=t+.024;
       flat(l,r,d,e,y,room?0xc1a989:0xb0ae9f,room?-56:-57);
       if(kind==='understairs')continue;
       if(step){
         const z=l<0?d:e;
         wall(l,r,z,t-p.h/(p.steps*2)+.016,t+.027,0x908e85);
         flat(l,r,z+(l<0?.01:-.065),z+(l<0?.065:-.01),y+.004,0xe3d5a2);
         flat(l,r,d,e,q.y,0xcac7ba)
       }else if(kind==='return'){
         flat(l,r,d,e,q.y,0xd5d1c3)
       }else{
         flat(l,r,d,e,top-.006,0xe6e1d5);
         if(kind==='landing'&&p.count>1)wall(l,r,e,top-.006,top+.14,0xbbb9ae)
       }
     }
     if(k&&k===p.count-1)flat(-p.half,p.half,p.front,p.depth,top-.007,0xebe9dd);
     for(const q of f.boxes){
       const {l,r,d,e,y,t,kind}=q;
       if(kind==='wall'||kind==='lintel'){
         cube(l,r,d,e,y,t,tone);
         if(kind==='wall'){
           cube(l-.006,r+.006,d-.009,e+.008,base+.027,base+.136,0x877869);
           if(!p.studio&&abs(l)<=p.half+.01&&abs(r)<=p.half+.01){
             cube(l-.011,r+.011,d-.006,e+.006,base+.138,base+.921,0x94ac9e);
             cube(l-.015,r+.015,d-.008,e+.008,base+.922,base+.957,0x657e78);
             if(k<p.count-1&&e>p.front)cube(l,r,d,e,top-.001,top+.14,tone)
           }
         }
       }else if(kind==='guard'){
         cube(l,r,d,e,t-.061,t,0x675242);
         for(let u=l+.08;u<r;u+=.206)cube(u-.018,u+.018,d+.02,e-.02,y,t-.05,0x4a5450)
       }
     }
     if(k!==p.count-1){
       for(const side of [-1,1]){
         const x=side*.071,z=p.front,a=base+(side<0?0:p.h),b=base+p.h*.5;
         const rail=(X,Y)=>g.quad(at(X,a+Y,z),at(X,b+Y,p.turn),
           at(X,b+Y+.076,p.turn),at(X,a+Y+.076,z),0x664a35,-56);
         rail(x-.032,.896);rail(x+.032,.896);
         g.quad(at(x-.032,a+.972,z),at(x-.032,b+.972,p.turn),
            at(x+.032,b+.972,p.turn),at(x+.032,a+.972,z),0x976442,-56);
         for(let i=0;i<=p.steps;i++){
           const d=z+i*p.run/p.steps,y=mix(a,b,i/p.steps);
           cube(x-.018,x+.018,d-.025,d+.025,y-.023,y+.956,0x4f6460)
         }
       }
     }
     if(k){
       wall(-.74,.74,.145,base+.942,base+2.21,0x697f85);
       wall(-.683,.683,.151,base+1.018,base+2.15,0x99bcc5);
       wall(-.036,.036,.158,base+1.018,base+2.151,0xe8e0c6);
       cube(-.82,.82,.116,.31,base+.896,base+.964,0xbab2a7)
     }else{
       flat(-.714,.714,.214,.781,.031,0x94543c);
       flat(-.673,.673,.302,.346,.033,0xdcb87e)
     }
     flat(-.513,.513,.934,1.118,top-.031,0xffecc2,-3);
     const sign=[0x266b6e,0x3b636e,0x446173][k%3];
     if(k<p.count-1)wall(-.264,.264,p.depth-.146,base+p.h*.5+.72,base+p.h*.5+1.163,sign);
     for(const unit of f.flats){
       if(p.studio)continue;
       const a=p.half*unit.side;
       for(const d of [.561,1.772])cube(a-.177,a+.177,d-.046,d+.046,base+.023,base+2.247,wood[unit.seed%4]);
       cube(a-.17,a+.17,.507,1.83,base+2.161,base+2.258,wood[unit.seed%4]);
       edge(a-unit.side*.128,1.909,2.316,base+1.291,base+1.541,sign);
       for(const [i,c] of String(unit.number).split('').entries()){
         // Small seven-segment enamel apartment number beside the jamb.
         const y=base+1.423;
         const z=2.11+(i-(String(unit.number).length-1)*.5)*.091*unit.side;
         const mark=(a,b,l,r)=>edge(p.half*unit.side-unit.side*.137,z+a,z+b,y+l,y+r,0xf1e6c9);
         enamel(+c,mark,unit.side)
       }
     }
   }
   // Every sofa, television and sanitary fixture occupies a real box.
   // Mount its visible surfaces together with the floor, even on a slow
   // device that has not yet had one idle frame for curtains and rugs.
   function fixtures(g,p,f){
     const {cube,flat,wall,edge,at}=artist(g,p),y=f.base;
     for(const q of f.boxes){
       const {l,r,d,e,kind,flat:flatPlan}=q;if(!flatPlan)continue;
       const {side,seed}=flatPlan,m=(l+r)*.5,n=(e+d)*.5,c=wood[seed%4];
       if(kind==='sofa'){
         const color=sofa[(seed>>>5)%4],x=side>0?r-.127:l+.127;
         cube(l+.03,r-.03,d+.04,e-.04,y+.086,y+.334,c);
         cube(x-.115,x+.115,d,e,y+.296,y+.952,color);
         for(const z of [d+.086,e-.086])cube(l,r,z-.086,z+.086,y+.19,y+.659,color);
         for(let j=0;j<3;j++){
           const a=d+.164+j*(e-d-.328)/3,b=a+(e-d-.328)/3;
           cube(l,r,a+.007,b-.007,y+.332,y+.466,color);
           const X=x-side*.163;
           cube(X-.078,X+.078,a+.023,b-.023,y+.462,y+.878,j===0?0xc69c73:color)
         }
       }else if(kind==='tv'&&p.micro&&!p.studio){
         // Shallow flats keep the side jamb open by putting the TV on
         // a short console along the street wall.
         cube(l,r,d,e,y+.076,y+.519,c);
         cube(m-.158,m+.158,d+.115,e-.06,y+.519,y+.706,0x343636);
         cube(l+.016,r-.016,d+.075,d+.18,y+.662,y+1.578,0x1f292b);
         wall(l+.072,r-.072,d+.187,y+.726,y+1.526,0x425d71,-7);
         wall(l+.081,r-.081,d+.192,y+.736,y+.968,0x798e7a,-56);
         wall(r-.243,r-.184,d+.195,y+.692,y+.714,0x7dccbc,-3)
       }else if(kind==='tv'){
         const x=side>0?l+.167:r-.167;
         cube(l,r,d,e,y+.054,y+.482,c);
         cube(l-.011,r+.011,d-.024,e+.024,y+.485,y+.538,0xaa8662);
         cube(x-.084,x+.084,n-.17,n+.17,y+.539,y+.706,0x323537);
         cube(x-.05,x+.05,d+.034,e-.034,y+.684,y+1.578,0x1f292b);
         edge(x+side*.057,d+.082,e-.082,y+.739,y+1.54,0x476b7a,-7);
         const X=x+side*.066;
         g.quad(at(X,y+.742,d+.088),at(X,y+1.076,d+.536),at(X,y+.945,e-.302),at(X,y+.746,e-.086),0x799387,-56);
         edge(X+side*.006,e-.281,e-.207,y+.702,y+.716,0x7dccbc,-3)
       }else if(kind==='bed'){
         const color=quilt[(seed>>>9)%4];
         cube(l,r,d,e,y+.132,y+.386,c);
         if(p.compact){
           cube(l,l+.107,d,e,y+.326,y+1.061,c);
           cube(l+.11,r-.018,d+.024,e-.024,y+.381,y+.579,0xede5cf);
           cube(l+.646,r-.019,d+.013,e-.013,y+.57,y+.686,color);
           for(const x of [l+.741,r-.168,r-.231])flat(x,x+.034,d+.013,e-.013,y+.693,0xd4c8b2);
           for(const z of p.micro?[n]:[n-.323,n+.323])cube(l+.175,l+.57,z-.279,z+.279,y+.573,y+.733,0xffefd4)
         }else{
           cube(l,r,e-.109,e,y+.326,y+1.061,c);
           cube(l+.024,r-.024,d+.036,e-.101,y+.381,y+.579,0xede5cf);
           cube(l+.013,r-.013,d+.025,e-.68,y+.57,y+.686,color);
           for(const z of [d+.141,d+.198,e-.796])flat(l+.013,r-.013,z,z+.037,y+.693,0xd4c8b2);
           for(const x of [m-.34,m+.34])cube(x-.29,x+.29,e-.593,e-.189,y+.573,y+.733,0xffefd4)
         }
         for(const x of [l+.081,r-.081])for(const z of [d+.08,e-.082])
           cube(x-.045,x+.045,z-.041,z+.041,y,y+.141,0x72523b)
       }else if(kind==='wc'){
         cube(l+.08,r-.08,e-.244,e,y+.087,y+.808,0xe6e5d9);
         cube(l+.063,r-.063,e-.262,e+.015,y+.793,y+.845,0xf6f2e1);
         cube(m-.162,m+.162,d+.184,e-.128,y+.021,y+.263,0xd4d6d1);
         const ring=(i,w,h,Y)=>at(m+cos(i*TAU/12)*w,y+Y,d+.324+sin(i*TAU/12)*h);
         for(let j=0;j<12;j++){
           g.quad(ring(j,.154,.189,.192),ring(j+1,.154,.189,.192),ring(j+1,.268,.328,.439),ring(j,.268,.328,.439),0xe4e5d9,-56);
           g.quad(ring(j,.268,.328,.439),ring(j+1,.268,.328,.439),ring(j+1,.184,.228,.443),ring(j,.184,.228,.443),0xf6f1df,-56);
           g.triangle(ring(j,.184,.228,.441),ring(j+1,.184,.228,.441),at(m,y+.332,d+.324),0x81979d,-56)
         }
       }else if(kind==='sink'){
         cube(l+.032,r-.032,d+.05,e,y+.136,y+.773,0x9c9e8f);
         cube(l,r,d,e,y+.776,y+.909,0xf0ead7);
         flat(l+.075,r-.075,d+.052,e-.123,y+.914,0xbfc7be);
         cube(m-.027,m+.027,e-.09,e-.039,y+.897,y+1.08,0x829194);
         cube(m-.027,m+.027,e-.18,e-.039,y+1.06,y+1.09,0x839294);
         wall(l,r,e+.028,y+1.166,y+1.902,0x869e9f)
       }
     }
   }
   function furniture(g,p,f,low){
     const {cube,flat,wall,pot}=artist(g,p),y=f.base;
     for(const unit of f.flats){
       const {w,side,seed,mirror,edge:cut,split}=unit;
       const X=x=>p.studio?x-p.half:(p.half+x)*side,pair=(x,z)=>side>0?[X(x),X(z)]:[X(z),X(x)];
       const [l,r]=pair(.282,w-.236),[a,b]=pair(mirror?cut+.066:.02,mirror?w-.123:cut-.067);
       flat(a,b,split+.066,unit.rear?unit.rear-.06:p.depth-.14,y+.033,0xb3c2b9,-57);
       const end=min(3.251,split-.223);
       flat(...pair(w*.235,w*.683),.73,end,y+.03,0x886854);
       flat(...pair(w*.254,w*.664),.81,end-.073,y+.034,0xc1a984);
       const mid=(l+r)*.5;
       if(p.studio){
         const u=p.narrow?0:X(unit.doors[unit.bed]);
         wall(u-.824,u+.824,p.depth-.151,y+1.21,y+2.229,0x485a65);
         wall(u-.74,u+.74,p.depth-.159,y+1.29,y+2.153,0x99b7bf);
         wall(u-.028,u+.028,p.depth-.167,y+1.29,y+2.153,0xe2d7c5)
       }else{
         wall(mid-1.362,mid+1.362,.149,y+.82,y+2.223,0x526775);
         wall(mid-1.28,mid+1.28,.157,y+.912,y+2.141,0xa1babc);
         for(const u of [mid-.41,mid+.41])wall(u-.028,u+.028,.163,y+.912,y+2.141,0xe8e3d3);
         cube(mid-1.43,mid+1.43,.126,.375,y+.767,y+.845,0xa59685)
       }
       if(!low&&!p.studio&&!p.micro){
         for(const j of [-1,1])for(let i=0;i<5;i++){
           const u=mid+j*(1.14+i*.099);
           cube(u-.049,u+.049,.21,.289+.038*(i%2),y+.311,y+2.26,i%2?0xbca689:0xd9c6a9)
         }
         pot(mid+.656,.276,y+.848,seed,.774);
         for(let j=1;j<w/.268;j++){
           const x=X(j*.268);
           flat(x-.006,x+.006,.157,split-.068,y+.027,0x998573)
         }
       }
       const light=(l+r)*.5;
       const lamp=p.micro?split*.54:2.136;
       cube(light-.442,light+.442,lamp-.18,lamp+.181,f.top-.135,f.top-.079,0x9c8263);
       flat(light-.418,light+.418,lamp-.158,lamp+.155,f.top-.142,0xffebc2,-3);
       flat((a+b)*.5-.245,(a+b)*.5+.245,split+.972,split+1.24,f.top-.066,0xe2f0e5,-3)
     }
   }
   function put(r,g,label){
     const m=g.finish();if(!m)return;
     m.name=label;r.tile.mesh.add(m);LotRupture.register(m,r.b);return m
   }
   function remove(m){if(m?.geometry){m.unregisterCut?.();m.parent?.remove(m);m.geometry.dispose()}}
   function unloadFloors(r){
     for(const slot of r.slots.values()){remove(slot.base);remove(slot.detail)}
     r.slots.clear();A.release(r.p)
   }
   function doorway(r){
     const preview=r.stacks.every(s=>!s.slots.size);
     const g=new Batch();opening(g,r);
     const next=put(r,g,(preview?'亮灯门厅 ':'单元门 ')+r.p.key);
     remove(r.entry);r.entry=next;r.preview=preview;
     LotRupture.refresh(r.b)
   }
   function close(r){
     for(const [a,start,q] of r.hidden){
       a.array.set(q,start);a.addUpdateRange(start,q.length);a.needsUpdate=true
     }
     remove(r.entry);r.entry=null;r.preview=false;
     for(const s of r.stacks)unloadFloors(s);
     // Rebuild the visible facade only after unregistering the departing
     // floors. Otherwise a broken room gets cut a second time at eviction.
     if(r.hidden.length)LotRupture.refresh(r.b);
     r.hidden.length=0;
   }
   function clearCourt(r){
     OldCourts.remove(r.b);remove(r.cages);r.cages=null;r.grilleCount=0
   }
   function drop(r){close(r);clearCourt(r);liveHomes.delete(r.b)}
   function retire(tile){
     for(const r of liveHomes.values())if(r.tile===tile){drop(r);nextScan=0}
   }
   function mountFloor(r,k,stamp){
     let slot=r.slots.get(k);
     const f=A.level(r.p,k);
     if(!slot){
       const g=new Batch();floorMesh(g,r.p,f);fixtures(g,r.p,f);
       slot={base:put(r,g,'住宅 '+r.p.key+' / '+(k+1)+'F'),detail:null};
       r.slots.set(k,slot)
     }
     slot.stamp=stamp;return slot
   }
   let jobs=[],lastX=Infinity,lastZ=Infinity,lastY=Infinity,nextScan=0,lastSweep=0,lastVersion=0,small;
   let built=0,lastMs=0;
   function scan(x,z,y,now,low){
     const byLot=new Map(),range=low?33:38,reach=low?55:80;
     function add(b,d,owner){
       if(b.down||!A.home(b))return;
       const tile=tiles.get(id(floor(b.x/tileSpan),floor(b.z/tileSpan)));
       if(tile?.level!==3||!tile.mesh||b.walkWall==null)return;
       if(!byLot.has(b))byLot.set(b,{b,tile,d,owners:[]});
       const job=byLot.get(b);job.d=min(d,job.d);
       if(owner)job.owners.push(owner)
     }
     if(abs(y)<200)nearLots(x,z,reach+14,b=>{
       const d=b.survey?b.distance(x,z):hypot(max(0,abs((x-b.x)*b.co+(z-b.z)*b.si)-b.w),max(0,abs((z-b.z)*b.co-(x-b.x)*b.si)-b.d));
       if((d<range||y<22&&d<reach+5)&&y<b.h+15)add(b,d)
     });
     function occupied(p,local){
       if(!p||p.ride||p.y<-.45||hypot(p.x-x,p.z-z)>85)return;
       const q=fine.get(cell(p.x,p.z));
       if(q)for(const b of q.lots)if(p.y<b.h&&overlapsLot(b,p.x,p.z,.64))add(b,local?-3:-1,p)
     }
     if(typeof player!=='undefined')occupied(player,true);
     if(typeof Online!=='undefined'&&Online.active)for(const p of Online.peers.values())occupied(p,false);
     // Extra jobs are limited to one shared facade. They must not extend
     // the near-field grille, garden, furniture or collision budgets.
     const ranked=[...byLot.values()].sort((a,b)=>a.d-b.d);
     const near=ranked.filter(j=>j.d<range).slice(0,low?10:17);
     const far=ranked.filter(j=>{
       if(j.d<range)return false;
       const r=liveHomes.get(j.b);
       return r?.p!==null&&(!r?.p||r.stacks.some(s=>hypot(x-s.p.x,z-s.p.z)<reach+6))
     }).slice(0,low?9:17);
     jobs=near.concat(far);
     for(const job of jobs){
       const {b,tile,d,owners}=job;
       let r=liveHomes.get(b);
       if(!r){
         r={b,tile,stacks:[],hidden:[],entry:null,cages:null,grilleCount:0};
         liveHomes.set(b,r)
       }
       r.stamp=now;job.r=r;r.d=d;r.near=d<range;r.reach=reach;
       if(r.p)remember(r,owners,x,z,y,now)
     }
     // These opaque batches are already fully faded outside 31 m. A
     // fast car should not keep the metalwork of the preceding blocks.
     for(const r of liveHomes.values())if(r.cages&&(r.stamp!==now||!r.near)){
       clearCourt(r)
     }
     lastX=x;lastZ=z;lastY=y;nextScan=now+238;lastVersion=served
   }
   function remember(r,owners,x,z,y,stamp){
     // Keep all the porches visible, but only preheat the closest one.
     // A player in any other stack or a breach there has its own demand.
     r.nearest=Infinity;r.occupied=false;r.cutRev=r.b.cutRev;
     for(const s of r.stacks){
       s.nearest=hypot(x-s.p.x,z-s.p.z,y-1.4);
       if(s.nearest<r.nearest){r.nearest=s.nearest;r.focus=s}
     }
     r.lit=r.nearest<r.reach+(r.entry?5:0);
     if(r.lit)r.litStamp=stamp;
     for(const s of r.stacks){
       requestStack(s,owners,x,z,y,s===r.focus);
       if(s.occupied)r.occupied=true;
       if(s.wanted.length)s.insideStamp=r.insideStamp=stamp
     }
   }
   function requestStack(r,owners,x,z,y,focus){
     const p=r.p,wanted=new Set();
     function request(o){
       const u=U(p,o.x,o.z),d=D(p,o.x,o.z);
       if(!A.inside(p,u,d,o.y))return;
       const k=clamp(floor((o.y+.27)/p.h),0,p.count-1);
       wanted.add(k);
       if(abs(u)<p.half+.37){
         if(k>0)wanted.add(k-1);
         if(k+1<p.count)wanted.add(k+1)
       }
     }
     for(const o of owners)request(o);
     request({x,y,z});
     r.occupied=wanted.size>0;
     // A high window or roof breach can be the first view of this home.
     // Bring up the exposed floors even when the original door is distant.
     const cuts=r.b.ruptures;
     if(cuts?.length)for(const c of cuts){
       if(wanted.size>=6||hypot(c.x-x,c.z-z,c.y-y)>15+c.r)continue;
       const u=U(p,c.x,c.z),d=D(p,c.x,c.z),e=c.r*1.415;
       if(u+e<p.l||u-e>p.r||d+e<0||d-e>p.depth)continue;
       const k=clamp(floor(c.y/p.h),0,p.count-1);
       wanted.add(k);
       if(k&&c.y-c.r<=k*p.h)wanted.add(k-1);
       if(k+1<p.count&&c.y+c.r>=(k+1)*p.h)wanted.add(k+1)
     }
     if(focus&&r.nearest<14||r.occupied)wanted.add(0);
     if(focus&&p.count>1&&r.nearest<5.8)wanted.add(1);
     r.wanted=[...wanted].slice(0,6)
   }
   function advance(job,x,z,y,now,low,urgent){
     const {r,b}=job;
     if(liveHomes.get(b)!==r||b.down||!r.tile.mesh)return false;
     if(r.p===undefined&&(job.d<16||!urgent)){
       r.p=A.plan(b);
       if(r.p){
         r.stacks=A.units(b).map(p=>({p,b,tile:r.tile,slots:new Map()}));
         remember(r,job.owners,x,z,y,now)
       }
     }
     if(r.focus&&advanceStack(r,r.focus,now,low,urgent))return true;
     for(const s of r.stacks)if(s!==r.focus&&advanceStack(r,s,now,low,urgent))return true;
     if(!urgent&&r.lit){
       let redraw=!r.entry;
       for(const s of r.stacks)if(s.slots.size&&!s.wanted.length&&now-s.insideStamp>4250){
         unloadFloors(s);redraw=true
       }
       if(redraw){doorway(r);return true}
     }
     return !urgent&&advanceFront(r,b,x,z,y,low)
   }
   function advanceStack(row,r,now,low,urgent){
     if(r.wanted.length){
       const key=r.p.key;
       // A teleport to an upper room must have solids and an opaque floor
       // immediately. The first landing is ready before opening its facade.
       if(!r.slots.size){
         mountFloor(r,0,now);
         if(r.wanted[0]!==0)mountFloor(r,r.wanted[0],now);
         doorway(row);
         return true
       }
       for(const k of r.wanted){
         if(!r.slots.has(k)){mountFloor(r,k,now);return true}
         r.slots.get(k).stamp=now
       }
       if(!urgent)for(const k of r.wanted){
         const slot=r.slots.get(k);
         if(slot.detail)continue;
         const g=new Batch();furniture(g,r.p,A.level(r.p,k),low);
         slot.detail=put(r,g,'住宅陈设 '+key+' / '+(k+1)+'F')||true;return true
       }
     }
     return false
   }
   function advanceFront(r,b,x,z,y,low){
     // Follow the nearest bays of a long block. Swap the whole batch
     // after it has been built, never leave gaps while the queue drains.
     if(r.near&&y<41&&(r.cages===null||r.closeLow!==low||
        r.moveFront&&(x-r.facadeX)**2+(z-r.facadeZ)**2+(y-r.facadeY)**2>72.25)){
       const g=new Batch();r.grilleCount=grilles(g,b,low,x,z,y);
       r.facadeX=x;r.facadeZ=z;r.facadeY=y;r.closeLow=low;
       r.moveFront=!b.hall&&(b.survey?b.variant<=2&&b.levels>=2:!!OldHomes.select(b));
       if(r.cages){remove(r.cages);OldCourts.remove(b)}
       OldCourts.attach(g,b,low,artist);
       r.cages=put(r,g,'防盗网 '+(b.key||b.x))||false;
       return !!r.cages
     }
     return false
   }
   // Managed views keep the current doorway and floors synchronous.
   // Curtains, rugs and exterior bars can be added after rendering.
   let pending=false;
   function pump(end){
     if(!pending||performance.now()>=end)return;
     const now=performance.now();
     for(const job of jobs){
       if(advance(job,lastX,lastZ,lastY,now,small,false)){
         built++;lastMs+=performance.now()-now;return
       }
       if(performance.now()>=end)return
     }
     pending=false
   }
   function update(x,z,y,managed=false){
     const now=performance.now(),low=isTouch||budget.tier<2;
     let refresh=small!==low||now>=nextScan||abs(lastX-x)+abs(lastZ-z)+abs(lastY-y)>2.72;
     if(lastVersion!==served&&(!jobs.length||now>=nextScan-161))refresh=true;
     for(const r of liveHomes.values()){
       if(r.b.down||!r.tile.mesh||r.tile.level!==3){drop(r);refresh=true;continue}
       // Remember a notification even for a house in the unloading grace
       // period, which may no longer be among the nearest active jobs.
       if(r.p&&r.cutRev!==r.b.cutRev){r.cutRev=r.b.cutRev;refresh=true}
       if(!refresh&&r.focus&&!r.focus.slots.size&&r.nearest<18&&
          (x-r.focus.p.x)**2+(z-r.focus.p.z)**2+(y-1.4)**2<196)refresh=true;
       if(now-r.stamp>5200){drop(r);continue}
       if(r.entry&&now-(r.litStamp??-Infinity)>1600&&(r.preview||now-r.insideStamp>4250)){close(r);continue}
       for(const s of r.stacks)for(const [k,f] of s.slots)if(k&&now-f.stamp>4320&&!s.wanted.includes(k)){
         remove(f.base);remove(f.detail);s.slots.delete(k)
       }
     }
     if(now>=lastSweep+643){A.sweep(now);lastSweep=now}
     small=low;
     if(refresh){scan(x,z,y,now,low);pending=true}
     // No backlog is drained on the first frame or at a tile boundary.
     let made=0;
     for(const job of jobs){
       if((job.d<0||managed&&(job.d<3||job.r.occupied||job.b.ruptures?.length))&&
          advance(job,x,z,y,now,low,true)){made++;pending=true;break}
     }
     if(!managed&&!made)for(const job of jobs){
       if(advance(job,x,z,y,now,low,false))made++;
       if(made>0||performance.now()-now>(low?.78:1.21))break
     }
     built+=made;lastMs=performance.now()-now
   }
   function stats(){
     let entrances=0,porches=0,floors=0,furnished=0,cages=0,triangles=0,bytes=0;
     function count(m){
       if(!m?.geometry)return;
       triangles+=m.geometry.index.count/3;bytes+=m.geometry.index.array.byteLength;
       for(const a of Object.values(m.geometry.attributes))bytes+=a.array.byteLength
     }
     for(const r of liveHomes.values()){
       if(r.cages)cages+=r.grilleCount;
       count(r.entry);count(r.cages);
       if(r.entry)for(const s of r.stacks){entrances++;if(!s.slots.size)porches++}
       for(const s of r.stacks)for(const f of s.slots.values()){
         floors++;if(f.detail)furnished++;count(f.base);count(f.detail)
       }
     }
     return {entrances,porches,floors,furnished,cages,live:liveHomes.size,colliders:A.count(),triangles,bytes,built,lastMs}
   }
   return {update,retire,artist,put,remove,enamel,room:A.room,stats,pump,flat:o=>A.room(o,true),intact:A.intact,get queued(){return pending}}
 })();
