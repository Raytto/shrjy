 function skin(id,g){
   if(id<572||id>583)return false;
   g.save();
   const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
   const word=(s,x,y,n,c,w=490)=>{g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.font='800 '+n+'px "Microsoft YaHei",sans-serif';g.fillText(s,x,y,w)};
   const stroke=(p,w,c)=>{g.beginPath();for(let j=0;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);g.lineCap='round';g.lineJoin='round';g.lineWidth=w;g.strokeStyle=c;g.stroke()};
   const grad=(a,b)=>{const t=g.createLinearGradient(0,0,0,512);t.addColorStop(0,a);t.addColorStop(1,b);rect(0,0,512,512,t)};
   const milk='#ffefc9',amber='#ffb640',jade='#68e8cc';
   if(id===572){
     // Four shelves per panel. Singles, stacks and bookends share one draw.
     const cloth=['#e9e5d9','#e6b981','#743f35','#f7f8ee','#6f9091','#474762','#b5834d','#eedad3','#b85e43','#46817f','#544338'];
     grad('#322320','#1b161b');
     for(let row=0;row<4;row++){
       const floor=125+128*row;
       for(let i=0;i<2;i++){
         const start=10+i*251;
         let x=start;
         for(let j=0;j<17&&x<start+216;j++){
           const code=(row*137+i*53+j*9+j*row*3)%43;
           if(j===4&&((i+row)%3===1)){
             let y=floor;
             for(let k=0;k<5;k++){y-=13;rect(x+(k%2)*4,y,78-k*3,11,cloth[(row+k)%11]);rect(x+7,y+2,39,2,'#fff8')}
             x+=84;continue
           }
           const h=62+code,w=10+code%12;
           rect(x,floor-h,w,h,cloth[(code+j)%11]);
           rect(x+2,floor-h+6,w-4,3,'#fff7');rect(x+4,floor-h+17,2,h*.39,'#28121888');
           if(code%3!==0)rect(x+1,floor-13,w-2,6,'#f7e9cabc');
           x+=w+1
         }
       }
       rect(0,floor,512,11,'#6b4437');rect(0,floor,512,2,'#ba8961')
     }
     for(let x of [0,249,504])rect(x,0,13,512,'#664235')
   }else if(id===573){
     rect(0,0,512,512,'#c39b65');rect(12,12,488,488,'#4a3025');
     for(let i=0;i<8;i++)for(let j=0;j<8;j++){
       const x=20+i*59,y=20+j*59;
       rect(x,y,59,59,(i+j)%2?'#4b6252':'#f5e5c3');
       rect(x+1,y+2,57,2,'#fff1')
     }
   }else if(id===574){
     grad('#123f3a','#092423');
     rect(18,21,476,6,amber);rect(18,482,476,5,amber);
     word('D4   /   COFFEE',256,82,54,milk);
     for(const [i,v] of ['AMERICANO','CAFFÈ LATTE','FLAT WHITE','MATCHA','ICED TEA'].entries()){
       const y=164+i*63;
       dot(46,y,9,i%2?jade:amber);word(v,204,y,29,milk,253);word('0.00',431,y,32,jade,86)
     }
   }else if(id===575||id===576){
     const night=id===575,cyan=night?'#56eaff':'#ffd169';
     grad(night?'#0f135c':'#7c195e','#190d4b');
     dot(256,207,110,night?'#ff7688':'#57d6cd');
     for(let i=0;i<7;i++)rect(133,167+i*21,244,4+i,'#562068');
     for(let j=0;j<19;j++){
       const h=35+(j*145)%87,x=j*29;
       rect(x,280-h,26,h,'#21143f');
       for(let k=0;k<6;k++)rect(x+6+(k%2)*9,290-h+13*floor(k/2),5,6,k%2?cyan:amber)
     }
     rect(0,280,512,232,'#291558');
     for(let k=0;k<9;k++)stroke([0,283+k*k*3.6,512,283+k*k*3.6],3,'#7c36ab');
     for(let k=-6;k<=6;k++)stroke([256+16*k,280,256+125*k,512],4,cyan);
     rect(183,325,146,83,cyan);rect(193,340,126,37,'#22173e');rect(200,384,112,11,night?'#ff5f95':'#5774f8');
     rect(197,408,24,11,'#090528');rect(291,408,24,11,'#090528');
     word(night?'NEON  LINE':'NIGHT  RUSH',256,64,54,'#ffffdf');
     rect(100,443,312,47,'#18103e');word('PRESS   START',256,468,32,cyan)
   }else if(id===580){
     grad('#373d40','#161c22');rect(11,17,386,478,'#080d14');rect(24,39,360,434,'#202d3d');
     for(let k=0;k<29;k++)rect(27,65+k*13,349,5,'#0d1524');
     rect(349,71,12,379,'#bac0c2');rect(411,37,88,93,'#0d181a');word('12:00',455,82,28,jade,70);
     for(let j=0;j<3;j++)for(let i=0;i<3;i++)rect(411+i*30,164+j*44,23,31,'#778086');
     dot(454,400,41,'#929a9f');dot(454,400,33,'#384048');stroke([454,397,462,371],5,milk)
   }else if(id===581){
     grad('#2b3c48','#162332');g.scale(1,2.4);
     for(let i=0;i<8;i++)stroke([422+i*15,-8,310+i*15,222],8,i%2?'#44606a':'#69847a');
     word('MOVE',181,87,97,'#d1fa73',317);
     word('D4   /   TRAINING CLUB',178,152,22,'#ffffff',305)
   }else if(id===582){
     grad('#9e5a37','#6e3924');
     for(let j=0;j<32;j++){rect(j*16,0,2,512,'#48261f');rect(j*16+2,0,2,512,'#ffbc7a55');if(j%3)rect(j*16+4,0,12,512,'#e8b57411')}
   }else{
     const [t,s,a,b,c]={
       577:['大会议室','A U D I T O R I U M','#40322d','#241f20',milk],
       578:['游戏厅','P L A Y    /    D 4','#322355','#191431',jade],
       579:['员工餐厅','D 4    /    D I N I N G','#8a4b2e','#603116',milk],
       583:['图书馆','D 4    /    L I B R A R Y','#1c524a','#15342e',milk]
     }[id];
     grad(a,b);rect(0,0,512,12,c);rect(0,500,512,12,c);
     g.scale(1,2.63);word(t,256,82,80,c,390);word(s,256,151,21,c,417)
   }
   g.restore();return true
 }
