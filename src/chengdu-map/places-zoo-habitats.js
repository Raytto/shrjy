// Habitats use local ±X along a viewing rail, -Z towards the visitor.
function rail(x,z,u,v,height=1.19,tall=false,openEnd=false){
 const len=hypot(u-x,v-z),a=atan2(v-z,u-x),n=ceil(len/2.81);
 hit((x+u)/2,(z+v)/2,len,.137,.06,height,a);
 for(let i=0;i<=n-(openEnd?1:0);i++){
   const X=x+(u-x)*i/n,Z=z+(v-z)*i/n;
   box(X,Z,.119,.128,.039,height,ink,0,a)
 }
 for(const h of [.19,.652,height])box((x+u)/2,(z+v)/2,len,.087,h-.043,h+.043,ink,0,a);
 if(tall)fine(()=>{
   const N=ceil(len/.359);
   for(let i=1;i<N;i++)box(x+(u-x)*i/N,z+(v-z)*i/N,.021,.019,.081,height,slate)
 })
}
function thicket(x,z,h=.431){
 for(let j=0;j<6;j++){
   const a=j*2.4,u=x+.723*cos(a),v=z+.496*sin(a),y=h*(.78+.23*cos(x+j));
   drum(u,v,.072,y,.724,.492,j%2?0x66803e:0x44663d,grass,5,.74);
   drum(u,v,y,y+.211,.492,.119,j%3?0x779444:0x87a759,grass,5,.74)
 }
}
function stoneHeap(x,z,r,c=0x8a826d){
 for(let k=0;k<5;k++){
   const a=k*2.4,w=r*(1-.128*k),u=x+k*.325*r*cos(a),v=z+k*.19*r*sin(a);
   drum(u,v,.07,w*.79,w,w*.83,c,0,6,.81);
   drum(u,v,w*.79,w*1.247,w*.83,w*.46,0x98907d,0,6,.81)
 }
}
function bamboo(x,z,h){
 for(let i=0;i<5;i++){
   const a=i*2.41,c=cos(a),s=sin(a),H=h*(.75+.25*sin(i*1.27));
   const tip=t=>[x+c*(.89*t+.24),H*t,z+s*(.76*t+.224)];
   rod(tip(0),tip(1),.071,i%2?0x91ab48:0x668033);
   for(let j=0;j<4;j++){
     const [u,y,v]=tip(.46+j*.172),l=i*2.39+j;
     quad([u,y,v],[u+.14,y+.168,v+.14],[u+cos(l)*1.01,y+.55,v+sin(l)*1.02],
       [u-.09,y+.23,v+.115],j%2?0x779c38:0x416a36)
   }
 }
}
function* pandas(){
 // Three outdoor runs in front of a continuous four-bay indoor pavilion.
 patch(0,0,29.4,24.4,.103,0x789047,grass);
 patch(0,-9.63,30.54,3.04,.135,0x406d64,water);
 unit(1,0,8.56,29.8,7.84,()=>{
   block(0,8.56,29.8,7.84,.01,5.49,ivory);
   block(0,8.41,31.12,9.11,5.46,5.8,slate);
   block(0,8.58,31.22,8.73,5.8,6.039,green,shingle);
   for(let i=0;i<4;i++){
     const x=(i-1.5)*6.89;
     trim(x,4.576,6.41,.75,3.41,ink,pane,PI);
     for(let j=-2;j<=2;j++)box(x+j*1.178,4.521,.068,.123,.61,4.44,cedar);
     fine(()=>{for(let j=-3;j<=3;j++)box(x+j*.711,4.6,.263,.208,4.68,5.41,0xb3a48f)})
   }
   block(0,4.056,31.7,2.41,4.31,4.659,cedar);
   box(0,3.942,32.1,2.01,4.635,4.851,0x9f7645);
   for(const u of [-14.89,-5,5,14.89])block(u,3.42,.367,.39,.03,4.31,cedar);
   for(const b of [-1,1])block(13.41*b,4.46,2.83,.28,.13,4.33,ivory);
   box(0,3.21,6.81,.28,3.13,4.59,green);
   sign('大熊猫馆',0,3.88,3.047,5.25,1.014,0xfce197,PI);
   rail(-15.51,-12.92,15.27,-12.92);
   for(const x of [-15.51,15.27])rail(x,-12.92,x,6.43);
   for(const x of [-5,5])rail(x,-7.95,x,4.06,1.93,true)
 });
 yield;
 for(const i of [-1,0,1]){
   if(i!==-1)yield;
   const x=i*9.841;
   for(const u of [-1,1])bamboo(x+3.48*u,1.17,4.31+u);
   stoneHeap(x-3.16,-4.6,1.042);
   drum(x+.591,-2.356,.084,.109,2.72,2.71,0xb4a366,grass,11,.77);
   fine(()=>{
     thicket(x-2.64,-2.97);
     thicket(x+3.91,-5.54,.342);
     for(let j=0;j<7;j++){
       const a=j*2.41,u=x+1.174*cos(a),v=-4.4+.676*sin(a);
       rod([u,.123,v],[u+.59*cos(a),.139,v+.55*sin(a)],.024,0xa8be48,0,4)
     }
   });
   for(const k of [-1,1]){
     rod([x+k*1.83,.09,1.68],[x+k*1.72,2.44,1.61],.207,cedar,7);
     rod([x+k*1.742,.14,.09],[x+k*1.742,1.34,1.83],.138,cedar,7)
   }
   for(let k=0;k<6;k++)rod([x-2.105,1.53,.47+k*.36],[x+2.111,1.53,.47+k*.36],.211,cedar,7);
   rod([x-1.746,2.326,1.6],[x+1.804,2.368,1.6],.155,cedar,7)
 }
}
function* bigCats(){
 // False mountain, running water and the older green hexagonal doorway.
 for(const [n,x,z] of [[1,25,13.63],[2,-32,-23]]){
   const w=n===1?19.4:32,L=x-w/2,R=x+w/2;
   patch(x,z,w,22,.112,0x9c9a4f,grass);
   const creek=[[L,z-5],[x-8,z-7],[x-1,z-6],[x+6,z-8],[R,z-6]];
   for(let j=1;j<creek.length;j++){
     const [a,b]=creek[j-1],[u,v]=creek[j];
     const band=(h,r,tint,m)=>quad([a,h,b-r],[a,h,b+r],[u,h,v+r],[u,h,v-r],tint,m);
     band(.121,1.68,steppe,grass);band(.128,1.362,0x4c7b72,water)
   }
   fine(()=>{
     for(const b of [-1,1]){
       thicket(x+b*(w*.5-1.27),z-2.671,.53);
       thicket(x+b*(w*.5-3.8),z+4.45,.732);
       for(let j=0;j<5;j++)
         drum(x+b*(w*.5-.73-j*.5),z-4.94+.55*sin(j),.101,.219+.101*cos(j),.386,.311,0x9c8d7b,0,5)
     }
   });
   yield;
   unit(n,x,z+8.81,w,6.6,()=>{
     block(x,z+8.81,w,6.6,.016,5.84,0xd7d1bd);
     block(x,z+8.97,w+.68,7.42,5.806,6.237,ivory);
     box(x,z+5.44,w,.23,.033,.84,slate);
     for(const b of [-1,1]){
       const u=x+b*w*.276;
       box(u,z+5.38,6.24,.22,1.33,4.37,0x7a9694);
       for(let j=-4;j<=4;j++)box(u+j*.65,z+5.19,.132,.164,1.37,4.34,ivory);
       for(let j=0;j<=4;j++)box(u,z+5.18,6.09,.152,1.39+.693*j,1.51+.693*j,ivory)
     }
     const X=(i,h)=>[x+i,h,z+5.208];
     for(const b of [-1,1]){
       quad(X(b*1.431,.076),X(b*2.194,2.45),X(0,2.45),X(0,.076),0x205753);
       quad(X(b*2.194,2.45),X(b*1.431,4.84),X(0,4.84),X(0,2.45),0x28625a)
     }
     sign(n===1?'非洲狮':'狮虎苑',x,5.238,z+5.139,4.27,.86,0xa03220,PI);
     fine(()=>{
       for(const b of [-1,1]){
         const u=b*2.154;
         rod(X(u*.666,.036),X(u,2.452),.089,0xeaead6);
         rod(X(u,2.452),X(u*.666,4.853),.089,0xeaead6)
       }
       for(let j=-2;j<=2;j++)
         box(x+j*.519,z+5.086,.064,.087,.121,2.49,0x0c3534)
     });
     rail(L,z-11,R,z-11,1.36);
     for(const u of [L,R])rail(u,z-11,u,z+8.92,2.53,true);
     for(const u of [L+2,R-2])stoneHeap(u,z+.7,1.71);
     stoneHeap(x+7.64,z+2,2.17);
     rod([x+2.55,.12,z+2.81],[x+6.23,1.933,z+1.65],.306,cedar,7)
   });
   yield;
   for(const b of [-1,1])shadeTree(x+b*w*.31,z+3.75,8.26);
   yield
 }
}
function* waterfowl(){
 // Fill the shallow concave lake strip between its surveyed banks. The
 // elevated Bird Garden walkway is already in CDData and remains intact.
 const rim=lake.map(([x,z])=>[x+184,z-117]);
 const levels=[...new Set(rim.map(v=>v[1]))].sort((a,b)=>a-b);
 for(let i=1;i<levels.length;i++){
   const z=levels[i-1],Z=levels[i],spans=[];
   for(let j=0;j<rim.length;j++){
     const [a,b]=rim[j],[u,v]=rim[(j+1)%rim.length];
     if(z<min(b,v)||Z>max(b,v))continue;
     const along=t=>[a+(t-b)*(u-a)/(v-b),.12,t];
     spans.push([along(z),along(Z)])
   }
   spans.sort((a,b)=>a[0][0]+a[1][0]-b[0][0]-b[1][0]);
   for(let j=1;j<spans.length;j+=2){
     const [a,b]=spans[j-1],[u,v]=spans[j];
     quad(a,b,v,u,0x497b76,water)
   }
 }
 for(let i=0;i<rim.length;i++){
   if(i%4===0)yield;
   const [x,z]=rim[i],[u,v]=rim[(i+1)%rim.length];
   rod([x,.162,z],[u,.162,v],.237,0x928675,paver,6);
   // A low, continuous edge along the bank. Each short span follows the
   // same impact and rebuild path as the school sports fences.
   const N=ceil(hypot(u-x,v-z)/2.76);
   for(let j=0;j<N;j++){
     const end=schools.fixture(ink);
     const a=j/N,b=(j+1)/N;
     rail(x+(u-x)*a,z+(v-z)*a,x+(u-x)*b,z+(v-z)*b,.928,false,true);
     end()
   }
   if(!(i%3))stoneHeap(x,z,.855)
   if(i%3===2)fine(()=>{
     for(let j=0;j<12;j++){
       const t=.066+j*.079,U=x+(u-x)*t+.162*cos(j),V=z+(v-z)*t+.197*sin(j);
       rod([U,.121,V],[U+.281*cos(j),.913+.44*sin(3.679*j),V+.147],.031,0x729036,0,4)
     }
   })
 }
 for(const [x,z] of [[-35,4],[-18,18],[1,28]]){
   drum(x,z,.09,.292,3.86,3.52,0x668746,grass,9,.6);
   for(let j=-4;j<=4;j++)rod([x+j*.35,.23,z+.79],[x+j*.44,1.93+.47*sin(j),z+.31],.062,0x678b42)
 }
 yield;
 unit(1,.48,-23,6.21,6.45,()=>{
   block(.48,-23,6.21,6.45,.02,.28,0xb28a5a);
   for(const b of [-1,1])for(const c of [-1,1])
     block(.48+b*2.71,-23+c*2.921,.31,.27,.21,3.37,cedar);
   block(.48,-23,7.34,7.31,3.27,3.59,ink);
   for(let k=0;k<6;k++)box(.48,-23,7.62-k,7.68-k,3.59+k*.21,3.84+k*.21,green,shingle);
   block(.48,-20.51,5.62,.26,0,2.41,ivory);
   sign('水禽湖',.48,1.56,-20.659,3.64,.98,ink,PI);
   for(const b of [-1,1])block(.48+b*2.69,-22.01,.26,2.91,.27,2.68,cedar);
   fine(()=>{
     for(let j=-12;j<=12;j++){
       box(.48+j*.191,-25.91,.075,.081,2.43,3.24,cedar);
       box(.48+j*.191,-25.98,.067,.055,2.63,2.78,0xeac477)
     }
     for(const b of [-1,1]){
       box(.48+b*2.71,-24.31,.179,2.84,1.01,1.13,cedar);
       for(let k=0;k<8;k++)box(.48+b*2.71,-25.63+k*.34,.071,.071,.221,1.03,cedar)
     }
   })
 })
}
