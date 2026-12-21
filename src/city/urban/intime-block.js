// Yizhou Avenue / Tianfu 4th Street. A single surveyed block, with the
// department store at the northwest, an open diagonal court and a second,
// lower strip of shops following the arc towards Jitai Road.
const IntimeBlock=(()=>{
 const stone=0xe6ddcf,silver=0xc1c9c7,steel=0x34424c,brass=0xb9926c,night=0x202e3b;
 // x,z,width,depth,rotation, 0 tower / 1 shops / 2 or 3 department store,
 // entrance side, optional tower height and storey count.
 const wings=[
   [-1700.5,-133,75,144,0,2,3],
   [-1626,-174,60,63,0.036,2,2],
   [-1629,-104,48,54,0.179,2,0],
   [-1559,-164,50,88,-0.135,3,2],
   [-1502,-172,42,73,0.02,2,2],
   [-1448,-112,47,61,-0.199,3,0],
   [-1416,-174,34,62,-0.11,2,1],
   [-1714,-1,43.8,39.5,0.014,0,3,92.17,22],
   [-1650,0,41.94,40.74,0.019,0,0,82.8,20],
   [-1354.5,-187,38.94,36.74,-0.24,0,1,106.8,26],
   [-1587,-14,39.34,33.14,0.401,0,0,78.2,20],
   [-1537,-34,39.59,34.11,0.39,0,0,83.1,21],
   [-1491,-57,38.39,32.31,0.395,0,0,72.3,18],
   [-1697,-41,77,18,0.014,1,0],
   [-1594,-60,38,21,0.38,1,0],
   [-1550,-88,55,21,0.471,1,0],
   [-1500,-111,30,28,-0.135,1,3],
   [-1456,-191,31,41,0.064,1,2],
   [-1443,-47,36,29,-0.111,1,0]
 ];
 function office(b){
   const H=b.H,W=b.w,D=b.d,l=b.levels-1;
   // A glass lantern and a steel lip run round the building without a
   // solid equipment penthouse filling the entire top storey.
   const cap=blockAt(b,l,'trim',0,H+1.147,0,W*.53,2.37,D*.374,0x566575,49);
   for(let i=-2;i<=2;i++)band(b,cap,i*3.266,H+2.69,0,2.47,.937,D*.29,0x7b8892,49);
   const loop=roundedOutline(-W*.49,W*.49,-D*.49,D*.49,3.12,3);
   for(let i=0;i<loop.length;i++){
     const f=TianfuSky.ribbonSide(b,loop[i],loop[(i+1)%loop.length]),L=f.len+.089;
     const rim=f.put(l,'trim',0,H+1.772,0,L,3.59,.31,0xbcced6,6);
     f.trim(rim,0,H+3.571,.022,L+.047,.282,.747,night);
     if(L>6){
       for(let j=-4;j<=4;j++)f.trim(rim,j*L*.11,H+1.761,.169,.141,3.641,.148,steel);
       f.light(rim,0,H+.177,.231,L,.107,.141,0xfdf0c3,0xffdf91)
     }
     const apron=f.put(0,'trim',0,10.63,.688,L+.31,.952,1.97,stone,48);
     f.trim(apron,0,9.573,.992,L+.313,1.23,.947,steel);
     f.trim(apron,0,5.13,.778,L+.21,.558,1.824,stone,48)
   }
   for(let k=0;k<4;k++){
     const f=streetSide(b,k);
     for(let s of [-1,1])for(let j=0;j<b.levels;j++){
       if((k*3+s+j)%3===0)continue;
       const y=(j+.62)*b.step,u=s*(5.77+(j%2)*6.541);
       // Tilted vent with a dark opening immediately above the sash.
       const o=f.put(j,'trim',u,y,.216,1.53,1.126,.178,0x18242a,4);
       const [x,z]=f.pt(u,.476);band(b,o,x,y+.12,z,1.4,.951,.121,0x7996a8,6,f.a,-.37)
     }
   }
 }
 function lens(b,x,z,rx,rz,a){
   const N=18,l=b.levels-1,H=b.H,apex=[x,H+3.55,z];
   // One rounded triangle sampled at equal angles. The raised milky
   // rim, inset blue glass and radial rafters share the same control ring.
   const pt=(i,r,y)=>{
     const t=TAU*i/N,s=r*(1+.156*cos(t*3)),u=rx*s*sin(t),v=rz*s*cos(t);
     return [x+u*cos(a)+v*sin(a),H+y,z-u*sin(a)+v*cos(a)]
   };
   const pts=Array.from({length:N},(_,i)=>pt(i,1,.732));
   for(let i=0;i<N;i++){
     const A=pts[i],B=pts[(i+1)%N],C=pt(i,.79,1.34),D=pt(i+1,.79,1.34);
     const f=TianfuSky.ribbonSide(b,[A[0],A[2]],[B[0],B[2]]);
     const beam=f.put(l,'trim',0,H+.441,0,f.len+.14,.93,.466,stone,4);
     beam.intimeGlass=true;
     triPanel(b,beam,A,B,C,0xf3f3eb,4);triPanel(b,beam,B,D,C,0xf3f3eb,4);
     triPanel(b,beam,C,D,apex,i%2?0x90b3be:0x88adbd,6);
     longBeam(b,beam,...C,...D,.22,silver,4);
     longBeam(b,beam,...C,...apex,.156,0xd9dcdf,4);
     longBeam(b,beam,...pt(i,.42,2.38),...pt(i+1,.42,2.38),.126,0xcbd4d7,4)
   }
 }
 function doorGlass(b,k,curved){
   const f=streetSide(b,k),w=11.42,H=b.H;
   const glass=f.put(0,'trim',0,10.399,1.468,w*1.88,10.33,.512,0xceefff,615,1.43,.792);
   for(let j=-4;j<=4;j++)f.trim(glass,j*2.621,10.437,1.82,.126,10.48,.21,night);
   for(let j=-2;j<=2;j++)f.trim(glass,0,10.421+j*2.229,1.832,21.277,.097,.211,steel);
   for(let s of [-1,1]){
     const flank=f.put(0,'trim',s*12.06,10.27,1.628,3.11,10.534,1.996,s<0?stone:steel,s<0?48:4);
     if(s>0)for(let j=0;j<16;j++)f.trim(flank,12.07,5.36+j*.652,2.68,3.29,.134,.463,0x344454);
     const [u,v]=f.pt(s*4.54,4.424);
     for(let j of [-1,1]){
       const [a,c]=f.pt(s*4.54+j*1.81,1.913);
       longBeam(b,flank,u,4.918,v,a,7.546,c,.104,silver,4)
     }
   }
   const plate=f.put(0,'trim',0,4.862,2.641,12.091,.336,4.254,steel);
   for(let j=-8;j<=8;j++)f.light(plate,j*.695,4.678,4.63,.314,.182,.148,0xffe8bc,0xffbb61);
   const span=t=>f.pt(t*14.9,curved?2.027+2.262*(1-t*t):3.64);
   for(let j=-4;j<4;j++){
     const e=TianfuSky.ribbonSide(b,span(j*.25),span((j+1)*.25));
     const skin=e.put(0,'trim',0,H-4,0,e.len+.128,8.144,.72,curved?stone:0xc7d7db,curved?617:6);
     e.trim(skin,0,H-7.96,-1.64,e.len+.256,.44,4.001,night,4);
     e.light(skin,0,H-8.208,-.52,.296,.071,.326,0xffedc8,0xffce78)
   }
   f.board(0,0,H-3.44,curved?4.79:4.109,16.434,4.163,613,steel)
 }
 function skywalk(b,x,z,width){
   const y=b.H-2.12,X=x-b.x,Z=z-b.z;
   const span=blockAt(b,b.levels-1,'trim',X,y,Z,width,4.11,7.186,0xa4bdcc,6);
   for(let i=-1;i<=1;i+=2){
     band(b,span,X,y+2.093*i,Z,width+.442,.448,7.61,silver,4);
     band(b,span,X,y-1.914,Z+3.73*i,width,.095,.136,0xffdea2,7)
   }
   for(let j=-2;j<=2;j++)band(b,span,X+j*width*.192,y,Z,.196,4.177,7.417,steel)
 }
 function build(){
   for(let [i,[x,z,w,d,rot,t,k,H,F]] of wings.entries()){
     const dept=t>=2,tower=!t,primary=i===0||i===2,rad=tower?2.92:min(w,d)*(dept?.229:.197);
     const b=cornerOffice(91,...refPixel(91,x,z),w,d,H||(t===1?16.9:t===2?23.84:21),F||(t===1?3:t===2?4:5),
       '银泰城 · '+(tower?'办公楼':dept?'百货':'街区'),{
         rad,arcs:t===1?2:3,rot,stepW:dept?20.41:14.71,pitch:tower?1.298:2.156,side:k,
         sign:dept?508:0,poster:!primary&&t!==1?508:0,frame:tower?0xa8bac4:0xdebfa6,
         glass:tower?0xcedbdf:0xdef3f9,skin:t===1?187:185,bar:dept?3.33:0,
         clad:dept?2.024:0,light:dept,edge:true,lip:tower?.115:.687,roof:false
       });
     b.intimeFace=k;
     if(tower){office(b);continue}
     if(!dept)continue;
     if(primary)doorGlass(b,k,i===2);
     if(i===0){
       lens(b,0,-32.4,23.1,26.9,.53);
       skywalk(b,-1659.44,-175.92,12.54);
       skywalk(b,-1656.1,-105.13,19.86);
       for(let x of [-1,1])greenDeck(b,0,x*25.62,35.77,b.H,7.1,31.32)
     }else if(i===1)lens(b,0,.42,20.1,20.291,-.18);
     else greenDeck(b,0,0,0,b.H,min(w*.7,23.42),min(d*.29,11.2));
     // Rounded front over the southern pedestrian crescent.
     if(i===2)for(let s of [-1,1]){
       const f=streetSide(b,0);
       const p=f.put(0,'trim',s*12.25,3.693,.466,.482,7.31,1.411,stone,48);
       f.light(p,s*12.25,3.734,1.21,.207,7.24,.121,0xf9e8d2,0xffcb87)
     }
   }
   for(let [i,x,z,r] of [[0,-1674,-27,3.62],[1,-1528,-123,3.29],[2,-1455,-157,3.02],[3,-1614,13,4.13]]){
     for(let j=0;j<12;j++){
       const a=j*PI/6,w=r*.542;
       const q=piece(null,'trim',x+sin(a)*r,.478,z+cos(a)*r,w,.956,.434,0xc2ab8b,48,0,a);
       form(q,q.x,1.036,q.z,w+.095,.209,.665,0x766758,49,a);
       if(j%4===0)compactTree(x+sin(a)*r*.62,z+cos(a)*r*.62,1.13,(i+j)%3)
     }
   }
   for(let [x,z,a] of [[-1743,-166,-HPI],[-1627,-66,.04],[-1494,-25,.497],[-1324,-197,1.116]])kioskSign(91,...refPixel(91,x,z),7.96,a,508)
 }
 plantYard(91,182,116,268,171,({g,radar})=>{
   cityStroke(g,[[-1747,-211],[-1747,34],[-1636,35],[-1485,-11],[-1407,-18],[-1309,-213]],radar?'#516165':'#c9c1af',0,true);
   for(let p of [
     [[-1739,-30],[-1664,-26],[-1621,-48],[-1541,-67],[-1478,-86],[-1441,-170],[-1385,-195]],
     [[-1661,-46],[-1659,-129],[-1595,-151],[-1590,-213]],
     [[-1513,-112],[-1476,-138],[-1479,-211]]
   ]){
     cityStroke(g,p,radar?'#5f6d6a':'#b8ae9c',7.477);
     cityStroke(g,p,'#e8d0a2',1.246)
   }
   for(let [x,z,r] of [[-1674,-27,5.1],[-1528,-123,4.5],[-1455,-157,4.28],[-1614,13,5.57]]){
     g.beginPath();g.arc(x,z,r,0,TAU);g.strokeStyle='#f1dbbf';g.lineWidth=1.53;g.stroke()
   }
 });
 return {build}
})();
