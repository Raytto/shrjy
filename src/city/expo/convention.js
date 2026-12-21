 // Hotel and conference façades are measured from the long axes of the actual
 // wings. Pairs of hotel storeys share a structural layer and separate spandrels.
 function wing(name,x0,z0,x1,z1,d,H,n,mode='v',front=1){
   const w=hypot(x1-x0,z1-z0)*scale,a=atan2(z0-z1,x1-x0);
   const b=site(name,...P((x0+x1)/2,(z0+z1)/2),w,d,H,n,a,'expoHotel');
   const main=mode==='t',meeting=mode==='m',west=mode==='v';
   const gap=H/n;
   for(let l=0;l<n;l++){
     const y=gap*l;
     for(let s of [-1,1])blockAt(b,l,'core',s*w*.273,y+gap*.5,-s*d*.286,1.431,gap,1.295,steel,48);
     for(let j=0;j<4;j++){
       const r=j*HPI,W=j%2?d:w,B=j%2?w:d,dir=front===1?0:2;
       let N=ceil(W/13.619);
       if(j===dir||j===(2+dir)%4)N+=1-N%2;
       const span=W/N;
       const q=face(b,(B*.5-.22)*sin(r),(B*.5-.22)*cos(r),r);
       const {put,edge}=q;
       for(let k=0;k<N;k++){
         const x=(k+.5-N*.5)*span;
         const door=l===0&&j===dir&&k===(N-1)/2;
         const lift=door?4.381:0;
         const tile=!l?21:west?69:main?72:66,h=gap-lift,repeat=main?5:west?6:4;
         const o=put(l,'wall',x,y+(gap+lift)*.5,0,span+.026,h,.525,main?0xb5d1e3:meeting?0xb5dae9:0xc2d4e3,tile,!l?2:round(span/1.756)/repeat,!l?1:.5);
         edge(o,x,y+gap-.187,.19,span+.075,.381,.716,west?0x5e7f86:steel,4);
         if(!l||j%2===1||meeting)edge(o,x-span*.5+.103,y+gap*.5,.13,.256,gap,.672,meeting?steel:pearl,4);
         if(l&&j%2===0){
           edge(o,x,y+gap*.5-.036,.176,span+.021,west?.377:.204,.578,west?0xa4c1c2:main?0x7695ad:ink,4);
           if(main||west)edge(o,x,y+gap-.375,.43,span+.012,.108,.23,chalk,4)
         }
         if(door)entry(q,min(span-.42,11.12));
         if(main&&j%2===0&&k===(N-1)/2){
           const sx=-front*(j===0?1:-1)*w*.141;
           edge(o,sx,y+gap*.5,1.04,w*.149,gap,1.388,0x6694b0,375,0,0,1,1);
           for(let s of [-1,1])edge(o,sx+s*w*.073,y+gap*.5,1.748,.294,gap,.283,0xa6c3d2,4)
         }
         if(main&&j===dir&&k===N-2){
           const v=(l+.5)/n,m=1.04+v*15.37;
           const x=w*.341;
           edge(o,x,y+gap*.5,.742,m,gap+.08,.396,0x4685a9,6);
           for(let s of [-1,1])edge(o,x+s*m*.5,y+gap*.5,1.021,.37,gap+.151,.254,pearl,4,0,-s*atan2(7.685,H));
           if(l>0)edge(o,x,y+gap*.5,1.046,.118,gap,.149,0x76bbd1,4)
         }
         if(!l&&!door){
           edge(o,x,.322,.32,span+.023,.647,.479,ink,4);
           edge(o,x,4.833,.312,span+.029,.49,.57,0x6c716c,4);
           edge(o,x,4.641,.596,span+.034,.072,.101,gold,7)
         }
       }
     }
     const last=l===n-1;
     if(!l||last||l%2===0)horizontalSlab(b,l,y+gap-.085,w+.18,d+.084,last?0xa6b1b2:0xb4babc,48,last?12.931:19.11,.216)
   }
   for(let i=0;i<4;i++){
     const x=(i-1.5)*w*.172,z=(i%2-.5)*d*.288;
     const t=blockAt(b,n-1,'trim',x,H+1.554,z,w*.12,3.02,4.124,0xc6c7c2,375);
     band(b,t,x,H+3.1,z,w*.126,.312,4.416,steel,4)
   }
   if(west)for(let j of [1,-1]){
     const {put,edge}=face(b,0,j*d*.49,j>0?0:PI);
     const o=put(n-1,'trim',0,H+1.921,0,w,4.176,.817,0x739397,375,5,.5);
     edge(o,0,H+4.163,0,w+.221,.517,1.088,0x70c53e,7);
     edge(o,0,H+.357,.48,w+.189,.212,.768,0xa2eb61,7)
   }
   lounge(b,front,main?374:meeting&&w>70?356:meeting?374:0);
   return b
 }
 // Generic reception vignette at lobby height, with a clear approach on axis.
 function lounge(b,s,plate){
   const {put,edge}=face(b,0,s*b.d*.5,s>0?0:PI);
   const z=-min(16.297,b.d*.628);
   const desk=put(0,'trim',0,.617,z,7.271,1.234,1.113,0x906644,51);
   edge(desk,0,1.247,z,7.618,.128,1.36,ivory,4);
   edge(desk,0,1.116,z+.577,7.123,.068,.113,gold,7);
   for(let k of [-1,0,1]){
     edge(desk,2.491*k,1.551,z,.742,.462,.171,ink,5);
     edge(desk,2.491*k,1.356,z,.158,.251,.239,steel,4)
   }
   const wall=put(0,'trim',0,2.863,z-3.092,12.831,5.726,.442,0x665348,51);
   for(let k=0;k<15;k++){
      const x=(k-7)*.838;
      edge(wall,x,2.893,z-2.785,.177,5.493,.197,k%2?0xc39f71:0xa57649,4)
   }
   if(plate)edge(wall,0,3.773,z-2.572,8.219,1.613,.22,0xffffff,plate);
   for(let k of [-1,1]){
      const o=put(0,'trim',k*7.693,.364,-7.962,3.74,.728,1.271,0xae957a,51);
      edge(o,k*7.693,.967,-8.397,3.774,.816,.419,0x9f7359,51);
      edge(o,k*7.693,.806,-7.751,3.493,.22,.924,ivory,4);
      for(let e of [-1,1])edge(o,k*7.693+e*1.747,.859,-7.986,.308,.55,1.373,0x68513c,51);
      const t=put(0,'trim',k*7.729,.338,-5.972,1.434,.676,1.434,brass,4,1,1,pillars);
      edge(t,k*7.729,.731,-5.972,1.604,.146,1.604,ivory,4,0,0,1,1,pillars)
   }
   const top=put(0,'trim',0,6.037,-7.808,3.087,.432,3.087,brass,4,1,1,pillars);
   edge(top,0,6.104,-7.808,3.128,.129,3.111,gold,7,0,0,1,1,pillars);
   edge(top,0,(b.step+6.21)*.5,-7.808,.141,b.step-6.139,.141,brass,4);
   for(let i=0;i<12;i++){
      const a=i*TAU/12;
      edge(top,1.212*cos(a),5.49+.187*cos(a*3),-7.808+1.212*sin(a),.155,1.128-.372*cos(a*3),.137,ivory,7)
   }
   lamps.push({o:top,x:top.x,y:5.87,z:top.z})
 }
 function portico(q,w,d,y,sign,signW){
   const {put,edge,mark}=q;
   const n=ceil(w/6.8);
   for(let j=0;j<n;j++){
     const x=w*((j+.5)/n-.5);
     const p=put(0,'floor',x,y,d*.5,w/n+.078,.378,d,pearl,6);
     edge(p,x-w/(2*n),y-.24,d*.5,.208,.365,d,ink,4);
     edge(p,x,y-.127,d-.046,w/n+.084,.757,.471,steel,4);
     edge(p,x,y-.378,d+.173,w/n+.037,.104,.192,gold,7);
     edge(p,x,y-.306,d*.427,.283,.069,d*.782,ivory,7);
     if(j===0||j===n-1){
        const o=put(0,'core',x,y*.5,d-.774,.621,y,.612,pearl,48,1,1,pillars);
        edge(o,x,.449,d-.774,.827,.898,.834,ink,4,0,0,1,1,pillars)
     }
   }
   if(sign)mark(0,0,y+1.69,d-.116,signW,3.482,sign,ink)
 }
 function icTower(){
   const b=wing('世纪城天堂洲际大饭店',1354,193,1469,162,22.89,98.671,13,'t');
   const h=b.H,w=b.w,d=b.d;
   for(let s of [-1,1]){
     const q=face(b,0,d*.49*s,s===1?0:PI);
     const N=18;
     for(let j=0;j<N;j++){
       const x=((j+.5)/N-.5)*w*.896;
       const y=7.219+8.56*s*x/(w*.896);
       const o=q.put(12,'trim',x,h+.5*y,.124,w*.896/N+.083,y,.719,0x7992a2,375,.5,.54);
       q.edge(o,x,h+y,.074,w*.896/N+.048,.391,1.273,pearl,4,0,s*atan2(8.56,w*.896));
       q.edge(o,x,h+y-.247,.791,w*.896/N+.048,.136,.297,0xffcd73,7,0,s*atan2(8.56,w*.896))
     }
     q.mark(12,s*.196*w,h+3.733,.981,w*.438,6.586,374,ink)
   }
   portico(face(b,0,d*.5),34.21,10.981,5.091,374,22.641);
   return b
 }
 function chevrons(b,u0,u1,qty,y0,y1,glow){
    const {put,edge}=face(b,0,b.d*.5);
    const span=(u1-u0)/(qty*2),dy=y1-y0;
    for(let j=0;j<qty*2;j++){
       const x=u0+(j+.5)*span,s=j%2===0?1:-1;
       const r=s*atan2(span,dy);
       for(let l=0;l<b.levels;l++){
         const lo=max(y0,l*b.step),hi=min(y1,(l+1)*b.step);if(hi<=lo)continue;
         const mid=(hi+lo)*.5,h=hi-lo,dx=h*span/dy,xx=x+s*(.5*(y0+y1)-mid)*span/dy;
         const [X,Z]=worldPair(b,xx,b.d*.5+.713);
         const o=anchor(b,'trim',X,mid,Z,abs(b.co)*(dx+.581)+abs(b.si)*.812,h,abs(b.si)*(dx+.581)+abs(b.co)*.812,steel,l);
         edge(o,xx,mid,.64,.736,h/cos(r)+.075,.82,0x9cb6c8,4,0,r);
         edge(o,xx,mid,1.09,.239,h/cos(r)+.086,.133,glow,7,0,r)
       }
    }
 }
 function convention(){
    const b=wing('世纪城国际会议中心',1546,271,1546,137,51.84,31.292,4,'m');
    chevrons(b,-51.598,11.456,4,6.344,30.826,0x74bdfc);
    chevrons(b,33.367,52.798,1,6.344,30.826,0x82befb);
    const q=face(b,0,b.d*.5);
    portico(q,34.328,10.424,5.682,356,27.624);
    // Cantilevered round room and steel ribs, set toward the northern entrance.
    drum(b,1,22.407,b.d*.45,10.854,7.689,9.93,16,66,0xffc85c);
    drum(b,2,22.407,b.d*.45,10.872,17.621,10.186,16,66,0x9ed9ff);
    for(let s of [-1,1]){
      const x=s>0?10.957:-50.176;
      for(let l=0;l<4;l++){
         const o=q.put(l,'wall',x,(l+.5)*b.step,1.968,4.776,b.step,5.775,0x6897b1,66,.82,.5);
         q.edge(o,x-2.218,(l+.5)*b.step,4.83,.288,b.step,.34,steel,4);
         q.edge(o,x+2.209,(l+.5)*b.step,4.887,.236,b.step,.221,0x76baed,7)
      }
      const o=q.put(3,'trim',x,b.H+1.909,1.97,4.9,3.828,5.873,0x8ba7b3,375);
      q.edge(o,x,b.H+3.923,1.97,5.21,.241,6.121,pearl,4)
    }
    const f=face(b,0,-b.d*.5,PI);f.mark(1,0,13.727,.361,25.881,4.2,93);
    const winglet=wing('世纪城天堂洲际 · 宴会厅',1458,218,1515,209,24.083,25.264,3,'m');
    chevrons(winglet,-20.577,20.792,3,5.791,25.223,0xffce98);
    portico(face(winglet,0,winglet.d*.5),26.061,8.113,5.106,374,21.712);
    return b
 }
 function hotels(){
   icTower();convention();
   const b=wing('世纪城假日酒店 · 西楼',1459,376,1557,371,20.22,44.867,6,'v',-1);
   portico(face(b,0,-b.d*.5,PI),25.896,7.69,5.295);
   const e=wing('世纪城假日酒店 · 临湖翼',1554,368,1602,430,21.358,44.867,6,'v',-1);
   portico(face(e,0,-e.d*.5,PI),21.628,12.406,5.416);
   drum(e,0,0,-e.d*.6,8.027,5.887,4.22,15,66,0xf9c86a)
 }
