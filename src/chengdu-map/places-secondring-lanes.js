 // Courtyards use measured axes. All buildings and their geometry are
 // original, including the low sweep over the thatched rooms.
 const vermilion=0x992f25,cedar=0x4c3027,clay=0x545756,plaster=0xd9d2ba;
 function frame(x,z,a=0){
   const c=cos(a),s=sin(a),at=(u,v)=>[x+u*c-v*s,z+u*s+v*c];
   const pt=(u,v,y)=>[x+u*c-v*s,y,z+u*s+v*c];
   const part=(u,v,w,d,lo,hi,tc,m=0)=>block(...at(u,v),w,d,lo,hi,tc,m,a);
   const skin=(u,v,w,d,lo,hi,tc,m=0)=>box(...at(u,v),w,d,lo,hi,tc,m,a);
   const sign=(text,u,v,y,w,h,color=cedar)=>screen(text,...pt(u,v,y),w,h,a,color,0xf9d393);
   return {a,at,pt,part,skin,sign}
 }
 function gable(x,z,w,d,a,y,h,tint,straw=false){
   const {pt,skin}=frame(x,z,a),capture=roofShape(x,z,w,d,y,a);
   const W=w/2,D=d/2;
   const node=(s,t,k)=>pt(s*W*(1-k*(straw?.086:.12)),t*D*(1-k),
     y+h*(.78*k+.22*k*k)+(straw?.167*sin(s*9.33+t):.49*s**4)*(1-k)**2);
   for(let t of [-1,1]){
     for(let j=0;j<6;j++)for(let i=0;i<2;i++){
       const u=j/3-1,v=u+1/3,p=i*.5,q=p+.5;
       const A=node(u,t,p),B=node(v,t,p),C=node(v,t,q),F=node(u,t,q);
       quad(A,B,C,F,tint,straw?0:shingle);capture(A,B,C,F);
       if(!i){
         const l=([x,y,z])=>[x,y-(straw?.37:.23),z];
         quad(A,B,l(B),l(A),straw?0x8d6137:0x40403f);
         fine(()=>rod(l(A),l(B),straw?.082:.073,straw?0xb68e52:ash))
       }
     }
     for(let k=0;k<2;k++){
       const A=node(t,1,k*.5),B=node(t,-1,k*.5),C=node(t,-1,k*.5+.5),F=node(t,1,k*.5+.5);
       quad(A,B,C,F,tint,straw?0:shingle);capture(A,B,C,F)
     }
     if(straw)fine(()=>{
       for(let j=-34;j<=34;j++){
         const u=j/34;
         const l=node(u,t,0),r=node(u,t,.5),q=node(u,t,1);
         l[1]-=.073+.24*(.5+.5*sin(j*21.43));l[2]+=.075*sin(j*6.31);r[1]+=.17;
         const tc=[0x866643,0xaa8559,0xbf9c62,0x996c49,0x936b43][abs(j)%5];
         rod(l,r,j%4?.063:.136,tc);rod(r,q,j%4?.063:.113,tc)
       }
     })
   }
   skin(0,0,w*.965,.33,y+h-.09,y+h+.21,straw?0x966838:0x464747);
   skin(0,0,w-.67,d-.39,y-.25,y-.058,straw?0x8c6842:cedar)
 }
 function lantern(f,u,v,y){
   const p=f.at(u,v);
   drum(...p,y-.48,y-.24,.17,.362,0xc73b21,light,7);
   drum(...p,y-.24,y+.22,.365,.362,0xde4021,light,7);
   drum(...p,y+.22,y+.43,.362,.17,0xcd3922,light,7);
   f.skin(u,v,.34,.34,y+.42,y+.56,copper,bronze);
   f.skin(u,v,.088,.088,y-.79,y-.42,0xe5a242)
 }
 function hall(x,z,w,d,a,h,title,style='',statue=false){
   const f=frame(x,z,a),{part,skin,sign}=f;
   const straw=style==='thatch',shrine=style==='temple',gate=style==='gate';
   const W=w*.5,D=d*.5,opening=min(gate?4:2.31,w*.226),tint=shrine||gate?vermilion:cedar;
   const side=W-opening,wall=gate?vermilion:straw?0xbf9b6b:plaster;
   section(()=>{
     part(0,0,w+.38,d+.38,.03,.16,0x91887b,paver);
     for(let k of [-1,1]){
       part(W*k,0,.3,d,.16,h,wall);
       for(let q of [-1,1]){
         const u=k*(W+opening)*.5,v=q*(D-.61);
         part(u,v,side,.32,.16,h,wall);
         part(k*opening,D*q,.41,.41,.16,h+.11,tint);
         part(k*(W-.32),D*q,.53,.53,.16,h+.11,tint);
         if(!gate){
           skin(u,v+q*.19,side-.47,.24,1.03,h-1.13,straw?0x392e22:0x352721);
           fine(()=>{
             for(let r=-2;r<=2;r++)skin(u+r*side*.156,v+q*.31,.094,.11,.97,h-1.04,tint);
             if(straw||statue){
               const w=side-.54,h0=1.16,h1=h-1.24;
               const rail=(a,b)=>f.pt(u+a,v+q*.336,b);
               for(let i=0;i<=18;i++){
                 const x=w*(i/18-.5);
                 if(straw)skin(u+x,v+q*.329,.073,.12,h0,h1,0x735138);
                 else for(let b of [-1,1]){
                   const d=min(w*.5-b*x,(h1-h0)*.61);
                   if(d>.04)rod(rail(x,h0),rail(x+b*d,h0+d/.61),.024,0x8c7352);
                   if(d<(h1-h0)*.61-.01&&d>.04)rod(rail(x,h1),rail(x+b*d,h1-d/.61),.024,0x8c7352)
                 }
               }
             }
             for(let r of [1.01,h-1.18])skin(u,v+q*.32,side-.34,.16,r,r+.13,0x724533)
           })
         }
       }
       part(0,k*(D-.11),opening*2,.33,h*.74,h,wall);
       skin(0,k*D,w,.34,h-.42,h,tint);
       skin(0,k*D,w,.39,h*.74-.16,h*.74,tint)
     }
     if(title){
       const H=min(1.15,h*.168);
       sign(title,0,D+.47,h*.798,min(w*.525,1.42*title.length),H);
       for(let k of [-1,1]){
         skin(k*opening,D+.25,.343,.135,.53,h*.67,0x512c22);
         for(let j=0;j<7;j++)skin(k*opening,D+.34,.12,.06,.92+j*.316,1.03+j*.316,0xdab074)
       }
     }
     if(gate)for(const k of [-1,1])lantern(f,k*(opening+.94),D+.42,h*.68);
     if(statue){
       part(0,0,1.26,1.26,.16,1.34,0x524740,marble);
       drum(x,z,1.34,2.24,.57,.33,0x805332,bronze,8);
       drum(x,z,2.24,2.83,.29,.26,0x936542,bronze,8);
       drum(x,z,2.77,2.98,.37,.24,0x573625,bronze,8);
       skin(0,.273,.27,.21,1.94,2.35,0x4a3024);
       skin(0,.655,.41,.06,.78,1.09,0xc19e61,bronze);
       skin(0,.271,.1,.14,2.49,2.61,0x986848,bronze);
       for(const q of [-1,1]){
         rod(f.pt(q*.31,0,2.13),f.pt(q*.524,.026,1.51),.17,0x7d5538,bronze,7);
         rod(f.pt(q*.266,.286,2.18),f.pt(0,.465,1.57),.046,0xae7850,bronze,5);
         rod(f.pt(q*.079,.272,2.626),f.pt(q*.211,.217,2.64),.028,0x69442e,bronze,4)
       }
     }
     if(straw){
       for(let k of [-1,1]){
         part(k*W*.77,D+.79,.19,.21,.07,h-.07,cedar);
         skin(k*W*.77,D+.79,.27,.27,.06,.31,0x766957);
         skin(k*W*.77,D+.79,.27,.27,h-.51,h-.41,copper)
       }
       skin(0,D+.77,w+.63,.16,h-.32,h-.14,cedar)
     }
     if(shrine)tileRoof(x,z,h+.08,w+3.19,d+3.2,4.27,w*.64,'hall',a);
     else gable(x,z,w+2.36,d+2.59,a,h+.084,straw?2.41:gate?3.15:2.83,straw?0xa77b50:clay,straw)
   })
 }

 function pathStrip(x,z,X,Z,w=3.5,y=.091,tint=0xb7afa0){
   const len=hypot(X-x,Z-z);
   pad((x+X)/2,(z+Z)/2,len,w,tint,paver,y,atan2(Z-z,X-x))
 }
 function cover(x,z,X,Z,tint=vermilion,width=.49,h=2.86){
   const w=hypot(X-x,Z-z),a=atan2(Z-z,X-x),u=(x+X)/2,v=(z+Z)/2;
   block(u,v,w+.056,width,.04,h,tint,0,a);
   block(u,v,w+.118,width+.32,h,h+.27,clay,shingle,a);
   box(u,v,w+.113,width+.07,.04,.46,0x746356,marble,a)
 }
 function wall(points,tint=vermilion,width=.49,h=2.86){
   section(()=>{
     for(let j=1;j<points.length;j++)cover(...points[j-1],...points[j],tint,width,h)
   })
 }
 function* duFu(){
   zone(97,'成都杜甫草堂博物馆',-4500,-13169,385,372,0,23,346,1978);
   const a=.539,f=frame(-110.2,-17.9,a);
   entry('杜甫草堂','沿大廨、诗史堂和柴门游览。工部祠东侧有碑亭和茅屋故居。',...f.at(0,81),
     [-207,168,169,-47,3,0,54],.112,['杜甫草堂','杜甫故居','茅屋故居','草堂博物馆','Du Fu Thatched Cottage'],
     {x:-110.2,z:-17.9});
   pad(-5,-61,301,225,0x778f58,grass);
   pad(25,109,138,118,0x7c965a,grass);
   pad(...f.at(0,28),15.3,125.5,0xa6a096,paver,.071,a);
   pad(...f.at(0,29),4.09,125.8,0xc8bbaa,paver,.082,a);
   pathStrip(-98,-30,-68,-49,4,.093);
   pathStrip(-68,-49,-58,-65,4,.094);
   pathStrip(-106,-14,-25,1,4,.085);
   pathStrip(-25,1,33,33,4,.086);
   pathStrip(-59,-65,-45,-118,4,.088);
   pathStrip(-46,-118,3,-151,4,.093);
   pathStrip(45,165,33,-27,9,.081);
   // Western museum axis, leaving the old independently addressed lodge
   // in place at the southwest entrance.
   hall(...f.at(0,60),17.9,9.44,a,5.2,'大廨');
   hall(...f.at(0,28),17.8,11.12,a,5.2,'堂史詩','',true);
   hall(...f.at(0,0),8.46,3.87,a,3.92,'');
   hall(...f.at(0,-22),18.05,11.77,a,5.1,'工部祠');
   for(let k of [-1,1]){
     const u=14.53*k;
     hall(...f.at(u,44),25.83,3.23,a+half,3.11,'');
     for(let v of [7,13,79,87])shadeTree(...f.at(k*10.64,v),10.9+.56*sin(v));
     for(let v of [21,29,36,49,55,64])tree(...f.at(k*18.34,v),8.3,true);
     const [x,z]=f.at(k*10.6,-10);
     pad(x,z,13.28,4.26,0x396d67,water,.118,a)
   }
   yield;
   // Low bamboo fence and an asymmetric extension to the thatched room.
   const c=frame(-57.9,-65.1,.461);
   hall(-57.9,-65.1,20.7,8.16,.461,3.31,'','thatch');
   hall(...c.at(-8.04,9.33),7.78,5.7,.461+half,2.87,'','thatch');
   hall(-75.2,-25.9,7.88,6.51,a,4.25,'');
   for(let k of [-1,1]){
     const u=k*15.1;
     for(let j=-4;j<=5;j++)tree(...c.at(u+sin(j)*1.82,j*3.71),6.97+sin(j),true);
     for(let j=0;j<4;j++)shadeTree(...c.at(k*(16.93-j*3.8),-10.61),11.32);
     for(let j=0;j<9;j++){
       const x=k*(4.29+j*1.51);
       c.part(x,16.48,.109,.106,.02,1.03,cedar);
       c.part(x,16.48,1.57,.083,.38,.59,copper);
       c.skin(x,16.48,1.55,.11,.77,.88,cedar)
     }
   }
   pad(...c.at(0,7.92),22,13,0xb0966c,paver,.124,.461);
   yield;
   // Hall of Great Elegance, temple gateway and the eastern gardens.
   hall(41.2,52.2,18,12.16,-.058,5.77,'');
   hall(47.4,156.9,38.3,7.7,-.058,6.12,'','gate');
   hall(36.3,21.4,22.76,12.49,-.058,6.71,'');
   hall(34.1,-13.6,20.2,14.13,-.058,7.82,'');
   hall(-47.2,-130,21.1,12.9,.152,8.2,'');
   hall(-27.9,2.7,17.81,8.1,.44,4.61,'');
   for(let q of [-1,1])lineTrees(43+q*24,147,38+q*24,68,8,9.56);
   for(let q of [-1,1])lineTrees(76+q*48,-151,76+q*48,-42,11,11.8);
   for(let i=0;i<6;i++){
     const z=-58.76+5.82*i;
     tree(-98.23+4.11*sin(i*2.11),z,6.72+.48*sin(i),true)
   }
   pad(61.6,-125.7,54.35,24.36,0x487668,water,.115,.23);
   pathStrip(62,-146,54,-103,2.8,.167,0xb79a70);
   for(let q of [-1,1])lineTrees(-133,-85+18*q,-104,-67+18*q,6,11.1)
 }
 // Courtyard shopfronts alternate deep open shutters with masonry wings.
 // They do not replace any existing open residential storefront.
 function masonry(f,x,z,w,y,h,shade=0x625e5b){
   fine(()=>{
     function strip(u,b,W,H){
       const {pt}=f;
       quad(pt(u,z,b),pt(u,z,b+H),pt(u+W,z,b+H),pt(u+W,z,b),shade)
     }
     const n=ceil(h/.255),s=h/n;
     for(let j=0;j<n;j++){
       strip(x-w/2,y+j*s,w,.021);
       const origin=x-w/2+(j%2?.26:.55);
       for(let u=origin;u<x+w/2-.02;u+=.91)strip(u,y+j*s,.016,s)
     }
   })
 }
 function paving(x,z,X,Z,w=15.25){
   const a=atan2(Z-z,X-x),f=frame((x+X)*.5,(z+Z)*.5,a),L=hypot(X-x,Z-z);
   const strip=(offset,width,tint,y)=>patch(...f.at(0,offset),L+.15,width,y,tint,paver,a);
   strip(0,w,0x8b8980,.099);
   strip(0,6.44,0xa7a396,.112);
   for(let q of [-1,1]){
     strip(q*3.53,.23,0x625f59,.124);
     strip(q*(w/2-.3),.19,0x73716b,.124)
   }
 }
 function laneHouse(x,z,w,d,a,two,red,style){
   const f=frame(x,z,a),{part,skin}=f,D=d/2,W=w/2;
   const h=two?6.55:3.94,warm=red?cedar:0x41413d,tile=red?0x54514e:0x454f51;
   const o=min(w*.193,1.73),panel=W-o,back=style%2?0x86796a:0x8f9189;
   section(()=>{
     part(0,0,w,d,.028,.137,0xaaa190,paver);
     part(0,-D+.1,w,.2,.13,h,back);
     for(const q of [-1,1]){
       part(q*(W-.09),0,.18,d,.14,h,back);
       part((W+o)*.5*q,D-.21,panel,.24,.14,3.41,warm);
       part(o*q,D,.2,.35,.14,3.39,warm);
       part((W-.22)*q,D,.29,.47,.14,3.52,warm);
       skin(q*(W+o)*.5,D-.04,panel-.33,.25,.69,2.59,style%3?0x73523c:0x48362c);
       if(red||!(style%3))lantern(f,q*(W-.81),D+.46,2.62);
       if(style%4===0&&q>0){
         part(W-1.43,D+1.14,1.68,.73,.02,.73,0x70573f);
         skin(W-1.43,D+1.14,1.47,.65,.73,1.18,0x65764f)
       }
       // Recessed wooden shutters and plank fascia, clear of the doorway.
       skin(q*(W+o)*.5,D+.13,panel*.84,.12,1.16,2.08,0x372a21);
       skin(q*(W+o)*.5,D+.27,panel*.92,.62,1.03,1.14,0x9a6944);
       fine(()=>{
         for(let j=-2;j<=2;j++){
           const u=q*(W+o)*.5+j*.5;
           skin(u,D+.33,.3,.32,1.14,1.54+.14*sin(j*style),
             [0xbf7555,0xaeb19a,0x786747,0xb88738,0xb7bab1][j+2])
         }
       })
       fine(()=>{
         const u=(W+o)*.5*q;
         for(let i=-1;i<=1;i++)skin(u+i*panel*.227,D+.099,.073,.071,.66,2.61,warm);
         for(let y of [1.13,2.05])skin(u,D+.099,panel-.23,.071,y,y+.065,warm)
       })
     }
     part(0,D-.24,o*2,.26,2.8,h,warm);
     skin(0,D+.023,w,.28,3.03,3.46,warm);
     part(0,-D+1.48,w*.67,.84,.137,1.02,0x70432d);
     skin(0,-D+1.48,w*.69,.91,1.02,1.12,0xcca468);
     for(let j=-2;j<=2;j++)skin(j*w*.115,-D+.401,w*.107,.395,.7,1.73+.32*sin(j+style),[copper,coral,ice,pine,linen][j+2]);
     if(two){
       part(0,.57,w,d+1.08,3.39,3.67,warm);
       part(0,D-.13,w,.31,3.67,h,style%2?0xc9b591:0xdee0d5);
       part(0,D+1.02,w,.155,3.66,4.43,warm);
       skin(0,D+.18,w-.74,.4,3.94,5.84,warm);
       for(let q of [-1,1])skin(q*(W-.33),D+.98,.26,.26,3.61,h,warm);
       fine(()=>{for(let i=-3;i<=3;i++)skin(i*w*.114,D+.417,.103,.183,3.79,6.06,0x57392b)})
     }
     gable(x,z,w+.52,d+(two?2.86:1.92),a,h+.07,1.46,tile);
     const accent=[0x8b4742,0x706345,0x44626a,0x655339,0x8b3532][style%5];
     skin(0,D+.19,4.26,.16,2.85,3.38,accent);
     if(style%3!==0){
       const u=(style%2?1:-1)*(o+.52);
       skin(u,D+.85,.094,1.46,3.24,3.35,cedar);
       skin(u,D+1.34,.098,.55,2.06,3.21,accent);
       skin(u,D+1.34,.133,.57,2.11,2.21,0xd1b076)
     }
     if(two)skin(0,D+1.09,w,.17,4.39,4.54,0x9c5036)
   })
 }
 function* wuhou(){
   zone(98,'成都武侯祠博物馆',-2564,-11608,338,330,0,21,402,1620);
   entry('武侯祠','过汉昭烈庙，沿文臣廊与武将廊走到刘备殿，再去诸葛亮殿与红墙竹径。',68,156,
     [125,246,202,43,4,23,54],.12,['武侯祠','汉昭烈庙','诸葛亮殿','三义庙','惠陵','Wuhou Shrine'],{x:74.2,z:32});
   entry('锦里古街','穿过灰砖牌楼，沿红灯笼往北，在街口左转可逛九品街。',135.1,150.2,
     [163,181,78,125,4,72,49],.103,['锦里','锦里古街','九品街','Jinli Ancient Street'],
     {name:'锦里古街 · 武侯祠东侧',x:123.6,z:131.1,id:99,h:6.7});
   pad(56,-1,97,298,0x769362,grass);
   pad(-31,26,73,105,0x638348,grass);
   pathStrip(68.4,155.1,74.2,32,8.41);
   pathStrip(74.2,32,79.7,-74.3,8.31);
   pathStrip(53.1,63,93.6,64.1,6);
   pathStrip(52,38,93,39.2,6);
   pathStrip(73.1,47.7,-25,41.6,3.77);
   // The rededication tablet reads right to left, as on the south gate.
   hall(68.4,145.5,26.2,7.12,.038,6.22,'廟烈昭漢','gate');
   hall(70.06,84.8,9.54,5.79,.04,4.69,'');
   hall(74.2,32,35.2,16.5,.042,6.16,'劉備殿','temple');
   hall(75.6,9.7,17.85,5.41,.043,4.68,'');
   hall(75.9,-22.2,24.75,14.37,.046,5.44,'諸葛亮殿','temple');
   hall(79,-66,15.33,5.35,.022,4.71,'三義廟','gate');
   for(const q of [-1,1]){
     const u=72+q*22.4;
     hall(u,59,34.18,6.81,.044+half,3.72,'');
     hall(72+q*20,111.3,6.71,5.67,.036,3.88,'');
     for(let i=0;i<4;i++)shadeTree(71+q*(11.46+i%2),96+i*10.24,11+.81*sin(i));
     lineTrees(75+q*19,-37,76+q*19,-61,4,9.7);
     yield
   }
   // Raked brick copings follow the dog-leg around Hui Ling, with a
   // narrow lane kept open between the parallel sections.
   const trail=[[-10,43],[-1,39],[4,28],[4,12],[-2,2],[-18,-7],[-35,-7],[-49,-2],[-60,11]];
   const shifted=trail.map(([x,z],i)=>[x+(i<5?4.76:-.8),z+(i<3?4.76:-5.21)]);
   wall(trail);wall(shifted);
   for(let i=1;i<trail.length;i++){
     const [x,z]=trail[i],[X,Z]=shifted[i];
     tree((i<5?X:x)+2.6,(i<5?Z:z)-2.42,12.3+sin(i),true);
     if(i<5)tree(x-2.4,z+1.43,11.31,true)
   }
   for(let i=0;i<11;i++){
     const a=i*twice/11;
     tree(-30+15*cos(a),20+15*sin(a),11.18+2.1*sin(i),true)
   }
   drum(-30,20,.076,4.41,12.84,7.79,0x527943,grass,20);
   // Hui Ling is an earth mound. Match the forty sloping facets and
   // twenty cap triangles instead of treating its whole foot as a cliff.
   const slope=roofShape(-30,20,25.68,25.68,.076,0),o=model.hit[model.hit.length-1];
   o.round=true;o.base=.03;
   const summit=[-30,4.41,20];
   for(let j=0;j<20;j++){
     const a=twice*j/20,b=twice*(j+1)/20;
     slope(pt(-30,20,12.84,.076,a),pt(-30,20,7.79,4.41,a),
       pt(-30,20,7.79,4.41,b),pt(-30,20,12.84,.076,b));
     slope(pt(-30,20,7.79,4.41,a),summit,pt(-30,20,7.79,4.41,b),pt(-30,20,7.79,4.41,b))
   }
   wall([[40.8,140.8],[40.8,149.1],[54,149.1]]);
   wall([[82,149.38],[103,149.38],[104,131]]);
   yield;
   yield* jinli()
 }
 function* jinli(){
   paving(134.8,149.7,123.6,131.1,16.69);
   paving(123.6,131.1,128.5,-21.8);
   paving(128.5,-21.8,129.4,-153.4,12);
   paving(128.5,-21.8,114.2,-34.9,7.62);
   paving(114.2,-34.9,106.3,-47.9,7.62);
   // Opening tracks the southern bend of the original 7 m pedestrian way.
   const x=128.1,z=138.6,a=-.542;
   const f=frame(x,z,a);
   section(()=>{
     for(const q of [-1,1]){
       f.part(q*5.23,0,2.21,2.32,.045,7.55,0x928271);
       f.part(q*8.68,.14,4.83,1.36,.045,5.86,0x9d8766);
       f.part(q*4.31,.89,.52,1.24,.09,5.18,cedar);
       f.skin(q*4.63,1.2,.22,.44,.46,4.63,0x5c3e2b);
       f.part(q*9,.13,5.83,2.13,5.86,6.23,clay,shingle);
       masonry(f,q*5.23,1.181,2.19,.06,7.42);
       masonry(f,q*8.68,.851,4.79,.06,5.78);
       f.skin(q*5.23,1.21,2.43,.41,.07,.6,0x6d6457);
       f.skin(q*8.68,.83,4.71,.37,.07,.6,0x6d6457);
       lantern(f,q*3.1,1.64,6.68);lantern(f,q*8.3,1.31,5.09)
     }
     f.part(0,0,8.68,1.94,5.18,7.47,cedar);
     f.sign('里錦',0,1.52,6.43,4.34,1.63);
     gable(x,z,14.84,4.51,a,7.54,1.93,clay)
   });
   for(const q of [-1,1]){
     // Nine-pin Alley diverges from the main route north of the bend.
     const a=q*half+.032;
     for(let i=0;i<10;i++){
       const z=115.65-i*12.73,x=123.6+.032*(131.1-z)+q*12.04;
       laneHouse(x,z,11.71,9.14,a,i%4!==3,true,i+q+2);
       if(!(i%3))yield
     }
   }
   for(let i=0;i<5;i++){
     laneHouse(140.17,-28-i*14.07,12.92,9.52,half,true,true,i+2);
     if(i%2)yield
   }
 }
 // Three existing, separately surveyed pedestrian lanes remain uncut.
 // Short open courts give the wider lane a different rhythm from the
 // close shop shutters of Zhai and the low garden walls of Jing.
 function courtyard(x,z,w,a,seed){
   const f=frame(x,z,a),{part,skin}=f,tint=[0x797c7d,0x888985,0x797a76][seed%3];
   const W=w/2,door=seed%2?1.52:1.21;
   section(()=>{
     part(0,-7.43,w,14.71,.028,.138,0xb8b1a6,paver);
     part(0,-13.83,w,2.42,.136,4.3,cedar);
     part(0,-12.61,w-.54,.28,.134,4.01,0xc2b492);
     for(const q of [-1,1]){
       const u=q*(W+door)/2,l=W-door;
       part(q*(W-.17),-7.37,.35,14.6,.13,3.14,tint);
       part(u,0,l,.64,.115,3.16,tint);
       part(u,0,l+.12,1.04,3.15,3.47,0x47494a,shingle);
       part(q*door,.19,.36,1.11,.03,4.06,cedar);
       part(q*(door+.58),.12,.51,1.07,.02,3.65,0x676b6a);
       skin(q*door,.26,.47,1.17,.035,.72,0x9b8f7e);
       part(u,-12.23,l-.42,.26,.37,3.56,0x422f23);
       skin(u,-12.07,l-.83,.14,.84,3.03,0x765843);
       const left=door+1.14,right=W-.26;
       if(right>left+1){
         const center=q*(right+left)*.5,span=right-left;
         skin(center,.335,span,.08,1.04,2.13,0x403e39);
         fine(()=>{
           for(let j=-2;j<=2;j++){
             skin(center+span*j*.166,.437,.064,.12,1.02,2.21,0x907451);
             skin(center+span*j*.166,-11.97,.066,.07,.84,3.04,0x47382c)
           }
           for(let i=1;i<=8;i++)skin(u,.326,l,.042,i*.346,i*.346+.023,0x484b4a);
           skin(center,.46,span+.16,.22,.94,1.07,0x918b7e);
           skin(center,.46,span+.16,.22,2.19,2.29,0x918b7e)
         })
       }
       part(q*(W-1.4),.76,1.58,.74,.04,.73,0x816849);
       skin(q*(W-1.4),.76,1.37,.69,.73,1.13,seed%2?0x57724b:0x855b46);
       if(seed%2===0)lantern(f,q*(door+.48),.98,3.21)
     }
     part(0,0,2*door,.6,3.16,4.03,cedar);
     skin(0,.43,2*door+.32,.31,3.33,3.95,0x332b28);
     const gate=4.47+door;
     gable(x,z,gate,3.29,a,4.03,1.72,clay);
     gable(...f.at(0,-13.17),w+.52,5.01,a,4.36,2.06,clay);
     if(seed%3){
       part(2.86,-6.1,1.49,1.48,.13,.81,0x765239);
       for(const q of [-1,1])part(2.86,-6.1+q*1.22,1.47,.55,.13,.54,0x664026);
       skin(2.86,-6.1,1.54,1.53,.81,.93,0xb98851)
     }
   });
   if(seed%2===0)tree(...f.at(-2.59,-8.32),6.8,true)
 }
 function* kuanzhai(){
   zone(99,'宽窄巷子 · 宽巷子与窄巷子',-2064,-13540,397,209,.458,13.5,338,1670);
   entry('宽窄巷子','从长顺上街一侧往西逛宽巷子。穿过院落间的通道，到窄巷子与井巷子。',152,-26.33,
     [227,84,132,-17,4,1,55],.083,['宽窄巷子','宽巷子','窄巷子','井巷子','Kuanzhai Alley','Wide and Narrow Alleys'],{x:-27,z:-31.6});
   const kuan=x=>-35.8+.02921*(x+171.9),zhai=x=>x>105.9?41.9-.12885*(x-105.9):36.8+(x+28.8)*(x< -28.8?.00933:.03786);
   const jing=x=>77.4+.02587*(x+232.2);
   const step=18.82;
   paving(144,-26.6,-171.9,-35.8,14.73);
   paving(-171.9,-35.8,-205,-34.75,12);
   paving(-201,35.2,-28.8,36.8,14.18);
   paving(-28.8,36.8,105.9,41.9,14.18);
   paving(105.9,41.9,141.6,37.3,14.18);
   paving(104.1,86.1,-190,78.5,10.07);
   // Three breaks between plots allow the walk across all three streets.
   for(let i=0;i<18;i++){
     if(i===4||i===10||i===15)continue;
     const x=129.6-i*step,b=kuan(x),v=zhai(x),k=i%3;
     for(let q of [-1,1]){
       if(i===17&&q===1)continue;
       const a=q>0?PI+.0292:.0292;
       if((i+(q===1?1:0))%4===1)laneHouse(x,b+q*12.3,16.95,9.2,a,true,false,i+2);
       else courtyard(x,b+q*7.03,17.46,a,i+1+(q===1?1:0));
       if(i===17||i===16&&q>0)continue;
       const r=x>105?-.128:x<-28?.0093:.0378,A=r+(q>0?PI:0);
       laneHouse(x,v+q*(12.2+k*.37),16.68,10.76,A,i%3!==0,false,i+4)
     }
     if(i>1&&i<16){
       const f=frame(x,jing(x)-7.05,.02587);
       const h=2.56+.33*k;
       section(()=>{
         f.part(0,0,17.06,.6,.02,h,0x87847d);
         f.part(0,0,17.59,1.03,h,h+.29,clay,shingle);
         for(let j=-1;j<=1;j++){
           f.skin(j*5.23,.35,4.37,.24,.63,h-.41,0xab9582);
           for(let p=0;p<4;p++)
             f.skin(j*5.23+p*.76-1.1,.5,.51,.33,.64,.87+.91*abs(sin(i+j+p)),0x776354)
         }
       })
     }
     yield
   }
   for(const i of [4,10,15]){
     const x=i===15?-146.2:129.6-i*step;
     pathStrip(x,kuan(x)+4,x,zhai(x)-4,4.2,.09,0xafa9a2);
     pathStrip(x,zhai(x)+4,x,jing(x)-4,4.2,.094,0xafa9a2)
   }
   for(const [s,x,z] of [['宽巷子',142,kuan(142)],['窄巷子',141,zhai(141)],['井巷子',96,jing(96)]]){
     const u=x+1.54,v=z-6.88;
     section(()=>{
       block(u,v,1.02,4.2,0,3.32,0x797875);
       block(u,v,1.36,4.94,3.32,3.72,clay,shingle);
       screen(s,u+.87,2.25,v,3.25,.81,-half,0x493f34)
     })
   }
 }
