// Wheel centres spin. Calipers stay on the upright. The contact radius and
// width are the vehicle's hard points for every rim and compound.
const roadFit=(()=>{
 const skins=[],faces=[0,0xceb08a,0xd2e5ef,0xe2d6c6,0x52626d];
 const ring=(x,r,a)=>[x,cos(a)*r,sin(a)*r];
 const accent=[0,0xffc06c,0x68d4f4,0xff7853,0xeacc8a];
 // Five scalloped paddles, six bifurcating spokes, a deep dish, or
 // narrow graphite racing spokes. Do not alias the stock manufacturer's wheel.
 function face(g,kit,w,close,lathe){
   const tint=faces[kit],dark=sc(tint,.47),lip=kit===4?0xe8bb75:kit===2?0xb6d4df:silver;
   const radial=(r,a,x=.515)=>ring(x,w*r,a);
   lathe([[.493,w*1.02],[.523,w*.995],[.526,w*.953],[.489,w*.93]],lip,alloy);
   if(close)lathe([[.527,w*.985],[.528,w*.969]],kit===4?amber:dark,alloy);
   const blade=(points,c=tint)=>{
     const v=points.map(q=>radial(...q));
     g.face(v,c,alloy);
     if(close)g.link(v,v.map(v=>shift(v,-.075)),dark,true,alloy)
   };
   if(kit===3){
      lathe([[.486,w*.93],[.423,w*.812],[.432,w*.744],[.482,w*.609],[.503,w*.201]],tint,alloy);
      lathe([[.505,w*.612],[.506,w*.366]],dark,alloy);
      for(let j=0;j<10;j++){
        const t=TAU*j/10;
        blade([[.552,t-.088,.504],[.694,t-.151,.474],[.803,t-.09,.447],[.803,t+.09,.447],
            [.694,t+.151,.474],[.552,t+.088,.504]],0x17212b);
        if(close){const a=radial(.469,t,.516);g.disc(...a,.029,.021,bright,0,alloy,6)}
      }
   }else for(let i=0,n=kit===1?5:kit===2?6:11;i<n;i++){
     const t=i*TAU/n;
     if(kit===1){
       blade([[.188,t-.251,.528],[.648,t-.154,.499],[.968,t+.128,.476],[.968,t+.36,.476],
         [.647,t+.131,.498],[.19,t+.304,.528]]);
       if(close)g.face([[.315,t-.084,.529],[.642,t-.05,.511],[.915,t+.173,.491],
            [.649,t+.028,.511]].map(q=>radial(...q)),0x675046,alloy)
     }else if(kit===2){
       blade([[.188,t-.187,.518],[.57,t-.138,.488],[.611,t+.086,.491],[.206,t+.189,.518]]);
       for(const j of both)blade([[.47,t-.117,.49],[.706,t+j*.121-.082,.468],
         [.962,t+j*.234-.053,.499],[.962,t+j*.234+.053,.499],
         [.706,t+j*.121+.068,.464],[.47,t+.09,.49]],j<0?tint:0x97b2c6)
     }else{
       blade([[.202,t-.124,.53],[.813,t-.123,.469],[.95,t-.153,.482],
         [.95,t+.019,.482],[.631,t+.047,.48],[.202,t+.131,.53]]);
       if(close)g.face([radial(.31,t+.072,.526),radial(.857,t-.016,.488),
          radial(.857,t+.008,.488),radial(.31,t+.112,.526)],0xa0b0bc,alloy)
     }
   }
   g.disc(.513,0,0,w*.284,.061,kit===3?tint:ink,0,alloy,14);
   g.disc(.554,0,0,w*.134,.023,kit===4?amber:kit===1?0x6a4121:ink,0,alloy,9);
   if(close)for(let j=0;j<5;j++){
      const a=radial(.214,j*TAU/5,.55);g.disc(...a,.021,.031,kit===3?iron:lip,0,alloy,6)
   }
 }
 // A single incised chevron mesh is reused by all rims of this compound.
 // Type 1 covers the slimmer cycle section, type 2 a motorcycle's torus.
 function skin(type,compound,mid){
   const key=type*12+compound*2+Number(mid);
   if(skins[key])return skins[key];
   const g=new MeshKit(),n=mid?20:type?24:32;
   const stripe=accent[compound];
   const point=(x,t,l=0)=>{
     const w=abs(x),r=type===2?.848+.152*sqrt(max(0,1-4*w*w)):
       type===1?1-max(0,w-.354)*.33:1-max(0,w-.32)*.375;
     return ring(x,r+.004+l,t)
   };
   const groove=(x,y,a,d,q,col=0x0b1219)=>g.q(point(x,a),point(y,a+d),point(y,a+d+q),point(x,a+q),col,tyre);
   const arc=(x,r)=>Array.from({length:n},(_,j)=>ring(x,r,j*TAU/n));
   for(const side of type?both:[1]){
     const belt=type===2?.861:type===1?.938:.847,offset=type===2?.501:.505;
     // Broken paint tabs show the mixture even on a stationary side view.
     for(let j=0;j<4;j++){
       const t=TAU*j/4;
       for(let k=0;k<3;k++){
          const a=t+.109*k,b=a+(k===2?.063:.097);
          g.q(ring(side*offset,belt,a),ring(side*offset,belt,b),
             ring(side*offset,belt-.037,b-.016),ring(side*offset,belt-.037,a-.016),
             k===2?0x92a3ab:stripe)
       }
     }
     if(compound===3||compound===4)
       g.link(arc(side*offset,belt-.043),arc(side*offset,belt-.056),compound===3?0xe35531:0xbda376,true)
   }
   if(!mid)for(let i=0;i<n;i++){
     const t=TAU*i/n,d=TAU/n;
     for(let s of both){
       if(compound===1){
          groove(.108*s,.142*s,t,0,d);
          groove(.176*s,.39*s,t,.047,.022)
       }else if(compound===2){
          groove(0,.226*s,t,.115,.055);
          groove(.226*s,.421*s,t+.115,.051,.055);
          groove(.117*s,.14*s,t,0,d)
       }else if(compound===3){
          if(i%3===0)groove(.182*s,.368*s,t,.048,.028);
          groove(.073*s,.087*s,t,0,d)
       }else{
          const a=t+(s<0?.062:0);
          const pts=[[.032,a],[.416,a+.053],[.408,a+.161],[.054,a+.118]];
          const top=pts.map(([x,b])=>point(x*s,b,.013));
          g.link(pts.map(([x,b])=>point(x*s,b,-.019)),top,0x0d151b,true,tyre);
          g.face(top,0x30373c,tyre)
       }
     }
   }
   return skins[key]=g.batch(type?128:256)
 }
 return {face,skin}
})();
function bikeCompound(c,rotor,w,r,motor){
 const ix=c.mods?.rubber;
 if(!ix)return;
 fit(rotor,D,0,0,0,w,r,r);
 put(roadFit.skin(motor?2:1,ix,false),D,0xffffff,1)
}
