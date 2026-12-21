 // A two-venue sports park. Keep the field clear and both end passages open.
 function phoenixHill(){
   begin('凤凰山体育公园',104.0758846,30.7691333,220,265,-.177,56,530,3600);
   mark(7,'凤凰山体育公园 · 专业足球场','凤凰山足球场','从球门后的中轴进入草坪，抬头看椭圆形白色罩棚。北侧连着综合体育馆。',8,0,45,[223,265,251,0,8,-67,51],.095,.108);
   block(0,0,83,123,0,.108,0x49984f,grass);
   function line(x,z,w,d){box(x,z,w,d,.109,.143,cream,whiteLight)}
   line(0,0,68,.18);
   ring(0,0,.168,9.01,9.19,cream,whiteLight,48);
   for(const s of [-1,1]){
     line(34*s,0,.18,105);
     line(0,52.5*s,68,.18);line(0,36*s,40.4,.18);
     line(0,47*s,18.3,.18);
     for(const f of [-1,1]){
       line(20.2*f,44.25*s,.18,16.5);line(9.15*f,49.75*s,.18,5.5);
       block(3.66*f,s*52.5,.155,.155,.11,2.59,cream,whiteLight);
       rod([3.66*f,.2,s*54.83],[3.66*f,2.53,s*52.5],.056,cream)
     }
     box(0,52.5*s,7.47,.18,2.49,2.65,cream,whiteLight);
     fine(()=>{
       for(let j=-10;j<=10;j++)rod([.35*j,.18,s*54.83],[.35*j,2.53,s*52.5],.021,cream,0,3);
       for(let j=1;j<8;j++)rod([-3.66,.18+j*.295,s*(54.83-j*.29)],[3.66,.18+j*.295,s*(54.83-j*.29)],.018,cream,0,3)
     })
   }
   const n=64;
   function point(i,w,d,y,k=1){
     const a=i*twice/n,c=Math.cos(a),s=Math.sin(a);
     const curve=t=>Math.sign(t)*Math.pow(Math.abs(t),k);
     return [curve(c)*w,y,curve(s)*d]
   }
   function between(p,q,size,lo,hi){
     const dx=q[0]-p[0],dz=q[2]-p[2];
     hit((p[0]+q[0])/2,(p[2]+q[2])/2,Math.hypot(dx,dz)+.4,size,lo,hi,Math.atan2(dz,dx))
   }
   Avenue.segment('a15301',()=>{
     for(let j=0;j<n;j++){
       const a=twice*j/n;
       const at=i=>[
         point(i,43,62,.25,.53),point(i,61,78,12,.6),point(i,64,81,12,.6),
         point(i,65,82,14,.66),point(i,87,103,31,.8),point(i,93,109,34,.83),
         point(i,94,112,.16,.9),point(i,101,120,36,.9),point(i,108,127,47,.88),
         point(i,103,122,51,.9),point(i,83,101,51,.88),point(i,51,70,45,.72)];
       const p=at(j),q=at(j+1),tunnel=Math.abs(Math.cos(a+Math.PI/n))<.055;
       const band=(k,c,m=0)=>quad(p[k],p[k+1],q[k+1],q[k],c,m);
       if(!tunnel){
         band(0,0x36729c,seat);band(1,cream);band(2,slate);
         between(p[0],q[0],1,.06,2.3);
         between(p[6],q[6],1.3,0,34);
         band(6,0x41536a,pane)
       }
       band(3,0x4574a9,seat);band(4,0xe6e7dd);band(7,0xb0bcc7);band(8,0xd5dcdb);
       band(9,0x99a7b2);band(10,j%2?0xe8ede9:0xf2f0e6);
       quad(p[5],p[7],q[7],q[5],0x425163,pane);
       rod(p[11],q[11],.52,0xe9eddc,whiteLight);
       rod(p[8],q[8],.39,0xadd4e6,ribbon);
       fine(()=>{
         const u=point(j+.5,104,123,41.6,.89);
         quad(p[7],u,p[8],null,cream);
         quad(q[7],u,q[8],null,0xeef0f1);
         rod(p[10],q[11],.127,0xc6cfce);
         rod(q[10],p[11],.138,0xb5bec1);
         for(const k of [0,3])for(let i=1;i<=9;i++){
           const lerp=(u,v)=>u.map((t,j)=>t+(v[j]-t)*i*.1);
           rod(lerp(p[k],p[k+1]),lerp(q[k],q[k+1]),.13,i===5?0xf0d07a:0x255170)
         }
       })
     }
     for(const s of [-1,1]){
       box(0,94*s,32,1.7,26,39,0x222d40);
       sign(s>0?'CHENGDU':'凤凰山体育公园',0,32,92.99*s,27,5.4,cream,s>0?Math.PI:0)
     }
   });
   // Northern gymnasium and the narrow canopy linking the two shells.
   begin('凤凰山综合体育馆',104.075302,30.771405,155,180,-.177,44,500,3200);
   Avenue.segment('a15302',()=>{
     drum(0,0,.01,26,65.5,69.7,0x40536a,pane,48,1.13);
     drum(0,0,26,38,69.75,75.26,0xb9c7c8,0,48,1.13);
     drum(0,0,38,40,75.26,73,cream,0,48,1.13);
     drum(0,0,40.04,41.2,72.8,39.6,0xa2abb0,0,48,1.13,false);
     ring(0,0,41.21,0,39.7,0xd3dadf,0,48,1.13);
     ring(0,0,41.22,38.74,39.76,cream,ribbon,48,1.13);
     diskHit(0,0,68.3,0,40.9);
     box(0,98,46,52,34,36,0xa2aeb5);
     for(let i=0;i<48;i++){
       const a=i*twice/48,b=a+twice/48;
       const p=pt(0,0,69.9,26,a,1.13),q=pt(0,0,75.4,38,b,1.13);
       rod(p,q,.76,cream,0);rod(q,pt(0,0,75.4,38,a,1.13),.42,cream,ribbon)
     }
   });
 }
 function jinsha(){
   begin('金沙遗址博物馆 · 陈列馆',104.0120089,30.6855669,122,121,.53,25,399);
   mark(8,'金沙遗址博物馆 · 陈列馆','金沙遗址博物馆','西郊摸底河畔。斜面展馆与南侧的弧形遗迹馆遥相呼应。',13,12,68,[135,135,91,0,12,0,47],.181);
   Avenue.segment('a15303',()=>{
     block(0,0,88,73,0,7,0x846545);
     block(0,30,84,10,7,20,0x5d727c,pane);
     const roof=(x,z)=>[x,13.3+z*.211+Math.sin(x*.051)*.45,z];
     for(let j=-8;j<8;j++){
       const x=j*5.49,X=(j+1)*5.49;
       const a=roof(x,-37),b=roof(x,37),c=roof(X,37),d=roof(X,-37);
       quad(a,b,c,d,j%2?0x6d6755:0x786d56);
       quad([x,6.9,36.51],b,c,[X,6.9,36.51],j%4?0x596c69:0x815131,pane);
       rod(b,c,.16,lamp,light);
       rod(a,b,.19,0xd6ae65,bronze);
       fine(()=>rod([x,0,37.16],b,.314,0x8b6848))
     }
     for(const s of [-1,1]){
       const x=43.83*s;
       quad([x,6,-37],[x,6,37],roof(x,37),roof(x,-37),0x886744);
     }
     // Collision steps approximate the sloped roof in metre-wide strips.
     for(let i=0;i<44;i++){
       const z=-36.5+i*1.68,top=13.31+z*.211;
       // The first four strips lie entirely inside the solid 7m plinth.
       if(top>6.79)hit(0,z,87.7,1.69,6.79,top)
     }
     sign('金沙遗址博物馆',0,5.74,36.81,32,2.42,gold);
   });
   for(const s of [-1,1])for(let i=0;i<5;i++)tree(s*(39-i%2*2),43+6.2*i,7.12+i*.46)
   sunDisk(0,52,.14,8.3);
   begin('金沙遗址博物馆 · 遗迹馆',104.0110625,30.683624,114,128,-.05,23,440);
   Avenue.segment('a15304',()=>{
     const edge=(a,r=1)=>[-7+56*r*Math.cos(a),13+8*r*Math.cos(a),62*r*Math.sin(a)];
     for(let j=0;j<36;j++){
       const a=twice*j/36,b=a+twice/36,A=edge(a),B=edge(b);
       quad([B[0],0,B[2]],B,A,[A[0],0,A[2]],j%5?0x47595d:0x89634a,mirrorGlass);
       quad([ -7,13,0],A,B,null,j%2?0x8b795e:0x827562);
       rod(A,B,.32,0xd5c095,bronze);
       rod(A,[-7,13,0],.17,0x66563e)
     }
     diskHit(-7,0,55,0,17)
   });
 }
 function musicPark(){
   begin('东郊记忆',104.121072,30.6718209,136,131,-.318,55,470);
   mark(9,'东郊记忆 · 成都舞台','东郊记忆','红砖车间、锅炉烟囱与旧厂铁轨，保留着成都东郊的工业记忆。',12,-11,56,[75,115,40,0,16,2,46],.178);
   const brick=0x9c5440;
   Avenue.segment('a15305',()=>{
     block(0,0,85,31,0,12.7,brick);
     for(let i=-4;i<5;i++){
       const x=i*9.38;
       quad([x-4.68,12.7,15.57],[x-4.68,16.58,15.57],[x+4.68,12.7,15.57],null,brick);
       quad([x-4.68,16.58,-15.6],[x-4.68,16.58,15.6],[x+4.68,12.73,15.6],[x+4.68,12.73,-15.6],0x565e62);
       box(x-4.64,0,.22,31.13,12.7,16.58,glass,pane);
       box(x,15.63,8.23,.26,5.2,10.93,0x425863,15);
       box(x-4.59,15.97,.39,1.3,.07,12.85,0x86412f);
       if(Math.abs(i)>1)box(x,15.67,6.6,.31,.29,4.14,0x394859,pane)
     }
     box(0,16.21,23.8,.48,.05,7.86,0x343d43);
     box(0,18.43,28.13,6.13,4.5,4.85,slate);
     sign('东 郊 记 忆',0,6.36,16.58,18.6,2.45,0xffc872);
     fine(()=>{for(let i=-14;i<=14;i++)box(i*2.86,16.037,.1,.23,5.1,11.13,slate)});
     sign('成 都 舞 台',0,2.59,16.59,12,1.52,cream);
   });
   for(let j=-1;j<=1;j++){
     const x=23.41*j-6,h=j===0?53:45;
     Avenue.segment('a1530'+(7+j),()=>{
       drum(x,-26,0,h,3.46,1.95,brick,0,14);
       diskHit(x,-26,3.44,0,h);
       for(let y=2;y<h;y+=6.9){
         const r=3.61-y/h*1.5;
         drum(x,-26,y,y+.34,r,r,0x514c44,0,14,1,false)
       }
       drum(x,-26,h-1.3,h+1,2.1,2.19,0x473a34,0,14);
       fine(()=>rod([x+1.08,2,-22.51],[x+1.08,h,-23.87],.072,cream))
     });
   }
   Avenue.segment('a15309',()=>{
     for(let j=-2;j<=2;j++){
       const x=j*18;
       block(x,29,.47,.57,0,6.29,slate);
       box(x,29,.49,4.26,6.24,6.67,slate);
       if(j!==2)lampPost(x+7,35.5,5.6)
     }
     for(let j=-1;j<=1;j++)rod([-41,7.16,29+j*1.14],[42,7.16,29+j*1.14],.56,j?0xa66e43:0xb64036,0,9);
   });
   for(const s of [-1,1])box(0,42+s*.72,99,.094,.067,.146,0x454747);
   // A static industrial tank locomotive marks the short preserved siding.
   Avenue.segment('a15310',()=>{
     block(25,42,11.56,2.68,.15,1.23,0x333738);
     block(21.14,42,3.07,2.8,1.23,3.67,0x263438);
     box(21.14,42,3.46,3.18,3.67,3.94,0x121d23);
     rod([22.56,2.23,42],[30.13,2.23,42],.97,0x263236,0,12);
     box(30.16,42,.12,1.7,1.31,3.12,0x323940);
     drum(29.32,42,2.87,4.28,.24,.41,0x1d2a31,0,10);
     for(const s of [-1,1]){
       box(21.22,42+s*1.42,1.85,.08,2.22,3.28,glass,mirrorGlass);
       for(let j=0;j<4;j++){
         const x=21+j*2.52,z=42+s*1.28;
         rod([x,.82,z],[x,.82,z+.34*s],.69,0xb74537,0,10);
         box(x,z+s*.39,.52,.078,.57,1.04,red)
       }
       box(24.82,42+s*1.744,8.4,.108,.65,.81,cream)
     }
   });
   fine(()=>{
     for(let j=-46;j<=46;j++)box(j,42,.29,2.35,.024,.078,0x554b3b);
   })
 }
 function culturalQuarter(){
   for(const [theatre,lon,lat] of [[true,104.0657764,30.6613918],[false,104.0608287,30.6614372]]){
     const name=theatre?'四川大剧院':'四川省图书馆',h=theatre?24.2:33.2,d=theatre?51:76;
     begin(name,lon,lat,103,d+8,-.025,h+5,393);
     Avenue.segment(theatre?'a15311':'a15312',()=>{
       block(0,-4,93,d-8,0,h,0xb9875c);
       block(0,d/2-7.24,69,4.62,0,h-4,glass,pane);
       for(const s of [-1,1])block(s*41,d/2-4.92,13.7,8.35,0,h,0xd7ad73);
       for(let i=-6;i<=6;i++)block(i*5.08,d/2-1,1.21,1.64,0,h-2,0xd8b788);
       box(0,d/2-1.5,96,3.78,h-4.87,h-1.1,0xe2bb89);
       sign(name,0,h-2.85,d/2+.45,20.7,2.56,0xae352a);
       box(0,0,99,d,h-1.21,h+.04,0x453d38);
       for(const s of [-1,1]){
         quad([-49.5,h,d*.5*s],[49.5,h,d*.5*s],[36,h+4,0],[-36,h+4,0],slate,shingle);
         quad([49.5*s,h,-d*.5],[49.5*s,h,d*.5],[36*s,h+4,0],null,slate,shingle)
       }
       fine(()=>{
         for(let i=-5;i<6;i++)for(let k=0;k<2;k++)box(i*7.87,-d*.5-.04,5.32,.28,2+k*9,9.13+k*9,glass,pane)
       })
     });
   }
 }
