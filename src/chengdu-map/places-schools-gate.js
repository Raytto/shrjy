 // Green glazed eaves with a concave pitch and upturned corner rafters.
 // Build the same ridge curve for the tile field, decorative hips and lip.
 function tileRoof(x,z,y,w,d,h,ridge,ornate=false,a=0){
   const school=ornate==='wenmiao',hall=ornate==='hall',gate=school||ornate===true,tower=ornate==='tower';
   const tip=hall?1.32:school?1.13:gate?1.29:.21,c=cos(a),s=sin(a),gilt=0xffdf6b;
   const pt=(u,Y,v)=>[x+u*c-v*s,Y,z+u*s+v*c];
   const capture=roofShape(x,z,w,d,y,a);
   const edge=(i,t,q)=>{
     const g=hall?min(2.52*q,.82+.18*q):q;
     const rx=w/2*(1-g)+ridge/2*g,rz=d/2*(1-q)+.08*q;
     // At the ridge, the short hips meet one level end tile. Otherwise
     // their 16 cm-wide apex would form an invisible steep dip.
     const k=(1-q)**2,lip=abs(t)**8,dy=tip*k*abs(t)**4+.33*tip*(lip+(i%2?q**4*(1-lip):0));
     const rise=school?.42*q+.58*q*q:.29*q+.71*q*q;
     return pt((i%2?(i===1?1:-1):t)*rx,y+h*rise+dy,(i%2?t:(i===0?1:-1))*rz)
   };
   for(let i=0;i<4;i++){
     const n=i%2?8:12;
     for(let j=0;j<n;j++){
       const t=2*j/n-1,T=2*(j+1)/n-1;
       for(let k=0;k<3;k++){
         const q=k/3,Q=(k+1)/3;
         const clay=school?(k?0x459959:0x2e8247):hall?(k?0x496f61:0x395c51):gate?(k?0x6f7977:0x646e6d):(k?0x758c7b:0x59726a);
         const A=edge(i,t,q),B=edge(i,T,q),C=edge(i,T,Q),D=edge(i,t,Q);
         quad(A,B,C,D,clay,shingle);capture(A,B,C,D);
         if(!j&&!(i%2))for(const b of [-1,1])rod(edge(i,b,q),edge(i,b,Q),hall?.22:school?.15:.12,
           school?gilt:hall?0x716e55:gate?0x928a70:0x898782,school?light:bronze)
       }
       const p=edge(i,t,0),P=edge(i,T,0);
       const low=([u,y,v])=>[u,y-.24,v];
       quad(p,P,low(P),low(p),school?0x297945:gate?0x82463d:hall?0x164534:0xa19d92,shingle);
       fine(()=>{
         rod(low(p),low(P),.063,school?gilt:hall?0xc94230:gate?0x1e3467:0x736e65,school?light:0);
         if(!hall&&!gate)return;
         const count=school?(i%2?3:6):5;
         for(let l=0;l<count;l++){
           const b=t+(T-t)*l/count;
           const glaze=school?(l%2?0x68ba62:0x80c56b):hall?0x7d9d8b:0x9daba7;
           for(let k=0;k<3;k++)rod(edge(i,b,k/3),edge(i,b,(k+1)/3),hall?.093:school?.082:.069,glaze,school?bronze:0,4);
           // Round glazed end tiles and a second row of painted rafters.
           const [u,H,v]=edge(i,b,0),dx=i%2?(i===1?1:-1):0,dz=i%2?0:(i===0?1:-1);
           const at=(n,h)=>[u+n*(dx*c-dz*s),H+h,v+n*(dz*c+dx*s)];
           rod(at(-.15,-.042),at(.074,-.042),.086,school?0x83c879:hall?0x6b9a7e:0x9c9e94,0,6);
           rod(at(-.84,-.177),at(-.15,-.177),.091,hall||school?0xce3b2c:0x2f4676,0,4)
         }
       })
     }
   }
   // Close the gap under the ridge cap for upward rays in the corridor.
   capture(pt(-ridge/2,y+h,.08),pt(ridge/2,y+h,.08),pt(ridge/2,y+h,-.08),pt(-ridge/2,y+h,-.08));
   const cap=school?0x37834d:hall?0x465951:gate?0x938762:0x76796f;
   block(x,z,ridge+.24,.34,y+h-.16,y+h+.28,cap,bronze,a);
   for(const j of [-1,1]){
     const u=j*ridge/2;
     rod(pt(u-j*.47,y+h+.11,0),pt(u+j*.25,y+h+.55,0),.22,cap,bronze);
     rod(pt(u+j*.25,y+h+.55,0),pt(u+j*.22,y+h+.8,0),.17,cap,bronze)
   }
   if(school){
     const H=y+h;
     box(x,z,ridge,.41,H+.212,H+.332,gilt,light,a);
     // A small openwork crest and two facing ornaments. Keep the other
     // tiled gates in town on the plain finial variant.
     for(const b of [-1,1]){
       const C=(u,h)=>pt(b*u,H+h,0);
       rod(C(0,1.08),C(.388,.824),.051,gilt,light);
       rod(C(.388,.824),C(.328,.30),.051,gilt,light);
       rod(C(.22,.45),C(.22,.731),.043,gilt,light);
       rod(C(.22,.731),C(0,.624),.043,gilt,light);
       const F=(u,h)=>pt(b*(ridge/2+u),H+h,.076);
       rod(F(.212,.479),F(.281,.875),.186,gilt,light);
       rod(F(.281,.875),F(.078,1.075),.164,gilt,light);
       rod(F(.078,1.075),F(-.201,.961),.114,gilt,light);
       rod(F(.11,1.047),F(.265,1.251),.075,gilt,light);
       rod(F(.284,.741),F(.497,.965),.074,gilt,light)
     }
     rod(pt(0,H+.313,0),pt(0,H+.691,0),.054,gilt,light)
   }else if(hall){
     const H=y+h;
     // Stepped central lotus and one curled ornament above each end.
     for(let i=0;i<4;i++){
       const r=.637-.117*i,Y=H+.26+.303*i;
       drum(x,z,Y,Y+.186,r,r*.72,cap,0,8);
       drum(x,z,Y+.186,Y+.305,r*.795,r,0x53635a,0,8)
     }
     drum(x,z,H+1.432,H+1.816,.217,.038,0x3c7665,bronze,7);
     for(const b of [-1,1]){
       const u=b*ridge*.5;
       rod(pt(u+b*.23,H+.79,0),pt(u-b*.23,H+1.03,0),.16,cap,bronze);
       rod(pt(u-b*.23,H+1.03,0),pt(u-b*.46,H+.88,0),.12,cap,bronze)
     }
   }else if(tower){
     // Sit each ridge fin on an actual hip at its upper tile joint.
     for(const i of [0,2])for(const b of [-1,1]){
       const p=edge(i,b,2/3);
       rod(p,[p[0],p[1]+.91,p[2]],.133,0x918c7e)
     }
   }else if(ornate){
     drum(x,z,y+h+.1,y+h+.61,.37,.19,gold,bronze,8);
     drum(x,z,y+h+.61,y+h+.83,.23,.04,gold,bronze,8)
   }
 }
 function vermilionReturn(b){
   // The wings step down to the street wall, with a double row of coping
   // tiles. Keep them on the wall parcel, independent of the gate itself.
   const x=41.3+b*13.22,z=95.21,red=0xda392f;
   for(const [u,v,w,a] of [[x,z,5.13,0],[41.3+b*9.96,93.75,3.33,b*1.094]]){
     block(u,v,w,.592,.03,4.13,red,0,a);
     box(u,v,w+.112,.686,.08,.628,0x9d9b94,0,a);
     box(u,v,w+.09,.726,3.79,3.926,0x882923,0,a);
     block(u,v,w+.04,.946,4.06,4.33,0x245642,shingle,a);
     box(u,v,w+.12,.32,4.31,4.45,0x367654,0,a);
     fine(()=>{
       for(let i=-10;i<=10;i++){
         const X=u+i*w*cos(a)/21,Z=v+i*w*sin(a)/21;
         for(const k of [-1,1])rod([X,4.394,Z],[X-.496*k*sin(a),4.189,Z+.496*k*cos(a)],.081,0x589262,0,5)
       }
     })
   }
   if(b<0){
     box(26.65,z+.345,1.989,.11,1.282,1.958,0xb79553,bronze);
     trim(26.65,z+.411,1.911,1.317,.606,0x151c21);
     sign('文庙前街93号',26.65,1.62,z+.43,1.728,.35,0xffdfac)
   }
 }
 function gateBeam(x,z,w,y,col){
   box(x,z,w,.51,y,y+.66,0x182f59);
   fine(()=>{
     for(const b of [-1,1]){
       box(x,z,w,.55,y+(b===1?.58:0),y+(b===1?.67:.079),col);
       for(const dy of [.089,.54])trim(x,z+b*.284,w,y+dy,.03,gold);
       for(const s of [-1,1]){
         const t=x+s*w*.356;
         const P=(u,h)=>[t+s*u,y+h,z+b*.271];
         quad(P(-.51,.33),P(0,.07),P(.51,.33),P(0,.61),0x26826f);
         quad(P(-.27,.34),P(0,.16),P(.27,.34),P(0,.52),gold)
       }
       const p=(u,Y)=>[x+u,y+Y,z+b*.277];
       const L=.23*w;
       quad(p(-L,.32),p(-L+.29,.105),p(L-.29,.105),p(L,.32),0x367d91);
       quad(p(-L,.32),p(-L+.29,.55),p(L-.29,.55),p(L,.32),0x367d91);
       for(let n=-2;n<=2;n++){
         const u=n*L*.24;
         quad(p(u-.093,.325),p(u,.224),p(u+.093,.325),p(u,.425),0xf5ca6d)
       }
     }
   })
 }
 function redGate(){
   const x=41.3,z=88.9,claret=0xda342b,cinnabar=0xf33b33;
   // The street photograph shows one continuous central incline on the
   // front, with two independent flights of eight stone risers beside it.
   block(x,z,18.9,8.2,0,.99,warm,paver);
   const base=z+4.1,run=4.22,halfWidth=3.22,red=1.36;
   const p=(u,v,h=0)=>[x+u,.99-.931*v/run+h,base+v];
   function band(U,V,L,R,c,height=0,m=0){
     quad(p(U,L,height),p(U,R,height),p(V,R,height),p(V,L,height),c,m)
   }
   // Stagger the cut stones in slope coordinates. The generic paving
   // shader would send diagonal lines across the red centre strip.
   band(-halfWidth,halfWidth,0,run,0x938e88,.006);
   band(-red,red,0,run,0x9d413b,.008);
   fine(()=>{
     const slabs=(lo,hi,n,shades)=>{
       const w=(hi-lo)/n;
       for(let j=0;j<10;j++){
         const offset=(j%2)*.5;
         for(let i=0;i<n+offset;i++){
           const u=lo+(i-offset)*w;
           band(max(lo,u)+.011,min(hi,u+w)-.011,j*run/10+.009,(j+1)*run/10-.009,
             shades[(i*3+j+j%3)%shades.length],.015)
         }
       }
     };
     const stone=[0xbebbb3,0xb3b1ab,0xc3c1bb,0xbab8b3];
     slabs(-red,red,3,[0xc45147,0xb84c44,0xc65b4d,0xbd5049]);
     slabs(-halfWidth,-red,2,stone);
     slabs(red,halfWidth,2,stone)
   });
   const ramp=roofShape(x,base+run/2,halfWidth*2,run,.27,0);
   ramp(p(-halfWidth,0),p(-halfWidth,run),p(halfWidth,run),p(halfWidth,0));
   model.hit[model.hit.length-1].roof.ramp=true;
   for(const b of [-1,1]){
     const u=halfWidth*b,pt=p(u,0);
     quad([pt[0],.02,base],pt,p(u,run),[pt[0],.02,base+run],0x999485);
     for(let j=0;j<8;j++){
       const height=.884-j*.112,t=base+(j+.5)*.372;
       block(x+b*6.335,t,6.23,.372,.01,height,0xa3a29f);
       fine(()=>{
         box(x+b*6.335,t+.148,6.23,.081,height-.044,height+.003,0xd1d0c9);
         for(let i=1;i<=4;i++)patch(x+b*(halfWidth+1.38*i-.54*(j%2)),t,.018,.37,height+.006,0x747574)
       })
     }
   }
   for(let j=0;j<6;j++){
     const t=z-4.1-(j+.5)*.45,height=.835-j*.139;
     block(x,t,18.9,.454,0,height,0xb5b1a7,paver);
     patch(x,t,red*2,.451,height+.012,0xb34c41);
     fine(()=>box(x,t-.18,18.91,.08,height-.045,height+.002,0xdad3c5))
   }
   patch(x,z,red*2,8.2,1.001,0xb94d43);
   fine(()=>{
     for(let i=-9;i<=9;i++)patch(x,z+i*.421,red*2,.019,1.006,0x9d413b)
   });
   for(const b of [-1,1]){
     block(x+5.91*b,z,7.08,.58,.96,6.91,claret);
     block(x+9.05*b,z,.51,7.96,.97,6.94,claret);
     block(x+2.22*b,z-1.17,.19,2.28,.99,5.43,0xa52d24);
     const X=x+5.38*b;
     fine(()=>{
       box(x+2.37*b,z,.38,.71,1,5.61,0x6e221e);
       for(let i=0;i<3;i++){
         box(x+2.23*b,z-1.17,.25,2.29,1.41+1.58*i,1.53+1.58*i,0x624233,bronze);
         for(let k=0;k<6;k++)
           box(x+2.1*b,z-2.13+k*.38,.082,.065,1.435+i*1.58,1.51+i*1.58,0xe8ad57,bronze)
       }
       const panel=(r,y,dz,c)=>{
         for(let j=0;j<8;j++){
           const p=a=>[X+r*cos((a+.5)*PI/4),y+r*sin((a+.5)*PI/4),z+dz];
           quad(p(j),p(j+1),[X,y,z+dz],null,c)
         }
       };
       panel(.931,4.32,.33,0x64261e);panel(.845,4.32,.349,0xba9a66);panel(.766,4.32,.37,0xb4c1be);
       for(let j=-2;j<=2;j++){
         const W=j===0?1.37:abs(j)===2?.84:1.29;
         trim(X,z+.4,W,4.3+.244*j,.065,0x483329);
         trim(X+.244*j,z+.4,.065,4.32-W/2,W,0x483329)
       }
     });
     for(const col of [2.23,5.74,8.82])for(const side of [-1,1]){
       const u=x+col*b,v=z+3.62*side;
       drum(u,v,.99,1.38,.527,.473,0x8b8a87,0,10);
       drum(u,v,1.38,6.19,.455,.393,cinnabar,0,12,1,false);
       diskHit(u,v,.448,.99,6.31);
       fine(()=>{
         drum(u,v,1.25,1.32,.55,.55,0xc7c6c0,0,10);
         drum(u,v,5.51,6.32,.398,.454,0x216453,0,10);
         for(const y of [5.56,5.7,6.05])drum(u,v,y,y+.066,.437,.44,gold,bronze,10);
         for(let j=0;j<3;j++)
           box(u,v,.9+.33*j,.88+.31*j,6.19+.145*j,6.32+.145*j,j===1?0x277565:0x37426d)
       })
     }
   }
   block(x,z,4.84,.76,5.37,6.91,claret);
   box(x,z,19.6,8.34,6.76,7.04,0x1f443d);
   hit(x,z,19.6,8.34,6.74,7.03);
   const axes=[-8.82,-5.74,-2.23,2.23,5.74,8.82];
   for(let i=1;i<axes.length;i++){
     const X=x+(axes[i-1]+axes[i])/2,w=axes[i]-axes[i-1];
     for(const b of [-1,1]){
       gateBeam(X,z+b*3.69,w,6.17,0x1b536a);
       fine(()=>{
         const V=z+b*1.82;
         patch(X,V,w-.09,3.49,6.73,0x27745d);
         patch(X,V,w-.45,3.03,6.707,0x2c4480);
         patch(X,V,w-.67,2.78,6.694,0xa7c4b2);
         ring(X,V,6.68,.71,.89,0x346ba2,0,8);
         ring(X,V,6.674,0,.6,0x2f7556,0,8);
         for(const k of [-1,1]){
           const A=X+k*(w*.5-.31);
           const point=(u,v)=>[A-u*k,6.146+v,z+b*3.987];
           quad(point(-.13,.06),point(.83,.06),point(.59,-.087),point(-.06,-.35),0x223567);
           for(let i=0;i<7;i++)
             rod(point(.09*i,-.207+.031*i),point(.09*i+.066,-.132+.023*i),.036,gold,bronze)
         }
       })
     }
   }
   // Keep the full right-to-left inscription between the two central
   // posts when the camera is over the visitor's right shoulder.
   box(x,z+.52,5.08,.3,4.69,6.57,0x985f2f);
   box(x,z+.71,4.89,.25,4.79,6.37,0x42251b);
   sign('室石翁文',x,5.58,z+.86,3.88,1.16,0xf7c773);
   fine(()=>{
     for(const b of [-1,1]){
       for(const u of [2.23,5.74,8.82]){
         const U=x+b*u,v=z+4.52;
         box(U,v-.44,.35,1.28,6.33,6.91,0x24406c);
         drum(U,v,6.01,6.354,.158,.168,0xffe7b6,light,8);
         drum(U,v,6.354,6.475,.211,.066,gold,bronze,8);
         drum(U,v,5.884,6.01,.061,.18,0xbf8840,bronze,8)
       }
       box(x,z+.844,4.79,.021,5.55+b*.707,5.592+b*.707,gold);
       box(x+b*2.37,z+.844,.046,.021,4.843,6.3,gold);
       for(const k of [-1,1]){
         const U=x+b*2.186,Y=5.571+k*.516;
         trim(U,z+.861,.26,Y,.039,gold);
         trim(U-.103*b,z+.861,.046,Y+(k>0?-.19:0),.229,gold)
       }
       const u=x+b*2.95;
       drum(u,z+1.52,4.72,4.91,.27,.32,iron,0,6);
       drum(u,z+1.52,4.91,5.63,.31,.31,0xffdfaa,light,6);
       drum(u,z+1.52,5.63,5.87,.38,.09,iron,0,6);
       rod([u,5.87,z+1.52],[u,6.74,z+1.52],.036,iron)
     }
     // Sightline from the centre steps passes between the post and grille.
     box(x+4.05,z+.41,.73,.14,1.31,4.89,0x4f2a20);
     for(const [i,t] of Array.from('成都石室中學').entries())sign(t,x+4.05,4.54-i*.532,z+.50,.49,.48,0xffedbc)
   });
   tileRoof(x,z,7.03,21.37,10.22,3.04,12.2,'wenmiao');
   // Leave the full centre gap and both side flights open. The six
   // low barriers share the gate's removal and restore cycle.
   const v=base+run+.44;
   for(const b of [-1,1]){
     for(const d of [1.38,2.72]){
       const u=x+b*d;
       drum(u,v,.045,.16,.243,.206,0x575548,bronze,8);
       drum(u,v,.16,.456,.164,.215,0x775d3b,bronze,8);
       drum(u,v,.456,.557,.236,.144,0x987343,bronze,8);
       fine(()=>{
         for(const y of [.171,.394])drum(u,v,y,y+.048,.222,.225,0xb2955e,bronze,8,1,false)
       });
       diskHit(u,v,.243,.02,.557)
     }
     const u=x+b*3.45;
     drum(u,v,.044,.19,.282,.258,0xe6a523,0,8);
     drum(u,v,.19,.685,.258,.258,0xc42424,0,8,1,false);
     drum(u,v,.685,.836,.282,.228,0xf3bd2b,0,8);
     fine(()=>{
       const P=(i,j)=>pt(u,v,.263,.19+j*.165,i*PI/4);
       for(let j=0;j<3;j++)for(let i=j%2;i<8;i+=2)
         quad(P(i,j),P(i,j+1),P(i+1,j+1),P(i+1,j),0xf5f0de)
     });
     diskHit(u,v,.282,.02,.836)
   }
 }
 function nameStone(){
   // The two adjacent panorama points, "正门" and "季羡林题词", line up
   // through the centre of the gate. Leave a route on each side of the bed.
   const x=41.3,z=73.05;
   // Street paving belongs to the approach and survives gate demolition.
   patch(x,97.171,9.32,2.201,.065,0xb6b5af,paver);
   for(let i=-3;i<=3;i++)patch(x,101.65+.94*i,6.1,.405,.078,0xe9e6d7,0,-.0083);
   const done=fixture(0x8f392e,'pillar');
   const cut=[[-4.36,.28],[-4.55,1.48],[-3.48,2.55],[-.26,2.71],[1.2,2.53],[2.26,2.87],
     [3.91,2.48],[4.57,1.36],[4.35,.21]];
   const p=(i,q,v)=>[x+cut[i][0]*q,1.36+(cut[i][1]-1.36)*q,z+v];
   for(let j=0;j<cut.length;j++){
     const k=(j+1)%cut.length;
     quad(p(j,1,-.61),p(k,1,-.61),p(k,1,.51),p(j,1,.51),j%2?0x87352c:0x923c32,paver);
     quad(p(j,1,.51),p(k,1,.51),p(k,.816,.62),p(j,.816,.62),j%2?0x973f32:0xa64a3a);
     quad(p(j,.816,.62),p(k,.816,.62),p(k,.783,.43),p(j,.783,.43),0x64261e);
     quad(p(j,.783,.43),p(k,.783,.43),[x,1.37,z+.43],null,0x773029);
     quad(p(j,1,-.61),p(k,1,-.61),[x,1.37,z-.61],null,0x82372d)
   }
   sign('古今一校　扬辉千秋',x,1.621,z+.458,5.29,.642,0xf2c15e);
   sign('季羡林',x+2.51,.969,z+.458,.722,.22,0xeab55a);
   const line=(u,Y)=>[x+u,Y,z+.631];
   for(let j=-3;j<=3;j++){
     const X=j*1.031;
     for(let k=0;k<6;k++){
       const a=k*PI/3;
       const leaf=(r,t)=>line(X+r*cos(a+t),.394+.147*sin(a+t));
       quad(line(X,.394),leaf(.156,-.26),leaf(.327,0),leaf(.16,.26),k%2?0x702c23:0xb96248)
     }
   }
   for(let j=0;j<4;j++){
     const X=-2.77+j*.742;
     const pt=t=>line(X+.202*cos(t),2.389+.11*j/3+.083*sin(t));
     for(let k=0;k<8;k++)rod(pt(.661*k),pt(.661*(k+1)),.024,0xca7057)
   }
   hit(x,z,8.77,1.24,.11,2.56);
   done();
   box(x,z-1.42,11.63,5.15,.06,.246,0x868780,paver);
   box(x,z-1.42,11.39,5.04,.247,.278,0x445728,grass);
   const hedge=fixture(0x364d29,'hedge');
   block(x,z-1.18,11.14,1.44,.28,1.34,0x35552b,grass);
   for(let i=-7;i<=7;i++)drum(x+i*.728,z-1.24,1.18,1.57+.175*sin(i*1.67),.709,.435,0x496731,grass,6);
   hedge();
   autumnTree(x+.53,z-2.46,11.84,3);
   shadeTree(x-3.73,z-3.14,10.57);
   shadeTree(x+3.41,z-2.29,9.83);
   fine(()=>{
     for(let i=0;i<34;i++)drum(x-5.25+i*.313,z+.92+.07*sin(i),.269,.432,.173,.102,i%3?0x507332:0x62813a,grass,5)
   })
 }
