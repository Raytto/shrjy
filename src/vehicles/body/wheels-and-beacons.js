// Local +X faces out. Rolling is applied before steering, suspension in world Y.
function discKit(kind,level,unmarked=false){
 const steel=kind==='steel',ix=steel?'steel'+level:kind*6+level+(unmarked?3:0);
 if(discs[ix])return discs[ix];
 const g=new MeshKit(),far=level===2,close=level===0;
 const custom=kind>6?kind-6:0;
 const n=far?10:close?(custom?32:kind===6?20:kind===4?22:kind===1||kind===2||kind===5?34:26):13,race=kind===1||kind===2||kind===5||custom&&custom!==3,off=kind===3||kind===6,extra=kind===4;
 const w=steel?.565:custom?[0,.746,.768,.638,.783][custom]:off?.562:race?.78:extra?.606:.683;
 const arc=(x,r,a)=>[x,cos(a)*r,sin(a)*r];
 const ring=(x,r)=>Array.from({length:n},(_,i)=>arc(x,r,i*TAU/n));
 const lathe=(points,col,mat=0)=>g.strip(points.map(a=>ring(...a)),col,true,mat);
 const core=0x141c24,side=0x202833;
 if(far){
   lathe([[-.5,.88],[-.402,1],[.413,1],[.499,.849],[.5,w]],0x161f25,tyre);
   g.face(ring(-.499,.95),core,tyre);g.face(ring(.505,w),off?grey:0x829098,alloy);
   g.face(ring(.512,w*.586),0x354155,tyre);
   return discs[ix]=g.batch(1200)
 }
 g.s=1;
 lathe([[-.48,.89],[-.39,.973],[-.32,1],[.32,1],[.407,.968],[.483,.865],[.498,w]],side,tyre);
 g.s=0;
 g.face(ring(-.475,.897),core,tyre);
 g.face(ring(.245,w+.032),black,matte);
 lathe([[.501,w*1.018],[.503,w*.949],[.458,w*.907],[.22,w*.893]],kind===6?0x728265:kind===5?0xb5945e:0xb7c1ca,alloy);
 lathe([[.496,w+.032],[.502,w+.026]],0x343c44,tyre);
 const spokes=kind===1?5:kind===2?7:kind===3?6:kind===4?8:kind===5?5:kind===6?9:5;
 if(close){
   lathe([[.443,.931],[.453,.915]],0x343d44,tyre);
   lathe([[.471,.882],[.478,.869]],0x10171d,tyre);
   if(!unmarked)for(let i=0;i<n;i++){
      const a=i*TAU/n;
      if(off){
         for(let side of both){
           let lo=[[side*.05,.983,a-.071],[side*.472,.959,a-.098],[side*.478,.95,a+.048],[side*.041,.98,a+.079]];
           let hi=lo.map(([x,r,t])=>[x,1.013,t+.011]);
           let top=hi.map(v=>arc(...v));g.link(lo.map(v=>arc(...v)),top,0x252d34,true,tyre);g.face(top,0x242c34,tyre)
         }
      }else{
         for(let side of both){
            g.q(arc(.128*side,1.001,a),arc(.357*side,.993,a+.055),arc(.356*side,.994,a+.091),arc(.128*side,1.001,a+.025),0x0d1318,tyre);
            g.q(arc(.117*side,1.002,a),arc(.117*side,1.002,a+TAU/n),arc(.086*side,1.002,a+TAU/n),arc(.086*side,1.002,a),black,tyre)
         }
      }
      if(i%7<4){
         g.q(arc(.485,.851,a+.015),arc(.485,.851,a+.119),arc(.493,.816,a+.119),arc(.493,.816,a+.015),off?0x7e8a92:0x414c54,tyre)
      }
   }
   lathe([[.305,w*.718],[.331,w*.727],[.331,w*.355]],0x596678,alloy);
   lathe([[.347,w*.693],[.35,w*.666]],0x8b9ba1,alloy);
   lathe([[.35,w*.519],[.35,w*.484]],0x94a1a5,alloy);
   if(race){
      lathe([[.512,w*.953],[.514,w*.925]],kind===1?0xeda84f:kind===2?0x70d6e3:0xceb57e,alloy);
      for(let i=0;i<18;i++){
         const a=i*TAU/18;
         g.q(arc(.359,w*.61,a),arc(.359,w*.67,a+.07),arc(.359,w*.66,a+.117),arc(.359,w*.591,a+.045),0x243447,matte)
      }
   }
 }
 if(steel){
   // Stamped steel wheel with inset ventilation holes and a ten-stud hub.
   lathe([[.392,.524],[.484,.457],[.455,.338],[.447,.198]],0x908c85,alloy);
   g.disc(.427,0,0,.25,.062,0x655f57,0,matte,close?20:10);
   g.disc(.468,0,0,.145,.097,0x403e3d,0,matte,close?16:8);
   if(close)for(let j=0;j<10;j++){
     const a=j*TAU/10;
     g.disc(...arc(.493,.415,a),.067,.011,0x20252a,0,matte,9);
     g.disc(...arc(.478,.201,a+PI/10),.027,.059,0xc1b8a6,0,alloy,6)
   }
   return discs[ix]=g.batch(144)
 }
 if(custom){
   roadFit.face(g,custom,w,close,lathe);
   return discs[ix]=g.batch(close?256:576)
 }
 let hub=kind===1?0x516175:kind===2?0xd0dce6:kind===3?0x788895:kind===4?0xacbbc0:kind===5?0xc8a376:kind===6?0x5b7357:0xc2cfd6;
 for(let i=0;i<spokes;i++){
    let p=TAU*i/spokes;
    let twin=kind===1||kind===2||kind===5||kind===0;
    let split=twin?2:1;
    for(let j=0;j<split;j++){
       let a=p+(j===1?.073:-.073)*(split-1),end=p+(j===1?.149:-.149)*(split-1)+(kind===1?.22:kind===2?-.12:.03);
       let hw=twin?.063:extra?.106:.171;
       let v=[arc(.511,w*.199,a-hw*1.82),arc(.481,w*.682,end-hw*1.16),arc(.471,w*.977,end-hw),arc(.471,w*.977,end+hw),arc(.481,w*.682,end+hw*1.16),arc(.511,w*.199,a+hw*1.82)];
       g.face(v,hub,alloy);
       if(close){
          g.link(v,v.map(p=>shift(p,-.066)),sc(hub,.54),true,alloy);
          g.q(v[0],v[1],v[2],arc(.512,w*.201,a),sc(hub,1.28),alloy)
       }
    }
    if(close&&off&&kind!==6){
       const [x,y,z]=arc(.519,w*.793,p);g.disc(x,y,z,.038,.026,silver,0,alloy,6)
    }
 }
 g.disc(.496,0,0,w*.296,.058,off?0x4c595f:0x253140,0,alloy,12);
 g.disc(.532,0,0,w*.147,.025,kind===3||kind===1?amber:kind===2?0x7ad4db:kind===5?0x78593f:silver,0,alloy,close?10:6);
 if(close&&kind!==6)for(let i=0;i<5;i++){
    const [x,y,z]=arc(.537,w*.228,i*TAU/5);g.disc(x,y,z,.023,.021,silver,0,alloy,5)
 }
 return discs[ix]=g.batch(close?256:576)
}
// A steering knuckle moves with suspension and yaw, independently of rim spin.
const shoes=[];
function caliper(grade=0){
  if(shoes[grade])return shoes[grade];
  const g=new MeshKit(),outer=[],inner=[];
  for(let k=0;k<7;k++){
     const a=1.409+(.157+.023*grade)*(k-3);
     outer.push([.413,.584*cos(a),.584*sin(a)]);
     inner.push([.421,.36*cos(a),.36*sin(a)])
  }
  g.link(outer,inner,body);
  for(let edge of [outer,inner])g.link(edge,edge.map(u=>shift(u,-.073)),body);
  for(let j of [0,6])g.face([outer[j],inner[j],shift(inner[j],-.073),shift(outer[j],-.073)],iron);
  g.pipe([.429,.114,.457],[.429,-.011,.471],.019,.018,silver,alloy);
  if(grade)for(let i=-grade+1;i<grade;i+=2){
     const a=1.409+.248*i;
     g.disc(.418,.47*cos(a),.47*sin(a),.077,.023,body,0,0,8);
     g.disc(.435,.47*cos(a),.47*sin(a),.046,.011,grade===3?carbon:bright,0,alloy,7)
  }
  return shoes[grade]=g.batch(256)
}
// One shared quad pool for near tyre contact, road glints and wheel spray.
// No persistent particles, no extra light maps and no changes to physics.
// Local anchors, in metres, aligned with the shaped boot. Halos are a
// second, soft component of actual lenses so daylight and night agree.
const markers=[
 [.669,.799,2.238,.437,.787,2.296],[.651,.744,2.277,.438,.738,2.327],
 [.636,.624,2.21,.421,.637,2.266],[.766,.797,2.48,.766,.887,2.49],
 [.696,.809,2.302,.696,.896,2.313],[.683,.579,2.274,.445,.614,2.324],
 [.598,.611,2.332,.404,.621,2.378],[.704,.945,2.435,.469,.946,2.493],
 [1.028,.859,4.141,1.028,.751,4.143],[.912,1.295,2.04,.703,1.301,2.032],
 [.941,1.123,3.104,.722,1.123,3.093],[1.075,.928,2.717,.833,.932,2.716],
 [.651,.759,2.424,.442,.744,2.467],[.99,.895,3.027,.99,.798,3.026],
 [1.026,.927,3.637,1.026,.836,3.637],null,[.187,.711,.974,0,.587,.955]
];
const barTop={12:[.373,1.645,-.028],13:[.859,2.444,2.931],14:[1.023,2.729,3.299]};
function beacon(c,s){return c.siren&&c.hull>c.hullMax*.21&&(floor(sim*4.12)%2===0)===(s>0)}
function beaconTone(id,s){return id===14?s<0?0xff3926:0xffe6ba:s<0?0x228aff:0xff3428}
function serviceBar(c,m,hp,level){
 const id=c.style,top=barTop[id];
 if(!top||id===12)return;
 const [x,y,z]=top;
 for(let s of both){
    if(hp<.29&&s>0)continue;
    const active=beacon(c,s),tint=beaconTone(id,s);
    fit(m,J,s*x,y,z,1,1,1,0,-.009,s*.009);
    cubeAt(J,0,0,-.032,.389,.206,.169,carbon);
    cubeAt(J,0,.012,.009,.357,.166,.124,active?tint:sc(tint,.392),active?7:5);
    if(!level){
       cubeAt(J,0,-.083,-.009,.399,.021,.151,silver);
       for(let j=-1;j<=1;j++)
          cubeAt(J,j*.102,.012,.077,.077,.093,.015,active?j?tint:bright:sc(tint,.65),active?7:5);
       cubeAt(J,0,.097,-.023,.267,.018,.114,active?tint:grey,active?7:5)
    }
 }
}
