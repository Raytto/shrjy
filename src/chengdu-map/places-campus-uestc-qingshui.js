 // Qingshuihe: a 365 m stepped main elevation, twin lakes, ginkgo
 // avenue through the B3/C1 portal and an octagonal library in the west.
 function qLawn(){
   const pts=[[-426,235],[-433,321],[-227,338],[609,91],[100,338],[646,202],[590,-449],[646,71],[646,-483],[557,-445],[497,-474],[401,-490],[354,-542],[317,-549],[272,-584],[18,-585],[-38,-628],[-130,-533],[-243,-459],[-269,-407],[-305,-407],[-344,-549],[-382,-589],[-320,-561],[-294,-432],[-252,-486],[-357,-600],[-146,-554],[-68,-639],[-34,-655],[23,-611],[278,-609],[329,-572],[369,-564],[646,-511],[411,-514],[582,-473],[646,-824],[-403,73],[-583,183],[-462,154],[-326,0],[-317,68],[-301,29],[-253,41],[-289,36],[-303,91],[-389,96],[-436,167],[-479,182],[-447,226],[-211,25],[-194,-72],[-330,-40],[-182,-40],[-583,-824],[-296,-89],[-189,0],[-226,-97]];
   const tris=[0,1,2,3,4,5,6,7,8,9,10,11,11,12,13,13,14,15,15,16,17,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,31,32,33,34,35,36,33,34,37,38,39,40,41,42,43,44,45,46,46,47,48,48,49,50,51,2,4,9,7,6,52,13,15,52,17,19,27,23,25,35,34,33,53,39,38,42,41,38,51,44,46,0,48,50,54,4,3,7,9,3,17,52,15,27,26,23,33,37,31,53,38,41,48,0,46,2,51,46,11,3,9,55,28,29,29,31,37,20,39,53,2,46,0,13,52,11,55,29,37,20,53,56,4,57,51,56,19,20,28,55,26,19,56,58,4,54,57,22,26,55,19,58,52,11,54,3,39,22,55,54,11,52,39,20,22];
   const v=pts.map(([x,z])=>[x,.035,z]);
   for(let i=0;i<tris.length;i+=3)quad(v[tris[i]],v[tris[i+1]],v[tris[i+2]],null,0x789950,grass)
 }
 function qGate(){
   for(const [x,w] of [[-20,6.62],[-12.64,2.91],[-.67,3.03],[6.63,6.66]]){
     const z=343.36;
     block(x,z,w,7.35,0,4.41,0xd8c9b0);
     box(x,z,w+.36,7.63,3.96,4.48,ledge);
     trim(x,z+3.71,w-.61,1.22,2.13,0x385365,pane);
     for(let i=-1;i<=1;i++)trim(x+i*w*.26,z+3.76,.17,1.21,2.2,0xbab49d)
   }
   for(const x of [-15.45,2.49])block(x,343.29,5.68,7.42,3.86,4.19,0x365967);
   block(22,344.62,24.3,2.01,0,3.24,0xc2ae98);
   box(22,344.62,24.71,2.12,3,3.42,ledge);
   sign('电子科技大学',20.11,1.96,345.68,15.8,1.89,0x213f39);
   sign('清水河校区',30.48,1.67,345.68,4.23,.9,0x674835);
   for(let i=0;i<=9;i++)trim(10.65+i*2.54,345.64,.027,.38,2.42,0x8e7d69)
 }
 function flowerIsland(){
   // Tiered beds leave the through-walk east of the circle unobstructed.
   for(let j=0;j<36;j++){
     const a=twice*(j+.5)/36,c=cos(a),s=sin(a),x=-4+c*10.92,z=121+s*10.92;
     const first=target.i.length,tone=j%6===0?0xdea630:0x66902e;
     drum(x,z,.13,.41,1.35,1.14,0x4f6f31,0,6,1,false);
     drum(x,z,.41,.63,1.14,.73,tone,0,6);
     for(let k=-1;k<=1;k++){
       const u=x+1.18*c-k*.54*s,v=z+1.18*s+k*.54*c;
       drum(u,v,.14,.35,.34,.38,0xffb02b,0,4,1,false);
       patch(u,v,.57,.57,.355,k?0xf5bb20:0xffd841,0,a)
     }
     if(typeof CityProps!=='undefined'){
       const [X,Z]=world(x,z);
       CityProps.tag(target,first,'hedge',X,.13,Z,2.24,.52,tone)
     }
   }
   for(const k of [-1,1])for(let j=0;j<7;j++){
     const a=.69*j+.3,u=-4+cos(a)*4.1*k,v=121+sin(a)*4.1;
     ring(u,v,.152,0,1.56,j%2?0xa7af37:0x717c2b,grass,9)
   }
 }
 // Poppies at the Qingshuihe forecourt. Irregular warm and ivory
 // clusters rise above the hedge without creating extra colliders.
 function poppies(x,z,w,d){
   verge(x,z,w,d,0x3c632f);
   const first=target.i.length;
   const colors=[0xffc125,0xff7a21,0xffdc45,0xfff2d6,0xf24424,0xffbb1e,0xfff8da];
   const n=ceil(w/.361);
   patch(x,z,w-.22,d-.22,.478,0x5f8730,grass);
   for(let j=0;j<4;j++)for(let i=0;i<n;i++){
     const a=(i+38*j)*2.39996+x,u=x+w*((i+.51)/n-.5)+.11*sin(2.13*a);
     const v=z+d*(.234*(j-1.5)+.089*cos(3.38*a)),h=.64+.25*abs(sin(a*.613));
     const r=.097+.072*abs(cos(a*1.1)),c=cos(a)*r,s=sin(a)*r;
     const tone=colors[(i+3*j+Math.floor(i/4))%colors.length];
     quad([u-.036,.462,v+.1],[u+.052,.462,v+.1],[u,h,v],null,0x709842);
     const m=[u,h,v],A=[u-c,h+.054,v-s],B=[u+s,h+.09,v-c];
     const C=[u+c,h+.077,v+s],D=[u-s,h+.048,v+c];
     quad(m,A,B,null,tone);quad(m,B,C,null,tone);
     quad(m,C,D,null,tone);quad(m,D,A,null,tone)
   }
   if(target.props)target.props.at(-1).length+=target.i.length-first
 }
 function* qEntrance(){
   patch(-6,348,91,41,.067,0xc8ba9e,paver);
   path([[-7,369],[-7,344],[-7,323],[-5,181]],9.18,0x858476,.091);
   for(const k of [-1,1])patch(-5.94+k*.17,251.22,.103,139,.103,0xe3be62,0,.0141);
   parcel(6,qGate);blossoms(21.6,346.93,22.7,1.51,0xb02929);yield;
   // Axial approach, yellow ginkgo canopy and a low round parterre.
   for(const k of [-1,1]){
     const X=-4+k*8.8;
     path([[-6.9+k*8.21,323],[X,181],[X,154]],3.52);
     row(-4.62+k*11.36,188,-.149,10.03,14,13.82);
     row(-4.62+k*22.41,183,-.173,11.41,13,14.98);
     row(-4.62+k*32.89,186,-.204,11.78,12,14.36);
     for(let j=0;j<6;j++)lampPost(-4.62+k*6.03-j*.39,194+22.6*j,6.47);
     yield
   }
   patch(-1.5,79.44,187.61,49.8,.069,0xc0b49d,paver);
   ring(-4,99,.073,0,78.71,0xc6baa2,paver,48);
   ring(-4,100,.084,66.34,74.93,0x9e9a88,paver,48);
   ring(-4,100,.093,21.1,24.41,0xe2dac1,paver,40);
   ring(-4,121,.127,0,12.38,0xdcb130,grass,36);
   ring(-4,121,.135,6.88,9.8,0x87a641,grass,32);
   ring(-4,121,.143,0,3.96,0x9a3724,grass,28);
   mast(-4,120.13,21.1);flowerIsland();yield;
   for(const k of [-1,1]){
     for(const j of [0,1]){
       const z=100.11+j*41.61;
       poppies(-4+k*32.54,z,26.34,3.23);
       verge(-4+k*32.54,z+3.16,26.34,2.72,0x6d9832)
     }
     for(let i=0;i<5;i++)tree(-4+k*(52.27+i*9.21),58.09,6.34);
     for(let i=0;i<7;i++)tree(k*(114+10.36*i),58.94,7.8)
   }
   path([[-5,181],[8.5,155],[11.5,127],[8.5,104],[1,87],[-1.5,74]],5.72,0xd1c5ae,.1);
   for(const f of [-1,1]){
     const x=f*99;
     path([[.5,86],[x,86],[x,53],[x,26],[x,-91]],9.41,0xb9b09d);
     path([[x,86],[x,111],[x,149.57]],6.39,0xada08b)
   }
   yield
 }
 // The two rows behind the east portal have tall upright leaders and
 // spreading lateral boughs. Each tree owns one contiguous prop range,
 // including the twigs. The carpet of fallen fans stays after damage.
 function qGinkgo(x,z,side,height=14.28){
   const first=target.i.length,t=.5+.5*sin(1.144*x+z*.431),h=height*(.86+.27*t);
   const r=.235+t*.07,d=h*.423,bark=0x644833;
   const gold=t<.29?0xffba29:t<.67?0xffd53c:0xf8e350;
   drum(x,z,0,1.27,r+.05,r,0xebe5ce,0,6,1,false);
   drum(x,z,1.27,h*.61,r,r*.59,bark,0,6,1,false);
   const limbs=[];
   for(let j=0;j<5;j++){
     const a=t*.98+j*twice/5,c=cos(a),s=sin(a);
     const u=x+d*.55*c,v=z+d*.52*s,y=h*(.54+j*.043+.043*sin(a*5+z));
     const elbow=[x+d*.25*c,y*.79,z+d*.28*s];
     rod([x,y*.59,z],elbow,.146,bark,0,3);
     rod(elbow,[u,y,v],.093,0x74533b,0,3);
     limbs.push([u,y,v,a])
   }
   const offset=target.i.length-first;
   // Paired partial rings use a narrow base, a broken edge and a pointed
   // top. Offset the ridges so the tree reads as foliage from street level.
   function spray(u,y,v,a,R,B,H,n){
     const top=[u+.14*R*cos(a),y+H,v+.17*R*sin(a)],root=[u,y-B,v];
     const rim=i=>{
       const b=a+twice*i/n,w=sin(3*b+z*.79),k=R*(1+.17*w);
       return [u+cos(b)*k,y+B*(.28*w-.19),v+sin(b)*k]
     };
     let prev=rim(0);
     for(let i=1;i<=n;i++){
       const p=rim(i);
       quad(root,prev,p,null,i%3===1?0xfbb735:i%2?0xffd039:gold,250);
       quad(top,p,prev,null,i%3===1?0xffe75d:i%2?gold:0xffce32,250);
       // Short lower sprays break up the outline against the sky.
       if(n===6&&i%2){
         const b=a+twice*(i-.48)/n,l=R*(.91+.16*cos(b*4.17+v));
         const low=[u+l*cos(b),y-B*.56,v+l*sin(b)];
         quad(prev,p,low,null,i===3?0xffdc44:gold,250);
         quad(low,p,root,null,0xffbb29,250);
         quad(root,prev,low,null,0xffd74a,250)
       }
       prev=p
     }
   }
   spray(x+.31*t,h*.76,z-.42*t,t,d*.77,h*.24,h*.24,8);
   for(const [u,y,v,a] of limbs)spray(u,y,v,a,d*(.57+.07*sin(x+a)),h*.135,h*(.29-.047*t),6);
   if(typeof CityProps==='undefined')diskHit(x,z,r,0,h*.61);
   else{
     const [X,Z]=world(x,z);
     CityProps.tag(target,first,'tree',X,0,Z,r*2,h*.61,bark,CityProps.crown(X,h*.71,Z,d,h*.58,gold,83,offset))
   }
   fine(()=>{
     if(!side)return leaves(x,z,d*1.18,13);
     for(let i=0;i<32;i++){
       const a=i*2.39996+z,l=.084+.078*abs(sin(a*4.19));
       const u=x-side*(i%4?2.17+.81*sin(i*3.71+x):2.91+4.25*abs(cos(3*a)));
       const v=z+4.81*sin(a*.863),c=cos(a)*l,s=sin(a)*l;
       quad([u-c,.126,v-s],[u+c*.48+s,.129,v+s*.48-c],[u+c,.134,v+s],
         [u+c*.48-s,.13,v+s*.48+c],i%3===1?0xffd536:i%2?0xffad22:0xf8e08b)
     }
   })
 }
 function* qAvenue(){
   path([[99,26],[97,-87],[97,-125],[97,-316],[97,-389],[97,-451],[97,-526],[91,-548],[58,-581],[25,-614],[-20,-667]],10.62,0x968e7a,.091);
   path([[-99,-87],[-4,-87],[97,-87],[222,-87]],8.41,0xbcb096,.092);
   path([[-4,16],[-4,-4],[36,-4],[36,-68],[-4,-68],[-4,-87]],5.44);
   path([[-4,-4],[-44,-4],[-44,-68],[-4,-68]],5.44);
   path([[-99,-4],[-44,-4]],5.41);path([[36,-4],[97,-4]],5.41);
   patch(-4,-33,92,94,.062,0xcabea8,paver);
   for(const side of [-1,1]){
     const u=-4+side*68;
     lawnPatch(u,-31,37.6,71.32,0,sward);
     for(let j=0;j<5;j++)qGinkgo(u,-59+12.6*j,0,12.62);
     for(const v of [2.16,-61.4])blossoms(u,v,29.41,3.11,0xb3412e)
   }
   yield;
   for(const [start,count] of [[9,9],[-101,20],[-309,8],[-403,13]]){
     for(const side of [-1,1]){
       const x=97+side*7.44;
       for(let j=0;j<count;j++){
         qGinkgo(x,start-j*9.71,side);
         if(j%10===9)yield
       }
       path([[x+side*3,start+4],[x+side*3,start-(count-1)*9.71-4]],3.14,0xdfba76);
       for(let i=1;i<count;i+=3)lampPost(x+side*1.4,start-(i-.47)*9.71,6.26)
     }yield
   }
   plaque(85.17,3.3,'银杏大道',.06,teal,true);
   plaque(84.74,-379.41,'图书馆',-.83);
   row(-109.8,-62.2,0,10.74,8,12.71);
   row(-92.17,-63.72,0,11.24,6,14.61);
   row(-139.36,-103,11.68,0,19,11.6);
   yield
 }
 function* qingshui(){
   place(83,'电子科技大学 · 清水河校区',-14130.8629,-22637.3328,1940,2814,.63162426511,42.5,825,3270);
   campus([[-600,-1358],[-566,-1143],[-608,-1132],[-650,265],[-496,186],[-435,236],[-443,329],[93,349],
     [661,207],[618,91],[941,-53],[806,-437],[746,-816],[740,-1082],[722,-1202],[691,-1228],
     [538,-1293],[206,-1343],[-553,-1400]], [505.34,20.13,-.783,34,39.5,8],ponds);
   mark(82,model.name,'电子科大清水河校区','西源大道2006号 · 从南门看主楼，沿银杏大道到图书馆',
     17.86,-6.79,355.76,[-2.8,244.6,47.6,-1.48,18,30,49],.047,0,-1.5,37);
   qLawn();
   parcel(1,qCenter);yield;
   for(const side of [-1,1]){
     parcel(side<0?2:3,()=>qWing(side,false));parcel(side<0?4:5,()=>qWing(side,true));yield
   }
   yield* qEntrance();
   yield* qAvenue();
   parcel(7,qFountain);yield;
   yield* libraryGarden();
   yield* qSports();
   yield* qTeaching()
 }
