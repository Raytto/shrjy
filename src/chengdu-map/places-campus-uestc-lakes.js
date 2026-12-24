 // Shore rims follow the wet polygons cut into the terrain sheet.
 function pond({pts,shape}){
   let offset=0;
   for(const n of shape){
     const loop=pts.slice(offset,offset+n);
     ribbonWalk(loop.concat([loop[0]]),1.56,0xa99c71,.122,0x93a267,.99);
     offset+=n
   }
 }
 // Reuse one analytic roof contact for all the facets of each cone or
 // pyramid. The broad phase stays coarse and the top test uses each slope.
 function slope(x,z,y,r,h,R,tone,n=16,a=0){
   const face=schools.roofShape(x,z,r*2,r*2,y,0);
   for(let i=0;i<n;i++){
     const p=a+i*twice/n,q=a+(i+1)*twice/n;
     const points=[pt(x,z,r,y,p),pt(x,z,r,y,q),pt(x,z,R,h,q),pt(x,z,R,h,p)];
     face(...points);quad(...points,tone)
   }
 }
 function qFountain(){
   const x=-4,z=-35;
   block(x,z,60,40,0,.3,0x857e70);
   patch(x,z,58.72,38.72,.37,0x43868a,water);
   const touch=schools.roofShape(x,z,58,38,.45,0),face=(...points)=>{
     touch(...points);quad(...points,0xbeb2a2,paver)
   };
   for(const k of [-1,1]){
     box(x+29.69*k,z,.62,40,.29,.53,0xccc4b7);
     box(x,z+19.69*k,60.03,.62,.29,.53,0xccc4b7);
     const V=(u,v)=>[x+u,.45,z+v];
     face(V(29*k,19),V(29*k,-19),[x+k*12,2.21,z-5],[x+k*12,2.21,z+5]);
     face(V(29,k*19),V(-29,k*19),[x-12,2.21,z+k*5],[x+12,2.21,z+k*5]);
     for(let i=-11;i<=11;i++){
       const u=x+i*2.47,v=z+k*18.92;
       rod([u,.41,v],[u,.86,v-k*.24],.091,0xdaf7f6,jet);
       rod([u,.86,v-k*.24],[u,.46,v-k*.83],.064,0xb7e7f4,jet)
     }
   }
   block(x,z,24,10,.03,2.19,0xb0a390);
   patch(x,z,24,10,2.21,0x78a8a9,water);
   for(let i=-4;i<=4;i++)for(const k of [-1,1]){
     const u=x+i*2.29,v=z+k*2.96;
     rod([u,2.21,v],[u,5.97-abs(i)*.4,v],.154,0xc4eef6,jet,5)
   }
 }
 function qLibrary(){
   const x=-144.5,z=-389.46,r=48.5;
   // Keep the original profile, but open the east face at the top of
   // the stairs. The foundation and roof use the same octagonal union.
   const R=r/cos(PI/8),span=2*r*(Math.SQRT2-1);
   drum(x,z,0,4.16,R,R,0xd8cbb7,paver,8,1,true,PI/8);
   for(let i=0;i<4;i++){
     hit(x,z,r*2,span,0,4.16,i*PI/4);
     hit(x,z,r*2,span,25.21,26.62,i*PI/4)
   }
   interiors.add(model.hit.at(-1),x,z,r*2,r*2,0,4.16,21,'图书馆 · 八角阅览厅',readingRoom,21);
   drum(x,z,25.21,26.62,r/cos(PI/8)+.26,r/cos(PI/8)+.88,ledge,0,8,1,true,PI/8);
   for(let i=0;i<8;i++){
     const a=i*PI/4,c=cos(a),s=sin(a),t=a-half;
     const pt=(u,v)=>[x+u*c-v*s,z+u*s+v*c];
     if(i)block(...pt(r-.32,0),span,.64,4.16,25.21,ivory,0,t);
     else{
       for(const f of [-1,1])block(...pt(r-.32,f*(span+8)/4),(span-8)/2,.64,4.16,25.21,ivory,0,t);
       block(...pt(r-.32,0),8,.64,9.4,25.21,ivory,0,t)
     }
     for(let j=-4;j<=4;j++){
       const [u,v]=pt(r+.09,4.06*j);
       if(i===0&&abs(j)<2)continue;
       const W=i%2?1.39:2.16;
       trim(u,v,W,5.65,15.21,0x55616b,pane,t);
       trim(...pt(r+.145,4.06*j),.073,5.76,15.03,0x293e53,0,t);
       for(const f of [-1,1])box(...pt(r+.134,4.06*j+f*(W/2+.164)),.22,.361,5.23,21.04,0xe7dbbc,0,t);
       box(...pt(r+.36,4.06*j),W+.79,.72,20.88,21.19,shade,0,t);
       for(let k=0;k<4;k++)trim(...pt(r+.12,4.06*j),i%2?1.43:2.16,5.63+k*3.82,.31,shade,0,t)
     }
     if(i)box(...pt(r+.34,0),40.6,.71,4.84,5.27,ledge,0,t);
     else for(const f of [-1,1])box(...pt(r+.34,f*12.93),14.74,.71,4.84,5.27,ledge,0,t);
     for(let k=0;k<3;k++){
       const y=10+k*5.14;
       // Faceted annular gallery, with no daylight holes at its joints.
       const A=a-PI/8,B=a+PI/8;
       const g=(q,r,h)=>[x+cos(q)*r,h,z+sin(q)*r];
       for(const b of [y-.31,y])quad(g(A,28.28,b),g(B,28.28,b),g(B,52.34,b),g(A,52.34,b),0xe1d7be);
       box(...pt(26.11,0),21.78,.31,y-.31,y+.01,0xbba683,0,t);
       hit(...pt(36.92,0),23.44,21.63,y-.31,y,t);
       hit(...pt(26.25,0),22.26,.23,y,y+1.01,t);
       for(let j=-6;j<=6;j++)box(...pt(26.076,j*1.74),.079,.097,y,y+.96,0x705038,0,t);
       for(let j=-1;j<=1;j++)box(...pt(33.48,j*7.37),3.41,.33,y-.459,y-.369,0xfff3ce,251,t);
       box(...pt(26.25,0),22.26,.22,y,y+.91,0x976c46,0,t);
       box(...pt(26.2,0),22.41,.27,y+.91,y+1.01,0x5e4537,0,t);
       for(let n=-3;n<=3;n++)box(...pt(46.49,n*5.1),3.27,.12,y+.31,y+3.97,0x4d7076,pane,t)
     }
     const beta=a+PI/8;
     const X=x+cos(beta)*28.13,Z=z+sin(beta)*28.13;
     block(X,Z,1.35,1.35,4.16,25.21,0xede0c6,0,beta);
     fine(()=>{for(const h of [9.5,14.64,19.78])box(X,Z,1.64,1.64,h-.31,h,0xb87d49,0,beta)})
     box(...pt(r+.129,0),40.53,.756,21.34,21.84,ledge,0,t);
     box(...pt(r+.209,0),40.42,.861,24.91,25.32,shade,0,t);
     for(let j=-8;j<=8;j++)trim(...pt(r+.12,2.12*j),1.11,22.48,2.47,ink,pane,t);
     rod([x+cos(a+PI/8)*45.54,26.7,z+sin(a+PI/8)*45.54],
       [x+cos(a+PI/8)*19.98,27.68,z+sin(a+PI/8)*19.98],.31,shade)
   }
   slope(x,z,26.64,44.68,27.73,19.96,0x968f81,8,PI/8);
   slope(x,z,27.73,19.96,34.23,0,0x9d998d,8,PI/8);
   for(let i=0;i<16;i++){
     const a=i*PI/8;
     rod([x+cos(a)*19.96,27.74,z+sin(a)*19.96],[x,34.28,z],.16,0xf3ecd9)
   }

   const X=x+r;
   trim(X+.13,z,10.81,9.41,12.18,0x445257,office,-half);
   for(const side of [-1,1]){
     block(X-.74,z+side*4.01,1.61,.454,4.16,9.41,0x45575b);
     block(X-3,z+side*4.11,4,.49,4.16,8.87,0x699398,pane);
     sign('阅览区',x+23.8,8.21,z+side*10.78,3.62,.71,0xffefbc,-half);
     box(x+23.67,z+side*10.78,.23,4.83,7.63,8.83,teal)
   }
   ring(x,z,4.171,9.79,10.31,0x95715a,0,8,1,PI/8,PI/8+twice);
   ring(x,z,4.173,11.5,11.73,0x95715a,0,8,1,PI/8,PI/8+twice);
   drum(x,z,24.8,25.23,15,15,0xfff0bf,251,8,1,true,PI/8);
   for(let i=0;i<12;i++){
     const a=i*twice/12;
     const X=x+12*cos(a),Z=z+12*sin(a);
     rod([X,24.77,Z],[X,14.55,Z],.057,0x5d5a50,0,5);
     drum(X,Z,13.41,14.62,.356,.284,0xffefca,251,8);
     rod([x,24.79,z],[x+14.8*cos(a),24.79,z+14.8*sin(a)],.13,0x49424a)
   }
   for(const s of [-1,1]){
     block(X+.81,z+6.41*s,2.02,2.2,0,24.12,chalk);
     block(X+5.73,z+17.91*s,11.55,19,0,.29,shade);
     patch(X+5.73,z+17.91*s,10.22,17.61,.31,0x3e7274,water);
     for(let i=-2;i<=2;i++)rod([X+6,.36,z+17.9*s+3.23*i],[X+6,1.03,z+17.9*s+3.23*i],.11,0xaadce0,jet)
   }
   block(X+1.84,z,3.55,14.28,0,4.16,granite);
   block(X+1.53,z,3.46,15.43,10.54,11.15,ledge);
   sign('图书馆',X+1.96,12.19,z,8.6,1.94,gold,-half);
   steps(X+3.61,z,14.23,14.31,4.16,1,true)
 }
 function* libraryGarden(){
   parcel(8,qLibrary);yield;
   parcel(9,()=>{
     octagon(-204.5,-312.7,23.61,12.44,ivory,marble);
     drum(-204.5,-312.7,12.44,14.3,19.83,18.93,0xc3baa2,0,8,1,true,PI/8);
     diskHit(-204.5,-312.7,19.36,12.44,14.3);
     sign('电子科技博物馆',-180.75,9.8,-312.7,16.23,1.87,0x946539,-half)
   });
   parcel(10,()=>{
     college(-151.5,-471,68,19,18.3);
     college(-198.41,-451.6,56,16.3,18.3,-.785);
     college(-113.3,-463.91,28,15.74,18.3,.785)
   });
   ring(-4,-389,.086,0,37.46,0xd4c4a5,paver,48);
   for(const r of [6.4,17.6,24.5,36.8])ring(-4,-389,.119,r,r+.43,0x736955,0,48);
   for(let j=0;j<12;j++){
     const a=twice*j/12;
     patch(-4+cos(a)*21,-389+sin(a)*21,2.11,.37,.128,0x705b3f,0,a)
   }
   plaque(21,-357,'时间广场',-half);
   for(const p of ponds)pond(p);yield;
   row(-254,-433,-.52,8.99,8,21,true);
   row(-239,-336,-.24,6.21,8,19,true);
   row(-199,-282,7.75,-.24,4,22,true);
   row(-147,-252,4.89,6.78,6,18,true);
   row(-365,-413,4.2,-4.46,10,19,true);
   row(-294,-306,5,5,5,10);
   row(211,-240,7,3,5,10.29);
   row(170,-382,9,.11,8,16.2,true);
   row(287,-409,6.75,.13,5,17.5,true);
   row(212,-121,9.22,2.71,9,16,true);
   for(const z of [-454,-300])row(-91,z,24.62,0,7,13.6);
   path(CDData.qBoardwalk,4.19,0xb38453,.214);
   for(const {u,v,w,d,a} of CDData.qDecks){
     const {wall,bar}=campusFrame(u,v,a);
     wall(0,0,w,d,-.16,.199,0x856442);
     for(const f of [-1,1]){
       const z=f*(d/2-.138);
       wall(0,z,w-.66,.118,.19,1.13,0x755034);
       bar(0,z,w-.57,.179,1.13,1.239,0xd5995c);
       const n=ceil(w/3.25);
       for(let j=0;j<n;j++){
         const x=(w-.98)*((j+.5)/n-.5);
         bar(x,z,.226,.259,.2,1.307,0xae7044);
         bar(x,z,.285,.317,1.307,1.381,0xdfb874);
         if(j%2===0)bar(x,z,.43,.37,-3.67,-.149,0x795c43)
       }
     }
   }
   path([[-168,-312],[-120,-312],[-43,-312],[-4,-312],[-4,-389]],5.4);
   path([[97,-389],[-4,-389],[-78,-389]],9.13);
   path([[97,-389],[128,-389],[137,-427],[139,-449]],6.18);
   path([[-4,-389],[-4,-457],[-4,-498]],5.26);
   yield
 }
