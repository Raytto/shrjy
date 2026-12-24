 // Three Pinxue courts. The upper galleries look into the quadrangle.
 // A pair of return stairs connects each end without crossing any desk.
 // Join A and B at their stair landings. At level two the centre passage
 // continues beneath the raised study wing and into the C gallery.
 function pinxueLinks(){
   const {wall,bar,face,label}=campusFrame(51.81,-750.44,PI/4);
   const mid=59.574,low=4.6,top=17.95,L=35.62,R=82.18,D=19.166;
   const rail=(a,b,z,y)=>{
     wall((a+b)/2,z,b-a,.184,y,y+1.02,ivory);
     bar((a+b)/2,z,b-a,.236,y+1.02,y+1.13,ink);
     bar((a+b)/2,z,b-a,.207,y+.17,y+.44,ledge)
   };
   for(let k=0;k<3;k++){
     const y=low+k*4.45;
     wall((L+R)/2,D,R-L,2.764,y-.25,y,0xc4b59c,paver);
     bar((L+R)/2,D+1.36,R-L,.415,y-.35,y-.013,shade);
     rail(L,R,D+1.32,y);
     if(k)rail(L,R,D-1.32,y);
     else{rail(L,mid-2,D-1.32,y);rail(mid+2,R,D-1.32,y)}
   }
   for(let j=0;j<10;j++){
     const u=L+(j+.5)*(R-L)/10;
     bar(u,D+1.31,.39,.376,low,top,0xded6c2);
     bar(u,D+1.454,.134,.179,low,top,0x998c74);
     if(j%3===0){
       wall(u,D,.91,2.67,0,low-.25,ivory);
       bar(u,D,1.22,2.96,.04,.68,granite);
       bar(u,D,1.34,3.1,low-.76,low-.241,shade)
     }
   }
   wall((L+R)/2,D,R-L,3.469,top-.24,top,ledge);
   bar((L+R)/2,D,R-L-.59,2.81,top,top+.084,0x747875);
   bar(mid,D+1.68,9.18,.28,7.327,9.018,0x37545a);
   label('品 学 楼',mid,D+1.841,7.3,8.21,1.28,0xffe2a4);
   wall(mid,-26.82,4.04,89.22,low-.236,low,0xc6b899,paver);
   for(const sign of [-1,1]){
     const u=mid+sign*1.962;
     wall(u,-26.82,.184,89.22,low,low+1.026,ivory);
     bar(u,-26.82,.245,89.23,low+1.026,low+1.126,ink);
     for(let j=0;j<15;j++){
       const v=15.85-j*5.947;
       bar(u,v,.32,.36,5.718,8.66,0xe2daca);
       if(j%3===0)wall(u,v,.53,.53,0,low-.236,0xb9ae97)
     }
   }
   wall(mid,-19.374,4.7,74.272,8.47,8.73,0xc3b79f);
   // Twin glass stair cores frame an open passage between the courts.
   wall(mid,-22.46,23.72,35.23,8.72,21.33,ivory,lattice);
   bar(mid,-22.46,24.23,35.71,21.07,21.5,ledge);
   bar(mid,-22.46,23.16,34.64,21.5,21.57,0x81847c);
   bar(mid,-22.46,12.14,19.67,21.57,21.82,0xa7a8a0);
   for(let j=-2;j<=2;j++)bar(mid+j*2.35,-22.46,2.063,18.87,21.82,21.965,0x597588);
   for(const f of [-1,1]){
     wall(mid+9.96*f,-22.46,3.24,34.7,0,8.72,0xa4a29a,lattice);
     for(const v of [-35.7,-9.22])bar(mid+10.12*f,v,4.2,5.53,.041,21.9,0xded3bc);
     for(const z of [-39.9,-4.9]){
       bar(mid+7.85*f,z,.84,.56,8.7,21.19,ivory);
       bar(mid+4.25*f,z,.45,.56,8.7,21.19,ivory)
     }
   }
   // A striped arrival court between the chamfered wings.
   bar(58.95,28.43,45.65,37,.074,.106,0xcbbda8,paver);
   for(let j=0;j<5;j++)bar(58.95,14+6*j,45.56,.21,.106,.114,0x887e72);
   for(const u of [42.1,75.75])for(const v of [31.1,41.3]){
     wall(u,v,5.63,5.93,.06,.537,granite);
     bar(u,v,5.821,6.1,.507,.62,0xdfd6bf);
     bar(u,v,5.45,5.72,.62,.818,0x678740);
     bar(u,v,4.05,4.2,.82,1.037,0x486a3d);
     for(let j=0;j<6;j++)bar(u-1.81+.7*j,v+2.54,.57,.482,.812,1.032,j%2?0xee9b2b:0xc34e31)
   }
 }
 // Return bays and dark roof pans break up the repeating window grid
 // in low oblique views without crossing the lecture-room thresholds.
 function pinxueEnds(x,z,outer,front,H,levels){
   const a=PI/4,{pos,bar,face,wall}=campusFrame(x,z,a),iron=0x637078;
   const start=-outer+14,end=front-18.23,mid=(start+end)*.5,span=end-start;
   for(const f of [-1,1]){
     const u=f*(outer-6.52);
     wall(u,mid,12.59,span-.23,H-.08,H+.169,0x7e807b);
     for(const s of [-1,1])wall(u+s*6.34,mid,.211,span,H,H+.57,0xd3c9b5);
     for(let i=0;i<5;i++){
       const v=start+(i+.54)*span/5;
       wall(u-2.1*f,v,5.7,4.8,H+.139,H+.292,0xa5a49a);
       wall(u-2.1*f,v,4.96,4.24,H+.274,H+.39,iron);
       bar(u-2.1*f,v,.181,4.24,H+.39,H+.43,0xc8c7bb)
     }
     for(const side of [-1,1]){
       const X=u+side*6.54;
       bar(X,mid,.18,span,0,H,ivory);
       const count=round(span/3.2),pitch=span/count;
       for(let j=0;j<count;j++){
         const v=start+pitch*(j+.5);
         face(X+side*.128,v,pitch*.717,1.15,H-1.16,0x4b6171,pane,-side*PI/2);
         face(X+side*.143,v,.097,1.15,H-1.16,ledge,0,-side*PI/2);
         if(j%4===0)bar(X+side*.237,v-pitch*.44,.561,.352,.11,H-.414,ivory)
       }
       for(let k=1;k<levels;k++){
         bar(X+side*.153,mid,.19,span-.075,k*4.45-.57,k*4.45+.815,ivory);
         bar(X+side*.212,mid,.443,span-.069,k*4.45+.678,k*4.45+.835,ledge)
       }
     }
     const A=a-f*PI/4,corner=campusFrame(...pos(f*(outer-2.92),front+2.752),A);
     // The lower edges of the bay meet the stair enclosure. The landing
     // behind the side portal stays clear at every storey.
     corner.wall(0,0,7.69,1.71,0,H,ivory);
     for(const side of [-1,1])corner.bar(side*3.81,0,.58,2.28,.28,H+.76,0xe4daca);
     for(let k=0;k<levels;k++){
       const low=k*4.45+.97,high=low+2.82;
       for(const t of [-1,0,1]){
         corner.face(2.24*t,.879,1.88,low,high,0x486476,pane);
         corner.bar(2.24*t,.943,.122,.163,low,high,iron);
         corner.bar(2.24*t,.94,1.97,.163,high-.57,high-.48,0xc7c5b8)
       }
       corner.bar(0,.908,7.58,.519,low-.18,low,ledge)
     }
     corner.bar(0,0,8.57,2.63,H-.36,H+.19,ledge);
     corner.bar(0,0,8.1,2.04,H+.19,H+.286,iron);
     // A backing volume closes the wedge behind the diagonal frontage.
     const w=outer-28.27;
     const X=f*(28.17+w/2);
     block(...pos(X,front+1.49),w,3,.02,H-.16,ivory,0,a);
     bar(X,front+1.49,w+.06,3.13,H-.16,H+.057,ledge);
     face(X,front+3.064,w-.76,.87,H-1.17,0x506b7c,pane);
     for(let k=1;k<levels;k++)bar(X,front+3.14,w,.357,4.45*k-.44,4.45*k+.51,ivory)
   }
 }
 function pinxueCourt(id,x,z,width,levels){
   const a=PI/4,{pos,wall,bar,face,label}=campusFrame(x,z,a);
   const outer=width/2,mid=outer-7.55,rear=mid-7.42,front=mid+7.42;
   const rise=4.45,H=.15+levels*rise,wing='ABC'[id-16];
   college(...pos(0,7-outer),width,14,H,a,ivory,lattice);
   for(const k of [-1,1]){
     const d=width-14-18.3;
     wall(k*(outer-6.52),-2.15,13.04,d,0,H-.24,ivory,lattice);
     wall(k*(outer-6.52),-2.15,13.42,d+.1,H-.36,H+.04,ledge);
     wall(k*6.12,mid,.76,14.98,0,H,ivory);
     wall(k*outer,mid,.24,14.95,0,H,ivory,lattice);
     for(let i=0;i<4;i++)wall(k*(7.18+6.68*i),rear-3.17,.54,.5,0,H,ivory)
   }
   pinxueEnds(x,z,outer,front,H,levels);
   lawnPatch(x,z,width-28,width-34,a,sward);
   wall(0,mid,11.5,14.97,9.15,H,0x869698,office);
   wall(0,mid-1.65,width+.61,18.61,H-.21,H+.13,ledge);
   bar(0,front+.18,width+.82,.49,H-.75,H-.44,shade);
   label('品学楼 '+wing+' 区',0,front+.13,9.88,10.95,1.56,0xffedbc);
   const owner=model.hit.at(-1);
   // The passage under the connecting wing remains open. Students can
   // cross from either stair to either lecture hall on the upper gallery.
   wall(0,mid-.06,10.94,15.22,8.66,9.15,ivory);
   wall(0,mid-.06,7.71,15.29,8.52,8.68,0xaaa18e);
   bar(0,0,width-29,6.52,.059,.08,0xd6c7af,paver);
   bar(0,mid-3.54,10.67,34.51,.083,.098,0xd4c3a9,paver);
   for(const t of [-1,1]){
     wall(t*5.45,mid,.56,15.31,0,H-.11,0xb5ad9b);
     bar(t*5.43,front+.38,.91,.89,.07,8.58,ivory);
     bar(t*5.43,front+.38,1.22,1.19,.08,.77,granite);
     bar(t*5.43,front+.38,1.31,1.31,7.93,8.51,ledge);
     wall(t*17.25,mid,21,.31,H+.1,H+.56,0xb9b1a7);
     wall(t*18.61,mid-2.39,6.84,3.74,H+.11,H+1.35,0xc6bca7);
     wall(t*18.61,mid-2.39,7.17,4.16,H+1.32,H+1.57,0x878078);
     for(const u of [28.13,outer-1])bar(t*u,front+.26,.61,.61,0,H,ivory);
     for(const u of [6.16,27.91]){
       bar(t*u,front+.43,.89,1.16,.07,.66,granite);
       bar(t*u,front+.43,.69,.9,.66,H-.86,0xe4d7c2)
     }
   }
   wall(0,mid-1.58,width-1,17.58,H+.08,H+.276,0x948f85);
   interiors.decorate(owner,x,z,width,width,a,H,'品学楼 · 回廊',
     (solid,part,panel)=>galleryDetail(part,panel,levels,rise,outer,mid,rear,front),136);
   for(let k=0;k<levels;k++){
     const y=.15+rise*k,high=y+rise-.21;
     if(k){
       wall(0,rear-1.72,13.04,3.44,y-.21,y,0xb5afa1,paver);
       wall(0,rear-3.38,13.03,.13,y,y+.92,0xd1c8b9);
       bar(0,rear-3.38,13.06,.211,y+.92,y+1.04,ink);
       if(id===18&&k===1){
           for(const f of [-1,1])wall(f*4.221,rear,4.37,.14,y,y+1.043,0xcabaab)
         }else wall(0,rear,12.81,.14,y,y+1.043,0xcabaab)
     }
     // Both lecture entrances are at the low end, beside the lectern.
     // Upper floors open only onto the inward gallery.
     for(const j of [0,1]){
       const l=j?6.5:-28,r=l+21.5,center=l+10.75,door=l+1.9;
       wall(center,mid,21.5,14.94,y-.21,y,0xbba88b,paver);
       wall(center,rear-1.72,21.5,3.44,y-.21,y,0xb5afa1,paver);
       if(k){
         wall(center,rear-3.38,21.5,.13,y,y+.92,0xd1c8b9);
         bar(center,rear-3.38,21.51,.21,y+.92,y+1.04,ink)
       }
       if(!k){
         bar(door,front+3.53,2.816,7.16,.051,.119,0xd1c2ae,paver);
         bar(door,front+.196,1.94,.52,.125,.163,0x8c7b69)
       }
       for(const v of [rear,front]){
         const outside=v===front;
         if(outside&&k)wall(center,v,21.5,.22,y,high,ivory);
         else{
           wall(l+.49,v,.98,.22,y,high,ivory);
           wall(l+12.16,v,18.68,.22,y,high,ivory);
           wall(door,v,1.84,.22,y+2.55,high,ivory);
           const f=outside?1:-1;
           bar(door-.834,v-f*.53,.08,1.01,y,y+2.51,0x87553a);
           bar(door-.834,v-f*.62,.098,.59,y+1.18,y+2.24,0x5a8187,pane);
           face(door,v+f*.127,2.13,y+2.58,y+3.16,0x255561,0,outside?0:PI);
           label(wing+(k+1)+'0'+(j+1),door,v+f*.142,1.29,y+2.87,.39,0xfff5db,outside?0:PI)
         }
         for(let m=0;m<5;m++){
           const u=l+4.94+3.39*m,lo=y+1.04+.23*m,hi=y+3.67;
           for(const f of [-1,1]){
             face(u,v+f*.128,2.63,lo,hi,0x588091,pane,f>0?0:PI);
             face(u,v+f*.139,.092,lo,hi,0xe9dfca,0,f>0?0:PI)
           }
           bar(u,v,2.93,.38,lo-.09,lo,ledge)
         }
       }
       wall(r,mid,.22,14.62,y,high,0xdacabb);
       if(!j)wall(l,mid,.22,14.62,y,high,0xebe3cf);
       const room=typeof SchoolRooms==='undefined'?null:SchoolRooms.byId.get(830000+100*id+10*k+j);
       if(room)room.available=item=>{
         const b=owner.parcel;
         if(!b||b.down)return false;
         const p=item?.support;
         return !p||!b.ruptures?.some(h=>abs(h.x-p.x)<=h.r&&abs(h.y-p.y)<=h.r&&abs(h.z-p.z)<=h.r)
       };
       interiors.add(owner,...pos(center,mid),21.5,14.84,a,y,rise,'品学楼 · 阶梯教室',
         (solid,piece,plane,word,draw)=>auditorium(solid,piece,plane,draw,room),17)
     }
     for(const f of [-1,1]){
       // A broad outer landing with two parallel flights, 22 treads.
       const u=28.14+(outer-28.26)/2,w=outer-28.26,start=rear+.35,run=6.24;
       wall(f*u,rear-1.53,w,3.76,y-.21,y,granite);
       wall(f*u,front,w,.21,y,high,ivory,lattice);
       wall(f*(outer-.85),rear+7.65,1.27,14.6,y-.21,y,granite);
       if(k)wall(f*u,rear-3.36,w,.12,y,y+.98,shade);
       if(k===levels-1){
         wall(f*29.41,start+.12,2.31,.18,y,y+1.03,ink);continue
       }
       const landing=y+rise*.5,span=2.03;
       wall(f*30.52,start+run+1.32,4.62,2.64,landing-.19,landing,granite);
       wall(f*30.52,start+run+2.57,4.64,.128,landing,landing+1.06,ink);
       for(let n=0;n<11;n++)for(let j=0;j<2;j++){
         const v=start+(n+.5)*run/11,t=y+rise*(j?22-n:n+1)/22;
         wall(f*(29.41+2.21*j),v,span,run/11,t-.248,t,n%2?0xb1a695:0xd5c9b4)
       }
       wall(f*30.515,start+run*.5,.153,run,y,high,shade);
       wall(f*32.79,start+run*.5+1.26,.16,run+2.52,y,high,ivory)
     }
   }
 }
 function galleryDetail(bar,face,levels,rise,outer,mid,rear,front){
   const trim=0xece1c6,iron=0x344c51;
   for(let k=0;k<levels;k++){
     const y=.15+k*rise;
     bar(0,front+.168,outer*2+.43,.579,y+rise-.341,y+rise-.158,0xb6ab96);
     for(const f of [-1,1]){
       const l=f<0?-28:6.5;
       for(let m=0;m<5;m++){
         const u=l+4.94+3.39*m,lo=y+1.04+.23*m,hi=y+3.67;
         for(const side of [-1,1]){
           const v=side===1?front:rear;
           bar(u,v+side*.195,2.81,.164,hi,hi+.136,ledge);
           for(const t of [-1,1])bar(u+t*1.337,v+side*.204,.121,.209,lo-.08,hi+.126,trim);
           face(u,v+side*.153,2.63,hi-.57,hi-.49,trim,0,side>0?0:PI);
           face(u,v-side*.153,2.63,hi-.57,hi-.49,trim,0,side<0?0:PI)
         }
       }
       const start=rear+.35;
       if(k<levels-1){
         for(let j=0;j<2;j++){
           // Use the shared frame for uprights. Horizontal guard strips
           // step with the flights and leave the half landing unobstructed.
           for(let n=0;n<11;n++){
             const v=start+(n+.5)*6.24/11,Y=y+rise*(j?22-n:n+1)/22;
             bar(f*(j?32.52:28.48),v,.078,.588,Y+.911,Y+1.014,iron);
             bar(f*(j?32.52:28.48),v,.051,.042,Y,Y+.96,iron)
           }
         }
       }
       for(let j=0;j<6;j++){
         const u=f*(3+j*5.56);
         bar(u,rear-1.51,1.72,.35,y+rise-.354,y+rise-.215,0xfff3ce,251);
         if(k)bar(u,rear-3.38,.197,.21,y,y+1.062,trim)
       }
       if(k)bar(f*17.21,rear-3.58,21.55,.19,y-.182,y+.016,0x968678);
       for(const v of k?[rear]:[rear,front]){
         const u=l+1.9,side=v===rear?-1:1;
         for(const q of [-1,1])bar(u+q*.92,v+side*.126,.081,.28,y,y+2.563,iron);
         bar(u,v+side*.128,1.96,.25,y+2.454,y+2.543,iron);
         bar(u-.764,v-side*.929,.118,.058,y+1.077,y+1.71,0xd8b071);
         bar(u+1.68,v+side*.16,.79,.071,y+1.13,y+1.924,iron);
         bar(u+1.68,v+side*.205,.72,.047,y+1.17,y+1.872,0xfff6dc);
         for(let j=0;j<7;j++)bar(u+1.68,v+side*.233,j===6?.46:.594,.021,y+1.23+j*.083,y+1.25+j*.083,j===6?teal:0x8b9187);
         if(side===1)bar(u,v+.83,4.32,1.93,y+3.379,y+3.587,0x807c71)
       }
     }
   }
 }
 function auditorium(solid,part,face,draw,room){
   const wood=0xc59157,steel=0x374b54,trim=0x835430;
   // A three-panel sliding chalkboard leaves the centre writable.
   solid(-9.7,0,1.84,9.8,0,.166,0x996b43);
   solid(-8.63,-3.42,.82,1.32,.166,1.16,trim);
   part(-8.63,-3.42,.92,1.46,1.16,1.235,wood);
   part(-8.63,-3.4,.4,.67,1.24,1.28,0x222d35);
   part(-10.619,0,.16,9.47,.89,2.84,trim);
   for(const f of [-1,1]){
     part(-10.526,f*3.56,.039,2.02,.967,2.735,0x245449);
     part(-10.424,f*4.8,.31,.416,2.72,3.37,steel)
   }
   part(-10.534,0,.047,5.02,.961,2.66,0x214c42);
   part(-10.372,0,.34,9.45,.86,.911,0xa89976);
   part(-10.36,0,.29,5.72,3.14,3.28,0xe9e4d9);
   part(-10.29,0,.14,5.33,2.96,3.14,0xf0ede6);
   // Ceiling projector, ventilation slots, wall clock and chalk rests.
   part(-3.13,0,.103,.11,3.55,4.26,steel);
   part(-3.13,0,.68,.9,3.38,3.59,0xebe7d8);
   part(-3.497,.234,.085,.164,3.417,3.551,0x496a6e);
   part(-10.44,0,.146,.74,3.445,4.092,0x654831);
   part(-10.35,0,.071,.636,3.49,4.049,0xf9f3df);
   part(-10.306,-.078,.031,.185,3.749,3.781,ink);
   part(-10.304,0,.026,.033,3.76,3.985,ink);
   for(let j=0;j<4;j++)part(-10.33,1.16+j*.267,.068,.147,.912,.968,j===3?0xd89d3d:0xfff8cf);
   for(const f of [-1,1]){
     part(8.48,f*7.19,2.11,.311,3.347,3.911,0xe6e5de);
     for(let i=0;i<3;i++)part(8.48,f*7.026,1.82,.031,3.433+.056*i,3.462+.056*i,0x4c656b);
     for(let j=0;j<4;j++)part(-5+j*4.23,f*5.34,3.72,.111,4.144,4.199,0xbcb8b2)
   }
   for(let n=0;n<10;n++){
     const u=-5.88+n*1.48,h=.15*n;
     if(n){
         solid(u,0,1.48,14.59,0,h,n%2?0xcbb899:0xd6c6ae,paver);
         part(u-.721,0,.044,14.587,h-.074,h+.004,0x8d765a);
         part(u-.672,0,.035,14.587,h,h+.005,0xebdbb4)
       }
     for(let j=0;j<4;j++){
       const v=(j-1.5)*3.19,seat=room?.seats[8*n+j*2];
       // Seat support points use the shared board/desk address table.
       if(seat&&room.available&&!room.available(seat))continue;
       if(!draw)solid(u+.04,v,1.08,1.82,h,h+.845,wood);
       if(!draw)continue;
       part(u+.06,v,1.019,1.813,h+.002,h+.008,0xae9578);
       part(u-.239,v,.546,1.791,h+.725,h+.797,wood);
       part(u-.24,v,.487,1.755,h+.797,h+.803,0xd7a76c);
       part(u-.16,v,.027,1.74,h+.803,h+.811,0xa57443);
       part(u-.149,v,.039,1.752,h+.53,h+.56,steel);
       part(u-.432,v,.063,1.708,h+.366,h+.725,trim);
       for(const side of [-1,1]){
         const z=v+side*.447;
         part(u+.275,z,.43,.61,h+.409,h+.474,0x417079);
         part(u+.48,z,.084,.64,h+.474,h+.92,0x365b64);
         part(u+.524,z,.019,.566,h+.598,h+.859,0x497982);
         part(u+.541,z,.031,.142,h+.843,h+.886,0xd6bc88);
         part(u+.276,z,.085,.085,h,h+.41,steel);
         part(u-.24,z+side*.239,.082,.084,h,h+.729,steel);
         if((j*3+n+side)%4===0){
           part(u-.189,z,.27,.38,h+.806,h+.838,0xeee5c6);
           part(u-.189,z,.28,.392,h+.838,h+.849,n%3?0x83acba:0xb0342c);
           part(u-.239,z,.09,.25,h+.849,h+.853,0xf0e8d1)
         }
       }
     }
   }
   solid(9.443,0,2.497,14.58,0,1.35,0xc3b397);
   if(draw)for(const u of [-7,-2.4,2.2,6.8])for(const v of [-5,0,5]){
     part(u,v,1.98,.419,4,4.15,0xaaa9a1);
     part(u,v,1.82,.35,3.98,4,0xfff7d1,251)
   }
 }
