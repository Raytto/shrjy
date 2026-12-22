// First-person egg cake cart. Coordinates are metres, +Z towards the cook.
// Only transient geometry is added. The guest has no traffic or save slot.
const CakeArt=(()=>{
 const ink=0x202b35,teal=0x14766c,pine=0x164740,mint=0x42a38a,
   chilli=0xd74029,honey=0xf6b43b,cream=0xffecbf,bone=0xfff6d7,
   wood=0x965335,chestnut=0x5d3325,brass=0xd99341,copper=0xba5b2e,
   silver=0xd9e2de,steel=0x82999e,rubber=0x172128;
 const plank=.952,panX=-.036,panZ=.079,griddle=1.083,batterX=-.493,batterZ=.014;
 const up=(a,b,t)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k)};
 const tint=(a,b,k)=>round(mix(a>>16,b>>16,k))<<16|round(mix(a>>8&255,b>>8&255,k))<<8|round(mix(a&255,b&255,k));
 const child=(f,x,y,z,p=0,r=0,a=0)=>BModel.frame(f,1000*x,1000*y,1000*z,p,r,a);
 const box=(f,x,y,z,w,h,d,c,a=0,p=0,r=0,id=0,b=dyn)=>model(f,x,y,z,w,h,d,c,id,a,p,r,b);
 const puff=(f,x,y,z,w,h,d,c,a=0,p=0,r=0,id=0)=>model(f,x,y,z,w,h,d,c,id,a,p,r,loose);
 let circles,canvasBatch,pastry,rims,mist;
 const disc=(f,x,y,z,w,h,c,p=0,r=0,d=w,id=0)=>model(f,x,y,z,w,h,d,c,id,0,p,r,circles);
 function rod(f,x,y,z,u,v,w,d,c,flat=d,id=0){
   const dx=u-x,dy=v-y,dz=w-z;
   box(f,(u+x)/2,(v+y)/2,(w+z)/2,d,flat,hypot(dx,dy,dz),c,atan2(dx,dz),-atan2(dy,hypot(dx,dz)),0,id)
 }
 // One bevelled, closed half-disc per side. The hinge turns the upper
 // half of the cake over its filling without stretching its baked skin.
 function halfDisc(){
   const pos=[],uv=[];
   const point=(a,b,c)=>{
     for(const p of [a,b,c]){pos.push(...p);uv.push(.5+.5*p[0],.5+.5*p[2])}
   };
   const at=(i,y,r)=>[cos(i*PI/22)*r,y,sin(i*PI/22)*r];
   const bands=[[-.5,.949],[-.28,1],[.24,.998],[.5,.951]];
   for(let i=0;i<22;i++){
     point([0,.5,0],at(i+1,.5,.951),at(i,.5,.951));
     point([0,-.5,0],at(i,-.5,.949),at(i+1,-.5,.949));
     for(let j=1;j<bands.length;j++){
       const a=at(i,...bands[j-1]),b=at(i+1,...bands[j-1]);
       const c=at(i+1,...bands[j]),d=at(i,...bands[j]);
       point(a,d,c);point(a,c,b)
     }
   }
   point([-.951,.5,0],[.951,.5,0],[.949,-.5,0]);
   point([-.951,.5,0],[.949,-.5,0],[-.949,-.5,0]);
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));
   g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
   g.computeVertexNormals();return g
 }
 function rimBatch(){
   const positions=[],uv=[];
   const p=(i,r,h)=>[r*cos(i*TAU/32),h,r*sin(i*TAU/32)];
   const tri=(x,y,z)=>{
     for(const v of [x,y,z]){positions.push(...v);uv.push(v[0]+.5,v[2]+.5)}
   };
   const profile=[[.5,-.5],[.5,.27],[.486,.5],[.451,.5],[.442,.27],[.442,-.5]];
   for(let i=0;i<32;i++)for(let j=1;j<profile.length;j++){
     const a=p(i,...profile[j-1]),b=p(i+1,...profile[j-1]);
     const c=p(i+1,...profile[j]),d=p(i,...profile[j]);
     tri(a,d,c);tri(a,c,b)
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(new Float32Array(positions),3));
   g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
   g.computeVertexNormals();
   return new Batch(g,12,true)
 }
 const rim=(f,x,y,z,w,h,c)=>model(f,x,y,z,w,h,w,c,0,0,0,0,rims);
 function steamBatch(){
   // Wisps remain anchored above the copper pan, including during a
   // camera move. Distance and age fade out their soft edges.
   const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,
     vertexShader:`
       attribute vec4 detail;
       varying vec2 st;
       varying vec4 hot;
       void main(){
         st=uv;hot=detail;
         gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
       }`,
     fragmentShader:`
       varying vec2 st;
       varying vec4 hot;
       void main(){
         float k=st.y;
         float arc=sin(7.27*k+hot.x)*(.06+.149*k);
         float b=st.x-.5-arc;
         float edge=1.-smoothstep(.018,.108+.157*k,abs(b));
         float fade=smoothstep(.02,.26,k)*(1.-smoothstep(.37,1.,k));
         vec3 c=mix(vec3(1.,.971,.892),vec3(.173,.139,.126),hot.z);
         gl_FragColor=vec4(c,hot.y*edge*fade);
       }`
   });
   return new Batch(new T.PlaneGeometry(),8,true,false,false,mat)
 }
 function prepare(){
   if(circles)return;
   circles=new Batch(new T.CylinderGeometry(.5,.5,1,32),244,true);
   // Keep the cart's warm work surface readable even directly under the awning.
   canvasBatch=new Batch(cube,80,true,false);
   pastry=new Batch(halfDisc(),4,true);
   rims=rimBatch();mist=steamBatch()
 }
 function cart(f,o,t,deck){
   box(f,0,.313,0,1.91,.09,.828,pine);
   for(const side of [-1,1]){
     box(f,0,.592,.421*side,1.836,.559,.043,teal);
     box(f,.903*side,.592,0,.038,.559,.815,teal);
     box(f,.93*side,.887,0,.121,.069,.939,chestnut);
     box(f,0,.887,.441*side,1.836,.069,.068,chestnut);
     box(f,0,.911,.462*side,1.988,.026,.033,brass);
     box(f,.968*side,.911,0,.045,.026,.954,brass);
     box(f,.928*side,.935,0,.096,.031,.94,0xdfad6b);
     box(f,0,.385,side*.398,1.827,.034,.032,brass);
     box(f,0,.778,side*.398,1.827,.029,.032,brass);
     box(f,0,.585,side*.41,.86,.336,.045,chilli);
     box(f,0,.585,side*.435,.822,.303,.011,cream);
     for(let i=-1;i<=1;i++){
       const x=i*.252;
       disc(f,x,.582,side*.45,.236,.015,chilli,HPI);
       disc(f,x,.582,side*.462,.201,.018,bone,HPI);
       disc(f,x+.012,.574,side*.476,.113,.017,honey,HPI);
       disc(f,x-.008,.598,side*.484,.031,.01,bone,HPI)
     }
     for(const q of [-1,1]){
       const x=.723*q,z=side*.41;
       box(f,x,.347,z,.072,.321,.07,pine);
       disc(f,x,.219,z,.434,.102,rubber,HPI);
       disc(f,x,.219,z+.053*side,.328,.02,silver,HPI);
       disc(f,x,.219,z+.064*side,.29,.015,ink,HPI);
       for(let k=0;k<6;k++)box(f,x,.219,z+.074*side,.016,.297,.017,steel,0,0,k*PI/6);
       disc(f,x,.219,z+.088*side,.096,.046,honey,HPI);
       box(f,.797*q,.621,z,.145,.018,.029,cream)
     }
   }
   box(f,0,deck-.049,0,1.762,.021,.821,chestnut);
   for(let i=0;i<10;i++)box(f,0,deck-.024,-.369+.082*i,1.764,.048,.08,i%2?0xe9b86e:0xe1ac64);
   for(const q of [-1,1])box(f,0,.936,q*.44,1.756,.03,.054,0xe4ad62);
   for(const q of [-1,1]){
     box(f,.985*q,.944,0,.032,.048,.953,wood);
     for(const k of [-1,1])disc(f,.914*q,.96,.379*k,.106,.072,brass)
   }
   const rise=up(.02,.59,o),unfurl=up(.29,.99,o),height=1.103+1.119*rise;
   const width=.091+.598*unfurl;
   for(const q of [-1,1]){
     for(const k of [-1,1]){
       box(f,.914*q,(height+.958)/2,.379*k,.044,height-.958,.044,pine);
       box(f,.914*q,1.016+.35*rise,.379*k,.062,.121+.7*rise,.061,teal);
       box(f,.914*q,1.051+.688*rise,.379*k,.067,.027,.067,brass)
     }
     box(f,.914*q,height,0,.058,.052,.918,chestnut);
     box(f,0,height,.379*q,1.886,.045,.048,wood)
   }
   box(f,0,height+.04+.108*width,0,2.16,.041,.037,wood);
   for(const q of [-1,1]){
     const z=width*q,y=height-.028*unfurl;
     for(let i=-5;i<=5;i++){
       const c=i%2?0xda492a:cream,x=.2*i;
       box(f,x,height+.057,z*.5,.201,.034,width*1.042,c,0,.235*q,0,0,canvasBatch);
       if(unfurl>.015){
         box(f,x,y-.033*unfurl,z,.2,.123*unfurl,.031,c,0,0,0,0,canvasBatch);
         disc(f,x,y-.095*unfurl,z,.197,.031,c,HPI,0,.117*unfurl)
       }
     }
   }
   if(rise>.1){
     for(let i=-5;i<=5;i++){
       const y=height-.088-.087*(1-i*i/25),x=i*.16;
       if(i<5)rod(f,x,y,-.377,x+.16,height-.175+.087*(i+1)**2/25,-.377,.008,ink);
       box(f,x,y-.016,-.377,.028,.039,.026,brass);
       puff(f,x,y-.05,-.377,.047,.071,.047,i%2?honey:cream,0,0,0,7)
     }
   }
   if(unfurl>.3){
     for(const q of [-1,1]){
       const pend=child(f,.842*q,height-.056,-.392,0,.022*sin(t*2.3+q));
       box(pend,0,-.068,0,.014,.136,.014,wood);
       disc(pend,0,-.152,0,.089,.034,brass);
       puff(pend,0,-.236,0,.147,.203,.147,0xff5026);
       disc(pend,0,-.229,0,.168,.029,honey);
       disc(pend,0,-.32,0,.087,.041,brass);
       for(let i=-1;i<=1;i++)box(pend,i*.017,-.392,0,.014,.122,.011,chilli,0,0,i*.086)
     }
   }
   const shutter=1-up(.02,.43,o);
   if(shutter>.006)for(const q of [-1,1]){
     const end=.882*q;
     for(let i=0;i<8;i++){
       const x=end-(i+.5)*.11*shutter*q;
       box(f,x,.988,0,.109*shutter,.048,.886,i%2?mint:teal)
     }
     box(f,end*(1-shutter),1.014,0,.027,.063,.903,honey);
     box(f,end*(1-.86*shutter),1.034,0,.039,.048,.187,pine)
   }
 }
 function stove(f,t){
   const a=child(f,panX,0,panZ);
   disc(a,0,.975,0,.534,.044,pine);
   disc(a,0,1.004,0,.5,.028,ink);
   disc(a,0,1.026,0,.454,.031,copper);
   disc(a,0,1.047,0,.431,.024,0xff6032,0,0,.431,7);
   for(let i=0;i<14;i++){
     const k=i*TAU/14;
     puff(a,.216*cos(k),1.044,.216*sin(k),.013,.019+.014*abs(sin(i+t*11)),.02,honey,k,0,0,7)
   }
   disc(a,0,1.069,0,.488,.036,chestnut);
   disc(a,0,1.082,0,.502,.028,copper);
   rim(a,0,1.098,0,.494,.022,brass);
   rim(a,0,1.095,0,.469,.021,0x743922);
   disc(a,0,1.084,0,.429,.026,0x433231);
   const handle=child(a,0,1.085,0,-.061,0,-1.005);
   box(handle,0,0,.253,.065,.031,.097,brass);
   box(handle,0,.003,.387,.063,.046,.219,wood);
   box(handle,0,.005,.314,.069,.053,.034,honey);
   for(const z of [.365,.467])disc(handle,0,.029,z,.015,.006,brass);
   // Thermally darkened base, brass lip and inner steel cooking face.
   disc(a,0,griddle+.009,0,.405,.012,0x2a2426);
   const knob=child(a,.162,1.008,.222,.87,0,.57);
   disc(knob,0,0,0,.057,.041,rubber);box(knob,0,.022,.008,.006,.006,.025,chilli)
 }
 // Six distinct cut ingredients. Keep the scatters deterministic under camera
 // motion. The same recipe also dresses the filling on the griddle and scoop.
 const sauce=[0xf9d99c,0xe53634,0x642d24,0xbf471a,0xca8544,0xce803d];
 function sprinkles(f,index,x,y,z,w,d,n){
   for(let i=0;i<n;i++){
     const a=i*2.39996+index,r=sqrt((i+.46)/n),u=x+sin(a)*w*r,v=z+cos(a)*d*r;
     const s=.49+((i*41)%19)/29,h=y+(1-r)*.007,twist=2.004*a+.61*sin(3.256*i);
     if(index===0||index===5){
       box(f,u,h,v,.004*s,.005*s,.032*s,i%3?0xd5782e:0xf4b454,twist,.15*sin(i),.14*cos(a));
       box(f,u+.002,h+.004,v,.003*s,.005*s,.026*s,i%2?0xffb644:0xb9652b,twist+1.27,.24);
       if(index===5&&i%3===0)box(f,u,h+.006,v,.008,.002,.038,0x273e2b,twist+.4,.1,.13)
     }else if(index===1){
       if(i%4===0)puff(f,u,h-.001,v,.025,.013,.024,0xaf1228,a);
       else box(f,u,h+.004,v,.003,.002,.006,i%3?0xffb656:0xffaf93,a)
     }else if(index===2){
       if(i%3===0)box(f,u,h+.003,v,.022,.013,.015,i%2?0x462021:0x8e4430,a,.07,.12);
       else box(f,u,h+.001,v,.005,.003,.026,0xac5d3a,a)
     }else if(index===3){
       box(f,u,h,v,.012,.012,.026*s,[0xe78924,0xa42b13,0x6e8530,0xf4aa35,0xe13a1f][i%5],a,.24,.14)
     }else{
       if(i%3===0)puff(f,u,h+.001,v,.015,.013,.021,0xf6ca7d,a);
       else box(f,u,h+.002,v,.004,.003,.009,i%2?0x272129:0xffe5a3,a)
     }
   }
 }
 const potX=i=>.325+.202*(i%2),potZ=i=>-.21+.205*floor(i/2);
 function counter(f){
   const a=child(f,batterX,0,batterZ);
   disc(a,0,.968,0,.294,.031,teal);
   disc(a,0,1.006,0,.308,.068,steel);
   disc(a,0,1.075,0,.355,.103,cream);
   disc(a,0,1.075,0,.358,.029,0x347a86);
   rim(a,0,1.136,0,.375,.035,0x236078);
   rim(a,0,1.141,0,.359,.026,bone);
   disc(a,0,1.136,0,.337,.02,0xd69032);
   disc(a,0,1.14,0,.328,.014,0xffd66a);
   for(let i=0;i<15;i++){
     const r=.042+.105*(i%5)/4;
     disc(a,sin(i*2.41)*r,1.148,cos(i*2.41)*r,.005+i%3*.003,.002,cream)
   }
   // Eggs, tea towel and neatly stacked paper sleeves.
   box(f,-.508,.981,-.286,.351,.055,.177,0xa17c43);
   for(let i=0;i<6;i++){
     const x=-.617+.109*(i%3),z=-.329+.088*floor(i/3);
     disc(f,x,1.013,z,.093,.041,0xd49856);
     puff(f,x,1.066,z,.078,.109,.079,i%2?bone:0xf2b478,0,.22*sin(i),.12)
   }
   box(f,-.742,.981,.041,.142,.055,.496,0xfbdec3);
   for(let i=-2;i<=2;i++)box(f,-.742,1.011,.046+.088*i,.142,.006,.019,0xf1956b);
   const paper=child(f,.774,.987,.213,0,0,-.12);
   box(paper,0,0,0,.228,.069,.296,cream);
   for(let j=0;j<4;j++)box(paper,0,-.021+.016*j,0,.234,.005,.299,0xdeae72);
   box(paper,0,.037,.073,.231,.004,.039,chilli);
   disc(paper,0,.038,-.032,.089,.006,bone);
   disc(paper,.007,.042,-.035,.048,.005,honey);
   const jug=child(f,.761,0,-.179);
   disc(jug,0,1.033,0,.144,.166,teal);
   disc(jug,0,1.112,0,.155,.017,cream);
   disc(jug,0,1.116,0,.12,.012,pine);
   for(let j=-2;j<=2;j++){
     const l=.26+.044*cos(j+1);
     rod(jug,j*.015,1.114,.006,j*.039,1.111+l,j*.016,.01,j%2?wood:brass)
   }
   box(f,.426,.989,0,.439,.065,.654,pine);
   box(f,.426,1.033,0,.439,.025,.646,brass);
   for(let i=0;i<6;i++){
     const x=potX(i),z=potZ(i);
     box(f,x,1.04,z,.195,.054,.196,steel);
     box(f,x,1.066,z,.195,.013,.196,silver);
     box(f,x,1.068,z,.173,.016,.173,0x575752);
     box(f,x,1.071,z,.164,.013,.165,sauce[i]);
     if(!i)for(let j=-1;j<=1;j++)puff(f,x+j*.046,1.082,z,.051,.03,.154,bone,.02);
     sprinkles(f,i,x,1.081+(i===0?.015:0),z,.078,.077,i%3?16:23)
   }
 }
 // Edible geometry: one colour ramp for the batter, a darker porous
 // underside, blisters above the steam line and seasoning on the inner half.
 const face=griddle+.015;
 function filling(f,i,x,y,z,k){
   if(k<=.002||i<0)return;
   const p=child(f,x,y,z);
   p.scale(V(sqrt(k),k,sqrt(k)));
   if(!i){
     for(let j=-3;j<=3;j++){
       const u=.035*j;
       puff(p,u,.012,.005,.052,.025,.083-.012*abs(j),bone,j*.106);
       puff(p,u,.016,.004,.033,.03,.052-.008*abs(j),0xfff1bf)
     }
   }else{
     puff(p,0,.013,0,.233,.035,.093,sauce[i]);
     for(let j=-2;j<=2;j++)puff(p,j*.043,.016,.017*cos(j*8),.064,.031,.069,sauce[i])
   }
   sprinkles(p,i,0,.03,0,.111,.044,i===5?39:31)
 }
 function pancake(f,h,k,i,fill,turn,t){
   if(k<.005)return;
   const radius=.167*sqrt(k),thick=.014+.012*up(.05,.56,h);
   const toast=up(.08,.63,h),burn=up(.847,1,h);
   const top=tint(tint(0xffdd73,0xfbc355,toast),0x4c2821,burn);
   const bottom=tint(tint(0xedaa36,0xc6701b,toast),0x2b1d20,burn);
   const flake=tint(tint(0xf6b642,0xcf761a,toast),0x1b1214,burn);
   // Pivot at the diameter. The rolled edge is high enough to enclose
   // the cream and deliberately leaves a narrow visible line of filling.
   for(let side=0;side<2;side++){
     const p=child(f,0,thick*.5+side*turn*(thick+.023),0,
       -side*turn*(PI-.094),0,side*PI);
     model(p,0,0,0,radius,thick,radius,side?tint(top,bottom,up(.29,.72,turn)):top,0,0,0,0,pastry);
     const out=side&&turn>.49?-1:1,ht=out*(thick*.5+.00095);
     for(let j=0;j<28;j++){
       const a=.077+(PI-.154)*((j*37+side*11+.61*sin(5.2*j))%29)/29;
       const r=radius*(.091+.802*sqrt((j*7%29+.71*abs(cos(j)))/29));
       const u=r*cos(a),v=r*sin(a);
       const ripple=(1-toast)*(.5+.5*sin(t*4+j))*.0016;
       const d=(.003+.0082*(j%5)/5+max(0,h-.55)*.032+ripple)*k;
       if(j%3===0&&out===1&&h<.6){
         puff(p,u,ht,v,d*1.38,.0034+ripple,d*1.23,tint(0xffefad,0xf1a130,toast))
       }else{
         const mark=out<0?(j%3?0x994616:0xe69430):j%4?flake:0xffdb7c;
         disc(p,u,ht,v,d,.002,tint(mark,0x231715,burn),0,0,d*(.61+.163*(j%4)))
       }
     }
   }
   const press=up(.651,.989,turn);
   filling(f,i,0,thick,.066+.026*press,fill);
   // As the tongs press down, the filling spreads toward the curved seam.
   // Keep the recipe legible even when looking down at a closed cake.
   if(i>=0&&press>.015)for(let j=-6;j<=6;j++){
     const u=j*.022,v=sqrt(radius*radius-u*u)-.025+.019*press;
     const cream=i===0,dark=i===5&&j%2;
     const base=cream?bone:sauce[i],accent=dark?0x1c442c:[0xd18227,0xff8164,0x341618,0xf98826,0x2b2527,0xfbb84e][i];
     puff(f,u,thick+.016,v,.032,.029*press,.03,base,j*.371);
     box(f,u+.003,thick+.019,v+.014,.006,.008*press,.022,accent,j*.772,.37,.13)
   }
 }
 function vapour(f,h,t,s){
   const burned=up(.886,1,h);
   for(let j=0;j<5;j++){
     const k=(t*.657+.27*j)%1,height=.115+.112*k+burned*.058;
     const density=(.269+.124*burned)*s*sin(PI*k);
     model(f,.109*sin(9.35*j+1)+.024*sin(k*5+j),.042+k*.098+height*.5,-.072+.069*cos(j*3.3),
       .082+.029*k,height,1,cream,9*k-4*t+j,0,-.36,.076*sin(k*6),mist,density,burned)
   }
 }
 // Both tools and the packet share the same wrist pose as the cook's
 // fingers. The player supplies actual skin and coat colours.
 function grip(f,q,x,y,z,a,carry=false){
   const s=People.of(player,true),skin=s.skin,tone=BModel.tone(skin,.83);
   const wrist=V(x+.045*q,y-.025,z+.046);
   const elbow=V(.361*q+x*.186,1.091+.218*(y-1.09),z+.427);
   const shoulder=V(.489*q+x*.134,1.068,1.268);
   const upper=People.art.put(People.art.segment(f,shoulder,elbow,.263));
   upper(0,-136,0,143,286,149,s.coat,2);
   upper(0,-245,0,146,32,152,BModel.tone(s.coat,.88),2);
   const sleeve=People.art.put(People.art.segment(f,elbow,wrist,.25));
   sleeve(0,-94,0,129,191,132,s.coat,2);
   sleeve(0,-188,0,135,28,133,BModel.tone(s.coat,.67),1);
   sleeve(0,-174,0,136,7,134,s.trim,1);
   sleeve(0,-223,0,86,71,84,skin,2);
   const base=child(f,x,y,z,carry?.11:.29,.16*q,a);
   const hand=People.art.put(base);
   hand(35*q,0,21,69,92,101,skin,2);
   for(let j=0;j<4;j++){
     const v=(j-1.5)*21;
     hand(5*q,-18,v+6,61,37,21,j%2?skin:tone,2,.11*q);
     hand(-19*q,-5,v,23,43,21,skin,2,-.27*q)
   }
   hand(18*q,27,-14,53,31,43,skin,2,-.42*q);
   hand(-8*q,36,-23,39,29,37,skin,2,.05*q);
   hand(-11*q,51,-22,15,4,21,BModel.tone(skin,1.18),2)
 }
 function ladle(f,k,t){
   const approach=up(.01,.31,k),back=up(.669,.987,k),at=approach-back;
   const pour=up(.301,.477,k)-up(.669,.82,k),empty=up(.344,.652,k);
   const x=mix(batterX,panX-.061,at),z=mix(batterZ,panZ-.037,at);
   const y=1.15+at*.193+.063*sin(at*PI)+pour*.019;
   const bowl=child(f,x,y,z,0,-pour*1.05);
   disc(bowl,0,-.013,0,.125,.039,steel);
   disc(bowl,0,.006,0,.141,.017,silver);
   disc(bowl,0,.014,0,.148,.007,0xf6f8f0);
   disc(bowl,0,.014,0,.133,.008,0x68797a);
   const amount=at<.15&&k>.5?1:1-empty;
   if(amount>.013)disc(bowl,.031*(1-amount),.016,0,.13*sqrt(amount),.009,0xffd768);
   const sx=x-.035,sy=y+.043,sz=z+.017;
   rod(f,x,y,z,sx,sy,sz,.016,silver);
   rod(f,sx,sy,sz,x-.203,y+.132,z+.193,.021,steel);
   rod(f,x-.139,y+.099,z+.126,x-.269,y+.17,z+.259,.036,wood,.027);
   rod(f,x-.148,y+.105,z+.134,x-.165,y+.114,z+.151,.041,honey,.032);
   if(k>.001&&k<.99){
     const move=up(.005,.09,k)-up(.884,.986,k);
     grip(f,-1,x-.208-.204*(1-move),y+.133-.176*(1-move),z+.208+.346*(1-move),-.58)
   }
   const strength=up(.322,.389,k)-up(.605,.683,k);
   if(strength>.01){
     const startX=x+.067*cos(1.05*pour)+.016*sin(1.05*pour);
     const startY=y-.067*sin(1.05*pour)+.016*cos(1.05*pour);
     let u=startX,v=startY,b=z;
     for(let j=1;j<=6;j++){
       const r=j/6,nx=mix(startX,panX,r)+.008*sin(PI*r);
       const ny=mix(startY,face+.011,r*r),nz=mix(z,panZ,r);
       const w=(.018+.004*sin(t*15+j))*(1.164-.277*r)*sqrt(strength);
       rod(f,u,v,b,nx,ny,nz,w,0xffd869,w);
       puff(f,nx,ny,nz,w*1.11,w*.94,w*1.11,0xffd869);
       u=nx;v=ny;b=nz
     }
     for(let j=0;j<6;j++){
       const a=j*2.54,r=(t*2.5+j*.23)%1;
       puff(f,panX+.045*r*cos(a),face+.014+.023*sin(r*PI),panZ+.061*r*sin(a),
         .008,.009,.009,0xffefab)
     }
   }
 }
 function spoon(f,i,k){
   const fade=1-up(0,.146,k)+up(.853,1,k);
   const near=up(.123,.49,k)-up(.711,.896,k),swing=sin(near*PI);
   const x=mix(potX(i),panX+.014,near)+.432*fade,z=mix(potZ(i),panZ+.061,near)+.609*fade;
   const y=1.106+.146*swing+.101*near+.128*fade;
   const pour=up(.4,.64,k)-up(.73,.93,k),weight=up(.112,.213,k)-up(.447,.693,k);
   const tool=child(f,x,y,z,0,pour*.941);
   disc(tool,0,0,0,.081,.013,silver,0,0,.109);
   rod(f,x,y,z,x+.119,y+.053,z+.104,.018,silver,.011);
   rod(f,x+.114,y+.051,z+.101,x+.245,y+.108,z+.214,.027,teal,.021);
   if(weight>.002){
     const lump=child(f,x-.028*pour,y+.012-pour*.011,z);
     lump.scale(V(.42,.77,.69));filling(lump,i,0,0,0,weight)
   }
   if(k>.49&&k<.661){
     const v=(k-.49)/.171;
     puff(f,panX,1.218-.08*v*v,panZ+.05,.078,.025,.05,sauce[i])
   }
   grip(f,1,x+.174,y+.072,z+.161,.72)
 }
 function tongs(f,k){
   const reach=up(0,.185,k)-up(.79,1,k),turn=up(.163,.831,k);
   const a=turn*(PI-.143),gap=.002+.024*(1-reach);
   const x=panX+.057+.52*(1-reach),y=face+.011+.039*turn+.139*sin(a)+.137*(1-reach);
   const z=panZ-.139*cos(a)+.659*(1-reach);
   const u=x+.232,v=y+.12,w=z+.245;
   for(const s of [-1,1]){
     const h=y+s*(.011+gap),hx=u+s*.006;
     rod(f,x,h,z,hx,v+s*.008,w,.023,silver,.011);
     rod(f,x+.113,h*.51+v*.49,z+.12,hx,v+s*.008,w,.028,s===1?chilli:wood,.016);
     for(let j=-1;j<=1;j++)box(f,x+.015*j,h,z,.012,.011,.039,steel,.46)
   }
   disc(f,u,v,w,.039,.031,brass,.86);
   grip(f,1,u-.03,v-.018,w-.016,.68)
 }
 function carrying(s){
   if(s.phase==='give')return up(.078,.722,s.progress);
   return s.phase==='leave'||s.phase==='paid'?1:0
 }
 // At hand-off the cook and customer use the same packet transform. Once
 // accepted it is attached to the customer, including while turning away.
 function customer(f,s){
   const {phase,progress:k,look=0,anim:t}=s;
   if(['pack','setup','wait','close'].includes(phase))return;
   const enter=phase==='walk',leaving=phase==='leave';
   const step=leaving?up(.106,1,k):enter?1-(1-k)*(1-k*.12):1;
   const travel=2.67*(leaving?step:1-step),reach=carrying(s);
   const stride=(enter?1-up(.81,1,k):leaving?up(.108,.26,k):0);
   const pace=(2.67-travel)*TAU/.974,move=sin(pace)*stride;
   const wave=phase==='greet'?up(0,.21,s.t)-up(1.141,1.57,s.t):0;
   const thanks=phase==='paid'?up(0,.192,s.t)-up(.787,1.16,s.t):0;
   const smile=phase==='greet'||phase==='paid';
   const bob=abs(move)*.045+.005*sin(2.6*t+look);
   const sway=.024*move,turn=leaving?up(.008,.252,k):0;
   const bodyPose=trs(M(),sway+(leaving?.673:-.288)*travel/2.67,0,-1.03-travel,1,1,1,
     turn*(PI-.23)+.064*stride*move);
   const base=M().multiplyMatrices(f,bodyPose);
   const hip=child(base,0,.828+bob,0),body=child(hip,0,0,0,.047+.08*stride+.093*reach,.039*move,.087*move);
   const nod=thanks*(.119+.168*sin(7*s.t))+.017*sin(3.77*t);
   const head=child(body,0,.695,.028,smile?nod:.122+nod,.026*sin(t*2.05),.046*cos(t*1.37)-.074*turn);
   const style=outfit(look);
   const art=People.art;
   art.torso(style,body,hip);art.head(style,head,t,{offset:look*.723,expression:smile?'smile':''});
   accessories(look,style,body,head);
   for(const q of [-1,1]){
     const strideZ=q*.247*move,raise=.112*max(0,-q*cos(pace))*stride;
     const foot=V(q*.142,.114+raise,strideZ);
     art.leg(style,base,q,V(q*.13,.703+bob,0),V(q*.145,.421+.48*raise,.066+.578*strideZ),
       foot,child(base,foot.x,foot.y,foot.z,raise*1.58));
     const salute=q<0?wave+thanks:0;
     const passing=reach*(q>0?1:(1-thanks)*(1-turn));
     const x=q*(.341+.243*salute-.22*passing);
     const y=.732+bob+.741*salute+passing*(.465-.119*turn);
     const z=.111-.177*q*move+.203*salute+passing*(.377-.09*turn);
     const elbow=V(q*(.383+.136*salute-.071*passing),.931+bob+.235*salute+.041*passing,.095+.121*passing+.105*salute-.09*move*q);
     const hand=V(x-.086*salute*sin(t*15),y,z);
     art.arm(style,base,q,V(q*.339,1.182+bob,.07),elbow,hand)
   }
   if(reach<.001&&phase!=='give')return;
   const packet=child(bodyPose,.08*turn,1.237+bob-.099*turn,.495-.089*turn,.043*move,0,PI*turn*.09);
   if(phase==='give'){
     // Interpolate in cart space up to the shared grip. At this stage the
     // customer faces forward and the packet never crosses the counter.
     const p=packet.elements,lift=up(.052,.32,k);
     const x=mix(panX,p[12],reach),z=mix(panZ,p[14],reach);
     const y=mix(face+.001,p[13],lift)+.085*sin(reach*PI);
     const offer=child(f,x,y,z,.071*sin(PI*reach),0,-.102*sin(PI*reach));
     packageCake(offer,s,up(.019,.306,k));
     const out=1-up(0,.076,k)+up(.768,.998,k);
     grip(f,1,x+.125+.384*out,y-.011-.179*out,z+.105+1.473*out,.37,true)
   }else packageCake(M().multiplyMatrices(f,packet),s,1)
 }
 function packageCake(f,s,k){
   const p=child(f,0,.012*k,-.038*k,.167*k);
   // The top edge of the sleeve stays open so the filling remains visible.
   const scale=1-.177*k;
   p.scale(V(scale,scale,scale));
   pancake(p,s.heat,1,s.filling,1,1,s.anim);
   if(k<.01)return;
   const wrap=child(p,0,-.005,0);
   wrap.scale(V(k,k,k));
   box(wrap,0,0,.089,.372,.01,.212,cream);
   box(wrap,0,.039,-.012,.372,.084,.011,cream);
   box(wrap,0,.081,.028,.372,.006,.087,bone);
   box(wrap,0,.086,.055,.369,.006,.019,chilli);
   for(const q of [-1,1])box(wrap,.182*q,.039,.076,.008,.084,.196,cream,0,.01,-.06*q)
 }
 // The indices are the 24 two-part introductions in cake-guests.js. The
 // same commuter keeps their coat, accessories and hair until they leave.
 const guests=[];
 function outfit(i){
   if(guests[i])return guests[i];
   const choices=[
     {sex:0,top:6,coat:0,hat:1,cap:3,hair:2,glasses:0}, // courier
     {sex:0,top:3,coat:7,hat:0,hair:1,glasses:1},
     {sex:1,top:5,coat:9,hat:0,hair:7,dye:1,face:5,glasses:0}, // auntie
     {sex:1,top:2,coat:11,hat:1,cap:2,glasses:0},
     {sex:0,top:5,coat:2,hat:0,hair:0,glasses:0},
     {sex:1,top:3,coat:1,hat:0,hair:4,dye:0,glasses:2},
     {sex:0,top:1,coat:8,hat:0,hair:2,legs:3,glasses:0},
     {sex:1,top:0,coat:6,hat:0,hair:6,dye:1,glasses:1},
     {sex:0,top:0,coat:10,hat:2,cap:2,glasses:3},
     {sex:0,top:4,coat:4,hat:0,hair:3,glasses:2},
     {sex:1,top:4,coat:7,hat:0,hair:5,dye:2,glasses:0},
     {sex:1,top:2,coat:2,hat:0,hair:4,dye:1,face:5,glasses:2},
     {sex:0,top:2,coat:5,hat:0,hair:3,dye:3,glasses:0},
     {sex:0,top:6,coat:3,hat:1,cap:5,legs:0,glasses:0},
     {sex:1,top:5,coat:4,hat:0,hair:4,dye:7,glasses:0},
     {sex:0,top:3,coat:5,hat:0,hair:0,glasses:1},
     {sex:1,top:1,coat:3,hat:0,hair:8,dye:0,glasses:0},
     {sex:1,top:0,coat:9,hat:1,cap:7,hair:6,legs:2,glasses:0},
     {sex:1,top:3,coat:0,hat:3,cap:4,hair:4,dye:6,glasses:2},
     {sex:0,top:2,coat:10,hat:0,hair:0,dye:5,face:3,glasses:2},
     {sex:0,top:6,coat:1,hat:1,cap:4,hair:1,glasses:0},
     {sex:0,top:5,coat:5,hat:3,cap:5,hair:3,dye:2,glasses:0},
     {sex:1,top:2,coat:0,hat:2,cap:1,hair:5,glasses:3},
     {sex:0,top:4,coat:7,hat:0,hair:1,dye:1,face:3,glasses:0}
   ];
   const bag=({0:0xf9b839,2:0xf37868,8:0x6d8d4b,15:0x345184,16:0x2fab9b,20:0x3aca95,21:0x994337})[i];
   const style=BModel.style({...WardrobeB.generate('cake-cart/'+i),...choices[i]},{bag});
   style.large=i===0||i===20;return guests[i]=style
 }
 function accessories(i,style,f,head){
   if(style.bag)People.art.backpack(style,f);
   if(i===2){
     // A rolled quilt tied to the bag on a sunny day.
     disc(f,0,.494,-.268,.218,.587,cream,0,HPI);
     for(const q of [-1,1]){
       disc(f,q*.174,.494,-.268,.226,.036,chilli,0,HPI);
       disc(f,q*.296,.494,-.268,.162,.013,0xef9e82,0,HPI);
       disc(f,q*.306,.494,-.268,.103,.013,cream,0,HPI)
     }
   }else if(i===14||i===22){
     for(const q of [-1,1])rod(f,q*.128,.432,.186,q*.07,.211,.232,.017,ink);
     box(f,0,.173,.243,.211,.142,.084,ink);
     box(f,0,.206,.243,.216,.046,.089,steel);
     disc(f,0,.166,.313,.115,.095,rubber,HPI);
     disc(f,0,.166,.365,.084,.014,0x214560,HPI);
     disc(f,-.016,.185,.377,.023,.01,0xb4dfec,HPI);
     box(f,.066,.248,.254,.038,.027,.042,chilli)
   }else if(i===21){
     for(const q of [-1,1])rod(f,.14,.054,-.258,.332+q*.036,.695,-.33,.024,brass)
   }else if(i===6){
     box(head,0,.108,.023,.458,.049,.444,cream);
     box(head,0,.108,.248,.118,.029,.013,teal)
   }else if([1,5,7,9].includes(i)){
     for(const q of [-1,1])rod(f,.122*q,.424,.195,0,.19,.236,.016,0x276aa9);
     box(f,0,.141,.243,.102,.123,.012,bone);
     box(f,0,.182,.252,.101,.025,.008,0x2183b6);
     box(f,0,.131,.252,.055,.03,.008,0x9cb9bd)
   }
 }
 function cook(f,s){
   const k=s.progress,h=s.phase==='burn'?1:s.heat,t=s.anim;
   const pour=s.phase==='pour',bake=s.phase==='bake'||s.phase==='burn',fill=s.phase==='fill';
   const fold=s.phase==='fold',done=s.phase==='serve';
   const pan=child(f,panX,face+.001,panZ);
   stove(f,t);counter(f);
   ladle(f,pour?k:0,t);
   if(pour||bake||fill||fold||done||s.phase==='turn'){
     const size=pour?up(.345,.733,k):1;
     pancake(pan,h,size,s.filling,fill?up(.519,.747,k):bake||pour?0:1,done?1:fold?up(.163,.831,k):0,t);
     if(!pour&&h>.074)vapour(pan,h,t,clamp(h*2.21))
   }
   if(fill&&s.filling>=0)spoon(f,s.filling,k);
   if(fold)tongs(f,k)
 }
 function draw(s){
   if(!s?.site)return;
   prepare();
   const {x,y,z,a}=s.site,{phase,progress:k}=s;
   const base=trs(M(),x,y,z,1,1,1,a);
   const o=phase==='pack'?0:phase==='setup'?k:phase==='close'?1-k:1;
   // Telescopic rails lift a single rigid worktop out of the cabinet.
   // Pots, eggs and pans never change shape while the cart is unfolding.
   const depth=.529*(1-up(.308,.887,o));
   cart(base,o,s.anim,plank-depth);
   if(o>.016)cook(child(base,0,-depth,0),s);
   customer(base,s)
 }
 function eye(s,dt){
   if(!s?.site)return false;
   const {phase,progress:k,site}=s;
   const {x,y,z,a=0}=site;
   const lift=phase==='pack'?1:phase==='setup'?1-k:phase==='close'?k:0;
   const focus=['ready','pour','bake','burn','fill','turn','fold','serve'].includes(phase)?1:
     phase==='give'?1-up(.01,.47,k):0;
   const inspect=phase==='fill'||phase==='ready'||phase==='pour';
   const shift=phase==='fill'?.096:phase==='pour'?-.121:0;
   const portrait=clamp((1.38-W/H)/.92);
   const lens=s.cakeLens??={x:shift,y:focus,open:lift,inspect:+inspect};
   const tick=dt>0?dt:1/60;
   lens.x=damp(lens.x,shift,14,tick);lens.y=damp(lens.y,focus,9,tick);
   lens.open=damp(lens.open,lift,12,tick);lens.inspect=damp(lens.inspect,+inspect,11,tick);
   const blend=lens.y,swivel=lens.x,wide=lens.inspect;
   const u=swivel*.57,v=mix(1.16,.648+.157*portrait,blend)+.57*lens.open;
   const h=mix(1.643,1.836,blend)+.149*lens.open;
   const targetX=mix(0,panX+swivel,blend),targetY=mix(1.246,1.122,blend)-.246*lens.open;
   const targetZ=mix(-.076,panZ+.031,blend);
   camera.position.set(x+cos(a)*u+sin(a)*v,y+h,z+cos(a)*v-sin(a)*u);
   camera.lookAt(x+cos(a)*targetX+sin(a)*targetZ,y+targetY,z+cos(a)*targetZ-sin(a)*targetX);
   const dist=hypot(v-targetZ,h-targetY,u-targetX);
   const fov=mix(65,39+8.5*wide,blend);
   const halfSpan=mix(.582,.347+.126*wide,blend);
   camera.fov=min(92,max(fov,2*atan2(halfSpan*H/W,dist)*180/PI));
   camera.updateProjectionMatrix();camera.updateMatrixWorld();viewChanged=false;return true
 }
 // Fixed shop. Its cart and worktop belong to the destructible storefront.
 // Reuse the folding pastry, filling, steam and character rig at street scale.
 let baker,campusBaker;
 function shop(p,q){
   prepare();
   const {x,z}=p.o,a=p.a,base=trs(M(),x,0,z,1,1,1,a);
   const t=q?q.age:-1,near=blip(camera.position,p)<18;
   const pour=up(0,.27,t)-up(.63,.93,t),fill=up(2.67,3.12,t)-up(3.35,3.67,t);
   const fold=up(3.55,4.28,t),serve=up(4.27,5.2,t),reach=up(4.22,4.83,t)-up(5.03,5.58,t);
   const lift=up(4.29,4.61,t),size=up(.25,.76,t),heat=up(.65,2.77,t)*.57;
   box(base,0,1.087,-.143,.57,.094,.556,ink);
   disc(base,0,1.155,-.147,.473,.055,copper);
   disc(base,0,1.184,-.147,.434,.017,0x49322a);
   box(base,0,1.139,.125,.237,.022,.024,q?.cooking?0xffb126:steel,0,0,0,q?.cooking?7:0);
   for(let i=0;i<8;i++){
     const u=(i<4?-1:1)*(.484+.294*(i%2)),v=i%4<2?-.109:.199;
     const col=[0xd39742,0xfff2c2,0xa6391e,0x433027,0xf5d285,0xffb95d,0x892924,0x53944d][i];
     disc(base,u,1.111,v,.259,.146,silver);
     disc(base,u,1.185,v,.237,.017,col);
     if(near){
       for(let j=0;j<7;j++)puff(base,u+.069*cos(j*2),1.192+.004*(j%3),v+.069*sin(j*2),.054,.034,.058,col);
       box(base,u,1.256,v-.059,.022,.191,.021,bone,0,-.43)
     }
   }
   // The crowd index and random streams stay unchanged when entering a shop.
   const style=p.swufe?(campusBaker??={...outfit(4),hat:1,cap:0xffbb49,coat:0x187868,job:3,bag:0}):
     (baker??={...outfit(2),hat:1,cap:bone,coat:0xb13d29,job:3,bag:0});
   const anim=sim*2.3,working=q?.cooking?1:0,lean=.08+.17*working+.21*reach;
   const floor=child(base,0,.046,-1.17+.18*working+.215*reach);
   const pelvis=child(floor,0,.836+.006*sin(anim),0);
   const body=child(pelvis,0,0,.052+.052*working,lean,0,.04*cos(anim));
   const head=child(body,0,.695,.028,.034+.137*working,.012*sin(anim),.028*cos(anim*.35));
   const art=People.art,lod=near?0:1;
   art.torso(style,body,pelvis,lod);art.head(style,head,sim,{expression:reach>.35?'smile':'',lod});
   for(const s of [-1,1]){
     const ankle=V(.151*s,.122,s*.058);
     art.leg(style,floor,s,V(.133*s,.721,0),V(s*.151,.412,.086+.072*working),ankle,child(floor,ankle.x,ankle.y,ankle.z),lod);
     const use=s<0?pour:fill;
     const u=s*(.34-.19*use-.143*reach-.137*(fold-lift));
     const y=1.048+.085*working+.289*use+.211*reach+.062*sin(PI*fold)+.014*cos(anim+s);
     const v=-.664+.181*working+.142*use+.44*reach+.115*(fold-lift);
     const wrist=V(u,y,v),shoulder=V(s*.346,1.236,-1.077+.324*working+.326*reach);
     const elbow=V().lerpVectors(shoulder,wrist,.5);
     elbow.x+=s*.103;elbow.y-=.184-.097*reach;
     art.arm(style,base,s,shoulder,elbow,wrist,lod);
     if(use>.01){
       const end=u*.22;
       rod(base,u,y,v,end,y-.09,-.17,.018,steel);
       disc(base,end,y-.093,-.17,.097,.044,silver);
       if(s<0&&t>.25&&t<.76)disc(base,end,(y+1.09)*.5,-.17,.026,max(.012,y-1.281),cream);
       if(s>0&&t<3.24)disc(base,end,y-.071,-.17,.08,.041,sauce[q.flavour[2]])
     }
   }
   if(!q?.cooking||size<.01)return;
   const u=(q.x-x)*cos(a)-(q.z-z)*sin(a),v=(q.x-x)*sin(a)+(q.z-z)*cos(a);
   const pass=up(4.87,5.2,t);
   const h=mix(1.195+lift*.151,q.base+1.155,pass);
   const tray=child(base,u*.74*pass,h,mix(-.147+.397*serve,max(.32,v-.41),pass),0,0,.077*serve);
   if(lift>.02)box(tray,0,-.018,.051,.385,.015,.282,bone);
   pancake(tray,heat,size,q.flavour[2],up(3.074,3.394,t),fold,sim);
   if(heat>.06&&t<4.27)vapour(tray,heat,sim,clamp(heat*2.1))
 }
 return {eye,draw,shop}
})();
