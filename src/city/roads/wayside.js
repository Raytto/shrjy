 // Reuse surveyed pavement sites after the trees and bus stops have been
 // placed. The footprint, standing space and strip between them must be free.
 function streetService(x,z,a,kind){
   const water=kind==='vending',w=water?1.27:1.09,h=water?2.24:1.14,d=water?.96:.69;
   if(size[kind]>=(water?130:172)||street.size+24>street.cap)return false;
   const c=cos(a),s=sin(a),W=w*abs(c)+d*abs(s),D=w*abs(s)+d*abs(c);
   if(GlobalTrack.reserved(x,z,W,D,h*.5)||GlobalTrack.reserved(x+s*1.68,z+c*1.68,1,1)||
      !path(x,z,1.08)||!path(x+s*1.68,z+c*1.68,.76)||!free(x,z,W,D,h+.12,.24,'seat')||
      !free(x+s,z+c,.95,.95,2.27,.05,'seat')||!free(x+s*1.68,z+c*1.68,1.13,1.13,2.27,.12,'seat'))return false;
   const tint=water?(mark(x,z,7)>.49?0x127474:0x234b76):0x284247;
   const o=anchor(null,kind,x,h*.5,z,W,h,D,tint);
   Object.assign(o,{ow:w,od:d,oc:c,os:s,fracture:'metal'});
   const box=(u,y,v,L,H,B,C,T=4)=>form(o,x+c*u+s*v,y,z-s*u+c*v,L,H,B,C,T,a,0,0,1,1,1,street);
   const dark=0x162731;
   if(water){
     box(0,1.154,-.033,1.269,2.167,.885,tint);
     box(0,.102,0,1.22,.19,.84,dark);
     box(-.112,1.391,.422,.886,1.312,.063,0xffffff,188);
     box(.452,1.349,.421,.223,1.022,.055,dark);
     box(.452,1.641,.455,.157,.207,.025,0x7dfce8,7);
     for(let k=0;k<3;k++)box(.452,1.356-k*.127,.456,.131,.062,.028,k===2?0xffbb37:0xd6eee9);
     box(0,2.139,.42,1.184,.083,.038,0xffedc7,7);
     box(-.09,.446,.425,.87,.316,.052,dark);
     box(-.09,.557,.459,.77,.039,.019,0xfcc452,7)
   }else{
     box(0,.544,-.037,1.052,1.041,.55,tint);
     box(0,1.067,0,1.096,.132,.684,0x94aea8);
     for(const sign of [-1,1]){
       const u=.254*sign;
       box(u,.454,.238,.462,.684,.068,sign>0?0x297bb4:0x218061);
       box(u,.878,.254,.397,.134,.064,0x0d1a20);
       box(u,.537,.282,.133,.132,.019,0xd0e9ec,4);
       box(u,.536,.296,.076,.076,.012,tint);
       box(u,.316,.286,.301,.037,.022,0xe9eee5)
     }
   }
   addStreetsideService(o,a,kind,water?'街边售货机':'街边回收桶');
   size[kind]++;
   return true
 }
 function amenities(sites){
   const water=(x,z,a)=>streetService(x,z,a,'vending');
   const bin=(x,z,a)=>streetService(x,z,a,'bin');
   // A short walk north or south from the D4 lobby, leaving the crossing open.
   for(const [x,z,a] of [[-165.82,181.29,HPI],[-165.82,199.98,HPI],[-188.42,180.1,HPI],[-216.1,202.62,-HPI]]){
     if(water(x,z,a))bin(x,z+2.19,a)
   }
   const taps=[],bins=[],seats=[];
   const near=(rows,x,z,r)=>rows.some(p=>(x-p[0])**2+(z-p[1])**2<r*r);
   // Spread the budget across neighbourhoods independently of road build order.
   for(const {x,z,angle:a,name,t} of sites.sort((p,q)=>p.t-q.t)){
     const c=cos(a),s=sin(a),side=t<.5?-1:1;
     for(const k of [side,-side]){
       const X=x+k*c*3.89,Z=z-k*s*3.89;
       if(!near(taps,X,Z,78)&&water(X,Z,a)){
         taps.push([X,Z]);
         const u=X+k*c*2.18,v=Z-k*s*2.18;
         if(bin(u,v,a))bins.push([u,v]);
         break
       }
       if(size.seats<295&&!near(seats,X,Z,45)){
         const before=size.seats;
         bench(X,Z,a,(name||'街角')+' · 休息长椅');
         if(size.seats!==before){seats.push([X,Z]);break}
       }
       if(!near(bins,X,Z,63)&&bin(X,Z,a)){bins.push([X,Z]);break}
     }
     if(size.seats>=295&&size.vending>=130&&size.bin>=172)break
   }
 }
