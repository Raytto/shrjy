   // Model frames also provide oriented collision, including the second D4
   // that can be placed at any angle. Decorations share the parent's life.
   function at(x,z,a=0){
     const q=local(b,x,z,a),co=cos(q.A),si=sin(q.A);
     const orient=(o,w,d)=>Object.assign(o,{ow:w,od:d,oc:co,os:si});
     q.host=(u,y,v,w,h,d,c,type='wallInner')=>{
       const [X,Z]=q.uv(u,v);
       return orient(anchor(b,type,X,y,Z,abs(co)*w+abs(si)*d,h,abs(co)*d+abs(si)*w,c,0),w,d)
     };
     q.block=(u,y,v,w,h,d,c,id=4,type='wallInner')=>{
       const o=q.host(u,y,v,w,h,d,c,type);
       q.f(o,u,y,v,w,h,d,c,id);return o
     };
     q.glass=(u,y,v,w,h)=>orient(q.clear(0,'wallInner',u,y,v,w,h,.091,38),w,.091);
     return q
   }
   const hall=at(0,0);
   // Tie pendant lamps, acoustic rafts and floor finishes to the actual
   // concrete above / below. Leave out any slab spanning a stair opening.
   const plates=b.all.filter(o=>o.type==='floor'&&o.l<=1&&abs(o.y+o.h*.5-o.l*b.step)<.086);
   function tile(l,x,z){
     const [X,Z]=hall.uv(x,z);
     return plates.find(o=>{
       if(o.l!==l||o.dead)return false;
       const m=o.draw[0]?.m.elements;if(!m)return false;
       return abs((X-o.x)*b.co-(Z-o.z)*b.si)<hypot(m[0],m[2])*.5+.007&&
              abs((X-o.x)*b.si+(Z-o.z)*b.co)<hypot(m[8],m[10])*.5+.007
     })
   }
   function mat(x,z,w,d,c,id=4,y=.063){
     const o=tile(0,x,z);
     if(o)hall.f(o,x,y,z,w,.013,d,c,id,0,0,0,max(1,w*.32),max(1,d*.32))
   }
   function strip(x,z,w,c=warm,a=0){
     const o=tile(1,x,z);if(!o)return;
     const q=at(x,z,a);
     q.f(o,0,3.519,0,w,.088,.19,coal);
     q.f(o,0,3.466,0,w-.054,.04,.164,c,7);
     for(let k of [-1,1])q.f(o,k*w*.371,3.704,0,.022,.36,.022,steel)
   }
   function pendant(x,z,r=.64,h=2.63){
     const o=tile(1,x,z);if(!o)return;
     const q=frame(b,x,z);
     q.col(o,0,(h+4.07)*.5,0,.037,3.69-h,coal);
     q.col(o,0,h+.205,0,r*.37,.117,brass,5);
     q.col(o,0,h,0,r,.343,0xe4bf7d);
     q.col(o,0,h-.173,0,r*.934,.036,warm,7);
     q.col(o,0,h+.164,0,r*1.017,.028,brass,5)
   }
   function sign(x,z,a,id,w=2.66,h=.806,y=2.862){
     const q=at(x,z,a),o=q.block(0,y,0,w+.094,h+.104,.117,coal,4,'trim');
     for(let s of [-1,1]){
       q.f(o,0,y,.067*s,w,h,.029,0xffffff,id,s>0?0:PI);
       q.f(o,s*w*.37,(y+h*.5+3.872)*.5,0,.034,3.872-y-h*.5,.034,coal)
     }
     q.f(o,0,y-h*.5-.054,0,w+.072,.034,.116,warm,7);
     return o
   }
   function pane(x,z,a,w,color=coal){
     const q=at(x,z,a),o=q.glass(0,1.787,0,w,3.48);
     const n=ceil(w/1.67);
     for(let k=0;k<=n;k++)q.f(o,(k/n-.5)*(w-.056),1.787,0,.055,3.493,.11,color,5);
     q.f(o,0,.108,0,w,.121,.123,color,5);
     q.f(o,0,1.062,0,w,.051,.116,color,5);
     q.f(o,0,1.246,0,w,.042,.098,brass,5);
     q.f(o,0,3.688,0,w,.383,.158,color,4)
   }
   function boxGarden(x,z,len,a=0){
     const q=at(x,z,a),o=q.block(0,.448,0,len,.78,.609,0x886047,51);
     q.f(o,0,.093,0,len+.018,.121,.64,coal);
     q.f(o,0,.84,0,len+.053,.092,.674,0xb78b70,51);
     q.f(o,0,.904,0,len-.123,.039,.585,0x352624);
     const n=ceil(len/.431);
     for(let i=0;i<n;i++){
       const u=((i+.5)/n-.5)*len;
       for(let k of [-1,1]){
         const h=.569+.159*sin(i*2.761+k);
         q.f(o,u,1.103+.142*sin(i*2.19),k*.085,.211,h,.212,[0x93b652,sage,0x417942,0x61944c][(i+k+1)%4],52,i*.49,k*.39,k*.481)
       }
       if(i%2)q.f(o,u,1.253,.014,.196,.946,.185,0x377843,52,i*.68,.263,.293*sin(i));
       if(i%3===0)q.round(o,u,1.302,0,.147,.14,.157,red)
     }
   }
   function ribbon(x,z,a,w){
     const q=at(x,z,a),o=tile(1,x,z);if(!o)return;
     for(let j=-3;j<=3;j++){
       const u=j*w/7,h=3.284+.047*j*j;
       q.f(o,u,h,0,w*.158,.157,.143,j%2?0x205c44:0x194432,4,0,0,.093*j);
       q.round(o,u,h-.121,.053,.163,.191,.164,j%2?brass:red,5)
     }
     for(let s of [-1,1]){
       q.f(o,s*.196,3.359,.151,.426,.241,.105,red,4,0,0,s*.46);
       q.f(o,s*.161,3.053,.141,.158,.546,.093,0xaf1234,4,0,0,s*.481)
     }
     q.round(o,0,3.294,.242,.197,.167,.184,amber,5)
   }
