 // Near stock shares the shop batch. Each rack has its own horizontal
 // axis and a depth measured from the customer towards the back panel.
 const ShopDisplay=(()=>{
   const packs=[0xc64b30,0x3c8069,0xe4ac40,0x438ca2,0x983e35,0xf1d79b,0x6e963d,0xe0834a];
   const tins=[0x40705b,0x953e30,0xa88749,0x284f58,0x6c853e];
   const fruit=[0xff9525,0xdf4628,0xc3d539,0xffb733,0x7ab83b,0xff7425];
   const veg=[0x86bc42,0xf3d377,0x3e8647,0xe45829,0xc4d658,0x679d36];
   const rim=0xe3b36c,wood=0x995a34,ivory=0xfbf0ce;
   function draw(g,p,low,parts){
     if(!p.shelves?.length||p.hall||p.open===false)return;
     const kind=p.style,tea=kind===3||kind===7,fresh=kind===0||kind===4;
     const seed=p.s>>>0;
     const point=(x,y,z)=>OldShops.point(p,x,y,z);
     const quad=(a,b,c,d,tint)=>g.quad(a,b,c,d,tint,-56);
     const tri=(a,b,c,tint)=>g.triangle(a,b,c,tint,-56);
     function rack(i){
       const [l,r,d,e,t]=p.shelves[i],side=i===1||i===2;
       const span=side?e-d:r-l,depth=side?r-l:e-d;
       const at=i===0?(x,y,z)=>point(l+x,y,d+z):
         l<0?(x,y,z)=>point(r-z,y,d+x):(x,y,z)=>point(l+z,y,e-x);
       const face=(a,b,y,h,z,c)=>quad(at(a,y,z),at(b,y,z),at(b,h,z),at(a,h,z),c);
       const shelf=(a,b,y,z,v,c)=>quad(at(a,y,z),at(b,y,z),at(b,y,v),at(a,y,v),c);
       const end=(x,y,h,z,v,c)=>quad(at(x,y,z),at(x,y,v),at(x,h,v),at(x,h,z),c);
       // Shelf stock rests on the plank. Omit the concealed underside.
       function box(a,b,y,h,z,v,c){
         face(a,b,y,h,z,c);end(a,y,h,z,v,c);end(b,y,h,z,v,c);shelf(a,b,h,z,v,c);
         if(i===3)face(a,b,y,h,v,c)
       }
       // A turned vessel, from the foot up. Rings meet exactly along the
       // same edges, including the thin porcelain rims on a lidded cup.
       function turn(x,y,z,profile,steps=low?5:7){
         let previous;
         for(const [dy,radius,color] of profile){
           const ring=[];
           for(let j=0;j<steps;j++){
             const a=TAU*j/steps;
             ring.push(at(x+cos(a)*radius,y+dy,z+sin(a)*radius))
           }
           if(previous)for(let j=0;j<steps;j++){
             const k=(j+1)%steps;
             quad(previous[j],previous[k],ring[k],ring[j],color)
           }
           previous=ring
         }
         for(let j=1;j<steps-1;j++)tri(previous[0],previous[j],previous[j+1],profile.at(-1)[2])
       }
       function service(x,y,z){
         // A low bamboo tea boat, a red clay pot, and two blue-rimmed
         // gaiwan. Keep the handle open and the spout above the bowl.
         const clay=kind===3?0x99412b:0x426c5d;
         box(x-.275,x+.275,y,y+.036,z-.155,z+.155,0x60351e);
         const base=y+.037,cz=z+.034;
         turn(x,base,cz,[[0,.067],[.059,.113,clay],[.135,.096,clay],
           [.16,.068,0xc78b46],[.184,.026,clay],[.206,.025,clay]]);
         const spout=(dx,dy,dz)=>at(x+dx,base+dy,cz+dz);
         for(const sign of [-1,1])quad(spout(.079,.054,sign*.027),spout(.183,.157,sign*.014),
           spout(.197,.18,sign*.014),spout(.075,.112,sign*.027),clay);
         quad(spout(.075,.112,-.027),spout(.197,.18,-.014),spout(.197,.18,.014),spout(.075,.112,.027),clay);
         quad(spout(.079,.054,-.027),spout(.183,.157,-.014),spout(.183,.157,.014),spout(.079,.054,.027),clay);
         const loop=(j,r,z)=>spout(-.087-r*cos(j*PI/5-PI/2),.096+r*sin(j*PI/5-PI/2),z);
         for(let j=0;j<5;j++){
           for(const z of low?[0]:[-.012,.012])
             quad(loop(j,.046,z),loop(j,.067,z),loop(j+1,.067,z),loop(j+1,.046,z),clay);
           if(!low)for(const r of [.046,.067])
             quad(loop(j,r,-.012),loop(j,r,.012),loop(j+1,r,.012),loop(j+1,r,-.012),clay)
         }
         for(const v of [-.199,.199]){
           const cup=low?[[0,.035],[.064,.061,ivory],[.083,.018,0xb5dbcd]]:
             [[0,.035],[.059,.06,ivory],[.068,.062,0x3a7089],[.088,.019,ivory],[.099,.016,0x3a7089]];
           turn(x+v,base,z-.076,cup,low?4:6)
         }
       }
       function produce(x,y,z,r,sy,color,leaf){
         if(i===3){
           // The scale can be seen from every side of the counter.
           turn(x,y-sy,z,[[0,.038],[.043,.083,color],[.116,.082,color],[.157,.04,color]],low?5:7)
         }else{
           const n=low||side||leaf?5:6,dz=min(.109,r);
           const tip=at(x,y+.014,z-dz),ring=[];
           for(let j=0;j<n;j++){
             const a=TAU*j/n-(n===5?PI*.5:0);
             const b=n===5?(sin(a)+.09)*1.08:sin(a)*1.15;
             ring.push(at(x+r*cos(a),y+sy*b,z+dz*.52))
           }
           for(let j=0;j<n;j++)tri(tip,ring[j],ring[(j+1)%n],color);
           for(let j=1;j<n-1;j++)tri(ring[0],ring[j],ring[j+1],color)
         }
         if(leaf){
           const h=y+sy;
           if(kind===4)quad(at(x,h-.08,z-.047),at(x-r*.8,h+.012,z+.02),
             at(x-r*.55,h+.057,z),at(x+r*.38,h+.042,z-.036),0x408444);
           else quad(at(x,h-.012,z),at(x+.032,h+.033,z+.019),at(x+.087,h+.035,z),
             at(x+.045,h+.006,z-.038),0x568d35)
         }
       }
       function crate(a,b,y,k,step){
         const w=b-a,v=kind===4;
         const color=(v?veg:fruit)[k%6],n=low||side?3:4;
         const r=min(.212,w*.45/n),h=min(r*(v?1.12:.93),(step-.17)*.32);
         // A shallow slatted box, full at the back so the second layer
         // is visible above the front lip even at pedestrian eye level.
         face(a,b,y,y+.12,.029,0xc8813c);
         face(a+.018,a+.163,y+.033,y+.099,.022,0xfce7ac);
         if(!low)face(a+.038,a+.093,y+.047,y+.089,.016,0xb53a26);
         for(const u of [a,b])quad(at(u,y,.03),at(u,y+.12,.03),at(u,y+.263,.335),at(u,y,.335),wood);
         for(let j=0;j<n;j++){
           const X=a+(j+.5)*w/n;
           produce(X,y+h+.037,.158,r,h,color,!low&&j===0);
           if(j%2===0&&j+1<n)produce(X+w/(2*n),y+.037+h*2.1,.229,r*.94,h*.92,color,true)
         }
       }
       function goods(a,b,y,k,step,row){
         const x=(a+b)*.5,r=(b-a)*.43,z=.046+.017*(k%4);
         const bottle=kind===2&&row!==0||kind===5&&row===1;
         const h=y+min(step*(.55+(k%4)*.067),step-(bottle?.16:.085));
         const color=(tea?tins:packs)[k%(tea?tins.length:packs.length)];
         box(x-r,x+r,y,h,z,.322,color);
         face(x-r*.78,x+r*.78,y+.074,h-.051,z-.009,ivory);
         face(x-r*.53,x+r*.27,y+.12,y+.15,z-.016,color);
         if(bottle){
           box(x-r*.51,x+r*.51,h+.001,h+.076,z+.044,.274,0xe4c14f);
         }else if(tea||kind===6){
           face(x-r,x+r,h-.045,h-.013,z-.007,rim)
         }else if(k%3===0)face(x-r,x+r,h-.042,h-.019,z-.007,0xf7c454)
       }
       function stock(a,b,y,k,step,row){
         if(fresh){crate(a,b,y,k,step);return}
         if(tea&&!side&&row===1&&b-a>.56&&abs((a+b)*.5-span*.5)<.05){
           service((a+b)*.5,y,.177);return
         }
         if(kind===6&&!row){
           const c=[0xad3224,0xe59136,0xd1b47d,0x733929][k%4];
           const x=(a+b)*.5,r=min(.14,(b-a)*.44),h=step*.47;
           turn(x,y,.178,[[0,r*.81],[h,r,0xc7a06b],[h+.034,r*.95,ivory],[h+.059,r*.72,c]],low?4:6);
           return
         }
         goods(a,b,y,k,step,row)
       }
       if(i===3){
         const base=t+.025,x=(l+r)/2,along=u=>l<0?u:depth-u;
         const mid=along(.39);
         if(tea){
           service(mid,base+.002,.3);
           for(const u of [.81,1.04])turn(along(u),base+.002,u<1?.22:.39,
             [[0,.094],[.207,.094,u<1?0x536c49:0x9f4832],[.233,.096,rim]],low?5:8)
         }else{
           box(mid-.217,mid+.217,base+.002,base+.089,.122,.478,0x4d6564);
           box(mid-.188,mid+.188,base+.09,base+.102,.139,.39,0xd4dfd7);
           box(mid-.143,mid+.143,base+.088,base+.284,.393,.455,0x25454b);
           face(mid-.12,mid+.12,base+.154,base+.264,.384,0x92d6aa);
           if(fresh)produce(mid,base+.182,.275,.096,.08,kind===4?veg[0]:fruit[0],true)
         }
         if(!low)parts.plant(x,base+.003,d+1.317,seed);
         return
       }
       // The room carries the solid plinth and a distant printed backing.
       // Set the near backing in front of it, inside the collision prism.
       const back=depth-.071,rows=low||t<1.75?2:3,step=(t-.436)/rows;
       const frame=tea?0x62442b:kind===2||kind===5?0x456968:wood;
       face(0,span,.402,t-.004,back,tea?0x443528:0x49392d);
       for(const u of [0,span-.045]){
         face(u,u+.045,.406,t-.004,.009,frame);
         for(const x of [u,u+.045])end(x,.406,t-.004,.009,back-.003,frame)
       }
       for(let row=0;row<rows;row++){
         const y=.408+row*step,top=y+.042;
         const base=seed+kind*13+row*23+i*31;
         shelf(.047,span-.047,top,.017,back-.005,0xc49a68);
         if(row&&!low)shelf(.047,span-.047,y,.017,back-.005,0x795139);
         face(.047,span-.047,y,top,.017,frame);
         if(!low)face(.047,span-.047,y+.03,top,.012,rim);
         const maxCols=fresh?(side?2:low?4:5):side?(low?3:5):low?6:12;
         let cols=clamp(floor((span-.13)/(fresh?.72:kind===6&&!row?.47:.31)),2,maxCols);
         if(tea&&row===1&&!side)cols=span<3.2?3:span<4.6?5:span<5.5?7:9;
         const slot=(span-.132)/cols;
         for(let j=0;j<cols;j++){
           const a=.066+j*slot;
           stock(a+.006,a+slot-.006,top+.002,base+j,step,row)
         }
       }
       face(.047,span-.047,t-.052,t-.005,.017,frame);
       shelf(.047,span-.047,t-.052,.017,back-.005,wood)
     }
     for(let i=0;i<p.shelves.length;i++)rack(i)
   }
   return {draw}
 })();
