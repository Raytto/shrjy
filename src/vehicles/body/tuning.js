// Clip vinyl against the painted triangles already used for each coach.
// Hinges, local damage codes and bonnet flex survive the cut. This avoids
// floating stripes on a curved panel or tape suspended over an open door.
const fittedTrim=(()=>{
 const decals=[],wings=[];
 const dark=0x162332,white=0xfff4da,ochre=0xffaf2b,green=0x2bd7b4;
 // u runs nose to tail. v is lateral on the hood, upward on a door.
 // Each band has independent ends, so chevrons need no image or alpha pass.
 function pattern(style,front){
   const out=[];
   const band=(color,a,b,l,h,r=l,t=h)=>out.push({color,a,b,l,h,r,t});
   if(front){
     if(style<=2){
       for(const side of both){
         const v=side*(style===1?.152:.233),half=style===1?.082:.112;
         band(style===1?white:dark,0,1,v-half,v+half);
         band(style===1?dark:ochre,0,1,v+side*(half+.029)-.013,v+side*(half+.029)+.013)
       }
     }else if(style===3){
       band(ochre,0,1,-.49,-.21,-.343,-.189);
       band(dark,0,1,-.174,-.14,-.143,-.098);
       for(let i=0;i<3;i++)band(i===1?ochre:dark,.247+i*.173,.339+i*.173,.118,.402,.173,.453)
     }else{
       band(green,0,1,.07,.411,.11,.357);
       band(white,0,1,-.159,.03,-.274,.057);
       for(let i=0;i<4;i++)band(i%2?white:green,.047+i*.12,.136+i*.12,-.465,-.238,-.501,-.241)
     }
   }else if(style<=2){
     const tone=style===1?white:dark;
     band(tone,0,1,.392,.551,.474,.633);
     band(tone,0,1,.29,.347,.372,.429);
     band(style===1?dark:ochre,0,1,.564,.587,.646,.669)
   }else if(style===3){
     band(dark,0,1,.302,.389,.325,.468);
     band(ochre,.011,.628,.414,.486,.471,.678);
     for(let i=0;i<3;i++)band(i===1?dark:ochre,.65+i*.111,.735+i*.111,.486,.692,.53,.785)
   }else{
     band(white,0,1,.29,.363,.332,.405);
     band(green,0,.527,.391,.555,.42,.76);
     band(dark,0,.527,.583,.612,.788,.817);
     for(let i=0;i<6;i++)for(let j=0;j<3;j++){
       const lo=.422+.113*j+i*.003;
       band((i+j)%2?white:green,.549+i*.075,.623+i*.075,lo,lo+.111,lo+.003,lo+.114)
     }
   }
   return out
 }
 function cut(points,dist){
   const out=[];
   let last=points.at(-1),a=dist(last);
   for(const pt of points){
     const b=dist(pt);
     if((a<0)!==(b<0)){
       const t=a/(a-b);
       if(t>1e-7&&t<1-1e-7)out.push(last.map((v,i)=>mix(v,pt[i],t)))
     }
     if(b>=0)out.push(pt);
     a=b;last=pt
   }
   return out
 }
 function vinyl(p,style,level){
   const key=p.id*10+style*2+level;
   if(decals[key])return decals[key];
   const model=bake(p,level).g.g;
   const tri=model.index.array,attr=model.attributes,X=attr.position.array;
   const tone=attr.lacquer.array,hinge=attr.hinge.array;
   const hood=new MeshKit(p.H),doors=new MeshKit(p.H),frontBands=pattern(style,true),sideBands=pattern(style,false);
   const start=-p.H+.184,finish=p.cabin[0]-.064,run=p.axle*.5-p.aw-.067;
   const point=i=>[X[3*i],X[3*i+1],X[3*i+2]];
   for(let i=0;i<tri.length;i+=3){
     const ia=tri[i],ib=tri[i+1],ic=tri[i+2];
     // The two-tone coach has a fixed silver-blue bonnet in coachMask.
     const paint=4*ia;
     if(tone[paint+3]!==17&&!(p.id===25&&tone[paint]===136&&tone[paint+1]===150&&tone[paint+2]===170))continue;
     const a=point(ia),b=point(ib),c=point(ic);
     const lo=min(a[2],b[2],c[2]),hi=max(a[2],b[2],c[2]);
     const front=hi>=start&&lo<=finish&&abs((a[0]+b[0]+c[0])/3)<p.W*.784;
     if(!front&&(hi< -run||lo>run||abs(a[0])<p.W*.753))continue;
     const normal=nrm(cross3(plus(b,a,-1),plus(c,a,-1)));
     if(front?abs(normal[1])<.49||a[1]<p.rise+.153:abs(normal[0])<.58)continue;
     const panel=front?hood:doors;
     const lift=level?.009:.0042;
     const points=[a,b,c].map(([x,y,z])=>front?
       [x,y+lift,z,(z-start)/(finish-start),x/p.W]:
       [x+Math.sign(x)*lift,y,z,.5+z/(2*run),(y-p.rise)/(belt(p,z)-p.rise)]);
     const u0=min(...points.map(q=>q[3])),u1=max(...points.map(q=>q[3]));
     const v0=min(...points.map(q=>q[4])),v1=max(...points.map(q=>q[4]));
     panel.L=8*hinge[ia*2]/65535;panel.j=8*hinge[ia*2+1]/65535;
     for(const band of front?frontBands:sideBands){
       const {color,a:start,b:end,l,h,r,t}=band;
       if(u1<=start||u0>=end||v1<=min(l,r)||v0>=max(h,t))continue;
       const k=1/(end-start);
       let poly=points;
       for(const edge of [q=>q[3]-start,q=>end-q[3],q=>q[4]-mix(l,r,(q[3]-start)*k),q=>mix(h,t,(q[3]-start)*k)-q[4]]){
          poly=cut(poly,edge);
          if(poly.length<3)break
       }
       if(poly.length>=3)panel.face(poly.map(q=>q.slice(0,3)),color)
     }
   }
   return decals[key]={hood:hood.batch(level?96:48),sides:doors.batch(level?96:48)}
 }
 // Place stanchions on the finished deck, including any taper and the curved
 // hatch. Use the highest solid triangle at each foot, never window glass.
 function deck(g,z,fallback){
   const P=g.attributes.position.array,I=g.index.array;
   // All feet sample the same cross-section. Reject unrelated triangles
   // once, including on the nine-sample continuous lip.
   const row=[];
   for(let i=0;i<I.length;i+=3){
     const a=3*I[i],b=3*I[i+1],c=3*I[i+2];
     if(z<min(P[a+2],P[b+2],P[c+2])||z>max(P[a+2],P[b+2],P[c+2]))continue;
     row.push(a,b,c)
   }
   return x=>{
     let top=-Infinity;
     for(let i=0;i<row.length;i+=3){
       const a=row[i],b=row[i+1],c=row[i+2];
       if(x<min(P[a],P[b],P[c])||x>max(P[a],P[b],P[c]))continue;
       const U=P[b]-P[a],V=P[b+2]-P[a+2],W=P[c]-P[a],Q=P[c+2]-P[a+2];
       const det=U*Q-V*W;
       if(abs(det)<1e-9)continue;
       const u=((x-P[a])*Q-(z-P[a+2])*W)/det,v=((z-P[a+2])*U-(x-P[a])*V)/det;
       if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)
         top=max(top,P[a+1]+u*(P[b+1]-P[a+1])+v*(P[c+1]-P[a+1]))
     }
     return top>fallback-.15?top:fallback
   }
 }
 function spoiler(p,wing,level){
   // The low detail boot can differ by several centimetres. A distant
   // first sighting must not set the precise mounts in a close preview.
   const key=p.id*8+wing*2+level;
   if(wings[key])return wings[key];
   const hatch=[0,7,26,30,35].includes(p.id),bed=p.id===3;
   const high=wing===3,lip=wing===1;
   const back=hatch?p.cabin[2]-.095:p.H-(bed?.122:.211);
   const fallback=hatch?p.roof-.074:profile(p,back)[bed?2:1]+.015;
   const span=lip?(hatch?p.cabin[4]*.945:p.W*.766):high?p.W*.936:p.W*.846;
   const x=span*(high?.517:.61),z=back-.042;
   const height=deck(bake(p,level).g.g,z,fallback),foot=height(x),base=height(0);
   const rise=high?.346:lip?.058:.205,h=max(base,foot)+rise;
   const g=new MeshKit(p.H);
   const blade=(y,depth,scale,at,incline,paint)=>{
     const u=[-1,-.94,-.76,-.43,0,.43,.76,.94,1];
     const row=(t)=>{
       const bow=t*t,ox=t*span*scale,oy=y+bow*(high?.042:lip?-.038:.021),oz=at+bow*.049;
       return [[-.53,-.012],[-.447,.011],[-.15,.022],[.388,.019],[.513,.013],[.504,-.005],[-.24,-.024]]
          .map(([a,b])=>[ox,oy+b+incline*a,oz+depth*a*(1-.122*bow)])
     };
     const rows=u.map(row);
     g.strip(rows,paint,true);g.face(rows[0],carbon);g.face(rows.at(-1),carbon);
     for(let s of both){
       const bar=(t)=>row(s*t).slice(1,5).map(p=>upward(p,.002));
       if(!lip)g.link(bar(.833),bar(.894),body);
       g.link(bar(.913),bar(.936),high?ochre:lip?carbon:silver)
     }
   };
   if(lip){
     // The contoured foot joins the full trailing edge to the boot lid.
     const r=[];
     for(let j=-4;j<=4;j++){
        const u=j*.237,X=span*u,Y=height(X);
        r.push([[X,Y-.036,z-.027],[X,h-.017-.038*u*u,z-.026],[X,h-.017-.038*u*u,z+.109],[X,Y-.044,z+.028]])
     }
     g.strip(r,body,true);g.face(r[0],iron);g.face(r.at(-1),iron);
     blade(h,.168,1,back,.032,body)
   }else{
     for(const s of both){
       const X=x*s;
       g.box(X,foot-.008,z,.124,.046,.194,iron,alloy);
       const side=[[-.075,-.004],[-.028,.62],[high?.081:.051,.99],[.128,.99],[.067,.59],[.051,-.007]];
       const post=k=>side.map(([v,w])=>[X+k,foot+(h-foot)*w,z+v]);
       const a=post(-.028),b=post(.028);
       g.link(a,b,carbon,true);g.face(a,iron);g.face(b,iron);
       g.pipe([X+s*.03,foot+.029,z],[X+s*.03,h-.041,z+.091],.006,.024,silver,alloy);
       for(const j of both)g.disc(X+.038*j,foot+.016,z,.011,.012,silver,1,alloy,6);
       const end=(k)=>{
         const L=high?.205:.142;
         return [[-.93,-.041],[-.83,.041],[.63,high?.149:.087],[1,high?.144:.08],[1,-.045],[.33,-.068]]
          .map(([a,b])=>[s*(span+k),h+b+.028,back+L*a])
       };
       const u=end(-.015),v=end(.014);
       g.face(u,carbon);g.face(v,body);g.link(u,v,iron,true);
       const top=end(.016);
       g.face([top[1],top[2],top[3],lerp3(top[3],top[4],.23),lerp3(top[1],top[0],.39)],carbon)
     }
     blade(h,high?.347:.237,1,back,high?.067:.044,carbon);
     if(high)blade(h+.109,.122,1,back+.095,.038,body)
   }
   return wings[key]=g.batch(96)
 }
 // The showroom and live street use the same batches. Cache each part,
 // never the Cartesian product of four options, colour, vinyl and wheels.
 const kits=[],eligible=new Set([0,2,3,5,6,7,24,25,26,27,28,29,30]);
 const electric=new Set([27,28,30]);
 function flares(g,p,choice,level){
   const full=choice===2,A=p.axle*.5,lip=full?.119:.052;
   const band=full?.084:.049,N=level?8:16;
   const low=p.rise+.018;
   for(const s of both)for(const end of both){
     // Follow the original measured wheel opening, including the two
     // vertical returns. The new metal grows outwards, never into the tyre.
     const row=(t,y=null)=>{
       const v=sin(t),u=-cos(t),z=end*A+p.aw*u,h=y??(p.r+p.aw*v);
       const width=profile(p,z)[0],extra=lip*(.69+.31*v);
       const point=(dx,k)=>[s*(width+dx),h+v*k,z+u*k];
       return [point(-.047,.001),point(extra*.91,.001),point(extra,.018),
         point(extra*.67,band*.81),point(.009,band),point(-.049,band+.011)]
     };
     const sections=[row(0,low)];
     for(let j=0;j<=N;j++)sections.push(row(j*PI/N));
     sections.push(row(PI,low));
     g.face(sections[0],iron);g.face(sections.at(-1),iron);
     for(let j=0;j<5;j++){
       const finish=j<2?carbon:j===3&&!full?iron:body;
       g.s=21+j;
       g.strip(sections.map(q=>[q[j],q[j+1]]),finish)
     }
     g.s=0;
     if(!level&&full)for(let k=2;k<N;k+=3){
       const [x,y,z]=lerp3(sections[k+1][2],sections[k+1][3],.52);
       g.disc(x+s*.003,y,z,.012,.012,iron,0,0,6);
       g.disc(x+s*.01,y,z,.006,.005,silver,0,alloy,6)
     }
   }
   if(!full)return;
   // Below the moving door seams, a sill connects the two wheel returns.
   const run=A-p.aw-.007;
   for(const s of both){
     const rails=[-1,-.86,-.54,.16,.59,.84,1].map(k=>{
       const z=k*run,x=profile(p,z)[0],w=x+.055+.039*k*k;
       const y=low-.032+.016*k*k;
       return [[s*(x-.092),y,z],[s*w,y,z],[s*(w+.007),y+.026,z],
         [s*(w-.059),y+.083+.039*max(0,k-.68),z],[s*(x-.071),y+.086,z]]
     });
     g.strip(rails,carbon,true);
     g.strip(rails.map(q=>[shift(q[2],s*.003),shift(q[3],s*.003)]),body);
     g.face(rails[0],iron);g.face(rails.at(-1),iron);
     if(!level)g.rail(rails.slice(1,-1).map(q=>shift(q[2],s*.004,-.004)),.008,.008,silver,alloy)
   }
 }
 function splitter(g,p,choice,level){
   const race=choice===2,H=p.H,w=p.slices[0][1],base=p.rise;
   const low=max(.078,base-(race?.047:.027)),depth=race?.206:.134;
   const rows=[];
   for(const t of [-1,-.937,-.827,-.61,-.36,0,.36,.61,.827,.937,1]){
     const k=abs(t),edge=k**5,x=t*(w+.107),y=low+.037*edge;
     const z=-H-depth+.077*edge-.027*k*k;
     rows.push([[x*.854,y+.001,z+.301],[x,y,z+.01],[x,y+.022,z],
       [x*.996,y+.045,z+.015],[x*.918,base+.065+.04*edge,z+.156],[x*.893,base+.079,z+.295]])
   }
   g.strip(rows,carbon,true);g.face(rows[0],iron);g.face(rows.at(-1),iron);
   g.strip(rows.map(q=>[shift(q[1],0,0,-.003),shift(q[2],0,0,-.003)]),race?body:grey);
   if(!race)return;
   // Raised outer scoops and recessed turning vanes leave the grille,
   // district plate and headlamps fully exposed.
   for(const s of both){
     const height=min(.246,(p.slices[0][3]-base)*.54);
     const outline=[[.53,.028,.163],[.65,height,.096],[.952,height-.019,.072],
       [1.055,.042,.139],[.951,.021,.142],[.871,height-.062,.152],[.698,height-.045,.159],[.614,.026,.164]];
     const duct=outline.map(([u,v,d])=>[s*w*u,base+v,-H-d]);
     const root=duct.map(([x,y,z])=>[x*.963,y,z+.231]);
     g.link(duct,root,body,true);
     for(let j=0;j<3;j++)g.q(duct[j],duct[j+1],duct[6-j],duct[7-j],body);
     g.face(duct.slice(4).map(v=>shift(v,0,0,.016)),ink,matte);
     if(!level)for(let i=0;i<2;i++){
       const v=base+.052+i*height*.24;
       g.pipe([s*w*.681,v,-H-.16],[s*w*.91,v+.013,-H-.156],.019,.013,grey,0,true)
     }
     const x=s*(w+.097);
     const blade=[[x,low+.049,-H-.125],[x,low+.119,-H-.077],
       [s*(w+.174),base+.143,-H+.224],[s*(w+.162),low+.043,-H+.171]];
     const outer=blade.map(v=>shift(v,s*.019));
     g.face(blade,carbon);g.face(outer,carbon);g.link(blade,outer,iron,true);
     // The rising end plate has a real mounting flange. This is visible
     // on tall bumpers, where the painted shoulder ends well above it.
     const foot=[blade[0],blade[3],shift(blade[3],-s*.167),shift(blade[0],-s*.121)];
     const under=foot.map(v=>upward(v,-.022));
     g.face(foot,iron);g.face(under,carbon);g.link(foot,under,carbon,true);
     if(!level)g.pipe(blade[1],blade[2],.018,.016,body)
   }
 }
 function diffuser(g,p,choice,level){
   const race=choice===2,H=p.H,w=p.slices.at(-1)[1];
   const low=max(.079,p.rise-(race?.046:.022)),k=race?.166:.107;
   const rows=[-1,-.95,-.83,-.55,-.3,0,.3,.55,.83,.95,1].map(t=>{
     const x=t*(w+.039),q=abs(t),h=low+.024*q**6;
     const z=H+k-.057*q**5-.041*(1-q*q);
     return [[x*.918,h+.021,z-.317],[x,h+.008,z-.028],[x,h+.018,z],
       [x,h+.04,z],[x*.963,p.rise+.034,z-.113],[x*.907,p.rise+.043,z-.294]]
   });
   g.strip(rows,carbon,true);
   g.strip(rows.map(q=>[shift(q[2],0,0,.003),shift(q[3],0,0,.003)]),race?body:grey);
   g.face(rows[0],iron);g.face(rows.at(-1),iron);
   for(const s of both){
     if(!race)continue;
     // The fins stay below the stock tailpipes, whether or not another
     // exhaust was fitted. Short centre fins never eclipse the number plate.
     for(const k of [1,3,5]){
       const x=s*.071*k,h=low+.087-.006*k;
       const side=[[x,low+.003,H-.333],[x,low-.008,H+.104],[x,h-.029,H+.188],
         [x,h,H+.149],[x,h,H-.214]];
       const far=side.map(pt=>shift(pt,s*.023));
       g.face(side,ink);g.face(far,carbon);g.link(side,far,iron,true)
     }
     const cheek=[[w-.113,.023,.113],[w-.037,.177,.096],[w+.02,.193,-.022],
       [w+.09,.063,-.256],[w+.073,.007,-.193],[w+.038,.003,.101]];
     const wall=cheek.map(([x,y,z])=>[s*x,p.rise+y,H+z]);
     const inner=wall.map(pt=>shift(pt,-s*.103,0,-.075));
     g.face(wall,body);g.link(wall,inner,carbon,true);
     if(!level)g.rail([wall[5],wall[0],wall[1],wall[2]],.02,.016,body)
   }
 }
 function outlets(g,p,choice,level){
   const quad=choice===3,soft=choice===1,H=p.H;
   const y=p.rise+(p.id===29?.17:.118),w=max(.791,p.slices.at(-1)[1]*.934);
   const low=p.rise+.024;
   // A sealed valance covers the old outlets. Otherwise a single-exit kit
   // would still show two (or four) holes on either side of the new tip.
   const rows=[-1,-.954,-.875,-.56,-.32,0,.32,.56,.875,.954,1].map(t=>{
     // The short coupe has a low-mounted number plate between the lamps.
     const cut=p.id===29&&abs(t)<=.32?.126:0;
     const x=t*w,q=abs(t)**6,h=y+.091-.027*q-cut,z=H+.12-.016*q;
     return [[x*.94,low,H-.097],[x,low+.013*q,z-.01],[x,h-.016,z],
       [x*.975,h,z-.026],[x*.964,h-.012,H-.113]]
   });
   g.strip(rows,ink,true);g.face(rows[0],iron);g.face(rows.at(-1),iron);
   if(!level)g.rail(rows.map(q=>shift(q[2],0,.002,.002)),.012,.011,grey,alloy);
   const n=level?8:16,r=quad?.068:soft?.063:.079;
   for(const s of both){
     if(soft&&s>0)continue;
     for(let j=0;j<(quad?2:1);j++){
       const x=s*(quad?.438+j*.161:.564),front=H+(soft?.183:quad?.259:.219)-j*.021;
       const ring=(k,d)=>Array.from({length:n},(_,i)=>{
         const a=TAU*i/n,u=cos(a)*r*k,v=sin(a)*r*k;
         return [x+u*(soft?1.19:1),y+v*(soft?.787:1),d+v*.175]
       });
       const cap=ring(1,front),inner=ring(.768,front+.002),mouth=ring(.721,front-.037);
       g.link(ring(1.103,H+.066),cap,quad?0x345788:iron,true,alloy);
       g.link(cap,inner,quad?0x78d3f6:bright,true,alloy);
       g.link(inner,mouth,grey,true,matte);g.face(mouth,black,matte);
       if(!level)g.link(ring(1.032,front-.026),ring(1.016,front-.004),quad?0x6a7bca:silver,true,alloy)
     }
   }
 }
 const parts=[flares,splitter,diffuser,outlets];
 function kit(p,kind,choice,level){
   const key=((p.id*4+kind)*4+choice)*2+level;
   if(kits[key])return kits[key];
   const g=new MeshKit(p.H);
   parts[kind](g,p,choice,level);
   if(kind)sculpt(g,p);
   return kits[key]=g.batch(96)
 }
 function draw(c,m,p,level,hp,col,condition,swing,cab=false){
   const {stripe,wing,wide,front,rear,exhaust}=c.mods;
   if(hp<.25&&!c.shopPreview)return;
   if(stripe){
     const wrap=vinyl(p,stripe,level);
     put(wrap.hood,m,col,condition,0,0,swing);
     if(!cab)put(wrap.sides,m,col,condition,0,0,swing)
   }
   if(cab)return;
   if(wing)put(spoiler(p,wing,level),m,col,condition,0,0,swing);
   if(!(wide||front||rear||exhaust)||!eligible.has(p.id))return;
   if(wide)put(kit(p,0,wide,level),m,col,condition,0,0,swing);
   if(front)put(kit(p,1,front,level),m,col,condition,0,0,swing);
   if(rear)put(kit(p,2,rear,level),m,col,condition,0,0,swing);
   if(exhaust&&!electric.has(p.id))put(kit(p,3,exhaust,level),m,col,condition,0,0,swing)
 }
 return draw
})();
