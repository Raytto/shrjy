// East of D4, beside D7. A connected, open-air B1 garden. Its plan is
// aligned with the terrain's two-metre cells. The east door and furnishings
// use the two entrance references and a raised sign on the glass return.
const EastCourt=(()=>{
 const X=-64,R=-40,Z=178,F=192,B=-4.44;
 const inside=(x,z)=>x>=X&&x<R&&z>=Z&&z<F;
 const rock=0x87868a,tile=0x9d9b98,ash=0xbdbdb4,rail=0xa7afac,dark=0x344147,
  iron=0x4c575f,warm=0xffe4a4,teal=0x33736b,brass=0xfab724;
 const p=(kind,x,y,z,w,h,d,c,t=48,r=0)=>piece(null,kind,x,y,z,w,h,d,c,t,0,r);
 const f=(o,x,y,z,w,h,d,c,t=4,a=0,r=0,k=0)=>form(o,x,y,z,w,h,d,c,t,a,r,k);
 function open(){
   for(let x=X+1;x<R;x+=2)for(let z=Z+1;z<F;z+=2){
     const slab=pavementAt(x,z);
     if(!slab)continue;
     slab.dead=true;slab.court=true;removePavement(slab)
   }
 }
 // Horizontal guardrails with a sloped hand rail following each flight.
 function rails(x,y,z,end,h,back){
   const dx=end-x,dz=back-z,dy=h-y,length=hypot(dx,dz),span=hypot(length,dy);
   const C=(x+end)*.5,W=(z+back)*.5,v=(y+h)*.5,theta=atan2(-dz,dx);
   const n=ceil(length/1.54),owner=anchor(null,'trim',C,v+.534,W,abs(dx)+.091,1.039+abs(dy),abs(dz)+.091,iron);
   // Each sloped rail uses its own posts and rails for contact. Walking
   // up the open centre of a stair must never hit an enclosing box.
   owner.oriented=owner.multi=owner.noDeck=true;
   for(let i=0;i<=n;i++){
     const t=i/n,u=x+t*dx,k=z+t*dz,Y=y+t*dy;
     f(owner,u,Y+.516,k,.073,1.073,.074,iron,5);
     f(owner,u,Y+.056,k,.161,.113,.155,dark,5)
   }
   for(const h of [.244,.49,.74,1.035]){
     const w=h>1?.085:.039;
     f(owner,C,v+h,W,span+.065,w,w,h>1?0xd1d2cb:rail,5,theta,0,atan2(dy,length))
   }
 }
 function flowerBox(x,y,z,w,d,colors,raised=.46){
   const o=p('trim',x,y+raised*.5,z,w,raised,d,0x787779,48);
   o.flowerBase=true;f(o,x,y+raised,z,w+.046,.084,d+.046,0xb1ada7,48);
   f(o,x,y+raised+.12,z,w-.094,.285,d-.084,0x456031,52);
   const along=w>d,len=along?w:d,n=ceil(len/.58);
   for(let i=0;i<n;i++){
     const offset=len*((i+.5)/n-.5),u=x+(along?offset:0),v=z+(along?0:offset);
     const ht=.203+.047*sin(i*171.74+z);
     f(o,u,y+raised+.225,v,along?len/n+.012:w-.102,ht,along?d-.102:len/n+.012,i%2?0x577735:0x719443,52);
     if(colors&&i%4!==3)for(let j=0;j<2;j++){
       f(o,u+.131*(j?1:-1),y+raised+.25+ht*.5,v+.102*sin(i+j*1.61),.176,.116,.141,colors[(i+j)%colors.length],4,i*3.41)
     }
   }
 }
 function stair(){
   const W=3.42;
   // Twelve risers down to a square landing, right turn to the plaza.
   for(let k=0;k<2;k++){
     for(let j=0;j<12;j++){
       const x=k?-57.51:X+(j+.5)*.4,z=k?182+(j+.5)*.4:180.27;
       const top=(j+1+k*12)*B/24;
       const t=p('step',x,top-.136,z,k?W:.403,.272,k?.403:W,0x999895);
       f(t,x+(k?0:.167),top+.009,z+(k?.167:0),k?W:.043,.024,k?.043:W,0x66666a,4);
       if(j===0||j===11)f(t,x+(k?0:.073),top+.011,z+(k?.073:0),k?W:.059,.022,k?.059:W,0xe6c16d,5)
     }
   }
   const stage=p('step',-57.5,B*.5-.17,180.275,3.458,.34,3.47,tile);
   f(stage,-57.49,B*.5+.002,181.81,3.341,.02,.073,dark);
   // Cheek wall and guard posts follow the stair pitch without occupying
   // the usable width of the tread.
   for(let j=0;j<6;j++){
     const y=(j+1)*B/12;
     p('wallInner',X+j*.8+.4,(y+B)*.5,182.095,.807,y-B+.17,.185,0x797777);
     p('wallInner',-59.343,(B*.5+y+B)*.5,182.401+j*.8,.152,max(.126,B*.5+y-B+.185),.811,0x797777)
   }
   p('wallInner',-57.507,B*.75,180.323,3.387,-B*.5,3.29,0x838180);
   rails(X,.047,182.095,-59.286,B*.5,182.095);
   rails(-59.28,B*.5,182.127,-59.28,B,186.839);
   rails(-55.796,B*.5,178.518,-55.796,B*.5,182.035);
   rails(-55.796,B*.5,182.036,-55.796,B,186.838);
   rails(X,0,178.51,-59.237,B*.5,178.51);
   rails(-59.234,B*.5,178.51,-55.807,B*.5,178.51);
   // Grooves in the tactile paving outside the stair head.
   const lip=p('step',X-.287,.014,180.265,.568,.028,3.544,0xa99b79,48);
   for(let j=-3;j<=3;j++)f(lip,X-.28+j*.071,.033,180.263,.024,.01,3.498,0xd1b977,4)
 }
 function fan(frame,o,x,y){
   // Local +z faces the visitor from the far wall.
   const {f,round}=frame;
   f(o,x,y,.354,1.023,1.81,.456,0xaaaeb0,5);
   for(let side of [-1,1]){
     const top=y+side*.402;
     round(o,x-.041,top,.594,.712,.067,.712,0x3b4348,4,0,HPI);
     round(o,x-.041,top,.633,.167,.075,.167,0x757b7b,5,0,HPI);
     for(let j=0;j<5;j++)f(o,x-.041,top,.632,.563,.029,.024,0x737773,5,0,0,j*PI/5);
     f(o,x,top,.657,.718,.023,.021,0x8b908e,4)
   }
   f(o,x,y-.942,.323,1.164,.097,.686,iron,5)
 }
 function arcade(local){
   // Angled view from street level reads as a row of dark B1 shop fronts.
   // A short recess behind the open glass doors connects to the seating.
   const d=local(null,-43.82,185,-HPI),{p,f}=d;
   for(let k=0;k<7;k++){
     const u=k*2-6;
     const canopy=p(0,'floor',u,.044,-1.87,2.004,.28,3.88,0x989991,48);
     f(canopy,u,-.49,.15,2.004,1.047,.354,0x8a898a,48);
     f(canopy,u,-.943,.357,2.004,.202,.12,dark,5);
     f(canopy,u,-1.032,.221,1.734,.034,.091,warm,7);
     f(canopy,u,.245,.196,2.005,.247,.327,ash,48);
     if(k===1||k===2)fan(d,canopy,u,-1.067);
     if(k===1||k===2)continue;
     const panel=p(0,'wall',u,-2.713,-.016,1.994,3.451,.22,k>2&&k<6?0x455358:0x335160,6);
     for(let side of [-1,1])f(panel,u+side*.973,-2.727,.145,.063,3.43,.188,iron,5);
     f(panel,u,-3.896,.148,2,.073,.146,rail,5);
     f(panel,u,-2.01,.135,2,.095,.179,iron,5);
     if(k>=3&&k<6){
       f(panel,u-.69,-2.351,.254,.477,4.058,.427,0x807f80,48);
       f(panel,u+.292,-1.053,.252,1.454,1.838,.235,0x41474b,5);
       for(let j=0;j<14;j++)f(panel,u+.29,-1.918+j*.134,.405,1.47,.052,.103,0x999990,5,0,-.29);
     }
   }
   for(let sign of [-1,1]){
     const u=-3+sign*1.77;
     const jamb=p(0,'wall',u,-3.182,.041,.263,2.516,.539,dark);
     f(jamb,u,-3.111,.35,.099,2.381,.112,0x94a2a2,5);
     f(jamb,u+sign*.422,-3.203,-.205,.897,2.424,.075,0x375265,6)
   }
   const frame=p(0,'trim',-3,-2.106,-.035,3.578,.297,.33,iron);
   f(frame,-3,-2.269,-.011,3.463,.035,.141,0xfeebbb,7);
   const light=p(0,'trim',-3,-.175,-1.874,5.813,.144,.282,warm,7);
   for(let i=0;i<3;i++)flowerBox(-44.937,B,185.27+2.126*i,1.03,1.478,[0xe0bf8c,0xbf5847],.543);
   const seat=p(0,'bench',-2.985,B+.262,-2.98,3.238,.525,.634,0x9e6d42,51);
   addOutdoorSeat(seat,-HPI,'下沉庭院 · 内廊',B);
   f(seat,-2.985,B+.824,-3.254,3.238,.646,.129,0xa77c4c,51);
   for(let k=0;k<4;k++)f(seat,-2.985,B+.626+.14*k,-3.175,3.242,.046,.035,0xdba572,51)
 }
 function garden(){
   // The wall is divided into physical, destructible panels. The bed and
   // stair opening are real terrain instead of a dark patch on the street.
   for(let i=0;i<12;i++)for(let j=0;j<7;j++){
     const x=X+1+2*i,z=Z+1+2*j;
     const o=p('floor',x,B-.118,z,2.001,.236,2.001,(i%3===0||j===4)?0x767678:0x82817f,48);
     f(o,x,B+.008,z+.963,1.986,.015,.04,0xafa99e,4);
     f(o,x+.958,B+.01,z,.048,.019,1.984,i%3===2?0xcfc6b4:0xa29d96,4);
     if(i===6&&j>=2&&j<6)f(o,x-.883,B+.012,z,.162,.024,1.99,0x4c5353,5)
   }
   for(let side of [-1,1]){
     const z=185+side*6.875;
     for(let i=0;i<8;i++){
       const x=X+1.5+i*3;
       const o=p('wallInner',x,B*.5+.137,z,3.001,.274-B,.248,rock);
       f(o,x,-.603,z-side*.102,3.02,1.184,.19,0x969494,48);
       f(o,x,-1.233,z-side*.158,3.01,.194,.229,0x53555a,5);
       f(o,x,.286,z,3,.157,.39,ash,48);
       if(side<0&&i<3)for(let j=0;j<13;j++)f(o,x,-.25-.305*j,z+.139,3,.017,.025,0x636367,4);
       if(side>0&&i>0&&i<7){
         f(o,x,-2.882,z-.162,2.89,2.877,.082,0x3b515b,6);
         for(let k=-1;k<2;k++)f(o,x+k*1.432,-2.859,z-.237,.072,3.002,.12,iron,5);
         f(o,x,-2.136,z-.237,2.92,.059,.12,iron,5)
       }
     }
   }
   for(let i=0;i<7;i++){
     const z=Z+1+2*i;
     const a=p('wallInner',R-.133,B*.5,z,.263,-B,2.003,0x868a89);
     f(a,R-.32,-2.62,z,.129,2.962,1.961,0x4e6563,6);
     if(i>=2)p('wallInner',X+.111,B*.5,z,.222,-B,2.002,rock);
   }
   for(let i=0;i<3;i++)rails(-63.9+i*4.67,.354,Z+.148,-63.9+(i+1)*4.67,.354,Z+.148);
   for(let i=0;i<4;i++)flowerBox(-61+i*6,.339,F-.14,5.992,.763,null,.378);
   for(let i=0;i<3;i++)flowerBox(-48.19+i*3.204,.339,Z+.14,3.201,.681,null,.378);
   for(let i=0;i<2;i++)flowerBox(X+.03,0,184.947+i*4.682,.846,4.664,null,.756);
   for(let i=0;i<2;i++)flowerBox(-43.652,.176,181.5+i*7,.784,6.956,null,.561);
   flowerBox(-52.86,B,179.187,3.995,1.281,[0xd8c6e0,0xe3986a]);
   flowerBox(-47.721,B,190.901,3.254,.981,[0xc57e61,0xf7de94]);
   // A low timber rest bench by the shrubs.
   const bench=p('bench',-52.83,B+.246,180.174,3.35,.492,.597,iron,5);
   addOutdoorSeat(bench,0,'下沉庭院 · 林下长椅',B);
   for(let k=0;k<4;k++)f(bench,-52.83,B+.529,179.968+.142*k,3.483,.076,.123,0xb98a54,51)
 }
 // Blue-grey glazing around the southeast corner and the high internal ribbon.
 function ribbon(d,l,u,y,w,h,south=false){
   const wall=d.p(l,'wall',u,y+h*.5,0,w+.008,h-.015,.306,0x638597,6);
   for(let i=0;i<3;i++)for(let j=0;j<2;j++){
     const x=u+w*(i-1)/3,Y=y+(j+.5)*h/2;
     const light=l>=4?0x87a8ba:l>2?0x7495a8:0x52747f;
     d.f(wall,x,Y,.158,w/3-.057,h/2-.051,.023,(i+j+l)%3===2?light:light-0x070503,6);
   }
   for(let i=-1;i<=1;i++)d.f(wall,u+w*(i-.5)/3,y+h*.5,.194,.048,h,.069,0x42505b,5);
   for(let i=0;i<2;i++)d.f(wall,u,y+h*i*.5+.025,.201,w,.049,.091,0x42505b,5);
   if(l===4&&south)D4Identity.raised(d,wall,u-w*.07,y+2.215,w*.953);
   return wall
 }
 function promenade(grove){
   const flowers=[0xf3d2d0,0xfff0cb,0xc586ac,0xf5f0fc];
   // Raised stone beds and whitewashed trunks along the paved approach.
   for(const side of [-1,1]){
     const x=-90.587,z=191.2+side*8.246;
     if(side>0)flowerBox(x,0,z,1.173,7.087,flowers,.552);
     grove(1501.936,670+side*10.486,.886,side<0?2:1);
     for(let i=0;i<4;i++){
        const u=-93.294-i*6.761,v=191.2+side*(6.153+(i%2)*4.85);
        grove(1619+u*1.25,431+v*1.25,.784+.131*sin(i+side),i===1&&side>0?1:i%3===2?2:0);
     }
     // The ground plane is flush so vehicles and pedestrians share a clear lane.
     const bollard=p('pole',-86.759,.335,191.2+side*2.86,.231,.67,.231,iron,5);
     f(bollard,-86.759,.473,191.2+side*2.86,.244,.144,.244,0xffda54,7)
   }
   flowerBox(-68.626,.006,175.156,.893,3.607,null,.267);
   flowerBox(-68.626,.006,187.839,.893,9.642,null,.267);
   flowerBox(-68.626,.006,207.892,.893,7.122,null,.267);
   for(const [x,z] of [[-68.41,171.452],[-68.516,186.45],[-68.483,204.68],[-68.45,217.59]]){
     grove(1619+x*1.25,431+z*1.25,1.056,1);
   }
   for(let n=0;n<3;n++){
     const z=187.382+n*11.761;
     const light=p('pole',-67.501,1.993,z,.112,3.985,.135,iron,5);
     for(const side of [-1,1])f(light,-67.501,4.066,z+.156*side,.054,.809,.058,iron,5,0,side*-.342);
     f(light,-67.501,4.428,z,.72,.118,.732,dark,5);
     f(light,-67.501,4.346,z,.628,.066,.649,0xffebb9,7);
     lamps.push({o:light,x:-67.501,y:4.19,z,noHalo:true})
   }
 }
 function build(local,grove){
   open();garden();stair();arcade(local);promenade(grove)
 }
 function index(){
   if(districts.some(d=>d.eastCourt))return;
   const x=-52,z=180.295;
   districts.push({id:districts.length,eastCourt:true,name:'软件园 D4 东侧 · 下沉庭院',short:'下沉庭院',
     x,z,a:-66.12,b:z,h:-2.75,side:1,u:invU(x),v:invV(z),shot:[-68,188.62,7.2,-51,183.7,-1.96,56],
     hint:'沿台阶下到 B1，花坛和玻璃门后的长椅都可以坐。'})
 }
 return {inside,build,ribbon,index};
})();
