// Liulin Campus faces east onto Nanxun Avenue. The western commute is
// shortened to meet the existing end of Guanghua Avenue.
const X=-14760,Z=-14910,{patch,shadeTree}=schools;
const sand=0xdacdb8,pale=0xefe7d8,iron=0x3f5056,ink=0x223a56,azure=0x155187;
const paths=[
 [[31,0],[18,0],[14,0],[0,0],[-33,0],[-75,0],[-119,0],[-151,0],[-195,0]],
 [[18,-101],[18,0],[18,14],[18,101]],
 [[18,14],[13,15]],
 [[-75,-41],[-75,-31],[-75,0],[-75,31],[-75,41]],
 [[-151,-41],[-151,-31],[-151,0],[-151,31],[-151,41]],
 [[-75,-31],[-119,-31],[-151,-31]],
 [[-75,31],[-119,31],[-151,31]]
];
function walkLinks(){
 return paths.map((path,i)=>{
   const line=path.map(([u,v])=>[X+u,Z+v,0]);
   line.name=i===0?'柳林路':i<3?'南熏大道三段':'西财校内步道';
   if(i===0)line.searchable=line.slice(3);
   return line
 })
}
function reserved(x,z,r){
 return x>=X-208-r&&x<=X+23.2+r&&abs(z-Z)<=102+r
}
// Suppress only sampled buildings which would extend through the campus.
function replaced(key,b){return !!b&&reserved(b.x,b.z,hypot(b.w,b.d))}
let campus;
function drawMap(g,x,z,rx,rz,alpha){
 if(!campus||alpha<=0||x-rx>X+24||x+rx<X-208||abs(z-Z)>rz+103)return;
 g.save();g.globalAlpha*=alpha;g.translate(X,Z);
 g.fillStyle='rgba(82,151,83,.55)';g.fillRect(-208,-102,208,204);
 g.fillStyle='#c9beae';g.fillRect(-195,-6,218,12);g.fillRect(-13,-24,36,48);
 g.fillRect(-176,-23,50,46);
 g.lineWidth=3.5;g.strokeStyle='#e3d9bc';
 for(const path of paths.slice(1)){
   g.beginPath();for(const p of path)g.lineTo(...p);g.stroke()
 }
 g.fillStyle='#c9ac84';
 for(const o of campus.hit)if(o.parcel&&!o.parcel.down&&o.top>2&&o.w*o.d>=2)
   g.fillRect(o.x-o.w,o.z-o.d,2*o.w,2*o.d);
 g.restore()
}
function* sections(){
 const name='西南财经大学（柳林校区东门）';
 place(170,name,X,Z,416,204,0,34,385,1600);
 campus=model;model.infill=true;model.paved=true;model.detailReserve=reserved;
 mark(170,name,'西财东门','温江 · 东门吃蛋烘糕，沿柳林路进校园',3,14,0,[34,17,6,0,2,0,51],.104,.04);
 marks.at(-1).avenue=true;
 grounds();
 segment('a15401',eastGate);
 segment('a15402',()=>fence(-1));
 segment('a15403',()=>fence(1));
 yield;
 segment('a15404',clockTower);
 for(const side of [-1,1]){
   segment(side<0?'a15405':'a15406',()=>hall(-75,side,6));
   segment(side<0?'a15407':'a15408',()=>hall(-151,side,5));
   yield
 }
 segment('a15409',swufeCakeCart);
 yield
}
function grounds(){
 patch(-104,0,208,204,.025,0x79a053,grass);
 patch(11.6,0,23.2,204,.04,0xc6bfb1,paver);
 patch(-7,0,14,48,.04,0xc6bfb1,paver);
 patch(-104.5,0,181,19,.046,0xb1aa9c,paver);
 patch(-151,0,50,46,.055,0xd3c6af,paver);
 for(const side of [-1,1]){
   patch(-113,side*31,76,4.4,.054,0xc7b798,paver);
   for(const u of [-75,-151])patch(u,side*26.1,7,33.4,.062,0xcac0ac,paver);
   patch(-53,side*5.35,120,.19,.068,pale);
   // The side aisles continue past the gatehouse and under the canopy.
   for(let i=0;i<6;i++)patch(-9.75,side*(.55+i*.86),3,.48,.061,0xe8e7d8);
   for(let j=0;j<11;j++){
     const u=-21-j*9;
     if(abs(u+75)>4)shadeTree(u,side*11.8,9.2+1.6*sin(u+side));
     if(j%3===0&&j!==6)lampPost(u-2.4,side*9.8)
   }
   for(let j=0;j<7;j++){
     tree(-12,side*(31+10*j),9+sin(j+side));
     const v=side*(32+j*10);
     shadeTree(8,v,8.4+sin(j*3));
     box(8,v,4.2,5.5,.03,.21,sand);
     box(8,v,3.94,5.24,.18,.23,0x719549,grass);
     hit(8,v,4.2,5.5,.03,.21);
     tree(-201,side*(14+13*j),11+cos(j));
     if(j<4)tree(-131-j*12,side*25.8,7.6+cos(j*4))
   }
   for(const x of [-33,-113,-193])for(let j=0;j<5;j++)tree(x,side*(39+13*j),11.2+sin(x+j));
   for(const u of [-165,-137])lampPost(u,side*14.1);
   for(const u of [-95,-54,-173,-132])lampPost(u,side*34);
   for(const [u,w] of [[-42,52],[-103,42],[-180,14]]){
     box(u,side*14.68,w,1.65,.02,.29,0xc8b8a2);
     box(u,side*14.68,w-.2,1.48,.24,.71,0x416837,grass);
     hit(u,side*14.68,w,1.65,0,.71);
     for(let j=0;j<w;j+=3)box(u+(j+1.21-w/2),side*14.68,2.47,1.42,.67,.9+.11*sin(j),0x6d9335,grass)
   }
   for(let i=0;i<10;i++)tree(-18-i*19,side*90,10.8+cos(i*7));
   for(const u of [-171,-131])for(const v of [10,18])tree(u,side*v,8.8+sin(u+v))
 }
}
function lampPost(u,v){
 drum(u,v,.03,.6,.19,.117,iron,bronze,6);
 drum(u,v,.59,4.13,.09,.065,iron,bronze,6,1,false);
 drum(u,v,4.13,4.52,.27,.36,0xffdf99,light,8);
 drum(u,v,4.51,4.69,.43,.073,iron,bronze,8);
 diskHit(u,v,.13,0,4.64)
}
function eastGate(){
 // The high name pier sits left of the covered pedestrian opening.
 block(-.27,-7.35,3.86,1.48,0,8.74,sand);
 block(-2.24,-14.2,7.12,14.08,4.77,6.12,sand);
 box(-2.24,-14.2,7.24,14.25,6.1,6.27,0x9f968b);
 box(-2.24,-14.2,7.18,14.1,4.71,4.81,iron);
 block(-3.11,-17.65,5.52,6.71,.02,4.79,sand);
 block(.02,-13.72,.78,.78,.02,4.78,sand);
 box(1.71,-7.35,.12,1.09,1.77,6.91,0xfff9e8,whiteLight);
 for(const [j,char] of [...'西南财经大学'].entries())sign(char,1.794,6.45-j*.842,-7.35,.811,.871,ink,-half);
 sign('西南财经大学',1.347,5.45,-14.22,7.75,1.085,ink,-half);
 box(-.31,-17.8,.14,5.41,1.21,3.48,0x455f71,mirrorGlass);
 box(1.19,-17.75,.34,4.2,3.74,4.78,azure);
 sign('柳林校区 · 东门',1.385,4.21,-17.75,3.67,.585,0xfcf9f2,-half);
 for(const z of [-9.57,-11.86]){
   block(-.73,z,.94,.32,.04,1.06,0x60727a,bronze);
   box(-.73,z,.99,.36,1.06,1.13,0x4b805e,light)
 }
 // A smaller guard kiosk and a long school-name stone flank the street
 // stall. The central lane and the adjoining pedestrian aisle stay open.
 block(-1.41,7.65,4.31,3.38,.02,3.24,0x657883,pane);
 box(-1.41,7.65,4.42,3.49,.03,1.02,sand);
 block(-1.41,7.65,5.07,4.13,3.22,3.58,azure);
 box(-1.41,7.65,5.09,4.15,3.43,3.49,pale);
 block(-.97,16.6,1.81,10.46,.01,1.97,0xb9aa94);
 box(-.97,16.6,1.84,10.5,1.95,2.08,pale);
 sign('西南财经大学',-.039,1.29,16.6,8.62,1.27,0xb53019,-half);
 block(.63,16.6,1.42,10.75,.02,.31,0xb39779);
 box(.63,16.6,1.34,10.57,.28,.48,0x426633,grass);
 for(const z of [4.48,-4.48]){
   block(.72,z,.59,.48,.03,1.16,0xdb5829);
   box(.72,z,.64,.51,1.12,1.23,iron);
   box(.72,z,.135,.172,1.19,4.81,0xf4f3ef);
   for(let j=0;j<5;j++)box(.72,z,.141,.181,1.43+j*.72,1.74+j*.72,0xdf4e31);
   hit(.72,z,.16,.18,1.16,4.81)
 }
 fine(()=>{
   for(let i=0;i<33;i++){
     const z=11.62+i*.31;
     drum(.62+.27*sin(i*4.5),z,.44,.61+.07*cos(i),.17,.22,i%3?0xde5940:0xf2b333,0,6)
   }
   for(let j=0;j<10;j++)box(1.666,-7.36,.018,1.466,.8*j+.61,.8*j+.631,0xa99987);
   for(let j=0;j<9;j++)box(1.325,-8.75-1.45*j,.023,.021,4.81,6.09,0xab9f90);
   for(const v of [-19,-17.75,-16.5])box(-.22,v,.11,.074,1.19,3.54,pale);
   for(const side of [-1,1]){
     for(const v of [6.08,7.65,9.22])box(-1.41+side*2.174,v,.11,.091,1.01,3.24,pale);
     for(let j=0;j<6;j++){
       const v=side*(4.82+j*.319);
       box(.17,v,.11,.051,.16,1.81,iron,bronze);
       for(const q of [1,-1])rod([.23,.95+q*.68,v],[.23,.95-q*.68,v+side*.319],.023,0xa9a99f,bronze)
     }
   }
   for(const z of [-16,-13,-10])box(-.86,z,.56,.62,4.68,4.736,0xffe8b9,whiteLight)
 });
 for(const z of [-5.73,5.73])hit(.17,z,.19,1.92,.07,1.81)
}
function fence(side){
 const start=21.45,end=102,v=side*(start+end)/2;
 hit(-1,v,.53,end-start,.02,2.23);
 box(-1,v,.54,end-start,.01,.53,sand);
 box(-1,v,.19,end-start,.48,2.17,iron,236);
 for(let j=0;j<=14;j++){
   const z=side*(start+(end-start)*j/14);
   box(-1,z,.69,.72,.01,2.36,sand);
   box(-1,z,.75,.8,2.34,2.47,pale)
 }
}
function hall(u,side,n){
 const v=side*56,h=3.89*n;
 block(u,v,58,24,.01,h,0xc69868);
 block(u,v,59,25,h-.02,h+.61,pale);
 box(u,v,56,22,h+.6,h+.68,0x918c84);
 for(const q of [-1,1])block(u+q*16,v,8.7,7.8,h+.61,h+2.36,0xcab9a3);
 for(const q of [-1,1]){
   const z=v+q*12.08;
   for(let j=0;j<n;j++){
     const y=j*3.89;
     box(u,z,54,.22,y+1.04,y+3.14,0x638296,pane);
     box(u,z,56,.51,y+.85,y+1.05,pale)
   }
   for(let j=-6;j<=6;j++)box(u+j*4.35,z,.44,.48,0,h,pale);
   box(u+q*28.26,v,1.56,22,.04,h,0xd4a672);
   box(u+q*29.09,v,1.86,9,.04,h+1.74,0x526f7d,pane);
   box(u+q*29.09,v,2.29,10,h+1.71,h+2.14,pale);
   hit(u+q*29.09,v,1.86,9,.04,h+1.74)
 }
 const door=v-side*12.33;
 box(u,door,7.4,.28,.04,3.46,0x39566b,mirrorGlass);
 block(u,door-side*1.65,11,4.19,3.51,4.22,pale);
 for(const q of [-1,1])block(u+q*4.64,door-side*3.13,.53,.55,.02,3.56,pale);
 fine(()=>{
   for(let j=-2;j<=2;j++)box(u+j*1.54,door-side*.17,.08,.08,.05,3.45,iron);
   box(u,door-side*3.78,8.47,.2,3.6,4.14,azure)
 })
}
function clockTower(){
 const x=-151;
 // The square's two walking axes cross beneath the clock tower.
 for(const s of [-1,1])for(const q of [-1,1]){
   block(x+q*5.06,s*5.06,3.3,3.3,0,8.23,sand);
   box(x+q*5.06,s*5.06,3.53,3.53,.03,1.1,0xa09485);
   block(x+q*3.95,s*3.95,2.54,2.54,8.11,24.26,pale)
 }
 block(x,0,13.41,13.41,7.2,8.22,sand);
 block(x,0,13.72,14.33,8.19,8.74,0xbcb2a4);
 block(x,0,6.05,6.15,8.67,27.98,0x927e67);
 block(x,0,10.44,10.44,24.24,30.65,pale);
 block(x,0,11.3,11.3,30.62,31.2,0xb3a28e);
 block(x,0,6.4,6.4,31.18,33.65,sand);
 block(x,0,7.18,7.18,33.62,34.03,iron);
 for(let j=0;j<4;j++){
   const a=j*half,c=cos(a),t=sin(a);
   const pt=(u,y,d)=>[x+u*c-d*t,y,u*t+d*c];
   const face=(r,y,d,m,color)=>quad(pt(-r,y-r,d),pt(r,y-r,d),pt(r,y+r,d),pt(-r,y+r,d),color,m);
   face(2.46,27.37,5.26,239,cream);
   for(let i=-3;i<=3;i++)box(x+i*c*1.47-t*5.29,i*t*1.47+c*5.29,.33,.47,29.97,30.71,0xa9997e,0,a);
   for(const [w,y,d] of [[2.68,21.65,5.24],[3.41,3.78,6.74]]){
     for(let k=0;k<12;k++){
       const p=k*PI/12,q=(k+1)*PI/12;
       const arc=(angle,r,offset=0)=>pt(r*cos(angle),y+r*sin(angle),d+offset);
       quad(arc(p,w),arc(q,w),pt(w*cos(q),y+w+.06,d),pt(w*cos(p),y+w+.06,d),pale);
       quad(arc(p,w,.025),arc(q,w,.025),arc(q,w+.32,.025),arc(p,w+.32,.025),0xb1a087);
       if(y<4){
         const v=w*(cos(p)+cos(q))/2;
         hit(x+v*c-5.06*t,v*t+5.06*c,w*(cos(p)-cos(q)),3.3,y+w*min(sin(p),sin(q)),7.25,a);
         const r=arc(p,w,3.41-d),s=arc(q,w,3.41-d);
         quad(arc(p,w),r,s,arc(q,w),0xbeb19e);
         quad(r,s,pt(w*cos(q),7.21,3.41),pt(w*cos(p),7.21,3.41),sand)
       }
     }
   }
 }
}
