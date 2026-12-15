// South of the D courts. All illustrations in this file are drawn from geometry or procedural paint.
const southSigns=[
 ['远大购物中心  A','GSC    /    HALL  A','#34202a','#ffe4c5'],
 ['远大购物中心  B','GSC    /    HALL  B','#272333','#ffe1bf'],
 ['成都海湾大酒店','GRAND BAY HOTEL','#263344','#f5db8b'],
 ['蓝润置地广场','LAND MARK   •   ISC','#27374b','#f7f5e5'],
 ['蓝润  ISC','OFFICE TOWER','#38475f','#f4faff'],
 ['远大海湾云锦','BAY   /   YUNJIN','#374e52','#f2e5be'],
 ['左岸花都','RIVERSIDE GARDENS','#254637','#ffe1a8'],
 ['景茂城果','JINGMAO','#374153','#f4d2a7'],
 ['璞锦书院','READING GARDEN','#704735','#fee1a0'],
 ['华府大道','HUAFU AVE.    →','#2260a0','#f3fcff'],
 ['老成仁路人行桥','JINJIANG   •   FOOTBRIDGE','#214650','#ffe3ab'],
 ['马蹄莲桥','锦 江  /  观景台','#225669','#fbe0b5'],
 ['华府大道  C2','地铁    1   号线','#0668aa','#f2fcff'],
 ['华府大道  A','地铁    1   号线','#0668aa','#f2fcff'],
 ['蓝钻会所','GARDEN CLUB','#1a414b','#c8f8f7'],
 ['天府  5.5  街','A    ↔    B','#0d454a','#e2ffed']
];
function southSkins(id,g){
 if(id<144||id>147)return;
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const grad=(y,h,stops)=>{
   let t=g.createLinearGradient(0,y,0,y+h);
   for(let [p,c] of stops)t.addColorStop(p,c);
   return t
 };
 g.save();g.beginPath();g.rect(0,0,512,512);g.clip();g.clearRect(0,0,512,512);
 if(id===144){
   // The two GSC podiums share staggered stone cassettes with a narrow gold top arris.
   const stone=['#dfd4be','#ede8db','#e5dac8','#eee4d3','#dbcfbd','#e9e2d3','#d5caba'];
   rect(0,0,512,512,'#afa69b');
   for(let j=0;j<12;j++)for(let i=-1;i<4;i++){
     let y=j*512/12,x=(i+(j%4)*.25)*512/3,w=512/3,h=512/12;
     rect(x+.76,y+.86,w-.98,h-1.05,stone[(i*3+j*j+2*j+12)%7]);
     rect(x+1,y+1,w-2,1.83,'#fffbec9a');
     if((i+j*2)%5===0){
        rect(x+1,y+h-3,w-1,3.2,'#a19788');
        rect(x+1,y+h,w-1,2.17,'#5c503744')
     }
   }
 }else if(id===145){
   // Three floors of narrow blue-violet bays. Partially transparent pixels mark coated glass.
   const pale='#d7e4ef',dark='#263442';
   for(let i=0;i<7;i++){
     const x=i*512/7,w=512/7;
     for(let j=0;j<3;j++){
       let h=512/3,y=j*h;
       let gl=grad(y,h,[[0,'#93b6d7a1'],[.14,'#82a0c69e'],[.57,'#586c8b9f'],[.62,'#4252699f'],[1,'#233d5ea3']]);
       rect(x,y,w,h,gl);
       if((3*i+5*j)%8===0)rect(x+6,y+10,w-12,h*.42,'#ffede334');
       if((i+2*j)%5===0)rect(x+12,y+h-34,w-24,6,'#ffedaf79');
       rect(x,y+h-12,w,12,dark);
       rect(x,y+h-9,w,4,'#52667b');
       rect(x+10,y+h-17,w*.36,2,'#b7d0e76c')
     }
     rect(x-1,0,7,512,'#283848');rect(x+6,0,3.5,512,pale);
     rect(x+9,0,4.4,512,'#899aaf')
   }
 }else if(id===146){
   // Four rows of deep, wrapped low-emissivity balcony glazing with brushed metal eyebrows.
   for(let j=0;j<4;j++){
     let y=j*128;
     const gl=grad(y,128,[[0,'#4c6979a3'],[.3,'#7b95a29e'],[.66,'#afc9d69e'],[.675,'#7596ac9d'],[1,'#53697ea2']]);
     rect(0,y,512,128,gl);
     for(let i=0;i<7;i++){
       const x=i*512/7;
       if((3*i+2*j)%7===0)rect(x+2,y+13,68,54,'#f6fffe39');
       if((2*i+3*j)%5===0)rect(x+10,y+23,47,4,'#f3e4c987');
       rect(x,y+3,3,102,'#233d51');rect(x+3,y+3,1.79,104,'#bacddc')
     }
     rect(0,y+52,512,4,'#bdced9');rect(0,y+57,512,3,'#233d51');
     rect(0,y+87,512,7,'#152d40');rect(0,y+94,512,10,'#617889');
     rect(0,y+104,512,24,'#e3e7e5');rect(0,y+104,512,3,'#fcfeff')
   }
 }else{
   // Original pixel panorama for the big transparent screen. No external advertising artwork.
   rect(0,0,512,512,grad(0,512,[[0,'#12264d'],[.37,'#674470'],[.73,'#f28668'],[1,'#134665']]));
   for(let i=0;i<79;i++)rect((i*127+31)%504,(i*i*39+61)%267,i%3?2.6:5,i%3?4:7,'#fff2c288');
   for(let i=-21;i<=21;i++){
     const v=round(sqrt(max(0,441-i*i)));
     if(i<6||i%4)rect(318-v*5,238+i*6,v*10,6.4,i<4?'#ffebad':'#ffbc78')
   }
   for(let i=0;i<128;i++){
     const x=4*i,peak=286+29*sin(i*.125)+17*cos(.263*i)+41*sin(i*.076);
     rect(x,round(peak/5)*5,4.22,220,'#705378');
     const ridge=323+31*sin(i*.081)+26*cos(.231*i)+17*cos(i*.06);
     rect(x,round(ridge/4)*4,4.05,200,'#273858')
   }
   for(let i=0;i<24;i++){
     let x=22*i-5,h=15+(i*31+2*i*i)%101;
     rect(x,425-h,20,h,'#0f2841');
     for(let j=0;j<h/14-1;j++)if((i+j)%5!==1)rect(x+4,430-h+14*j,9,5,'#f7be7c')
   }
   rect(0,423,512,89,grad(423,89,[[0,'#9b6881'],[1,'#184360']]));
   for(let i=0;i<17;i++)rect(273+(i*13)%27,424+i*5,74+(i*31)%41,3,'#ffd397');
   g.fillStyle='#fff6cd';g.font='900 53px Arial, sans-serif';g.textAlign='left';g.textBaseline='top';
   g.fillText('CHENGDU',25,19);g.font='800 24px Arial, sans-serif';g.fillText('G S C    /    5 . 5',28,79);
   for(let i=0;i<512;i+=6)rect(0,i,512,1,'#12193663');
   for(let i=0;i<512;i+=4)rect(i,0,1,512,'#1d26423f')
 }
 g.restore()
}
function southPlaces(){
 const saved=seed;seed=1945271;
 const map=(u,v)=>[MX(416+(u-921)*.266+.004*(v-158)),MZ(753+(v-159)*.266-(u-920)*.004)];
 const northAngle=.015035,pearl=0xf8f5ec,stone=0xf4ece2,ash=0xb9c3c9,slate=0x41505e,blue=0x1c364b,ink=0x162637;
 const top=0xffdd99,gold=0xcfab73,sterling=0xe3e7e6;
 const plot=(name,u,v,w,d,h,n,rot=northAngle,kind='south')=>site(name,...map(u,v),w,d,h,n,rot,kind);
 const face=(b,j,r=(j%2?b.w:b.d)*.5)=>{
   const a=j*HPI,x=round(sin(a)),z=round(cos(a));
   return {
     put(l,k,q,y,v,w,h,d,c,t=0,U=1,V=1){
       const o=blockAt(b,l,k,z*q+x*(r+v),y,-x*q+z*(r+v),w,h,d,c,t,a,U,V);
       if(t>=144)o.color=[0xcbbfaf,0x597596,0x7291a4,0xbe6f64][t-144];
       return o
     },
     add(o,q,y,v,w,h,d,c,t=0,tilt=0,roll=0,U=1,V=1){
       band(b,o,z*q+x*(r+v),y,-x*q+z*(r+v),w,h,d,c,t,a,tilt,roll,U,V)
     },
     sign(l,q,y,v,w,h,t,col=ink){return boardAt(b,l,q*z+(r+v)*x,y,(r+v)*z-q*x,w,h,t,a,col)}
   }
 };
 function flowers(x,z,w,d,a=0,shade=0xd16d72){
   let o=piece(null,'bench',x,.16,z,w,.319,d,0xc4baa9,48,0,a);
   form(o,x,.384,z,w-.06,.24,d-.09,0x5d8841,52,a);
   for(let m=-1;m<=1;m++){
     const k=m*w*.277;
     form(o,x+k*cos(a),.53+(m===0?.12:0),z-k*sin(a),min(w*.217,.648),.192,d*.58,m===0?0xffcd67:shade,0,a)
   }
 }
 function ashTree(x,z,gilt=false,r=1){
   const o=piece(null,'tree',x,1.15*r,z,.264,2.29*r,.264,0x604225,51);
   form(o,x,2.17*r,z,2.014*r,1.283*r,1.988*r,gilt?0xc9973b:0x478052,52,.31,.04,-.056);
   form(o,x-.205*r,3.071*r,z+.22*r,1.486*r,1.053*r,1.472*r,gilt?0xedae40:0x66964e,52,.095,.036,.061);
   form(o,x-.43*r,3.734*r,z+.248*r,.903*r,.591*r,.883*r,gilt?0xffce63:0x8bb251,52,.145,.022,.014);
   return o
 }
 function panel(x,z,a,w,id,h=1.78,base=ink){
   const o=piece(null,'pole',x,h*.5,z,w,h,.325,base,4,0,a);
   for(let s of [-1,1])form(o,x+.179*s*sin(a),h*.601,z+.179*s*cos(a),w-.075,h*.608,.049,0xffffff,id,a+(s<0?PI:0));
   form(o,x,h+.04,z,w+.125,.08,.373,top,7,a);
   form(o,x,.099,z,w+.26,.193,.553,0x928b85,48,a);return o
 }
 function airRoom(b,l,x,z,y,w,d){
   const o=blockAt(b,l,'trim',x,y+.38,z,w,.784,d,0x90a1ab,49);
   band(b,o,x,y+.83,z,w+.108,.127,d+.095,0x56636b,58);
   if(w>1.66)for(let s of [-1,1])band(b,o,x+s*w*.254,y+.929,z,min(1.04,w*.38),.089,min(1.04,d*.72),0x2b3c49,58,0,0,0,1,1,pillars)
 }


 // Laochengren Road crossing. The two inverted lily membranes flank the shipping channel.
 function lily(o,x,z,y,side){
   const h=3.86,N=16,R=2.633;
   const stalk=piece(null,'pole',x,y+h*.5,z,.385,h,.385,ash,4,.0,.22);
   o.footRails.push(stalk);
   const cyl=(yy,w,hh,d,c,t=0)=>form(stalk,x,yy,z,w,hh,d,c,t,0,0,0,1,1,1,pillars);
   cyl(y+.196,1.05,.379,1.065,ink,4);
   cyl(y+.419,.982,.078,.979,0xffec9c,7);
   cyl(y+.52,.693,.148,.688,0xd7c59d);
   const radial=(a,s)=>[x+s*cos(a),z+s*sin(a)];
   const radius=t=>.198+.188*t+2.247*pow(t,2.21);
   let joints=[0,.36,.61,.79,.915,1];
   for(let k=0;k<N;k++){
      let a=TAU*k/N+.137*side,tw=HPI-a;
      for(let i=0;i<joints.length-1;i++){
        const b=joints[i],c=joints[i+1],r0=radius(b),r1=radius(c),t=(b+c)*.5;
        const dh=h*(c-b),dr=r1-r0,pitch=atan2(dr,dh);
        const [ax,az]=radial(a,(r0+r1)*.5);
        form(stalk,ax,y+h*t,az,2.065*r1*Math.tan(PI/N),hypot(dr,dh)+.038,.061,(k+i)%3===0?0xeadbc6:0xfff7e5,0,tw,pitch);
        if(k%2===0){
          const [ux,uz]=radial(a,(r0+r1)*.5+.051);
          form(stalk,ux,y+h*t-.025,uz,.036,hypot(dr,dh)+.063,.029,0xffe6aa,7,tw,pitch)
        }
      }
      const [ax,az]=radial(a,R-.008);
      form(stalk,ax,y+h+.015,az,2.026*R*Math.tan(PI/N),.085,.076,0x394651,4,tw)
   }
   // Tension wheel seen from the roofs and from a low flying aircraft.
   cyl(y+h-.054,R*1.989,.066,R*1.989,0xe9d9c1);
   cyl(y+h+.04,.39,.126,.39,slate);
   for(let j=0;j<4;j++){
      const a=j*PI/4+.137*side;
      form(stalk,x,y+h+.026,z,2*R,.047,.046,0x3d4349,4,-a)
   }
   for(let i=0;i<8;i++){
      const a=(i+.5)*PI/4+.137*side,[u,v]=radial(a,R*.623);
      form(stalk,u,y+h+.019,v,R*.514,.021,.032,0xa69280,4,HPI-a)
   }
   const s=piece(null,'pole',x,y*.5-.505,z,.813,y-.209,.834,0xabb5b2,48,0,.07,1,1,1,pillars);
   o.footRails.push(s);
   form(s,x,y-.623,z,1.276,.811,1.353,0xd2d8d2,48,.073,0,0,1,1,1,pillars)
 }
 function footbridge(){
   const N=46,profile=[];
   const widen=(y,k)=>(1+cos(PI*clamp(abs(y-k)/21)))*.5;
   for(let i=0;i<=N;i++){
     let v=i<15?174+37*i/15:i<=31?211+59*(i-15)/16:270+54*(i-31)/15;
     let u=1475-.025*(v-158)-6*sin((v-165)*TAU/159);
     let [x,z]=map(u,v),t=clamp(min(i,N-i)/15),y=.063+4.12*(t-.093*sin(TAU*t)/TAU);
     const w=3.194+2.073*(widen(v,205)+widen(v,277));
     profile.push({x,y,z,w})
   }
   const edges=[];
   for(let i=0;i<=N;i++){
      const q=profile[i],prev=profile[max(0,i-1)],next=profile[min(N,i+1)];
      const a=atan2(next.z-prev.z,next.x-prev.x);
      edges.push([-1,1].map(s=>[q.x-s*sin(a)*(q.w*.5-.093),q.z+s*cos(a)*(q.w*.5-.093)]))
   }
   for(let i=0;i<N;i++){
     let a=profile[i],b=profile[i+1],x=(a.x+b.x)/2,z=(a.z+b.z)/2,y=(a.y+b.y)/2,w=(a.w+b.w)/2;
     const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y,len=hypot(dx,dz),beam=hypot(dx,dy,dz),angle=atan2(dz,dx),rise=atan2(dy,len);
     let o=footDeck(x,z,angle,len+.095,w-.018,y);
     o.footRails=o.footRails||[];
     form(o,x,y-.138,z,beam+.088,.267,w+.095,i%3===2?0xd7cec2:0xddd6ca,48,-angle,0,rise);
     form(o,x,y-.304,z,beam+.063,.141,w-.179,0x647782,4,-angle,0,rise);
     // Lit edge ribbons, dark steel handrails and inset blue pavement lights.
     for(let k=0;k<2;k++){
       const [x0,z0]=edges[i][k],[x1,z1]=edges[i+1][k];
       const h=hypot(x1-x0,z1-z0),r=atan2(z1-z0,x1-x0),v=atan2(dy,h);
       const cx=(x0+x1)/2,cz=(z0+z1)/2,sl=hypot(h,dy);
       const rail=anchor(null,'pole',cx,y+.529,cz,abs(cos(r))*(h+.038)+abs(sin(r))*.081,.975,abs(sin(r))*(h+.038)+abs(cos(r))*.081,0x98a7ad);
       o.footRails.push(rail);
       // Keep the collision solid but leave the river visible between the three rails.
       const q=(parent,Y,W,H,D,C,T=4)=>form(parent,cx,y+Y,cz,W,H,D,C,T,-r,0,v);
       q(o,-.176,sl+.072,.139,.434,0xffe2a3,7);
       q(rail,.058,sl+.036,.147,.164,0x727880);
       q(rail,.547,sl+.053,.046,.059,0x8c9ba4);
       q(rail,1.036,sl+.051,.074,.116,ink);
       q(rail,.962,sl+.036,.053,.091,0xffe4a8,7);
       if(i%2===0)form(rail,x0,a.y+.528,z0,.112,1.042,.127,slate,4,-r);
       if(i%2===0||w>4){
         const c=k===0?.685:.318;
         form(o,x+(cx-x)*c,y+.016,z+(cz-z)*c,.113,.025,.117,0x67d8fa,7,-angle,0,rise);
       }
     }
     if(i===12||i===32){
       const s=i===12?1:-1;
       lily(o,x+s*1.023,z,y,s)
     }
   }
   let first=profile[0],last=profile[N];
   panel(first.x+2.825,first.z+.024,PI+.123,2.148,138,1.509,blue);
   panel(last.x-2.986,last.z-.373,.071,1.592,139,1.54,ink)
 }


 // A continuous promenade passes through the ground-floor bays of both tall landmarks.
 function highRise(hotel){
   const n=hotel?13:15,w=hotel?9.941:9.453,d=hotel?10.038:7.457,H=hotel?52.81:55.93;
   const b=hotel?plot('成都海湾大酒店',1025.1,690.21,w,d,H,n):plot('蓝润置地广场 · T1',861,1127,w,d,H,n);
   const tile=hotel?64:145,belt=hotel?6:0;
   b.tex=tile;b.frame=ash;
   for(let l=0;l<n;l++){
      const bottom=b.step*l,dy=b.step,mid=bottom+dy*.5,y=bottom+dy,last=l===n-1;
      const terrace=hotel&&l===belt,shadow=hotel?l===belt-1:l===5||l===10;
      // A four-column core works even when a single corner of the curtain wall is gone.
      horizontalSlab(b,last?n:l+1,y-.084,w+.052,d+.048,last?0xb5c2c4:0x728596,49,10.671,.186);
      for(let s of [-1,1])for(let t of [-1,1]){
         let o=blockAt(b,l,'core',s*w*.266,mid,t*d*.284,.432,dy,.433,0xb4b9b7,48);
         if(l===0){
           band(b,o,s*w*.266,.328,t*d*.284,.541,.639,.543,0x525157,4);
           band(b,o,s*w*.266,dy-.421,t*d*.284,.633,.832,.626,pearl,5)
         }
      }
      for(let j=0;j<4;j++){
         const span=j%2?d:w,N=3,len=span/N;
         const f=face(b,j),post=hotel?0xc7ced1:0xbac5cd;
         for(let k=-1;k<=1;k++){
            const u=k*len;
            if(l===0&&!k){
              let roof=hotel&&j===0?.289:(hotel?1.38:1.02);
              let p=f.put(0,'lintel',0,dy-.774,roof*.536,len+.312,.178,roof+.355,0xa6c9d3,6);
              f.add(p,0,dy-.797,roof+.117,len+.462,.197,.204,ink,4);
              for(let h of [-1,0,1])f.add(p,h*len*.449,dy-.714,roof*.497,.085,.16,roof+.293,slate,4);
              f.add(p,0,dy-.887,roof*.68,len-.27,.044,.11,0xffdf97,7);
              if((hotel&&j===2)||j===1)f.sign(1,0,dy+.128,.203,span*.72,1.173,hotel?130:132);
              continue
            }
            if(l===0){
              const p=f.put(0,'wall',u,mid,-.468,len+.008,dy-.061,.181,0xc3d4cf,6);
              for(let h of [-1,0,1])f.add(p,u+h*(len*.5-.051),mid,-.337,.104,dy,.128,ink,4);
              f.add(p,u,dy*.699,-.313,len,.108,.173,pearl,5);
              f.add(p,u,.221,-.364,len,.417,.22,0x374047,4);
              continue
            }
            const sideNotch=hotel&&l>belt&&k===-1&&(j===0||j===2);
            let tone=hotel?(l<belt?0xc0cddd:0xe5f1ff):0xe1ebff;
            const recess=terrace?1.08:sideNotch?-.369:0;
            const o=f.put(l,'wall',u,mid,recess-.132,len+.017,dy-.043,.251,terrace?0x99a8b0:tone,terrace?74:tile);
            if(terrace){
              f.add(o,u,y-.117,1.036,len+.017,.292,.287,ash,4);
              f.add(o,u,bottom+.156,1.068,len+.016,.332,.287,0x7f929e,4);
              f.add(o,u,mid,1.132,.117,dy,.122,slate,4);
              continue
            }
            if(hotel&&l>belt&&k>=0&&j%2===1){
               // Broad silver spandrels above the hotel sky lobby.
               for(let p of [-1,0,1])f.add(o,u,mid+p*dy/3,.028,len+.036,.156,.164,0xcfd9e0,4)
            }
            if(hotel&&j%2===1&&k===-1){
               f.add(o,u+len*.5-.155,mid,.056,.247,dy+.038,.212,slate,4);
               f.add(o,u+len*.5+.094,mid,.093,.172,dy+.05,.211,0xced8dd,4);
               if(l>belt)f.add(o,u-len*.5+.356,mid,.134,.417,dy,.311,0x3a4f63,5)
            }
            if(shadow)f.add(o,u,y-.474,.071,len+.018,.925,.219,0x203146,58,0,0,1.75,1);
            if(!hotel&&k===0)f.add(o,u-.442,mid,.039,.079,dy,.154,0x9eaeb7,4);
            if(k!==0){
               let offset=k*(len*.5-.091),blade=hotel?(sideNotch?.922:.188):j%2?.146:.537;
               f.add(o,u+offset,mid,recess+.089,blade,dy+.039,hotel?.281:.393,post,4);
               if(hotel&&sideNotch)f.add(o,u+len*.5-.095,mid,-.103,.188,dy+.033,.521,slate,4);
               if(!hotel&&j%2===0)f.add(o,u+offset-k*.334,mid,.096,.114,dy+.039,.46,0x526271,4)
            }
            if(last)f.add(o,u,H+.189,.032,len+.013,.397,.173,post,4)
         }
         if(terrace){
            const corn=f.put(l,'trim',0,y-.17,.483,span+2.283,.324,1.35,0x7b8790,49);
            f.add(corn,0,bottom+.121,.467,span+2.275,.226,1.29,slate,49);
            f.add(corn,0,bottom+.064,1.12,span+2.282,.043,.067,0xffdda6,7);
            for(let s of [-1,1]){
               const side=f.put(l,'wall',s*(span+.968)*.5,mid,.907,1.01,dy-.069,.262,0x96aabc,74);
               f.add(side,s*(span*.5+1.043),mid,1.044,.184,dy,.169,0xa4aeb5,4)
            }
         }
      }
   }
   if(hotel){
      for(let j of [0,2]){
        const f=face(b,j);
        f.sign(11,-.636,H-2.33,.23,w*.643,1.453,130,0x263b4a)
      }
      const left=face(b,3);left.sign(5,.097,b.step*5.63,.247,d*.672,1.479,130);
      for(let s of [-1,1]){
         let q=blockAt(b,n-1,'trim',s*(w*.5-.411),H+.829,0,.346,1.689,d-.308,0xc8cfd6,49);
         band(b,q,s*(w*.5-.44),H+1.724,0,.49,.083,d-.252,0xf9f7e1,7)
      }
      airRoom(b,n-1,0,0,H+.01,w*.586,d*.66);
      for(let j of [0,2]){
        const f=face(b,j),blade=f.put(n-1,'trim',w*.156,H+.694,-.211,3.58,1.422,.43,0x678197,64);
        f.add(blade,w*.156,H+1.438,-.221,3.667,.145,.471,ash,4)
      }
   }else{
      // Open crown and blade-like facade frame of the 205 m tower.
      for(let s of [-1,1])for(let t of [-1,1]){
        const a=s*4.457,z=t*3.578;
        let joint=blockAt(b,n-1,'trim',a,H+1.465+.207*s,z,.433,3.109+.414*s,.424,0xa8b5bd,4);
        band(b,joint,a,H+2.828+.414*s,z*.347,.476,.235,d*.646,0x8496a2,4);
        longBeam(b,joint,a,H+.24,z*.18,a,H+2.62+.414*s,z,.105,0x7c8a95)
      }
      for(let j of [0,2]){
        const f=face(b,j);
        const rise=(j===0?1:-1)*.092;
        const c=f.put(n-1,'trim',0,H+2.467,-.411,w,.128,.168,slate,4);
        f.add(c,0,H+2.471,-.011,w+.098,1.129,.367,0xa8bac6,49,0,rise);
        f.add(c,0,H+3.074,-.012,w+.14,.137,.388,pearl,4,0,rise);
        f.add(c,0,H+2.479,.209,w*.887,1.001,.094,0xffffff,132,0,rise)
      }
      airRoom(b,n-1,0,-.228,H+.073,4.869,2.686)
   }
   return b
 }
 function skylight(b,x,z,r,len){
   const h=b.H+.163;
   const frame=blockAt(b,b.levels-1,'trim',x,h,z,2*r,.327,len,0x445363,49);
   const bat=7;
   for(let a=0;a<bat;a++){
     let t=(a-bat*.5)*1.92/bat,s=(a+1-bat*.5)*1.92/bat;
     let X=x+r*.5*(sin(t)+sin(s))/.819,Y=h+.131+r*.64*(.5*(cos(t)+cos(s))-.573);
     const dx=r*(sin(s)-sin(t))/.819,dy=r*.64*(cos(s)-cos(t)),theta=atan2(dy,dx);
     band(b,frame,X,Y,z,hypot(dx,dy)+.031,.111,len-.124,0xbcd6db,65,0,0,theta,1,2);
     band(b,frame,X-dx*.5,Y-dy*.5+.07,z,.084,.119,len-.129,pearl,4);
     for(let e of [-1,0,1])band(b,frame,X,Y+.079,z+e*len*.468,hypot(dx,dy)+.054,.103,.124,pearl,4,0,0,theta)
   }
 }
 function podium(A){
   const w=A?11.707:12.34,d=A?12.7:35.56,n=A?4:3,H=A?12.98:8.994;
   const b=plot(A?'远大购物中心 A 馆':'远大购物中心 B 馆',A?1020:1036,A?749.2:996,w,d,H,n);
   b.tex=144;b.frame=stone;
   for(let l=0;l<n;l++){
     const y=l*b.step,t=y+b.step,mid=.5*(t+y),last=l===n-1;
     // Ring slabs leave a tall illuminated indoor court in each hall.
     for(let s of [-1,1])horizontalSlab(b,last?n:l+1,t-.116,w*.285,d,0x9a9591,48,6.3,.209,s*w*.355,0);
     for(let s of [-1,1])horizontalSlab(b,last?n:l+1,t-.114,w*.438,2.178,0xc7c4bc,48,6.31,.204,0,s*(d*.5-1.086));
     const rows=A?3:6;
     for(let i=0;i<rows;i++)for(let s of [-1,1]){
       let z=(i+.5-rows/2)*d/rows,u=s*3.081;
       let q=blockAt(b,l,'core',u,mid,z,.484,b.step,.494,0xeee7df,48);
       band(b,q,u,t-.436,z,.724,.622,.722,pearl,48);
       band(b,q,u-s*.254,t-.305,z,.133,.064,d/rows+.04,0xffdb9d,7);
       if(l>0){
         band(b,q,u-s*.281,y+.61,z,.084,.784,d/rows+.01,0x7392a4,6);
         band(b,q,u-s*.281,y+1.014,z,.128,.083,d/rows+.019,0x67554d,4)
       }
     }
     for(let j=0;j<4;j++){
       const span=j%2?d:w,N=round(span/4.16),f=face(b,j),len=span/N;
       for(let i=0;i<N;i++){
         const u=(i+.5-N*.5)*len;
         const entrance=l===0&&(i===floor(N/2)||!A&&j%2===1&&(i===1||i===N-2));
         if(entrance){
            const a=f.put(0,'lintel',u,t-.257,.309,len+.321,.372,1.837,slate,4);
            f.add(a,u,t-.443,.859,len+.447,.045,.122,top,7);
            if(j===3||j===0)f.sign(1,u,t+.352,.282,len+.264,.953,A?128:129);
            for(let s of [-1,1])f.put(0,'core',u+s*(len*.5-.238),mid,-.625,.323,b.step,.351,0x3b444d,4);
            continue
         }
         const display=A&&(j===3&&i===2||j===0&&i===1)&&l>0&&l<n-1;
         const glass=(i===0||i===N-1)&&j%2===0||!A&&j===3&&i===N-3;
         const inset=l===0?-.546:0;
         const o=f.put(l,'wall',u,mid,inset-.161,len+.024,b.step-.018,.328,l===0?0xc8d3d1:display?0x637c89:0xffffff,l===0?6:glass?65:display?64:144);
         if(l===0){
            f.add(o,u,.246,-.449,len,.492,.227,0x25292d,49);
            f.add(o,u,t-.425,-.289,len,.659,.432,0x32343d,4);
            f.add(o,u,t-.862,-.29,len-.033,.083,.33,top,7);
            f.add(o,u-len*.5+.079,mid,-.41,.174,b.step,.295,ink,4);
            if(i%2)f.add(o,u,mid+.59,-.29,len*.744,.686,.121,0xffffff,i===1?126:127);
         }else{
            if(l===1)f.add(o,u,y+.095,.034,len+.108,.186,.224,0xece1d1,4);
            if(last){
               f.add(o,u,t-.063,-.005,len+.039,.222,.278,0xd9d4c8,5);
               f.add(o,u,t+.524,-.412,len+.054,1.014,.607,0x2a333b,58);
               f.add(o,u,t+1.066,-.396,len+.072,.113,.632,0x39434b,4)
            }
            if((i===0&&j%2===0)||(j%2===1&&i===N-1))f.add(o,u+len*.5-.178,mid,.106,.341,b.step+.019,.265,ink,4);
            if(display||glass){
               f.add(o,u,mid,.116,len,.069,.256,0xa6b4ba,4);
               f.add(o,u,mid-.912,.126,len,.066,.256,0x8f9ea1,4)
            }
         }
       }
     }
   }
   // Keep the centre line of the ground floor clear for a route through the shopping halls.
   for(let i=0;i<(A?2:5);i++){
      let x=i%2?1.802:-1.802,z=(i-(A?.5:2))*(A?5.303:5.14)+(i===2?1.974:0);
      const counter=blockAt(b,0,'wallInner',x,.504,z,.898,1.008,2.365,0x6f5542,51);
      band(b,counter,x,1.07,z,1.03,.151,2.479,0xe5d9bf,48);
      band(b,counter,x,1.349,z-.683,.343,.527,.589,0x516b7b,6);
      band(b,counter,x,1.211,z+.551,.624,.189,.721,i%2?0xd9935b:0xd3bd69,5)
   }
   const west=face(b,3),south=face(b,0);
   if(A){
     // One large street-facing LED canvas. Its dark surround and dotted panorama share a breakable panel.
     const o=west.put(2,'wall',2.109,7.429,.232,6.698,5.706,.255,0x222e3a,4);
     west.add(o,2.109,7.427,.397,6.519,5.545,.131,0xffffff,147);
     west.add(o,2.109,4.547,.297,6.821,.133,.289,0x374350,4);
     const p=south.put(2,'wall',-.045,7.18,.231,3.738,5.981,.31,0x242937,4);
     south.add(p,-.045,7.175,.446,3.568,5.719,.122,0xffffff,147);
     west.sign(n-1,-3.571,H-.884,.309,5.193,1.145,128,0x7b3841);
     south.sign(n-1,0,H-.741,.318,5.649,1.126,128);
     skylight(b,0,.571,2.832,10.55);
     airRoom(b,n-1,-4.506,-4.875,H+.129,1.641,2.739);
     airRoom(b,n-1,4.531,-4.875,H+.129,1.618,2.706)
   }else{
     for(let k of [-1,0,1]){
       skylight(b,0,k*10.314,2.78,9.747);
       airRoom(b,n-1,4.371,k*10.234,H+.173,1.846,3.327)
     }
     west.sign(n-1,-11.863,H-.76,.284,7.022,1.397,129,0x782f36);
     west.sign(n-1,10.737,H-.859,.27,6.731,1.352,129,0x782f36);
     for(let j of [0,2])face(b,j).sign(n-1,0,H-.718,.251,6.224,1.168,129);
     const pavilion=plot('远大 B 馆 · 北庭',1039,901,7.5,4.342,3.896,1);
     const roof=horizontalSlab(pavilion,1,3.765,7.694,4.522,0x45515c,49,8,.266);
     band(pavilion,roof,0,3.872,.161,6.464,.121,3.499,0x9fc4d5,6);
     for(let s of [-1,1])for(let t of [-1,1])blockAt(pavilion,0,'core',s*3.357,1.832,t*1.761,.354,3.671,.334,slate,4);
     sideBoard(pavilion,2,3.151,5.426,.938,143,.137)
   }
   return b
 }


 function officePlaza(){
    // The louvred low-rise steps back at the plaza. Keep the Huafu Avenue frontage open.
    for(let type of [0,1]){
       const w=type?10.364:18.417,d=type?8.087:7.274,H=type?7.82:9.741,n=3;
       const b=plot(type?'蓝润置地广场 · 西庭':'蓝润置地广场 · 商业街',type?764:841,type?1087:1083,w,d,H,n);
       b.tex=74;b.frame=ash;
       for(let l=0;l<n;l++){
          let y=b.step*l,mid=y+b.step*.5,t=y+b.step,last=l===n-1;
          horizontalSlab(b,last?n:l+1,t-.097,w+(last?.75:.02),d+(last?.819:.034),last?0xaab9c1:slate,49,7.1,.201);
          for(let s of [-1,1])for(let k of [-1,0,1])blockAt(b,l,'core',k*w*.356,mid,s*d*.253,.397,b.step,.427,0xbac6cb,48);
          for(let j=0;j<4;j++){
             const span=j%2?d:w,N=max(2,round(span/3.58)),len=span/N,f=face(b,j);
             for(let i=0;i<N;i++){
                const q=(i+.5-N*.5)*len;
                if(!l&&i===floor(N*.5)){
                   const end=f.put(0,'lintel',q,t-.265,.172,len+.324,.243,1.429,slate,4);
                   f.add(end,q,t-.388,.872,len+.422,.085,.107,top,7);
                   if(j%2===0)f.sign(1,q,t+.198,.261,len+.305,.924,131);
                   continue
                }
                const steel=j===2||j===1;
                let bay=steel&&l===1&&i!==floor(N/2);
                const o=f.put(l,'wall',q,mid,l===0?-.451:-.124,len+.015,b.step-.01,.25,l===0?0xc0d2d9:bay?0xe6d7c7:0xbecfdf,l===0?6:bay?144:66);
                if(!l){
                   f.add(o,q,t-.512,-.198,len,.857,.391,ink,4);
                   if(steel)f.add(o,q,t-.571,.005,len*.879,.596,.053,0xffffff,i===0?126:127);
                   f.add(o,q-len*.5+.078,mid,-.301,.17,b.step,.137,slate,4)
                }else if(steel){
                   f.add(o,q,y+.081,.172,len+.017,.216,.314,ink,4);
                   if(l===1){
                      if(i===0||i===N-1){
                         f.add(o,q,mid,.11,len-.061,b.step-.294,.212,ink,4);
                         f.add(o,q,mid,.243,len-.236,b.step-.487,.084,0xffffff,type?132:i?147:131)
                      }else for(let u of [-.32,0,.32])f.add(o,q+u*len,mid,.184,.211,b.step,.397,0x745e48,4)
                   }else{
                      for(let p=-3;p<=3;p++)f.add(o,q,mid+p*b.step*.129,.209,len+.022,.095,.389,0xc2cbd1,4);
                      f.add(o,q,t+.024,.458,len+.041,.188,1.211,slate,4);
                      f.add(o,q,t+.043,1.086,len+.043,.122,.138,0xadbbc2,4)
                   }
                }
             }
          }
       }
       sideBoard(b,2,H+.41,type?5.148:8.215,.909,131,.617);
       airRoom(b,n-1,w*.215,.775,H+.095,2.961,2.394);
       if(!type)airRoom(b,n-1,-w*.253,.775,H+.095,2.961,2.394)
    }
    for(let [no,u,v,w,d,h] of [[2,797,1126,9.262,6.577,31.352],[3,751,1126,6.053,6.361,29.11],[4,708,1101,7.871,11.842,27.814]]){
       const b=towerAt(...map(u,v),w,d,h,no===4?69:68,'蓝润置地广场 · T'+no,{rot:northAngle,step:h/9,frame:no===3?0xeadcc6:0xd9dfdd,roof:false,detail:1,kind:'south'});
       for(let l=0;l<b.levels;l++)for(let j of [0,2]){
          const f=face(b,j),t=b.step*(l+.5);
          for(let s of [-1,1]){
            const q=s*(w*.5-.377);
            f.put(l,'trim',q,t,.039,.298,b.step+.007,.216,0xcfc5ae,4)
          }
       }
       airRoom(b,b.levels-1,-.846,0,h+.233,2.988,2.962);
       if(no===4)sideBoard(b,2,h-1.014,4.384,1.213,132,.491)
    }
    panel(...map(786,1073),PI-.199,1.69,137,1.719,slate);
    for(let [x,z] of [[724,1076],[733,1086],[734,1101],[731,1136],[793,1084],[793,1095],[832,1115],[831,1129],[884,1124]]){
       ashTree(...map(x,z),x%3===0,.874)
    }
 }
 // The riverside group has a stepped skyline, pale vertical blades and deep blue balcony bands.
 function riverside(){
   const beds=[
     [1450,415,6.461,4.66,32.794,.071],[1492,398,6.386,4.467,36.02,-.019],
     [1533,402,6.223,4.413,35.733,-.042],[1575,430,6.493,4.534,36.659,-.083],
     [1617,450,6.391,4.377,33.204,-.119],[1470,447,6.674,4.443,31.045,.012],
     [1511,437,6.696,4.353,32.381,-.114],[1552,460,6.206,4.178,31.9,-.137]
   ];
   for(let i=0;i<beds.length;i++){
      let [u,v,w,d,h,angle]=beds[i],n=i===1||i===2||i===3?10:9;
      const b=plot('远大海湾云锦一期 · '+(i+1),u,v,w,d,h,n,angle);
      b.tex=146;b.frame=pearl;
      for(let l=0;l<n;l++){
         const last=l===n-1,H=b.step,y=l*H,mid=y+H*.5,t=y+H;
         let slab=blockAt(b,last?n:l+1,'floor',0,t-.082,0,w+.163,.183,d+.32,0xd8e0e0,48);
         if(last)band(b,slab,0,h+.211,0,w-.263,.467,d-.296,0xbfcacc,49);
         for(let s of [-1,1])blockAt(b,l,'core',s*1.556,mid,0,.364,H,.326,0xdcdbd5,48);
         for(let j=0;j<4;j++){
            const f=face(b,j),front=j%2===0,span=front?w:d;
            if(!l){
               if(front){
                  for(let s of [-1,1]){
                     const u=s*(w*.5-.951),o=f.put(0,'wall',u,mid,-.254,1.917,H,.314,0x96a8a9,6);
                     f.add(o,u,.378,-.061,1.921,.748,.172,0x756960,49);
                     f.add(o,u+s*.114,mid,-.051,.101,H,.134,0x3a4449,4);
                     f.add(o,u-s*.85,mid,-.073,.221,H,.208,0xc3baa7,48);
                     f.add(o,u,H-.782,-.079,1.917,.138,.182,slate,4)
                  }
                  const shade=f.put(0,'lintel',0,H-.412,.173,w+.296,.201,.925,ink,4);
                  f.add(shade,0,H-.37,.679,w+.324,.095,.08,top,7);
                  if(j===2&&(i===1||i===3))f.sign(1,0,H+.367,.262,4.651,1.08,133,0x294149)
               }else f.put(0,'wall',0,mid,-.35,d,H-.1,.311,0x91adba,6);
               continue
            }
            if(front){
               const s=(j===0?1:-1)*(i%2===0?1:-1);
               const tone=[0xe8f6f7,0xf2f9fb,0xf8f8f1,0xe4efea,0xf5efea][i%5];
               for(let q of [-1,1]){
                  const a=q*w*.247;
                  const o=f.put(l,'wall',a,mid,-.129,w*.5+.026,H-.021,.255,tone,146);
                  f.add(o,a+q*(w*.25-.278),mid,.074,.399,H+.012,.233,0xdcdfdf,4);
                  if(q===s){
                    f.add(o,q*.213,mid,.106,.326,H,.268,0xebece7,4);
                    if(l%3===0||i%3===0)f.add(o,q*.546,mid,.105,.147,H,.265,0xc5d3d7,4);
                    // Asymmetric balcony returns and silver vertical blades are visible from the bridge.
                    if(j===2){
                       const edge=abs(q*w*.248);
                       f.add(o,q*(edge+.077),y+H*.486,.114,w*.475,.112,.268,0xe5e8e6,4);
                       if(i%3!==2)f.add(o,q*(w*.5-.578),mid,.154,.142,H+.02,.273,0xafc1c9,5)
                    }
                  }
                  if(last)f.add(o,a,h+.289,.016,w*.5+.168,.633,.316,pearl,4);
               }
            }else{
               let o=f.put(l,'wall',0,mid,-.148,d+.016,H-.015,.282,0xc7dcdf,146);
               f.add(o,.078,mid,.122,d*.247,H+.011,.204,0xe9ebe7,49);
               f.add(o,-.574,mid,.142,.147,H,.277,0xa0abad,4)
            }
         }
      }
      airRoom(b,n-1,.287,-.097,h+.397,2.517,1.615);
      const e=face(b,2);
      for(let side of [-1,1]){
         let cap=e.put(n-1,'trim',side*(w*.5-.34),h+.641,-.15,.317,1.303,.441,0xcfdadf,4);
         e.add(cap,side*(w*.5-.33),h+1.211,-.869,.358,.152,1.953,0xe3e2dd,4)
      }
   }
   const h=4.293,club=plot('远大海湾云锦 · 蓝钻会所',1508,468,9.165,4.392,h,1,-.181);
   club.tex=65;
   const roof=blockAt(club,1,'floor',0,h-.092,0,9.741,.238,4.938,pearl,49);
   band(club,roof,0,h+.106,0,8.918,.191,4.172,0x6d9965,52);
   for(let j=0;j<4;j++){
      let span=j%2?club.d:club.w,N=j%2?2:3;const f=face(club,j);
      for(let k=0;k<N;k++){
        let q=(k+.5-N*.5)*span/N;
        if(j%2===0&&k===1){
           const a=f.put(0,'lintel',q,h-.682,.238,3.149,.201,1.169,slate,4);
           f.add(a,q,h-.721,.841,3.17,.128,.121,0xe9c77d,7);
           continue
        }
        const o=f.put(0,'wall',q,h*.5,-.192,span/N+.034,h-.037,.34,0xc7e4de,65);
        if(j%2===0)f.add(o,q,h*.5,.061,.115,h*1.18,.155,pearl,4,0,k?-.491:.491)
      }
   }
   sideBoard(club,0,3.842,4.146,.787,142,.276);
   panel(...map(1541,481),-.435,2.471,133,1.628,blue);
   for(let [x,z] of [[1430,438],[1440,444],[1470,419],[1492,420],[1490,437],[1521,420],[1540,431],[1554,439],[1567,449],[1597,453],[1594,465],[1628,477]]){
      const [sx,sz]=map(x,z);
      if(!obAt(sx,.05,sz,.559,3.71))ashTree(sx,sz,x%3===1,.864)
   }
 }


 function westHomes(){
    // White walk-ups, brick plinths and projecting glazed winter gardens at the bend of the river.
    const pts=[[582,894,8.675],[648,903,10.273],[719,899,10.558],[582,930,8.667],[646,939,10.971],[715,940,9.79],
      [572,968,8.226],[638,974,10.591],[711,976,9.218],[577,998,9.447],[642,997,10.715],[716,997,9.704]];
    for(let i=0;i<pts.length;i++){
       let [u,v,w]=pts[i],d=3.866,h=6.629+(i%4)*.273;
       let b=plot('左岸花都',u,v,w,d,h,2,northAngle-.038+(i%3)*.043);
       b.tex=69;b.frame=pearl;
       for(let l=0;l<2;l++){
          let t=b.step*(l+1),y=b.step*l,mid=y+b.step*.5;
          let top=blockAt(b,l+1,'floor',0,t-.114,0,w+.234,.224,d+.247,l?0x8a8277:0xe8e1d5,48);
          if(l){
             band(b,top,0,t+.176,0,w-.36,.363,d-.439,0x706962,49);
             band(b,top,-w*.207,t+.493,0,1.662,.56,1.787,0xada498,48)
          }
          for(let j=0;j<4;j++){
             let f=face(b,j),N=j%2?1:3,len=(j%2?d:w)/N;
             for(let k=0;k<N;k++){
                let q=len*(k+.5-N*.5);
                if(!l&&k===1&&j%2===0){
                   let p=f.put(0,'lintel',0,b.step-.447,.067,len+.128,.725,.727,0x62564f,49);
                   f.add(p,0,b.step-.841,.417,len*.664,.071,.191,0xffe0a6,7);
                   for(let s of [-1,1])f.put(0,'core',s*(len*.5-.24),mid,0,.342,b.step,.357,0x8d755c,48);
                   continue
                }
                const o=f.put(l,'wall',q,mid,-.137,len+.017,b.step-.041,.264,j%2?0xe1d2bf:0xfffffa,j%2?48:69);
                if(!l)f.add(o,q,.472,.017,len,.936,.103,0x6d5b50,48);
                if(j===0&&k!==1){
                   f.add(o,q,mid+.114,.236,len*.451,b.step-.383,.496,0xc3d2cf,64);
                   f.add(o,q-len*.327,mid,.081,len*.203,b.step,.224,0xe2d8c4,48);
                   f.add(o,q,t-.184,.208,len*.487,.217,.583,0xe9e4d9,48)
                }
             }
          }
       }
       if((i%3)!==2)ashTree(...map(u+27,v+6),i%4===0,.874)
    }
    panel(...map(749,995),.391,1.971,134);
    for(let [i,u,v,w,d,h] of [[1,805,918,6.432,5.367,23.783],[2,844,914,6.619,5.296,24.604],[3,876,934,6.003,5.927,23.742],[4,840,966,6.096,5.442,22.607],[5,794,976,6.436,6.499,20.916]]){
       let b=towerAt(...map(u,v),w,d,h,69,'景茂城果 '+i+' 栋',{step:h/8,rot:northAngle,detail:1,roof:false,kind:'south',frame:0xc8bda8,tint:0xd9d7d5});
       for(let l=0;l<b.levels;l++){
          const q=face(b,i===3?1:0);
          q.put(l,'trim',-w*.269,b.step*(l+.5),.139,1.291,b.step,.282,0x6c685f,69);
          if(l===0){
             q.put(0,'trim',0,b.step*.892,.383,w-.062,.164,.823,0xbbac94,4);
             if(i===3||i===4)q.sign(1,.01,b.step+1.038,.381,3.688,1.014,135)
          }
          for(let j of [0,2]){
             const f=face(b,j),s=(i%2?1:-1)*(j===0?1:-1),mid=b.step*(l+.5);
             const p=f.put(l,'trim',s*w*.424,mid,.027,.472,b.step+.01,.335,0xddd4c1,48);
             if(j===2||i%2===0){
                f.add(p,s*w*.264,mid,.091,w*.185,b.step+.013,.288,0x767369,69);
                f.add(p,s*w*.264,mid+.293,.247,w*.184,.122,.139,0x8a7c69,4)
             }
          }
       }
       airRoom(b,b.levels-1,.223,.671,h+.219,2.026,2.436)
    }
    panel(...map(826,995),.139,2.299,135);
    // A modest inward-facing reading court, set back from the through road.
    for(let j=0;j<3;j++){
       const east=j===1,w=j===0?12.785:3.611,d=j===0?3.813:8.432;
       const b=plot(j===0?'璞锦书院':'书院 · 边廊',j===0?636:east?657:615,j===0?1084:1116,w,d,4.015,1);
       b.tex=71;b.frame=0x8c5a45;
       const roof=blockAt(b,1,'floor',0,b.H-.109,0,w+.41,.216,d+.401,0x554940,49);
       for(let s of [-1,1]){
          if(!j)band(b,roof,0,b.H+.344,s*d*.297,w+1.101,.289,d*.683,0x39424a,58,0,s*.276,0,3,1);
          else band(b,roof,s*w*.287,b.H+.332,0,w*.69,.289,d+1.115,0x39424a,58,0,0,-s*.276,1,3)
       }
       band(b,roof,0,b.H+.783,0,!j?w+1.04:.253,.248,!j?.253:d+1.018,0x575a56,4);
       for(let f=0;f<4;f++){
          let p=face(b,f),span=f%2?d:w,N=max(1,round(span/2.612)),len=span/N;
          for(let k=0;k<N;k++){
             let q=(k+.5-N*.5)*len;
             p.put(0,'core',q-len*.5+.117,b.H*.5,-.037,.251,b.H,.239,0x7e4530,51);
             if(N>1&&k===floor(N*.5)||N===1&&j!==0)continue;
             let wall=p.put(0,'wall',q,b.H*.469,-.267,len,.92*b.H,.148,0xae9278,6);
             p.add(wall,q,.512,-.178,len,1.019,.136,0x9e7758,48);
             p.add(wall,q,2.712,-.107,len,.126,.146,0x6e432c,51);
             p.add(wall,q,1.913,-.217,.086,3.671,.091,0x643c25,51)
          }
       }
       if(j===0)sideBoard(b,0,3.339,4.427,.936,136,.238)
    }
    for(let [x,z] of [[557,1067],[563,1083],[561,1099],[563,1111],[557,1134],[638,1128],[636,1104],[654,1086],[676,1097],[674,1132],[694,1156],[723,1166],[783,1151],[858,1155],[866,1151],[875,1153],[822,943],[840,944],[774,947],[765,978],[763,921],[667,958],[590,948]]){
       const p=map(x,z);if(!obAt(p[0],0,p[1],.807,3.7))ashTree(...p,x%2===0,.81+(x%3)*.136)
    }
    flowers(...map(635,1117),3.41,1.257,northAngle,0xf08c6e);
    flowers(...map(818,950),2.614,1.323,-.197,0xe6a546)
 }
 function metro(u,v,id,ang){
    const b=plot('华府大道站 · '+(id===140?'C2':'A'),u,v,2.626,3.774,2.684,1,ang);
    const q=blockAt(b,1,'floor',0,2.582,0,2.716,.173,3.945,0x9ac1cd,6);
    for(let s of [-1,1]){
       band(b,q,1.313*s,2.582,0,.165,.221,4.303,slate,4);
       for(let t of [-1,1])blockAt(b,0,'core',s*1.216,1.276,t*1.654,.137,2.57,.137,slate,4);
       let p=blockAt(b,0,'wall',s*1.182,.461,0,.192,.94,3.449,0x858f98,49);
       band(b,p,s*1.192,1.695,0,.063,1.522,3.258,0x91adb6,6);
       band(b,p,s*1.132,1.036,0,.076,.083,3.307,0xc6ced4,5)
    }
    for(let k of [-1,0,1])band(b,q,0,2.59,k*.929,2.642,.211,.077,slate,4);
    for(let j of [0,2])sideBoard(b,j,2.348,2.691,.597,id,.083)
 }
 function plantMall(){
    metro(1004,1093,140,northAngle+.056);
    metro(893,1076,141,northAngle-.048);
    const walk=[
      [990,673],[990,690],[991,705],[990,719],[994,787],[999,799],
      [997,937],[997,960],[998,980],[998,1017],[998,1033],[998,1051],
      [1075,954],[1077,988],[1075,1032],[1077,1067],[895,1099],[894,1124]
    ];
    for(let [u,v] of walk){
       const [x,z]=map(u,v);
       if(!obAt(x,.04,z,.494,3.39))ashTree(x,z,(v%3===0),.73+(v%5)*.071)
    }
    for(let [u,v] of [[990,740],[991,769],[1021,795],[995,949],[996,974],[998,1029],[998,1044],[825,1064],[864,1063]]){
       let x=map(u,v);flowers(...x,1.981,.678,u>945?HPI+northAngle:northAngle,0xde8154)
    }
    panel(...map(1007,808),.563,2.555,143,1.526);
    panel(...map(1001,925),PI+.278,2.413,129,1.531)
 }

 footbridge();
 highRise(true);highRise(false);
 podium(true);podium(false);officePlaza();riverside();westHomes();plantMall();
 seed=saved
}

