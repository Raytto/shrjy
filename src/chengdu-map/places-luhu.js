 // Luhu. Separate roof profiles, materials and site plans distinguish
 // the low waterfront villas, garden townhouses and taller apartment row.
 function luhuHomes(){
   const cedar=0x965336,steelGrey=0x4b5960,rail=0xdac7ad;
   // Community names are on low garden walls beside the paths. Leave
   // the entire main opening, including the approach to each portal, free.
   function gateWall(text,x,z,a,tone,side=1){
     const c=cos(a),t=sin(a);
     for(const k of [-1,1]){
       const u=k*6.8,x0=x+c*u,z0=z+t*u;
       block(x0,z0,7.4,.96,0,1.57,tone,marble,a);
       box(x0,z0,7.56,1.13,1.57,1.71,linen,paver,a);
       box(x0-.51*t,z0+.51*c,6.87,.096,.24,.31,0xffcd76,light,a);
       if(k===side)screen(text,x0-.52*t,.97,z0+.52*c,4.1,.8,a,tone);
       for(const h of [3.9,9.72]){
         const X=x+h*k*c,Z=z+h*k*t;
         block(X,Z,.67,.65,0,2.3,tone,marble,a);
         box(X,Z,.77,.78,2.3,2.55,lamp,light,a);
         box(X,Z,.88,.88,2.55,2.72,steelGrey,bronze,a)
       }
     }
   }
   place(34,'麓湖生态城 · 黑珍珠',-948,8596,503,162,0,17,552,1570);
   pinSite('黑珍珠','雅州路南 · 沿庭院小径看向湖面的铜色拱顶',
     227,-28,[27,137,23,-11,35,7.3,62],.08);
   // A continuous asymmetric metal vault bends down over one glazed
   // side of each house. The outermost span projects beyond the loggia.
   function pearl(x,z,a,s,flip){
     section(()=>{
       const c=cos(a),t=sin(a);
       const at=(u,y,v)=>[x+s*(c*u-t*v),y*s,z+s*(c*v+t*u)];
       const unit=(u,v,w,d,l,h,col,m=0,solid=false)=>{
         const p=at(u,0,v);box(p[0],p[2],w*s,d*s,l*s,h*s,col,m,a,solid)
       };
       unit(0,0,18,17.4,0,3.1,0x625d57,marble,true);
       unit(-flip,0,15.9,15.62,3.12,10.75,0x386276,mirrorGlass,true);
       unit(3.9*flip,-.3,4.9,16,3.1,11.6,0xcebb99,marble);
       for(const h of [3.1,6.92,10.42])unit(-.7*flip,.97,18.57,19.84,h,h+.31,rail);
       const vault=(j,v,offset=0)=>{
         const r=j/10,angle=-.27+r*1.89;
         return at(flip*(-9+19.4*sin(angle))*(1+offset*.04),
           2.55+(12+offset)*cos(angle)+.44*r,v)
       };
       const finish=(x+z)%3<0?cedar:0xaa6643;
       for(let j=0;j<10;j++){
         quad(vault(j,-10),vault(j,11),vault(j+1,11),vault(j+1,-10),finish,bronze);
         for(const v of [-10,11])rod(vault(j,v),vault(j+1,v),.27*s,0x753d2e,bronze,5)
       }
       fine(()=>{
         for(let j=1;j<10;j++)rod(vault(j,-10,.059),vault(j,11,.059),.066*s,0xe5ad83,bronze);
         for(const h of [3.48,7.22]){
           for(let i=-3;i<=3;i++)unit(i*2.71,10.62,.077,.08,h,h+1.04,steelGrey);
           unit(0,10.62,16.61,.086,h+1,h+1.085,steelGrey)
         }
         for(const i of [-6,-1.8,2.7])unit(i,7.91,.19,.22,3.21,10.46,steelGrey)
       })
     })
   }
   approach([[217,-28],[247,-28],[269,-28],[286,-27]],5.2,0xd1c0aa,.056);
   gateWall('黑 珍 珠',219,-28,-half,0x694534);
   for(const k of [1,-1]){
     for(let j=0;j<4;j++)pocket(228+j*12,-28+6*k,2.19,4.1+j%3,j);
     hedgeLine(-222,-80+5*k,-35,-81+8*k,20,8.8);
     hedgeLine(6,-76+6*k,223,-75+5*k,21,8.3)
   }
   // Individual setbacks follow the five coves, including the west inlet.
   const homes=[[-225,-3,-.17],[-192,-11,-.28],[-159,-15,-.14],[-125,-24,-.06],[-92,-24,.07],
     [-58,-11,.32],[-28,38,.15],[0,48,.04],[32,49,-.03],[65,44,-.24],[91,24,-.51],
     [123,-19,.32],[151,3,-.23],[184,-4,.03],[216,-5,.18]];
   for(let i=0;i<homes.length;i++){
     const [x,z,a]=homes[i];
     pearl(x,z,a,.92+.045*(i%3),i%2?1:-1);
     // Timber terraces rotate with the houses, stopping just short of
     // the sloping bank. Low hedges, not solid fences, divide gardens.
     const yard=(u,v,w,d,y,h,col,m=paver)=>box(x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a),w,d,y,h,col,m,a);
     yard(0,13.2,12.1,6.9,.025,.156,0xb79875);
     for(const s of [-1,1]){
       yard(s*10.8,1,1.12,22,.054,.92,s===1?0x517f4a:0x7c9945,grass);
       yard(s*8.36,13.1,3.8,6,.026,.098,0x649447,grass)
     }
     fine(()=>{
       yard(.7,13.3,2.5,.81,.14,.56,rail);
       for(const k of [-3,4])yard(k,13.3,1.31,3.4,.18,.45,0xe2dfd4)
     });
     tree(x-13.84,z+4,5.58+i%3);
     if(i%2===1)tree(x+11.9,z-5,6.32,true)
   }
   for(const [i,p] of [
     [[-229,-30],[-180,-34],[-125,-45],[-90,-41],[-61,-24],[-21,-24],[68,-24],[112,-40],[171,-30],[232,-28]],
     [[-47,-26],[-40,13],[-18,20],[17,28],[54,22],[80,10],[113,-40]],
     [[-224,-60],[-176,-66],[-146,-46]]
   ].entries())ribbonWalk(p,3.36,0xcdc0a6,.043+i*.007,0xa68a71);
   for(let j=0;j<6;j++)pearl(-71+30*j,-52+6*cos(j),.18,.82,j%2?-1:1);
   for(let j=0;j<4;j++){
     pearl(-49+j*30,-3+sin(j)*6,-.14,.83,j%2?1:-1);
     lampPost(-64+30*j,-18,4.3)
   }
   for(const [x,z] of [[-173,-48],[-120,-54],[-78,12],[-48,14],[20,20],[49,24],[92,-10],[143,-28],[167,-32],[234,8]]){
     tree(x,z,6.7);tree(x-3,z+4,4.6)
   }

   // Setbacks around a U-shaped court. Each low building has two
   // staggered bays. The end towers turn towards different corners.
   place(33,'麓湖生态城 · 云树',384,8632,113,158,.746,98,676,2410);
   pinSite('云树','汉州路西 · 红铜边框和浅色露台沿花园高低错落',
     0,-67,[-145,-82,97,2,0,29,58],.35);
   walk(0,0,86,141,0xc2b79c);lawn(0,-12,26,90);lawn(-3,61,71,10);
   function terraces(x,z,n,turn,end,flank){
     const height=n*3.18+.36,d=end?22:18.2,w=end?22:19,
       z0=z+turn*d/2,x0=x-w/2,oxide=0x99523f;
     // Vertical core, white balcony edges and a bronze surround.
     block(x,z,w,d,0,height,0x596e78,balcony);
     block(x+w*.36,z-1.88*turn,5.3,d-1.46,0,height+1.93,0xd9c29c);
     block(x+1.84,z+turn*(d/2-.77),5,4.89,0,height+1.42,0xb99970);
     box(x0-.21,z-2.62*turn,1.22,2.87,0,height+1.8,linen);
     const offset=end?3:1;
     for(let i=1;i<=n;i++){
       const y=3.18*i,step=((i+flank)%4<2) ? .76 : 1.94,
         edge=i===n?cream:i%5===1?0xceaf7f:0xe4dbca;
       box(x0-step*.44,z+turn*(1+(i%3)*.69),step+1,d*.85,y-.28,y+.18,edge);
       box(x-2.34,z0+turn*step*.46,w-.65,step+.48,y-.27,y+.16,edge);
       if(i%3===1){
         box(x+2.65,z0+turn*2.09,8.77,.47,y-.13,y+.66,linen);
         box(x0-1,z-4.96*turn,2.76,6.35,y-.59,y+.18,linen)
       }
       fine(()=>{
         if(i<n){
           box(x0-step-.11,z+turn*2.08,.083,d*.81,y+.1,y+1.1,0x538696,mirrorGlass);
           box(x-3.98,z0+turn*(step+.1),w*.74,.085,y+.11,y+1.02,0x577988,mirrorGlass);
           if(i%3===0)box(x0-step-.31,z-4.27*turn,.48,4.27,y+.05,y+.71,green,grass)
         }
       })
     }
     const cap=height+offset;
     for(const q of [-1,1]){
       box(x0-2.35,z+q*d*.36,.63,.49,3.1,cap,oxide);
       box(x+q*7.74,z0+turn*2.49,.56,.68,height*.54,cap+1.21,oxide)
     }
     for(const h of [3.02,cap-.29])box(x0-2.35,z,.66,d*.75,h,h+.4,oxide);
     for(const h of [height*.54,cap+.92])box(x,z0+turn*2.49,16.08,.71,h,h+.4,oxide);
     ledge(x,z,w+1.23,d+1.2,height,cream);
     block(x+.8,z-turn*1.21,w*.52,d*.63,height+.33,height+2.77,0x6d8089,mirrorGlass);
     box(x+1,z,w*.57,d*.7,height+2.77,height+3.12,cream);
     box(x+3,z-turn*2.9,5.24,5.71,height+3.1,height+4.22,0xc3af8b)
   }
   for(const [i,n] of [16,10,9,29].entries()){
     section(()=>{
       if(i===0||i===3){
         const turn=i===0?-1:1,x=i===0?22:19,z=i===0?-44:44;
         terraces(x,z,n,turn,true,i);
         const Z=z-turn*9;
         block(x+8.86,Z,17.5,18.44,.05,n*3.18-4.27,0x786d5f,balcony);
         block(x+11.4,Z-6.7*turn,5.36,9.28,0,n*3.18-.07,0xddc69e);
         for(let j=2;j<n;j++){
           const y=j*3.18,X=x+(j%3===0?6.9:10.73);
           box(X,Z-turn*9.86,15.4,2.12,y-.68,y+.22,j%4===1?rail:cream);
           box(x+17.87,Z+turn*.35,2.29,19.94,y-.68,y+.22,0xd6c3a3)
         }
       }else{
         const z=i===1?-28:15,x=i===1?-23:-21;
         for(const q of [-1,1])terraces(x+q*1.33,z+q*9.4,n,q,false,i+q)
       }
     })
   }
   approach([[4,-96],[0,-73],[0,-59],[-1,-36]],4.66,0xe6decb,.151);
   gateWall('云 树',0,-58,PI,0x4a6469);
   for(let j=0;j<3;j++)for(const k of [-1,1])pocket(k*7.15,-68-j*8,2.75,5.66,j+1);
   ribbonWalk([[-50,48],[-29,44],[-11,42],[-5,21],[-3,-11],[-1,-36]],3.34,0xe6decb,.148);
   ribbonWalk([[-11,7],[3,4],[23,5],[31,-7],[31,-22]],3.1,0xefdabc,.144);
   ribbonWalk([[10,-35],[4,-30],[5,-9],[14,6],[14,21],[20,30]],3.16,0xe8d7b4,.149);
   for(const [i,[x,z]] of [[-9,-28],[-8,-7],[1,15],[3,24],[-16,-53],[-8,31],
     [-15,49],[-38,54],[11,-12],[14,63],[36,63],[21,-7],[34,10],[19,16],[34,16]].entries()){
     pocket(x,z,i%3+2.75,7.13+i%4,i);
     if(i%2)rest(x+2,z+4,.48)
   }
   hedgeLine(-42,-56,-42,31,10,7.8);
   hedgeLine(-25,63,4,63,4,6.4);
   for(let j=0;j<3;j++)lampPost(-7,-40+20*j,4.7);

   // Baiyutai. Narrow, curving rows of paired villas below the tree line.
   // The local bend is repeated in the paving and the ridge of each roof.
   place(35,'麓湖生态城 · 白玉台',142,8741,152,392,-.33,13,505,1480);
   pinSite('白玉台','由西侧进入 · 三排低层住宅顺公园弧线排布',
     -60,14,[128,202,91,7,23,6,63],.04);
   approach([[-94,14],[-66,14],[-43,14],[-24,14]],4.21,0xd0c4ad,.077);
   gateWall('白 玉 台',-58,14,half,0x824c38);
   hedgeLine(-62,-23,-63,-78,6,6.94);
   for(let j=0;j<5;j++)pocket(-64+j,32+j*14,3.76,6.8,j);
   for(let j=-5;j<=5;j++){
     const z=j*28,drift=.00093*z*z-7,a=-.00183*z;
     for(let k=-1;k<=1;k++){
       const x=drift+k*37;
       // Retract the northwest corner from Shuzhou Road.
       if((x-11)*cos(-.33)+(z-11)*sin(.33)<-72||k===1&&j===5)continue;
       const patio=(u,v,w,d,b,h,color,m)=>box(x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a),w,d,b,h,color,m,a);
       const group=(j*5+k*3+31)%4;
       const roof=[0x844737,0xab674d,0x9d4f38,0x7b4736][group];
       section(()=>{
         const side=group%2?1:-1,wash=[0xf1d8b5,0xf3e2c2,0xf6e8d0,0xe6d1b5][group],
           timber=0x603724,glaze=0x2e3a49;
         const p=(u,y,v)=>[x+u*cos(a)-v*sin(a),y,z+u*sin(a)+v*cos(a)];
         const paneAt=(u,v,du,dv,y,h,fill=glaze,m=pane)=>{
           quad(p(u-du,y,v-dv),p(u-du,h,v-dv),p(u+du,h,v+dv),p(u+du,y,v+dv),fill,m)
         };
         // Stepped plaster volumes and a shallow hip above each eave.
         function hipped(u,v,w,d,y,h){
           const [X,,Z]=p(u,0,v),b=w/2+.64,t=d/2+.62,r=b*.42;
           block(X,Z,w,d,0,y,wash,0,a);
           patio(u,v,b*2,t*2,y-.23,y,timber);
           for(const k of [-1,1]){
             quad(p(u-b,y,v+k*t),p(u-r,h,v),p(u+r,h,v),p(u+b,y,v+k*t),roof,shingle);
             quad(p(u+k*b,y,v-t),p(u+k*r,h,v),p(u+k*b,y,v+t),null,roof,shingle)
           }
           patio(u,v,r*2+.41,.33,h-.09,h+.18,roof)
         }
         hipped(0,-1,21.3,14,6.66,8.77);
         hipped(side*5.21,-.98,10,10,9.11,10.72);
         hipped(-side*6.52,5.28,7.87,5.1,5.51,6.81);
         // Round stairwell with a conical cap and radial arched glazing.
         const center=side*5.87,[tx,,tz]=p(center,0,5.91),r=2.41;
         drum(tx,tz,0,9.51,r,r,cream,0,12);
         diskHit(tx,tz,r,0,9.51);
         drum(tx,tz,9.43,9.74,2.68,2.68,timber,0,12,1,false);
         drum(tx,tz,9.74,11.32,2.79,.16,roof,shingle,12,1,false);
         patio(0,6.08,2.22,.32,.08,3.02,timber);
         patio(-side*6.62,7.98,5.08,.44,2.78,3.08,timber);
         for(const q of [-1,1]){
           for(const y of [.74,3.87]){
             for(const u of [2.96,7.61])paneAt(q*u,-8.05,1.05,0,y,y+1.95);
             for(const v of [-5.34,.42,3.51])paneAt(q*10.7,v,0,.87,y,y+1.84);
           }
           paneAt(-side*6.69+q*1.61,7.88,.92,0,.43,2.58);
           paneAt(-side*6.69+q*1.61,7.88,.72,0,3.48,4.88);
           paneAt(side*5.19+q*2.64,-6.04,.86,0,7.21,8.65);
           paneAt(side*10.27,-1+q*2.5,0,.94,7.21,8.65)
         }
         fine(()=>{
           for(let j=0;j<6;j++){
             const t=a+(j+.5)*PI/6,X=tx+cos(t)*2.36,Z=tz+sin(t)*2.36;
             const at=(u,y)=>[X-u*sin(t),y,Z+u*cos(t)];
             for(const y of [1.03,4.18,7.21]){
               quad(at(-.31,y),at(-.31,y+1.11),at(.31,y+1.11),at(.31,y),glaze,pane);
               for(let i=0;i<4;i++){
                 const arch=b=>at(.31*cos(b),y+1.11+.46*sin(b));
                 quad(at(0,y+1.11),arch(i*PI/4),arch((i+1)*PI/4),null,glaze,pane)
               }
             }
           }
           // Timber corbels, pergola, patterned tiles and balcony rail.
           for(const q of [-1,1]){
             patio(q*2.23,8.22,.31,.29,.05,3.24,wash);
             patio(q*2.21,7.22,.27,3.14,3.21,3.49,timber);
             patio(5.4*side+3.65*q,2.22,.85,.67,7.12,11.12,wash);
             for(let i=-5;i<=5;i++)
               patio(i*1.85,-1+q*7.35,.22,.79,6.17,6.49,timber)
           }
           for(let j=-3;j<=3;j++)patio(j*.71,7.36,.24,3.5,3.53,3.73,cedar);
           for(let i=0;i<8;i++)for(let j=0;j<3;j++)
             paneAt(side*(1.41+j*.29),6.05,.14,0,.23+i*.31,.53+i*.31,
               [0x765f4e,0xd79252,0xd9cdb0,0x618581][(i+j*j)%4],0);
           patio(-side*6.62,8.28,4.72,.074,3.91,4.01,steelGrey);
           for(let i=-5;i<=5;i++)patio(-side*6.62+i*.46,8.26,.071,.072,3,3.96,steelGrey)
         })
       });
       for(const s of [-1,1]){
         patio(s*8.63,10.52,8.75,5.09,.04,.135,0x649549,grass);
         patio(s*13,2.6,1.04,20,.068,1.3,0x447644,grass);
         patio(s*8.8,12.88,9.8,.72,.07,1.05,0x538245,grass);
         const a0=s*10,v=s===1?10.77:-10.4;
         tree(x+a0*cos(a)-v*sin(a),z+v*cos(a)+a0*sin(a),6.81+(group+2*s+4)%4)
       }
       patio(0,10.06,3.2,8,.047,.096,linen,paver);
       if((j+k)%2===0)tree(x-14.2,z-9,7.7)
     }
     for(const k of [-1,1])box(drift+k*18.1,z,5.5,28.5,.016,.041,0xd0c4ad,paver,a)
   }
   for(const s of [-1,1]){
     ribbonWalk([[-48,155*s],[-18,157*s],[35,157*s],[78,154*s]],4.25,0xc4ae91,.058);
     for(let i=-4;i<=4;i++)pocket(14*i,165*s,4.12,8.5+1.7*sin(i),i+4)
   }
   for(let j=-8;j<=8;j++){
     const z=j*17.4,x=.00093*z*z+58;
     pocket(x,z,5.4,7.46+1.33*cos(j),j+8);
     tree(x+7.6,z+4.81,9.7)
   }
   // Wucai Lindi along the north side of the park, with radial terraces.
   place(48,'麓湖生态城 · 五彩林堤',230,8470,238,211,-.28,42,585,1640);
   for(let j=-2;j<=2;j++){
     const x=j*37,z=53-4*j*j,a=-.214*j;
     skyHome(x,z,29,23,28+3*(j+2),a,0xb7aaa0);
     skyHome(x,z-62,27,24,32+3*abs(j),a,0xada89e)
   }
   hedgeLine(-83,80,82,80,13,7)
 }
