 // Low commercial lanes. Roof contacts use the very same triangles
 // as the visible clay surface, including both sides of the roof ridge.
 function pitchRoof(x,z,W,D,y,h,a=0,clay=0x424a4e){
   const c=cos(a),s=sin(a),u=W/2,v=D/2;
   const p=(i,j,k)=>[x+c*i-s*k,j,z+s*i+c*k];
   const capture=schools.roofShape(x,z,W,D,y,a);
   for(const k of [-1,1]){
     const A=p(-u,y,v*k),B=p(u,y,v*k),C=p(u,y+h,0),E=p(-u,y+h,0);
     quad(A,B,C,E,clay,shingle);capture(A,B,C,E);
     box(x-s*v*k,z+c*v*k,W,.17,y-.31,y+.11,0x33383a,0,a);
     box(x-s*(v-.24)*k,z+c*(v-.24)*k,W,.112,y-.29,y-.13,0xffd396,light,a);
     quad(p(u*k,y,-v),p(u*k,y+h,0),p(u*k,y,v),null,0x514334);
     rod(p(u*k,y,-v),p(u*k,y+h,0),.135,0x3c4146);
     rod(p(u*k,y,v),p(u*k,y+h,0),.135,0x3c4146)
   }
   box(x,z,W+.13,.41,y+h-.15,y+h+.19,0x252c31,0,a)
 }
 // The shorter, temple-side terraces have a railing under the eaves
 // and small cafe tables on the shop side of the public walkway.
 function teaTerrace(f,L,edge,warm,setback){
   const {wall,pos}=f,timber=0x503a2b;
   wall(0,edge+1.68,L-.4,1.52,5.16,5.34,timber,0,true);
   for(const side of [-1,1]){
     const span=(L-8.42)/2,u=side*(span+7.98)/2;
     wall(u,edge+2.28,span,.15,5.34,6.33,0x506064,mirrorGlass,true);
     wall(u,edge+2.27,span,.22,6.31,6.43,0x66432b,bronze);
     fine(()=>{
       const n=ceil(span/.45);
       for(let i=0;i<=n;i++)wall(u+span*(i/n-.5),edge+2.41,.079,.106,5.34,6.41,0x6b4a33,bronze)
     })
   }
   const a=L*.274*(warm?-1:1),b=edge+setback,[x,z]=pos(a,b);
   drum(x,z,.08,.83,.142,.097,timber,0,6);
   drum(x,z,.82,.93,.81,.81,0xbf905f,bronze,10);
   diskHit(x,z,.8,.2,.93);
   drum(x,z,.89,3.08,.054,.044,carbon,bronze,5,1,false);
   diskHit(x,z,.058,.9,3.08);
   const tone=warm?0x97382f:0x475541;
   drum(x,z,2.34,2.48,2.12,2.12,tone,0,8,1,false);
   drum(x,z,2.48,3.16,2.12,.09,tone,0,8);
   diskHit(x,z,2.06,2.34,2.64);diskHit(x,z,1.03,2.64,3.04);
   for(const s of [-1,1]){
     const u=a+1.29*s;
     wall(u,b,.52,.56,.39,.51,0xe1cda8,0,true);
     wall(u+s*.24,b,.087,.56,.1,.96,0xb59d7a,bronze,true);
     for(const k of [-1,1])wall(u-s*.21,b+k*.22,.073,.073,.056,.47,carbon)
   }
   fine(()=>{
     for(let i=0;i<8;i++)rod([x,3.17,z],pt(x,z,2.12,2.49,i*twice/8),.027,0xcca77b,bronze);
     for(const s of [-1,1])drum(...pos(a+s*.48,b),.93,1.09,.077,.089,cream,0,6)
   })
 }
 function tenant(n,u,v,w,d,side,h,label){
   parcel(n,u,v,w,d,(x,z)=>{
     const turn=-side*half,L=side%2?d:w,D=side%2?w:d;
     const f=face(x,z,turn),tile=n%3===0?0x454b4e:0x333c45;
     const base=n%3===2?0x937053:n%3===1?0x5b4940:0xae8b61;
     const edge=D/2-.9,door=min(5,L*.41),b=(L+door)/4;
     const wall=(i,j,l,t,m,M,c,r)=>f.wall(i,j,l,t,m,M,c,r,true);
     schools.patch(x,z,w-.25,d-.25,.071,0xcab79b,paver);
     wall(0,-edge,L-.3,.31,0,4.7,0x755442,15);
     wall(0,-edge+1.42,L*.69,1.48,.075,1.04,0x695441);
     for(const k of [-1,1]){
       wall(k*(L/2-.36),0,.58,D-1.4,0,4.7,0x6a4b37,15);
       wall(k*b,edge,(L-door)/2,.31,0,4.7,0x826047,15);
       wall(k*(door/2+.13),edge,.27,.52,.08,4.71,carbon);
       f.wall(k*b,edge+.18,(L-door)/2-.26,.21,.09,.375,0x6c5344);
       f.wall(k*b,edge+.18,(L-door)/2-.26,.17,4.31,4.52,0xc69654,light)
     }
     for(const k of [-1,1])hit(...f.pos(k*(L*.5-.86),0),.86,D*.51,.14,3.21,turn);
     const opaque=n%5===0;
     block(x,z,w,d,4.7,h,base,opaque?0:15);
     f.wall(0,edge+1.1,L+.39,.53,4.7,5.32,0x513e2e);
     f.wall(0,edge+1.3,L+.12,.43,4.66,4.79,lamp,whiteLight);
     if(n%3!==1)f.wall(0,edge+1.67,L+.44,2.1,h-.67,h-.44,0x6f4c31,0,true);
     if(label){
       f.wall(0,edge+1.11,min(L*.93,18),.18,5.51,8.38,0x55392b);
       f.type(label,0,6.89,edge+1.31,min(L*.85,15),1.92,cream)
     }
     if(n===4){
       for(const k of [-1,1]){
         f.wall(k*10.63,edge+.46,.42,.65,.12,h,0xaf8047,bronze);
         f.wall(k*10.6,edge+.93,.13,.17,.48,h-.24,0xffc372,light)
       }
       f.wall(0,edge+1.66,L+.27,2.3,4.48,4.67,0x604837);
       f.wall(0,edge+2.82,L+.45,.14,4.49,4.66,0xf2d393,light)
     }
     if(!label&&n%4!==0){
       const words=['香茗','山色','书屋','咖啡','锦缎','川味','花铺'];
       f.wall(0,edge+.51,7.23,1.38,5.36,7.76,n%2?0x493527:0x374146);
       f.type(words[n%words.length],0,6.51,edge+1.39,4.27,1.5,0xffdda4)
     }
     if(!label&&n%4===0){
       f.wall(0,edge+1,L*.67,.21,5.41,h-.61,base,bronze);
       f.type(n%8?'里':'茶',0,(5.44+h)/2,edge+1.17,2.15,2.15,cream)
     }
     // The two Xili shops flank a narrow lane. Keep both cafe tables and
     // their chairs on the frontage, clear of the full driveable width.
     if([18,21,25,26].includes(n))teaTerrace(f,L,edge,n===21||n===25,n>=25?2.4:4.6);
     pitchRoof(x,z,L+2.21,D+2.48,h,min(4.42,1.4+D*.087),turn,tile);
     fine(()=>{
       const m=ceil(L/2.1);
       const tones=[0xc98d62,0xd3b6a5,0xbf6f4b,0x6a8e83];
       for(const k of [-1,1]){
         const p=k*(L+door)*.25;
         f.wall(p,edge+.17,(L-door)*.5-.28,.04,.34,4.24,n%2?0x654730:0x273339,15);
         for(let j=-1;j<=1;j++){
           const a=p+j*(L-door)*.108;
           f.wall(a,edge+.23,.61,.09,.36,1.53,tones[(n+j+4)%4]);
           f.wall(a,edge+.26,.34,.09,1.54,1.88,tones[(n+j+5)%4],bronze);
           f.wall(a,edge+.29,.69,.17,3.93,4.08,lamp,whiteLight)
         }
       }
       for(let k=0;k<=m;k++){
         const i=(L-.22)*(k/m-.5);
         if(abs(i)>door*.5)f.wall(i,edge+.21,.122,.23,.09,4.7,0x493528);
         if(!label||abs(i)>L*.42)f.wall(i,edge+1.18,.19,.39,4.73,h,0x452f24)
       }
       if(n%2===0)for(let k=0;k<9;k++)f.wall(-L*.428+k*.32,edge+1.36,.117,.34,5.28,h-.35,0x916f4c);
       f.wall(0,-edge+1.24,1.3,1.13,1.04,1.29,0x3a4141);
       for(const k of [-1,1]){
         f.wall(k*L*.27,0,.15,D*.49,3.84,3.95,lamp,whiteLight);
         f.wall(k*(L*.5-.86),0,.86,D*.51,.14,1.02,0x896341);
         for(let j=0;j<4;j++)f.wall(k*(L*.5-.62),0,.92,D*.52,1.08+j*.69,1.14+j*.69,0x744f35)
       }
     })
   },n%4?'#a69789':'#b0a795')
 }
 function* lanes(){
   district(28,'成都太古里 · 春熙路商圈',345,-21,242,169,24,317,2010);
   destination('成都太古里','顺着章华里走过暖色橱窗和灰瓦屋檐。沿北糠市街北行，在水景广场可见大慈寺的红墙。',
     ['太古里','成都远洋太古里','欣庐','章华里','笔帖式街','太古里水景广场','Taikoo Li'],
     244,29,279,36,8,[228,39,21,301,-22,6.7,53],.14);
   court(349,-22,225,151,0xb4afa8);
   court(258,-195,38,195,0xb4afa8);
   court(342,-197,137,198,0xb4afa8);
   court(399,-86,41,24,0xb4afa8);
   court(333,-87,70,39,0xbcb3a8);
   // Address suffixes 1–6 retain the relative order of the original
   // north and south rows. No through route is taken up by a building.
   const row=[
     [1,251,-71,19,33,3,10.28,'TAIKOO LI'],
     [2,316,-44,30,16,2,11.2],
     [3,387,-45,28,15,0,10.4],
     [4,279,36,16,24,3,9.64,'成都太古里'],
     [5,312,32,39,28,2,11.6],
     [6,402,39,35,15,2,9.6],
     [7,248,-19,15,42,3,11.3,'成都太古里'],
     [8,281,-34,18,16,2,8.7],
     [9,281,-9,18,21,0,8.6],
     [10,315,-12,31,30,3,10.9],
     [11,357,-43,26,17,2,9.8],
     [12,359,-12,29,23,0,11.2],
     [13,363,17,31,13,2,10.6],
     [14,363,39,32,14,0,10.25],
     [15,402,12,33,19,2,9.6],
     [16,401,-16,34,23,3,12.26],
     [17,414,-45,16,16,2,9.25],
     [18,368,-80,21,28,3,9.68],
     [19,392,-80,17,28,0,11.2],
     [20,411,-80,13,28,0,10.51],
     [21,288,-80,26,29,1,11.4]
   ];
   for(let i=0;i<row.length;i++){tenant(...row[i]);if(i%4===3)yield}
   // Clear pool either side of the walking axis, narrow crossing and
   // terrace lamps. Match the walkable deck height to the flagstones.
   const [X,Z]=point(331,-79);
   for(const s of [-1,1]){
     const x=X+11.7*s;
     box(x,Z,15,20,.049,.24,0x8c8374);
     box(x,Z,14.3,19.3,.24,.268,0x3a999e,water);
     for(const i of [-1,1]){
       block(x,Z+i*10.85,13.44,.68,.11,.53,0x73523d);
       lampPost(x+i*8.26,Z+10.8,3.44)
     }
     tree(X+22.15*s,Z-10.54,8.82);
     tree(X+22.15*s,Z+11.43,7.6);
   }
   for(let j=0;j<4;j++)tree(...point(302+j*9,54),6.8+j*.2)
   for(const [u,v] of [[269,18],[258,38],[285,-51],[279,-52],[310,-29],[370,3],[383,39],[399,-33],[414,26],[365,-31]]){
     tree(...point(u,v),6.97)
   }
   // Raised connections tie adjacent upper galleries together. They
   // clear the full vehicle height below and can be repaired individually.
   for(const [n,u,v,w,d] of [[22,294.75,-10,11,4.1],[23,337.25,-14,14.1,3.9],[24,427,16,19,3.5]]){
     parcel(n,u,v,w,d,(x,z)=>{
       block(x,z,w,d,5.36,5.73,0x57483a);
       for(const s of [-1,1]){
         block(x,z+s*d*.46,w,.16,5.68,6.97,0x4d7484,pane);
         box(x,z+s*d*.46,w,.22,6.9,7.04,0x544333)
       }
       block(x,z,w,d+.21,7.94,8.29,0x403a33);
       for(const s of [-1,1])block(x,z+s*d*.45,w,.21,5.53,7.99,0x48616e,pane)
     })
   }
   yield;
   district(28,'太古里 · 西里',265,-198,65,192,21,280,1460);
   for(const r of [[25,259,-127,25,32,1,11.57],[26,260,-170,24,36,1,12.2],
     [27,255,-230,15,46,3,11.92],[28,269,-273,39,24,0,9.73]])tenant(...r);
   yield;
   district(28,'太古里 · 东里',437,-130,151,366,22,305,1590);
   court(438,-133,70,345);
   court(488,4,50,91);
   const east=[
     [29,416,-128,21,26,1,10.73],[30,416,-157,23,22,1,11.27],
     [31,416,-184,23,19,1,10.4],[32,416,-215,23,29,1,11.08],
     [33,415,-249,20,22,2,10.7],[34,396,-276,57,30,2,11.9],
     [35,455,-284,23,15,3,10.8],[36,455,-256,23,19,3,10.21],
     [37,457,-227,23,24,3,10.7],[38,457,-188,24,30,3,10.4],
     [39,447,-91,15,23,0,8.02,'马家巷'],
     [40,444,-44,20,17,0,10.8],[41,473,-39,26,32,3,9.4],
     [42,457,38,48,16,2,11.09],[43,496,18,21,51,3,12.7]
   ];
   for(let i=0;i<east.length;i++){tenant(...east[i]);if(i%4===2)yield}
   for(const v of [-5,-99,-141,-195,-245]){
     tree(...point(445,v),6.88);
     lampPost(...point(445,v+3),4.8)
   }
   yield
 }
 // A separate series of repairable walls, halls and courts around the
 // old north/south axis. The three openings are cut through the portal.
 function* monastery(){
   district(81,'成都大慈寺',338,-200,121,202,28,341,1730);
   destination('大慈寺','从红墙的三道拱门入寺，穿过弥勒殿和观音殿之间的庭院，北侧是大雄宝殿与藏经楼。',
     ['大慈寺','大圣慈寺','弥勒殿','大雄宝殿','大慈寺路','Daci Temple'],
     331,-93,331,-108,5.52,[329,-70,6,332,-115,6,55],.19);
   court(336,-183,99,148,0xb2aaa1);
   court(330,-276,54,37,0xaea599);
   court(331,-181,6.4,140,0xc2c1b7,.049);
   const ochre=0xac493b,clay=0x786953,timber=0x653624,roof=0x564b45;
   parcel(1,331,-109,43,3.82,(x,z)=>{
     block(x,z,43,2.51,5.61,8.41,ochre);
     for(const s of [-1,1]){
       block(x+18.4*s,z,6.2,2.5,0,5.64,ochre);
       block(x+6.53*s,z,8.24,2.5,0,5.63,ochre);
       for(const i of [6.53,18.4])box(x+i*s,z+1.2,i>7?6.26:8.31,.56,0,.94,0x897c76);
       box(x+6.5*s,z+1.29,6.65,.26,1.3,5.97,0x775d46);
       box(x+6.5*s,z+1.46,6.15,.18,1.62,5.68,0x433d36);
       for(let j=0;j<3;j++){
         const P=[x+6.5*s,3.63,z+1.69];
         for(let k=0;k<8;k++){
           const t=k*PI/4+j*.45,T=t+.47;
           rod([P[0]+cos(t)*(.43+j*.63),3.63+sin(t)*(.42+j*.45),P[2]],
             [P[0]+cos(T)*(.43+j*.63),3.63+sin(T)*(.42+j*.45),P[2]],.132,0xb08a50,bronze)
         }
       }
     }
     for(const i of [-13,0,13]){
       const C=x+i,r=i?2.35:2.41;
       for(const s of [-1,1]){
         block(C+s*(r-.21),z,.43,2.72,.07,3.06,clay);
         for(let j=0;j<9;j++){
           const k=half*j/9,t=k+half/9,p=C+s*r*cos(k),b=C+s*r*cos(t);
           const a=3.04+r*sin(k),A=3.04+r*sin(t);
           rod([p,a,z+1.29],[b,A,z+1.29],.22,clay);
           for(const n of [-1,1])quad([p,a,z+n*1.25],[p,5.68,z+n*1.25],[b,5.68,z+n*1.25],[b,A,z+n*1.25],ochre);
           quad([p,a,z-1.25],[p,a,z+1.25],[b,A,z+1.25],[b,A,z-1.25],clay);
           hit((p+b)/2,z,abs(p-b),2.51,(a+A)/2,5.69)
         }
       }
     }
     box(x,z+1.26,10.17,.58,5.98,8.09,0x74523a,bronze);
     sign('寺慈聖大',x,7,z+1.6,8.56,1.65,0xe4bb65);
     box(x,z,43.93,3.36,8.32,8.67,clay);
     pitchRoof(x,z,44.16,4.32,8.65,1.37,0,roof);
     for(let j=-9;j<=9;j++){
       const H=10.22+(j===0?1.68:abs(j)<3?.95:.46);
       drum(x+2.15*j,z,10.05,H,.36,.165,clay,bronze,6)
     }
   },'#c3947b');
   for(const [n,u,v,w,d] of [[2,297,-109,25,1],[3,368,-109,31,1],[4,288.2,-178,1,137],[5,387,-178,1,138],[6,328,-294,47,.96]]){
     parcel(n,u,v,w,d,(x,z)=>{
       block(x,z,w,d,0,3.93,ochre);
       box(x,z,w+.15,d+.15,0,.65,clay);
       box(x,z,w+.48,d+.48,3.74,4.21,roof)
     },'#bc6d57')
   }
   yield;
   const halls=[
     [7,331,-123,33,14,6.9,'弥勒殿'],
     [8,331,-146,16,11,6.31,'药师殿'],
     [9,331,-183,25,15,8.54,'观音殿'],
     [10,330,-238,38,18,12.08,'大雄宝殿'],
     [11,331,-278,36,18,12.45,'藏经楼'],
     [12,296.4,-237,13,18,7.73,'祈福殿'],
     [13,305,-202,12,43,6.13],[14,368,-214,28,61,7.11],
     [15,301,-140,16,39,5.61],[16,370,-143,18,41,6.64]
   ];
   for(const [n,u,v,w,d,h,label] of halls){
     parcel(n,u,v,w,d,(x,z)=>{
       const main=n===10||n===11,open=n===7||n===8||n===9;
       block(x,z,w,d,0,.24,0x9b9081);
       box(x,z,w+.6,d+.76,.24,.36,0xaf9f8e);
       if(open){
         for(const s of [-1,1])block(x+s*(w+4)*.25,z,(w-7.2)/2,d-4,.23,h,timber,15);
         block(x,z,w-2,d-3.5,h-.84,h,timber)
       }else block(x,z,w-2.42,d-3,.24,h,timber,15);
       for(const s of [-1,1]){
         const Z=z+s*(d/2-.36),N=2*max(1,round(w/8))+1;
         for(let j=0;j<=N;j++){
           const X=x+(w-1)*(j/N-.5);
           drum(X,Z,.21,h,.23,.206,0x9c372c,0,6);
           diskHit(X,Z,.224,.24,h);
           box(X,Z,.85,.92,h-.88,h-.59,clay);
           box(X,Z,1.12,1.24,h-.58,h-.22,0x9b784a)
         }
         box(x,Z,w+.91,.93,h-.24,h+.12,0x7c3021)
       }
       if(label){
         box(x,z+d/2,9.25,.63,h-2.57,h-.67,0x2e2a29);
         sign(label,x,h-1.64,z+d/2+.37,7.64,1.47,0xf0bc55)
       }
       if(main){
         pitchRoof(x,z,w+2.43,d+3,h,3.6,0,0x645649);
         block(x,z,w-3,d-3,h+.13,h+4.81,timber,15);
         schools.tileRoof(x,z,h+4.76,w-.12,d+1.1,4.5,w*.72,true)
       }else pitchRoof(x,z,max(w,d)+2,min(w,d)+2.85,h,min(4.32,2.37+.1*min(w,d)),d>w?half:0,0x5b5350)
     },'#b18c71');
     if(n===10||n===11||n===14)yield
   }
   for(const [a,b] of [[318,-205],[346,-207],[315,-164],[344,-165],[316,-138],[347,-141],
     [292,-180],[362,-174],[319,-257],[342,-257],[351,-216],[317,-221]])tree(...point(a,b),10.5);
   yield
 }
