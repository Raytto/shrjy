 const deckRanges=()=>tunnels.map(t=>[t.pts[0][1],t.pts[t.pts.length-1][1]]);
 const deckCover=()=>tunnels.map(t=>t.cover.slice());
 const exclusion=(p,side=0)=>nodes.filter(n=>!side||!(side>0&&n.westOnly||side<0&&n.eastOnly)).map(n=>[n.z-n.span*.5-p,n.z+n.span*.5+p]);
 function insideDeck(z){return tunnels.some(q=>z>=q.pts[0][1]&&z<=q.pts[q.pts.length-1][1])}
 function occluded(z){return tunnels.some(q=>z>q.cover[0]&&z<q.cover[1])}
 const xw=(x,z,dx,dz,a)=>[x+dx*Math.cos(a)-dz*Math.sin(a),z+dz*Math.cos(a)+dx*Math.sin(a)];
 function flat(x,z,w,h,c,a=0,shade=null){
   const p=[xw(x,z,-w*.5,-h*.5,a),xw(x,z,w*.5,-h*.5,a),xw(x,z,w*.5,h*.5,a),xw(x,z,-w*.5,h*.5,a)];
   ink(p,0,c,null,shade)
 }
 function arrow(x,z,a,side=0,size=1){
   let t;
   if(!side)t=[[-.193,2.62],[.193,2.62],[.193,-.67],[.69,-.35],[0,-2.71],[-.69,-.35],[-.193,-.67]];
   else t=[[-.21,2.69],[.19,2.69],[.19,-.64],[.36,-.82],[.69,-.85],[.63,-.23],[1.68,-1.12],[.63,-2.08],[.69,-1.44],[.13,-1.41],[-.21,-1.14]];
   ink(t.map(([u,v])=>xw(x,z,u*(side||1)*size,v*size,a)),0,'#eef0e5')
 }
 function arcFlower(x,z,side,len,south){
   const base=south?1:-1;
   for(let i=0;i<4;i++){
      let r=.31+i*.55,dx=side*(len-.63-r*.52),scale=.76+i*.59;
      flat(x+dx,z+base*(1.1+i*.68),scale,.67,['#cf7d5a','#b9bd55','#699752','#5d8c46'][i])
   }
 }
 function avenuePaint(){
   axisSlots(exclusion(1.64).concat(deckRanges()),(a,b)=>{
      axisLine(a,b,0,4.83,chrome,null,'#829e6e');
      axisLine(a,b,0,4.34,grass);
      axisLine(a,b,0,2.69,'#507e40',[6.52,.41]);
      axisLine(a,b,0,.52,'#99b555',[1.92,.52]);
      for(let sign of [-1,1]){
         axisLine(a,b,sign*2.61,.174,gold);
         for(let i=0;i<3;i++)axisLine(a,b,sign*(6.177+i*3.55),.179,light,[4.8,6.58])
      }
   });
   for(let s of [-1,1]){
      const holes=exclusion(1.68,s);
      for(let [a,b] of deckRanges()){
         axisSlots(holes.map(k=>k.slice()).concat([[north,a],[b,1880]]),(u,v)=>{
            axisLine(u,v,s*18.02,1.75,chrome);
            axisLine(u,v,s*18.02,1.145,grass);
            for(let dx of [22.89,26.25])axisLine(u,v,s*dx,.166,light,[3.51,5.13])
         })
      }
      const gap=holes.map(h=>h.slice()).concat(deckRanges(),windows(s));
      axisSlots(gap,(a,b)=>{
         axisLine(a,b,s*19.69,5.33,chrome,null,'#83a36f');
         axisLine(a,b,s*19.69,4.91,grass);
         axisLine(a,b,s*19.62,3.04,green,[8.22,.41]);
         axisLine(a,b,s*18.13,.35,lightGrass);
         axisLine(a,b,s*16.72,.174,light);
         axisLine(a,b,s*22.66,.149,light);
         axisLine(a,b,s*26.14,.167,light,[3.86,5.11])
      });
      axisSlots(exclusion(2.35,s),(a,b)=>{
         axisLine(a,b,s*29.69,.142,light);
         axisLine(a,b,s*31.25,2.39,'#798582');
         axisLine(a,b,s*31.25,.109,'#f0ecca',[2.1,3.77]);
         axisLine(a,b,s*32.62,.374,chrome);
         axisLine(a,b,s*34.54,.412,'#b19e59');
         axisLine(a,b,s*34.53,.212,'#d4bd76',[1.54,.21]);
         axisLine(a,b,s*37.8,3.32,grass);
         axisLine(a,b,s*37.8,2.91,'#82a452',[6.79,2.8]);
      });
      for(let n of nodes){
         if(s===1&&n.westOnly||s===-1&&n.eastOnly)continue;
         const end=n.z+s*(n.span*.5+2.36),begin=end+s*98;
         if(n.right&&s<0){
            const z0=begin,z1=begin+33,z2=end+.75;
            ink([[avenueX(z0)-16.28,z0],[avenueX(z1)-20.42,z1],[avenueX(z2)-20.42,z2],[avenueX(z2)-15.91,z2],[avenueX(z0)-15.92,z0]],0,mainGrey,null,'#ebdfba');
            ink([[avenueX(z0)-16.84,z0],[avenueX(z1)-20.12,z1],[avenueX(z2)-20.12,z2]],.183,light);
            axisLine(z1,z2,-16.78,.161,light,[3.05,2.86]);
            for(let j=0;j<13;j++){
               let z=z2-1.85-j*2.4;
               for(let dx of [-19.832,-17.105])flat(avenueX(z)+dx,z,.619,.136,light,-.16)
            }
         }
      }
   }
   // The roof of each tunnel is a pedestrian landscape at street level.
   for(let q of tunnels){
      const [lo,hi]=q.cover;
      axisLine(lo,hi,0,34.48,'#acb49b',null,'#88a576');
      axisLine(lo,hi,0,32.97,'#82a55a');
      for(let s of [-1,1]){
         axisLine(lo,hi,s*13.89,2.82,'#d3c9a9');
         axisLine(lo,hi,s*10.93,1.92,'#588e45',[4.49,.37]);
         axisLine(lo,hi,s*7.67,2.36,'#739f4e',[6.38,1.72]);
      }
      axisLine(lo,hi,0,3.58,'#cabf9e');
      for(let a=lo+51;a<hi-11;a+=60.81){
         if(nodes.some(n=>Math.abs(n.z-a)<31))continue;
         const dx=avenueX(a);
         straight(dx-16.4,a-7.62,dx+16.4,a+7.62,2.23,'#d4c6a6')
      }
      for(let n of nodes)if(n.z>=lo&&n.z<=hi)flat(n.x,n.z,41.12,n.span,n.walk?'#d6cfb7':mainGrey,n.angle,n.walk?'#ddceab':'#ecdeb5')
   }
 }
 function stopGap(n){return n.span*.5+9.47}
 function markings(n){
    const {x,z,angle}=n,edge=n.span*.5,tunnel=!!n.service;
    const line=(u,v,r,w,d,c)=>{const p=xw(x,z,u,v,angle);flat(p[0],p[1],r,w,c||light,angle+d)};
    const setA=(u,v,a,side=0,k=1)=>{const p=xw(x,z,u,v,angle);arrow(p[0],p[1],a+angle,side,k)};
    for(let sign of [-1,1]){
       const uTurn=sign===-1&&n.right,left=sign<0,rev=left?piR:0;
       const end=stopGap(n)*sign,outer=uTurn?20.13:16.72;
       const from=tunnel?19.24:2.58,to=29.77;
       if(!tunnel){
          line(sign*(from+outer)*.5,end,outer-from,.43,0);
          const z0=z+end,z1=z0+sign*27.2;
          for(let i=0;i<3+(uTurn?1:0);i++){
            const dx=sign*(6.177+i*3.55);
            straight(avenueX(z0)+dx,z0,avenueX(z1)+dx,z1,.165,light)
          }
       }
       const low=tunnel?19.26:22.57;
       line(sign*(low+to)*.5,end,to-low,.41,0);
       // Preserve islands between the primary and service roads.
       for(let dx=-32;dx<=32;dx+=1.06){
          const a=Math.abs(dx);
          if(a<2.43&&!tunnel||tunnel&&a<18.7||a>(dx<0?outer:16.73)&&a<22.45&&!tunnel)continue;
          line(dx,(edge+5.17)*sign,.49,5.43,0,'#edeee0')
       }
       if(!n.walk){
          for(let d of [end+sign*10.2,end+sign*35.4]){
             if(!tunnel)for(let i=0;i<4+(uTurn?1:0);i++){
                const k=i===0&&!(left&&n.westOnly||!left&&n.eastOnly)?-1:i===4?1:0;
                setA(sign*(4.4+3.55*i),d,rev,k)
             }
             for(let i=0;i<(tunnel?3:2);i++)setA(sign*((tunnel?20.98:24.4)+3.46*i),d,rev,0,.84)
          }
       }
       // Cut flush, paved waiting areas all the way through each planted strip.
       // The islands are independent stages, including the extra turn pocket.
       const v=(edge+5.17)*sign;
       const refuge=(u,w)=>{
          line(u,v,w,5.73,0,'#bfc3bc');
          line(u,v,w-.18,5.29,0,'#a7acaa');
          for(const side of [-1,1])line(u+side*(w*.5-.32),v,.28,4.61,0,'#d8bb67');
          line(u,v,w-.38,.45,0,'#dfbe64')
       };
       if(tunnel)refuge(0,37.18);
       else{
          refuge(0,4.83);refuge(uTurn?-21.27:-19.69,uTurn?2.05:5.38);refuge(19.69,5.38)
       }
       for(const side of [-1,1]){
          line(side*35.96,v,6.71,5.55,0,'#bdbcb0');
          line(side*33.78,v,.42,5.04,0,'#dbbd6c');
          line(side*35.83,v,4.32,.397,0,'#e3c478')
       }
       // Crossing the side street on the near footway.
       if(sign<0&&n.eastOnly||sign>0&&n.westOnly||n.walk)continue;
       for(let v=-edge+.78;v<=edge-.5;v+=1.04)line(sign*36.45,v,4.17,.491,0);
       line(sign*40.24,-sign*edge*.49,.422,edge-.48,0);
       const count=Math.max(1,Math.floor(edge/3.38));
       for(let i=0;i<count;i++)setA(sign*50.22,-sign*(.45+(i+.5)*(edge-.71)/count),-sign*halfPi,i===0?-1:0,.86)
    }
 }

 function corners(n){
   const {x,z,angle}=n,edge=n.span*.5;
   if(n.walk)return;
   for(let side of [-1,1])for(let az of [-1,1]){
      if(side<0&&n.eastOnly||side>0&&n.westOnly)continue;
      const map=(u,v)=>xw(x,z,side*u,az*v,angle);
      const radius=n.id==='yuanda'?5.19:8.21,outer=32.26;
      const curve=[];
      for(let k=0;k<=12;k++){
         const a=halfPi*k/12;
         curve.push(map(outer+radius-radius*Math.cos(a),edge+radius-radius*Math.sin(a)))
      }
      ink([map(outer-.84,edge-.41),map(outer-.84,edge+radius),...curve,map(outer+radius,edge-.41)],0,mainGrey,null,'#f3e3bf');
      ink(curve,.36,chrome);
      ink(curve,.23,'#928d75',[.45,.41]);
      const g=side<0&&az<0&&n.right?21.48:n.service?17.99:19.72;
      const w=side<0&&az<0&&n.right?1.53:n.service?1.36:4.67;
      let p=map(g,edge+2.78);
      for(let k=0;k<4;k++){
         const u=.29+k*.45;
         flat(p[0]+u*Math.sin(-angle)*az,p[1]+u*Math.cos(angle)*az,w*(k===0?.59:k===1?.71:.79),.436,['#cdc33f','#d89657','#c37973','#8ca44d'][k],angle);
      }
   }
   if(!n.service){
      for(let s of [-1,1]){
        const a=s<0?piR:0;
        const start=xw(x,z,s*4.4,s*edge,angle),end=xw(x,z,3.66*s,s*(edge-5.86),angle);
        const path=[start,xw(x,z,4.35*s,s*(edge-2.35),angle),end];
        for(let k of [-1.46,1.46])ink(path.map(([v,w])=>[v+k,w]),.131,'#cbd1c8',[1.11,1.02]);
        straight(end[0]-1.45,end[1],end[0]+1.45,end[1],.176,'#cfd5cd',[.84,.3]);
        arrow((start[0]+end[0])*.5,(start[1]+end[1])*.5,a+angle,-1,.66)
      }
   }
 }
