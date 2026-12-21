 // Phoenix arcade: the inner eave is a shallow arch over a continuous public
 // promenade. Its curve shares endpoints between halls and clears both ring roads.
 function arcade(b,i){
   const n=7,m=5;
   for(let j=0;j<n;j++){
     const a=first+dt*(i+(j+.5)/n),start=Ra(a),end=Ri(a)+2.13;
     const y=t=>9.48+4.78*sin(t*PI);
     for(let k=0;k<m;k++){
       const r0=mix(start,end,k/m),r1=mix(start,end,(k+1)/m),r=(r0+r1)*.5;
       const pitch=atan2(y((k+1)/m)-y(k/m),(r1-r0)*scale);
       const w=2*Math.tan(dt/(n*2))*r1*scale+.151,d=(r1-r0)*scale+.265;
       const h=(y(k/m)+y((k+1)/m))*.5;
       const q=frameAt(b,a,r),[x,z]=q.pair(0,0),[X,Z]=worldPair(b,x,z);
       const o=anchor(b,'floor',X,h,Z,w*abs(cos(a))+d*abs(sin(a)),.495,w*abs(sin(a))+d*abs(cos(a)),brass);
       q.edge(o,0,h,0,w,.428,d/cos(pitch),k===2?0xf4ddb1:0xf5d796,4,pitch);
       q.edge(o,-w*.5+.071,h-.327,0,.31,.456,d/cos(pitch)+.421,0xb69365,4,pitch);
       if(k===0||k===3)q.edge(o,0,h-.319,0,w-.829,.09,.24,ivory,7);
       if(k===0){
         q.edge(o,0,9.08,d*.5,w,1.274,.478,0xc1a375,4);
         q.edge(o,0,8.584,d*.5+.271,w,.262,.227,ivory,7)
       }
     }
     const t=a-.5*dt/n,post=frameAt(b,t,Ra(t)+1.448);
     const o=post.put(0,'core',0,4.388,0,.795,8.778,.795,0xbb9563,4,1,1,pillars);
     post.edge(o,0,.543,0,1.244,1.086,1.234,steel,48,0,0,1,1,pillars);
     for(let s of [-1,1])post.edge(o,s*1.047,7.26,0,.339,3.67,.413,ivory,4,0,-s*.621);
     post.edge(o,0,2.843,.419,.127,3.65,.153,gold,7);
     if(j===3){
        const q=frameAt(b,a,start-.274);
        q.mark(0,0,9.254,.112,7.519,3.401,365+i,ink);
        for(let s of [-1,1])q.edge(o,s*3.629,11.45,.094,.142,2.453,.193,brass,4)
     }else if(j===1||j===6){
        post.edge(o,1.231,6.672,0,2.672,.113,.127,ink,4);
        post.edge(o,1.429,4.578,.028,1.749,4.108,.044,(j===1?claret:0x0d6b86),4);
        post.edge(o,1.429,4.81,.073,1.551,.899,.04,0xffffff,j===1?365+i:94);
        post.edge(o,1.429,3.227,.062,1.718,.296,.073,gold,7)
     }
   }
 }
 function link(i){
   const a=first+dt*i,start=Ri(a)+1.16,end=start+123.14,r=(start+end)*.5;
   const b=site('新国际会展中心 · '+i+'-'+(i+1)+' 连馆',...proj(a,r),9.14,scale*(end-start),11.43,1,-a,'expoLink');
   for(let j=0;j<16;j++){
     const z=b.d*.5-(j+.5)*b.d/12,w=9.14+min(j,12)*.498;
     const o=blockAt(b,0,'floor',0,11.267,z,w,.416,b.d/12+.056,j%4<2?0x61737e:0xe8dfc9,j%4<2?5:4);
     band(b,o,0,11.538,z,w*.595,.164,b.d/12-.245,j%4<2?0x376078:pearl,j%4<2?6:4);
     band(b,o,0,10.851,z,w,.468,.293,steel,4);
     for(let s of [-1,1]){
       const x=s*(3.47+.158*min(10,j));
       if(j%2===0)blockAt(b,0,'core',x,5.572,z,.478,11.143,.535,pearl,48);
       if(j<12&&!(j===4||j===5||j===10||j===11)){
         const h0=j===6||j===9?4.89:0;
         const g=blockAt(b,0,'wall',x,5.527+h0*.5,z,b.d/12+.069,11.06-h0,.366,chalk,66,s*HPI,1,.783);
         band(b,g,x,8.135,z,.529,.281,b.d/12+.054,ink,4)
       }
     }
   }
   for(let s of [-1,1]){
     const q=face(b,0,s*b.d*.5,s===1?0:PI);
     q.put(0,'wall',0,7.681,0,s===1?6.998:10.087,6.584,.629,pearl,66,1,.63);
     entry(q,s===1?6.913:9.83)
   }
 }
 function stalls(b,i){
   const badges=[112,104,103,127,126,94,112,127,104];
   for(let j=0;j<4;j++)for(let s of [-1,1]){
     const X=s*(14.1+j*2.084),Z=b.d*.5-23-j*26.4;
     const {put,edge}=face(b,X,Z,s<0?HPI:-HPI);
     const col=[0x077a83,0xc3453d,0x195985,0xd78833][(j+i+(s===1?0:1))%4];
     const o=put(0,'trim',0,1.927,-2.419,11.36,3.852,.49,col,4);
     edge(o,0,2.335,-2.159,5.363,1.871,.106,0xffffff,badges[i]);
     edge(o,0,4.239,.125,11.994,.712,5.816,chalk,4);
     edge(o,0,4.098,3.012,11.994,.46,.224,col,4);
     edge(o,0,3.858,2.734,11.861,.091,.244,ivory,7);
     for(let t of [-1,1]){
       const p=put(0,'trim',t*5.487,1.983,2.795,.341,3.958,.292,steel,4);
       edge(p,t*5.487,2.027,2.979,.144,3.66,.113,ivory,7);
       const d=put(0,'trim',t*2.881,.623,2.398,3.889,1.246,.911,col,4);
       edge(d,t*2.881,1.254,2.429,4.037,.145,1.104,ivory,4);
       edge(d,t*2.881,1.609,2.427,.831,.648,.185,ink,5);
       const A=t*2.881;
       edge(d,A,1.603,2.537,.72,.491,.04,0x509da4,7);
       if(i===0||i===6){
         for(let k=0;k<5;k++)edge(d,A+.838+k*.122,1.523,2.617,.121,.42+.045*(k%3),.348,[ink,claret,brass,pearl,chalk][k],4)
       }else if(i===5){
         for(let k=0;k<4;k++)edge(d,A+1.023+k*.136,1.53,2.453,.136,.804-k*.152,.377,k%2?0x41688a:chalk,4)
       }else if(i===3||i===7){
         for(let k=0;k<3;k++)edge(d,A-.985-k*.224,1.488,2.614,.193,.342,.181,k===1?claret:brass,4)
       }else{
          edge(d,A-.94,1.46,2.581,.297,.293,.298,chalk,4,0,0,1,1,pillars);
          edge(d,A-.94,1.611,2.581,.246,.013,.248,0x6d4335,4,0,0,1,1,pillars);
          edge(d,A-.954,1.326,2.59,.468,.035,.465,ivory,4,0,0,1,1,pillars)
       }
     }
   }
   // Suspended split diamond over the middle avenue. No interior support posts.
   for(let j=0;j<2;j++){
     const z=(j-.5)*77;
     const o=blockAt(b,0,'trim',0,10.019,z,10.888,4.394,.47,0xffffff,j?365+i:94);
     for(let s of [-1,1]){
       band(b,o,s*4.76,16.647,z,.053,8.77,.062,steel,4)
     }
     band(b,o,0,7.777,z,10.712,.142,.68,gold,7)
   }
 }
 function halls(){
   for(let i=0;i<9;i++){
     const a=first+dt*(i+.5),r=Ri(a),R=Ro(a);
     const b=site('新国际会展中心 · '+(i+1)+' 号馆',...proj(a,(r+R)*.5),2*half(a,R),(R-r)*scale,22.32,1,-a,'expo');
     roof(b,a,r,R);hangarEnd(b,a,r,true,i);hangarEnd(b,a,R,false,i);
     flank(b,a,r,R);arcade(b,i);stalls(b,i);
     if(i>0)link(i)
   }
 }
 // Pavement is part of the ordinary, destructible street surface. The lanes are
 // subsequently painted by the road pass. No transparent plane covers the water.
 const innerTrace=[[1667,407],[1775,448],[1841,502],[1860,549],[1864,620],[1822,697],[1767,749],[1689,778]];
 const outerTrace=[[1669,120],[1805,143],[1928,193],[2036,255],[2131,354],[2198,472],[2216,599],[2205,708],[2174,796],[2137,875],[2061,938],[1963,991],[1831,1039],[1690,1053]];
 function apronAt(a,trace=innerTrace){
   const u=sin(a),v=-cos(a);
   for(let i=1;i<trace.length;i++){
     const [x,z]=trace[i-1],[X,Z]=trace[i],dx=X-x,dz=Z-z;
     const den=dx*v-dz*u,off=((1720-x)*v-(611-z)*u)/den;
     if(off>=0&&off<=1)return hypot(x+off*dx-1720,z+off*dz-611)
   }
   return 153
 }
 function fan(g,color,inner,outer){
   g.beginPath();
   for(let j=0;j<=72;j++){
     const a=first+dt*j/8;g.lineTo(...arc(a,outer(a)))
   }
   for(let j=72;j>=0;j--){
     const a=first+dt*j/8;g.lineTo(...arc(a,inner(a)))
   }
   g.fillStyle=color;g.closePath();g.fill()
 }
 plantYard(42,1678,154,2207,1045,({g,radar})=>{
   g.translate(...P(0,0));g.scale(scale,scale);
   const flat=(c,x,y,w,d)=>{g.fillStyle=c;g.fillRect(x,y,w,d)};
   const stroke=(c,w,...points)=>{
     g.beginPath();for(let p of points)g.lineTo(...p);g.strokeStyle=c;g.lineWidth=w;g.stroke()
   };
   fan(g,radar?'#536569':'#8d9494',a=>apronAt(a)-1,a=>Ro(a)+16);
   fan(g,radar?'#727673':'#cbc5b6',a=>apronAt(a),a=>Ri(a)+1.25);
   if(radar)return;
   for(let i of [-13,-11,13,15])fan(g,'#968978',a=>Ra(a)+i,a=>Ra(a)+i+.86);
   fan(g,'#a68f78',a=>apronAt(a)+10,a=>apronAt(a)+13.64);
   fan(g,'#8a8985',a=>Ro(a)-10,a=>Ro(a)+9);
   for(let i=0;i<9;i++){
     const a=first+dt*(i+.5),r=Ri(a),R=Ro(a),w=half(a,r)/scale,W=half(a,R)/scale;
     for(let j=0;j<7;j++){
       const t=first+dt*(i+j/7);
       stroke(j===0?'#9f8b76':'#b5a995',j===0?.95:.33,arc(t,apronAt(t)+13.52),arc(t,Ri(t)+.94))
     }
     g.save();g.translate(...arc(a,r));g.rotate(a);
     const len=R-r,carrier=apronAt(a,outerTrace)-R;
     if(carrier>0){
        flat('#9f9f96',-10.56,-len-carrier,21.12,carrier+5.12);
        flat('#69747a',-7.91,-len-carrier,15.82,carrier+5.12);
        for(let t=4;t<carrier;t+=6.33)flat('#efe0bc',-.127,-len-t,.254,2.873);
        for(let t of [-7.51,7.51])flat('#e6daab',t,-len-carrier,.33,carrier+1)
     }
     g.beginPath();g.moveTo(-w,.324);g.lineTo(w,.324);g.lineTo(W,-len+3.44);g.lineTo(0,-len);
     g.lineTo(-W,-len+3.44);g.closePath();g.fillStyle='#999d9e';g.fill();
     flat('#8f3942',-3.73,-len+1.34,7.46,len+12.11);
     for(let s of [-1,1]){
       flat('#e8cfa1',s*3.68-.17,-len+1.34,.34,len+12.11);
       flat('#606b6e',s*11.67-.23,-len+1.34,.46,len-3.26);
       flat('#e8c57f',s*6.84-.26,-len-13.81,.52,13.91);
       for(let j=0;j<4;j++){
         const x=s*(14.1+j*2.084)/scale,y=-(23+j*26.4)/scale;
         flat('#c9c8c0',x-5.84,y-8.68,11.68,17.37);
         flat('#adad9c',x-3.99,y-7.51,7.98,15.04);
         flat('#7e8481',min(x,x+s*11.28),y-.236,11.28,.472)
       }
       for(let j=0;j<8;j++){
          const x=s*(12+j*5.21),d=7.32;
          flat('#ced2ca',x-.136,-len-d+x*x/(2*R),.272,d-.16)
       }
     }
     flat('#c6b19a',-5.411,11.972,10.822,Ra(a)>apronAt(a)+14?r-apronAt(a)-25.83:15);
     for(let k=0;k<3;k++)flat('#dfd1ac',-5.246,15.333+k*2.39,10.492,.59);
     g.restore()
   }
   stroke('#d7c7a6',4.021,[1684,422],[1732,425],[1806,466],[1850,506],[1878,559],[1875,622],[1838,692],[1789,751],[1748,773],[1696,789])
 },0);
