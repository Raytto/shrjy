// The architecture belongs to the existing parcels. No replacement
// billboard silhouettes or floating duplicate towers. See LANDMARKS.md.
const RetailAvenue=(()=>{
 const cream=0xe8e2d8,black=0x233039,gold=0xc09156,wood=0xac5728,light=0xffe4a6;
 const signs={
  629:['D5','天 祥 广 场','#212226','#fff6e8'],
  630:['D5   天 祥','SHOPPING CENTER','#292322','#fce7c7'],
  631:['Tims','天 好 咖 啡','#b41820','#fff8e7'],
  632:['李山山茶事','CHENGDU    /    TEA','#eee7db','#314221'],
  633:['奈雪的茶','N A I X U E','#376347','#f3ffed'],
  634:['天 祥 峡 谷','L1   •   D5   →','#352721','#fff4dd'],
  635:['保利时光里','P O L Y    T I M E','#582c1e','#fff8cf'],
  636:['时 光 大 道','NORTH    /    SOUTH','#163f3a','#e2c890'],
  637:['ISC','蓝 润 置 地 广 场','#212e3e','#fffdf8'],
  638:['蓝润置地广场','LANRUN   LANDMARK','#1f2836','#fff8db'],
  639:['木屋烧烤','M U W U    B B Q','#241913','#f7b356'],
  640:['好利来','HOLILAND','#abdccf','#213c34'],
  641:['老街称盘','麻辣烫  ·  成都','#a52f1c','#ffe8bd'],
  642:['保 利','POLY  TIME','#834019','#fff6e4']
 };
 function skin(id,g){
   const a=signs[id];if(!a)return false;
   const [text,second,bg,fg]=a;
   g.fillStyle=bg;g.fillRect(0,0,512,512);
   g.fillStyle=fg;g.textBaseline='middle';g.textAlign='center';
   const line=(t,y,w,h)=>{
     g.save();g.font='900 84px "Microsoft YaHei UI",Arial,sans-serif';
     g.translate(256,y);g.scale(w/g.measureText(t).width,h/84);
     g.fillText(t,0,0);g.restore()
   };
   const logo=id===629||id===637;
   line(text,198,logo?397:354,logo?263:201);
   line(second,409,logo?376:306,logo?57:79);return true
 }
 function side(b,k){
   const a=k*HPI,c=round(cos(a)),s=round(sin(a)),half=(s?b.d:b.w)*.5,D=(s?b.w:b.d)*.5;
   const pt=(u,e)=>[u*c+(D+e)*s,(D+e)*c-u*s];
   function make(type,u,y,e,w,h,d,color,t=4,angle=0){
     const [x,z]=pt(u,e);
     const o=blockAt(b,clamp(floor(y/b.step),0,b.levels-1),type,x,y,z,w,h,d,color,t,a+angle);
     o.landmark=true;o.oc=cos(b.rot+a+angle);o.os=sin(b.rot+a+angle);o.ow=w;o.od=d;
     return o
   }
   function part(o,u,y,e,w,h,d,color,t=4,angle=0,r=0){
     const [x,z]=pt(u,e);
     band(b,o,x,y,z,w,h,d,color,t,a+angle,0,r)
   }
   function sign(u,y,e,w,h,id){
     const [x,z]=pt(u,e);
     const o=boardAt(b,0,x,y,z,w,h,id,a,black);o.landmark=true;return o
   }
   return {half,make,part,sign}
 }
 // Stacked curved gallery lips are built from tangent sections. Both banks
 // bend toward the pedestrian court between the two glass towers.
 function d5(){
   const master=houses.find(b=>b.name==='东方希望 · 天府店街');
   for(const [name,k] of [['东方希望 · 天祥峡谷',1],['东方希望 · 天府店街',1],['东方希望 · 天府店街',0],['东方希望 · 天府店街',2],['东方希望天祥广场 · 1 号楼',2],['东方希望天祥广场 · 2 号楼',0]]){
     const b=houses.find(b=>b.name===name),f=side(b,k),n=ceil(f.half*.72),w=f.half*2/n;
     for(let l=0;l<3;l++){
       const y=4.78+l*4.59;
       const lip=u=>2.49+1.32*sin(u*.159+l*.61+k)+.79*cos(.283*u-l*.43);
       for(let i=0;i<n;i++){
         const u=-f.half+(i+.5)*w,d=lip(u),s=lip(u+w*.5)-lip(u-w*.5),a=-atan2(s,w),len=hypot(w,s)+.124;
         const q=f.make('floor',u,y,d*.5,w+.022,.35,d+.74,cream,48);
         f.part(q,u,y+.05,d,len,.67,.848,0x9f7857,5,a);
         f.part(q,u,y-.21,d+.29,len,.068,.305,light,7,a);
         f.part(q,u,y+.74,d-.021,len,.797,.099,0x95c2ca,6,a);
         f.part(q,u,y+1.18,d,len,.092,.216,black,4,a);
         if(i%3===1)f.part(q,u,y+.56,d-.82,2.036,.448,1.18,0x55733a,52)
       }
     }
     if(name.endsWith('天府店街')&&k!==1){
       for(let i=-1;i<=1;i++)f.sign(i*13.12,3.42,.87,8.26,1.18,631+((i+1+k)%3))
     }
     if(name.endsWith('号楼')){
       const s=k===2?-1:1;
       f.sign(s*11.3,3.38,1.45,9.9,1.32,k===0?632:631);
       f.sign(-s*10.7,3.38,1.45,9.47,1.32,633)
     }
   }
   const f=side(master,1);
   f.sign(0,10.31,5.28,8.37,8.12,629);
   for(const s of [-1,1])f.make('trim',s*3.76,10,2.7,.32,7.3,5.2,black);
   // Two low pylons flank the approach. A pedestrian can walk the axis.
   for(const [x,z] of [[-664,-1392],[-667,-1424]]){
     const b=site('D5 · 导视',x,z,1.48,1.96,4.28,1,0,'sign');
     blockAt(b,0,'core',0,2.14,0,1.22,4.28,1.94,0x3e3028,4);
     boardAt(b,0,.614,3.21,0,1.9,1.89,629,HPI);
     boardAt(b,0,.614,1.236,0,1.81,.94,634,HPI)
   }
 }
 function lanrun(){
   const b=houses.find(b=>b.name==='蓝润置地广场 · 天府里');
   for(const k of [1,2]){
     const f=side(b,k),n=ceil(f.half/4.16),w=f.half*2/n;
     for(let i=0;i<n;i++){
       const u=(i+.5)*w-f.half;
       const cap=f.make('trim',u,21.1,1.13,w+.019,1.39,4.02,0xa4aeb1,5);
       for(let j=0;j<11;j++)f.part(cap,u+(j-5)*w/11,21.16,3.14,.225,1.47,.214,0xe5e5df,4,-.49);
       f.part(cap,u,20.39,3.13,w,.095,.14,0xd8f2ff,7);
       if(k===2){
          const o=f.make('trim',u,13.52,1.69,w+.021,1.23,2.38,0x364049,5);
          for(let j=0;j<4;j++)f.part(o,u+(j-1.5)*w*.25,10.028,2.61,.188,6.79,.84,0x8c8f94,5,-.48)
       }
     }
     if(k===1){
       f.sign(f.half-10.93,15.367,3.21,13.571,9.51,637);
       f.sign(0,3.837,2.369,8.82,1.56,640);
       f.sign(-14.5,3.837,2.369,9.53,1.56,639)
     }else{
       f.sign(-1.11,18.19,3.126,25.46,3.74,638);
       for(const s of [-1,1])f.sign(s*9.756,3.778,1.97,9.35,1.572,s===1?641:639)
     }
   }
   const tower=houses.find(t=>t.name==='蓝润置地广场 · T1');
   for(const k of [1,2]){
     const f=side(tower,k);
     for(let s of [-1,1])for(let l=0;l<13;l++){
       const x=s*(f.half-1.6);
       const q=f.make('trim',x,(l+.5)*tower.step,1.21,1.561,tower.step+.011,2.376,0xe7e9e3,4);
       f.part(q,x-s*.791,(l+.5)*tower.step,2.42,.161,tower.step,.311,0xe5f7ff,7)
     }
   }
 }
 function poly(){
   const malls=houses.filter(b=>b.name==='保利时光里 · 文化商业');
   for(const [j,b] of malls.entries())for(let k=0;k<4;k++){
     const f=side(b,k),N=ceil((2*f.half)/5.8),U=f.half*2/N;
     for(let i=0;i<N;i++){
       const x=(i+.5)*U-f.half,h=b.H-.27;
       const over=3.28+1.48*(x/f.half)**2;
       const deck=f.make('floor',x,h,over*.43,U+.018,.561,over+1.24,wood,51);
       f.part(deck,x,h+.371,over,U+.035,1.456,.48,0x964319,51);
       f.part(deck,x,h-.32,over-.2,U+.022,.093,.226,light,7);
       for(let m=0;m<7;m++)f.part(deck,x+U*(m-3)/7,h+.348,over+.27,.128,1.425,.23,0xc6803d,51);
       for(const y of [5.13,10.47,15.75]){
         const q=f.make('floor',x,y,.967,U+.041,.348,2.889,0x73483a,5);
         f.part(q,x,y+.521,2.302,U+.041,.895,.134,0x8fafad,6);
         f.part(q,x,y+1.027,2.302,U+.041,.095,.144,0x93512c,51);
         f.part(q,x,y-.116,2.391,U+.041,.089,.167,light,7);
         if((i+j)%3!==0)f.part(q,x,y+.51,1.627,U*.77,.702,.788,i%2?0x74974c:0x446b36,52)
       }
     }
     const e=(k===0||k===2)&&j<2||k===1&&j>=2;
     if(e){
       f.sign(0,3.32,2.63,min(14.2,1.42*f.half),1.612,635);
       const portal=f.make('trim',0,4.56,1.7,14.3,.36,3.946,wood,51);
       f.part(portal,0,4.398,3.62,14.27,.069,.127,light,7);
       for(const s of [-1,1]){
         const post=f.make('trim',s*6.84,2.146,2.18,.47,4.27,.86,0x714533,51);
         f.part(post,s*6.84,2.132,2.638,.109,4.24,.056,light,7)
       }
     }
     // Return the projecting eaves around the corner instead of leaving
     // a gap where two tangent courses meet.
     const R=f.half;
     const corner=f.make('floor',R+2.119,b.H-.27,2.119,4.402,.561,4.402,wood,51);
     for(let i of [0,1])f.part(corner,R+(i?4.16:2.16),b.H+.097,i?2.16:4.16,i?.412:4.34,1.26,i?4.34:.412,wood,51);
     for(const y of [5.13,10.47,15.75]){
        const q=f.make('floor',R+1.23,y,1.23,2.48,.354,2.48,0x714533,51);
        f.part(q,R+1.23,y+.56,1.23,2.247,.894,2.268,0x527a42,52)
     }
   }
   // Folded glass pyramid, raised bronze rim and stepping lights.
   const b=site('保利时光里 · 玻璃金字塔',-1236,-1882,8.04,8.04,5.84,1,.18,'prop');
   const r=3.36;
   const corner=i=>[[r,.32,r],[r,.32,-r],[-r,.32,-r],[-r,.32,r]][i%4];
   blockAt(b,0,'floor',0,.089,0,8.17,.178,8.17,0x719ea9,6);
   for(let i=0;i<4;i++){
     const a=corner(i),c=corner(i+1),p=[0,5.82,0];
     const [X,Z]=worldPair(b,(a[0]+c[0])*.25,(a[2]+c[2])*.25);
     const o=anchor(b,'wall',X,3.09,Z,abs(a[0]-c[0])>1?7.7:4.72,5.6,abs(a[2]-c[2])>1?7.7:4.72,0x76a9bb);
     triPanel(b,o,a,c,p,0x86b8c3,6);
     longBeam(b,o,...a,...p,.121,0xefe0c7,4);longBeam(b,o,...a,...c,.14,0xd9f7ff,7);
     for(let j=1;j<=4;j++){
       const up=q=>q.map((v,k)=>mix(v,p[k],j/5));
       longBeam(b,o,...up(a),...up(c),.054,0x4f6874,4);
       longBeam(b,o,...a.map((v,k)=>mix(v,c[k],j/5)),...p,.043,0x567683,4)
     }
   }
   // An open red feather and a brass sundial, both assembled from
   // individual solid sections. Local axis 2 follows each curved segment.
   function curve(B,n,at,w,h,color,id){
     let p=at(0);
     for(let i=1;i<=n;i++){
       const q=at(i/n),d=q.clone().sub(p),mid=q.clone().add(p).multiplyScalar(.5);
       const o=anchor(B,'trim',mid.x,mid.y,mid.z,abs(d.x)+w,abs(d.y)+h,abs(d.z)+w,color);
       form(o,o.x,o.y,o.z,w,h,d.length()+.091,color,id,atan2(d.x,d.z),-Math.asin(d.y/d.length()));
       o.member=true;o.fracture='metal';p=q
     }
   }
   const plume=site('保利时光里 · 时光翎',-1259,-1775,8.1,6.88,12,1,0,'prop');
   for(let j=-3;j<=3;j++)curve(plume,15,t=>{
     const a=t*3.572+j*.085,l=2.67+.18*j;
     return V(plume.x+sin(a)*l-.34*j, .16+11.84*t-.286*abs(j)*t,plume.z+cos(a)*l-1.6+.29*j)
   },.37,.62,j%2===0?0xd01d18:0xff512b,4);
   const ring=site('保利时光里 · 时光圆环',-1233,-1848,8.46,7.69,6.86,1,0,'prop');
   for(const glow of [false,true])curve(ring,36,t=>{
     const a=t*TAU,R=glow?3.446:3.694;
     return V(ring.x+cos(a)*R*.5+sin(a)*R*.39,3.451+sin(a)*R*.861,ring.z+cos(a)*R*.864-sin(a)*R*.23)
   },glow?.117:.58,glow?.104:.43,glow?light:gold,glow?7:5);
   curve(ring,4,t=>V(ring.x+1.47-3.27*t,.11+t*6.597,ring.z-.1+.82*t),.248,.216,0xb97636,5);
   blockAt(ring,0,'floor',0,.171,0,6.49,.342,5.51,0x654736,4,0,1,1,1,pillars);
   boardAt(ring,0,2.53,.771,0,4.024,.82,636,HPI)
 }
 function build(){d5();lanrun();poly()}
 function index(){
   if(districts.some(d=>d.retailAvenue))return;
   function add(name,short,x,z,a,b,h,hint,shot,side){
     districts.push({id:districts.length,name,short,x,z,a,b,h,side,u:invU(x),v:invV(z),shot,hint,retailAvenue:true})
   }
   add('东方希望天祥广场 · D5','天祥 D5',-701,-1410,-681,-1416,8,'双塔间的露天商业街 · 曲面连廊',[-658,-1402,13,-710,-1411,8,54],1);
   add('保利时光里 · 时光翎','保利时光里',-1259,-1775,-1246,-1772,5.6,'沿街找时光圆环、红色时光翎和玻璃金字塔',[-1231,-1766,4,-1261,-1774,6,56],-1);
   add('成都 SKP · 下沉广场','SKP 地下街',-497,-3283,-497,-3309,0,'沿北阶下到 B1，再到 K 大道 B2',[-482,-3173,46,-497,-3251,-4,58],1);
   add('软件园 · 二期便利店','二期便利店',-154,-49,-164,-49,2.26,'D2 西面首层 · 沿街货架与橱窗',[-166,-51,2.6,-154,-49,1.9,45],1)
 }
 return {build,skin,index}
})();