 // Qingshuihe: a 365 m stepped main elevation, twin lakes, ginkgo
 // avenue through the B3/C1 portal and an octagonal library in the west.
 function qGate(){
   for(const [x,w] of [[-20,6.62],[-12.64,2.91],[-.67,3.03],[6.63,6.66]]){
     const z=343.36;
     block(x,z,w,7.35,0,4.41,0xd8c9b0);
     box(x,z,w+.36,7.63,3.96,4.48,ledge);
     trim(x,z+3.71,w-.61,1.22,2.13,0x385365,pane);
     for(let i=-1;i<=1;i++)trim(x+i*w*.26,z+3.76,.17,1.21,2.2,0xbab49d)
   }
   for(const x of [-15.45,2.49])block(x,343.29,5.68,7.42,3.86,4.19,0x365967);
   block(22,344.62,24.3,2.01,0,3.24,0xe4d4b9);
   box(22,344.62,24.71,2.12,3,3.42,ledge);
   sign('电子科技大学',19.53,1.87,345.68,15.38,1.95,0x142e28);
   sign('清水河校区',30.43,1.72,345.68,5.12,1.15,0x3e2818);
   for(let i=0;i<=9;i++)trim(10.65+i*2.54,345.64,.027,.38,2.42,0x8e7d69)
 }
 function qFence(){
   for(const [i,[x,X]] of [[-174.5,-23.31],[34.15,85.2]].entries()){
     campusPart(10+i,8,()=>{
       const span=X-x,count=ceil(span/5.2),width=span/count,mid=(x+X)*.5,z=344.53;
       block(mid,z,span,.54,0,.79,0xb7a58b);
       hit(mid,z,span,.25,.79,2.28);
       box(mid,z,span,.64,.79,.96,0xe2cfaf);
       for(const y of [1.09,2.09])box(mid,z,span,.119,y,y+.079,0x374640);
       for(let j=0;j<=count;j++){
         const u=x+j*width;
         block(u,z,.594,.72,.95,2.42,0xc6b9a3);
         box(u,z,.736,.86,2.42,2.57,ledge);
         if(j%3===1)box(u,z,.38,.38,2.57,2.89,0xffe9ad,251);
         if(j===count)break;
         for(let k=1;k<15;k++)box(u+width*k/15,z,.056,.058,.96,2.29,0x364942)
       }
     })
   }
 }
 // Keep the canal and the gate clear without changing the woodland seed.
 function westClear(x,z){
   if(x> -344||z> -373||z< -1032)return false;
   if(abs(z+725)<11&&x< -370||abs(z+912)<5&&x> -522&&x< -454||
      abs(x+515)<5&&z> -918&&z< -844||abs(z+847)<6&&x> -583&&x< -473)return true;
   for(let j=1;j<westChannel.length;j++){
     const [u,v]=westChannel[j-1],[X,Z]=westChannel[j];
     if(v-7<z&&z<Z+7&&abs(x-u-(X-u)*(z-v)/(Z-v))<10.51)return true
   }
   return false
 }
 function qWestGate(){
   campusPart(14,10,()=>{
     const {wall,bar,face,label}=campusFrame(-609,-725,half);
     wall(-13.97,0,15.67,1.65,0,2.62,0xc6b99f);
     bar(-13.97,0,15.84,1.73,2.52,2.71,ledge);
     label('电子科技大学',-15.44,.891,11.23,1.54,1.42,0x26483e);
     label('西门',-8.13,.896,2.19,1.49,.844,0x785541);
     wall(9.27,0,5.63,4.34,.04,3.423,0xcbbfa7);
     for(const f of [-1,1]){
       face(9.27,f*2.21,5.05,1.05,3.18,0x355569,pane,f<0?PI:0);
       for(let j=-1;j<=1;j++)bar(9.27+j*1.37,f*2.28,.094,.11,1.02,3.23,ivory);
       face(9.27+f*2.853,0,3.82,1.05,3.18,0x315364,pane,-f*half);
       wall(f*5.81,0,.693,1.84,.04,1.28,0xb3aa96);
       bar(f*5.81,0,.81,1.94,1.27,1.47,0xffefbc,251);
       for(let j=0;j<6;j++)bar(f*5.69,-.55,.21,.213,1.37+j*.49,1.88+j*.49,j%2?0xfae9c7:0xc83f33)
     }
     bar(9.27,0,6.64,5.34,3.35,3.76,ink);
     bar(9.27,0,6.88,5.62,3.72,3.92,ledge);
     label('门　卫',9.27,2.711,3.17,3.54,.41,0xffe39b);
     for(const s of [-1,1]){
       wall(s*29.95,0,16.36,.48,.03,1.46,0xb6ab96);
       bar(s*29.95,0,16.61,.58,1.43,1.56,ledge)
     }
     wall(17,0,10.04,.48,.04,1.46,0xb6ab96);
     bar(17,0,10.07,.58,1.43,1.56,ledge)
   });
   path([[-628,-725],[-619,-725]],10.38,0x8b8982,.093);
   for(const side of [-1,1]){
     const strand=westChannel.map(([x,z])=>[x+side*8.36,z]);
     for(const [a,b] of [[0,2],[4,6],[8,11]])path(strand.slice(a,b+1),2.41,0xc0b090,.067);
     for(let i=0;i<19;i++)lampPost(-597+i*7.32,-725+side*6.29,4.13)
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
   parcel(6,qGate);qFence();blossoms(21.6,346.93,22.7,1.51,0xb02929);yield;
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
   // From the gate the round flower bed is in front of the flag.
   // Leave the diagonal path on the east and the cross drive clear.
   patch(-4,119,24.8,30.6,.131,0x789e3d,grass);
   for(const f of [-1,1]){
     for(const j of [0,1]){
       const d=j?9.81:12.11,w=j?1.22:.846,c=j?0x8b3b32:0xb1bc35;
       verge(-4+f*d,119,w,j?24.4:30.7,c);
       verge(-4,119+f*(d+2.81),2*d-w,w,c)
     }
     for(const s of [-1,1]){
       const x=-4+f*6.14,z=119+s*8.42;
       verge(x,z,5.72,.846,0xbac83e);
       verge(x+f*2.24,119+s*6.13,.89,4.22,0x9fae2e);
       drum(x,z,.15,1.57,1.06,1.13,0x486932,0,8);
       drum(x,z,1.56,1.98,1.13,.74,0x658137,0,8)
     }
     for(let i=1;i<=8;i++){
       const x=-4+f*(18.1+i*4.46);
       drum(x,150,.083,.259,.331,.412,granite,0,8);
       drum(x,150,.24,.69,.412,.251,0xbeb5a5,0,8)
     }
   }
   for(const [r,R,color] of [[0,3.71,0x528d38],[3.71,4.9,0xecbb34],[4.9,5.83,0xb53c29],[5.83,6.24,0x4e7132]])
     ring(-4,119,.172,r,R,color,grass,40);
   const flagZ=95.5;
   for(let j=0;j<3;j++)box(-4,flagZ,4.6-.55*j,4.6-.55*j,.095+.19*j,.285+.19*j,j===0?granite:ledge);
   mast(-4,flagZ,25.39);yield;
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
   place(83,'电子科技大学 · 清水河校区',-14130.8629,-22637.3328,1940,2814,.63162426511,73,825,3270);
   campus([[-600,-1358],[-566,-1143],[-608,-1132],[-650,265],[-496,186],[-435,236],[-443,329],[93,349],
     [661,207],[618,91],[941,-53],[806,-437],[746,-816],[740,-1082],[722,-1202],[691,-1228],
     [538,-1293],[206,-1343],[-553,-1400]], [505.34,20.13,-.783,34,39.5,8],ponds);
   mark(82,model.name,'电子科大清水河校区','西源大道2006号 · 从南门看主楼，沿银杏大道到图书馆',
     17.86,-6.79,355.76,[-2.8,244.6,47.6,-1.48,18,30,49],.047,0,-1.5,37);
   model.paved=true;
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
   yield* qTeaching();
   qPaths();yield;
   yield* qForest();
 }
