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


 /* @include city/south/footbridge.js */


 /* @include city/south/towers-and-podium.js */


 /* @include city/south/office-plaza.js */
 /* @include city/south/riverside.js */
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

