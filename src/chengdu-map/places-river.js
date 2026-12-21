 // Hipped roofs have separate curved eaves, ridge and swept corner ribs.
 function eave(x,z,w,d,y,rise,a=0){
   const s=Math.sin(a),c=Math.cos(a),tile=0x3a4147;
   const at=(u,v,h)=>[x+c*u-s*v,y+h,z+s*u+c*v];
   const ridge=Math.max(.18,d*.5-w*.366),pitch=w*.5,tip=d*.5;
   for(const side of [-1,1]){
     let prior;
     for(let band=0;band<=3;band++){
       const k=band/3,row=[];
       for(let i=-5;i<=5;i++){
         const t=i/5,u=k*pitch*side,v=t*(ridge+(tip-ridge)*k);
         const h=rise*((1-k)**1.53+Math.abs(t)**7*(.16+.32*k**4));
         const p=at(u,v,h);row.push(p);
         if(i>-5){
           const b=row[i+4];
           if(band===3)rod(b,p,.118,0xe7b773,light);
           if(prior)quad(prior[i+4],b,p,prior[i+5],tile,shingle)
         }
         if(prior&&Math.abs(i)===5)rod(prior[i+5],p,.146,0xe4b472,light)
       }
       prior=row
     }
     const edge=at(0,side*ridge,rise*1.16);
     rod(at(0,0,rise),edge,.218,0x796351,bronze);
     const end=at(0,side*(tip-.16),rise*.015);
     for(const f of [-1,1]){
       const corner=k=>at(f*pitch*k,side*(ridge+(tip-ridge)*k),rise*((1-k)**1.53+.16+.32*k**4));
       for(let k=0;k<3;k++)quad(corner(k/3),end,corner((k+1)/3),null,0x4d4c4c,shingle);
       const p=at(f*pitch,side*tip,rise*.48);
       rod(p,end,.1,0xe6bc70,light);
       rod(p,at(f*(pitch+.45),side*(tip+.33),rise*.765),.128,gold,light)
     }
   }
 }
 function gallery(z,len,w,lo,hi){
   block(0,z,w,len,lo,hi,0x56382d);
   for(const s of [-1,1]){
     const x=(w*.5+.06)*s;
     box(x,z,.11,len-.42,lo+.74,hi-.43,0x637782,15);
     box(x,z,.34,len+.19,hi-.3,hi,gold,light);
     for(let j=0;j<=Math.round(len/3);j++){
       const q=z-len*.5+j*len/Math.round(len/3);
       box(x,q,.41,.28,lo,hi,red);
       fine(()=>{
         box(x+s*.22,q,.16,.16,hi-.92,hi+.03,0xcc5742);
         drum(x+s*.74,q,hi-1.28,hi-.63,.224,.251,0xff8c40,light,6);
         box(x+s*.74,q,.095,.095,hi-.63,hi+.17,0x66313a)
       })
     }
   }
 }
 function anshun(){
   begin('安顺廊桥',104.0833943,30.6441708,33,108,.3078,20,360);
   mark(5,'安顺廊桥 · 锦江','安顺廊桥','沿两侧青石步道拾阶过江，回望三孔石拱、圆窗与重檐。',7,6,49,[86,12,10,0,7.6,0,52],.193);
   const bridge=0xa9a192,arch=0xcac2a8,edge=0x6e6960;
   const level=z=>Math.min(6.2,Math.max(.04,Math.min((46-Math.abs(z))*.33,4.02)+Math.max(0,27-Math.abs(z))*.29));
   const face=(z,y,s)=>[8.42*s,y,z];
   function span(a,b,loA,loB,hiA,hiB){
     for(const s of [-1,1])quad(face(a,loA,s),face(a,hiA,s),face(b,hiB,s),face(b,loB,s),bridge);
     quad(face(a,loA,-1),face(a,loA,1),face(b,loB,1),face(b,loB,-1),edge);
     hit(0,(a+b)*.5,16.8,b-a,Math.min(loA,loB),Math.max(hiA,hiB))
   }
   // The deck collider is stepped separately from the stone arch surfaces.
   for(const [mid,r,gain] of [[-29.6,10.1,5.45],[0,13,8.04],[29.6,10.1,5.45]]){
     const path=t=>[mid-r*Math.cos(t),-2.45+gain*Math.sin(t)];
     for(let i=0;i<20;i++){
       const [a,lo]=path(Math.PI*i/20),[b,hi]=path(Math.PI*(i+1)/20);
       span(a,b,lo,hi,level(a)-.27,level(b)-.27);
       for(const s of [-1,1]){
         rod(face(a,lo,s),face(b,hi,s),.216,arch,0);
         fine(()=>rod(face(a,lo-.177,s*1.018),face(b,hi-.177,s*1.018),.115,lamp,light))
       }
     }
   }
   for(const s of [-1,1]){
     // Open circular spandrels between the centre arch and the two side spans.
     const center=s*16.25,R=2.43,H=2.28;
     for(let i=0;i<14;i++){
       const u=Math.PI*i/14,v=Math.PI*(i+1)/14;
       const a=center-R*Math.cos(u),b=center-R*Math.cos(v),h=R*Math.sin(u),k=R*Math.sin(v);
       span(a,b,H+h,H+k,5.95,5.95);span(a,b,-2.45,-2.45,H-h,H-k);
       for(const f of [-1,1])for(const j of [-1,1]){
         rod(face(a,H+h*j,f),face(b,H+k*j,f),.114,arch)
       }
     }
     for(const d of [-1,1])block(0,center+2.84*d,16.83,.835,-2.46,5.93,bridge);
     block(0,41.23*s,16.72,3.08,-2.6,.92,bridge);
     block(0,48.95*s,16.88,6.32,-2.12,.085,stone,paver);
     for(let j=0;j<56;j++){
       const z=(j+.5)*46/56*s,top=level(z);
       block(0,z,16.86,46/56+.004,top-.5,top,j%2?0xb8afa0:0xb1a999);
       if(j%2===0)for(const f of [-1,1]){
         const x=f*8.22;
         block(x,z,.254,.248,top,top+1.28,stone);
         const next=z+s*92/56;
         rod([x,top+1.14,z],[x,level(next)+1.14,next],.117,cream);
         fine(()=>rod([x,top+.55,z],[x,level(next)+.55,next],.09,0xb4b2a6))
       }
     }
     for(const f of [-1,1]){
       const x=f*8.23;
       for(let j=0;j<8;j++){
         const z=j*5.75*s,Z=z+5.75*s;
         hit(x,(z+Z)/2,.24,5.75,level(Z)-.16,level(z)+1.03);
         rod([f*8.47,level(z)-.14,z],[f*8.47,level(Z)-.14,Z],.143,lamp,light)
       }
     }
     Avenue.segment(s<0?'a15203':'a15204',()=>{
       gallery(25.2*s,12,8.12,4,10.62);
       eave(0,25.2*s,11.2,14.3,10.57,3.1);
       gallery(35.63*s,8.68,7,2.23,7.86);
       eave(0,35.7*s,10.4,10.56,7.82,2.73)
       fine(()=>{
         box(0,s*40.02,5.28,.22,2.64,6.07,0x415361,15);
         for(let j=-3;j<=3;j++)box(j*.83,s*40.16,.112,.18,2.5,6.18,red);
         box(0,s*40.14,4.3,.26,6.24,7.54,0x283433);
         sign('安顺廊桥',0,6.89,s*40.28,3.76,.89,gold,s===1?0:Math.PI);
         for(const x of [-3,3]){
           drum(x,s*40.46,6.09,6.97,.361,.426,0xff652e,light,8);
           drum(x,s*40.46,6.97,7.92,.054,.054,0x492922,0,5)
         }
       })
     });
   }
   Avenue.segment('a15201',()=>{
     gallery(0,38.6,9,6.18,11.33);
     eave(0,0,12.74,41.2,11.29,3.84);
     gallery(0,30.73,8,12.57,16.28);
     eave(0,0,11.36,34.3,16.19,3.27);
     for(const s of [-1,1]){
       box(4.23*s,0,1.22,32,12.92,13.18,cream);
       box(4.89*s,0,.16,31.5,13.97,14.12,cream);
       for(let j=-7;j<=7;j++)box(4.89*s,2.22*j,.138,.13,13.15,14.19,stone)
     }
     box(5.06,0,.26,5.94,10.14,11.42,slate);
     sign('安顺廊桥',5.21,10.74,0,5.51,.97,gold,-Math.PI/2)
   });
 }
 function chongli(){
   begin('望江楼 · 崇丽阁',104.0911715,30.6327139,35,38,-.796,39,355);
   mark(6,'望江楼公园 · 崇丽阁','望江楼','临锦江的四层楼阁，下两层方檐，上两层八角攒尖。',15,-26,17,[-47,44,23,0,17,0,43],.38);
   Avenue.segment('a15202',()=>{
     block(0,0,16.6,16.6,0,1.46,stone);
     block(0,0,9.2,9.2,1.46,15.5,red);
     for(let j=0;j<2;j++){
       const y=1.46+7.9*j,m=6.86-j*.69;
       box(0,0,m*2+.37,m*2+.37,y,y+.42,0xb9ad92);
       for(let side=0;side<4;side++){
         const a=side*twice/4;
         for(const t of [-.97,-.34,.34]){
           const x=m*(Math.cos(a)-t*Math.sin(a)),z=m*(Math.sin(a)+t*Math.cos(a));
           drum(x,z,y,y+5.4,.31,.276,0xa6382a,0,8);
           fine(()=>drum(x,z,y+4.39,y+5.39,.39,.42,gold,light,8))
         }
         const p=pt(0,0,m,y,a);
         box(p[0],p[2],.176,m*2,y+1.34,y+1.49,gold,bronze,a);
         const q=pt(0,0,4.62,y,a);
         box(q[0],q[2],.112,7.6,y+1.44,y+4.18,glass,pane,a)
       }
       eave(0,0,m*2+3.28,m*2+3.28,y+5.31,2.84)
     }
     for(let j=0;j<2;j++){
       const y=17.16+j*7.63,r=4.77-j*.87;
       drum(0,0,y-1.77,y+5.39,r,r,0x894333,0,8);
       drum(0,0,y+1.3,y+4.2,r+.12,r+.12,glass,pane,8);
       diskHit(0,0,r,y-1.77,y+5.4);
       for(let i=0;i<8;i++){
         const a=i*twice/8,b=a+twice/8;
         const p=pt(0,0,r+.12,y,a),q=pt(0,0,r+.12,y+5.4,a);
         rod(p,q,.316,red,0,7);
         const A=pt(0,0,r+2.2,y+6.08,a),B=pt(0,0,r+2.2,y+6.08,b),
             V=pt(0,0,r+1.7,y+5.39,(a+b)/2),cap=[0,y+(j?10.99:8.2),0];
         quad(A,V,cap,null,slate,shingle);quad(V,B,cap,null,slate,shingle);
         rod(A,cap,.126,0xd6b181,bronze);rod(A,V,.119,lamp,light);rod(V,B,.119,lamp,light)
       }
     }
     drum(0,0,35.7,39,.63,.075,gold,bronze,8);
   });
   for(let i=-2;i<=2;i++)for(const s of [-1,1])tree(-13.48+i*2.23,s*(14.38+Math.sin(i)*1.75),7.5+(i*i%3),true)
 }
