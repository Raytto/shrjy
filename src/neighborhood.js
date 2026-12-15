// NORTH BLOCK START
// Jinyue Road to Jincheng Avenue. Source pixels in survey 54, physical sizes in metres.
function northBlockSkin(id,g){
 if(id<432||id>439)return false;
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const poly=(c,...v)=>{g.beginPath();for(let i=0;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.closePath();g.fillStyle=c;g.fill()};
 const word=(s,x,y,w,h,c,wt=700)=>{
   g.save();g.font=wt+' 96px "Microsoft YaHei UI","Microsoft YaHei",Arial,sans-serif';
   g.translate(x,y);g.textAlign='center';g.textBaseline='middle';g.scale(w/max(1,g.measureText(s).width),h/96);
   g.fillStyle=c;g.fillText(s,0,0);g.restore()
 };
 g.save();g.clearRect(0,0,512,512);
 if(id===436||id===437){
   // Four bays by four floors. The transparent glazing accepts both reflected
   // daylight and the world's individually lit night-window pattern.
   const tower=id===436;
   for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      const x=i*128,y=j*128,k=(7*i+3*j+i*j)%9;
      const tint=tower?(k<4?'rgba(71,111,153,.61)':'rgba(97,135,173,.55)'):(k<3?'rgba(45,69,92,.65)':'rgba(66,99,128,.63)');
      rect(x,y,128,128,tint);
      if(tower){
         rect(x,y,128,6,'#526477');rect(x,y+6,128,3,'#b7c5d2');
         rect(x,y,9,128,'#596d81');rect(x+6,y,6,128,'#b3c4d3');
         rect(x+12,y+8,4,118,'#3f4f60');rect(x+60,y+10,6,118,'#8e9faf');
         rect(x+65,y+11,4,117,'#354855');rect(x+98,y,3,128,'#768ea4');
         rect(x+16,y+9,109,23,'rgba(35,60,94,.34)');
         if(k===2||k===6){
            rect(x+72,y+75,25,28,'#405268');rect(x+72,y+74,25,6,'#adbfca')
         }
         rect(x+15,y+121,114,7,'#667a8f')
      }else{
         rect(x,y,128,14,'#263e4c');rect(x,y+14,128,4,'#82939e');
         rect(x+5,y,5,128,'#71828d');rect(x+11,y,4,128,'#243944');
         rect(x+67,y+18,3,110,'#263e48');rect(x+70,y+18,2,110,'#91a4b0');
         rect(x+15,y+110,113,7,'#87969c');rect(x+18,y+119,110,6,'#445967');
         if(k===1||k===3||k===6){
            poly('#34516c',x+20,y+69,x+58,y+69,x+62,y+94,x+24,y+94);
            rect(x+22,y+93,42,5,'#b4bfc0')
         }
      }
   }
 }else if(id===438){
   // Faceted silver cassette panels. The three tiers have independent slopes.
   rect(0,0,512,512,'#93a0ac');
   for(let j=0;j<3;j++)for(let i=-1;i<3;i++){
      const H=512/3,W=256,x=W*i+(j%2)*128,y=j*H;
      poly((i+j)%2?'#cfd5d9':'#dce1e1',x+1,y+1,x+W-1,y+1,x+W*.5,y+H-2);
      poly((i+j)%2?'#c4cdd2':'#cfd6da',x+1,y+H-1,x-W*.5+2,y+H-1,x,y+3,x+W*.5-2,y+H-1)
   }
 }else{
    const [name,en,bg,ink,edge]=({
       432:['成都高新孵化园','CHENGDU   HI-TECH   INCUBATOR','#1d4144','#f7ead1','#d9b07c'],
       433:['大魔方  招商花园城','THE   MAGIC      /      GARDEN  CITY','#34253c','#fff7e8','#ffab8c'],
       434:['中国太平金融大厦','CHINA   TAIPING','#173748','#f1fcff','#6ed5d8'],
       435:['国创中心','N I C      /      CHENGDU','#273a4c','#fbf9f3','#b2d4ec'],
       439:['拉德方斯','LA   DÉFENSE','#233244','#faf8ee','#ecc890']
    })[id];
    rect(0,0,512,512,bg);rect(17,445,478,10,edge);rect(17,48,478,6,edge);
    word(name,256,185,id===439?361:445,187,ink,800);
    word(en,256,356,en.length>20?427:341,71,edge,640)
 }
 g.restore();return true
}
// East-west lake edges stop before both crossing paths. Register once before
// initTerrain so the navigation mask, map brush and physical water agree on reset.
const JinYueLakes=(()=>{
 const basins=[];
 function inlet(rows){
   const L=[],R=[],p=[],banks=[[],[]];
   for(let i=1;i<rows.length;i++){
     const [u,a,b]=rows[i-1],[U,A,B]=rows[i],n=max(1,ceil((U-u)/5));
     for(let j=i===1?0:1;j<=n;j++){
        const t=j/n,x=mix(u,U,t),v=mix(a,A,t),V=mix(b,B,t);
        L.push(gp(54,x,v));R.push(gp(54,x,V));p.push([...gp(54,x,(v+V)*.5),(V-v)*refPoints[54][2]]);
        banks[0].push(gp(54,x,v-6));banks[1].push(gp(54,x,V+5.5))
     }
   }
   const q={p,L,R,banks,planted:true,outline:L.concat(R.slice().reverse()),sheet:null};basins.push(q);riverRows.push(q)
 }
 inlet([[501,221,231],[508,217,241],[522,215,257],[532,215,275],[556,214,273],[586,219,271],[616,236,270],[642,245,269],[660,244,269],[675,241,265]]);
 inlet([[710,236,260],[726,230,267],[757,219,266],[773,217,263],[779,219,256]]);
 inlet([[795,216,257],[806,220,265],[841,231,266],[870,234,267],[906,230,266],[954,213,264],[991,215,265],[1020,221,266],[1055,213,263],[1062,216,253]]);
 function water(){
    for(let b of basins){
       if(b.sheet)continue;
       const n=13,m=b.p.length,r=waterGrid(n,m);
       for(let i=0;i<m;i++)for(let j=0;j<n;j++){
          const [x,z,w]=b.p[i],k=i*n+j,edge=i===0||i===m-1||j===0||j===n-1;
          r.pos.setXYZ(k,x+(i===0?-1.28:i===m-1?1.28:0),channelLevel(z)+.019*sin(i*.478+j*.501),z+(w+4.62)*(.5-j/(n-1)));
          r.aux.setXYZ(k,2.018,edge?.799:.062,10.21)
       }
       r.pos.needsUpdate=r.aux.needsUpdate=true;r.g.computeBoundingSphere();r.m.frustumCulled=true;
       b.sheet=r;riverSheets.push(r)
    }
 }
 return {water,basins}
})();
function northBlock(){
 JinYueLakes.water();
 const pale=0xe5e8e6,snow=0xf4f2e9,slate=0x677989,ink=0x243743,edge=0x436273;
 const peach=0xe8ad82,warm=0xffeac1,copper=0xc28453,ice=0xabf1ff,silver=0xc4cfd3,frost=0xe1fbff;
 const shadeCurve=(b,N,q,roof,base,low)=>{
    b.districtShape=(shape,h)=>{
       const y=min(h,base),w=b.w/N;
       if(h>base)for(let j=0;j<N;j++){
          const u=(j+.5)/N-.5,d=b.d*sqrt(max(.01,1-4*u*u));
          shape(b.x+w*(j-(N-1)*.5),b.z,w,d*(q||.995),min(h-base,roof-base),0,(min(h,roof)+base)*.5)
       }
       if(base)for(let j=-2;j<=2;j++){
          const W=b.w*low*.2;
          shape(b.x+j*W,b.z,W,b.d*low*sqrt(1-4*(j*.2)**2),y,0)
       }
    }
 };
 const at=(key,u,v,w,d,h,n=1,a=0)=>site(key,...gp(54,u,v),w,d,h,n,a,'northBlock');
 const trees=(u,v,U,V,pitch=9,r=1,k=4)=>stripTrees(54,u,v,U,V,pitch,r,k);
 const kiosk=(x,z,w,a,id)=>kioskSign(54,x,z,w,a,id);
 function seat(u,v,a=0){
    const [x,z]=gp(54,u,v),o=piece(null,'bench',x,.45,z,2.46,.184,.701,0xad8457,51,0,a,1,1,1,street);
    for(let s of [-1,1])form(o,x+.873*cos(a)*s,.212,z-.873*sin(a)*s,.266,.424,.593,slate,48,a,0,0,1,1,1,street);
    form(o,x-.311*sin(a),.79,z-.311*cos(a),2.458,.462,.115,0xc28a55,51,a,-.109,0,1,1,1,street)
 }
 function lamp(u,v,a=0,h=5.7){
    const [x,z]=gp(54,u,v),o=piece(null,'pole',x,h*.5,z,.202,h,.213,slate,4,0,a,1,1,1,street);
    if(h>2)lamps.push({o,x:x+.677*sin(a),y:h-.145,z:z+.677*cos(a)});
    form(o,x,.366,z,.317,.732,.343,ink,4,a,0,0,1,1,1,street);
    form(o,x+.546*sin(a),h,z+.546*cos(a),.433,.148,1.651,silver,5,a,0,0,1,1,1,street);
    form(o,x+.677*sin(a),h-.134,z+.677*cos(a),.306,.123,1.214,0xffda97,7,a,0,0,1,1,1,street)
 }
 function hedge(u,v,U,V,w=3.9,h=1.1,k=0){
    const n=max(1,round(hypot(U-u,V-v)*.8/(w*.622))),a=-atan2(V-v,U-u);
    for(let i=0;i<=n;i++){
       const [x,z]=gp(54,mix(u,U,i/n),mix(v,V,i/n)),W=w*(.97+.071*sin(i*6.83)),H=h*(.94+.153*cos((k+i)*7.93));
       if(ranStep(x,z)||obAt(x,.061,z,.623,.944))continue;
       const o=anchor(null,'shrub',x,H*.447,z,W*.728,H*.889,W*.623,0x456541,0,false);
       form(o,x,H*.452,z,W,H,W*.724,[0x638345,0x4f7542,0x6c9349,0x4f8a58,0x819b51,0x8eaa55][(k+i)%6],52,a+.144*sin(i+k),.05,.03,1,1,.888,greens)
    }
 }

 // The arena shell has three changing pitches above the glass foyer. The
 // upper seams and the graphic ribbons are children of their own removable bay.
 function performanceCentre(){
   const b=at('成都金融城演艺中心',1335.4,147.61,148,152,46.6,4);
   const N=40,T=TAU/N,hw=Math.tan(T*.5),sx=74/76;
   shadeCurve(b,9,.99,43.72,11.93,.711);
   b.storeys=6;b.frame=silver;b.tex=438;
   const profile=(a,r)=>[sx*sin(a)*r,cos(a)*r];
   for(let i=0;i<N;i++){
      const a=i*T,s=sin(a),c=cos(a),yaw=atan2(s,sx*c),S=sin(yaw),C=cos(yaw),q=2*hw*hypot(sx*c,s);
      const put=(l,key,r,y,w,h,d,color,t=4,u=1,v=1)=>{
         const [x,z]=profile(a,r);return blockAt(b,l,key,x,y,z,w,h,d,color,t,yaw,u,v)
      };
      const rim=(o,r,y,w,h,d,color,t=4,tilt=0)=>{
         const [x,z]=profile(a,r);band(b,o,x,y,z,w,h,d,color,t,yaw,tilt)
      };
      const lit=(o,r,y,w,h,d,day,night)=>{
         const [x,z]=profile(a,r);tintRibbon(b,o,x,y,z,w,h,d,yaw,day,night)
      };
      const door=min(i,N-i)<=1||abs(i-30)<=1||i===10,r=54.261,w=q*r;
      const p=door?put(0,'lintel',r,8.977,w+.061,5.881,.901,ink):
          put(0,'wall',r,5.95,w+.144,11.92,.917,0xfdfbf7,437,1,.75);
      rim(p,r+.313,10.43,w+.274,2.56,.912,ink);
      rim(p,r+.522,11.74,w+.299,.429,1.487,pale,48);
      rim(p,r+.427,8.88,w+.235,.496,.872,slate,5);
      if(!door){
        rim(p,r+.271,.628,w+.19,1.26,.823,pale,48);
        rim(p,r+.412,4.72,w+.128,.372,.661,silver,5);
        const [x,z]=profile(a,r+.421);
        band(b,p,x-w*.5*C,4.51,z+w*.5*S,.42,9.015,.696,silver,5,yaw)
      }
      if(door||i%3===0)lit(p,r+.996,8.55,w-.09,.098,.216,snow,ice);
      for(let j=1;j<4;j++){
         const [r0,r1,y0,y1]=[[0,0,0,0],[54.34,62.8,11.9,21.08],[61.34,69.13,21.08,30.94],[67.73,75.35,30.94,40.96]][j];
         const L=y1-y0,Y=(y1+y0)*.5,R=(r1+r0)*.5,W=q*r1,tilt=atan2((r1-r0)*hypot(s*sx,c),L);
         const part=put(j,'wall',r0-.356,Y,q*r0+.17,L+.045,1.244,j===1?slate:0x91a3b1,5);
         // Roof pitch and cassette joints are visible in a close street view.
         rim(part,R+.092,Y-.036,W+.305,L/cos(tilt)+.33,1.271,j===1?0xc5cdd3:j===2?0xe1e7eb:0xf7f8ef,438,tilt);
         rim(part,r0+.762,y0+.568,q*(r0+.75)+.36,.832,2.12,ink,5);
         rim(part,r0+.159,y0+.058,q*r0+1.117,.58,3.974,0x334957,4);
         lit(part,r0+2.016,y0+.88,q*(r0+1.92)+.036,.249,.335,j===2?0xe9dbc1:0xa2b9c3,j===2?0xffac67:0x76e3ff);
         if(j===1)rim(part,r0-.543,11.764,q*r0+.078,.47,2.971,ink,4);
         if(j===3){
            rim(part,75.014,40.742,W+.167,.688,1.929,edge,5);
            rim(part,72.437,41.348,W+.183,1.104,6.628,slate);
            lit(part,75.69,41.124,W+.059,.192,.182,frost,ice);
         }
         if(j===2&&(i>=27&&i<=33||i<2||i===39)){
            rim(part,R+1.253,Y+.046,W-.147,6.978,.082,0xfdfcf8,197,tilt)
         }
         if(j===2&&i%2===0)lit(part,R-1.544,Y-.841,q*R*.74,.256,.219,0xf4eadf,0x87cdff)
      }
      // Three aisles run between blocks of raked seating, leaving a clear plaza axis.
      if(i%10<=1||i%10>=9||abs(i-20)<7)continue;
      for(let j=0;j<5;j++){
         const r=29.8+j*3.78,w=q*r-.233,H=1.42+1.195*j;
         const p=put(0,'wall',r,H*.5,w,H,3.714,ink);
         rim(p,r,H+.134,w,.25,3.691,0x617086);
         for(let t=0;t<2;t++){
            const pulse=(i+t)%4===0;
            rim(p,r+(t-.5)*1.576,H+.503+.229*t,w-.271,.642,1.132,pulse?0xa34e5c:0x5a7394);
            rim(p,r+(t-.5)*1.576+.21,H+.846+.229*t,w-.29,.66,.223,pulse?0xc35761:0x4473ab)
         }
      }
   }
   // Level public access, through both the southern and the avenue entrances.
   for(let side of [0,3,1]){
      const yaw=side*HPI,x=sin(yaw)*sx*59.43,z=cos(yaw)*59.43,W=side===1?8.187:23.72;
      const p=blockAt(b,0,'trim',x,6.514,z,W,.616,11.86,0x78979e,6,yaw);
      const trim=(d,y,w,h,D,c,t=4)=>band(b,p,x+sin(yaw)*d,y,z+cos(yaw)*d,w,h,D,c,t,yaw);
      trim(5.75,6.522,W+.281,1.337,.619,silver,5);
      trim(6.104,6.096,W-.171,.193,.284,warm,7);
      trim(2.82,6.044,W-.264,.191,.564,ink);
      for(let s of [-1,1]){
         const X=x+s*(W*.5-.648)*cos(yaw)+sin(yaw)*4.31,Z=z-s*(W*.5-.648)*sin(yaw)+cos(yaw)*4.31;
         const o=blockAt(b,0,'wall',X,3.102,Z,.421,6.211,.442,edge,5,yaw);
         band(b,o,X,.518,Z,.754,1.034,.793,pale,48,yaw);
         tintRibbon(b,o,X+.263*sin(yaw),3.617,Z+.263*cos(yaw),.137,4.724,.217,yaw,warm,0xffc473)
      }
      boardAt(b,0,x+sin(yaw)*5.68,side===1?7.366:7.911,z+cos(yaw)*5.68,side===1?8.25:18.68,side===1?1.47:2.61,161,yaw,ink)
   }
   // A shallow silver drum roof, plated in short chords, with sweeping seams.
   const step=5.28,tops=[];
   for(let i=-13;i<=13;i++){
      const x=i*step,L=2*76*sqrt(max(.021,1-((abs(x)+2.016)/74.1)**2)),n=ceil(L/16.74),W=L/n;
      for(let k=0;k<n;k++){
         const z=(k+.5-n*.5)*W,r2=((abs(x)+step*.5)/74)**2+((abs(z)+W*.5)/76)**2;
         const H=46.19-4.56*r2,p=blockAt(b,3,'floor',x,H-.511,z,step+.023,1.022,W+.033,0x8497a6,5);
         tops.push({x,z,p})
      }
   }
   const nearest=(x,z)=>{
      let best=null,d=1e9;
      for(let t of tops){let q=(t.x-x)**2+(t.z-z)**2;if(q<d){d=q;best=t}}
      return best.p
   };
   const plate=(j,k)=>{const a=(j+.5)*T,r=k*.249;
      return [74.082*r*sin(a),46.51-4.56*r*r,76.081*r*cos(a)]};
   for(let j=0;j<N;j++)for(let k=1;k<=4;k++){
      const A=plate(j,k),B=plate(j+1,k),C=plate(j+1,k-1),D=plate(j,k-1);
      const p=nearest((A[0]+C[0])*.5,(A[2]+C[2])*.5);
      triPanel(b,p,A,B,C,0x8297a4,5);
      if(k>1)triPanel(b,p,A,C,D,0x8095a2,5);
   }
   for(let j=0;j<2;j++)for(let i=0;i<31;i++){
      const a=.23+i*.161+.153*j,r=28.33+j*14.816+.286*i,[x,z]=profile(a,r);
      band(b,nearest(x,z),x,46.575-4.56*(r/76)**2,z,r*.169,.189,1.03,j?0x93a5b3:0x798d9c,5,a)
   }
   // An original stage and suspended ring array. Accessible from all three aisles.
   for(let i=-3;i<=3;i++){
      const x=i*6.61,s=blockAt(b,0,'wall',x,1.017,-27.46,6.623,2.038,14.91,ink);
      band(b,s,x,2.161,-27.46,6.619,.233,14.981,0x455572);
      tintRibbon(b,s,x,1.911,-19.944,6.611,.131,.208,0xf2b09e,0xff6676);
      const p=blockAt(b,0,'wall',x,9.249,-34.41,6.633,14.147,1.989,ink);
      if(i===0)band(b,p,0,9.414,-33.284,32.219,11.18,.402,0xffffff,197);
      if(abs(i)===3)for(let j=0;j<7;j++){
         const z=-33.352;
         band(b,p,x,3.84+1.821*j,z,5.771,.718,.264,j%2===0?0xff9988:0x6ccfef,7,0,0,.117*Math.sign(x))
      }
   }
   for(let i=0;i<9;i++){
      const p=blockAt(b,0,'floor',0,.126+i*.246,-15.49-i*.541,8.527,.249,.565,slate,48);
      if(i%3===0)band(b,p,0,.16+i*.246,-15.196-i*.541,8.492,.067,.087,0xf9ca8b,7)
   }
   for(let j=0;j<24;j++){
      const a=j*TAU/24,x=24*sin(a),z=24*cos(a);
      const q=blockAt(b,3,'trim',x,27.44,z,6.414,1.519,2.341,ink,4,a);
      if(j%3===0)band(b,q,x,36.19,z,.113,16.42,.114,slate,4,a);
      tintRibbon(b,q,x,26.522,z,5.349,.372,1.34,a,j%2?ice:warm,j%2?0x62e8fd:0xff6b86)
   }
   return b
 }
 performanceCentre();

 // Street-facing pair: mirrored stepping shoulders on the inner elevations,
 // a chamfered lobby on the western corner and a clear walk through each tower.
 function landmarkTower(east){
    const N=east?43:42,H=east?204.5:204,W=east?49.2:53.7,D=east?47.6:48.5;
    const code=east?435:434,dir=east?-1:1,A=6.88,leg=13.14,K=leg*Math.SQRT2;
    const floors=[0,4,8,13,18,23,28,33,38,N],goal=n=>n===0?0:A+(n-1)*(H-A)/(N-1);
    const b=at(east?'国创中心':'中国太平金融大厦',east?1402.7:1278.7,east?416.75:389.1,W,D,H,9,.031);
    b.storeys=N;b.tex=436;b.frame=silver;
    const zx=-W*.5+leg*.5,zz=D*.5-leg*.5,a=-PI*.25,C=cos(a),S=sin(a);
    for(let l=0;l<9;l++){
      const y=goal(floors[l]),t=goal(floors[l+1]),h=t-y;
      const cut=[0,0,2.49,2.49,5.12,5.12,7.5,7.5,9.11][l],offs=-dir*cut*.5,w=W-cut;
      const slant=!east&&l<2;
      if(slant&&!l){
         horizontalSlab(b,l,t-.23,w-leg,D,edge,5,22.6,.46,leg*.5,0);
         horizontalSlab(b,l,t-.23,leg,D-leg,edge,5,22.6,.46,zx,-leg*.5)
      }else horizontalSlab(b,l,t-.231,w+.134,D+.165,l===8?0xb1bcc2:edge,5,22.6,.458,offs,0);
      for(let s of [-1,1]){
         const x=s*8.45-.5*dir,z=5.913*s;
         const o=blockAt(b,l,'core',x,(y+t)*.5,z,1.249,h,1.258,slate,48);
         if(!l)band(b,o,x,.462,z,1.55,.926,1.55,ink,48)
      }
      for(let side=0;side<4;side++){
         const front=side%2===0,diagonal=slant&&(side===0||side===3);
         const f=streetSide(b,side),F=front?w:D,L=F-(diagonal?leg:0),off=(front?offs*(side===0?1:-1):0)+(diagonal?(side===0?1:-1)*leg*.5:0);
         const dist=!front&&side===(east?3:1)?-cut:0;
         const n=l===0&&front?5:4,wide=L/n,Y=y||A;
         for(let i=0;i<n;i++){
           const u=off+(i+.5-n*.5)*wide;
           if(!l){
              if(front&&i===2)arcadeDoor(f,0,u,wide,A,side===0?code:0,silver,warm);
              else{
                const q=towerStrip(f,0,'wall',u,A*.5,wide,A,437,1,1.72,0xfaf9f0);
                f.trim(q,u,.423,.04,wide,.846,.722,ink,48);
                f.trim(q,u-wide*.5+.23,A*.5,.055,.46,A,.8,silver);
                f.trim(q,u,A-.47,.218,wide+.04,.938,.858,slate);
                f.light(q,u,A-1.038,.614,wide-.265,.112,.15,warm,0xffd687);
              }
           }
           const q=towerStrip(f,l,'wall',u,(Y+t)*.5,wide,t-Y,436,floors[l+1]-floors[l]-(l?0:1),2.35,east?0xe8effd:0xf5f7ff,.7,dist-.35);
           // Paired ribs run between the stepping shoulders.
           for(let j=0;j<2;j++){
              const U=u+wide*(j/2-.5)+.156;
              f.trim(q,U,(Y+t)*.5,dist+.104,j===0?.293:.165,t-Y,.422,j===0?silver:0x9fb5c7,5)
           }
           if(i===n-1||i===0){
              const U=u+(i===0?-1:1)*(wide*.5-.228);
              f.trim(q,U,(Y+t)*.5,dist+.122,.479,t-Y,.523,0xb8c6cd,5);
              if(i===0)f.light(q,U,(Y+t)*.5,dist+.429,.094,t-Y-.033,.159,0xb5c6d2,east?0x86bffc:0x8bddfc)
           }
           if(l===8||l%2===1)f.trim(q,u,t-.242,dist+.083,wide+.062,.483,.49,0x738799);
           if(l===8)f.light(q,u,t-.155,dist+.352,wide,.194,.259,frost,ice)
         }
         if(l===8&&(side===0||side===3)){
            const X=off+(side===3?.106:-.082)*L;
            f.board(l,X,t-3.052,dist+.622,east?15.6:19.641,3.93,code,ink)
         }
      }
      if(slant){
        const low=l?y:6.88;
        const p=blockAt(b,l,'wall',zx,(low+t)*.5,zz,K+.08,t-low,.74,0xab9368,437,a,2,1.25);
        band(b,p,zx+.56*S,(low+t)*.5,zz+.56*C,K-.633,t-low,.21,0x504a42,49,a);
        for(let i=-4;i<=4;i++)band(b,p,zx+.718*S+C*i*1.899,(low+t)*.5,zz+.718*C-S*i*1.899,.136,t-low,.178,0xa8885f,4,a);
        if(l===0){
           const p=blockAt(b,0,'trim',zx,.081,zz,K+.124,.168,2.265,0xafafa8,48,a);
           for(let s of [-1,1]){
              const o=blockAt(b,0,'wall',zx+C*(K*.5-.506)*s,4.312,zz-S*(K*.5-.506)*s,1.318,8.622,1.986,slate,48,a);
              band(b,o,zx+C*(K*.5-.514)*s+.765*S,.422,zz-S*(K*.5-.514)*s+.765*C,1.617,.859,1.317,0x8b796e,48,a)
           }
           boardAt(b,0,zx+1.264*S,7.972,zz+1.264*C,10.3,2.06,code,a,0x41413e)
        }
      }
    }
    if(!east){
      const pos=t=>[K*.495*sin(t),7.019+29.769*cos(t)];
      for(let i=0;i<22;i++){
         const [u,y]=pos(-HPI+i*PI/22),[U,Y]=pos(-HPI+(i+1)*PI/22);
         const x=(u+U)*.5,h=(y+Y)*.5,W=hypot(U-u,Y-y),roll=atan2(Y-y,U-u),l=h<goal(4)?0:1;
         const X=zx+x*C,Z=zz-x*S;
         const q=blockAt(b,l,'trim',X+.964*S,h,Z+.964*C,1.032,1.03,1.13,slate,4,a);
         band(b,q,X+1.04*S,h,Z+1.04*C,W+.263,1.391,1.889,pale,48,a,0,roll);
         band(b,q,X+2.014*S,h,Z+2.014*C,W+.23,.194,.193,0xffde95,7,a,0,roll)
      }
    }
    const x=-dir*4.62;
    const cap=blockAt(b,8,'trim',x,H+1.163,0,20.21,2.327,22.673,edge,5);
    for(let k=-2;k<=2;k++)band(b,cap,x,H+2.716,k*4.117,17.44,.893,2.771,0x839397,49);
    return b
 }
 landmarkTower(false);landmarkTower(true);

 // The round theatre and the two retail wings share an aerial walk. Its
 // supports belong to its own destructible group, not to the public road deck.
 function galleries(drum){
   const W=drum?66.84:61.1,D=drum?66.84:120,H=24.4;
   const b=at(drum?'大魔方 · 小陀螺':'大魔方 · 招商花园城',drum?1308.7:1491.1,drum?308.4:203.3,W,D,drum?31.32:31,3);
   if(drum)shadeCurve(b,7,.99,24.94,0,0);
   else b.districtShape=(shape,h)=>{
      shape(b.x,b.z,W-.4,D-27.4,min(h,H),0);
      for(let s of [-1,1])shape(b.x,b.z+s*(D*.5-6.85),W-12.8,13.68,min(h,H),0)
   };
   b.storeys=4;b.tex=437;b.frame=snow;
   const tabs=drum?24:20,owner=[];
   for(let l=0;l<3;l++){
     const y=[0,6.48,15.83][l],t=[6.48,15.83,H][l],top=l===2;
     const r=[28.88,31.11,33.28][l];
     let points=drum?Array.from({length:tabs},(_,i)=>[r*sin((i-.5)*TAU/tabs),r*cos((i-.5)*TAU/tabs)]):
                       roundedOutline(-W*.5,W*.5,-D*.5,D*.5,18.4,4);
     if(top)cutSlab(b,l,points,H-.49,10.35,.742,slate);
     for(let j=0;j<tabs;j++){
        const s=TianfuSky.ribbonSide(b,points[j],points[(j+1)%tabs]);
        const gate=drum?j%6===0:j%5===4;
        let n=max(1,ceil(s.len/13.59));if(gate&&n%2===0)n++;
        const w=s.len/n;
        for(let i=0;i<n;i++){
           const x=w*(i+.5-n*.5),hole=gate&&i===n>>1,front=drum?j===18:j===19;
           let q;
           if(l===0){
              if(hole)q=arcadeDoor(s,0,x,w,6.48,front?433:0,snow,warm);
              else{
                 q=s.put(l,'wall',x,3.24,-.43,w+.045,6.48,.919,0xf0eaff,20+(j+i)%4);
                 s.trim(q,x,.446,.061,w+.036,.893,.527,ink,48);
                 s.trim(q,x+w*.5-.253,3.24,.048,.524,6.48,.803,pale,48);
                 s.trim(q,x,5.566,.391,w+.131,1.939,.952,0x3a333d);
                 s.light(q,x,4.523,.872,w-.104,.144,.192,warm,0xffc681);
                 if(gate||j%4===1)s.board(l,x,5.558,.968,w*.768,1.256,[127,103,112,126,177,104][(i+j)%6],ink)
              }
           }else{
              q=towerStrip(s,l,'wall',x,(y+t)*.5,w+.07,t-y,437,2,2.21,0xe7dcdb,.618,-.263);
              const deck=drum?3.849:1.582;
              s.trim(q,x,y+.142,.212,w+.214,1.221,deck,snow,48);
              s.trim(q,x,y+.112,deck*.5+.29,w+.191,.721,.218,0xb78869,49);
              s.light(q,x,y-.337,deck*.5+.42,w+.186,.149,.169,snow,l===2?0xffb882:0xffd3a6);
              if(top){
                 const wave=2.577+1.241*cos((j+(i+.5)/n)*TAU*2/tabs);
                 s.trim(q,x,H-wave*.5,.34,w+.291,wave,1.643,0xdcc9b7,49);
                 s.light(q,x,H-wave+.021,1.231,w+.189,.227,.17,snow,0xffd6a9);
                 s.trim(q,x,H+.14,.193,w+.267,.57,1.772,0x694953,4);
                 const [X,Z]=s.pt(x);owner.push([X,Z,q])
              }
              if(l===1&&front&&hole)s.board(1,x,11.717,.898,drum?14.21:17.79,3.783,433,ink)
           }
        }
     }
     for(let e of [-1,1])for(let a of [-1,1]){
        const x=e*(drum?12.95:18.35),z=a*(drum?13.3:27.6);
        const q=blockAt(b,l,'core',x,(t+y)*.5,z,1.445,t-y,1.448,snow,48);
        if(!l)band(b,q,x,.478,z,1.737,.948,1.743,0xb1917c,48)
     }
     if(top)for(let j=0;j<tabs;j++){
        const A=points[j],B=points[(j+1)%tabs],p=owner[round(j*owner.length/tabs)][2];
        triPanel(b,p,[A[0],H,A[1]],[B[0],H,B[1]],[0,H,0],0x82645b,4);
     }
   }
   // Each translucent oculus has a ribbed lantern frame.
   function lantern(x,z,w,d,h,a,hot){

      const strips=[];
      for(let i=-6;i<=6;i++){
         const u=i/6.76,X=x+w*u*cos(a),Z=z-w*u*sin(a),dh=max(.187,h*(1-(abs(u)+.08)**2)*.44);
         const o=blockAt(b,2,'trim',X,H+dh*.5,Z,w*.145,dh,d*1.056*sqrt(1-(abs(u)+.08)**2),0x464553,4,a);
         strips.push(o)
      }
      const N=20,R=4,perimeter=(j,k)=>{
         const t=j*TAU/N,r=k/R,u=w*r*sin(t),v=d*r*cos(t),rise=h*(1-.92*r*r);
         return [x+u*cos(a)+v*sin(a),H+rise,z-u*sin(a)+v*cos(a)]
      };
      for(let i=0;i<N;i++)for(let k=1;k<=R;k++){
         const A=perimeter(i,k),B=perimeter(i+1,k),C=perimeter(i+1,k-1),D=perimeter(i,k-1);
         const p=strips[6+round(6*(k-.5)/R*sin((i+.5)*TAU/N))];
         const day=hot?[0xf1ce9d,0xe1ba92,0xd5af87,0xbf9983]:[0xb3dee8,0xa3d0e5,0x7cb9db,0x699ec1];
         const night=hot?[0xffca74,0xff9761,0xff6669,0xbe4355]:[0xffa8dd,0xf485ff,0xb268ff,0x765dff];
         const pane=(P,Q,R)=>{
            const idx=p.draw.length;
            const fade=round(uniforms.cycle.value.z*24)/24;
            const c=day[k-1],d=night[k-1],init=(round(mix(c>>16,d>>16,fade))<<16)|(round(mix((c>>8)&255,(d>>8)&255,fade))<<8)|round(mix(c&255,d&255,fade));
            triPanel(b,p,P,Q,R,init,7);
            if(p.draw.length>idx)(b.skyLamps||(b.skyLamps=[])).push({o:p,r:p.draw[idx],day:day[k-1],night:night[k-1]})
         };
         pane(A,B,C);if(k>1)pane(A,C,D);
         longBeam(b,p,...A,...D,.188,0x625864,5);
         if(k%2===0)longBeam(b,p,...A,...B,k===R?.474:.137,k===R?0x896451:0x655763,4)
      }
   }
   if(drum)lantern(-2.813,1.24,19.36,11.44,6.734,-.144,false);
   else{
      lantern(1.023,21.594,14.8,9.52,5.682,.458,true);
      lantern(.073,-22.271,14.1,9.69,5.431,-.427,false)
   }
   // The roof walk narrows around the two lanterns.
   const count=drum?32:43;
   const pt=j=>{
      const t=j*TAU/count;
      return drum?[26.55*sin(t),25.54*cos(t)]:[24.15*sin(t)*(1+.08*cos(t*3))+.96*sin(t*2),52.7*cos(t)]
   };
   for(let i=0;i<count;i++){
      const f=TianfuSky.ribbonSide(b,pt(i),pt(i+1)),q=f.put(2,'trim',0,H+.444,0,f.len+.862,.887,5.39,0xb15449,49);
      for(let s of [-1,1]){
        if(s>0&&(drum?i===8||i===9:i===35||i===36))continue;
        if(s<0){
           f.trim(q,0,H+.964,-2.777,f.len+.444,.151,.332,slate,4);
           f.light(q,0,H+1.043,-2.776,f.len+.488,.088,.213,warm,0xffac7d)
        }else{
           const n=ceil(f.len/3.214),w=f.len/n;
           for(let j=0;j<n;j++){
             const x=w*(j+.5-n*.5),t=f.put(2,'trim',x,H+1.325,2.776,w+.186,.941,.284,pale,4);
             f.light(t,x,H+1.807,2.775,w+.164,.134,.333,warm,0xffac7d)
           }
        }
      }
   }
   skyLift(b,drum);galleryLife(b,drum);
   return b
 }
 galleries(false);galleries(true);
 function skyGarden(){
    const b=at('大魔方 · 空中花园',1395.47,290.5,65.81,43.64,25.872,2);
    const shades=[];
    b.districtShape=(shape,h)=>{if(h>21.49)for(let q of shades)shape(...q)};
    const points=[[1341,302],[1358,309],[1379,312],[1398,308],[1410,302],[1422,291],[1438,274],[1451,253],[1466,240]];
    for(let i=0;i<points.length-1;i++){
       const rel=([x,z])=>[gx(54,x)-b.x,gz(54,z)-b.z];
       const f=TianfuSky.ribbonSide(b,rel(points[i]),rel(points[i+1])),w=f.len+.33,x=0;
       shades.push([...worldPair(b,...f.pt(0)),w,13.43,4.1,f.a,23.512]);
       const o=f.put(1,'wall',0,23.373,0,w+1.121,3.728,12.94,0xbba193,48);
       f.trim(o,x,24.961,0,w+.416,.839,11.14,0xb66258,49);
       for(let s of [-1,1]){
          const d=s*6.79;
          f.trim(o,x,24.157,d,w+2.778,3.736,1.372,0xe9d8bf,48);
          f.light(o,x,23.611,s*7.582,w+2.571,.289,.237,warm,0xffbe91);
          f.trim(o,x,25.744,s*4.91,w+1.711,.934,2.541,0x568b43,52);
          if(i!==0&&i!==7){
             const n=ceil(w/3.65);
             for(let j=0;j<n;j++){
                const u=(j+.5-n*.5)*w/n;
                const q=f.put(1,'trim',u,25.828,s*5.973,w/n+.191,1.158,.38,0x8b715c,4);
                f.light(q,u,26.386,s*5.939,w/n+.215,.095,.418,warm,0xffc96e)
             }
          }
          if(i%2===0||i===7)continue;
          const p=f.put(0,'wall',x,10.939,s*4.27,1.822,21.877,1.905,0xbc9e8c,48);
          f.trim(p,x,1.031,s*4.27,2.199,2.05,2.311,ink,48);
          f.light(p,0,10.831,s*5.266,.165,17.118,.107,pale,0xffcb87)
       }
    }
 }
 skyGarden();

 // The towers behind the mall are skyline volumes. Facade modules keep floor
 // pitch, but the rooftop silhouettes are deliberately simplified.
 function shaft(u,v,w,d,H,F,a,i){
    const b=pavilionAt(54,u,v,w,d,H,i?'锦江岸 · 公寓':'招商大魔方 · 高层', {
      skin:i?186:184,glass:i?0xb9c0c7:0xccd1df,frame:i?0x67727b:edge,floors:F,dense:0,kind:'block',
      pitch:i?1.72:1.982,panel:17.01,chunk:8,rot:a,roof:false,pent:2.793
    });
    for(let l=0;l<b.levels;l++){
       const h=b.step;
       for(let s of [-1,1]){
          const o=blockAt(b,l,'wall',s*w*.292,(l+.5)*h,s*d*.5,.988,h,.686,i?slate:pale,48);
          for(let f of [-1,1]){
             const c=(f===1?s:-s);
             band(b,o,c*w*.468,(l+.5)*h,s*(d*.5+.211),w*.074,h,.852,i?0x596069:0x899da8,5)
          }
          if(i){
             const n=round(F/b.levels);
             for(let j=0;j<n;j++){
                const X=s*w*(i%2===1?.186:.248),Y=h*(l+(j+.095)/n);
                band(b,o,X,Y,s*(d*.5+.459),w*.383,.359,1.224,0xa1abae,5);
                band(b,o,X,Y+.636,s*(d*.5+.883),w*.377,.943,.207,i%2===1?0x516974:0x485766,4)
             }
          }
          if(!l)band(b,o,0,4.249,s*(d*.5+1.81),11.74,.484,3.683,0x627680,5);
          if(l+1===b.levels)tintRibbon(b,o,0,H-.381,s*(d*.5+.527),w,.226,.183,0,warm,i?0xffd996:ice)
       }
    }
 }
 shaft(1506.54,85.9,34.04,41.7,201.6,51,.029,0);
 shaft(1607.3,82.9,38.61,34.4,132.4,37,.021,1);
 shaft(1587.2,202,37.7,31.7,115.2,31,.549,2);
 shaft(1557.15,288,31.8,30.5,123.4,34,.591,3);
 shaft(1502.17,385.7,40.4,31.8,135.3,37,.676,4);

 // Layered dark glass around a real 38 m by 50 m opening. The public street
 // between the two wings remains on the existing carriageway at grade.
 function arch(){
    const b=at('拉德方斯大厦',687.81,147.76,125,45,72,5,.034);
    const ends=[0,17.4,34.4,50,55.71,72];
    b.districtShape=(shape,h)=>{
       for(let s of [-1,1])for(let [x,w,d] of [[50.55,23.9,45],[32.35,12.5,36.85],[22.55,7.1,32.47]])
         shape(...worldPair(b,x*s,0),w,d,min(h,55.71),b.rot);
       if(h>50)shape(b.x,b.z,53,36.85,min(h-50,5.71),b.rot,min(h+50,105.71)*.5);
       if(h>55.71)shape(b.x,b.z,b.w,b.d,h-55.71,b.rot,(h+55.71)*.5)
    };
    b.storeys=17;b.tex=185;b.frame=0x253943;
    for(let l=0;l<5;l++){
      const y=ends[l],t=ends[l+1],h=t-y,last=l===4,rows=[4,4,4,1,4][l];
      const depth=last?45:l===3?36.73:32.34;
      if(l===3)horizontalSlab(b,l,y+.351,60,depth,slate,5,14,.697);
      if(l===4)horizontalSlab(b,l,y+.341,88,45,edge,4,14,.677);
      if(l===4)horizontalSlab(b,l,t-.22,125,45,edge,5,16,.441);
      for(let s of [-1,1]){
         for(let k of [-1,1]){
            const p=blockAt(b,l,'core',s*43.3,y+h*.5,k*7.417,1.341,h,1.37,slate,48);
            if(!l)band(b,p,s*43.3,.51,k*7.417,1.707,1.031,1.728,edge,48)
         }
         if(l<3){
            horizontalSlab(b,l,t-.22,23.86,44.98,edge,5,15,.44,s*50.58);
            horizontalSlab(b,l,t-.22,12.14,36.77,edge,5,15,.44,s*32.63);
            horizontalSlab(b,l,t-.22,7.68,32.23,edge,5,15,.44,s*22.84)
         }
         const lane=(x0,x1,D,kind)=>{
           if(x1-x0<.01)return;
           const f=streetSide(b,s===1?0:2,125,D);
           const L=x1-x0,Q=kind===2?3:max(1,ceil(L/10.1)),w=L/Q;
           for(let j=0;j<Q;j++){
              const u=x0+(j+.5)*w,M=!l&&kind===2?5.87:0;
              if(M){
                 if(j===1)arcadeDoor(f,0,u,w,M,s===1?439:0,silver,warm);
                 else{
                    const port=towerStrip(f,0,'wall',u,M*.5,w,M,437,1,1.72,0xf5eff3);
                    f.trim(port,u,.37,.165,w,.734,.76,slate,48);
                    f.trim(port,u,M-.589,.162,w,1.398,.728,0x56413b,48);
                    f.light(port,u,M-1.222,.614,w-.218,.126,.246,0xffebd3,0xffce8c)
                 }
              }
              const o=towerStrip(f,l,'wall',u,(y+t+M)*.5,w,h-M,kind===0?184:185,rows-(M?1:0),1.928,kind===0?0xecf9ff:0xd1dbeb,.55,-.259);
              if(last){
                f.trim(o,u,t-.252,.156,w+.046,.524,.682,edge);
                f.light(o,u,t-.63,.164,w,.127,.146,ice,0x8bcbee)
              }
              if(kind===2&&j===1&&last&&u<0)f.board(4,u+3.201,62.91,.422,14.268,3.12,439,ink)
           }
         };
         for(let z of [-1,1]){
           const pair=(a,c,d,q)=>lane(z<0?-c:a,z<0?-a:c,d,q);
           pair(38.6,62.5,45,2);
           pair(26.1,38.6,last?45:36.85,1);
           pair(19,26.1,last?45:l===3?36.85:32.47,1);
         }
         if(l>=3)lane(-19,19,last?45:36.85,0);
         // A second shade of glass on the reveals makes both cuts legible.
         let f=streetSide(b,s>0?1:3);
         for(let j=-1;j<=1;j++)towerStrip(f,l,'wall',15*j,(t+y)*.5,15,h,185,rows,1.942,0xbbc9da,.606,-.292);
         const side=(X,Z0,Z1)=>{
            const f=TianfuSky.ribbonSide(b,[s*X,-s*22.5],[s*X,s*22.5]),L=Z1-Z0,n=max(1,ceil(L/12.05)),w=L/n;
            for(let j=0;j<n;j++){
               const z=Z0+w*(j+.5);
               const o=towerStrip(f,l,'wall',z,y+h*.5,w,h,184,rows,1.93,0xedfcff,.585,-.28);
               if(j===0)f.light(o,z-w*.5+.136,y+h*.5,.186,.166,h,.182,0xb2d7ed,0x75daff)
            }
         };
         if(l<3){
            side(19,-16.24,16.24);
            side(26.1,-18.44,-16.24);side(26.1,16.24,18.44)
         }
         if(l<4){side(38.6,-22.5,-18.43);side(38.6,18.43,22.5)}
      }
    }
 }
 arch();

 // Western offices. Sandstone punched windows on Yizhou Avenue give way to
 // warm orange portals and projecting sun roofs along the water garden.
 function office(title,u,v,w,d,N,a,kind,sign=0){
    const classic=kind===1,show=kind===2,open=show||classic,side=w>d?0:1;
    const tint=classic?0xc1ac85:show?0xf0b48a:kind===4?0xabb7bf:0xcdab8d;
    const H=classic?4.01*N+1.73:show?3.86*N+1.96:3.91*N+1.291;
    const k=kind===4?187:show?437:classic?185:180;
    const b=pavilionAt(54,u,v,w,d,H,title,{skin:k,frame:tint,cap:classic?0xb1a496:0xced8d8,dark:0x3e4a51,
       glass:show?0xf1f2f1:kind===4?0xced1d3:0xe3dfda,floors:N,dense:sign?1:0,rot:a,kind:'block',
       panel:classic?15.3:show?15.7:19.37,pitch:show?1.97:classic?1.819:1.884,chunk:5,roof:false,pent:open?0:2.266
    });
    const n=b.levels;
    for(let s=0;s<4;s++){
       const f=streetSide(b,s),front=s%2===side;
       let len=f.len,posts=classic?round(len/8.7):max(2,round(len/16.38));if(!open)posts=2;
       for(let l=0;l<n;l++){
          const dy=b.step,t=dy*(l+1),q=f.put(l,'trim',0,t-.404,.297,len+.433,.807,.88,tint,48);
          if(front&&open){
             for(let i=0;i<=posts;i++){
                const x=(i/posts-.5)*(len-1.307),W=i===0||i===posts?1.55:classic?1.158:1.933;
                f.trim(q,x,t-dy*.5,.32,W,dy+.065,.912,tint,48);
                if(show)f.trim(q,x+.072,t-dy*.5,.684,.393,dy-.11,.38,0xd19776,48)
             }
             if(classic){
                const windows=round(N/n);
                for(let j=1;j<windows;j++)f.trim(q,0,t-dy*j/windows,.255,len+.287,.732,.736,tint,48)
             }
          }
          if(l===n-1){
             f.trim(q,0,H+.386,.07,len+.74,.798,.684,silver);
             if(show||classic)f.light(q,0,H-.116,.767,len+.23,.131,.209,warm,show?0xffc58c:0xf6e7cd)
          }
       }
       if(!front)continue;
       if(open){
          if(!sign){
          const w0=min(len*.47,13.16),o=canopy(f,0,0,4.756,w0,4.164,show?0xc7d5d7:0x9b907d,ink,true);
          f.trim(o,0,2.249,.154,min(w0-1.52,8.26),4.381,.837,0xe6ebde,20);
          f.light(o,0,4.352,.688,min(w0-1.479,8.266),.146,.262,snow,0xffdd97);
          }
          if(show){
             for(let r of [-1,1]){
                const x=r*min(len*.323,14.44),W=min(len*.387,17.4);
                const roof=f.put(n-1,'trim',x,H+3.287,-2.47,W+.594,.357,11.48,0xd5dddd,5);
                for(let j=0;j<4;j++){
                   const u=x+W*(j/3-.5);
                   f.trim(roof,u,H+1.689,.09,.232,3.443,.246,silver,4)
                }
                f.trim(roof,x,H+3.527,3.044,W+.721,.296,.594,0x94a3aa,5)
             }
          }
          if(sign&&s===side)f.board(n-1,0,H-2.336,.991,14.251,2.718,sign,ink)
       }
    }
    return b
 }
 office('德商国际 · A',265,138.8,87.6,25.4,16,.037,1);
 office('德商国际 · B',282.2,223.7,39,67.34,10,-.07,1);
 office('德商国际 · C',206.65,222.7,22.64,68.1,6,-.12,1);
 office('盈创动力大厦',472.4,76.02,123.3,16.81,16,.032,4);
 office('孵化园 · 北庭',430.4,170.44,68.73,24.86,8,.025,2,432);
 office('孵化园 · 北庭',538.1,161.11,30.75,43.9,9,.032,3);
 office('孵化园 · 北庭',384.17,238,22.96,51.54,6,.022,4);
 office('孵化园 · 北庭',429.27,211.41,37.28,13.77,5,.04,3);
 const C='孵化园 · 湖岸中心';
 office(C,856.8,111.73,72,14.98,7,.031,2);
 office(C,993,110.61,90.1,16.82,8,.024,2);
 office(C,820.73,140.33,14.23,27.24,6,.03,4);
 office(C,941.5,139.85,15.43,25.88,6,.029,4);
 office(C,1038.41,140.26,16.44,26.91,7,.025,4);
 office(C,861.6,169.17,74.394,15.811,7,.027,2,432);
 office(C,988.17,169.88,96.8,15.411,8,.024,2);
 const west='孵化园 · 九号园区';
 office(west,188.08,357.75,24.62,91.2,9,-.184,3);
 office(west,274.5,316.98,67.7,20.7,9,.019,2);
 office(west,291.1,377.22,51.5,19.89,8,.013,3);
 office(west,266.4,447,88.6,24.12,9,.049,2);
 office(west,191.8,450.61,17.7,29.8,6,-.118,4);
 office('科技财富中心 · 西翼',391.09,352,24.66,65.4,9,.018,3);
 office('科技财富中心 · 东翼',588.03,358.1,29.183,46.7,9,.026,3);
 office('科技财富中心 · 南庭',475.46,392.71,93.6,17.284,7,.025,2);
 office('孵化园 · 南庭',423.9,440.53,75.71,17.233,6,.018,3);
 office('孵化园 · 南庭',548.4,438.75,100.41,16.422,6,.032,3);
 office('孵化园 · 水榭',649.13,322.48,26.344,43.2,4,.217,4);
 // Abstract external massing, with no modeled interiors or unit labels.
 office('湖畔办公楼',753.22,373.51,34.852,99.143,8,.021,4);
 function courtyard(u,v){
   const d=82.42,W=73.31,H=29.4,b=at('湖畔办公楼',u,v,W+2,d+2,H,2,.024);
   b.tex=187;b.storeys=7;b.frame=0xdedbd2;
   for(let s=0;s<4;s++){
      const face=streetSide(b,s,W,d),j=(s+2)%4;
      const back=streetSide(b,j,W-32,d-32);
      for(let l=0;l<2;l++){
         const Y=l*H*.5,T=Y+H*.5;
         for(let f of [face,back]){
            let n=ceil(f.len/17.72),w=f.len/n;
            for(let a=0;a<n;a++){
               const x=(a+.5-n*.5)*w;
               const q=towerStrip(f,l,'wall',x,(Y+T)*.5,w,T-Y,187,l?4:3,2.459,0xe8dfd1);
               f.trim(q,x,T-.87,.31,w+.062,1.742,1.14,0xe5d9c1,48);
               if(f===face)f.trim(q,x-w*.5+.813,(Y+T)*.5,.329,1.519,T-Y,1.231,0xd6cdbd,48)
            }
         }
         if(l){
            const E=s%2===0?W:d-32;
            const n=ceil(E/13.811),w=E/n;
            for(let k=0;k<n;k++)face.put(l,'floor',(k+.5-n*.5)*w,T-.173,-8,w+.041,.359,16.141,0xd4d1c1,48)
         }
      }
   }
 }
 courtyard(873,368.17);courtyard(1009,366.32);

 function crescent(){
    const b=at('科技财富中心 · 弧廊',485.81,318.9,101.77,51.63,34.16,3);
    const ang=i=>(i/15-.5)*2.231;
    const p=(i,r)=>[sin(ang(i))*r,cos(ang(i))*r-34.32];
    b.districtShape=(shape,h)=>{
       for(let j=0;j<7;j++){
          const i=(j+.5)*15/7,[x,z]=p(i,43.731);
          shape(...worldPair(b,x,z),14.381,18.947,h,ang(i))
       }
    };
    b.storeys=8;b.tex=437;b.frame=peach;
    for(let l=0;l<3;l++){
       const y=[0,6.14,18.18][l],t=[6.14,18.18,34.16][l],h=t-y;
       for(let j=0;j<15;j++){
          const a=ang(j+.5),[x,z]=p(j+.5,43.831);
          if(l===2){
             const q=blockAt(b,l,'floor',x,t-.232,z,7.166,.464,18.638,0xb6c2c1,48,a);
             const pos=(i,r)=>{const [X,Z]=p(i,r);return [X,t+.088,Z]};
             triPanel(b,q,pos(j,53.4),pos(j+1,53.4),pos(j+1,34.22),silver,48);
             triPanel(b,q,pos(j,53.4),pos(j+1,34.22),pos(j,34.22),silver,48);
             if(j%2===1){
                band(b,q,x,t+.87,z,5.2,1.404,8.36,0x83929a,49,a);
                band(b,q,x,t+1.655,z,5.27,.167,8.51,0xa7b5b8,48,a)
             }
          }
          for(let outer of [true,false]){
             const f=outer?TianfuSky.ribbonSide(b,p(j,53.22),p(j+1,53.22)):
                       TianfuSky.ribbonSide(b,p(j+1,34.41),p(j,34.41));
             const L=f.len;
             let o;
             if(!l&&j===7)o=arcadeDoor(f,l,0,L,h,0,peach);
             else{
                o=towerStrip(f,l,'wall',0,(y+t)*.5,L+.042,h,437,l===0?1:l===1?3:4,1.866,0xebe9e3,.585,-.268);
                const last=!l||j%2===0;
                if(last)f.trim(o,L*.5-.06,y+h*.5,.055,.73,h,.851,0xdba67d,48);
                if(!l)f.trim(o,0,.317,.209,L+.091,.623,.689,slate,48)
             }
             f.trim(o,0,t-.485,.234,L+.101,.978,1.331,peach,48);
             if(l!==1)f.light(o,0,t-.19,.972,L+.059,.146,.169,snow,0xffda9f);
             if(l===2){
                f.trim(o,0,t+.56,.682,L+.304,.663,2.33,silver,5);
                if(!outer&&j===7)f.board(l,0,t-3.039,.727,13.048,2.847,432,ink)
             }
          }
       }
       for(let j of [0,15]){
          const f=j===0?TianfuSky.ribbonSide(b,p(j,34.4),p(j,53.4)):TianfuSky.ribbonSide(b,p(j,53.4),p(j,34.4));
          const p0=towerStrip(f,l,'wall',0,(y+t)*.5,f.len,h,437,l===0?1:l===1?3:4,1.8);
          f.trim(p0,0,t-.333,0,f.len+.042,.654,1.18,peach,48)
       }
    }
 }
 crescent();
 // Public sculpture at the circular west end of the lake path.
 function loopArt(u,v){
    const [x,z]=gp(54,u,v),base=piece(null,'bench',x,.458,z,5.746,.911,5.746,0x877966,48,0,.254,1,1,1,street);
    form(base,x,.965,z,5.415,.109,5.415,0xe8d7b5,5,.254,0,0,1,1,1,street);
    for(let j=0;j<3;j++){
       const a=j*PI/3+.073;
       for(let i=0;i<25;i++){
          const t=TAU*i/25,r=4.091,U=r*sin(t);
          form(base,x+U*cos(a),4.985-r*cos(t),z-U*sin(a),1.119,.35,.313,(i+j)%9===1?0xffdf99:j===0?0xc8934d:j===1?0xd3ceac:0xa26442,(i+j)%9===1?7:5,a,0,t,1,1,1,street)
       }
    }
 }
 loopArt(485.81,276);

 // Keep the four mall axes, both cross-lake paths and the approach to the arch
 // clear. Seed values only modulate leaf colours and sizes; no random calls.
 kiosk(473.3,302.4,4.861,PI,432);kiosk(824.3,194.82,5.182,.026,432);
 kiosk(644.91,188.93,4.496,.027,439);kiosk(1232.4,289.4,5.011,-HPI,433);
 kiosk(1224.6,125.8,5.233,-HPI,161);kiosk(1354.8,238.55,5.46,0,161);
 kiosk(1246.8,432.6,4.291,-.563,434);kiosk(1384.4,455.3,4.316,.026,435);
 // Shade and seating around the planted lake shores.
 for(let [u,v,a] of [
    [461,258,.655],[465,296,-.854],[505,298,-2.421],[462,284,-1.327],
    [532,289,PI],[577,287,PI],[598,287,PI],[663,286,PI],
    [732,284,PI],[798,284,PI],[830,284,PI],[850,284,PI],[873,284,PI],[908,284,PI],
    [967,282,PI],[978,282,PI],[1018,281,PI],[1049,281,PI],
    [515,196,0],[574,199,-.273],[615,216,-.343],[666,219,.158],
    [726,211,.182],[760,201,.152],[800,202,-.352],[877,213,.058],[953,193,.07],[1009,198,-.109],[1068,192,0]
 ]){
    seat(u,v,a);lamp(u+3.382*cos(a),v-3.382*sin(a),a,4.42)
 }
 for(let s of [-1,1]){
    // Low lamps at the timber boardwalk leave the centre fully walkable.
    for(let i=0;i<=5;i++)lamp(787+s*3.188,214.2+i*9.763,-s*HPI,1.47);
    for(let i=0;i<3;i++){
       const u=689+17.37*s+i*1.766,v=116+i*34.667;
       lamp(u,v,-s*HPI,5.77)
    }
 }
 for(let [u,v,a] of [
    [1235.7,97.5,HPI],[1236.4,116.9,HPI],[1232.7,170.8,HPI],[1237.8,189.58,HPI],
    [1251.8,225.2,2.087],[1274,245,2.446],[1291,251,2.864],[1370.4,244,3.617],
    [1419,246,-2.501],[1434,174.7,-1.981],[1437.3,129.8,-1.479],
    [1226.2,275.2,HPI],[1230.6,329.1,HPI],[1234.6,354.1,HPI],[1244.54,339.3,HPI],
    [1328.7,354.1,PI],[1352.91,342.34,PI],[1405.81,338.18,-2.491],[1435,304.73,-2.448],
    [1445,222,-1.1],[1451.62,291,-2.9],[1520.34,294,PI],[1553.2,231,-HPI],
    [1322.27,427,-2.412],[1303.61,442,0],[1360.7,455.14,0],[1429.6,455.1,0],[1495,447.19,0]
 ]){
    seat(u,v,a);lamp(u+3.667*cos(a),v-3.667*sin(a),a,5.335)
 }
 for(let q of [
   [197,89,324,81,10,1.16],[190,111,172,261,9.1,1.2],
   [346,68,356,241,11.2,1.04],[227,170,327,169,10.5,1.07],
   [230,275,323,272,9.78,1.39],[341,288,342,460,9.4,1.31],
   [151,405,151,462,9,1.33],[205,413,320,408,11.2,1.01],[222,354,320,356,11.4,1.31],
   [369,291,433,291,9.1,1.06],[429,261,426,235,9.4,1.19],[478,226,500,216,8.2,.933],
   [335,239,340,270,8.99,1.29],[470,225,480,214,8.5,1.2],[358,130,360,200,11,1.25],
   [507,190,487,182,9.2,.927],[574,127,581,184,10,1.12],[589,119,599,178,11.46,1.22],
   [578,59,658,56,10.4,1.16],[711,56,780,53,10.41,1.13],[814,55,1061,50,12.51,1.327],
   [806,76,1050,65,10.85,1.083],[795,104,800,184,9,1.44],[782,119,778,195,9.7,1.311],
   [528,191,598,206,9.3,1.06],[607,204,643,222,7.881,1.34],
   [636,196,663,192,9.8,1.072],[723,196,768,196,9.5,1.31],[812,201,844,208,8.887,1.321],
   [886,208,929,197,8.75,1.06],[966,189,1037,194,9.06,1.23],
   [1072,98,1077,185,10.45,1.41],[1091,123,1097,284,9.325,1.199],
   [663,211,679,206,10,1.29],[517,288,558,286,8.9,1.25],
   [600,282,618,282,8.426,1.074],[705,285,777,285,10.613,1.18],
   [802,291,913,290,11.34,1.153],[936,289,1075,286,10.217,1.224],
   [631,362,625,432,8.631,1.021],[657,368,662,433,9.219,1.432],
   [606,327,607,402,10.1,1.193],[570,299,599,297,8.39,1.272],
   [423,328,422,359,6.842,1.116],[551,325,552,368,6.85,1.045],
   [370,408,586,406,10.204,1.34],[369,467,607,458,11.23,1.35],
   [720,321,725,437,10.749,1.341],[799,304,803,430,10.411,1.5],
   [942.4,312,944.4,438,10.79,1.23],[1080,295,1081,449,11.41,1.297],
   [1094,296,1097,445,10.383,1.434],[743,461,1078,453,11.52,1.091],
   [1247.4,48,1422,44,11.21,1.31],[1230,64,1229,120,8.761,1.14],
   [1226.74,168,1228,217,8.526,1.11],[1237,212,1236.5,237,7.72,1],
   [1433.4,86,1434,116,8.35,1.37],[1436,178,1437,203,9.24,1.365],
   [1247,233,1270,241,7.754,1.05],[1295,247,1316,257,9.165,1.084],
   [1372,245,1410,248,8,1.206],[1232,263,1233,299,9.21,1.236],
   [1225,320,1228,401,8.95,1.45],[1246,325,1257,344,8.946,1.168],
   [1321,413,1339,384,9.366,1.08],[1345,442,1357,370,9.17,1.26],
   [1398,345,1435,321,9,1.391],[1441,380,1448,347,7.217,1.086],
   [1422,467,1446,443,9.302,1.101],[1454,412,1466,427,8.95,1.137],
   [1452,60,1456,109,9.72,1.118],[1543,63,1544,183,10.42,1.221],
   [1594,144,1638,121,11.131,1.4],[1561,243,1592,235,9.5,1.19],
   [1585,262,1628,216,11.09,1.381],[1606,288,1631,239,7.59,1.171],
   [1627,293,1575,393,9.161,1.329],[1595,291,1551,378,8.261,1.369],
   [1535,464,1600,331,9.21,1.069],[1442.8,297,1466.8,290,9.2,1.037]
 ])trees(...q);

 // Low clipped hedges leave gaps at shop entries, landings and path crossings.
 let shade=0;
 for(let h of [
    [358,221,360,261],[327,202,331,261],[253,176,309,174],
    [184,105,171,240],[207,363,206,400],[214,411,311,405],
    [239,285,323,284],[367,291,423,291],[385,197,425,194],
    [579,113,583,156],[580,177,565,199],[635,196,665,193],
    [549,193,586,203],[597,203,623,212],[718,202,772,199],
    [810,191,843,204],[879,202,904,199],[903,193,929,188],
    [973,183,1033,187],[1068,99,1072,154],[1086,175,1087,264],
    [810,68,1047,59],[812,73,1049,64],
    [935,307,938,431],[796,320,796,425],[1078,301,1086,427],
    [813,452,925,449],[971,447,1068,444],[823,292,906,292],
    [954,292,1031,290],[622,370,622,424],[607,300,611,339],
    [603,393,606,413],[647,351,662,353],[660,353,662,406],
    [573,287,603,286],[536,291,557,291],
    [421,353,456,364],[516,363,549,349],
    [375,409,461,407],[506,403,589,401],
    [1227,73,1227,108],[1224,175,1226,209],[1273,245,1302,251],
    [1380,241,1413,244],[1430,74,1434,112],[1428,179,1434,201],
    [1219,326,1222,392],[1229,269,1229,301],[1238,266,1245,292],
    [1323,389,1331,380],[1313,439,1311,452],[1354,461,1383,461],
    [1422,463,1444,446],[1443,331,1460,306],[1444,347,1442,393],
    [1484,442,1511,464],[1545,62,1548,136],[1551,158,1542,201],
    [1570,246,1592,235],[1598,255,1630,212],[1584,303,1551,376],
    [1628,298,1554,439],[1613,281,1629,239],[1482,124,1525,119],
    [1451,57,1460,110]
 ])hedge(...h,3.72,.878+.105*sin(shade*1.13),shade++);

 function skyLift(b,drum){
    if(typeof parkLiftPoint!=='function')return;
    const x=5.611,z=drum?17.821:38.6,len=drum?8.61:13.927,top=25.287;
    const title=drum?'小陀螺 · 屋顶花园':'招商花园城 · 屋顶花园';
    const deck=blockAt(b,2,'floor',x,top-.52,z+len*.5-.11,4.397,1.04,len,0x955d52,49);
    for(let s of [-1,1]){
       band(b,deck,x+s*2.165,top+.106,z+len*.461,.273,.212,len*.954,slate,5);
       tintRibbon(b,deck,x+s*2.165,top+.222,z+len*.461,.142,.077,len*.958,0,warm,0xffd88f)
    }
    for(let l=0;l<3;l++){
       const y=[0,6.48,15.83][l],t=[6.48,15.83,top][l];
       const lift=blockAt(b,l,'wall',x,(y+t)*.5,z-1.766,3.531,t-y,3.138,0xbfc8cf,5);
       for(let s of [-1,1])band(b,lift,x+s*1.628,(y+t)*.5,z-1.807,.327,t-y,3.541,copper,48);
       if(!l){
          boardAt(b,0,x,4.26,z+.095,3.352,1.151,201,0,ink);
          boardAt(b,0,x-1.91,3.422,z-1.805,2.679,.925,201,-HPI,ink)
       }
    }
    const hut=blockAt(b,2,'trim',x,top+1.614,z-1.698,3.494,3.228,3.021,0xcdb493,48);
    band(b,hut,x,top+3.247,z-1.349,3.996,.307,3.973,slate,5);
    tintRibbon(b,hut,x,top+3.109,z+.495,3.86,.074,.14,0,warm,0xffcb7a);
    for(let roof of [false,true]){
       const base=roof?top:0,l=roof?2:0;
       const p=blockAt(b,l,'wallInner',x,base+1.263,z,2.744,2.524,.34,0x2e3a41,4);
       for(let s of [-1,1]){
          band(b,p,x+.474*s,base+1.147,z+.22,.925,2.293,.091,s===1?0x95a7a8:0xaebbbf,5);
          band(b,p,x+1.149*s,base+1.282,z+.194,.411,2.564,.216,0xae8a62,48);
          tintRibbon(b,p,x+s*.987,base+1.144,z+.317,.065,2.289,.114,0,snow,0xffbd65)
       }
       band(b,p,x+1.169,base+1.332,z+.325,.204,.437,.111,ink,4);
       tintRibbon(b,p,x+1.169,base+1.366,z+.399,.116,.143,.067,0,ice,roof?0xffc176:0x88efff);
       band(b,p,x,base+2.589,z+.242,1.181,.413,.087,0xffffff,201);
       const [X,Z]=worldPair(b,x,z+.357),[px,pz]=worldPair(b,x,z+1.926);
       parkLiftPoint(b,p,{x:X,z:Z,y:base+1.393,px,pz,py:base,a:roof?3.079:-2.908,level:roof?4:1,
           label:roof?'连廊与环形跑道':'首层南厅',title,reach:2.26,deck:roof?deck:null});
    }
 }

 function galleryLife(b,drum){
   // North-side steps make the central landscaped roof reachable from the track.
   const rad=drum?25.541:52.7;
   for(let j=0;j<4;j++){
      const h=.25*(j+1),z=-rad+5.63-j*.808;
      const q=blockAt(b,2,'floor',0,24.279+h*.5,z,5.265,h,.815,0xaa8170,49);
      band(b,q,0,24.231+h,z+.423,5.264,.079,.043,0xffd4a1,7)
   }
   for(let [x,z,a] of (drum?[[14.88,13.74,.799],[-12.119,14.97,-.692],[-12.1,-14.326,.512],[15.29,-12.171,-.441]]:
              [[-13,4.81,-.061],[12.43,1.8,.05],[-12.7,-35.68,-.942],[-8.72,39.26,.282],[9.67,-37.71,.463],[15.77,30.5,-.5]])){
      const q=blockAt(b,2,'bench',x,24.808,z,4.261,.826,2.615,0xc88f63,49,a,1,1,1,street);
      band(b,q,x,25.17,z,4.54,.171,2.902,0xd7d1bc,4,a,0,0,1,1,street);
      for(let i=-1;i<=1;i++){
         const X=x+i*1.193*cos(a),Z=z-i*1.193*sin(a),h=i===0?1.126:.827;
         band(b,q,X,25.178+h*.448,Z,1.411,h,2.091,i===1?0x648d4f:i===0?0x42683e:0x7c9e52,52,a+i*.186,0,.071,1,1,greens);
         for(let j of [-1,1])band(b,q,X+j*.396*sin(a),25.24+h,Z+j*.396*cos(a),.456,.228,.463,j>0?0xffd677:0xf2b19c,48,a+.032,0,.147,1,1,greens)
      }
   }
   for(let side of [-1,1]){
      const z=side*(drum?-8.119:-12.788),x=side*(drum?10.884:13.951),a=side===1?0:PI;
      const f=(o,u,y,v,w,h,d,c,t=4)=>band(b,o,x+u*side,y,z+v*side,w,h,d,c,t,a,0,0,1,1,street);
      const q=blockAt(b,0,'bench',x,.501,z,5.612,1.002,2.301,0x9a6b49,51,a,1,1,1,street);
      f(q,0,1.071,0,5.86,.165,2.45,pale,48);
      for(let i of [-1,1])f(q,i*2.611,1.842,-.792,.147,3.598,.202,slate);
      for(let i=-4;i<=4;i++)f(q,i*.69,3.398,0,.702,.408,2.792,i%2?snow:side>0?0x278783:0xca514a);
      f(q,0,3.489,1.46,3.11,.78,.206,0xffffff,side>0?104:127);
      f(q,0,3.114,0,4.977,.094,.431,warm,7);
      for(let j=0;j<4;j++)f(q,j*.61-.815,1.3,j%2?.611:.491,.339,.293,.364,j%2?peach:slate)
   }
 }
}
// Physical roads, bridges and lane paint are rendered after these pedestrian
// paving layers. The three narrow river rows cut the garden, not the carriageway.
plantYard(54,143,43,1111,471,({rect,box,path,circle,pavers,radar})=>{
 const p=radar?'#4d5a61':'#c5c0b2',c=radar?'#39484d':'#aba89e',g=radar?'#265744':'#7f9c5b',w=radar?'#455662':'#dbceb9';
 const lane=(...pts)=>{
   path(c,13.34,...pts);path(p,10.67,...pts)
 };
 box(267,136,155,48,p,.031);box(241,215,151,119,c,-.116);
 box(470,76,206,33,p,.03);
 box(460,153,215,80,p,.029);
 box(385,228,49,92,c,.023);box(430,213,72,34,p);
 box(687.81,147.76,190.84,90,c,.034);box(687.8,148,178,76,p,.034);
 box(930,144,274,99,p,.031);box(890,141,69,26,g);box(993,141,56,24,g);
 box(261,390,161,152,c,.035);box(191,353,53,146,p,-.183);
 box(246,374,27,63,g);
 box(474,350,252,122,p,.019);box(486,436,244,43,c,.016);
 box(647,321,51.9,68.8,c,.221);
 box(753.2,373.4,59.2,145.3,c,.021);
 for(let x of [873,1009]){
    box(x,368,110,158,c,.024);box(x,368,56,71,g,.024);
    path(w,7,[x-47,303],[x-47,430],[x+48,430],[x+48,303],[x-47,303])
 }
 lane([162,288],[204,282],[362,279],[482,276]);
 lane([339,108],[352,274],[357,470]);
 lane([468,412],[485,414],[490,471]);
 lane([607,96],[596,203],[570,216]);
 lane([938,79],[940,123],[943,205]);
 lane([180,422],[353,415],[620,413],[673,409]);
 lane([177,186],[192,93],[324,80],[352,77]);
 lane([192,282],[167,384],[157,452],[226,469],[334,468]);
 lane([340,68],[344,102],[354,206],[464,203],[478,217],[515,195],[592,195],[680,183],[940,188],[1078,182]);
 lane([143,365],[229,348],[320,348],[363,346]);
 lane([779,61],[1060,53],[1077,67],[1086,438],[1071,452],[713,465]);
 lane([795,84],[791,196],[783,220]);
 lane([933,278],[943,453]);
 lane([709,447],[863,442],[1018,440],[1104,439]);
 for(let x of [388,476,561])box(x,342,12,78,w,.03);
 if(radar)return;
 for(let [x,z,W,D] of [[688,148,179,79],[267,146,158,58],[927,142,279,89],[476,342,219,106],[302,384,78,143]]){
    pavers(x-W*.5,z-D*.5,x+W*.5,z+D*.5,'#726e6854',6.533)
 }
 for(let j=0;j<16;j++){
    box(818+j*15.85,67,12.4,7.26,g,.031);
    box(827+j*15.61,451,11.22,6.68,g,.022)
 }
 for(let j=0;j<12;j++){
    box(266+j*5.4,175.5,3.929,.58,'#efe9d6',.037);
    box(609.8,88+j*9.95,9.37,.63,'#eee9d6',.041)
 }
 circle(486,276,45,45,p);circle(486,276,37,37,c);
},0);
plantYard(54,396,183,1088,323,({box,path,circle,pavers,radar})=>{
 const m=radar?'#507b68':'#ddd1b5',c=radar?'#345453':'#b6987c',d=radar?'#405258':'#cbc5b3';
 path(c,8,[470,199],[531,202],[575,206],[612,221],[639,234],[705,226],[756,210],[787,205],[839,219],[874,223],[905,218],[946,202],[991,203],[1021,210],[1055,201],[1081,212]);
 path(m,5.677,[470,198],[531,201],[575,205],[612,220],[639,233],[705,225],[756,209],[787,204],[839,218],[874,222],[905,217],[946,201],[991,202],[1021,209],[1055,200],[1081,211]);
 path(c,10,[483,281],[538,283],[660,277],[717,277],[784,276],[884,277],[1002,275],[1083,274]);
 path(m,7.7,[483,281],[538,283],[660,277],[717,277],[784,276],[884,277],[1002,275],[1083,274]);
 path(m,7.47,[784,198],[787,219],[787,254],[789,277],[791,294]);
 path(m,6,[1084,192],[1071,211],[1072,255],[1080,272],[1082,311]);
 for(let x of [718,802,925,942,1003,1043])path(m,3.341,[x,277],[x+3,317]);
 if(!radar){
    box(787,237,5.689,48.9,'#bc967b');
    for(let s of [-1,1])box(787+s*2.83,237,.49,48.7,'#756055');
    for(let j=0;j<37;j++)box(787,213+j*1.284,5.64,.123,'#584a3a');
    for(let j=0;j<18;j++){
       let x=808+j*14.6;
       box(x,277-(x-808)/121,.571,8.33,'#b4987f')
    }
 }
 for(let [r,b] of [[33,c],[31.44,d],[27.3,m],[23.9,c],[23.12,d],[10.52,c],[9.7,m]])circle(485.81,276,r,r,b);
 if(!radar)for(let i=0;i<36;i++){
    const a=i*TAU/36;
    box(485.81+17.2*sin(a),276+17.2*cos(a),i%3===0?1.168:.43,12.549,i%3===0?'#917561':'#aa947b',a);
    if(abs(sin(a))<.23||abs(cos(a))<.19)continue;
    box(485.81+27.21*sin(a),276+27.21*cos(a),3.206,4.86,'#b29b80',a)
 }
},1);

