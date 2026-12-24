 // Shared furniture profiles. The collision pass stops at one envelope
 // per table or bookcase. Detail is released when the visitor walks away.
 function longTable(solid,part,draw,x,z,n,study){
   const w=study?3.54:2.41,wood=study?0xb98858:n%2?0xe2b879:0xe1d0ab;
   if(!draw)return solid(x,z,w,2.08,0,.83,wood);
   part(x,z,w,1.34,.738,.815,wood);
   for(const f of [-1,1]){
     part(x+f*(w/2-.26),z,.13,1.2,0,.74,0x526264);
     for(const t of [-1,1]){
       const X=x+t*w*.25,Z=z+f*.94;
       part(X,Z,.087,.085,0,.45,0x52585a);
       part(X,Z,.53,.526,.416,.482,study?0xa86a41:0x41817b);
       if(study)part(X,Z+f*.231,.52,.07,.47,.944,0x9b674a);
       if(study&&(n+t+f)%3){
         part(X,z+f*.289,.55,.339,.818,.843,0xf9f3de);
         part(X,z+f*.289,.016,.34,.843,.848,0x988c74);
         part(X+.453,z+f*.29,.263,.374,.82,.944,n%2?0x596d86:0x933537);
         part(X+.454,z+f*.29,.24,.379,.842,.93,0xeae0ce)
       }else if(!study&&(n+t-f)%4===1){
         part(X,z+f*.304,.47,.39,.818,.843,0x677774);
         part(X,z+f*.304,.24,.258,.843,.945,0xfaf0d1)
       }
     }
   }
   if(study)part(x,z,w-.26,.042,.815,1.12,0x8a9697)
 }
 function readingRoom(solid,part,face,label,draw){
   const spines=[0x904239,0xc6914c,0x305969,0x688d89,0xa2a89c,0x86554b,0x536790,0xf2d9a1];
   for(const side of [-1,1]){
     // Daylight at the long walls. Lower stacks leave the middle open.
     for(let n=-4;n<=4;n++){
       const x=8.55*n;
       if(abs(n)<=2)for(let j=-1;j<=1;j++){
         const z=side*(34.5+4.35*j);
         solid(x,z,6.5,.644,0,2.34,0x805334);
         if(draw)for(let i=0;i<6;i++){
           const y=.07+i*.366;
           part(x,z,6.57,.736,y,y+.05,0xb58f68);
           for(let b=-5;b<=5;b++){
             const q=abs(45+i*3+b*4+j*7+n),h=y+.26+.033*(q%4);
             for(const f of [-1,1])face(x+b*.56,z+f*.335,.539,y+.05,h,spines[q%8],0,f<0?PI:0)
           }
         }
       }
       for(let j=0;j<4;j++){
         const z=side*(7.8+j*4.13);
         if(abs(n)<2&&j<2||abs(n)===3&&j===1)continue;
         longTable(solid,part,draw,x,z,n+j+5,true);
         part(x,z,3.4,.294,5.41,5.56,0xfff6d6,251)
       }
     }
     solid(32,side*5.47,2.44,5.2,0,1.07,0xad8050);
     part(32,side*5.47,2.59,5.38,1.07,1.152,0xf1e6cf);
     part(32.4,side*5.47,.123,.78,1.16,1.71,0x31404c);
     for(let n=-3;n<=3;n++){
       const x=n*5.27;
       face(x,side*47.836,3.74,1.04,4.73,0x71a0a9,pane,side>0?PI:0);
       part(x,side*47.784,.111,.146,1.04,4.73,0x384e50)
     }
   }
 }
 const commons=[];
 function commonsHall(row,title,kind,stalls){
   const [x,z,w,d,h,a]=row,L=w/2,D=d/2;
   const {pos,wall,bar,face,label}=campusFrame(x,z,a);
   const base=kind===1?0xb57758:kind===2?0x606e71:0xcfb68e;
   wall(0,0,w,d,-.03,.146,0xd2c0a4,paver);
   const owner=model.hit.at(-1);
   for(const f of [-1,1]){
     wall(f*(L-.16),0,.32,d,.146,5.18,ivory);
     for(const side of [-1,1]){
       wall(f*(L+3.44)/2,side*(D-.16),L-3.44,.32,.146,5.18,base);
       for(let i=6;i<L-2;i+=4.65){
         face(f*i,side*(D+.023),3.85,.93,4.33,0x557588,pane,side<0?PI:0);
         face(f*i,side*(D-.338),3.85,.93,4.33,0x91acb3,pane,side<0?0:PI);
         bar(f*i,side*(D-.14),.116,.36,.93,4.33,0xe2e2da)
       }
       wall(f*3.12,side*(D-.18),.68,.52,0,5.23,0x415759)
     }
     bar(0,f*(D+.28),w+.62,1.28,4.77,5.29,0xe7e1d2);
     bar(0,f*(D+.61),19.3,3.6,4.72,5.04,ledge);
     bar(0,f*(D+.371),18.32,.68,5.29,7.49,teal);
     label(title,0,f*(D+.738),min(16.72,title.length*1.27),6.43,1.44,0xffecc2,f<0?PI:0)
   }
   wall(0,0,w+.06,d,5.18,h,ivory,office);
   bar(0,0,w+.61,d+.54,h,h+.29,base);
   bar(0,0,w-2,d-2,h+.29,h+.44,0x897f72);
   if(stalls.includes('学子餐厅')){
     // East end of the south frontage. The outdoor window and the hall
     // have one structural owner, including its service counter.
     const u=34,red=0xb12627;
     patch(...pos(25.1,D+4.14),51.73,8.22,.129,0xceb899,paver,a);
     patch(...pos(25.1,D+8.03),51.73,.286,.148,0xefe2b9,paver,a);
     wall(u,D+2.14,7.72,1.06,0,1.02,0x70362a);
     bar(u,D+2.14,7.93,1.19,1.02,1.136,0xede4ce);
     bar(u,D+1.53,8.41,3.19,3.04,3.21,0xbd9b6f);
     bar(u,D+2.848,8.5,.73,3.21,4.81,red);
     label('麦当劳',u+.3,D+3.228,3.28,3.92,1.11,0xfff5d9);
     label('M',u-2.75,D+3.229,1.51,3.97,1.46,0xffc329);
     label('学生餐',u+3.012,D+3.229,1.45,3.88,.424,0xffd452);
     for(const f of [-1,1]){
       wall(u+f*3.84,D+1.42,.23,2.79,0,3.06,red);
       bar(u+f*2.24,D+2.14,1.2,.89,1.14,1.23,0x31373c);
       bar(u+f*2.24,D+2.19,.79,.21,1.23,1.758,0x27323a);
       label(f===1?'取餐':'点单',u+f*2.24,D+2.31,.592,1.48,.287,0xffebc2);
       for(let j=0;j<4;j++){
         const x=u+f*(.83+j*.79);
         bar(x,D+.22,.73,.27,1.51,2.84,j%2?0xebe4ce:red);
         label(['牛肉堡','麦辣鸡腿堡','薯条','可乐'][j],x,D+.37,.637,1.88,.151,j%2?0x52281a:0xfaf1da);
         bar(x,D+.42,.39,.092,2.1,2.48,j===3?0xf5f4ef:0xf1a630);
         if(j<2)bar(x,D+.48,.41,.043,2.24,2.319,0x7b3422)
       }
     }
   }
   const info={pos,title,a,w,d,owner,stalls,kind};
   commons.push(info);
   for(const f of [-1,1])for(let n=0;n<stalls.length;n++){
     const u=f*(L-2.2),v=((n+.5)/stalls.length-.5)*(d-5),rot=f*half;
     wall(u,v,1.12,6,0,1,base);
     wall(u,v,1.21,6,1,1.129,0xe5ded1);
     bar(u,v,1.2,6,2.25,3.39,n%2?0x993e2f:teal);
     label(stalls[n],u-f*.62,v,min(5.85,stalls[n].length*.62),2.78,.679,0xffefbb,rot)
   }
   interiors.add(owner,x,z,w,d,a,.146,5,title,
     (solid,part,face,label,draw)=>lounge(solid,part,draw,info),13)
 }
 function lounge(solid,part,draw,info){
   const {w,d,kind}=info,L=w/2,D=d/2;
   for(const f of [-1,1]){
     for(let k=0;k<4;k++){
       const v=(k-1.5)*d*.228;
       if(kind===1){
         solid(f*(L-13),v,7.19,2.24,0,.61,0x98683e);
         part(f*(L-13),v,7.19,2.26,.61,.71,0xe4c29b);
         part(f*(L-16),v,.196,5.14,.71,3.34,0x526d73);
         for(let j=0;j<6;j++)part(f*(L-16.11),v+(j%3-1)*1.31,.058,1.16,.99+1.05*(j%2),1.94+1.05*(j%2),[0xf8db82,0xf1b3a5,0xa3ddd5][j%3])
       }
       for(let j=0;j<(kind===1?4:6);j++){
         const x=f*(6.47+j*(L-(kind===1?28:13))/(kind===1?3:5));
         if(kind!==1||k===0||k===3)longTable(solid,part,draw,x,v,j+k+3,false);
         part(x,v,1.93,.47,4.77,4.9,0xfff3c8,251)
       }
     }
   }
   if(kind===1){
     solid(0,0,14,8.04,0,.31,0x91623f);
     part(0,0,14,8.04,.31,.323,0xc39568)
   }
 }
