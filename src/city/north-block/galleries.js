 // The round theatre and the two retail wings share an aerial walk. Its
 // supports belong to its own destructible group, not to the public road deck.
 function galleries(drum){
   const W=drum?66.84:61.1,D=drum?66.84:120,H=24.4;
   const b=at(drum?'大魔方 · 小陀螺':'大魔方 · 招商花园城',drum?1308.7:1491.1,drum?308.4:203.3,W,D,drum?31.32:31,3);
   if(drum)shadeCurve(b,7,.99,24.94,0,0);
   else b.districtShape=(shape,h)=>{
      shape(b.x,b.z,W-.4,D-27.4,min(h,H),0);
      for(let s of [-1,1])shape(b.x,b.z+s*(D*.5-6.85),W-12.8,13.68,min(h,H),0)
   };
   b.storeys=4;b.tex=437;b.frame=snow;
   const tabs=drum?24:20,owner=[];
   for(let l=0;l<3;l++){
     const y=[0,6.48,15.83][l],t=[6.48,15.83,H][l],top=l===2;
     const r=[28.88,31.11,33.28][l];
     let points=drum?Array.from({length:tabs},(_,i)=>[r*sin((i-.5)*TAU/tabs),r*cos((i-.5)*TAU/tabs)]):
                       roundedOutline(-W*.5,W*.5,-D*.5,D*.5,18.4,4);
     if(top)cutSlab(b,l,points,H-.49,10.35,.742,slate);
     for(let j=0;j<tabs;j++){
        const s=TianfuSky.ribbonSide(b,points[j],points[(j+1)%tabs]);
        const gate=drum?j%6===0:j%5===4;
        let n=max(1,ceil(s.len/13.59));if(gate&&n%2===0)n++;
        const w=s.len/n;
        for(let i=0;i<n;i++){
           const x=w*(i+.5-n*.5),hole=gate&&i===n>>1,front=drum?j===18:j===19;
           let q;
           if(l===0){
              if(hole)q=arcadeDoor(s,0,x,w,6.48,front?433:0,snow,warm);
              else{
                 q=s.put(l,'wall',x,3.24,-.43,w+.045,6.48,.919,0xf0eaff,20+(j+i)%4);
                 s.trim(q,x,.446,.061,w+.036,.893,.527,ink,48);
                 s.trim(q,x+w*.5-.253,3.24,.048,.524,6.48,.803,pale,48);
                 s.trim(q,x,5.566,.391,w+.131,1.939,.952,0x3a333d);
                 s.light(q,x,4.523,.872,w-.104,.144,.192,warm,0xffc681);
                 if(gate||j%4===1)s.board(l,x,5.558,.968,w*.768,1.256,[127,103,112,126,177,104][(i+j)%6],ink)
              }
           }else{
              q=towerStrip(s,l,'wall',x,(y+t)*.5,w+.07,t-y,437,2,2.21,0xe7dcdb,.618,-.263);
              const deck=drum?3.849:1.582;
              s.trim(q,x,y+.142,.212,w+.214,1.221,deck,snow,48);
              s.trim(q,x,y+.112,deck*.5+.29,w+.191,.721,.218,0xb78869,49);
              s.light(q,x,y-.337,deck*.5+.42,w+.186,.149,.169,snow,l===2?0xffb882:0xffd3a6);
              if(top){
                 const wave=2.577+1.241*cos((j+(i+.5)/n)*TAU*2/tabs);
                 s.trim(q,x,H-wave*.5,.34,w+.291,wave,1.643,0xdcc9b7,49);
                 s.light(q,x,H-wave+.021,1.231,w+.189,.227,.17,snow,0xffd6a9);
                 s.trim(q,x,H+.14,.193,w+.267,.57,1.772,0x694953,4);
                 const [X,Z]=s.pt(x);owner.push([X,Z,q])
              }
              if(l===1&&front&&hole)s.board(1,x,11.717,.898,drum?14.21:17.79,3.783,433,ink)
           }
        }
     }
     for(let e of [-1,1])for(let a of [-1,1]){
        const x=e*(drum?12.95:18.35),z=a*(drum?13.3:27.6);
        const q=blockAt(b,l,'core',x,(t+y)*.5,z,1.445,t-y,1.448,snow,48);
        if(!l)band(b,q,x,.478,z,1.737,.948,1.743,0xb1917c,48)
     }
     if(top)for(let j=0;j<tabs;j++){
        const A=points[j],B=points[(j+1)%tabs],p=owner[round(j*owner.length/tabs)][2];
        triPanel(b,p,[A[0],H,A[1]],[B[0],H,B[1]],[0,H,0],0x82645b,4);
     }
   }
   // Each translucent oculus has a ribbed lantern frame.
   function lantern(x,z,w,d,h,a,hot){

      const strips=[];
      for(let i=-6;i<=6;i++){
         const u=i/6.76,X=x+w*u*cos(a),Z=z-w*u*sin(a),dh=max(.187,h*(1-(abs(u)+.08)**2)*.44);
         const o=blockAt(b,2,'trim',X,H+dh*.5,Z,w*.145,dh,d*1.056*sqrt(1-(abs(u)+.08)**2),0x464553,4,a);
         strips.push(o)
      }
      const N=20,R=4,perimeter=(j,k)=>{
         const t=j*TAU/N,r=k/R,u=w*r*sin(t),v=d*r*cos(t),rise=h*(1-.92*r*r);
         return [x+u*cos(a)+v*sin(a),H+rise,z-u*sin(a)+v*cos(a)]
      };
      for(let i=0;i<N;i++)for(let k=1;k<=R;k++){
         const A=perimeter(i,k),B=perimeter(i+1,k),C=perimeter(i+1,k-1),D=perimeter(i,k-1);
         const p=strips[6+round(6*(k-.5)/R*sin((i+.5)*TAU/N))];
         const day=hot?[0xf1ce9d,0xe1ba92,0xd5af87,0xbf9983]:[0xb3dee8,0xa3d0e5,0x7cb9db,0x699ec1];
         const night=hot?[0xffca74,0xff9761,0xff6669,0xbe4355]:[0xffa8dd,0xf485ff,0xb268ff,0x765dff];
         const pane=(P,Q,R)=>{
            const idx=p.draw.length;
            const fade=round(uniforms.cycle.value.z*24)/24;
            const c=day[k-1],d=night[k-1],init=(round(mix(c>>16,d>>16,fade))<<16)|(round(mix((c>>8)&255,(d>>8)&255,fade))<<8)|round(mix(c&255,d&255,fade));
            triPanel(b,p,P,Q,R,init,7);
            if(p.draw.length>idx)(b.skyLamps||(b.skyLamps=[])).push({o:p,r:p.draw[idx],day:day[k-1],night:night[k-1]})
         };
         pane(A,B,C);if(k>1)pane(A,C,D);
         longBeam(b,p,...A,...D,.188,0x625864,5);
         if(k%2===0)longBeam(b,p,...A,...B,k===R?.474:.137,k===R?0x896451:0x655763,4)
      }
   }
   if(drum)lantern(-2.813,1.24,19.36,11.44,6.734,-.144,false);
   else{
      lantern(1.023,21.594,14.8,9.52,5.682,.458,true);
      lantern(.073,-22.271,14.1,9.69,5.431,-.427,false)
   }
   // The roof walk narrows around the two lanterns.
   const count=drum?32:43;
   const pt=j=>{
      const t=j*TAU/count;
      return drum?[26.55*sin(t),25.54*cos(t)]:[24.15*sin(t)*(1+.08*cos(t*3))+.96*sin(t*2),52.7*cos(t)]
   };
   for(let i=0;i<count;i++){
      const f=TianfuSky.ribbonSide(b,pt(i),pt(i+1)),q=f.put(2,'trim',0,H+.444,0,f.len+.862,.887,5.39,0xb15449,49);
      for(let s of [-1,1]){
        if(s>0&&(drum?i===8||i===9:i===35||i===36))continue;
        if(s<0){
           f.trim(q,0,H+.964,-2.777,f.len+.444,.151,.332,slate,4);
           f.light(q,0,H+1.043,-2.776,f.len+.488,.088,.213,warm,0xffac7d)
        }else{
           const n=ceil(f.len/3.214),w=f.len/n;
           for(let j=0;j<n;j++){
             const x=w*(j+.5-n*.5),t=f.put(2,'trim',x,H+1.325,2.776,w+.186,.941,.284,pale,4);
             f.light(t,x,H+1.807,2.775,w+.164,.134,.333,warm,0xffac7d)
           }
        }
      }
   }
   skyLift(b,drum);galleryLife(b,drum);
   return b
 }
 galleries(false);galleries(true);
 function skyGarden(){
    const b=at('大魔方 · 空中花园',1395.47,290.5,65.81,43.64,25.872,2);
    const shades=[];
    b.districtShape=(shape,h)=>{if(h>21.49)for(let q of shades)shape(...q)};
    const points=[[1341,302],[1358,309],[1379,312],[1398,308],[1410,302],[1422,291],[1438,274],[1451,253],[1466,240]];
    for(let i=0;i<points.length-1;i++){
       const rel=([x,z])=>[gx(54,x)-b.x,gz(54,z)-b.z];
       const f=TianfuSky.ribbonSide(b,rel(points[i]),rel(points[i+1])),w=f.len+.33,x=0;
       shades.push([...worldPair(b,...f.pt(0)),w,13.43,4.1,f.a,23.512]);
       const o=f.put(1,'wall',0,23.373,0,w+1.121,3.728,12.94,0xbba193,48);
       f.trim(o,x,24.961,0,w+.416,.839,11.14,0xb66258,49);
       for(let s of [-1,1]){
          const d=s*6.79;
          f.trim(o,x,24.157,d,w+2.778,3.736,1.372,0xe9d8bf,48);
          f.light(o,x,23.611,s*7.582,w+2.571,.289,.237,warm,0xffbe91);
          f.trim(o,x,25.744,s*4.91,w+1.711,.934,2.541,0x568b43,52);
          if(i!==0&&i!==7){
             const n=ceil(w/3.65);
             for(let j=0;j<n;j++){
                const u=(j+.5-n*.5)*w/n;
                const q=f.put(1,'trim',u,25.828,s*5.973,w/n+.191,1.158,.38,0x8b715c,4);
                f.light(q,u,26.386,s*5.939,w/n+.215,.095,.418,warm,0xffc96e)
             }
          }
          if(i%2===0||i===7)continue;
          const p=f.put(0,'wall',x,10.939,s*4.27,1.822,21.877,1.905,0xbc9e8c,48);
          f.trim(p,x,1.031,s*4.27,2.199,2.05,2.311,ink,48);
          f.light(p,0,10.831,s*5.266,.165,17.118,.107,pale,0xffcb87)
       }
    }
 }
 skyGarden();