plantYard(54,1207,41,1644,471,({rect,box,path,circle,pavers,radar})=>{
 const p=radar?'#445359':'#b5b1a8',warm=radar?'#566169':'#d5c1ac',green=radar?'#1c544e':'#7f9c63';
 const road=radar?'#3a4b54':'#808487',edge=radar?'#4c5a61':'#b5a88f',dark=radar?'#35434c':'#716c67';
 const P=(x,z,w,d,a=0)=>box(x,z,w,d,p,a);
 // Forecourt bands follow the spokes of the arena.
 const x=1335.4,z=147.61;
 box(1359,149,242,202,green);
 circle(x,z,105,105,p);
 for(let r of [105,101,92,74,59])circle(x,z,r,r,edge,0,r===105?2.9:1.029);
 path(warm,30,[1212,z],[1335.4,z],[1510,z]);path(warm,30,[x,258],[x,151]);
 circle(x,z,66.662,68.188,dark);
 circle(x,z,32.867,33.076,'#625f5b');
 if(!radar){
    for(let i=0;i<36;i++){
       const a=i*TAU/36;
       box(x+85.9*sin(a),z+85.9*cos(a),i%3===0?.953:.321,35.38,'#85868a',a);
       if(i%4===0)box(x+96.26*sin(a),z+96.26*cos(a),4.334,6.664,'#9c9b91',a)
    }
    for(let r of [8.741,26.31,28.677,43,50.452])circle(x,z,r,r,'#9e8766',0,.449);
    for(let i=0;i<8;i++){
       let a=i*TAU/8;
       box(x+18.034*sin(a),z+18.034*cos(a),.237,17.942,'#887360',a)
    }
 }
 P(1490,174,93.31,234,.026);P(1606,88,68.1,82);
 P(1586,201,72.1,64,.549);P(1558,288,58.3,60.9,.591);P(1503,387,84.3,74.5,.676);
 circle(1309,308,58,54,p);circle(1309,308,48.4,45.9,warm,0,3.06);
 rect(1249,269,1406,342,p);
 path(warm,16,[1213,312],[1290,308],[1379,308],[1451,270],[1487,222]);
 path(p,37,[1388,326],[1420,301],[1453,259]);
 path(p,17,[1391,237],[1454,230]);
 path(p,12,[1429,148],[1463,148],[1474,223],[1423,270]);
 path(p,16,[1248,221],[1268,257],[1272,302]);
 box(1279,394,116,101,p,.031);box(1402.7,413,106,97,p,.031);
 path(p,16,[1213,422],[1261,401],[1379,360],[1429,311]);
 path(warm,35,[1282,426],[1286,461]);
 path(warm,35,[1404,431],[1406,464]);
 path(p,27,[1302,398],[1369,411]);
 // Curved service drives are just paving. Only actual public roads spawn traffic.
 path(road,8.42,[1212,451],[1248,429],[1289,426],[1309,418],[1322,399],[1336,377],[1375,359],[1438,334],[1469,302],[1505,273],[1539,223],[1563,188],[1606,147],[1638,137]);
 path(road,7.677,[1211,259],[1243,243],[1274,248],[1346,261],[1388,255],[1412,241],[1443,206],[1447,151],[1444,85],[1462,59],[1506,51]);
 path(road,7.241,[1511,459],[1482,446],[1451,406],[1452,370],[1472,326],[1535,242],[1613,149]);
 circle(1275,452,23.66,14.49,road,0,7.71);
 circle(1275,452,14.26,9.326,green);
 circle(1328,443,14.463,14.463,road,0,6.234);circle(1328,443,8.962,8.962,green);
 if(radar)return;
 pavers(1288,323,1394,342,'#79797985',6.36);
 pavers(1468,110,1530,265,'#74746e76',8.22);
 pavers(1236,361,1306,412,'#75746989',5.611);
 pavers(1390,361,1435,441,'#75746989',5.611);
 for(let i=0;i<8;i++)box(1226+i*1.729,258-(i*1.729+14)*.49,.914,7.748,'#f0e4c9',.463);
 for(let i=0;i<12;i++)box(1239,272+i*3.152,7.08,.312,'#d7c9ae',.018);
 for(let i=0;i<8;i++)box(1576+i*3.32,127,.304,7.24,'#d7c9ae',.018)
},0);
// NORTH BLOCK END

