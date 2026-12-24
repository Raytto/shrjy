 // Group names and the two street-facing ends stay independent of the
 // procedural room number. Suffixes are local to each floor, facing out.
 const dormNames=['硕28 硕27','留4','硕22','硕23 硕21','硕26','硕1 硕2','硕3','硕4 学21',
   '研北1 研北2','硕8 硕6','硕5','硕24 学23','硕7','学22 学20','研北3 学25','研北4',
   '学24 学28','学1 学3','学27 留1','学4 学7','学26','学2 学5','学10','学6','硕9 硕11',
   '学8 学11','学9','学15','硕10','硕12 硕15','学12 学13','硕13','学14 学19','学16 学17',
   '硕14 硕20','学18','硕19','博1 博3','硕18 硕17','博5 博6','留2 博7','硕16','博2 博4',
   '硕30 硕31','硕33 硕32','博9'];
 const dormitories=[];
 function dormWing(row,index,side){
   const [x,z,w,depth,,angle]=row,d=max(15.6,depth),a=angle+(cos(angle)>0?PI:0);
   const {pos,wall,bar,face,label}=campusFrame(x,z,a);
   const tag=dormNames[index].split(' ')[side];
   const title=({学:'学知苑',硕:'硕丰苑',博:'博翰苑',留:'留学生公寓'}[tag[0]]||'研究生公寓')+tag.replace(/[^0-9]/g,'')+'栋';
   const rise=3.31,H=6*rise+.15,L=w/2,D=d/2,C=4.58,span=L-C-.12;
   const count=Math.floor(span/4.45),width=span/count,back=D-1.84;
   const color=[0xd6b597,0xc1826b,0xe1c3a1,0xca9380][index%4];
   const seed=index*71+side*11;
   const info={x,z,w,d,a,title,pos,count,width,back,rise,rooms:count*4*6};
   dormitories.push(info);
   // The outside reveals form full-height stacks. The storeys share
   // party walls, a central covered entry and an open-ended passage.
   for(const f of [-1,1]){
     for(const t of [-1,1])wall(f*(L-.085),t*(D+1.26)/2,.17,D-1.26,0,H,color);
     wall(f*(L-.085),0,.17,2.52,2.68,H,color,lattice);
     wall(f*(C-1.53),-D+.115,3.06,.23,0,H,color);
     wall(f*(C-.077),-(D+1.27)/2,.154,D-1.27,0,H,ivory);
     wall(f*(C-.077),(D+1.27)/2,.154,D-1.27,0,H,ivory)
   }
   wall(0,-D+.115,2*C-6.12,.23,2.66,H,0x496477,office);
   wall(0,4.16,2*C,.22,0,H,ivory);
   wall(0,D-.14,2*C,.28,0,H,color,lattice);
   bar(0,-D-.043,5.24,.29,2.68,3.54,0x42605b);
   label(title,0,-D-.207,4.69,3.11,.598,0xffedcd,PI);
   bar(0,-D-.596,6.3,1.76,3.54,3.77,ledge);
   const owner=model.hit.at(-1);
   info.owner=owner;
   // Parapets and service blocks are visible from above. Each closer
   // facade adds rails, split lights and clothes independently of its rooms.
   interiors.decorate(owner,x,z,w,d,a,H,title+' · 阳台',
     (solid,piece,plane)=>balconyStacks(piece,plane,info,seed),75);
   for(const f of [-1,1]){
     wall(0,f*(D+.09),w+.32,.19,H+.16,H+.65,0xc5b9a5);
     wall(f*(L+.06),0,.2,d+.16,H+.16,H+.65,0xc5b9a5);
     bar(f*(L-.27),0,.53,d+.41,H-.82,H-.45,ivory);
     bar(f*1.84,-D-.116,.48,.408,0,2.71,0x695f59);
     bar(f*1.84,-D-.177,.257,.352,.259,2.59,0xc8aa86);
     wall(f*(L*.51),.63,4.96,2.18,H+.17,H+.8,0x667b80)
   }
   bar(0,-D-.818,2.48,.41,3.419,3.54,0xffedbb,251);
   label('学生公寓',-2.91,-D-.027,1.76,1.74,.291,0x553c2e,PI);
   label('楼层索引',3.06,-D-.028,1.19,1.98,.242,0x503727,PI);
   wall(0,0,w+.52,d+.51,H-.17,H+.19,0x827973);
   wall(-.29,.2,8.61,3.74,H+.15,H+1.41,color);
   wall(-.29,.2,9.12,4.04,H+1.37,H+1.68,ledge);
   for(const f of [-1,1]){
     // Cut an actual balcony doorway at each stack. The window below
     // the lintel shares its centre line with the desk inside.
     for(const t of [-1,1]){
       for(let j=0;j<count;j++){
         const u=t*(C+(j+.5)*width);
         if(j)wall(t*(C+j*width),f*(D+1.26)/2,.122,D-1.26,0,H,0xd4b99d);
         const wide=(width-1.39)*.5;
         for(const g of [-1,1])wall(u+g*(width-wide)/2,f*back,wide,.137,0,H,
           g===f?0x587688:ivory,g===f?lattice:0)
       }
     }
   }
   for(let k=0;k<6;k++){
     const y=.15+k*rise;
     bar(0,-D-.119,2.76,.086,y+2.38,y+2.59,ledge);
     // The opening is six metres long. At each end a full-depth landing
     // leads back to the corridor so climbing several storeys is possible.
     if(!k)wall(0,0,w-.12,d-.12,-.034,y,0xc6b292,paver);
     else{
       for(const f of [-1,1])wall(f*(L+2.94)*.5,0,L-2.94,d-.12,y-.169,y,0xc7b89d,paver);
       wall(0,(1.32-D+.06)/2,5.88,D+1.26,y-.169,y,0xc7b89d,paver)
     }
     for(const f of [-1,1]){
       const v=f*(D-.111);
       for(const t of [-1,1]){
         const u=t*(C+span*.5);
         wall(u,v,span,.151,y,y+.845,k?color:0x987b67);
         bar(u,v,span,.228,y+.845,y+.948,ledge)
       }
     }
     interiors.add(owner,x,z,w,d,a,y,rise,title,
        (solid,piece,plane,word,draw)=>dormFloor(solid,piece,plane,word,draw,info,k,seed),5.6)
   }
 }
 function dormFloor(wall,bar,face,label,draw,plan,k,seed){
   const {w,d,width,count,back,rise}=plan,D=d/2,L=w/2;
   const beige=0xede4d1,wood=0xb38a5a,frame=0x51646a,iron=0x35434b;
   const h=rise-.17,colors=[0x6296ac,0xc87866,0x5b8781,0x788cc2,0xc99c44,0x757777];
   if(draw){
     const y=.15+k*rise;
     // A continuous sloping handrail, wall-side stringer and landing light.
     if(k<5){
       const p=(u,m,z)=>{const [X,Z]=plan.pos(u,z);return [X,y+m,Z]};
       for(const v of [1.43,3.87]){
         rod(p(-2.94,1.024,v),p(2.94,rise+1.024,v),.053,0x69482c,0,6);
         rod(p(-2.94,-.041,v),p(2.94,rise-.041,v),.087,0xad9e89);
         for(let n=0;n<9;n++){
           const u=-2.94+n*.735,l=rise*n/8;
           bar(u,v,.063,.061,l,l+1.03,frame)
         }
       }
     }
     bar(0,3.947,2.78,.071,1.38,2.9,0x7aa0ad,pane);
     for(const u of [-1.4,-.47,.47,1.4])bar(u,3.888,.062,.096,1.33,2.95,0xf2ebd9);
     bar(0,3.874,2.84,.086,2.47,2.56,ivory);
     for(const f of [-1,1]){
       bar(f*4.444,-2.42,.11,1.29,.99,2.14,0x94795c);
       bar(f*4.375,-2.42,.034,1.18,1.05,2.08,teal);
       for(let j=-1;j<=1;j++)bar(f*4.34,-2.42+j*.34,.021,.285,1.27+j*.08,1.84+j*.08,j?0xf6e9d9:0xedbe77)
     }
     if(!k){
       // Cubby holes and mail trays flanking the covered entry.
       for(const f of [-1,1])for(let i=-2;i<=2;i++){
         bar(f*4.38,-5.1+i*.59,.25,.57,.24,2.08,0x5f787a);
         for(let j=0;j<5;j++)bar(f*4.24,-5.1+i*.59,.043,.48,.36+j*.342,.637+j*.342,0x9eb4b3)
       }
     }
   }
   if(k<5){
     for(let i=0;i<16;i++){
       const y=rise*(i+1)/16,x=-2.94+(i+.5)*5.88/16;
       wall(x,2.645,.3675,2.65,y-.233,y,i%2?0xa39584:0xc5b5a2);
       bar(x,2.665,.366,2.561,y-.021,y+.006,0xdecbb0)
     }
   }
   wall(0,1.312,5.898,.095,0,1.03,0x8bafa9);
   bar(0,1.312,5.94,.145,1.03,1.111,iron);
   bar(0,-1.721,1.61,.214,h-.087,h,0xfff1c1,251);
   if(k)wall(0,-3.31,9,.15,0,h,beige);
   for(const side of [-1,1])for(const direction of [-1,1])for(let j=0;j<count;j++){
     const u=direction*(4.58+width*(j+.5)),v=side*1.281,gap=1.35;
     const n=seed+37*k+19*j+(side>0?9:0)+(direction>0?4:0);
     for(const f of [-1,1]){
       wall(u+f*(width+gap)*.25,v,(width-gap)*.5,.135,0,h,beige);
       face(u+f*(width+gap)*.25,v-side*.078,(width-gap)*.495,.09,.98,0x9ab9ac,0,side>0?PI:0)
     }
     wall(u,v,gap,.137,2.38,h,beige);
     wall(u,side*back,1.394,.136,2.38,h,beige);
     bar(u-.643,v+side*.531,.07,1.12,0,2.36,0x745141);
     bar(u-.643,v+side*.63,.084,.75,1.25,2.08,0x8caeb1,pane);
     bar(u-.622,v+side*.98,.184,.055,1.006,1.077,0xd7b276);
     for(const f of [-1,1])bar(u+f*.715,side*1.204,.092,.073,0,2.41,0x795643);
     bar(u,side*1.205,1.52,.071,2.378,2.448,0x8a694e);
     bar(u,side*1.198,1.26,.036,2.52,2.94,0x356161);
     if(draw){
       const num=1+(side>0?count*2:0)+(direction>0?count+j:count-1-j);
       digits(bar,u,side*1.17,2.73,(k+1)*100+num,side>0?-1:1)
     }
     if(side>0)bar(u,0,1.3,.275,h-.077,h,0xffedcd,251);
     bar(u,side*3.55,1.23,.24,h-.115,h-.028,0xfffad9,251);
     for(const f of [-1,1]){
       const x=u+f*(width/2-.662);
       for(let b=0;b<2;b++){
         const z=side*(2.69+2.088*b),pick=n+b+(f===1?2:0);
         // A desk, wardrobe and ladder under each of four loft beds.
         if(!draw){
           wall(x,z,1.19,2.013,0,2.15,wood);
           continue
         }
         bar(x,z,1.133,2.024,1.69,1.795,frame);
         bar(x,z,1.084,1.976,1.795,1.905,0xeee9d3);
         bar(x,z+side*.739,1,.421,1.908,2.029,0xf3ebd8);
         bar(x,z-side*.237,1.064,1.456,1.909,2.006,colors[pick%colors.length]);
         bar(x-f*.54,z+side*.28,.053,1.465,2.117,2.188,iron);
         for(const m of [-1,1]){
           bar(x-f*.531,z+m*.981,.051,.048,0,2.176,frame);
           bar(x+f*.507,z+m*.981,.049,.048,0,2.122,frame)
         }
         bar(x+f*.136,z+side*.26,.827,1.317,.705,.788,wood);
         bar(x+f*.212,z-side*.712,.717,.489,0,1.69,0xb6c5b2);
         bar(x+f*.354,z+side*.245,.081,.674,.902,1.357,iron);
         bar(x+f*.308,z+side*.245,.015,.568,.932,1.314,pick%3?0x426476:0x345988);
         if(pick%3===0){
           bar(x+f*.292,z+side*.246,.01,.52,1.264,1.291,0x93cdca);
           bar(x+f*.291,z+side*.15,.011,.231,1.148,1.192,0xe1c39a)
         }
         bar(x-f*.158,z+side*.15,.235,.49,.789,.825,0x48565d);
         bar(x-f*.355,z+side*.184,.434,.473,.393,.468,0x47666a);
         bar(x-f*.355,z+side*.184,.119,.109,.013,.394,iron);
         for(let i=0;i<5;i++)bar(x-f*.547,z-side*.741,.06,.405,.28+i*.305,.331+i*.305,0x859093);
         bar(x-f*.539,z-side*.528,.061,.067,0,1.751,frame);
         bar(x+f*.327,z+.11*side,.12,.81,.777,.848,0x5d6771);
         bar(x+f*.321,z+.28*side,.064,.063,.827,.972,frame);
         bar(x+f*.537,z+side*.247,.107,1.35,1.449,1.501,wood);
         for(let m=0;m<5;m++){
           bar(x+f*.462,z+side*(.381+m*.097),.169,.079,1.5,1.64+.046*(m%2),colors[(pick+m)%6])
         }
         for(const t of [-1,1])bar(x-f*.155,z-side*(.722+t*.064),.042,.039,.761,1,0xd6c394);
         bar(x-f*.088,z+side*.629,.115,.125,.789,.938,colors[(pick+1)%6]);
         bar(x-f*.169,z+side*.66,.155,.085,.825,.885,colors[(pick+1)%6])
       }
     }
     // Facing out, right is -U on the +V side and +U on the -V side.
     const right=-side,edge=width/2-.07,toilet=u+right*(edge-.66),at=back+.77;
     wall(u+right*(edge-1.31),side*(back+1.492),.102,.356,0,2.41,0xc3d3cb);
     wall(u+right*(edge-1.31),side*(back+.135),.105,.11,0,2.41,beige);
     wall(u+right*(edge-1.31),side*at,.11,1.49,2.29,2.47,beige);
     wall(toilet,side*(D-.213),1.34,.09,.82,2.34,0xadcccf,pane);
     wall(toilet,side*(back+1.328),.526,.579,0,.397,0xeceee9);
     bar(toilet,side*(back+1.55),.556,.165,.4,.848,0xf6f5ef);
     bar(toilet,side*(back+1.282),.313,.402,.398,.404,0x759397);
     bar(toilet,side*(D-.258),.763,.016,1.14,1.77,0x659295,pane);
     bar(toilet,side*(D-.272),.77,.026,1.67,1.72,0xf3ede6);
     bar(u+right*(edge-1.31),side*(back+.226),.08,.152,.012,2.29,0x6e998f);
     bar(u+right*(edge-1.31),side*(back+1.29),.091,.093,.014,2.29,frame);
     bar(toilet-right*.472,side*(D-.303),.16,.28,1.071,1.18,0xecefe3);
     const left=u+side*(edge-.618);
     wall(left,side*(back+.47),.887,.643,0,.795,0xabc1bb);
     bar(left,side*(back+.47),.903,.66,.795,.848,0xf9f4e8);
     bar(left,side*(back+.47),.641,.361,.848,.859,0x709598);
     bar(left,side*(back+.213),.071,.061,.838,1.13,iron);
     bar(left,side*(back+.3),.07,.23,1.093,1.146,iron);
     const rodX=u+side*1.128;
     bar(rodX,side*(back+1.287),1.934,.045,2.652,2.704,iron);
     for(const f of [-1,1])bar(rodX+f*.884,side*(back+1.287),.025,.045,2.689,h-.018,iron);
     if(n%5||j===0)for(let i=0;i<(n%3?2:3);i++){
       const tx=rodX+(i-1)*.597*side,tz=side*(back+1.287),tone=colors[(n+i)%colors.length];
       bar(tx,tz,.03,.04,2.451,2.661,iron);
       bar(tx,tz,.29,.035,2.404,2.459,wood);
       if(i===1&&n%3){
         for(const f of [-1,1])bar(tx+f*.103,tz,.18,.077,1.752,2.324,tone);
         bar(tx,tz,.417,.088,2.24,2.449,tone);
         bar(tx,tz,.424,.093,2.389,2.429,frame)
       }else{
         bar(tx,tz,.384,.066,1.843,2.447,tone);
         bar(tx,tz,.573,.07,2.214,2.427,tone);
         bar(tx,tz,.162,.077,2.411,2.476,0xf3dfc5);
         if(n%2)for(const dy of [1.89,1.946])bar(tx,tz,.386,.073,dy,dy+.021,ivory)
       }
     }
   }
 }
 function balconyStacks(bar,face,t,seed){
   const {w,d,count,width,back,rise}=t,D=d/2,L=w/2;
   const rail=0x675f56,cream=0xe9dec9,trim=0xbcb19f;
   for(const side of [-1,1]){
     const angle=side<0?PI:0,v=side*(D+.03);
     for(const f of [-1,1]){
       const mid=f*(L+4.58)*.5,span=L-4.58;
       bar(f*4.29,v,.176,.22,0,19.95,cream);
       for(let j=0;j<count;j++){
         const u=f*(4.58+width*(j+.5));
         bar(u+f*width*.482,v,.131,.151,0,19.95,trim);
         if(j%2)bar(u-f*(width*.5-.126),v,.091,.114,0,19.81,0x8c7864);
         for(let k=0;k<6;k++){
           const y=.15+k*rise;
           for(const m of [-1,0,1])face(u+m*width*.326,side*(D-.112),.051,y+.921,y+1.261,rail,0,angle);
           const x=u-side*(width*.5-.71),q=side*(D-.162);
           face(x,q,1.25,y+.951,y+2.46,0xb8cdcf,pane,angle);
           face(x,side*(D-.147),1.25,y+2.08,y+2.16,cream,0,angle);
           face(x,side*(D-.145),.074,y+1,y+2.43,rail,0,angle);
           const door=side*(back+.093);
           face(u,door,1.452,y+2.38,y+2.85,0x5b808f,pane,angle);
           face(u,side*(back+.11),1.47,y+2.82,y+2.89,cream,0,angle);
           for(const m of [-1,1])face(u+m*.711,side*(back+.119),.088,y,y+2.89,cream,0,angle);
           if((j+seed+k)%3!==1){
             const pipe=u+side*(width*.5-.58);
             bar(pipe,side*(back+.316),.883,.476,y+2.39,y+2.94,0xdedcd2);
             face(pipe,side*(back+.56),.668,y+2.44,y+2.87,0x8a9493,0,angle);
             for(let m=0;m<4;m++)face(pipe,side*(back+.572),.684,y+2.47+m*.09,y+2.49+m*.09,cream,0,angle)
           }
         }
       }
       for(let k=0;k<6;k++){
         const y=.15+k*rise;
         bar(mid,side*(D-.111),span,.076,y+1.221,y+1.272,rail);
         bar(mid,v,span,.095,y-.089,y+.046,cream)
       }
       bar(f*1.91,side*D,.13,.094,3.81,19.83,cream)
     }
     for(let k=1;k<6;k++){
       const y=.15+k*rise;
       face(0,v,3.04,y+.8,y+2.66,0x527481,pane,angle);
       bar(0,v,3.39,.31,y+.68,y+.82,cream);
       bar(0,v,3.34,.24,y+2.6,y+2.73,cream);
       for(let m=-1;m<=1;m++)bar(m*.7,v,.065,.108,y+.76,y+2.63,trim)
     }
   }
 }
 function digits(bar,x,z,y,n,side){
   for(let i=0;i<3;i++){
     const mask=[63,6,91,79,102,109,125,7,127,111][n%10],u=x+side*(1-i)*.194;
     n=Math.floor(n/10);
     for(let j=0;j<7;j++)if(mask>>j&1){
       const dx=[0,1,1,0,-1,-1,0][j]*.058,dy=[2,1,-1,-2,-1,1,0][j]*.057;
       bar(u+side*dx,z,dx?.023:.123,.018,y+dy-(dx?.058:.011),y+dy+(dx?.058:.011),0xfff2b8)
     }
   }
 }
