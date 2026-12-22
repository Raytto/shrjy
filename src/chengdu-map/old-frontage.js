 // Street-level fittings belong to the parcel's existing close batch.
 // Profile -58 retracts them towards their own wall as the atlas takes over.
 const OldFrontage=(()=>{
   const frames=[0x70483b,0x674138,0x596c6e,0x888781,0x635148];
   const rails=[0x79878a,0xbbc1bc,0x637677,0x737474,0x91a4a8];
   const leaves=[0x3e743d,0x788f3e,0x74974d,0x387349,0x5a833e];
   function candidates(b,x,z,y){
     const seed=OldHomes.select(b),n=OldHomes.levelsOf(b),h=b.h/n;
     if(n<2||h<2.4||!seed&&(!b.survey||b.variant>2)||b.hall)return [];
     const loop=Survey.outline.call(b)[0],lot=(b.survey?b.seed:seed)%251;
     const balcony=seed?OldHomes.layout(seed,loop,streetSides(loop,b)):null;
     const found=[];
     for(let j=0;j<loop.length;j++){
       const a=loop[j],v=loop[(j+1)%loop.length],dx=v[0]-a[0],dz=v[1]-a[1],len=hypot(dx,dz);
       if(len<2.46)continue;
       const ux=dx/len,uz=dz/len,along=(x-a[0])*ux+(z-a[1])*uz,away=(x-a[0])*uz-(z-a[1])*ux;
       if(away< -6.5||away>34||along< -34||along>len+34)continue;
       const face={ux,uz,x:a[0],z:a[1]},count=max(1,round(len/3.35)),bay=len/count;
       // Long slabs can exceed 130 m. Pick actual near windows, never
       // only the first few bays at the far end of the facade.
       for(let i=max(0,floor((along-34)/bay));i<min(count,ceil((along+34)/bay));i++){
         if(n>=3&&balcony?.f.i===j&&(i===balcony.slot||i===balcony.second))continue;
         const u=(i+.5)*bay,d2=(along-u)**2+away**2,cell=count-1-i;
         if(d2>34*34)continue;
         const column={face,u,bay,pipe:(cell+lot+j)%3===0,plumbed:false};
         for(let k=max(1,floor((y-33)/h));k<min(n,ceil((y+35)/h));k++){
           const base=max(b.survey?2.88:4.306,(k+.27)*h),top=(k+.777)*h;
           const distance=d2+((base+top)*.5-y-1.57)**2;
           if(distance>34*34||top-base<.76)continue;
           const m=(lot*89+j*73+cell*31+17*k)>>>0;
           const framed=k<3&&(cell+lot+2*k)%3===1;
           const w=bay*(framed||!seed&&k>2 ? .359 : .298);
           found.push({column,k,base,top,w,m,distance,guard:framed||m%5<3,h})
         }
       }
     }
     return found.sort((a,b)=>a.distance-b.distance)
   }
   function draw(g,b,low,x,z,y){
     const windows=candidates(b,x,z,y),count={windows:0,cages:0,plants:0,ac:0,pipes:0};
     const stop=g.index.length+3*(low?2470:4890);
     for(const q of windows){
       if(g.index.length>=stop)break;
       const {column,k,base,top,w,m,guard,h}=q;
       const {face:f,u,bay}=column;
       const near=q.distance<(low?10:16)**2&&count.windows<(low?8:15);
       const start=g.attr.length;
       const at=(a,t,d)=>[f.x+a*f.ux+d*f.uz,t,f.z+a*f.uz-d*f.ux];
       const wall=(a,e,t,v,d,c)=>g.quad(at(a,t,d),at(e,t,d),at(e,v,d),at(a,v,d),c);
       const flat=(a,e,t,d,z,c)=>g.quad(at(a,t,d),at(e,t,d),at(e,t,z),at(a,t,z),c);
       const side=(a,t,v,d,z,c)=>g.quad(at(a,t,d),at(a,t,z),at(a,v,z),at(a,v,d),c);
       const band=(a,e,t,v,d,c)=>{wall(a,e,t,v,d,c);flat(a,e,t,d-.019,d,c)};
       const l=u-w,r=u+w;
       const trim=frames[(m>>>4)%5],steel=rails[(m>>>2)%5],shade=rails[(m+2)%5];
       const depth=guard ? .323+.042*((m>>>2)%4) : .225+.035*(m%3);
       const y0=base-.088,y1=base+.006;
       count.windows++;
       // Solid concrete sill, shadow return, frame and a recessed pane.
       // Let the original glass shader handle curtains and evening lights.
       wall(l-.061,r+.061,y0,y1,depth,0xb5af9f);
       flat(l-.061,r+.061,y0,.01,depth,0x807f78);
       flat(l-.061,r+.061,y1,.01,depth,0xc8c3b3);
       for(const a of [l-.061,r+.061])side(a,y0,y1,.01,depth,0xa6a49a);
       for(const a of [l,r]){
         wall(a-.043,a+.043,y1,top,.076,trim);
         if(near)side(a< u?a+.043:a-.043,y1,top,.011,.076,0x4c4a46)
       }
       wall(l,r,top-.072,top,.076,trim);
       flat(l,r,top-.072,.008,.076,0x423e37);
       wall(u-.026,u+.026,y1,top-.072,.064,trim);
       if(near){
         band(l,r,base+.017,base+.071,.082,trim);
         wall(l,r,top-.323,top-.285,.067,trim)
       }
       if(guard){
         count.cages++;
         const d=depth-.043,style=(m>>>1)%4,mid=base+(top-base)*(style===1?.53:.33);
         const bars=clamp(round(2*w/(near?.174:.229)),7,15);
         const ys=style===2?[base+.072,mid,mid+.116,top-.063]:[base+.072,mid,top-.063];
         for(const t of ys){
           band(l-.021,r+.021,t-.022,t+.022,d+.023,steel);
           for(const a of [l,r])side(a,t-.021,t+.021,.051,d+.023,shade)
         }
         for(let j=0;j<=bars;j++){
           const a=l+(r-l)*j/bars,t=base+.036,v=top-.035;
           const dw=!j||j===bars ? .023 : .014;
           wall(a-dw,a+dw,t,v,d,steel);
           if(near||!j||j===bars)side(a+dw,t,v,d-.026,d,shade)
         }
         for(const a of [l,r]){
           side(a,y1,top,d*.48-.015,d*.48+.015,steel);
           if(near)side(a,y1,top,d*.76-.015,d*.76+.015,steel)
         }
         if(near&&style===3){
           const step=(r-l)/bars;
           for(let j=1;j<bars;j+=2){
             const a=l+j*step;
             for(const sign of [-1,1])g.quad(at(a,mid+.101,d+.014),at(a,mid+.141,d+.014),
               at(a+step*sign,mid+.39,d+.012),at(a+step*sign,mid+.35,d+.012),steel)
           }
         }
         if(style!==1){
           flat(l-.042,r+.042,top,.011,depth+.023,0x9b9e98);
           wall(l-.042,r+.042,top-.043,top,depth+.023,0x777d7b)
         }
       }
       if((m+floor(m/7))%5<2){
         count.plants++;
         const a=u+(m&1?-.55:.55)*w,d=depth*.499;
         const r=min(near?.126:.115,d-.012),t=y1+.206;
         const clay=m&2?0xaf6842:0xb87954;
         // Taper the pot, seat it on the concrete, and tuck the foliage
         // between wall and steelwork. The leaves fan out in all three axes.
         const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
         for(let j=0;j<4;j++){
           const [A,B]=corners[j],[C,D]=corners[(j+1)%4];
           g.quad(at(a+A*r*.71,y1,d+B*r*.71),at(a+C*r*.71,y1,d+D*r*.71),
             at(a+C*r,t,d+D*r),at(a+A*r,t,d+B*r),clay)
         }
         flat(a-r,a+r,t,d-r,d+r,0x473925);
         wall(a-r-.012,a+r+.012,t-.043,t+.007,d+r+.007,0xda9368);
         for(let j=0;j<(near?9:5);j++){
           const phi=j*2.4+m,X=cos(phi)*(.15+.037*(j%4)),D=sin(phi)*min(.15,d-.03);
           const v=t+.172+.074*((m+j*3)%5),x=a+X*.55,z=d+D*.42;
           g.quad(at(a,t,d),at(x-D*.42,v-.132,z+X*.27),at(a+X,v,d+D),
             at(x+D*.42,v-.095,z-X*.27),leaves[(m+j)%5]);
           if(near&&j%4===0&&m%3)g.quad(at(a+X-.054,v,d+D),at(a+X,v-.06,d+D+.025),
             at(a+X+.049,v,d+D),at(a+X,v+.059,d+D-.011),m&1?0xe46663:0xec9c61)
         }
       }
       const riser=u+bay*.434;
       if(column.pipe&&!column.plumbed){
         column.plumbed=true;count.pipes++;
         const bottom=b.survey?max(2.85,h-.096):4.27,t=b.h-.18;
         wall(riser-.044,riser+.044,bottom,t,.12,0xbab8ad);
         for(const sideX of [riser-.044,riser+.044])side(sideX,bottom,t,.029,.12,0x828684);
         if(near)wall(riser-.009,riser+.009,bottom,t,.125,0xd9d4c8);
         for(let v=bottom+.41;v<t-.064;v+=h)band(riser-.058,riser+.058,v,v+.055,.131,0x727b7b)
       }
       const t=y0-.053,bottom=max(k*h+.031,t-.552);
       if((m%5<3||column.pipe)&&t-bottom>.438&&(b.survey||k>1)){
         count.ac++;
         const a=u+(m&2?.19:-.19)*w,L=a-.442,R=a+.442,d=.358;
         wall(L,R,bottom,t,d,0xd6d5cb);
         for(const v of [L,R])side(v,bottom,t,.037,d,0xabaeab);
         flat(L,R,t,.037,d,0xdedfd8);flat(L,R,bottom,.037,d,0x91948e);
         wall(L+.042,R-.241,bottom+.052,t-.053,d+.007,0x536466);
         wall(R-.186,R-.069,t-.139,t-.068,d+.007,m&4?0x458396:0x8a5549);
         const rows=near?8:5;
         for(let j=1;j<=rows;j++){
           const v=bottom+.048+(t-bottom-.09)*j/(rows+1);
           wall(L+.051,R-.249,v-.01,v+.013,d+.017,0xb5b9b4)
         }
         for(const a of [L+.123,R-.133]){
           side(a,bottom-.046,bottom,.008,d+.01,0x655e59);
           if(near)g.quad(at(a,bottom-.144,.01),at(a,bottom-.106,.01),
             at(a,bottom,d-.018),at(a,bottom-.034,d-.018),0x5c5751)
         }
         const p=column.pipe?riser:r-.059,v=bottom+.169;
         wall(R,p,v-.025,v+.023,.111,0xc2b8a4);
         if(!column.pipe)side(p,v-.025,v+.023,.008,.112,0x847e73);
         if(near){
           wall(R,p,v-.093,v-.058,.105,0x8c887b);
           wall(R+.052,R+.084,v-.11,v+.032,.119,0x746e64)
         }
       }
       for(let j=start;j<g.attr.length;j+=4){
         const i=j*3/4,p=(g.xyz[i]-f.x)*f.uz-(g.xyz[i+2]-f.z)*f.ux-.006;
         g.attr[j]=p*f.uz;g.attr[j+1]=-p*f.ux;g.attr[j+3]=-58
       }
     }
     return count
   }
   return {draw}
 })();
