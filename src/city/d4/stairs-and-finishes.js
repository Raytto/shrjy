 function stairs(b,local,lift,flatNumber){
   const H=b.step,rise=H*.5,run=turn-start;
   b.westStairs=[];
   for(const side of [-1,1]){
     const bank=side<0?1:2,front=side>0?PI:0,theme=side>0?teal:blue;
     const at=(l,t,x,y,z,w,h,d,c=iron,id=4)=>blockAt(b,max(0,l),t,X+x,y,side*z,w,h,d,c,id);
     const trim=(o,x,y,z,w,h,d,c,id=4)=>band(b,o,X+x,y,side*z,w,h,d,c,id);
     const slope=(o,x,y,z,Y,Z,w,c,id=4)=>longBeam(b,o,X+x,y,side*z,X+x,Y,side*Z,w,c,id);
     const levels=[];
     b.westStairs.push({side,levels});
     for(let l=-1;l<5;l++){
       const y=l*H,m=y+rise,owner=max(0,l);
       if(l<4){
         const half=at(l,'floor',0,m-.114,(turn+end)/2,edge*2,.228,end-turn+.006,0xb7afa3,48);
         const back=at(l,'wallInner',0,m+1.605,end-.074,edge*2,3.205,.148,theme);
         const panel=local(b,X,side*(end-.155),front);
         const steps=[];
         levels[l]={half,back,steps};
         for(let k=-11;k<=11;k++)trim(back,k*.217,m+1.565,end-.176,.123,3.12,.061,k%2?oak:birch,51);
         panel.f(back,0,m+1.593,.093,3.993,1.038,.124,iron);
         panel.f(back,0,m+2.124,.113,3.99,.044,.162,white,7);
         for(const dir of [-1,1]){
           const u=-dir*side;
           flatNumber(panel,back,floorName(l+(dir===1?1:0)),u*1.255,m+1.601,.17,.495,dir===1?jade:gold);
           // Each arrow points at its actual flight, irrespective of the wing.
           panel.f(back,u*.511,m+1.595,.178,.442,.069,.042,white,7);
           for(const s of [-1,1])panel.f(back,u*.647,m+1.595+s*.089,.178,.274,.071,.043,white,7,0,0,-s*u*.782);
           const x=dir*span,base=dir<0?y:m,z0=dir<0?start:turn,z1=dir<0?turn:start;
           for(let j=0;j<10;j++){
             const z=mix(z0,z1,(j+.5)/10),h=base+rise*(j+1)/10;
             const step=at(l,'step',x,h-.108,z,2.388,.216,run/10+.006,0xcec3b2,48);
             steps.push(step);
             trim(step,x,h+.006,z+dir*.169,2.374,.012,.077,j===9?gold:oak,51);
             trim(step,x,h-.036,z+dir*.214,2.322,.023,.011,j%3===0?white:birch,j%3===0?7:4);
             if(j%3===0)trim(step,dir*2.349,h+.42,z,.058,.895,.059,iron,5);
             if(j===4){
               slope(step,dir*2.339,base+1,z0,base+rise+1,z1,.079,oak,51);
               slope(step,dir*2.34,base+.915,z0,base+rise+.915,z1,.034,white,7);
               slope(step,dir*.048,base+1.05,z0,base+rise+1.05,z1,.081,iron);
               slope(step,dir*.048,base+.968,z0,base+rise+.968,z1,.047,dir<0?jade:gold,7)
             }
           }
           const guard=at(l,'trim',dir*2.438,m+.478,14.51,.111,.96,2.335,0x648e97,6);
           trim(guard,dir*2.438,m+.998,14.51,.13,.092,2.378,oak,51)
         }
         // A centre screen prevents changing flights across a large drop.
         for(let j=0;j<5;j++){
           const z=start+run*(j+.5)/5,h=y+rise*j/5,cap=y+H+1.02-rise*j/5;
           const rail=at(l,'trim',0,(h+cap)/2,z,.068,cap-h,run/5,iron);
           for(let k=-1;k<=1;k++)trim(rail,0,(h+cap)/2,z+k*.266,.121,cap-h,.061,k?oak:birch,51)
         }
         if(l<0){
           const plinth=at(l,'wallInner',span,y+.98,(turn+start)/2,2.376,1.97,run,0x425463,48);
           trim(plinth,span,y+.686,start-.03,2.316,.123,.072,gold,7);
           const a=local(b,X+span,side*(start-.054),front);
           a.f(plinth,0,y+1.266,0,2.101,.691,.112,0xffffff,568)
         }
       }
       if(l>=0)for(const s of [-1,1]){
         const guard=at(l,'trim',s*2.496,y+.48,(start+end)/2,.11,.96,end-start,0x718e92,6);
         trim(guard,s*2.496,y+1.004,(start+end)/2,.152,.09,end-start,oak,51);
         trim(guard,s*2.496,y+.936,(start+end)/2,.132,.034,end-start,white,7)
       }
       if(l===4){
         const guard=at(l,'trim',-span,y+.48,start,2.41,.96,.127,0x718e92,6);
         trim(guard,-span,y+1.004,start,2.41,.09,.143,oak,51)
       }
       const gate=local(b,X,side*(start-.453),front);
       const sign=gate.p(owner,'trim',0,y+2.903,0,4.985,.71,.127,iron);
       gate.f(sign,0,y+2.541,0,4.972,.042,.138,white,7);
       for(const s of [-1,1])gate.f(sign,s*1.967,y+3.575,0,.038,.677,.048,iron);
       if(l<0){
         gate.f(sign,side*span,y+2.912,.08,1.924,.567,.04,0xffffff,200);
         gate.f(sign,-side*.95,y+2.912,.08,1.632,.567,.04,0xffffff,201);
         flatNumber(gate,sign,'B1',-side*2.082,y+2.901,.094,.336)
       }else{
         gate.f(sign,0,y+2.912,.08,1.848,.559,.04,0xffffff,200);
         for(let dir of [-1,1]){
           const u=dir*side*1.719,c=dir>0?jade:gold;
           if(l===4&&dir>0){
             gate.f(sign,u,y+2.912,.08,1.296,.472,.04,0xffffff,201);
             continue
           }
           flatNumber(gate,sign,floorName(l+dir),u+.149,y+2.911,.095,.353,c);
           gate.f(sign,u-.354,y+2.913,.091,.051,.392,.04,c,7);
           for(let k of [-1,1])gate.f(sign,u-.354+k*.056,y+2.911+dir*.121,.091,.197,.05,.041,c,7,0,0,-k*dir*.861)
         }
       }
       // One exit per physical car. Bank 2 is still on the original axis.
       const stops=side===1?[[X,2],[X-3.35,3],[X+3.35,4]]:[[X,bank]];
       for(const [x,id] of stops){
         const z=22.145*side,d=local(b,x,z,front),w=side===1?3.35:4.326;
         const spine=d.p(owner,'core',0,y+H*.5,-1.741,w-.008,H,2.901,0x46464b);
         for(const k of [-1,1]){
           const u=k*(w/2+1.213)/2;
           const stile=d.p(owner,'wallInner',u,y+H*.5,-.133,w/2-1.213,H,.419,0xdbd6ca);
           d.f(stile,k*(w/2-.036),y+1.934,.096,.033,3.849,.028,iron);
           d.f(stile,k*1.267,y+1.419,.106,.035,2.81,.041,white,7)
         }
         d.f(spine,0,y+3.258,-.112,2.462,1.337,.482,iron);
         d.f(spine,0,y+3.181,.169,2.23,.592,.094,0xffffff,544);
         d.f(spine,0,y+2.692,.184,2.431,.051,.141,white,7);
         const [u,v]=d.uv(0,1.576);
         const deck=b.all.find(o=>o.type==='floor'&&abs(o.y+o.h/2-y)<.065&&abs(o.x-u)<=o.w*.5&&abs(o.z-v)<=o.d*.5);
         lift(b,l,x,z,front,deck,['地下车库','共享大厅','创意工作室','程序组','产品组','园景书吧'][l+1],y,false,id)
       }
     }
   }
 }
 // Inverse of worldPair. Hints follow both player velocity and heading
 // through the half-landing, including a rotated, player-placed D4.
 function progress(b,p){
   if(!b?.westStairs)return;
   const u=p.x-b.x,v=p.z-b.z,x=u*b.co-v*b.si-X,z=u*b.si+v*b.co,d=abs(z);
   if(abs(x)>2.47||d<start||d>end)return;
   const l=floor(p.y/b.step),side=z<0?-1:1;
   return {b,level:b.westStairs[side>0?1:0].levels[l],x:25.81+start-d,v:-x,
     vx:-side*(p.vx*b.si+p.vz*b.co),ahead:side*cos(p.a+b.rot),left:side>0}
 }
 // Finishes are clipped to individual destructible slabs. A hole never
 // leaves an intact carpet, wooden floor or ceiling floating above it.
 function finish(b,o,l,x,z,w,d,y){
   const left=x-w/2,right=x+w/2,top=z-d/2,bottom=z+d/2;
   function panel(x0,z0,x1,z1,height,c,id){
      const a=max(x0,left),u=min(x1,right),v=max(z0,top),r=min(z1,bottom);
      if(u-a<.02||r-v<.02)return;
      band(b,o,(u+a)/2,height,(r+v)/2,u-a,.016,r-v,c,id,0,0,0,(u-a)/3.4,(r-v)/3.4)
   }
   if(l>0){
     panel(-31.99,-36.055,31.99,-4.3,y-.245,0x44454a,4);
     panel(-31.99,4.3,31.99,36.055,y-.245,0x44454a,4);
     if(l>1)panel(-31.99,-4.3,-11.99,4.3,y-.245,0x44454a,4)
   }
   if(l>=5||l<0)return;
   const x0=l?-31.98:-29.85,x1=l?31.99:29.87,z1=l?36.05:34.005,h=l?y+.009:.047;
   for(let s of [-1,1]){
     const layer=(x0,v,x1,z,c,id)=>panel(x0,s===1?v:-z,x1,s===1?z:-v,h,c,id);
     if(l){
       layer(x0,0,-22.315,7.352,0xf5efe5,553);
       layer(-22.315,0,-11.96,7.352,0xfffefa,552);
       layer(x0,7.352,-11.96,15.37,0xf5efe5,553)
     }else layer(x0,4.19,-13.565,17.46,0xf5efe5,553);
     if(l){
       layer(x0,15.37,-13.565,25.89,0xb8b8b6,4);
       layer(x0,25.89,-13.565,28.31,0xf6f5f3,553);
       layer(-13.565,15.37,x1,20.734,0xfffefa,552);
       layer(-13.565,20.734,x1,28.31,0xf6f5f3,553);
       layer(x0,28.31,x1,z1,0xfffefa,552)
     }else{
       layer(x0,17.46,x1,25.18,0xfff8ec,553);
       layer(x0,25.18,x1,z1,0xfffefa,552)
     }
   }
 }
