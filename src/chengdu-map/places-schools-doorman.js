 // The visitor by the west door is scenery. Submit the same actor primitives
 // as the street crowd, without joining the actor, seat or interaction lists.
 const doorman=(()=>{
   const u=38.1,v=92.52,deck=.99,scale=.875;
   let style;
   function supportedSeat(site,x,z){
     const lot=plots.get('a6901')?.lots[0];
     if(!lot||lot.down)return false;
     if(!lot.ruptures)return true;
     // A broken slab can still have all four of its outer walls standing.
     if(!supported(x,deck,z))return false;
     for(const i of [-1,1])for(const j of [-1,1]){
       const a=.158*i,b=.138*j;
       if(!supported(x+site.c*a-site.t*b,deck,z+site.t*a+site.c*b))return false
     }
     return true
   }
   function foldingSeat(put,lod){
     const tube=0x918f87,iron=0x4e5050;
     put(0,397,0,428,39,333,0x874134,1);
     if(lod===2){put(0,191,0,344,375,250,iron,0);return}
     // Two crossing steel frames pivot under a worn canvas sling.
     for(const b of [-1,1]){
       for(const j of [-1,1]){
         put(b*(178+13*j),195,0,25,476,25,tube,0,0,j*.689);
         put(b*(178+13*j),15,j*153,34,29,44,iron,0)
       }
       put(0,372,b*148,406,33,31,tube,0);
       if(!lod){
         put(b*205,195,0,26,41,41,iron,1);
         put(0,402,b*161,414,18,14,0xc18a67,0)
       }
     }
   }
   function cap(h,lod){
     h(0,225,-8,497,151,491,0xc7c5ba,lod?1:2);
     h(0,169,239,467,37,247,0xd6d4ca,1,0,.064);
     if(!lod){
       h(0,171,-4,501,34,492,0xa7a699,1);
       h(0,303,0,39,15,39,0x9e9f99,3);
       h(0,156,300,424,11,115,0x716e66,0,0,.064)
     }
   }
   function draw(root,t,lod){
     const art=People.art,{frame}=BModel,put=art.put(root);
     const s=style??={...BModel.style(WardrobeB.identity({hat:0,hair:2,face:1,top:5,legs:1})),
       elder:true,hair:0x888379,skin:0xd9a17b,coat:0x493d36,trim:0x403731,pants:0x816448,shoe:0x242322};
     const phase=t%19;
     const pulse=(start,end)=>{
       const q=max(0,min(1,(phase-start)*1.15,(end-phase)*1.15));
       return q*q*(3-2*q)
     };
     const phone=pulse(2.4,7.7),turn=pulse(11.8,14.24)-.61*pulse(15.2,17.3);
     const breath=sin(t*2.46),bend=.178+.087*phone+.007*breath;
     const hip=frame(root,0,631,-31),coat=frame(hip,0,5*breath,0,bend);
     const head=frame(coat,0,645,9,.015+.365*phone+.018*sin(t*1.87),0,.428*turn-.066);
     foldingSeat(put,lod);
     art.torso(s,coat,hip,lod);
     if(lod<2){
       const front=art.put(coat);
       front(0,339,175,160,218,48,0xd0bda2);
       for(const b of [-1,1])front(b*97,334,193,86,273,59,0x594c41,1,b*-.25)
     }
     art.head(s,head,t,{lod,covered:true,offset:.91});
     cap(art.put(head),lod);
     const lift=.105*phone+.003*breath,reach=.347+.045*phone;
     for(const b of [-1,1]){
       const knee=V(b*.217,.516,.279),ankle=V(b*.244,.112,b<0?.345:.288);
       art.thigh(s,art.segment(root,V(b*.127,.514,-.031),knee,.306),b,lod);
       art.shin(s,art.segment(root,knee,ankle,.275),b,lod);
       const shoe=art.put(frame(root,ankle.x*1000,0,ankle.z*1000,0,0,b*.173));
       shoe(0,83,39,209,142,331,s.shoe,lod?1:2);
       if(lod<2)shoe(0,22,43,214,43,344,0x171819);
       const shoulder=V(b*.329,.631+.349*cos(bend)+.005*breath,-.031+.349*sin(bend));
       art.arm(s,root,b,shoulder,V(b*.327,.725+lift*.43,.214),V(b*.097,.68+lift,reach),lod)
     }
     if(lod<2){
       const phoneFrame=frame(root,0,698+lift*1000,reach*1000+22,.96-.35*phone);
       const casePart=art.put(phoneFrame);
       casePart(0,0,0,103,196,21,0x24282c);
       if(!lod){
         casePart(0,3,-12,87,166,6,phone>.45?0x80a6ae:0x47535a,0);
         casePart(-31,77,12,21,24,6,0x0e1315,1)
       }
     }
   }
   return function doorman(){
     const s=campuses[0];
     if(!s||s.avenue!==69)return;
     const eye=camera.position;
     const x=s.x+s.c*u-s.t*v,z=s.z+s.t*u+s.c*v;
     const d2=(eye.x-x)**2+(eye.z-z)**2+(eye.y-deck-.69)**2;
     if(d2>72*72||!supportedSeat(s,x,z))return;
     draw(BModel.origin(1000*x,1000*deck,1000*z,-s.angle,0,scale),sim,d2>38*38?2:d2>17*17?1:0)
   }
 })();
