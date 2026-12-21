   // Architectural fittings use the same owner as the slab or wall under
   // them. Only the narrow glass, tables, cupboards and pots obstruct play.
   const slab=b.all.filter(o=>o.type==='floor'&&abs(o.y+o.h*.5-o.l*b.step)<.06);
   const tile=(l,x,z)=>{
     const [u,v]=worldPair(b,x,z);
     return slab.find(o=>o.l===l&&abs(o.x-u)<=o.w*.5&&abs(o.z-v)<=o.d*.5)
   };
   const groups=Array.from({length:5},()=>[]);
   interiors.set(b,groups);
   function detail(o,d,y,range=18){
     const list=[];
     groups[round(y/b.step)].push({o,x:d.X,z:d.Z,range:range*range,list});
     return (u,h,v,w,H,t,c,id=4,a=0,rx=0,rz=0,leaf=false)=>{
       const [x,z]=d.uv(u,v);
       list.push(trs(M(),x,y+h,z,w,H,t,d.A+a,rx,rz),c,id,leaf)
     }
   }
   const base=l=>l*b.step;
   function lamp(l,x,z,len,a=0){
     const o=tile(l+1,x,z);if(!o)return;
     const h=l*b.step+3.16,d=local(b,x,z,a),f=d.f,wire=detail(o,d,l*b.step,24);
     f(o,0,h,0,len,.097,.174,iron);
     // Neutral white at desks. The west break room and cafe are warmer.
     const colour=x< -12&&abs(z)<15?0xffda98:abs(z)>25?0xe8f6ff:white;
     f(o,0,h-.055,0,len-.034,.056,.166,colour,7);
     f(o,0,h-.204,0,len*.814,.049,.144,oak,51);
     for(let s of [-1,1]){
       wire(s*len*.324,3.523,0,.017,.676,.017,iron);
       wire(s*len*.319,3.033,0,.021,.165,.021,gold)
     }
   }
   function cassette(l,x,z){
     const o=tile(l+1,x,z);if(!o)return;
     const d=local(b,x,z),f=d.f,y=l*b.step+3.451,pipe=detail(o,d,l*b.step,19);
     f(o,0,y+.216,0,1.254,.412,1.254,steel,5);
     f(o,0,y-.014,0,1.385,.126,1.385,pearl);
     f(o,0,y-.079,0,1.342,.022,1.342,0xffffff,554);
     for(let s of [-1,1]){
       pipe(s*.671,3.689,0,.057,.113,.921,iron);
       pipe(s*.311,3.661,.998,.066,.069,.895,steel);
       pipe(s*.311,3.765,1.414,.063,.258,.064,steel);
       pipe(s*.311,3.661,1.354,.091,.091,.051,iron)
     }
   }
   function ceiling(l,s){
     const y=l*b.step;
     for(let j=-3;j<=3;j++){
       const x=j*8.15;
       const o=tile(l+1,x,s*25.28);
       if(!o)continue;
       const f=local(b,x,s*25.28).f;
       f(o,0,y+3.736,0,.237,.326,20.47,0x3b3b3e);
       f(o,.329,y+3.694,0,.052,.059,20.47,steel,5);
       f(o,.478,y+3.692,0,.081,.08,20.47,0x7f8587,5);
       for(let z of [21.71,27.72,32.47]){
         const cap=tile(l+1,x,z*s);if(!cap)continue;
         const d=local(b,x,z*s);
         d.f(cap,0,y+3.556,0,8.154,.148,.166,iron);
         d.f(cap,0,y+3.684,.224,8.154,.07,.073,0x7f8587,5);
         for(let k of [-1,1])d.f(cap,k*2.675,y+3.68,.224,.119,.121,.124,steel,5)
       }
       if(j!==2||s>0){
         cassette(l,x+2.128,27.216*s);
         if(j%2===0)cassette(l,x+1.021,20.148*s)
       }
     }
     for(let x of [-26.37,-15.55,-6.58,1.4,9.63,17.62,25.78]){
       for(let v of [29.842,33.246])lamp(l,x,s*v,5.17);
       if(x>-13&&x<18)lamp(l,x,s*18.516,4.911)
     }
     // West cafe and stair approaches, unbroken at head level.
     for(let x of [-24.49,-15.212])lamp(l,x,s*12.66,3.52,HPI);
     lamp(l,-15.73,s*7.212,2.79,HPI);
     for(let x of [-24,-18,-14])lamp(l,x,s*3.224,3.978,HPI);
     cassette(l,-20.13,s*2.964);
     const o=tile(l+1,-21.43,s*5.41);
     if(o){
       band(b,o,-21.43,y+3.675,s*5.41,19.859,.179,.216,iron);
       band(b,o,-21.43,y+3.663,s*5.761,19.871,.069,.069,steel,5)
     }
   }
