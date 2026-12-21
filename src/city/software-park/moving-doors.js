 // The moving glass is visual. Axles, side portal posts and circular headers are solid.
 // The parallel swing-door lane remains usable at every rotary angle.
 function revolving(a,u,y,l=0,warm=false){
   const {p,f,round,uv}=a;
   const metalwork=warm?0x242327:0xb7c1c7;
   const axis=p(l,'trim',u,y+1.493,.168,.193,2.932,.182,0x768d95,5);
   round(axis,u,y+2.931,.168,3.064,.274,3.064,warm?0x19191b:0xc3cccc,5);
   round(axis,u,y+2.793,.168,2.823,.044,2.823,warm?0xffd28b:lit,7);
   round(axis,u,y+.057,.168,2.968,.074,2.968,warm?0x252429:0x67717a,5);
   f(axis,u,y+1.475,.167,.217,2.931,.224,warm?0x302a25:alum,5);
   const [x,z]=uv(u,.168);
   spinners.push({o:axis,x,z,y,warm,A:a.A,k:spinners.length*.461});
   for(let s of [-1,1]){
     const edge=p(l,'trim',u+s*1.421,y+1.412,.166,.116,2.736,.124,metalwork,5);
     for(let h of [.202,1.097,2.62]){
       f(edge,u+s*1.364,y+h,.166,.093,.07,.742,warm?metalwork:alum,5);
       for(let r of [-1,1])f(edge,u+s*1.173,y+h,.171+r*.684,.076,.067,.887,warm?metalwork:alum,5,r*s*.497)
     }
     for(let r of [-1,1]){
       f(edge,u+s*.914,y+1.44,.159+r*1.083,.078,2.726,.082,warm?metalwork:0xcbd3d3,5);
       const [px,pz]=uv(u+s*1.177,.171+r*.684);
       panes.push(Members.glass({o:edge,x:px,z:pz,y:y+1.436,a:a.A+r*s*.497+HPI,w:.902,h:2.704,gold:warm}))
     }
   }
   return axis
 }
 // ux,uz are the exact axle in the building frame, y is the finished floor.
 // Keep the historical portal's 168 mm offset internal to this adapter.
 function spinDoor(b,ux,uz,theta=0,y=0){
    const floorNo=b?.step?max(0,min(b.levels-1,floor((y+.086)/b.step))):0;
    return revolving(local(b,ux-.168*sin(theta),uz-.168*cos(theta),theta),0,y,floorNo)
 }
 function glassPane(o,x,y,z,a,w,h,range=96){
    // Visual only. The caller supplies the destructible host and its collision.
    if(!o||!(w>0&&h>0))return null;
    panes.push(Members.glass({o,x,y,z,a,w,h,range}));
    return o
 }
 function slidingDoor(a,u,w,o){
   const [x,z]=a.uv(u,.118);
   sliders.push({o,x,z,A:a.A,w:w*.25,open:0});
   a.f(o,u,3.07,.161,.43,.129,.207,0x384356,5);
   a.f(o,u,3.051,.275,.061,.034,.028,0xa0fe87,7)
 }
 function draw(t){
   if(!spinners.length&&!panes.length)return;
   if(!film)film=new Batch(cube,2304,true,false,false,new T.MeshBasicMaterial({
     color:0x89bed2,transparent:true,opacity:.272,depthWrite:false,side:T.DoubleSide
   }));
   if(!warmFilm)warmFilm=new Batch(cube,96,true,false,false,new T.MeshBasicMaterial({
     color:0xfadba5,transparent:true,opacity:.126,depthWrite:false,side:T.DoubleSide
   }));
   const view=camera.position;
   if(typeof detailOffices==='function')detailOffices(view);
   D4Office.draw?.(view);
   D4Identity.update(view);
     D4Access.arms(t,view);
   for(const list of [panes,Storefronts.panes])for(const group of list)for(const d of group.parts||[group]){
     const r=d.range||65;
     if(d.o.dead||d.o.falling&&!d.r||!d.o.falling&&(abs(d.y-view.y)>max(24,r*.479)||abs(d.x-view.x)>r||abs(d.z-view.z)>r))continue;
     if(d.r){(d.gold?warmFilm:film).add(d.r.k,0xffffff);continue}
     form(null,d.x,d.y,d.z,d.w,d.h,.044,0xffffff,0,d.a,0,0,1,1,1,d.gold?warmFilm:film)
   }
    for(const d of sliders){
      if(d.o.dead||d.o.falling||view.y>26||abs(view.x-d.x)>68||abs(view.z-d.z)>68)continue;
      let near=hypot(player.x-d.x,player.z-d.z)<5.29&&abs(player.y)<2.61;
      if(!near)for(const p of crowd)if(abs(p.x-d.x)<4&&abs(p.z-d.z)<4&&abs(p.y)<2.65&&!p.seated){near=true;break}
      d.open=damp(d.open,near?1:0,near?10:3.9,min(.12,t||.016));
      const co=cos(d.A),si=sin(d.A);
      for(let j of [-1,1])for(let side of [0,1]){
        const dx=j*d.w*(.5+(side?1:d.open*.91)),x=d.x+dx*co+side*si*.106,z=d.z-dx*si+side*co*.106;
        form(null,x,1.511,z,d.w,2.987,.054,ice,0,d.A,0,0,1,1,1,film);
        form(null,x,1.139,z,d.w,.071,.065,0xd0e1e5,5,d.A,0,0,1,1,1,dyn);
        form(null,x-j*d.w*.484*co,1.508,z+j*d.w*.484*si,.064,2.971,.083,0x98aeb7,5,d.A,0,0,1,1,1,dyn)
      }
    }
   for(const d of spinners){
     if(d.o.dead||d.o.falling||abs(view.y-d.y)>25||abs(d.x-view.x)>74||abs(d.z-view.z)>74)continue;
     const range=hypot(player.x-d.x,player.z-d.z),near=range<5.5&&abs(player.y-d.y)<2.18;
     const dt=max(.001,min(t||.016,.11));
     d.k+=dt*(near?.874:.307);
     for(let i=0;i<3;i++){
       const a=d.A+d.k+i*TAU/3,co=cos(a),si=sin(a),x=d.x+.73*co,z=d.z-.73*si;
       form(null,x,d.y+1.462,z,1.295,2.59,.062,d.warm?0xfff4dd:ice,0,a,0,0,1,1,1,d.warm?warmFilm:film);
       for(let k of [0,1])form(null,x,d.y+.144+k*2.55,z,1.297,.101,.074,d.warm?0x15181d:metal,5,a,0,0,1,1,1,dyn);
       form(null,d.x+1.331*co,d.y+1.419,d.z-1.331*si,.071,2.53,.092,d.warm?0x212123:0x92a3aa,5,a,0,0,1,1,1,dyn);
       form(null,x,d.y+1.08,z,1.215,.076,.104,d.warm?0xb4874c:0xd9e8eb,5,a,0,0,1,1,1,dyn);
       form(null,d.x+1.039*co,d.y+1.216,d.z-1.039*si,.109,.101,.103,amber,7,a,0,0,1,1,1,dyn)
     }
   }
 }
