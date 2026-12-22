// Small, walk-up street stalls share the ordinary seat ledger and the lifetime of their chassis.
Object.assign(civicSigns,{
 519:['钟水饺','CHILI  DUMPLINGS','#9d3224','#ffefb1'],
 520:['手搓冰粉','ICE  JELLY','#1b625d','#ffecac'],
 521:['蛋烘糕','EGG  PANCAKES','#7b3520','#ffe2a3'],
 522:['皇庭小集','MARKET   /   17:00','#323f45','#ffe5aa'],
 643:['铁板炒面','WOK   NOODLES','#9b2e1c','#fff0b5'],
 644:['肉蛋堡','EGG   BURGER','#ffd36d','#632612'],
 645:['蛋烘糕','CHENGDU   PANCAKES','#b73240','#fff7d7'],
 646:['蛋炒饭','EGG   FRIED   RICE','#1c674e','#ffe9a1'],
 647:['云南米线','RICE   NOODLES','#214971','#fff5da']
});
const ChengduStalls=(()=>{
 const {menu,sites:atlas,base}=/*@chengdu-stalls*/{};
 /* @include gameplay/stalls/placement.js */
 /* @include gameplay/stalls/service.js */
 /* @include gameplay/stalls/signs.js */
 /* @include gameplay/stalls/art.js */
 return {tick,draw,shadows,reset,near,find,blocked,lowerHands,offer,welcome,mark,cooling,inspect,nearby,serving,
   receiptTitle:p=>menu[p.menu][0]}
})();
const Daylife=(()=>{
 const food=[],colors=[0xc94229,0x168581,0xe58a31],wood=0xa66946,iron=0x232e33;
 const market=/*@river-menu*/[];
 const hejiMenu=/*@heji-menu*/{};
 /* @include city/software-park/heji.js */
 /* @include city/software-park/river-stalls.js */
 /* @include city/software-park/street-food.js */
 function stall([x,z,a,style,title,price,hp],mealId){
   const i=style-5;
   const co=cos(a),si=sin(a),cr=colors[i],o=piece(null,'bench',x,.572,z,2.292,.755,.81,cr,48,0,a);
   function f(u,y,v,w,h,d,c,t=4,r=0,mat=stat,turn=0){form(o,x+co*u+si*v,y,z+co*v-si*u,w,h,d,c,t,a+turn,r,0,1,1,.999,mat)}
   f(0,1,0,2.499,.153,1.053,wood,51);
   for(let j of [-1,1]){
     f(j*1.106,1.708,-.313,.077,1.713,.084,iron);
     f(j*.911,.222,.365,.44,.15,.445,iron,4,HPI,pillars);
     f(j*.911,.222,.441,.221,.029,.22,0xb7b6a3,4,HPI,pillars);
     f(j*.983,1.953,.657,.258,.357,.236,0xec4f27,7,0,pillars);
     f(j*.983,2.217,.657,.078,.193,.078,iron);
     f(j*.983,1.73,.657,.094,.104,.094,0xf3b538);
     f(j*.834,.606,.408,.056,.485,.036,0xffd074)
   }
   for(let j=-5;j<=5;j++){
      const c=j%2===0?cr:0xffefc5;
      f(j*.261,2.458,0,.264,.109,1.863,c,4,.185);
      f(j*.261,2.212,.896,.265,.221,.059,c)
   }
   f(0,.599,.422,1.498,.535,.04,0xffffff,519+i);
   f(0,2.389,.976,1.531,.498,.065,0xffffff,519+i);
   f(0,2.121,.969,1.48,.039,.081,0xffc771,7);
   for(let k=0;k<5;k++){
     const u=-1+k*.251,col=[0xe37024,0x7aa146,0xedbb57,0xdd4d28,0xb53b29][k];
     f(u,1.141,.082,.241,.121,.372,0xdbd8bc,4,0,pillars);
     f(u,1.209,.082,.204,.034,.252,col,4,0,pillars)
   }
   f(.721,1.177,0,.634,.202,.57,i===1?0xabbebd:0x393b38,4,0,pillars);
   f(.721,1.276,0,.564,.016,.51,[0x8d3521,0xecdea9,0xf3ba47][i],4,0,pillars);
   for(let j=0;j<7;j++)f(.721+.188*sin(j*.898),1.307,.187*cos(j*.898),.095,.065,.114,i===2?0xe19c40:i===1?0xbd6451:0xf7d392,0,0,greens);
   let p=addOutdoorSeat(o,a,title);Object.assign(p,{mealId,price,hp,food:i,kind:'food',reach:2.68,y:1.33,x:x+si*.469,z:z+co*.469,smx:x+co*.72,smz:z-si*.72});
   food.push(p)
 }
 function cafe(x,z,hue,a=0){
   const o=piece(null,'bench',x,.737,z,1.222,.137,1.222,wood,51,0,0,1,1,1,pillars);
   const f=(y,w,h,c,mat=pillars)=>form(o,x,y,z,w,h,w,c,4,a,0,0,1,1,1,mat);
   f(.103,.57,.16,iron);f(1.412,.081,2.74,iron);f(2.427,3.31,.172,hue);f(2.554,2.77,.113,hue);f(2.657,1.79,.122,hue);f(2.766,.641,.099,0xffefbc);f(2.353,3.318,.062,0xffefbc);
   for(let i=0;i<3;i++){
     const A=a+i*2.094,S=sin(A),C=cos(A),X=x+S*1.089,Z=z+C*1.089;
     form(o,x+S*.383,.883,z+C*.383,.106,.16,.106,0xffefd1,4,0,0,0,1,1,.94,pillars);
     let r=piece(null,'bench',X,.423,Z,.522,.077,.506,0x965739,51,0,A);
     form(r,X,.23,Z,.413,.43,.37,iron,4,A);form(r,X+S*.211,.681,Z+C*.211,.538,.53,.081,wood,51,A);
     addOutdoorSeat(r,A+PI,'树下小坐')
   }
 }
 function line(u,U,v){
   const [x,z]=gp(42,u,v),w=gx(42,U)-x,n=ceil(w/11);
   for(let i=0;i<=n;i++){
     const px=x+w*i/n,o=piece(null,'bench',px,1.673,z,.093,3.33,.103,iron);
     form(o,px,.263,z,.574,.526,.574,0x806e59,48);
     form(o,px,3.393,z,.224,.173,.202,0xfecd8e,7);
     if(i===n)break;
     for(let j=0;j<8;j++){
       const t=j/8,h=3.347-1.397*t*(1-t),X=px+w/n*t,L=w/n/8;
       const A=Math.atan2(1.397*(2*t+.125-1)/8,L);
       form(o,X+L*.5,h+L*Math.tan(A)*.5,z,L+.014,.023,.022,iron,4,0,0,A);
       if(j!==0){
         form(o,X,h-.08,z,.036,.153,.036,iron);
         form(o,X,h-.201,z,.151,.179,.156,j%4?0xffd289:0xff6a2c,7,0,0,0,1,1,1,greens)
       }
     }
   }
 }
 function build(){
   food.length=0;
   heji.install();
   for(let [u,v,r,k] of [[645,775,1.32,7],[645,793,1.186,10],[646,804,1.291,4],[732,776,1.29,10],[732,789,1.33,3],[732,803,1.203,9],[680,812,.97,7],[699,812,1.24,3]]){
      const [x,z]=gp(42,u,v);
      if(obAt(x,.08,z,1.82,3.28))continue;
      const o=piece(null,'bench',x,.221,z,2.522,.442,2.53,0x8c867c,48);
      form(o,x,.483,z,2.276,.129,2.271,0x53723f,52);compactTree(x,z,r,k)
   }
   for(const [u,v,i] of [[651,798,0],[659,802,1],[669,805,0],[720,801,1],[725,792,0],[713,805,1]]){
      const [x,z]=gp(42,u,v);
      if(!obAt(x,.183,z,1.956,2.896))cafe(x,z,i?0x305f58:0xb6432d,u*.319)
   }
   market.forEach((row,id)=>{if(row[3]>=5&&id!==market.length-1)stall(row,id)});
   line(642,680,808);line(699,731,808);
   stall(market.at(-1),market.length-1);
   const cart=food[food.length-1].o;
   market.forEach((row,id)=>{if(row[3]<5)riverCart(row,id)});
   form(cart,-63.218,.021,176.42,3.482,.031,3.993,0xd3c1a7,48,0,0,0,3,4)
 }
 function start(g){
   g.tasted=0;
   let host=0,stall=0;
   for(let p of houses.find(b=>b.hosts)?.hosts||[]){
     const {x,z,a}=p,n=civilian(x,z,[[x+.41,z-.41],[x-.407,z+.407]]);
     n.walkHome='nsdesk'+host++;
     dress(n);Object.assign(n,{life:64,vital:64,rescuedDown:0,variant:1+(n.id%2)*4,a,heading:a,carry:0,card:0xd39953,work:true,cc:true,courier:false,palette:0x233862,vendor:p,role:4})
   }
   for(const p of food){
     const {o,a}=p,U=cos(a),V=sin(a),X=o.x-V*.965,Z=o.z-U*.965;
     let n=civilian(X,Z,[[X+U*.441,Z-V*.441],[X-U*.442,Z+V*.442]]);
     n.walkHome='nsstall'+stall++;
     dress(n);Object.assign(n,{life:64,vital:64,rescuedDown:0,variant:0,a,heading:a,carry:0,card:0,work:false,courier:false,palette:p.apron??colors[p.food],vendor:p,role:8});p.host=n
   }
 }
 function localBonus(p){
   const i=p.food,g=guard;
   let q=0;
   if(i===0){q=addSnacks(1);g.snackAt=max(g.snackAt||0,g.time+3.6)}
   if(i===1){q=min(20,max(0,g.maxWard-g.ward));g.ward+=q}
   if(i===2){q=30;g.espresso=max(g.espresso,q)}
   g.tasted|=1<<i;
   return q?['附赠鱼干 +1','护盾 +'+ceil(q),'跑速 +28% · 30 秒'][i]:''

 }
 function draw(){
   ChengduStalls.draw();heji.draw();
   const c=camera.position;
   for(const p of food){
      if(!liveStop(p)||abs(c.x-p.x)>32||abs(c.z-p.z)>32||abs(c.y)>14||p.food===1)continue;
      for(let j=0;j<6;j++){
        const t=(sim*.765+j*.177)%1,w=(.05+.047*t)*(1.-t*.8),X=p.smx+.138*sin(j*2.23+t*4)+t*t*.212;
        frag.add(trs(m1,X,1.334+t*.65,p.smz+.113*cos(j*1.89+t*2),w,w*1.49,w,j),0xefe4d3,4)
      }
   }
 }
 return {build,food,start,draw,heji,meal,served,mealCharge,eating,cancelled,chew,interrupt,pitch,hail}
})();

