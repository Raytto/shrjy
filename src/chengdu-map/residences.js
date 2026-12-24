 // Match a surveyed residential outline to a reusable family. Colours
 // are packed sRGB. Unknown attributes have no vote. The same family
 // supplies the skyline tint and the relief above an open ground floor.
 const ResidenceFronts=(()=>{
   const styles=[
     // Name, storeys, plan aspect, render, accent, reveals, edge, glazing,
     // arrangement, bay rhythm and height of the coloured panel.
     ['red-slab',22,2.5,0xb75a45,0x89352f,0x713f37,0xf0d9c0,0x455664,'pier',4,1],
     ['red-inset',18,2.4,0xd3d4d2,0xbe3735,0x39404b,0xf2eee6,0x425966,'inset',4,.63],
     ['honey',30,1.3,0xf2d698,0xddb777,0x665341,0xffe9b4,0x394a4c,'corner',3,1],
     ['silver-fin',26,2.8,0xbcc2c7,0xe1e2df,0x464956,0xf2f2e9,0x4a5a6b,'fin',2,1],
     ['blue-ribbon',22,1.6,0x80929e,0x485c71,0x2c3e55,0xf0eee4,0x344b63,'ribbon',3,1],
     ['sandstone',15,1.8,0xd8bda2,0x9c6950,0x705849,0xf5e1c2,0x576969,'pier',3,.91],
     ['porcelain',10,3.4,0xe2e2d9,0x657677,0x495455,0xecece2,0x5c777e,'ribbon',5,.78]
   ].map(([name,levels,aspect,wall,accent,shadow,trim,glass,pattern,pitch,part],index)=>
     ({name,levels,aspect,wall,accent,shadow,trim,glass,pattern,pitch,part,index}));
   function distance(a,b){
     return a==null?0:((a>>16)-(b>>16))**2+1.4*((a>>8&255)-(b>>8&255))**2+.9*((a&255)-(b&255))**2
   }
   function match({levels,aspect,wall,accent,pattern}){
     let winner,score=Infinity;
     for(const s of styles){
       const d=distance(wall,s.wall)+distance(accent,s.accent)*.83+
         (levels?(levels-s.levels)**2*3:0)+(aspect?Math.log(aspect/s.aspect)**2*940:0)+
         (pattern&&pattern!==s.pattern?6600:0);
       if(d<score){winner=s;score=d}
     }
     return winner
   }
   function apply(b,features={}){
     if(b.variant!==3||b.hall||b.levels<7||b.h<22||min(b.w,b.d)<2.9)return;
     const aspect=max(b.w,b.d)/min(b.w,b.d);
     const s=match({levels:b.levels,aspect,...features});
     b.residence=s;b.c=s.wall
   }
   // Use block-wide colour families where the survey lacks paint data.
   // A change of viewpoint or tile order never changes a development.
   function pidu(b,u,v){
     if(b.variant!==3||b.hall)return;
     if(u> -680&&u< -32&&v>362&&v<815&&b.h>=31)
       return apply(b,{wall:0xd0d2d6,accent:0xc02f37,pattern:'inset'});
     if(u> -1354&&u< -680&&v> -610&&v< -20){
       if(v< -375&&u> -970)return apply(b,{wall:0xf2db9c,pattern:'corner'});
       if(v> -347&&u> -1030)return apply(b,{wall:0xbdc1c8,pattern:'fin'});
       return apply(b,{wall:0x8196a0,pattern:'ribbon'})
     }
     if(u> -940&&u< -680&&v>=-20&&v<240)return apply(b,{wall:0xe9e9dd,accent:0x657677});
     const code=(Math.imul(floor(b.x/260),47)^Math.imul(floor(b.z/260),193))>>>0;
     const colour=[0xb64f39,0xcdc8bc,0xb0bdc3,0xecce93,0x778a97,0xcaae94,0xdadddc][code%7];
     apply(b,{wall:colour})
   }
   function relief(g,b,loop,lod){
     const s=b.residence,{h,levels}=b,step=h/levels;
     const deep=s.pattern==='corner',inset=s.pattern==='inset',ribbon=s.pattern==='ribbon';
     const large=b.campusView||lod>=2;
     for(let i=0;i<loop.length;i++){
       const [x,z]=loop[i],[X,Z]=loop[(i+1)%loop.length],dx=X-x,dz=Z-z,w=hypot(dx,dz);
       if(w<2.8)continue;
       const a=dx/w,c=dz/w,count=max(1,round(w/3.35)),bay=w/count;
       const P=(u,y,d)=>[x+u*a+d*c,y,z+u*c-d*a];
       const face=(l,r,y,Y,d,col)=>g.quad(P(r,y,d),P(l,y,d),P(l,Y,d),P(r,Y,d),col);
       function rib(l,r,y,Y,d,col){
         face(l,r,y,Y,d,col);
         if(lod===1)return;
         for(const u of [l,r])g.quad(P(u,y,.003),P(u,y,d),P(u,Y,d),P(u,Y,.003),s.shadow);
         g.quad(P(l,Y,d),P(r,Y,d),P(r,Y,.001),P(l,Y,.001),s.trim)
       }
       const base=max(3.87,step+.64),top=h-.83;
       // The sill, head and roof lip do not raise the roof collision plane.
       face(0,w,h-.8,h-.34,.18,s.shadow);
       rib(0,w,h-.37,h,.26,s.trim);
       if(!large||w<4.3)continue;
       if(lod>1)rib(.02,w-.02,base-.43,base-.17,.23,s.shadow);
       const margin=min(w*.12,deep?1.35:inset?.71:.47);
       for(const start of [.053,w-margin-.053])rib(start,start+margin,base,top,.13,deep?s.trim:s.accent);
       if(count<2)continue;
       if(inset){
         const mid=floor(count*.5)*bay,half=min(2.48,w*.123);
         // Solid red panels flank the dark recessed service spine.
         face(mid-half-.18,mid+half+.18,base,top,.156,s.shadow);
         for(const start of [mid-half,mid+.12])rib(start,start+half-.12,h*(1-s.part),top,.234,s.accent);
         if(lod>1)for(let j=2;j<levels;j++)face(mid-half,mid+half,step*j-.08,step*j+.08,.254,s.shadow)
       }else if(ribbon){
         for(let j=2;j<levels;j+=lod===1?3:2)rib(.038,w-.038,step*j-.29,step*j+.13,.24,s.trim)
       }else if(s.pattern==='fin'){
         for(let j=1;j<count;j++){
           face(j*bay-.52,j*bay+.52,base,top,.053,s.shadow);
           rib(j*bay-.256,j*bay+.256,j%2?base:h*.45,top,.217,s.accent)
         }
       }else{
         for(let j=1;j<count;j+=s.pitch){
           const x=j*bay,r=min(w-margin-.42,x+(deep?1.36:.78));
           rib(x-.42,r,base,top,.195,s.accent);
           if(lod>1)face(x-.415,x-.284,base,top,.201,s.trim)
         }
       }
       if(count<3||lod===1)continue;
       // Projected balcony returns cost only a few quads per stack. At
       // medium distance just draw the dark channels between the piers.
       const stacks=min(3,max(1,round(count/s.pitch)));
       for(let k=0;k<stacks;k++){
         const index=round((count-1)*(k+.5)/stacks),m=(index+.5)*bay;
         const half=min(1.36,bay*.386);
         if(inset&&abs(m-floor(count*.5)*bay)<half+min(2.48,w*.123)+.21)continue;
         const l=m-half,r=m+half;
         for(const x of [l,r])rib(x-.093,x+.093,base,top,.33,s.shadow);
         if(lod!==3)continue;
         for(let j=1;j<levels;j++){
           const y=step*j+.16,d=deep?.72:.53;
           if(y<3.83||y+.92>top)continue;
           g.quad(P(l,y,d),P(r,y,d),P(r,y,.002),P(l,y,.002),s.shadow);
           face(l,r,y,y+.139,d,s.trim);face(l,r,y+.139,y+.79,d-.048,s.glass);
           face(l,r,y+.79,y+.861,d,s.shadow);
           for(const x of [l,r])g.quad(P(x,y,.03),P(x,y,d),P(x,y+.86,d),P(x,y+.86,.03),s.glass);
           if(j%4===0){
             face(m-.41,m+.41,y+.24,y+.68,d+.021,0xc6ccca);
             for(let e=0;e<3;e++)face(m-.34,m+.34,y+.29+e*.122,y+.339+e*.122,d+.041,0x565b5c)
           }
         }
       }
     }
   }
   return {match,apply,pidu,relief,styles}
 })();
