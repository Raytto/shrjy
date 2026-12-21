// Surveyed D4 only. The new driveway runs east alongside the south
// facade. A covered landing turns north into the original B1 aisle.
const southStart=-32.3,southEnd=-7.5,southCover=-13.6,southZ=42.72,southHalf=3.85;
const portal=uniforms.d4South={value:new T.Vector4()};
const southGrade=u=>-depth*clamp((u-southStart)/(southEnd-southStart));
const southBay=(u,v)=>v>=36.3&&v<=46.75&&u>=southStart-.13&&u<=7;
function garageLabel(p){
 const b=lots[0];
 if(!b?.active||!b.southGate||p.y>2.5)return;
 const u=p.x-b.x,v=p.z-b.z;
 if(u>=-50&&u<=-24&&abs(v-garageZ)<3.75)return 'D4 · 西侧车库';
 if(u>=-47&&u<=southEnd&&abs(v-southZ)<4&&
    (u<southCover||p.y<-.2))return 'D4 · 南楼车库';
 if(p.y< -1.5&&at(p.x,p.z)===b)return 'D4 · 地下车库 B1'
}
function parkingPins(extra){
 const b=lots[0];
 if(!b?.southGate)return;
 for(const [i,name,u,v,ramp] of [[0,'西侧',gate,garageZ,b.entrance.garage],[1,'南楼',southStart,southZ,b.southGate]]){
   const x=b.x+u,z=b.z+v;
   extra(1070+i,'parking','乐狗 D4 · '+name+'车库','D4 '+name+'车库',x,z,x-3.8,z+1.76,
     'B1 双向通行 · 靠右入库，可从另一侧驶出',()=>b.active&&!ramp.dead&&!ramp.falling)
 }
}
function garageSkin(id,g){
 const parking=id===655;
 g.fillStyle=parking?'#ecefeb':'#241e20';g.fillRect(0,0,512,512);
 g.textAlign='center';g.textBaseline='middle';
 function ink(str,x,y,w,h,c){
   g.fillStyle=c;g.save();g.translate(x,y);
   g.font='800 108px "Microsoft YaHei UI",Arial,sans-serif';
   g.scale(w/g.measureText(str).width,h/108);g.fillText(str,0,0);g.restore()
 }
 if(parking){
   g.fillStyle='#154c8e';g.fillRect(29,29,454,454);
   ink('P',153,278,162,344,'#fff');ink('→',365,242,201,318,'#fff')
 }else{
   ink(id===653?'南楼出口':'南楼入口',256,185,294,228,'#fffaf0');
   ink(id===653?'E X I T':'E N T R A N C E',256,385,id===653?99:225,116,'#ece1cf')
 }
}
function southGarage(b,{p,f,round}){
 const X=southStart,Z=southZ,w=southHalf,H=-depth,end=southEnd,roof=southCover;
 const white=0xe5e5dc,blue=0x14569e,ink=0x242322;
 const {o,layer,L}=ramp(b,X,Z,end,Z,0,H,2*w,0x777872);
 b.southGate=o;
 layer(.008,0,L,.016,.116,0xedb133,4);
 // Under the apron is a full-width manoeuvring space. Both retaining
 // walls and ceiling are separate from the ramp collider.
 const span=(a,b)=>(a+b)*.5;
 p(0,'floor',span(end,7),H-.112,41.5,7-end,.224,10.2,0x777e81,48,0,4,3);
 p(0,'floor',span(roof,7),-.136,41.5,7-roof,.25,10.2,0x858983,48,0,4,3);
 for(const [x,z,a,d] of [[6.9,41.48,.21,10.28],[span(end,6.94),46.64,6.94-end,.21],
    [end,37.62,.21,2.52]]){
   const wall=p(0,'wallInner',x,H*.5,z,a,depth,d,0xc5c5ba,48);
   f(wall,x,H+1.18,z,a+.04,.91,d+.04,teal);
   f(wall,x,H+1.74,z,a+.054,.095,d+.054,yellow,7)
 }
 boardAt(b,0,6.738,H+1.7,41.38,3.32,.93,568,-HPI,coal);
 boardAt(b,0,.03,-.73,46.435,3.19,.709,569,PI,coal);
 for(const x of [-10.01,-5.5,.15,5.2]){
   const o=p(0,'trim',x,-.31,Z,.403,.12,3.74,ink,5);
   f(o,x,-.38,Z,.347,.045,3.61,0xfff6d5,7)
 }
 for(const sign of [-1,1]){
   const z=Z+sign*(w+.083);
   for(let i=0;i<14;i++){
     const step=(end-X)/14,x=X+(i+.5)*step,h=southGrade(x+step*.51),top=x<roof?.53:0;
     const side=p(0,'trim',x,(top+h)*.5,z,step+.01,top-h,.207,white,48);
     f(side,x,top-.32,z-.111*sign,step,.21,.021,i%2?ink:yellow,4);
     for(let j=0;j<3;j++){
       const q=x+(j-1)*step/3;
       f(side,q,southGrade(q)+.022,Z+sign*w*.5,.048,.021,3.36,0xb1b4ac,4)
     }
   }
   const mid=span(X,roof),run=roof-X;
   const rail=anchor(b,'trim',b.x+mid,.827,b.z+z,run,.716,.106,ink);
   f(rail,mid,.56,z,run,.082,.355,0xf1f3ec,48);
   for(let i=0;i<=36;i++)f(rail,X+run*i/36,.876,z,.038,.566,.046,ink,5);
   for(let y of [.697,1.158])f(rail,mid,y,z,run,.055,.06,ink,4);
   for(let i=0;i<7;i++){
     const hedge=p(0,'trim',X+run*(i+.5)/7,.39,z+sign*.502,run/7,.772,.618,0x334f22,52);
     f(hedge,X+run*(i+.5)/7,.84,z+sign*.502,run/7+.016,.22,.672,i%2?0x49742c:0x467034,52)
   }
   const leg=p(0,'trim',roof,.57,z,.49,1.16,.452,white,48);
   f(leg,roof,.563,z,.324,1.19,.511,white,48);
   boardAt(b,0,roof-.27,.627,Z+sign*1.94,3.719,.77,sign<0?653:654,-HPI,ink);
   // White approach arrows and a low segmented rubber speed strip.
   const lane=Z+sign*1.92,base=X-6.05;
   f(leg,base,.017,lane,2.71,.021,.162,white);
   for(const v of [-1,1])f(leg,base+sign*.93,.018,lane+v*.373,1.121,.022,.153,white,4,sign*v*.749);
   for(let j=0;j<10;j++)f(leg,X-8.47,.029,Z+sign*(.201+j*.379),.372,.064,.374,j%3===0?yellow:ink,4)
 }
 const lintel=p(0,'trim',roof,.577,Z,.41,1.15,7.99,white,48);
 f(lintel,roof,1.18,Z,.554,.103,8.31,0xf0eee4,48);
 for(let j=0;j<17;j++)f(lintel,roof-.252,1.488,Z+(j-8)*.482,.056,.575,.042,ink,5);
 f(lintel,roof-.252,1.774,Z,.071,.069,7.95,ink);
 // Slim dual barrier pedestal and blue access terminal.
 const post=X-1.79;
 const cabin=b.barrier=p(0,'trim',post,.711,Z,1.33,1.422,.59,blue,4);
 f(cabin,post,1.695,Z,1.182,.851,.533,0x304457,5);
 for(const x of [-.605,.605])for(const z of [-.277,.277])
   f(cabin,post+x,1.722,Z+z,.062,.92,.069,white,4);
 f(cabin,post,2.181,Z,1.582,.155,.851,blue);
 f(cabin,post-0.678,.908,Z,.065,.31,.337,0x93ffcd,7);
 for(const s of [-1,1]){
   f(cabin,post,1.045,Z+s*.314,.284,.3,.142,ink,5);
   f(cabin,post,1.052,Z+s*.404,.118,.172,.109,white,5)
 }
 for(let j=0;j<5;j++){
   const x=X-3.6-j*2.34;
   const base=p(0,'trim',x,.042,Z,.24,.084,.204,0xbb2718);
   round(base,x,.443,Z,.102,.864,.102,0xe53518,4);
   for(const y of [.534,.682,.818])round(base,x,y,Z,.113,.073,.113,yellow,7);
   f(base,x,.015,Z,1.572,.021,.099,yellow,4)
 }
 // Free-standing P board at the older north-west driveway.
 const pole=p(0,'trim',gate-.57,1.041,garageZ-4.23,.137,2.09,.151,silver,5);
 f(pole,gate-.57,1.724,garageZ-4.23,.132,.909,1.401,white);
 f(pole,gate-.648,1.724,garageZ-4.23,1.343,.871,.03,0xffffff,655,-HPI)
}
function arms(dt,view){
 const b=lots[0],o=b?.barrier;
 if(!o||o.dead||o.falling||!b.active||abs(view.x-o.x)>76||abs(view.z-o.z)>76)return;
 const c=vehicle||player;
 const near=c&&abs(c.x-o.x)<15&&abs(c.z-o.z)<7&&c.y> -3.7;
 const t=o.open=damp(o.open||0,near?1:0,near?10:3.1,clamp(dt||.016,.001,.1));
 const a=t*1.45;
 for(const sign of [-1,1])for(let i=0;i<8;i++){
   const d=.209+i*.413;
   form(null,o.x,1.049+d*sin(a),o.z+sign*(.405+d*cos(a)),.097,.096,.417,i%2?0xe6e8ec:0x1a64ae,4,0,-sign*a,0,1,1,1,dyn)
 }
}
